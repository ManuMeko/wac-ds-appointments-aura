import type { ConfiguratorZone, VehicleTypeId } from "@/data/configurator";

/**
 * Puntos del coche de geometría, en el grupo que escala ancho y largo.
 * El alto (Y) de capó y cabina se escala aparte; las ruedas no.
 * X positivo es el lado cercano a la cámara de tres cuartos.
 */
export const CAR_LAYOUT = {
  wheelX: 0.98,
  frontZ: 1.24,
  rearZ: -1.55,
  wheelY: 0.54,
  hood: [0.2, 0.74, 1.62] as const,
  cabin: [0.45, 0.92, 0.35] as const,
  roof: [0, 1.18, -0.2] as const,
};

export type MarkerSpec = {
  id: string;
  label: string;
  position: readonly [number, number, number];
  scaleY: boolean;
};

export function markersFor(input: {
  brakes: boolean;
  wheels: boolean;
  engine: boolean;
  rims: boolean;
  focus: ConfiguratorZone | null;
}): MarkerSpec[] {
  const markers: MarkerSpec[] = [];
  const wheelY = CAR_LAYOUT.wheelY;
  const wheelX = CAR_LAYOUT.wheelX;

  if (input.brakes) {
    markers.push({
      id: "brakes",
      label: "Frenos",
      position: [wheelX, wheelY, CAR_LAYOUT.frontZ],
      scaleY: false,
    });
  }

  if (input.wheels) {
    markers.push({
      id: "wheels",
      label: "Ruedas",
      position: [wheelX, wheelY, CAR_LAYOUT.rearZ],
      scaleY: false,
    });
  }

  if (input.engine) {
    markers.push({
      id: "engine",
      label: "Aceite",
      position: CAR_LAYOUT.hood,
      scaleY: true,
    });
  }

  if (input.focus === "rims" && !input.brakes) {
    markers.push({
      id: "rims",
      label: "Llantas",
      position: [wheelX, wheelY, CAR_LAYOUT.frontZ],
      scaleY: false,
    });
  }

  if (input.focus === "glass") {
    markers.push({
      id: "glass",
      label: "Lunas",
      position: CAR_LAYOUT.cabin,
      scaleY: true,
    });
  }

  if (input.focus === "body") {
    markers.push({
      id: "body",
      label: "Pintura",
      position: CAR_LAYOUT.roof,
      scaleY: true,
    });
  }

  if (input.rims && input.focus === "rims" && input.brakes) {
    markers.push({
      id: "rims-offset",
      label: "Llantas",
      position: [wheelX, wheelY + 0.18, CAR_LAYOUT.frontZ],
      scaleY: false,
    });
  }

  return markers;
}

export function worldPoint(
  point: readonly [number, number, number],
  scale: readonly [number, number, number],
  scaleY: boolean,
): [number, number, number] {
  return [
    point[0] * scale[0],
    scaleY ? point[1] * scale[1] : point[1],
    point[2] * scale[2],
  ];
}

export type DoorSpec = {
  node: string;
  axis: "x" | "y" | "z";
  angle: number;
};

export type AnchorPlace = "center" | "roof" | "hood";

export type ModelProfile = {
  id: VehicleTypeId;
  paint: readonly string[];
  glass: readonly string[];
  rims: readonly string[];
  tires: readonly string[];
  brakes: readonly string[];
  door: DoorSpec | null;
  hide: readonly string[];
  stripLogos: boolean;
  /** Un poco más de clearcoat y metal en los modelos tevy. */
  enhance: boolean;
  anchors: Record<string, { node: string; place: AnchorPlace }>;
  points: Record<"brakes" | "wheels" | "engine" | "glass" | "body" | "rims", readonly [number, number, number]>;
  camera: {
    position: readonly [number, number, number];
    target: readonly [number, number, number];
  };
};

const TEVY_WHEEL = {
  rims: ["rim_paint", "rim_machined"],
  tires: ["tire"],
  brakes: ["brake_disc", "caliper"],
} as const;

