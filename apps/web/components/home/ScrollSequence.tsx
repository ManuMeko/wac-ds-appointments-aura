"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

import {
  type FrameStatus,
  frameIndexForProgress,
  imageForFrame,
  loadFrameSequence,
  paintCanvasFrame,
} from "@/components/sequence/frames";
import { usePrefersReducedMotion } from "@/components/sequence/useFrameSequence";
import type {
  ScrollSequenceConfig,
  ScrollSequenceOverlay,
  Stat,
} from "@/data/types";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import {
  HERO_IDLE_CAMERA_REST,
  applyHeroIdleCamera,
  clearHeroIdleCamera,
  filmProgressFromIdle,
  heroIdleCameraAtRest,
  heroOpeningAtRest,
  idleBreathProgress,
  idleCamera,
  idleLoadedCeiling,
  idlePriorityIndexes,
  idleRelease,
  mixIdleCamera,
} from "@/lib/heroIdle";

/* =========================================================
   WAC DS · MODEL 01 · APPOINTMENTS
   Hero de fotogramas. En reposo recorre el primer tramo
   de la película; el scroll toma el control sin saltos.
   Aura, si trae vídeo, mantiene el bucle.
========================================================= */

const EMPTY_OVERLAYS: NonNullable<ScrollSequenceConfig["overlays"]> = [];
/** Margen para no cambiar de capítulo al rozar el límite. */
const CHAPTER_HYSTERESIS = 0.015;
/** Por debajo de lg el plano completo pesa de más. El recorrido es el mismo. */
const PHONE_QUERY = "(max-width: 1023px)";
const PHONE_SAMPLE_FRAMES = 72;

function strideForViewport(frameCount: number) {
  if (!window.matchMedia(PHONE_QUERY).matches) return 1;
  return Math.max(1, Math.round(frameCount / PHONE_SAMPLE_FRAMES));
}

export type ScrollSequenceLead = {
  eyebrow: string;
  title: string;
  highlightedTitle: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  stats: readonly Stat[];
};

function chapterIndex(progress: number, count: number, current: number) {
  if (count <= 1) return 0;

  const clamped = Math.min(1, Math.max(0, progress));
  const size = 1 / count;
  const raw =
    clamped >= 1 - 1e-6
      ? count - 1
      : Math.min(count - 1, Math.floor(clamped / size));

  if (raw === current) return current;

  if (raw > current) {
    if (clamped < raw * size + CHAPTER_HYSTERESIS) return current;
  } else if (clamped > current * size - CHAPTER_HYSTERESIS) {
    return current;
  }

  return raw;
}

