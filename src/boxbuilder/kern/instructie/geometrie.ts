// H25.5 (plan 0.8, HM1, HM2, HM5): geometrie van de handelingen. Contactvlakken in de eindstand, een vrije baan
// voor een beweging (met de overlap van kern/botsing: hier het volume dat twee blokken delen), en kleine hulpen.
// Zuiver, geen DOM. Alle maten in mm.
import { hoekenVan, omhulling, schuifMat, transformeer, type Blok3D, type Vec3 } from "../ruimte";
import { vlakkenVan, type Vlak3 } from "../zicht";
import { vlakkenEenKeer } from "./raster";

export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const plus = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const min = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const maal = (a: Vec3, f: number): Vec3 => [a[0] * f, a[1] * f, a[2] * f];
export const lengte = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
export const eenheid = (a: Vec3): Vec3 => maal(a, 1 / (lengte(a) || 1));

export function midden(p: Vec3[]): Vec3 {
  return p.reduce<Vec3>((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length, s[2] + q[2] / p.length], [0, 0, 0]);
}

/**
 * BT7, G-23 (V935): ten hoogste vier hoeken van een omtrek, het verst uit elkaar: eerst de twee uitersten, dan telkens het punt dat het
 * verst van de gekozen punten ligt (een driehoek: haar drie hoeken).
 */
export function hoekenVanOmtrek(punten: readonly Vec3[]): Vec3[] {
  const p: Vec3[] = [];
  for (const q of punten) if (!p.some((x) => lengte(min(x, q)) < 1)) p.push(q);
  if (p.length < 3) return p;
  let uit: Vec3[] = [];
  let ver = -1;
  for (const [i, a] of p.entries()) for (const b of p.slice(i + 1)) if (lengte(min(a, b)) > ver + 1e-6) [uit, ver] = [[a, b], lengte(min(a, b))];
  while (uit.length < 4) {
    const af = (q: Vec3) => Math.min(...uit.map((x) => lengte(min(x, q))));
    const q = p.reduce((a, b) => (af(b) > af(a) + 1e-6 ? b : a));
    // (niet vlak naast een punt dat er al is: een afgeronde hoek)
    if (af(q) < 0.15 * ver) break;
    uit.push(q);
  }
  return uit;
}

/** Het midden van de omhulling van blokken. */
export function middenVan(blokken: Blok3D[]): Vec3 {
  const h = omhulling(blokken);
  return [0, 1, 2].map((i) => (h.min[i]! + h.max[i]!) / 2) as Vec3;
}

export function verplaats(blokken: Blok3D[], d: Vec3): Blok3D[] {
  if (lengte(d) < 1e-12) return blokken;
  const m = schuifMat(d);
  return blokken.map((b) => transformeer(b, m));
}

/** Een convex lichaam als vlakken (normaal, waarde): binnen als n·p ≤ c. */
export function lichaam(b: Blok3D): { n: Vec3; c: number }[] {
  return vlakkenEenKeer(b).map((v) => ({ n: v.normaal, c: dot(v.normaal, v.punten[0]!) }));
}

/** De doos om een blok (wereld). */
export function doos(b: Blok3D): { min: Vec3; max: Vec3 } {
  // SD14 c (bouwplan 0.8.8): één lus in plaats van zes lijsten; hetzelfde minimum en maximum (G15)
  const h = hoekenVan(b);
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const p of h) {
    for (let i = 0; i < 3; i++) {
      // Math.min en Math.max zoals vóór 0.8.8: ook −0 en NaN geven dezelfde uitkomst
      min[i] = Math.min(min[i]!, p[i]!);
      max[i] = Math.max(max[i]!, p[i]!);
    }
  }
  return { min, max };
}

/** BC3, HM2: het volume (mm³) dat twee blokken delen; recht: exact, gedraaid of prisma: een raster van 8³ punten. */
export function overlapVolume(a: Blok3D, b: Blok3D): number {
  return overlapMetDozen(a, b, doos(a), doos(b));
}

