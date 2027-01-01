// H6 P6, 27.35 BO11 en FA13 (0.9.12, nakijkronde E, bevinding 5): de print 1:1 van een ontwerp met boorgaten. Op elke
// tegel staat in elk deel zijn code: delen van dezelfde maat verschillen daar soms alleen in de plaats van hun gaten.
// De maten staan hier in hun eigen deel, elke lengte één keer, en niet over elkaar, een code of een kruisje. Dit bestand
// kent geen vorm. Zuivere functies, geen DOM. Alle maten in mm, op het vel.
import { MAAT_GRENS, type AftekenDeel, type Aftekening } from "../kern/aftekenen";
import { tegelVoorLabel, type Rechthoek, type Tegel, type Tegelindeling } from "../kern/tegels";
import type { Punt } from "../kern/uitslag";
import { letterKader, lijnRaaktKader, overlappen } from "./labels";
import { inVeelhoek } from "./vrijvel";

/** De letter van een maat op een tegel (zoals op elke print 1:1). */
export const TEGEL_MAAT = 2.8;
/** De letters van een code: 5 mm, of kleiner in een klein deel. */
const CODE_LETTERS = [5, 4, 3.2, 2.6, 2, 1.5] as const;
/** De lucht tussen een tekst en een snijlijn; tussen een maat, en een code, en een kruisje of een andere tekst. */
const RAND = 0.6;
const LUCHT = 0.5;
const LUCHT_CODE = 1.5;

/** Een maat of een code op de tegels (velcoördinaten): zijn kader en, bij een code, zijn letter en zijn stand. */
export interface TegelTekst {
  tegel: string;
  deel: string;
  tekst: string;
  kader: Rechthoek;
}
export interface TegelCode extends TegelTekst {
  letter: number;
  staand: boolean;
}

const omhullende = (c: readonly Punt[]): Rechthoek => {
  const [x, y] = [Math.min(...c.map((p) => p.x)), Math.min(...c.map((p) => p.y))];
  return { x, y, b: Math.max(...c.map((p) => p.x)) - x, h: Math.max(...c.map((p) => p.y)) - y };
};
const ruimer = (k: Rechthoek, m: number): Rechthoek => ({ x: k.x - m, y: k.y - m, b: k.b + 2 * m, h: k.h + 2 * m });
const snede = (a: Rechthoek, b: Rechthoek): Rechthoek => {
  const [x, y] = [Math.max(a.x, b.x), Math.max(a.y, b.y)];
  return { x, y, b: Math.min(a.x + a.b, b.x + b.b) - x, h: Math.min(a.y + a.h, b.y + b.h) - y };
};
/** Ligt het kader, met `RAND` erom, helemaal in het deel? */
const inDeel = (d: AftekenDeel, k: Rechthoek): boolean => {
  const r = ruimer(k, RAND);
  return inVeelhoek({ x: k.x + k.b / 2, y: k.y + k.h / 2 }, d.contour) && !d.contour.some((p, i) => lijnRaaktKader(p, d.contour[(i + 1) % d.contour.length]!, r));
};

/**
 * P6, BO11: de maten van de snijlijnen (≥ 20 mm) op de tegels: in het eigen deel, naast de snijlijn, elke lengte één keer
 * per deel, zo dicht mogelijk bij het midden. `bezet`: de kruisjes en de openingen.
 */
