// H25.3 (plan 0.8, KH1–KH5, SH1–SH3): camera, geest, schaal en loep. Altijd van boven (KH1); één camera en één
// schaal per onderdeel en per samenvoeging (KH3, SH1, SH2); een deel dat het actiedeel of het doelvlak voor meer dan
// 15 % bedekt, wordt een geest (KH5); haalt het beeld dan nog geen 60 %, dan volgt een beeld van achter (KH4); een
// klein detail krijgt een loep (SH3). Zuiver, geen DOM.
import { boogPunt } from "./vouw";
import { plaatOnderVel } from "./gat";
import { HERZIEN } from "../herzien";
import { hoekenVan, inverseMat, matPunt, vlakAssen, type Blok3D, type Vec3 } from "../ruimte";
import { KIJK_MAT, projecteer, type Kijk } from "../zicht";
import type { Beeld, BeeldDeel, BeeldMaat, Beeldmodel, BeeldPapier, Nodig, Vouw } from "./handeling";
import { papierBuitenKarton } from "./geometrie";
import { letterVan } from "./handeling";
import { diepteFunctie, inCamera, zichtbaarVanKijker, gevuldeVakken, maakRasterInKijk, omhullingOpPapier, veelhoekenVan, zichtDeel, type Veelhoek } from "./raster";

/** KH1: alleen de vier camera's van boven. */
export const CAMERAS: readonly Kijk[] = ["boven-voor-rechts", "boven-voor-links", "boven-achter-rechts", "boven-achter-links"];

/** KH4: de tegenovergestelde camera. */
export const TEGENOVER: Record<string, Kijk> = {
  "boven-voor-rechts": "boven-achter-links",
  "boven-voor-links": "boven-achter-rechts",
  "boven-achter-rechts": "boven-voor-links",
  "boven-achter-links": "boven-voor-rechts",
};

/** LY3: de grootte van een beeld (mm) bij n beelden op de pagina. */
export function beeldMaat(n: number): { b: number; h: number; kolommen: number } {
  if (n <= 1) return { b: 225, h: 160, kolommen: 1 };
  if (n === 2) return { b: 110, h: 160, kolommen: 2 };
  if (n === 3) return { b: 73, h: 150, kolommen: 3 };
  if (n === 4) return { b: 110, h: 75, kolommen: 2 };
  return { b: 73, h: 75, kolommen: 3 };
}

/** LY3a (STOP 1): het gebied voor de beelden op een stappagina (mm): breedte met en zonder de kolom "Nodig", hoogte. */
export const RASTER = { metNodig: 225, zonderNodig: 285, hoogte: 172, gat: 3, rijGat: 1, zin: 3.2 * 1.3 * 2 + 2, min: 70 } as const;

/** LY3a: de maat van een kader bij k kolommen en r rijen. */
export function kaderMaat(kolommen: number, rijen: number, metNodig: boolean): { b: number; h: number } {
  const breed = metNodig ? RASTER.metNodig : RASTER.zonderNodig;
  return { b: (breed - (kolommen - 1) * RASTER.gat) / kolommen, h: (RASTER.hoogte - rijen * RASTER.zin - (rijen - 1) * RASTER.rijGat) / rijen };
}

/**
 * LY3a (STOP 1): de indeling van een pagina (kolommen × rijen) die bij de vorm van de beelden past: de indeling waarin
 * het kleinste beeld het grootst getekend kan worden, met kaders van ten minste 70 × 70 mm (LY4). Bij gelijke waarde:
 * de minste lege kaders. `maten` = de maat op papier (vóór schalen) van elk beeld.
 */
export function kiesRaster(maten: { w: number; h: number }[], metNodig: boolean, plaatsen = maten.length): { kolommen: number; rijen: number; b: number; h: number } {
  const n = Math.max(1, plaatsen);
  let best: { kolommen: number; rijen: number; b: number; h: number; fit: number; leeg: number } | undefined;
  for (let kol = 1; kol <= Math.min(n, 3); kol++) {
    const rij = Math.ceil(n / kol);
    if (rij > 3) continue;
    const k = kaderMaat(kol, rij, metNodig);
    if (k.b < RASTER.min || k.h < RASTER.min) continue;
    const g = tekenGebied({ x: 0, y: 0, ...k });
    const fit = Math.min(...maten.map((m) => Math.min(g.b / Math.max(m.w, 1e-6), g.h / Math.max(m.h, 1e-6))));
    const leeg = kol * rij - n;
    if (!best || fit > best.fit * 1.0001 || (Math.abs(fit - best.fit) <= best.fit * 1e-4 && leeg < best.leeg)) best = { kolommen: kol, rijen: rij, ...k, fit, leeg };
  }
  if (!best) {
    const kol = Math.min(n, 3);
    return { kolommen: kol, rijen: Math.ceil(n / kol), ...kaderMaat(kol, Math.ceil(n / kol), metNodig) };
  }
  return { kolommen: best.kolommen, rijen: best.rijen, b: best.b, h: best.h };
}

/**
 * LY3b (plan 0.8.1, P5; V8, O11): één raster voor alle pagina's van een stap. De indeling (kolommen × rijen) is die van
 * de volste pagina; de breedte is die van de eerste pagina (met de kolom "Nodig", als die er is). Zo is elk kader van
 * de stap even groot, en geeft de ene schaal van de stap (SH1a) op de vervolgpagina geen kleine tekening in een groot
 * kader. Gekozen zoals LY3a: het raster waarin het kleinste beeld het grootst getekend kan worden.
 */
export function stapRaster(maten: { w: number; h: number }[], aantal: number, metNodig: boolean): { kolommen: number; rijen: number; b: number; h: number } {
  const n = Math.max(1, ...verdeling(aantal));
  const r = kiesRaster(maten.length ? maten : [{ w: 1, h: 1 }], metNodig, n);
  return r;
}

/** SH1c, BC33: de tekening vult ten minste 40 % van de breedte of van de hoogte van haar tekengebied. */
export const VUL_MIN = 0.4;

/** LY5: beelden per pagina. */
export const PER_PAGINA = 6;

/**
 * LY5a (STOP 1): de beelden van een stap gelijk over de pagina's verdeeld (7 → 4 + 3, niet 6 + 1), zodat geen
 * beeld alleen op een vervolgpagina staat.
 */
export function verdeling(n: number): number[] {
  const paginas = Math.max(1, Math.ceil(n / PER_PAGINA));
  const basis = Math.floor(n / paginas);
  return Array.from({ length: paginas }, (_, i) => basis + (i < n % paginas ? 1 : 0));
}

/** LY5a: het aantal beelden op de pagina van beeld i. */
export function opPaginaVan(n: number, i: number): number {
  let rest = i;
  for (const k of verdeling(n)) {
    if (rest < k) return k;
    rest -= k;
  }
  return verdeling(n).at(-1)!;
}

/** De binnenmarge van een beeld (letter, kubus, tafelrand). */
export const BEELD_MARGE = 6;

/** SH4: de schaal 1:n met een rond getal n (de schaal is nooit groter dan wat past). */
const RONDE = [1, 1.25, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50];
export function rondeSchaal(s: number): number {
  const n = RONDE.find((x) => 1 / x <= s + 1e-9) ?? Math.ceil(1 / s);
  return 1 / n;
}

const heeftActie = (b: Beeld) => b.delen.some((d) => d.rol === "actie") || b.papier.some((p) => p.actie) || (b.doel?.length ?? 0) > 0;
const doelVan = (b: Beeld) => {
  const doel = new Set((b.doel ?? []).map((d) => `${d.blok}#${d.index}`));
  // (O7, zoals BC2: een eerder geplakt paneel op het doelvlak hoort bij dat vlak; H27, MR20: de lus komt op de omslag)
  return (v: Veelhoek) => v.actie === true || doel.has(v.id) || (v.vastOp !== undefined && doel.has(v.vastOp));
};

/** KH3: de camera met de meeste zichtbaarheid van de actiedelen (zonder geest); gelijk (± 2 %): boven-voor-rechts. */
export function kiesCamera(beelden: Beeld[]): Kijk {
  const met = beelden.filter(heeftActie);
  if (met.length === 0) return "boven-voor-rechts";
  // SD13 (bouwplan 0.8.8): de veelhoeken en het doel van elk beeld één keer, niet per camera
  // (PH-095-17, V742: de rest van een ouder vel telt niet mee en een vel op het actiedeel telt zoals het deed: de camera van de groep blijft gelijk)
  const zonderRand = (b: Beeld) => {
    const rand = new Set(b.papier.filter((p) => p.rand).map((p) => p.id));
    const op = new Set(b.papier.filter((p) => p.opActie && !p.actie).map((p) => p.id));
    if (!rand.size && !op.size) return veelhoekenVan(b);
    return veelhoekenVan(b).filter((v) => !rand.has(v.deel)).map((v) => (op.has(v.deel) ? { ...v, actie: false } : v));
  };
  const vd = met.map((b) => [zonderRand(b), doelVan(b)] as const);
  const score = CAMERAS.map((k) => vd.reduce((s, [vh, doel]) => s + zichtDeel(vh, doel, k, 48), 0) / met.length);
  const best = Math.max(...score);
  return score[0]! >= best - 0.02 ? CAMERAS[0]! : CAMERAS[score.indexOf(best)]!;
}

/** KH5a: een staande kartonwand (hoger dan breed of diep in één richting) die afgesneden kan worden. */
function kanSnijden(blok: BeeldDeel["blok"], prisma = false): boolean {
  if (blok.materiaal !== "karton" || blok.vorm || (blok.prisma && !(prisma && blok.prisma.as !== 1))) return false;
  const h = blok.max[1] - blok.min[1];
  const dun = Math.min(blok.max[0] - blok.min[0], blok.max[2] - blok.min[2]);
  return h > 8 && dun < h;
}

/**
 * PH-095-17 (0.9.7, V742): het papier van een beeld van vóór de snede. Een beeld met een andere camera (KH4, V693) begint met
 * hele wanden, dus ook met hun hele papier.
 */
const heelPapier = new WeakMap<Beeld, BeeldPapier[]>();

/**
 * V94 (stap M, MT12): het papier op een afgesneden wand wordt mee afgesneden (zoals het karton), in plaats van een geest
 * die het doel toch afdekt. Alleen in de beelden van V94 (de oudere referenties blijven gelijk, G1).
 */
function snijPapierMee(b: Beeld): void {
  const gesneden = b.delen.filter((d) => d.doorsnede && d.vol);
  if (gesneden.length === 0) return;
  if (!heelPapier.has(b)) heelPapier.set(b, b.papier);
  // KH5a, BC19 (0.9.7, stap C2; V756): de snede blijft boven de bodem uit. Bij dik karton (4 mm) kwam een lage wand (3,55) onder
  // de bovenkant van de bodem (4): het vel van deze stap, dat op de bodem begint, verdween daar helemaal
  for (const d of gesneden) {
    const voet = b.papier.filter((p) => p.doel && !p.actie && ligtOp(p.punten, d.vol!)).map((p) => Math.min(...p.punten.map((q) => q[1])));
    const y = Math.min(...voet);
    if (voet.length && y >= d.blok.max[1]! - 1e-6 && y < d.blok.max[1]! + 1.5) d.blok = metDraai(snijAf(d.vol!, y + 1), d.vol!);
  }
  b.papier = b.papier.flatMap((p) => {
    const d = gesneden.find((x) => ligtOp(p.punten, x.vol!));
    if (!d || p.actie) return [p];
    const punten = knipOnder(p.punten, d.blok.max[1]!);
    if (punten.length < 3) return [];
    // BR5 (0.9.7, stap C2; V817): na het afknippen opnieuw buiten het karton. Van een hoekflap blijft bij een lage snede een driehoekje
    // van 1 mm over; dat stak door de afronding van het vel (H1.1) 0,1 in de wand ernaast (O2 en de Magneetdoos × 1,17)
    const rest = { ...p, punten, geest: false };
    papierBuitenKarton([rest], b.delen.filter((x) => x.blok.materiaal === "karton" && !x.blok.volgt).map((x) => x.blok));
    return [rest];
  });
}

