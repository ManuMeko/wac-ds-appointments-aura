import {
  CONFIGURATOR_DISCLAIMER,
  formatRange,
  glassById,
  paintById,
  rimById,
  serviceById,
  sumServiceRanges,
  vehicleById,
  type VehicleTypeId,
} from "@/data/configurator";

export type ConfiguratorSelection = {
  vehicleType: VehicleTypeId;
  brand: string;
  model: string;
  year: string;
  serviceIds: readonly string[];
  paintId: string;
  rimId: string;
  glassId: string;
};

export type ConfiguratorHandoff = {
  vehicle: string;
  notes: string;
};

const ORIGIN = "configurador";

export function vehicleLine(selection: ConfiguratorSelection): string {
  const type = vehicleById(selection.vehicleType);
  const identity = [selection.brand, selection.model, selection.year]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" ");

  return identity ? `${type.label} · ${identity}` : type.label;
}

export function buildReservarHref(selection: ConfiguratorSelection): string {
  const params = new URLSearchParams();
  const chosen = selection.serviceIds.flatMap((id) => {
    const service = serviceById(id);
    return service ? [service] : [];
  });
  const vehicle = vehicleLine(selection);

  params.set("origen", ORIGIN);
  params.set("vehiculo", vehicle);

  const slug = chosen.find((service) => service.bookingSlug)?.bookingSlug;
  if (slug) params.set("servicio", slug);

  const lines = [
    "Configurador Motorline",
    `Vehículo: ${vehicle}`,
    chosen.length
      ? `Servicios: ${chosen
          .map(
            (service) =>
              `${service.name} (${formatRange(service.priceMin, service.priceMax)})`,
          )
          .join("; ")}`
      : "Servicios: ninguno seleccionado",
  ];

  const finishes = [
    chosen.some((service) => service.id === "pintura")
      ? `pintura ${paintById(selection.paintId).name}`
      : null,
    chosen.some((service) => service.id === "llantas")
      ? `llantas ${rimById(selection.rimId).name}`
      : null,
    chosen.some((service) => service.id === "lunas")
      ? `lunas ${glassById(selection.glassId).name}`
      : null,
  ].filter((item): item is string => Boolean(item));

  if (finishes.length > 0) {
    lines.push(`Acabados: ${finishes.join(", ")}`);
  }

  const total = sumServiceRanges(chosen);
  if (total) {
    lines.push(`Presupuesto orientativo: ${formatRange(total.min, total.max)}`);
  }

  lines.push(CONFIGURATOR_DISCLAIMER);
  params.set("notas", lines.join("\n"));

  return `/reservar?${params.toString()}`;
}

export function readConfiguratorHandoff(search: string): ConfiguratorHandoff | null {
  const params = new URLSearchParams(search);
  if (params.get("origen") !== ORIGIN) return null;

  return {
    vehicle: params.get("vehiculo")?.trim() ?? "",
    notes: params.get("notas")?.trim() ?? "",
  };
}
