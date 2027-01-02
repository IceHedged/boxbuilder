// KaftCraft: alle maten van het boek uit het ontwerp (KC:KR1–KC:KR14). Geen DOM, geen three.js. Alle maten in mm.
import { expand, extent, type Instance, type Omvang } from "../../stab/kern/patroon";
import { kadogireUitslag, KADOGIRE, type KadogireUitslag } from "./kadogire";
import { ketenVan, type Bordnaam, type Keten, type Ketenfout } from "./omslag";
import { GRENZEN, KANTEN, type Kaftontwerp, type Kant } from "./ontwerp";

export interface Kaftmaten {
  /** De omvang van het patroon. */
  e: Omvang;
  /** De rug. */
  H: number;
  /** De breedte van de kaft (met overstek). */
  W: number;
  o: number;
  /** De dikte van de draad. */
  d: number;
  /** KC:KR1: de bindstrook bij auto. */
  diep: number;
  strook: Record<Kant, number>;
  /** KC:KR4: ruimte voor de draad. */
  h: number;
  T: number;
  c: number;
  k: Record<Kant, number>;
  /** Staart en kop van de kaft. */
  y0: number;
  y1: number;
  keten: Record<Kant, Keten>;
  /** KC:KR5: de breedte van het materiaal onder de binding (0 = uit), en die bij auto. */
  linnen: Record<Kant, number>;
  linnenAuto: Record<Kant, number>;
  hoek: number;
  fout: Ketenfout[];
  /** KC:KR10: zoveel verder ligt de kaft van de bindstrook, en zoveel breder wordt het rugdeel. */
  klap: Record<Kant, number>;
  extra: Record<Kant, { rug: number; erbij: number }>;
}

const perKant = <T>(f: (q: Kant) => T): Record<Kant, T> => ({ voor: f("voor"), achter: f("achter") });
const ander = (q: Kant): Kant => (q === "voor" ? "achter" : "voor");

/** KC:KB7: het patroon op de rugmaat, met de keuze Verborgen knoop (KC:KR8). */
export function instVan(S: Pick<Kaftontwerp, "patroon" | "maat" | "verborgen">): Instance {
  return { ...expand(S.patroon, S.maat), hidden_knot: S.verborgen };
}

/** Alle maten. `garendikte` geldt als het ontwerp geen eigen dikte van de draad heeft. */
export function matenVan(S: Omit<Kaftontwerp, "patroon">, inst: Instance, garendikte: number): Kaftmaten {
  const e = extent(inst);
  const H = inst.spine;
  const d = S.d || garendikte;
  // KC:KR1: het diepste gat + 5, naar boven op hele mm
  const diep = Math.ceil(e.y_max + 5);
  const W = S.W + S.o;
  const h = 2 * d + 0.6;
  // KC:KR10: een verhoogde vorm heeft ruimte nodig als een notebook omgeslagen ligt
  const hoog = (vlak: string) => (S.relief.some((r) => r.hoog && r.vlak === vlak) ? S.reliefLaag : 0);
  const notebook = (q: Kant) => S.sch[q].soort === "notebook";
  const klap = perKant((q) => (notebook(q) ? hoog(`${q}:klapdeel`) : 0));
  const extra = perKant((q) => {
    if (!notebook(q)) return { rug: 0, erbij: 0 };
    const a = ander(q);
    const tegenover = Math.max(hoog(a), notebook(a) ? Math.max(hoog(`${a}:klapdeel`), hoog(`${a}:rugdeel`)) : 0);
    return { rug: hoog(`${q}:rugdeel`), erbij: klap[q] + hoog(q) + tegenover };
  });
  const strook = perKant((q) => S.sch[q].strip || diep);
  const fout: Ketenfout[] = [];
  const keten = perKant((q) => {
    const K = ketenVan(S.sch[q].soort, { breedte: W, S: strook[q], k: S.sch[q].k, c: S.c, T: S.T, h, ...extra[q] });
    for (const f of K.fout) if (!fout.includes(f)) fout.push(f);
    return K.keten;
  });
  const laatste = (q: Kant) => keten[q][keten[q].length - 1]!;
  // KC:KR5: auto = tot 12 mm voorbij het laatste scharnier
  const linnenAuto = perKant((q) => Math.min(Math.round((S.sch[q].soort === "geen" ? strook[q] + S.sch[q].k : laatste(q).a) + 12), Math.floor(laatste(q).b) - 2));
  const linnen = perKant((q) => (S.strook ? Math.min(S.strookb[q] || linnenAuto[q], laatste(q).b - 1) : 0));
  // het grootste hoekje dat op het laatste bord past
  const vrij = Math.min(H / 2, ...KANTEN.map((q) => laatste(q).b - laatste(q).a - 1));
  return {
    e, H, W, o: S.o, d, diep, strook, h, T: S.T, c: S.c, k: perKant((q) => S.sch[q].k), y0: -S.o, y1: H + S.o, keten, linnen, linnenAuto,
    hoek: S.hoek ? Math.min(S.hoekm, vrij) : 0, fout, klap, extra,
  };
}

