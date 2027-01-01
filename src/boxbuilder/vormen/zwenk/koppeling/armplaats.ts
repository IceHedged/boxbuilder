// H27, 27.35 AK3, AK4, FA15 (0.9.12, fase E; 27.31: armen en draaipunten, `rand` 12 en `armSpel` 1): de plaats van een armstel
// op een bak die zelf aan een armstel hangt. In de wand van zo'n bak zitten de draaipunten van twee armstellen: de
// bovenste van haar eigen armen en de onderste van de armen van de bak erboven. Dit bestand zoekt langs de wand de
// kleinste verschuiving van het hogere armstel waarbij alles past, en kiest of zijn armen in hetzelfde vlak liggen of
// één armdikte verder naar buiten. Zuiver rekenen in het vlak van de wand (x langs, y omhoog, dicht), geen DOM.
import { ZWENK } from "../../../kern/modulair/boom";
import type { ArmstelMaten } from "../armstel";
import type { RompMaat } from "../zones";

/** AK3: het armstel staat `schuif` verder naar het midden dan 27.31 het zet; AK4: zijn armen liggen `buiten` verder van de wand. */
export interface Armplaats {
  schuif: number;
  buiten: number;
}

/** Eén romp aan een armstel, met de maten van haar armen zonder verschuiving. */
export interface PlaatsInvoer {
  romp: string;
  ouder: string;
  maat: RompMaat;
  /** AK7: de breedte van een arm, zijn beklede dikte en de doorsnee van de splitpen. */
  breedte: number;
  dik: number;
  splitpen: number;
  a: Pick<ArmstelMaten, "arm" | "beginhoek" | "draai" | "hoogte" | "inDoos" | "inBak" | "past">;
}

type Punt = readonly [number, number];
const STAP = 0.5;
/** AK4: de stappen van de baan: de arm draait per stap ten hoogste 1° (het verste punt: ruim 1 mm). */
const HOEKSTAP = Math.PI / 180;
/** De kop van een splitpen is 4 breder dan de splitpen (27.31, de splitpen; `SPLITPEN_KOP_RAND` van armstel.ts). */
const KOP_RAND = 4;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/** De draaipunten van een armstel in de wand van haar ouder (`onder`) of in die van haar eigen bak (`boven`), dicht. */
function punten(s: PlaatsInvoer, schuif: number, waar: "onder" | "boven"): [Punt, Punt] {
  const { eind, kant, y } = s.maat;
  const langs = waar === "onder" ? s.a.inDoos : s.a.inBak;
  return langs.map((u): Punt => [eind! - kant! * (u + schuif), y + (waar === "onder" ? -1 : 1) * (s.a.hoogte / 2)]) as [Punt, Punt];
}

/**
 * AK4: raken de armen van `onder` (het armstel van de gedeelde bak) en die van `boven` (de bak erop) elkaar in één
 * vlak? In de assen van de gedeelde bak draaien beide om een punt in haar wand: een arm is een gedraaide rechthoek. De
 * baan: eerst de onderste laag open met de hogere dicht, dan de hogere, beide samen, en alleen de hogere (BN2: elke laag gaat ook apart
 * open). Met 1 ertussen, zoals tussen de
 * twee armen van een paar (27.31).
 */
export function armenRaken(onder: PlaatsInvoer, schuifOnder: number, boven: PlaatsInvoer, schuifBoven: number): boolean {
  const paren = punten(onder, schuifOnder, "boven").flatMap((p) => punten(boven, schuifBoven, "onder").map((q): Punt => [q[0] - p[0], q[1] - p[1]]));
  const spel = ZWENK.armSpel / 2;
  // de halve lengte en de halve breedte van een arm
  const [l1, l2] = [onder, boven].map((s) => (s.a.arm + s.breedte) / 2 + spel) as [number, number];
  const [b1, b2] = [onder, boven].map((s) => s.breedte / 2 + spel) as [number, number];
  const raakt = (f: number, g: number): boolean => {
    // de arm van de onderste laag loopt van haar punt in de bak naar de ouder (omlaag), die van de hogere omhoog
    const [x1, y1] = richting(onder, f);
    const [x2, y2] = richting(boven, g);
    const dx = (x2 * boven.a.arm + x1 * onder.a.arm) / 2;
    const dy = (y2 * boven.a.arm + y1 * onder.a.arm) / 2;
    const c = Math.abs(x1 * x2 + y1 * y2);
    const s = Math.abs(x1 * y2 - y1 * x2);
    // los als op één van de vier assen van de zijden de middens verder uit elkaar liggen dan de twee halve maten
    return paren.some(([px, py]) => {
      const [x, y] = [px + dx, py + dy];
      return Math.abs(x * x1 + y * y1) < l1 + l2 * c + b2 * s - 1e-9 && Math.abs(y * x1 - x * y1) < b1 + l2 * s + b2 * c - 1e-9 && Math.abs(x * x2 + y * y2) < l2 + l1 * c + b1 * s - 1e-9 && Math.abs(y * x2 - x * y2) < b2 + l1 * s + b1 * c - 1e-9;
    });
  };
  const n = Math.ceil(Math.max(onder.a.draai, boven.a.draai) / HOEKSTAP);
  for (let i = 0; i <= n; i++) if (raakt(i / n, 0) || raakt(1, i / n) || raakt(i / n, i / n) || raakt(0, i / n)) return true;
  return false;
}

