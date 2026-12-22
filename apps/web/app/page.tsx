// apps/web/app/page.tsx

import type { Metadata } from "next";

import { AuraAtmosphere } from "@/components/home/AuraAtmosphere";
import { AuraOpening } from "@/components/home/AuraOpening";
import { ContactSection } from "@/components/home/ContactSection";
import { ExperienceSection } from "@/components/home/ExperienceSection";
import { GallerySection } from "@/components/home/GallerySection";
import { HeroSection } from "@/components/home/HeroSection";
import { LiveSlots } from "@/components/home/LiveSlots";
import { OwnerControlSection } from "@/components/home/OwnerControlSection";
import { PhilosophySection } from "@/components/home/PhilosophySection";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { SalviaExperience } from "@/components/home/SalviaExperience";
import { SalviaMenu } from "@/components/home/SalviaMenu";
import { SalviaOpening } from "@/components/home/SalviaOpening";
import { SalviaTeam } from "@/components/home/SalviaTeam";
import { BarraHoy } from "@/components/home/BarraHoy";
import { BarraOpening } from "@/components/home/BarraOpening";
import { BarraMenu } from "@/components/home/BarraMenu";
import { BarraTeam } from "@/components/home/BarraTeam";
import { ScrollSequence } from "@/components/home/ScrollSequence";
import { ServicesSection } from "@/components/home/ServicesSection";
import { StatBand } from "@/components/home/StatBand";
import { StudioPin } from "@/components/home/StudioPin";
import { TeamSection } from "@/components/home/TeamSection";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { JsonLd } from "@/components/seo/JsonLd";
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

/* =========================================================
   WAC DS · MODEL 01 · APPOINTMENTS
   Aura Studio · Home Page
========================================================= */

export default function Home() {
  if (business.theme === "salvia") {
    const sequence = business.scrollSequence;
    const framesReady = scrollSequenceReady(sequence);
    const firstFrame =
      framesReady && sequence
        ? `${sequence.basePath.replace(/\/$/, "")}/frame_0001.${sequence.fileExtension}`
        : null;

    return (
      <div className="salvia-home min-h-screen overflow-x-hidden bg-(--canvas) text-(--ink)">
        <JsonLd />
        {firstFrame ? (
          <link rel="preload" as="image" href={firstFrame} fetchPriority="high" />
        ) : null}
        <SiteHeader overSequence />
        <main>
          <SalviaOpening ready={framesReady} sequence={sequence} />
          <SalviaMenu />
          <SalviaExperience />
          <SalviaTeam />
          <ReviewsSection />
          <ContactSection />
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (business.theme === "barra") {
    const sequence = business.scrollSequence;
    const framesReady = scrollSequenceReady(sequence);
    const firstFrame =
      framesReady && sequence
        ? `${sequence.basePath.replace(/\/$/, "")}/frame_0001.${sequence.fileExtension}`
        : null;

    return (
      <div className="barra-home min-h-screen overflow-x-hidden bg-(--canvas) text-(--ink)">
        <JsonLd />
        {firstFrame ? (
          <link rel="preload" as="image" href={firstFrame} fetchPriority="high" />
        ) : null}
        <SiteHeader overSequence />
        <main>
          <BarraOpening ready={framesReady} sequence={sequence} />
          <BarraMenu />
          <BarraHoy />
          <BarraTeam />
          <ReviewsSection />
          <ContactSection />
        </main>
        <SiteFooter />
      </div>
    );
  }

  const aura = business.theme === "aura";
  const sequence = business.scrollSequence;
  const framesReady = scrollSequenceReady(sequence);
  const showHeroImage = publicAssetExists(business.assets.hero);
  const experienceReady = scrollSequenceReady(business.experienceSequence);
  const studioFramesReady = aura
    ? scrollSequenceReady(business.studioPin?.sequence)
    : false;
  const firstFrame =
    framesReady && sequence
      ? `${sequence.basePath.replace(/\/$/, "")}/frame_0001.${sequence.fileExtension}`
      : null;

  return (
    <div
      className={`min-h-screen overflow-x-hidden bg-(--canvas) text-(--inverse)${aura ? " aura-home" : ""}`}
    >
      <JsonLd />
      {firstFrame ? (
        <link rel="preload" as="image" href={firstFrame} fetchPriority="high" />
      ) : null}
      <SiteHeader
        overSequence={
          (aura ||
            business.theme === "halden" ||
            business.theme === "grava" ||
            business.theme === "defiendeme") &&
          framesReady
        }
      />

      <main>
        {aura ? (
          <AuraOpening
            ready={framesReady}
            sequence={sequence}
            showImage={showHeroImage}
          />
        ) : framesReady && sequence ? (
          <ScrollSequence sequence={sequence} />
        ) : (
          <HeroSection showImage={showHeroImage} />
        )}
        <PhilosophySection />
        {aura ? <StudioPin framesReady={studioFramesReady} /> : null}
        <ServicesSection />
        <LiveSlots />
        {experienceReady && business.experienceSequence ? (
          <ScrollSequence sequence={business.experienceSequence} />
        ) : null}
        <ExperienceSection />
        <StatBand />
        <TeamSection />
        <GallerySection />
        <ReviewsSection />
        <OwnerControlSection />
        <ContactSection />
      </main>

      <SiteFooter />
      {aura ? <AuraAtmosphere /> : null}
    </div>
  );
}