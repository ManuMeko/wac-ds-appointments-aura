import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ConfiguratorApp } from "@/components/configurator/ConfiguratorApp";
import { business } from "@/config/business";

export const metadata: Metadata = {
  title: "Configura tu coche",
  description:
    "Elige el vehículo y los servicios sobre un coche de estudio. El precio es orientativo hasta revisar el coche en el taller.",
  alternates: { canonical: "/configurador" },
  robots: { index: false, follow: false },
};

export default function ConfiguradorPage() {
  if (business.theme !== "taller") notFound();

  return <ConfiguratorApp />;
}