export const MODEL_PROFILES: Record<VehicleTypeId, ModelProfile> = {
  compacto: {
    id: "compacto",
    paint: ["paint_body", "paint"],
    glass: ["glass"],
    ...TEVY_WHEEL,
    door: null,
    hide: [],
    stripLogos: false,
    enhance: true,
    anchors: {
      brakes: { node: "wheel_FL", place: "center" },
      wheels: { node: "wheel_RL", place: "center" },
      rims: { node: "wheel_FL", place: "center" },
      "rims-offset": { node: "wheel_RL", place: "center" },
      glass: { node: "glass_windshield", place: "center" },
      body: { node: "body", place: "roof" },
      engine: { node: "body", place: "hood" },
    },
    points: {
      brakes: [0.77, 0.32, 1.22],
      wheels: [0.77, 0.32, -1.38],
      rims: [0.77, 0.32, 1.22],
      engine: [0.15, 0.78, 1.55],
      glass: [0.35, 1.15, 0.43],
      body: [0, 1.4, -0.15],
    },
    camera: { position: [3.15, 1.18, 5.85], target: [0, 0.62, 0] },
  },
  berlina: {
    id: "berlina",
    paint: ["paint_body", "paint"],
    glass: ["glass"],
    ...TEVY_WHEEL,
    door: { node: "door_FL", axis: "y", angle: -1.05 },
    hide: [],
    stripLogos: false,
    enhance: true,
    anchors: {
      brakes: { node: "wheel_FL", place: "center" },
      wheels: { node: "wheel_RL", place: "center" },
      rims: { node: "wheel_FL", place: "center" },
      "rims-offset": { node: "wheel_RL", place: "center" },
      glass: { node: "glass_windshield", place: "center" },
      body: { node: "body", place: "roof" },
      engine: { node: "bonnet", place: "center" },
    },
    points: {
      brakes: [0.8, 0.33, 1.48],
      wheels: [0.8, 0.33, -1.36],
      rims: [0.8, 0.33, 1.48],
      engine: [0.15, 0.95, 1.55],
      glass: [0.4, 1.12, 0.57],
      body: [0, 1.38, -0.2],
    },
    camera: { position: [3.55, 1.22, 6.7], target: [0, 0.62, 0] },
  },
  suv: {
    id: "suv",
    paint: ["paint_body", "paint"],
    glass: ["glass"],
    ...TEVY_WHEEL,
    door: null,
    hide: [],
    stripLogos: false,
    enhance: true,
    anchors: {
      brakes: { node: "wheel_FL", place: "center" },
      wheels: { node: "wheel_RL", place: "center" },
      rims: { node: "wheel_FL", place: "center" },
      "rims-offset": { node: "wheel_RL", place: "center" },
      glass: { node: "glass_windshield", place: "center" },
      body: { node: "body", place: "roof" },
      engine: { node: "body", place: "hood" },
    },
    points: {
      brakes: [0.81, 0.36, 1.39],
      wheels: [0.81, 0.36, -1.37],
      rims: [0.81, 0.36, 1.39],
      engine: [0.15, 0.95, 1.7],
      glass: [0.4, 1.3, 0.42],
      body: [0, 1.62, -0.15],
    },
    camera: { position: [3.45, 1.38, 6.45], target: [0, 0.72, 0] },
  },
  furgoneta: {
    id: "furgoneta",
    paint: ["paint_body", "paint"],
    glass: ["glass", "glass_privacy"],
    ...TEVY_WHEEL,
    door: { node: "door_FL", axis: "y", angle: -1.05 },
    hide: [],
    stripLogos: false,
    enhance: true,
    anchors: {
      brakes: { node: "wheel_FL", place: "center" },
      wheels: { node: "wheel_RL", place: "center" },
      rims: { node: "wheel_FL", place: "center" },
      "rims-offset": { node: "wheel_RL", place: "center" },
      glass: { node: "glass_windshield", place: "center" },
      body: { node: "body", place: "roof" },
      engine: { node: "bonnet", place: "center" },
    },
    points: {
      brakes: [0.85, 0.37, 1.57],
      wheels: [0.85, 0.37, -1.43],
      rims: [0.85, 0.37, 1.57],
      engine: [0.15, 1.05, 1.85],
      glass: [0.45, 1.32, 1.08],
      body: [0, 1.65, -0.1],
    },
    camera: { position: [3.9, 1.5, 7.25], target: [0, 0.78, 0] },
  },
  deportivo: {
    id: "deportivo",
    paint: ["Paint 1 Carmine", "Paint 2 Carmine"],
    glass: ["Glass"],
    rims: ["Rim1", "Rim2"],
    tires: ["Tireside", "Tiretread"],
    brakes: ["Brake", "Disc"],
    door: { node: "BodyDoorLColor1", axis: "z", angle: -1.05 },
    hide: ["InteriorSteeringEmblem", "License Plate"],
    stripLogos: true,
    enhance: false,
    anchors: {
      brakes: { node: "WheelFrontLBrakeDisc", place: "center" },
      wheels: { node: "WheelRearL", place: "center" },
      rims: { node: "WheelFrontLRim", place: "center" },
      "rims-offset": { node: "WheelRearLRim", place: "center" },
      glass: { node: "BodyWindshield", place: "center" },
      body: { node: "BodyRoofPanel", place: "center" },
      engine: { node: "BodyHood", place: "center" },
    },
    points: {
      brakes: [0.98, 0.54, 1.25],
      wheels: [0.99, 0.54, -1.55],
      rims: [0.98, 0.54, 1.25],
      engine: [0.2, 0.74, 1.62],
      glass: [0.45, 0.92, 0.35],
      body: [0, 1.18, -0.2],
    },
    camera: { position: [3.35, 1.28, 6.15], target: [0, 0.55, 0.05] },
  },
};

export function modelProfile(id: VehicleTypeId): ModelProfile {
  return MODEL_PROFILES[id];
}

export const INTRO_CAMERA = {
  position: [4.6, 1.7, 8.2] as [number, number, number],
  target: [0, 0.62, 0] as [number, number, number],
};

export function cameraFrame(focus: ConfiguratorZone | null, profile: ModelProfile): {
  position: [number, number, number];
  target: [number, number, number];
} {
  const home = {
    position: [...profile.camera.position] as [number, number, number],
    target: [...profile.camera.target] as [number, number, number],
  };
  if (!focus || focus === "body") return home;

  const key = focus === "rims" ? "rims" : focus === "brakes" ? "brakes" : focus === "wheels" ? "wheels" : focus === "engine" ? "engine" : "glass";
  const target = [...profile.points[key]] as [number, number, number];

  if (focus === "brakes" || focus === "rims") {
    return { target, position: [target[0] + 1.35, target[1] + 0.42, target[2] + 1.15] };
  }
  if (focus === "wheels") {
    return { target, position: [target[0] + 1.45, target[1] + 0.46, target[2] + 0.2] };
  }
  if (focus === "engine") {
    return { target, position: [target[0] + 1.15, target[1] + 0.9, target[2] + 1.35] };
  }
  return { target, position: [target[0] + 1.6, target[1] + 0.45, target[2] + 1.7] };
}
