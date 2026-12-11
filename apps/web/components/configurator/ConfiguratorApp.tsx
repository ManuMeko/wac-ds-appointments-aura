"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Component,
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";

import { ConfiguratorLoader } from "@/components/configurator/ConfiguratorLoader";
import type { StageCommand } from "@/components/configurator/CarScene";
import { modelProfile } from "@/components/configurator/carLayout";
import { SiteHeader } from "@/components/layout/SiteHeader";
import {
  CONFIGURATOR_DISCLAIMER,
  CONFIGURATOR_SERVICES,
  DEFAULT_GLASS_ID,
  DEFAULT_PAINT_ID,
  DEFAULT_RIM_ID,
  GLASS_FINISHES,
  PAINT_FINISHES,
  RIM_FINISHES,
  VEHICLE_TYPES,
  formatRange,
  glassById,
  paintById,
  rimById,
  serviceById,
  sumServiceRanges,
  vehicleById,
  type ConfiguratorZone,
  type VehicleTypeId,
} from "@/data/configurator";
import { buildReservarHref } from "@/lib/configuratorQuery";

const ConfiguratorCanvas = dynamic(
  () =>
    import("@/components/configurator/ConfiguratorCanvas").then(
      (mod) => mod.ConfiguratorCanvas,
    ),
  { ssr: false, loading: () => null },
);

type Step = 1 | 2 | 3;
type StageMode = "pending" | "3d" | "static";
type Nudge = StageCommand["action"];

const STEPS = ["Vehículo", "Servicios", "Resumen"] as const;

class StageBoundary extends Component<
  { children: ReactNode; onFail: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

let webglSupported: boolean | null = null;

function hasWebGL() {
  if (webglSupported != null) return webglSupported;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    webglSupported = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglSupported = false;
  }
  return webglSupported;
}

function subscribeViewport(onChange: () => void) {
  const mobile = window.matchMedia("(max-width: 767px)");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  mobile.addEventListener("change", onChange);
  reduce.addEventListener("change", onChange);
  return () => {
    mobile.removeEventListener("change", onChange);
    reduce.removeEventListener("change", onChange);
  };
}

function readLite() {
  return window.matchMedia("(max-width: 767px)").matches;
}

function readStage(): StageMode {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !hasWebGL() || reduce ? "static" : "3d";
}

