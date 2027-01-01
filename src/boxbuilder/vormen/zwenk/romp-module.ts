// H27, 27.35 MO6, FA31; 27.31 EG1, EG2 (0.9.12, fase G): "Bewaar als module" voor een romp van de opbouw. Bewaren: de romp met haar
// inhoud, haar koppeling, haar armstel, haar maten (vastgezet blijft vastgezet, afgeleid blijft afgeleid) en alles wat aan haar hangt;
// een trap als geheel. Plaatsen: op een vrije plaats van een romp van een andere opbouw, met nieuwe namen; past zij niet, dan een
// weigering. Zuivere functies, geen DOM. Alle maten in mm.
import type { Ruimte } from "../../kern/modulair/boom";
import type { EigenModule, ModuleRomp } from "../../kern/modulair/eigen-module";
import type { Weigering } from "../../kern/modulair/gereedschap";
import { kaderFouten, kaderSleutel } from "../../kern/modulair/kaders";
import { metVouwkarton } from "../../kern/modulair/module-vouwkarton";
import { alleRompen, metRompRuimte } from "../../kern/modulair/rompen";
import type { Ontwerp } from "../../kern/ontwerp";
import { opbouwVan, takVan, trapLeden, vrijeNaam, type Armstel, type Knoop, type Opbouw, type Zone } from "./opbouw";
import { koppelingKan, linksEerst, pasOpbouw, zoneKeuzes, type KoppelSoort } from "./opbouw-bediening";
import { ouderInfo } from "./opbouw-lagen";
import { bakNamen, DOOS, rompMaten } from "./zones";

type Weiger = (code: string, waarden?: Weigering["waarden"]) => Weigering;
const kopie = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** MO6: de plaats voor een romp uit de bibliotheek: een zone van een romp (ontbreekt `ouder`: de doos). */
export interface RompPlaatsing {
  module: EigenModule;
  ouder?: string;
  zone: Zone;
}

/** Wat er hernoemd wordt: de namen van de rompen en van de armstellen, oud → nieuw. */
interface Namen {
  rompen: Map<string, string>;
  armstellen: Map<string, string>;
}

/** GG2: nieuwe namen r1, r2, … en a1, a2, … die nog niet bezet zijn. */
function nieuweNamen(rompen: readonly string[], armstellen: readonly string[], bezetR: readonly string[], bezetA: readonly string[]): Namen {
  const geef = (oud: readonly string[], bezet: readonly string[], letter: "r" | "a") => {
    const al = [...bezet];
    return new Map(oud.map((n) => [n, al[al.push(vrijeNaam(al, letter)) - 1]!]));
  };
  return { rompen: geef(rompen, bezetR, "r"), armstellen: geef(armstellen, bezetA, "a") };
}

/** De armstellen van deze knopen, in de volgorde van de boom. */
const armstellenVan = (knopen: readonly Knoop[]): string[] => [...new Set(knopen.flatMap((k) => (k.koppeling.soort === "zwenk" ? [k.koppeling.armstel] : [])))];

/** Een knoop met de nieuwe namen. BD5: volgt zij een romp die niet meegaat, dan vervalt `gelijkAan`. */
function hernoemd(k: Knoop, n: Namen): Knoop {
  const { ouder, gelijkAan, ...rest } = kopie(k);
  const nieuweOuder = ouder !== undefined ? n.rompen.get(ouder) : undefined;
  const paar = gelijkAan !== undefined ? n.rompen.get(gelijkAan) : undefined;
  const koppeling = rest.koppeling.soort === "zwenk" ? { ...rest.koppeling, armstel: n.armstellen.get(rest.koppeling.armstel)! } : rest.koppeling;
  return { ...(nieuweOuder !== undefined ? { ouder: nieuweOuder } : {}), ...rest, koppeling, ...(paar !== undefined ? { gelijkAan: paar } : {}) };
}

/**
 * MO6, EG1: het deel van de module voor deze romp. AT1: een bakje van een trap neemt de hele trap mee. Geweigerd: de doos zelf
 * (`moduleKies`), de romp onder de doos (`opbouwModuleOnder`, OB8) en een kap (`opbouwModuleKap`, SA1). De maat is haar binnenmaat nu.
 */
