"use client";
"use no memo";

/**
 * Coche de estudio hecho con geometrías.
 * Es el recambio hasta que exista public/models/car-generic.glb
 * (CC0 o CC-BY, sin marca ni logotipos).
 */

import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { CAR_LAYOUT } from "@/components/configurator/carLayout";

export type ProceduralFinish = {
  paint: string;
  rimColor: string;
  rimMetalness: number;
  rimRoughness: number;
  glassColor: string;
  glassOpacity: number;
  glassTransmission: number;
  glassRoughness: number;
  bodyScaleY: number;
  brakes: boolean;
  wheels: boolean;
  lite: boolean;
  paintActive: boolean;
  rimsActive: boolean;
  glassActive: boolean;
};

function createBodyGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-2.06, 0.3);
  shape.lineTo(-2.08, 0.5);
  shape.bezierCurveTo(-1.9, 0.76, -1.5, 0.84, -0.95, 0.8);
  shape.lineTo(0.55, 0.76);
  shape.lineTo(1.2, 0.72);
  shape.bezierCurveTo(1.75, 0.7, 2.08, 0.6, 2.18, 0.44);
  shape.lineTo(2.16, 0.3);
  shape.closePath();

  const width = 1.7;
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.05,
    bevelSegments: 4,
    curveSegments: 18,
  });
  geometry.translate(0, 0, -width / 2);
  geometry.computeVertexNormals();
  return geometry;
}

function paintMetalness(hex: string) {
  const red = Number.parseInt(hex.slice(1, 3), 16);
  const green = Number.parseInt(hex.slice(3, 5), 16);
  const blue = Number.parseInt(hex.slice(5, 7), 16);
  return (red + green + blue) / 3 > 170 ? 0.28 : 0.58;
}