/** Een veelhoek afgeknipt op de hoogte y ≤ h (Sutherland–Hodgman, één vlak). */
function knipOnder(punten: Vec3[], h: number): Vec3[] {
  const uit: Vec3[] = [];
  for (let i = 0; i < punten.length; i++) {
    const a = punten[i]!;
    const c = punten[(i + 1) % punten.length]!;
    const binnenA = a[1] <= h + 1e-9;
    const binnenC = c[1] <= h + 1e-9;
    if (binnenA) uit.push(a);
    if (binnenA !== binnenC) {
      const t = (h - a[1]) / (c[1] - a[1]);
      uit.push([a[0] + t * (c[0] - a[0]), h, a[2] + t * (c[2] - a[2])]);
    }
  }
  return uit;
}

/** V623 (0.9.6): een blok met een `vorm` die precies zijn omhullende rechte doos is (na een draai van 90°), zonder die `vorm`. */
function rechtBlok(blok: BeeldDeel["blok"]): BeeldDeel["blok"] {
  const m = blok.vorm?.matrix;
  if (!m || blok.prisma || blok.vorm!.prisma || ![0, 1, 2, 4, 5, 6, 8, 9, 10].every((i) => Math.min(Math.abs(m[i]!), Math.abs(Math.abs(m[i]!) - 1)) < 1e-6)) return blok;
  const { vorm: _v, ...rest } = blok;
  void _v;
  return rest;
}

/**
 * KH5a, MR10 (V856; O-097-35): het gedraaide blok waarvan `vol` de rechte doos is. De nummers van de zijvlakken, en dus het papier
 * dat erop ligt, horen bij de eigen vorm: een rechtgezette doos heeft een andere nummering, en het restje van een laag afgesneden
 * wand was grijs in plaats van blauw. Het afgesneden stuk houdt daarom de draaiing van het blok.
 */
const gedraaidBlok = new WeakMap<BeeldDeel["blok"], BeeldDeel["blok"]>();
function metDraai(af: BeeldDeel["blok"], vol: BeeldDeel["blok"]): BeeldDeel["blok"] {
  const vorm = gedraaidBlok.get(vol)?.vorm;
  if (!vorm) return af;
  const terug = inverseMat(vorm.matrix);
  const [p, q] = [matPunt(terug, af.min), matPunt(terug, af.max)];
  const rond = (v: number) => Math.round(v * 1e6) / 1e6;
  return { ...af, vorm: { matrix: vorm.matrix, min: p.map((v, i) => rond(Math.min(v, q[i]!))) as Vec3, max: p.map((v, i) => rond(Math.max(v, q[i]!))) as Vec3 } };
}
/** Het hele blok van een afgesneden deel, in zijn eigen stand. */
const heelBlok = (blok: BeeldDeel["blok"], vol: BeeldDeel["blok"] | undefined): BeeldDeel["blok"] => (vol ? gedraaidBlok.get(vol) ?? vol : blok);

/** KH5a: de wand tot 1/10 van zijn hoogte (ten minste 3 mm). */
export function snijAf(blok: BeeldDeel["blok"], hoogte?: number): BeeldDeel["blok"] {
  const h = blok.max[1] - blok.min[1];
  const y1 = hoogte ?? blok.min[1] + Math.max(3, h / 10);
  // GP3 (stap M, MT12): een staande wand als prisma (de korte wand met de duimuitsparing): het profiel afgeknipt
  if (blok.prisma && blok.prisma.as !== 1) {
    const i = blok.prisma.as === 0 ? 0 : 1;
    const punten = knipOnder(blok.prisma.punten.map((q): Vec3 => [q[0], q[1], 0].map((v, k) => (k === 1 ? q[i] : k === 0 ? q[1 - i] : 0)) as Vec3), y1).map((q): [number, number] => (i === 0 ? [q[1], q[0]] : [q[0], q[1]]));
    return { ...blok, prisma: { ...blok.prisma, punten }, max: [blok.max[0], y1, blok.max[2]] };
  }
  return { ...blok, max: [blok.max[0], y1, blok.max[2]] };
}

/** Het paneel ligt op één zijvlak van het blok (alle punten binnen 0,6 mm van dat vlak en van het blok). */
function ligtOp(punten: Vec3[], blok: BeeldDeel["blok"]): boolean {
  if (blok.materiaal !== "karton" || blok.vorm || blok.prisma) return false;
  const e = 0.6;
  if (!punten.every((q) => [0, 1, 2].every((i) => q[i]! >= blok.min[i]! - e && q[i]! <= blok.max[i]! + e))) return false;
  return [0, 1, 2].some((i) => punten.every((q) => Math.abs(q[i]! - blok.min[i]!) < e) || punten.every((q) => Math.abs(q[i]! - blok.max[i]!) < e));
}

/** O7, WS5 (plan 0.8.1, P4): een geplakt paneel volgt zijn blok: is het blok een geest of afgesneden, dan het paneel ook. */
export function volgBlok(b: Beeld): boolean {
  let nieuw = false;
  // H27.31, SI3, V606 (0.9.6, stap E): het bord van een etiketvak volgt zijn wand (anders zweeft het boven de doorsnede)
  for (const d of b.delen) {
    if (!d.blok.venster || d.geest || d.rol === "actie") continue;
    const raakt = (w: Blok3D) => [0, 1, 2].every((i) => w.min[i]! - 0.6 <= d.blok.max[i]! && d.blok.min[i]! <= w.max[i]! + 0.6);
    if (b.delen.some((x) => x !== d && (x.geest || x.doorsnede) && raakt(x.vol ?? x.blok))) d.geest = nieuw = true;
  }
  // O-097-10 (0.9.7, stap C2; V748): de trekker van de D7 volgt zijn klep (anders zweeft hij boven de doorzichtige klep)
  for (const d of b.delen) if (d.blok.id.startsWith("trekker.") && !d.geest && d.rol !== "actie" && b.delen.some((x) => x.geest && x.blok.id === d.blok.volgt)) d.geest = nieuw = true;
  for (const p of b.papier) {
    if (p.geest) continue;
    if (!p.vastOp) {
      // O7 (bouwplan 0.8.5): een paneel van deze stap dat al op een wand ligt (geen actiedeel meer)
      if (!b.papierVolgt || p.actie || p.punten.length < 3) continue;
      const op = b.delen.find((x) => (x.geest || x.doorsnede) && ligtOp(p.punten, x.vol ?? x.blok));
      if (op) {
        p.geest = true;
        nieuw = true;
      }
      continue;
    }
    const d = b.delen.find((x) => x.blok.id === p.vastOp!.split("#")[0]);
    if (d && (d.geest || d.doorsnede)) {
      p.geest = true;
      nieuw = true;
    }
  }
  return nieuw;
}

/**
 * KH5: maak elk deel dat het doel voor meer dan 15 % bedekt een geest (het actiedeel en het doelvlak nooit).
 * KH5a (besluit gebruiker, STOP 2): bij binnen bekleden (`doorsnede`) wordt een staande wand niet doorzichtig maar laag
 * afgesneden.
 */
export function maakGeesten(b: Beeld, raster = 90, doorsnede = false): void {
  if (!heeftActie(b)) return;
  const doel = doelVan(b);
  const doelBlokken = new Set([...(b.doel ?? []).map((d) => d.blok), ...b.delen.filter((d) => d.rol === "actie").map((d) => d.blok.id)]);
  for (let ronde = 0; ronde < 6; ronde++) {
    const vh = veelhoekenVan(b);
    // SD14 d (0.9.5, stap F): de veelhoeken één keer in de kijkruimte
    const inKijk = vh.map((v) => inCamera(v, b.camera));
    const kader = omhullingOpPapier(inKijk);
    const alleen = maakRasterInKijk(inKijk.filter(doel), { raster, kader, mee: () => true, alleenGevuld: true, werk: 0 });
    // SD14 a (bouwplan 0.8.8): het volle raster alleen in de vakjes van het doel (alleen die tellen); geen: totaal 0
    const vakken = gevuldeVakken(alleen);
    if (!vakken) return;
    const alles = maakRasterInKijk(inKijk, { raster, kader, mee: (v) => !v.geest || doel(v), vakken, werk: 1 });
    let totaal = 0;
    const dekt = new Map<string, number>();
    // V881: eerst tellen per vlak; de delen komen in `dekt` op de volgorde waarin zij voor het eerst voorkomen, zoals vakje voor vakje
    const isDoel = alles.lijst.map(doel);
    const telW = new Int32Array(alles.lijst.length);
    // SD14 e (0.9.5, stap F): buiten `vakken` ligt in `alleen` niets; dezelfde vakjes, in dezelfde volgorde
    for (let gy = vakken.y0; gy <= vakken.y1; gy++) for (let c = gy * alleen.nx + vakken.x0, eind = gy * alleen.nx + vakken.x1; c <= eind; c++) {
      if (alleen.winnaar[c]! < 0) continue;
      totaal++;
      const w = alles.winnaar[c]!;
      if (w < 0) continue;
      if (isDoel[w]) continue;
      if (telW[w]!++) continue;
      const v = alles.lijst[w]!;
      if (!dekt.has(v.deel)) dekt.set(v.deel, 0);
      if (v.vastOp && !dekt.has(v.vastOp.split("#")[0]!)) dekt.set(v.vastOp.split("#")[0]!, 0);
    }
    alles.lijst.forEach((v, w) => {
      const n = telW[w]!;
      if (!n) return;
      dekt.set(v.deel, dekt.get(v.deel)! + n);
      // O7: een geplakt paneel telt ook bij zijn blok (het ligt op het zijvlak dat het doel bedekt)
      if (v.vastOp) dekt.set(v.vastOp.split("#")[0]!, dekt.get(v.vastOp.split("#")[0]!)! + n);
    });
    if (totaal === 0) return;
    // V104 (stap J, BC2b): binnen in de bak (doorsnede) is een wand met een gat één wand: zijn stukken (B2-g1 …) tellen
    // samen. Elk stuk apart blijft onder de grens, ook als de wand samen het doel half bedekt.
    // VN3 (stap J, BC2): ook buiten de bak: een plaat met een gat (het dek met een venster, onder de spiegel) is één plaat
    // H27.27, BE5 (0.9.4): de gelijmde lagen van een plateau zijn samen één plaat (en worden samen een geest)
  const plateauVan = (blok: { id: string; groep: string }) => (blok.groep === "plateau" ? `lagen:${blok.id.replace(/\.laag\d+(-v\d+)?/, "")}` : undefined);
  const wandVan = (deel: string) => {
    const blok = b.delen.find((x) => x.blok.id === deel)?.blok;
    return blok ? (plateauVan(blok) ?? blok.stuk) : undefined;
  };
    const perWand = new Map<string, number>();
    for (const [deel, n] of dekt) {
      const w = wandVan(deel);
      if (w) perWand.set(w, (perWand.get(w) ?? 0) + n);
    }
    let nieuw = false;
    for (const [deel, n] of dekt) {
      const w = wandVan(deel);
      if ((w ? perWand.get(w)! : n) / totaal <= 0.15) continue;
      const d = b.delen.find((x) => x.blok.id === deel);
      // HT8, V277 (0.9.0): een plaat die het beeld dicht houdt (`dicht`), wordt geen geest; het vel erop ook niet
      if (b.dicht?.includes(deel)) continue;
      const pv = b.papier.find((x) => x.id === deel)?.vastOp?.split("#")[0];
      if (pv && b.dicht?.includes(pv)) continue;
      if (d && !doelBlokken.has(deel) && !d.geest) {
        // GP3 (stap M): binnen in een losse bak (modulair) ook een staande prisma-wand (de duimuitsparing)
        if (doorsnede && !d.doorsnede && kanSnijden(d.blok, !!b.inBak)) {
          d.vol = d.blok;
          d.blok = snijAf(d.blok);
          d.doorsnede = true;
        } else d.geest = true; // KH5a: dekt het afgesneden stuk nog, dan is het ook doorzichtig
        // BE5: de andere stukken van het plateau ook
        const pl = plateauVan(d.blok);
        if (pl && d.geest) for (const x of b.delen) if (!x.geest && !doelBlokken.has(x.blok.id) && plateauVan(x.blok) === pl) x.geest = true;
        nieuw = true;
      }
      const p = b.papier.find((x) => x.id === deel);
      // KH5 (bouwplan 0.8.6, blinde lezer E-7): met `papierMetActie` hoort een paneel dat op het actiedeel geplakt is,
      // bij het actiedeel (alleen daar: de oudere referenties blijven gelijk, G1)
      if (p && !p.actie && !p.geest && !(b.papierMetActie && p.vastOp && doelBlokken.has(p.vastOp.split("#")[0]!)) && !(b.papierMetActie && p.opActie)) {
        p.geest = true;
        nieuw = true;
      }
    }
    if (volgBlok(b)) nieuw = true;
    if (!nieuw) return;
  }
}

