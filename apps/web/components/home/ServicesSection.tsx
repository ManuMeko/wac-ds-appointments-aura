// apps/web/components/home/ServicesSection.tsx

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";

import { MaskLines } from "@/components/motion/MaskLines";
import { Reveal } from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/sequence/useFrameSequence";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import { TradeIcon } from "@/components/ui/TradeIcon";
import { business } from "@/config/business";
import {
  formatPublicPrice,
  useHomeAvailability,
} from "@/lib/homeAvailability";

/* =========================================================
   WAC DS · MODEL 01 · APPOINTMENTS
   Aura Studio · Services Section
========================================================= */

const AURA_SERVICE_STILLS: Record<string, { src: string; alt: string }> = {
  "facial-treatment": {
    src: "/images/aura/hero-aura-studio.png",
    alt: "Cabina de tratamiento de Aura Studio",
  },
  "deep-cleansing": {
    src: "/images/aura/experience-aura-studio.png",
    alt: "Detalle de cosmética y textiles en Aura Studio",
  },
  "relaxing-massage": {
    src: "/images/aura/sequence/frame_0048.webp",
    alt: "Sesión de bienestar en Aura Studio",
  },
  "premium-manicure": {
    src: "/images/aura/sequence/frame_0072.webp",
    alt: "Detalle de cuidado en Aura Studio",
  },
};

const WORKSHOP_FILM = "/videos/motorline-experiencia.mp4";
const FILM_LERP = 0.08;
const FILM_SEEK_GAP = 0.015;

function pinFilm(section: HTMLElement, stage: HTMLDivElement) {
  const rect = section.getBoundingClientRect();
  const viewport = window.innerHeight;
  const inView = rect.top <= 0 && rect.bottom >= viewport;

  stage.style.zIndex = "0";
  stage.style.height = `${viewport}px`;

  if (inView) {
    stage.style.position = "fixed";
    stage.style.top = "0px";
    stage.style.bottom = "auto";
    stage.style.left = `${rect.left}px`;
    stage.style.width = `${rect.width}px`;
    return;
  }

  stage.style.position = "absolute";
  stage.style.left = "0px";
  stage.style.width = "100%";

  if (rect.top > 0) {
    stage.style.top = "0px";
    stage.style.bottom = "auto";
    return;
  }

  stage.style.top = "auto";
  stage.style.bottom = "0px";
}

function readSectionProgress(section: HTMLElement) {
  const viewport = window.innerHeight;
  const scrollable = section.offsetHeight - viewport;
  if (scrollable <= 0) return 0;

  const scrolled = -section.getBoundingClientRect().top;
  if (scrolled <= 0) return 0;
  if (scrolled >= scrollable) return 1;
  return scrolled / scrollable;
}

function clearStagePin(stage: HTMLDivElement | null) {
  if (!stage) return;
  stage.style.position = "";
  stage.style.top = "";
  stage.style.bottom = "";
  stage.style.left = "";
  stage.style.width = "";
  stage.style.height = "";
  stage.style.zIndex = "";
}

function ServiceIntro({
  title,
  compact = false,
  revealTitle = false,
}: {
  title: ReactNode;
  compact?: boolean;
  revealTitle?: boolean;
}) {
  const heading = compact ? (
    <h2 className="service-stage-title max-w-[11ch] font-serif tracking-[-0.035em] text-(--ink)">
      {title}
    </h2>
  ) : (
    <h2 className="aura-display mt-5 max-w-[12ch] font-serif text-5xl leading-[0.96] tracking-[-0.035em] text-(--ink) sm:text-6xl">
      {title}
    </h2>
  );

  return (
    <>
      <p className="text-[10px] font-semibold uppercase tracking-[0.27em] text-(--p-8b725f)">
        {business.servicesIntro.eyebrow}
      </p>
      {revealTitle ? <Reveal variant="fade-up">{heading}</Reveal> : heading}
      <p
        className={
          compact
            ? "service-stage-lead max-w-[36ch] text-sm leading-6 text-(--p-72665e)"
            : "mt-7 max-w-[430px] text-sm leading-7 text-(--p-72665e)"
        }
      >
        {business.servicesIntro.description}
      </p>
    </>
  );
}

function ServiceHelp({ whatsappHref }: { whatsappHref: string }) {
  return (
    <div className="home-service-help">
      <h3>¿No sabes qué necesita tu coche?</h3>
      <p>Cuéntanos el síntoma y te orientamos.</p>
      <div className="home-service-help-actions">
        <a className="home-cta-fill" href="/reservar?servicio=diagnosis">
          Reservar diagnosis
        </a>
        <a
          className="home-cta-ghost"
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
        >
          {business.contactSection.whatsappCta.label}
        </a>
      </div>
    </div>
  );
}