export function ConfiguratorApp() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const baseId = useId();
  const [step, setStep] = useState<Step>(1);
  const [sheetOpen, setSheetOpen] = useState(true);
  const [vehicleType, setVehicleType] = useState<VehicleTypeId>("compacto");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [paintId, setPaintId] = useState(DEFAULT_PAINT_ID);
  const [rimId, setRimId] = useState(DEFAULT_RIM_ID);
  const [glassId, setGlassId] = useState(DEFAULT_GLASS_ID);
  const [focus, setFocus] = useState<ConfiguratorZone | null>(null);
  const [failed, setFailed] = useState(false);
  const lite = useSyncExternalStore(subscribeViewport, readLite, () => true);
  const detected = useSyncExternalStore(subscribeViewport, readStage, () => "pending" as const);
  const mode: StageMode = failed ? "static" : detected;
  const [target, setTarget] = useState(8);
  const [shown, setShown] = useState(0);
  const [settled, setSettled] = useState(false);
  const [command, setCommand] = useState<StageCommand | null>(null);
  const [doorOpen, setDoorOpen] = useState(false);
  const commandId = useRef(0);

  const vehicle = vehicleById(vehicleType);
  const hasDoor = modelProfile(vehicleType).door !== null;
  const chosen = serviceIds.flatMap((id) => {
    const service = serviceById(id);
    return service ? [service] : [];
  });
  const total = sumServiceRanges(chosen);
  const paintOn = serviceIds.includes("pintura");
  const rimsOn = serviceIds.includes("llantas");
  const glassOn = serviceIds.includes("lunas");
  const paint = paintById(paintOn ? paintId : DEFAULT_PAINT_ID);
  const rim = rimById(rimsOn ? rimId : DEFAULT_RIM_ID);
  const glass = glassById(glassOn ? glassId : DEFAULT_GLASS_ID);
  const sceneServices = useDeferredValue(serviceIds);
  const sceneFocus = useDeferredValue(focus);
  const scenePaintId = useDeferredValue(paintId);
  const sceneRimId = useDeferredValue(rimId);
  const sceneGlassId = useDeferredValue(glassId);
  const scenePaintOn = sceneServices.includes("pintura");
  const sceneRimsOn = sceneServices.includes("llantas");
  const sceneGlassOn = sceneServices.includes("lunas");
  const scenePaint = paintById(scenePaintOn ? scenePaintId : DEFAULT_PAINT_ID);
  const sceneRim = rimById(sceneRimsOn ? sceneRimId : DEFAULT_RIM_ID);
  const sceneGlass = glassById(sceneGlassOn ? sceneGlassId : DEFAULT_GLASS_ID);

  const finish = useMemo(
    () => ({
      paint: scenePaint.color,
      rimColor: sceneRim.color,
      rimMetalness: sceneRim.metalness,
      rimRoughness: sceneRim.roughness,
      glassColor: sceneGlass.color,
      glassOpacity: sceneGlass.opacity,
      glassTransmission: sceneGlass.transmission,
      glassRoughness: sceneGlass.roughness,
      bodyScaleY: vehicle.scale[1],
      brakes: sceneServices.includes("frenos"),
      wheels: sceneServices.includes("neumaticos"),
      lite,
      paintActive: scenePaintOn,
      rimsActive: sceneRimsOn,
      glassActive: sceneGlassOn,
    }),
    [scenePaint, sceneRim, sceneGlass, vehicle.scale, sceneServices, lite, scenePaintOn, sceneRimsOn, sceneGlassOn],
  );

  const bookingHref = buildReservarHref({
    vehicleType,
    brand,
    model,
    year,
    serviceIds,
    paintId: paintOn ? paintId : DEFAULT_PAINT_ID,
    rimId: rimsOn ? rimId : DEFAULT_RIM_ID,
    glassId: glassOn ? glassId : DEFAULT_GLASS_ID,
  });

  const reveal = mode === "static" || (settled && shown >= 99);

  useEffect(() => {
    if (mode === "static" || reveal) return;
    const id = window.setInterval(() => {
      setTarget((current) => (current >= 86 ? current : current + 1));
    }, 90);
    return () => window.clearInterval(id);
  }, [mode, reveal]);

  useEffect(() => {
    if (reveal) return;
    let frame = 0;
    const tick = () => {
      setShown((current) => {
        const next = current + (target - current) * 0.08;
        return Math.abs(target - next) < 0.25 ? target : next;
      });
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [target, reveal]);

  useEffect(() => {
    if (!settled) return;
    const id = window.setTimeout(() => setTarget(100), 1600);
    return () => window.clearTimeout(id);
  }, [settled]);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const onProgress = useCallback((value: number) => {
    setTarget((current) => Math.max(current, value));
  }, []);

  const onReady = useCallback(() => {
    setSettled(true);
    setTarget((current) => Math.max(current, 92));
  }, []);

  function nudge(action: Nudge) {
    commandId.current += 1;
    setCommand({ id: commandId.current, action });
  }

  function onStageKey(event: KeyboardEvent<HTMLDivElement>) {
    const actions: Record<string, Nudge | undefined> = {
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "in",
      ArrowDown: "out",
      "+": "in",
      "-": "out",
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    nudge(action);
  }

  const idsRef = useRef(serviceIds);
  const toggleService = useCallback((id: string) => {
    const service = serviceById(id);
    if (!service) return;
    const exists = idsRef.current.includes(id);
    const next = exists ? idsRef.current.filter((item) => item !== id) : [...idsRef.current, id];
    idsRef.current = next;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      try {
        navigator.vibrate?.(10);
      } catch {
        /* este dispositivo no vibra */
      }
    }
    setServiceIds(next);
    setFocus(exists ? null : service.zone);
  }, []);

  const showLoader = mode !== "static" && !reveal;
  const staticView = mode === "static";

  return (
    <div
      className="cfg-root"
      data-header-ink="light"
      data-sheet={sheetOpen ? "open" : "closed"}
      style={{ "--cfg-sheet": sheetOpen ? "min(58dvh, 560px)" : "7.5rem" } as CSSProperties}
    >
      <SiteHeader />
      <div
        className="cfg-stage"
        tabIndex={staticView ? -1 : 0}
        aria-label="Vista del coche. Flechas izquierda y derecha para girar. Flecha arriba para acercar y flecha abajo para alejar."
        onKeyDown={staticView ? undefined : onStageKey}
        onPointerDown={(event) => {
          const targetNode = event.target as HTMLElement;
          if (targetNode.tagName === "CANVAS") event.currentTarget.focus();
        }}
      >
        {mode === "3d" ? (
          <StageBoundary onFail={() => setFailed(true)}>
            <ConfiguratorCanvas
              finish={finish}
              scale={vehicle.scale}
              focus={sceneFocus}
              brakes={sceneServices.includes("frenos")}
              wheels={sceneServices.includes("neumaticos")}
              rims={sceneRimsOn}
              engine={sceneServices.includes("aceite")}
              vehicleId={vehicleType}
              modelUrl={vehicle.modelUrl}
              lite={lite}
              introduce={reveal}
              doorOpen={doorOpen}
              command={command}
              onProgress={onProgress}
              onReady={onReady}
            />
          </StageBoundary>
        ) : null}
        {staticView ? (
          <div className="cfg-still">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/taller/configurator-fallback.svg"
              alt="Silueta de un coche genérico, sin marca, en un estudio oscuro"
            />
            <p>La vista 3D no está disponible en este dispositivo. Los servicios se eligen en la lista.</p>
          </div>
        ) : null}
        {showLoader ? <ConfiguratorLoader progress={shown} /> : null}
        {reveal && mode === "3d" ? (
          <>
            <div className="cfg-veil is-out" />
            <div className="cfg-sweep is-on" aria-hidden="true" />
          </>
        ) : null}
        {mode === "3d" && reveal && hasDoor ? (
          <button
            type="button"
            className="cfg-door"
            aria-pressed={doorOpen}
            onClick={() => setDoorOpen((open) => !open)}
          >
            {doorOpen ? "Cerrar puerta" : "Abrir puerta"}
          </button>
        ) : null}
        {mode === "3d" && reveal ? (
          <p className="cfg-hint" aria-hidden="true">
            Arrastra para girar · pellizca o usa la rueda para acercar
          </p>
        ) : null}
        {mode === "3d" || staticView ? (
          <p className="cfg-credit">
            Modelos 3D:{" "}
            <a href="https://tevy.dev" target="_blank" rel="noreferrer">
              tevy.dev
            </a>{" "}
            (CC0)
            <span className="cfg-credit-sep"> · </span>
            Modelo 3D: Car Concept, © Darmstadt Graphics Group GmbH,{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
              CC BY 4.0
            </a>
          </p>
        ) : null}
      </div>

      <aside className="cfg-panel" aria-label="Configurador del coche">
        <div className="cfg-panel-head">
          {step === 1 ? (
            <Link className="cfg-text-btn" href="/">
              Volver
            </Link>
          ) : (
            <button
              type="button"
              className="cfg-text-btn"
              onClick={() => setStep((current) => (current === 3 ? 2 : 1))}
            >
              Volver
            </button>
          )}
          <ol className="cfg-steps" aria-label="Pasos del configurador">
            {STEPS.map((label, index) => {
              const number = (index + 1) as Step;
              const state = number === step ? "actual" : number < step ? "hecho" : "pendiente";
              return (
                <li key={label} aria-current={number === step ? "step" : undefined}>
                  <span className={`cfg-step-index is-${state}`}>{number}</span>
                  <span>{label}</span>
                </li>
              );
            })}
          </ol>
          <button
            type="button"
            className="cfg-sheet-toggle"
            aria-expanded={sheetOpen}
            aria-controls={`${baseId}-body`}
            onClick={() => setSheetOpen((current) => !current)}
          >
            {sheetOpen ? "Ocultar" : "Mostrar"}
          </button>
        </div>

        <div className="cfg-panel-body" id={`${baseId}-body`}>
          <div key={step} className="cfg-step">
            {step === 1 ? (
              <VehicleStep
                headingRef={headingRef}
                vehicleType={vehicleType}
                brand={brand}
                model={model}
                year={year}
                onVehicle={(id) => {
                  setVehicleType(id);
                  setDoorOpen(false);
                }}
                onBrand={setBrand}
                onModel={setModel}
                onYear={setYear}
              />
            ) : null}
            {step === 2 ? (
              <ServiceStep
                headingRef={headingRef}
                serviceIds={serviceIds}
                paintId={paintId}
                rimId={rimId}
                glassId={glassId}
                onToggle={toggleService}
                onPaint={setPaintId}
                onRim={setRimId}
                onGlass={setGlassId}
              />
            ) : null}
            {step === 3 ? (
              <SummaryStep
                headingRef={headingRef}
                vehicleLabel={vehicle.label}
                brand={brand}
                model={model}
                year={year}
                chosen={chosen}
                paintName={paintOn ? paint.name : null}
                rimName={rimsOn ? rim.name : null}
                glassName={glassOn ? glass.name : null}
                total={total}
              />
            ) : null}
          </div>
        </div>

        <div className="cfg-panel-foot">
          <p className="cfg-total" aria-live="polite">
            <span>Orientativo</span>
            <AnimatedTotal min={total?.min ?? null} max={total?.max ?? null} />
          </p>
          {step < 3 ? (
            <button
              type="button"
              className="cfg-primary"
              disabled={step === 2 && chosen.length === 0}
              onClick={() => setStep((current) => (current === 1 ? 2 : 3))}
            >
              {step === 2 && chosen.length === 0 ? "Elige un servicio" : "Continuar"}
            </button>
          ) : (
            <Link className="cfg-primary" href={bookingHref}>
              Reservar cita
            </Link>
          )}
        </div>
      </aside>
    </div>
  );
}

function VehicleStep({
  headingRef,
  vehicleType,
  brand,
  model,
  year,
  onVehicle,
  onBrand,
  onModel,
  onYear,
}: {
  headingRef: RefObject<HTMLHeadingElement | null>;
  vehicleType: VehicleTypeId;
  brand: string;
  model: string;
  year: string;
  onVehicle: (value: VehicleTypeId) => void;
  onBrand: (value: string) => void;
  onModel: (value: string) => void;
  onYear: (value: string) => void;
}) {
  const labelId = useId();

  return (
    <>
      <p className="cfg-kicker">Paso 1</p>
      <h1 ref={headingRef} tabIndex={-1} className="cfg-title">
        Configura tu coche
      </h1>
      <p className="cfg-lead">
        Elige el tipo y dinos marca, modelo y año. El coche del estudio es genérico: no lleva marcas.
      </p>
      <fieldset className="cfg-fieldset">
        <legend id={labelId}>Tipo de vehículo</legend>
        <div className="cfg-choice-grid" role="radiogroup" aria-labelledby={labelId}>
          {VEHICLE_TYPES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={vehicleType === item.id}
              className="cfg-choice"
              onClick={() => onVehicle(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="cfg-fields">
        <label>
          Marca
          <input
            value={brand}
            maxLength={40}
            autoComplete="off"
            placeholder="La marca del coche"
            onChange={(event) => onBrand(event.target.value)}
          />
        </label>
        <label>
          Modelo
          <input
            value={model}
            maxLength={40}
            autoComplete="off"
            placeholder="El modelo"
            onChange={(event) => onModel(event.target.value)}
          />
        </label>
        <label>
          Año
          <input
            value={year}
            inputMode="numeric"
            maxLength={4}
            autoComplete="off"
            placeholder="2018"
            onChange={(event) => onYear(event.target.value.replace(/\D/g, "").slice(0, 4))}
          />
        </label>
      </div>
    </>
  );
}

function ServiceStep({
  headingRef,
  serviceIds,
  paintId,
  rimId,
  glassId,
  onToggle,
  onPaint,
  onRim,
  onGlass,
}: {
  headingRef: RefObject<HTMLHeadingElement | null>;
  serviceIds: readonly string[];
  paintId: string;
  rimId: string;
  glassId: string;
  onToggle: (id: string) => void;
  onPaint: (id: string) => void;
  onRim: (id: string) => void;
  onGlass: (id: string) => void;
}) {
  return (
    <>
      <p className="cfg-kicker">Paso 2</p>
      <h2 ref={headingRef} tabIndex={-1} className="cfg-title">
        Servicios
      </h2>
      <p className="cfg-lead">
        Los mecánicos acercan la cámara. Pintura, llantas y lunas cambian el coche al momento.
      </p>
      <ul className="cfg-services">
        {CONFIGURATOR_SERVICES.map((service) => (
          <ServiceRow
            key={service.id}
            service={service}
            selected={serviceIds.includes(service.id)}
            paintId={paintId}
            rimId={rimId}
            glassId={glassId}
            onToggle={onToggle}
            onPaint={onPaint}
            onRim={onRim}
            onGlass={onGlass}
          />
        ))}
      </ul>
    </>
  );
}

const ServiceRow = memo(function ServiceRow({
  service,
  selected,
  paintId,
  rimId,
  glassId,
  onToggle,
  onPaint,
  onRim,
  onGlass,
}: {
  service: (typeof CONFIGURATOR_SERVICES)[number];
  selected: boolean;
  paintId: string;
  rimId: string;
  glassId: string;
  onToggle: (id: string) => void;
  onPaint: (id: string) => void;
  onRim: (id: string) => void;
  onGlass: (id: string) => void;
}) {
  return (
    <li>
      <button
        type="button"
        className="cfg-service"
        aria-pressed={selected}
        onClick={() => onToggle(service.id)}
      >
        <span className="cfg-check" aria-hidden="true" />
        <span className="cfg-service-copy">
          <strong>{service.name}</strong>
          <small>{service.description}</small>
        </span>
        <span className="cfg-service-price">
          {formatRange(service.priceMin, service.priceMax)}
        </span>
      </button>
      {selected && service.id === "pintura" ? (
        <Swatches
          label="Color de carrocería"
          value={paintId}
          options={PAINT_FINISHES.map((item) => ({
            id: item.id,
            name: item.name,
            color: item.color,
          }))}
          onChange={onPaint}
        />
      ) : null}
      {selected && service.id === "llantas" ? (
        <Swatches
          label="Acabado de llanta"
          value={rimId}
          options={RIM_FINISHES.map((item) => ({
            id: item.id,
            name: item.name,
            color: item.color,
          }))}
          onChange={onRim}
        />
      ) : null}
      {selected && service.id === "lunas" ? (
        <Swatches
          label="Tintado"
          value={glassId}
          options={GLASS_FINISHES.map((item) => ({
            id: item.id,
            name: item.name,
            color: item.id === "claro" ? "#d5e2ec" : item.id === "medio" ? "#5c6b7a" : "#1c242c",
          }))}
          onChange={onGlass}
        />
      ) : null}
    </li>
  );
});

function AnimatedTotal({ min, max }: { min: number | null; max: number | null }) {
  const node = useRef<HTMLElement>(null);
  const shown = useRef<{ min: number; max: number } | null>(null);

  useLayoutEffect(() => {
    const el = node.current;
    if (!el) return;
    if (min == null || max == null) {
      el.textContent = "Sin servicios";
      shown.current = null;
      return;
    }
    const from = shown.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!from || reduce || (from.min === min && from.max === max)) {
      el.textContent = formatRange(min, max);
      shown.current = { min, max };
      return;
    }
    const origin = from;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 420);
      const eased = 1 - Math.pow(1 - t, 3);
      const nextMin = Math.round(origin.min + (min - origin.min) * eased);
      const nextMax = Math.round(origin.max + (max - origin.max) * eased);
      shown.current = { min: nextMin, max: nextMax };
      el.textContent = formatRange(nextMin, nextMax);
      if (t < 1) frame = window.requestAnimationFrame(tick);
      else shown.current = { min, max };
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [min, max]);

  return (
    <strong ref={node}>{min == null || max == null ? "Sin servicios" : formatRange(min, max)}</strong>
  );
}

function Swatches({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly { id: string; name: string; color: string }[];
  onChange: (id: string) => void;
}) {
  const labelId = useId();

  return (
    <div className="cfg-swatches">
      <p id={labelId}>{label}</p>
      <div role="radiogroup" aria-labelledby={labelId}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={value === option.id}
            aria-label={option.name}
            className="cfg-swatch"
            style={{ background: option.color }}
            onClick={() => onChange(option.id)}
          />
        ))}
      </div>
    </div>
  );
}

function SummaryStep({
  headingRef,
  vehicleLabel,
  brand,
  model,
  year,
  chosen,
  paintName,
  rimName,
  glassName,
  total,
}: {
  headingRef: RefObject<HTMLHeadingElement | null>;
  vehicleLabel: string;
  brand: string;
  model: string;
  year: string;
  chosen: readonly { id: string; name: string; priceMin: number; priceMax: number }[];
  paintName: string | null;
  rimName: string | null;
  glassName: string | null;
  total: { min: number; max: number } | null;
}) {
  const identity = [brand, model, year].map((part) => part.trim()).filter(Boolean).join(" ");

  return (
    <>
      <p className="cfg-kicker">Paso 3</p>
      <h2 ref={headingRef} tabIndex={-1} className="cfg-title">
        Resumen
      </h2>
      <dl className="cfg-summary">
        <div>
          <dt>Vehículo</dt>
          <dd>
            {vehicleLabel}
            {identity ? ` · ${identity}` : ""}
          </dd>
        </div>
        <div>
          <dt>Servicios</dt>
          <dd>
            {chosen.length === 0 ? (
              "Ninguno"
            ) : (
              <ul>
                {chosen.map((service) => (
                  <li key={service.id}>
                    <span>{service.name}</span>
                    <span>{formatRange(service.priceMin, service.priceMax)}</span>
                  </li>
                ))}
              </ul>
            )}
          </dd>
        </div>
        {paintName || rimName || glassName ? (
          <div>
            <dt>Acabados</dt>
            <dd>
              {[
                paintName ? `Pintura ${paintName}` : null,
                rimName ? `Llantas ${rimName}` : null,
                glassName ? `Lunas ${glassName}` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </dd>
          </div>
        ) : null}
        <div>
          <dt>Presupuesto</dt>
          <dd>{total ? formatRange(total.min, total.max) : "Selecciona al menos un servicio"}</dd>
        </div>
      </dl>
      <p className="cfg-disclaimer">{CONFIGURATOR_DISCLAIMER}</p>
    </>
  );
}
