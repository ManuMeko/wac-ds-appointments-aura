"use client";

import { useMemo, useState } from "react";

import { business } from "@/config/business";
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
      <div className="mx-auto w-full max-w-[1440px] px-5 pt-12 pb-16 sm:px-8 lg:px-12 lg:pt-16 lg:pb-20 xl:px-16">
        <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#A67C52]">
              {business.servicesIntro.eyebrow}
            </p>
            <h2 className="mt-4 text-balance font-serif text-[clamp(2.55rem,5.6vw,4.35rem)] leading-[1.02] font-medium tracking-[-0.035em]">
              {business.servicesIntro.title}
            </h2>
          </div>
          <p className="max-w-[36rem] text-base leading-7 text-[#5E594F] lg:col-span-5 lg:pb-1">
            {business.servicesIntro.description}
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

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtros de dieta">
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
                      ? "rounded-full bg-[#1C1B18] px-3.5 py-1.5 text-[11px] font-medium tracking-[0.08em] text-[#F7F4EE]"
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

        <a
          href={business.servicesIntro.cta.href}
          className="mt-12 inline-flex h-12 items-center justify-center rounded-full bg-[#4A5D46] px-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F4EE] transition duration-300 hover:bg-[#3C4C39]"
        >
          {business.servicesIntro.cta.label}
        </a>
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
          ? "shrink-0 rounded-full bg-[#4A5D46] px-4 py-2 text-[12px] font-medium tracking-[0.04em] text-[#F7F4EE] sm:px-5"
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
          <DishCard key={item.id} item={item} />
        ))}
      </ul>
    </div>
  );
}

function DishCard({ item }: { item: SalviaMenuItem }) {
  return (
    <li className="flex h-fit flex-col self-start rounded-[1.35rem] border border-[#1C1B18]/10 bg-[#FBF9F4] p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[#C69C6D]/55 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          {item.highlight ? (
            <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#A67C52]">
              {item.highlight}
            </p>
          ) : null}
          <p className="font-serif text-[1.35rem] leading-tight tracking-[-0.03em]">
            {item.name}
          </p>
        </div>
        <p className="shrink-0 font-serif text-[1.55rem] leading-none tracking-[-0.04em]">
          {item.price}
        </p>
      </div>
      <p className="mt-3 max-w-[36rem] text-sm leading-6 text-[#5E594F]">
        {item.description}
      </p>
      {item.tags && item.tags.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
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
        </div>
      ) : null}
    </li>
  );
}
