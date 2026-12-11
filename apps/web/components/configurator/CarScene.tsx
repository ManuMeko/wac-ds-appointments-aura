"use client";
"use no memo";

import {
  ContactShadows,
  Environment,
  Html,
  MeshReflectorMaterial,
  OrbitControls,
  useProgress,
} from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { damp3 } from "maath/easing";
import {
  Component,
  memo,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentRef,
  type ReactNode,
  type RefObject,
} from "react";
import * as THREE from "three";

import {
  INTRO_CAMERA,
  cameraFrame,
  markersFor,
  modelProfile,
  worldPoint,
} from "@/components/configurator/carLayout";
import { GlbCar } from "@/components/configurator/GlbCar";
import { ProceduralCar } from "@/components/configurator/ProceduralCar";
import {
  publishStage,
  stageLive,
  stageVersion,
  subscribeStage,
  type StageSnapshot,
} from "@/components/configurator/stageLive";
import { type VehicleTypeId } from "@/data/configurator";

const CAMERA_SMOOTH = 0.6;

const INTRO_POSITION = new THREE.Vector3(...INTRO_CAMERA.position);
const INTRO_TARGET = new THREE.Vector3(...INTRO_CAMERA.target);
const POLAR_MIN = 0.55;
const POLAR_MAX = 1.32;

export type StageCommand = {
  id: number;
  action: "left" | "right" | "in" | "out";
};

type CarSceneProps = {
  scale: readonly [number, number, number];
  source: "checking" | "glb" | "procedural";
  vehicleId: VehicleTypeId;
  modelUrl: string;
  lite: boolean;
  introduce: boolean;
  doorOpen: boolean;
  texturesReady: boolean;
  command: StageCommand | null;
  onProgress: (value: number) => void;
  onReady: () => void;
  rendererRef: RefObject<THREE.WebGLRenderer | null>;
};

export function ScenePatch({ focus, brakes, wheels, rims, engine, finish }: StageSnapshot) {
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    publishStage({ focus, brakes, wheels, rims, engine, finish });
    invalidate();
  }, [focus, brakes, wheels, rims, engine, finish, invalidate]);

  return null;
}

class ModelBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Hotspot({
  position,
  label,
}: {
  position: readonly [number, number, number];
  label: string;
}) {
  const ring = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ring.current) return;
    const pulse = 1 + Math.sin(clock.elapsedTime * 3.2) * 0.14;
    ring.current.scale.setScalar(pulse);
  });

  return (
    <group position={[position[0], position[1], position[2]]}>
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
      <Html
        center
        position={[0, 0.18, 0]}
        zIndexRange={[12, 0]}
        style={{ pointerEvents: "none" }}
      >
        <span className="cfg-hotspot">{label}</span>
      </Html>
    </group>
  );
}

function StudioCamera({
  introduce,
  command,
  vehicleId,
}: {
  introduce: boolean;
  command: StageCommand | null;
  vehicleId: VehicleTypeId;
}) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const pointerDown = useRef(false);
  const follow = useRef(false);
  const goalPos = useRef(INTRO_POSITION.clone());
  const goalTarget = useRef(INTRO_TARGET.clone());
  const offset = useRef(new THREE.Vector3());
  const spherical = useRef(new THREE.Spherical());
  const applying = useRef(false);
  const seen = useRef(-1);

  useEffect(() => {
    seen.current = -1;
    invalidate();
  }, [vehicleId, invalidate]);

  useEffect(() => {
    if (!command) return;
    const controls = controlsRef.current;
    if (!controls) return;
    follow.current = false;
    const next = offset.current.copy(camera.position).sub(controls.target);
    const orbit = spherical.current.setFromVector3(next);
    if (command.action === "left") orbit.theta += 0.22;
    if (command.action === "right") orbit.theta -= 0.22;
    if (command.action === "in") orbit.radius = Math.max(2.55, orbit.radius - 0.38);
    if (command.action === "out") orbit.radius = Math.min(9, orbit.radius + 0.38);
    orbit.phi = THREE.MathUtils.clamp(orbit.phi, POLAR_MIN, POLAR_MAX);
    next.setFromSpherical(orbit);
    camera.position.copy(controls.target).add(next);
    controls.update();
    invalidate();
  }, [command, camera, invalidate]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (seen.current !== stageLive.version) {
      seen.current = stageLive.version;
      const frame = cameraFrame(stageLive.focus, modelProfile(vehicleId));
      goalPos.current.set(...frame.position);
      goalTarget.current.set(...frame.target);
      if (!pointerDown.current) follow.current = true;
    }

    let moving = false;
    if (follow.current && !pointerDown.current) {
      const pos = damp3(camera.position, goalPos.current, CAMERA_SMOOTH, delta);
      const aim = damp3(controls.target, goalTarget.current, CAMERA_SMOOTH, delta);
      moving = pos || aim;
      if (!moving) follow.current = false;
    } else if (introduce && !pointerDown.current) {
      moving = true;
      const next = offset.current.copy(camera.position).sub(controls.target);
      const orbit = spherical.current.setFromVector3(next);
      orbit.theta += delta * 0.08;
      orbit.phi = THREE.MathUtils.clamp(orbit.phi, POLAR_MIN, POLAR_MAX);
      orbit.radius = THREE.MathUtils.clamp(orbit.radius, 2.55, 9);
      next.setFromSpherical(orbit);
      camera.position.copy(controls.target).add(next);
    }

    applying.current = true;
    controls.update();
    applying.current = false;
    if (moving || pointerDown.current) invalidate();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.55}
      zoomSpeed={0.7}
      minDistance={2.55}
      maxDistance={9}
      minPolarAngle={POLAR_MIN}
      maxPolarAngle={POLAR_MAX}
      target={INTRO_CAMERA.target}
      onStart={() => {
        pointerDown.current = true;
        follow.current = false;
      }}
      onEnd={() => {
        pointerDown.current = false;
        invalidate();
      }}
      onChange={() => {
        if (applying.current) return;
        follow.current = false;
      }}
    />
  );
}