/** Een bord van de kaft waar reliëf kan (KC:RL17). */
export interface Kaftveld {
  /** "voor", "voor:klapdeel", "achter:rugdeel" … */
  id: string;
  zijde: Kant;
  deel: Bordnaam;
  /** Begin en eind van het veld, vanaf de rug. */
  a: number;
  e: number;
  /** 1 = voor, −1 = achter. */
  kant: 1 | -1;
  /** Breedte × hoogte van het veld. */
  l: number;
  b: number;
  mid: number;
  y: number;
  /** Het hele bord. */
  plaat: { l: number; b: number; mid: number };
}
/**
 * KC:RL17: het plat, en bij een Notebook ook het klapdeel en het rugdeel; niet de bindstrook (daar zit de draad). Bij Vast
 * begint het veld voorbij de bindstrook. KC:RL5: geen reliëf op een bord onder 9.
 */
export function kaftvelden(S: Pick<Kaftontwerp, "sch">, m: Kaftmaten): Kaftveld[] {
  const h = m.y1 - m.y0;
  return KANTEN.flatMap((q) =>
    m.keten[q]
      .flatMap((d) => (d.kneep || d.naam === "strook" ? [] : [d]))
      .reverse()
      .map((d): Kaftveld => {
        const a = S.sch[q].soort === "geen" ? m.strook[q] : d.a;
        return {
          id: d.naam === "plat" ? q : `${q}:${d.naam}`, zijde: q, deel: d.naam, a, e: d.b, kant: q === "voor" ? 1 : -1, l: d.b - a, b: h, mid: (a + d.b) / 2, y: (m.y0 + m.y1) / 2,
          plaat: { l: d.b - d.a, b: h, mid: (d.a + d.b) / 2 },
        };
      }),
  ).filter((v) => v.l >= 9);
}

/** KC:RL14: hoe ver een verhoogde vorm buiten de kaft komt. */
export const hoogteBuiten = (S: Pick<Kaftontwerp, "sch" | "relief" | "reliefLaag">, m: Kaftmaten, q: Kant): number =>
  kaftvelden(S, m).some((v) => v.zijde === q && S.relief.some((r) => r.hoog && r.vlak === v.id)) ? S.reliefLaag : 0;

/** KC:KR6: de kadogire op de maat van dit boek. */
export const kadogireVan = (S: Pick<Kaftontwerp, "T" | "kL" | "kD" | "W">, H: number): KadogireUitslag =>
  kadogireUitslag({ ...KADOGIRE, t: S.T, L: Math.min(S.kL, H / 2), D: Math.min(S.kD, S.W) });

// ── KC:KR11, KC:KR12: de standaardbreedte ───────────────────────────────────────────────────────────────────────────

const FORMAAT: Record<number, number> = { 148: 105, 210: 148, 297: 210 };
/** KC:KR11: A6, A5 en A4; een andere rug is de korte zijde van een gulden snede, op hele mm. */
export const standaardBreedte = (rug: number): number => FORMAAT[rug] ?? Math.round((rug * (1 + Math.sqrt(5))) / 2);

/** KC:KR12: de standaardbreedte, of de kleinste breedte daarboven waarbij het plat past bij het gekozen scharnier. */
export function passendeBreedte(S: Omit<Kaftontwerp, "patroon">, inst: Instance, garendikte: number): number {
  const max = GRENZEN.W[1];
  let W = Math.min(max, Math.max(GRENZEN.W[0], standaardBreedte(inst.spine)));
  while (W < max && matenVan({ ...S, W }, inst, garendikte).fout.includes("smalplat")) W++;
  return W;
}

/** KC:KR12: een ander patroon of een andere rugmaat. Alleen een andere rugmaat verandert de breedte. */
export function metPatroon(S: Kaftontwerp, patroon: Kaftontwerp["patroon"], maat: number, garendikte: number): Kaftontwerp {
  const nieuw = { ...S, patroon, maat };
  return maat === S.maat ? nieuw : { ...nieuw, W: passendeBreedte(nieuw, instVan(nieuw), garendikte) };
}
