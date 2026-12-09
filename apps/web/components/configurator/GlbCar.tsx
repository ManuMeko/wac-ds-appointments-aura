"use client";
"use no memo";

/**
 * Carga el GLB del tipo elegido.
 * Draco (Car Concept) y meshopt (tevy.dev) conviven en el mismo loader,
 * junto con KTX2. El mapeo de materiales vive en carLayout.ts.
 */

import { Html, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import type { GLTFLoader } from "three-stdlib";
import * as THREE from "three";

import type { MarkerSpec, ModelProfile } from "@/components/configurator/carLayout";
import type { ProceduralFinish } from "@/components/configurator/ProceduralCar";

const ktx2Loader = new KTX2Loader();
ktx2Loader.setTranscoderPath("/basis/");

export function prepareCarModel(renderer: THREE.WebGLRenderer) {
  ktx2Loader.detectSupport(renderer);
}

export function extendCarLoader(loader: GLTFLoader) {
  loader.setKTX2Loader(ktx2Loader as never);
}

type Role = "body" | "glass" | "rims" | "tires" | "brakes";

type Snapshot = {
  color: THREE.Color;
  map: THREE.Texture | null;
  metalness: number;
  roughness: number;
  emissive: THREE.Color;
  emissiveIntensity: number;
  opacity: number;
  transparent: boolean;
  transmission: number;
};

type Tuned = {
  role: Role;
  material: THREE.MeshStandardMaterial;
  original: Snapshot;
};

function roleOf(name: string, profile: ModelProfile): Role | null {
  if (profile.paint.includes(name)) return "body";
  if (profile.glass.includes(name)) return "glass";
  if (profile.rims.includes(name)) return "rims";
  if (profile.tires.includes(name)) return "tires";
  if (profile.brakes.includes(name)) return "brakes";
  return null;
}

function fitToStudio(root: THREE.Object3D) {
  root.position.set(0, 0, 0);
  root.rotation.set(0, 0, 0);
  root.scale.set(1, 1, 1);
  root.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(root);
  const center = bounds.getCenter(new THREE.Vector3());
  root.position.sub(center);

  const grounded = new THREE.Box3().setFromObject(root);
  root.position.y -= grounded.min.y;
  root.updateMatrixWorld(true);
}

function findLogoTexture(root: THREE.Object3D) {
  let logo: THREE.Texture | null = null;
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    for (const material of materials) {
      if (material.name === "License" && "map" in material && material.map instanceof THREE.Texture) {
        logo = material.map;
      }
    }
  });
  return logo;
}

function stripLogo(material: THREE.MeshStandardMaterial, logo: THREE.Texture | null) {
  if (!logo) return;
  if (material.emissiveMap === logo) {
    material.emissiveMap = null;
    material.emissive.set("#000000");
    material.emissiveIntensity = 0;
  }
  if (material.map === logo) {
    material.map = null;
    if (material.name === "License") material.color.set("#1a1816");
  }
}

function snapshot(material: THREE.MeshStandardMaterial): Snapshot {
  const physical = material instanceof THREE.MeshPhysicalMaterial ? material : null;
  return {
    color: material.color.clone(),
    map: material.map,
    metalness: material.metalness,
    roughness: material.roughness,
    emissive: material.emissive.clone(),
    emissiveIntensity: material.emissiveIntensity,
    opacity: material.opacity,
    transparent: material.transparent,
    transmission: physical?.transmission ?? 0,
  };
}

function applyFinish(list: Tuned[], finish: ProceduralFinish) {
  for (const item of list) {
    const material = item.material;
    const original = item.original;

    if (item.role === "body") {
      material.color.copy(original.color);
      material.map = original.map;
      if (finish.paintActive) {
        material.color.set(finish.paint);
        material.map = null;
      }
      material.needsUpdate = true;
      continue;
    }

    if (item.role === "glass") {
      material.color.copy(original.color);
      material.opacity = original.opacity;
      material.transparent = original.transparent;
      material.roughness = original.roughness;
      if (material instanceof THREE.MeshPhysicalMaterial) {
        material.transmission = original.transmission;
      }
      if (finish.glassActive) {
        material.color.set(finish.glassColor);
        material.opacity = finish.lite ? Math.max(finish.glassOpacity, 0.55) : finish.glassOpacity;
        material.transparent = true;
        material.roughness = Math.max(original.roughness, finish.glassRoughness);
        if (material instanceof THREE.MeshPhysicalMaterial) {
          material.transmission = finish.lite ? 0 : finish.glassTransmission;
        }
      }
      continue;
    }

    if (item.role === "rims") {
      material.color.copy(original.color);
      material.metalness = original.metalness;
      material.roughness = original.roughness;
      if (finish.rimsActive) {
        material.color.set(finish.rimColor);
        material.metalness = finish.rimMetalness;
        material.roughness = finish.rimRoughness;
      }
      continue;
    }

    material.emissive.copy(original.emissive);
    material.emissiveIntensity = original.emissiveIntensity;
    const highlighted = item.role === "tires" ? finish.wheels : finish.brakes;
    if (highlighted) {
      material.emissive.set("#f97316");
      material.emissiveIntensity = item.role === "tires" ? 0.22 : 0.75;
    }
  }
}

