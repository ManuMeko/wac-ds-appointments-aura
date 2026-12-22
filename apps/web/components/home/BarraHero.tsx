"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import { usePrefersReducedMotion } from "@/components/sequence/useFrameSequence";
import { business } from "@/config/business";
import { barraHeroImage } from "@/data/barra";

export function BarraHeroOverlay() {
  const { hero } = business;

  return (
    <div className="barra-hero-overlay absolute inset-0">
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,22,18,0.55)_0%,rgba(10,28,22,0.18)_32%,rgba(10,24,18,0.28)_58%,rgba(8,18,14,0.88)_100%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_64%_at_14%_92%,rgba(8,16,13,0.62),transparent_62%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(48%_38%_at_82%_10%,rgba(198,161,90,0.22),transparent_64%)]"
        aria-hidden="true"
      />

      <div className="relative z-[1] mx-auto grid h-full w-full max-w-[1440px] items-end gap-8 px-5 pt-32 pb-28 sm:px-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14 lg:px-12 lg:pb-32 xl:px-16">
        <div className="max-w-[40rem]">
          <p
            className="barra-rise text-[11px] font-medium uppercase tracking-[0.32em] text-[#E4C98A]"
            style={{ animationDelay: "80ms" }}
          >
            {hero.eyebrow}
          </p>
          <h1
            className="barra-rise mt-5 max-w-[12ch] font-serif text-[clamp(3.15rem,7.4vw,7.1rem)] leading-[0.9] font-medium tracking-[-0.04em] text-[#F7F1E6]"
            style={{ animationDelay: "200ms" }}
          >
            {hero.title}{" "}
            <span className="italic font-normal text-[#F3E7D3]">
              {hero.highlightedTitle}
            </span>
          </h1>
          <p
            className="barra-rise mt-6 max-w-[34rem] text-base leading-7 text-[#F7F1E6]/90 sm:text-lg"
            style={{ animationDelay: "360ms" }}
          >
            {hero.description}
          </p>
          <div
            className="barra-rise mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
            style={{ animationDelay: "500ms" }}
          >
            <a
              href={hero.primaryCta.href}
              className="group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full bg-[#1B4336] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F1E6] shadow-[0_12px_32px_rgba(12,28,22,0.42)] transition duration-300 hover:bg-[#14362B] hover:shadow-[0_16px_40px_rgba(27,67,54,0.5)]"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(110deg,transparent_28%,rgba(228,201,138,0.34)_50%,transparent_72%)] transition-transform duration-700 ease-out group-hover:translate-x-full" />
              <span className="relative">{hero.primaryCta.label}</span>
            </a>
            <a
              href={hero.secondaryCta.href}
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/40 bg-white/10 px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F1E6] shadow-[inset_0_1px_0_rgba(255,255,255,0.42)] backdrop-blur-xl transition duration-300 hover:border-white/60 hover:bg-white/20"
            >
              {hero.secondaryCta.label}
            </a>
          </div>
        </div>

        <aside
          className="barra-rise w-full max-w-[26rem] rounded-[1.45rem] bg-[linear-gradient(150deg,rgba(255,255,255,0.5),rgba(198,161,90,0.42)_42%,rgba(255,255,255,0.1))] p-px shadow-[0_24px_70px_rgba(0,0,0,0.38)] lg:max-w-none lg:justify-self-end"
          style={{ animationDelay: "640ms" }}
        >
          <div className="rounded-[1.4rem] bg-[#10261F]/78 p-5 backdrop-blur-xl sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="barra-live-ping absolute inline-flex h-full w-full rounded-full bg-[#C6A15A]" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#E4C98A] shadow-[0_0_10px_rgba(228,201,138,0.85)]" />
              </span>
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#F7F1E6]">
                Hoy en La Esquina
              </p>
            </div>
            <p className="mt-4 text-sm leading-6 text-[#F7F1E6]/88">
              12:00–00:30 · Caña + tapa · Partido a las 21:00
            </p>
            <a
              href={hero.primaryCta.href}
              className="mt-5 inline-flex items-center gap-2 text-[12px] font-medium tracking-[0.04em] text-[#E4C98A] transition-colors duration-200 hover:text-[#F7F1E6]"
            >
              Reservar ahora
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </aside>
      </div>

      <a
        href="#carta"
        data-scroll-hint=""
        className="barra-rise absolute bottom-24 left-1/2 z-[2] flex -translate-x-1/2 flex-col items-center gap-3 text-[#F7F1E6]/85 transition-opacity duration-300"
        style={{ animationDelay: "860ms" }}
        aria-label="Bajar a la carta"
      >
        <span className="text-[10px] font-medium uppercase tracking-[0.32em]">
          Scroll
        </span>
        <span className="relative h-12 w-px overflow-hidden bg-white/30">
          <span className="barra-scroll-cue absolute inset-x-0 top-0 h-5 bg-[#F7F1E6]" />
        </span>
      </a>
    </div>
  );
}

export function BarraHero({ stillSrc }: { stillSrc?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const still = stillSrc;

  useEffect(() => {
    if (reduced || still) return;
    const stage = stageRef.current;
    if (!stage) return;

    let raf = 0;
    let current = 0;

    const tick = () => {
      const target = Math.min(Math.max(window.scrollY, 0) * 0.12, 48);
      current += (target - current) * 0.08;
      if (Math.abs(target - current) < 0.05) {
        current = target;
        stage.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0)`;
        raf = 0;
        return;
      }
      stage.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(tick);
    };

    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      stage.style.transform = "";
    };
  }, [reduced, still]);

  return (
    <section
      id="inicio"
      data-scroll-sequence=""
      data-header-ink="light"
      className="relative isolate min-h-[100svh] bg-[#10261F] text-[#F7F1E6]"
    >
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div ref={stageRef} className="barra-hero-parallax absolute -inset-[16%]">
          <div className="barra-hero-photo absolute inset-[-8%]">
            {still ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={still}
                alt=""
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-[center_18%]"
              />
            ) : (
              <Image
                src={barraHeroImage}
                alt=""
                fill
                priority
                quality={90}
                sizes="100vw"
                className="object-cover object-[center_18%]"
              />
            )}
          </div>
        </div>
      </div>

      <BarraHeroOverlay />
    </section>
  );
}
