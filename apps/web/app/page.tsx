import type { Metadata } from "next";

import { ContactSection } from "@/components/home/ContactSection";
import { ExperienceSection } from "@/components/home/ExperienceSection";
import { GallerySection } from "@/components/home/GallerySection";
import { HomeOpening } from "@/components/home/HomeOpening";
import { PhilosophySection } from "@/components/home/PhilosophySection";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { BarraHero } from "@/components/home/BarraHero";
import { BarraHoy } from "@/components/home/BarraHoy";
import { BarraMenuDia } from "@/components/home/BarraMenuDia";
import { SalviaHero } from "@/components/home/SalviaHero";
import { SalviaMenu } from "@/components/home/SalviaMenu";
import { ServicesSection } from "@/components/home/ServicesSection";
import { StatBand } from "@/components/home/StatBand";
import { TeamSection } from "@/components/home/TeamSection";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { business } from "@/config/business";
import { publicAssetExists } from "@/lib/publicAsset";
import { scrollSequenceReady } from "@/lib/scrollFrames";

export const metadata: Metadata = {
  title: { absolute: business.seo.defaultTitle },
  description: business.seo.description,
  keywords: [...business.seo.keywords],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: business.seo.locale,
    url: "/",
    siteName: business.seo.siteName,
    title: business.seo.defaultTitle,
    description: business.seo.description,
    images: [
      {
        url: business.seo.ogImage,
        alt: `${business.brand.name} · ${business.brand.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: business.seo.defaultTitle,
    description: business.seo.description,
    images: [business.seo.ogImage],
  },
  robots: {
    index: business.seo.robots.index,
    follow: business.seo.robots.follow,
  },
};

export default function Home() {
  if (business.theme === "barra") {
    return (
      <div className="barra-home min-h-screen overflow-x-hidden bg-(--canvas) text-(--inverse)">
        <SiteHeader overSequence />
        <main>
          <BarraHero />
          <BarraMenuDia />
          <BarraHoy />
          <TeamSection />
        </main>
        <SiteFooter />
      </div>
    );
  }

  const salvia = business.theme === "salvia";
  const sequence = business.scrollSequence;
  const ready = scrollSequenceReady(sequence);
  const firstFrame =
    ready && sequence
      ? `${sequence.basePath.replace(/\/$/, "")}/frame_0001.${sequence.fileExtension}`
      : null;

  return (
    <div
      className={
        salvia
          ? "salvia-home min-h-screen overflow-x-hidden bg-(--canvas) text-(--inverse)"
          : "min-h-screen overflow-x-hidden bg-(--canvas) text-(--inverse)"
      }
    >
      {salvia ? (
        <link rel="preload" as="video" href="/videos/salvia-hero.mp4" />
      ) : firstFrame ? (
        <link rel="preload" as="image" href={firstFrame} fetchPriority="high" />
      ) : null}
      <SiteHeader
        overSequence={
          salvia ||
          ready ||
          business.theme === "halden" ||
          business.theme === "grava" ||
          business.theme === "defiendeme"
        }
      />

      <main>
        {business.theme === "salvia" ? (
          <SalviaHero />
        ) : (
          <HomeOpening
            ready={ready}
            sequence={sequence}
            skin={business.theme}
            showImage={publicAssetExists(business.assets.hero)}
          />
        )}
        {salvia ? <SalviaMenu /> : null}
        <PhilosophySection />
        {salvia ? null : <ServicesSection />}
        {salvia ? null : <ExperienceSection />}
        <StatBand />
        <TeamSection />
        <GallerySection />
        <ReviewsSection />
        <ContactSection />
      </main>

      <SiteFooter />
    </div>
  );
}
