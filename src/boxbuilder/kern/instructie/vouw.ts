// H25.13, VT1 en VT2 (bouwplan 0.9, ronde 0.9.0): het vouwsymbool. Een recept geeft per paneel dat vouwt de vouwlijn
// en de stand vóór en ná de vouw (`vouwVan`); `zetVouwsymbolen` maakt daar per vouwlijn één teken van en haalt de
// boogpijlen van de vouw weg. Alleen de kaarten met `herzien` krijgen het teken (G22); de andere houden hun pijlen.
import type { Blok3D, Mat, Vec3 } from "../ruimte";
import { matPunt, matRichting } from "../ruimte";
import { dot, eenheid, lengte, maal, min, plus } from "./geometrie";
import type { Beeld, BeeldPapier, Vouw } from "./handeling";
import { pijlVolgorde } from "./pijlnummers";

const kruis = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Het deel van `v` haaks op de eenheidsvector `a`. */
const haaks = (v: Vec3, a: Vec3): Vec3 => min(v, maal(a, dot(v, a)));
/** Draai `v` om de eenheidsas `a` over `hoek` radialen (Rodrigues). */
export function draaiOm(v: Vec3, a: Vec3, hoek: number): Vec3 {
  const c = Math.cos(hoek);
  const s = Math.sin(hoek);
  return plus(plus(maal(v, c), maal(kruis(a, v), s)), maal(a, dot(a, v) * (1 - c)));
}

/**
 * VT1: het vouwsymbool van één paneel: de vouwlijn `lijnVan`–`lijnNaar` en het midden van het paneel vóór (`voor`) en
 * ná (`na`) de vouw. `via`: een punt waar de beweging langs gaat (bij 180° kiest het de kant van de boog). Geeft niets
 * als het paneel niet om de lijn draait (minder dan 10°).
 */
export function vouwVan(lijnVan: Vec3, lijnNaar: Vec3, voor: Vec3, na: Vec3, via?: Vec3): Vouw | undefined {
  if (lengte(min(lijnNaar, lijnVan)) < 0.5) return undefined;
  const a = eenheid(min(lijnNaar, lijnVan));
  const m = maal(plus(lijnVan, lijnNaar), 0.5);
  const u0 = haaks(min(voor, m), a);
  const u1 = haaks(min(na, m), a);
  if (lengte(u0) < 1e-6 || lengte(u1) < 1e-6) return undefined;
  const [e0, e1] = [eenheid(u0), eenheid(u1)];
  let hoek = Math.atan2(dot(a, kruis(e0, e1)), dot(e0, e1));
  // 180°: de kant van de boog volgt het punt halverwege
  if (Math.abs(Math.abs(hoek) - Math.PI) < 0.02 && via) {
    const uv = haaks(min(via, m), a);
    if (lengte(uv) > 1e-6) hoek = Math.PI * (dot(a, kruis(e0, eenheid(uv))) >= 0 ? 1 : -1);
  }
  let graden = (hoek * 180) / Math.PI;
  if (Math.abs(graden) < 10) return undefined;
  // V241: een kwart voor haaks, een half voor plat om (binnen 12°: de dikte van het bord verschuift het midden)
  for (const vast of [90, 180]) if (Math.abs(Math.abs(graden) - vast) <= 12) graden = Math.sign(graden) * vast;
  return { van: lijnVan, naar: lijnNaar, vanaf: e0, hoek: Math.round(graden * 100) / 100, paneel: na };
}

/** Twee vouwen om dezelfde rechte lijn, met dezelfde draairichting (VT2: zij delen één vouwlijn). */
function zelfdeLijn(p: Vouw, q: Vouw): boolean {
  const a = eenheid(min(p.naar, p.van));
  const b = eenheid(min(q.naar, q.van));
  const zelfde = dot(a, b);
  if (Math.abs(zelfde) < 0.9995) return false;
  // (plat om, 180°: een stukje zonder dikte onder zich, zoals de hoekvouw, weet zijn kant niet; het volgt de lange vouw.
  // Het ligt ook de dikte van het bord lager of hoger: dezelfde bordrand, tot 3,5 mm ernaast.)
  const platOm = Math.abs(p.hoek) >= 179.5 && Math.abs(q.hoek) >= 179.5;
  // de afstand van de einden van q tot de lijn van p
  for (const x of [q.van, q.naar]) if (lengte(haaks(min(x, p.van), a)) > (platOm ? 3.5 : 0.6)) return false;
  // dezelfde draaiing: de hoek keert om als de lijn andersom loopt
  if (!platOm && Math.abs(p.hoek - Math.sign(zelfde) * q.hoek) > 1) return false;
  if (dot(p.vanaf, q.vanaf) < 0.95) return false;
  // de stukken raken of overlappen (ten hoogste 1/3 van de langste lijn ertussen: de flapjes aan twee einden van een rand)
  const t = [dot(min(q.van, p.van), a), dot(min(q.naar, p.van), a)].sort((x, y) => x - y) as [number, number];
  const l = lengte(min(p.naar, p.van));
  const gat = Math.max(t[0] - l, -t[1], 0);
  return gat <= Math.max(l, t[1] - t[0]) / 3 + 2;
}

