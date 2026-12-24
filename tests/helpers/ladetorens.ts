// H27.31, LO1–LO3 (0.9.6, stap E): de ladetorens van de tests van de handleiding: het voorbeeld, een lege, de doos van de
// foto (docs/0.9.6/bron/ladetoren.jpg), ongelijke rompen en veel lades boven elkaar (LO3, V546).
import { vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import { gelijkeIndeling } from "../../src/boxbuilder/kern/bouwstenen/vakindeling";
import type { Ladetoren, Ruimte } from "../../src/boxbuilder/kern/modulair/boom";
import { voorbeeldRomp } from "../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../src/boxbuilder/kern/templates";

const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
export const LEEG = (): Ruimte => structuredClone(voorbeeldRomp("toren").modulair!.ruimte);
/** n lades boven elkaar aan de voorkant, elk niveau `hoogte` hoog (het bovenste is de rest); `laatste` = keuzes van de bovenste lade. */
export const reeks = (n: number, hoogte: number, lade: object = {}, laatste: object = {}): Ruimte =>
  ({
    ...LEEG(),
    inhoud: {
      "0.0": Array.from({ length: n }, (_, i) => ({
        ...(i > 0 ? { drager: "kort" } : {}),
        dek: { soort: "vast" },
        module: { soort: "lade", kant: "voor", ...lade, ...(i === n - 1 ? laatste : {}) },
        ...(i < n - 1 ? { hoogte: par(hoogte) } : {}),
      })),
    },
  }) as unknown as Ruimte;
export const ladetoren = (links: Ruimte, rechts: Ruimte, keuze?: Ladetoren, maten: Record<string, number> = {}): Ontwerp => {
  const o0 = voorbeeldRomp("ladetoren");
  const o: Ontwerp = {
    ...o0,
    parameters: { ...o0.parameters, ...Object.fromEntries(Object.entries(maten).map(([k, v]) => [k, par(v)])) },
    modulair: { ...o0.modulair!, ruimte: links, rompen: { rompRechts: { ruimte: rechts } }, ...(keuze ? { ladetoren: keuze } : {}) },
  };
  return vulBekleding(o, berekenTemplate(o));
};
const KNOP = { greep: "knop" };
const HALVE_MAAN = { greep: "halveMaan" };
const VAKKEN = (): Ruimte => ({ ...LEEG(), vakindeling: gelijkeIndeling("lengte", [1, 1]) }) as unknown as Ruimte;

export const LADETORENS: Record<string, () => Ontwerp> = {
  "het voorbeeld (5 lades per romp)": () => {
    const o = voorbeeldRomp("ladetoren");
    return vulBekleding(o, berekenTemplate(o));
  },
  leeg: () => ladetoren(LEEG(), LEEG()),
  "leeg met een lade onderin": () => ladetoren(LEEG(), LEEG(), { lade: {} }),
  "de foto (5 lades met knoppen, een lade onderin)": () => ladetoren(reeks(5, 26, KNOP), reeks(5, 26, KNOP), { lade: {} }),
  "de foto met een knop op de lade onderin en pen en lus": () => ladetoren(reeks(5, 26, KNOP), reeks(5, 26, KNOP), { lade: { greep: "knop" }, sluiting: "penLus" }),
  "ongelijk (5 links, 6 rechts met een frontplaat)": () => ladetoren(reeks(5, 26, KNOP), reeks(6, 21.5, KNOP, { frontplaat: { dikte: 3 } }), { lade: {} }),
  "10 lades per romp": () => ladetoren(reeks(10, 19), reeks(10, 19), undefined, { Hi: 200 }),
  "12 lades per romp": () => ladetoren(reeks(12, 19), reeks(12, 19), undefined, { Hi: 240 }),
  "lades links, rechts leeg": () => ladetoren(reeks(2, 60), LEEG()),
  "één lade per romp": () => ladetoren(reeks(1, 0), reeks(1, 0)),
  // V623, O-096-53 (BC19): lades met een halve maan; lusjes links
  "5 halve manen links, 3 rechts": () => ladetoren(reeks(5, 26, HALVE_MAAN), reeks(3, 40, HALVE_MAAN)),
  "5 lusjes links, 3 halve manen rechts": () => ladetoren(reeks(5, 26), reeks(3, 40, HALVE_MAAN)),
  vakken: () => ladetoren(VAKKEN(), VAKKEN()),
};
