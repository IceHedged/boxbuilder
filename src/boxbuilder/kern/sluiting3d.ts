// H13, SG1–SG2 (plan 0.5, Y4): pen, lipje en lus van elke sluiting en het lusje van elke lade als blokken in 3D.
// De plaatsen komen uit de kern (sluiting.posities, ontwerp.lusjes); stuklijst en handleiding lezen dezelfde (SG7).
import { vormVan } from "./contract/vormen";
import { LUSJE } from "./bouwstenen/lade";
import { lusBand, sleepLusje } from "./bouwstenen/sluiting";
import { omhulling, type Blok3D, type SleepAs, type Vec3 } from "./ruimte";
import type { TemplateResultaat } from "./templates/type";

/** Dikte van linnen band in 3D (dubbel linnen, LT3/M2). */
export const BAND = 0.6;

type As = 0 | 1 | 2;

function lengte(b: Blok3D, i: number): number {
  return b.max[i]! - b.min[i]!;
}

function dikteAs(b: Blok3D): As {
  const m = [0, 1, 2].map((i) => lengte(b, i));
  return m.indexOf(Math.min(...m)) as As;
}

/** Blok uit een midden en een maat per as. */
function doos(id: string, code: string, volgt: string, midden: Vec3, maat: Vec3, materiaal: Blok3D["materiaal"] = "papier"): Blok3D {
  return {
    id,
    code,
    groep: code === "pen" ? "pen" : "band",
    materiaal,
    min: [0, 1, 2].map((i) => midden[i]! - maat[i]! / 2) as Vec3,
    max: [0, 1, 2].map((i) => midden[i]! + maat[i]! / 2) as Vec3,
    volgt,
  };
}

export type { SleepAs };

/** Ruimte van een sluiting: vlak van de lus, as van de rand, richting naar de lus en naar buiten. */
function ruimte(r: TemplateResultaat) {
  const s = r.sluiting;
  if (!s) return null;
  const L = r.blokken.find((b) => b.id === s.lusOp);
  const P = r.blokken.find((b) => b.id === s.penAan);
  if (!L || !P) return null;
  const karton = r.blokken.filter((b) => b.materiaal === "karton");
  const om = omhulling(karton);
  const midden = [0, 1, 2].map((i) => (om.min[i]! + om.max[i]! ) / 2);
  const d = dikteAs(L);
  // de as van de rand: de as in het vlak van de lus waarvan de lengte het dichtst bij de rand ligt
  const vlak = ([0, 1, 2] as As[]).filter((i) => i !== d);
  const randAs = vlak.sort((a, b) => Math.abs(lengte(L, a) - s.rand) - Math.abs(lengte(L, b) - s.rand))[0]!;
  const neerAs = ([0, 1, 2] as As[]).find((i) => i !== d && i !== randAs)!;
  // buitenkant van het vlak van de lus
  const buitenMax = Math.abs(L.max[d]! - midden[d]!) >= Math.abs(L.min[d]! - midden[d]!);
  const vlakWaarde = buitenMax ? L.max[d]! : L.min[d]!;
  const normaal = buitenMax ? 1 : -1;
  // klepkant: een klep die over de lus valt (haaks) → zijn buitenkant; een klep in hetzelfde vlak → zijn rand bij de lus
  const Lmidden = (L.min[neerAs]! + L.max[neerAs]!) / 2;
  const haaks = dikteAs(P) === neerAs;
  const verst = Math.abs(P.max[neerAs]! - Lmidden) >= Math.abs(P.min[neerAs]! - Lmidden) ? P.max[neerAs]! : P.min[neerAs]!;
  const dichtst = verst === P.max[neerAs]! ? P.min[neerAs]! : P.max[neerAs]!;
  // H28.12, PN1 (bouwplan 0.9, ronde 0.9.0): op de Magneetdoos hangt de klep (K4) vóór het vlak van de lus (de voorwand)
  // en is zij korter dan de wand: de klepkant is haar vrije rand (de rand het verst van haar scharnier bovenaan), en de
  // lus ligt daaronder, van de klep af.
  const voorLus = s.bron === "lus";
  const Pmidden = (P.min[neerAs]! + P.max[neerAs]!) / 2;
  const klepkant = voorLus ? (Pmidden >= Lmidden ? P.min[neerAs]! : P.max[neerAs]!) : haaks ? verst : dichtst;
  const neer = voorLus ? (klepkant < Pmidden ? -1 : 1) : Lmidden < klepkant ? -1 : 1;
  // S3: de plaatsen langs de rand vanaf het begin van de rand (de kleinste waarde op de as). PN2 (V252): met de voorwand
  // als bron tellen zij vanaf de linkerrand van de wand (`lusLinks`: het blok is een stuk van de wand, MG20).
  const begin = voorLus ? L.min[randAs]! - (s.lusLinks ?? 0) : Math.min(L.min[randAs]!, P.min[randAs]!);
  return { s, L, P, d, randAs, neerAs, vlakWaarde, normaal, klepkant, neer, begin };
}

