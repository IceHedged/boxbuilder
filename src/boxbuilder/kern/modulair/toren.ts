// H27, 27.31 TO1, TO2 en RP6 (V516, V521–V523; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): de regels van de
// basis toren: wat in een bak van de toren mag (TO2), de vrije hoogte boven een bak, de remedie van een kader in een
// torenbak (TO1) en het wisselen van en naar een basis met meer rompen (RP6). Zuivere functies, geen DOM.
import { standaardInstellingen, type Ontwerp, type Parameter } from "../ontwerp";
import { BAKKENTOREN_INVOER, BAKKENTOREN_NIEUW, helftVan, torenMaten } from "../templates/bakkentoren";
import type { TemplateMelding } from "../templates/type";
import { BASIS, type Basis } from "./basis";
import { LADETOREN_INVOER, STANDAARD_MODULAIR, type Modulair, type Niveau } from "./boom";
import { doosMaten } from "./cellen";
import { LUCHT } from "./module/gedeeld";
import { alleRompen, laagVan, meerRompen, metTorenInvoer, padInRomp, rompenMetInhoud } from "./rompen";

/** TO2: een weigering van de toren: de code (i18n `weiger.<code>.reden` en `.remedie`), het pad van de cel en de waarden. */
export interface Torenfout {
  code: "torenKlepDak" | "torenKlepLaag" | "torenLadeWand" | "torenLadeLaag" | "torenLadeGreep" | "torenVrijeHoogte";
  pad: string;
  /** TO2 (c): de remedie hangt af van dak of deksel; ontbreekt: `weiger.<code>.remedie`. */
  remedie?: string;
  waarden: Record<string, number | string>;
}

/**
 * TO2 (c), BA7: de vrije hoogte boven bak k: de afstand van zijn bovenrand tot de onderkant van de eerstvolgende hogere
 * bak in dezelfde helft; is die er niet: tot de onderkant van het dak, of (bij een deksel: het deksel is af) onbeperkt.
 * Bij de standaardverdeling is dat hb + 2v′ (BT-a: 30 + 2 = 32).
 */
export function vrijeHoogte(o: Ontwerp, k: number): number {
  const ot = metTorenInvoer(o);
  const t = ot.instellingen.t ?? standaardInstellingen.t;
  const { n, dak, vo, hb, vTussen, H } = torenMaten(ot);
  // BA7 (H17.3): de onderkant van bak i
  const y0 = (i: number) => (dak ? t + vo : 0) + (i - 1) * (hb + vTussen);
  const boven = y0(k) + hb;
  for (let j = k + 1; j <= n; j++) if (helftVan(ot, j) === helftVan(ot, k)) return y0(j) - boven;
  return dak ? H - t - boven : Infinity;
}

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/**
 * TO2 (a)–(c): wat in de bakken van een toren niet mag, per cel van een bak (de cellen in een losse bak volgen hun bak).
 * (a) een klep of dekseltje: alleen op de bovenste bak en alleen met een deksel; (b) een lade: alleen in bak 1 in helft A,
 * aan de open kant (voor), zonder knop en zonder frontplaat; (c) een losse bak, een plateau of een inzet moet uit de bak
 * kunnen: zijn hoogte + 12 lucht (MR8) binnen de vrije hoogte. Een andere basis: geen.
 */
export function torenFouten(o: Ontwerp): Torenfout[] {
  if (BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen !== "lagen") return [];
  const ot = metTorenInvoer(o);
  const t = ot.instellingen.t ?? standaardInstellingen.t;
  const { n, dak } = torenMaten(ot);
  const uit: Torenfout[] = [];
  for (const r of alleRompen(ot)) {
    const k = laagVan(r.romp)!;
    const ruimte = r.ontwerp.modulair!.ruimte;
    const metInhoud = Object.values(ruimte.inhoud).some((niveaus) => niveaus.some((x: Niveau) => x.module || x.dek));
    if (!metInhoud) continue;
    const helft = helftVan(ot, k);
    const vrij = vrijeHoogte(ot, k);
    const cellen = new Map(doosMaten(r.ontwerp).vakken.flatMap((v) => v.niveaus.map((c) => [c.pad, c] as const)));
    for (const [sleutel, niveaus] of Object.entries(ruimte.inhoud)) {
      niveaus.forEach((niveau, i) => {
        const binnen = `${sleutel}.${i}`;
        const pad = padInRomp(ot, r.romp, binnen);
        const waarden = { bak: k };
        // TO2 (a): een klep of een dekseltje
        if (niveau.dek && (niveau.dek.soort === "klep" || niveau.dek.soort === "los")) {
          if (dak) uit.push({ code: "torenKlepDak", pad, waarden });
          else if (k !== n) uit.push({ code: "torenKlepLaag", pad, waarden });
        }
        const m = niveau.module;
        if (!m) return;
        if (m.soort === "lade") {
          // TO2 (b): alleen bak 1 in helft A, door de lange wand die niet tegen de toren zit (voor), met een lusje of een halve maan
          if (k !== 1 || helft !== "A") uit.push({ code: "torenLadeLaag", pad, waarden });
          else if (m.kant !== "voor") uit.push({ code: "torenLadeWand", pad, waarden });
          else if (m.greep === "knop" || m.frontplaat) uit.push({ code: "torenLadeGreep", pad, waarden });
          return;
        }
        // TO2 (c): uitnemen: de hoogte van het deel (karton) + 12 lucht
        const c = cellen.get(binnen);
        const hoogte = m.soort === "bak" ? (c?.bak ? c.bak.maten.Hi + (c.bak.bron.dikte ?? t) : undefined) : m.soort === "inzet" ? c?.inzet?.maten.hoogte : t;
        if (hoogte === undefined || hoogte <= 0) return;
        const nodig = r6(hoogte + LUCHT);
        if (nodig > vrij + 1e-9) uit.push({ code: "torenVrijeHoogte", pad, remedie: `weiger.torenVrijeHoogte.remedie.${dak ? "dak" : "deksel"}`, waarden: { ...waarden, nodig, vrij: r6(vrij) } });
      });
    }
  }
  return uit;
}

