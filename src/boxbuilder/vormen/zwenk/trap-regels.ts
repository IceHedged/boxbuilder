// H27, 27.35 AT1, AT3, AT4, AT7, AK7, BO2, BO5, KA3 (0.9.12, fase E): de trappen van een ontwerp: welke bakjes aan welk
// armstel hangen, met hun maten (koppeling/trap.ts), en wat daarbij geweigerd of gemeld wordt. Dit bestand hoort bij de
// laag van de regels. Zuivere functies, geen DOM. Alle maten in mm.
import { rondKarton } from "../../kern/afronden";
import { ZWENK, ZWENK_SPLITPEN } from "../../kern/modulair/boom";
import { rompSoorten } from "../../kern/modulair/rompen";
import { P, standaardInstellingen, type Ontwerp } from "../../kern/ontwerp";
import type { Controlefout } from "./controles";
import { TRAP, trapMaten, type TrapMaten } from "./koppeling/trap";
import { opbouwVan, werkwijze, type Armstel } from "./opbouw";
import { ARMSTEL, armstelKeuze, DOOS, randOpTafel, rompMaten, spleetTotWand, type RompMaat } from "./zones";

/** AT1: één trap: het armstel, de ouder, de bakjes van onder naar boven, de velden van het armstel en de maten. */
export interface Trapstel {
  armstel: string;
  ouder: RompMaat;
  rompen: RompMaat[];
  keuze: Required<Armstel>;
  m: TrapMaten;
  /** ZO8 (onder een kap): de strips liggen binnen de wand van de ouder, met zoveel ruimte ertussen. */
  spleet?: number;
}

/** AT1, AK7, BO2: elke trap van het ontwerp: per armstel en per ouder één, in de volgorde van de boom. Dezelfde invoer als het bouwen. */
export function trapStellen(o: Ontwerp): Trapstel[] {
  const ob = opbouwVan(o);
  const w = werkwijze(o);
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const { rompen } = rompMaten(o);
  const groepen = new Map<string, RompMaat[]>();
  for (const r of rompen) {
    const kp = r.knoop?.koppeling;
    if (kp?.soort !== "zwenk" || ob.armstellen?.[kp.armstel]?.soort !== "trap") continue;
    const sleutel = `${kp.armstel}|${r.ouder}`;
    groepen.set(sleutel, [...(groepen.get(sleutel) ?? []), r]);
  }
  return [...groepen].flatMap(([sleutel, leden]): Trapstel[] => {
    const armstel = sleutel.slice(0, sleutel.indexOf("|"));
    const ouder = rompen.find((x) => x.naam === leden[0]!.ouder);
    if (!ouder) return [];
    const keuze = armstelKeuze(ob.armstellen![armstel], w);
    const b = leden[0]!.bak.bekleed;
    const spleet = spleetTotWand(leden[0]!, ouder, keuze.lagen, t);
    const m = trapMaten({ ouder: ouder.bak.bekleed.lengte, lengte: b.lengte, h: b.hoogte, n: leden.length, openHoek: keuze.openHoek, nok: keuze.nok, t, p: P, lagen: keuze.lagen, breedte: keuze.breedte, splitpen: keuze.splitpen, gatSpel: w.gatSpel, spreiden: w.spreiden, ...(w.been !== undefined ? { been: w.been } : {}), ...(spleet !== undefined ? { spleet } : {}) });
    return [{ armstel, ouder, rompen: leden, keuze, m, ...(spleet !== undefined ? { spleet } : {}) }];
  });
}

export type Trapcode = "trapAantal" | "trapGelijk" | "trapHoek" | "trapOpenHoek" | "trapLengte" | "zwenkHoogte" | "opbouwMaatKlein" | "opbouwArmstelMaat" | "zwenkSplitpen";

/** AT7: de kleinste Li van de ouder van deze trap: haar bakjes volgen haar lengte. */
export const trapKleinsteLengte = (o: Ontwerp, s: Trapstel): number => rondKarton(s.m.kleinsteOuder - 2 * P - 2 * (o.instellingen.t ?? standaardInstellingen.t), "om");

/** AT3, ZN2: de laagste wand (karton) van een bakje: 12 onder en 12 boven het draaipunt. */
const MIN_BAK = rondKarton(2 * ZWENK.rand - P, "om");

/**
 * AT7, FA24: de kleinste trap bij deze lagen, open hoek en stopnok: 2 bakjes, de laagste wand en de smalste strip waarbij zij past,
 * met de kleinste Li van haar ouder. Zo noemt een weigering wat er kleiner kan. `s`: de trap van nu (groter kan altijd).
 */
