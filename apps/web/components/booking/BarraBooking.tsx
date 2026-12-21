"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { business } from "@/config/business";
import { barraZones } from "@/data/barra";
import { getApiBaseUrl } from "@/lib/api";

const API_BASE_URL = getApiBaseUrl().replace(/\/$/, "");
const copy = business.booking;

type CatalogService = {
  id: number;
  slug: string;
  name: string;
  durationMinutes: number;
};

type CatalogProfessional = {
  id: number;
  displayName: string;
};

type Slot = {
  startTime: string;
  startAt: string;
};

type Availability = {
  businessId: number;
  slots: Slot[];
};

type BookingResult = {
  appointmentId: number;
  status: string;
  serviceName: string;
  professionalName: string;
  startAt: string;
  managementToken: string;
  message: string;
};

type Step = "zone" | "party" | "date" | "time" | "contact" | "success";

const STEPS: { id: Exclude<Step, "success">; label: string }[] = [
  { id: "zone", label: "Zona" },
  { id: "party", label: "Comensales" },
  { id: "date", label: "Fecha" },
  { id: "time", label: "Hora" },
  { id: "contact", label: "Contacto" },
];

function dateToIso(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(iso: string, days: number) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return dateToIso(date);
}

function formatDay(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function formatWhen(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatClock(time: string) {
  return time.slice(0, 5);
}

async function readApiError(response: Response, fallback: string) {
  try {
    const payload = (await response.json()) as {
      message?: string;
      error?: string;
      detail?: string;
    };
    return payload.message || payload.error || payload.detail || fallback;
  } catch {
    return fallback;
  }
}

export function BarraBooking() {
  const today = useMemo(() => dateToIso(new Date()), []);
  const dates = useMemo(
    () => Array.from({ length: 14 }, (_, index) => addDays(today, index)),
    [today],
  );

  const [step, setStep] = useState<Step>("zone");
  const [party, setParty] = useState(2);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState<Slot | null>(null);
  const [zoneSlug, setZoneSlug] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [services, setServices] = useState<CatalogService[]>([]);
  const [service, setService] = useState<CatalogService | null>(null);
  const [professional, setProfessional] = useState<CatalogProfessional | null>(
    null,
  );
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [openDates, setOpenDates] = useState<ReadonlySet<string>>(new Set());
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [loadingDay, setLoadingDay] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BookingResult | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCatalog() {
      setLoadingCatalog(true);
      setError(null);
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/v1/public/catalog/${encodeURIComponent(business.slug)}/services`,
          { headers: { Accept: "application/json" }, cache: "no-store" },
        );
        if (!response.ok) {
          throw new Error(await readApiError(response, copy.errorLoadServices));
        }
        const payload = (await response.json()) as CatalogService[];
        if (!cancelled) {
          setServices(Array.isArray(payload) ? payload : []);
        }
      } catch (cause) {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : copy.errorLoadServices);
        }
      } finally {
        if (!cancelled) setLoadingCatalog(false);
      }
    }

    void loadCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  async function chooseZone(slug: string) {
    setZoneSlug(slug);
    setService(null);
    setProfessional(null);
    setDate("");
    setSlot(null);
    setAvailability(null);
    setOpenDates(new Set());
    setError(null);

    const chosen =
      services.find((item) => item.slug === slug) ??
      services.find((item) => item.name === barraZones.find((zone) => zone.slug === slug)?.name) ??
      null;
    if (!chosen) {
      setError(copy.emptyServicesBody);
      return;
    }

    try {
      const people = await fetch(
        `${API_BASE_URL}/api/v1/public/catalog/${encodeURIComponent(business.slug)}/services/${chosen.id}/professionals`,
        { headers: { Accept: "application/json" }, cache: "no-store" },
      );
      if (!people.ok) {
        throw new Error(await readApiError(people, copy.errorLoadProfessionals));
      }
      const hosts = (await people.json()) as CatalogProfessional[];
      const host = Array.isArray(hosts) ? hosts[0] : undefined;
      if (!host) {
        setError(copy.emptyProfessionalsBody);
        return;
      }
      setService(chosen);
      setProfessional(host);

      const open = new Set<string>();
      await Promise.all(
        dates.map(async (day) => {
          try {
            const params = new URLSearchParams({
              professionalId: String(host.id),
              serviceId: String(chosen.id),
              date: day,
            });
            const dayResponse = await fetch(
              `${API_BASE_URL}/api/v1/public/availability-slots?${params.toString()}`,
              { headers: { Accept: "application/json" }, cache: "no-store" },
            );
            if (!dayResponse.ok) return;
            const dayPayload = (await dayResponse.json()) as { totalSlots?: number };
            if ((dayPayload.totalSlots ?? 0) > 0) open.add(day);
          } catch {
            // Un día sin respuesta no se marca.
          }
        }),
      );
      setOpenDates(open);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.errorLoadProfessionals);
    }
  }

  async function chooseDate(next: string) {
    setDate(next);
    setSlot(null);
    setAvailability(null);
    setError(null);
    if (!service || !professional) return;

    setLoadingDay(true);
    try {
      const params = new URLSearchParams({
        professionalId: String(professional.id),
        serviceId: String(service.id),
        date: next,
      });
      const response = await fetch(
        `${API_BASE_URL}/api/v1/public/availability-slots?${params.toString()}`,
        { headers: { Accept: "application/json" }, cache: "no-store" },
      );
      if (!response.ok) {
        throw new Error(await readApiError(response, copy.errorLoadAvailabilityDate));
      }
      const payload = (await response.json()) as Availability;
      setAvailability(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.errorLoadAvailability);
    } finally {
      setLoadingDay(false);
    }
  }

  const slots = availability?.slots ?? [];
  const zone = barraZones.find((item) => item.slug === zoneSlug);

  async function createBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!service || !professional || !slot || !availability || !zone) {
      setError(copy.errorMissingSelection);
      return;
    }
    if (!firstName.trim()) {
      setError(copy.errorFirstName);
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setError(copy.errorContact);
      return;
    }

    const lines = [`Comensales: ${party}`, `Zona: ${zone.name}`];
    const extra = notes.trim();
    if (extra) lines.push(extra);

    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/public/bookings`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          businessId: availability.businessId,
          professionalId: professional.id,
          serviceId: service.id,
          startAt: slot.startAt,
          firstName: firstName.trim(),
          lastName: lastName.trim() || null,
          email: email.trim() || null,
          phone: phone.trim() || null,
          notes: lines.join("\n"),
        }),
      });
      if (!response.ok) {
        throw new Error(await readApiError(response, copy.errorCreate));
      }
      const payload = (await response.json()) as BookingResult;
      if (payload.managementToken && typeof window !== "undefined") {
        try {
          sessionStorage.setItem(
            `wacds_booking_management_${payload.appointmentId}`,
            payload.managementToken,
          );
        } catch {
          // La mesa ya está creada. El enlace lleva el token en el fragmento.
        }
      }
      setResult(payload);
      setStep("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.errorCreate);
    } finally {
      setSubmitting(false);
    }
  }

  const manageHref = result
    ? `/reservar/gestionar?appointmentId=${result.appointmentId}#token=${encodeURIComponent(result.managementToken)}`
    : "/reservar/gestionar";

  return (
    <div className="min-h-screen bg-[#F3E7D3] text-[#1A140F]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[760px] px-5 py-12 sm:px-8 sm:py-16">
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#A68445]">
          {copy.eyebrow}
        </p>
        <h1 className="mt-4 font-serif text-5xl leading-[0.95] font-medium tracking-[-0.04em] sm:text-6xl">
          {copy.titleLead}{" "}
          <span className="italic font-normal">{copy.titleAccent}</span>
        </h1>
        <p className="mt-5 max-w-[40rem] text-base leading-7 text-[#5E5348]">
          {copy.description}
        </p>

        {step !== "success" ? (
          <ol className="mt-8 flex flex-wrap gap-2" aria-label="Pasos de la reserva">
            {STEPS.map((item, index) => {
              const current = item.id === step;
              const done = STEPS.findIndex((entry) => entry.id === step) > index;
              return (
                <li
                  key={item.id}
                  className={
                    current
                      ? "rounded-full bg-[#1B4336] px-3 py-1 text-[11px] font-medium tracking-[0.08em] text-[#F7F1E6]"
                      : done
                        ? "rounded-full bg-[#EFE4D2] px-3 py-1 text-[11px] font-medium tracking-[0.08em] text-[#1B4336]"
                        : "rounded-full px-3 py-1 text-[11px] font-medium tracking-[0.08em] text-[#8A7B6C]"
                  }
                  aria-current={current ? "step" : undefined}
                >
                  {item.label}
                </li>
              );
            })}
          </ol>
        ) : null}

        {error ? (
          <p
            className="mt-6 rounded-2xl border border-[#C6A15A]/40 bg-[#EFE4D2] px-4 py-3 text-sm leading-6 text-[#1A140F]"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        {step === "zone" ? (
          <section className="mt-10">
            <h2 className="font-serif text-3xl tracking-[-0.03em]">
              ¿Dónde os sentáis?
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#5E5348]">
              {loadingCatalog
                ? copy.loadingServices
                : "Salón, terraza, barra o menú de grupo. El libro del bar abre de 12:00 a 00:30."}
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {barraZones.map((item) => (
                <ShiftButton
                  key={item.slug}
                  label={item.name}
                  detail={item.detail}
                  selected={zoneSlug === item.slug}
                  disabled={loadingCatalog}
                  onClick={() => void chooseZone(item.slug)}
                />
              ))}
            </div>
            <button
              type="button"
              disabled={!service || !professional}
              className="mt-8 inline-flex h-12 items-center rounded-full bg-[#1B4336] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F1E6] hover:bg-[#14362B] disabled:opacity-40"
              onClick={() => setStep("party")}
            >
              Continuar
            </button>
          </section>
        ) : null}

        {step === "party" ? (
          <section className="mt-10">
            <h2 className="font-serif text-3xl tracking-[-0.03em]">¿Cuántos sois?</h2>
            <p className="mt-2 text-sm leading-6 text-[#5E5348]">
              De uno a ocho. Para un grupo mayor, elige Menú del día / Grupo.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {Array.from({ length: 8 }, (_, index) => index + 1).map((count) => (
                <button
                  key={count}
                  type="button"
                  aria-pressed={party === count}
                  onClick={() => setParty(count)}
                  className={
                    party === count
                      ? "h-12 w-12 rounded-full bg-[#1A140F] text-sm font-medium text-[#F7F1E6]"
                      : "h-12 w-12 rounded-full border border-[#1A140F]/15 text-sm font-medium hover:border-[#1B4336]"
                  }
                >
                  {count}
                </button>
              ))}
            </div>
            <div className="mt-8 flex gap-3">
              <button
                type="button"
                className="text-sm text-[#5E5348] underline-offset-4 hover:underline"
                onClick={() => setStep("zone")}
              >
                Volver
              </button>
              <button
                type="button"
                className="inline-flex h-12 items-center rounded-full bg-[#1B4336] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F1E6] hover:bg-[#14362B]"
                onClick={() => setStep("date")}
              >
                Continuar
              </button>
            </div>
          </section>
        ) : null}

        {step === "date" ? (
          <section className="mt-10">
            <h2 className="font-serif text-3xl tracking-[-0.03em]">Elige el día</h2>
            <p className="mt-2 text-sm leading-6 text-[#5E5348]">
              Los días con mesa libre aparecen marcados. Puedes consultar cualquiera
              de las dos semanas.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {dates.map((day) => {
                const selected = date === day;
                const open = openDates.has(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => void chooseDate(day)}
                    className={
                      selected
                        ? "rounded-2xl bg-[#1A140F] px-3 py-3 text-left text-sm text-[#F7F1E6]"
                        : "rounded-2xl border border-[#1A140F]/10 bg-white/70 px-3 py-3 text-left text-sm hover:border-[#1B4336]"
                    }
                  >
                    <span className="block capitalize">{formatDay(day)}</span>
                    <span
                      className={`mt-1 block text-[10px] uppercase tracking-[0.14em] ${selected ? "text-[#EFE4D2]" : "text-[#A68445]"}`}
                    >
                      {open ? "Mesa libre" : "Consultar"}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-8 flex gap-3">
              <button
                type="button"
                className="text-sm text-[#5E5348] underline-offset-4 hover:underline"
                onClick={() => setStep("party")}
              >
                Volver
              </button>
              <button
                type="button"
                disabled={!date || loadingDay}
                className="inline-flex h-12 items-center rounded-full bg-[#1B4336] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F1E6] hover:bg-[#14362B] disabled:opacity-40"
                onClick={() => setStep("time")}
              >
                {loadingDay ? "Consultando..." : "Continuar"}
              </button>
            </div>
          </section>
        ) : null}

        {step === "time" ? (
          <section className="mt-10">
            <h2 className="font-serif text-3xl tracking-[-0.03em]">Elige la hora</h2>
            <p className="mt-2 text-sm leading-6 text-[#5E5348]">
              {date ? formatDay(date) : "Elige un día."} Las horas salen del libro
              real del bar.
            </p>
            {slots.length === 0 ? (
              <p className="mt-6 text-sm text-[#5E5348]">{copy.emptyTimesHint}</p>
            ) : (
              <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {slots.map((item) => {
                  const selected = slot?.startAt === item.startAt;
                  return (
                    <button
                      key={item.startAt}
                      type="button"
                      onClick={() => setSlot(item)}
                      className={
                        selected
                          ? "rounded-xl bg-[#1B4336] px-3 py-3 text-sm font-medium text-[#F7F1E6]"
                          : "rounded-xl border border-[#1A140F]/10 bg-white/80 px-3 py-3 text-sm hover:border-[#1B4336]"
                      }
                    >
                      {formatClock(item.startTime)}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="mt-8 flex gap-3">
              <button
                type="button"
                className="text-sm text-[#5E5348] underline-offset-4 hover:underline"
                onClick={() => setStep("date")}
              >
                Volver
              </button>
              <button
                type="button"
                disabled={!slot}
                className="inline-flex h-12 items-center rounded-full bg-[#1B4336] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F1E6] hover:bg-[#14362B] disabled:opacity-40"
                onClick={() => setStep("contact")}
              >
                Continuar
              </button>
            </div>
          </section>
        ) : null}

        {step === "contact" ? (
          <form className="mt-10" onSubmit={(event) => void createBooking(event)}>
            <h2 className="font-serif text-3xl tracking-[-0.03em]">
              A nombre de quién
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#5E5348]">{copy.contactHint}</p>
            <dl className="mt-6 grid gap-2 rounded-2xl bg-[#EFE4D2] px-4 py-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#A68445]">
                  Zona
                </dt>
                <dd>{zone?.name ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#A68445]">
                  Comensales
                </dt>
                <dd>{party}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#A68445]">
                  Fecha
                </dt>
                <dd className="capitalize">{date ? formatDay(date) : "—"}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#A68445]">
                  Hora
                </dt>
                <dd>{slot ? formatClock(slot.startTime) : "—"}</dd>
              </div>
            </dl>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field
                label={copy.firstNameLabel}
                value={firstName}
                onChange={setFirstName}
                autoComplete="given-name"
                required
              />
              <Field
                label={copy.lastNameLabel}
                value={lastName}
                onChange={setLastName}
                autoComplete="family-name"
              />
              <Field
                label={copy.emailLabel}
                value={email}
                onChange={setEmail}
                type="email"
                autoComplete="email"
              />
              <Field
                label={copy.phoneLabel}
                value={phone}
                onChange={setPhone}
                type="tel"
                autoComplete="tel"
              />
            </div>
            <label className="mt-4 block text-sm">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#5E5348]">
                {copy.notesLabel}
              </span>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder={copy.notesPlaceholder}
                rows={3}
                className="mt-2 w-full rounded-2xl border border-[#1A140F]/12 bg-white px-4 py-3 text-sm outline-none focus:border-[#1B4336]"
              />
            </label>
            <div className="mt-8 flex gap-3">
              <button
                type="button"
                className="text-sm text-[#5E5348] underline-offset-4 hover:underline"
                onClick={() => setStep("time")}
              >
                Volver
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 items-center rounded-full bg-[#1B4336] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F1E6] hover:bg-[#14362B] disabled:opacity-40"
              >
                {submitting ? copy.submitting : copy.submit}
              </button>
            </div>
          </form>
        ) : null}

        {step === "success" && result ? (
          <section className="mt-10 rounded-[1.6rem] border border-[#1B4336]/20 bg-white/70 p-6 sm:p-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#1B4336]">
              {copy.successEyebrow}
            </p>
            <h2 className="mt-3 font-serif text-4xl tracking-[-0.03em]">
              {copy.successTitle}
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#5E5348]">
              {result.message || copy.successFallback}
            </p>
            <dl className="mt-6 space-y-3 text-sm">
              <Row label="Zona" value={zone?.name ?? result.serviceName} />
              <Row label="Comensales" value={String(party)} />
              <Row label={copy.successDateTime} value={formatWhen(result.startAt)} />
              <Row
                label={copy.successReference}
                value={`${copy.appointmentRef}${result.appointmentId}`}
              />
              <Row
                label={copy.successStatus}
                value={
                  copy.statuses[result.status as keyof typeof copy.statuses] ??
                  result.status
                }
              />
            </dl>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href={manageHref}
                className="inline-flex h-12 items-center justify-center rounded-full bg-[#1B4336] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F1E6]"
              >
                {copy.manageCta}
              </a>
              <Link
                href="/"
                className="inline-flex h-12 items-center justify-center text-sm text-[#5E5348] underline-offset-4 hover:underline"
              >
                Volver a La Esquina
              </Link>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </div>
  );
}

function ShiftButton({
  label,
  detail,
  selected,
  disabled,
  onClick,
}: {
  label: string;
  detail: string;
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={
        selected
          ? "rounded-[1.4rem] border border-[#1B4336] bg-[#1B4336] px-5 py-5 text-left text-[#F7F1E6]"
          : "rounded-[1.4rem] border border-[#1A140F]/10 bg-white/75 px-5 py-5 text-left hover:border-[#1B4336] disabled:opacity-40"
      }
    >
      <span className="block font-serif text-2xl tracking-[-0.03em]">{label}</span>
      <span className={`mt-1 block text-sm ${selected ? "text-[#EFE4D2]" : "text-[#5E5348]"}`}>
        {detail}
      </span>
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  const id = label.replace(/\s+/g, "-").toLowerCase();
  return (
    <label htmlFor={id} className="block text-sm">
      <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#5E5348]">
        {label}
      </span>
      <input
        id={id}
        type={type}
        value={value}
        required={required}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-12 w-full rounded-2xl border border-[#1A140F]/12 bg-white px-4 text-sm outline-none focus:border-[#1B4336]"
      />
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-[#1A140F]/10 pb-2">
      <dt className="text-[#5E5348]">{label}</dt>
      <dd className="text-right capitalize">{value}</dd>
    </div>
  );
}
