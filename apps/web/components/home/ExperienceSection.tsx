// apps/web/components/home/ExperienceSection.tsx

import Image from "next/image";

import { LiftVisual } from "@/components/home/LiftVisual";
import { MaskLines } from "@/components/motion/MaskLines";
import { Reveal } from "@/components/motion/Reveal";
import { CheckIcon } from "@/components/ui/CheckIcon";
import { TradeIcon } from "@/components/ui/TradeIcon";
import { business } from "@/config/business";
import { publicAssetExists } from "@/lib/publicAsset";

/* =========================================================
   WAC DS · MODEL 01 · APPOINTMENTS
   Aura Studio · Experience Section
========================================================= */

export function ExperienceSection() {
  const liftCard = business.theme === "taller";
  const experienceImage = business.experience.image ?? business.assets.experience;

  return (
    <section className={liftCard ? "bg-(--canvas)" : "bg-(--section-warm)"}>
      <div className="mx-auto grid w-full max-w-[1440px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16 lg:px-12 lg:py-28 xl:px-16">
        {/* =====================================================
            VISUAL
        ====================================================== */}
        <div className="relative">
          {liftCard ? (
            <Reveal variant="fade-right">
              <LiftVisual
                src={experienceImage}
                alt={business.imageAlts.experience}
                badge={business.experience.badge}
                title={business.experience.visualTitle}
                description={business.experience.visualDescription}
              />
            </Reveal>
          ) : (
          <Reveal variant="zoom">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/25 bg-(--p-bda693) shadow-[0_30px_80px_rgba(72,56,45,0.14)] sm:aspect-[4/3] lg:aspect-[4/5] xl:aspect-[5/6]">
            {publicAssetExists(business.assets.experience) ? (
            <Image
              src={business.assets.experience}
              alt={business.imageAlts.experience}
              fill
              unoptimized={business.assets.experience.endsWith(".svg")}
              quality={92}
              sizes="(min-width: 1280px) 560px, (min-width: 1024px) 45vw, 100vw"
              className="object-cover object-center"
            />
            ) : null}

            {/* Tratamiento visual suave */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-(--p-32261f)/35 via-transparent to-white/[0.03]" />

            <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />

            {/* =================================================
                EXPERIENCE LABEL
            ================================================== */}
            <div className="absolute left-5 top-5 z-10 rounded-full border border-white/25 bg-(--p-3b2e26)/20 px-4 py-2 backdrop-blur-md sm:left-6 sm:top-6">
              <span className="text-[9px] font-semibold uppercase tracking-[0.2em] !text-white sm:text-[10px]">
                {business.experience.badge}
              </span>
            </div>

            {/* =================================================
                VISUAL COPY CARD
            ================================================== */}
            <div className="absolute bottom-5 left-5 right-5 z-10 rounded-[1.4rem] border border-white/30 bg-(--p-f6ede4)/88 p-5 shadow-[0_16px_45px_rgba(45,34,27,0.14)] backdrop-blur-xl sm:bottom-7 sm:left-7 sm:right-7 sm:p-7">
              <p className="max-w-[390px] font-serif text-3xl leading-[1.02] tracking-[-0.025em] text-(--p-302925) sm:text-4xl">
                {business.experience.visualTitle}
              </p>

              <p className="mt-4 max-w-md text-sm leading-6 text-(--p-685a51)">
                {business.experience.visualDescription}
              </p>
            </div>
          </div>
          </Reveal>
          )}

          {/* =====================================================
              DECORATIVE DETAIL
          ====================================================== */}
          {liftCard ? null : (
            <>
          <div className="pointer-events-none absolute -bottom-5 -right-5 -z-10 hidden h-28 w-28 rounded-full border border-(--accent)/15 lg:block" />

          <div className="pointer-events-none absolute -left-7 top-16 -z-10 hidden h-20 w-20 rounded-full bg-(--p-d6c0ad)/45 blur-2xl lg:block" />
            </>
          )}
        </div>

        {/* =====================================================
            CONTENT
        ====================================================== */}
        <div className="flex items-center">
          <div className="w-full">
            {/* Eyebrow */}
            <p className="text-[10px] font-semibold uppercase tracking-[0.27em] text-(--p-89705e)">
              {business.experience.eyebrow}
            </p>

            {/* Heading */}
            <Reveal variant="fade-left">
              <h2 className="aura-display mt-5 max-w-[14ch] font-serif text-5xl leading-[0.97] tracking-[-0.035em] text-(--p-2d2723) sm:text-6xl">
                {liftCard ? (
                  business.experience.title
                ) : (
                  <MaskLines text={business.experience.title} />
                )}
              </h2>
            </Reveal>

            {/* Description */}
            <p className="mt-7 max-w-[590px] text-base leading-8 text-(--p-70635b)">
              {business.experience.description}
            </p>

            {/* =================================================
                BENEFITS
            ================================================== */}
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {business.benefits.map((benefit, index) => (
                <Reveal key={benefit.id} variant="fade-up" delay={index * 80}>
                <div
                  className="group flex items-center gap-3 border-t border-(--p-41372f)/15 pt-5"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-(--p-d9c7b8) text-(--p-5a493d) transition-all duration-300 group-hover:scale-105 group-hover:bg-(--p-ceb7a4)">
                    {benefit.icon ? (
                      <TradeIcon name={benefit.icon} className="h-4 w-4" />
                    ) : (
                      <CheckIcon />
                    )}
                  </span>

                  <span className="text-sm font-medium text-(--p-40362f)">
                    {benefit.label}
                  </span>
                </div>
                </Reveal>
              ))}
            </div>

            {/* =================================================
                SUPPORTING NOTE
            ================================================== */}
            <div className="mt-10 border-l border-(--accent)/35 pl-5">
              <p className="max-w-[510px] font-serif text-xl leading-7 text-(--p-5d4d42)">
                {business.experience.note}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}