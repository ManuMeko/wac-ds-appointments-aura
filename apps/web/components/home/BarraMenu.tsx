"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

import {
  barraAllergens,
  barraMenu,
  type BarraCategory,
  type BarraDish,
} from "@/data/barra";

const ALL = "toda";

export function BarraMenu() {
  const [active, setActive] = useState(barraMenu[0]?.id ?? ALL);

  const categories = useMemo(() => {
    if (active === ALL) return barraMenu;
    return barraMenu.filter((category) => category.id === active);
  }, [active]);

  return (
    <section
      id="carta"
      className="barra-sheet relative z-[2] -mt-10 rounded-t-[2.25rem] bg-[#F3E7D3] text-[#1A140F] shadow-[0_-36px_90px_rgba(10,22,18,0.42)] md:rounded-t-[3rem]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 pt-12 pb-14 sm:px-8 lg:px-12 lg:pt-16 lg:pb-16 xl:px-16">
        <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#A68445]">
              La carta
            </p>
            <h2 className="mt-4 text-balance font-serif text-[clamp(2.55rem,5.6vw,4.35rem)] leading-[1.02] font-medium tracking-[-0.035em]">
              Lo que hay en la barra.
            </h2>
          </div>
          <p className="max-w-[36rem] text-base leading-7 text-[#5E5348] lg:col-span-5 lg:pb-1">
            Tapas, menú del día, cañas y postres. Los precios son de carta. La
            reserva guarda la mesa; el pedido se hace al sentarse.
          </p>
        </div>

        <div
          className="mt-12 flex gap-1.5 overflow-x-auto rounded-full border border-[#1A140F]/10 bg-[#EFE4D2]/80 p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Categorías de la carta"
        >
          {barraMenu.map((category) => (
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
          key={active}
          className="barra-menu-in mt-10 space-y-14"
          role="tabpanel"
          id={`carta-panel-${active}`}
          aria-labelledby={`carta-tab-${active}`}
        >
          {categories.map((category) => (
            <MenuGroup key={category.id} category={category} />
          ))}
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
          ? "shrink-0 rounded-full bg-[#1B4336] px-4 py-2 text-[12px] font-medium tracking-[0.04em] text-[#F7F1E6] shadow-[0_8px_22px_rgba(27,67,54,0.38),inset_0_1px_0_rgba(255,255,255,0.22)] sm:px-5"
          : "shrink-0 rounded-full px-4 py-2 text-[12px] font-medium tracking-[0.04em] text-[#1A140F]/75 transition-colors duration-200 hover:text-[#1B4336] sm:px-5"
      }
    >
      {label}
    </button>
  );
}

function MenuGroup({ category }: { category: BarraCategory }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 border-b border-[#1A140F]/10 pb-3">
        <h3 className="font-serif text-2xl tracking-[-0.03em] sm:text-3xl">
          {category.label}
        </h3>
        <p className="text-[11px] uppercase tracking-[0.16em] text-[#8A7B6C]">
          {category.dishes.length}{" "}
          {category.dishes.length === 1 ? "plato" : "platos"}
        </p>
      </div>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-5">
        {category.dishes.map((item) => (
          <DishCard key={`${category.id}-${item.id}`} item={item} />
        ))}
      </ul>
    </div>
  );
}

function DishCard({ item }: { item: BarraDish }) {
  return (
    <li className="group relative flex min-h-[12.5rem] overflow-hidden rounded-[1.35rem] border border-[#1A140F]/10 bg-[#FBF6EE]/90 shadow-[0_12px_32px_rgba(26,20,15,0.05)] transition duration-500 hover:-translate-y-1 hover:border-[#C6A15A]/55 hover:shadow-[0_22px_48px_rgba(27,67,54,0.14)]">
      <div className="relative hidden w-[7.5rem] shrink-0 sm:block">
        <Image
          src={item.image}
          alt=""
          fill
          quality={75}
          sizes="120px"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
      </div>
      <div className="relative flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <p className="font-serif text-[1.35rem] leading-tight tracking-[-0.03em]">
            {item.name}
          </p>
          <p className="shrink-0 font-serif text-[1.45rem] leading-none tracking-[-0.04em] text-[#1B4336]">
            {item.price}
          </p>
        </div>
        <p className="mt-3 max-w-[36rem] text-sm leading-6 text-[#5E5348]">
          {item.description}
        </p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
          {item.allergens.map((allergen) => (
            <span
              key={allergen}
              className="rounded-full border border-[#1A140F]/12 bg-white/70 px-2.5 py-1 text-[10px] font-medium tracking-[0.06em] text-[#5E5348]"
            >
              {barraAllergens[allergen]}
            </span>
          ))}
        </div>
      </div>
    </li>
  );
}