function Fender({
  position,
  finish,
}: {
  position: [number, number, number];
  finish: ProceduralFinish;
}) {
  return (
    <mesh position={[position[0], position[1] + 0.06, position[2]]} scale={[1.2, 0.72, 1.05]}>
      <sphereGeometry args={[0.42, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
      <meshPhysicalMaterial
        color={finish.paint}
        metalness={paintMetalness(finish.paint)}
        roughness={0.28}
        clearcoat={1}
        clearcoatRoughness={0.08}
        envMapIntensity={1.2}
      />
    </mesh>
  );
}

function Wheel({
  position,
  outer,
  finish,
  brakes,
  wheels,
}: {
  position: [number, number, number];
  outer: number;
  finish: ProceduralFinish;
  brakes: boolean;
  wheels: boolean;
}) {
  return (
    <group position={position} rotation={[0, 0, Math.PI / 2]}>
      <mesh>
        <cylinderGeometry args={[0.34, 0.34, 0.22, 40]} />
        <meshStandardMaterial
          color={wheels ? "#2a211c" : "#161616"}
          roughness={0.72}
          metalness={0.08}
          emissive={wheels ? "#f97316" : "#000000"}
          emissiveIntensity={wheels ? 0.22 : 0}
        />
      </mesh>
      <mesh position={[0, outer * 0.55, 0]}>
        <cylinderGeometry args={[0.23, 0.23, 0.08, 32]} />
        <meshStandardMaterial
          color={finish.rimColor}
          metalness={finish.rimMetalness}
          roughness={finish.rimRoughness}
        />
      </mesh>
      {Array.from({ length: 5 }, (_, index) => (
        <mesh
          key={index}
          position={[0, outer * 0.62, 0]}
          rotation={[0, (index * Math.PI) / 5, 0]}
        >
          <boxGeometry args={[0.045, 0.03, 0.4]} />
          <meshStandardMaterial
            color={finish.rimColor}
            metalness={finish.rimMetalness}
            roughness={finish.rimRoughness}
          />
        </mesh>
      ))}
      <mesh position={[0, outer * 0.7, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.04, 20]} />
        <meshStandardMaterial
          color={finish.rimColor}
          metalness={finish.rimMetalness}
          roughness={Math.min(0.8, finish.rimRoughness + 0.1)}
        />
      </mesh>
      <mesh position={[0, -outer * 0.35, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.035, 28]} />
        <meshStandardMaterial
          color={brakes ? "#ffb07a" : "#9aa0a6"}
          metalness={0.85}
          roughness={0.32}
          emissive={brakes ? "#f97316" : "#000000"}
          emissiveIntensity={brakes ? 0.85 : 0}
        />
      </mesh>
      <mesh position={[0, -outer * 0.48, 0.12]} rotation={[0, 0, outer > 0 ? 0.4 : -0.4]}>
        <boxGeometry args={[0.05, 0.07, 0.14]} />
        <meshStandardMaterial
          color={brakes ? "#fb923c" : "#3f3f46"}
          metalness={0.4}
          roughness={0.45}
          emissive={brakes ? "#f97316" : "#000000"}
          emissiveIntensity={brakes ? 0.7 : 0}
        />
      </mesh>
    </group>
  );
}

export function ProceduralCar({ finish }: { finish: ProceduralFinish }) {
  const body = useMemo(() => createBodyGeometry(), []);

  useEffect(() => () => body.dispose(), [body]);

  const glassTransmission = finish.lite ? 0 : finish.glassTransmission;

  return (
    <group>
      <group scale={[1, finish.bodyScaleY, 1]}>
        <mesh geometry={body} rotation={[0, -Math.PI / 2, 0]} castShadow>
          <meshPhysicalMaterial
            color={finish.paint}
            metalness={paintMetalness(finish.paint)}
            roughness={0.26}
            clearcoat={1}
            clearcoatRoughness={0.07}
            envMapIntensity={1.3}
          />
        </mesh>

        <mesh position={[0, 0.92, 0.02]}>
          <boxGeometry args={[1.42, 0.4, 1.38]} />
          <meshStandardMaterial color="#0c0b0a" roughness={1} metalness={0} />
        </mesh>

        <mesh position={[0, 1.14, -0.02]}>
          <boxGeometry args={[1.5, 0.06, 1.52]} />
          <meshPhysicalMaterial
            color={finish.paint}
            metalness={paintMetalness(finish.paint)}
            roughness={0.24}
            clearcoat={1}
            clearcoatRoughness={0.07}
          />
        </mesh>

        <mesh position={[0, 1.02, 0.72]} rotation={[-0.58, 0, 0]}>
          <boxGeometry args={[1.36, 0.025, 0.7]} />
          <meshPhysicalMaterial
            color={finish.glassColor}
            roughness={finish.glassRoughness}
            metalness={0}
            transmission={glassTransmission}
            thickness={0.35}
            ior={1.45}
            transparent
            opacity={finish.lite ? Math.max(finish.glassOpacity, 0.45) : finish.glassOpacity}
            envMapIntensity={1.4}
          />
        </mesh>

        <mesh position={[0, 1.02, -0.78]} rotation={[0.52, 0, 0]}>
          <boxGeometry args={[1.26, 0.025, 0.56]} />
          <meshPhysicalMaterial
            color={finish.glassColor}
            roughness={finish.glassRoughness}
            metalness={0}
            transmission={glassTransmission}
            thickness={0.3}
            ior={1.45}
            transparent
            opacity={finish.lite ? Math.max(finish.glassOpacity, 0.5) : finish.glassOpacity}
          />
        </mesh>

        {[0.78, -0.78].map((side) => (
          <mesh key={side} position={[side, 0.98, -0.02]}>
            <boxGeometry args={[0.03, 0.32, 1.2]} />
            <meshPhysicalMaterial
              color={finish.glassColor}
              roughness={finish.glassRoughness}
              transmission={glassTransmission}
              thickness={0.2}
              transparent
              opacity={finish.lite ? Math.max(finish.glassOpacity, 0.5) : finish.glassOpacity}
            />
          </mesh>
        ))}

        <mesh position={[0, 0.5, 2.2]}>
          <boxGeometry args={[0.92, 0.16, 0.04]} />
          <meshStandardMaterial color="#101010" metalness={0.55} roughness={0.42} />
        </mesh>
        {[-0.04, 0, 0.04].map((offset) => (
          <mesh key={offset} position={[0, 0.5 + offset, 2.23]}>
            <boxGeometry args={[0.78, 0.008, 0.012]} />
            <meshStandardMaterial color="#b7bdc6" metalness={0.95} roughness={0.22} />
          </mesh>
        ))}

        {[0.52, -0.52].map((side) => (
          <mesh key={`head-${side}`} position={[side, 0.52, 2.16]}>
            <boxGeometry args={[0.34, 0.1, 0.05]} />
            <meshStandardMaterial
              color="#fff6ea"
              emissive="#fff1d6"
              emissiveIntensity={1.4}
              roughness={0.25}
              metalness={0.15}
            />
          </mesh>
        ))}
        {[0.58, -0.58].map((side) => (
          <mesh key={`tail-${side}`} position={[side, 0.58, -2.08]}>
            <boxGeometry args={[0.32, 0.08, 0.04]} />
            <meshStandardMaterial
              color="#e11d48"
              emissive="#be123c"
              emissiveIntensity={0.7}
              roughness={0.35}
            />
          </mesh>
        ))}

        <mesh position={[0, 0.4, 2.22]}>
          <boxGeometry args={[0.36, 0.1, 0.012]} />
          <meshStandardMaterial color="#e7e5e4" roughness={0.55} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.48, -2.1]}>
          <boxGeometry args={[0.32, 0.09, 0.012]} />
          <meshStandardMaterial color="#e7e5e4" roughness={0.55} metalness={0.05} />
        </mesh>

        {[1.02, -1.02].map((side) => (
          <mesh key={`mirror-${side}`} position={[side, 0.86, 0.42]}>
            <boxGeometry args={[0.16, 0.08, 0.1]} />
            <meshPhysicalMaterial
              color={finish.paint}
              metalness={paintMetalness(finish.paint)}
              roughness={0.28}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>
        ))}
      </group>

      {[1, -1].map((side) => (
        <group key={side}>
          <Fender
            position={[side * CAR_LAYOUT.wheelX, CAR_LAYOUT.wheelY, CAR_LAYOUT.frontZ]}
            finish={finish}
          />
          <Wheel
            position={[side * CAR_LAYOUT.wheelX, CAR_LAYOUT.wheelY, CAR_LAYOUT.frontZ]}
            outer={-side}
            finish={finish}
            brakes={finish.brakes}
            wheels={finish.wheels}
          />
          <Fender
            position={[side * CAR_LAYOUT.wheelX, CAR_LAYOUT.wheelY, CAR_LAYOUT.rearZ]}
            finish={finish}
          />
          <Wheel
            position={[side * CAR_LAYOUT.wheelX, CAR_LAYOUT.wheelY, CAR_LAYOUT.rearZ]}
            outer={-side}
            finish={finish}
            brakes={finish.brakes}
            wheels={finish.wheels}
          />
        </group>
      ))}
    </group>
  );
}