function Atmosphere({
  play,
  lite,
  rendererRef,
}: {
  play: boolean;
  lite: boolean;
  rendererRef: RefObject<THREE.WebGLRenderer | null>;
}) {
  const spot = useRef<THREE.SpotLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const started = useRef<number | null>(null);

  const invalidate = useThree((state) => state.invalidate);

  useFrame(({ clock }) => {
    const renderer = rendererRef.current;
    if (!play) {
      if (renderer) renderer.toneMappingExposure = 0.32;
      return;
    }
    if (started.current == null) started.current = clock.elapsedTime;
    const t = Math.min(1, (clock.elapsedTime - started.current) / 2.15);
    const eased = 1 - Math.pow(1 - t, 3);
    if (renderer) renderer.toneMappingExposure = 0.32 + eased * 0.82;
    if (key.current) key.current.intensity = 0.35 + eased * 2.35;
    if (spot.current) {
      spot.current.position.x = THREE.MathUtils.lerp(-4.4, 4.4, eased);
      spot.current.intensity = t < 0.78 ? 22 : Math.max(0, 22 * (1 - (t - 0.78) / 0.22));
    }
    if (t < 1) invalidate();
  });

  return (
    <>
      <color attach="background" args={["#0c0b0a"]} />
      <ambientLight intensity={lite ? 0.62 : 0.16} />
      <directionalLight
        ref={key}
        position={[4.6, 6.4, 3.4]}
        intensity={0.35}
        color="#fff8f2"
      />
      <directionalLight position={[-5.2, 2.6, -2.2]} intensity={0.55} color="#c9d6e8" />
      <directionalLight position={[2.8, 2.4, -5.2]} intensity={1.35} color="#fff1e4" />
      <directionalLight position={[-2.2, 1.8, -4.6]} intensity={0.85} color="#d6e4f5" />
      <spotLight
        ref={spot}
        position={[-4.4, 3.6, 1.4]}
        angle={0.5}
        penumbra={0.86}
        intensity={0}
        color="#fff4e6"
        distance={16}
      />
      <ModelBoundary fallback={null}>
        <Suspense fallback={null}>
          <Environment
            preset="warehouse"
            background={false}
            environmentIntensity={play ? (lite ? 0.72 : 1.05) : 0.28}
          />
        </Suspense>
      </ModelBoundary>
      <ContactShadows
        position={[0, 0.004, 0]}
        opacity={0.5}
        scale={14}
        blur={2.6}
        far={4.2}
        color="#000000"
        frames={lite ? 40 : Infinity}
        resolution={lite ? 256 : 512}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[160, 160]} />
        {lite ? (
          <meshStandardMaterial color="#12100e" metalness={0.74} roughness={0.36} />
        ) : (
          <MeshReflectorMaterial
            resolution={512}
            blur={[280, 90]}
            mixBlur={1}
            mixStrength={0.85}
            roughness={0.55}
            metalness={0.62}
            mirror={0.32}
            color="#0c0b0a"
            minDepthThreshold={0.35}
            maxDepthThreshold={1.25}
            depthScale={1}
          />
        )}
      </mesh>
    </>
  );
}

