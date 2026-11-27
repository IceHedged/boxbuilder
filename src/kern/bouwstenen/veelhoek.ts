// H18.6 (vanaf 0.5, N8, plan 0.5, 8.7): bouwsteen veelhoekbak. Regelmatige n-hoek (n = 5–12), W binnen over de
// vlakken, hoekmethode strook (standaard), verstek of V-groef. Intern exact; de stuklijst rondt af (H1.1, Q5).
import { rondKarton } from "../afronden";
import type { P2 } from "../polygoon";

export type Hoekmethode = "strook" | "verstek" | "vgroef";
export const HOEKMETHODEN: Hoekmethode[] = ["strook", "verstek", "vgroef"];

/** VH6: speling opgezet deksel (totaal), zoals O1 (plan 0.5, 8.3). */
export const S_OPGEZET = 1.0;
/** VH7, A3: speling deksel over de kraag. */
export const S_KRAAG = 0.5;
/** VH7, H1: speling kraag in de breedte (totaal). */
export const SK = 0.2;
/** VH4: bij een V-groef blijft 0,3 bord heel. */
export const HEEL = 0.3;
/** VH8: overlap van de strook rondom. */
export const OVERLAP = 15;

/** VH1: hoekpunten van een regelmatige n-hoek met W over de vlakken, midden (0, 0), een vlak onder (y = −W/2). */
export function nHoek(n: number, W: number): P2[] {
  const R = W / 2 / Math.cos(Math.PI / n);
  return Array.from({ length: n }, (_, i) => {
    const h = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n;
    return [R * Math.cos(h), R * Math.sin(h)] as P2;
  });
}

export interface VeelhoekInvoer {
  n: number;
  W: number;
  Hi: number;
  t: number;
  p: number;
  methode: Hoekmethode;
}

export interface Veelhoek {
  n: number;
  /** VH1: zijde binnen a = W · tan(180°/n). */
  a: number;
  /** VH5: zijde buiten ao = (W + 2t) · tan(180°/n). */
  ao: number;
  /** VH2: spleet aan de buitenhoek (strook) g = 2t · tan(180°/n); verstek en V-groef 0. */
  g: number;
  /** VH3: verstek: elke kant 180°/n. */
  kant: number;
  /** De wand(en) als exacte maat: strook a × (Hi + t), n×; verstek ao × (Hi + t), n×; V-groef n · ao × (Hi + t), 1×. */
  wand: { breedte: number; hoogte: number; aantal: number };
  /** VH4: groeven van 360°/n, 0,3 bord heel, n − 1 groeven (één naad). */
  groef?: { hoek: number; heel: number; aantal: number };
  /** VH8: strook rondom n · ao + 15. */
  strookLengte: number;
  /** VH6: opgezet deksel: binnen over de vlakken Wd = W + 2t + 2p + s, naar boven op 0,5. */
  deksel: (hd: number) => { Wd: number; zijde: number; hd: number };
}

/** De wand van een n-hoek met binnenmaat Wb over de vlakken, dikte t, hoogte h, per hoekmethode (VH2–VH4). */
export function wandVan(n: number, Wb: number, h: number, t: number, methode: Hoekmethode) {
  const tan = Math.tan(Math.PI / n);
  const a = Wb * tan;
  const ao = (Wb + 2 * t) * tan;
  if (methode === "strook") return { breedte: a, hoogte: h, aantal: n };
  if (methode === "verstek") return { breedte: ao, hoogte: h, aantal: n };
  return { breedte: n * ao, hoogte: h, aantal: 1 };
}

export function bouwVeelhoek(v: VeelhoekInvoer): Veelhoek {
  const { n, W, Hi, t, p, methode } = v;
  const tan = Math.tan(Math.PI / n);
  const a = W * tan;
  const ao = (W + 2 * t) * tan;
  return {
    n,
    a,
    ao,
    g: methode === "strook" ? 2 * t * tan : 0,
    kant: 180 / n,
    // VH2–VH4: wanden om de bodem, hoogte Hi + t
    wand: wandVan(n, W, Hi + t, t, methode),
    ...(methode === "vgroef" ? { groef: { hoek: 360 / n, heel: HEEL, aantal: n - 1 } } : {}),
    strookLengte: n * ao + OVERLAP,
    deksel: (hd: number) => {
      // VH6: het deksel past óm de bak → naar boven op 0,5
      const Wd = rondKarton(W + 2 * t + 2 * p + S_OPGEZET, "om");
      return { Wd, zijde: Wd * tan, hd };
    },
  };
}

export interface KraagInvoer {
  n: number;
  W: number;
  Hi: number;
  t: number;
  p: number;
  u: number;
  db: number;
}

/** VH7: kraag + deksel volgens H1/H4, toegepast op de n-hoek. */
export function veelhoekKraag(k: KraagInvoer) {
  const tan = Math.tan(Math.PI / k.n);
  // VH7: Wb = W − 2p (binnen bekleed; plan 0.5, 8.7, zie Q8); k = t + 2p
  const Wb = k.W - 2 * k.p;
  const dikte = k.t + 2 * k.p;
  // VH7: kraag binnen over de vlakken Wk = Wb − 2k − sk; zijde ak = Wk · tan(180°/n); hoogte Hi + u − db (A6)
  const Wk = Wb - 2 * dikte - SK;
  const ak = Wk * tan;
  const hoogte = k.Hi + k.u - k.db;
  // VH7: kraag buiten = Wk + 2k
  const buiten = Wk + 2 * dikte;
  // VH7, A3: dekselplaat over de vlakken = kraag buiten + s + 4p, naar boven op 0,5
  const dekselplaat = rondKarton(buiten + S_KRAAG + 4 * k.p, "om");
  // H4: hd = u + 1 + t
  const hd = k.u + 1 + k.t;
  return { Wb, k: dikte, Wk, ak, hoogte, buiten, dekselplaat, hd };
}
