import type { ReactNode } from "react";

import type { BarraAllergenId } from "@/data/barra";

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-3.5 w-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export function BarraAllergenIcon({ id }: { id: BarraAllergenId }) {
  switch (id) {
    case "gluten":
      return (
        <Glyph>
          <path d="M12 21V3" />
          <path d="M12 7c-2.4.2-4 1.6-4 1.6S9.4 11 12 11" />
          <path d="M12 7c2.4.2 4 1.6 4 1.6S14.6 11 12 11" />
          <path d="M12 12c-2.2.2-3.6 1.5-3.6 1.5S9.6 16 12 16" />
          <path d="M12 12c2.2.2 3.6 1.5 3.6 1.5S14.4 16 12 16" />
        </Glyph>
      );
    case "crustaceos":
      return (
        <Glyph>
          <path d="M5 14c2-6 8-8 12-4 1 4-2 8-7 8-3 0-5-1.6-5-4Z" />
          <path d="M8 10 5 7" />
          <path d="M10 9 8 5" />
          <path d="M16 16c1.5 1.4 2.4 3 2.4 3" />
        </Glyph>
      );
    case "huevo":
      return (
        <Glyph>
          <path d="M12 4c3.6 2.2 5.2 5.4 5.2 8.4A5.2 5.2 0 0 1 12 17.6 5.2 5.2 0 0 1 6.8 12.4C6.8 9.4 8.4 6.2 12 4Z" />
          <circle cx="12" cy="12.2" r="1.4" />
        </Glyph>
      );
    case "pescado":
      return (
        <Glyph>
          <path d="M3 12c3-4 7-5 12-4l5 4-5 4c-5 1-9 0-12-4Z" />
          <path d="M16 12h.01" />
          <path d="m8 10 .5 2L8 14" />
        </Glyph>
      );
    case "cacahuetes":
      return (
        <Glyph>
          <path d="M9 14c-2 .2-3.2 1.8-2.6 3.2 1 .6 2.8-.2 3.4-1.6" />
          <path d="M10 13c.2-3 2-6 4.6-7.2 2.2 1.2 2.6 4.2 1.6 6.4-1 2.4-3.4 3.6-6.2 3.8" />
        </Glyph>
      );
    case "soja":
      return (
        <Glyph>
          <path d="M8 16c0-4 2.2-7 6.5-8 1.6 2.4 1.2 5.2-.4 7.2C12.4 17.2 10 17.4 8 16Z" />
          <path d="M12 8c.4 2.2-.2 4-1.6 5.4" />
        </Glyph>
      );
    case "lacteos":
      return (
        <Glyph>
          <path d="M8 8h8l-.8 11.2a2 2 0 0 1-2 .8h-2.4a2 2 0 0 1-2-.8L8 8Z" />
          <path d="M9 5h6" />
          <path d="M10 8c.4 1.4 1.2 2 2 2s1.6-.6 2-2" />
        </Glyph>
      );
    case "frutos":
      return (
        <Glyph>
          <circle cx="12" cy="12" r="6" />
          <path d="M12 6c-1 2.2-1 4.2 0 6.2 1-2 1-4 0-6.2Z" />
        </Glyph>
      );
    case "apio":
      return (
        <Glyph>
          <path d="M8 20c0-6 1.2-10 4-14" />
          <path d="M12 20c0-6 .6-10 2.4-14" />
          <path d="M16 20c0-5-.2-9 1-13" />
          <path d="M7 20h10" />
        </Glyph>
      );
    case "mostaza":
      return (
        <Glyph>
          <circle cx="9" cy="10" r="2" />
          <circle cx="14.5" cy="9" r="1.6" />
          <circle cx="12" cy="14.5" r="2.1" />
        </Glyph>
      );
    case "sesamo":
      return (
        <Glyph>
          <path d="M7 13c.8-2 2.2-3 3.4-3 1.4 0 2 .8 2.2 2.2C13 10 14 9 15.4 9c1.2 0 2.4.8 3 2.4" />
          <path d="M8 16c.8-1.2 2-1.8 3.2-1.8 1.2 0 2 .4 2.6 1.4" />
        </Glyph>
      );
    case "sulfitos":
      return (
        <Glyph>
          <circle cx="12" cy="9" r="2.2" />
          <circle cx="8.5" cy="13" r="2" />
          <circle cx="15.5" cy="13" r="2" />
          <path d="M12 11.2 10 12.2M12 11.2l2 1" />
        </Glyph>
      );
    case "altramuces":
      return (
        <Glyph>
          <path d="M12 19c-3-2-5-5.2-5-8.2C7 7.2 9.2 5 12 5s5 2.2 5 5.8c0 3-2 6.2-5 8.2Z" />
          <path d="M12 8v7" />
        </Glyph>
      );
    case "moluscos":
      return (
        <Glyph>
          <path d="M5 15c2-6 12-8 14-2-4 1-8 1-14 2Z" />
          <path d="M7 15c1.4 2.4 4 4 7 4 2.4 0 4-1 5-2.4" />
          <path d="M9 14.5c1.5.4 3 .6 5 .4" />
        </Glyph>
      );
    default:
      return null;
  }
}
