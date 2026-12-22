/* =========================================================
   WAC DS · MODEL 01 · APPOINTMENTS
   Hero vivo en reposo. El scroll toma el control sin saltos.
========================================================= */

export const HERO_REST_SCROLL_PX = 3;
/** Cadencia del recorrido en reposo: ida y vuelta a ~15 fps. */
export const HERO_IDLE_FPS = 15;
/** Primer tramo de la película mientras el hero está quieto. */
export const HERO_IDLE_PROGRESS_MAX = 0.38;
export const HERO_IDLE_CATCH_MIN = 0.08;
/** Fotogramas mínimos a precargar para que el idle arranque al instante. */
export const HERO_IDLE_PRELOAD_FRAMES = 45;
export const HERO_IDLE_SCALE_MAX = 1.035;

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

export function idleSpanFrames(
  frameCount: number,
  max = HERO_IDLE_PROGRESS_MAX,
) {
  const count = Math.max(1, Math.floor(frameCount));
  return Math.max(1, Math.round(clamp01(max) * Math.max(0, count - 1)));
}

export function idleOneWayMs(
  frameCount: number,
  fps = HERO_IDLE_FPS,
  max = HERO_IDLE_PROGRESS_MAX,
) {
  return (idleSpanFrames(frameCount, max) / Math.max(1, fps)) * 1000;
}

/**
 * Ping-pong con coseno: velocidad nula en los extremos y ~15 fps
 * de media sobre el primer 38 % de la secuencia.
 */
export function idleBreathProgress(
  elapsedMs: number,
  frameCount: number,
  max = HERO_IDLE_PROGRESS_MAX,
) {
  const oneWay = Math.max(1, idleOneWayMs(frameCount, HERO_IDLE_FPS, max));
  const phase = (elapsedMs / oneWay) * Math.PI;
  const wave = 0.5 - 0.5 * Math.cos(phase);
  return wave * max;
}

/** Hasta dónde se puede pintar sin saltar un fotograma aún pendiente. */
export function idleLoadedCeiling(
  statuses: readonly string[],
  frameCount: number,
) {
  const count = Math.max(1, Math.floor(frameCount));
  const limit = Math.min(count - 1, Math.max(0, statuses.length - 1));
  let last = 0;
  while (last < limit && statuses[last + 1] === "ready") last += 1;
  if (statuses[0] !== "ready") return 0;
  return last / Math.max(1, count - 1);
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

export function idleCamera(
  elapsedMs: number,
  amount = 1,
  filmProgress = 0,
  max = HERO_IDLE_PROGRESS_MAX,
): HeroIdleCamera {
  const a = Math.max(0, amount);
  const filmed = max > 0.0001;
  const travel = filmed
    ? clamp01(filmProgress / max)
    : 0.5 - 0.5 * Math.cos((elapsedMs / 6400) * Math.PI);
  const ease = smoothstep(travel);
  const t = elapsedMs / 1000;
  return {
    scale: 1 + a * (HERO_IDLE_SCALE_MAX - 1) * ease,
    x: a * (-0.38 * ease + 0.07 * Math.sin(t * 0.21)),
    y: a * (-0.22 * ease + 0.05 * Math.cos(t * 0.17 + 0.4)),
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
  if (count < 1) return [];
  const idleLast = Math.ceil(
    HERO_IDLE_PROGRESS_MAX * Math.max(0, count - 1),
  );
  const last = Math.min(
    count - 1,
    Math.max(HERO_IDLE_PRELOAD_FRAMES - 1, idleLast),
  );
  return Array.from({ length: last + 1 }, (_, index) => index);
}
