// KaftCraft: proefboeken uit de patronen van tests/stab/referentie/patronen (dezelfde als in de mockup).
import { readdirSync, readFileSync } from "node:fs";
import type { PapierRegel } from "../../../src/boxbuilder/kern/papierbibliotheek";
import { boekmaatVan, doosinvoer, maakDoos, type Boekmaat } from "../../../src/kaft/kern/doos";
import { instVan, matenVan } from "../../../src/kaft/kern/maten";
import { nieuwKaftontwerp, type Kaftontwerp, type Scharniersoort } from "../../../src/kaft/kern/ontwerp";
import { plaatvlakken } from "../../../src/kaft/kern/reliefvlakken";
import { leesPatroon, type Patroon } from "../../../src/stab/kern/patroon";

const MAP = "tests/stab/referentie/patronen";
export const PATRONEN = new Map<string, Patroon>(
  readdirSync(MAP).filter((n) => n.endsWith(".json")).flatMap((n): [string, Patroon][] => {
    const r = leesPatroon(readFileSync(`${MAP}/${n}`, "utf8"));
    return r.ok ? [[r.patroon.name, r.patroon]] : [];
  }),
);
/** De dikte van G001, het garen van de mockup. */
export const GAREN = 0.8;
export interface Referentie {
  formaten: Record<string, number>;
  ontwerpen: {
    patroon: string; rug: number; omslag: string; T: number; W: number; c: number; draad: number; h: number; strook: Record<"voor" | "achter", number>; linnen: Record<"voor" | "achter", number>; hoek: number; fout: string[];
    keten: Record<"voor" | "achter", [string, number, number][]>; borden: [string, string, number, number, number][]; delen: [string, string, number, number][];
  }[];
  dozen: {
    patroon: string; rug: number; W: number; T: number; c: number; omslag: string; soort: "clamshell" | "chitsuA" | "chitsuB" | "chitsuC"; t: number; boekBuiten: Pick<Boekmaat, "hoogte" | "breedte" | "dikte">;
    doosBuiten: { lengte: number; breedte: number; hoogte: number }; karton: [string, number, number, number][]; meldingen: string[];
  }[];
}
export const REFERENTIE = JSON.parse(readFileSync("tests/kaft/referentie.json", "utf8")) as Referentie;

const SOORT: Record<string, Scharniersoort> = { enkel: "enkel", notebook: "notebook", vast: "geen" };
export function boek(patroon = "tornado-210", maat = 210, omslag = "enkel-vast", wijzig: Partial<Kaftontwerp> = {}): Kaftontwerp {
  const [voor, achter] = omslag.split("-").map((s) => SOORT[s]!) as [Scharniersoort, Scharniersoort];
  const p = PATRONEN.get(patroon);
  if (!p) throw new Error(`geen patroon ${patroon}`);
  return { ...nieuwKaftontwerp(p, maat), T: 12, sch: { voor: { soort: voor, k: 7, strip: 0 }, achter: { soort: achter, k: 7, strip: 0 } }, ...wijzig };
}
export function alles(S: Kaftontwerp, regel: (id: string) => PapierRegel | undefined = () => undefined) {
  const inst = instVan(S);
  const m = matenVan(S, inst, GAREN);
  const maat = boekmaatVan(S, m, inst);
  const doos = maakDoos(doosinvoer(S, m, maat, regel), regel, "nl");
  return { inst, m, maat, doos, platen: plaatvlakken(doos) };
}
export const papier = (id: string, extra: Partial<PapierRegel> = {}): PapierRegel => ({ id, naam: `Papier ${id}`, breedte: 500, hoogte: 700, soort: "papier", kleur: "#336699", origineel: "", werkbeeld: "", toegevoegd: "", ...extra });
