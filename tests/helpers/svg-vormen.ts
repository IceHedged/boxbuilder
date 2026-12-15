// H29.9, SV11 h (hotfix 0.9.1, MT53): de vormen van de as "uitsnede uit SVG". Eigen tekeningen (geen bestand van
// buiten): rechte lijnen, bogen (A), kwadratische en kubische curven (Q, C), zonder eenheid, met een transformatie en
// een vorm met veel punten. Elke vorm is een gewone `SvgInvoer` (wat de bediening uit het XML leest, SV10).
import type { SvgInvoer } from "../../src/boxbuilder/kern/svgpad";
import { SLEUTEL_SVG } from "../../src/boxbuilder/kern/modulair/voorbeeld-bomen";

/** Een ster met `n` punten (2n hoeken), in mm: veel punten, scherpe en stompe hoeken. */
function ster(n: number, r1: number, r2: number): string {
  const p = Array.from({ length: 2 * n }, (_, i) => {
    const a = (Math.PI * i) / n - Math.PI / 2;
    const r = i % 2 ? r2 : r1;
    return `${(50 + r * Math.cos(a)).toFixed(3)} ${(50 + r * Math.sin(a)).toFixed(3)}`;
  });
  return `M${p[0]} ${p.slice(1).map((q) => `L${q}`).join(" ")} Z`;
}

export const SVG_VORMEN = {
  // rechte lijnen, relatief, zonder eenheid (V289: 80 % van de kleinste zijde)
  kruis: { d: "m20 0 h20 v20 h20 v20 h-20 v20 h-20 v-20 h-20 v-20 h20 z" },
  // de sleutel van de kaart: H, V, Q en A in mm
  sleutel: SLEUTEL_SVG,
  // twee bogen A: een ellips van 80 × 50 mm
  ellips: { d: "M0 25 A40 25 0 1 0 80 25 A40 25 0 1 0 0 25 Z", width: "80mm", height: "50mm", viewBox: "0 0 80 50" },
  // kubische curven C en S, zonder eenheid: een hart
  hart: { d: "M50 90 C10 60 0 30 25 15 C40 5 50 20 50 25 S60 5 75 15 C100 30 90 60 50 90 Z" },
  // px en een transformatie op het pad en op een groep (SV3)
  transform: { d: "M10 10 H290 V140 H150 L10 70 Z", transformaties: ["rotate(15 150 75)", "scale(0.5)"], width: "300px", height: "150px", viewBox: "0 0 300 150" },
  // 16 punten (32 hoeken), in mm; de armen zijn ook klein breder dan 3 (SV7)
  ster: { d: ster(16, 45, 25), width: "100mm", height: "100mm", viewBox: "0 0 100 100" },
} satisfies Record<string, SvgInvoer>;
export type SvgVormNaam = keyof typeof SVG_VORMEN;
