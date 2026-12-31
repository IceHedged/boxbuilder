// 27.35 (0.9.12, fase D; hoofdstuk 8 en 10 van het plan): de voorbeelden van de opbouw als ontwerpen voor de matrix: elk
// voorbeeld in de drie maten van D2 (alle invoer × 0,8, × 1 en × 1,3), en de controles die elk ontwerp moet doorstaan:
// elk kartonblok een plaat in de stuklijst, en geen twee rompen door elkaar in een stand. Een eigen lijst: de matrix van
// de meetlat (tests/helpers/matrix-096.ts) en haar hashes blijven zoals zij zijn.
import { vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import { overlapDiepte } from "../../src/boxbuilder/kern/botsing-baan";
import { uitElkaar } from "../../src/boxbuilder/kern/modulair/plaats";
import type { Blok3D } from "../../src/boxbuilder/kern/ruimte";
import { standVan } from "../../src/boxbuilder/kern/stand";
import type { TemplateResultaat } from "../../src/boxbuilder/kern/templates/type";
import { zwenkStand, type ZwenkStand } from "../../src/boxbuilder/vormen/zwenk/regels";
import { VOORBEELDEN_OPBOUW } from "../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { MAATVARIANTEN, schaal, type Compositie } from "./composities";

/** Hoofdstuk 10: elk voorbeeld van de opbouw in drie maten, altijd in dezelfde volgorde (`opbouw-<voorbeeld>@<maat>`). */
export function matrixOpbouw(): Compositie[] {
  return VOORBEELDEN_OPBOUW.flatMap((v) => {
    const kaart = `opbouw-${v.id}`;
    return MAATVARIANTEN.map((m) => ({ id: `${kaart}@${m.id}`, kaart, variant: m.id, maak: () => schaal(vulBekleding({ ...v.ontwerp(), naam: kaart }), m.factor) }));
  });
}

/** RP5: de kartonblokken waarvan de code niet in de stuklijst staat (leeg = elk blok heeft een plaat). */
export function blokkenZonderPlaat(r: Pick<TemplateResultaat, "blokken" | "karton">): string[] {
  const codes = new Set(r.karton.map((k) => k.code));
  return r.blokken.filter((b) => b.materiaal === "karton" && !codes.has(b.code)).map((b) => `${b.id} (${b.code})`);
}

/** De standen van de proef: de vier standen van de zwenkbakken, en "Uit elkaar" op alles open. */
export const STANDEN_OPBOUW = ["dicht", "half", "open", "allesOpen", "uitElkaar"] as const;
export type StandOpbouw = (typeof STANDEN_OPBOUW)[number];

/** De blokken in een stand van de proef (MU9: "Uit elkaar" tilt elke losse romp en elke losse bak, op alles open). */
export function blokkenInStand(r: TemplateResultaat, stand: StandOpbouw): Blok3D[] {
  const s: ZwenkStand = stand === "uitElkaar" ? "allesOpen" : stand;
  const nu = standVan(r, zwenkStand(r, s));
  return stand === "uitElkaar" ? uitElkaar(r, nu, 1) : nu;
}

/** De romp van een blok: het voorvoegsel van haar id ("" = de doos). De armen horen bij hun bak. */
const rompVan = (id: string): string => (id.includes("~") ? id.slice(0, id.indexOf("~")) : "");

/**
 * BN1, RP4: de paren kartonblokken van twee verschillende rompen die in deze stand door elkaar staan (dieper dan `grens`
 * mm). Binnen één romp toetst INV1 de dichte stand en KB5 de baan.
 */
export function doorElkaar(r: TemplateResultaat, stand: StandOpbouw, grens = 0.05): string[] {
  const karton = blokkenInStand(r, stand).filter((b) => b.materiaal === "karton");
  const uit: string[] = [];
  for (let i = 0; i < karton.length; i++) {
    for (let j = i + 1; j < karton.length; j++) {
      const [a, b] = [karton[i]!, karton[j]!];
      if (rompVan(a.id) === rompVan(b.id)) continue;
      if ([0, 1, 2].some((k) => a.min[k]! >= b.max[k]! - grens || b.min[k]! >= a.max[k]! - grens)) continue;
      const d = overlapDiepte(a, b, grens);
      if (d > 0) uit.push(`${stand}: ${a.id} en ${b.id} ${Math.round(d * 100) / 100} mm door elkaar`);
    }
  }
  return uit;
}