/** LY2 (W10, STOP 2): niets nodig (Klaar): de kolom "Nodig" staat niet op de pagina. */
export function nodigLeeg(n: Nodig): boolean {
  return !n.karton.length && !n.papier.length && !n.onderdelen?.length && !n.hulp.length && !n.drogen && !n.notities?.length && !n.vakdiagram;
}

/** SH3c (besluit gebruiker, STOP 2): een kleine loep, 30 mm op papier (was 45 mm), zodat hij naast de tekening past. */
/** HS24 (bouwplan 0.8.8; V232): de stip op een magneet is in de loep ten minste zoveel mm op papier. */
export const STIP_LOEP = 2;
export const LOEP_STRAAL = 15;

/** BT10: de tafel steekt zoveel mm buiten het werkstuk uit. */
export const TAFEL_RAND = 6;

/** LY3: het tekengebied in een beeld: onder de rij met letter en symbolen (8 mm), 2 mm rand. */
export function tekenGebied(k: { x: number; y: number; b: number; h: number }): { x: number; y: number; b: number; h: number } {
  return { x: k.x + 1.5, y: k.y + 7, b: k.b - 3, h: k.h - 8.5 };
}

/** Alle punten van een beeld (voor de schaal): de delen, het papier, de tafel, pijlen en maten. */
export function puntenVanBeeld(b: Beeld): Vec3[] {
  const vh = veelhoekenVan(b).flatMap((v) => v.punten);
  const uit: Vec3[] = [...vh, ...b.pijlen.flatMap((p) => [p.van, p.naar, ...(p.via ? [p.via] : [])]), ...b.maten.flatMap((m) => [m.van, m.naar])];
  // VT1 (0.9.0): de vouwlijn en de boog om haar midden (4 mm op papier; hier 10 mm in de wereld: de schaal volgt nog)
  // O-096-79 (V903): de stand na het kantelen
  if (b.kantel) for (const x of [0, 1] as const) for (const y of [0, 1] as const) for (const z of [0, 1] as const) uit.push([b.kantel.na[x ? "max" : "min"][0], b.kantel.na[y ? "max" : "min"][1], b.kantel.na[z ? "max" : "min"][2]]);
  for (const v of b.vouwen ?? []) uit.push(v.van, v.naar, ...[0, 0.5, 1].map((t) => boogPunt(v, 10, t)));
  if (vh.length) {
    const y = Math.min(...vh.map((p) => p[1]));
    const xs = vh.map((p) => p[0]);
    const zs = vh.map((p) => p[2]);
    const r = TAFEL_RAND;
    for (const x of [Math.min(...xs) - r, Math.max(...xs) + r]) for (const z of [Math.min(...zs) - r, Math.max(...zs) + r]) uit.push([x, y, z]);
  }
  return uit;
}

/** De maat op papier (vóór schalen) van een beeld in zijn camera. */
export function maatOpPapier(b: Beeld): { w: number; h: number } {
  const m = KIJK_MAT[b.camera];
  const p = puntenVanBeeld(b);
  if (p.length === 0) return { w: 1, h: 1 };
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const r of p) {
    const q = projecteer(matPunt(m, r));
    x0 = Math.min(x0, q.x);
    x1 = Math.max(x1, q.x);
    y0 = Math.min(y0, q.y);
    y1 = Math.max(y1, q.y);
  }
  return { w: x1 - x0, h: y1 - y0 };
}

/**
 * PH-095-17 (0.9.7, V742): het papier om een camera op te kiezen: zonder de rest van een ouder vel. Die rest ligt op een wand die al
 * meetelt, en staat hier nog heel als de wand al laag is afgesneden: zij dekte het doel af en de camera sprong naar een andere kant.
 */
const zonderRest = (b: Beeld): BeeldPapier[] => b.papier.filter((p) => !p.rand).map((p) => ({ ...p }));

/** KH4b, KH5a: het deel van het doel dat in camera `k` te zien is als de bedekkende wanden laag zijn afgesneden (een geest dekt af, zoals in BC2b). */
export function zichtNaSnijden(b: Beeld, k: Kijk): number {
  const kopie: Beeld = { ...b, camera: k, delen: b.delen.map((d) => ({ ...d })), papier: zonderRest(b) };
  maakGeesten(kopie, 90, true);
  const doel = doelVan(kopie);
  return zichtDeel(veelhoekenVan(kopie).map((v) => (doel(v) ? v : { ...v, geest: false })), doel, k);
}

/**
 * MS1, MH5 (blinde lezer, 0.8.5): de maat van een spleet die aan beide zijden ligt (`overkant`), staat aan de verre
 * zijde: daar kijkt de camera van boven in de spleet (van de wand naar de bak is naar de camera toe). Aan de nabije
 * zijde ligt de spleet achter de wand.
 */
export function kiesZijde(b: Beeld): void {
  if (!b.maten.some((m) => m.overkant)) return;
  const naarCamera = [b.camera.includes("rechts") ? 1 : -1, b.camera.includes("voor") ? 1 : -1];
  b.maten = b.maten.map((m) => {
    if (!m.overkant) return m;
    const naarBak = (m.naar[0] - m.van[0]) * naarCamera[0]! + (m.naar[2] - m.van[2]) * naarCamera[1]!;
    return naarBak >= 0 ? m : { ...m, van: m.overkant.van, naar: m.overkant.naar, overkant: { van: m.van, naar: m.naar } };
  });
}

/**
 * V43, D-7 (blinde lezer D, stap M2): een beeld met `snedeAls: "volgende"` neemt van het volgende beeld van zijn groep
 * de snede en de geest van elk deel over (niet van het actiedeel): zo tonen "plaatsen" en "aandrukken" dezelfde delen.
 */
export function neemSnedeOver(beelden: Beeld[], papierMee = false): void {
  beelden.forEach((b, i) => {
    if (b.snedeAls !== "volgende") return;
    const v = beelden.slice(i + 1).find((x) => !x.vanAchter && x.groep === b.groep);
    if (!v) {
      if (papierMee) snijPapierMee(b);
      return;
    }
    const per = new Map(v.delen.map((d) => [d.blok.id, d]));
    b.delen = b.delen.map((d) => {
      const e = per.get(d.blok.id);
      if (d.rol === "actie" || !e) return d;
      const { vol: _v, doorsnede: _d, geest: _g, ...rest } = d;
      return { ...rest, blok: e.blok, ...(e.vol ? { vol: e.vol } : {}), ...(e.doorsnede ? { doorsnede: true } : {}), ...(e.geest ? { geest: true } : {}) };
    });
    if (v.inBak) b.inBak = true;
    // (PH-095-17, V742: de rest van het buitenvel op een afgesneden wand gaat mee met de snede)
    if (papierMee) snijPapierMee(b);
    // H27.31, SI3, V606 (0.9.6, stap E): het papier van een doorzichtig etiketbord volgt zijn bord
    if (b.delen.some((d) => d.blok.venster && d.geest)) volgBlok(b);
  });
}

/**
 * V43, D-3 (blinde lezer D, stap M2): de camera die tegen een vlak met normaal n aan kijkt: wijst n van de camera af
 * (links/rechts of voor/achter), dan klapt die kant om; boven blijft boven.
 */
export function kijkNaar(k: Kijk, n: Vec3): Kijk {
  const rechts = k.includes("rechts") ? 1 : -1;
  const voor = k.includes("voor") ? 1 : -1;
  const x = n[0] * rechts < -0.5 ? -rechts : rechts;
  const z = n[2] * voor < -0.5 ? -voor : voor;
  return `boven-${z > 0 ? "voor" : "achter"}-${x > 0 ? "rechts" : "links"}` as Kijk;
}

/**
 * V428 (ronde 0.9.3, versie 0.9.4, stap G; O-094-10): haalt b binnen in een bak geen 60 % als de geest afdekt (BC2b),
 * dan wordt het deel dat het zicht het meest verbetert laag afgesneden (MR20, zoals de wanden die het doel bedekken), tot
 * 60 % of tot er niets meer te winnen is (ten hoogste vier delen). Elk deel telt, ook onder de grens van 15 % (KH5): in
 * een smal vak bedekken drie schotten elk minder, samen de helft. Niet het doel, niet het actiedeel en geen plaat die het
 * beeld dicht houdt (HT8). Het papier op een afgesneden deel gaat mee (V94). Een beeld dat 60 % haalt, verandert niet.
 */
function snijTotZicht(b: Beeld, overal = false, gedraaid = false): void {
  if (!heeftActie(b) || (!b.inBak && !overal)) return;
  const doelBlokken = new Set([...(b.doel ?? []).map((d) => d.blok), ...b.delen.filter((d) => d.rol === "actie").map((d) => d.blok.id)]);
  const meet = () => {
    const doel = doelVan(b);
    return zichtDeel(veelhoekenVan(b).map((v) => (doel(v) ? v : { ...v, geest: false })), doel, b.camera);
  };
  let nu = meet();
  if (nu >= 0.6) return;
  // V623: een wand van een open romp (een kwartslag gedraaid) is weer een rechte doos: zonder `vorm` kan hij afgesneden worden
  const recht = gedraaid ? rechtBlok : (blok: BeeldDeel["blok"]) => blok;
  let gesneden = false;
  for (let ronde = 0; ronde < 4 && nu < 0.6; ronde++) {
    let beste: { d: Beeld["delen"][number]; zicht: number } | undefined;
    for (const d of b.delen) {
      if (d.doorsnede || doelBlokken.has(d.blok.id) || b.dicht?.includes(d.blok.id) || !kanSnijden(recht(d.blok), true)) continue;
      const blok = d.blok;
      d.blok = snijAf(recht(blok));
      const z = meet();
      d.blok = blok;
      if (z > nu + 0.01 && (!beste || z > beste.zicht)) beste = { d, zicht: z };
    }
    if (!beste) break;
    // (V756, 0.9.7, stap C2: ook `vol` zonder `vorm`: anders vindt `snijPapierMee` het papier op een gedraaide wand niet, en
    // hing de omslag van de voorwand van O5 boven de snede in de lucht)
    const heel = recht(beste.d.blok);
    if (heel !== beste.d.blok) gedraaidBlok.set(heel, beste.d.blok);
    beste.d.vol = heel;
    beste.d.blok = metDraai(snijAf(heel), heel);
    beste.d.doorsnede = true;
    beste.d.geest = false;
    gesneden = true;
    nu = beste.zicht;
  }
  if (gesneden) snijPapierMee(b);
}

/**
 * H27.31, ZN3, V626 (0.9.6; KH5a, BC2b): elk actiedeel apart voor ten minste 60 % te zien. BC2b meet de actiedelen samen: van
 * vier paar benen kan er één helemaal achter een zijwand liggen. De wand die dat paar het meest bedekt, wordt laag afgesneden.
 */
function snijPerDeel(b: Beeld): void {
  let gesneden = false;
  for (const a of b.delen.filter((d) => d.rol === "actie")) {
    const meet = () => zichtDeel(veelhoekenVan(b).map((v) => ({ ...v, geest: false })), (v) => v.deel === a.blok.id, b.camera, 360);
    for (let nu = meet(); nu < 0.6; ) {
      let beste: { d: BeeldDeel; zicht: number } | undefined;
      for (const d of b.delen) {
        if (d.doorsnede || d.rol === "actie" || !kanSnijden(d.blok, true)) continue;
        const blok = d.blok;
        d.blok = snijAf(blok);
        const z = meet();
        d.blok = blok;
        if (z > nu + 0.01 && (!beste || z > beste.zicht)) beste = { d, zicht: z };
      }
      if (!beste) break;
      beste.d.vol = beste.d.blok;
      beste.d.blok = snijAf(beste.d.blok);
      beste.d.doorsnede = true;
      beste.d.geest = false;
      nu = beste.zicht;
      gesneden = true;
    }
  }
  if (gesneden) snijPapierMee(b);
}

