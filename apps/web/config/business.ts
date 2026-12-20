import { auraConfig } from "@/data/aura";
import { barraConfig } from "@/data/barra";
import { defiendemeConfig } from "@/data/defiendeme";
import { gravaConfig } from "@/data/grava";
import { haldenConfig } from "@/data/halden";
import { salviaConfig } from "@/data/salvia";
import { tallerConfig } from "@/data/taller";
import type { DemoConfig, DemoId } from "@/data/types";

/**
 * Demo activa del sitio.
 *
 * NEXT_PUBLIC_DEMO elige el contenido y el tema en el build
 * (aura | taller | salvia | barra | halden | clinica-halden | grava | defiendeme).
 * Si falta o no coincide, se usa Aura.
 * Un export estático publica una sola demo.
 */

const demos: Record<DemoId, DemoConfig> = {
  aura: auraConfig,
  taller: tallerConfig,
  salvia: salviaConfig,
  barra: barraConfig,
  halden: haldenConfig,
  grava: gravaConfig,
  defiendeme: defiendemeConfig,
};

function selectDemo(): DemoConfig {
  const requested = process.env.NEXT_PUBLIC_DEMO?.trim();

  if (requested === "taller") {
    return demos.taller;
  }

  if (requested === "salvia") {
    return demos.salvia;
  }

  if (requested === "barra") {
    return demos.barra;
  }

  if (requested === "halden" || requested === "clinica-halden") {
    return demos.halden;
  }

  if (requested === "grava") {
    return demos.grava;
  }

  if (requested === "defiendeme") {
    return demos.defiendeme;
  }

  return demos.aura;
}

export const business = selectDemo();
