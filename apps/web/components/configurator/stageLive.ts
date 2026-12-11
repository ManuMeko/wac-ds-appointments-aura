import {
  DEFAULT_GLASS_ID,
  DEFAULT_PAINT_ID,
  DEFAULT_RIM_ID,
  glassById,
  paintById,
  rimById,
  type ConfiguratorZone,
} from "@/data/configurator";
import type { ProceduralFinish } from "@/components/configurator/ProceduralCar";

const paint = paintById(DEFAULT_PAINT_ID);
const rim = rimById(DEFAULT_RIM_ID);
const glass = glassById(DEFAULT_GLASS_ID);

export type StageSnapshot = {
  focus: ConfiguratorZone | null;
  brakes: boolean;
  wheels: boolean;
  rims: boolean;
  engine: boolean;
  finish: ProceduralFinish;
};

export const stageLive: StageSnapshot & { version: number } = {
  version: 0,
  focus: null,
  brakes: false,
  wheels: false,
  rims: false,
  engine: false,
  finish: {
    paint: paint.color,
    rimColor: rim.color,
    rimMetalness: rim.metalness,
    rimRoughness: rim.roughness,
    glassColor: glass.color,
    glassOpacity: glass.opacity,
    glassTransmission: glass.transmission,
    glassRoughness: glass.roughness,
    bodyScaleY: 1,
    brakes: false,
    wheels: false,
    lite: false,
    paintActive: false,
    rimsActive: false,
    glassActive: false,
  },
};

const listeners = new Set<() => void>();

export function publishStage(next: StageSnapshot) {
  stageLive.focus = next.focus;
  stageLive.brakes = next.brakes;
  stageLive.wheels = next.wheels;
  stageLive.rims = next.rims;
  stageLive.engine = next.engine;
  stageLive.finish = next.finish;
  stageLive.version += 1;
  listeners.forEach((listener) => listener());
}

export function subscribeStage(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function stageVersion() {
  return stageLive.version;
}

export function markerVisible(id: string) {
  if (id === "brakes") return stageLive.brakes;
  if (id === "wheels") return stageLive.wheels;
  if (id === "engine") return stageLive.engine;
  if (id === "glass") return stageLive.focus === "glass";
  if (id === "body") return stageLive.focus === "body";
  if (id === "rims") return stageLive.focus === "rims" && !stageLive.brakes;
  if (id === "rims-offset") return stageLive.rims && stageLive.focus === "rims" && stageLive.brakes;
  return false;
}