/** SD14 c (bouwplan 0.8.8): `overlapVolume` met de dozen van de twee blokken al berekend (een lus over vele paren). */
export function overlapMetDozen(a: Blok3D, b: Blok3D, da: { min: Vec3; max: Vec3 }, db: { min: Vec3; max: Vec3 }): number {
  const lo = [0, 1, 2].map((i) => Math.max(da.min[i]!, db.min[i]!));
  const hi = [0, 1, 2].map((i) => Math.min(da.max[i]!, db.max[i]!));
  const d = [0, 1, 2].map((i) => hi[i]! - lo[i]!);
  if (d.some((x) => x <= 1e-9)) return 0;
  const vol = d[0]! * d[1]! * d[2]!;
  const recht = (x: Blok3D) => !x.vorm && !x.prisma;
  if (recht(a) && recht(b)) return vol;
  const la = lichaam(a);
  const lb = lichaam(b);
  const n = 8;
  let in_ = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
    const p: Vec3 = [lo[0]! + ((i + 0.5) / n) * d[0]!, lo[1]! + ((j + 0.5) / n) * d[1]!, lo[2]! + ((k + 0.5) / n) * d[2]!];
    // BC3: alleen punten echt binnen beide blokken; een punt op een gedeeld raakvlak (gedraaide platen die tegen elkaar
    // liggen: het raster valt dan precies op het vlak) is geen overlap
    if (la.every((v) => dot(v.n, p) < v.c - 1e-6) && lb.every((v) => dot(v.n, p) < v.c - 1e-6)) in_++;
  }
  return (vol * in_) / n ** 3;
}

const isStrook = (b: Blok3D) => b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen" || b.groep === "linnenstrook";
const vast = (b: Blok3D) => b.materiaal === "karton" && !isStrook(b);

/** HM1: een paar zijvlakken dat elkaar raakt. */
export interface Contact {
  actie: Vlak3;
  gastheer: Vlak3;
  /** Buitennormaal van het zijvlak van de gastheer (wijst naar het actiedeel). */
  normaal: Vec3;
  oppervlak: number;
}

/** De overlap (mm²) van twee vlakke veelhoeken in hetzelfde vlak, benaderd met hun omhullingen in dat vlak. */
function overlapInVlak(a: Vlak3, b: Vlak3): number {
  const n = b.normaal;
  const hulp: Vec3 = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const e1 = eenheid([hulp[1] * n[2] - hulp[2] * n[1], hulp[2] * n[0] - hulp[0] * n[2], hulp[0] * n[1] - hulp[1] * n[0]]);
  const e2: Vec3 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
  const bereik = (v: Vlak3, e: Vec3) => {
    const w = v.punten.map((p) => dot(p, e));
    return [Math.min(...w), Math.max(...w)] as const;
  };
  const [a1, a2] = bereik(a, e1);
  const [b1, b2] = bereik(b, e1);
  const [c1, c2] = bereik(a, e2);
  const [d1, d2] = bereik(b, e2);
  return Math.max(0, Math.min(a2, b2) - Math.max(a1, b1)) * Math.max(0, Math.min(c2, d2) - Math.max(c1, d1));
}

/** HM1: alle paren zijvlakken die elkaar raken: tegengestelde normaal (cos < −0,999), in hetzelfde vlak (≤ 0,1 mm), overlap > 1 mm². */
/** `tol`: afstand tussen de vlakken (mm); een lijmvlak met speling (een bak in zijn helft, N39 W10) mag ruimer. */
export function contactVlakken(actie: Blok3D[], rest: Blok3D[], ookStroken: boolean | "alle" = false, tol = 0.1): Contact[] {
  const uit: Contact[] = [];
  // "alle": ook band, lipje en pen (de lijmvlakken van een sluiting, N40)
  const mee = (b: Blok3D) => ookStroken === "alle" || vast(b) || (ookStroken && isStrook(b));
  const va = actie.filter(mee).flatMap(vlakkenVan);
  const vr = rest.filter(mee).flatMap(vlakkenVan);
  for (const a of va) for (const b of vr) {
    if (dot(a.normaal, b.normaal) > -0.999) continue;
    if (Math.abs(dot(b.normaal, a.punten[0]!) - dot(b.normaal, b.punten[0]!)) > tol + 1e-6) continue; // (+ 1e-6: een spleet van precies 0,1 mm is contact, ook na afronding van de machine; O16)
    const o = overlapInVlak(a, b);
    if (o > 1) uit.push({ actie: a, gastheer: b, normaal: b.normaal, oppervlak: o });
  }
  return uit;
}

