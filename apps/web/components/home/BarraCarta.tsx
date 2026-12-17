"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { useSearchParams } from "next/navigation";

import { BarraAllergenIcon } from "@/components/home/BarraAllergenIcon";
import { BarraMenuDia } from "@/components/home/BarraMenuDia";
import { BarraPhoto } from "@/components/home/BarraPhoto";
import { usePrefersReducedMotion } from "@/components/sequence/useFrameSequence";
import {
  barraAllergens,
  barraMenu,
  barraWhatsappHref,
  type BarraAllergenId,
  type BarraDish,
} from "@/data/barra";

const ALLERGEN_IDS = Object.keys(barraAllergens) as BarraAllergenId[];

function fold(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function parseBarraMesa(raw: string | null) {
  if (!raw) return null;
  const value = raw.trim();
  if (!/^\d{1,2}$/.test(value)) return null;
  const mesa = Number(value);
  if (mesa < 1 || mesa > 99) return null;
  return mesa;
}

function matchesQuery(dish: BarraDish, query: string) {
  if (!query) return true;
  return fold(`${dish.name} ${dish.description}`).includes(query);
}

function matchesAllergens(dish: BarraDish, hidden: readonly BarraAllergenId[]) {
  return !hidden.some((id) => dish.allergens.includes(id));
}

function useCanScrollMore(ref: RefObject<HTMLDivElement | null>, watch: string) {
  const [more, setMore] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      setMore(el.scrollWidth - el.clientWidth - el.scrollLeft > 12);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [ref, watch]);

  return more;
}

export function BarraCartaQuery() {
  const mesa = parseBarraMesa(useSearchParams().get("mesa"));
  return <BarraCarta mesa={mesa} />;
}

