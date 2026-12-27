// 27.31, RP1, RP6 (0.9.6, stap D; V574): de bediening van een doos met meer rompen (toren, zwenkniveaus, ladetoren).
// De keuzes van `bediening.ts` rekenen in één ruimte, met paden zonder voorvoegsel. Hier krijgen zij het hele ontwerp
// en een pad met de naam van de romp ("laag2~0.0.0"): zij lezen in het ontwerp gezien vanuit die romp (`rompOntwerp`),
// en elke keuze wordt daarna gekeurd met `pasToe` op het HELE ontwerp (de regels van TO2, ZN1–ZN4 en LO1–LO3 gelden
// tussen de rompen). Een ontwerp met één romp loopt door precies dezelfde code als vóór 0.9.6 (G22). Geen DOM.
import { MATERIAALMELDINGEN } from "../materiaal";
import type { Ontwerp, Parameter } from "../ontwerp";
import { inverseMat, matPunt, type Blok3D, type Mat, type Vec3 } from "../ruimte";
import type { SegmentResultaat, TemplateResultaat } from "../templates/type";
import * as b from "./bediening";
import type { Keuze } from "./bediening";
import { BASIS } from "./basis";
import { LADE_KANTEN, LADETOREN, STANDAARD_MODULAIR, ZWENK, ZWENK_SPLITPEN, celOp, ladeIn, niveausVan, splitsRompPad, type Cel, type DekSoort, type DeurScharnier, type Kant } from "./boom";
import { kleppenOnderRand } from "./klep-wand";
import { ladetorenKeuze } from "./ladetoren";
import { zwenkKeuze } from "./zwenk";
import type { CelMaten } from "./cellen";
import { draagvlakVan as draagvlakInRomp } from "./cellen";
import { gumDoel as gumDoelInRomp, isWeigering, pasToe, type DikteDoel, type Gereedschap, type GreepDoel } from "./gereedschap";
import type { ModulairPlan } from "./modules";
import type { BaanBotsing } from "../botsing-baan";
import { vensterGreep as vensterGreepInRomp } from "./module/venster";
import { etiketGreep as etiketGreepInRomp, type EtiketGreep } from "./sier";
import { celMaat as celMaatInRomp, cellenOnder, greepEigenaar as greepEigenaarInRomp, grepen as grepenInRomp, ladePlanken, opbouwBoom, type OpbouwKnoop } from "./plaats";
import { metTorenInvoer, alleRompen, eersteRomp, inRomp, isZwenkbak, laagVan, meerRompen, padInRomp, ROMP_RECHTS, rompNamen, rompOntwerp, rompRuimte, ruimteLeeg, torenBak, ZWENK_LINKS, type InRomp } from "./rompen";
import { berekenTemplate } from "../templates";
import { torenMaten } from "../templates/bakkentoren";

/** RP1: de romp van een pad: de naam vóór de tilde, of (zonder naam) de eerste romp. */
export const rompVanPad = (o: Pick<Ontwerp, "modulair">, pad: string): string => splitsRompPad(pad).romp ?? eersteRomp(o);

/** RP1: het pad zonder de naam van de romp. */
export const padZonderRomp = (pad: string): string => splitsRompPad(pad).pad;

/**
 * RP1: het zicht op een cel: het ontwerp gezien vanuit haar romp en het pad daarbinnen. Een doos met één romp: het
 * ontwerp zelf en hetzelfde pad (G22). Een romp die er niet is: het ontwerp met een pad dat nergens bestaat.
 */
export function rompZicht(o: Ontwerp, pad: string): { ontwerp: Ontwerp; pad: string; romp: string } {
  if (!meerRompen(o)) return { ontwerp: o, pad, romp: eersteRomp(o) };
  const z = inRomp(o, pad);
  return z ? { ontwerp: z.ontwerp, pad: z.pad, romp: z.romp } : { ontwerp: o, pad: "-", romp: eersteRomp(o) };
}

const isKeuze = (x: unknown): x is Keuze => !!x && typeof x === "object" && "gereedschap" in x && "waarde" in x && "aan" in x;

/**
 * RP1, MB2: elke keuze in `uit` opnieuw gekeurd op het hele ontwerp. Een weigering die `pasToe` in de romp alleen niet
 * geeft (een eigen weigering van de bediening, zoals een greep op proef) blijft staan; anders geldt wat `pasToe` op het
 * hele ontwerp zegt: ook de regels tussen de rompen (TO2, ZN1–ZN4, LO1–LO3).
 */
function keur<T>(o: Ontwerp, z: InRomp, vol: string, uit: T): T {
  if (Array.isArray(uit)) return uit.map((x) => keur(o, z, vol, x as unknown)) as T;
  if (!uit || typeof uit !== "object") return uit;
  if (isKeuze(uit)) {
    const { weigering, ...rest } = uit;
    if (weigering && !isWeigering(pasToe(z.ontwerp, uit.gereedschap, z.pad))) return uit;
    const na = pasToe(o, uit.gereedschap, vol);
    return (isWeigering(na) ? { ...rest, weigering: na } : rest) as T;
  }
  return Object.fromEntries(Object.entries(uit).map(([k, v]) => [k, keur(o, z, vol, v as unknown)])) as T;
}

/** RP1: een functie van de bediening `(ontwerp, pad, …)` die ook een pad in een andere romp aankan (zie de kop). */
const inElkeRomp =
  <A extends unknown[], T>(f: (o: Ontwerp, pad: string, ...rest: A) => T) =>
  (o: Ontwerp, pad: string, ...rest: A): T => {
    if (!meerRompen(o)) return f(o, pad, ...rest);
    const z = inRomp(o, pad);
    // een romp die er niet is: zoals een cel die er niet is
    if (!z) return f(o, "-", ...rest);
    return keur(o, z, pad, f(z.ontwerp, z.pad, ...rest));
  };

export const ladeKanten = inElkeRomp(b.ladeKanten);
export const ladeBovenKeuze = inElkeRomp(b.ladeBovenKeuze);
export const deurKeuzes = inElkeRomp(b.deurKeuzes);
export const klepstopKeuzes = inElkeRomp(b.klepstopKeuzes);
export const losseWandKeuzes = inElkeRomp(b.losseWandKeuzes);
/**
 * MU16, V334, RP1 (0.9.7, stap D; V842, O-096-30): de chips van het dek. Weigert het HELE ontwerp de afgeleide schuifkant
 * van een nieuw schuifdeksel (de wand aan de naad van een zwenkbak, de wand van de andere helft van de toren), dan zet de
 * chip het in de eerste wand die wel kan, in de volgorde van V334; kan geen wand, dan de weigering van de eerste.
 */