/**
 * AK4: liggen de armen van twee lagen in een ander vlak, gaat dan een arm over de kop van een splitpen van de andere laag?
 * Die kop steekt uit zijn arm, en de splitpen van de buitenste armen gaat door het vlak van de binnenste. Beide draaipunten zitten in
 * de gedeelde wand: of een arm over het andere punt gaat, volgt alleen uit zijn eigen draai. Eén lus geldt dus voor elke volgorde van openen.
 */
export function koppenRaken(onder: PlaatsInvoer, schuifOnder: number, boven: PlaatsInvoer, schuifBoven: number): boolean {
  const paren = punten(onder, schuifOnder, "boven").flatMap((p) => punten(boven, schuifBoven, "onder").map((q): Punt => [q[0] - p[0], q[1] - p[1]]));
  // ligt de schijf (straal) om het punt (x, y), vanaf het draaipunt van de arm, op de arm in de richting (rx, ry)?
  const op = (x: number, y: number, straal: number, rx: number, ry: number, s: PlaatsInvoer): boolean => {
    const langs = Math.max(0, Math.abs(x * rx + y * ry - s.a.arm / 2) - (s.a.arm + s.breedte) / 2);
    const dwars = Math.max(0, Math.abs(y * rx - x * ry) - s.breedte / 2);
    return Math.hypot(langs, dwars) < straal - 1e-9;
  };
  const n = Math.ceil(Math.max(onder.a.draai, boven.a.draai) / HOEKSTAP);
  for (let i = 0; i <= n; i++) {
    const [x1, y1] = richting(onder, i / n);
    const [x2, y2] = richting(boven, i / n);
    if (paren.some(([x, y]) => op(x, y, (boven.splitpen + KOP_RAND) / 2, -x1, -y1, onder) || op(-x, -y, (onder.splitpen + KOP_RAND) / 2, x2, y2, boven))) return true;
  }
  return false;
}

/** De richting van een arm van het draaipunt in de ouder naar dat in de bak, bij een deel van de draai (0 = dicht, 1 = open). */
function richting(s: PlaatsInvoer, f: number): Punt {
  const hoek = s.a.beginhoek + f * s.a.draai;
  return [-s.maat.kant! * Math.cos(hoek), Math.sin(hoek)];
}

/**
 * AK7: staat aan de kant van het midden een andere bak met armen op dezelfde hoogte, dan steekt de hoek van een dichte arm
 * niet verder dan halverwege de naad: het verste draaipunt blijft daar zo ver van het eind (bij armen tot 16 breed: 12).
 */
export function randNaarMidden(b: PlaatsInvoer, stellen: readonly PlaatsInvoer[]): number {
  const binnen = (s: PlaatsInvoer) => s.maat.x - (s.maat.kant! * s.maat.bak.bekleed.lengte) / 2;
  const naden = stellen.filter((s) => s.maat.kant !== b.maat.kant && Math.abs(s.maat.y - b.maat.y) < b.a.hoogte + b.breedte).map((s) => (binnen(b) - binnen(s)) * b.maat.kant!);
  return Math.max(ZWENK.rand, (b.breedte / 2) * (Math.cos(b.a.beginhoek) + Math.sin(b.a.beginhoek)) - Math.max(0, Math.min(...naden)) / 2);
}

/** AK3: staan de draaipunten bij deze verschuivingen ten minste 12 van elkaar (in de gedeelde wand) en 12 van de einden van beide wanden (`randMidden`: aan de kant van het midden)? */
export function draaipuntenPassen(onder: PlaatsInvoer, schuifOnder: number, boven: PlaatsInvoer, schuifBoven: number, randMidden: number = ZWENK.rand): boolean {
  const rand = ZWENK.rand - 1e-6;
  const binnen = (p: Punt, m: RompMaat) => Math.abs(p[0] - m.x) <= m.bak.bekleed.lengte / 2 - rand;
  const P = punten(onder, schuifOnder, "boven");
  const Q = punten(boven, schuifBoven, "onder");
  const { eind, kant, bak } = boven.maat;
  const naarMidden = (q: Punt) => (eind! - q[0]) * kant! <= bak.bekleed.lengte - randMidden + 1e-6;
  return Q.every((q) => binnen(q, onder.maat) && P.every((p) => Math.hypot(p[0] - q[0], p[1] - q[1]) >= rand)) && punten(boven, schuifBoven, "boven").every((q) => binnen(q, boven.maat) && naarMidden(q));
}