/**
 * V430 (stap G, O-094-9): zie `pasCameraToe`. Geeft true als het beeld met de nieuwe geesten 60 % haalt; anders blijft
 * het beeld gelijk.
 */
function geestTotZicht(b: Beeld, zicht: (x: Beeld) => number): boolean {
  const gezet: { geest?: boolean }[] = [];
  const zet = (x: { geest?: boolean }) => {
    x.geest = true;
    gezet.push(x);
  };
  for (const p of b.papier) {
    if (p.geest || p.actie || (b.papierMetActie && p.opActie) || p.vastOp || p.punten.length < 3) continue;
    if (b.delen.some((x) => (x.geest || x.doorsnede) && ligtOp(p.punten, { ...(x.vol ?? x.blok), vorm: undefined }))) zet(p);
  }
  let nu = zicht(b);
  const doelBlokken = new Set([...(b.doel ?? []).map((d) => d.blok), ...b.delen.filter((d) => d.rol === "actie").map((d) => d.blok.id)]);
  // (V614, stap F: ten hoogste acht, en zo nodig twee delen samen: in een ladetoren staan de twee rompen met elk vier
  // wanden voor het middendeel. Alleen waar BC2 anders rood is; een beeld dat meet alsof de geest afdekt (`zonderGeest`,
  // LC8: BC2 meet dat ruimer) houdt de vier van V430, G22)
  const ruim = !b.zonderGeest;
  let samen = false;
  for (let ronde = 0; ronde < (ruim ? 8 : 4) && nu < 0.6; ronde++) {
    let beste: { xs: { geest?: boolean }[]; zicht: number } | undefined;
    const kandidaten: { geest?: boolean }[][] = [...b.delen.filter((d) => !d.geest && !doelBlokken.has(d.blok.id) && !b.dicht?.includes(d.blok.id)), ...b.papier.filter((p) => !p.geest && !p.actie && !(b.papierMetActie && p.opActie) && p.punten.length >= 3)].map((x) => [x]);
    // (V614: wint geen deel alleen nog 1 %, dan twee delen samen: een wand achter een wand, of een wand met zijn strook)
    if (samen) kandidaten.splice(0, kandidaten.length, ...kandidaten.flatMap((x, i) => kandidaten.slice(i + 1).map((y) => [...x, ...y])));
    for (const xs of kandidaten) {
      for (const x of xs) x.geest = true;
      const z = zicht(b);
      for (const x of xs) delete x.geest;
      if (z > nu + 0.01 && (!beste || z > beste.zicht)) beste = { xs, zicht: z };
    }
    if (!beste && !samen && ruim) {
      samen = true;
      continue;
    }
    if (!beste) break;
    beste.xs.forEach(zet);
    nu = beste.zicht;
    samen = false;
  }
  if (nu >= 0.6) return true;
  for (const x of gezet) delete x.geest;
  return false;
}

/** Het zicht zoals BC2b het meet: een geest dekt af. */
function zichtGeestDekt(b: Beeld): number {
  const doel = doelVan(b);
  return zichtDeel(veelhoekenVan(b).map((v) => (doel(v) ? v : { ...v, geest: false })), doel, b.camera);
}

/**
 * V614 (0.9.6, stap F, de matrix met 4 tot 12 lades boven elkaar): het laatste vangnet, op de beelden zoals zij nu zijn.
 * (1) Een beeld van een samenvoeging dat BC2b niet haalt, ook niet met een beeld van achter: dezelfde handeling uit de
 * camera waarin het wel lukt, met de delen die het doel het meest bedekken laag afgesneden (MR20, `snijTotZicht`).
 * (2) Een beeld in de bekleding van een helft van een toren dat BC2c niet haalt: zijn eigen beeld van achter (KH4); laat geen
 * camera alle omslagen zien, dan de omslagen die het beeld zelf niet laat zien (V620, `vouwenAchter`).
 * (3) V623 (LO1): lukt (1) uit geen camera, dan nog eens, nu ook met de wanden van een open romp (een kwartslag gedraaid)
 * afgesneden: zij staan voor de lade onderin het middendeel van een ladetoren.
 * (4) O-097-1 (0.9.7, stap C1; V693, draait V406 om): de camera met zicht is een algemene regel. Buiten een helft van een toren
 * kiest een beeld dat BC2c niet haalt zelf de camera waarin het doel voor ten minste 60 % te zien is als de geest afdekt (zoals
 * `kiesZicht`, V312); er komt geen beeld bij en geen wand wordt afgesneden. Laat geen camera alle panelen zien (een band om twee
 * evenwijdige wanden), dan komt het eigen beeld van achter erbij (V620, `vouwenAchter`). Laat ook dat het doel niet zien (een
 * omslag onder de bodem), dan blijft het beeld zoals het was.
 * (5) HZ1 (0.9.7, stap C2; V773): een herziene kaart die geen modulaire doos is (`modulair` uit: de Bakkentoren): ook in een
 * helft kiest het beeld zelf de camera met zicht, als die zonder afsnijden alles laat zien; er komt geen beeld bij dat hetzelfde
 * nog eens toont. De modulaire toren houdt zijn beeld van achter (V614).
 * Een beeld dat de controles haalt, verandert niet (G22).
 */
function vangnetZicht(stap: string, beelden: Beeld[], modulair = true): Beeld[] {
  const samen = stap.startsWith("samen.");
  const helft = /^helft[A-Z]?\./.test(stap);
  const zicht = new Map<Beeld, number>();
  const meet = (b: Beeld) => {
    let z = zicht.get(b);
    if (z === undefined) zicht.set(b, (z = heeftActie(b) && b.soort !== "snijden" ? zichtGeestDekt(b) : 1));
    return z;
  };
  const opnieuw = (b: Beeld, k: Kijk, snij: boolean, gedraaid = false): Beeld => {
    const x: Beeld = { ...b, camera: k, delen: b.delen.map(({ vol, doorsnede: _d, ...d }) => ({ ...d, blok: heelBlok(d.blok, vol), geest: false })), papier: (heelPapier.get(b) ?? b.papier).map((p) => ({ ...p, geest: false })) };
    maakGeesten(x, 90, snij && !!b.inBak);
    if (snij) snijTotZicht(x, true, gedraaid);
    if (!x.snedeAls) snijPapierMee(x);
    volgBlok(x);
    return x;
  };
  const uit: Beeld[] = [];
  beelden.forEach((b, i) => {
    uit.push(b);
    if (b.vanAchter || (!samen && !b.delen.some((d) => d.geest || d.doorsnede)) || meet(b) >= 0.6) return;
    const goed = beelden.some((x, j) => j !== i && x.vanAchter && x.soort === b.soort && meet(x) >= 0.6);
    const volgende = beelden[i + 1];
    if (goed && (samen || (volgende?.vanAchter && volgende.soort === b.soort && meet(volgende) >= 0.6))) return;
    if (!goed && !samen) return;
    const anders = [TEGENOVER[b.camera]!, ...CAMERAS.filter((x) => x !== b.camera && x !== TEGENOVER[b.camera])];
    // (O-097-1, V693: buiten een helft alleen een andere camera: geen wand wordt afgesneden)
    const pogingen: [Kijk, boolean, boolean?][] = samen ? [...[b.camera, ...anders].map((k): [Kijk, boolean] => [k, true]), ...[b.camera, ...anders].map((k): [Kijk, boolean, boolean] => [k, true, true])] : [...anders.map((k): [Kijk, boolean] => [k, false]), ...(helft ? anders.map((k): [Kijk, boolean] => [k, true]) : [])];
    for (const [k, snij, gedraaid] of pogingen) {
      const x = opnieuw(b, k, snij, gedraaid);
      if (zichtGeestDekt(x) < 0.6) continue;
      // (O-097-1, V693: buiten een helft de camera met zicht in het beeld zelf; in een helft het eigen beeld van achter, V614)
      if (samen || !helft || (!modulair && !snij)) uit[uit.length - 1] = x;
      else uit.push({ ...x, vanAchter: true });
      return;
    }
    if (!samen) {
      const rest = vouwenAchter(b, opnieuw);
      if (rest) uit.push(rest);
    }
  });
  return uit;
}

/**
 * V620 (0.9.6, stap F), KH4: de omslagen op twee evenwijdige kanten (de driehoeken links en rechts van een helft) zijn vanuit
 * geen enkele camera samen te zien. Het eigen beeld van achter toont dan de omslagen die b niet laat zien, in dezelfde volgorde;
 * de omslagen die b wel laat zien, zijn daar al gevouwen. Alleen als b en dit beeld samen elke omslag voor ten minste 60 %
 * laten zien, en er in elk van de twee iets te vouwen is; anders komt er geen beeld bij.
 */
function vouwenAchter(b: Beeld, opnieuw: (b: Beeld, k: Kijk, snij: boolean) => Beeld): Beeld | undefined {
  const actie = b.papier.filter((p) => p.actie);
  if (b.soort !== "vouwen" || actie.length < 2 || !b.vouwen?.length || b.delen.some((d) => d.rol === "actie") || b.doel?.length) return undefined;
  // (het paneel in zijn stand voor de vouw is een contour (`:voor`): het dekt het paneel erna niet af)
  const vh = veelhoekenVan({ ...b, papier: b.papier.filter((p) => !p.id.endsWith(":voor")) }).map((v) => ({ ...v, geest: false }));
  const ziet = (p: BeeldPapier, k: Kijk) => zichtDeel(vh, (v) => v.id === `papier:${p.id}`, k, 360) >= 0.6;
  const over = actie.filter((p) => !ziet(p, b.camera));
  if (!over.length || over.length === actie.length) return undefined;
  const klaar = new Set(actie.filter((p) => !over.includes(p)).map((p) => p.id));
  const midden = (p: BeeldPapier): Vec3 => [0, 1, 2].map((i) => p.punten.reduce((s, q) => s + q[i]!, 0) / p.punten.length) as Vec3;
  // (een vouw hoort bij het paneel waarvan het midden het dichtst bij het midden van de vouw ligt)
  const van = (v: Vouw) => actie.map((p) => ({ p, d: Math.hypot(...midden(p).map((x, i) => x - v.paneel[i]!)) })).sort((x, y) => x.d - y.d)[0]!.p;
  const rest: Beeld = {
    ...b,
    papier: b.papier.filter((p) => !(p.id.endsWith(":voor") && klaar.has(p.id.slice(0, -5)))).map((p) => (klaar.has(p.id) ? { ...p, actie: false } : p)),
    vouwen: b.vouwen.filter((v) => !klaar.has(van(v).id)).map((v) => ({ ...v })),
  };
  // (HS28, BC40: in elk beeld lopen de nummers van 1 tot n, in dezelfde volgorde)
  rest.vouwen!.filter((v) => v.nummer !== undefined).sort((x, y) => x.nummer! - y.nummer!).forEach((v, i) => (v.nummer = i + 1));
  for (const k of [TEGENOVER[b.camera]!, ...CAMERAS.filter((x) => x !== b.camera && x !== TEGENOVER[b.camera])]) {
    if (!over.every((p) => ziet(p, k))) continue;
    const x = opnieuw(rest, k, false);
    if (zichtGeestDekt(x) >= 0.6) return { ...x, vanAchter: true };
  }
  return undefined;
}

/**
 * V614 (0.9.6, stap F), BR4, BC31: een plat vel met lijm ligt op de tafel naast het werkstuk. Is het deel waar het werkstuk
 * op staat een geest (een hoge scharniersteun onder een klep: 220 bij 8 lades), dan zweeft het werkstuk boven het vel: dat
 * deel wordt weer dicht. Ligt het vel al gelijk met het laagste dichte deel, dan verandert er niets.
 */