/** HM5: de afstand van begin tot eind: max(15, 0,5 × de maat langs de richting), en de omhullingen 5 mm los. */
export function afstandVan(actie: Blok3D[], rest: Blok3D[], richting: Vec3): number {
  const h = omhulling(actie);
  const maat = Math.abs(richting[0]) * (h.max[0] - h.min[0]) + Math.abs(richting[1]) * (h.max[1] - h.min[1]) + Math.abs(richting[2]) * (h.max[2] - h.min[2]);
  let d = Math.max(15, 0.5 * maat);
  if (rest.length === 0) return d;
  // groot genoeg zodat de omhullingen niet overlappen + 5 mm (alleen de delen in de baan tellen)
  const r = rest.filter(vast);
  for (let i = 0; i < 400; i++) {
    const a = verplaats(actie, maal(richting, d));
    const ha = omhulling(a);
    const raak = r.some((b) => {
      const hb = doos(b);
      return [0, 1, 2].every((k) => ha.max[k]! > hb.min[k]! - 5 && ha.min[k]! < hb.max[k]! + 5);
    });
    if (!raak) break;
    d += 2;
  }
  return d;
}

/** HM2: botst het actiedeel ergens als het van `d` (verschoven langs de richting) naar 0 gaat? */
export function baanVrij(actie: Blok3D[], rest: Blok3D[], richting: Vec3, d: number): string | undefined {
  const a0 = actie.filter(vast);
  // HM2: een deel dat in de eindstand al overlapt (een eigen maat in de vrije modus, ES2), telt niet: dat is een fout
  // van het ontwerp (BC3), geen fout van de baan
  const r = rest.filter(vast).filter((b) => !a0.some((a) => overlapVolume(a, b) >= 0.01));
  // SD14 c: de dozen van de rest één keer
  const dr = r.map(doos);
  const n = Math.max(2, Math.ceil(d));
  for (let i = 1; i <= n; i++) {
    const f = (d * i) / n;
    for (const a of verplaats(a0, maal(richting, f))) {
      const da = doos(a);
      for (let j = 0; j < r.length; j++) if (overlapMetDozen(a, r[j]!, da, dr[j]!) >= 0.01) return `${a.id} raakt ${r[j]!.id}`;
    }
  }
  return undefined;
}

/**
 * HM2: de richting (van het actiedeel af, dus de baan terug naar het begin) uit de contactvlakken en een vrije baan.
 * Voorkeur: 1. omhoog (+y) · 2. de open zijden (opgegeven) · 3. de andere normalen van de contactvlakken. De eerste
 * vrije kandidaat wint; geen vrije baan: een fout.
 */
export function vrijeBaan(actie: Blok3D[], rest: Blok3D[], open: Vec3[] = []): { weg: Vec3; afstand: number } | { fout: string } {
  const contact = contactVlakken(actie, rest);
  const kandidaten: Vec3[] = [[0, 1, 0], ...open, ...contact.map((c) => maal(c.normaal, 1))];
  const gezien: Vec3[] = [];
  let laatste = "";
  for (const k of kandidaten) {
    const e = eenheid(k);
    if (gezien.some((g) => dot(g, e) > 0.999)) continue;
    gezien.push(e);
    const d = afstandVan(actie, rest, e);
    const fout = baanVrij(actie, rest, e, d);
    if (!fout) return { weg: e, afstand: d };
    laatste = laatste ? `${laatste}; ${fout}` : fout;
  }
  return { fout: `geen vrije baan (${laatste})` };
}

export { isStrook, vast };

/**
 * SN4: een strook die over een eerdere strook op dezelfde plaat valt (o2: twee stroken op K2), ligt erbovenop: zijn
 * helft op die plaat gaat zijn eigen dikte omhoog (langs de normaal van de plaat). De volgorde: die van de lijst
 * linnenScharnieren. Geeft de blokken met de verhoogde helften (in de gesloten stand; ze volgen hun plaat).
 */
