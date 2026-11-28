import { existsSync } from "node:fs";
import path from "node:path";

import { OwnerPanelGallery } from "@/components/home/OwnerPanelGallery";
import { business } from "@/config/business";

function shotExists(src: string): boolean {
  const relative = src.replace(/^\//, "");
  return existsSync(path.join(process.cwd(), "public", relative));
}

export function OwnerControlSection() {
  const panel = business.ownerPanel;
  const shots = panel.shots.filter((shot) => shotExists(shot.src));

  if (shots.length === 0) {
    return null;
  }

  const taller = business.theme === "taller";

  return (
    <section id="panel" className="bg-(--canvas)">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28 xl:px-16">
        <p className="text-[10px] font-semibold uppercase tracking-[0.27em] text-(--p-8b725f)">
          {panel.eyebrow}
        </p>
        <h2 className="aura-display mt-5 max-w-[14ch] font-serif text-5xl leading-[0.96] tracking-[-0.035em] text-(--ink) sm:text-6xl">
          {panel.title}
        </h2>
        <p className="mt-6 max-w-[38rem] text-sm leading-7 text-(--ink-muted) sm:text-base">
          {panel.description}
        </p>

        <OwnerPanelGallery shots={shots} taller={taller} />
      </div>
    </section>
  );
}