export function bewaarRomp(o: Ontwerp, romp: string, weiger: Weiger): { maat: EigenModule["maat"]; romp: Omit<ModuleRomp, "basis"> } | Weigering {
  const ob = opbouwVan(o);
  if (romp === ob.onder) return weiger("opbouwModuleOnder");
  if (romp === DOOS || !ob.knopen[romp]) return weiger("moduleKies");
  if (ob.knopen[romp]!.soort === "schaal") return weiger("opbouwModuleKap");
  const maat = rompMaten(o).rompen.find((r) => r.naam === romp);
  if (!maat) return weiger("opbouwPlaats");
  const weg = new Set(trapLeden(ob, romp).flatMap((n) => takVan(ob, n, DOOS)));
  const oud = Object.keys(ob.knopen).filter((n) => weg.has(n));
  const n = nieuweNamen(oud, armstellenVan(oud.map((x) => ob.knopen[x]!)), [], []);
  const knopen = Object.fromEntries(oud.map((x) => [n.rompen.get(x)!, hernoemd(ob.knopen[x]!, n)]));
  const armstellen = Object.fromEntries([...n.armstellen].map(([a, b]) => [b, kopie(ob.armstellen?.[a] ?? { soort: "ketting" as const })]));
  const rompen = Object.fromEntries(oud.flatMap((x): [string, { ruimte: Ruimte }][] => (o.modulair?.rompen?.[x] ? [[n.rompen.get(x)!, { ruimte: kopie(o.modulair.rompen[x]!.ruimte) }]] : [])));
  return {
    maat: { lengte: maat.Li, breedte: maat.Wi, hoogte: maat.Hi },
    romp: { opbouw: { knopen, ...(n.armstellen.size ? { armstellen } : {}) }, ...(Object.keys(rompen).length ? { rompen } : {}) },
  };
}

/** De knoop van de romp zelf in een module (bij een trap het onderste bakje). */
const wortel = (m: ModuleRomp): Knoop => Object.values(m.opbouw.knopen).find((k) => k.ouder === undefined)!;
/** AT1: is de module een trap? */
const isTrap = (m: ModuleRomp): boolean => {
  const k = wortel(m).koppeling;
  return k.soort === "zwenk" && m.opbouw.armstellen?.[k.armstel]?.soort === "trap";
};

/**
 * MO6, EG2, GG2: de opbouw met de module op deze plaats, met nieuwe namen. De romp komt op de gekozen zone; wat aan haar hangt, houdt
 * zijn plaats op haar. ZO7: `korter` hoort bij de hele rand van een bak en vervalt daarbuiten (zoals bij slepen, BD3). De romp is
 * niet gekoppeld aan de romp aan de overkant (voorlopig: BD5 zet de gebruiker zelf aan).
 */
export function metRompModule(o: Pick<Ontwerp, "modulair">, { module, ouder = DOOS, zone }: RompPlaatsing): { opbouw: Opbouw; naam: string; namen: Map<string, string> } {
  const ob = opbouwVan(o);
  const deel = module.romp!.opbouw;
  const oud = Object.keys(deel.knopen);
  const n = nieuweNamen(oud, Object.keys(deel.armstellen ?? {}), [...Object.keys(ob.knopen), ...Object.keys(o.modulair?.rompen ?? {})], Object.keys(ob.armstellen ?? {}));
  const erbij = oud.map((x): [string, Knoop] => {
    const k = hernoemd(deel.knopen[x]!, n);
    if (deel.knopen[x]!.ouder !== undefined) return [n.rompen.get(x)!, k];
    const { korter, ...rest } = k;
    return [n.rompen.get(x)!, { ...(ouder !== DOOS ? { ouder } : {}), ...rest, plaats: { op: zone }, ...(korter !== undefined && zone === "heleRand" && ouder !== DOOS ? { korter } : {}) }];
  });
  const armstellen: Record<string, Armstel> = { ...(ob.armstellen ?? {}), ...Object.fromEntries([...n.armstellen].map(([a, b]) => [b, kopie(deel.armstellen![a]!)])) };
  const opbouw: Opbouw = { ...ob, knopen: linksEerst({ ...ob.knopen, ...Object.fromEntries(erbij) }), ...(Object.keys(armstellen).length ? { armstellen } : {}) };
  return { opbouw, naam: n.rompen.get(oud.find((x) => deel.knopen[x]!.ouder === undefined)!)!, namen: n.rompen };
}

