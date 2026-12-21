import { auraConfig } from "@/data/aura";
import { barraConfig } from "@/data/barra";
import { defiendemeConfig } from "@/data/defiendeme";
import { gravaConfig } from "@/data/grava";
import { haldenConfig } from "@/data/halden";
import { salviaConfig } from "@/data/salvia";
import { tallerConfig } from "@/data/taller";
import type { DemoConfig, DemoId } from "@/data/types";

/**
 * Configuración activa del sitio.
 *
 * NEXT_PUBLIC_DEMO elige el contenido y el tema
 * (aura | taller | salvia | halden | clinica-halden | grava | defiendeme | defiendeme-abogados | barra).
 * Cada demo declara su slug. NEXT_PUBLIC_BUSINESS_SLUG, si existe,
 * sustituye solo ese slug al hablar con el API.
 *
 * `demos.taller` es Motorline. `demos.salvia` es el restaurante.
 * `demos.defiendeme` es Defiéndeme Abogados.
 * `demos.barra` es Bar La Esquina.
 * Si la variable pide una demo que no está en el mapa, se usa Aura.
 */

const demos: Record<DemoId, DemoConfig | null> = {
  aura: auraConfig,
  taller: tallerConfig,
  salvia: salviaConfig,
  halden: haldenConfig,
  grava: gravaConfig,
  defiendeme: defiendemeConfig,
  barra: barraConfig,
};

function selectDemo(): DemoConfig {
  const requested = process.env.NEXT_PUBLIC_DEMO?.trim();

  if (requested === "taller" && demos.taller) {
    return demos.taller;
  }

  if (requested === "salvia" && demos.salvia) {
    return demos.salvia;
  }

  if (
    (requested === "halden" || requested === "clinica-halden") &&
    demos.halden
  ) {
    return demos.halden;
  }

  if (requested === "grava" && demos.grava) {
    return demos.grava;
  }

  if (
    (requested === "defiendeme" || requested === "defiendeme-abogados") &&
    demos.defiendeme
  ) {
    return demos.defiendeme;
  }

  if (requested === "barra" && demos.barra) {
    return demos.barra;
  }

  return demos.aura ?? auraConfig;
}

const activeDemo = selectDemo();

export const DEFAULT_BUSINESS_SLUG = activeDemo.slug;

export const businessSlug =
  process.env.NEXT_PUBLIC_BUSINESS_SLUG?.trim() || DEFAULT_BUSINESS_SLUG;

const exampleProfessional = activeDemo.professionals[0];
const [exampleFirstName = "", ...exampleLastNameParts] =
  exampleProfessional?.name.split(" ") ?? [];
const emailDomain = activeDemo.contact.email.split("@")[1] ?? "";

export const business = {
  ...activeDemo,

  slug: businessSlug,

  placeholders: {
    professionalFirstName: exampleFirstName,
    professionalLastName: exampleLastNameParts.join(" "),
    professionalDisplayName: exampleProfessional
      ? `Ej. ${exampleFirstName} · ${exampleProfessional.role}`
      : "",
    professionalEmail: emailDomain
      ? `profesional@${emailDomain}`
      : activeDemo.contact.email,
    professionalPhone: activeDemo.contact.phoneDisplay.replace(
      /^\+\d{1,3}\s*/,
      "",
    ),
  },
};