/**
 * S5a, V618 (0.9.6): de lengte van het band voor één lus, op de nieuwe vormen met een naad (de basis toren en de ladetoren);
 * een andere doos: geen lengte (G22: de stuklijst en de handleiding blijven zoals zij waren).
 */
export function lusBandVan(r: Pick<TemplateResultaat, "sluiting" | "blokken" | "modulair">): number | undefined {
  return vormVan(r).lusBand || r.modulair?.toren ? lusBandMaat(r) : undefined;
}

/** S5a, V702 (0.9.7; F7, PH-6): dezelfde lengte voor elke doos met een lus; de kolom "Nodig" noemt haar, de stuklijst blijft (G22). */
export function lusBandMaat(r: Pick<TemplateResultaat, "sluiting" | "blokken">): number | undefined {
  const plaat = r.blokken.find((b) => b.id === r.sluiting?.lusOp);
  return plaat ? lusBand(r.sluiting!.lus, lengte(plaat, dikteAs(plaat))) : undefined;
}

/**
 * S3, V702 (0.9.7; O-6): van waar de plaats van een sluiting langs de rand telt. Liggen de sluitingen even ver van beide
 * einden (de standaard van S3), dan geldt één maat: `eind`, van elk eind. Anders telt de plaats van het begin van de rand.
 */
export function sluitingPlaats(r: TemplateResultaat): { sleutel: string; eind?: number } | undefined {
  const x = ruimte(r);
  if (!x) return undefined;
  const p = [...x.s.posities].sort((a, b) => a - b);
  const gelijk = p.every((v, i) => Math.abs(v + p[p.length - 1 - i]! - x.s.rand) < 0.6);
  if (gelijk && p.length === 1) return { sleutel: "sluiting.plaatsMidden" };
  if (gelijk && p.length === 2) return { sleutel: "sluiting.plaatsEind", eind: p[0]! };
  return { sleutel: `sluiting.plaatsVan.${(["links", "onder", "achter"] as const)[x.randAs]}` };
}

/**
 * S5, V600, V618: de afstand van de twee sneden van een lus tot de rand van haar plaat bij de naad, van klein naar groot.
 */
export function snedenTotRand(r: TemplateResultaat): { sneden: [number, number]; as: 0 | 1 | 2; rand: number } | undefined {
  const x = ruimte(r);
  if (!x) return undefined;
  const { s, L, neerAs, klepkant, neer } = x;
  const midden = klepkant + neer * (s.vrijeLengte - 12);
  const rand = Math.abs(midden - L.min[neerAs]!) <= Math.abs(midden - L.max[neerAs]!) ? L.min[neerAs]! : L.max[neerAs]!;
  const a = Math.abs(midden - rand);
  const r2 = (v: number) => Math.round(v * 100) / 100;
  return { sneden: [r2(a - s.lus.afstandSneden / 2), r2(a + s.lus.afstandSneden / 2)], as: neerAs, rand };
}

/** SG1: pen (30 × 7 × 3, been), lipje (band 8) en lus (band 6, boog van pendikte + 1) van elke sluiting. */
export function sluitingBlokken(r: TemplateResultaat): Blok3D[] {
  const x = ruimte(r);
  if (!x) return [];
  const { s, d, randAs, neerAs, vlakWaarde, normaal, klepkant, neer, begin } = x;
  const uit: Blok3D[] = [];
  const vec = (rand: number, nr: number, uitw: number): Vec3 => {
    const v: Vec3 = [0, 0, 0];
    v[randAs] = rand;
    v[neerAs] = nr;
    v[d] = uitw;
    return v;
  };
  s.posities.forEach((pos, i) => {
    const n = i + 1;
    const langs = begin + pos;
    const lus = klepkant + neer * s.vrijeLengte - neer * 12; // S4: vrije lengte = afstand + 12 → het midden van de lus
    const pen = s.pen;
    const sleep: SleepAs = { soort: "sluiting", sleutel: i, as: randAs, begin };
    // pen: evenwijdig aan de rand, in de lus, op de buitenkant
    uit.push({ ...doos(`pen${n}`, "pen", s.penAan, vec(langs, lus, vlakWaarde + normaal * (pen.dikte / 2 + BAND)), vec(pen.lengte, pen.breedte, pen.dikte), "karton"), sleep });
    // lipje: van de klepkant tot 12 voorbij het midden van de lus (S4: de vrije lengte), band 8
    const eind = klepkant + neer * s.vrijeLengte;
    const lipLengte = Math.abs(eind - klepkant);
    uit.push(doos(`lipje${n}`, "lipje", s.penAan, vec(langs, (eind + klepkant) / 2, vlakWaarde + normaal * (BAND / 2)), vec(s.lipje.breedte, lipLengte, BAND)));
    // lus: haaks op de rand, over de pen: bovenstuk op pendikte + 1 en twee pootjes
    const hoog = s.lus.hoogte;
    const span = s.lus.afstandSneden;
    uit.push({ ...doos(`lus${n}`, "lus", s.lusOp, vec(langs, lus, vlakWaarde + normaal * (hoog + BAND / 2)), vec(s.lus.breedte, span, BAND)), sleep });
    for (const kant of [-1, 1]) {
      uit.push(doos(`lus${n}${kant < 0 ? "a" : "b"}`, "lus", s.lusOp, vec(langs, lus + (kant * span) / 2, vlakWaarde + (normaal * hoog) / 2), vec(s.lus.breedte, BAND, hoog)));
    }
  });
  return uit;
}

