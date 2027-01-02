// Plan 0.9.8, BK1–BK6: het boek van StabApp Studio in het hoofdmenu. Yotsume-toji, de rug links (BK1).
// Bron: docs/0.9.8/mockup/bound-anim.js. Maten in mm: x = diepte vanaf de rug, y = hoogte, z = dikte.
import { BOEK_BREED, BOEK_DIK, BOEK_HOOG, boekPad, gatpunt, padPunt, type Pad } from "./pad";
import {
  blok,
  camera,
  eenheid,
  klem,
  lengte,
  maal,
  meng3,
  min,
  plus,
  punt,
  schaalVan,
  schijf,
  stuk,
  tint,
  uitp,
  WERELD,
  zacht,
  type Kleur,
  type Stelsel,
  type Tekenaar,
  type V3,
} from "./tekenaar";
import type { BoekCameras, BoekStaat } from "./tijdlijn";

// ---------- maten ----------
export const PLAT_DIK = 0.9; // de dikte van een plat
export const STROOK = 24; // de strook van het voorplat bij de rug zit vast; de rest scharniert
const DRAAD_BREED = 1.5;
const HOEK_HOOG = 24; // BK3: het hoekstuk loopt zo ver langs de rug
const HOEK_DIEP = 15; // BK3: en zo ver over de kop en de staart
const NAALD_LANG = 46;
const NAALD_HALF = 1.05;
const BLADLIJNEN = 5;
const REGELS = 9; // BK6: horizontale regels op het eerste blad

// ---------- kleuren (IL2): het aandeel inkt in papier ----------
export const KAFT = 0.84; // BK2
export const KAFT_BINNEN = 0.07;
const HOEK = 0.56;
const BLADLIJN = 0.24;
const TITEL_TEKST = 0.3;
const REGEL = 0.2;
const NAALD_OOG = 0.62;

const X: V3 = [1, 0, 0];
const Y: V3 = [0, 1, 0];
const Z: V3 = [0, 0, 1];

/** Een lint (een stuk draad) van a naar b op een vlak met normaal n. */
function lint(R: Tekenaar, a: V3, b: V3, n: V3, breed: number, kleur: Kleur): void {
  const d = min(b, a);
  if (lengte(d) < 1e-4) return;
  const zij = maal(eenheid(uitp(d, n)), breed / 2);
  R.quad(plus(a, zij), plus(b, zij), min(b, zij), min(a, zij), kleur, true);
}

/** BK2: de draad in vermiljoen, tot `tau` mm van de weg; `dikte` 0 … 1. */
function tekenDraad(R: Tekenaar, pad: Pad, tau: number, dikte: number): void {
  if (dikte <= 0.01) return;
  const w = DRAAD_BREED * dikte;
  const kleur = R.palet.vermiljoen;
  for (const s of pad.stukken) {
    if (s.t0 >= tau) break;
    if (!s.n) continue; // door een gat: niet te zien
    const f = klem((tau - s.t0) / s.duur);
    lint(R, s.a, meng3(s.a, s.b, f), s.n, w, kleur);
    if (Math.abs(s.n[2]) > 0.5) {
      schijf(R, s.a, X, Y, w * 0.62, kleur, true);
      if (f >= 1) schijf(R, s.b, X, Y, w * 0.62, kleur, true);
    }
  }
  // BK4: het begineind op de voorkant en de knoop in het knoopgat (gat 1, het bovenste)
  const h = gatpunt(pad, pad.knoop, true);
  const eind = 1 - stuk(tau, pad.totaal - 90, pad.totaal - 20);
  const knoop = stuk(tau, pad.totaal - 14, pad.totaal);
  if (eind > 0.01) lint(R, h, plus(h, maal(eenheid([0.93, -0.37, 0]), 30 * eind)), Z, w, kleur);
  if (knoop > 0.01) schijf(R, plus(h, [0, 0, 0.1]), X, Y, 2.1 * knoop * dikte, kleur, true);
}

