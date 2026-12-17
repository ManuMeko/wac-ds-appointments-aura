import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import { BarraCarta, BarraCartaQuery } from "@/components/home/BarraCarta";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { business } from "@/config/business";

export const metadata: Metadata = {
  title: "Carta",
  description:
    "Carta de Bar La Esquina. Tapas, raciones, cañas y el menú del día, en el QR de la mesa.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CartaPage() {
  if (business.theme !== "barra") notFound();

  return (
    <div className="barra-carta-page min-h-screen bg-(--canvas) text-(--inverse)">
      <SiteHeader />
      <main>
        <Suspense fallback={<BarraCarta mesa={null} />}>
          <BarraCartaQuery />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
