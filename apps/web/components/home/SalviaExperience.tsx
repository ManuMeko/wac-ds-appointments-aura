"use client";

import { useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/components/sequence/useFrameSequence";
import { salviaChapters } from "@/data/salvia";

const FILM = "/videos/salvia-experiencia.mp4";
const FILM_LERP = 0.28;
const FILM_SEEK_GAP = 0.015;
const AUTO_RATE = 0.7;
const SCROLL_IDLE_MS = 280;
const CHAPTERS = salviaChapters.length;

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

function chapterFromProgress(progress: number) {
  const clamped = Math.min(1, Math.max(0, progress));
  if (clamped >= 1) return CHAPTERS - 1;
  return Math.min(CHAPTERS - 1, Math.floor(clamped * CHAPTERS));
}

export function SalviaExperience() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const activeRef = useRef(0);
  const holdUntilRef = useRef(0);
  const heldClockRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const reduced = usePrefersReducedMotion();
  const chapter = salviaChapters[activeIndex] ?? salviaChapters[0];

  function scrollToChapter(index: number) {
    const track = trackRef.current;
    if (!track) return;
    const viewport = window.innerHeight;
    const scrollable = track.offsetHeight - viewport;
    if (scrollable <= 0) return;
    heldClockRef.current = (index + 0.06) / CHAPTERS;
    // Event handler: the hold clock is compared later with performance.now().
    // eslint-disable-next-line react-hooks/purity -- scrollToChapter runs on click, not during render
    holdUntilRef.current = performance.now() + 900;
    const progress = (index + 0.12) / CHAPTERS;
    const top =
      window.scrollY + track.getBoundingClientRect().top + progress * scrollable;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }

  useEffect(() => {
    if (reduced) return;

    const videoNode = videoRef.current;
    const stageNode = stageRef.current;
    const desktop = window.matchMedia("(min-width: 1024px)");
    let raf = 0;
    let cancelled = false;
    let displayed = 0;
    let clock = 0;
    let mode: "scroll" | "auto" = "auto";
    let lastScrollAt = 0;
    let lastScrollY = window.scrollY;
    let nextPlayAt = 0;

    const wrap01 = (value: number) => ((value % 1) + 1) % 1;

    const paint = () => {
      const track = trackRef.current;
      const stage = stageRef.current;
      const video = videoRef.current;
      if (!track || !stage || !video || !desktop.matches) return false;

      pinFilm(track, stage);

      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;

      const rect = track.getBoundingClientRect();
      const viewport = window.innerHeight;
      const near =
        rect.top < viewport * 0.88 && rect.bottom > viewport * 0.28;
      const duration = video.duration;
      const durationReady = Number.isFinite(duration) && duration > 0;
      const now = performance.now();
      const holding = now < holdUntilRef.current;
      const userDriving = holding || now - lastScrollAt < SCROLL_IDLE_MS;
      let shown = clock;

      if (!near || !durationReady) {
        if (!video.paused) video.pause();
        mode = "auto";
      } else {
        const playable = Math.max(0, duration - 0.04);
        const scrollable = Math.max(1, track.offsetHeight - viewport);

        if (userDriving) {
          if (holding) {
            mode = "scroll";
            clock = heldClockRef.current;
          } else {
            if (mode !== "scroll") {
              mode = "scroll";
              clock = playable > 0 ? video.currentTime / playable : clock;
            }
            clock = wrap01(clock + dy / scrollable);
          }

          if (video.loop) video.loop = false;
          if (video.playbackRate !== 1) video.playbackRate = 1;
          if (!video.paused) video.pause();

          const target = clock * playable;
          let delta = target - displayed;
          const half = playable / 2;
          if (delta > half) delta -= playable;
          if (delta < -half) delta += playable;
          displayed += delta * (holding ? 0.42 : FILM_LERP);
          displayed = ((displayed % playable) + playable) % playable;

          if (Math.abs(video.currentTime - displayed) > FILM_SEEK_GAP) {
            video.currentTime = displayed;
          }

          shown = playable > 0 ? displayed / playable : clock;
        } else {
          mode = "auto";
          video.loop = true;
          if (video.playbackRate !== AUTO_RATE) video.playbackRate = AUTO_RATE;
          if (video.paused && now > nextPlayAt) {
            nextPlayAt = now + 700;
            video.muted = true;
            const pending = video.play();
            pending?.catch(() => {});
          }
          if (Number.isFinite(video.currentTime) && playable > 0) {
            displayed = video.currentTime % playable;
            clock = displayed / playable;
          }
          shown = clock;
        }
      }

      const nextIndex = chapterFromProgress(shown);
      if (activeRef.current !== nextIndex) {
        activeRef.current = nextIndex;
        setActiveIndex(nextIndex);
      }

      const nav = navRef.current;
      if (nav) {
        const bars = nav.querySelectorAll<HTMLElement>("[data-chapter-bar]");
        bars.forEach((bar) => {
          const index = Number(bar.getAttribute("data-chapter-bar"));
          const local = Math.min(1, Math.max(0, shown * CHAPTERS - index));
          bar.style.transform = `scaleX(${index === nextIndex ? local : 0})`;
        });
      }

      return near;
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

    const noteScroll = () => {
      lastScrollAt = performance.now();
      if (!raf) lastScrollY = window.scrollY;
      kick();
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
    window.addEventListener("scroll", noteScroll, { passive: true });
    document.addEventListener("scroll", noteScroll, { passive: true, capture: true });
    window.addEventListener("resize", kick, { passive: true });
    desktop.addEventListener("change", arm);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      videoNode?.removeEventListener("loadedmetadata", unlock);
      window.removeEventListener("scroll", noteScroll);
      document.removeEventListener("scroll", noteScroll, true);
      window.removeEventListener("resize", kick);
      desktop.removeEventListener("change", arm);
      clearStagePin(stageNode);
      videoNode?.pause();
    };
  }, [reduced]);

  return (
    <section id="experiencia" className="relative z-[1] isolate bg-[#EFEAE0] text-[#1C1B18]">
      <div className="lg:hidden">
        <div className="relative h-[72svh] min-h-[420px] overflow-hidden">
          <video
            className="absolute inset-0 h-full w-full object-cover"
            src={FILM}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            tabIndex={-1}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-28 bg-gradient-to-b from-[#F7F4EE] via-[#F7F4EE]/70 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-32 bg-gradient-to-t from-[#EFEAE0] via-[#EFEAE0]/75 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1B18]/55 to-[#1C1B18]/10" />
          <div className="absolute inset-x-0 bottom-0 p-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#F7F4EE]">
              La experiencia
            </p>
            <p className="mt-2 max-w-[16ch] font-serif text-4xl leading-none text-[#F7F4EE]">
              Del café a la sobremesa.
            </p>
          </div>
        </div>
        <div className="mx-auto grid w-full max-w-[1440px] gap-4 px-5 py-10 sm:px-8">
          {salviaChapters.map((item) => (
            <ChapterCard key={item.id} chapter={item} featuredNumber />
          ))}
        </div>
      </div>

      <div
        ref={trackRef}
        data-scroll-sequence=""
        data-header-ink="light"
        className="relative hidden min-h-[260vh] lg:block"
      >
        <div
          ref={stageRef}
          className="sticky top-0 isolate h-screen w-full overflow-hidden bg-[#1C1B18]"
        >
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            src={FILM}
            muted
            playsInline
            preload="auto"
            tabIndex={-1}
          />
          <div
            className="absolute inset-0 bg-[linear-gradient(90deg,rgba(247,244,238,0.9)_0%,rgba(247,244,238,0.62)_40%,rgba(28,27,24,0.18)_100%)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-36 bg-gradient-to-b from-[#F7F4EE] via-[#F7F4EE]/55 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-40 bg-gradient-to-t from-[#F7F4EE] via-[#EFEAE0]/70 to-transparent"
            aria-hidden="true"
          />
          <div className="relative z-[2] mx-auto flex h-full w-full max-w-[1440px] items-center px-12 xl:px-16">
            <div className="grid w-full items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(17.5rem,22rem)] lg:gap-12">
              <div>
                <p className="flex items-end gap-3 text-[#243028]">
                  <span className="font-serif text-[clamp(4.75rem,7vw,7.25rem)] leading-[0.8] tracking-[-0.06em]">
                    {chapter.number}
                  </span>
                  <span className="mb-2 text-xl font-medium tracking-[0.18em] text-[#3C4C39]">
                    / 04
                  </span>
                </p>
                <h2 className="mt-4 max-w-[12ch] font-serif text-6xl leading-[0.92] font-medium tracking-[-0.04em] text-[#1C1B18] xl:text-7xl">
                  {chapter.title}
                </h2>
                <ChapterCard chapter={chapter} hideHeading />
              </div>
              <nav
                ref={navRef}
                aria-label="Capítulos de la experiencia"
                className="flex flex-col gap-2.5"
              >
                {salviaChapters.map((item, index) => {
                  const current = index === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={current ? "true" : undefined}
                      onClick={() => scrollToChapter(index)}
                      className={
                        current
                          ? "relative -translate-y-1 overflow-hidden rounded-[1.25rem] border border-[#C69C6D]/80 bg-[#F7F4EE] px-5 py-3.5 text-left text-[#1C1B18] shadow-[0_18px_42px_rgba(28,27,24,0.16),0_0_0_1px_rgba(74,93,70,0.22),0_0_46px_rgba(198,156,109,0.42)] backdrop-blur-xl transition duration-500"
                          : "relative overflow-hidden rounded-[1.25rem] border border-white/20 bg-[#12110F]/85 px-5 py-3.5 text-left text-[#F7F4EE] shadow-none backdrop-blur-xl transition duration-500 hover:border-white/35 hover:bg-[#12110F]/90"
                      }
                    >
                      {current ? (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_0%_0%,rgba(198,156,109,0.28),transparent_58%)]"
                        />
                      ) : null}
                      <span
                        className={
                          current
                            ? "relative block font-serif text-[3.15rem] leading-none tracking-[-0.05em] text-[#243028] xl:text-[3.5rem]"
                            : "relative block font-serif text-[3.15rem] leading-none tracking-[-0.05em] text-[#F7F4EE] xl:text-[3.5rem]"
                        }
                      >
                        {item.number}
                      </span>
                      <span className="relative mt-1 block font-serif text-2xl tracking-[-0.03em]">
                        {item.title}
                      </span>
                      <span
                        className={
                          current
                            ? "relative mt-4 block h-[3px] overflow-hidden rounded-full bg-[#1C1B18]/15"
                            : "relative mt-4 block h-[3px] overflow-hidden rounded-full bg-white/20"
                        }
                      >
                        <span
                          data-chapter-bar={index}
                          aria-hidden="true"
                          className="salvia-chapter-bar block h-full w-full origin-left bg-[linear-gradient(90deg,#4A5D46,#C69C6D)]"
                        />
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ChapterCard({
  chapter,
  hideHeading = false,
  featuredNumber = false,
}: {
  chapter: (typeof salviaChapters)[number];
  hideHeading?: boolean;
  featuredNumber?: boolean;
}) {
  return (
    <article className="mt-6 max-w-[36rem] rounded-[1.6rem] border border-white/60 bg-[#F7F4EE]/92 p-7 text-[#1C1B18] shadow-[0_18px_50px_rgba(28,27,24,0.08)] backdrop-blur-xl md:p-8">
      {hideHeading ? null : featuredNumber ? (
        <p className="font-serif text-[3.25rem] leading-none tracking-[-0.05em] text-[#243028]">
          {chapter.number}
        </p>
      ) : (
        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#3C4C39]">
          {chapter.number} · {chapter.title}
        </p>
      )}
      {featuredNumber ? (
        <p className="mt-2 font-serif text-2xl tracking-[-0.03em]">{chapter.title}</p>
      ) : null}
      <p className={`${hideHeading ? "" : "mt-4 "}text-base leading-8 text-[#1C1B18] md:text-lg md:leading-9`}>
        {chapter.text}
      </p>
    </article>
  );
}