export function stapelStroken(alle: Blok3D[], scharnieren: { id: string; stroken: [Blok3D, Blok3D] }[]): Blok3D[] {
  const perId = new Map(alle.map((b) => [b.id, b]));
  const gelegd: Blok3D[] = [];
  const nieuw = new Map<string, Blok3D>();
  for (const s of scharnieren) {
    for (const h of s.stroken) {
      const b = perId.get(h.id);
      if (!b || !b.volgt) continue;
      const plaat = perId.get(b.volgt);
      if (!plaat) continue;
      // BB12: een helft van hetzelfde vel ligt ernaast, niet eronder
      // (alleen een evenwijdige strook ligt eronder; BB15: de buitenstrook onder de bak staat haaks op de binnenstrook)
      const dun = (z: Blok3D) => {
        const m = [0, 1, 2].map((i) => z.max[i]! - z.min[i]!);
        return m.indexOf(Math.min(...m));
      };
      const onder = gelegd.filter((x) => x.volgt === b.volgt && !(x.vel && x.vel === b.vel) && dun(x) === dun(b) && overlapVolume(verdik(x), verdik(b)) > 0.01);
      let uit = b;
      if (onder.length) {
        const n = contactVlakken([b], [plaat], true)[0]?.normaal;
        if (n) {
          const dikte = Math.min(...[0, 1, 2].map((i) => b.max[i]! - b.min[i]!));
          uit = verplaats([b], maal(n, dikte * onder.length))[0]!;
        }
      }
      nieuw.set(b.id, uit);
      gelegd.push(uit);
    }
  }
  return alle.map((b) => nieuw.get(b.id) ?? b);
}

/** Een dun blok iets dikker (voor de overlaptest van twee stroken in hetzelfde vlak). */
function verdik(b: Blok3D): Blok3D {
  return { ...b, min: [b.min[0] - 0.01, b.min[1] - 0.01, b.min[2] - 0.01], max: [b.max[0] + 0.01, b.max[1] + 0.01, b.max[2] + 0.01] };
}

/** BT6a: het punt op de voorkant van blokken in een richting (het midden van die kant van hun omhulling). */
export function voorPunt(blokken: Blok3D[], richting: Vec3): Vec3 {
  const h = omhulling(blokken);
  const c: Vec3 = [0, 1, 2].map((i) => (h.min[i]! + h.max[i]!) / 2) as Vec3;
  const half = [0, 1, 2].reduce((s, i) => s + Math.abs(richting[i]!) * (h.max[i]! - h.min[i]!) / 2, 0);
  return plus(c, maal(richting, half));
}

/**
 * BR5 (W7): papier nooit door karton. De uitslag is afgerond (H1.1) en het papier wordt om de randen van het
 * basispaneel gevouwen; daardoor kan een paneel tot een kartondikte in een wand vallen. Een paneel dat hoogstens
 * `max` mm in karton steekt, schuift loodrecht op het dichtste zijvlak naar buiten (tot 0,02 mm erbuiten). Dieper:
 * het paneel blijft staan en BC3 meldt het.
 */