export function klepKeuzes(o: Ontwerp, pad: string): Keuze<DekSoort>[] {
  const lijst = inElkeRomp(b.klepKeuzes)(o, pad);
  if (!meerRompen(o)) return lijst;
  return lijst.map((k) => {
    if (k.waarde !== "schuif" || !k.weigering || k.aan) return k;
    const gereedschap = LADE_KANTEN.map((kant) => klepGereedschap(o, pad, "schuif", kant)).find((g) => !isWeigering(pasToe(o, g, pad)));
    if (!gereedschap) return k;
    const { weigering: _w, ...rest } = k;
    void _w;
    return { ...rest, gereedschap };
  });
}
export const dekSchakelaar = inElkeRomp(b.dekSchakelaar);
export const greepKeuzes = inElkeRomp((o: Ontwerp, pad: string, proef?: boolean, doel?: GreepDoel) => b.greepKeuzes(o, pad, proef, doel));
export const dragerKeuzes = inElkeRomp(b.dragerKeuzes);
export const vangerKeuzes = inElkeRomp(b.vangerKeuzes);
export const vensterKeuzes = inElkeRomp(b.vensterKeuzes);
export const gatKeuzes = inElkeRomp(b.gatKeuzes);
export const acrylspiegelKeuzes = inElkeRomp(b.acrylspiegelKeuzes);
export const plateauKeuzes = inElkeRomp(b.plateauKeuzes);
export const voorwerpKeuzes = inElkeRomp(b.voorwerpKeuzes);
export const frontplaatKeuzes = inElkeRomp(b.frontplaatKeuzes);
export const bakKeuzes = inElkeRomp(b.bakKeuzes);
export const ladePlank = inElkeRomp(b.ladePlank);
export const dikteVanDoel = inElkeRomp((o: Ontwerp, pad: string, doel: DikteDoel) => b.dikteVanDoel(o, pad, doel));
export const klepGereedschap = inElkeRomp((o: Ontwerp, pad: string, soort: DekSoort, kant?: Kant) => b.klepGereedschap(o, pad, soort, kant));
export const schuifGereedschap = inElkeRomp(b.schuifGereedschap);
export const deurGereedschap = inElkeRomp((o: Ontwerp, pad: string, rand?: DeurScharnier) => b.deurGereedschap(o, pad, rand));
export const gumDoel = inElkeRomp(gumDoelInRomp);
// 27.31, SI1–SI3, GP5 (0.9.6, stap D; V578): de sierkeuzes en het doel van Greep en Knop, in elke romp
export const vullingKeuzes = inElkeRomp(b.vullingKeuzes);
export const greepDoelen = inElkeRomp(b.greepDoelen);
export const knopVanCel = inElkeRomp((o: Ontwerp, pad: string, doel?: GreepDoel) => b.knopVanCel(o, pad, doel));
/** SI2: de voetjes staan onder de hele doos (pad ""): de keuzes worden op het hele ontwerp gekeurd (`voetjesBasis`). */
export const voetjesKeuzes = b.voetjesKeuzes;

/** SI3, RP1: het etiketvak van een cel (`etiketKeuzes`), in elke romp: de wanden die alleen bij die romp bedekt zijn, tellen mee. */
export function etiketKeuzes(o: Ontwerp, pad: string, vooraf?: Parameters<typeof b.etiketKeuzes>[3]): ReturnType<typeof b.etiketKeuzes> {
  if (!meerRompen(o)) return b.etiketKeuzes(o, pad, undefined, vooraf);
  const z = inRomp(o, pad);
  const uit = z ? keur(o, z, pad, b.etiketKeuzes(z.ontwerp, z.pad, z.romp, vooraf)) : null;
  if (!uit) return uit;
  // SI3 (stap D, V581): is geen enkele wand van de cel vrij (een bak van de toren, een romp van de ladetoren: voor elke
  // wand ligt een ander deel), dan zegt de remedie dat, niet "Kies een andere wand"
  const geenWand = uit.kanten.length > 0 && uit.kanten.every((k) => !k.aan && k.weigering?.reden === "weiger.etiketBedekt.reden");
  const kanten = geenWand ? uit.kanten.map((k) => ({ ...k, weigering: { ...k.weigering!, remedie: "weiger.etiketWand.remedie.geen" } })) : uit.kanten;
  // "Kies een frontplaat" alleen als een frontplaat hier kan (in de toren en de ladetoren is zij geweigerd)
  let front = uit.front;
  if (front?.weigering?.reden === "weiger.etiketFront.reden" && isWeigering(pasToe(o, { soort: "frontplaat", aan: true }, pad))) front = { ...front, weigering: { ...front.weigering, remedie: "weiger.etiketFront.remedie.geen" } };
  return { ...uit, kanten, front };
}
export const celMaat: (o: Ontwerp, pad: string) => CelMaten | undefined = inElkeRomp(celMaatInRomp);
export const draagvlakVan = inElkeRomp(draagvlakInRomp);

/** RP1, MA6: de cel op een pad, in welke romp zij ook ligt. */
export function celIn(o: Ontwerp, pad: string): Cel | undefined {
  const z = rompZicht(o, pad);
  return celOp(z.ontwerp.modulair ?? STANDAARD_MODULAIR, z.pad);
}

/** GP5, RP1: de volgende greep die kan, gekeurd op het hele ontwerp (`volgendeGreep` in elke romp). */
export function volgendeGreep(o: Ontwerp, pad: string, proef = false, doel?: GreepDoel): Gereedschap | undefined {
  const k = greepKeuzes(o, pad, proef, doel);
  const i = k.findIndex((x) => x.aan);
  for (let j = 1; j < k.length; j++) {
    const x = k[(i + j) % k.length]!;
    if (!x.weigering) return x.gereedschap;
  }
  return undefined;
}

/** MU19, RP1: van de cellen onder de muis de eerste met een greep (`greepCel` in elke romp). */
export function greepCel(o: Ontwerp, paden: readonly string[]): string | undefined {
  if (!meerRompen(o)) return b.greepCel(o, paden);
  return paden.find((p) => {
    const z = inRomp(o, p);
    return !!z && b.greepCel(z.ontwerp, [z.pad]) !== undefined;
  });
}

/** MU31, RP1: het doel van Vakken (`vakkenDoel`), als pad in het hele ontwerp ("laag2~" = de ruimte van die romp). */
export function vakkenDoel(o: Ontwerp, pad: string, alt: boolean): string {
  if (!meerRompen(o)) return b.vakkenDoel(o, pad, alt);
  const z = inRomp(o, pad);
  return z ? padInRomp(o, z.romp, b.vakkenDoel(z.ontwerp, z.pad, alt)) : pad;
}

