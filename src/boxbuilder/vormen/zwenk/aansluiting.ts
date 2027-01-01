// De aansluiting van de regels van de zwenkdoos op de gedeelde code (kern/contract/vorm.ts, register vormen-regels.ts): bouwen
// (H2) en bedienen (H3). De regels zelf staan in regels.ts. Geen DOM.
import type { VormRegels } from "../../kern/contract/vorm";
import type { Ontwerp } from "../../kern/ontwerp";
import { ZWENKDOOS } from ".";
import { zwenkInBeeld, zwenkPlafond } from "./beeld";
import { metHandvatNaam } from "../../kern/modulair/module/handvat";
import type { BasisMaat } from "../../kern/modulair/romp-bediening";
import { ZWENK, ZWENK_SPLITPEN } from "../../kern/modulair/boom";
import { metArmNamen, metArmSoorten } from "./namen";
import { metKapDelen, metKnijpers, metVoetjesMontage } from "./bouwhulp";
import { metKlepstop, metRompModules } from "./modules";
import { heeftOpbouw, opbouwVan } from "./opbouw";
import { isOpbouwWijziging, pasOpbouw, type OpbouwWijziging } from "./opbouw-bediening";
import { bewaarRomp, plaatsRomp, type RompPlaatsing } from "./romp-module";
import { bouwZwenk, metZwenk, splitpenBlokken, splitpenPast, zwenkBouwplan, zwenkFouten, zwenkfoutSleutel, zwenkKeuze, type ZwenkWijziging } from "./regels";
import { kopie } from "./zones";

/** ZN1, ZN3: het gereedschap van de basis zwenk (`pasToe`); 27.35, BD1, BO4, MO6 (0.9.12): ook de opbouw, de werkwijze, het been en een romp uit "Eigen modules". */
export type ZwenkGereedschap = { soort: "zwenk" } & ZwenkWijziging & OpbouwWijziging & { rompModule?: RompPlaatsing };

/** ZN1, ZN3 (V574): de invoer van de basis zwenk in Eigenschappen. */
export type ZwenkInvoer = { soort: "zwenk"; hb: BasisMaat; splitpen: BasisMaat };

/** Snelheid (0.9.12): het scherm geeft zijn eigen ontwerp, en dat leest langzaam: een eigen opbouw rekent met een kopie (dezelfde uitkomst). */
const los = (o: Ontwerp): Ontwerp => (heeftOpbouw(o) ? kopie(o) : o);

