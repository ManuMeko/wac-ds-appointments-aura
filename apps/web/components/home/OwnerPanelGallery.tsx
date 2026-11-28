"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { OwnerPanelShot } from "@/data/types";

const MOTION_MS = 300;

type ScrollSnapshot = {
  scrollY: number;
  htmlOverflow: string;
  bodyOverflow: string;
  bodyPosition: string;
  bodyTop: string;
  bodyLeft: string;
  bodyRight: string;
  bodyWidth: string;
  bodyPaddingRight: string;
  htmlScrollBehavior: string;
};

function lockPage(slot: { current: ScrollSnapshot | null }) {
  if (slot.current || typeof document === "undefined") return;

  const html = document.documentElement;
  const { body } = document;
  const scrollY = window.scrollY;
  const gap = window.innerWidth - html.clientWidth;

  slot.current = {
    scrollY,
    htmlOverflow: html.style.overflow,
    bodyOverflow: body.style.overflow,
    bodyPosition: body.style.position,
    bodyTop: body.style.top,
    bodyLeft: body.style.left,
    bodyRight: body.style.right,
    bodyWidth: body.style.width,
    bodyPaddingRight: body.style.paddingRight,
    htmlScrollBehavior: html.style.scrollBehavior,
  };

  html.style.overflow = "hidden";
  html.style.scrollBehavior = "auto";
  body.style.overflow = "hidden";
  body.style.position = "fixed";
  body.style.top = `-${scrollY}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  if (gap > 0) body.style.paddingRight = `${gap}px`;

  for (const node of Array.from(body.children)) {
    if (!(node instanceof HTMLElement) || node.hasAttribute("inert")) continue;
    node.setAttribute("inert", "");
    node.dataset.lightboxInert = "true";
  }
}

function unlockPage(slot: { current: ScrollSnapshot | null }) {
  const snap = slot.current;
  if (!snap || typeof document === "undefined") return;

  document.querySelectorAll<HTMLElement>("[data-lightbox-inert]").forEach((node) => {
    node.removeAttribute("inert");
    delete node.dataset.lightboxInert;
  });

  const html = document.documentElement;
  const { body } = document;
  html.style.overflow = snap.htmlOverflow;
  html.style.scrollBehavior = snap.htmlScrollBehavior;
  body.style.overflow = snap.bodyOverflow;
  body.style.position = snap.bodyPosition;
  body.style.top = snap.bodyTop;
  body.style.left = snap.bodyLeft;
  body.style.right = snap.bodyRight;
  body.style.width = snap.bodyWidth;
  body.style.paddingRight = snap.bodyPaddingRight;
  slot.current = null;
  window.scrollTo({ top: snap.scrollY, left: 0, behavior: "auto" });
}

function originTransform(
  frame: HTMLElement,
  trigger: HTMLButtonElement | null,
): string {
  const sourceNode = trigger?.querySelector("img") ?? trigger;
  if (!sourceNode) return "translate3d(0, 0, 0) scale(1)";

  const source = sourceNode.getBoundingClientRect();
  const previousTransition = frame.style.transition;
  const previousTransform = frame.style.transform;
  frame.style.transition = "none";
  frame.style.transform = "none";
  const target = frame.getBoundingClientRect();
  frame.style.transform = previousTransform;
  frame.style.transition = previousTransition;

  if (target.width < 1 || source.width < 1) {
    return "translate3d(0, 0, 0) scale(1)";
  }

  const dx = source.left + source.width / 2 - (target.left + target.width / 2);
  const dy = source.top + source.height / 2 - (target.top + target.height / 2);
  const scale = source.width / target.width;
  const px = (value: number) => Math.round(value * 100) / 100;
  return `translate3d(${px(dx)}px, ${px(dy)}px, 0) scale(${px(scale)})`;
}

function trapFocus(event: KeyboardEvent, dialog: HTMLElement | null) {
  if (!dialog) return;
  const items = Array.from(
    dialog.querySelectorAll<HTMLElement>("button:not([disabled])"),
  );
  if (items.length === 0) {
    event.preventDefault();
    return;
  }

  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  const inside = active instanceof Node && dialog.contains(active);

  if (event.shiftKey) {
    if (!inside || active === first) {
      event.preventDefault();
      last.focus();
    }
    return;
  }

  if (!inside || active === last) {
    event.preventDefault();
    first.focus();
  }
}

function ZoomIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    >
      <circle cx="11" cy="11" r="6.25" />
      <path d="M16 16.5 20 20.5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function ArrowIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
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

export function OwnerPanelGallery({
  shots,
  taller,
}: {
  shots: readonly OwnerPanelShot[];
  taller: boolean;
}) {
  const titleId = useId();
  const [index, setIndex] = useState<number | null>(null);
  const indexRef = useRef<number | null>(null);
  const phase = useRef<"closed" | "open" | "closing">("closed");
  const session = useRef(0);
  const seenSession = useRef(-1);
  const lockRef = useRef<ScrollSnapshot | null>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);
  const closeTimer = useRef<number | null>(null);
  const rafIds = useRef<number[]>([]);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLElement | null>(null);
  const scrimRef = useRef<HTMLDivElement | null>(null);
  const uiRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const cancelRafs = useCallback(() => {
    for (const id of rafIds.current) window.cancelAnimationFrame(id);
    rafIds.current = [];
  }, []);

  const finishClose = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    phase.current = "closed";
    cancelRafs();
    const back = restoreFocus.current;
    restoreFocus.current = null;
    indexRef.current = null;
    unlockPage(lockRef);
    setIndex(null);
    back?.focus({ preventScroll: true });
  }, [cancelRafs]);

  const startClose = useCallback(() => {
    if (phase.current !== "open") return;
    phase.current = "closing";
    cancelRafs();

    const dialog = dialogRef.current;
    const frame = frameRef.current;
    const scrim = scrimRef.current;
    const ui = uiRef.current;
    const shotIndex = indexRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce || !dialog || !frame || !scrim || !ui || shotIndex === null) {
      finishClose();
      return;
    }

    const origin = originTransform(frame, triggerRefs.current[shotIndex] ?? null);
    frame.style.transition = "";
    scrim.style.transition = "";
    ui.style.transition = "";
    void frame.offsetWidth;
    dialog.classList.remove("is-open");
    frame.style.transform = origin;
    frame.style.opacity = "0";
    closeTimer.current = window.setTimeout(finishClose, MOTION_MS);
  }, [cancelRafs, finishClose]);

  const move = useCallback((delta: number) => {
    if (phase.current !== "open" || shots.length < 2) return;
    setIndex((current) => {
      if (current === null) return current;
      const next = (current + delta + shots.length) % shots.length;
      indexRef.current = next;
      return next;
    });
  }, [shots.length]);

  const openAt = (shotIndex: number) => {
    if (phase.current !== "closed") return;
    const active = document.activeElement;
    restoreFocus.current =
      active instanceof HTMLElement ? active : triggerRefs.current[shotIndex] ?? null;
    indexRef.current = shotIndex;
    phase.current = "open";
    session.current += 1;
    lockPage(lockRef);
    setIndex(shotIndex);
  };

  useEffect(() => {
    if (index === null) {
      seenSession.current = -1;
      return;
    }
    if (seenSession.current === session.current) return;
    seenSession.current = session.current;

    const dialog = dialogRef.current;
    const frame = frameRef.current;
    const scrim = scrimRef.current;
    const ui = uiRef.current;
    const shotIndex = indexRef.current;
    if (!dialog || !frame || !scrim || !ui || shotIndex === null) return;

    closeButtonRef.current?.focus({ preventScroll: true });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      dialog.classList.add("is-open");
      return;
    }

    const origin = originTransform(frame, triggerRefs.current[shotIndex] ?? null);
    frame.style.transition = "none";
    scrim.style.transition = "none";
    ui.style.transition = "none";
    frame.style.transform = origin;
    frame.style.opacity = "1";
    scrim.style.opacity = "0";
    ui.style.opacity = "0";

    const token = session.current;
    const first = window.requestAnimationFrame(() => {
      const second = window.requestAnimationFrame(() => {
        if (phase.current !== "open" || session.current !== token) return;
        frame.style.transition = "";
        scrim.style.transition = "";
        ui.style.transition = "";
        frame.style.transform = "";
        frame.style.opacity = "";
        scrim.style.opacity = "";
        ui.style.opacity = "";
        dialog.classList.add("is-open");
      });
      rafIds.current.push(second);
    });
    rafIds.current.push(first);
  }, [index]);

  useEffect(() => {
    if (index === null) return;

    function onKey(event: KeyboardEvent) {
      if (phase.current === "closing") {
        if (
          event.key === "Escape" ||
          event.key === "Tab" ||
          event.key === "ArrowLeft" ||
          event.key === "ArrowRight"
        ) {
          event.preventDefault();
        }
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        startClose();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        move(1);
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        move(-1);
        return;
      }
      if (event.key === "Tab") trapFocus(event, dialogRef.current);
    }

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [index, move, startClose]);

  useEffect(() => {
    const locks = lockRef;
    const timers = closeTimer;
    const frames = rafIds;
    return () => {
      phase.current = "closed";
      if (timers.current !== null) window.clearTimeout(timers.current);
      for (const id of frames.current) window.cancelAnimationFrame(id);
      unlockPage(locks);
    };
  }, []);

  const shot = index !== null ? shots[index] : null;

  return (
    <>
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {shots.map((item, shotIndex) => (
          <figure
            key={item.src}
            className={[
              "owner-panel-card overflow-hidden rounded-[1.6rem] border bg-white/70",
              taller ? "border-[#e7e5e4]" : "border-(--inverse)/10",
            ].join(" ")}
          >
            <button
              type="button"
              className="owner-panel-shot"
              ref={(node) => {
                triggerRefs.current[shotIndex] = node;
              }}
              aria-haspopup="dialog"
              aria-label={`Ampliar ${item.label}. ${item.alt}`}
              onClick={() => openAt(shotIndex)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt}
                width={1440}
                height={900}
                draggable={false}
                className="aspect-[16/10] w-full object-cover object-top"
              />
              <span className="owner-panel-zoom" aria-hidden="true">
                <span className="owner-panel-zoom-icon">
                  <ZoomIcon />
                </span>
              </span>
            </button>
            <figcaption className="px-6 py-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-(--p-8b725f)">
                {item.label}
              </p>
              <p className="mt-2 font-serif text-2xl text-(--heading)">{item.caption}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      {shot
        ? createPortal(
            <div
              ref={dialogRef}
              className="panel-lightbox"
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
            >
              <div
                ref={scrimRef}
                className="panel-lightbox-scrim"
                onClick={startClose}
              />
              <div className="panel-lightbox-stage">
                <figure ref={frameRef} className="panel-lightbox-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    width={1440}
                    height={900}
                    draggable={false}
                  />
                </figure>
                <p id={titleId} className="panel-lightbox-caption">
                  <span>{shot.label}</span>
                  <span>{shot.caption}</span>
                </p>
              </div>
              <div ref={uiRef} className="panel-lightbox-ui">
                <button
                  ref={closeButtonRef}
                  type="button"
                  className="panel-lightbox-close"
                  aria-label="Cerrar"
                  onClick={startClose}
                >
                  <CloseIcon />
                </button>
                {shots.length > 1 ? (
                  <button
                    type="button"
                    className="panel-lightbox-nav panel-lightbox-prev"
                    aria-label="Captura anterior"
                    onClick={() => move(-1)}
                  >
                    <ArrowIcon direction="left" />
                  </button>
                ) : null}
                {shots.length > 1 ? (
                  <button
                    type="button"
                    className="panel-lightbox-nav panel-lightbox-next"
                    aria-label="Captura siguiente"
                    onClick={() => move(1)}
                  >
                    <ArrowIcon direction="right" />
                  </button>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