/**
 * TO1: de kaders van MA8 over een MAAT in de hoogte (een niveau, een losse bak, een opening of een plateau wordt te laag)
 * en over een maat in de lengte of de breedte (een vak, een klep of een opening wordt te smal). Een kader dat TELT (ten
 * hoogste 3 niveaus, ten hoogste 3 bakken in elkaar) of over de plaats gaat (de valse bodem), is geen kader over een
 * maat: het houdt zijn eigen reden en remedie (een hogere of bredere toren lost het niet op).
 */
const KADER_HOOGTE = new Set(["niveauhoogte", "bakhoogte", "openingLaag", "plateauHoog"]);
const KADER_BREEDTE = new Set(["vak", "klep", "openingSmal"]);

/**
 * TO1: de remedie van een kader in een torenbak: over de hoogte "Kies minder lagen of maak de toren hoger", over de
 * lengte of de breedte "Kies minder vakken of maak de toren breder"; een ander kader houdt zijn eigen remedie (undefined).
 * LC6: het kader van de lade gaat over beide (ten minste 15 hoog en 30 breed): de waarden zeggen welke maat te klein is;
 * de hoogte gaat voor.
 */
export function torenKaderRemedie(code: string, waarden?: Record<string, number | string>): "torenKaderHoogte" | "torenKaderBreedte" | undefined {
  if (code === "lade") {
    const kleiner = (maat: string, min: string) => typeof waarden?.[maat] === "number" && typeof waarden[min] === "number" && (waarden[maat] as number) < (waarden[min] as number) - 1e-9;
    return kleiner("hoogte", "minHoogte") ? "torenKaderHoogte" : kleiner("lengte", "minLengte") ? "torenKaderBreedte" : undefined;
  }
  return KADER_HOOGTE.has(code) ? "torenKaderHoogte" : KADER_BREEDTE.has(code) ? "torenKaderBreedte" : undefined;
}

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
  // RP6, ZN1 (0.9.6, V521): naar de zwenkniveaus: de ruimte van de doos blijft de doos (de eerste romp), de bakken zijn
  // leeg; Li, Wi en Hi blijven, alleen de hoogte van de bakken en de splitpen krijgen hun standaard (`basisMaat`).
  // Ontbreken Li, Wi of Hi (een toren uit een bestand): de invoer van de Lege basisdoos
  if (naar.rompen === "zwenk") {
    const mist = (["Li", "Wi", "Hi"] as const).filter((k) => o.parameters[k] === undefined);
    const standaard = { Li: 200, Wi: 130, Hi: 70 };
    const parameters = mist.length ? { ...o.parameters, ...Object.fromEntries(mist.map((k) => [k, par(standaard[k])])) } : o.parameters;
    return { ontwerp: { ...o, parameters, modulair: { ...rest, basis } }, meldingen: [{ code: "basisMaat", waarden: { maten: [...mist, "hb", "splitpen"].join(", ") } }] };
  }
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

/**
 * SI2 (V537): voetjes onder de doos: bij een basis waar helften of rompen over de tafel draaien (de toren) geweigerd:
 * de code `voetjesBasis` (reden en remedie in i18n). De voetjes zelf komen in een latere stap (SI2); de regel staat in de
 * tabel BASIS (`voetjes`).
 */
export const voetjesFout = (o: Pick<Ontwerp, "modulair">): "voetjesBasis" | undefined => (BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].voetjes ? undefined : "voetjesBasis");