/**
 * MA7, RP1: het segment van de groep Vakken bij een pad van een ruimte: de ruimte van een romp heet naar de romp
 * ("laag2", "zwenkLinks"; de eerste: het segment van de basis); de eigen ruimte van een cel heet naar haar pad.
 */
export function segmentVanPad(o: Ontwerp, pad: string): string {
  const s = splitsRompPad(pad);
  return s.pad === "" ? (s.romp ?? eersteRomp(o)) : pad;
}

/** MA7, RP1: het pad van de ruimte van een segment (het omgekeerde van `segmentVanPad`). */
export function padVanSegment(o: Ontwerp, segment: string): string {
  if (segment === eersteRomp(o)) return "";
  return meerRompen(o) && rompNamen(o).includes(segment) ? padInRomp(o, segment, "") : segment;
}

/** MU30, RP1: het segment van de groep Vakken voor een cel (`vakkenSegment`), in elke romp. */
export function vakkenSegment(o: Ontwerp, r: TemplateResultaat, pad: string): SegmentResultaat | undefined {
  if (!meerRompen(o)) return b.vakkenSegment(o, r, pad);
  const eigen = r.segmenten[pad];
  if (eigen) return eigen;
  const z = inRomp(o, pad);
  const plaats = r.modulair?.cellen.find((c) => c.pad === pad);
  if (!z || !plaats || !r.modulair) return undefined;
  return b.vakkenSegment(z.ontwerp, { ...r, segmenten: {}, modulair: { ...r.modulair, cellen: [{ ...plaats, pad: z.pad }] } }, z.pad);
}

/** LR1, RP1: het doel van Niveau of Bak op een lade (`ladeRuimteDoel`), in elke romp. */
export function ladeRuimteDoel(o: Ontwerp, r: Pick<TemplateResultaat, "blokken" | "modulair">, pad: string, x: number, z: number): string | undefined {
  if (!meerRompen(o)) return b.ladeRuimteDoel(o, r, pad, x, z);
  const zicht = inRomp(o, pad);
  if (!zicht || !r.modulair) return undefined;
  // de lade van deze cel met het pad binnen de romp: de blokken blijven die van het hele ontwerp
  const lades = (r.modulair.lades ?? []).map((l) => ({ ...l, exemplaren: l.exemplaren.filter((e) => e.pad === pad).map((e) => ({ ...e, pad: zicht.pad })) }));
  const uit = b.ladeRuimteDoel(zicht.ontwerp, { blokken: r.blokken, modulair: { ...r.modulair, lades } }, zicht.pad, x, z);
  return uit === undefined ? undefined : padInRomp(o, zicht.romp, uit);
}

/** DI5, RP1: waar het gereedschap Dikte op werkt (`dikteDoel`), in elke romp: de paden van het plan zijn die van het hele ontwerp. */
export function dikteDoel(o: Ontwerp, r: TemplateResultaat, blok: string): { pad: string; doel: DikteDoel } | undefined {
  if (!meerRompen(o)) return b.dikteDoel(o, r, blok);
  const plan = r.modulair;
  if (!plan) return undefined;
  const paden = new Set(plan.cellen.map((c) => c.pad));
  for (const s of plan.steunen)
    for (const ex of s.exemplaren)
      for (const p of ex) {
        if (p.blok !== blok) continue;
        const deel = p.eigenaar.split(".");
        const boven = [...deel.slice(0, -1), String(Number(deel[deel.length - 1]) + 1)].join(".");
        return paden.has(boven) ? { pad: boven, doel: "drager" } : { pad: p.eigenaar, doel: "dekDrager" };
      }
  // de rest leest alleen het plan: de romp doet er niet toe
  return b.dikteDoel({ ...o, modulair: { ...(o.modulair ?? STANDAARD_MODULAIR), ruimte: STANDAARD_MODULAIR.ruimte } }, { ...r, modulair: { ...plan, steunen: [] } }, blok);
}

/** De uitkomst van elke romp apart (`berekenTemplate` op het ontwerp gezien vanuit die romp), per uitkomst van het hele ontwerp. */
const rompUitkomsten = new WeakMap<TemplateResultaat, Map<string, TemplateResultaat>>();

/** Het segment van een blok, als dat een cel van het plan is (een lade in een cel heeft het pad van haar cel als segment). */
function celSegment(r: TemplateResultaat, id: string): string | undefined {
  const segment = r.blokken.find((x) => x.id === id)?.segment;
  return segment !== undefined && r.modulair?.cellen.some((c) => c.pad === segment) ? segment : undefined;
}

/**
 * RP1 (stap D, V574): een blok van een doos met meer rompen in de uitkomst van zijn romp alleen: de romp als een losse
 * bak (de basis bak, zonder deksel), met dezelfde modules met dezelfde namen en een plan dat ze noemt; het id en `volgt`
 * zonder de naam van de romp. Een blok dat bij geen romp hoort: undefined.
 */
function lokaalBlok(o: Ontwerp, r: TemplateResultaat, id: string, volgt?: string): { romp: string; lokaal: TemplateResultaat; id: string; volgt?: string } | undefined {
  const s = splitsRompPad(id);
  // een blok zonder naam van een romp: de eerste romp
  const romp = s.romp ?? eersteRomp(o);
  if (!rompNamen(o).includes(romp)) return undefined;
  let per = rompUitkomsten.get(r);
  if (!per) rompUitkomsten.set(r, (per = new Map()));
  let lokaal = per.get(romp);
  if (!lokaal) {
    const zicht = rompOntwerp(o, romp);
    // TO1, V631: een torenbak heeft geen Li, Wi en Hi in de invoer: als losse bak krijgt hij die van `torenBak` (zonder
    // deze regel gooide de botsingscontrole voor de gebruiker bij elke toren met een botsing: "parameter Li ontbreekt")
    const par = (w: number): Parameter => ({ waarde: w, bron: "template", status: "vastgezet" });
    const parameters = BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen === "lagen" ? { ...zicht.parameters, ...Object.fromEntries(Object.entries(torenBak(o)).map(([k, w]) => [k, par(w)])) } : zicht.parameters;
    per.set(romp, (lokaal = berekenTemplate({ ...zicht, parameters, modulair: { ...(zicht.modulair ?? STANDAARD_MODULAIR), basis: "bak", deksel: false } })));
  }
  return { romp, lokaal, id: s.pad, ...(volgt === undefined ? {} : { volgt: splitsRompPad(volgt).pad }) };
}

