"use client";
"use no memo";

import { useGLTF } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { memo, useEffect, useRef, useState } from "react";
import * as THREE from "three";

import {
  CarScene,
  ScenePatch,
  type StageCommand,
} from "@/components/configurator/CarScene";
import { INTRO_CAMERA } from "@/components/configurator/carLayout";
import { extendCarLoader, prepareCarModel } from "@/components/configurator/GlbCar";
import type { ProceduralFinish } from "@/components/configurator/ProceduralCar";
import {
  VEHICLE_TYPES,
  type ConfiguratorZone,
  type VehicleTypeId,
} from "@/data/configurator";

type ConfiguratorCanvasProps = {
  finish: ProceduralFinish;
  scale: readonly [number, number, number];
  focus: ConfiguratorZone | null;
  brakes: boolean;
  wheels: boolean;
  rims: boolean;
  engine: boolean;
  vehicleId: VehicleTypeId;
  modelUrl: string;
  lite: boolean;
  introduce: boolean;
  doorOpen: boolean;
  command: StageCommand | null;
  onProgress: (value: number) => void;
  onReady: () => void;
};

function hasModel(response: Response) {
  if (!response.ok) return false;
  const type = response.headers.get("content-type") ?? "";
  return !type.includes("text/html");
}

function ConfiguratorCanvasView(props: ConfiguratorCanvasProps) {
  const [source, setSource] = useState<"checking" | "glb" | "procedural">("checking");
  const [texturesReady, setTexturesReady] = useState(false);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const firstModel = useRef(props.modelUrl);

  useEffect(() => {
    const modelUrl = firstModel.current;
    const controller = new AbortController();
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (!cancelled) setSource("procedural");
      controller.abort();
    }, 4000);

    fetch(modelUrl, { method: "HEAD", signal: controller.signal })
      .then((response) => {
        if (cancelled) return;
        window.clearTimeout(timer);
        setSource(hasModel(response) ? "glb" : "procedural");
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setSource("procedural");
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  return (
    <Canvas
      className="cfg-canvas"
      dpr={[1, 2]}
      frameloop="demand"
      camera={{ position: INTRO_CAMERA.position, fov: 32, near: 0.1, far: 40 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      onCreated={({ gl }) => {
        rendererRef.current = gl;
        gl.setClearColor("#070605", 1);
        const cap = props.lite ? 1.5 : 2;
        gl.setPixelRatio(Math.min(cap, window.devicePixelRatio || 1));
        gl.toneMappingExposure = 0.32;
        prepareCarModel(gl);
        for (const vehicle of VEHICLE_TYPES) {
          useGLTF.preload(vehicle.modelUrl, true, true, extendCarLoader);
        }
        setTexturesReady(true);
      }}
    >
      <ScenePatch
        focus={props.focus}
        brakes={props.brakes}
        wheels={props.wheels}
        rims={props.rims}
        engine={props.engine}
        finish={props.finish}
      />
      <CarScene
        scale={props.scale}
        source={source}
        vehicleId={props.vehicleId}
        modelUrl={props.modelUrl}
        lite={props.lite}
        introduce={props.introduce}
        doorOpen={props.doorOpen}
        texturesReady={texturesReady}
        command={props.command}
        onProgress={props.onProgress}
        onReady={props.onReady}
        rendererRef={rendererRef}
      />
    </Canvas>
  );
}

export const ConfiguratorCanvas = memo(ConfiguratorCanvasView);