function voetDicht(b: Beeld): void {
  if (b.soort !== "lijmen" || b.vanAchter) return;
  const ys = b.papier.filter((p) => p.actie && p.lijm && !p.geest).flatMap((p) => p.punten.map((q) => q[1]));
  if (!ys.length || Math.max(...ys) - Math.min(...ys) > 0.5) return;
  const laag = (d: Beeld["delen"][number]) => Math.min(...hoekenVan(d.vol ?? d.blok).map((q) => q[1]));
  const karton = b.delen.filter((d) => d.blok.materiaal === "karton");
  const y = Math.min(...ys);
  // (is al het karton een geest, dan meet BC31 niet: dat beeld verandert niet, G22)
  if (!karton.some((d) => d.geest) || !karton.some((d) => !d.geest) || Math.min(...karton.filter((d) => !d.geest).map(laag)) - y <= 6) return;
  for (const d of karton) if (d.geest && laag(d) - y <= 6) d.geest = false;
}

/**
 * BC31 (0.9.7, na STOP 3, het samenvoegen; V398, V999): een plaat met een vrij gat bestaat uit stukken (`stuk`). Is bijna de hele plaat een
 * geest, dan ook haar laatste smalle stukjes: anders leek de plaat op zo'n randje van een halve millimeter te staan.
 */
function stukVolgtPlaat(b: Beeld): void {
  const platen = new Map<string, Beeld["delen"]>();
  for (const d of b.delen) if (d.blok.stuk && d.blok.materiaal === "karton" && d.rol !== "actie") platen.set(d.blok.stuk, [...(platen.get(d.blok.stuk) ?? []), d]);
  const maat = (delen: Beeld["delen"]) => delen.reduce((n, { blok: z }) => n + [0, 1, 2].reduce((m, i) => m * (z.max[i]! - z.min[i]!), 1), 0);
  for (const delen of platen.values()) {
    const dicht = delen.filter((d) => !d.geest);
    if (dicht.length && dicht.length < delen.length && maat(dicht) < 0.1 * maat(delen)) for (const d of dicht) d.geest = true;
  }
}

/**
 * O-096-53 (0.9.7, stap C1; V680), BC31, zoals V614: een beeld met `voetVast` (de strook om een lade met een halve maan in een
 * doos met één romp). Ligt de handeling onder of achter de lade, dan worden bijna al haar platen een geest; blijft alleen een
 * plaat op haar rand dicht (minder dan 100 mm² op de tafel, de grens van BC31), dan lijkt de lade op die rand te staan. De
 * plaat op de tafel die het doel het minst bedekt, wordt weer dicht, als het doel dan nog voor 60 % te zien is (KH4); anders
 * verandert er niets.
 */
function voetOpVlak(b: Beeld): void {
  if (b.vanAchter || !heeftActie(b)) return;
  const karton = b.delen.filter((d) => d.blok.materiaal === "karton" && d.rol !== "actie");
  if (!karton.some((d) => d.geest) || !karton.some((d) => !d.geest)) return;
  const laag = (d: Beeld["delen"][number]) => Math.min(...hoekenVan(d.vol ?? d.blok).map((q) => q[1]));
  const tafel = Math.min(...karton.map(laag));
  // (het vlak waarop het dichte karton staat: de omhullende rechthoek van zijn laagste punten, ± 0,5 mm)
  const voet = (delen: typeof karton): number => {
    const ps = delen.flatMap((d) => hoekenVan(d.vol ?? d.blok)).filter((q) => q[1] < tafel + 0.5);
    if (!ps.length) return 0;
    const [xs, zs] = [ps.map((q) => q[0]), ps.map((q) => q[2])];
    return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...zs) - Math.min(...zs));
  };
  if (voet(karton.filter((d) => !d.geest)) >= 100) return;
  const zicht = () => zichtDeel(veelhoekenVan(b), doelVan(b), b.camera);
  let beste: { d: Beeld["delen"][number]; zicht: number } | undefined;
  for (const d of karton) {
    if (!d.geest || d.doorsnede || laag(d) > tafel + 0.5) continue;
    d.geest = false;
    const z = voet(karton.filter((x) => !x.geest)) >= 100 ? zicht() : 0;
    d.geest = true;
    if (z >= 0.6 && (!beste || z > beste.zicht + 1e-9)) beste = { d, zicht: z };
  }
  if (beste) beste.d.geest = false;
}

/**
 * KH1–KH5, SH1–SH3 op een heel beeldmodel: per groep één camera (een samenvoeging: de camera van haar gastheer, als
 * die een eigen groep heeft), geesten, een beeld van achter waar nodig, één schaal per groep en een loep.
 */
