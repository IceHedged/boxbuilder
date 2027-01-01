// H27, 27.31 (de bouwvolgorde van de zwenkniveaus) en 27.35 HB2, BO15, BO16 (0.9.12, fase D): de notities van de zwenkdoos bij
// een stap van een losse romp: dat zij al aan de armen hangt, en hoe een voorgeboorde wand moet staan. Dit bestand hoort
// bij de lichte laag: geen import van de regels. Zuivere functies, geen DOM. Alle maten in mm.
import type { HStap, Tekst } from "../../kern/handleiding";
import type { RompDeel } from "../../kern/modulair/module/gedeeld";
import type { TemplateResultaat } from "../../kern/templates/type";
import { boorgatenInBlokken } from "./boorgaten";
import { isOpbouwPlan } from "./splitpennen";
import { handvatRompNotities } from "./handvatnotities";
import { isTrapBinnen, voorBinnenpapier } from "./kapstappen";

type Doos = Pick<TemplateResultaat, "modulair" | "blokken" | "karton">;
const mm = (x: number) => String(Math.round(x * 10) / 10).replace(".", ",");

/**
 * BO15, BO16: bij boren zitten de gaten in de wanden vóór het bouwen. Per code van een wand van deze romp: hoe hoog de gaten
 * boven de onderrand horen, en of een wand die andersom staat, niet past (de gaten zijn niet gelijk naar beide einden).
 */
export function gatenNotities(r: Doos, deel: Pick<RompDeel, "voor">): Tekst[] {
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  const van = (id: string) => id.slice(0, id.indexOf("~") + 1);
  const wanden = new Map<string, { code: string; gaten: { x: number; y: number; d: number }[] }>();
  for (const g of boorgatenInBlokken(r)) {
    if (van(g.blok) !== deel.voor || perId.get(g.blok)?.groep !== "bak") continue;
    const w = wanden.get(g.blok) ?? { code: g.code, gaten: [] };
    w.gaten.push(g);
    wanden.set(g.blok, w);
  }
  return [...new Set([...wanden.values()].map((w) => w.code))].map((code): Tekst => {
    const w = [...wanden.values()].find((x) => x.code === code)!;
    const lengte = r.karton.find((k) => k.code === code)?.lengte ?? 0;
    const midden = w.gaten.every((a) => w.gaten.some((b) => Math.abs(lengte - a.x - b.x) < 0.1 && a.d === b.d));
    return { sleutel: `nodig.gatenWand${midden ? "" : "Eind"}`, waarden: { code, y: [...new Set(w.gaten.map((g) => mm(g.y)))].join(" / ") } };
  });
}

/** De aansluiting `rompNotities`: (1) 27.31: na de splitpennen hangt de romp aan de armen; het beeld toont haar los. (2) BO16: de gaten bij het bouwen. */
export function rompNotities(r: Doos, deel: RompDeel, s: Pick<HStap, "soort" | "onderdeel" | "fase" | "samenvoeging" | "vlak">, naMontage: boolean): Tekst[] {
  // FA33, HB5: het vel om het handvatschot, en het gewicht ernaast
  const handvat = handvatRompNotities(r, deel.voor, s);
  return handvat.length ? [...eigenNotities(r, deel, s, naMontage), ...handvat] : eigenNotities(r, deel, s, naMontage);
}

function eigenNotities(r: Doos, deel: RompDeel, s: Pick<HStap, "soort" | "onderdeel" | "fase">, naMontage: boolean): Tekst[] {
  if (naMontage) {
    // 27.35, HB7: de strips van een trap in plaats van armen; een bakje hangt aan de strips en rust, met de trap dicht, op de rand eronder
    const plan = r.modulair?.zwenk;
    // OB8, SI2: de romp onder de doos hangt nergens aan: haar "montage" is het plakken van de voetjes
    if (plan?.onder?.romp === deel.romp) return [];
    const draagt = (plan?.bakken ?? []).filter((b) => (b.maten?.ouder ?? "bak") === (deel.voor === "" ? "bak" : deel.romp));
    const strips = draagt.length > 0 && draagt.every((b) => b.trap);
    // (FA25: onder een kap is het eerste bakje smaller dan de doos: het rust op twee stroken restkarton, niet op de rand)
    if (plan?.bakken.some((b) => b.trap && b.romp === deel.romp)) return [{ sleutel: `zwenk.notitie.bakje${(plan.trappen ?? []).some((x) => isTrapBinnen(x) && x.rompen[0] === deel.romp) ? "Kap" : ""}` }];
    if (deel.voor !== "" && !plan?.bakken.some((b) => b.romp === deel.romp)) return [{ sleutel: `zwenk.notitie.${strips ? "bakStrips" : "bakArmen"}` }];
    // (AK6: na "zwenk … open" staan de bakken open: zij gaan eerst dicht, op de rand eronder; de standaard houdt haar tekst, G22)
    return [{ sleutel: `zwenk.notitie.${deel.voor === "" ? (strips ? "doosStrips" : "doos") : isOpbouwPlan(r) ? "bakDicht" : "bak"}` }];
  }
  // BO17, FA25: de strips komen pas na het binnenpapier van hun ouder: eerst de gaten open
  if (s.soort === "bekleed" && s.fase === 6 && s.onderdeel === "bak") return voorBinnenpapier(r, deel.romp);
  return s.soort === "bouw" && s.onderdeel === "bak" && s.fase === 1 ? gatenNotities(r, deel) : [];
}
