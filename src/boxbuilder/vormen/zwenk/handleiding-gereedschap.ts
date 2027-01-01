// H27.31, ZN3 (V604, V636, V637): het gereedschap en de tekens van de beelden met een gat: het kruisje van twee peillijnen,
// het gat als een schijf en de priem. Verplaatst uit handleiding.ts (0.9.12, fase D), zodat ook de beelden van het boren
// (27.35, BO15, BO17) ze gebruiken. Geen DOM. Alle maten in mm.
import { blokTussen, prismaBlok, vlakAssen, type Blok3D, type Vec3 } from "../../kern/ruimte";
import type { Beeld } from "../../kern/instructie/handeling";
import { maal, plus } from "../../kern/instructie/geometrie";
import { delenVan } from "../../kern/instructie/recept";
import { GROEP_SPLITPEN, SPLITPEN_CODE } from "./regels";

/** De halve lengte van een streep van het kruisje op een gat (zoals bij de knop, V233). */
export const KRUIS = 4;
/** De afstand waarop een arm of een splitpen voor de wand hangt. */
export const VOOR = 25;

export const met = (p: Vec3, i: 0 | 1 | 2, w: number): Vec3 => p.map((x, k) => (k === i ? w : x)) as Vec3;

/** Het kruisje van twee peillijnen op een punt in een staand (as z) of liggend (as y) vlak. */
export function kruis(b: Beeld, p: Vec3, as: 1 | 2): void {
  for (const i of ([0, 1, 2] as const).filter((k) => k !== as)) b.richtlijnen.push({ van: met(p, i, p[i] - KRUIS), naar: met(p, i, p[i] + KRUIS) });
}

/** ZN3: het gat van een splitpen als een dunne schijf op het oppervlak (as 1 = omhoog, 2 = een staande wand; `naar` = naar buiten). */
export function schijf(id: string, p: Vec3, as: 1 | 2, naar: 1 | -1, doorsnee: number): Blok3D {
  const [u, v] = vlakAssen(as);
  const punten = Array.from({ length: 16 }, (_, i): [number, number] => [p[u] + (doorsnee / 2) * Math.cos((i * Math.PI) / 8), p[v] + (doorsnee / 2) * Math.sin((i * Math.PI) / 8)]);
  const [a, b] = naar > 0 ? [p[as], p[as] + 0.3] : [p[as] - 0.3, p[as]];
  return { ...prismaBlok(id, SPLITPEN_CODE, GROEP_SPLITPEN, as, punten, a, b), materiaal: "papier" };
}

/**
 * V636 (3): de priem in het beeld van het prikken, 30 lang.
 * V637 (3) (0.9.6, stap G, tweede lezing van de blinde lezer, G-12): de priem was één balk van 3 dik ("een dikke vierkante
 * paal zonder punt; ik herkende hem alleen door het woord"). Nu een dunne naald (1 dik, 16 lang) aan een heft (4 dik, 14 lang).
 */
export const PRIEM = { lang: 30, naald: { dik: 1, lang: 16 }, heft: { dik: 4, lang: 14 } };

/**
 * V636 (3) (0.9.6, stap G, blinde lezer G-3): de priem boven of voor elk gat, met zijn naam. Het beeld van het prikken had
 * alleen pijlen: de lezer las "een ringetje indrukken" of "pennen insteken". Een getekend gereedschap met zijn naam, zoals
 * de mal (geen nieuw teken, W17).
 */
export function priemen(b: Beeld, gaten: Vec3[], n: Vec3): void {
  const balk = (id: string, q: Vec3, van: number, tot: number, dik: number): Blok3D => {
    const [a, e] = [plus(q, maal(n, van)), plus(q, maal(n, tot))];
    const dwars = (p: Vec3, k: 1 | -1): Vec3 => p.map((x, j) => (Math.abs(n[j]!) > 0.5 ? x : x + (k * dik) / 2)) as Vec3;
    return { ...blokTussen(id, "", "priem", [0, 1, 2].map((j) => Math.min(dwars(a, -1)[j]!, dwars(e, 1)[j]!)) as Vec3, [0, 1, 2].map((j) => Math.max(dwars(a, -1)[j]!, dwars(e, 1)[j]!)) as Vec3), materiaal: "karton" };
  };
  const naalden = gaten.map((q, i) => balk(`priem.${i}`, q, VOOR, VOOR + PRIEM.naald.lang, PRIEM.naald.dik));
  const heften = gaten.map((q, i) => ({ ...balk(`priem.${i}.heft`, q, VOOR + PRIEM.naald.lang, VOOR + PRIEM.lang, PRIEM.heft.dik), volgt: `priem.${i}` }));
  b.delen.push(...delenVan([...naalden, ...heften], () => "rest"));
  // (de naam wijst naar het heft: dat is te zien)
  b.namen = [...(b.namen ?? []), { blokken: heften.map((x) => x.id), rol: "priem" }];
}
