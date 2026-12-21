// apps/web/components/layout/SiteHeader.tsx

"use client";

import { useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

import { business } from "@/config/business";
import { ArrowIcon } from "@/components/ui/ArrowIcon";

type HeaderChrome = {
  onVideo: boolean;
  scrolled: boolean;
};

const AURA_REST: HeaderChrome = { onVideo: false, scrolled: false };
const AURA_SCROLLED: HeaderChrome = { onVideo: false, scrolled: true };
const AURA_VIDEO: HeaderChrome = { onVideo: true, scrolled: false };
const AURA_VIDEO_SCROLLED: HeaderChrome = { onVideo: true, scrolled: true };
const VIDEO_TOP_CHROME: HeaderChrome = { onVideo: true, scrolled: false };

let chromeCache: HeaderChrome = VIDEO_TOP_CHROME;
let auraChrome: HeaderChrome = AURA_REST;

function subscribeHeaderChrome(onChange: () => void) {
  if (
    business.theme !== "taller" &&
    business.theme !== "aura" &&
    business.theme !== "salvia" &&
    business.theme !== "halden" &&
    business.theme !== "grava" &&
    business.theme !== "defiendeme" &&
    business.theme !== "barra"
  ) {
    return () => {};
  }

  window.addEventListener("scroll", onChange, { passive: true });
  document.addEventListener("scroll", onChange, { passive: true, capture: true });
  window.addEventListener("resize", onChange, { passive: true });

  return () => {
    window.removeEventListener("scroll", onChange);
    document.removeEventListener("scroll", onChange, true);
    window.removeEventListener("resize", onChange);
  };
}

function readAuraChrome(): HeaderChrome {
  const scrolledPx = Math.max(
    window.scrollY,
    document.documentElement.scrollTop,
    document.body.scrollTop,
  );
  const scrolled = scrolledPx > 12;
  const probe = 48;
  const zones = document.querySelectorAll("[data-scroll-sequence]");
  let onVideo = false;
  for (const zone of zones) {
    const rect = zone.getBoundingClientRect();
    if (rect.top <= probe && rect.bottom > probe) {
      onVideo = true;
      break;
    }
  }

  const next = onVideo
    ? scrolled
      ? AURA_VIDEO_SCROLLED
      : AURA_VIDEO
    : scrolled
      ? AURA_SCROLLED
      : AURA_REST;

  if (auraChrome === next) return auraChrome;
  auraChrome = next;
  return auraChrome;
}

function readHeaderChrome(): HeaderChrome {
  if (business.theme === "aura") return readAuraChrome();
  if (
    business.theme !== "taller" &&
    business.theme !== "salvia" &&
    business.theme !== "halden" &&
    business.theme !== "grava" &&
    business.theme !== "defiendeme" &&
    business.theme !== "barra"
  ) {
    return AURA_REST;
  }

  const scrolledPx = Math.max(
    window.scrollY,
    document.documentElement.scrollTop,
    document.body.scrollTop,
  );
  const scrolled = scrolledPx > 12;
  const probe = 48;
  const zones = document.querySelectorAll(
    "[data-scroll-sequence], [data-header-ink='light']",
  );
  let onVideo = false;
  for (const zone of zones) {
    const rect = zone.getBoundingClientRect();
    if (rect.top <= probe && rect.bottom > probe) {
      onVideo = true;
      break;
    }
  }

  if (!onVideo && !scrolled) {
    chromeCache = AURA_REST;
    return AURA_REST;
  }

  if (onVideo && !scrolled) {
    chromeCache = VIDEO_TOP_CHROME;
    return VIDEO_TOP_CHROME;
  }

  if (chromeCache.onVideo === onVideo && chromeCache.scrolled === scrolled) {
    return chromeCache;
  }

  chromeCache = { onVideo, scrolled };
  return chromeCache;
}

function getHeaderChromeServerSnapshot(overSequence: boolean): HeaderChrome {
  if (business.theme === "taller") return VIDEO_TOP_CHROME;
  if (
    business.theme === "salvia" ||
    business.theme === "halden" ||
    business.theme === "grava" ||
    business.theme === "defiendeme" ||
    business.theme === "barra"
  ) {
    return overSequence ? VIDEO_TOP_CHROME : AURA_REST;
  }
  if (overSequence) return AURA_VIDEO;
  return AURA_REST;
}

/* =========================================================
   WAC DS · MODEL 01 · APPOINTMENTS
   Aura Studio · Site Header
========================================================= */

const PUBLIC_BOOKING_HREF = "/reservar";

function MenuIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    >
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="5" y="11" width="14" height="9" rx="1.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function businessAccessClass(aura: boolean, onVideo: boolean, mobile = false) {
  const focus =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

  const salvia = business.theme === "salvia";

  if (mobile) {
    if (aura) {
      return `mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#6b5344] bg-white text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-200 hover:bg-[#f8f1e9] ${focus} focus-visible:outline-[#8b6d59]`;
    }
    if (salvia) {
      return `mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#4A5D46] bg-[#F7F4EE] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1C1B18] transition-colors duration-200 hover:bg-[#EFEAE0] ${focus} focus-visible:outline-[#4A5D46]`;
    }
    if (business.theme === "halden") {
      return `mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#0F6E78] bg-[#F3F6F7] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1C2B33] transition-colors duration-200 hover:bg-[#E4EEF0] ${focus} focus-visible:outline-[#0F6E78]`;
    }
    if (business.theme === "grava") {
      return `mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#1E3A8A] bg-[#F6F3EE] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#141414] transition-colors duration-200 hover:bg-[#E7E1D8] ${focus} focus-visible:outline-[#1E3A8A]`;
    }
    if (business.theme === "defiendeme") {
      return `mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#162C46] bg-[#FAF8F4] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0E1B2A] transition-colors duration-200 hover:bg-[#F2EFE9] ${focus} focus-visible:outline-[#162C46]`;
    }
    if (business.theme === "barra") {
      return `mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#1B4336] bg-[#F3E7D3] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1A140F] transition-colors duration-200 hover:bg-[#EFE4D2] ${focus} focus-visible:outline-[#1B4336]`;
    }
    return `mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#f97316] bg-[#1c1917] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#fff7ed] transition-colors duration-200 hover:bg-[#292524] ${focus} focus-visible:outline-[#f97316]`;
  }

  const base =
    "group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border px-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md transition-[transform,background-color,border-color,color] duration-200 hover:-translate-y-px md:px-4";

  if (aura && onVideo) {
    return `${base} border-[#f8f1e9]/45 bg-[#29231f]/75 text-[#fffaf6] hover:bg-[#29231f]/88 ${focus} focus-visible:outline-[#f8f1e9]`;
  }

  if (aura) {
    return `${base} border-[#8b6d59]/40 bg-[#f8f1e9]/85 text-[#3f342c] hover:bg-[#efe4d8] ${focus} focus-visible:outline-[#8b6d59]`;
  }

  if (salvia && onVideo) {
    return `${base} border-[#F7F4EE]/45 bg-[#1C1B18]/55 text-[#F7F4EE] hover:bg-[#1C1B18]/75 ${focus} focus-visible:outline-[#F7F4EE]`;
  }

  if (salvia) {
    return `${base} border-[#4A5D46]/35 bg-[#F7F4EE]/85 text-[#1C1B18] hover:bg-[#EFEAE0] ${focus} focus-visible:outline-[#4A5D46]`;
  }

  if (business.theme === "halden" && onVideo) {
    return `${base} border-[#F3F6F7]/45 bg-[#14323A]/90 text-[#F3F6F7] hover:border-[#F3F6F7]/70 hover:bg-[#14323A] ${focus} focus-visible:outline-[#F3F6F7]`;
  }

  if (business.theme === "halden") {
    return `${base} border-[#0F6E78]/40 bg-[#F3F6F7]/85 text-[#1C2B33] hover:bg-[#E4EEF0] ${focus} focus-visible:outline-[#0F6E78]`;
  }

  if (business.theme === "grava" && onVideo) {
    return `${base} border-[#F6F3EE]/45 bg-[#141414]/90 text-[#F6F3EE] hover:border-[#F6F3EE]/70 hover:bg-[#141414] ${focus} focus-visible:outline-[#F6F3EE]`;
  }

  if (business.theme === "grava") {
    return `${base} border-[#1E3A8A]/35 bg-[#F6F3EE]/85 text-[#141414] hover:bg-[#E7E1D8] ${focus} focus-visible:outline-[#1E3A8A]`;
  }

  if (business.theme === "defiendeme" && onVideo) {
    return `${base} border-[#FAF8F4]/45 bg-[#0E1B2A]/90 text-[#FAF8F4] hover:border-[#FAF8F4]/70 hover:bg-[#0E1B2A] ${focus} focus-visible:outline-[#FAF8F4]`;
  }

  if (business.theme === "defiendeme") {
    return `${base} border-[#162C46]/35 bg-[#FAF8F4]/85 text-[#0E1B2A] hover:bg-[#F2EFE9] ${focus} focus-visible:outline-[#162C46]`;
  }

  if (business.theme === "barra" && onVideo) {
    return `${base} border-[#F7F1E6]/45 bg-[#10261F]/55 text-[#F7F1E6] hover:bg-[#10261F]/75 ${focus} focus-visible:outline-[#F7F1E6]`;
  }

  if (business.theme === "barra") {
    return `${base} border-[#1B4336]/35 bg-[#F3E7D3]/85 text-[#1A140F] hover:bg-[#EFE4D2] ${focus} focus-visible:outline-[#1B4336]`;
  }

  if (onVideo) {
    return `${base} border-white/35 bg-black/65 text-white hover:border-[#f97316] hover:text-[#ffedd5] ${focus} focus-visible:outline-[#f97316]`;
  }

  return `${base} border-[#1c1917]/20 bg-white/70 text-[#1c1917] hover:border-[#f97316] hover:text-[#9a3412] ${focus} focus-visible:outline-[#c2410c]`;
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    >
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </svg>
  );
}