export function pasCameraToe(m: Beeldmodel): void {
  const groepen = new Map<string, Beeld[]>();
  // O-096-52 (0.9.7, V675): een beeld met `buitenGroep` kiest zijn eigen zicht en telt niet mee voor de camera van de groep
  for (const s of m.stappen) for (const b of s.beelden) if (!b.buitenGroep && !b.kantel?.rechtop) groepen.set(b.groep, [...(groepen.get(b.groep) ?? []), b]);
  // O-096-79 (V903): "Zet … weer rechtop" toont het deel liggend; het volgt de camera van de groep en telt niet mee voor de keuze
  const camera = new Map<string, Kijk>();
  for (const [g, beelden] of groepen) if (!g.startsWith("samen.")) camera.set(g, kiesCamera(beelden));
  for (const [g, beelden] of groepen) if (g.startsWith("samen.")) camera.set(g, kiesCamera(beelden));
  // KH3, KH5, KH4
  for (const s of m.stappen) {
    const nieuw: Beeld[] = [];
    for (const b of s.beelden) {
      b.camera = camera.get(b.groep) ?? "boven-voor-rechts";
      // V43, D-3: de camera kijkt tegen de binnenkant van de wand van een richel aan
      if (b.kijkOp) b.camera = kijkNaar(b.camera, b.kijkOp);
      // KH4b (plan 0.8.1, P6, O15): een handeling aan de binnenkant: is het actiedeel in de camera van de groep geen
      // 60 % te zien, dan de tegenovergestelde camera, of de camera waarin het zonder geest het best te zien is
      // H27, MR20 (bouwplan 0.8.5, BC2b): binnen in een bak (`inBak`) telt wat te zien is ná het afsnijden van de wanden
      // die het doel bedekken: in een smalle, diepe bak is zonder afsnijden in geen enkele camera iets te zien
      // SD13 (bouwplan 0.8.8): de veelhoeken van b één keer (b verandert niet zolang `meet` wordt gebruikt)
      let vhB: Veelhoek[] | undefined;
      const meet = (k: Kijk) => (b.inBak ? zichtNaSnijden(b, k) : zichtDeel((vhB ??= veelhoekenVan(b)), doelVan(b), k));
      let v94 = false;
      if (b.vanBinnen && heeftActie(b) && meet(b.camera) < 0.6) {
        const groep = b.camera;
        let beste: { k: Kijk; zicht: number } | undefined;
        for (const k of [TEGENOVER[groep]!, ...CAMERAS.filter((x) => x !== groep && x !== TEGENOVER[groep]), groep]) {
          const z = meet(k);
          if (!beste || z > beste.zicht + 0.05) beste = { k, zicht: z };
          if (z >= 0.6) break;
        }
        b.camera = beste!.k;
        // V94 (stap M, MT12): haalt geen camera 60 % als de geest afdekt (BC2b: een smalle, hoge lade, waarvan de
        // zijwand de binnenkant van het front afdekt), dan worden de wanden die het doel bedekken laag afgesneden, zoals
        // binnen in een bak (MR20); alleen deze beelden veranderen
        const bc2b = (k: Kijk) => {
          const kopie: Beeld = { ...b, camera: k, delen: b.delen.map((d) => ({ ...d })), papier: zonderRest(b) };
          maakGeesten(kopie, 90);
          const doel = doelVan(kopie);
          return zichtDeel(veelhoekenVan(kopie).map((v) => (doel(v) ? v : { ...v, geest: false })), doel, k);
        };
        // (alleen het lusje van een lade, niet dat van een sluiting: de oudere referenties blijven gelijk, G1)
        const ladeLusje = /^lade\d*$/.test(b.groep) && b.actieNaam?.sleutel === "rolkort.lusje";
        if (ladeLusje && !b.inBak && !CAMERAS.some((k) => bc2b(k) >= 0.6)) {
          b.inBak = true;
          v94 = true;
          let snij: { k: Kijk; zicht: number } | undefined;
          for (const k of [b.camera, ...CAMERAS.filter((x) => x !== b.camera)]) {
            const z = zichtNaSnijden(b, k);
            if (!snij || z > snij.zicht + 0.05) snij = { k, zicht: z };
            if (z >= 0.6) break;
          }
          b.camera = snij!.k;
        }
      }
      // KH5a: binnen bekleden (de stap van een binnenvlak): doorsnede in plaats van geest
      const binnen = /:[^:]*binnen/.test(s.id);
      // V274 (bouwplan 0.9, MT53): een klep aandrukken (`kiesCamera`): het zicht zoals BC2b het meet (de geest dekt af),
      // na het afsnijden van de wanden. Onder 60 % in de camera van de groep: de eerste camera die 60 % haalt (eerst
      // de tegenovergestelde), anders de beste. Een beeld dat 60 % haalt, verandert niet.
      // V312: ook `kiesZicht` (bak passen, dek plaatsen); die vlag gaat daarna weg (niet in het beeldmodel, DI6)
      const kies = b.kiesCamera || b.kiesZicht;
      delete b.kiesZicht;
      delete b.buitenGroep;
      const raster = b.fijnZicht ? 360 : 90;
      delete b.fijnZicht;
      // V881: het beeld met zijn geesten in deze camera, zoals `alsGeestAfdekt` het al rekende (dan niet nog een keer)
      let klaar: Beeld | undefined;
      if (kies && heeftActie(b)) {
        const alsGeestAfdekt = (k: Kijk) => {
          const kopie: Beeld = { ...b, camera: k, delen: b.delen.map((d) => ({ ...d })), papier: zonderRest(b) };
          maakGeesten(kopie, raster, binnen || !!b.inBak);
          if (k === b.camera && kopie.papier.length === b.papier.length) klaar = kopie;
          const doel = doelVan(kopie);
          return zichtDeel(veelhoekenVan(kopie).map((v) => (doel(v) ? v : { ...v, geest: false })), doel, k);
        };
        const nu = alsGeestAfdekt(b.camera);
        if (nu < 0.6) {
          let beste = { k: b.camera, zicht: nu };
          for (const k of [TEGENOVER[b.camera]!, ...CAMERAS.filter((x) => x !== b.camera && x !== TEGENOVER[b.camera])]) {
            const z = alsGeestAfdekt(k);
            if (z > beste.zicht + 0.05) beste = { k, zicht: z };
            if (z >= 0.6) break;
          }
          if (beste.k !== b.camera) klaar = undefined;
          b.camera = beste.k;
        }
      }
      if (klaar) {
        // `maakGeesten` verandert alleen de delen en het papier zelf (geest, snede), niet hun aantal of volgorde
        const { delen, papier } = klaar;
        b.delen.forEach((d, i) => Object.assign(d, delen[i]!));
        b.papier.forEach((p, i) => Object.assign(p, papier[i]!));
      } else maakGeesten(b, raster, binnen || !!b.inBak);
      stukVolgtPlaat(b);
      if (m.template === "modulair") voetDicht(b);
      // O-096-53 (V680), BC31: de lade blijft in het beeld op een vlak staan
      if (b.voetVast) voetOpVlak(b);
      delete b.voetVast;
      if (b.snijTotZicht) snijTotZicht(b, false, b.snijTotZicht === "gedraaid");
      delete b.snijTotZicht;
      if (b.elkDeelInZicht) snijPerDeel(b);
      delete b.elkDeelInZicht;
      // KH5a, V94, PH-095-17 (0.9.7, stap C1; V742; `herzien`): het papier op een laag afgesneden wand gaat altijd mee met de
      // snede; het bleef als een doorzichtige strook in de lucht hangen (met `snedeAls`: in `neemSnedeOver`)
      if (v94 || (HERZIEN.includes(m.template) && !b.snedeAls)) snijPapierMee(b);
      const heel = HERZIEN.includes(m.template) ? heelPapier.get(b) : undefined;
      // KH5a: haalt het beeld met de doorsnede geen 60 %, dan zijn de afgesneden stukken ook doorzichtig
      if (heeftActie(b) && b.delen.some((d) => d.doorsnede) && zichtDeel(veelhoekenVan(b), doelVan(b), b.camera) < 0.6) for (const d of b.delen) if (d.doorsnede) d.geest = true;
      // HT1 (bouwplan 0.9, ronde 0.9.0; V244, V275): een plaat met een gat onder een vel is één vlak. Hier, vóór het
      // zicht wordt gemeten: door het gat is niets te zien (het vel ligt erover), dus telt de plaat als dicht (KH4).
      // (V742: met het hele papier van de wanden die in dit beeld afgesneden zijn; van achter staan zij heel)
      // (het beeld van de andere kant begint bij de plaat mét het gat: daar ligt het vel niet tussen de kijker en de plaat)
      const metGat: Beeld = { ...b, papier: (heel ?? b.papier).map((p) => ({ ...p })) };
      // (eerst volgt elk paneel zijn stuk, O7: een omslag op een stuk dat geen geest is, blijft te zien)
      volgBlok(b);
      if (HERZIEN.includes(m.template)) plaatOnderVel(b);
      // V785 (O-096-73): is de scharniersteun alleen niet te zien (de klep ligt ervoor), dan is de klep weer mee actiedeel
      if (b.actieTerug?.length && zichtDeel(veelhoekenVan(b).map((v) => (doelVan(b)(v) ? v : { ...v, geest: false })), doelVan(b), b.camera) < 0.6) for (const d of b.delen) if (b.actieTerug.includes(d.blok.id)) Object.assign(d, { rol: "actie", geest: false });
      delete b.actieTerug;
      nieuw.push(b);
      // (hetzelfde raster als BC2: een dunne strook valt anders tussen de punten)
      // LC8 (bouwplan 0.8.6): bij `zonderGeest` telt het zicht als de geest afdekt (zoals BC2b)
      const zicht = (x: Beeld) => zichtDeel(x.zonderGeest ? veelhoekenVan(x).map((v) => (doelVan(x)(v) ? v : { ...v, geest: false })) : veelhoekenVan(x), doelVan(x), x.camera);
      // SD13 (bouwplan 0.8.8): het zicht van b één keer (was twee keer: in de test en als `nu`)
      const nu = heeftActie(b) ? zicht(b) : 1;
      if (heeftActie(b) && nu < 0.6) {
        // KH4: eerst de tegenovergestelde camera; is het doel daar ook niet goed te zien (een strook op een achterrand,
        // D2), dan de camera waarin het doel het best te zien is
        const opties = [TEGENOVER[b.camera]!, ...CAMERAS.filter((x) => x !== b.camera && x !== TEGENOVER[b.camera])];
        let beste: { achter: Beeld; zicht: number } | undefined;
        for (const k of opties) {
          const achter: Beeld = { ...metGat, camera: k, vanAchter: true, delen: metGat.delen.map(({ vol, doorsnede: _d, ...d }) => ({ ...d, blok: heelBlok(d.blok, vol), geest: false })), papier: metGat.papier.map((p) => ({ ...p, geest: false })) };
          maakGeesten(achter); // KH4: van achter met geesten (zoals vóór KH5a)
          if (HERZIEN.includes(m.template)) plaatOnderVel(achter);
          const z = zicht(achter);
          if (!beste || z > beste.zicht + 0.05) beste = { achter, zicht: z };
          if (z >= 0.6) break;
        }
        // V430 (ronde 0.9.3, versie 0.9.4, stap G; O-094-9): haalt ook geen beeld van achter 60 % (BC2 zou rood zijn), dan
        // eerst het papier van deze stap dat al op een wand ligt die een geest is: het volgt die wand (O7; de wanden van een
        // omgekeerde deksel hebben een vorm, de doos van de wand telt). Daarna het deel dat het doel het meest bedekt, één
        // voor één een geest (KH5, ook onder 15 %: de rand van een acrylspiegel over het binnenvel), ten hoogste vier.
        // Haalt het beeld zo 60 %, dan komt er geen beeld van achter; anders blijft alles zoals het was. Een beeld dat 60 %
        // haalt (of een beeld van achter dat 60 % haalt) verandert niet.
        // (alleen de herziene templates, G1: de oude kaarten houden hun beelden en hun referenties)
        if (!(beste && beste.zicht >= 0.6) && HERZIEN.includes(m.template) && geestTotZicht(b, zicht)) continue;
        if (beste && beste.zicht > nu) nieuw.push(beste.achter);
      }
    }
    // V614 (0.9.6, stap F): het vangnet voor BC2b en BC2c (de modulaire doos; sinds stap C2 van 0.9.7 elke template in de
    // lijst HERZIEN: HZ1, V656, antwoord 3a)
    // O-097-1 (0.9.7, stap C1; V693): voor BC2c in elke stap, niet alleen in een helft van een toren (de camera met zicht)
    // (0.9.7, stap C2, antwoord 3a: voor elke herziene template)
    if (HERZIEN.includes(m.template)) {
      const na = vangnetZicht(s.id, nieuw, m.template === "modulair");
      nieuw.splice(0, nieuw.length, ...na);
    }
    neemSnedeOver(nieuw, HERZIEN.includes(m.template));
    nieuw.forEach((b, i) => {
      kiesZijde(b);
      b.letter = letterVan(i);
      b.id = `${s.nummer}${b.letter}`;
    });
    s.beelden = nieuw;
  }
  // SH1a (STOP 1): één schaal per stap: de grootste die elk beeld van de stap in zijn kader laat passen (LY3, LY5a),
  // rond (SH4). Zo vult elk beeld zijn kader zo goed als de stap toelaat.
  // SH1a, SH1b, LY3a: per pagina het raster dat bij de beelden past; één schaal per stap (de beelden met een eigen
  // schaal tellen niet mee en krijgen hun eigen schaal)
  // LY3b (plan 0.8.1, P5, V8): één raster per stap, voor elke pagina van de stap
  for (const s of m.stappen) {
    const pas = new Map<Beeld, number>();
    // O-096-79 (V903): de stand na het kantelen telt niet mee voor het raster en de schaal van de stap: zij zou de andere beelden
    // kleiner maken. Past zij niet met die schaal, dan krijgt dat ene beeld zijn eigen schaal (hieronder)
    const maten = new Map(s.beelden.map((b) => [b, maatOpPapier(b.kantel ? { ...b, kantel: undefined } : b)] as const));
    // (de beelden met een eigen schaal bepalen het raster niet, tenzij er geen andere zijn)
    const gewone = s.beelden.filter((b) => !b.eigenSchaal);
    const r = stapRaster((gewone.length ? gewone : s.beelden).map((b) => maten.get(b)!), s.beelden.length, !nodigLeeg(s.nodig));
    const g = tekenGebied({ x: 0, y: 0, b: r.b, h: r.h });
    for (const b of s.beelden) {
      b.raster = r;
      pas.set(b, Math.min(g.b / Math.max(maten.get(b)!.w, 1e-6), g.h / Math.max(maten.get(b)!.h, 1e-6)));
    }
    const gewoon = s.beelden.filter((b) => !b.eigenSchaal).map((b) => pas.get(b)!);
    const fit = gewoon.length ? Math.min(...gewoon) : Infinity;
    for (const b of s.beelden) {
      b.schaal = rondeSchaal(b.eigenSchaal || !Number.isFinite(fit) ? pas.get(b)! : fit);
      // SH1c (besluit gebruiker, 3 dec 2026; BC33): een beeld dat met de schaal van de stap minder dan 40 % van de
      // breedte en van de hoogte van zijn tekengebied vult, krijgt een eigen, grotere schaal ("Schaal 1:n" in het beeld)
      const mp = maten.get(b)!;
      if (!b.eigenSchaal && Math.max((mp.w * b.schaal) / g.b, (mp.h * b.schaal) / g.h) < VUL_MIN) {
        b.eigenSchaal = true;
        b.schaal = rondeSchaal(pas.get(b)!);
      }
      if (b.kantel) {
        const heel = maatOpPapier(b);
        const past = rondeSchaal(Math.min(g.b / Math.max(heel.w, 1e-6), g.h / Math.max(heel.h, 1e-6)));
        if (past < b.schaal) Object.assign(b, { eigenSchaal: true, schaal: past });
      }
    }
  }
  // SH3g (plan 0.8.1, P7, blinde lezer): hangt het actiedeel boven zijn plaats en ligt elke aanslagmaat erachter, dan
  // staan de maten die in het volgende beeld (aandrukken, het deel op zijn plaats) te zien zijn, in dat beeld. De zin
  // van dat beeld noemt de maten (TS3): "Druk … aan en meet na: 20 mm."
  for (const s of m.stappen) {
    s.beelden.forEach((b, i) => {
      const nxt = s.beelden[i + 1];
      const vrij = b.maten.filter((x) => x.waarde > 0 && !x.tegen);
      if (!b.beweging || !vrij.length || !nxt || nxt.zin.sleutel !== "beeld.aandrukken" || nxt.maten.length) return;
      // V916 (0.9.7, stap G): de punt van een driehoek op zijn plaats: die maat staat altijd in het volgende beeld
      if (vrij.some((x) => !x.inVolgende && !maatBedekt(b, x))) return;
      const mee = vrij.map(({ inVolgende, ...x }) => ({ ...x, ...inVolgende })).filter((x) => !maatBedekt(nxt, x));
      if (!mee.length) return;
      if (!mee.some((x) => x.hoofd)) mee[0]!.hoofd = true;
      nxt.maten.push(...mee);
      b.maten = b.maten.filter((x) => !vrij.includes(x));
      const getal = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");
      // (G2-4, V949: de punt van een driehoek: de zin noemt ook de rand)
      nxt.zin = { ...nxt.zin, sleutel: mee.every((x) => x.naam === "voor") && vrij.every((x) => x.inVolgende) ? "beeld.aandrukkenMeetVoor" : "beeld.aandrukkenMeet", waarden: { ...nxt.zin.waarden, maten: [...new Set(mee.map((x) => getal(x.waarde) + " mm"))].join(", ") } };
      if (!nxt.symbolen.some((x) => x.soort === "meetNa")) nxt.symbolen.push({ soort: "meetNa" });
    });
  }
  // O-095-14 (0.9.7, stap C1; V739; H25.2.3, H6: "de verwachte maat met het icoon"): het teken "meet na" staat alleen in een
  // beeld met een maat; "Schuif de lade helemaal in" heeft er geen
  for (const s of m.stappen) for (const b of s.beelden) if (!b.maten.length) b.symbolen = b.symbolen.filter((x) => x.soort !== "meetNa");
  // HT1 (bouwplan 0.9, ronde 0.9.0; G22: alleen de kaarten met `herzien`): een plaat met een gat onder een vel dat
  // nog niet is ingesneden, is één vlak
  if (HERZIEN.includes(m.template)) for (const s of m.stappen) for (const b of s.beelden) plaatOnderVel(b);
  // SH3: loep bij een actiedeel of een hoofdmaat < 8 mm op papier
  for (const s of m.stappen) for (const b of s.beelden) {
    kiesMaten(b);
    zetLoep(b);
  }
  // HT2 b (bouwplan 0.9, ronde 0.9.0; G22: alleen de kaarten met `herzien`): de stip in de loep is ten minste 3 mm
  if (HERZIEN.includes(m.template)) for (const s of m.stappen) for (const b of s.beelden) groteStip(b);
}

/** HT2 b (V245): de stip op een magneet is in de loep ten minste zoveel mm op het papier (was 2, HS24: `STIP_LOEP`). */
export const STIP_LOEP_090 = 3;

/**
 * HT2 b: is de stip (Ø 3) in de loep op schaal kleiner dan 3 mm, dan tekent de app haar 3 mm groot: het blok van de
 * stip wordt om zijn midden vergroot. De vergroting van de loep verandert niet (V245).
 */