function localPoint(node: THREE.Object3D, place: "center" | "roof" | "hood") {
  const box = new THREE.Box3().setFromObject(node);
  const point = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  if (place === "roof") point.y = box.max.y - size.y * 0.04;
  if (place === "hood") {
    point.z = box.max.z - size.z * 0.16;
    point.y = box.min.y + size.y * 0.62;
    point.x = 0;
  }
  node.worldToLocal(point);
  return point;
}

function FollowHotspot({
  node,
  label,
  place,
}: {
  node: THREE.Object3D;
  label: string;
  place: "center" | "roof" | "hood";
}) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const local = useMemo(() => localPoint(node, place), [node, place]);
  const scratch = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const current = group.current;
    const parent = current?.parent;
    if (!current || !parent) return;
    node.localToWorld(scratch.copy(local));
    parent.worldToLocal(scratch);
    current.position.copy(scratch);
    if (!ring.current) return;
    ring.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3.2) * 0.14);
  });

  return (
    <group ref={group}>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.075, 0.115, 40]} />
        <meshBasicMaterial
          color="#f97316"
          transparent
          opacity={0.95}
          side={THREE.DoubleSide}
          depthTest={false}
        />
      </mesh>
      <pointLight color="#f97316" intensity={2.2} distance={2.8} decay={2} />
      <Html center position={[0, 0.18, 0]} zIndexRange={[12, 0]} style={{ pointerEvents: "none" }}>
        <span className="cfg-hotspot">{label}</span>
      </Html>
    </group>
  );
}

export function GlbCar({
  url,
  finish,
  doorOpen,
  markers,
  profile,
}: {
  url: string;
  finish: ProceduralFinish;
  doorOpen: boolean;
  markers: MarkerSpec[];
  profile: ModelProfile;
}) {
  const gltf = useGLTF(url, true, true, extendCarLoader);
  const model = useMemo(() => {
    const clone = gltf.scene.clone(true);
    fitToStudio(clone);
    return clone;
  }, [gltf.scene]);

  const tuned = useRef<Tuned[]>([]);
  const door = useRef<THREE.Object3D | null>(null);

  useLayoutEffect(() => {
    const logo = profile.stripLogos ? findLogoTexture(model) : null;
    const list: Tuned[] = [];
    const hinge = profile.door ? model.getObjectByName(profile.door.node) ?? null : null;
    if (hinge) hinge.rotation.set(0, 0, 0);
    door.current = hinge;

    model.traverse((node) => {
      if (profile.hide.includes(node.name)) node.visible = false;
      if (profile.stripLogos && /emblem|license plate|khronos|commerce|\blogo\b/i.test(node.name)) {
        node.visible = false;
      }
      if (!(node instanceof THREE.Mesh)) return;
      node.castShadow = true;
      node.receiveShadow = true;
      const source = node.material;
      const cloned = Array.isArray(source) ? source.map((item) => item.clone()) : source.clone();
      node.material = cloned;
      const materials = Array.isArray(cloned) ? cloned : [cloned];
      for (const material of materials) {
        if (!(material instanceof THREE.MeshStandardMaterial)) continue;
        if (profile.stripLogos) {
          stripLogo(material, logo);
          if (material.name === "License") node.visible = false;
          if (material.name === "Tireside") {
            material.map = null;
            material.color.set("#141414");
          }
        }
        const role = roleOf(material.name, profile);
        if (role === "body" && profile.enhance && material instanceof THREE.MeshPhysicalMaterial) {
          material.clearcoat = 1;
          material.clearcoatRoughness = Math.min(material.clearcoatRoughness, 0.035);
          material.metalness = Math.max(material.metalness, 0.48);
          material.envMapIntensity = 1.55;
        } else if (role === "body" || role === "glass") {
          material.envMapIntensity = profile.enhance ? 1.35 : 1.25;
        }
        if (role) list.push({ role, material, original: snapshot(material) });
      }
    });

    tuned.current = list;

    return () => {
      list.forEach((item) => item.material.dispose());
      tuned.current = [];
      door.current = null;
    };
  }, [model, profile]);

  useLayoutEffect(() => {
    applyFinish(tuned.current, finish);
  }, [finish, model]);

  useFrame((_, delta) => {
    const hinge = door.current;
    const spec = profile.door;
    if (!hinge || !spec) return;
    const target = doorOpen ? spec.angle : 0;
    hinge.rotation[spec.axis] = THREE.MathUtils.damp(hinge.rotation[spec.axis], target, 5, delta);
  });

  const anchors = markers.flatMap((marker) => {
    const spec = profile.anchors[marker.id];
    if (!spec) return [];
    const node = model.getObjectByName(spec.node);
    return node ? [{ id: marker.id, label: marker.label, node, place: spec.place }] : [];
  });

  return (
    <group>
      <primitive object={model} dispose={null} />
      {anchors.map((anchor) => (
        <FollowHotspot key={anchor.id} node={anchor.node} label={anchor.label} place={anchor.place} />
      ))}
    </group>
  );
}