/**
 * AK3, AK4: de plaats van elk armstel. Een armstel op de doos of op een bak die zelf geen armen heeft, staat waar 27.31
 * het zet (0: het eerste draaipunt 12 van de kopwand van de ouder). Daarboven, van onder naar boven: de kleinste
 * verschuiving naar het midden in stappen van 0,5 waarbij de draaipunten passen (AK3) en de armen in één vlak liggen
 * zonder te raken (AK4). Is die er niet: de armen één armdikte (die van de laag eronder) verder naar buiten, bij de
 * kleinste verschuiving waarbij geen arm over een splitpen van de andere laag gaat. Liggen de armen eronder al verder naar
 * buiten, dan ligt de volgende laag weer tegen de wand. Past de laag daarboven dan niet, dan probeert de app de volgende
 * verschuiving. `fout`: de romp waarvan het armstel nergens past (`armstelPlaats`), met `plaatsen` op 0: de bovenste bak van
 * de twee waarvan de draaipunten in één wand komen.
 */
export function armplaatsen(stellen: readonly PlaatsInvoer[]): { plaatsen: Map<string, Armplaats>; fout?: string } {
  const plaatsen = new Map<string, Armplaats>(stellen.map((s) => [s.romp, { schuif: 0, buiten: 0 }]));
  const opBak = (s: PlaatsInvoer) => stellen.filter((x) => x.ouder === s.romp);
  let fout: string | undefined;
  let diepst = -1;
  const onthouden = new Map<string, Map<number, boolean>>();
  const raakt = (o: PlaatsInvoer, so: number, b: PlaatsInvoer, sb: number, wat: "armen" | "koppen"): boolean => {
    // (de twee paren zijn elk star: bij twee rompen telt alleen hun afstand)
    const paar = `${b.romp}|${wat}`;
    const per = onthouden.get(paar) ?? onthouden.set(paar, new Map()).get(paar)!;
    const k = sb * b.maat.kant! - so * o.maat.kant!;
    if (!per.has(k)) per.set(k, (wat === "armen" ? armenRaken : koppenRaken)(o, so, b, sb));
    return per.get(k)!;
  };
  /** AK3: de verschuivingen naar het midden waarbij de draaipunten passen, ook voor elke laag daarboven (nog zonder AK4). */
  const passend = new Map<string, number[]>();
  const vrij = (o: PlaatsInvoer, so: number, b: PlaatsInvoer): number[] => {
    const k = `${b.romp}|${so}`;
    if (!passend.has(k)) {
      const n = Math.ceil(o.maat.bak.bekleed.lengte / STAP);
      const boven = opBak(b).filter((x) => x.a.past);
      const midden = randNaarMidden(b, stellen);
      passend.set(k, Array.from({ length: n + 1 }, (_, i) => i * STAP).filter((s) => draaipuntenPassen(o, so, b, s, midden) && boven.every((x) => vrij(b, s, x).length > 0)));
    }
    return passend.get(k)!;
  };
  /** AK3: past er geen verschuiving voor `b`, dan de bak waar het aan ligt: zijzelf, of een bak hoger in de keten. */
  const schuldig = (o: PlaatsInvoer, so: number, b: PlaatsInvoer, diepte: number): { romp: string; diepte: number } => {
    const eigen = Array.from({ length: Math.ceil(o.maat.bak.bekleed.lengte / STAP) + 1 }, (_, i) => i * STAP).filter((s) => draaipuntenPassen(o, so, b, s, randNaarMidden(b, stellen)));
    const boven = opBak(b).find((x) => x.a.past && eigen.length > 0 && eigen.every((s) => !vrij(b, s, x).length));
    return boven ? schuldig(b, eigen[0]!, boven, diepte + 1) : { romp: b.romp, diepte };
  };
  function* keuzes(o: PlaatsInvoer, po: Armplaats, b: PlaatsInvoer): Generator<Armplaats> {
    const past = vrij(o, po.schuif, b);
    for (const schuif of past) if (!raakt(o, po.schuif, b, schuif, po.buiten > 0 ? "koppen" : "armen")) yield { schuif, buiten: 0 };
    if (po.buiten === 0) for (const schuif of past) if (!raakt(o, po.schuif, b, schuif, "koppen")) yield { schuif, buiten: o.dik };
  }
  const zet = (o: PlaatsInvoer, diepte: number): boolean =>
    opBak(o).every((b) => {
      // (armen die op hun eigen bak niet passen, meldt `zwenkLengte`)
      if (!o.a.past || !b.a.past) return zet(b, diepte + 1);
      for (const k of keuzes(o, plaatsen.get(o.romp)!, b)) {
        plaatsen.set(b.romp, k);
        if (zet(b, diepte + 1)) return true;
      }
      plaatsen.set(b.romp, { schuif: 0, buiten: 0 });
      const s = schuldig(o, plaatsen.get(o.romp)!.schuif, b, diepte);
      if (s.diepte > diepst) [diepst, fout] = [s.diepte, s.romp];
      return false;
    });
  const mis = stellen.filter((s) => !stellen.some((x) => x.romp === s.ouder)).filter((s) => !zet(s, 0));
  return { plaatsen, ...(mis.length && fout !== undefined ? { fout } : {}) };
}
