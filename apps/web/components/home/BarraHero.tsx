"use client";

import { useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/components/sequence/useFrameSequence";
import { business } from "@/config/business";
import { barraHeroVideo, barraHoy } from "@/data/barra";

function motionReduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function BarraHero() {
  const { hero, contact } = business;
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduced = usePrefersReducedMotion();
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (reduced || motionReduced()) {
      video.pause();
      video.autoplay = false;
      return;
    }

    video.muted = true;
    void video.play().catch(() => setVideoReady(false));
  }, [reduced]);

  useEffect(() => {
    if (reduced || motionReduced()) return;
    const stage = stageRef.current;
    if (!stage) return;

    let raf = 0;
    let current = 0;

    const tick = () => {
      const target = Math.min(Math.max(window.scrollY, 0) * 0.08, 28);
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
  }, [reduced]);

  return (
    <section
      id="inicio"
      data-scroll-sequence=""
      data-header-ink="light"
      className="relative isolate min-h-[100svh] overflow-hidden bg-[#140E0B] text-[#F7F1E6]"
    >
      <div className="absolute inset-0" aria-hidden="true">
        <div className="barra-hero-fallback absolute inset-0" />
        {reduced ? null : (
          <div ref={stageRef} className="barra-hero-parallax absolute -inset-[14%]">
            <video
              ref={videoRef}
              className={
                videoReady
                  ? "barra-hero-video barra-hero-film is-ready"
                  : "barra-hero-video barra-hero-film"
              }
              src={barraHeroVideo}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              tabIndex={-1}
              aria-hidden="true"
              onCanPlay={() => {
                if (!motionReduced()) setVideoReady(true);
              }}
              onError={() => setVideoReady(false)}
            />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,6,5,0.82)_0%,rgba(12,9,8,0.55)_34%,rgba(10,16,13,0.62)_68%,rgba(8,6,5,0.92)_100%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(8,6,5,0.72)_0%,rgba(8,6,5,0.34)_42%,rgba(8,6,5,0.12)_100%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_55%_at_88%_8%,rgba(184,137,61,0.2),transparent_58%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0" aria-hidden="true">
          <div className="h-px bg-[#C6A15A]/45" />
          <svg className="block h-8 w-full sm:h-10">
            <defs>
              <pattern
                id="barra-azulejo"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <rect width="40" height="40" fill="#1B4336" fillOpacity="0.42" />
                <path
                  d="M20 4.2 24.4 15.6 35.8 20 24.4 24.4 20 35.8 15.6 24.4 4.2 20 15.6 15.6Z"
                  fill="none"
                  stroke="#F3E7D3"
                  strokeOpacity="0.62"
                  strokeWidth="0.85"
                />
                <path
                  d="M20 13 27 20 20 27 13 20Z"
                  fill="#C6A15A"
                  fillOpacity="0.78"
                />
                <circle cx="20" cy="20" r="1.15" fill="#F7F1E6" fillOpacity="0.92" />
                <path d="M0 0h3.4L0 3.4Z" fill="#F3E7D3" fillOpacity="0.32" />
                <path d="M40 0h-3.4L40 3.4Z" fill="#F3E7D3" fillOpacity="0.32" />
                <path d="M0 40h3.4L0 36.6Z" fill="#F3E7D3" fillOpacity="0.32" />
                <path d="M40 40h-3.4L40 36.6Z" fill="#F3E7D3" fillOpacity="0.32" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#barra-azulejo)" opacity="0.78" />
          </svg>
        </div>
      </div>

      <div className="relative z-[1] mx-auto flex min-h-[100svh] w-full max-w-[1440px] flex-col justify-end gap-8 px-5 pt-32 pb-16 sm:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end lg:gap-14 lg:px-12 lg:pb-20 xl:px-16">
        <div className="max-w-[44rem]">
          <p className="barra-rise text-[11px] font-semibold uppercase tracking-[0.32em] text-[#E4C98A]">
            {hero.eyebrow}
          </p>
          <h1 className="barra-rise mt-4 font-serif text-[clamp(3.4rem,11vw,7.4rem)] leading-[0.86] font-medium tracking-[-0.045em] text-[#F7F1E6]">
            <span className="mb-2 block text-[0.34em] font-normal tracking-[0.14em] uppercase not-italic">
              {hero.title}
            </span>
            <span className="italic">{hero.highlightedTitle}</span>
          </h1>
          <p className="barra-rise mt-6 max-w-[34rem] text-base leading-7 text-[#F7F1E6]/90 sm:text-lg">
            {hero.description}
          </p>
          <div className="barra-rise mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={hero.primaryCta.href}
              className="barra-on-dark inline-flex h-12 items-center justify-center rounded-full bg-[#1B4336] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F1E6] shadow-[0_14px_36px_rgba(0,0,0,0.35)] transition duration-300 hover:bg-[#14362B]"
            >
              {hero.primaryCta.label}
            </a>
            <a
              href={hero.secondaryCta.href}
              className="barra-on-dark inline-flex h-12 items-center justify-center rounded-full border border-[#E4C98A]/50 bg-black/20 px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F1E6] backdrop-blur-md transition duration-300 hover:border-[#E4C98A] hover:bg-black/35"
            >
              {hero.secondaryCta.label}
            </a>
          </div>
        </div>

        <aside className="barra-rise w-full max-w-[26rem] rounded-[1.4rem] bg-[linear-gradient(160deg,rgba(228,201,138,0.85),rgba(228,201,138,0.18)_42%,rgba(255,255,255,0.2))] p-px shadow-[0_24px_70px_rgba(0,0,0,0.38)] lg:max-w-none lg:justify-self-end">
          <div className="rounded-[1.35rem] bg-[#16110E]/80 p-5 backdrop-blur-xl sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="barra-live-ping absolute inline-flex h-full w-full rounded-full bg-[#E4C98A]" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#C6A15A]" />
              </span>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E4C98A]">
                Abierto hoy
              </p>
            </div>
            <p className="mt-4 font-serif text-3xl leading-none whitespace-nowrap text-[#F7F1E6]">
              {barraHoy.hours}
            </p>
            <p className="mt-3 text-sm leading-6 text-[#F7F1E6]/85">{barraHoy.kitchen}</p>
            <address className="mt-5 border-t border-white/15 pt-5 text-sm leading-6 text-[#F7F1E6] not-italic">
              {contact.addressLine1}
              <br />
              {contact.addressLine2}
            </address>
            <a
              href={`tel:${contact.phoneHref}`}
              className="mt-3 inline-flex text-sm text-[#E4C98A] transition-colors duration-200 hover:text-[#F7F1E6]"
            >
              {contact.phoneDisplay}
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}
