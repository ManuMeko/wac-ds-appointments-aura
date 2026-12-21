"use client";

import { useEffect, useRef } from "react";

import { usePrefersReducedMotion } from "@/components/sequence/useFrameSequence";
import { business } from "@/config/business";

export function SalviaHeroOverlay() {
  const { hero } = business;

  return (
    <div className="salvia-hero-overlay absolute inset-0">
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(14,13,12,0.74)_0%,rgba(18,17,15,0.28)_28%,rgba(18,17,15,0.4)_56%,rgba(10,9,8,0.92)_100%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(10,9,8,0.58)_0%,rgba(10,9,8,0.28)_38%,rgba(10,9,8,0.08)_68%,transparent_100%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(88%_72%_at_16%_92%,rgba(10,9,8,0.7),transparent_62%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_42%_at_78%_12%,rgba(74,93,70,0.22),transparent_62%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 shadow-[inset_0_0_140px_rgba(8,7,6,0.52)]"
        aria-hidden="true"
      />

      <div className="relative z-[1] mx-auto grid h-full w-full max-w-[1440px] items-end gap-8 px-5 pt-32 pb-28 sm:px-8 lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:gap-14 lg:px-12 lg:pb-32 xl:px-16">
        <div className="max-w-[40rem]">
          <p
            className="salvia-rise text-[11px] font-medium uppercase tracking-[0.32em] text-[#EFEAE0]"
            style={{ animationDelay: "80ms" }}
          >
            {hero.eyebrow}
          </p>
          <h1
            className="salvia-rise mt-5 max-w-[12ch] font-serif text-[clamp(3.15rem,7.4vw,7.2rem)] leading-[0.9] font-medium tracking-[-0.04em] text-[#F7F4EE] [text-shadow:0_2px_28px_rgba(10,9,8,0.55)]"
            style={{ animationDelay: "200ms" }}
          >
            {hero.title}{" "}
            <span className="italic font-normal text-[#F4EFE6]">
              {hero.highlightedTitle}
            </span>
          </h1>
          <p
            className="salvia-rise mt-6 max-w-[34rem] text-base leading-7 text-[#F7F4EE]/92 sm:text-lg [text-shadow:0_1px_18px_rgba(10,9,8,0.5)]"
            style={{ animationDelay: "360ms" }}
          >
            {hero.description}
          </p>
          <div
            className="salvia-rise mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
            style={{ animationDelay: "500ms" }}
          >
            <a
              href={hero.primaryCta.href}
              className="group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full bg-[#4A5D46] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F4EE] shadow-[0_12px_32px_rgba(28,36,26,0.38)] transition duration-300 hover:bg-[#3C4C39] hover:shadow-[0_16px_40px_rgba(74,93,70,0.48)]"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(110deg,transparent_28%,rgba(247,244,238,0.32)_50%,transparent_72%)] transition-transform duration-700 ease-out group-hover:translate-x-full" />
              <span className="relative">{hero.primaryCta.label}</span>
            </a>
            <a
              href={hero.secondaryCta.href}
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/40 bg-white/10 px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F4EE] shadow-[inset_0_1px_0_rgba(255,255,255,0.42)] backdrop-blur-xl transition duration-300 hover:border-white/60 hover:bg-white/20"
            >
              {hero.secondaryCta.label}
            </a>
          </div>
        </div>

        <aside
          className="salvia-rise w-full max-w-[26rem] rounded-[1.45rem] bg-[linear-gradient(150deg,rgba(255,255,255,0.55),rgba(198,156,109,0.42)_42%,rgba(255,255,255,0.12))] p-px shadow-[0_24px_70px_rgba(0,0,0,0.38)] lg:max-w-none lg:justify-self-end"
          style={{ animationDelay: "640ms" }}
        >
          <div className="rounded-[1.4rem] bg-[#12110F]/82 p-5 backdrop-blur-xl sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="salvia-live-ping absolute inline-flex h-full w-full rounded-full bg-[#8FA872]" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#7C9A62] shadow-[0_0_10px_rgba(140,176,110,0.85)]" />
              </span>
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#F7F4EE]">
                Hoy en Salvia
              </p>
            </div>
            <p className="mt-4 text-sm leading-6 text-[#F7F4EE]/88">
              Comida 13:30–16:00 · Cena 20:00–23:30 · Terraza abierta
            </p>
            <a
              href={hero.primaryCta.href}
              className="mt-5 inline-flex items-center gap-2 text-[12px] font-medium tracking-[0.04em] text-[#E7C9A4] transition-colors duration-200 hover:text-[#F7F4EE]"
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
        className="salvia-rise absolute bottom-24 left-1/2 z-[2] flex -translate-x-1/2 flex-col items-center gap-3 text-[#F7F4EE]/85 transition-opacity duration-300"
        style={{ animationDelay: "860ms" }}
        aria-label="Bajar a la carta"
      >
        <span className="text-[10px] font-medium uppercase tracking-[0.32em]">
          Scroll
        </span>
        <span className="relative h-12 w-px overflow-hidden bg-white/30">
          <span className="salvia-scroll-cue absolute inset-x-0 top-0 h-5 bg-[#F7F4EE]" />
        </span>
      </a>
    </div>
  );
}

export function SalviaHero({ stillSrc }: { stillSrc?: string }) {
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
      const target = Math.min(Math.max(window.scrollY, 0) * 0.1, 42);
      current += (target - current) * 0.07;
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
      className="relative isolate min-h-[100svh] bg-[#1C1B18] text-[#F7F4EE]"
    >
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div ref={stageRef} className="salvia-hero-parallax absolute -inset-[18%]">
          <div className="salvia-hero-film absolute inset-[-6%]">
            {still ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={still}
                alt=""
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover"
              />
            ) : (
              <video
                className="h-full w-full object-cover"
                src="/videos/salvia-hero.mp4"
                autoPlay={!reduced}
                muted
                loop={!reduced}
                playsInline
                preload="auto"
                tabIndex={-1}
              />
            )}
          </div>
        </div>
      </div>

      <SalviaHeroOverlay />
    </section>
  );
}