function LoadSignals({
  source,
  onProgress,
}: {
  source: CarSceneProps["source"];
  onProgress: (value: number) => void;
}) {
  const { active, progress } = useProgress();

  useEffect(() => {
    if (source === "checking") return;
    if (active || progress > 0) onProgress(active ? progress : 100);
  }, [active, progress, source, onProgress]);

  return null;
}

function ReadyFlag({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return null;
}

function ModelSwap({
  url,
  doorOpen,
  profile,
}: {
  url: string;
  doorOpen: boolean;
  profile: ReturnType<typeof modelProfile>;
}) {
  const [shown, setShown] = useState({ url, profile });
  const leaving = useRef(false);
  const amount = useRef(1);
  const group = useRef<THREE.Group>(null);
  const next = useRef({ url, profile });
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    next.current = { url, profile };
    if (url !== shown.url) leaving.current = true;
  }, [url, profile, shown.url]);

  useFrame((_, delta) => {
    const node = group.current;
    if (!node) return;
    const goal = leaving.current ? 0 : 1;
    amount.current = THREE.MathUtils.damp(amount.current, goal, 5.5, delta);
    const reveal = amount.current;
    node.position.x = (1 - reveal) * 2.4;
    node.scale.setScalar(0.88 + 0.12 * reveal);
    if (leaving.current && reveal < 0.04) {
      leaving.current = false;
      setShown({ url: next.current.url, profile: next.current.profile });
    }
    if (Math.abs(reveal - goal) > 0.004 || leaving.current) invalidate();
  });

  return (
    <group ref={group}>
      <GlbCar url={shown.url} doorOpen={doorOpen} profile={shown.profile} />
    </group>
  );
}

function LiveProcedural() {
  const version = useSyncExternalStore(subscribeStage, stageVersion, stageVersion);
  void version;
  return <ProceduralCar finish={stageLive.finish} />;
}

function LiveMarkers({ scaleY }: { scaleY: number }) {
  const version = useSyncExternalStore(subscribeStage, stageVersion, stageVersion);
  void version;
  const markers = markersFor({
    brakes: stageLive.brakes,
    wheels: stageLive.wheels,
    engine: stageLive.engine,
    rims: stageLive.rims,
    focus: stageLive.focus,
  });

  return markers.map((marker) => {
    const position = marker.scaleY
      ? worldPoint(marker.position, [1, scaleY, 1], true)
      : marker.position;
    return <Hotspot key={marker.id} position={position} label={marker.label} />;
  });
}

function CarSceneView({
  scale,
  source,
  vehicleId,
  modelUrl,
  lite,
  introduce,
  doorOpen,
  texturesReady,
  command,
  onProgress,
  onReady,
  rendererRef,
}: CarSceneProps) {
  const profile = modelProfile(vehicleId);

  return (
    <>
      <Atmosphere play={introduce} lite={lite} rendererRef={rendererRef} />
      <StudioCamera introduce={introduce} command={command} vehicleId={vehicleId} />
      <group scale={[scale[0], 1, scale[2]]}>
        <ModelBoundary
          fallback={
            <>
              <LiveProcedural />
              <ReadyFlag onReady={onReady} />
            </>
          }
        >
          <Suspense fallback={null}>
            {source === "glb" && texturesReady ? (
              <ModelSwap url={modelUrl} doorOpen={doorOpen} profile={profile} />
            ) : source === "procedural" ? (
              <LiveProcedural />
            ) : null}
            {source === "procedural" || (source === "glb" && texturesReady) ? (
              <ReadyFlag onReady={onReady} />
            ) : null}
          </Suspense>
        </ModelBoundary>
        {source === "glb" ? null : <LiveMarkers scaleY={scale[1]} />}
      </group>
      <LoadSignals source={source} onProgress={onProgress} />
      <PauseWhenHidden />
    </>
  );
}

export const CarScene = memo(CarSceneView);

function PauseWhenHidden() {
  const set = useThree((state) => state.set);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const onChange = () => {
      set({ frameloop: document.hidden ? "never" : "demand" });
      if (!document.hidden) invalidate();
    };
    document.addEventListener("visibilitychange", onChange);
    return () => {
      document.removeEventListener("visibilitychange", onChange);
      set({ frameloop: "demand" });
    };
  }, [set, invalidate]);

  return null;
}