export function groteStip(b: Beeld): void {
  const l = b.loep;
  const s = b.schaal;
  if (!l || !s) return;
  b.delen = b.delen.map((d) => {
    const pr = d.blok.prisma;
    if (d.blok.code !== "stip" || d.geest || !pr) return d;
    const c = [0, 1, 2].map((i) => (d.blok.min[i]! + d.blok.max[i]!) / 2);
    if (Math.hypot(c[0]! - l.midden[0], c[1]! - l.midden[1], c[2]! - l.midden[2]) > l.straal) return d;
    const breed = Math.max(...[0, 1, 2].map((i) => d.blok.max[i]! - d.blok.min[i]!));
    const f = STIP_LOEP_090 / Math.max(breed * s * l.vergroting, 1e-6);
    if (f <= 1 + 1e-9) return d;
    const xs = pr.punten.map((q) => q[0]);
    const ys = pr.punten.map((q) => q[1]);
    const [mx, my] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    const punten = pr.punten.map((q) => [mx + (q[0] - mx) * f, my + (q[1] - my) * f] as [number, number]);
    const [u, v] = vlakAssen(pr.as);
    const min = [...d.blok.min] as Vec3;
    const max = [...d.blok.max] as Vec3;
    min[u] = Math.min(...punten.map((q) => q[0]));
    max[u] = Math.max(...punten.map((q) => q[0]));
    min[v] = Math.min(...punten.map((q) => q[1]));
    max[v] = Math.max(...punten.map((q) => q[1]));
    return { ...d, blok: { ...d.blok, min, max, prisma: { ...pr, punten } } };
  });
}

/** SH3b: de maten die via gedeelde eindpunten aan `hoofd` vastzitten (een maatketting), met `hoofd`. */
function kettingVan(maten: BeeldMaat[], hoofd: BeeldMaat): BeeldMaat[] {
  const gelijk = (a: Vec3, c: Vec3) => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]) < 0.01;
  const uit = [hoofd];
  for (let n = true; n; ) {
    n = false;
    for (const m of maten) {
      if (uit.includes(m) || m.tegen) continue;
      if (uit.some((x) => [x.van, x.naar].some((p) => gelijk(p, m.van) || gelijk(p, m.naar)))) {
        uit.push(m);
        n = true;
      }
    }
  }
  return uit;
}

/** De afstand op papier (mm in de wereld) van punt c tot een veelhoek (0 als c erin ligt). */
export function afstandTotVeelhoek(c: { x: number; y: number }, p: { x: number; y: number }[]): number {
  let binnen = false;
  let d = Infinity;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[i]!;
    const e = p[j]!;
    if (a.y > c.y !== e.y > c.y && c.x < ((e.x - a.x) * (c.y - a.y)) / (e.y - a.y) + a.x) binnen = !binnen;
    const l2 = (e.x - a.x) ** 2 + (e.y - a.y) ** 2;
    const t = l2 ? Math.max(0, Math.min(1, ((c.x - a.x) * (e.x - a.x) + (c.y - a.y) * (e.y - a.y)) / l2)) : 0;
    d = Math.min(d, Math.hypot(c.x - a.x - t * (e.x - a.x), c.y - a.y - t * (e.y - a.y)));
  }
  return binnen ? 0 : d;
}

/** SH3c: wat in de loep past: de doorsnede van de loep min 4 mm (26 mm op papier). */
export const LOEP_RUIMTE = 2 * LOEP_STRAAL - 4;
/** SH3e: de grootste vergroting van de loep. */
export const LOEP_MAX = 20;
/** SH3e: een actiedeel zonder maat krijgt alleen een loep als het op 2:1 helemaal in de loep past (lange zijde op papier). */
export const LOEP_DEEL = LOEP_RUIMTE / 2;

/**
 * SH3, SH3e (besluit gebruiker, 3 dec 2026; O10 "rand tot rand"): de loep op het actiedeel of de hoofdmaat. De
 * vergroting is het kleinste hele getal (2 … 20) waarbij het detail 8 mm op papier is; het hele detail (het
 * actiedeel, de maatketting) past in de loep.
 */
/** SH3f: ligt het midden van de maat achter een dekkend vlak (van de kijker gezien)? */
export function maatBedekt(b: Beeld, mt: BeeldMaat): boolean {
  const m = KIJK_MAT[b.camera];
  const p = matPunt(m, [(mt.van[0] + mt.naar[0]) / 2, (mt.van[1] + mt.naar[1]) / 2, (mt.van[2] + mt.naar[2]) / 2]);
  const c = projecteer(p);
  const d = p[0] + p[1] + p[2];
  for (const v0 of veelhoekenVan(b)) {
    if (v0.geest) continue;
    const v = inCamera(v0, b.camera);
    if (!zichtbaarVanKijker(v)) continue;
    const q = v.punten.map(projecteer);
    let in_ = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i]!;
      const e = q[j]!;
      if (a.y > c.y !== e.y > c.y && c.x < ((e.x - a.x) * (c.y - a.y)) / (e.y - a.y) + a.x) in_ = !in_;
    }
    // (een dunne laag op het vlak van de maat, een strook linnen of een vel, bedekt de maat niet: 3 mm)
    if (in_ && diepteFunctie(v)(c.x, c.y) > d + 3) return true;
  }
  return false;
}

/** V925 (SH3f): de set maten uit `kiesMaten` het dichtst bij de lezer waarvan geen maat achter een deel ligt; anders de dichtste. */
function kiesMaten(b: Beeld): void {
  if (!b.kiesMaten?.length) return void delete b.kiesMaten;
  const diepte = (set: BeeldMaat[]) => Math.max(...set.map((x) => matPunt(KIJK_MAT[b.camera], x.naar).reduce((n, v) => n + v, 0)));
  const sets = [...b.kiesMaten].sort((x, y) => diepte(y) - diepte(x));
  b.maten.push(...(sets.find((set) => !set.some((x) => maatBedekt(b, x))) ?? sets[0]!));
  delete b.kiesMaten;
}

/** V624: het cirkeltje van de inzet "doorsnede" is 1/6 van de cirkel (15 ÷ 6 = 2,5 mm). */
const SNEDE_VERGROTING = 6;

export function zetLoep(b: Beeld): void {
  const diep = (p: Vec3) => { const q = matPunt(KIJK_MAT[b.camera], p); return q[0] + q[1] + q[2]; };
  // V916 (0.9.7, stap G; HS23): een maat met meer mogelijke plaatsen staat waar de lezer beide einden ziet
  b.maten = b.maten.map((x) => {
    if (!x.einden) return x;
    const { einden, ...maat } = x;
    const prijs = (e: (typeof einden)[number]) => (e.normaal && diep(e.normaal) - diep([0, 0, 0]) < 1e-6 ? 1 : 0) + [e.van, e.naar, e].filter((q) => maatBedekt(b, { ...maat, ...("van" in q ? q : { van: q, naar: q }) })).length;
    const beste = [...einden].sort((p, q) => prijs(p) - prijs(q) || diep(q.van) - diep(p.van))[0]!;
    return { ...maat, van: beste.van, naar: beste.naar };
  });
  bepaalLoep(b);
  // V915 (0.9.7, stap G; SH3b, V636 (2)): de tweede aanslagmaat uit de zin (de buitenrand van een plaat) staat niet in de loep en
  // is op papier korter dan 8 mm: zij krijgt `toon`, aan het eind dat het dichtst bij de lezer ligt
  const s = b.schaal ?? 1;
  b.maten = b.maten.map((x) => {
    if (!x.buitenLoep && !x.inVolgende && !x.blijftHoofd) return x;
    const { buitenLoep = [], inVolgende: _i, blijftHoofd: _h, ...maat } = x;
    void _i, _h;
    const l = b.loep;
    if (!l || !buitenLoep.length || x.waarde * s >= 8 || [x.van, x.naar].every((p) => Math.hypot(p[0] - l.midden[0], p[1] - l.midden[1], p[2] - l.midden[2]) <= l.straal * 1.05)) return maat;
    return { ...maat, ...[...buitenLoep].sort((p, q) => diep(q.van) - diep(p.van))[0]!, toon: true };
  });
}