/** VT1 a: per vouwlijn één teken: vouwen om dezelfde lijn worden één vouw van eind tot eind. */
export function voegVouwenSamen(vouwen: Vouw[]): Vouw[] {
  // (herhalen tot er niets meer samengaat: twee stukken die elk een eigen groep begonnen, raken elkaar pas later)
  let uit = eenKeerSamen(vouwen);
  for (let n = vouwen.length; uit.length < n; ) {
    n = uit.length;
    uit = eenKeerSamen(uit);
  }
  return korteBijBuur(omDeRand(uit));
}

/**
 * VT1 a (V261, voorlopig): een vouwlijn die korter is dan 4 mm (het strookje van een vel over de dikte van een bord, bij
 * de flappen aan een kopse kant) krijgt geen eigen boog: zij is een extra lijn van de vouw die aan haar eind begint.
 * De boog van 4 mm zou de lijn van 2 mm bedekken. Zonder buur houdt zij haar eigen teken.
 */
function korteBijBuur(vouwen: Vouw[]): Vouw[] {
  const lang = (v: Vouw) => lengte(min(v.naar, v.van));
  const uit = vouwen.filter((v) => lang(v) >= 4).map((v) => ({ ...v }));
  if (uit.length === 0) return vouwen;
  for (const k of vouwen.filter((v) => lang(v) < 4)) {
    const einden = [k.van, k.naar];
    const buur = uit.find((v) => [v.van, v.naar].some((p) => einden.some((q) => lengte(min(p, q)) <= 3.5)));
    if (buur) buur.extra = [...(buur.extra ?? []), [k.van, k.naar], ...(k.extra ?? [])];
    else uit.push({ ...k });
  }
  return uit;
}

/**
 * VT1 b, V241: een vel dat om de rand van een bord gaat, vouwt twee keer haaks, de dikte van het bord uit elkaar (het
 * paneel "rand" en het paneel erna). Dat is één vouw "plat om": één teken met een halve boog, op de eerste vouwlijn.
 * Twee vouwen horen zo bij elkaar als de lijnen evenwijdig zijn, ten hoogste 4,5 mm uit elkaar liggen, elkaar in de
 * lengte overlappen en de tweede begint waar de eerste eindigt (dezelfde draaiing).
 */
function omDeRand(vouwen: Vouw[]): Vouw[] {
  const uit = vouwen.map((v) => ({ ...v }));
  for (let i = 0; i < uit.length; i++) {
    for (let j = 0; j < uit.length; j++) {
      const [p, q] = [uit[i]!, uit[j]!];
      if (i === j || Math.abs(p.hoek) + Math.abs(q.hoek) > 181) continue;
      const a = eenheid(min(p.naar, p.van));
      const b = eenheid(min(q.naar, q.van));
      const zelfde = dot(a, b);
      if (Math.abs(zelfde) < 0.9995) continue;
      const afstand = lengte(haaks(min(maal(plus(q.van, q.naar), 0.5), p.van), a));
      if (afstand < 0.3 || afstand > 4.5) continue;
      // overlap in de lengte: ten minste 60 % van de kortste
      const l = lengte(min(p.naar, p.van));
      const t = [dot(min(q.van, p.van), a), dot(min(q.naar, p.van), a)].sort((x, y) => x - y) as [number, number];
      const overlap = Math.min(l, t[1]) - Math.max(0, t[0]);
      if (overlap < 0.6 * Math.min(l, t[1] - t[0])) continue;
      // dezelfde draaiing, en q begint waar p eindigt
      if (Math.sign(p.hoek) !== Math.sign(zelfde * q.hoek)) continue;
      if (dot(draaiOm(p.vanaf, a, (p.hoek * Math.PI) / 180), q.vanaf) < 0.95) continue;
      p.hoek = Math.sign(p.hoek) * Math.min(180, Math.abs(p.hoek) + Math.abs(q.hoek));
      p.paneel = q.paneel;
      if (q.nummer !== undefined && (p.nummer === undefined || q.nummer < p.nummer)) p.nummer = q.nummer;
      uit.splice(j, 1);
      i = -1;
      break;
    }
  }
  return uit;
}