/** RP1 (V833): de matrix van een romp: van haar eigen assen naar de dichte stand van de hele doos. De doos zelf (de eerste romp van de zwenkniveaus) ligt al op haar plaats: undefined. */
function rompMatrix(r: Pick<TemplateResultaat, "modulair">, romp: string): Mat | undefined {
  const m = r.modulair;
  return [...(m?.toren?.bakken ?? []), ...(m?.ladetoren?.rompen ?? []), ...(m?.zwenk?.bakken ?? [])].find((x) => x.romp === romp)?.matrix;
}

/**
 * MU42, RP1 (0.9.7, stap D; V833, O-096-13): het venster onder een stuk van een plaat (`vensterGreep`), in elke romp;
 * het pad is het pad in het hele ontwerp. Eén romp: `vensterGreep` (G22).
 */
export function vensterGreep(o: Ontwerp, r: TemplateResultaat, blok: { id: string; stuk?: string }): ReturnType<typeof vensterGreepInRomp> {
  if (!meerRompen(o)) return r.modulair ? vensterGreepInRomp(r.modulair, blok) : null;
  if (!blok.stuk) return null;
  const x = lokaalBlok(o, r, blok.id, blok.stuk);
  const g = x?.lokaal.modulair ? vensterGreepInRomp(x.lokaal.modulair, { id: x.id, ...(x.volgt !== undefined ? { stuk: x.volgt } : {}) }) : null;
  return g && x ? { ...g, pad: padInRomp(o, x.romp, g.pad) } : null;
}

/**
 * MU42, SI3, RP1 (0.9.7, stap D; V833): een verschuiving over de assen van de dichte doos (wat de muis sleept) in de
 * assen van de romp van het pad: een romp van de ladetoren staat een kwartslag gedraaid, een bak van een toren met de
 * scharnierhoek voor staat gespiegeld. Eén romp, of de doos van de zwenkniveaus: dezelfde verschuiving.
 */
export function inRompAssen(o: Ontwerp, r: Pick<TemplateResultaat, "modulair">, pad: string, d: Vec3): Vec3 {
  const m = meerRompen(o) ? rompMatrix(r, rompVanPad(o, pad)) : undefined;
  if (!m) return d;
  return [m[0] * d[0] + m[4] * d[1] + m[8] * d[2], m[1] * d[0] + m[5] * d[1] + m[9] * d[2], m[2] * d[0] + m[6] * d[1] + m[10] * d[2]];
}

const NORMAAL: Record<Kant, Vec3> = { voor: [0, 0, 1], achter: [0, 0, -1], links: [-1, 0, 0], rechts: [1, 0, 0] };
/** MU16, RP1 (0.9.7, stap D; V833): de rand van de cel onder de muis (`klepKant`) als kant in de assen van haar romp (gedraaid of gespiegeld, `inRompAssen`). Eén romp: `klepKant` (G22). */
export function klepKant(o: Ontwerp, r: Pick<TemplateResultaat, "modulair">, pad: string, x: number, z: number): Kant | undefined {
  const kant = r.modulair ? b.klepKant(r.modulair, pad, x, z) : undefined;
  if (kant === undefined || !meerRompen(o)) return kant;
  const n = inRompAssen(o, r, pad, NORMAAL[kant]);
  return (Object.keys(NORMAAL) as Kant[]).find((k) => NORMAAL[k].every((w, i) => Math.abs(w - n[i]!) < 1e-6)) ?? kant;
}

/** MU18, RP1 (0.9.7, stap D; V833, O-096-13): de verticale rand van het deurtje onder de muis (`deurRand`), in elke romp: het punt gaat naar de assen van die romp. Eén romp: `deurRand` (G22). */
export function deurRand(o: Ontwerp, r: TemplateResultaat, pad: string, punt: Vec3, blok: string): DeurScharnier | undefined {
  if (!meerRompen(o)) return b.deurRand(r, pad, punt[0], punt[2]);
  const x = lokaalBlok(o, r, blok);
  if (!x) return undefined;
  const m = rompMatrix(r, x.romp);
  const p = m ? matPunt(inverseMat(m), punt) : punt;
  return b.deurRand(x.lokaal, padZonderRomp(pad), p[0], p[2]);
}

/** ME1, DR8, RP1 (0.9.7, stap D; V833, O-096-13): de eigenaar van de greep op een steun, een richel of een dragend schot (`greepEigenaar`), in elke romp. */
export function greepEigenaar(o: Ontwerp, r: TemplateResultaat, blok: string): string | null {
  if (!meerRompen(o)) return greepEigenaarInRomp(r, blok);
  const x = lokaalBlok(o, r, blok);
  const pad = x ? greepEigenaarInRomp(x.lokaal, x.id) : null;
  return pad === null || !x ? null : padInRomp(o, x.romp, pad);
}

/** SI3, RP1 (0.9.7, stap D; V836, O-096-20): het etiketvak van een blok (`etiketGreep`), in elke romp; het pad is het pad in het hele ontwerp. */
export function etiketGreep(o: Ontwerp, r: TemplateResultaat, blok: string): EtiketGreep | null {
  if (!meerRompen(o)) return etiketGreepInRomp(r, blok);
  const x = lokaalBlok(o, r, blok);
  const g = x ? etiketGreepInRomp(x.lokaal, x.id) : null;
  return g && x ? { ...g, pad: padInRomp(o, x.romp, g.pad) } : null;
}

/** ME1, DR8, RP1 (V833): alle grepen van een resultaat (blok → eigenaar), in elke romp. */
export function grepen(o: Ontwerp, r: TemplateResultaat): Map<string, string> {
  if (!meerRompen(o)) return grepenInRomp(r);
  return new Map(r.blokken.flatMap((x) => {
    const e = greepEigenaar(o, r, x.id);
    return e === null ? [] : [[x.id, e] as [string, string]];
  }));
}

/** GP5, RP1 (stap D, V578): het doel van Greep voor het blok onder de muis (`greepDoelVanBlok`), in elke romp. */
export function greepDoelVanBlok(o: Ontwerp, r: TemplateResultaat, id: string, volgt?: string): GreepDoel | undefined {
  if (!meerRompen(o)) return b.greepDoelVanBlok(r, id, volgt);
  const x = lokaalBlok(o, r, id, volgt);
  return x ? b.greepDoelVanBlok(x.lokaal, x.id, x.volgt) : undefined;
}