export function trapKleinst(o: Ontwerp, s: Trapstel): { lengte: number; hb: number; breedte: number } {
  const w = werkwijze(o);
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const breedte = Math.min(ARMSTEL.breedteMin, s.keuze.breedte);
  const nu = s.rompen[0]!.bak.karton.hoogte;
  const ouder = s.ouder.bak.bekleed.lengte;
  // (ZO8, FA25: onder een kap springt het bakje in en liggen de strips binnen; een vastgezette Li van de bakjes telt hier niet: de kleinste trap volgt de ouder)
  const bakje = s.rompen[0]!;
  const lengte = bakje.knoop?.maten?.Li === undefined ? bakje.bak.bekleed.lengte : ouder - 2 * (bakje.inspringing?.kops ?? 0);
  for (let hb = MIN_BAK; hb <= nu; hb += 0.5) {
    const m = trapMaten({ ouder, lengte, h: hb + P, n: TRAP.min, openHoek: s.keuze.openHoek, nok: s.keuze.nok, t, p: P, lagen: s.keuze.lagen, breedte, splitpen: s.keuze.splitpen, gatSpel: w.gatSpel, spreiden: w.spreiden, ...(s.spleet !== undefined ? { spleet: s.spleet } : {}) });
    if (m.nokPast) return { lengte: trapKleinsteLengte(o, { ...s, m }), hb, breedte };
  }
  return { lengte: trapKleinsteLengte(o, s), hb: nu, breedte: s.keuze.breedte };
}

/**
 * AT1, AT3, AT4, AT7, AK7: wat bij een trap niet mag; zij wordt dan niet gebouwd. `trapAantal`: geen 2 tot en met 4
 * bakjes. `trapGelijk`: de bakjes zijn niet één soort (maten en inhoud), of het armstel draagt bakjes op twee ouders.
 * `zwenkHoogte`: rond een draaipunt blijft geen 12 over (ZN2); FA25: onder een kap raakt de strip de bodem van de doos. `opbouwArmstelMaat`, `zwenkSplitpen`: het kader van AK7.
 * `trapHoek`: de open hoek buiten 90° tot en met 120° (voorlopig), of bij deze strip geen plaats voor de stopnok. FA24: zonder stopnok
 * telt alleen de open hoek (`trapOpenHoek`).
 * `trapLengte`: het laatste draaipunt blijft geen 12 van het eind van het bakje: met de kleinste Li van de ouder (een
 * vastgezette Li van de bakjes, of een bakje dat te ver naar het midden begint: `opbouwMaatKlein`), en met de kleinste trap die kan (`trapKleinst`).
 */
