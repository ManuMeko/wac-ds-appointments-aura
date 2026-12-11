"use client";

import { useMemo, useState } from "react";

import {
  salviaMenu,
  type SalviaMenuCategory,
  type SalviaMenuItem,
  type SalviaMenuTag,
} from "@/data/salvia";

const ALL = "toda";

type DietFilter = "todos" | SalviaMenuTag;

const DIET_FILTERS: { id: DietFilter; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "Vegano", label: "Vegano" },
  { id: "Sin gluten", label: "Sin gluten" },
];

const HIGHLIGHTS: Record<string, "Favorito" | "De temporada"> = {
  "tostada-tomate": "Favorito",
  filtro: "De temporada",
  burrata: "Favorito",
  hinojo: "De temporada",
  lubina: "Favorito",
  berenjena: "De temporada",
  "tarta-queso": "Favorito",
  fruta: "De temporada",
  "vino-casa": "Favorito",
  zumo: "De temporada",
};

function matchesDiet(item: SalviaMenuItem, diet: DietFilter) {
  if (diet === "todos") return true;
  return item.tags?.includes(diet) ?? false;
}

export function SalviaMenu() {
  const [active, setActive] = useState(salviaMenu[0]?.id ?? ALL);
  const [diet, setDiet] = useState<DietFilter>("todos");

  const categories = useMemo(() => {
    const source =
      active === ALL
        ? salviaMenu
        : salviaMenu.filter((category) => category.id === active);

    return source
      .map((category) => ({
        ...category,
        items: category.items.filter((item) => matchesDiet(item, diet)),
      }))
      .filter((category) => category.items.length > 0);
  }, [active, diet]);

  return (
    <section
      id="carta"
      className="salvia-sheet relative z-[2] -mt-10 rounded-t-[2.25rem] bg-[#F7F4EE] text-[#1C1B18] shadow-[0_-36px_90px_rgba(12,11,10,0.42)] md:rounded-t-[3rem]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 pt-12 pb-14 sm:px-8 lg:px-12 lg:pt-16 lg:pb-16 xl:px-16">
        <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#A67C52]">
              La carta
            </p>
            <h2 className="mt-4 text-balance font-serif text-[clamp(2.55rem,5.6vw,4.35rem)] leading-[1.02] font-medium tracking-[-0.035em]">
              Lo que hay en la mesa.
            </h2>
          </div>
          <p className="max-w-[36rem] text-base leading-7 text-[#5E594F] lg:col-span-5 lg:pb-1">
            Desayuno, mediodía y noche. Los precios son de carta. La reserva
            guarda la mesa; el pedido se hace al sentarse. Las marcas de
            alérgeno, vegano y sin gluten van junto al plato, sin apartarlo.
          </p>
        </div>

        <div className="mt-12 flex flex-col gap-4">
          <div
            className="flex gap-1.5 overflow-x-auto rounded-full border border-[#1C1B18]/10 bg-[#EFEAE0]/80 p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tablist"
            aria-label="Categorías de la carta"
          >
            {salviaMenu.map((category) => (
              <MenuTab
                key={category.id}
                id={category.id}
                label={category.label}
                selected={active === category.id}
                onSelect={setActive}
              />
            ))}
            <MenuTab
              id={ALL}
              label="Toda la carta"
              selected={active === ALL}
              onSelect={setActive}
            />
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filtros dietéticos"
          >
            {DIET_FILTERS.map((filter) => {
              const selected = diet === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setDiet(filter.id)}
                  className={
                    selected
                      ? "rounded-full bg-[#1C1B18] px-3.5 py-1.5 text-[11px] font-medium tracking-[0.08em] text-[#F7F4EE] shadow-[0_8px_20px_rgba(28,27,24,0.16)]"
                      : "rounded-full border border-[#1C1B18]/15 bg-[#FBF9F4] px-3.5 py-1.5 text-[11px] font-medium tracking-[0.08em] text-[#5E594F] transition-colors duration-200 hover:border-[#A67C52]/50 hover:text-[#1C1B18]"
                  }
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          key={`${active}-${diet}`}
          className="salvia-menu-in mt-10 space-y-14"
          role="tabpanel"
          id={`carta-panel-${active}`}
          aria-labelledby={`carta-tab-${active}`}
        >
          {categories.length === 0 ? (
            <p className="py-16 text-center text-sm leading-6 text-[#5E594F]">
              Ningún plato de esta selección lleva ese filtro.
            </p>
          ) : (
            categories.map((category) => (
              <MenuGroup key={category.id} category={category} />
            ))
          )}
        </div>
      </div>
    </section>
  );
}

function MenuTab({
  id,
  label,
  selected,
  onSelect,
}: {
  id: string;
  label: string;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      id={`carta-tab-${id}`}
      aria-selected={selected}
      aria-controls={`carta-panel-${id}`}
      onClick={() => onSelect(id)}
      className={
        selected
          ? "shrink-0 rounded-full bg-[#4A5D46] px-4 py-2 text-[12px] font-medium tracking-[0.04em] text-[#F7F4EE] shadow-[0_8px_22px_rgba(74,93,70,0.38),inset_0_1px_0_rgba(255,255,255,0.28)] sm:px-5"
          : "shrink-0 rounded-full px-4 py-2 text-[12px] font-medium tracking-[0.04em] text-[#1C1B18]/75 transition-colors duration-200 hover:text-[#4A5D46] sm:px-5"
      }
    >
      {label}
    </button>
  );
}

function MenuGroup({ category }: { category: SalviaMenuCategory }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 border-b border-[#1C1B18]/10 pb-3">
        <h3 className="font-serif text-2xl tracking-[-0.03em] sm:text-3xl">
          {category.label}
        </h3>
        <p className="text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
          {category.items.length} {category.items.length === 1 ? "plato" : "platos"}
        </p>
      </div>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-5">
        {category.items.map((item) => (
          <DishCard key={item.id} item={item} highlight={HIGHLIGHTS[item.id]} />
        ))}
      </ul>
    </div>
  );
}

function DishCard({
  item,
  highlight,
}: {
  item: SalviaMenuItem;
  highlight?: "Favorito" | "De temporada";
}) {
  return (
    <li className="group relative flex min-h-[12.5rem] flex-col overflow-hidden rounded-[1.35rem] border border-[#1C1B18]/10 bg-[#FBF9F4]/88 p-5 shadow-[0_12px_32px_rgba(28,27,24,0.05)] backdrop-blur-sm transition duration-500 hover:-translate-y-1 hover:border-[#C69C6D]/50 hover:shadow-[0_22px_48px_rgba(74,93,70,0.14),0_0_0_1px_rgba(198,156,109,0.28),0_0_36px_rgba(166,124,82,0.16)] sm:p-6">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_70%_at_100%_0%,rgba(198,156,109,0.2),transparent_58%),radial-gradient(70%_55%_at_0%_100%,rgba(74,93,70,0.12),transparent_60%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          {highlight ? (
            <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#A67C52]">
              {highlight}
            </p>
          ) : null}
          <p className="font-serif text-[1.35rem] leading-tight tracking-[-0.03em]">
            {item.name}
          </p>
        </div>
        <p className="shrink-0 font-serif text-[1.65rem] leading-none tracking-[-0.04em] text-[#1C1B18]">
          {item.price}
        </p>
      </div>
      <p className="relative mt-3 max-w-[36rem] text-sm leading-6 text-[#5E594F]">
        {item.description}
      </p>
      <div className="relative mt-auto flex flex-wrap gap-1.5 pt-5">
        {item.tags?.map((tag) => (
          <span
            key={tag}
            className={
              tag === "Vegano"
                ? "rounded-full bg-[#E3EBDF] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#2F4330]"
                : "rounded-full bg-[#F3E7D8] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#7A542C]"
            }
          >
            {tag}
          </span>
        ))}
        {item.allergens?.map((allergen) => (
          <span
            key={allergen}
            className="rounded-full border border-[#1C1B18]/15 bg-white/70 px-2.5 py-1 text-[10px] font-medium tracking-[0.06em] text-[#5E594F]"
          >
            {allergen}
          </span>
        ))}
      </div>
    </li>
  );
}