export function BarraCarta({ mesa }: { mesa: number | null }) {
  const reduced = usePrefersReducedMotion();
  const searchId = useId();
  const railRef = useRef<HTMLDivElement>(null);
  const allergenRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const pendingScroll = useRef<string | null>(null);
  const spyLock = useRef(false);
  const syncActive = useRef<() => void>(() => {});
  const [active, setActive] = useState(barraMenu[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [hidden, setHidden] = useState<BarraAllergenId[]>([]);
  const [allergensOpen, setAllergensOpen] = useState(false);
  const [scrollRequest, setScrollRequest] = useState(0);

  const foldedQuery = fold(query.trim());
  const searching = foldedQuery.length > 0;
  const catsMore = useCanScrollMore(railRef, searching ? "search" : "cats");
  const allergensMore = useCanScrollMore(
    allergenRef,
    `${hidden.join(",")}:${allergensOpen ? "open" : "shut"}`,
  );

  const groups = barraMenu
    .map((item) => ({
      ...item,
      dishes: item.dishes.filter(
        (dish) => matchesQuery(dish, foldedQuery) && matchesAllergens(dish, hidden),
      ),
    }))
    .filter((item) => item.dishes.length > 0);

  const total = groups.reduce((sum, item) => sum + item.dishes.length, 0);

  useEffect(() => {
    const header = document.querySelector(".barra-carta-page > header");
    const bar = header?.firstElementChild;
    if (!(header instanceof HTMLElement) || !(bar instanceof HTMLElement)) return;

    const apply = () => {
      const border = Number.parseFloat(getComputedStyle(header).borderBottomWidth) || 0;
      const height = Math.ceil(bar.getBoundingClientRect().height + border);
      document.documentElement.style.setProperty("--barra-header-h", `${height}px`);
    };

    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(bar);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--barra-header-h");
    };
  }, []);

  useEffect(() => {
    const node = stickyRef.current;
    if (!node) return;

    const apply = () => {
      document.documentElement.style.setProperty(
        "--barra-sticky-h",
        `${Math.ceil(node.getBoundingClientRect().height)}px`,
      );
    };

    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(node);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--barra-sticky-h");
    };
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    const chip = document.getElementById(`barra-cat-${active}`);
    if (!rail || !chip || searching) return;
    const left = chip.offsetLeft - rail.clientWidth / 2 + chip.clientWidth / 2;
    rail.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  }, [active, reduced, searching]);

  useEffect(() => {
    const id = pendingScroll.current;
    if (!id || searching) return;
    const node = document.getElementById(`barra-sec-${id}`);
    pendingScroll.current = null;
    if (!node) return;

    spyLock.current = true;
    node.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });

    let timer = 0;
    const release = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        spyLock.current = false;
        window.removeEventListener("scroll", release);
        syncActive.current();
      }, 140);
    };

    window.addEventListener("scroll", release, { passive: true });
    release();
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", release);
      spyLock.current = false;
    };
  }, [scrollRequest, searching, reduced]);

  useEffect(() => {
    if (searching) return;

    const update = () => {
      if (spyLock.current) return;
      const nodes = document.querySelectorAll<HTMLElement>("[data-barra-section]");
      const first = nodes[0];
      if (!first) return;
      const sticky = stickyRef.current;
      const marker = (sticky?.getBoundingClientRect().bottom ?? 200) + 20;
      let current = first.dataset.barraSection ?? "";
      for (const node of nodes) {
        if (node.getBoundingClientRect().top <= marker) {
          current = node.dataset.barraSection ?? current;
        }
      }
      if (!current) return;
      setActive((prev) => (prev === current ? prev : current));
    };

    syncActive.current = update;
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [searching, hidden]);

  function selectCategory(id: string) {
    setActive(id);
    setQuery("");
    pendingScroll.current = id;
    setScrollRequest((current) => current + 1);
  }

  function toggleAllergen(id: BarraAllergenId) {
    setHidden((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  const waiterHref = barraWhatsappHref("waiter", mesa);
  const billHref = barraWhatsappHref("bill", mesa);
  const eagerIds = new Set(
    groups
      .flatMap((group) => group.dishes)
      .slice(0, 2)
      .map((dish) => dish.id),
  );

  return (
    <section aria-labelledby="carta-heading" className="bg-(--canvas)">
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="barra-carta-intro">
          <div className="flex items-center gap-2.5">
            <h1
              id="carta-heading"
              className="font-serif text-[1.85rem] leading-none tracking-[-0.03em] text-[#1A140F]"
            >
              Carta
            </h1>
            {mesa ? <p className="barra-mesa">Mesa {mesa}</p> : null}
          </div>
          <p className="mt-1.5 text-sm leading-5 text-[#5E5348]">
            Pide al camarero o con los botones de abajo
          </p>
        </div>
        <BarraMenuDia placement="carta" />
      </div>

      <div ref={stickyRef} className="barra-sticky">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-2 px-5 py-2 sm:gap-3 sm:px-8 sm:py-3 lg:px-12 xl:px-16">
          <div className="flex items-center gap-2">
            <label htmlFor={searchId} className="sr-only">
              Buscar en la carta
            </label>
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar caña, tortilla, flan…"
              autoComplete="off"
              enterKeyHint="search"
              className="barra-search h-11 min-w-0 flex-1 rounded-full border border-[#D9CBB6] bg-[#FBF6EE] px-4 text-base text-[#1A140F] outline-none placeholder:text-[#8A7B6C]"
            />
            <button
              type="button"
              className={
                allergensOpen || hidden.length > 0
                  ? "barra-allergen-toggle is-on sm:hidden"
                  : "barra-allergen-toggle sm:hidden"
              }
              aria-expanded={allergensOpen}
              aria-controls="barra-allergens"
              onClick={() => setAllergensOpen((open) => !open)}
            >
              <span>Alérgenos</span>
              {hidden.length > 0 ? (
                <span className="barra-allergen-count">{hidden.length}</span>
              ) : null}
            </button>
          </div>

          <nav className="barra-rail" aria-label="Categorías de la carta">
            <div
              ref={railRef}
              className="barra-cats"
              onKeyDown={(event) => {
                const index = barraMenu.findIndex((item) => item.id === active);
                if (index < 0) return;
                let next = index;
                if (event.key === "ArrowRight") next = (index + 1) % barraMenu.length;
                else if (event.key === "ArrowLeft") {
                  next = (index - 1 + barraMenu.length) % barraMenu.length;
                } else if (event.key === "Home") next = 0;
                else if (event.key === "End") next = barraMenu.length - 1;
                else return;
                event.preventDefault();
                const id = barraMenu[next]?.id;
                if (!id) return;
                selectCategory(id);
                document.getElementById(`barra-cat-${id}`)?.focus();
              }}
            >
              {barraMenu.map((item) => {
                const selected = item.id === active && !searching;
                return (
                  <button
                    key={item.id}
                    id={`barra-cat-${item.id}`}
                    type="button"
                    aria-current={selected ? "true" : undefined}
                    tabIndex={item.id === active ? 0 : -1}
                    onClick={() => selectCategory(item.id)}
                    className={selected ? "barra-cat is-on" : "barra-cat"}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            {catsMore ? <span className="barra-rail-fade" aria-hidden="true" /> : null}
          </nav>

          <div
            id="barra-allergens"
            className={allergensOpen ? "barra-rail" : "barra-rail hidden sm:block"}
          >
            <div
              ref={allergenRef}
              className="barra-cats"
              role="group"
              aria-label="Ocultar platos que llevan"
            >
              {ALLERGEN_IDS.map((id) => {
                const pressed = hidden.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => toggleAllergen(id)}
                    className={pressed ? "barra-allergen-chip is-on" : "barra-allergen-chip"}
                  >
                    <BarraAllergenIcon id={id} />
                    <span>{barraAllergens[id]}</span>
                  </button>
                );
              })}
              {hidden.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setHidden([])}
                  className="barra-allergen-chip"
                >
                  Quitar filtros
                </button>
              ) : null}
            </div>
            {allergensMore ? <span className="barra-rail-fade" aria-hidden="true" /> : null}
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-5 py-6 sm:px-8 lg:px-12 xl:px-16">
        <p className="sr-only" aria-live="polite">
          {total === 1 ? "1 plato" : `${total} platos`}
          {searching ? " en toda la carta" : ""}
        </p>

        {searching ? (
          <p className="mb-5 text-sm text-[#5E5348]">
            {total === 1 ? "1 plato" : `${total} platos`} en toda la carta
          </p>
        ) : null}

        {total === 0 ? (
          <div className="rounded-[1.4rem] border border-dashed border-[#D9CBB6] bg-[#FBF6EE] px-6 py-14 text-center">
            <p className="font-serif text-3xl text-[#1A140F]">No hay nada con eso.</p>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#5E5348]">
              Prueba con otra palabra o quita un alérgeno. La carta sigue en la barra.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setHidden([]);
              }}
              className="barra-on-dark mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#1B4336] px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F7F1E6]"
            >
              Ver la carta
            </button>
          </div>
        ) : (
          <div className={searching ? "barra-sheet-in space-y-10" : "space-y-10"}>
            {groups.map((group) => (
              <section
                key={group.id}
                id={`barra-sec-${group.id}`}
                data-barra-section={searching ? undefined : group.id}
                className="barra-section"
                aria-labelledby={`barra-label-${group.id}`}
              >
                <h3
                  id={`barra-label-${group.id}`}
                  className="font-serif text-3xl tracking-[-0.03em] text-[#1A140F]"
                >
                  {group.label}
                </h3>
                <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {group.dishes.map((item) => {
                    const eager = eagerIds.has(item.id);
                    return (
                      <li key={item.id}>
                        <article className="barra-dish overflow-hidden rounded-[1.35rem] border border-[#E5D7C2] bg-[#FBF6EE]">
                          <BarraPhoto
                            src={item.image}
                            alt={`Foto de ${item.name}`}
                            tone={item.tone}
                            eager={eager}
                          />
                          <div className="flex flex-col gap-3 p-4 sm:p-5">
                            <div className="flex items-start justify-between gap-3">
                              <h4 className="min-w-0 font-serif text-2xl leading-tight text-[#1A140F]">
                                {item.name}
                              </h4>
                              <p className="barra-dish-price font-serif italic">{item.price}</p>
                            </div>
                            <p className="text-sm leading-6 text-[#5E5348]">{item.description}</p>
                            {item.allergens.length > 0 ? (
                              <ul className="flex flex-wrap gap-1.5" aria-label="Alérgenos">
                                {item.allergens.map((id) => (
                                  <li key={id}>
                                    <span className="barra-allergen-badge">
                                      <BarraAllergenIcon id={id} />
                                      <span className="sr-only">{barraAllergens[id]}</span>
                                      <span aria-hidden="true">{barraAllergens[id]}</span>
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="sr-only">Sin alérgenos indicados</p>
                            )}
                          </div>
                        </article>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}

        <p className="mt-8 max-w-xl text-xs leading-5 text-[#8A7B6C]">
          Los iconos marcan alérgenos de declaración obligatoria. El filtro oculta
          los platos que los llevan. Si tienes una alergia, dísela al camarero: el
          pedido se hace en la mesa, no por la web.
        </p>
      </div>

      <div className="barra-dock" role="region" aria-label="Avisar al bar">
        <a href={waiterHref} target="_blank" rel="noreferrer">
          {mesa ? `Llamar al camarero · Mesa ${mesa}` : "Llamar al camarero"}
        </a>
        <a href={billHref} target="_blank" rel="noreferrer">
          Pedir la cuenta
        </a>
      </div>
    </section>
  );
}
