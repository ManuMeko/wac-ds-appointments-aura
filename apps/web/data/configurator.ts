/**
 * EJEMPLO — precios y acabados del configurador.
 *
 * Rangos de demostración para el prototipo de Motorline.
 * Edita estos importes antes de enseñárselos a un cliente:
 * no salen del API y no son un presupuesto cerrado.
 */

export const CONFIGURATOR_DISCLAIMER =
  "Precio orientativo. El precio final se confirma tras revisar el vehículo.";

export const CONFIGURATOR_MODEL_URL = "/models/hatchback.glb";

export type VehicleTypeId = "compacto" | "berlina" | "suv" | "furgoneta" | "deportivo";

export type ConfiguratorZone =
  | "brakes"
  | "wheels"
  | "engine"
  | "body"
  | "rims"
  | "glass";

export type VehicleType = {
  id: VehicleTypeId;
  label: string;
  modelUrl: string;
  /** Escala X, alto, largo del recambio procedural. Los GLB ya traen su tamaño. */
  scale: readonly [number, number, number];
};

export const VEHICLE_TYPES: readonly VehicleType[] = [
  { id: "compacto", label: "Compacto", modelUrl: "/models/hatchback.glb", scale: [1, 1, 1] },
  { id: "berlina", label: "Berlina", modelUrl: "/models/family-sedan.glb", scale: [1, 1, 1] },
  { id: "suv", label: "SUV", modelUrl: "/models/suv.glb", scale: [1, 1, 1] },
  { id: "furgoneta", label: "Furgoneta", modelUrl: "/models/family-minivan.glb", scale: [1, 1, 1] },
  { id: "deportivo", label: "Deportivo", modelUrl: "/models/car-generic.glb", scale: [1, 1, 1] },
];

export type ConfiguratorService = {
  id: string;
  name: string;
  description: string;
  kind: "mechanical" | "visual";
  zone: ConfiguratorZone;
  /** EJEMPLO. Euros, sin IVA desglosado. */
  priceMin: number;
  /** EJEMPLO. */
  priceMax: number;
  /** Slug del catálogo público, si existe. Si no, la cita solo lleva las notas. */
  bookingSlug?: string;
};

export const CONFIGURATOR_SERVICES: readonly ConfiguratorService[] = [
  {
    id: "frenos",
    name: "Frenos",
    description: "Pastillas, discos y revisión del circuito.",
    kind: "mechanical",
    zone: "brakes",
    priceMin: 120,
    priceMax: 380,
    bookingSlug: "frenos",
  },
  {
    id: "neumaticos",
    name: "Ruedas y neumáticos",
    description: "Montaje, equilibrado y válvula.",
    kind: "mechanical",
    zone: "wheels",
    priceMin: 180,
    priceMax: 640,
    bookingSlug: "neumaticos",
  },
  {
    id: "aceite",
    name: "Cambio de aceite",
    description: "Aceite y filtro, según la especificación del motor.",
    kind: "mechanical",
    zone: "engine",
    priceMin: 69,
    priceMax: 160,
    bookingSlug: "aceite-filtros",
  },
  {
    id: "pintura",
    name: "Pintura",
    description: "Color de carrocería. En el coche real se confirma el código.",
    kind: "visual",
    zone: "body",
    priceMin: 350,
    priceMax: 1800,
  },
  {
    id: "llantas",
    name: "Llantas",
    description: "Acabado de la llanta, sin cambiar la medida.",
    kind: "visual",
    zone: "rims",
    priceMin: 280,
    priceMax: 960,
  },
  {
    id: "lunas",
    name: "Tintado de lunas",
    description: "Lámina en las lunas laterales y la trasera.",
    kind: "visual",
    zone: "glass",
    priceMin: 90,
    priceMax: 240,
  },
];

export type PaintFinish = {
  id: string;
  name: string;
  color: string;
};

/** EJEMPLO de carta. Seis colores de estudio, sin código de fabricante. */
export const PAINT_FINISHES: readonly PaintFinish[] = [
  { id: "obsidiana", name: "Obsidiana", color: "#141416" },
  { id: "perla", name: "Blanco perla", color: "#f3f0e8" },
  { id: "grafito", name: "Grafito", color: "#3e444c" },
  { id: "noche", name: "Azul noche", color: "#1a2744" },
  { id: "bosque", name: "Verde bosque", color: "#1c3830" },
  { id: "granate", name: "Granate", color: "#6b2430" },
];

export type RimFinish = {
  id: string;
  name: string;
  color: string;
  metalness: number;
  roughness: number;
};

/** EJEMPLO. Cuatro acabados, no un catálogo de llantas. */
export const RIM_FINISHES: readonly RimFinish[] = [
  { id: "cromo", name: "Cromo", color: "#f2f3f5", metalness: 1, roughness: 0.05 },
  { id: "negro", name: "Negro mate", color: "#141416", metalness: 0.72, roughness: 0.62 },
  { id: "bronce", name: "Bronce", color: "#8d6238", metalness: 1, roughness: 0.28 },
  { id: "grafito", name: "Grafito", color: "#3c4148", metalness: 0.94, roughness: 0.34 },
];

export type GlassFinish = {
  id: string;
  name: string;
  color: string;
  opacity: number;
  transmission: number;
  roughness: number;
};

/** EJEMPLO. El tintado real se mide en porcentaje de luz, no en estos tres pasos. */
export const GLASS_FINISHES: readonly GlassFinish[] = [
  {
    id: "claro",
    name: "Claro",
    color: "#d5e2ec",
    opacity: 0.28,
    transmission: 0.86,
    roughness: 0.04,
  },
  {
    id: "medio",
    name: "Medio",
    color: "#24303c",
    opacity: 0.55,
    transmission: 0.45,
    roughness: 0.06,
  },
  {
    id: "oscuro",
    name: "Oscuro",
    color: "#0c1014",
    opacity: 0.82,
    transmission: 0.18,
    roughness: 0.08,
  },
];

export const DEFAULT_PAINT_ID = "grafito";
export const DEFAULT_RIM_ID = "cromo";
export const DEFAULT_GLASS_ID = "claro";

const euro = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

export function formatEuros(value: number): string {
  return euro.format(value);
}

export function formatRange(min: number, max: number): string {
  return `${formatEuros(min)} – ${formatEuros(max)}`;
}

export function vehicleById(id: VehicleTypeId): VehicleType {
  return VEHICLE_TYPES.find((item) => item.id === id) ?? VEHICLE_TYPES[0];
}

export function serviceById(id: string): ConfiguratorService | undefined {
  return CONFIGURATOR_SERVICES.find((item) => item.id === id);
}

export function paintById(id: string): PaintFinish {
  return PAINT_FINISHES.find((item) => item.id === id) ?? PAINT_FINISHES[2];
}

export function rimById(id: string): RimFinish {
  return RIM_FINISHES.find((item) => item.id === id) ?? RIM_FINISHES[0];
}

export function glassById(id: string): GlassFinish {
  return GLASS_FINISHES.find((item) => item.id === id) ?? GLASS_FINISHES[0];
}

export function sumServiceRanges(services: readonly ConfiguratorService[]): {
  min: number;
  max: number;
} | null {
  if (services.length === 0) return null;

  return services.reduce(
    (total, service) => ({
      min: total.min + service.priceMin,
      max: total.max + service.priceMax,
    }),
    { min: 0, max: 0 },
  );
}
