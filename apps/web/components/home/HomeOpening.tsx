"use client";

import { HeroSection } from "@/components/home/HeroSection";
import { ScrollSequence } from "@/components/home/ScrollSequence";
import type { DemoId, ScrollSequenceConfig } from "@/data/types";

export function HomeOpening({
  ready,
  sequence,
  skin,
  showImage,
}: {
  ready: boolean;
  sequence?: ScrollSequenceConfig;
  skin: Exclude<DemoId, "salvia" | "barra">;
  showImage: boolean;
}) {
  const showHero = !ready || !sequence;

  if (showHero) return <HeroSection showImage={showImage} />;

  return (
    <ScrollSequence
      sequence={sequence}
      skin={skin === "aura" ? "aura" : "taller"}
    />
  );
}