function chapterCountLabel(index: number, count: number) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(index + 1)} / ${pad(count)}`;
}

function readProgress(section: HTMLElement, holdVh: number) {
  const viewport = window.innerHeight;
  const holdPx = (viewport * Math.max(0, holdVh)) / 100;
  const scrollable = section.offsetHeight - viewport - holdPx;
  if (scrollable <= 0) return 0;

  const scrolled = -section.getBoundingClientRect().top;
  if (scrolled <= 0) return 0;
  if (scrolled >= scrollable) return 1;
  return scrolled / scrollable;
}

/**
 * El contenedor de la home usa overflow-x: hidden, y eso convierte
 * el eje vertical en scrollport. `position: sticky` deja de fijarse
 * al viewport (le pasa igual al header). Fijamos el escenario con
 * `fixed` mientras la sección ocupa la pantalla.
 */
function pinStage(
  section: HTMLElement,
  stage: HTMLDivElement,
  reducedMotion: boolean,
) {
  if (reducedMotion) {
    stage.style.position = "relative";
    stage.style.top = "0px";
    stage.style.bottom = "auto";
    stage.style.left = "0px";
    stage.style.width = "100%";
    stage.style.height = "";
    stage.style.zIndex = "0";
    return;
  }

  const rect = section.getBoundingClientRect();
  const viewport = window.innerHeight;
  const inView = rect.top <= 0 && rect.bottom >= viewport;

  stage.style.zIndex = "0";
  stage.style.height = `${viewport}px`;

  if (inView) {
    const viewWidth = document.documentElement.clientWidth || window.innerWidth;
    const left = Math.max(0, Math.min(rect.left, viewWidth));
    const width = Math.max(0, Math.min(rect.width, viewWidth - left));
    stage.style.position = "fixed";
    stage.style.top = "0px";
    stage.style.bottom = "auto";
    stage.style.right = "auto";
    stage.style.left = `${left}px`;
    stage.style.width = `${width}px`;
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

function neutralFill(
  section: HTMLElement,
  preferDark: boolean,
  tokenOverride?: string,
) {
  const token = tokenOverride ?? (preferDark ? "--inverse" : "--hero-bg");
  const value = getComputedStyle(section).getPropertyValue(token).trim();
  return value || (preferDark ? "#1c1917" : "#d6d3d1");
}

type ScrollSkin = "aura" | "taller";

export type ScrollSequenceHandle = {
  setProgress: (progress: number) => void;
};

type ScrollSequenceProps = {
  sequence: ScrollSequenceConfig;
  lead?: ScrollSequenceLead;
  /** Aura usa cristal crema. Sin este prop, el bloque sigue el de taller. */
  skin?: ScrollSkin;
  /**
   * Solo el lienzo, sin sección, pin ni textos.
   * El padre lleva el scroll y llama a setProgress.
   * Con load en false no se pide ningún fotograma.
   */
  backdrop?: boolean;
  load?: boolean;
  filmRef?: RefObject<ScrollSequenceHandle | null>;
  /**
   * Capa propia encima del lienzo. El pin y el avance de fotogramas
   * siguen siendo los de esta secuencia; no se pintan los capítulos.
   */
  foreground?: ReactNode;
};

function OverlayCopy({
  overlay,
  onDark,
  skin = "taller",
  reveal = false,
}: {
  overlay: ScrollSequenceOverlay;
  onDark: boolean;
  skin?: ScrollSkin;
  reveal?: boolean;
}) {
  const Heading = overlay.level === "h1" ? "h1" : "h2";
  const aura = skin === "aura";
  const titleClass = reveal
    ? "hero-chapter-title font-serif"
    : aura
    ? "max-w-[22ch] font-serif text-[clamp(1.85rem,5vw,3.35rem)] leading-[1.02] tracking-[-0.035em] text-(--ink)"
    : onDark
    ? "max-w-[22ch] font-serif text-[clamp(1.7rem,4.8vh,3.15rem)] leading-[1.02] tracking-[-0.04em] text-white"
    : "max-w-[22ch] font-serif text-4xl leading-[1.05] tracking-[-0.03em] text-(--ink) sm:text-5xl";
  const bodyClass = reveal
    ? "hero-sub"
    : aura
    ? "mt-4 max-w-[34rem] text-[0.98rem] font-light leading-7 text-(--ink)"
    : onDark
    ? "mt-4 max-w-[34rem] text-sm leading-6 text-white/88 sm:text-base sm:leading-7"
    : "mt-4 max-w-[34rem] text-base leading-7 text-(--ink-muted) sm:text-lg";
  const secondaryClass = onDark
    ? "scroll-ghost-cta backdrop-blur-[8px]"
    : "inline-flex h-12 items-center justify-center rounded-full border border-(--inverse)/20 px-7 text-center text-[11px] font-semibold uppercase text-(--ink) transition-colors duration-200 hover:bg-(--inverse)/5";
  const ctaClass = reveal
    ? "hero-cta"
    : "mt-6 flex flex-col gap-3 sm:flex-row";

  return (
    <>
      {reveal ? (
        <span className="hero-rule" />
      ) : (
        <div
          className={
            onDark ? "mb-5 h-px w-12 bg-(--accent-line)" : "mb-5 h-px w-12 bg-(--accent)"
          }
        />
      )}
      <Heading className={titleClass}>
        {reveal ? (
          <span className="hero-line">
            <span>{overlay.title}</span>
          </span>
        ) : (
          overlay.title
        )}
        {overlay.italic ? (
          reveal ? (
            <span className="hero-line hero-line-italic">
              <span>{overlay.italic}</span>
            </span>
          ) : (
            <span className="mt-[0.06em] block font-medium italic tracking-[-0.03em]">
              {overlay.italic}
            </span>
          )
        ) : null}
      </Heading>
      {overlay.text ? <p className={bodyClass}>{overlay.text}</p> : null}
      {overlay.primaryCta || overlay.secondaryCta ? (
        <div className={ctaClass}>
          {overlay.primaryCta ? (
            <a
              href={overlay.primaryCta.href}
              data-magnetic={aura ? "" : undefined}
              className={`group inline-flex h-12 items-center justify-center gap-3 rounded-full bg-(--button-bg) px-7 text-[11px] font-semibold uppercase !text-(--button-text) transition-transform duration-200 hover:-translate-y-0.5${aura ? " aura-scroll-pill" : ""}`}
            >
              {overlay.primaryCta.label}
              <span className="transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowIcon />
              </span>
            </a>
          ) : null}
          {overlay.secondaryCta ? (
            <a href={overlay.secondaryCta.href} className={secondaryClass}>
              {overlay.secondaryCta.label}
            </a>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

function posterSrc(sequence: ScrollSequenceConfig) {
  const base = sequence.basePath.replace(/\/$/, "");
  return `${base}/frame_0001.${sequence.fileExtension}`;
}

function HeroFilm({
  sequence,
  reducedMotion,
  videoRef,
}: {
  sequence: ScrollSequenceConfig;
  reducedMotion: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
}) {
  if (!sequence.video) return null;

  const poster = posterSrc(sequence);

  return (
    <div className="hero-film" aria-hidden="true">
      {/* El primer fotograma es el LCP: misma URL que el preload de la home. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        alt=""
        fetchPriority="high"
        decoding="async"
        className="hero-film-still"
      />
      {reducedMotion ? null : (
        <video
          ref={videoRef}
          className="hero-film-media"
          src={sequence.video}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={poster}
          tabIndex={-1}
          onPlaying={(event) => {
            event.currentTarget.classList.add("is-on");
          }}
          onError={(event) => {
            event.currentTarget.classList.add("is-failed");
          }}
        />
      )}
    </div>
  );
}

function LeadCopy({
  lead,
  onDark,
}: {
  lead: ScrollSequenceLead;
  onDark: boolean;
}) {
  const titleClass = onDark
    ? "max-w-[16ch] font-serif text-[clamp(1.85rem,6.2vh,4.5rem)] leading-[0.92] tracking-[-0.04em] text-white"
    : "max-w-[12ch] font-serif text-4xl leading-[0.95] tracking-[-0.03em] text-(--ink) sm:text-5xl";
  const accentClass = onDark ? "text-(--accent-line)" : "text-(--accent)";
  const bodyClass = onDark
    ? "mt-3 max-w-[36rem] text-sm leading-6 text-white/88 sm:text-base sm:leading-7"
    : "mt-4 max-w-[560px] text-base leading-7 text-(--ink-muted) sm:text-lg";
  const eyebrowClass = onDark
    ? "text-[11px] font-semibold uppercase text-white/75"
    : "text-[11px] font-semibold uppercase text-(--ink-muted)";
  const ruleClass = onDark ? "mb-5 h-px w-12 bg-(--accent-line)" : "mb-5 h-px w-12 bg-(--accent)";
  const secondaryClass = onDark
    ? "inline-flex h-12 items-center justify-center rounded-full border border-white/45 px-7 text-[11px] font-semibold uppercase text-white transition-colors duration-200 hover:bg-white/10"
    : "inline-flex h-12 items-center justify-center rounded-full border border-(--inverse)/20 px-7 text-[11px] font-semibold uppercase text-(--ink) transition-colors duration-200 hover:bg-(--inverse)/5";
  const statValueClass = onDark
    ? "block font-serif text-xl font-normal text-white"
    : "block font-serif text-2xl font-normal text-(--ink)";
  const statLabelClass = onDark
    ? "mt-1 block text-[10px] uppercase text-white/70"
    : "mt-1 block text-[10px] uppercase text-(--ink-muted)";
  const statRule = onDark ? "border-white/25" : "border-(--inverse)/15";

  return (
    <div className="mx-auto w-full max-w-[1440px]">
      <div className={ruleClass} />
      <p className={eyebrowClass}>{lead.eyebrow}</p>
      <h1 className={`mt-3 ${titleClass}`}>
        {lead.title}{" "}
        <span className={`block ${accentClass}`}>{lead.highlightedTitle}</span>
      </h1>
      <p className={bodyClass}>{lead.description}</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <a
          href={lead.primaryCta.href}
          className="group inline-flex h-12 items-center justify-center gap-3 rounded-full bg-(--button-bg) px-7 text-[11px] font-semibold uppercase !text-(--button-text) transition-transform duration-200 hover:-translate-y-0.5"
        >
          {lead.primaryCta.label}
          <span className="transition-transform duration-300 group-hover:translate-x-0.5">
            <ArrowIcon />
          </span>
        </a>
        <a href={lead.secondaryCta.href} className={secondaryClass}>
          {lead.secondaryCta.label}
        </a>
      </div>
      <div
        className={`mt-5 grid max-w-[640px] grid-cols-2 gap-x-6 gap-y-3 border-t pt-3 sm:grid-cols-4 ${statRule}`}
      >
        {lead.stats.map((stat) => (
          <div key={`${stat.value}-${stat.label}`}>
            <strong className={statValueClass}>{stat.value}</strong>
            <span className={statLabelClass}>{stat.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ScrollSequence({
  sequence,
  lead,
  skin = "taller",
  backdrop = false,
  load = true,
  filmRef,
  foreground,
}: ScrollSequenceProps) {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const imagesRef = useRef<Array<HTMLImageElement | null>>([]);
  const statusRef = useRef<FrameStatus[]>([]);
  const progressRef = useRef(0);
  const filmProgressRef = useRef(0);
  const paintRef = useRef<() => void>(() => {});
  const chapterRef = useRef(0);
  const [chapter, setChapter] = useState(0);
  const [settled, setSettled] = useState(true);
  const [leaving, setLeaving] = useState<number | null>(null);

  const overlays = sequence.overlays ?? EMPTY_OVERLAYS;
  const holdVh = Number.isFinite(sequence.holdVh) ? (sequence.holdVh ?? 0) : 0;
  const trackHeight =
    (Number.isFinite(sequence.heightVh) ? sequence.heightVh : 100) +
    Math.max(0, holdVh);
  const onVideo = Boolean(lead) || overlays.length > 0 || Boolean(foreground);
  /**
   * Taller ignora el mp4 del hero: el scroll mueve los fotogramas.
   * El archivo sigue en el config para el acceso negocio.
   */
  const scrubFrames =
    !backdrop && skin === "taller" && sequence.frameCount > 0;
  const loopFilm = Boolean(sequence.video) && !scrubFrames;

  useEffect(() => {
    if (backdrop) {
      const paint = () => {
        const stage = stageRef.current;
        const canvas = canvasRef.current;
        if (!stage || !canvas) return;

        paintCanvasFrame(
          canvas,
          imagesRef.current,
          statusRef.current,
          reducedMotion ? 0 : progressRef.current,
          sequence.frameCount,
          neutralFill(stage, false, "--canvas"),
        );
      };

      paintRef.current = paint;
      paint();

      const stage = stageRef.current;
      const observer = new ResizeObserver(() => {
        paint();
      });
      if (stage) observer.observe(stage);

      let pixelRatioQuery = window.matchMedia(
        `(resolution: ${window.devicePixelRatio || 1}dppx)`,
      );
      const onPixelRatio = () => {
        pixelRatioQuery.removeEventListener("change", onPixelRatio);
        paint();
        pixelRatioQuery = window.matchMedia(
          `(resolution: ${window.devicePixelRatio || 1}dppx)`,
        );
        pixelRatioQuery.addEventListener("change", onPixelRatio);
      };
      pixelRatioQuery.addEventListener("change", onPixelRatio);

      return () => {
        paintRef.current = () => {};
        observer.disconnect();
        pixelRatioQuery.removeEventListener("change", onPixelRatio);
      };
    }

    const paint = () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      if (!section || !stage) return;

      pinStage(section, stage, reducedMotion);

      const canvas = canvasRef.current;
      if (canvas) {
        const progress = reducedMotion ? 0 : filmProgressRef.current;
        paintCanvasFrame(
          canvas,
          imagesRef.current,
          statusRef.current,
          progress,
          sequence.frameCount,
          neutralFill(section, Boolean(lead)),
          !reducedMotion,
        );
        if (!loopFilm) {
          const drawn = imageForFrame(
            imagesRef.current,
            statusRef.current,
            frameIndexForProgress(progress, sequence.frameCount),
          );
          canvas.classList.toggle("is-on", Boolean(drawn));
        }
      }

      if (loopFilm && !reducedMotion) {
        const progress = progressRef.current;
        stage.style.setProperty(
          "--hero-scale",
          (1 + progress * 0.08).toFixed(4),
        );
        stage.style.setProperty("--hero-dim", (progress * 0.28).toFixed(3));
      }

      if (reducedMotion) return;

      const progress = progressRef.current;
      const hint = stage.querySelector<HTMLElement>("[data-scroll-hint]");
      if (hint) {
        hint.style.opacity = progress > 0.012 ? "0" : "1";
      }
    };

    paintRef.current = paint;

    let rafId = 0;
    let scheduled = false;
    let leaveTimer = 0;
    let idleRaf = 0;
    let idleElapsed = 0;
    let idleLast = 0;
    let frozenIdle = 0;
    let frozenCamera = HERO_IDLE_CAMERA_REST;
    let idleLive = false;
    filmProgressRef.current = 0;

    const publishChapter = (next: number) => {
      if (next === chapterRef.current) return;
      const previous = chapterRef.current;
      chapterRef.current = next;
      setSettled(false);
      setLeaving(previous);
      setChapter(next);
      window.clearTimeout(leaveTimer);
      leaveTimer = window.setTimeout(() => {
        setLeaving((current) => (current === previous ? null : current));
      }, 280);
    };

    const stopIdle = () => {
      idleLive = false;
      if (!idleRaf) return;
      cancelAnimationFrame(idleRaf);
      idleRaf = 0;
      idleLast = 0;
    };

    const startIdle = () => {
      if (reducedMotion || idleRaf || document.hidden) return;
      idleLast = 0;
      idleLive = true;
      idleRaf = requestAnimationFrame(tickIdle);
    };

    const restIdle = (stage: HTMLDivElement, scrollP: number) => {
      idleLive = false;
      idleElapsed = 0;
      frozenIdle = 0;
      frozenCamera = HERO_IDLE_CAMERA_REST;
      filmProgressRef.current = scrollP;
      applyHeroIdleCamera(stage, HERO_IDLE_CAMERA_REST);
      idleLast = 0;
    };

    const tickIdle = (now: number) => {
      idleRaf = 0;
      const section = sectionRef.current;
      const stage = stageRef.current;
      if (!section || !stage || reducedMotion) {
        idleLive = false;
        return;
      }

      if (document.hidden) {
        idleLive = false;
        idleLast = 0;
        return;
      }

      const dt = idleLast ? Math.min(48, now - idleLast) : 16;
      idleLast = now;
      const scrollP = progressRef.current;
      const rest = heroOpeningAtRest(section, scrollP);

      if (rest) {
        idleLive = true;
        const nextElapsed = idleElapsed + dt;
        const wanted = scrubFrames
          ? idleBreathProgress(nextElapsed, sequence.frameCount)
          : 0;
        const ceiling = scrubFrames
          ? idleLoadedCeiling(statusRef.current, sequence.frameCount)
          : 0;
        if (!scrubFrames || wanted <= ceiling + 0.0008) {
          idleElapsed = nextElapsed;
        }
        frozenIdle = scrubFrames ? Math.min(wanted, ceiling) : 0;
        frozenCamera = idleCamera(
          idleElapsed,
          loopFilm ? 0.82 : 1,
          frozenIdle,
          scrubFrames ? undefined : 0,
        );
        filmProgressRef.current = frozenIdle;
        applyHeroIdleCamera(stage, frozenCamera);
        paint();
        idleRaf = requestAnimationFrame(tickIdle);
        return;
      }

      const handingOff =
        frozenIdle > 0.0004 || !heroIdleCameraAtRest(frozenCamera);
      if (!handingOff) {
        restIdle(stage, scrollP);
        paint();
        return;
      }

      idleLive = true;
      const release = idleRelease(scrollP, frozenIdle);
      filmProgressRef.current = scrubFrames
        ? filmProgressFromIdle(scrollP, frozenIdle)
        : scrollP;
      applyHeroIdleCamera(stage, mixIdleCamera(frozenCamera, release));
      paint();

      if (release < 0.999 && window.scrollY < window.innerHeight * 1.35) {
        idleRaf = requestAnimationFrame(tickIdle);
        return;
      }

      restIdle(stage, scrollP);
    };

    const updateFromScroll = () => {
      const section = sectionRef.current;
      progressRef.current =
        reducedMotion || !section ? 0 : readProgress(section, holdVh);
      if (reducedMotion || !idleLive) {
        filmProgressRef.current = progressRef.current;
      }
      if (!reducedMotion && overlays.length > 0) {
        publishChapter(
          chapterIndex(progressRef.current, overlays.length, chapterRef.current),
        );
      }
      paint();
      if (!reducedMotion && (idleLive || window.scrollY <= 3)) startIdle();
    };

    const onScroll = () => {
      if (scheduled) return;
      scheduled = true;
      rafId = requestAnimationFrame(() => {
        scheduled = false;
        updateFromScroll();
      });
    };

    const onVisibility = () => {
      if (document.hidden) {
        stopIdle();
        return;
      }
      startIdle();
    };

    onScroll();

    const stage = stageRef.current;
    const observer = new ResizeObserver(() => {
      onScroll();
    });
    if (stage) observer.observe(stage);

    if (!reducedMotion) {
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("scroll", onScroll, {
        passive: true,
        capture: true,
      });
    }
    window.addEventListener("resize", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    if (!reducedMotion) startIdle();

    let pixelRatioQuery = window.matchMedia(
      `(resolution: ${window.devicePixelRatio || 1}dppx)`,
    );
    const onPixelRatio = () => {
      pixelRatioQuery.removeEventListener("change", onPixelRatio);
      onScroll();
      pixelRatioQuery = window.matchMedia(
        `(resolution: ${window.devicePixelRatio || 1}dppx)`,
      );
      pixelRatioQuery.addEventListener("change", onPixelRatio);
    };
    pixelRatioQuery.addEventListener("change", onPixelRatio);

    return () => {
      cancelAnimationFrame(rafId);
      stopIdle();
      window.clearTimeout(leaveTimer);
      paintRef.current = () => {};
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      pixelRatioQuery.removeEventListener("change", onPixelRatio);
      const stageNode = stageRef.current;
      if (stageNode) clearHeroIdleCamera(stageNode);
    };
  }, [
    backdrop,
    holdVh,
    lead,
    loopFilm,
    overlays,
    reducedMotion,
    scrubFrames,
    sequence.frameCount,
  ]);

  useEffect(() => {
    paintRef.current();
  });

  useEffect(() => {
    if (!backdrop || !filmRef) return;

    const handle: ScrollSequenceHandle = {
      setProgress(progress: number) {
        progressRef.current = Math.min(1, Math.max(0, progress));
        paintRef.current();
      },
    };
    filmRef.current = handle;

    return () => {
      if (filmRef.current === handle) filmRef.current = null;
    };
  }, [backdrop, filmRef]);

  useEffect(() => {
    if (backdrop || reducedMotion || !loopFilm) return;

    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    const pending = video.play();
    if (pending) pending.catch(() => {});

    return () => {
      video.pause();
    };
  }, [backdrop, loopFilm, reducedMotion]);

  useEffect(() => {
    if ((backdrop && !load) || loopFilm) {
      imagesRef.current = [];
      statusRef.current = [];
      return;
    }

    let cancel = () => {};

    const start = () => {
      cancel();
      canvasRef.current?.classList.remove("is-on");
      const count = Math.max(
        0,
        Math.floor(reducedMotion ? 1 : sequence.frameCount),
      );
      const images = Array.from({ length: count }, () => null);
      const statuses = Array.from(
        { length: count },
        () => "pending" as FrameStatus,
      );
      imagesRef.current = images;
      statusRef.current = statuses;

      cancel = loadFrameSequence({
        basePath: sequence.basePath,
        frameCount: count,
        fileExtension: sequence.fileExtension,
        images,
        statuses,
        stride: reducedMotion || backdrop ? 1 : strideForViewport(count),
        eagerFirst: !backdrop,
        priorityIndexes: backdrop ? [] : idlePriorityIndexes(count),
        onUpdate: () => paintRef.current(),
      });
    };

    start();

    if (reducedMotion || backdrop) {
      return () => {
        cancel();
      };
    }

    const media = window.matchMedia(PHONE_QUERY);
    const onNarrowChange = () => start();
    media.addEventListener("change", onNarrowChange);

    return () => {
      media.removeEventListener("change", onNarrowChange);
      cancel();
    };
  }, [
    backdrop,
    load,
    loopFilm,
    reducedMotion,
    sequence.basePath,
    sequence.fileExtension,
    sequence.frameCount,
  ]);

  if (backdrop) {
    return (
      <div
        ref={stageRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-(--canvas)"
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block h-full w-full"
        />
      </div>
    );
  }

  const stageClass = onVideo
    ? reducedMotion
      ? "relative h-screen overflow-hidden bg-(--inverse)"
      : "pointer-events-none absolute top-0 left-0 z-0 h-screen w-full overflow-hidden bg-(--inverse)"
    : reducedMotion
      ? "relative h-screen overflow-hidden bg-(--hero-bg)"
      : "pointer-events-none absolute top-0 left-0 z-0 h-screen w-full overflow-hidden bg-(--hero-bg)";

  return (
    <section
      id="inicio"
      ref={sectionRef}
      data-scroll-sequence=""
      className={
        onVideo
          ? reducedMotion
            ? "relative bg-(--canvas) text-(--ink)"
            : "relative bg-(--inverse)"
          : "relative bg-(--hero-bg) text-(--ink)"
      }
      style={reducedMotion ? undefined : { height: `${trackHeight}vh` }}
    >
      <div ref={stageRef} className={stageClass}>
        {loopFilm ? (
          <>
            <HeroFilm
              sequence={sequence}
              reducedMotion={reducedMotion}
              videoRef={videoRef}
            />
            <div className="hero-film-shade" aria-hidden="true" />
          </>
        ) : (
          <>
            {/* El primer fotograma es el LCP: misma URL que el preload de la home. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={posterSrc(sequence)}
              alt=""
              fetchPriority="high"
              decoding="async"
              className="hero-film-still"
            />
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="hero-film-media"
            />
          </>
        )}

        {onVideo ? (
          <div
            aria-hidden="true"
            className={
              skin === "aura"
                ? "pointer-events-none absolute inset-x-0 top-0 z-[1] h-32 bg-gradient-to-b from-[#29231f]/50 to-transparent"
                : "pointer-events-none absolute inset-x-0 top-0 z-[1] h-28 bg-gradient-to-b from-black/60 to-transparent"
            }
          />
        ) : null}

        {foreground || reducedMotion || !lead || overlays.length > 0 ? null : (
          <div className="hero-copy">
            <div className="hero-copy-wash" aria-hidden="true" />
            <div className="hero-copy-slot">
              <div className="hero-chapter-card">
                <LeadCopy lead={lead} onDark={skin !== "aura"} />
              </div>
            </div>
          </div>
        )}

        {foreground || reducedMotion || overlays.length === 0 ? null : (
          <div className="hero-copy">
            <div className="hero-copy-wash" aria-hidden="true" />
            <div className="hero-copy-slot">
              <div className="hero-chapter-card">
                <div className="hero-chapter-stack">
                  {overlays.map((overlay, index) => {
                    const active = index === chapter;
                    const outgoing = index === leaving;
                    const state = active
                      ? settled
                        ? "is-active is-settled"
                        : "is-active"
                      : outgoing
                        ? "is-leaving"
                        : "";

                    return (
                      <div
                        key={`${overlay.from}-${overlay.to}-${overlay.title}`}
                        className={`hero-chapter ${state}`}
                        aria-hidden={active ? undefined : true}
                        inert={active ? undefined : true}
                      >
                        <OverlayCopy
                          overlay={overlay}
                          onDark={skin !== "aura"}
                          skin={skin}
                          reveal
                        />
                      </div>
                    );
                  })}
                </div>
                <p className="hero-meter" aria-live="polite">
                  <span className="hero-meter-label">
                    {chapterCountLabel(chapter, overlays.length)}
                  </span>
                  <span className="hero-meter-track" aria-hidden="true">
                    <span
                      className="hero-meter-fill"
                      style={{
                        transform: `scaleX(${(chapter + 1) / overlays.length})`,
                      }}
                    />
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}

        {foreground ? (
          <div className="pointer-events-auto absolute inset-0 z-[2]">
            {foreground}
          </div>
        ) : null}

        {foreground || reducedMotion || !onVideo ? null : (
          <div
            data-scroll-hint
            className={skin === "aura" ? "scroll-hint aura-scroll-hint" : "scroll-hint"}
            aria-hidden="true"
          >
            <span>Desliza</span>
            <span className="scroll-hint-line" />
          </div>
        )}
      </div>

      {reducedMotion && !foreground && (lead || overlays.length > 0) ? (
        <div className="mx-auto grid w-full max-w-[1440px] gap-16 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
          {lead ? <LeadCopy lead={lead} onDark={false} /> : null}
          {overlays.map((overlay) => (
            <div
              key={`${overlay.from}-${overlay.to}-${overlay.title}`}
              className="hero-chapter-card hero-chapter-card-static max-w-[34rem]"
            >
              <OverlayCopy
                overlay={overlay}
                onDark={skin !== "aura"}
                skin={skin}
              />
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
