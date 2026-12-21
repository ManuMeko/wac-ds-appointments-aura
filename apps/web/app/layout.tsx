// apps/web/app/layout.tsx

import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Fraunces, Geist, Instrument_Sans, Literata, Manrope, Newsreader, Outfit, Source_Sans_3, Syne } from "next/font/google";

import { business } from "@/config/business";
import { getSiteUrl } from "@/lib/site";

import "./globals.css";

/* =========================================================
   WAC DS · MODEL 01 · APPOINTMENTS
   Aura Studio · Root Layout
========================================================= */

/* =========================================================
   FONTS
========================================================= */

/**
 * Tipografía principal de interfaz.
 *
 * next/font:
 * - optimiza automáticamente las fuentes;
 * - evita peticiones externas desde el navegador;
 * - reduce layout shift;
 * - genera preload cuando corresponde.
 */
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

/**
 * Tipografía editorial / premium de Aura Studio.
 *
 * Utilizada principalmente en:
 * - títulos;
 * - textos editoriales;
 * - elementos de identidad visual.
 */
const cormorant = Cormorant_Garamond({
  variable: "--font-aura-serif",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

/**
 * Sans fina de la home de Aura. Motorline sigue en Geist.
 */
const outfit = Outfit({
  variable: "--font-aura-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500"],
});

/**
 * Serif editorial de Salvia. Aura sigue en Cormorant y Motorline en Geist.
 */
const fraunces = Fraunces({
  variable: "--font-salvia-serif",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const manrope = Manrope({
  variable: "--font-salvia-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

const haldenSans = Source_Sans_3({
  variable: "--font-halden-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

const haldenSerif = Literata({
  variable: "--font-halden-serif",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500"],
  style: ["italic"],
});

const gravaDisplay = Syne({
  variable: "--font-grava-display",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700"],
});

const gravaSans = Instrument_Sans({
  variable: "--font-grava-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

const defiendemeSerif = Newsreader({
  variable: "--font-defiendeme-serif",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const defiendemeSans = Instrument_Sans({
  variable: "--font-defiendeme-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

/* =========================================================
   SITE URL
========================================================= */

/**
 * Durante desarrollo:
 *
 * http://localhost:3000
 *
 * Cuando despleguemos la demo:
 *
 * NEXT_PUBLIC_SITE_URL=https://dominio-de-la-demo.com
 *
 * De esta forma no tendremos que modificar código para:
 *
 * - metadataBase
 * - canonical
 * - Open Graph
 * - Twitter cards
 */
const metadataBase = new URL(getSiteUrl());

/* =========================================================
   METADATA
========================================================= */

export const metadata: Metadata = {
  /* ---------------------------------------------------------
     BASE URL
  --------------------------------------------------------- */

  metadataBase,

  /* ---------------------------------------------------------
     DOCUMENT TITLE
  --------------------------------------------------------- */

  title: {
    default: business.seo.defaultTitle,
    template: business.seo.titleTemplate,
  },

  /* ---------------------------------------------------------
     GENERAL SEO
  --------------------------------------------------------- */

  description: business.seo.description,

  applicationName: business.seo.siteName,

  category: business.seo.category,

  keywords: [...business.seo.keywords],

  creator: "WAC DS",

  publisher: "WAC DS",

  /* ---------------------------------------------------------
     CANONICAL
  --------------------------------------------------------- */

  alternates: {
    canonical: "/",
  },

  /* ---------------------------------------------------------
     FORMAT DETECTION
  --------------------------------------------------------- */

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },

  /* ---------------------------------------------------------
     ROBOTS

     Aura Studio es una demo ficticia.

     NO debe indexarse mientras siga siendo una demostración.

     Cuando el starter se utilice para un cliente real:
     auraSeo.robots.index = true
     auraSeo.robots.follow = true
  --------------------------------------------------------- */

  robots: {
    index: business.seo.robots.index,
    follow: business.seo.robots.follow,

    googleBot: {
      index: business.seo.robots.index,
      follow: business.seo.robots.follow,

      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  /* ---------------------------------------------------------
     OPEN GRAPH
  --------------------------------------------------------- */

  openGraph: {
    type: "website",

    locale: business.seo.locale,

    url: "/",

    siteName: business.seo.siteName,

    title: business.seo.defaultTitle,

    description: business.seo.description,

    images: [
      {
        url: business.seo.ogImage,

        width: 1536,

        height: 1024,

        alt: `${business.brand.name} · ${business.brand.tagline}`,
      },
    ],
  },

  /* ---------------------------------------------------------
     TWITTER / SOCIAL CARDS
  --------------------------------------------------------- */

  twitter: {
    card: "summary_large_image",

    title: business.seo.defaultTitle,

    description: business.seo.description,

    images: [business.seo.ogImage],
  },

  /* ---------------------------------------------------------
     ICONS

     SVG por demo, más el PNG de app/apple-icon.tsx.
     app/icon.tsx aporta el favicon PNG.
  --------------------------------------------------------- */

  icons: {
    icon: [
      {
        url:
          business.theme === "taller"
            ? "/icons/taller.svg"
            : business.theme === "salvia"
              ? "/icons/salvia.svg"
              : business.theme === "halden"
                ? "/icons/halden.svg"
                : business.theme === "grava"
                  ? "/icons/grava.svg"
                  : business.theme === "defiendeme"
                    ? "/icons/defiendeme.svg"
                    : business.theme === "barra"
                      ? "/icons/barra.svg"
                      : "/icons/aura.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon",
  },

  /* ---------------------------------------------------------
     OTHER
  --------------------------------------------------------- */

  other: {
    "content-language": business.seo.language,
  },
};

/* =========================================================
   VIEWPORT
========================================================= */

export const viewport: Viewport = {
  width: "device-width",

  initialScale: 1,

  viewportFit: "cover",

  themeColor: [
    {
      media: "(prefers-color-scheme: light)",
      color: business.seo.themeColor,
    },
    {
      media: "(prefers-color-scheme: dark)",
      color: business.seo.themeColor,
    },
  ],

  /**
   * Aura Studio está diseñada exclusivamente con
   * esquema visual claro.
   */
  colorScheme: "light",
};

/* =========================================================
   ROOT LAYOUT
========================================================= */

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang={business.seo.language}
      data-theme={business.theme}
      className={[
        `${geistSans.variable} ${cormorant.variable} ${outfit.variable} ${fraunces.variable} ${manrope.variable}`,
        business.theme === "halden" ? haldenSans.variable : "",
        business.theme === "halden" ? haldenSerif.variable : "",
        business.theme === "grava" ? gravaDisplay.variable : "",
        business.theme === "grava" ? gravaSans.variable : "",
        business.theme === "defiendeme" ? defiendemeSerif.variable : "",
        business.theme === "defiendeme" ? defiendemeSans.variable : "",
      ]
        .filter(Boolean)
        .join(" ")}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}