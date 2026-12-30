// H25.14 (plan 0.9.10, KO6, KO7): de kaders van de handleiding voor de Kobo: per beeld een kopie met de schaal en de loep van
// het kleine scherm. De tekening zelf komt uit `beeldSvg`; het beeldmodel verandert niet. Zonder DOM.
import { LOEP_STRAAL, maatOpPapier, tekenGebied } from "../kern/instructie/camera";
import type { Beeld, Beeldmodel, StapBeelden } from "../kern/instructie/handeling";
import { labelFouten } from "./labelcontrole";
import { tekenInstelling } from "./stapblad";
import type { HandleidingTeksten } from "./handleiding";

export type KoboStand = "staand" | "liggend";

/** KO6: het kader van een tekening (mm op het papier van `beeldSvg`); het vult de breedte van het scherm. */
export const KOBO_KADER: Readonly<Record<KoboStand, { b: number; h: number }>> = { staand: { b: 68, h: 58 }, liggend: { b: 68, h: 56 } };
/** KO6: een beeld met een loep krijgt een kader dat 1,2 × zo groot is: de loep dekt minder af. */
export const KADER_LOEP = 1.2;
/** KO6: raakt een label toch iets (BC39), dan wordt het kader van dat ene beeld groter, tot het past. */
const KADER_STAPPEN = [1, 1.2, 1.35, 1.5, 1.7, 1.9] as const;

export interface KoboBeeld {
  /** Een kopie van het beeld, met de schaal voor dit kader. */
  beeld: Beeld;
  kader: { x: number; y: number; b: number; h: number };
  /** Hoeveel keer zo groot als het gewone kader. */
  factor: number;
}

/**
 * De kopie van een beeld op een andere schaal. SH3: de loep toont hetzelfde detail even groot als op A4 (de vergroting past
 * zich aan; is er geen 2:1 meer nodig, dan geen loep). SH3b: een maat die op A4 in het beeld staat, blijft staan.
 */
export function opSchaal(b: Beeld, schaal: number): Beeld {
  const oud = b.schaal ?? schaal;
  const uit: Beeld = { ...b, schaal, eigenSchaal: false };
  if (!b.loep) return uit;
  const vergroting = Math.floor((b.loep.vergroting * oud) / schaal + 1e-9);
  if (vergroting < 2 && !b.inzet) {
    delete uit.loep;
    return uit;
  }
  const v = Math.max(2, vergroting);
  uit.loep = { ...b.loep, vergroting: v, straal: LOEP_STRAAL / (v * schaal) };
  uit.maten = b.maten.map((m) => (m.waarde * oud >= 8 && m.waarde * schaal < 8 ? { ...m, toon: true } : m));
  return uit;
}

/** KO6, KO7: de beelden van een stap in hun kader: gelijke schaal op A4 = gelijke schaal op het scherm, zo groot als past. */
export function koboBeelden(m: Beeldmodel, s: Pick<StapBeelden, "beelden">, tk: HandleidingTeksten, stand: KoboStand): KoboBeeld[] {
  const k = KOBO_KADER[stand];
  const kaderVan = (f: number) => ({ x: 0, y: 0, b: k.b * f, h: k.h * f });
  const begin = (b: Beeld) => (b.loep ? KADER_LOEP : 1);
  const groep = (b: Beeld) => String(b.schaal);
  // de schaal op het scherm (los van de factor van het kader): de kleinste van de groep
  const perGroep = new Map<string, number>();
  for (const b of s.beelden) {
    const f = begin(b);
    const g = tekenGebied(kaderVan(f));
    const maat = maatOpPapier(b);
    const past = Math.min(g.b / Math.max(maat.w, 1e-6), g.h / Math.max(maat.h, 1e-6)) / f;
    perGroep.set(groep(b), Math.min(perGroep.get(groep(b)) ?? Infinity, past));
  }
  return s.beelden.map((b) => {
    let beste: (KoboBeeld & { fouten: number }) | undefined;
    for (const f of KADER_STAPPEN) {
      if (f < begin(b)) continue;
      const kader = kaderVan(f);
      const beeld = opSchaal(b, perGroep.get(groep(b))! * f);
      const fouten = labelFouten(beeld, tekenInstelling(m, tk, kader)).length;
      if (!beste || fouten < beste.fouten) beste = { beeld, kader, factor: f, fouten };
      if (!fouten) break;
    }
    const { fouten: _, ...uit } = beste!;
    return uit;
  });
}