function eenKeerSamen(vouwen: Vouw[]): Vouw[] {
  const uit: Vouw[] = [];
  // de langste vouw eerst: zij bepaalt de hoek en het doel van de boog
  const lang = (v: Vouw) => lengte(min(v.naar, v.van));
  for (const v of [...vouwen].sort((p, q) => lang(q) - lang(p))) {
    const bij = uit.find((u) => zelfdeLijn(u, v));
    if (!bij) {
      uit.push({ ...v });
      continue;
    }
    const a = eenheid(min(bij.naar, bij.van));
    const ts = [bij.van, bij.naar, v.van, v.naar].map((x) => dot(min(x, bij.van), a));
    const [t0, t1] = [Math.min(...ts), Math.max(...ts)];
    const van = bij.van;
    bij.van = plus(van, maal(a, t0));
    bij.naar = plus(van, maal(a, t1));
    if (v.nummer !== undefined && (bij.nummer === undefined || v.nummer < bij.nummer)) bij.nummer = v.nummer;
  }
  return uit;
}

/** VT1: de vouwen van een beeld meedraaien of verplaatsen (zoals de pijlen). */
export function vouwenMet(vouwen: Vouw[] | undefined, M: Mat): Vouw[] | undefined {
  return vouwen?.map((v) => ({
    ...v,
    van: matPunt(M, v.van),
    naar: matPunt(M, v.naar),
    vanaf: eenheid(matRichting(M, v.vanaf)),
    paneel: matPunt(M, v.paneel),
    ...(v.extra ? { extra: v.extra.map(([p, q]) => [matPunt(M, p), matPunt(M, q)] as [Vec3, Vec3]) } : {}),
  }));
}

const mid = (p: Vec3, q: Vec3): Vec3 => maal(plus(p, q), 0.5);
const zwaartepunt = (ps: Vec3[]): Vec3 => maal(ps.reduce((s, p) => plus(s, p), [0, 0, 0] as Vec3), 1 / ps.length);

/**
 * VT1: de flappen van een vel om de rand van een gat (OP7, GP3): elk paneel "…-rand" ligt tegen de rand (de dikte van
 * de plaat), het paneel "…-binnen" erna op de binnenkant. De vouwlijn is het midden van de rand; de flap gaat van plat
 * in het gat om de rand naar de binnenkant (180°). Zonder paneel "binnen" (een flap zo kort als de plaat dik is): 90°.
 */
export function vouwenOmRand(papier: BeeldPapier[]): Vouw[] {
  const randen = papier.filter((p) => p.id.endsWith("-rand") && p.punten.length === 4);
  const gatMidden = randen.length ? zwaartepunt(randen.flatMap((p) => p.punten)) : ([0, 0, 0] as Vec3);
  const uit: Vouw[] = [];
  for (const p of randen) {
    const [p0, p1, p2, p3] = p.punten as [Vec3, Vec3, Vec3, Vec3];
    const op = eenheid(min(p3, p0));
    const binnen = papier.find((q) => q.id === p.id.replace(/-rand$/, "-binnen"));
    if (binnen) {
      const [lv, ln] = [mid(p0, p3), mid(p1, p2)];
      const m = mid(lv, ln);
      const a = eenheid(min(ln, lv));
      const na = zwaartepunt(binnen.punten);
      const u1 = haaks(min(na, m), a);
      const v = vouwVan(lv, ln, min(m, haaks(u1, op)), plus(m, haaks(u1, op)), plus(m, maal(op, lengte(u1))));
      if (v) uit.push({ ...v, paneel: na });
    } else {
      const m = mid(p0, p1);
      const a = eenheid(min(p1, p0));
      // de richting in het gat: haaks op de rand en op de dikte, naar het midden van het gat
      let in_ = eenheid(kruis(a, op));
      if (dot(in_, min(gatMidden, m)) < 0) in_ = maal(in_, -1);
      const v = vouwVan(p0, p1, plus(m, in_), plus(m, op));
      if (v) uit.push({ ...v, paneel: zwaartepunt(p.punten) });
    }
  }
  return uit;
}

