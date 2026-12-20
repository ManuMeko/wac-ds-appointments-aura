// apps/web/components/home/PhilosophySection.tsx

import { Noise } from "@/components/motion/Noise";
import { MaskLines } from "@/components/motion/MaskLines";
import { Reveal } from "@/components/motion/Reveal";
import { TradeIcon } from "@/components/ui/TradeIcon";
import { business } from "@/config/business";

/* =========================================================
   WAC DS · MODEL 01 · APPOINTMENTS
   Aura Studio · Philosophy Section
========================================================= */

export function PhilosophySection() {
  if (business.theme === "taller" && business.philosophy.steps) {
    return <TallerPhilosophy />;
  }

  if (business.theme === "defiendeme" && business.philosophy.steps) {
    return <DefiendemePhilosophy />;
  }

  return (
    <section
      id="experiencia"
      data-header-ink="light"
      className="border-y border-(--heading)/10 bg-(--inverse) text-white"
    >
      <Noise id="noise-filosofia" />
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-14 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-12 lg:py-28 xl:px-16">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.27em] text-(--p-c8a992)">
            {business.philosophy.eyebrow}
          </p>
        </div>

        <div>
          <Reveal variant="fade-up">
            <h2 className="aura-display max-w-[16ch] font-serif text-4xl leading-[1.05] tracking-[-0.03em] text-(--p-f3ece5) sm:text-5xl lg:text-6xl">
              <MaskLines text={business.philosophy.title} />
              <MaskLines
                text={business.philosophy.highlightedTitle}
                italic
                className="text-(--p-bda08a)"
              />
            </h2>
          </Reveal>

          <p className="mt-8 max-w-[720px] text-base leading-8 text-(--p-bfb4ac)">
            {business.philosophy.description}
          </p>
        </div>
      </div>
    </section>
  );
}

function DefiendemePhilosophy() {
  const steps = business.philosophy.steps ?? [];

  return (
    <section
      id="experiencia"
      data-header-ink="light"
      className="border-y border-(--heading)/10 bg-(--inverse) text-white"
    >
      <Noise id="noise-filosofia" />
      <div className="relative mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28 xl:px-16">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.27em] text-(--p-c8a992)">
              {business.philosophy.eyebrow}
            </p>
            <Reveal variant="fade-up">
              <h2 className="max-w-[16ch] pt-4 font-serif text-4xl leading-[1.05] tracking-[-0.03em] text-(--p-f3ece5) sm:text-5xl lg:text-6xl">
                {business.philosophy.title}{" "}
                <span className="text-(--p-bda08a)">
                  {business.philosophy.highlightedTitle}
                </span>
              </h2>
            </Reveal>
          </div>
          <p className="max-w-[36rem] text-base leading-8 text-(--p-bfb4ac) lg:pt-10">
            {business.philosophy.description}
          </p>
        </div>

        <div className="defiendeme-steps">
          {steps.map((step, index) => (
            <Reveal key={step.number} delay={index * 120}>
              <article className="defiendeme-step">
                <span className="defiendeme-step-num" aria-hidden="true">
                  {step.number}
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function TallerPhilosophy() {
  const steps = business.philosophy.steps ?? [];

  return (
    <section
      id="experiencia"
      data-header-ink="light"
      className="home-philosophy relative overflow-hidden border-y border-(--heading)/10 bg-(--inverse) text-white"
    >
      <Noise id="noise-filosofia" />
      <div className="home-philosophy-glow" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28 xl:px-16">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <span className="home-philosophy-rule" aria-hidden="true" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.27em] text-(--p-c8a992)">
              {business.philosophy.eyebrow}
            </p>
            <Reveal variant="fade-up">
              <h2 className="max-w-[14ch] pt-5 font-serif text-4xl leading-[0.98] tracking-[-0.035em] text-(--p-f3ece5) sm:text-5xl lg:text-6xl">
                {business.philosophy.title}{" "}
                <span className="text-(--p-bda08a)">
                  {business.philosophy.highlightedTitle}
                </span>
              </h2>
            </Reveal>
          </div>
          <p className="max-w-[36rem] text-base leading-8 text-(--p-bfb4ac) lg:pt-10">
            {business.philosophy.description}
          </p>
        </div>

        <div className="relative mt-16 md:mt-24">
          <div className="grid gap-8 md:grid-cols-3 md:gap-10">
            {steps.map((step, index) => (
              <Reveal key={step.number} delay={index * 120}>
                <article className="home-step">
                  <span className="home-step-num" aria-hidden="true">
                    {step.number}
                  </span>
                  <span className="home-step-icon">
                    <TradeIcon name={step.icon} className="h-5 w-5" />
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