/**
 * MU19, MU20, RP1 (stap D, V574): de cel van een blok van een module (`celVanBlok`), in elke romp. Het plan van het hele
 * ontwerp noemt bij meer rompen alleen de cellen. De modules van een romp ("zwenkLinks~DE1a") staan in het plan van die
 * romp als losse bak, met namen en paden zonder voorvoegsel: daar wordt het blok gezocht, en het pad krijgt de naam van
 * de romp terug. Eén romp: `celVanBlok` (G22).
 */
export function celVanBlok(o: Ontwerp, r: TemplateResultaat, id: string, volgt?: string): string | undefined {
  const direct = b.celVanBlok(r, id, volgt);
  if (direct !== undefined || !meerRompen(o)) return direct;
  const x = lokaalBlok(o, r, id, volgt);
  if (!x) return celSegment(r, id);
  const { romp, lokaal } = x;
  const pad = b.celVanBlok(lokaal, x.id, x.volgt);
  if (pad !== undefined) return padInRomp(o, romp, pad);
  // LO1: de lades van de ladetoren staan niet in een plan: het segment van het blok is de cel van de lade
  return celSegment(r, id);
}

/**
 * RP1: de romp van een blok: de naam vóór de tilde in zijn id ("laag2~A", "zwenkLinks~MA1") of in zijn segment, of het
 * segment zelf als dat een romp is ("laag1"). Een blok van de eerste romp van de ladetoren of de zwenkniveaus (zonder
 * naam) met het segment van de doos: de eerste romp. Een deel dat bij geen romp hoort (de wanden van de toren, het dak,
 * het middendeel, een arm): undefined.
 */
export function rompVanBlok(o: Ontwerp, blok: Pick<Blok3D, "id" | "segment" | "groep">): string | undefined {
  if (!meerRompen(o)) return undefined;
  const namen = rompNamen(o);
  // een arm van de zwenkniveaus draagt de naam van zijn bak, maar is geen deel van de bak (ZN3)
  if (blok.groep === "arm") return undefined;
  for (const tekst of [blok.id, blok.segment ?? ""]) {
    const s = splitsRompPad(tekst);
    if (s.romp !== undefined && namen.includes(s.romp)) return s.romp;
  }
  if (blok.segment && namen.includes(blok.segment)) return blok.segment;
  // een cel van de eerste romp (haar pad als segment)
  if (blok.segment && /^\d+\.\d+\.\d+/.test(blok.segment)) return eersteRomp(o);
  return undefined;
}

/** RP1 (stap D, V580): hoe ver naast een cel een klik op een wand nog bij die cel hoort (mm): de wand van de toren, de wand van de bak en de speling ertussen. */
export const WAND_MARGE = 15;

/**
 * RP1, MU5: de cellen onder de muis in een doos met meer rompen. De rompen van de toren en de zwenkniveaus liggen boven
 * elkaar: de cellen van één romp tellen. Stap D (V580; eerder V574 (3)): wat je ziet, klik je aan. De romp van het deel
 * onder de muis (`blok`) wint; een deel dat bij geen romp hoort (het dak, het deksel of een wand van de toren, een arm,
 * het middendeel): de romp waarin gewerkt wordt (`werk`); anders de eerste romp met een cel op dat punt. Ligt het punt
 * in geen enkele cel (een klik op de buitenkant van een wand, O-096-15), dan in dezelfde volgorde de cel van de romp
 * die er het dichtst naast ligt, binnen `WAND_MARGE`. Eén romp: `cellenOnder` (G22).
 */
export function cellenOnderRomp(o: Ontwerp, plan: Pick<ModulairPlan, "cellen">, x: number, z: number, werk: string | null, blok?: string): string[] {
  if (!meerRompen(o)) return cellenOnder(plan, x, z);
  const perRomp = new Map<string, ModulairPlan["cellen"]>();
  for (const naam of rompNamen(o)) perRomp.set(naam, plan.cellen.filter((c) => rompVanPad(o, c.pad) === naam));
  const volgorde = [...new Set([...(blok ? [blok] : []), ...(werk ? [werk] : []), ...rompNamen(o)])].filter((naam) => perRomp.has(naam));
  const raak = (naam: string): string[] => cellenOnder({ cellen: perRomp.get(naam)! }, x, z);
  // een klik op een wand: het punt naar de dichtste cel van de romp
  const klem = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
  const naast = (naam: string): string[] => {
    let beste: { x: number; z: number; d: number } | undefined;
    for (const c of perRomp.get(naam)!) {
      const px = klem(x, c.min[0], c.max[0]);
      const pz = klem(z, c.min[2], c.max[2]);
      const d = Math.hypot(px - x, pz - z);
      if (d <= WAND_MARGE && (!beste || d < beste.d)) beste = { x: px, z: pz, d };
    }
    return beste ? cellenOnder({ cellen: perRomp.get(naam)! }, beste.x, beste.z) : [];
  };
  // het deel onder de muis is van een romp: haar cel onder het punt, of (een klik op haar wand) de cel ernaast
  if (blok && perRomp.has(blok)) {
    const eigen = raak(blok);
    if (eigen.length) return eigen;
    const wand = naast(blok);
    if (wand.length) return wand;
  }
  for (const naam of volgorde) {
    const lijst = raak(naam);
    if (lijst.length) return lijst;
  }
  for (const naam of volgorde) {
    const lijst = naast(naam);
    if (lijst.length) return lijst;
  }
  return [];
}

/** RP5 (V552, V569): de naam van een romp voor de gebruiker: de sleutel van de tekst en (bij een laag) haar nummer. */
export interface RompNaam {
  sleutel: "box.romp.laag" | "box.romp.doos" | "box.romp.links" | "box.romp.rechts" | "box.romp.zwenkLinks" | "box.romp.zwenkRechts";
  nummer?: number;
}

export function rompNaam(o: Ontwerp, romp: string): RompNaam {
  const laag = laagVan(romp);
  if (laag !== undefined) return { sleutel: "box.romp.laag", nummer: laag };
  if (romp === ROMP_RECHTS) return { sleutel: "box.romp.rechts" };
  if (isZwenkbak(o, romp)) return { sleutel: romp === ZWENK_LINKS ? "box.romp.zwenkLinks" : "box.romp.zwenkRechts" };
  return { sleutel: BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen === "twee" ? "box.romp.links" : "box.romp.doos" };
}

/** Een chip van de keuze "Werken in": de romp, haar naam, het pad van haar ruimte, of zij gekozen is en of zij leeg is. */
export interface RompKeuze {
  romp: string;
  naam: RompNaam;
  /** Het pad van de ruimte van de romp ("" voor de eerste, anders "laag2~"). */
  pad: string;
  aan: boolean;
  leeg: boolean;
}