/** MA8: de gebroken kaders per romp (de sleutels). */
const kaders = (o: Ontwerp): Set<string> => new Set(alleRompen(o).flatMap((r) => kaderFouten(r.ontwerp).map((f) => `${r.romp}|${kaderSleutel(f)}`)));

/**
 * MO6, EG2: zet een romp uit de bibliotheek op een vrije plaats: één nieuw ontwerp, of een weigering (er verandert niets). Geweigerd:
 * een module van een andere vorm (`opbouwModuleBasis`), een bezette plaats (`opbouwZone`, ZO1) of een plaats die de koppeling niet
 * aanneemt (`opbouwPlaats`), te diep (`opbouwLaag`, OB3), een maat die niet past, en een kader dat breekt (`opbouwModulePast`: de inhoud
 * volgt de nieuwe maten). De regels tussen de rompen (armen, lengte) toetst het gereedschap daarna (`nieuweFout`).
 */
export function plaatsRomp(o: Ontwerp, w: RompPlaatsing, weiger: Weiger): Ontwerp | Weigering {
  const m = w.module.romp;
  if (!m || m.basis !== o.modulair?.basis) return weiger("opbouwModuleBasis");
  const ob = opbouwVan(o);
  const ouder = w.ouder ?? DOOS;
  const plek = ouder === DOOS || (ouder !== ob.onder && bakNamen(ob).includes(ouder)) ? zoneKeuzes(o, ouder).find((z) => z.zone === w.zone) : undefined;
  if (!plek || plek.niet) return weiger("opbouwPlaats");
  if (!plek.vrij) return weiger("opbouwZone", { zone: w.zone });
  const { opbouw, namen } = metRompModule(o, w);
  const kaal = pasOpbouw(o, { opbouw }, weiger);
  if ("reden" in kaal) return kaal;
  const na = Object.entries(m.rompen ?? {}).reduce((x, [n, { ruimte }]) => (namen.has(n) ? metRompRuimte(x, namen.get(n)!, kopie(ruimte)) : x), metVouwkarton(kaal, w.module));
  const al = kaders(o);
  return [...kaders(na)].some((s) => !al.has(s)) ? weiger("opbouwModulePast") : na;
}

/** MO6: een plaats voor een romp uit de bibliotheek; `tekst`: waarom zij daar niet kan. */
export interface RompDoel {
  ouder: string;
  zone: Zone;
  tekst?: string;
}

/** MO6, BD1: de vrije plaatsen die de koppeling van de module aannemen, per romp. `weigert`: het gereedschap vooraf (PA1): de tekst van de weigering. */
export function rompDoelen(o: Ontwerp, module: EigenModule, weigert: (w: RompPlaatsing) => string | undefined): RompDoel[] {
  if (!module.romp) return [];
  const ob = opbouwVan(o);
  const trap = isTrap(module.romp);
  const soort = wortel(module.romp).koppeling.soort as KoppelSoort;
  return [DOOS, ...bakNamen(ob).filter((n) => n !== ob.onder)].flatMap((ouder) => {
    const info = ouderInfo(ob, ouder);
    // AT1: een trap staat op de hele rand van een romp die zelf niet zwenkt
    const kan = (zone: Zone) => (trap ? zone === "heleRand" && !info.zwenkt && !info.kant : koppelingKan(zone, soort, info));
    return zoneKeuzes(o, ouder)
      .filter((z) => z.vrij && kan(z.zone))
      .map(({ zone }): RompDoel => {
        const tekst = weigert({ module, ouder, zone });
        return { ouder, zone, ...(tekst !== undefined ? { tekst } : {}) };
      });
  });
}