/** SG2: het lusje van elke lade (band 6, vrije lengte 25), op halve fronthoogte; plaats uit `lusjes` (SG5). */
/**
 * 27.32, V580 (0.9.6, stap D): `plat`: het lusje hangt plat tegen het front (band 0,6 dik, de halve vrije lengte omlaag),
 * zoals de regel het telt (TO2, LO2: een lusje is 0,6). Bij een doos met meer rompen staat er dicht een wand of een
 * andere romp vlak voor de lade (1,1 in de toren, 1 in de ladetoren, V623): een lusje dat recht vooruit staat, stak daar
 * in de tekening doorheen. Zonder `plat` (elke doos met één romp): zoals altijd (G22).
 * LO1, V623 (0.9.6): in de ladetoren (`lusje` van de lade) heeft het blok de echte maat van het band uit de stuklijst: het
 * steekt of hangt `buiten` ver uit de snede.
 */
export function lusjeBlokken(r: TemplateResultaat, lusjes: Record<string, number> = {}, plat = false): Blok3D[] {
  const uit: Blok3D[] = [];
  for (const l of r.lades ?? []) {
    // alleen lades: het deksel van D5 en de kappen van D7 (8.6) schuiven ook, maar hebben geen lusje
    if (l.id === "deksel" || l.id === "kappen") continue;
    // GP1 (bouwplan 0.8.6): een lade met een halve maan of een knop
    if (l.zonderLusje) continue;
    // H27.31, SI3 (0.9.6, stap E): het bord van een etiketvak op de frontplaat is niet het front: het lusje zit op de plaat erachter
    const blokken = r.blokken.filter((b) => l.blokken.includes(b.id) && !b.venster);
    if (blokken.length === 0) continue;
    const r3 = l.richting;
    const proj = (b: Blok3D) => [0, 1, 2].reduce((s, i) => s + r3[i]! * (r3[i]! > 0 ? b.max[i]! : b.min[i]!), 0);
    const front = [...blokken].sort((a, b) => proj(b) - proj(a))[0]!;
    const voor = r3.findIndex((v) => v !== 0) as As;
    const teken = r3[voor]! > 0 ? 1 : -1;
    const breedteAs = ([0, 2] as As[]).find((i) => i !== voor)!;
    const frontLengte = lengte(front, breedteAs);
    const plaats = lusjes[l.id] !== undefined ? sleepLusje(frontLengte, lusjes[l.id]!) : frontLengte / 2;
    const m: Vec3 = [0, 0, 0];
    m[breedteAs] = front.min[breedteAs]! + plaats;
    m[1] = l.lusje ? front.min[1]! + l.lusje.hoogte : (front.min[1]! + front.max[1]!) / 2;
    // LT1: het lusje steekt uit het front (de helft van de vrije lengte, als een lus)
    const uitsteek = l.lusje?.buiten ?? LUSJE.vrij / 2;
    m[voor] = (teken > 0 ? front.max[voor]! : front.min[voor]!) + (teken * uitsteek) / 2;
    const maat: Vec3 = [0, 0, 0];
    maat[breedteAs] = LUSJE.breedte;
    maat[1] = BAND;
    maat[voor] = uitsteek;
    if (plat) {
      const hang = l.lusje?.buiten ?? Math.min(uitsteek, (front.max[1]! - front.min[1]!) / 2);
      m[voor] = (teken > 0 ? front.max[voor]! : front.min[voor]!) + (teken * BAND) / 2;
      m[1] -= hang / 2;
      maat[voor] = BAND;
      maat[1] = hang;
    }
    uit.push({ ...doos(`lusje-${l.id}`, "lusje", front.id, m, maat), sleep: { soort: "lusje", sleutel: l.id, as: breedteAs, begin: front.min[breedteAs]! } });
  }
  return uit;
}