function bepaalLoep(b: Beeld): void {
  const diep = (p: Vec3) => { const q = matPunt(KIJK_MAT[b.camera], p); return q[0] + q[1] + q[2]; };
  const s = b.schaal ?? 1;
  // V637 (1) (0.9.6, stap G, tweede lezing van de blinde lezer, G-10): dit beeld wil geen loep (het bord van een etiketvak
  // dat voor de wand hangt: de loep toonde het bord groter, zonder maat, en bedekte de hoek waar de maat begint)
  // BC7, SH3e gaat voor: is het bord op papier een klein detail (korte zijde < 8 mm en het hele deel past in de loep) of
  // is de hoofdmaat op papier korter dan 8 mm, dan houdt het beeld zijn loep en vervalt de vlag (de maten met `toon`
  // staan dan ook in het beeld zelf, V636 (2))
  if (b.zonderLoep) {
    const pts = veelhoekenVan(b).filter((v) => v.actie).map((v) => inCamera(v, b.camera)).flatMap((v) => v.punten.map(projecteer));
    const zijde = [Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x)), Math.max(...pts.map((p) => p.y)) - Math.min(...pts.map((p) => p.y))];
    const kleinDeel = pts.length > 0 && Math.min(...zijde) * s < 8 && Math.max(...zijde) * s <= LOEP_DEEL;
    const hoofdmaat = b.maten.find((x) => x.hoofd);
    const kleineMaat = hoofdmaat !== undefined && hoofdmaat.waarde > 0 && hoofdmaat.waarde * s < 8;
    if (!kleinDeel && !kleineMaat) return;
    delete b.zonderLoep;
  }
  // H27.31, ZN4, V624 (0.9.6): de inzet "doorsnede" staat in de cirkel van de loep. Het cirkeltje (straal 2,5 mm op papier)
  // staat op het actiedeel dat op papier het meest rechts ligt: daar staat de cirkel, zo kruist de lijn het minst.
  if (b.inzet === "doorsnede") {
    const m = KIJK_MAT[b.camera];
    const mid = b.delen.filter((d) => d.rol === "actie").map((d) => [0, 1, 2].map((i) => (d.blok.min[i]! + d.blok.max[i]!) / 2) as Vec3);
    const rechts = mid.sort((p, q) => projecteer(matPunt(m, q)).x - projecteer(matPunt(m, p)).x)[0];
    if (rechts) b.loep = { midden: rechts, straal: LOEP_STRAAL / (SNEDE_VERGROTING * s), vergroting: SNEDE_VERGROTING };
    return;
  }
  // W10 (STOP 2): zonder hoofdmaat telt de kleinste maat (de hoekstrook van de bakkentoren: 8,1 en 8,1)
  let hoofd = b.maten.find((x) => x.hoofd && x.waarde > 0) ?? [...b.maten].filter((x) => x.waarde > 0 && !x.tegen).sort((p, q) => p.waarde - q.waarde)[0];
  // SH3f (plan 0.8.1, P7, blinde lezer): ligt de hoofdmaat achter een deel (de aanslag "voor" achter de bak die boven
  // zijn plaats hangt), dan staat de loep op een andere kleine maat die wel te zien is; die wordt de hoofdmaat
  if (hoofd && maatBedekt(b, hoofd)) {
    // G2-5 (V948): de spleet van de kast blijft in de loep, bij het eind van het deel waar de lezer haar ziet
    const vrij = hoofd.blijftHoofd ? [...(hoofd.buitenLoep ?? [])].filter((e) => !maatBedekt(b, { ...hoofd!, ...e })).sort((p, q) => diep(q.van) - diep(p.van))[0] : undefined;
    if (vrij) Object.assign(hoofd, vrij);
    const ander = vrij ? undefined : b.maten.find((x) => x !== hoofd && x.waarde > 0 && !x.tegen && x.waarde * s < 8 && !maatBedekt(b, x));
    if (ander) {
      delete hoofd.hoofd;
      ander.hoofd = true;
      hoofd = ander;
    }
  }
  const vh = veelhoekenVan(b).filter((v) => v.actie).map((v) => inCamera(v, b.camera));
  let klein: number | undefined;
  let midden: Vec3 | undefined;
  let aangewezen = false;
  // wat in de loep moet passen (wereld): de lange zijde van het actiedeel of de maatketting
  let lang = 0;
  let grens = LOEP_MAX;
  if (vh.length) {
    const wereld = veelhoekenVan(b).filter((v) => v.actie);
    const zwaartepunt = (w: Vec3[]) => w.reduce<Vec3>((a, p) => [a[0] + p[0] / w.length, a[1] + p[1] / w.length, a[2] + p[2] / w.length], [0, 0, 0]);
    // SH3e (was BB7: lange zijde < 30 mm): een klein detail: korte zijde < 8 mm op papier, en het hele actiedeel past
    // op 2:1 in de loep (lange zijde ≤ 13 mm). Een groter deel vult de loep met één kleur: geen loep.
    const proef = (deel?: string): boolean => {
      const kies = vh.filter((v) => !deel || v.deel === deel);
      const pts = kies.flatMap((v) => v.punten.map(projecteer));
      const w = Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x));
      const h = Math.max(...pts.map((p) => p.y)) - Math.min(...pts.map((p) => p.y));
      if (!(Math.min(w, h) * s < 8 && Math.max(w, h) * s <= LOEP_DEEL)) return false;
      klein = Math.min(w, h);
      lang = Math.max(w, h);
      midden = zwaartepunt(wereld.filter((v) => !deel || v.deel === deel).flatMap((v) => v.punten));
      return true;
    };
    // SH3d (plan 0.8.1, P5, O10; BC25): passen alle actiedelen samen niet (de twee uiteinden van de band liggen uit
    // elkaar), dan staat de loep op het eerste actiedeel alleen, als dat een klein detail is.
    // (alleen als de actiedelen samen een klein detail van BB7 zijn: korte zijde < 8 mm, lange zijde < 30 mm)
    // SH3h: het beeld wijst zelf de delen voor de loep aan (de proef van de sluiting: één lus met zijn pen)
    if (b.loepDelen?.length) {
      const set = new Set(b.loepDelen);
      const kies = vh.filter((v) => set.has(v.deel));
      if (kies.length) {
        // V922 (0.9.7, stap G): wijst het beeld de delen én punten aan, dan gaat dat voor de hoofdmaat: de band met zijn sneden, het
        // hele lipje met zijn twee maten
        aangewezen = !!b.loepPunten?.length && b.maten.length > 0;
        // B-3 (bouwplan 0.8.7): de punten van `loepPunten` (de lijm waar het deel heen gaat) horen er ook bij
        const extra = b.loepPunten ?? [];
        // (V626: het draaipunt van een splitpen in de kijkruimte, zoals de veelhoeken)
        const pts = [...kies.flatMap((v) => v.punten), ...(b.draaipunten || aangewezen ? extra.map((p) => matPunt(KIJK_MAT[b.camera], p)) : extra)].map(projecteer);
        klein = Math.min(Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x)), Math.max(...pts.map((p) => p.y)) - Math.min(...pts.map((p) => p.y)));
        lang = Math.max(Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x)), Math.max(...pts.map((p) => p.y)) - Math.min(...pts.map((p) => p.y)));
        const eigen = wereld.filter((v) => set.has(v.deel)).flatMap((v) => v.punten);
        // met extra punten: het midden van het omvattende vak (deel en lijm), niet het zwaartepunt van de punten
        if (extra.length) {
          const alle = [...eigen, ...extra];
          midden = [0, 1, 2].map((i) => (Math.min(...alle.map((p) => p[i]!)) + Math.max(...alle.map((p) => p[i]!))) / 2) as Vec3;
        } else midden = zwaartepunt(eigen);
      }
    }
    const alle = vh.flatMap((v) => v.punten.map(projecteer));
    const wa = Math.max(...alle.map((p) => p.x)) - Math.min(...alle.map((p) => p.x));
    const ha = Math.max(...alle.map((p) => p.y)) - Math.min(...alle.map((p) => p.y));
    if (klein === undefined && !proef() && Math.min(wa, ha) * s < 8 && Math.max(wa, ha) * s < 30) proef(vh[0]!.deel);
    // SH3e: een actiedeel zonder maat: ten hoogste 4:1 (een grotere vergroting toont één kleur)
    if (klein !== undefined) grens = aangewezen ? LOEP_MAX : 4;
  }
  // K-1 (bouwplan 0.8.7, besluit STOP 3): alleen `loepPunten` (een stuk van een smalle lijmstrook): de loep staat op
  // die punten
  if (klein === undefined && b.loepPunten?.length) {
    const pts = b.loepPunten.map(projecteer);
    const [w, h] = [Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x)), Math.max(...pts.map((p) => p.y)) - Math.min(...pts.map((p) => p.y))];
    klein = Math.min(w, h);
    lang = Math.max(w, h);
    midden = [0, 1, 2].map((i) => (Math.min(...b.loepPunten!.map((p) => p[i]!)) + Math.max(...b.loepPunten!.map((p) => p[i]!))) / 2) as Vec3;
  }
  let ketting: number;
  if (hoofd && !aangewezen && hoofd.waarde * s < 8 && (klein === undefined || hoofd.waarde < klein)) {
    klein = hoofd.waarde;
    // SH3b (BB12): de hoofdmaat is deel van een ketting (maten die op elkaar aansluiten): de loep toont de hele ketting
    // alleen de kleine maten (< 8 mm op papier); een grote maat staat in het beeld zelf (teken/beeld.ts)
    const k = kettingVan(b.maten.filter((x) => x === hoofd || (x.waarde * s < 8 && !x.toon)), hoofd);
    const pts = k.flatMap((x) => [x.van, x.naar]);
    const lijn = (a: Vec3, c: Vec3) => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
    let [p, q] = [hoofd.van, hoofd.naar];
    for (const x of pts) for (const y of pts) if (lijn(x, y) > lijn(p, q)) [p, q] = [x, y];
    ketting = lijn(p, q);
    lang = ketting;
    grens = LOEP_MAX;
    midden = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
  }
  // HT8, V287: de inzet "van boven" heeft altijd haar cirkel, ook als de maat van de flap in het beeld zelf leesbaar is
  if ((klein === undefined || !midden) && b.inzet && hoofd) {
    klein = hoofd.waarde;
    lang = hoofd.waarde;
    midden = [(hoofd.van[0] + hoofd.naar[0]) / 2, (hoofd.van[1] + hoofd.naar[1]) / 2, (hoofd.van[2] + hoofd.naar[2]) / 2];
  }
  if (klein === undefined || !midden) return;
  // HT8, V287: de inzet staat rechts in het kader; de cirkel om het detail staat op het eind van de plaat dat daar het
  // dichtst bij ligt (de twee einden zijn elkaars spiegelbeeld), dan loopt de lijn niet over de plaat en haar code
  if (b.inzet && b.vouwen?.length) {
    const m = KIJK_MAT[b.camera];
    const mid = (v: Vouw): Vec3 => [(v.van[0] + v.naar[0]) / 2, (v.van[1] + v.naar[1]) / 2, (v.van[2] + v.naar[2]) / 2];
    const afstand = (p: Vec3, q: Vec3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    const groep = (p: Vec3): Vec3 => {
      const bij = b.vouwen!.map(mid).filter((q) => afstand(p, q) < 8);
      return bij.reduce<Vec3>((a, q) => [a[0] + q[0] / bij.length, a[1] + q[1] / bij.length, a[2] + q[2] / bij.length], [0, 0, 0]);
    };
    const mm: Vec3 = midden;
    const hier = groep([...b.vouwen].map(mid).sort((p, q) => afstand(p, mm) - afstand(q, mm))[0]!);
    const rechts = groep([...b.vouwen].map(mid).sort((p, q) => projecteer(matPunt(m, q)).x - projecteer(matPunt(m, p)).x)[0]!);
    if (afstand(hier, rechts) > 8) midden = [mm[0] + rechts[0] - hier[0], mm[1] + rechts[1] - hier[1], mm[2] + rechts[2] - hier[2]];
  }
  // SH3e: het kleinste hele getal waarbij het detail 8 mm op papier is; het detail past in de loep (SH3b, SH3c)
  const nodig = Math.ceil(8 / Math.max(klein * s, 1e-6) - 1e-9);
  const past = lang > 0 ? Math.floor(LOEP_RUIMTE / (lang * s) + 1e-9) : LOEP_MAX;
  let vergroting = Math.max(2, Math.min(nodig, past, grens, b.loepMax ?? LOEP_MAX), b.loepMin ?? 0);
  // G2-3 (V946): de punten die alle in de loep horen (de inkeping van de voorwand en die van de klep; de laatste viel half buiten de cirkel)
  if (b.loepHeel?.length) {
    const pts = b.loepHeel.map((p) => ({ q: projecteer(matPunt(KIJK_MAT[b.camera], p)) }));
    const m = [0, 1, 2].map((i) => (Math.min(...b.loepHeel!.map((p) => p[i]!)) + Math.max(...b.loepHeel!.map((p) => p[i]!))) / 2) as Vec3;
    const c = projecteer(matPunt(KIJK_MAT[b.camera], m));
    const ver = Math.max(...pts.map(({ q }) => Math.hypot(q.x - c.x, q.y - c.y)));
    // (liggen de punten te ver uit elkaar voor 3 keer, dan blijft de loep zoals zij was)
    const heel = Math.floor(LOEP_STRAAL / (ver * s) + 1e-9);
    if (heel >= 3) [midden, vergroting] = [m, Math.min(vergroting, heel)];
  }
  // V637 (2): het beeld wijst zelf het midden van de loep aan (de snede van een lusje). BC25 gaat voor: toont de loep
  // daar geen actiedeel (2 mm op papier in de loep; een kleine tekening op een grote schaal), dan schuift het midden in
  // acht stappen terug naar het gewone midden, tot het actiedeel in de loep staat
  if (b.loepMidden) {
    const [van, naar, straal, marge] = [b.loepMidden, midden, LOEP_STRAAL / (vergroting * s), 2 / (vergroting * s)];
    const actie = veelhoekenVan(b).filter((v) => v.actie).map((v) => inCamera(v, b.camera).punten.map(projecteer));
    for (let k = 0; k <= 8; k++) {
      const p: Vec3 = [van[0] + ((naar[0] - van[0]) * k) / 8, van[1] + ((naar[1] - van[1]) * k) / 8, van[2] + ((naar[2] - van[2]) * k) / 8];
      const c = projecteer(matPunt(KIJK_MAT[b.camera], p));
      if (k < 8 && !actie.some((v) => afstandTotVeelhoek(c, v) <= straal - marge)) continue;
      midden = p;
      break;
    }
  }
  // HS24 (bouwplan 0.8.8, blinde lezer K-2): de stip op een magneet is in de loep ten minste 2 mm op papier
  const midden0 = midden;
  for (const d of b.delen) {
    if (d.blok.code !== "stip" || d.geest) continue;
    const c = [0, 1, 2].map((i) => (d.blok.min[i]! + d.blok.max[i]!) / 2);
    if (Math.hypot(c[0]! - midden0[0], c[1]! - midden0[1], c[2]! - midden0[2]) > LOEP_STRAAL / (vergroting * s)) continue;
    const ds = [0, 1, 2].map((i) => d.blok.max[i]! - d.blok.min[i]!).sort((p, q) => q - p);
    vergroting = Math.max(vergroting, Math.ceil(STIP_LOEP / Math.max(ds[0]! * s, 1e-6) - 1e-9));
  }
  // SH3c: de loep is 30 mm op papier; in de wereld: straal / (vergroting × schaal)
  b.loep = { midden, straal: LOEP_STRAAL / (vergroting * s), vergroting };
  // SH3b, V636 (2), V921: een maat van het aangewezen detail die niet heel in de loep past en op papier klein is, staat in het beeld zelf
  const lp = b.loep;
  if (aangewezen) for (const x of b.maten) if (!x.tegen && x.waarde * s < 8 && ![x.van, x.naar].every((p) => Math.hypot(p[0] - lp.midden[0], p[1] - lp.midden[1], p[2] - lp.midden[2]) <= lp.straal * 1.05)) x.toon = true;
}