/**
 * RP1 (stap D, V574): de rompen waarin gewerkt kan worden, de eerste eerst; `werk` is de romp die nu gekozen is. Een
 * doos met één romp heeft geen keuze: een lege lijst (de bediening van vóór 0.9.6, G22).
 */
export function rompKeuzes(o: Ontwerp, werk: string | null): RompKeuze[] {
  if (o.template !== "modulair" || !meerRompen(o)) return [];
  const nu = werk && rompNamen(o).includes(werk) ? werk : eersteRomp(o);
  return rompNamen(o).map((romp) => ({ romp, naam: rompNaam(o, romp), pad: padInRomp(o, romp, ""), aan: romp === nu, leeg: ruimteLeeg(rompRuimte(o, romp)) }));
}

/** MU8, RP1: een knoop van het venster Opbouw; in een doos met meer rompen heeft de doos een knoop per romp. */
export type RompKnoop = Omit<OpbouwKnoop, "soort" | "kinderen"> & { soort: OpbouwKnoop["soort"] | "romp" | "middendeel" | "middenLade"; romp?: RompNaam; kinderen: RompKnoop[] };

const metVoorvoegsel = (k: OpbouwKnoop, voor: (pad: string) => string): RompKnoop => ({ ...k, ...(k.pad !== undefined ? { pad: voor(k.pad) } : {}), kinderen: k.kinderen.map((x) => metVoorvoegsel(x, voor)) });

/**
 * MU8, RP1 (stap D, V574): de boom van het venster Opbouw. Eén romp: `opbouwBoom` (G22). Meer rompen: de doos met een
 * knoop per romp (haar naam; het pad van haar ruimte), en daaronder haar eigen boom met de paden van het hele ontwerp.
 */
export function opbouwBomen(o: Ontwerp): RompKnoop {
  if (!meerRompen(o)) return opbouwBoom(o);
  const rompen = alleRompen(o).map((r): RompKnoop => ({ soort: "romp", romp: rompNaam(o, r.romp), pad: r.voor, kinderen: opbouwBoom(r.ontwerp).kinderen.map((k) => metVoorvoegsel(k, (pad) => padInRomp(o, r.romp, pad))) }));
  // LO1 (stap D, V582): het middendeel van de ladetoren is geen romp; zijn lade onderin staat er wel, met haar greep
  const lade = BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen === "twee" ? ladetorenKeuze(o).lade : undefined;
  return { soort: "doos", kinderen: [...rompen, ...(lade ? [{ soort: "middendeel" as const, kinderen: [{ soort: "middenLade" as const, greep: lade.greep ?? "lusje", kinderen: [] }] }] : [])] };
}

/** LK1, RP1: de planken boven de lades van een groep, in elke romp (de paden van het hele ontwerp). */
export function ladePlankenRompen(o: Ontwerp): Map<string, "tussen" | "boven"> {
  if (!meerRompen(o)) return ladePlanken(o);
  return new Map(alleRompen(o).flatMap((r) => [...ladePlanken(r.ontwerp)].map(([pad, v]) => [padInRomp(o, r.romp, pad), v] as [string, "tussen" | "boven"])));
}

/** Een maat van de basis in Eigenschappen: de waarde, of zij gezet is (`vrij`; anders de standaard) en haar grenzen. */
export interface BasisMaat {
  waarde: number;
  vrij: boolean;
  min?: number;
  max?: number;
}

/**
 * De invoer van de basis in Eigenschappen › Basisdoos (stap D, V574). Toren (TO1): de invoer van H17.2 (het paneel van de
 * Bakkentoren), niet Li, Wi en Hi. Zwenkniveaus (ZN1, ZN3): de hoogte hb van de bakken (standaard 40) en de doorsnee van
 * de splitpen (standaard 4; 2 tot en met 8). Ladetoren (LO1): de diepte Dm van het middendeel (standaard 60; 30 tot en
 * met 300), de lade onderin (uit; het ladevak standaard 42) en de sluiting (geen, of pen en lus). Een basis met één
 * romp: null (haar invoer is Li, Wi en Hi, zoals altijd).
 */
export type BasisInvoer =
  | { soort: "toren" }
  | { soort: "zwenk"; hb: BasisMaat; splitpen: BasisMaat }
  | { soort: "ladetoren"; dm: BasisMaat; lade: { aan: boolean; hoogte: BasisMaat; greep: "lusje" | "knop" }; sluiting: boolean };

export function basisInvoer(o: Ontwerp): BasisInvoer | null {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const regel = BASIS[m.basis];
  if (regel.rompen === "lagen") return { soort: "toren" };
  if (regel.rompen === "zwenk") {
    const k = zwenkKeuze(o);
    return { soort: "zwenk", hb: { waarde: k.hb, vrij: m.zwenk?.hb !== undefined }, splitpen: { waarde: k.splitpen, vrij: m.zwenk?.splitpen !== undefined, min: ZWENK_SPLITPEN.min, max: ZWENK_SPLITPEN.max } };
  }
  if (regel.rompen === "twee") {
    const k = ladetorenKeuze(o);
    return {
      soort: "ladetoren",
      dm: { waarde: k.dm, vrij: m.ladetoren?.dm !== undefined, min: LADETOREN.dmMin, max: LADETOREN.dmMax },
      lade: { aan: !!k.lade, hoogte: { waarde: k.lade?.hoogte ?? LADETOREN.ladevak, vrij: k.lade?.hoogte !== undefined }, greep: k.lade?.greep ?? "lusje" },
      sluiting: k.sluiting === "penLus",
    };
  }
  return null;
}

/** ZN1 (V525): de standaardhoogte van een zwenkbak, voor het slot van het veld (terug naar de standaard). */
export const ZWENK_HB = ZWENK.hb;

/**
 * LO3, V546 (stap D): de lades van een romp van de ladetoren, in haar eerste vak: het aantal, en de keuze die er een
 * bij zet: "Lade erboven" op de bovenste lade (het niveau en de lade in één stap), of (nog geen lade) een lade in de
 * onderste cel. `pad`: de cel waarop de keuze werkt. Een andere basis: undefined.
 */
