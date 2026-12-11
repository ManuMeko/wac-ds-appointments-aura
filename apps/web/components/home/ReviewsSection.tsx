// apps/web/components/home/ReviewsSection.tsx

import { ReviewMarquee } from "@/components/home/ReviewMarquee";
import { Noise } from "@/components/motion/Noise";
import { Reveal } from "@/components/motion/Reveal";
import { business } from "@/config/business";

/* =========================================================
   WAC DS · MODEL 01 · APPOINTMENTS
   Aura Studio · Reviews Section
========================================================= */

export function ReviewsSection() {
  return (
    <section
      id="opiniones"
      data-header-ink="light"
      className="relative overflow-hidden bg-(--p-302a26) text-white"
    >
      {/* =====================================================
          AMBIENT BACKGROUND
      ====================================================== */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-(--p-8e725f)/10 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-black/10 blur-3xl" />

      <Noise id="noise-opiniones" />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28 xl:px-16">
        {/* =====================================================
            INTRO
        ====================================================== */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-[760px]">
            <p className="text-[10px] font-semibold uppercase tracking-[0.27em] text-(--p-c1a189)">
              {business.reviewsIntro.eyebrow}
            </p>

            <Reveal variant="fade-up">
              <h2 className="aura-display mt-5 max-w-[14ch] font-serif text-5xl leading-[0.97] tracking-[-0.035em] text-(--p-f5eee8) sm:text-6xl">
                {business.reviewsIntro.title}
              </h2>
            </Reveal>
          </div>

          <p className="max-w-[390px] text-sm leading-7 text-(--p-a99e96)">
            {business.reviewsIntro.aside}
          </p>
        </div>

        {/* =====================================================
            REVIEWS GRID
        ====================================================== */}
        <Reveal variant="fade-up">
          <ReviewMarquee reviews={business.reviews} />
        </Reveal>
      </div>
    </section>
  );
}