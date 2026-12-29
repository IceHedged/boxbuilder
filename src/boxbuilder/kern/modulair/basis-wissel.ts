// H27.31, RP6 (V521): het wisselen van basis (hierheen uit toren.ts, onderhoud 0.9.9). Geen DOM.
import type { Ontwerp, Parameter } from "../ontwerp";
import { BAKKENTOREN_INVOER, BAKKENTOREN_NIEUW } from "../templates/bakkentoren";
import type { TemplateMelding } from "../templates/type";
import { VORM_REGELS } from "../contract/vormen-regels";
import { BASIS, type Basis } from "./basis";
import { LADETOREN_INVOER, STANDAARD_MODULAIR, type Modulair } from "./boom";
import { meerRompen, rompenMetInhoud } from "./rompen";

/** RP6, H17.2: de invoer van de toren die geen standaardwaarde in het ontwerp heeft (ontbreekt = de standaard van H17.2). */
const TOREN_EIGEN = new Set(["bovenkant", "scharnierhoek", "vast", "hb", "c", "v", "j", "sd"]);

const par = (waarde: number): Parameter => ({ waarde, bron: "template", status: "vastgezet" });

export interface BasisWissel {
  ontwerp: Ontwerp;
  /** RP6: `basisMaat`: de maten die bij het wisselen hun standaard kregen. */
  meldingen: TemplateMelding[];
}

/**
 * RP6 (V521, MR22): wisselen van of naar een basis met meer rompen. Naar de toren: de ruimte van de doos wordt de eerste
 * romp (laag 1), de andere rompen zijn leeg; de toren krijgt zijn standaardinvoer (H17.2: Ab = Db = 117, n = 5, H = 160,
 * vo = vb = 1) en de app meldt het (`basisMaat`). Li, Wi en Hi blijven in het ontwerp bewaard (de toren leest ze niet):
 * terug naar bak, scharnier of magneet gelden zij weer. Terug: de eerste romp wordt de ruimte van de doos; hebben de
 * andere rompen inhoud: de code `basisRompen`. Past de inhoud daarna niet: het wisselen gaat door (het bouwen meldt het).
 */
export function basisWissel(o: Ontwerp, basis: Basis): BasisWissel | { weigering: "basisRompen" } {
  const m: Modulair = o.modulair ?? STANDAARD_MODULAIR;
  const naar = BASIS[basis];
  // LO1 (0.9.6): het veld `ladetoren` (het middendeel) hoort bij de basis ladetoren en gaat niet mee naar een andere basis
  // ZN1 (0.9.6): ook het veld `zwenk` (de hoogte van de bakken, de splitpen) hoort alleen bij de basis zwenk
  const { deksel: _d, rompen: _r, ladetoren: _l, zwenk: _z, ...rest } = m;
  void _d;
  void _r;
  void _l;
  void _z;
  if (naar.rompen === "een") {
    // terug: de andere rompen moeten leeg zijn
    if (meerRompen(o) && rompenMetInhoud(o).length) return { weigering: "basisRompen" };
    const nieuw: Modulair = naar.deksel === "keuze" && m.deksel !== undefined ? { ...rest, deksel: m.deksel, basis } : { ...rest, basis };
    // de doos krijgt haar eigen invoer terug (bewaard); ontbreekt die (een toren uit een bestand): de invoer van de Lege basisdoos (MU12)
    const mist = (["Li", "Wi", "Hi"] as const).filter((k) => o.parameters[k] === undefined);
    const standaard = { Li: 200, Wi: 130, Hi: 70 };
    const parameters = mist.length ? { ...o.parameters, ...Object.fromEntries(mist.map((k) => [k, par(standaard[k])])) } : o.parameters;
    return { ontwerp: { ...o, parameters, modulair: nieuw }, meldingen: mist.length ? [{ code: "basisMaat", waarden: { maten: mist.join(", ") } }] : [] };
  }
  if (BASIS[m.basis].rompen === naar.rompen) return { ontwerp: { ...o, modulair: { ...m, basis } }, meldingen: [] };
  // RP6: van de ene basis met meer rompen naar de andere (toren ↔ ladetoren): de namen van de rompen verschillen; hebben
  // de andere rompen inhoud, dan weigert de app zoals bij terug naar één romp (`basisRompen`)
  if (meerRompen(o) && rompenMetInhoud(o).length) return { weigering: "basisRompen" };
  // RP6, LO1 (0.9.6): naar de ladetoren: de ruimte van de doos wordt de linker romp, de rechter is leeg; Li, Wi en Hi
  // krijgen de standaard van de Ladetoren (één romp van binnen 100 × 80 × 132) en de app meldt het (`basisMaat`)
  if (naar.rompen === "twee") {
    const maten = Object.fromEntries(Object.entries(LADETOREN_INVOER).map(([k, w]) => [k, par(w)]));
    return { ontwerp: { ...o, parameters: { ...o.parameters, ...maten }, modulair: { ...rest, basis } }, meldingen: [{ code: "basisMaat", waarden: { maten: Object.keys(LADETOREN_INVOER).join(", ") } }] };
  }
  const eigen = VORM_REGELS.find((x) => x.vorm.rompen === naar.rompen)?.wissel;
  if (eigen) return eigen(o, rest, basis, par);
  // naar de toren: de standaard van H17.2 en van een nieuw ontwerp (BA3)
  const invoer: Record<string, number> = { ...BAKKENTOREN_INVOER, ...BAKKENTOREN_NIEUW };
  // RP6: de toren krijgt zijn STANDAARD (H17.2: dak, de hoogte H vast, de scharnierhoek achter, de helften om en om):
  // wat een eerdere toren in het ontwerp liet staan (deksel, vaste bakhoogte, een omgewisselde helft, eigen c, v, j,
  // sd), vervalt, anders is de toren half de standaard en half de oude. `hd` blijft: het is ook de rand van het losse
  // deksel van de basis bak (MR15)
  const oud = Object.fromEntries(Object.entries(o.parameters).filter(([k]) => !TOREN_EIGEN.has(k) && !/^helft\d+$/.test(k)));
  const parameters = { ...oud, ...Object.fromEntries(Object.entries(invoer).map(([k, w]) => [k, par(w)])) };
  return {
    ontwerp: { ...o, parameters, modulair: { ...rest, basis } },
    meldingen: [{ code: "basisMaat", waarden: { maten: Object.keys(BAKKENTOREN_INVOER).join(", ") } }],
  };
}
