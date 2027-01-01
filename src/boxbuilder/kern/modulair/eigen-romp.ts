// H27, 27.35 MO6, 27.31 EG1 (0.9.12, fase G): een romp als eigen module bewaren, bij een vorm die dat kan (de aansluiting
// `bewaarRomp` in kern/contract/vorm.ts). De vorm maakt haar deel; hier komen de naam, het id, het vouwkarton en de melding
// erbij. Zuivere functies, geen DOM.
import { regelsVanOntwerp } from "../contract/vormen-regels";
import type { Ontwerp } from "../ontwerp";
import { bewaarWeigering, cellenIn, kopie, MODULE_NAAM_MAX, nieuweModuleId, r6, type EigenModule, type ModuleMelding, type NietMee } from "./eigen-module";
import type { Weigering } from "./gereedschap";
import { BASIS } from "./basis";
import { inzetIn, STANDAARD_MODULAIR } from "./boom";

const weiger = (code: string, waarden?: Weigering["waarden"]): Weigering => ({ reden: `weiger.${code}.reden`, remedie: `weiger.${code}.remedie`, ...(waarden ? { waarden } : {}) });

/** MO6: is dit een romp die de vorm van dit ontwerp kan bewaren? De eerste romp (de doos zelf) niet: daar kiest de gebruiker een cel. */
const isModuleRomp = (o: Ontwerp, romp: string | null): romp is string => romp !== null && !!regelsVanOntwerp(o).bewaarRomp && romp !== BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].segment;

/** EG1, MO6: waarom "Bewaar als module…" grijs is. Een gekozen cel gaat vóór de romp waarin gewerkt wordt. */
export function bewaarReden(o: Ontwerp, pad: string | null, romp: string | null): Weigering | undefined {
  if (pad !== null || !isModuleRomp(o, romp)) return bewaarWeigering(o, pad);
  const uit = regelsVanOntwerp(o).bewaarRomp!(o, romp, weiger);
  return "reden" in uit ? uit : undefined;
}

/**
 * 27.35, MO6: bewaart een romp als module met de naam `naam`: haar inhoud, haar koppeling, haar armstel, haar maten en wat aan
 * haar hangt, met een kopie van het vouwkarton van elke inzet (EG1, MD21). Niet mee (`moduleNietMee`): het papier, de looprichting en
 * het tegenkasjeren. Het ontwerp verandert niet.
 */
export function bewaarRompAlsModule(o: Ontwerp, romp: string, naam: string, bestaand: readonly string[] = []): { module: EigenModule; meldingen: ModuleMelding[] } | Weigering {
  if (!isModuleRomp(o, romp)) return weiger("moduleKies");
  const schoon = naam.trim();
  if (schoon === "" || schoon.length > MODULE_NAAM_MAX) return weiger("moduleNaam", { max: MODULE_NAAM_MAX });
  const deel = regelsVanOntwerp(o).bewaarRomp!(o, romp, weiger);
  if ("reden" in deel) return deel;
  const namen = new Set(Object.values(deel.romp.rompen ?? {}).flatMap(({ ruimte }) => cellenIn({ ruimte }).flatMap((c) => inzetIn(c)?.materiaal ?? [])));
  const vouwkarton = (o.papiersoorten ?? []).filter((p) => p.soort === "vouwkarton" && namen.has(p.naam)).map(kopie);
  const { lengte, breedte, hoogte } = deel.maat;
  const delen: NietMee[] = ["papier", ...(Object.keys(o.looprichting ?? {}).length ? (["looprichting"] as const) : []), ...((o.tegenkasjeren ?? []).length ? (["tegenkasjeren"] as const) : [])];
  return {
    module: { id: nieuweModuleId(bestaand), naam: schoon, maat: { lengte: r6(lengte), breedte: r6(breedte), hoogte: r6(hoogte) }, cel: {}, ...(vouwkarton.length ? { vouwkarton } : {}), romp: kopie({ basis: o.modulair!.basis, ...deel.romp }) },
    meldingen: [{ code: "moduleNietMee", delen, waarden: { naam: schoon, aantal: delen.length } }],
  };
}

/** MO6: waarom een module in dit ontwerp niet te plaatsen is: een romp hoort bij de opbouw van haar eigen vorm. Een cel: undefined. */
export const rompModuleReden = (o: Pick<Ontwerp, "modulair">, m: Pick<EigenModule, "romp">): Weigering | undefined => (m.romp && m.romp.basis !== o.modulair?.basis ? weiger("opbouwModuleBasis") : undefined);
