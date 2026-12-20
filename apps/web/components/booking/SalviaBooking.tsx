"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { business } from "@/config/business";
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

type Step = "party" | "date" | "shift" | "zone" | "contact" | "success";
type Shift = "comida" | "cena";
type Zone = "sala" | "terraza";

const STEPS: { id: Exclude<Step, "success">; label: string }[] = [
  { id: "party", label: "Comensales" },
  { id: "date", label: "Fecha" },
  { id: "shift", label: "Turno" },
  { id: "zone", label: "Zona" },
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

function slotHour(time: string) {
  return Number.parseInt(time.slice(0, 2), 10);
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

function pickService(list: CatalogService[]) {
  return (
    list.find((service) => /mesa|reserva|table/i.test(`${service.slug} ${service.name}`)) ??
    list[0] ??
    null
  );
}

export function SalviaBooking() {
  const today = useMemo(() => dateToIso(new Date()), []);
  const dates = useMemo(
    () => Array.from({ length: 14 }, (_, index) => addDays(today, index)),
    [today],
  );

  const [step, setStep] = useState<Step>("party");
  const [party, setParty] = useState(2);
  const [date, setDate] = useState("");
  const [shift, setShift] = useState<Shift | "">("");
  const [slot, setSlot] = useState<Slot | null>(null);
  const [zone, setZone] = useState<Zone | "">("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [service, setService] = useState<CatalogService | null>(null);
  const [professional, setProfessional] = useState<CatalogProfessional | null>(null);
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
        const chosen = pickService(Array.isArray(payload) ? payload : []);
        if (!chosen) {
          if (!cancelled) setError(copy.emptyServicesBody);
          return;
        }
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
          if (!cancelled) setError(copy.emptyProfessionalsBody);
          return;
        }
        if (cancelled) return;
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
        if (!cancelled) setOpenDates(open);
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
  }, [dates]);

  async function chooseDate(next: string) {
    setDate(next);
    setShift("");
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
  const lunch = slots.filter((item) => slotHour(item.startTime) < 17);
  const dinner = slots.filter((item) => slotHour(item.startTime) >= 17);
  const visibleSlots = shift === "comida" ? lunch : shift === "cena" ? dinner : [];

  function chooseShift(next: Shift) {
    setShift(next);
    setSlot((current) => {
      if (!current) return null;
      const hour = slotHour(current.startTime);
      const still = next === "comida" ? hour < 17 : hour >= 17;
      return still ? current : null;
    });
  }

  async function createBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!service || !professional || !slot || !availability || !shift || !zone) {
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

    const lines = [
      `Comensales: ${party}`,
      `Turno: ${shift === "comida" ? "Comida" : "Cena"}`,
      `Zona: ${zone === "sala" ? "Sala" : "Terraza"}`,
    ];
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
    <div className="min-h-screen bg-[#F7F4EE] text-[#1C1B18]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[760px] px-5 py-12 sm:px-8 sm:py-16">
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#A67C52]">
          {copy.eyebrow}
        </p>
        <h1 className="mt-4 font-serif text-5xl leading-[0.95] font-medium tracking-[-0.04em] sm:text-6xl">
          {copy.titleLead} <span className="italic font-normal">{copy.titleAccent}</span>
        </h1>
        <p className="mt-5 max-w-[40rem] text-base leading-7 text-[#5E594F]">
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
                      ? "rounded-full bg-[#4A5D46] px-3 py-1 text-[11px] font-medium tracking-[0.08em] text-[#F7F4EE]"
                      : done
                        ? "rounded-full bg-[#EFEAE0] px-3 py-1 text-[11px] font-medium tracking-[0.08em] text-[#4A5D46]"
                        : "rounded-full px-3 py-1 text-[11px] font-medium tracking-[0.08em] text-[#8A8378]"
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
          <p className="mt-6 rounded-2xl border border-[#A67C52]/40 bg-[#EFEAE0] px-4 py-3 text-sm leading-6 text-[#1C1B18]" role="alert">
            {error}
          </p>
        ) : null}

        {step === "party" ? (
          <section className="mt-10">
            <h2 className="font-serif text-3xl tracking-[-0.03em]">¿Cuántos sois?</h2>
            <p className="mt-2 text-sm leading-6 text-[#5E594F]">
              De uno a ocho. Para un grupo mayor, reserva y déjalo en las notas.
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
                      ? "h-12 w-12 rounded-full bg-[#1C1B18] text-sm font-medium text-[#F7F4EE]"
                      : "h-12 w-12 rounded-full border border-[#1C1B18]/15 text-sm font-medium hover:border-[#4A5D46]"
                  }
                >
                  {count}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="mt-8 inline-flex h-12 items-center rounded-full bg-[#4A5D46] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F4EE] hover:bg-[#3C4C39]"
              onClick={() => setStep("date")}
            >
              Continuar
            </button>
          </section>
        ) : null}

        {step === "date" ? (
          <section className="mt-10">
            <h2 className="font-serif text-3xl tracking-[-0.03em]">Elige el día</h2>
            <p className="mt-2 text-sm leading-6 text-[#5E594F]">
              {loadingCatalog
                ? copy.loadingServices
                : "Los días con mesa libre aparecen marcados. Puedes consultar cualquiera de las dos semanas."}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {dates.map((day) => {
                const selected = date === day;
                const open = openDates.has(day);
                return (
                  <button
                    key={day}
                    type="button"
                    disabled={loadingCatalog}
                    onClick={() => void chooseDate(day)}
                    className={
                      selected
                        ? "rounded-2xl bg-[#1C1B18] px-3 py-3 text-left text-sm text-[#F7F4EE]"
                        : "rounded-2xl border border-[#1C1B18]/10 bg-white/70 px-3 py-3 text-left text-sm hover:border-[#4A5D46]"
                    }
                  >
                    <span className="block capitalize">{formatDay(day)}</span>
                    <span className={`mt-1 block text-[10px] uppercase tracking-[0.14em] ${selected ? "text-[#EFEAE0]" : "text-[#A67C52]"}`}>
                      {open ? "Mesa libre" : "Consultar"}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-8 flex gap-3">
              <button type="button" className="text-sm text-[#5E594F] underline-offset-4 hover:underline" onClick={() => setStep("party")}>
                Volver
              </button>
              <button
                type="button"
                disabled={!date || loadingDay}
                className="inline-flex h-12 items-center rounded-full bg-[#4A5D46] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F4EE] hover:bg-[#3C4C39] disabled:opacity-40"
                onClick={() => setStep("shift")}
              >
                {loadingDay ? "Consultando..." : "Continuar"}
              </button>
            </div>
          </section>
        ) : null}

        {step === "shift" ? (
          <section className="mt-10">
            <h2 className="font-serif text-3xl tracking-[-0.03em]">Comida o cena</h2>
            <p className="mt-2 text-sm leading-6 text-[#5E594F]">
              {date ? formatDay(date) : "Elige un día."} La comida reúne las horas de antes de las 17:00. La cena, a partir de esa hora.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <ShiftButton
                label="Comida"
                detail={`${lunch.length} ${lunch.length === 1 ? "hora" : "horas"}`}
                selected={shift === "comida"}
                disabled={lunch.length === 0}
                onClick={() => chooseShift("comida")}
              />
              <ShiftButton
                label="Cena"
                detail={`${dinner.length} ${dinner.length === 1 ? "hora" : "horas"}`}
                selected={shift === "cena"}
                disabled={dinner.length === 0}
                onClick={() => chooseShift("cena")}
              />
            </div>
            {shift ? (
              <div className="mt-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#A67C52]">
                  Hora
                </p>
                {visibleSlots.length === 0 ? (
                  <p className="mt-3 text-sm text-[#5E594F]">{copy.emptyTimesHint}</p>
                ) : (
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {visibleSlots.map((item) => {
                      const selected = slot?.startAt === item.startAt;
                      return (
                        <button
                          key={item.startAt}
                          type="button"
                          onClick={() => setSlot(item)}
                          className={
                            selected
                              ? "rounded-xl bg-[#4A5D46] px-3 py-3 text-sm font-medium text-[#F7F4EE]"
                              : "rounded-xl border border-[#1C1B18]/10 bg-white/80 px-3 py-3 text-sm hover:border-[#4A5D46]"
                          }
                        >
                          {formatClock(item.startTime)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : null}
            <div className="mt-8 flex gap-3">
              <button type="button" className="text-sm text-[#5E594F] underline-offset-4 hover:underline" onClick={() => setStep("date")}>
                Volver
              </button>
              <button
                type="button"
                disabled={!slot}
                className="inline-flex h-12 items-center rounded-full bg-[#4A5D46] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F4EE] hover:bg-[#3C4C39] disabled:opacity-40"
                onClick={() => setStep("zone")}
              >
                Continuar
              </button>
            </div>
          </section>
        ) : null}

        {step === "zone" ? (
          <section className="mt-10">
            <h2 className="font-serif text-3xl tracking-[-0.03em]">Sala o terraza</h2>
            <p className="mt-2 text-sm leading-6 text-[#5E594F]">
              La sala confirma la zona al llegar, según el tiempo y el servicio.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <ShiftButton
                label="Sala"
                detail="Junto a la ventana"
                selected={zone === "sala"}
                onClick={() => setZone("sala")}
              />
              <ShiftButton
                label="Terraza"
                detail="Si el tiempo acompaña"
                selected={zone === "terraza"}
                onClick={() => setZone("terraza")}
              />
            </div>
            <div className="mt-8 flex gap-3">
              <button type="button" className="text-sm text-[#5E594F] underline-offset-4 hover:underline" onClick={() => setStep("shift")}>
                Volver
              </button>
              <button
                type="button"
                disabled={!zone}
                className="inline-flex h-12 items-center rounded-full bg-[#4A5D46] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F4EE] hover:bg-[#3C4C39] disabled:opacity-40"
                onClick={() => setStep("contact")}
              >
                Continuar
              </button>
            </div>
          </section>
        ) : null}

        {step === "contact" ? (
          <form className="mt-10" onSubmit={(event) => void createBooking(event)}>
            <h2 className="font-serif text-3xl tracking-[-0.03em]">A nombre de quién</h2>
            <p className="mt-2 text-sm leading-6 text-[#5E594F]">{copy.contactHint}</p>
            <dl className="mt-6 grid gap-2 rounded-2xl bg-[#EFEAE0] px-4 py-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#A67C52]">Comensales</dt>
                <dd>{party}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#A67C52]">Fecha</dt>
                <dd className="capitalize">{date ? formatDay(date) : "—"}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#A67C52]">Turno</dt>
                <dd>
                  {shift === "comida" ? "Comida" : shift === "cena" ? "Cena" : "—"}
                  {slot ? ` · ${formatClock(slot.startTime)}` : ""}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#A67C52]">Zona</dt>
                <dd>{zone === "sala" ? "Sala" : zone === "terraza" ? "Terraza" : "—"}</dd>
              </div>
            </dl>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field label={copy.firstNameLabel} value={firstName} onChange={setFirstName} autoComplete="given-name" required />
              <Field label={copy.lastNameLabel} value={lastName} onChange={setLastName} autoComplete="family-name" />
              <Field label={copy.emailLabel} value={email} onChange={setEmail} type="email" autoComplete="email" />
              <Field label={copy.phoneLabel} value={phone} onChange={setPhone} type="tel" autoComplete="tel" />
            </div>
            <label className="mt-4 block text-sm">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#5E594F]">
                {copy.notesLabel}
              </span>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder={copy.notesPlaceholder}
                rows={3}
                className="mt-2 w-full rounded-2xl border border-[#1C1B18]/12 bg-white px-4 py-3 text-sm outline-none focus:border-[#4A5D46]"
              />
            </label>
            <div className="mt-8 flex gap-3">
              <button type="button" className="text-sm text-[#5E594F] underline-offset-4 hover:underline" onClick={() => setStep("zone")}>
                Volver
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 items-center rounded-full bg-[#4A5D46] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F4EE] hover:bg-[#3C4C39] disabled:opacity-40"
              >
                {submitting ? copy.submitting : copy.submit}
              </button>
            </div>
          </form>
        ) : null}

        {step === "success" && result ? (
          <section className="mt-10 rounded-[1.6rem] border border-[#4A5D46]/20 bg-white/70 p-6 sm:p-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#4A5D46]">
              {copy.successEyebrow}
            </p>
            <h2 className="mt-3 font-serif text-4xl tracking-[-0.03em]">{copy.successTitle}</h2>
            <p className="mt-3 text-sm leading-6 text-[#5E594F]">
              {result.message || copy.successFallback}
            </p>
            <dl className="mt-6 space-y-3 text-sm">
              <Row label="Comensales" value={String(party)} />
              <Row label="Turno" value={shift === "cena" ? "Cena" : "Comida"} />
              <Row label="Zona" value={zone === "terraza" ? "Terraza" : "Sala"} />
              <Row label={copy.successDateTime} value={formatWhen(result.startAt)} />
              <Row label={copy.successReference} value={`${copy.appointmentRef}${result.appointmentId}`} />
              <Row
                label={copy.successStatus}
                value={copy.statuses[result.status as keyof typeof copy.statuses] ?? result.status}
              />
            </dl>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href={manageHref}
                className="inline-flex h-12 items-center justify-center rounded-full bg-[#4A5D46] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F4EE]"
              >
                {copy.manageCta}
              </a>
              <Link href="/" className="inline-flex h-12 items-center justify-center text-sm text-[#5E594F] underline-offset-4 hover:underline">
                Volver a Salvia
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
          ? "rounded-[1.4rem] border border-[#4A5D46] bg-[#4A5D46] px-5 py-5 text-left text-[#F7F4EE]"
          : "rounded-[1.4rem] border border-[#1C1B18]/10 bg-white/75 px-5 py-5 text-left hover:border-[#4A5D46] disabled:opacity-40"
      }
    >
      <span className="block font-serif text-2xl tracking-[-0.03em]">{label}</span>
      <span className={`mt-1 block text-sm ${selected ? "text-[#EFEAE0]" : "text-[#5E594F]"}`}>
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
      <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#5E594F]">
        {label}
      </span>
      <input
        id={id}
        type={type}
        value={value}
        required={required}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-12 w-full rounded-2xl border border-[#1C1B18]/12 bg-white px-4 text-sm outline-none focus:border-[#4A5D46]"
      />
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-[#1C1B18]/10 pb-2">
      <dt className="text-[#5E594F]">{label}</dt>
      <dd className="text-right capitalize">{value}</dd>
    </div>
  );
}
