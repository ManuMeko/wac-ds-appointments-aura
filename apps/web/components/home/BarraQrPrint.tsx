"use client";

export function BarraQrPrint() {
  return (
    <button type="button" className="barra-print" onClick={() => window.print()}>
      Imprimir en A4
    </button>
  );
}