export function ServicesSection() {
  const taller = business.theme === "taller";
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const activeRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const reduced = usePrefersReducedMotion();
  const whatsappHref = `https://wa.me/${business.contact.whatsappNumber}`;
  const availability = useHomeAvailability();
  const catalog =
    availability?.status === "ready" ? availability.catalog : null;
  const serviceCount = business.services.length;

  function liveMeta(bookingSlug: string | undefined, fallback: {
    duration: string;
    price: string;
  }) {
    const match = bookingSlug
      ? catalog?.find((service) => service.slug === bookingSlug)
      : undefined;
    if (!match) return fallback;
    const price = formatPublicPrice(match.price, match.currency);
    return {
      duration: `${match.durationMinutes} min`,
      price: price ?? fallback.price,
    };
  }

  function scrollToService(index: number) {
    const track = trackRef.current;
    if (!track || serviceCount < 1) return;
    const viewport = window.innerHeight;
    const scrollable = track.offsetHeight - viewport;
    if (scrollable <= 0) return;
    const progress = (index + 0.5) / serviceCount;
    const top =
      window.scrollY + track.getBoundingClientRect().top + progress * scrollable;
    window.scrollTo({
      top,
      behavior: reduced ? "auto" : "smooth",
    });
  }

  useEffect(() => {
    if (!taller || reduced) return;

    const videoNode = videoRef.current;
    const stageNode = stageRef.current;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const count = Math.max(1, serviceCount);
    let raf = 0;
    let cancelled = false;
    let primed = false;
    let displayed = 0;

    const paint = () => {
      const track = trackRef.current;
      const stage = stageRef.current;
      const video = videoRef.current;
      if (!track || !stage || !video || !desktop.matches) return false;

      pinFilm(track, stage);

      const progress = readSectionProgress(track);
      const rect = track.getBoundingClientRect();
      const viewport = window.innerHeight;
      const near =
        rect.bottom > -viewport * 0.25 && rect.top < viewport * 1.25;
      const duration = video.duration;
      const durationReady = Number.isFinite(duration) && duration > 0;
      let shown = progress;

      if (near && durationReady) {
        const playable = Math.max(0, duration - 0.04);
        const target = Math.min(playable, Math.max(0, progress * playable));
        if (video.loop) video.loop = false;
        if (video.playbackRate !== 1) video.playbackRate = 1;
        if (!video.paused) video.pause();

        if (!primed) {
          displayed = target;
          primed = true;
        } else {
          displayed += (target - displayed) * FILM_LERP;
        }

        if (Math.abs(video.currentTime - displayed) > FILM_SEEK_GAP) {
          video.currentTime = displayed;
        }

        shown = playable > 0 ? displayed / playable : progress;
      } else if (!video.paused) {
        video.pause();
      }

      const clamped = Math.min(1, Math.max(0, shown));
      const nextIndex =
        clamped >= 1 ? count - 1 : Math.min(count - 1, Math.floor(clamped * count));
      if (activeRef.current !== nextIndex) {
        activeRef.current = nextIndex;
        setActiveIndex(nextIndex);
      }

      if (!near || !durationReady) return false;
      const playable = Math.max(0, duration - 0.04);
      return Math.abs(progress * playable - displayed) > 0.004;
    };

    const loop = () => {
      raf = 0;
      if (cancelled) return;
      if (paint()) raf = requestAnimationFrame(loop);
    };

    const kick = () => {
      if (cancelled || raf) return;
      raf = requestAnimationFrame(loop);
    };

    const unlock = () => {
      if (cancelled || !desktop.matches) {
        kick();
        return;
      }
      const video = videoRef.current;
      if (!video) return;
      video.muted = true;
      video.defaultMuted = true;
      const pending = video.play();
      if (pending) {
        pending
          .then(() => {
            if (!cancelled) video.pause();
            kick();
          })
          .catch(() => {
            kick();
          });
        return;
      }
      kick();
    };

    const arm = () => {
      const video = videoRef.current;
      const stage = stageRef.current;
      if (!desktop.matches) {
        clearStagePin(stage);
        video?.pause();
        return;
      }
      if (!video) return;
      video.removeEventListener("loadedmetadata", unlock);
      if (video.readyState >= 1) unlock();
      else {
        if (video.readyState === 0) video.load();
        video.addEventListener("loadedmetadata", unlock);
      }
      kick();
    };

    arm();
    window.addEventListener("scroll", kick, { passive: true });
    document.addEventListener("scroll", kick, { passive: true, capture: true });
    window.addEventListener("resize", kick, { passive: true });
    desktop.addEventListener("change", arm);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      videoNode?.removeEventListener("loadedmetadata", unlock);
      window.removeEventListener("scroll", kick);
      document.removeEventListener("scroll", kick, true);
      window.removeEventListener("resize", kick);
      desktop.removeEventListener("change", arm);
      clearStagePin(stageNode);
      videoNode?.pause();
    };
  }, [reduced, serviceCount, taller]);

  const introTitle = taller ? (
    business.servicesIntro.title
  ) : (
    <MaskLines text={business.servicesIntro.title} />
  );

  return (
    <section
      id="servicios"
      className={
        taller
          ? "service-film relative isolate bg-[#f4f4f5]"
          : "bg-(--canvas)"
      }
    >
      {taller ? (
        <>
          <div className="service-natural relative lg:hidden">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-screen overflow-hidden"
              aria-hidden="true"
            >
              <video
                className="service-film-media"
                src={WORKSHOP_FILM}
                muted
                playsInline
                preload="metadata"
                tabIndex={-1}
                onLoadedData={(event) => {
                  const node = event.currentTarget;
                  if (node.currentTime < 0.05 && node.duration > 0.4) {
                    node.currentTime = Math.min(0.8, node.duration * 0.12);
                  }
                }}
              />
              <div className="service-film-veil" />
              <div className="service-natural-fade" />
            </div>
            <div className="relative z-[1] mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8">
              <Reveal variant="fade-up">
                <ServiceIntro title={business.servicesIntro.title} />
              </Reveal>
              <div className="mt-12">
                {business.services.map((service, index) => {
                  const meta = liveMeta(service.bookingSlug, {
                    duration: service.duration,
                    price: service.price,
                  });
                  const bookingHref = service.bookingSlug
                    ? `/reservar?servicio=${encodeURIComponent(service.bookingSlug)}`
                    : "/reservar";
                  return (
                    <Reveal key={service.id} delay={index * 90}>
                      <a
                        href={bookingHref}
                        className="home-service-row group border border-white/70 bg-white/80 shadow-[0_16px_44px_rgba(28,25,23,0.06)] backdrop-blur-md"
                      >
                        <span className="home-service-num">{service.number}</span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-3">
                            {service.icon ? (
                              <TradeIcon
                                name={service.icon}
                                className="h-5 w-5 shrink-0 text-(--accent)"
                              />
                            ) : null}
                            <h3 className="font-serif text-2xl text-(--heading)">
                              {service.name}
                            </h3>
                            {service.featured ? (
                              <span className="home-habit">
                                <i aria-hidden="true" />
                                {business.servicesIntro.featuredLabel}
                              </span>
                            ) : null}
                          </div>
                          <p className="pt-2 text-sm leading-6 text-(--ink-muted)">
                            {service.description}
                          </p>
                        </div>
                        <div className="home-service-meta">
                          <span className="home-duration">{meta.duration}</span>
                          <strong className="home-price">{meta.price}</strong>
                          <span className="home-service-arrow" aria-hidden="true">
                            <ArrowIcon />
                          </span>
                        </div>
                      </a>
                    </Reveal>
                  );
                })}
                <div className="mt-6">
                  <ServiceHelp whatsappHref={whatsappHref} />
                </div>
              </div>
            </div>
          </div>

          <div
            ref={trackRef}
            className="service-film-track relative hidden min-h-[400vh] lg:block"
          >
            <div
              ref={stageRef}
              className="service-film-stage sticky top-0 isolate h-screen w-full bg-[#f4f4f5]"
            >
              <video
                ref={videoRef}
                className="service-film-media"
                src={WORKSHOP_FILM}
                muted
                playsInline
                preload="auto"
                tabIndex={-1}
              />
              <div className="service-film-veil" aria-hidden="true" />
              <div className="service-stage-frame relative z-[1]">
                <div className="mx-auto grid min-h-0 w-full max-w-[1440px] flex-1 grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] items-stretch gap-6 px-5 sm:px-8 lg:gap-10 lg:px-12 xl:gap-14 xl:px-16">
                  <div className="service-stage-copy flex min-h-0 flex-col justify-center overflow-hidden">
                    <ServiceIntro title={business.servicesIntro.title} compact />
                  </div>
                  <div
                    className="service-stage-list min-h-0"
                    style={{
                      gridTemplateRows: `repeat(${serviceCount}, minmax(0, 1fr))`,
                    }}
                  >
                    {business.services.map((service, index) => {
                      const meta = liveMeta(service.bookingSlug, {
                        duration: service.duration,
                        price: service.price,
                      });
                      const bookingHref = service.bookingSlug
                        ? `/reservar?servicio=${encodeURIComponent(service.bookingSlug)}`
                        : "/reservar";
                      const active = index === activeIndex;
                      return (
                        <div
                          key={service.id}
                          className={`home-service-stage${active ? " is-active" : ""}`}
                        >
                          <button
                            type="button"
                            className="home-service-hit"
                            aria-current={active ? "true" : undefined}
                            aria-label={`${service.number}. ${service.name}`}
                            onClick={() => scrollToService(index)}
                          />
                          <span
                            className={`home-service-num${active ? " is-active" : ""}`}
                          >
                            {service.number}
                          </span>
                          <div className="min-w-0">
                            <div className="flex min-w-0 items-center gap-2">
                              {service.icon ? (
                                <TradeIcon
                                  name={service.icon}
                                  className="h-4 w-4 shrink-0 text-(--accent)"
                                />
                              ) : null}
                              <h3 className="min-w-0 truncate font-serif text-[0.98rem] leading-none tracking-[-0.02em] text-(--heading) xl:text-[1.15rem]">
                                {service.name}
                              </h3>
                              {service.featured ? (
                                <span className="home-habit hidden shrink-0 xl:inline-flex">
                                  <i aria-hidden="true" />
                                  {business.servicesIntro.featuredLabel}
                                </span>
                              ) : null}
                            </div>
                            <p className="home-service-copy line-clamp-2 pt-1 text-[12px] leading-snug xl:text-[13px]">
                              {service.description}
                            </p>
                          </div>
                          <div className="home-service-meta">
                            <span className="home-duration">{meta.duration}</span>
                            <strong className="home-price">{meta.price}</strong>
                            <a
                              className="home-service-book home-service-arrow"
                              href={bookingHref}
                              aria-label={`Reservar ${service.name}`}
                            >
                              <ArrowIcon />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="service-film-cta relative z-[2] mx-auto hidden w-full max-w-[1440px] px-5 pt-4 pb-20 sm:px-8 lg:grid lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-10 lg:px-12 lg:pt-6 lg:pb-28 xl:gap-14 xl:px-16">
            <div />
            <ServiceHelp whatsappHref={whatsappHref} />
          </div>
        </>
      ) : (
        <div className="relative z-[1] mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28 xl:px-16">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <ServiceIntro title={introTitle} revealTitle />
            </div>
            <div className="aura-service-grid">
              {business.services.map((service, index) => {
                const meta = liveMeta(service.bookingSlug, {
                  duration: service.duration,
                  price: service.price,
                });
                const bookingHref = service.bookingSlug
                  ? `/reservar?servicio=${encodeURIComponent(service.bookingSlug)}`
                  : "/reservar";
                const still = AURA_SERVICE_STILLS[service.id];
                return (
                  <Reveal key={service.id} delay={index * 80}>
                    <a href={bookingHref} className="aura-service group">
                      <div className="aura-service-media">
                        {still ? (
                          <Image
                            src={still.src}
                            alt={still.alt}
                            fill
                            sizes="(min-width: 1024px) 28vw, (min-width: 768px) 46vw, 100vw"
                            className="aura-service-photo object-cover"
                          />
                        ) : null}
                        <div className="aura-service-veil">
                          <span className="aura-rule" aria-hidden="true" />
                          <strong className="mt-4 font-serif text-3xl font-medium tracking-[-0.03em]">
                            {meta.price}
                          </strong>
                          <span className="mt-1 text-[11px] font-medium uppercase tracking-[0.22em]">
                            {meta.duration}
                          </span>
                          <span className="mt-4 text-[10px] font-semibold uppercase tracking-[0.2em]">
                            Reservar cita
                          </span>
                        </div>
                      </div>
                      <div className="px-1 pt-5">
                        <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-(--accent)">
                          {service.number}
                          {service.category ? ` · ${service.category}` : ""}
                        </p>
                        <h3 className="mt-2 font-serif text-[clamp(1.6rem,2vw,2rem)] leading-none tracking-[-0.03em] text-(--ink)">
                          {service.name}
                        </h3>
                        <p className="mt-3 text-sm font-light leading-6 text-(--ink-muted)">
                          {service.description}
                        </p>
                      </div>
                    </a>
                  </Reveal>
                );
              })}
              <a
                href={business.servicesIntro.cta.href}
                data-magnetic=""
                className="group col-span-full mt-4 inline-flex h-12 w-fit items-center gap-3 justify-self-start rounded-full bg-(--button-bg) px-7 text-[11px] font-semibold uppercase tracking-[0.18em] !text-(--button-text)"
              >
                {business.servicesIntro.cta.label}
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowIcon />
                </span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