export function trapFouten(o: Ontwerp): Controlefout<Trapcode>[] {
  const stellen = trapStellen(o);
  if (!stellen.length) return [];
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const soorten = rompSoorten(o);
  const uit: Controlefout<Trapcode>[] = [];
  for (const [i, s] of stellen.entries()) {
    const romp = s.rompen[0]!.naam;
    const { keuze, m } = s;
    if (s.rompen.length < TRAP.min || s.rompen.length > TRAP.max) uit.push({ code: "trapAantal", romp, waarden: { aantal: s.rompen.length, min: TRAP.min, max: TRAP.max } });
    const eenSoort = soorten.some((x) => s.rompen.every((r) => x.rompen.includes(r.naam)));
    if (!eenSoort || stellen.findIndex((x) => x.armstel === s.armstel) !== i) uit.push({ code: "trapGelijk", romp, waarden: {} });
    const kader = uit.length;
    for (const [maat, w, min, max] of [["lagen", keuze.lagen, ARMSTEL.lagenMin, ARMSTEL.lagenMax], ["breedte", keuze.breedte, ARMSTEL.breedteMin, ARMSTEL.breedteMax]] as const) {
      if (!(w >= min - 1e-9 && w <= max + 1e-9 && (maat === "breedte" || Number.isInteger(w)))) uit.push({ code: "opbouwArmstelMaat", romp, waarden: { maat, waarde: w, min, max } });
    }
    if (!(keuze.splitpen >= ZWENK_SPLITPEN.min && keuze.splitpen <= ZWENK_SPLITPEN.max)) uit.push({ code: "zwenkSplitpen", romp, waarden: { doorsnee: keuze.splitpen, min: ZWENK_SPLITPEN.min, max: ZWENK_SPLITPEN.max } });
    // AT3, ZN2: in een bakje 15 eronder (een laag bakje: 12) en 12 erboven; in de ouder (h − 15) erboven en 12 eronder
    const hb = s.rompen[0]!.bak.karton.hoogte;
    // (FA25: onder een kap liggen de strips in de doos: de hoek van een strip blijft boven haar beklede bodem; naar boven op 0,1)
    const onderRand = s.spleet !== undefined ? Math.max(ZWENK.rand, Math.ceil((t + 2 * P + Math.SQRT1_2 * keuze.breedte + P) * 10 - 1e-9) / 10) : s.ouder.laag === 0 ? randOpTafel(o, keuze.breedte) : ZWENK.rand;
    // (een vastgezette Hi: de kleinste Hi; zij is een dikte kleiner dan de wand)
    const Hi = s.rompen[0]!.knoop?.maten?.Hi;
    if (hb < MIN_BAK - 1e-9 && Hi !== undefined) uit.push({ code: "opbouwMaatKlein", romp, waarden: { maat: "Hi", waarde: Hi, min: MIN_BAK - t } });
    else if (hb < MIN_BAK - 1e-9) uit.push({ code: "zwenkHoogte", romp, waarden: { deel: "bak", hoogte: hb, min: MIN_BAK } });
    else if (s.ouder.bak.bekleed.hoogte < m.diep + onderRand - 1e-9) uit.push({ code: "zwenkHoogte", romp, waarden: { deel: "doos", hoogte: s.ouder.bak.bekleed.hoogte, min: m.diep + onderRand } });
    // (de nok en de lengte rekenen met een hoogte en een breedte binnen hun kader)
    if (uit.length > kader) continue;
    if (!m.nokPast) uit.push({ code: keuze.nok ? "trapHoek" : "trapOpenHoek", romp, waarden: { hoek: keuze.openHoek, min: TRAP.hoek.min, max: TRAP.hoek.max } });
    else if (!m.past) {
      const nodig = rondKarton(m.kleinsteBakje - 2 * P - 2 * t, "om");
      // (een vastgezette Li, of een bakje dat met `korter` te ver van de kopwand van de ouder begint: een langere ouder helpt dan niet)
      const teKort = s.rompen[0]!.knoop?.maten?.Li !== undefined || s.ouder.bak.bekleed.lengte >= m.kleinsteOuder - 1e-9;
      if (teKort && nodig <= s.ouder.bak.bekleed.lengte - 2 * P - 2 * t + 1e-9) uit.push({ code: "opbouwMaatKlein", romp, waarden: { maat: "Li", waarde: s.rompen[0]!.Li, min: nodig } });
      else {
        const k = trapKleinst(o, s);
        uit.push({ code: "trapLengte", romp, waarden: { lengte: s.ouder.Li, min: trapKleinsteLengte(o, s), kleinst: k.lengte, hb: k.hb, breedte: k.breedte } });
      }
    }
  }
  return uit;
}

/** AT7, FA9: wat het venster Opbouw bij een bakje van een trap zegt: haar kleinste maten, en waarom zij niet gebouwd is. Geen bakje van een trap: undefined. */
export function trapUitleg(o: Ontwerp, romp: string): { opDoos: boolean; kleinst: { min: number } & ReturnType<typeof trapKleinst>; fout?: Controlefout<Trapcode> } | undefined {
  const s = trapStellen(o).find((x) => x.rompen.some((r) => r.naam === romp));
  if (!s) return undefined;
  const { lengte, ...rest } = trapKleinst(o, s);
  const fout = trapFouten(o).find((f) => s.rompen.some((r) => r.naam === f.romp));
  return { opDoos: s.ouder.naam === DOOS, kleinst: { min: trapKleinsteLengte(o, s), lengte, ...rest }, ...(fout ? { fout } : {}) };
}

/** BO5: het been van de splitpen te kort voor de strip, de wand en het spreiden: de melding `splitpenKort`, per trap. */
export function trapSplitpenKort(o: Ontwerp): Controlefout<"splitpenKort">[] {
  return trapStellen(o).flatMap((s) => {
    const { lengte, nodig } = s.m.splitpen;
    return nodig !== undefined && lengte < nodig - 1e-9 ? [{ code: "splitpenKort" as const, romp: s.rompen[0]!.naam, waarden: { been: lengte, nodig, lagen: s.keuze.lagen } }] : [];
  });
}