/** BK6 (3) en (4): de naald op de weg van de draad. */
function tekenNaald(R: Tekenaar, pad: Pad, tau: number, zichtbaar: number, weg: number): void {
  if (zichtbaar <= 0.01) return;
  const a = padPunt(pad, tau);
  const b = padPunt(pad, tau + 7);
  let d = min(b.p, a.p);
  if (lengte(d) < 0.5) d = a.stuk.n ? [0.2, 0, 1] : min(a.stuk.b, a.stuk.a);
  d = eenheid(plus(d, [0.0007, 0.0003, 0.0005]));
  let p = a.p;
  if (a.stuk.n) p = plus(p, maal(a.stuk.n, 0.7));
  if (weg > 0) {
    p = plus(p, maal([0.5, 0, 1], NAALD_LANG * zacht(weg)));
    d = eenheid(meng3(d, [0.4, 0, 1], zacht(weg)));
  }
  const s1 = eenheid(uitp(d, Math.abs(d[2]) < 0.9 ? Z : X));
  const s2 = uitp(d, s1);
  const staal = R.palet.papier;
  const oog = tint(R.palet, NAALD_OOG);
  R.fade = Math.max(1 - zichtbaar, weg);
  const schouder = plus(p, maal(d, NAALD_LANG * 0.72));
  const spits = plus(p, maal(d, NAALD_LANG));
  const begin = min(p, maal(d, 3.5));
  const hoeken: [number, number][] = [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ];
  const rand = (i: number): V3 => {
    const c = hoeken[i % 4]!;
    return plus(maal(s1, c[0] * NAALD_HALF), maal(s2, c[1] * NAALD_HALF));
  };
  for (let i = 0; i < 4; i++) {
    const o1 = rand(i);
    const o2 = rand(i + 1);
    const kleur = i % 2 ? staal : oog;
    R.quad(plus(begin, o1), plus(begin, o2), plus(schouder, o2), plus(schouder, o1), kleur);
    R.tri(plus(schouder, o1), plus(schouder, o2), spits, kleur);
  }
  R.fade = 0;
}

/** Een plat met de titelstrook (BK2): `plat` = zijn assen, B = zijn breedte. Ook voor de kaart van KaftCraft (KC:UI7). */
export function tekenPlat(R: Tekenaar, plat: Stelsel, B: number): void {
  const H = BOEK_HOOG;
  const P = R.palet;
  blok(R, plat, 0, B, 0, H, 0, PLAT_DIK, { alle: tint(P, KAFT), nz: tint(P, KAFT_BINNEN) });
  // BK2: de titelstrook op het voorplat
  const z = PLAT_DIK + 0.12;
  R.quad(punt(plat, B - 44, H - 118, z), punt(plat, B - 16, H - 118, z), punt(plat, B - 16, H - 16, z), punt(plat, B - 44, H - 16, z), P.papier);
  const z2 = z + 0.1;
  R.quad(punt(plat, B - 34, H - 62, z2), punt(plat, B - 26, H - 62, z2), punt(plat, B - 26, H - 26, z2), punt(plat, B - 34, H - 26, z2), tint(P, TITEL_TEKST));
  R.quad(punt(plat, B - 34, H - 104, z2), punt(plat, B - 26, H - 104, z2), punt(plat, B - 26, H - 96, z2), punt(plat, B - 34, H - 96, z2), P.vermiljoen, true);
}

