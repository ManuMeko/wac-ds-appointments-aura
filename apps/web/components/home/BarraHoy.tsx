"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { barraHoy, barraMenuDia } from "@/data/barra";

function madridMinutes(now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const minute = Number(
    parts.find((part) => part.type === "minute")?.value ?? "0",
  );
  return hour * 60 + minute;
}

function isOpenNow(now: Date) {
  const minutes = madridMinutes(now);
  return minutes >= 12 * 60 || minutes < 30;
}

export function BarraHoy() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const open = now ? isOpenNow(now) : true;
  const clock = now
    ? new Intl.DateTimeFormat("es-ES", {
        timeZone: "Europe/Madrid",
        hour: "2-digit",
        minute: "2-digit",
      }).format(now)
    : "—";

  return (
    <section
      id="hoy"
      className="barra-sheet relative z-[3] -mt-10 rounded-t-[2.25rem] bg-[#10261F] text-[#F7F1E6] shadow-[0_-36px_90px_rgba(10,22,18,0.36)] md:rounded-t-[3rem]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 pt-14 pb-16 sm:px-8 lg:px-12 lg:pt-20 lg:pb-20 xl:px-16">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#E4C98A]">
              {barraHoy.label}
            </p>
            <h2 className="mt-4 max-w-[14ch] text-balance font-serif text-[clamp(2.55rem,5vw,4.25rem)] leading-[1.02] tracking-[-0.035em]">
              La pizarra de hoy.
            </h2>
          </div>
          <p className="max-w-[34rem] text-base leading-7 text-[#F3E7D3]/80 lg:col-span-5">
            Horario en vivo, caña y tapa, menú del día y el partido. Lo que el
            bar escribe cada mañana.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          <article className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6 backdrop-blur-md">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#E4C98A]">
              Horario
            </p>
            <p className="mt-4 font-serif text-4xl tracking-[-0.04em]">
              {barraHoy.hours}
            </p>
            <p className="mt-3 text-sm leading-6 text-[#F3E7D3]/80">
              {open ? "Abierto ahora" : "Cerrado ahora"} · {clock} en Madrid
            </p>
            <p className="mt-2 text-sm leading-6 text-[#F3E7D3]/70">
              {barraHoy.hoursNote} {barraHoy.kitchen}.
            </p>
          </article>

          <article className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/5">
            <div className="relative h-40">
              <Image
                src={barraHoy.tapa.image}
                alt={barraHoy.tapa.name}
                fill
                quality={90}
                sizes="(min-width: 1024px) 30vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="p-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#E4C98A]">
                Caña + tapa
              </p>
              <h3 className="mt-3 font-serif text-3xl tracking-[-0.03em]">
                {barraHoy.tapa.name}
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#F3E7D3]/80">
                {barraHoy.tapa.description}
              </p>
              <p className="mt-4 text-sm text-[#E4C98A]">
                Caña 2,50 € · Tapa {barraHoy.tapa.price}
              </p>
            </div>
          </article>

          <article className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6 backdrop-blur-md">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#E4C98A]">
              {barraHoy.match.competition}
            </p>
            <h3 className="mt-4 font-serif text-3xl tracking-[-0.03em]">
              {barraHoy.match.home}
              <span className="block text-[#E4C98A]">vs {barraHoy.match.away}</span>
            </h3>
            <p className="mt-4 text-sm leading-6 text-[#F3E7D3]/80">
              {barraHoy.match.kickoff} · {barraHoy.match.channel}
            </p>
            <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.2em] text-[#E4C98A]">
              {barraMenuDia.label}
            </p>
            <p className="mt-2 text-sm leading-6 text-[#F3E7D3]/80">
              {barraMenuDia.primero}. {barraMenuDia.segundo}. {barraMenuDia.price}
            </p>
            <a
              href="/reservar"
              className="mt-6 inline-flex h-11 items-center rounded-full bg-[#C6A15A] px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#10261F] transition hover:bg-[#E4C98A]"
            >
              Reservar mesa
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