/** Wat de gedeelde code van de regels van de zwenkdoos vraagt (kern/contract/vorm.ts). */
export const ZWENK_REGELS: VormRegels = {
  vorm: ZWENKDOOS,
  gereedschap: {
    // ZN1: de bakken en de splitpen horen bij de basis zwenk
    soort: "zwenk",
    basis: "zwenkBasis",
    pas(o, g, weiger) {
      const { soort: _s, ...wijziging } = g as ZwenkGereedschap;
      void _s;
      // 27.35, MO6, EG2 (0.9.12): een romp uit de bibliotheek "Eigen modules" op een vrije plaats
      if (wijziging.rompModule) return plaatsRomp(o, wijziging.rompModule, weiger);
      // 27.35, BD1, OB6, BO4, BO5, FA10 (0.9.12): de boom, de werkwijze voor de gaten, het been en een voorbeeld
      if (isOpbouwWijziging(wijziging)) return pasOpbouw(o, wijziging, weiger);
      // ZN3 (V556; herstel na de controle): de doorsnee van de splitpen is een getal groter dan 0 (`zwenkSplitpen`); het
      // bestand leest niets anders (`positief`), dus het gereedschap laat het ook niet in het ontwerp
      // ZN3 (V567, voorlopig): het kader: 2 tot en met 8 (het gat past dan in de arm met 3 karton aan elke kant)
      if (wijziging.splitpen !== undefined && wijziging.splitpen !== null && !splitpenPast(wijziging.splitpen)) return weiger("zwenkSplitpen", { doorsnee: String(wijziging.splitpen), min: ZWENK_SPLITPEN.min, max: ZWENK_SPLITPEN.max });
      // ZN1, ZN2: een hoogte die geen getal is, is geen hoogte (`zwenkHoogte`; de vergelijking met 32 ziet NaN niet)
      if (wijziging.hb !== undefined && wijziging.hb !== null && !Number.isFinite(wijziging.hb)) return weiger("zwenkHoogte", { deel: "bak", hoogte: String(wijziging.hb), min: ZWENK.draai + ZWENK.rand });
      return metZwenk(o, wijziging);
    },
  },
  // 27.35, MO6 (0.9.12): een romp als eigen module bewaren
  bewaarRomp,
  // ZN1, ZN3 (V574): de hoogte hb van de bakken (standaard 40) en de doorsnee van de splitpen (standaard 4; 2 tot en met 8)
  invoer(m, o) {
    const k = zwenkKeuze(o);
    return { soort: "zwenk", hb: { waarde: k.hb, vrij: m.zwenk?.hb !== undefined }, splitpen: { waarde: k.splitpen, vrij: m.zwenk?.splitpen !== undefined, min: ZWENK_SPLITPEN.min, max: ZWENK_SPLITPEN.max } };
  },
  // ZN1, ZN2: de wanden waar de armen draaien (`zwenkArmWand`) en de andere regels van de zwenkniveaus
  // (27.35, FA9: bij een opbouw noemt de remedie de kleinste lengte; een bak die korter is dan haar ouder: ook minder kort)
  fouten(ontwerp, weiger) {
    const o = los(ontwerp);
    return zwenkFouten(o).map((f) => {
      const w = weiger(f.code, f.waarden);
      const kort = opbouwVan(o).knopen[f.romp ?? ""]?.korter !== undefined;
      return { sleutel: zwenkfoutSleutel(f), weigering: f.code === "zwenkLengte" && heeftOpbouw(o) ? { ...w, remedie: `weiger.zwenkLengte.remedie${kort ? "Kort" : "Lengte"}` } : w };
    });
  },
  // (bij de armen met de remedie van een ander vak)
  geenKant: (eerste) => (eerste.reden === "weiger.zwenkArmWand.reden" ? { ...eerste, reden: "weiger.zwenkArmVak.reden", remedie: "weiger.zwenkArmVak.remedie" } : eerste),
  // 27.31, ZN1–ZN4 (0.9.6): de zwenkniveaus: de doos en elke bak door dezelfde motor, daarna de bakken op de rand en de armen
  // 27.35, BO2, AK7 (0.9.12): de naam van de armplaat noemt haar aantal lagen
  // AT4, HB5: de knijpers voor de stopnokken in de stuklijst; OB8, SI2: de voetjes tussen de buitenkant en de binnenkant van de romp eronder
  bouw(ontwerp, h) {
    const o = los(ontwerp);
    return metVoetjesMontage(o, metKapDelen(metKnijpers(metArmNamen(bouwZwenk(o, h.berekenRomp, h.voegHulpmiddel)))));
  },
  // ZN1 (0.9.6): als de bakken gebouwd zijn (anders staat er een gewone doos); 27.35, KL1, KL2: ook met alleen vaste of losse rompen
  // 27.35, HB2, SA1: een eigen opbouw altijd, ook als er niets op de rand staat of als dat geweigerd is: wat in de doos zit, houdt zijn stappen
  bouwplan: (r) => (r.modulair?.zwenk?.bakken.length || r.modulair?.zwenk?.eigen ? metArmSoorten(zwenkBouwplan(r)) : undefined),
  // 27.35, MO2, MO3, HB2 (0.9.12): de losse doos van een romp heeft haar klepstop en haar handvatschot, zoals in het geheel
  // 27.35, MO5: de romp onder de doos ook los met wanden C tot de voorrand
  losseDoos(o, romp, los0, bereken) {
    const los = romp === opbouwVan(o).onder ? { ...los0, modulair: { ...los0.modulair!, wandenDoor: true as const } } : los0;
    return { ontwerp: metKlepstop(o, romp, los), r: metHandvatNaam(metRompModules(o, (x) => bereken(x))(los, romp)) };
  },
  plafond: zwenkPlafond,
  koppen: splitpenBlokken,
  inBeeld: zwenkInBeeld,
  // RP6, ZN1 (0.9.6, V521): naar de zwenkniveaus: de ruimte van de doos blijft de doos (de eerste romp), de bakken zijn
  // leeg; Li, Wi en Hi blijven, alleen de hoogte van de bakken en de splitpen krijgen hun standaard (`basisMaat`).
  // Ontbreken Li, Wi of Hi (een toren uit een bestand): de invoer van de Lege basisdoos
  wissel(o, rest, basis, par) {
    const mist = (["Li", "Wi", "Hi"] as const).filter((k) => o.parameters[k] === undefined);
    const standaard = { Li: 200, Wi: 130, Hi: 70 };
    const parameters = mist.length ? { ...o.parameters, ...Object.fromEntries(mist.map((k) => [k, par(standaard[k])])) } : o.parameters;
    return { ontwerp: { ...o, parameters, modulair: { ...rest, basis } }, meldingen: [{ code: "basisMaat", waarden: { maten: [...mist, "hb", "splitpen"].join(", ") } }] };
  },
};
