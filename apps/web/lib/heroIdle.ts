/* =========================================================
   WAC DS · MODEL 01 · APPOINTMENTS
   Hero vivo en reposo. El scroll toma el control sin saltos.
========================================================= */

export const HERO_REST_SCROLL_PX = 3;
/** Respiración lenta sobre el primer tramo de la película. */
export const HERO_IDLE_BREATH_MS = 16800;
export const HERO_IDLE_PROGRESS_MAX = 0.052;
export const HERO_IDLE_CATCH_MIN = 0.092;

export type HeroIdleCamera = {
  scale: number;
  x: number;
  y: number;
};

export const HERO_IDLE_CAMERA_REST: HeroIdleCamera = {
  scale: 1,
  x: 0,
  y: 0,
};

export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function smoothstep(value: number) {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

export function heroOpeningAtRest(
  section: HTMLElement,
  scrollProgress: number,
) {
  if (window.scrollY > HERO_REST_SCROLL_PX) return false;
  if (scrollProgress > 0.0015) return false;
  return Math.abs(section.getBoundingClientRect().top) < HERO_REST_SCROLL_PX;
}

export function idleBreathProgress(
  elapsedMs: number,
  max = HERO_IDLE_PROGRESS_MAX,
) {
  const phase = (elapsedMs / HERO_IDLE_BREATH_MS) * Math.PI * 2;
  const wave = 0.5 - 0.5 * Math.cos(phase);
  return wave * max;
}

export function idleCatchWindow(idleProgress: number) {
  return Math.max(HERO_IDLE_CATCH_MIN, idleProgress * 1.55);
}

/**
 * En reposo manda el idle. Al hacer scroll, el idle se disuelve
 * mientras el scrub avanza: el fotograma nunca retrocede de golpe.
 */
export function filmProgressFromIdle(
  scrollProgress: number,
  idleProgress: number,
) {
  const catchWindow = idleCatchWindow(idleProgress);
  const release = smoothstep(scrollProgress / catchWindow);
  return Math.min(1, scrollProgress + idleProgress * (1 - release));
}

export function idleRelease(scrollProgress: number, idleProgress: number) {
  return smoothstep(scrollProgress / idleCatchWindow(idleProgress));
}

export function idleCamera(elapsedMs: number, amount = 1): HeroIdleCamera {
  const t = elapsedMs / 1000;
  const a = Math.max(0, amount);
  return {
    scale:
      1 +
      a *
        (0.01 +
          0.009 * (0.5 + 0.5 * Math.sin(t * 0.33)) +
          0.004 * Math.sin(t * 0.17 + 0.6)),
    x: a * (0.26 * Math.sin(t * 0.19) + 0.11 * Math.sin(t * 0.41 + 0.4)),
    y: a * (0.16 * Math.sin(t * 0.15 + 0.9) + 0.09 * Math.cos(t * 0.29)),
  };
}

export function mixIdleCamera(
  camera: HeroIdleCamera,
  release: number,
): HeroIdleCamera {
  const keep = 1 - clamp01(release);
  return {
    scale: 1 + (camera.scale - 1) * keep,
    x: camera.x * keep,
    y: camera.y * keep,
  };
}

export function heroIdleCameraAtRest(camera: HeroIdleCamera) {
  return (
    Math.abs(camera.scale - 1) < 0.0005 &&
    Math.abs(camera.x) < 0.0005 &&
    Math.abs(camera.y) < 0.0005
  );
}

export function applyHeroIdleCamera(
  stage: HTMLElement,
  camera: HeroIdleCamera,
) {
  stage.style.setProperty("--hero-idle-scale", camera.scale.toFixed(4));
  stage.style.setProperty("--hero-idle-x", `${camera.x.toFixed(3)}%`);
  stage.style.setProperty("--hero-idle-y", `${camera.y.toFixed(3)}%`);
}

export function clearHeroIdleCamera(stage: HTMLElement) {
  stage.style.removeProperty("--hero-idle-scale");
  stage.style.removeProperty("--hero-idle-x");
  stage.style.removeProperty("--hero-idle-y");
}

export function idlePriorityIndexes(frameCount: number) {
  const count = Math.max(0, Math.floor(frameCount));
  const last = Math.min(count - 1, Math.max(8, Math.ceil(count * 0.08)));
  return Array.from({ length: last + 1 }, (_, index) => index);
}
