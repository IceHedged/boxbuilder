// H27, GP1–GP5 (bouwplan 0.8.7 HS10, uit modules.ts): de grepen: halve maan, duimuitsparing, knop en lipje. Geen DOM.
import { type Opening } from "../../bekleding/vlakken";
import { plaat, type Plaat } from "../../bouwstenen/karton";
import { halveMaan } from "../../bouwstenen/uitsparing";
import { type Blok3D, type Vec3 } from "../../ruimte";
import type { Kant } from "../boom";
import { LIPJE } from "../grepen";
import { LINT, LUSJE_LINT } from "../../bouwstenen/lint";
import type { LosseBakMaten } from "../losse-bak";
import type { Hulpmiddel } from "../../templates/type";
import { GROEP_KNOP, GROEP_LIPJE, type ModuleDelen } from "./gedeeld";

/**
 * GP3, V25, V86 (bouwplan 0.8.6, stap K): een plaat met de halve maan (of duimuitsparing) in het midden van de bovenrand;
 * past zij niet (OP3: 8 tot de zijrand, straal kleiner dan de hoogte), dan undefined (de kaderregel straalPast meldt het).
 */
export function maanPlaat(p: Plaat, straal: number): Plaat | undefined {
  try {
    return halveMaan(p, straal);
  } catch {
    return undefined;
  }
}

/**
 * GP3, BK4 (stap K): de duimuitsparingen in het buitenvel van een losse bak: in de twee korte wanden (B: achter en voor,
 * C: links en rechts), midden in de wand van de strook, van de bovenrand tot de straal eronder.
 */
export function duimOpeningen(bak: LosseBakMaten["bak"], kort: "B" | "C", straal: number): Opening[] {
  const breed = kort === "B" ? bak.karton.lengte : bak.karton.breedte;
  const H = bak.karton.hoogte;
  const wanden = kort === "B" ? (["achter", "voor"] as const) : (["links", "rechts"] as const);
  return wanden.map((wand) => ({ wand, z0: H - straal, z1: H, x0: breed / 2 - straal, x1: breed / 2 + straal, boog: { straal } }));
}

/** GP4: het aantal hoeken van de knop in 3D (een cilinder als veelhoek). */
const KNOP_HOEKEN = 16;

/** GP4: een knop in de stuklijst (Hulpmiddelen): doorsnee × hoogte ("knop 10 × 10 (doorsnee × hoogte)"). */
export function voegKnopToe(uit: { hulpmiddelen: Hulpmiddel[] }, knop: { doorsnee: number; hoogte: number }, n: number): void {
  const h = uit.hulpmiddelen.find((x) => x.code === "knop" && x.lengte === knop.doorsnee && x.breedte === knop.hoogte);
  if (h) h.aantal += n;
  else uit.hulpmiddelen.push({ code: "knop", lengte: knop.doorsnee, breedte: knop.hoogte, aantal: n });
}

/**
 * GP4: een knop als cilinder (veelhoek) met zijn voet in `voet`, zijn as langs `as`, naar `richting` (+1 of −1). De
 * punten liggen in de twee andere assen (as 1: (x, z); as 0: (y, z); as 2: (x, y); H19.1).
 */
export function knopBlok(id: string, voet: Vec3, as: 0 | 1 | 2, richting: 1 | -1, knop: { doorsnee: number; hoogte: number }, volgt: string): Blok3D {
  const r = knop.doorsnee / 2;
  const [u, v]: [0 | 1 | 2, 0 | 1 | 2] = as === 1 ? [0, 2] : as === 0 ? [1, 2] : [0, 1];
  const punten = Array.from({ length: KNOP_HOEKEN }, (_, i) => [voet[u] + r * Math.cos((2 * Math.PI * i) / KNOP_HOEKEN), voet[v] + r * Math.sin((2 * Math.PI * i) / KNOP_HOEKEN)] as [number, number]);
  const min: Vec3 = [voet[0], voet[1], voet[2]];
  const max: Vec3 = [voet[0], voet[1], voet[2]];
  min[u] -= r;
  max[u] += r;
  min[v] -= r;
  max[v] += r;
  if (richting > 0) max[as] += knop.hoogte;
  else min[as] -= knop.hoogte;
  return { id, code: "knop", groep: GROEP_KNOP, materiaal: "papier", min, max, prisma: { as, punten }, volgt };
}

/**
 * GP2 (bouwplan 0.8.6): het lipje in 3D, dicht: 15 gelijmd onder de plaat (onder het papier van de onderzijde), om de
 * rand in de spleet, en het vrije eind plat op de bovenzijde (het ligt dan onder een deksel, zoals de lussen MR20).
 * Dikte 0,6 (dubbel linnen); 15 breed, in het midden van de rand `rand`.
 */
export function lipjeBlokken(plaat: Blok3D, rand: Kant, t: number, p: number, uit: ModuleDelen, soort: "lipje" | "lusjeLint" = "lipje"): string[] {
  // H27.25, LI2: het lusje van lint ligt zoals het lipje (V64), maar 8 breed: 10 gelijmd, 10 vrij, dubbel lint (2 × 0,3)
  const m = soort === "lipje" ? LIPJE : { breedte: LUSJE_LINT.breedte, lijm: LUSJE_LINT.lijm, vrij: LUSJE_LINT.vrij, dikte: 2 * LINT.dikte };
  const d = m.dikte;
  const langsX = rand === "achter" || rand === "voor";
  const as = langsX ? 2 : 0;
  const langs = langsX ? 0 : 2;
  const midden = (plaat.min[langs] + plaat.max[langs]) / 2;
  const max = rand === "voor" || rand === "rechts";
  const rd = max ? plaat.max[as] : plaat.min[as];
  const naar = max ? -1 : 1;
  const y0 = plaat.min[1];
  const y1 = plaat.max[1] + p;
  const vrijBoven = Math.max(0, m.vrij - (t + 2 * p));
  const maak = (deel: string, a: [number, number], y: [number, number]): Blok3D => {
    const min: Vec3 = [0, y[0], 0];
    const mx: Vec3 = [0, y[1], 0];
    min[as] = Math.min(a[0], a[1]);
    mx[as] = Math.max(a[0], a[1]);
    min[langs] = midden - m.breedte / 2;
    mx[langs] = midden + m.breedte / 2;
    return { id: `${soort}.${plaat.id}.${deel}`, code: soort, groep: GROEP_LIPJE, materiaal: "papier", min, max: mx, volgt: plaat.id };
  };
  const blokken = [
    maak("onder", [rd, rd + naar * m.lijm], [y0 - d, y0]),
    maak("rand", [rd - naar * p, rd - naar * (p + d)], [y0 - d, y1 + d]),
    maak("boven", [rd, rd + naar * vrijBoven], [y1, y1 + d]),
  ];
  uit.blokken.push(...blokken);
  return blokken.map((b) => b.id);
}
