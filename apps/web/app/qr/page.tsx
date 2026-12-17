import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { toString } from "qrcode";

import { BarraQrPrint } from "@/components/home/BarraQrPrint";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { business } from "@/config/business";
import { barraCartaUrl, barraTableCount } from "@/data/barra";

export const metadata: Metadata = {
  title: "Códigos de mesa",
  description:
    "Códigos QR de las mesas de Bar La Esquina, listos para imprimir en A4.",
  robots: {
    index: false,
    follow: false,
  },
};

function svgMarkup(svg: string) {
  const start = svg.indexOf("<svg");
  return start >= 0 ? svg.slice(start) : svg;
}

export default async function QrPage() {
  if (business.theme !== "barra") notFound();

  const origin = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000"
  ).replace(/\/$/, "");

  const cards = await Promise.all(
    Array.from({ length: barraTableCount }, async (_, index) => {
      const mesa = index + 1;
      const href = barraCartaUrl(mesa);
      const svg = await toString(href, {
        type: "svg",
        margin: 1,
        errorCorrectionLevel: "M",
        color: {
          dark: "#1B4336ff",
          light: "#F7F1E6ff",
        },
      });

      return { mesa, href, svg: svgMarkup(svg) };
    }),
  );

  return (
    <div className="barra-qr-root min-h-screen bg-[#1A140F] text-[#F7F1E6]">
      <SiteHeader />
      <main>
        <section className="barra-qr-stage">
          <div className="barra-no-print mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-5 pt-8 pb-6 sm:flex-row sm:items-end sm:justify-between sm:px-8 lg:px-12">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E4C98A]">
                Solo para el bar
              </p>
              <p className="mt-3 font-serif text-4xl tracking-[-0.03em] text-[#F7F1E6] sm:text-5xl">
                Mesas 1 a {barraTableCount}
              </p>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[#F7F1E6]/80">
                Cada código abre la carta de esa mesa. Ahora apuntan a {origin}.
                Para imprimirlos con la dirección pública, genera el sitio con
                NEXT_PUBLIC_SITE_URL.
              </p>
            </div>
            <BarraQrPrint />
          </div>

          <div className="barra-qr-sheet">
            <header className="barra-qr-sheet-head">
              <Image
                src="/icons/barra.svg"
                alt=""
                width={44}
                height={44}
                unoptimized
              />
              <div>
                <h1 className="font-serif text-3xl leading-none tracking-[-0.03em] text-[#1A140F]">
                  Bar La Esquina
                </h1>
                <p className="mt-1 text-sm text-[#5E5348]">
                  Calle de Embajadores, 47 · Madrid
                </p>
              </div>
            </header>

            <div className="barra-qr-grid">
              {cards.map((card) => (
                <article key={card.mesa} className="barra-qr-card">
                  <div className="flex items-center gap-2">
                    <Image
                      src="/icons/barra.svg"
                      alt=""
                      width={28}
                      height={28}
                      unoptimized
                    />
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1B4336]">
                      La Esquina
                    </p>
                  </div>
                  <h2 className="font-serif text-3xl leading-none tracking-[-0.03em] text-[#1A140F]">
                    Mesa {card.mesa}
                  </h2>
                  <div
                    className="barra-qr-code"
                    role="img"
                    aria-label={`Código QR de la mesa ${card.mesa}. Abre la carta.`}
                    dangerouslySetInnerHTML={{ __html: card.svg }}
                  />
                  <p className="text-center text-[12px] leading-4 font-medium text-[#1A140F]">
                    Escanea para ver la carta
                  </p>
                  <a href={card.href} className="sr-only">
                    Abrir la carta de la mesa {card.mesa}
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