export function ladesInRomp(o: Ontwerp, romp: string): { aantal: number; pad: string; keuze: Keuze<"boven" | "lade"> } | undefined {
  if (BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen !== "twee" || !rompNamen(o).includes(romp)) return undefined;
  const niveaus = niveausVan(rompRuimte(o, romp), 0, 0);
  const lades = niveaus.map((n, i) => (ladeIn(n) ? i : -1)).filter((i) => i >= 0);
  const boven = lades[lades.length - 1];
  const pad = padInRomp(o, romp, `0.0.${boven ?? 0}`);
  const gereedschap: Gereedschap = boven === undefined ? { soort: "lade" } : { soort: "lade", boven: true };
  const na = pasToe(o, gereedschap, pad);
  return { aantal: lades.length, pad, keuze: { waarde: boven === undefined ? "lade" : "boven", aan: false, gereedschap, ...(isWeigering(na) ? { weigering: na } : {}) } };
}

/** Een deel in een melding van de botsingscontrole: zijn blok, zijn code (zoals in de stuklijst) en de romp waar het bij hoort. */
export interface BotsDeel {
  id: string;
  code: string;
  romp?: RompNaam;
}

/**
 * V630, V631 (0.9.6, stap G; de antwoorden 5b en 7b bij STOP 2): een botsing die de app toelaat en met een eigen reden
 * en remedie meldt. `naadLade`: een lade in de wand van een zwenkbak aan de naad schuift (de bakken uit) over de doos en
 * raakt daar een klep, een dekseltje of een plateau. `klepWand`: een klep onder de rand die naar een wand van haar romp
 * scharniert, ligt voorbij rechtop in die wand.
 */
export type BotsReden = "naadLade" | "klepWand";

/** KB5, RP4 (stap D, V576): één melding van de botsingscontrole: de twee delen die botsen, hoe diep en waar in de beweging. */
export interface BotsRegel {
  a: BotsDeel;
  b: BotsDeel;
  /** De diepste overlap (mm). */
  diep: number;
  /** Waar in de beweging het paar het eerst botst (0 … 1). */
  bij: number;
  /** De cel van een van de twee delen (een lade, een deurtje, een klep, een dek …), om haar te kiezen. */
  cel?: string;
  /** V630, V631: de reden van een botsing die de app kent (de tekst `box.melding.botsingNaadLade`, `…KlepWand`); zonder: de gewone tekst. */
  reden?: BotsReden;
}

/**
 * KB5, RP4 (0.9.6, stap D; V576): de uitkomst van `kb5Van` voor de gebruiker: per paar delen één regel (het diepste van
 * de delen van de baan waarin het paar botst), met de code van elk deel en zijn romp. De volgorde van `kb5Van`.
 * V630 (5b): botst een lade door de wand aan de naad (`naadLades` in het plan van de zwenkniveaus) met een deel van de
 * doos, dan is dat ÉÉN regel per lade en per deel van de doos (zijn cel, anders zijn code), met de reden `naadLade`; het
 * deel van de lade staat vooraan en de cel is die van de lade. V631 (7b): botst een klep onder de rand die naar een
 * wand scharniert (`kleppenOnderRand`), dan is dat één regel per klep, met de reden `klepWand` en haar cel. Van zo'n
 * groep blijft het diepste paar staan. In 3D kleuren alle delen van KB5 rood (V577 (3)); dat verandert niet.
 */
export function botsRegels(o: Ontwerp, r: TemplateResultaat, botsingen: readonly BaanBotsing[]): BotsRegel[] {
  const blok = new Map(r.blokken.map((x) => [x.id, x]));
  const deel = (id: string): BotsDeel => {
    const x = blok.get(id);
    const romp = x ? rompVanBlok(o, x) : undefined;
    return { id, code: x?.code ?? padZonderRomp(id), ...(romp ? { romp: rompNaam(o, romp) } : {}) };
  };
  const celVan = (id: string) => celVanBlok(o, r, id, blok.get(id)?.volgt);
  // V630: de blokken van elke lade door de wand aan de naad (een blok dat volgt, hoort bij zijn kern), en de zwenkbakken
  const bakken = r.modulair?.zwenk?.bakken ?? [];
  const naadLades = new Set(bakken.flatMap((x) => x.naadLades ?? []));
  const naadLadeVan = new Map<string, string>();
  for (const l of r.lades ?? []) if (naadLades.has(l.id)) for (const id of l.blokken) naadLadeVan.set(id, l.id);
  const naadLade = (id: string) => naadLadeVan.get(blok.get(id)?.volgt ?? id);
  const inBak = (id: string) => bakken.some((x) => id.startsWith(x.voor));
  // V631: de cellen met een klep onder de rand naar een wand, en de blokken van hun klep (het scharnier `klep.<pad>`)
  const onderRand = new Set(botsingen.length ? kleppenOnderRand(o).map((k) => k.pad) : []);
  const klepBlokken = new Set(onderRand.size ? (r.scharnieren ?? []).filter((s) => s.module && /(?:^|~)klep\./.test(s.id)).flatMap((s) => s.blokken) : []);
  const klepCel = (id: string) => {
    if (!klepBlokken.has(blok.get(id)?.volgt ?? id)) return undefined;
    const cel = celVan(id);
    return cel !== undefined && onderRand.has(cel) ? cel : undefined;
  };
  /** V632 (6): is dit blok een wand waar de klep van deze cel tegen scharniert: van haar romp of de toren, of van de losse bak waar zij in zit? */
  const isWand = (id: string, cel: string): boolean => {
    const w = blok.get(id);
    if (!w) return false;
    if (w.groep === "helft") return true;
    if (w.groep === "bak") return /^[BC]\d/.test(splitsRompPad(w.id).pad);
    return w.groep === "losseBak" && !!w.segment && cel.startsWith(`${w.segment}/`);
  };
  const per = new Map<string, BotsRegel>();
  for (const x of botsingen) {
    // V630: de lade aan de naad tegen een deel van de doos (niet van een zwenkbak)
    const lade = [x.a, x.b].find((id) => naadLade(id) !== undefined);
    const ander = lade === undefined ? undefined : lade === x.a ? x.b : x.a;
    if (lade !== undefined && ander !== undefined && naadLade(ander) === undefined && !inBak(ander) && blok.get(ander)?.groep !== "arm") {
      const sleutel = `naadLade|${naadLade(lade)}|${celVan(ander) ?? blok.get(ander)?.code ?? ander}`;
      const oud = per.get(sleutel);
      if (oud && oud.diep >= x.diep) continue;
      const cel = celVan(lade);
      // een klep, een dekseltje of een plateau van de doos draagt geen naam van een romp: hier is het de doos
      const doos = deel(ander);
      per.set(sleutel, { a: deel(lade), b: doos.romp ? doos : { ...doos, romp: rompNaam(o, eersteRomp(o)) }, diep: x.diep, bij: oud ? Math.min(oud.bij, x.bij) : x.bij, ...(cel !== undefined ? { cel } : {}), reden: "naadLade" });
      continue;
    }
    // V631: een klep onder de rand die naar een wand scharniert
    // V632 (6) (herstel na het nakijken): alleen als het andere deel een wand is (van haar romp, van de toren, of van de
    // losse bak waar zij in zit). Raakt zij iets anders (een losse bak op het niveau erboven), dan is dat een gewone regel:
    // de reden en de remedie van `klepWand` kloppen daar niet
    const klep = klepCel(x.a) ?? klepCel(x.b);
    const tegen = klep === undefined ? undefined : klepCel(x.a) !== undefined ? x.b : x.a;
    if (klep !== undefined && tegen !== undefined && isWand(tegen, klep)) {
      const sleutel = `klepWand|${klep}`;
      const oud = per.get(sleutel);
      const bij = oud ? Math.min(oud.bij, x.bij) : x.bij;
      if (oud && oud.diep >= x.diep) {
        oud.bij = bij;
        continue;
      }
      // V632 (9): de klep van de eerste romp draagt geen naam in haar id: zij krijgt de romp van haar cel
      const metRomp = (d: BotsDeel): BotsDeel => (d.romp || d.id === tegen ? d : { ...d, romp: rompNaam(o, splitsRompPad(klep).romp ?? eersteRomp(o)) });
      per.set(sleutel, { a: metRomp(deel(x.a)), b: metRomp(deel(x.b)), diep: x.diep, bij, cel: klep, reden: "klepWand" });
      continue;
    }
    const sleutel = `${x.a}|${x.b}`;
    const oud = per.get(sleutel);
    if (oud && oud.diep >= x.diep) continue;
    // de cel van de module (een lade, een klep, een deurtje en zijn knop …)
    const cel = [x.a, x.b].map((id) => celVan(id)).find((pad) => pad !== undefined);
    per.set(sleutel, { a: deel(x.a), b: deel(x.b), diep: x.diep, bij: x.bij, ...(cel !== undefined ? { cel } : {}) });
  }
  return [...per.values()];
}

