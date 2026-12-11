"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type Ref,
  type TransitionEvent as ReactTransitionEvent,
} from "react";

import { StarIcon } from "@/components/ui/StarIcon";
import type { Review } from "@/data/types";

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

const RAIL_MASK: CSSProperties = {
  maskImage:
    "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
  WebkitMaskImage:
    "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
};

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {direction === "left" ? (
        <path d="M14.5 6.5 8.5 12l6 5.5" />
      ) : (
        <path d="M9.5 6.5 15.5 12l-6 5.5" />
      )}
    </svg>
  );
}

function ReviewCard({
  review,
  index,
  focused,
  copy,
  framed,
  ref,
}: {
  review: Review;
  index: number;
  focused: boolean;
  copy: number;
  framed: boolean;
  ref?: Ref<HTMLElement>;
}) {
  return (
    <article
      ref={ref}
      aria-hidden={framed && copy !== 1 ? true : undefined}
      className={`review-card group relative flex h-full min-h-[300px] flex-col justify-between overflow-hidden rounded-[1.75rem] border border-white/15 bg-[rgba(44,40,37,0.9)] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_20px_60px_rgba(0,0,0,0.18)] backdrop-blur-xl sm:p-9 ${
        framed
          ? `w-[min(40rem,78cqw)] shrink-0 ${focused ? "scale-100 opacity-100" : "scale-[0.97] opacity-80"}`
          : "w-full"
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 right-6 font-serif text-[6.5rem] leading-none"
        style={{ color: "color-mix(in srgb, var(--review-accent) 20%, transparent)" }}
      >
        “
      </span>
      <div className="relative">
        <div className="flex items-center gap-3">
          <div
            className="flex gap-1"
            aria-label={`${review.rating} de 5 estrellas`}
          >
            {Array.from({ length: 5 }).map((_, starIndex) => (
              <StarIcon
                key={`${review.id}-${copy}-star-${starIndex}`}
                className={
                  starIndex < review.rating
                    ? "h-3.5 w-3.5 text-(--review-accent)"
                    : "h-3.5 w-3.5 text-white/20"
                }
              />
            ))}
          </div>
          <span className="text-[11px] font-medium tracking-[0.18em] text-white/50">
            {review.rating.toFixed(1)}
          </span>
        </div>
        <blockquote className="mt-7 max-w-[34rem] font-serif text-[clamp(1.35rem,2.1vw,1.8rem)] leading-[1.32] tracking-[-0.02em] text-[#f6f1ec]">
          “{review.quote}”
        </blockquote>
      </div>
      <div className="relative mt-8 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="h-px w-8 shrink-0 bg-(--review-accent)" />
          <p className="truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
            {review.author}
          </p>
        </div>
        <span className="font-serif text-sm tracking-[0.14em] text-white/35">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
    </article>
  );
}

export function ReviewMarquee({ reviews }: { reviews: readonly Review[] }) {
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const length = reviews.length;
  const viewportRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const positionRef = useRef(length);
  const [position, setPosition] = useState(length);
  const [metrics, setMetrics] = useState({ card: 0, gap: 0, view: 0 });
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [animate, setAnimate] = useState(true);
  const dragRef = useRef({
    pointer: -1,
    startX: 0,
    startY: 0,
    axis: "" as "" | "x" | "y",
  });

  useEffect(() => {
    positionRef.current = position;
  }, [position]);

  useLayoutEffect(() => {
    if (reduced || length < 1) return;
    const viewport = viewportRef.current;
    const card = cardRef.current;
    if (!viewport || !card) return;

    const measure = () => {
      const track = viewport.querySelector(".review-rail-track");
      const gap = track
        ? Number.parseFloat(getComputedStyle(track).columnGap) || 0
        : 0;
      const cardWidth = card.offsetWidth;
      const view = viewport.clientWidth;
      setMetrics((current) => {
        if (current.card === cardWidth && current.gap === gap && current.view === view) {
          return current;
        }
        return { card: cardWidth, gap, view };
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [length, reduced]);

  if (length === 0) return null;

  if (reduced) {
    return (
      <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reviews.map((review, index) => (
          <ReviewCard
            key={review.id}
            review={review}
            index={index}
            focused
            copy={1}
            framed={false}
          />
        ))}
      </div>
    );
  }

  const logical = ((position % length) + length) % length;
  const stride = metrics.card + metrics.gap;
  const focus = stride > 0 ? Math.round(position - dragX / stride) : position;
  const x =
    metrics.card > 0
      ? (metrics.view - metrics.card) / 2 - position * stride + dragX
      : 0;
  const motion = animate && !dragging;

  function normalize(value: number) {
    return length + (((value % length) + length) % length);
  }

  function go(delta: number) {
    if (delta === 0 || length < 2) return;
    const current = positionRef.current;
    const outside = current >= length * 2 || current < length;
    if (outside) {
      const base = normalize(current);
      setAnimate(false);
      positionRef.current = base;
      setPosition(base);
      requestAnimationFrame(() => {
        setAnimate(true);
        positionRef.current = base + delta;
        setPosition(base + delta);
      });
      return;
    }
    setAnimate(true);
    positionRef.current = current + delta;
    setPosition(current + delta);
  }

  function goTo(target: number) {
    const currentLogical = ((positionRef.current % length) + length) % length;
    let delta = target - currentLogical;
    if (delta > length / 2) delta -= length;
    if (delta < -length / 2) delta += length;
    go(delta);
  }

  function onTransitionEnd(event: ReactTransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (event.propertyName !== "transform") return;
    const current = positionRef.current;
    if (current >= length * 2 || current < length) {
      const base = normalize(current);
      setAnimate(false);
      positionRef.current = base;
      setPosition(base);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setAnimate(true));
      });
    }
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (length < 2) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = {
      pointer: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      axis: "",
    };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (dragRef.current.pointer !== event.pointerId) return;
    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;
    if (!dragRef.current.axis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      dragRef.current.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (dragRef.current.axis === "y") {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        dragRef.current.pointer = -1;
        setDragging(false);
        setDragX(0);
        return;
      }
    }
    if (dragRef.current.axis !== "x") return;
    setDragX(dx);
  }

  function finishDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (dragRef.current.pointer !== event.pointerId) return;
    const dx = event.clientX - dragRef.current.startX;
    const axis = dragRef.current.axis;
    dragRef.current.pointer = -1;
    dragRef.current.axis = "";
    setDragging(false);
    setDragX(0);
    if (axis !== "x" || stride <= 0) return;
    const steps = Math.abs(dx) / stride < 0.18 ? 0 : dx < 0 ? 1 : -1;
    if (steps !== 0) go(steps);
  }

  const copies = [0, 1, 2];

  function navButton(direction: "left" | "right") {
    const backward = direction === "left";
    return (
      <button
        type="button"
        className="review-nav"
        aria-label={backward ? "Opinión anterior" : "Opinión siguiente"}
        onClick={() => go(backward ? -1 : 1)}
      >
        <Chevron direction={direction} />
      </button>
    );
  }

  return (
    <div className="mt-14">
      <div className="flex items-center gap-4 md:gap-6">
        {length > 1 ? <div className="hidden shrink-0 md:block">{navButton("left")}</div> : null}
        <div
          ref={viewportRef}
          className={`min-w-0 flex-1 overflow-hidden [container-type:inline-size] ${dragging ? "cursor-grabbing select-none" : "cursor-grab"}`}
          style={{ ...RAIL_MASK, touchAction: "pan-y" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
        >
          <div
            className="review-rail-track flex w-max items-stretch gap-5"
            style={{
              transform: `translate3d(${x}px, 0, 0)`,
              transition: motion
                ? "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)"
                : "none",
              opacity: metrics.card > 0 ? 1 : 0,
            }}
            onTransitionEnd={onTransitionEnd}
          >
            {copies.flatMap((copy) =>
              reviews.map((review, index) => {
                const slot = copy * length + index;
                return (
                  <ReviewCard
                    key={`${copy}-${review.id}`}
                    review={review}
                    index={index}
                    focused={slot === focus}
                    copy={copy}
                    framed
                    ref={copy === 0 && index === 0 ? cardRef : undefined}
                  />
                );
              }),
            )}
          </div>
        </div>
        {length > 1 ? <div className="hidden shrink-0 md:block">{navButton("right")}</div> : null}
      </div>

      {length > 1 ? (
        <div className="mt-8 flex items-center justify-center gap-4">
          <div className="md:hidden">{navButton("left")}</div>
          <div className="flex items-center gap-2" role="tablist" aria-label="Opiniones">
            {reviews.map((review, index) => (
              <button
                key={review.id}
                type="button"
                role="tab"
                aria-selected={index === logical}
                aria-label={`Opinión ${index + 1} de ${length}, ${review.author}`}
                className={`review-dot${index === logical ? " is-active" : ""}`}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
          <p
            aria-live="polite"
            className="text-[10px] font-semibold tracking-[0.22em] text-white/45"
          >
            {String(logical + 1).padStart(2, "0")} / {String(length).padStart(2, "0")}
          </p>
          <div className="md:hidden">{navButton("right")}</div>
        </div>
      ) : null}
    </div>
  );
}
