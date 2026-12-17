import { business } from "@/config/business";
import { barraMenuDia } from "@/data/barra";

const courses = [
  { key: "primero", label: "Primero", value: barraMenuDia.primero },
  { key: "segundo", label: "Segundo", value: barraMenuDia.segundo },
  { key: "postre", label: "Postre", value: barraMenuDia.postre },
  { key: "bebida", label: "Bebida", value: barraMenuDia.bebida },
] as const;

function MenuFoldIcon() {
  return (
    <svg className="barra-menu-fold-chevron" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M5 7.5 10 12.5 15 7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BarraMenuDiaCarta() {
  return (
    <details className="barra-menu-fold">
      <summary>
        <span className="barra-menu-fold-lead">
          <span>{barraMenuDia.label}</span>
          <span aria-hidden="true">·</span>
          <span className="barra-menu-fold-price">{barraMenuDia.price}</span>
        </span>
        <span className="barra-menu-fold-tease">
          {barraMenuDia.primero}
          <span aria-hidden="true"> · </span>
          {barraMenuDia.segundo}
        </span>
        <MenuFoldIcon />
      </summary>
      <div className="barra-menu-fold-body">
        <p className="barra-menu-fold-service">{barraMenuDia.service}</p>
        <dl className="barra-menu-fold-courses">
          {courses.map((course) => (
            <div key={course.key}>
              <dt>{course.label}</dt>
              <dd>{course.value}</dd>
            </div>
          ))}
        </dl>
        <p className="barra-menu-fold-note">{barraMenuDia.note}</p>
      </div>
    </details>
  );
}

export function BarraMenuDia({
  placement = "home",
}: {
  placement?: "home" | "carta";
}) {
  if (placement === "carta") return <BarraMenuDiaCarta />;

  return (
    <section
      id="menu-del-dia"
      className="bg-(--canvas) px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24 xl:px-16"
      aria-labelledby="menu-dia-home"
    >
      <div className="mx-auto w-full max-w-[1440px]">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8C6A2E]">
              {barraMenuDia.service}
            </p>
            <h2
              id="menu-dia-home"
              className="mt-3 font-serif text-4xl leading-[0.95] tracking-[-0.03em] text-(--ink) sm:text-5xl"
            >
              {barraMenuDia.label}
            </h2>
          </div>
          <a
            href="/carta"
            className="barra-on-dark inline-flex h-11 items-center justify-center rounded-full bg-[#1B4336] px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F7F1E6] transition duration-300 hover:bg-[#14362B]"
          >
            Ver la carta
          </a>
        </div>

        <div className="barra-board overflow-hidden rounded-[1.6rem] border border-[#C6A15A]/50 bg-[#1B4336] text-[#F7F1E6] shadow-[0_24px_60px_rgba(27,20,12,0.12)]">
          <div className="grid gap-0 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
            <div className="barra-price-well flex flex-col justify-between gap-6 border-b border-[#E4C98A]/25 px-6 py-7 sm:px-8 lg:border-r lg:border-b-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E4C98A]">
                Precio
              </p>
              <p className="barra-menu-price font-serif italic">{barraMenuDia.price}</p>
              <div className="flex flex-col items-start gap-3">
                <p className="barra-order-chip">
                  {business.benefits.find((benefit) => benefit.id === "barra")?.label ??
                    "Se pide al camarero"}
                </p>
                <p className="max-w-[18rem] text-sm leading-6 text-[#F7F1E6]/80">
                  {barraMenuDia.note}
                </p>
              </div>
            </div>
            <dl className="grid sm:grid-cols-2">
              {courses.map((course) => (
                <div key={course.key} className="barra-course">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E4C98A]">
                    {course.label}
                  </dt>
                  <dd className="mt-2 font-serif text-2xl leading-tight text-[#F7F1E6]">
                    {course.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
