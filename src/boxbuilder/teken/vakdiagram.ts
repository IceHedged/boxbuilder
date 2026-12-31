// H12.3, H12.7: eenvoudig diagram van een vakindeling (paneel "Vakken" en handleiding).
// Segment in de echte verhouding: x = lengte (naar rechts), y = breedte (naar beneden, rugkant boven).
import { vakRechthoeken, type Schotgreep, type VakMaten } from "../kern/bouwstenen/vakindeling";
import type { Rechthoek } from "../kern/bouwstenen/karton";
import { rondKarton } from "../kern/afronden";

export interface Schotrechthoek {
  greep: Schotgreep;
  x: number;
  y: number;
  b: number;
  h: number;
  /** As waarlangs het schot schuift. */
  as: "x" | "y";
}

/** Schotten als rechthoeken in het segment (mm). Bij "kruis" lopen de korte schotten door (SL8). */
export function schotRechthoeken(m: VakMaten): Schotrechthoek[] {
  const uit: Schotrechthoek[] = [];
  const naarXY = (a0: number, b0: number, da: number, db: number) =>
    m.richting === "lengte" ? { x: a0, y: b0, b: da, h: db } : { x: b0, y: a0, b: db, h: da };
  const asA = m.richting === "lengte" ? "x" : "y";
  const asB = m.richting === "lengte" ? "y" : "x";
  let b = 0;
  m.rijen.forEach((rij, ri) => {
    let a = 0;
    rij.vakken.forEach((v, vi) => {
      a += v;
      if (vi < rij.vakken.length - 1) {
        if (m.methode === "doorlopend") uit.push({ greep: { soort: "vak", rij: ri, na: vi }, ...naarXY(a, b, m.ts, rij.maat), as: asA });
        else if (ri === 0) uit.push({ greep: { soort: "vak", rij: 0, na: vi }, ...naarXY(a, 0, m.ts, m.B), as: asA });
        a += m.ts;
      }
    });
    b += rij.maat;
    if (ri < m.rijen.length - 1) {
      // 27.35, MO3: een dikker schot (het handvatschot)
      uit.push({ greep: { soort: "rij", na: ri }, ...naarXY(0, b, m.A, m.ts + (rij.dikker ?? 0)), as: asB });
      b += m.ts + (rij.dikker ?? 0);
    }
  });
  return uit;
}

/** Netto vakmaat zoals de gebruiker hem ziet: op 0,5, naar beneden (een vak moet iets bevatten). */
export const vakmaatOp05 = (mm: number) => rondKarton(mm, "in");

/** Klein diagram als SVG (variantkaart, handleiding). */
export function vakdiagramSvg(
  m: VakMaten,
  netto: Rechthoek,
  opties: { breedte: number; hoogte: number; getal?: (mm: number) => string; marge?: number },
): string {
  const marge = opties.marge ?? 2;
  const s = Math.min((opties.breedte - 2 * marge) / netto.lengte, (opties.hoogte - 2 * marge) / netto.breedte);
  const ox = (opties.breedte - netto.lengte * s) / 2;
  const oy = (opties.hoogte - netto.breedte * s) / 2;
  const n = (v: number) => Math.round(v * 100) / 100;
  const delen = [
    `<rect x="${n(ox)}" y="${n(oy)}" width="${n(netto.lengte * s)}" height="${n(netto.breedte * s)}" fill="#fffdf8" stroke="#333" stroke-width="1.2"/>`,
  ];
  for (const r of schotRechthoeken(m)) {
    delen.push(`<rect x="${n(ox + r.x * s)}" y="${n(oy + r.y * s)}" width="${n(Math.max(r.b * s, 0.8))}" height="${n(Math.max(r.h * s, 0.8))}" fill="#6b6358"/>`);
  }
  if (opties.getal) {
    for (const v of vakRechthoeken(m)) {
      const cx = ox + (v.x + v.b / 2) * s;
      const cy = oy + (v.y + v.h / 2) * s;
      const tekst = `${opties.getal(vakmaatOp05(v.b))} × ${opties.getal(vakmaatOp05(v.h))}`;
      const grootte = Math.min(9, (v.b * s) / (tekst.length * 0.55));
      if (grootte >= 4) delen.push(`<text x="${n(cx)}" y="${n(cy + grootte / 3)}" font-size="${n(grootte)}" text-anchor="middle" fill="#333">${tekst}</text>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${opties.breedte} ${opties.hoogte}" width="${opties.breedte}" height="${opties.hoogte}">${delen.join("")}</svg>`;
}
