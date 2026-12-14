"use client";

import { useState, type FormEvent } from "react";

import { business } from "@/config/business";

type RequestDraft = {
  name: string;
  phone: string;
  guests: string;
  shift: string;
  notes: string;
};

const EMPTY: RequestDraft = {
  name: "",
  phone: "",
  guests: "2",
  shift: "Comida",
  notes: "",
};

export function SalviaTableForm() {
  const [draft, setDraft] = useState<RequestDraft>(EMPTY);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<RequestDraft | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim();
    const phone = draft.phone.trim();

    if (!name || !phone) {
      setError("Nombre y teléfono bastan para pedir la mesa.");
      setSent(null);
      return;
    }

    setError("");
    setSent({ ...draft, name, phone, notes: draft.notes.trim() });
  }

  if (sent) {
    const guests =
      sent.guests === "1" ? "1 persona" : `${sent.guests} personas`;
    const message = [
      `Hola, soy ${sent.name}.`,
      `Teléfono: ${sent.phone}.`,
      `Quiero mesa para ${guests}, turno de ${sent.shift.toLowerCase()}.`,
      sent.notes ? `Notas: ${sent.notes}.` : "",
    ]
      .filter(Boolean)
      .join(" ");
    const whatsappHref = `https://wa.me/${business.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;

    return (
      <div className="mt-10 rounded-[1.35rem] border border-[#1C1B18]/10 bg-[#FBF9F4] p-6 sm:p-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
          Mesa anotada
        </p>
        <p className="mt-3 font-serif text-3xl leading-tight tracking-[-0.03em] text-[#1C1B18]">
          {sent.name}, mesa para {sent.guests}.
        </p>
        <p className="mt-4 max-w-[36rem] text-sm leading-7 text-[#5E594F]">
          Turno de {sent.shift.toLowerCase()}. Te confirmamos por teléfono o
          WhatsApp en menos de 2 horas.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center rounded-full bg-[#4A5D46] px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F7F4EE] transition duration-300 hover:bg-[#3C4C39]"
          >
            Enviar por WhatsApp
          </a>
          <a
            href={`tel:${business.contact.phoneHref}`}
            className="inline-flex h-12 items-center justify-center rounded-full border border-[#1C1B18]/15 px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1C1B18] transition duration-300 hover:border-[#A67C52]"
          >
            Llamar a la sala
          </a>
        </div>
        <button
          type="button"
          onClick={() => {
            setSent(null);
            setDraft(EMPTY);
          }}
          className="mt-5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#5E594F] underline-offset-4 hover:text-[#1C1B18] hover:underline"
        >
          Pedir otra mesa
        </button>
      </div>
    );
  }

  return (
    <form
      id="pedir-mesa"
      onSubmit={onSubmit}
      noValidate
      className="mt-10 rounded-[1.35rem] border border-[#1C1B18]/10 bg-[#FBF9F4] p-6 sm:p-7"
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
        Petición de mesa
      </p>
      <p className="mt-3 text-sm leading-6 text-[#5E594F]">
        Déjanos tus datos y te confirmamos la mesa enseguida.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#5E594F]">
          Nombre
          <input
            name="name"
            value={draft.name}
            onChange={(event) =>
              setDraft((current) => ({ ...current, name: event.target.value }))
            }
            autoComplete="name"
            required
            className="mt-2 h-12 w-full rounded-2xl border border-[#1C1B18]/12 bg-white px-4 text-sm font-normal tracking-normal text-[#1C1B18] outline-none transition focus:border-[#4A5D46]"
          />
        </label>
        <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#5E594F]">
          Teléfono
          <input
            name="phone"
            value={draft.phone}
            onChange={(event) =>
              setDraft((current) => ({ ...current, phone: event.target.value }))
            }
            autoComplete="tel"
            inputMode="tel"
            required
            className="mt-2 h-12 w-full rounded-2xl border border-[#1C1B18]/12 bg-white px-4 text-sm font-normal tracking-normal text-[#1C1B18] outline-none transition focus:border-[#4A5D46]"
          />
        </label>
        <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#5E594F]">
          Comensales
          <select
            name="guests"
            value={draft.guests}
            onChange={(event) =>
              setDraft((current) => ({ ...current, guests: event.target.value }))
            }
            className="mt-2 h-12 w-full rounded-2xl border border-[#1C1B18]/12 bg-white px-4 text-sm font-normal tracking-normal text-[#1C1B18] outline-none transition focus:border-[#4A5D46]"
          >
            {["1", "2", "3", "4", "5", "6", "7", "8"].map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#5E594F]">
          Turno
          <select
            name="shift"
            value={draft.shift}
            onChange={(event) =>
              setDraft((current) => ({ ...current, shift: event.target.value }))
            }
            className="mt-2 h-12 w-full rounded-2xl border border-[#1C1B18]/12 bg-white px-4 text-sm font-normal tracking-normal text-[#1C1B18] outline-none transition focus:border-[#4A5D46]"
          >
            <option>Desayuno</option>
            <option>Comida</option>
            <option>Cena</option>
          </select>
        </label>
      </div>

      <label className="mt-4 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#5E594F]">
        Notas para la sala
        <textarea
          name="notes"
          value={draft.notes}
          onChange={(event) =>
            setDraft((current) => ({ ...current, notes: event.target.value }))
          }
          rows={3}
          placeholder="Opcional. Una celebración, una alergia o terraza."
          className="mt-2 w-full resize-y rounded-2xl border border-[#1C1B18]/12 bg-white px-4 py-3 text-sm font-normal tracking-normal text-[#1C1B18] outline-none transition placeholder:text-[#8A8378] focus:border-[#4A5D46]"
        />
      </label>

      {error ? (
        <p className="mt-4 text-sm text-[#7A542C]" role="alert">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-[#4A5D46] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F4EE] transition duration-300 hover:bg-[#3C4C39]"
      >
        Pedir mesa
      </button>
    </form>
  );
}
