// apps/web/components/home/ServicesSection.tsx

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";

import { MaskLines } from "@/components/motion/MaskLines";
import { Reveal } from "@/components/motion/Reveal";
import {
  type FrameStatus,
  frameIndexForProgress,
  imageForFrame,
  loadFrameSequence,
  paintCanvasFrame,
} from "@/components/sequence/frames";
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

/** Motorline declara la ruta en serviceFilm. El resto de demos no entra aquí. */
const serviceFilm = business.theme === "taller" ? business.serviceFilm : undefined;
const EXPERIENCE_BASE = serviceFilm?.basePath ?? "";
const EXPERIENCE_FRAMES = serviceFilm?.frameCount ?? 0;
const EXPERIENCE_EXT = serviceFilm?.fileExtension ?? "webp";
const EXPERIENCE_POSTER = serviceFilm
  ? `${EXPERIENCE_BASE}/frame_0001.${EXPERIENCE_EXT}`
  : "";
const FILM_FILL = serviceFilm?.fill ?? "#f4f4f5";
const FILM_LERP = 0.08;
const FILM_SETTLE = 0.0008;
const PHONE_QUERY = "(max-width: 1023px)";
const PHONE_SAMPLE_FRAMES = 60;

function phoneFrameIndexes(frameCount: number, sample: number) {
  const count = Math.max(1, Math.min(sample, frameCount));
  const indexes = new Set<number>();

  for (let index = 0; index < count; index += 1) {
    const slot =
      count === 1
        ? 0
        : Math.round((index * (frameCount - 1)) / (count - 1));
    indexes.add(slot);
  }

  return [...indexes];
}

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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<Array<HTMLImageElement | null>>([]);
  const statusRef = useRef<FrameStatus[]>([]);
  const paintRef = useRef<() => void>(() => {});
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

    const stageNode = stageRef.current;
    const count = Math.max(1, serviceCount);
    let raf = 0;
    let cancelled = false;
    let primed = false;
    let displayed = 0;

    const paint = () => {
      const track = trackRef.current;
      const stage = stageRef.current;
      const canvas = canvasRef.current;
      if (!track || !stage || !canvas) return false;

      pinFilm(track, stage);

      const progress = readSectionProgress(track);
      const delta = progress - displayed;

      if (!primed || Math.abs(delta) < FILM_SETTLE) {
        displayed = progress;
        primed = true;
      } else {
        displayed += delta * FILM_LERP;
      }

      paintCanvasFrame(
        canvas,
        imagesRef.current,
        statusRef.current,
        displayed,
        EXPERIENCE_FRAMES,
        FILM_FILL,
      );

      const drawn = imageForFrame(
        imagesRef.current,
        statusRef.current,
        frameIndexForProgress(displayed, EXPERIENCE_FRAMES),
      );
      canvas.classList.toggle("is-on", Boolean(drawn));

      const clamped = Math.min(1, Math.max(0, displayed));
      const nextIndex =
        clamped >= 1 ? count - 1 : Math.min(count - 1, Math.floor(clamped * count));
      if (activeRef.current !== nextIndex) {
        activeRef.current = nextIndex;
        setActiveIndex(nextIndex);
      }

      return Math.abs(progress - displayed) > FILM_SETTLE;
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

    paintRef.current = kick;
    kick();

    const stage = stageRef.current;
    const observer = new ResizeObserver(() => {
      kick();
    });
    if (stage) observer.observe(stage);

    window.addEventListener("scroll", kick, { passive: true });
    document.addEventListener("scroll", kick, { passive: true, capture: true });
    window.addEventListener("resize", kick, { passive: true });

    let pixelRatioQuery = window.matchMedia(
      `(resolution: ${window.devicePixelRatio || 1}dppx)`,
    );
    const onPixelRatio = () => {
      pixelRatioQuery.removeEventListener("change", onPixelRatio);
      kick();
      pixelRatioQuery = window.matchMedia(
        `(resolution: ${window.devicePixelRatio || 1}dppx)`,
      );
      pixelRatioQuery.addEventListener("change", onPixelRatio);
    };
    pixelRatioQuery.addEventListener("change", onPixelRatio);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      paintRef.current = () => {};
      observer.disconnect();
      window.removeEventListener("scroll", kick);
      document.removeEventListener("scroll", kick, true);
      window.removeEventListener("resize", kick);
      pixelRatioQuery.removeEventListener("change", onPixelRatio);
      clearStagePin(stageNode);
    };
  }, [reduced, serviceCount, taller]);

  useEffect(() => {
    if (!taller || reduced) return;

    let cancel = () => {};
    const phone = window.matchMedia(PHONE_QUERY);

    const start = () => {
      cancel();
      const images = Array.from(
        { length: EXPERIENCE_FRAMES },
        () => null as HTMLImageElement | null,
      );
      const statuses = Array.from(
        { length: EXPERIENCE_FRAMES },
        () => "pending" as FrameStatus,
      );
      imagesRef.current = images;
      statusRef.current = statuses;
      canvasRef.current?.classList.remove("is-on");

      const narrow = phone.matches;
      cancel = loadFrameSequence({
        basePath: EXPERIENCE_BASE,
        frameCount: EXPERIENCE_FRAMES,
        fileExtension: EXPERIENCE_EXT,
        images,
        statuses,
        stride: narrow ? EXPERIENCE_FRAMES : 1,
        priorityIndexes: narrow
          ? phoneFrameIndexes(EXPERIENCE_FRAMES, PHONE_SAMPLE_FRAMES)
          : [],
        eagerFirst: true,
        onUpdate: () => paintRef.current(),
      });
    };

    start();
    phone.addEventListener("change", start);

    return () => {
      phone.removeEventListener("change", start);
      cancel();
    };
  }, [reduced, taller]);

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
          <div className="service-natural relative hidden">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-screen overflow-hidden"
              aria-hidden="true"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="service-film-media"
                src={EXPERIENCE_POSTER}
                alt=""
                decoding="async"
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
                          {meta.price ? (
                          <strong className="home-price">{meta.price}</strong>
                          ) : null}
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
            className="service-film-track relative min-h-[400vh]"
          >
            <div
              ref={stageRef}
              className="service-film-stage sticky top-0 isolate h-screen w-full overflow-hidden bg-[#f4f4f5]"
            >
              {/* El primer fotograma va en el HTML. El canvas solo se ve cuando ya tiene píxeles. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="service-film-media"
                src={EXPERIENCE_POSTER}
                alt=""
                decoding="async"
              />
              <canvas
                ref={canvasRef}
                className="service-film-canvas"
                aria-hidden="true"
              />
              <div className="service-film-veil" aria-hidden="true" />
              <div className="service-stage-frame relative z-[1]">
                <div className="service-stage-grid mx-auto grid min-h-0 w-full max-w-[1440px] flex-1 grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] items-stretch gap-6 px-5 sm:px-8 lg:gap-10 lg:px-12 xl:gap-14 xl:px-16">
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
                            {meta.price ? (
                            <strong className="home-price">{meta.price}</strong>
                            ) : null}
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

          <div className="service-film-cta relative z-[2] mx-auto grid w-full max-w-[1440px] px-5 pt-4 pb-20 sm:px-8 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-10 lg:px-12 lg:pt-6 lg:pb-28 xl:gap-14 xl:px-16">
            <div className="hidden lg:block" />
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
                const still = service.image
                  ? { src: service.image, alt: service.name }
                  : AURA_SERVICE_STILLS[service.id];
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
                          {meta.price ? (
                          <strong className="mt-4 font-serif text-3xl font-medium tracking-[-0.03em]">
                            {meta.price}
                          </strong>
                          ) : null}
                          <span className="mt-1 text-[11px] font-medium uppercase tracking-[0.22em]">
                            {meta.duration}
                          </span>
                          <span className="mt-4 text-[10px] font-semibold uppercase tracking-[0.2em]">
                            {business.header.bookingCta}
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
