"use client";
"use no memo";

/**
 * Carga el GLB del tipo elegido.
 * Draco (Car Concept) y meshopt (tevy.dev) conviven en el mismo loader,
 * junto con KTX2. El mapeo de materiales vive en carLayout.ts.
 */

import { Html, useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import type { GLTFLoader } from "three-stdlib";
import * as THREE from "three";

import type { ModelProfile } from "@/components/configurator/carLayout";
import type { ProceduralFinish } from "@/components/configurator/ProceduralCar";
import { markerVisible, stageLive } from "@/components/configurator/stageLive";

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
      const nextMap = finish.paintActive ? null : original.map;
      if (material.map !== nextMap) {
        material.map = nextMap;
        material.needsUpdate = true;
      }
      if (finish.paintActive) material.color.set(finish.paint);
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
      }
      if (material instanceof THREE.MeshPhysicalMaterial) {
        const nextTransmission = finish.glassActive
          ? finish.lite
            ? 0
            : finish.glassTransmission
          : original.transmission;
        if (material.transmission !== nextTransmission) {
          material.transmission = nextTransmission;
          material.needsUpdate = true;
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
      material.emissive.set("#fb923c");
      material.emissiveIntensity = item.role === "tires" ? 0.035 : 0.09;
    }
  }
}

function pulseHighlight(list: Tuned[], lift: number) {
  for (const item of list) {
    if (item.role === "brakes" && stageLive.finish.brakes) {
      item.material.emissiveIntensity = 0.09 + lift * 0.22;
    }
    if (item.role === "tires" && stageLive.finish.wheels) {
      item.material.emissiveIntensity = 0.035 + lift * 0.07;
    }
  }
}

function warmPrograms(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  list: Tuned[],
) {
  renderer.compile(scene, camera);
  const bodies = list.filter((item) => item.role === "body");
  for (const item of bodies) {
    item.material.map = null;
    item.material.needsUpdate = true;
  }
  renderer.compile(scene, camera);
  for (const item of bodies) {
    item.material.map = item.original.map;
    item.material.needsUpdate = true;
  }
  const glasses = list.filter(
    (item): item is Tuned & { material: THREE.MeshPhysicalMaterial } =>
      item.role === "glass" && item.material instanceof THREE.MeshPhysicalMaterial,
  );
  for (const item of glasses) {
    item.material.transmission = item.material.transmission > 0 ? 0 : 1;
    item.material.needsUpdate = true;
  }
  renderer.compile(scene, camera);
  for (const item of glasses) {
    item.material.transmission = item.original.transmission;
    item.material.needsUpdate = true;
  }
  renderer.compile(scene, camera);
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

const HOTSPOT_LABEL: Record<string, string> = {
  brakes: "Frenos",
  wheels: "Ruedas",
  rims: "Llantas",
  "rims-offset": "Llantas",
  glass: "Lunas",
  body: "Pintura",
  engine: "Aceite",
};

function FollowHotspot({
  node,
  label,
  place,
  slot,
}: {
  node: THREE.Object3D;
  label: string;
  place: "center" | "roof" | "hood";
  slot: string;
}) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const local = useMemo(() => localPoint(node, place), [node, place]);
  const scratch = useMemo(() => new THREE.Vector3(), []);
  const pulse = useRef(0);
  const wasVisible = useRef(false);

  useFrame(({ clock, invalidate }) => {
    const current = group.current;
    const parent = current?.parent;
    if (!current || !parent) return;
    const visible = markerVisible(slot);
    if (visible !== wasVisible.current) {
      wasVisible.current = visible;
      current.visible = visible;
      if (labelRef.current) labelRef.current.style.visibility = visible ? "visible" : "hidden";
      if (visible) pulse.current = clock.elapsedTime;
    }
    if (!visible) return;
    node.localToWorld(scratch.copy(local));
    parent.worldToLocal(scratch);
    current.position.copy(scratch);
    if (!ring.current) return;
    const age = clock.elapsedTime - pulse.current;
    const fade = age < 0.7 ? 1 - age / 0.7 : 0;
    ring.current.scale.setScalar(1 + Math.sin(age * 14) * 0.07 * fade);
    if (fade > 0) invalidate();
  });

  return (
    <group ref={group} visible={false}>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.028, 0.046, 32]} />
        <meshBasicMaterial
          color="#fb923c"
          transparent
          opacity={0.72}
          side={THREE.DoubleSide}
          depthTest={false}
        />
      </mesh>
      <Html center position={[0, 0.1, 0]} zIndexRange={[12, 0]} style={{ pointerEvents: "none" }}>
        <span ref={labelRef} className="cfg-hotspot" style={{ visibility: "hidden" }}>
          {label}
        </span>
      </Html>
    </group>
  );
}

export function GlbCar({
  url,
  doorOpen,
  profile,
}: {
  url: string;
  doorOpen: boolean;
  profile: ModelProfile;
}) {
  const gltf = useGLTF(url, true, true, extendCarLoader);
  const model = useMemo(() => {
    const clone = gltf.scene.clone(true);
    fitToStudio(clone);
    return clone;
  }, [gltf.scene]);
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);

  const tuned = useRef<Tuned[]>([]);
  const door = useRef<THREE.Object3D | null>(null);
  const seen = useRef(-1);
  const glow = useRef(0);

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
    warmPrograms(gl, scene, camera, list);
    applyFinish(list, stageLive.finish);
    seen.current = stageLive.version;

    return () => {
      list.forEach((item) => item.material.dispose());
      tuned.current = [];
      door.current = null;
      seen.current = -1;
    };
  }, [model, profile, gl, scene, camera]);

  useFrame((_, delta) => {
    if (seen.current !== stageLive.version && tuned.current.length > 0) {
      seen.current = stageLive.version;
      applyFinish(tuned.current, stageLive.finish);
      glow.current = stageLive.finish.brakes || stageLive.finish.wheels ? 1 : 0;
    }

    let busy = false;
    if (glow.current > 0) {
      glow.current = Math.max(0, glow.current - delta / 0.65);
      busy = glow.current > 0;
      pulseHighlight(tuned.current, glow.current);
    }

    const hinge = door.current;
    const spec = profile.door;
    if (hinge && spec) {
      const target = doorOpen ? spec.angle : 0;
      if (Math.abs(hinge.rotation[spec.axis] - target) > 0.002) {
        hinge.rotation[spec.axis] = THREE.MathUtils.damp(hinge.rotation[spec.axis], target, 5, delta);
        busy = true;
      }
    }
    if (busy) invalidate();
  });

  const anchors = useMemo(() => {
    return Object.entries(profile.anchors).flatMap(([id, spec]) => {
      const node = model.getObjectByName(spec.node);
      const label = HOTSPOT_LABEL[id];
      return node && label ? [{ id, label, node, place: spec.place }] : [];
    });
  }, [model, profile]);

  return (
    <group>
      <primitive object={model} dispose={null} />
      {anchors.map((anchor) => (
        <FollowHotspot
          key={anchor.id}
          slot={anchor.id}
          node={anchor.node}
          label={anchor.label}
          place={anchor.place}
        />
      ))}
    </group>
  );
}