/**
 * VT1, G22: na de recepten. Op een kaart met `herzien` krijgt elk vouwbeeld zijn vouwsymbolen (per vouwlijn één) en
 * vervallen de boogpijlen van de vouw (HS28: het nummer van de volgorde staat op het vouwsymbool). Op de andere kaarten vervalt `vouwen`:
 * het beeld is letter voor letter gelijk aan 0.8.8.
 */
export function zetVouwsymbolen(b: Beeld, nieuw: boolean): void {
  if (!b.vouwen) return;
  if (!nieuw || b.soort !== "vouwen" || b.vouwen.length === 0) {
    delete b.vouwen;
    return;
  }
  // HS28 (V211): het nummer staat op het vouwsymbool; de volgorde komt uit het papier, zoals bij de boogpijlen
  const vouwen = voegVouwenSamen(b.vouwen.map(({ nummer: _n, ...v }) => v));
  const volgorde = pijlVolgorde({ pijlen: vouwen.map((v) => ({ soort: "boog", van: v.van, naar: v.paneel })), papier: b.papier });
  volgorde.forEach((i, n) => (vouwen[i] = { ...vouwen[i]!, nummer: n + 1 }));
  b.vouwen = vouwen;
  b.pijlen = b.pijlen.filter((p) => p.soort !== "boog");
}

/**
 * Een punt op de boog van een vouw: `t` van 0 (begin) tot 1 (eind), met straal `r` (wereld). `bij`: de plaats van de
 * boog op de vouwlijn (0 = begin, 1 = eind; VT1 b: het midden, tenzij de boog daar een andere boog raakt, V263).
 */
export function boogPunt(v: Vouw, r: number, t: number, bij = 0.5): Vec3 {
  const a = eenheid(min(v.naar, v.van));
  const m = plus(v.van, maal(min(v.naar, v.van), bij));
  return plus(m, maal(draaiOm(v.vanaf, a, (t * v.hoek * Math.PI) / 180), r));
}

/** De richting (eenheid) van de lijn naar het paneel ná de vouw: het eind van de boog. */
export function eindRichting(v: Vouw): Vec3 {
  return draaiOm(v.vanaf, eenheid(min(v.naar, v.van)), (v.hoek * Math.PI) / 180);
}

/** Snijdt de straal van `p` in de richting `d` (naar de kijker) het blok? (de omhulling; een gedraaid blok: zijn omhulling) */
function achterBlok(p: Vec3, d: Vec3, b: Pick<Blok3D, "min" | "max">, marge = 0.05): boolean {
  let t0 = 1e-3;
  let t1 = Infinity;
  for (const i of [0, 1, 2] as const) {
    const lo = b.min[i] + marge;
    const hi = b.max[i] - marge;
    if (hi <= lo) return false;
    if (Math.abs(d[i]) < 1e-9) {
      if (p[i] < lo || p[i] > hi) return false;
      continue;
    }
    const [x, y] = [(lo - p[i]) / d[i], (hi - p[i]) / d[i]];
    t0 = Math.max(t0, Math.min(x, y));
    t1 = Math.min(t1, Math.max(x, y));
    if (t0 > t1) return false;
  }
  return true;
}

/**
 * VT1 c: de boog als punten, elk met "achter": het punt ligt achter een deel (van je af: dat stuk is gestreept).
 * `naarKijker`: de richting van het werkstuk naar de kijker (wereld); `blokken`: de delen van het beeld die afdekken.
 */
export function boogVanVouw(v: Vouw, r: number, naarKijker: Vec3, blokken: Pick<Blok3D, "min" | "max">[], stappen = 24, bij = 0.5): { punt: Vec3; achter: boolean }[] {
  const d = eenheid(naarKijker);
  return Array.from({ length: stappen + 1 }, (_, i) => {
    const punt = boogPunt(v, r, i / stappen, bij);
    return { punt, achter: blokken.some((b) => achterBlok(punt, d, b)) };
  });
}