/** `metPlat` false: zonder het voorplat en zijn titelstrook (KC:UI7: de kaart van KaftCraft tekent haar eigen kaft). */
export function tekenBoek(R: Tekenaar, st: BoekStaat, pad: Pad = boekPad(), metPlat = true): void {
  const W = BOEK_BREED;
  const H = BOEK_HOOG;
  const T = BOEK_DIK;
  const P = R.palet;
  const kaft = tint(P, KAFT);
  const lijn = tint(P, BLADLIJN);
  const hoek = tint(P, HOEK);
  // achterplat, boekblok, voorplat (de strook bij de rug zit vast, de rest scharniert)
  blok(R, WERELD, 0, W, 0, H, 0, PLAT_DIK, kaft);
  blok(R, WERELD, 0.4, W - 0.6, 0.6, H - 0.6, PLAT_DIK, T - PLAT_DIK, P.papier);
  blok(R, WERELD, 0, STROOK, 0, H, T - PLAT_DIK, T, kaft);
  if (metPlat) {
    const ph = (st.open * Math.PI) / 180;
    tekenPlat(R, { o: [STROOK, 0, T - PLAT_DIK], ex: [Math.cos(ph), 0, Math.sin(ph)], ey: Y, ez: [-Math.sin(ph), 0, Math.cos(ph)] }, W - STROOK);
  }
  // BK6 (5): het eerste blad heeft horizontale regels (alleen te zien als het boek open is)
  if (st.open > 1) {
    const regel = tint(P, REGEL);
    const zr = T - PLAT_DIK + 0.1;
    for (let i = 0; i < REGELS; i++) {
      const yr = H - 30 - i * 18;
      const xr = W - 18 - (i % 3 === 2 ? 34 : 0);
      R.quad([STROOK + 12, yr - 4, zr], [xr, yr - 4, zr], [xr, yr, zr], [STROOK + 12, yr, zr], regel, true);
    }
  }
  // BK2: bladlijnen op de kop, de staart, de voorsnede en de rug
  for (let k = 1; k <= BLADLIJNEN; k++) {
    const zz = PLAT_DIK + (k * (T - 2 * PLAT_DIK)) / (BLADLIJNEN + 1);
    const d = 0.16;
    R.quad([0.4, H - 0.5, zz - d], [W - 0.6, H - 0.5, zz - d], [W - 0.6, H - 0.5, zz + d], [0.4, H - 0.5, zz + d], lijn, true);
    R.quad([0.4, 0.5, zz - d], [W - 0.6, 0.5, zz - d], [W - 0.6, 0.5, zz + d], [0.4, 0.5, zz + d], lijn, true);
    R.quad([W - 0.5, 0.6, zz - d], [W - 0.5, H - 0.6, zz - d], [W - 0.5, H - 0.6, zz + d], [W - 0.5, 0.6, zz + d], lijn, true);
    R.quad([0.3, 0.6, zz - d], [0.3, H - 0.6, zz - d], [0.3, H - 0.6, zz + d], [0.3, 0.6, zz + d], lijn, true);
  }
  // BK3: hoekstukken (kadogire) bij de rug: alleen op de rug, de kop en de staart; niet op de platten
  const e = 0.1;
  for (const [a, b] of [
    [H - HOEK_HOOG, H],
    [0, HOEK_HOOG],
  ] as const) {
    R.quad([-e, a, -e], [-e, b, -e], [-e, b, T + e], [-e, a, T + e], hoek);
    const ye = a > 0 ? H + e : -e;
    R.quad([-e, ye, -e], [HOEK_DIEP, ye, -e], [HOEK_DIEP, ye, T + e], [-e, ye, T + e], hoek);
  }
  // BK4: de gaten, uit het patroon
  for (const gat of pad.gaten.keys()) schijf(R, plus(gatpunt(pad, gat, true), [0, 0, -0.06]), X, Y, 1.0, P.inkt, true);
  tekenDraad(R, pad, st.tau, st.w);
  tekenNaald(R, pad, st.tau, st.naald, st.weg);
}

/** BK1 en BK6: de drie camera's van het boek voor een vlak van b × h px. */
export function boekCams(b: number, h: number): BoekCameras {
  const k = schaalVan(b, h);
  return {
    rust: camera([-0.52, 0.25, 0.82], Y, 1.4 * k, [BOEK_BREED / 2 - 2, BOEK_HOOG / 2, BOEK_DIK / 2]),
    naai: camera([-0.72, 0, 0.69], X, 3.5 * k, [17, BOEK_HOOG / 2, BOEK_DIK / 2]),
    toon: camera([-0.1, 0.42, 0.9], Y, 1.02 * k, [26, BOEK_HOOG / 2, BOEK_DIK / 2 + 6]),
  };
}