export function papierBuitenKarton(papier: { punten: Vec3[]; lijmkant?: Vec3 }[], karton: Blok3D[], max = 2.5): void {
  const lichamen = karton.map((k) => ({ l: lichaam(k), d: doos(k) }));
  // de diepste plek van het paneel in karton (0 = vrij), met de normaal van het dichtste zijvlak daar
  const diepte = (pts: Vec3[]): { diep: number; n: Vec3 } => {
    const c = middenPunten(pts);
    const proef = [...pts.map((q) => [q[0] + (c[0] - q[0]) * 0.02, q[1] + (c[1] - q[1]) * 0.02, q[2] + (c[2] - q[2]) * 0.02] as Vec3), c];
    let uit = { diep: 0, n: [0, 1, 0] as Vec3 };
    // V422 (ronde 0.9.4, stap F; RS2): de doos om de proefpunten; een lichaam buiten die doos bevat geen proefpunt
    const lo: Vec3 = [Infinity, Infinity, Infinity];
    const hi: Vec3 = [-Infinity, -Infinity, -Infinity];
    for (const q of proef) for (let i = 0; i < 3; i++) {
      if (q[i]! < lo[i]!) lo[i] = q[i]!;
      if (q[i]! > hi[i]!) hi[i] = q[i]!;
    }
    for (const { l, d } of lichamen) {
      if (hi[0] < d.min[0]! - 1e-9 || lo[0] > d.max[0]! + 1e-9 || hi[1] < d.min[1]! - 1e-9 || lo[1] > d.max[1]! + 1e-9 || hi[2] < d.min[2]! - 1e-9 || lo[2] > d.max[2]! + 1e-9) continue;
      for (const q of proef) {
        if (q[0] < d.min[0]! - 1e-9 || q[0] > d.max[0]! + 1e-9 || q[1] < d.min[1]! - 1e-9 || q[1] > d.max[1]! + 1e-9 || q[2] < d.min[2]! - 1e-9 || q[2] > d.max[2]! + 1e-9) continue;
        let diep = Infinity;
        let n: Vec3 = [0, 1, 0];
        for (const v of l) {
          const a = v.c - dot(v.n, q);
          if (a < diep) {
            diep = a;
            n = v.n;
          }
        }
        if (diep > uit.diep) uit = { diep, n };
      }
    }
    return uit;
  };
  const schuif = (pts: Vec3[], r: Vec3, s: number) => pts.map((q) => [q[0] + r[0] * s, q[1] + r[1] * s, q[2] + r[2] * s] as Vec3);
  for (const p of papier) {
    if (p.punten.length < 3) continue;
    const begin = diepte(p.punten);
    if (begin.diep <= 0.05 || begin.diep > max) continue;
    // kandidaten: de normaal van het vel (beide kanten) en de normaal van het dichtste zijvlak
    const a = min(p.punten[1]!, p.punten[0]!);
    const b = min(p.punten[2]!, p.punten[0]!);
    const nv = eenheid([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]);
    // (en de zes hoofdrichtingen: een flap in een hoek, tussen twee wanden)
    const assen: Vec3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    const kandidaten: Vec3[] = [begin.n, nv, maal(nv, -1), ...assen, ...assen.flatMap((x, i) => assen.slice(i + 1).filter((y) => dot(x, y) > -0.5).map((y) => eenheid([x[0] + y[0], x[1] + y[1], x[2] + y[2]]))), ...lichamen.flatMap(({ l }) => l.map((v) => v.n))];
    let beste: { r: Vec3; s: number } | undefined;
    // het papier blijft aan zijn kant: nooit door het karton naar de andere kant (weg van de lijmkant of evenwijdig);
    // lukt dat niet, dan als laatste uitweg elke richting
    const eigenKant = kandidaten.filter((x) => !p.lijmkant || dot(x, p.lijmkant) < 0.3);
    const vrij = (r: Vec3) => diepte(schuif(p.punten, r, max + 0.05)).diep <= 0.05;
    // BR5 (V850; O-097-31): een flap die schuin staat (nog niet aangedrukt) en alleen met haar vouwrand een fractie in het karton
    // valt, heeft daar geen kant: zij gaat de kortste weg eruit (de weg van de lijmkant af ging dwars door de wand, in het papier
    // aan de andere kant)
    const alleenRand = begin.diep <= 0.3 && Math.abs(dot(nv, begin.n)) < 0.98;
    for (const r of !alleenRand && eigenKant.some(vrij) ? eigenKant : kandidaten) {
      if (diepte(schuif(p.punten, r, max + 0.05)).diep > 0.05) continue;
      // de kleinste verschuiving die vrij is (bisectie)
      let lo = 0;
      let hi = max + 0.05;
      for (let i = 0; i < 20; i++) {
        const m = (lo + hi) / 2;
        if (diepte(schuif(p.punten, r, m)).diep > 0.05) lo = m;
        else hi = m;
      }
      if (!beste || hi < beste.s) beste = { r, s: hi };
    }
    if (beste) p.punten = schuif(p.punten, beste.r, beste.s + 0.01);
  }
}

function middenPunten(p: Vec3[]): Vec3 {
  return [0, 1, 2].map((i) => p.reduce((s, q) => s + q[i]!, 0) / p.length) as Vec3;
}

/** BR7c: oppervlakte van de doorsnede van twee convexe veelhoeken in hetzelfde vlak (mm²). */
export function doorsnedeOppervlak(a: Vec3[], b: Vec3[], n: Vec3): number {
  const hulp: Vec3 = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const e1 = eenheid([hulp[1] * n[2] - hulp[2] * n[1], hulp[2] * n[0] - hulp[0] * n[2], hulp[0] * n[1] - hulp[1] * n[0]]);
  const e2: Vec3 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
  const twee = (q: Vec3[]) => q.map((p) => [dot(p, e1), dot(p, e2)] as [number, number]);
  const opp2 = (q: [number, number][]) => q.reduce((s0, p, i) => { const r = q[(i + 1) % q.length]!; return s0 + p[0] * r[1] - r[0] * p[1]; }, 0) / 2;
  let A = twee(a);
  let B = twee(b);
  if (opp2(A) < 0) A = A.reverse();
  if (opp2(B) < 0) B = B.reverse();
  let uit = A;
  for (let i = 0; i < B.length && uit.length; i++) {
    const p = B[i]!;
    const q = B[(i + 1) % B.length]!;
    const binnen = (r: [number, number]) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) >= -1e-9;
    const snij = (r: [number, number], t: [number, number]): [number, number] => {
      const a1 = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      const a2 = (q[0] - p[0]) * (t[1] - p[1]) - (q[1] - p[1]) * (t[0] - p[0]);
      const f = a1 / (a1 - a2);
      return [r[0] + f * (t[0] - r[0]), r[1] + f * (t[1] - r[1])];
    };
    const in_ = uit;
    uit = [];
    for (let j = 0; j < in_.length; j++) {
      const r = in_[j]!;
      const t = in_[(j + 1) % in_.length]!;
      if (binnen(t)) {
        if (!binnen(r)) uit.push(snij(r, t));
        uit.push(t);
      } else if (binnen(r)) uit.push(snij(r, t));
    }
  }
  return uit.length >= 3 ? Math.abs(opp2(uit)) : 0;
}