/**
 * MO1, LO1, RP1 (0.9.6, stap D; V581): de maatlijnen van de invoer (Li, Wi, Hi) op de romp waarin gewerkt wordt. De
 * kern tekent ze op de eerste romp; bij de ladetoren zijn de twee rompen gelijk: werk je in de rechter romp, dan staan
 * de lijnen daar (dezelfde punten, van de assen van de linker romp naar die van de rechter; de matrices zijn star, hun
 * inverse is de getransponeerde). Een andere basis, de eerste romp of een romp zonder plaats: de lijnen zoals zij zijn.
 */
export function matenOpRomp<T extends { van?: Vec3; naar?: Vec3; punt?: Vec3; volgt?: string }>(o: Ontwerp, r: Pick<TemplateResultaat, "modulair" | "blokken">, maten: T[], romp: string | null): T[] {
  const plan = r.modulair?.ladetoren;
  if (!plan || romp === null || romp === eersteRomp(o)) return maten;
  const van = plan.rompen.find((x) => x.romp === eersteRomp(o))?.matrix;
  const doel = plan.rompen.find((x) => x.romp === romp);
  if (!van || !doel) return maten;
  const a = van;
  // de inverse van een starre matrix: Rᵀ en −Rᵀ·t
  const terug = (p: Vec3): Vec3 => {
    const d: Vec3 = [p[0] - a[3], p[1] - a[7], p[2] - a[11]];
    return [a[0] * d[0] + a[4] * d[1] + a[8] * d[2], a[1] * d[0] + a[5] * d[1] + a[9] * d[2], a[2] * d[0] + a[6] * d[1] + a[10] * d[2]];
  };
  const naar = (p: Vec3): Vec3 => matPunt(doel.matrix, terug(p));
  const ids = new Set(r.blokken.map((b) => b.id));
  return maten.map((m) => {
    const volgt = m.volgt !== undefined && ids.has(`${doel.voor}${m.volgt}`) ? `${doel.voor}${m.volgt}` : m.volgt;
    return { ...m, ...(m.van ? { van: naar(m.van) } : {}), ...(m.naar ? { naar: naar(m.naar) } : {}), ...(m.punt ? { punt: naar(m.punt) } : {}), ...(volgt !== undefined ? { volgt } : {}) };
  });
}

/**
 * TO1, M9 (0.9.6, stap D; V581): "met de scharnierhoek voor spiegelen de kanten van de modules mee". Het ontwerp bewaart
 * de kant in de assen van de bak (voor = de open kant); met de scharnierhoek voor staat de toren gespiegeld (voor ↔
 * achter). De tekst voor de gebruiker noemt de kant zoals hij haar ziet: `kantInBeeld` wisselt dan voor en achter;
 * `scharnierInBeeld` wisselt links en rechts van een deurtje (van buiten gezien). Elke andere doos: de kant zelf (G22).
 */
export function gespiegeld(o: Ontwerp): boolean {
  if (o.template !== "modulair" || BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].invoer !== "toren") return false;
  return !torenMaten(metTorenInvoer(o)).achter;
}
export function kantInBeeld(o: Ontwerp, kant: Kant): Kant {
  if (!gespiegeld(o)) return kant;
  return kant === "voor" ? "achter" : kant === "achter" ? "voor" : kant;
}
export function scharnierInBeeld(o: Ontwerp, scharnier: DeurScharnier): DeurScharnier {
  if (!gespiegeld(o)) return scharnier;
  return scharnier === "links" ? "rechts" : scharnier === "rechts" ? "links" : scharnier;
}

/** DK7, V576 (3), V621: de meldingen van de kern die ook bij een doos met één romp in het venster Meldingen staan. */
const EEN_ROMP_MELDINGEN: readonly string[] = ["niet-bereikbaar"];

/**
 * 27.32, V576 (3) en V621 (0.9.6; O-096-26, besluit van de gebruiker): de meldingen van de kern voor het venster
 * Meldingen. Bij een doos met meer rompen elke melding; bij één romp alleen DK7 (een cel onder een vast dek die niet
 * bereikbaar is). De meldingen over het materiaal hebben hun eigen regel met een knop (H27.23, LP3, TG1).
 */
export function kernMeldingenVan<M extends { code: string }>(o: Ontwerp, meldingen: readonly M[]): M[] {
  const meer = meerRompen(o);
  return meldingen.filter((m) => !MATERIAALMELDINGEN.includes(m.code) && (meer || EEN_ROMP_MELDINGEN.includes(m.code)));
}