export function matenOpTegels(a: Aftekening, ind: Tegelindeling, bezet: readonly Rechthoek[], getal: (n: number) => string): TegelTekst[] {
  const uit: TegelTekst[] = [];
  for (const d of a.delen) {
    const gehad: { dx: number; dy: number }[] = [];
    for (const s of d.segmenten) {
      if (s.opRand || s.lengte < MAAT_GRENS - 1e-9) continue;
      // de overkant van het deel is even lang: één keer
      if (gehad.some((g) => Math.abs(g.dx * s.dy - g.dy * s.dx) < 1e-6 && Math.abs(Math.hypot(g.dx, g.dy) - s.lengte) < 0.05)) continue;
      gehad.push(s);
      const tekst = getal(Math.round(s.lengte * 10) / 10);
      const maat = letterKader(0, 0, tekst, TEGEL_MAAT);
      const plek = (f: number, binnen: boolean) => {
        // met de klok mee (y omlaag): de binnenkant van het deel ligt rechts van de looprichting
        const n = { x: -s.dy / s.lengte, y: s.dx / s.lengte };
        const af = binnen ? RAND + 0.1 + (Math.abs(n.x) * maat.b + Math.abs(n.y) * maat.h) / 2 : 0;
        const p = tegelVoorLabel(ind, { x: s.van.x + s.dx * f + n.x * af, y: s.van.y + s.dy * f + n.y * af }, maat);
        return { tegel: p.tegel.code, deel: d.label, tekst, kader: { x: p.x, y: p.y, b: maat.b, h: maat.h } };
      };
      const vrij = (t: TegelTekst) => ![...bezet, ...uit.map((u) => u.kader)].some((k) => overlappen(k, t.kader, LUCHT));
      const stappen = [0, ...Array.from({ length: 22 }, (_, i) => (i + 1) / 50).flatMap((x) => [x, -x])].map((x) => 0.5 + x);
      const binnen = stappen.map((f) => plek(f, true)).filter((t) => inDeel(d, t.kader));
      uit.push(binnen.find(vrij) ?? stappen.map((f) => plek(f, false)).find(vrij) ?? plek(0.5, false));
    }
  }
  return uit;
}

/**
 * FA13, BO11: de code van elk deel, op elke tegel waar een leesbaar stuk van het deel ligt, en altijd op ten minste één
 * tegel. De code ligt in het deel, in het eigen vlak van de tegel (niet in de overlap), en niet over een kruisje, een
 * opening of een maat (`bezet`), zo dicht mogelijk bij het midden; zo nodig 90° gedraaid, of met een kleinere letter.
 */
export function codesOpTegels(a: Aftekening, ind: Tegelindeling, bezet: readonly Rechthoek[]): TegelCode[] {
  const uit: TegelCode[] = [];
  const eigenVlak = (t: Tegel): Rechthoek => ({ x: t.x, y: t.y, b: t.buren.rechts ? ind.stap.b : t.b, h: t.buren.onder ? ind.stap.h : t.h });
  for (const d of a.delen) {
    const doos = omhullende(d.contour);
    const inDeBuurt = bezet.filter((k) => overlappen(k, doos));
    const zoek = (tegel: Tegel, vlak: Rechthoek, letters: readonly number[]): TegelCode | undefined => {
      const r = snede(doos, vlak);
      if (r.b <= 0 || r.h <= 0) return undefined;
      const m = { x: r.x + r.b / 2, y: r.y + r.h / 2 };
      const stap = Math.max(1, Math.max(r.b, r.h) / 60);
      const plekken = [m];
      for (let x = r.x + 1; x < r.x + r.b; x += stap) plekken.push({ x, y: m.y });
      for (let y = r.y + 1; y < r.y + r.h; y += stap) plekken.push({ x: m.x, y });
      for (let x = r.x + 1; x < r.x + r.b; x += stap) for (let y = r.y + 1; y < r.y + r.h; y += stap) plekken.push({ x, y });
      const ver = (p: Punt) => Math.hypot(p.x - m.x, p.y - m.y);
      plekken.sort((p, q) => ver(p) - ver(q));
      for (const letter of letters)
        for (const staand of [false, true])
          for (const p of plekken) {
            const k = letterKader(p.x, p.y, d.label, letter, true, staand);
            const past = k.x >= vlak.x && k.y >= vlak.y && k.x + k.b <= vlak.x + vlak.b && k.y + k.h <= vlak.y + vlak.h;
            if (past && inDeel(d, k) && !inDeBuurt.some((b) => overlappen(b, k, LUCHT_CODE))) return { tegel: tegel.code, deel: d.label, tekst: d.label, kader: k, letter, staand };
          }
      return undefined;
    };
    // op elke tegel met een gewone letter; lukt dat nergens, dan één keer: ook in de overlap, of met een kleine letter
    const gewoon = ind.tegels.flatMap((t) => zoek(t, eigenVlak(t), CODE_LETTERS.slice(0, 4)) ?? []);
    const nood = () => {
      for (const t of ind.tegels) {
        const c = zoek(t, t, CODE_LETTERS);
        if (c) return [c];
      }
      return [];
    };
    uit.push(...(gewoon.length ? gewoon : nood()));
  }
  return uit;
}
