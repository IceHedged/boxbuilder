// H27.31, RP3, RP5 (0.9.6, stap D; V581): de schuiven van het venster Open en dicht bij een doos met meer rompen (toren,
// zwenkniveaus, ladetoren). Elke schuif heet naar wat zij beweegt (Lade, Inzet, Losse bak, Klep …) en noemt haar romp
// ("Romp links · Lade 3", "Bak 2 · Klep"); de nummers tellen per romp en per soort, vanaf 1. Een romp of een zwenkbak
// die apart kan draaien (twee of meer vrije scharnieren van de basis; KB5 keurt elk apart, RP4) en elke klep of elk
// deurtje krijgt een eigen schuif. Een doos met één romp: `bewegingNamen` (bediening.ts), zoals altijd (G22). Geen DOM.
import type { Ontwerp } from "../ontwerp";
import type { TemplateResultaat } from "../templates/type";
import { ROMP_TEKEN } from "./boom";
import { BAK_BEWEGING } from "./module/lade";
import { vormVanOntwerp } from "../contract/vormen";
import { eersteRomp, meerRompen, rompNamen } from "./rompen";
import { rompNaam, type RompNaam } from "./romp-bediening";

/** De sleutel (i18n) van de naam van een schuif. */
export type SchuifSleutel =
  | "drie-d.lade"
  | "drie-d.deksel"
  | "drie-d.bak"
  | "box.schuif.middenLade"
  | "box.gr.inzet"
  | "box.gr.plateau"
  | "box.klep.schuif"
  | "box.klep.los"
  | "box.klep.vals"
  | "box.losseWand"
  | "box.gr.klep"
  | "box.gr.deur"
  | "box.schuif.romp";

/** Eén schuif: de beweging (`id` van de lade of van het scharnier), haar naam, haar nummer (bij meer van één soort in de romp) en haar romp. */
export interface Schuif {
  id: string;
  soort: "lade" | "scharnier";
  sleutel: SchuifSleutel;
  nummer?: number;
  romp?: RompNaam;
}

const LADE_SOORTEN: [string, SchuifSleutel][] = [
  [BAK_BEWEGING, "drie-d.bak"],
  ["inzet.", "box.gr.inzet"],
  ["plateau.", "box.gr.plateau"],
  ["schuif.", "box.klep.schuif"],
  ["dekseltje.", "box.klep.los"],
  ["vals.", "box.klep.vals"],
  ["losseWand.", "box.losseWand"],
];

/** RP5: de romp en de rest van een id ("laag2~bak.0.0.0" → laag2 en "bak.0.0.0"); zonder tilde: de eerste romp. */
function splits(o: Ontwerp, id: string): { romp: string; rest: string } {
  const i = id.indexOf(ROMP_TEKEN);
  return i < 0 ? { romp: eersteRomp(o), rest: id } : { romp: id.slice(0, i), rest: id.slice(i + 1) };
}

/**
 * RP3, RP5 (V581): de schuiven van een doos met meer rompen, in de volgorde van het venster: eerst de rompen en de
 * zwenkbakken die apart draaien, dan de kleppen en de deurtjes, dan elke beweging van `r.lades`. Eén romp: een lege lijst.
 */
export function schuiven(o: Ontwerp, r: Pick<TemplateResultaat, "scharnieren" | "lades">): Schuif[] {
  if (!meerRompen(o)) return [];
  const rompen = rompNamen(o);
  const uit: Schuif[] = [];
  const vrij = (r.scharnieren ?? []).filter((s) => !s.recht);
  // RP4: een romp apart alleen als er meer dan één vrij scharnier van de basis is (anders is het de schuif Open – dicht)
  const basis = vrij.filter((s) => !s.module);
  if (basis.length > 1) {
    for (const s of basis) {
      // LO2: het scharnier van de linker romp van de ladetoren heet "rompLinks"; haar romp is de eerste (het segment "bak")
      const romp = rompen.find((n) => s.id === n || s.id.startsWith(`${n}.`)) ?? vormVanOntwerp(o).rompVanScharnier?.(o, s.id);
      if (romp) uit.push({ id: s.id, soort: "scharnier", sleutel: "box.schuif.romp", romp: vormVanOntwerp(o).schuifRomp?.(o, s.id) ?? rompNaam(o, romp) });
    }
  }
  for (const s of vrij.filter((x) => x.module)) {
    const { romp, rest } = splits(o, s.id);
    const sleutel: SchuifSleutel | undefined = rest.startsWith("klep.") ? "box.gr.klep" : rest.startsWith("deurtje.") ? "box.gr.deur" : undefined;
    if (sleutel) uit.push({ id: s.id, soort: "scharnier", sleutel, romp: rompNaam(o, romp) });
  }
  for (const l of r.lades ?? []) {
    const eigen = vormVanOntwerp(o).schuifNaam?.(l.id);
    if (l.id === "deksel") uit.push({ id: l.id, soort: "lade", sleutel: "drie-d.deksel" });
    else if (eigen) uit.push({ id: l.id, soort: "lade", sleutel: eigen });
    else {
      const { romp, rest } = splits(o, l.id);
      uit.push({ id: l.id, soort: "lade", sleutel: LADE_SOORTEN.find(([voor]) => rest.startsWith(voor))?.[1] ?? "drie-d.lade", romp: rompNaam(o, romp) });
    }
  }
  // de nummers: per romp en per soort, vanaf 1, alleen als er meer zijn
  const groep = (x: Schuif) => `${x.romp?.sleutel ?? ""}|${x.romp?.nummer ?? ""}|${x.sleutel}`;
  const tel = new Map<string, number>();
  for (const x of uit) tel.set(groep(x), (tel.get(groep(x)) ?? 0) + 1);
  const nu = new Map<string, number>();
  return uit.map((x) => {
    if (x.sleutel === "box.schuif.romp" || (tel.get(groep(x)) ?? 0) < 2) return x;
    const n = (nu.get(groep(x)) ?? 0) + 1;
    nu.set(groep(x), n);
    return { ...x, nummer: n };
  });
}