export function SiteHeader({
  overSequence = false,
}: {
  overSequence?: boolean;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const chrome = useSyncExternalStore(
    subscribeHeaderChrome,
    readHeaderChrome,
    () => getHeaderChromeServerSnapshot(overSequence),
  );
  const onVideo = chrome.onVideo;
  const aura = business.theme === "aura";
  const auraOnVideo = aura && onVideo;
  const reserveHeader =
    (aura || business.theme === "salvia" || business.theme === "barra") &&
    pathname !== "/";
  const businessAccessLabel =
    business.theme === "defiendeme" ? "Acceso despacho" : "Acceso negocio";

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <>
    <header
      data-header-surface={onVideo ? "film" : "paper"}
      data-header-scrolled={chrome.scrolled ? "true" : "false"}
      className={`site-header ${
        aura
          ? auraOnVideo
            ? [
                "fixed inset-x-0 top-0 z-50 text-[#fffaf6] transition-[background-color,border-color,backdrop-filter] duration-300",
                chrome.scrolled
                  ? "border-b border-[#8b6d59]/40 bg-[#29231f]/45 backdrop-blur-md"
                  : "border-b border-transparent bg-transparent",
              ].join(" ")
            : "fixed inset-x-0 top-0 z-50 border-b border-(--p-2d2824)/10 bg-(--canvas)/90 backdrop-blur-xl"
          : onVideo
          ? [
              "fixed inset-x-0 top-0 z-50 text-(--on-inverse) transition-[background-color,border-color,backdrop-filter] duration-300",
              chrome.scrolled
                ? "border-b border-white/15 bg-black/45 backdrop-blur-md"
                : "border-b border-transparent bg-transparent",
            ].join(" ")
            : "fixed inset-x-0 top-0 z-50 border-b border-(--p-2d2824)/10 bg-(--canvas)/90 backdrop-blur-xl"
      }`}
    >
      <div className="mx-auto flex h-[76px] w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12 xl:px-16">
        {/* =====================================================
            BRAND
        ====================================================== */}
        <a
          href="#inicio"
          aria-label={`${business.brand.name} - Inicio`}
          className="group relative z-[2] flex shrink-0 items-center gap-3"
          onClick={closeMobileMenu}
        >
          <span
            className={
              auraOnVideo
                ? "header-brand-mark flex h-10 w-10 items-center justify-center rounded-full border border-[#8b6d59]/50 bg-[#f8f1e9]/15 font-serif text-lg text-[#fffaf6] transition-transform duration-300 group-hover:scale-105"
                : onVideo
                ? "header-brand-mark flex h-10 w-10 items-center justify-center rounded-full border border-white/35 bg-white/10 font-serif text-lg text-white transition-transform duration-300 group-hover:scale-105"
                : "header-brand-mark flex h-10 w-10 items-center justify-center rounded-full border border-(--p-7c6654)/30 bg-(--p-eee5db) font-serif text-lg text-(--p-665143) transition-transform duration-300 group-hover:scale-105"
            }
          >
            {business.brand.monogram}
          </span>

          <span className="header-brand-lockup leading-none">
            <span
              className={
                auraOnVideo
                  ? "header-brand-mark block font-serif text-[19px] tracking-[0.18em] text-[#fffaf6]"
                  : onVideo
                  ? "header-brand-mark block font-serif text-[19px] tracking-[0.12em] text-white"
                  : "header-brand-mark block whitespace-nowrap font-serif text-[19px] tracking-[0.16em] text-(--p-2b2521)"
              }
            >
              {business.brand.shortName.toUpperCase()}
            </span>

            <span
              className={
                auraOnVideo
                  ? "header-brand-mark mt-1 block text-[9px] font-medium uppercase tracking-[0.34em] text-[#f8f1e9]/80"
                  : onVideo
                  ? "header-brand-mark mt-1 block text-[9px] font-medium uppercase text-white/75"
                  : "header-brand-mark mt-1 block text-[9px] font-medium uppercase tracking-[0.34em] text-(--p-8a7565)"
              }
            >
              {business.brandSuffix}
            </span>
          </span>
        </a>

        {/* =====================================================
            DESKTOP NAVIGATION
        ====================================================== */}
        <nav
          className={
            auraOnVideo
              ? "hidden items-center gap-8 text-[13px] font-light tracking-[0.04em] text-[#fffaf6]/90 lg:flex"
              : onVideo
              ? "hidden items-center gap-8 text-[13px] font-medium text-white/85 lg:flex"
              : "hidden items-center gap-8 text-[13px] font-medium text-(--p-62574f) lg:flex"
          }
          aria-label="Navegación principal"
        >
          {business.navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={
                auraOnVideo
                  ? "relative transition-colors duration-200 hover:text-[#fffaf6] after:absolute after:-bottom-2 after:left-0 after:h-px after:w-0 after:bg-[#c6a37a] after:transition-all after:duration-300 hover:after:w-full"
                  : onVideo
                  ? "relative transition-colors duration-200 hover:text-white after:absolute after:-bottom-2 after:left-0 after:h-px after:w-0 after:bg-(--accent-line) after:transition-all after:duration-300 hover:after:w-full"
                  : "relative transition-colors duration-200 hover:text-(--p-2a2420) after:absolute after:-bottom-2 after:left-0 after:h-px after:w-0 after:bg-(--accent) after:transition-all after:duration-300 hover:after:w-full"
              }
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* =====================================================
            DESKTOP CTA
        ====================================================== */}
        <div className="hidden items-center gap-3 sm:flex">
          <a
            href="/business/login"
            aria-label={businessAccessLabel}
            data-on-video={onVideo ? "true" : "false"}
            className={`header-business ${businessAccessClass(aura, onVideo)}`}
          >
            <LockIcon />
            <span className="hidden md:inline">{businessAccessLabel}</span>
          </a>
          <a
            href={PUBLIC_BOOKING_HREF}
            data-magnetic={aura ? "" : undefined}
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-(--button-bg) px-6 text-[11px] font-semibold uppercase tracking-[0.18em] !text-(--button-text) shadow-[0_8px_24px_rgba(44,38,34,0.14)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-(--p-4b3d34) hover:shadow-[0_12px_30px_rgba(44,38,34,0.20)]"
          >
            {business.header.bookingCta}

            <span className="transition-transform duration-300 group-hover:translate-x-0.5">
              <ArrowIcon />
            </span>
          </a>
        </div>

        {/* =====================================================
            MOBILE MENU BUTTON
        ====================================================== */}
        <button
          type="button"
          aria-label={
            mobileMenuOpen
              ? "Cerrar menú de navegación"
              : "Abrir menú de navegación"
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileMenuOpen((current) => !current)}
          className={
            auraOnVideo
              ? "flex h-11 w-11 items-center justify-center rounded-full border border-[#8b6d59]/45 bg-[#f8f1e9]/15 text-[#fffaf6] transition-all duration-200 hover:bg-[#f8f1e9]/25 sm:hidden"
              : onVideo
              ? "flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition-all duration-200 hover:bg-white/20 sm:hidden"
              : "flex h-11 w-11 items-center justify-center rounded-full border border-(--p-3b332e)/15 bg-white/30 text-(--p-312a26) transition-all duration-200 hover:border-(--p-3b332e)/30 hover:bg-white/60 sm:hidden"
          }
        >
          {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* =======================================================
          MOBILE NAVIGATION
      ======================================================== */}
      <div
        id="mobile-navigation"
        className={[
          "overflow-hidden border-t border-(--p-2d2824)/10 bg-(--canvas) transition-all duration-300 sm:hidden",
          mobileMenuOpen
            ? "max-h-[680px] opacity-100"
            : "pointer-events-none max-h-0 opacity-0",
        ].join(" ")}
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 py-6">
          <nav
            aria-label="Navegación móvil"
            className="flex flex-col"
          >
            {business.navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={closeMobileMenu}
                className="flex items-center justify-between border-b border-(--heading)/10 py-4 text-base font-medium text-(--p-40362f) transition-colors duration-200 hover:text-(--accent)"
              >
                <span>{item.label}</span>

                <ArrowIcon className="h-4 w-4" />
              </a>
            ))}
          </nav>

          <a
            href={PUBLIC_BOOKING_HREF}
            data-magnetic={aura ? "" : undefined}
            onClick={closeMobileMenu}
            className="group mt-6 inline-flex h-14 w-full items-center justify-center gap-3 rounded-full bg-(--button-bg) px-7 text-[11px] font-semibold uppercase tracking-[0.18em] !text-(--button-text) shadow-[0_10px_28px_rgba(44,38,34,0.14)] transition-all duration-300 hover:bg-(--p-4b3d34)"
          >
            {business.header.bookingCta}

            <span className="transition-transform duration-300 group-hover:translate-x-1">
              <ArrowIcon />
            </span>
          </a>

          <a
            href="/business/login"
            onClick={closeMobileMenu}
            data-mobile="true"
            className={`header-business ${businessAccessClass(aura, false, true)}`}
          >
            <LockIcon />
            {businessAccessLabel}
          </a>

          <div className="mt-6 border-t border-(--heading)/10 pt-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-(--p-9a806d)">
              {business.brand.tagline}
            </p>

            <p className="mt-2 text-sm leading-6 text-(--p-756a61)">
              {business.brand.description}
            </p>
          </div>
        </div>
      </div>
    </header>
    {reserveHeader ? <div aria-hidden="true" className="h-[76px]" /> : null}
    </>
  );
}