/** BC3, BR5: steekt een vel (veelhoek) meer dan 0,05 mm in een van de kartonblokken? */
export function papierInKarton(punten: Vec3[], karton: Blok3D[]): boolean {
  if (punten.length < 3) return false;
  const c = midden(punten);
  const proef = [...punten.map((q) => [q[0] + (c[0] - q[0]) * 0.02, q[1] + (c[1] - q[1]) * 0.02, q[2] + (c[2] - q[2]) * 0.02] as Vec3), c];
  return karton.some((k) => {
    const d = doos(k);
    const l = lichaam(k);
    return proef.some((q) => [0, 1, 2].every((i) => q[i]! >= d.min[i]! && q[i]! <= d.max[i]!) && -Math.max(...l.map((v) => dot(v.n, q) - v.c)) > 0.05);
  });
}

/**
 * BC3b: twee rechte platen die elkaar loodrecht kruisen (de dunne assen verschillen) en waarvan de overlap precies
 * dikte × dikte is: een kruis met inkepingen (D6, O1: kruisschotten). Ze grijpen in elkaar; dat is geen overlap.
 */
export function kruisMetInkeping(a: Blok3D, b: Blok3D): boolean {
  // KH2b: een blok dat een kwartslag gedraaid is (een gekantelde kast) is nog steeds een rechte doos
  const recht = (x: Blok3D) => !x.vorm || [0, 1, 2, 4, 5, 6, 8, 9, 10].every((i) => [0, 1, -1].some((w) => Math.abs(x.vorm!.matrix[i]! - w) < 1e-9));
  if (!recht(a) || !recht(b) || a.prisma || b.prisma) return false;
  const ma = [0, 1, 2].map((i) => a.max[i]! - a.min[i]!);
  const mb = [0, 1, 2].map((i) => b.max[i]! - b.min[i]!);
  const da = ma.indexOf(Math.min(...ma));
  const db = mb.indexOf(Math.min(...mb));
  if (da === db || ma[da]! > 5 || mb[db]! > 5) return false;
  const o = [0, 1, 2].map((i) => Math.min(a.max[i]!, b.max[i]!) - Math.max(a.min[i]!, b.min[i]!));
  // een kruis: elke plaat steekt aan beide kanten door de andere heen (een hoek is geen kruis)
  const door = (x: Blok3D, y: Blok3D, as: number) => x.min[as]! < y.min[as]! - 0.5 && x.max[as]! > y.max[as]! + 0.5;
  return Math.abs(o[da]! - ma[da]!) < 0.01 && Math.abs(o[db]! - mb[db]!) < 0.01 && door(a, b, db) && door(b, a, da);
}

/**
 * 27.35, MO3 (0.9.12): dekken twee verzamelingen stukken van één plaat hetzelfde vlak? Van elk stuk ligt het midden in een stuk van de
 * andere verzameling (op 0,5). Zo past een plaat met grove bogen (3D) op dezelfde plaat met fijne bogen (het karton), en een
 * gat dat niet in het midden zit, past alleen in de goede stand.
 */
export function dekkenElkaar(a: readonly Blok3D[], b: readonly Blok3D[]): boolean {
  const erin = (xs: readonly Blok3D[], ys: readonly Blok3D[]) =>
    xs.every((x) => ys.some((y) => [0, 1, 2].every((k) => { const m = (x.min[k]! + x.max[k]!) / 2; return m > y.min[k]! - 0.5 && m < y.max[k]! + 0.5; })));
  return erin(a, b) && erin(b, a);
}
