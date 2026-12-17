import { business } from "@/config/business";
import { barraHoy } from "@/data/barra";

export function BarraHoy() {
  const { match, tapa } = barraHoy;

  return (
    <section
      id="hoy"
      className="bg-[#10281F] px-5 py-16 text-[#F7F1E6] sm:px-8 sm:py-20 lg:px-12 lg:py-24 xl:px-16"
      aria-labelledby="hoy-title"
    >
      <div className="mx-auto w-full max-w-[1440px]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E4C98A]">
          La pizarra
        </p>
        <h2
          id="hoy-title"
          className="mt-3 max-w-[12ch] font-serif text-4xl leading-[0.95] tracking-[-0.03em] sm:text-6xl"
        >
          {barraHoy.label}
        </h2>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          <article className="rounded-[1.4rem] border border-[#E4C98A]/25 bg-[#17382C] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E4C98A]">
              Horario de hoy
            </p>
            <p className="mt-4 font-serif text-4xl leading-none tracking-[-0.03em]">
              {barraHoy.hours}
            </p>
            <p className="mt-4 text-sm leading-6 text-[#F7F1E6]/85">
              {barraHoy.hoursNote}
            </p>
            <p className="mt-2 text-sm leading-6 text-[#F7F1E6]/85">
              {barraHoy.kitchen}
            </p>
            <dl className="mt-6 space-y-2 border-t border-white/10 pt-5">
              {business.openingHours.map((row) => (
                <div key={row.days} className="flex items-baseline justify-between gap-4 text-sm">
                  <dt className="text-[#F7F1E6]/70">{row.days}</dt>
                  <dd className="font-medium text-[#F7F1E6]">{row.hours}</dd>
                </div>
              ))}
            </dl>
          </article>

          <article className="rounded-[1.4rem] border border-[#E4C98A]/25 bg-[#F3E7D3] p-6 text-[#1A140F]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8C6A2E]">
              Tapa del día
            </p>
            <h3 className="mt-4 font-serif text-4xl leading-[0.95] tracking-[-0.03em]">
              {tapa.name}
            </h3>
            <p className="mt-4 text-sm leading-6 text-[#4A4038]">{tapa.description}</p>
            <p className="mt-6 font-serif text-3xl italic text-[#1B4336]">{tapa.price}</p>
          </article>

          <article className="rounded-[1.4rem] border border-[#E4C98A]/25 bg-[#1A140F] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E4C98A]">
              En la tele
            </p>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F7F1E6]/70">
              {match.competition}
            </p>
            <h3 className="mt-3 font-serif text-4xl leading-[0.95] tracking-[-0.03em]">
              {match.home}
              <span className="mt-1 block text-[0.62em] font-normal italic text-[#E4C98A]">
                {match.away}
              </span>
            </h3>
            <p className="mt-6 text-sm leading-6 text-[#F7F1E6]/85">
              {match.kickoff} · {match.channel}
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
