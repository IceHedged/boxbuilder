// H25.2 (plan 0.8, N38–N41, BT1–BT11): één beeld → SVG. Drie kanalen: vulkleur = materiaal, contour = actie,
// arcering = lijm. Geesten doorzichtig; de tekenvolgorde uit de BSP-boom (TV1). Elk beeld heeft een tafel (BT10),
// een oriëntatiekubus (BT11), zijn letter en zijn symbolen (3.3); een klein detail een loep (SH3). Zonder DOM.
import type { Beeld, BeeldMaat, BeeldPapier, BeeldPijl, Materiaal } from "../kern/instructie/handeling";
import { KLEUR, tint } from "../kern/instructie/kleur";
import { eigenKarton, gladdeNaden, teZien, veelhoekenVan, zichtbaarKarton, type Veelhoek } from "../kern/instructie/raster";
import { matPunt, matRichting, type Vec3 } from "../kern/ruimte";
import { KIJK_MAT, projecteer, vlakkenVan } from "../kern/zicht";
import { bspVolgorde, type Fragment } from "./bsp";
import { LOEP_STRAAL, puntenVanBeeld, TAFEL_RAND, tekenGebied } from "../kern/instructie/camera";
import { punt, symboolSvg, zigzag } from "./symbolen";

const n3 = (n: number) => String(Math.round(n * 1000) / 1000 + 0);
type P2 = { x: number; y: number };

export interface Kader {
  x: number;
  y: number;
  b: number;
  h: number;
}

export interface BeeldTeken {
  kader: Kader;
  /** BT1, BT2: de kleuren van de PDF. */
  actie: string;
  lijm: string;
  /** BT3: papierkleuren met een stippelpatroon. */
  patroon: ReadonlySet<string>;
  /** BR4: de naam van een rol op een paneel ("bodem"). */
  rolLabel: (rol: string) => string;
  /** BR1a (V7): het label van een paneel op een vel met meer panelen: "op BV". */
  opLabel: (code: string) => string;
  /** BT13: de naam van het actiedeel zonder code (de P-code van een vel, "lusje", "band"). */
  actieNaam?: (b: Beeld) => string | undefined;
  getal: (n: number) => string;
  /** Stap M (Engelse PDF): een tekst uit de kern in de taal ("24 u" bij een symbool, "1, 2 en 3" bij een doelvak). */
  inTaal?: (tekst: string) => string;
  /** LY3: de letter linksboven (standaard aan). */
  letter?: boolean;
  /** LY1: een kleine tekening (locator, legenda): geen kubus, symbolen, tafeltekst; de schaal past in het kader. */
  klein?: boolean;
}

/** H25.8: tekst ten minste 2,8 mm (8 pt), ook codes, rolnamen en de letters van de kubus. */
export const TEKST_MIN = 2.8;

function esc(t: string): string {
  return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function pad(p: P2[], sluit = true): string {
  return p.map((q, i) => `${i ? "L" : "M"}${n3(q.x)} ${n3(q.y)}`).join(" ") + (sluit ? " Z" : "");
}

function opp2(p: P2[]): number {
  let a = 0;
  p.forEach((q, i) => {
    const r = p[(i + 1) % p.length]!;
    a += q.x * r.y - r.x * q.y;
  });
  return Math.abs(a) / 2;
}

/**
 * SH3 (bouwplan 0.8.5, stap K): het venster van een loep op papier. Een patroon (stippels, weefsel, arcering) wordt
 * alleen binnen het venster getekend: bij 20:1 is een wand in de loep meer dan een meter groot en gaf zijn patroon een
 * pagina van 72 MB. De lijnen en stippen binnen het venster staan op dezelfde plaats als zonder venster.
 */
interface Venster {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Het eerste punt van een rij (begin, begin + stap, …) dat niet vóór `vanaf` ligt. */
const eersteVanaf = (begin: number, stap: number, vanaf: number): number => (vanaf <= begin ? begin : begin + Math.ceil((vanaf - begin) / stap - 1e-9) * stap);

/** Lijnen onder een hoek (graden op papier), geknipt op de veelhoek. */
function lijnenIn(p: P2[], afstand: number, hoek: number, venster?: Venster): [P2, P2][] {
  const c = Math.cos((hoek * Math.PI) / 180);
  const s = Math.sin((hoek * Math.PI) / 180);
  // w = −s·x + c·y is constant langs een lijn in richting (c, s)
  const w = p.map((q) => -s * q.x + c * q.y);
  const uit: [P2, P2][] = [];
  const hoeken = venster ? [venster.x0, venster.x1].flatMap((x) => [venster.y0, venster.y1].map((y) => -s * x + c * y)) : [];
  const begin = Math.min(...w) + afstand / 2;
  const eind = venster ? Math.min(Math.max(...w), Math.max(...hoeken) + 1e-9) : Math.max(...w);
  for (let v = venster ? eersteVanaf(begin, afstand, Math.min(...hoeken)) : begin; v < eind; v += afstand) {
    const pts: P2[] = [];
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length]!;
      const fa = -s * a.x + c * a.y - v;
      const fb = -s * b.x + c * b.y - v;
      if (fa === fb || fa * fb > 0) return;
      const t = fa / (fa - fb);
      pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    });
    pts.sort((a, b) => c * a.x + s * a.y - (c * b.x + s * b.y));
    for (let i = 0; i + 1 < pts.length; i += 2) uit.push([pts[i]!, pts[i + 1]!]);
  }
  return uit;
}

/** N40, BT: arcering 45°, 0,15 mm, afstand 1,2 mm. */
export function arcering(p: P2[], kleur: string, afstand = 1.2, dikte = 0.15, venster?: Venster): string {
  const l = lijnenIn(p, afstand, 45, venster);
  return l.length ? `<path d="${l.map(([a, b]) => `M${n3(a.x)} ${n3(a.y)} L${n3(b.x)} ${n3(b.y)}`).join(" ")}" stroke="${kleur}" stroke-width="${n3(dikte)}" fill="none" data-lijm="1"/>` : "";
}

/** BT4: weefsel van linnen: fijne kruislijnen. */
function weefsel(p: P2[], kleur: string, venster?: Venster): string {
  const l = [...lijnenIn(p, 0.7, 0, venster), ...lijnenIn(p, 0.7, 90, venster)];
  return l.length ? `<path d="${l.map(([a, b]) => `M${n3(a.x)} ${n3(a.y)} L${n3(b.x)} ${n3(b.y)}`).join(" ")}" stroke="${tint(kleur, 0.82)}" stroke-width="0.06" fill="none" data-linnen="1"/>` : "";
}

/**
 * BT3: stippelpatroon (0,15 mm stippen, afstand 1,5 mm). BT3a (bouwplan 0.8.7, blinde lezer J-9, besluit STOP 3):
 * vouwkarton krijgt streepjes van 0,7 mm op hetzelfde raster, om de rij een half raster verschoven: zo leest papier
 * met stippen niet als vouwkarton.
 */
function stippels(p: P2[], kleur: string, venster?: Venster, streepjes = false): string {
  const uit: string[] = [];
  const xs = p.map((q) => q.x);
  const ys = p.map((q) => q.y);
  const [x0, y0] = [Math.min(...xs) + 0.75, Math.min(...ys) + 0.75];
  const [x1, y1] = [venster ? Math.min(Math.max(...xs), venster.x1 + 1e-9) : Math.max(...xs), venster ? Math.min(Math.max(...ys), venster.y1 + 1e-9) : Math.max(...ys)];
  for (let y = venster ? eersteVanaf(y0, 1.5, venster.y0) : y0; y < y1; y += 1.5) {
    const schuif = streepjes && Math.round((y - y0) / 1.5) % 2 ? 0.75 : 0;
    for (let x = (venster ? eersteVanaf(x0, 1.5, venster.x0) : x0) + schuif; x < x1; x += 1.5) {
      if (!binnen(p, x, y)) continue;
      if (!streepjes) uit.push(`M${n3(x)} ${n3(y)} h0.01`);
      else if (binnen(p, x + 0.7, y)) uit.push(`M${n3(x)} ${n3(y)} h0.7`);
    }
  }
  if (!uit.length) return "";
  return streepjes
    ? `<path d="${uit.join(" ")}" stroke="${tint(kleur, 0.6)}" stroke-width="0.15" stroke-linecap="round" fill="none" data-patroon="vouwkarton"/>`
    : `<path d="${uit.join(" ")}" stroke="${tint(kleur, 0.6)}" stroke-width="0.3" stroke-linecap="round" fill="none" data-patroon="1"/>`;
}

function binnen(p: P2[], x: number, y: number): boolean {
  let in_ = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[i]!;
    const b = p[j]!;
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) in_ = !in_;
  }
  return in_;
}

/** Licht van boven: bovenvlakken licht, zijvlakken donkerder (in de kijkruimte). */
function licht(n: Vec3): number {
  const d = n[0] + n[1] + n[2] < 0 ? -1 : 1;
  return 0.8 + 0.08 * Math.max(0, n[0] * d) + 0.2 * Math.max(0, n[1] * d);
}

interface Stijl {
  kleur: string;
  linnen: boolean;
  /** BT3a: vouwkarton (de inzet): streepjes in plaats van stippen. */
  vouwkarton?: boolean;
  geest: boolean;
  actie: boolean;
  dekking?: number;
  lijm: boolean;
  label?: string;
  /** BR1a (V7): de code van de plaat waar het paneel op komt. */
  op?: string;
  /** HS25 (bouwplan 0.8.8, blinde lezer K-7): het rollabel "plaat" met de code van de plaat erbij. */
  labelCode?: string;
  code?: string;
}

/** De stijl van elke veelhoek: materiaal uit de werkstukstaat, rol uit het beeld. */
function stijlen(b: Beeld, vh: Veelhoek[]): Map<string, Stijl> {
  const uit = new Map<string, Stijl>();
  const lijm = new Set(b.lijm.filter((l) => !l.punten).map((l) => `${l.blok}#${l.index}`));
  const mat = (m: Materiaal | undefined) => (m && m.soort !== "karton" ? m : undefined);
  for (const d of b.delen) {
    const per = new Map((d.bekleed ?? []).map((x) => [x.index, mat(x.materiaal)]));
    // KH5a: het snijvlak (de bovenkant van een afgesneden wand) is donker
    const snede = d.doorsnede ? new Set(vlakkenVan(d.blok).filter((v) => v.normaal[1] > 0.99).map((v) => v.index)) : new Set<number>();
    for (const v of vh.filter((x) => x.deel === d.blok.id && !x.tweezijdig)) {
      const index = Number(v.id.split("#")[1]);
      const m = snede.has(index) ? undefined : per.get(index);
      // HS21 (bouwplan 0.8.8): folie is lichtblauw en half doorzichtig, zoals de staal in de legenda
      const folie = d.blok.groep === "folie";
      uit.set(v.id, { kleur: snede.has(index) ? KLEUR.snede : folie ? KLEUR.folie : m?.kleur ?? KLEUR.karton, linnen: m?.soort === "linnen", ...(m?.rol === "vouwkarton" ? { vouwkarton: true } : {}), geest: !!d.geest, actie: d.rol === "actie", ...(d.dekking ? { dekking: d.dekking } : folie ? { dekking: 0.55 } : {}), lijm: lijm.has(v.id), ...(d.code ? { code: d.code } : {}) });
    }
  }
  // BB8a: de band boven de spleet in de kleur van de strook, donkerder (het linnen zakt in de gleuf: schaduw)
  for (const v of vh.filter((x) => x.gleuf)) {
    const helft = b.delen.find((d) => `gleuf:${d.blok.id}` === v.id);
    const m = helft?.bekleed?.[0]?.materiaal;
    uit.set(v.id, { kleur: tint(m && m.soort !== "karton" ? m.kleur : KLEUR.karton, 0.72), linnen: false, geest: !!helft?.geest, actie: false, lijm: false });
  }
  for (const p of b.papier) {
    const label = labelVanPapier(p);
    // HS25 (blinde lezer K-7): het rollabel "plaat" krijgt de code van de plaat waar het vel op komt
    const code = label.label === "plaat" ? b.delen.find((d) => d.blok.materiaal === "karton" && p.doel?.includes(d.blok.id) && d.blok.code)?.blok.code : undefined;
    uit.set(`papier:${p.id}`, { kleur: p.materiaal.kleur, linnen: p.materiaal.soort === "linnen", ...(p.materiaal.rol === "vouwkarton" ? { vouwkarton: true } : {}), geest: !!p.geest, actie: !!p.actie, ...(p.dekking ? { dekking: p.dekking } : {}), lijm: !!p.lijm, ...label, ...(code ? { labelCode: code } : {}) });
  }
  return uit;
}

/**
 * BR1a (plan 0.8.1, P5; V7, O17): het label van een paneel. Geen label op een paneel dat al geplakt is (vastOp) en op
 * het enige hoofdpaneel van een vel (kaal). Op een vel met meer hoofdpanelen: de plaat waar het paneel op komt (op).
 */
function labelVanPapier(p: BeeldPapier): { label?: string; op?: string } {
  if (p.vastOp || p.kaal) return {};
  if (p.op) return { op: p.op };
  return p.rol ? { label: p.rol } : {};
}

type Vak = { x0: number; x1: number; y0: number; y1: number };

/** BT12 (O17): het vak van een tekst van 2,6 mm met haar midden op c, met 0,3 mm lucht. */
function tekstVak(c: P2, tekst: string, grootte: number): Vak {
  const w = tekst.length * grootte * 0.55 + 0.6;
  return { x0: c.x - w / 2, x1: c.x + w / 2, y0: c.y - grootte / 2 - 0.3, y1: c.y + grootte / 2 + 0.3 };
}

const raakt = (a: Vak, b: Vak) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/** Loopt het lijnstuk a–e door het vak v (Liang–Barsky)? */
function lijnDoorVak(a: P2, e: P2, v: Vak): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = e.x - a.x;
  const dy = e.y - a.y;
  for (const [p, q] of [[-dx, a.x - v.x0], [dx, v.x1 - a.x], [-dy, a.y - v.y0], [dy, v.y1 - a.y]] as const) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const r = q / p;
    if (p < 0) t0 = Math.max(t0, r);
    else t1 = Math.min(t1, r);
    if (t0 > t1) return false;
  }
  return true;
}

/** Tekent de fragmenten met een afbeelding van de kijkruimte naar papier. */
function tekenStukken(frags: Fragment[], st: Map<string, Stijl>, P: (p: Vec3) => P2, t: BeeldTeken, b: Beeld, opties: { labels: boolean; schaal: number; bezet?: Vak[]; venster?: Venster }): string[] {
  const uit: string[] = [];
  const teksten: { q: P2[]; tekst: string; kleur: string; code: boolean; deel?: string }[] = [];
  // HS25 (bouwplan 0.8.8, blinde lezer J-5): de blokken van één plaat (OP7, `stuk`) delen één code; die staat op het
  // grootste vrije stuk van de hele plaat, niet alleen op het blok dat de code in het model draagt
  const sleutelVan = new Map(b.delen.map((d) => [d.blok.id, d.blok.stuk ?? d.blok.id]));
  const stukCode = new Map<string, string>();
  for (const d of b.delen) if (d.code && d.blok.stuk) stukCode.set(d.blok.stuk, d.code);
  const karton = new Set(b.delen.filter((d) => d.blok.materiaal === "karton").map((d) => d.blok.id));
  const codeVan = (f: Fragment, sf: Stijl | undefined): string | undefined => sf?.code ?? (sf && !sf.geest && !f.bron.id.startsWith("papier:") && karton.has(f.bron.deel) ? stukCode.get(sleutelVan.get(f.bron.deel)!) : undefined);
  const sleutel = (f: Fragment) => sleutelVan.get(f.bron.deel) ?? f.bron.deel;
  // de grootste stukken per veelhoek dragen de code en het label
  const grootste = new Map<string, { f: Fragment; a: number }>();
  const perDeel = new Map<string, { f: Fragment; a: number }>();
  const Q = frags.map((f) => f.punten.map(P));
  // BT12a (plan 0.8.1, P7, blinde lezer): een tekst staat alleen op een stuk dat op haar plaats te zien is. De stukken
  // staan in tekenvolgorde (van achter naar voor): een later, dekkend stuk karton van een ander deel over het midden
  // van dit stuk bedekt het. Papier telt niet: onder vast papier ligt karton, en de code van een plaat staat op haar
  // bekleding.
  const bedekt = (i: number): boolean => {
    const c = zwaartepunt(Q[i]!);
    if (!c) return true;
    const deel = frags[i]!.bron.deel;
    for (let j = i + 1; j < frags.length; j++) {
      const o = frags[j]!.bron;
      if (o.deel === deel || o.id.startsWith("papier:")) continue;
      const so = st.get(o.id);
      if (so?.geest || so?.dekking !== undefined) continue;
      if (binnen(Q[j]!, c.x, c.y)) return true;
    }
    return false;
  };
  const opGrootte = frags.map((f, i) => ({ f, i, a: opp2(Q[i]!) })).sort((x, y) => y.a - x.a);
  const gezien = new Set<string>();
  for (const { f, i, a } of opGrootte) {
    const sf = st.get(f.bron.id);
    if (sf?.geest) continue;
    // het grootste stuk van het deel draagt de code, ook als zij er niet in past (zoals vóór BT12a); een kleiner stuk
    // alleen als de code erin past (geen code op de smalle rand van een wand die verder bedekt is)
    const code = codeVan(f, sf);
    const eerste = !gezien.has(sleutel(f));
    gezien.add(sleutel(f));
    const wilCode = !perDeel.has(sleutel(f)) && !!code && a > 30 && (eerste || pastIn(Q[i]!, code, TEKST_MIN));
    const wilLabel = !grootste.has(f.bron.id) && !!(sf?.op || sf?.label);
    if (!wilCode && !wilLabel) continue;
    if (bedekt(i)) continue;
    if (wilCode) perDeel.set(sleutel(f), { f, a });
    if (wilLabel) grootste.set(f.bron.id, { f, a });
  }
  const m = KIJK_MAT[b.camera];
  // N40, B-3 (bouwplan 0.8.7): een lijmstrook hoort bij het stuk van haar vlak waar haar midden in ligt (een vlak kan in
  // stukken gedeeld zijn; een later stuk van hetzelfde vlak zou de lijm anders overschilderen); geen: het laatste stuk
  const lijmBij = new Map<number, typeof b.lijm>();
  for (const l of b.lijm.filter((x) => x.punten)) {
    const z = l.punten!.map((p) => P(matPunt(m, p)));
    const mid = { x: z.reduce((a, q) => a + q.x, 0) / z.length, y: z.reduce((a, q) => a + q.y, 0) / z.length };
    const passend = frags.map((f, i) => i).filter((i) => `${l.blok}#${l.index}` === frags[i]!.bron.id || `${l.blok}#${l.index}` === frags[i]!.bron.vastOp);
    // N40a: één keer per bron (het vlak zelf en elk vast papier erop)
    for (const id of new Set(passend.map((i) => frags[i]!.bron.id))) {
      const groep = passend.filter((i) => frags[i]!.bron.id === id);
      const doel = groep.find((i) => binnen(Q[i]!, mid.x, mid.y)) ?? groep.at(-1)!;
      lijmBij.set(doel, [...(lijmBij.get(doel) ?? []), l]);
    }
  }
  for (const [i, f] of frags.entries()) {
    const s = st.get(f.bron.id) ?? { kleur: KLEUR.karton, linnen: false, geest: false, actie: false, lijm: false };
    const q = f.punten.map(P);
    const vul = tint(s.kleur, licht(f.bron.normaal));
    const dek = s.geest ? 0.12 : s.dekking;
    const dekking = dek !== undefined ? ` fill-opacity="${n3(dek)}"` : "";
    uit.push(`<path d="${pad(q)}" fill="${vul}"${dekking} stroke="${s.geest ? "none" : vul}" stroke-width="0.08" stroke-linejoin="round"/>`);
    if (!s.geest) {
      if (s.linnen) uit.push(weefsel(q, s.kleur, opties.venster));
      else if (t.patroon.has(s.kleur.toLowerCase())) uit.push(stippels(q, s.kleur, opties.venster, s.vouwkarton));
      if (s.lijm) uit.push(`<path d="${pad(q)}" fill="${t.lijm}" fill-opacity="0.12" stroke="none"/>`, arcering(q, t.lijm, 1.2, 0.15, opties.venster));
    }
    // N40: een lijmstrook op een deel van het zijvlak
    // N40a (plan 0.8.1, P7, blinde lezer): ligt er vast papier of linnen op het vlak (de inslag van de kast), dan staat de
    // lijm ook boven dat papier; anders is het lijmvlak niet te zien
    for (const l of lijmBij.get(i) ?? []) {
      const z = l.punten!.map((p) => P(matPunt(m, p)));
      uit.push(`<path d="${pad(z)}" fill="${t.lijm}" fill-opacity="0.28" stroke="${t.lijm}" stroke-width="0.12"/>`, arcering(z, t.lijm, 0.8, 0.15, opties.venster));
    }
    // de randen: echt (geen snede van de BSP); een vouwlijn van het papier dun gestreept
    const randen: string[] = [];
    const vouwen: string[] = [];
    f.punten.forEach((_, i) => {
      if (!f.rand[i]) return;
      const a = q[i]!;
      const c = q[(i + 1) % q.length]!;
      (f.vouw[i] ? vouwen : randen).push(`M${n3(a.x)} ${n3(a.y)} L${n3(c.x)} ${n3(c.y)}`);
    });
    if (vouwen.length && !s.geest) uit.push(`<path d="${vouwen.join(" ")}" stroke="${tint(s.kleur, 0.55)}" stroke-width="0.15" stroke-dasharray="0.9 0.6" fill="none" data-vouw="1"/>`);
    if (randen.length) {
      const d = randen.join(" ");
      // de witte rand met platte uiteinden: hij loopt niet over een aansluitend stuk contour heen (geen gaatjes)
      if (s.actie) uit.push(`<path d="${d}" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linecap="butt"/><path d="${d}" stroke="${t.actie}" stroke-width="0.6" fill="none" stroke-linecap="round" data-actie="1"/>`);
      else uit.push(`<path d="${d}" stroke="${s.geest ? KLEUR.geestLijn : KLEUR.lijn}" stroke-width="0.2" fill="none" stroke-linecap="round"${s.geest ? ' stroke-dasharray="0.8 0.5"' : ""}/>`);
    }
    // de code van een kartondeel op zijn grootste zichtbare stuk; het label van een paneel
    if (!s.geest && opties.labels) {
      const g = perDeel.get(sleutel(f));
      const code = codeVan(f, s);
      if (code && g?.f === f && g.a > 30) teksten.push({ q, tekst: code, kleur: "#3a3a3a", code: true, deel: sleutel(f) });
      const gl = grootste.get(f.bron.id);
      const tekst = s.op ? t.opLabel(s.op) : s.label ? `${t.rolLabel(s.label)}${s.labelCode ? ` ${s.labelCode}` : ""}` : undefined;
      if (tekst && gl?.f === f) {
        const w = Math.max(...q.map((p) => p.x)) - Math.min(...q.map((p) => p.x));
        const h = Math.max(...q.map((p) => p.y)) - Math.min(...q.map((p) => p.y));
        if (w > tekst.length * 1.6 + 2 && h > 4 && gl.a > 25 && pastIn(q, tekst, TEKST_MIN)) teksten.push({ q, tekst, kleur: tint(s.kleur, 0.45), code: false });
        // HS25: past "plaat KL1" niet, dan staat de code alleen, als code (op het vel of ernaast)
        else if (s.labelCode) teksten.push({ q, tekst: s.labelCode, kleur: "#3a3a3a", code: true, deel: f.bron.deel });
      }
    }
  }
  // BT12 (plan 0.8.1, P5, O17): één plaatsing voor alle teksten op de delen, na de vlakken (geen vlak over een tekst).
  // Eerst de codes, dan de labels. Een tekst die een andere tekst of een pijl raakt, schuift binnen haar vlak
  // (boven, onder, links, rechts). Past een label nergens, dan vervalt het; een code blijft op haar midden.
  // HS6, V127 (bouwplan 0.8.7): een code zonder vrije plek in haar vlak (een pijl of een andere tekst erover) staat
  // naast het deel, met een korte lijn naar het midden (zoals de naam, BT13); alleen als daar plaats is
  // blinde lezer stap G (bouwplan 0.8.7, 19d): "naast het deel" is niet op een ander deel (een zichtbaar stuk, karton of
  // papier, dat niet op het eigen deel ligt), en de korte lijn loopt niet door een andere tekst; liefst loopt zij alleen
  // over het eigen deel. Een latere tekst komt niet op zo'n lijn.
  const leiders: [P2, P2][] = [];
  const opAnderDeel = (c: P2, eigen: P2[][]) =>
    !eigen.some((e) => binnen(e, c.x, c.y)) && frags.some((f, i) => !st.get(f.bron.id)?.geest && binnen(Q[i]!, c.x, c.y));
  function zetNaast(q: P2[], c0: P2, tekst: string, kleur: string, eigen: P2[][]): boolean {
    const xs = q.map((p) => p.x);
    const ys = q.map((p) => p.y);
    const w = tekst.length * TEKST_MIN * 0.55 + 0.6;
    const g = tekenGebied(t.kader);
    const inKader = (p: P2) => p.x - w / 2 >= g.x && p.x + w / 2 <= g.x + g.b && p.y - TEKST_MIN >= g.y && p.y + TEKST_MIN <= g.y + g.h;
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const kandidaten = [
      { x: x1 + w / 2 + 2, y: (y0 + y1) / 2 },
      { x: (x0 + x1) / 2, y: y0 - TEKST_MIN - 1.5 },
      { x: x0 - w / 2 - 2, y: (y0 + y1) / 2 },
      { x: (x0 + x1) / 2, y: y1 + TEKST_MIN + 1.5 },
    ].filter((c) => inKader(c) && !bezet.some((o) => raakt(tekstVak(c, tekst, TEKST_MIN), o)) && !opAnderDeel(c, eigen) && !bezet.slice(vooraf).some((o) => lijnDoorVak(c, c0, o)));
    // liefst een plek waar de lijn alleen over het eigen deel loopt
    const overAnder = (c: P2) => [0.2, 0.35, 0.5, 0.65, 0.8].some((f) => opAnderDeel({ x: c.x + (c0.x - c.x) * f, y: c.y + (c0.y - c.y) * f }, eigen));
    const naast = kandidaten.find((c) => !overAnder(c)) ?? kandidaten[0];
    if (!naast) return false;
    bezet.push(tekstVak(naast, tekst, TEKST_MIN));
    leiders.push([naast, c0]);
    // blinde lezer stap G, ronde 2 (19b): de lijn begint aan de rand van de tekst (met 0,2 mm lucht), niet in haar midden
    const v = tekstVak(naast, tekst, TEKST_MIN);
    const [ddx, ddy] = [c0.x - naast.x, c0.y - naast.y];
    const uitVak = Math.min(ddx ? (v.x1 - v.x0) / 2 / Math.abs(ddx) : Infinity, ddy ? (v.y1 - v.y0) / 2 / Math.abs(ddy) : Infinity) + 0.2 / Math.max(Math.hypot(ddx, ddy), 1e-9);
    const begin = { x: naast.x + ddx * Math.min(uitVak, 1), y: naast.y + ddy * Math.min(uitVak, 1) };
    uit.push(`<path d="M${n3(begin.x)} ${n3(begin.y)} L${n3(c0.x)} ${n3(c0.y)}" stroke="${kleur}" stroke-width="0.15" fill="none" data-codelijn="${esc(tekst)}"/>`);
    uit.push(tekstOp(naast, tekst, TEKST_MIN, kleur, true).replace("<text ", `<text data-code="${esc(tekst)}" `));
    return true;
  }
  const bezet: Vak[] = [...(opties.bezet ?? [])];
  // de teksten van dit beeld staan in bezet na de pijlen en maten van buiten (opties.bezet)
  const vooraf = bezet.length;
  for (const x of [...teksten.filter((y) => y.code), ...teksten.filter((y) => !y.code)]) {
    const c0 = zwaartepunt(x.q);
    if (!c0) continue;
    const dy = TEKST_MIN * 1.25;
    const dx = x.tekst.length * TEKST_MIN * 0.55 + 1;
    const plaatsen = [c0, ...[[0, -dy], [0, dy], [-dx, 0], [dx, 0], [0, -2 * dy], [0, 2 * dy]].map(([a, b]) => ({ x: c0.x + a!, y: c0.y + b! })).filter((c) => {
      const k = tekstVak(c, x.tekst, TEKST_MIN);
      return [[k.x0, k.y0], [k.x1, k.y0], [k.x1, k.y1], [k.x0, k.y1]].every(([px, py]) => binnen(x.q, px!, py!));
    })];
    const vrij = plaatsen.find((c) => !bezet.some((o) => raakt(tekstVak(c, x.tekst, TEKST_MIN), o)) && !leiders.some(([a, e]) => lijnDoorVak(a, e, tekstVak(c, x.tekst, TEKST_MIN))));
    if (!vrij && !x.code) continue;
    if (!vrij && zetNaast(x.q, c0, x.tekst, x.kleur, x.deel ? frags.flatMap((f, i) => (sleutel(f) === x.deel ? [Q[i]!] : [])) : [x.q])) continue;
    const c = vrij ?? c0;
    bezet.push(tekstVak(c, x.tekst, TEKST_MIN));
    uit.push(tekstOp(c, x.tekst, TEKST_MIN, x.kleur, x.code).replace("<text ", x.code ? `<text data-code="${esc(x.tekst)}" ` : '<text data-label="1" '));
  }
  // HS6, V125 (bouwplan 0.8.7): een code die het beeld altijd toont (de scharniersteun achter de klep): ontbreekt zij
  // (afgedekt, BT12a), dan naast het grootste stuk van het deel, met een korte lijn
  if (opties.labels) for (const code of b.codeNaast ?? []) {
    if (teksten.some((x) => x.code && x.tekst === code)) continue;
    // HS22, HS25 (bouwplan 0.8.8): ook een actiedeel dat een geest is (de proef van de magneten) houdt zijn code
    const stukken = frags.map((f, i) => ({ f, q: Q[i]! })).filter(({ f }) => st.get(f.bron.id)?.code === code && (!st.get(f.bron.id)?.geest || st.get(f.bron.id)?.actie));
    if (!stukken.length) continue;
    const g0 = stukken.reduce((a, x) => (opp2(x.q) > opp2(a.q) ? x : a));
    const c0 = zwaartepunt(g0.q);
    if (c0) zetNaast(stukken.flatMap((x) => x.q), c0, code, "#3a3a3a", stukken.map((x) => x.q));
  }
  // HS25 (bouwplan 0.8.8, blinde lezer B-8, B-11, K-6): een kartondeel met een code dat te zien is (`teZien`, zoals
  // BC38) en waarvan de code nergens op een vrij stuk paste (afgedekt in het midden, of alleen
  // smalle stukken), krijgt zijn code naast het deel met een korte lijn; is daar geen plaats, op het grootste stuk
  if (opties.labels) {
    const geplaatst = new Set(teksten.filter((x) => x.code && x.deel).map((x) => x.deel!));
    const open = new Map<string, string>();
    for (const d of b.delen) {
      if (d.geest || d.blok.materiaal !== "karton") continue;
      const k = sleutelVan.get(d.blok.id)!;
      const code = d.code ?? (d.blok.stuk ? stukCode.get(d.blok.stuk) : undefined);
      if (code && !geplaatst.has(k) && !(b.codeNaast ?? []).includes(code)) open.set(k, code);
    }
    // zoals BC38: alleen met een schaal (de oppervlakken zijn mm² op papier)
    if (open.size && b.schaal !== undefined) {
      const zicht = zichtbaarKarton(b);
      const eigen = eigenKarton(b);
      for (const [k, code] of open) {
        const leden = b.delen.filter((d) => sleutelVan.get(d.blok.id) === k);
        // ook een klein deel dat vrij ligt (een strook in het snijbeeld, J-6; de aanslag, F-5)
        if (!leden.some((d) => teZien(zicht.get(d.blok.id) ?? 0, eigen.get(d.blok.id) ?? 0))) continue;
        const stukken = frags.map((f, i) => ({ f, q: Q[i]! })).filter(({ f }) => sleutel(f) === k && karton.has(f.bron.deel) && !f.bron.id.startsWith("papier:") && !st.get(f.bron.id)?.geest);
        if (!stukken.length) continue;
        const g0 = stukken.reduce((a, x) => (opp2(x.q) > opp2(a.q) ? x : a));
        const c0 = zwaartepunt(g0.q);
        if (!c0) continue;
        if (zetNaast(stukken.flatMap((x) => x.q), c0, code, "#3a3a3a", stukken.map((x) => x.q))) continue;
        bezet.push(tekstVak(c0, code, TEKST_MIN));
        uit.push(tekstOp(c0, code, TEKST_MIN, "#3a3a3a", true).replace("<text ", `<text data-code="${esc(code)}" `));
      }
    }
  }
  // BT13 (plan 0.8.1, P7, blinde lezer): het actiedeel zonder code krijgt zijn naam: op het grootste zichtbare stuk als
  // de naam daar past, anders ernaast met een dunne lijn naar het deel. De naam blijft binnen het kader.
  const naam = opties.labels ? t.actieNaam?.(b) : undefined;
  if (naam) {
    const act = frags.filter((f) => {
      const s = st.get(f.bron.id);
      return !!s && s.actie && !s.geest;
    });
    if (act.length && !act.some((f) => st.get(f.bron.id)?.code)) zetNaam(naam, act);
  }
  // V81, F-8 (blinde lezer F, stap M2): een deel zonder code met zijn naam ("lipje"), net zo geplaatst
  if (opties.labels)
    for (const n of b.namen ?? []) {
      const ids = new Set(n.blokken);
      const zicht = frags.filter((f) => ids.has(f.bron.deel) && !st.get(f.bron.id)?.geest);
      if (zicht.length) zetNaam(t.rolLabel(n.rol), zicht, "#555");
    }
  function zetNaam(naam: string, act: Fragment[], lijn = t.actie): void {
    {
      const qs = act.map((f) => f.punten.map(P));
      const groot = qs.reduce((a, q) => (opp2(q) > opp2(a) ? q : a));
      const c0 = zwaartepunt(groot);
      const vrijOp = (c: P2) => !bezet.some((o) => raakt(tekstVak(c, naam, TEKST_MIN), o));
      const inVlak = (c: P2) => {
        const k = tekstVak(c, naam, TEKST_MIN);
        return [[k.x0, k.y0], [k.x1, k.y0], [k.x1, k.y1], [k.x0, k.y1]].every(([px, py]) => binnen(groot, px!, py!));
      };
      if (c0) {
        const dy = TEKST_MIN * 1.25;
        const op = [c0, { x: c0.x, y: c0.y - dy }, { x: c0.x, y: c0.y + dy }, { x: c0.x, y: c0.y - 2 * dy }, { x: c0.x, y: c0.y + 2 * dy }].find((c) => inVlak(c) && vrijOp(c));
        let c = op;
        if (!c) {
          const alle = qs.flat();
          const x0 = Math.min(...alle.map((p) => p.x));
          const x1 = Math.max(...alle.map((p) => p.x));
          const y0 = Math.min(...alle.map((p) => p.y));
          const y1 = Math.max(...alle.map((p) => p.y));
          const w = naam.length * TEKST_MIN * 0.55 + 0.6;
          const g = tekenGebied(t.kader);
          const klem = (p: P2): P2 => ({ x: Math.min(Math.max(p.x, g.x + w / 2), g.x + g.b - w / 2), y: Math.min(Math.max(p.y, g.y + TEKST_MIN), g.y + g.h - TEKST_MIN) });
          const naast = [
            { x: x1 + w / 2 + 2, y: (y0 + y1) / 2 },
            { x: (x0 + x1) / 2, y: y0 - TEKST_MIN - 1.5 },
            { x: x0 - w / 2 - 2, y: (y0 + y1) / 2 },
            { x: (x0 + x1) / 2, y: y1 + TEKST_MIN + 1.5 },
          ].map(klem);
          c = naast.find(vrijOp) ?? naast[0]!;
          uit.push(`<path d="M${n3(c.x)} ${n3(c.y)} L${n3(c0.x)} ${n3(c0.y)}" stroke="${lijn}" stroke-width="0.15" fill="none" data-naamlijn="1"/>`);
        }
        bezet.push(tekstVak(c, naam, TEKST_MIN));
        uit.push(tekstOp(c, naam, TEKST_MIN, "#3a3a3a", true).replace("<text ", `<text data-naam="${esc(naam)}" `));
      }
    }
  }
  void opties.schaal;
  void matRichting;
  return uit;
}

/** Past een tekst (midden op het zwaartepunt) helemaal binnen de veelhoek? */
function pastIn(q: P2[], tekst: string, grootte: number): boolean {
  const c = zwaartepunt(q);
  if (!c) return false;
  const w = tekst.length * grootte * 0.55;
  const h = grootte;
  return [
    [c.x - w / 2, c.y - h / 2],
    [c.x + w / 2, c.y - h / 2],
    [c.x + w / 2, c.y + h / 2],
    [c.x - w / 2, c.y + h / 2],
  ].every(([x, y]) => binnen(q, x!, y!));
}

function zwaartepunt(q: P2[]): P2 | undefined {
  let cx = 0;
  let cy = 0;
  let a = 0;
  q.forEach((p, i) => {
    const r = q[(i + 1) % q.length]!;
    const k = p.x * r.y - r.x * p.y;
    a += k;
    cx += (p.x + r.x) * k;
    cy += (p.y + r.y) * k;
  });
  if (Math.abs(a) < 1e-9) return undefined;
  return { x: cx / (3 * a), y: cy / (3 * a) };
}

function tekstMidden(q: P2[], tekst: string, grootte: number, kleur: string, vet: boolean): string {
  let cx = 0;
  let cy = 0;
  let a = 0;
  q.forEach((p, i) => {
    const r = q[(i + 1) % q.length]!;
    const k = p.x * r.y - r.x * p.y;
    a += k;
    cx += (p.x + r.x) * k;
    cy += (p.y + r.y) * k;
  });
  if (Math.abs(a) < 1e-9) return "";
  cx /= 3 * a;
  cy /= 3 * a;
  return tekstOp({ x: cx, y: cy }, tekst, grootte, kleur, vet);
}

function tekstOp(c: P2, tekst: string, grootte: number, kleur: string, vet: boolean): string {
  return `<text x="${n3(c.x)}" y="${n3(c.y + grootte * 0.35)}" font-family="sans-serif" font-size="${n3(grootte)}" text-anchor="middle" fill="${kleur}"${vet ? ' font-weight="bold"' : ""}>${esc(tekst)}</text>`;
}

/** BT6a (STOP 1): de vaste maten van de pijlen op papier (mm). */
export const PIJL = { recht: 8, kop: 2.5, zigzag: 12, boog: 8, dikte: 0.5 } as const;

/** BT6, BT6a: een pijl op papier. De lijn eindigt altijd in het midden van de basis van de punt (op de as). */
/** De lijn van een pijl op papier, zoals pijlSvg hem tekent (BT6a: een rechte pijl heeft een vaste lengte). */
function pijlLijn(p: BeeldPijl, P: (x: Vec3) => P2): [P2, P2] {
  const a = P(p.van);
  const b = P(p.naar);
  const l = Math.hypot(b.x - a.x, b.y - a.y);
  if (p.soort !== "recht" || l < 1e-6) return [a, b];
  const u = [(b.x - a.x) / l, (b.y - a.y) / l] as const;
  if (p.vast === "eind") return [{ x: b.x - u[0] * PIJL.recht, y: b.y - u[1] * PIJL.recht }, b];
  if (p.vast === "begin") return [a, { x: a.x + u[0] * PIJL.recht, y: a.y + u[1] * PIJL.recht }];
  return [a, b];
}

/** V81, F-6 (stap M2): een tekstmidden dat dichter dan `vrij` mm bij een pijl ligt, schuift van die pijl af. */
function naastPijlen(c: P2, lijnen: [P2, P2][], vrij = 3.5): P2 {
  let p = c;
  for (let n = 0; n < 4; n++) {
    let verschoven = false;
    for (const [a, b] of lijnen) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const l2 = dx * dx + dy * dy;
      const t = l2 < 1e-12 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
      const q = { x: a.x + t * dx, y: a.y + t * dy };
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d >= vrij) continue;
      // van de pijl af; ligt het midden op de pijl: loodrecht erop, naar rechts
      let r: [number, number] = d > 1e-6 ? [(p.x - q.x) / d, (p.y - q.y) / d] : l2 < 1e-12 ? [1, 0] : [-dy / Math.sqrt(l2), dx / Math.sqrt(l2)];
      if (d <= 1e-6 && r[0] < 0) r = [-r[0], -r[1]];
      p = { x: q.x + r[0] * (vrij + 0.5), y: q.y + r[1] * (vrij + 0.5) };
      verschoven = true;
    }
    if (!verschoven) break;
  }
  return p;
}

function pijlSvg(p: BeeldPijl, P: (x: Vec3) => P2, kleur: string): string {
  let a = P(p.van);
  const b = P(p.naar);
  const kop = PIJL.kop;
  const lijnNaarKop = (van: P2, tot: P2, u: [number, number]) => {
    // de lijn stopt in het midden van de basis van de punt
    const e = { x: tot.x - u[0] * kop * 0.95, y: tot.y - u[1] * kop * 0.95 };
    return `M${n3(van.x)} ${n3(van.y)} L${n3(e.x)} ${n3(e.y)}`;
  };
  const l = Math.hypot(b.x - a.x, b.y - a.y);
  if (p.soort === "recht") {
    if (l < 1e-6) return "";
    const u: [number, number] = [(b.x - a.x) / l, (b.y - a.y) / l];
    // BT6a: vaste lengte; aan het begin (aan het actiedeel) of aan het eind (op het doel)
    const L = PIJL.recht;
    const van = p.vast === "eind" ? { x: b.x - u[0] * L, y: b.y - u[1] * L } : a;
    const tot = p.vast === "eind" ? b : p.vast === "begin" ? { x: a.x + u[0] * L, y: a.y + u[1] * L } : b;
    const d = lijnNaarKop(van, tot, u);
    return `<g data-pijl="recht"><path d="${d}" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${kleur}" stroke-width="${PIJL.dikte}" fill="none"/>${punt([tot.x, tot.y], u, kop, kleur)}</g>`;
  }
  if (p.soort === "heenEnTerug") {
    // bouwplan 0.8.6, MH9: heen en terug: een rechte lijn met een punt aan beide einden, ten minste 2 × de rechte pijl
    if (l < 1e-6) return "";
    const u: [number, number] = [(b.x - a.x) / l, (b.y - a.y) / l];
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const L = Math.max(l, 2 * PIJL.recht) / 2;
    const A = { x: m.x - u[0] * L, y: m.y - u[1] * L };
    const B = { x: m.x + u[0] * L, y: m.y + u[1] * L };
    const e = (q: P2, r: [number, number]) => ({ x: q.x - r[0] * kop * 0.95, y: q.y - r[1] * kop * 0.95 });
    const s1 = e(A, [-u[0], -u[1]]);
    const s2 = e(B, u);
    const d = `M${n3(s1.x)} ${n3(s1.y)} L${n3(s2.x)} ${n3(s2.y)}`;
    return `<g data-pijl="heenEnTerug"><path d="${d}" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${kleur}" stroke-width="${PIJL.dikte}" fill="none"/>${punt([B.x, B.y], u, kop, kleur)}${punt([A.x, A.y], [-u[0], -u[1]], kop, kleur)}</g>`;
  }
  if (p.soort === "boog") {
    let v = p.via ? P(p.via) : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 5 };
    // BT6a (STOP 1): een boogpijl is op papier ten minste 8 mm (koorde); een kortere boog wordt om de punt vergroot
    if (l < PIJL.boog) {
      const f = PIJL.boog / Math.max(l, 1e-6);
      const schaal = (q: P2): P2 => ({ x: b.x + (q.x - b.x) * f, y: b.y + (q.y - b.y) * f });
      if (l < 1e-6) return "";
      v = schaal(v);
      a = schaal(a);
    }
    // BT6a: een boog blijft op papier zichtbaar krom: het hoogste punt ligt ten minste 1/4 van de koorde naast de koorde
    {
      const k = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const n = { x: -(b.y - a.y) / k, y: (b.x - a.x) / k };
      const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const h = (v.x - m.x) * n.x + (v.y - m.y) * n.y;
      const min = k / 4;
      if (Math.abs(h) < min) {
        // de kant van de wereld-boog; zonder kant: naar boven op papier
        const teken = Math.abs(h) > 1e-6 ? Math.sign(h) : n.y < 0 ? 1 : -1;
        v = { x: m.x + n.x * min * teken, y: m.y + n.y * min * teken };
      }
    }
    const c = { x: 2 * v.x - (a.x + b.x) / 2, y: 2 * v.y - (a.y + b.y) / 2 };
    // de raaklijn aan het eind (b − c) is de as van de punt; de kromme stopt op de basis van de punt
    const tl = Math.hypot(b.x - c.x, b.y - c.y) || 1;
    const u: [number, number] = [(b.x - c.x) / tl, (b.y - c.y) / tl];
    const e = { x: b.x - u[0] * kop * 0.95, y: b.y - u[1] * kop * 0.95 };
    const boog = `M${n3(a.x)} ${n3(a.y)} Q${n3(c.x)} ${n3(c.y)} ${n3(e.x)} ${n3(e.y)}`;
    return `<g data-pijl="boog"><path d="${boog}" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="${boog}" stroke="${kleur}" stroke-width="${PIJL.dikte}" fill="none"/>${punt([b.x, b.y], u, kop, kleur)}</g>`;
  }
  if (p.soort === "zigzag") {
    // BT6a: vaste lengte, gecentreerd op het midden van van–naar; recht in en uit, zodat beide punten op de as staan
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const u: [number, number] = l > 1e-6 ? [(b.x - a.x) / l, (b.y - a.y) / l] : [1, 0];
    const L = PIJL.zigzag / 2;
    const A = { x: m.x - u[0] * L, y: m.y - u[1] * L };
    const B = { x: m.x + u[0] * L, y: m.y + u[1] * L };
    const r = kop * 0.95;
    const in1 = { x: A.x + u[0] * (r + 1.2), y: A.y + u[1] * (r + 1.2) };
    const uit1 = { x: B.x - u[0] * (r + 1.2), y: B.y - u[1] * (r + 1.2) };
    const z = zigzag([in1.x, in1.y], [uit1.x, uit1.y], 3, 1.1);
    const pts = [{ x: A.x + u[0] * r, y: A.y + u[1] * r }, ...z.map(([x, y]) => ({ x, y })), { x: B.x - u[0] * r, y: B.y - u[1] * r }];
    return `<g data-pijl="zigzag"><path d="${pad(pts, false)}" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linejoin="round"/><path d="${pad(pts, false)}" stroke="${kleur}" stroke-width="${PIJL.dikte}" fill="none" stroke-linejoin="round"/>${punt([B.x, B.y], u, kop, kleur)}${punt([A.x, A.y], [-u[0], -u[1]], kop, kleur)}</g>`;
  }
  // draai: een boog boven het werkstuk met "180°"; de punt volgt de raaklijn
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const h = Math.max(5, l * 0.35);
  const c = { x: m.x, y: m.y - 2 * h };
  const tl = Math.hypot(b.x - c.x, b.y - c.y) || 1;
  const u: [number, number] = [(b.x - c.x) / tl, (b.y - c.y) / tl];
  const e = { x: b.x - u[0] * kop * 0.95, y: b.y - u[1] * kop * 0.95 };
  return `<g data-pijl="draai"><path d="M${n3(a.x)} ${n3(a.y)} Q${n3(c.x)} ${n3(c.y)} ${n3(e.x)} ${n3(e.y)}" stroke="${kleur}" stroke-width="${PIJL.dikte}" fill="none"/>${punt([b.x, b.y], u, kop, kleur)}<text x="${n3(m.x)}" y="${n3(m.y - h - 1.5)}" font-family="sans-serif" font-size="3" text-anchor="middle" font-weight="bold" fill="${kleur}">${esc(p.tekst ?? "180°")}</text></g>`;
}

/**
 * BT8, BT8a (STOP 1): een maatlijn met hulplijnen en het getal (3 mm hoog). De hulplijnen lopen in het vlak van wat
 * gemeten wordt (`opzij`, in de wereld), dus onder dezelfde hoek als dat vlak in de tekening.
 */
function maatSvg(m: BeeldMaat, P: (x: Vec3) => P2, midden: P2, t: BeeldTeken): string {
  const a = P(m.van);
  const b = P(m.naar);
  const l = Math.hypot(b.x - a.x, b.y - a.y);
  if (l < 0.3) return "";
  const u = { x: (b.x - a.x) / l, y: (b.y - a.y) / l };
  // de richting van de hulplijnen: in het vlak (opzij), anders loodrecht op papier, van het midden af
  let nrm = { x: -u.y, y: u.x };
  const zij = m.opzij ?? opzijVan(m);
  if (zij) {
    const q = P([m.van[0] + zij[0] * 10, m.van[1] + zij[1] * 10, m.van[2] + zij[2] * 10]);
    const ql = Math.hypot(q.x - a.x, q.y - a.y);
    if (ql > 1e-6 && Math.abs(((q.x - a.x) * u.y - (q.y - a.y) * u.x) / ql) > 0.25) nrm = { x: (q.x - a.x) / ql, y: (q.y - a.y) / ql };
  } else {
    const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    if ((c.x - midden.x) * nrm.x + (c.y - midden.y) * nrm.y < 0) nrm = { x: -nrm.x, y: -nrm.y };
  }
  const off = 3;
  const A = { x: a.x + nrm.x * off, y: a.y + nrm.y * off };
  const B = { x: b.x + nrm.x * off, y: b.y + nrm.y * off };
  const hulp = `M${n3(a.x + nrm.x * 0.6)} ${n3(a.y + nrm.y * 0.6)} L${n3(A.x + nrm.x)} ${n3(A.y + nrm.y)} M${n3(b.x + nrm.x * 0.6)} ${n3(b.y + nrm.y * 0.6)} L${n3(B.x + nrm.x)} ${n3(B.y + nrm.y)}`;
  const kop = Math.min(1.2, l / 3);
  const binnenPijl = l > 3 ? `${punt([A.x, A.y], [-u.x, -u.y], kop, KLEUR.maat)}${punt([B.x, B.y], [u.x, u.y], kop, KLEUR.maat)}` : `${punt([A.x, A.y], [u.x, u.y], 1.2, KLEUR.maat)}${punt([B.x, B.y], [-u.x, -u.y], 1.2, KLEUR.maat)}`;
  const tekst = m.tegen ? m.tegen : t.getal(m.waarde);
  const T = { x: (A.x + B.x) / 2 + nrm.x * 2.6, y: (A.y + B.y) / 2 + nrm.y * 2.6 + 1 };
  return `<g data-maat="${esc(m.naam)}"><path d="${hulp} M${n3(A.x)} ${n3(A.y)} L${n3(B.x)} ${n3(B.y)}" stroke="${KLEUR.maat}" stroke-width="0.15" fill="none"/>${binnenPijl}<rect x="${n3(T.x - tekst.length * 0.9 - 0.4)}" y="${n3(T.y - 2.5)}" width="${n3(tekst.length * 1.8 + 0.8)}" height="3.3" rx="0.5" fill="#ffffff" fill-opacity="0.9"/><text x="${n3(T.x)}" y="${n3(T.y)}" font-family="sans-serif" font-size="3" text-anchor="middle" fill="${KLEUR.maat}">${esc(tekst)}</text></g>`;
}

/** BT8a: zonder opgegeven richting: horizontaal en loodrecht op de maat (een maat op een liggend vlak). */
function opzijVan(m: BeeldMaat): Vec3 | undefined {
  const d: Vec3 = [m.naar[0] - m.van[0], m.naar[1] - m.van[1], m.naar[2] - m.van[2]];
  const l = Math.hypot(...d);
  if (l < 1e-9 || Math.abs(d[1]) / l > 0.9) return undefined;
  const z: Vec3 = [-d[2] / l, 0, d[0] / l];
  return z;
}

/** BT11: de oriëntatiekubus (6 mm): V = voor, B = boven; na omdraaien ligt B onder (gestreept). */
function kubusSvg(b: Beeld, x: number, y: number): string {
  const m = KIJK_MAT[b.camera];
  const z = 9 / 1.9; // H25.8: groot genoeg voor letters van 2,8 mm
  // HS6, J-9 (bouwplan 0.8.7): staat de doos gedraaid in het beeld (de bodem A heeft een matrix), dan draait de kubus mee:
  // V blijft de voorkant van de doos
  const r = b.delen.find((d) => d.blok.code === "A" && d.blok.vorm)?.blok.vorm?.matrix;
  const draai = (p: Vec3): Vec3 => (r ? [r[0] * (p[0] - 0.5) + r[1] * (p[1] - 0.5) + r[2] * (p[2] - 0.5) + 0.5, r[4] * (p[0] - 0.5) + r[5] * (p[1] - 0.5) + r[6] * (p[2] - 0.5) + 0.5, r[8] * (p[0] - 0.5) + r[9] * (p[1] - 0.5) + r[10] * (p[2] - 0.5) + 0.5] : p);
  const hoek = (p: Vec3) => {
    const q = projecteer(matPunt(m, draai(p)));
    return { x: q.x, y: q.y };
  };
  const zijden: { naam: string; n: Vec3; punten: Vec3[] }[] = [
    { naam: "boven", n: [0, 1, 0], punten: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]] },
    { naam: "onder", n: [0, -1, 0], punten: [[0, 0, 0], [0, 0, 1], [1, 0, 1], [1, 0, 0]] },
    { naam: "voor", n: [0, 0, 1], punten: [[0, 0, 1], [0, 1, 1], [1, 1, 1], [1, 0, 1]] },
    { naam: "achter", n: [0, 0, -1], punten: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]] },
    { naam: "rechts", n: [1, 0, 0], punten: [[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]] },
    { naam: "links", n: [-1, 0, 0], punten: [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]] },
  ];
  const alle = zijden.flatMap((s) => s.punten.map(hoek));
  const mx = Math.min(...alle.map((p) => p.x));
  const my = Math.min(...alle.map((p) => p.y));
  const P = (p: Vec3) => {
    const q = hoek(p);
    return { x: x + (q.x - mx) * z, y: y + (q.y - my) * z };
  };
  // B (boven van het werkstuk): de bovenkant, of na omdraaien de onderkant
  const bNaam = b.omgedraaid ? "onder" : "boven";
  const uit: string[] = [];
  const achter: string[] = [];
  const zichtbaar: P2[] = [];
  const verborgen: { q: P2[]; label: string }[] = [];
  const midden = (q: P2[]) => ({ x: q.reduce((t, p) => t + p.x, 0) / q.length, y: q.reduce((t, p) => t + p.y, 0) / q.length });
  for (const s of zijden) {
    const sn = s.n;
    const n = matRichting(m, r ? [r[0] * sn[0] + r[1] * sn[1] + r[2] * sn[2], r[4] * sn[0] + r[5] * sn[1] + r[6] * sn[2], r[8] * sn[0] + r[9] * sn[1] + r[10] * sn[2]] : sn);
    const zicht = n[0] + n[1] + n[2] > 1e-6;
    const q = s.punten.map(P);
    const label = s.naam === bNaam ? "B" : s.naam === "voor" ? "V" : "";
    if (zicht) uit.push(`<path d="${pad(q)}" fill="${label ? "#ffffff" : "#eeeeee"}" stroke="#555" stroke-width="0.15"/>`);
    // W10 (STOP 2): een verborgen zijde (V van achter gezien) staat gestippeld bovenop, anders dekken de zichtbare vlakken hem
    else if (label) achter.push(`<path d="${pad(q)}" fill="none" stroke="#888" stroke-width="0.12" stroke-dasharray="0.5 0.4"/>`);
    if (label && zicht) {
      uit.push(tekstMidden(q, label, TEKST_MIN, "#222", true));
      zichtbaar.push(midden(q));
    } else if (label) verborgen.push({ q, label });
  }
  // een verborgen letter alleen als hij niet over een zichtbare letter valt (de kubus na omdraaien: B onder, V voor)
  for (const v of verborgen) if (zichtbaar.every((c) => Math.hypot(c.x - midden(v.q).x, c.y - midden(v.q).y) > TEKST_MIN * 1.2)) achter.push(tekstMidden(v.q, v.label, TEKST_MIN, "#888", true));
  return `<g data-kubus="${b.omgedraaid ? "omgedraaid" : "boven"}"${r ? ' data-kubus-draai="1"' : ""}>${uit.join("")}${achter.join("")}</g>`;
}

let teller = 0;

/** H25: één beeld als SVG in zijn kader. */
export function beeldSvg(b: Beeld, t: BeeldTeken): string {
  const k = t.kader;
  const id = `b${(teller++).toString(36)}`;
  // V166: geen streepjes op een rond vlak van facetten
  const vh = gladdeNaden(veelhoekenVan(b), b.camera);
  const st = stijlen(b, vh);
  const frags = bspVolgorde(vh, b.camera);
  const m = KIJK_MAT[b.camera];
  // de omhulling op papier (vóór schalen) van alles wat getekend wordt
  const wereld: Vec3[] = puntenVanBeeld(b);
  const pr = wereld.map((p) => projecteer(matPunt(m, p)));
  const minX = Math.min(...pr.map((p) => p.x));
  const maxX = Math.max(...pr.map((p) => p.x));
  const minY = Math.min(...pr.map((p) => p.y));
  const maxY = Math.max(...pr.map((p) => p.y));
  // het tekengebied (gelijk aan camera.ts): onder de rij met letter en symbolen
  const g = t.klein ? { x: k.x + 1, y: k.y + 1, b: k.b - 2, h: k.h - 2 } : tekenGebied(k);
  // zonder schaal (locator, legenda): passend in het kader
  const s = b.schaal ?? Math.min(g.b / Math.max(maxX - minX, 1e-6), g.h / Math.max(maxY - minY, 1e-6));
  // SH3: met een loep schuift de tekening naar links en staat de loep rechts, als er plaats is
  const breed = (maxX - minX) * s;
  const metLoep = !!b.loep && !t.klein && g.b - breed >= 2 * loepStraal(k) + 4;
  const cx = metLoep ? g.x + breed / 2 + 1 : g.x + g.b / 2;
  const cy = g.y + g.h / 2;
  const ox = cx - ((minX + maxX) / 2) * s;
  const oy = cy - ((minY + maxY) / 2) * s;
  const Pk = (p: Vec3): P2 => {
    const q = projecteer(p);
    return { x: ox + q.x * s, y: oy + q.y * s };
  };
  const P = (p: Vec3): P2 => Pk(matPunt(m, p));
  const uit: string[] = [`<defs><clipPath id="${id}"><rect x="${n3(k.x)}" y="${n3(k.y)}" width="${n3(k.b)}" height="${n3(k.h)}"/></clipPath></defs>`, `<g clip-path="url(#${id})" data-beeld="${b.id}">`];
  // BT10 (STOP 1): de tafel onder het werkstuk; waar voor is, toont de oriëntatiekubus (geen tekst "VOOR")
  if (wereld.length) {
    const ymin = Math.min(...vh.flatMap((v) => v.punten.map((p) => p[1])));
    const xs = vh.flatMap((v) => v.punten.map((p) => p[0]));
    const zs = vh.flatMap((v) => v.punten.map((p) => p[2]));
    const r = TAFEL_RAND;
    const [x0, x1, z0, z1] = [Math.min(...xs) - r, Math.max(...xs) + r, Math.min(...zs) - r, Math.max(...zs) + r];
    const hoeken: Vec3[] = [[x0, ymin - 0.3, z0], [x1, ymin - 0.3, z0], [x1, ymin - 0.3, z1], [x0, ymin - 0.3, z1]];
    uit.push(`<path d="${pad(hoeken.map(P))}" fill="${KLEUR.tafel}" stroke="#dedad2" stroke-width="0.3" data-tafel="1"/>`);
  }
  // BT12 (O17): geen label op een pijl: vakjes van 2 mm langs elke pijl
  const bezet: Vak[] = b.pijlen.flatMap((p) => {
    const lijn = [p.van, ...(p.via ? [p.via] : []), p.naar].map(P);
    return lijn.slice(1).flatMap((e, i) => [0, 0.25, 0.5, 0.75, 1].map((f) => ({ x: lijn[i]!.x + (e.x - lijn[i]!.x) * f, y: lijn[i]!.y + (e.y - lijn[i]!.y) * f }))).map((c) => ({ x0: c.x - 1, x1: c.x + 1, y0: c.y - 1, y1: c.y + 1 }));
  });
  // V43, D-2 (blinde lezer D, stap M2): geen label of naam onder de loep (die komt er later overheen)
  if (b.loep && !t.klein) {
    const c = loepMidden(b, frags, P, k, metLoep, Pk);
    const r = loepStraal(k);
    bezet.push({ x0: c.x - r, x1: c.x + r, y0: c.y - r, y1: c.y + r });
  }
  uit.push(...tekenStukken(frags, st, Pk, t, b, { labels: !t.klein, schaal: s, bezet }));
  // HS6, V126 (bouwplan 0.8.7): de bovenkant van een deel onder het actiedeel, gestippeld in de actiekleur
  for (const d of b.delen.filter((x) => x.doorzien)) {
    const [l, h] = [d.blok.min, d.blok.max];
    const q = ([[l[0], h[1], l[2]], [h[0], h[1], l[2]], [h[0], h[1], h[2]], [l[0], h[1], h[2]]] as Vec3[]).map((p) => P(p));
    uit.push(`<path d="${pad(q)}" fill="none" stroke="${t.actie}" stroke-width="0.3" stroke-dasharray="0.6 0.5" data-doorzien="1"/>`);
  }
  // HM6: het doelvak (streeplijn in de actiekleur) met het nummer
  // V81, F-6: meer doelvakken (elk dekseltje zijn eigen vak)
  for (const vak of [b.vak, ...(b.vakken ?? [])]) {
    if (!vak) continue;
    const q = vak.punten.map(P);
    uit.push(`<path d="${pad(q)}" fill="none" stroke="${t.actie}" stroke-width="0.4" stroke-dasharray="1.5 1" data-vak="1"/>`);
    // V81, F-6 (stap M2): een nummer onder een pijl schuift opzij (de pijl naar een dekseltje eindigt midden in zijn vak)
    const c = vak.nummer ? zwaartepunt(q) : undefined;
    if (c && vak.nummer) uit.push(tekstOp(naastPijlen(c, b.pijlen.map((x) => pijlLijn(x, P))), t.inTaal ? t.inTaal(vak.nummer) : vak.nummer, 4, t.actie, true).replace("<text", '<text data-vaknummer="1"'));
  }
  // BT7: richtlijnen
  for (const r of b.richtlijnen) {
    const a = P(r.van);
    const c = P(r.naar);
    // IZ9, IZ10 (bouwplan 0.8.7): een rillijn op het vel: gestreept en donker (zoals de rillijn in de uitslag)
    if (r.ril) uit.push(`<path d="M${n3(a.x)} ${n3(a.y)} L${n3(c.x)} ${n3(c.y)}" stroke="${KLEUR.lijn}" stroke-width="0.3" stroke-dasharray="2.5 1.2" fill="none" data-ril="1"/>`);
    else uit.push(`<path d="M${n3(a.x)} ${n3(a.y)} L${n3(c.x)} ${n3(c.y)}" stroke="${t.actie}" stroke-width="0.15" stroke-dasharray="1 1" fill="none" data-richtlijn="1"/>`);
  }
  // BB6: breuklijn van een afgebroken vel
  for (const p of b.papier.filter((x) => x.breuk)) {
    const [a, c] = p.breuk!.map(P) as [P2, P2];
    const z = zigzag([a.x, a.y], [c.x, c.y], 2, 1.3);
    uit.push(`<path d="${pad(z.map(([x, y]) => ({ x, y })), false)}" stroke="#ffffff" stroke-width="1.4" fill="none"/><path d="${pad(z.map(([x, y]) => ({ x, y })), false)}" stroke="#333" stroke-width="0.25" fill="none" data-breuk="1"/>`);
  }
  for (const p of b.pijlen) uit.push(pijlSvg(p, P, t.actie));
  const midden = { x: cx, y: cy };
  // SH3: met een loep staan de maten in de loep (daar zijn ze leesbaar)
  // SH3b: een maat buiten de loep die op papier ten minste 8 mm is, staat in het beeld zelf
  const inLoep = (x: BeeldMaat) => !!b.loep && [x.van, x.naar].every((p) => Math.hypot(p[0] - b.loep!.midden[0], p[1] - b.loep!.midden[1], p[2] - b.loep!.midden[2]) <= b.loep!.straal * 1.05);
  for (const x of b.maten) if (!b.loep || (!inLoep(x) && x.waarde * s >= 8)) uit.push(maatSvg(x, P, midden, t));
  // SH3: de loep
  if (b.loep) uit.push(loepSvg(b, frags, st, P, t, k, { minX: ox + minX * s, maxX: ox + maxX * s, minY: oy + minY * s, maxY: oy + maxY * s }, metLoep, Pk));
  uit.push("</g>");
  if (t.klein) return uit.join("\n");
  // LY3: de letter; 3.3: de symbolen rechtsboven; BT5: "doorzichtig" bij een geest
  if (t.letter !== false) uit.push(`<text x="${n3(k.x + 1.5)}" y="${n3(k.y + 5)}" font-family="sans-serif" font-size="4" font-weight="bold" fill="#111">${esc(b.id)}</text>`);
  const symbolen = [...b.symbolen];
  if ((b.delen.some((d) => d.geest) || b.papier.some((p) => p.geest)) && !symbolen.some((x) => x.soort === "geest")) symbolen.push({ soort: "geest" });
  symbolen.forEach((x, i) => uit.push(symboolSvg(x.soort, k.x + k.b - 7.5 - i * 9.5, k.y + 1, 6, { actie: t.actie, lijm: t.lijm }, x.tekst !== undefined && t.inTaal ? t.inTaal(x.tekst) : x.tekst)));
  // BT11: oriëntatiekubus linksonder
  uit.push(kubusSvg(b, k.x + 1.5, k.y + k.h - 11));
  return uit.join("\n");
}

/** SH3, SH3c: de loep is 30 mm op papier (LOEP_STRAAL); in een klein kader (legenda) kleiner, zodat hij erin past. */
function loepStraal(k: Kader): number {
  return Math.min(LOEP_STRAAL, (k.h - 12) / 2);
}

/** SH3a: het midden van de loep (in mm op de pagina). */
function loepMidden(b: Beeld, frags: Fragment[], P: (p: Vec3) => P2, k: Kader, rechts: boolean, Pkam: (p: Vec3) => P2): P2 {
  const l = b.loep!;
  const r = loepStraal(k);
  const doel = P(l.midden);
  const kandidaten = rechts ? [{ x: k.x + k.b - r - 2, y: Math.min(Math.max(doel.y, k.y + r + 8), k.y + k.h - r - 2) }] : [
    { x: k.x + k.b / 2, y: k.y + r + 8 },
    { x: k.x + k.b / 2, y: k.y + k.h - r - 2 },
    { x: k.x + k.b - r - 2, y: k.y + r + 8 },
    { x: k.x + r + 2, y: k.y + r + 8 },
    { x: k.x + k.b - r - 2, y: k.y + k.h - r - 2 },
    { x: k.x + r + 2, y: k.y + k.h - r - 10 },
  ];
  // SH3a (STOP 1): de loep op de plaats waar hij het minst van de tekening bedekt (punten in de cirkel getest op de
  // getekende vlakken), en niet op het detail zelf
  const vlak = frags.map((f) => f.punten.map(Pkam));
  const bedekt = (c: P2) => {
    let n = 0;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const x = c.x + (i / 4) * r * 0.95;
      const y = c.y + (j / 4) * r * 0.95;
      if ((x - c.x) ** 2 + (y - c.y) ** 2 > r * r) continue;
      if (vlak.some((q) => binnen(q, x, y))) n++;
    }
    return n + (Math.hypot(c.x - doel.x, c.y - doel.y) < r + 3 ? 1000 : 0);
  };
  return rechts ? kandidaten[0]! : [...kandidaten].sort((a, b2) => bedekt(a) - bedekt(b2))[0]!;
}

function loepSvg(b: Beeld, frags: Fragment[], st: Map<string, Stijl>, P: (p: Vec3) => P2, t: BeeldTeken, k: Kader, geo: { minX: number; maxX: number; minY: number; maxY: number }, rechts: boolean, Pkam: (p: Vec3) => P2): string {
  const l = b.loep!;
  const r = loepStraal(k);
  void geo;
  const doel = P(l.midden);
  const c = loepMidden(b, frags, P, k, rechts, Pkam);
  const v = l.vergroting;
  const s = (b.schaal ?? 1) * v;
  const m = KIJK_MAT[b.camera];
  const md = projecteer(matPunt(m, l.midden));
  const Pk = (p: Vec3): P2 => {
    const q = projecteer(p);
    return { x: c.x + (q.x - md.x) * s, y: c.y + (q.y - md.y) * s };
  };
  const id = `l${(teller++).toString(36)}`;
  const binnenLoep = tekenStukken(frags, st, Pk, t, b, { labels: false, schaal: s, venster: { x0: c.x - r, y0: c.y - r, x1: c.x + r, y1: c.y + r } });
  const Pw = (p: Vec3) => Pk(matPunt(m, p));
  // in de loep alleen de maten van het detail (binnen de loep)
  const binnenL = (x: BeeldMaat) => [x.van, x.naar].every((p) => Math.hypot(p[0] - l.midden[0], p[1] - l.midden[1], p[2] - l.midden[2]) <= l.straal * 1.05);
  const maten = b.maten.filter(binnenL).map((x) => maatSvg(x, Pw, c, t));
  // SU1: richtlijnen (sneden) ook in de loep
  for (const r of b.richtlijnen) {
    const a0 = Pw(r.van);
    const c0 = Pw(r.naar);
    maten.unshift(`<path d="M${n3(a0.x)} ${n3(a0.y)} L${n3(c0.x)} ${n3(c0.y)}" stroke="${r.ril ? KLEUR.lijn : t.actie}" stroke-width="0.5" stroke-dasharray="${r.ril ? "2.5 1.2" : "1.2 0.8"}" fill="none" ${r.ril ? 'data-ril="1"' : 'data-richtlijn="1"'}/>`);
  }
  const klein = l.straal * (b.schaal ?? 1);
  const d = { x: c.x - doel.x, y: c.y - doel.y };
  const dl = Math.hypot(d.x, d.y) || 1;
  const rand = { x: c.x - (d.x / dl) * r, y: c.y - (d.y / dl) * r };
  const plek = { x: doel.x + (d.x / dl) * klein, y: doel.y + (d.y / dl) * klein };
  return [
    `<g data-loep="${v}:1">`,
    `<circle cx="${n3(doel.x)}" cy="${n3(doel.y)}" r="${n3(klein)}" fill="none" stroke="#333" stroke-width="0.25"/>`,
    `<path d="M${n3(plek.x)} ${n3(plek.y)} L${n3(rand.x)} ${n3(rand.y)}" stroke="#333" stroke-width="0.25"/>`,
    `<circle cx="${n3(c.x)}" cy="${n3(c.y)}" r="${n3(r)}" fill="#ffffff" stroke="none"/>`,
    `<defs><clipPath id="${id}"><circle cx="${n3(c.x)}" cy="${n3(c.y)}" r="${n3(r)}"/></clipPath></defs>`,
    `<g clip-path="url(#${id})"><rect x="${n3(c.x - r)}" y="${n3(c.y - r)}" width="${n3(2 * r)}" height="${n3(2 * r)}" fill="${KLEUR.tafel}"/>${binnenLoep.join("")}${maten.join("")}</g>`,
    `<circle cx="${n3(c.x)}" cy="${n3(c.y)}" r="${n3(r)}" fill="none" stroke="#333" stroke-width="0.4"/>`,
    `<rect x="${n3(c.x - 4)}" y="${n3(c.y + r - 2.6)}" width="8" height="4" rx="1" fill="#ffffff" stroke="#333" stroke-width="0.25"/>`,
    `<text x="${n3(c.x)}" y="${n3(c.y + r + 0.4)}" font-family="sans-serif" font-size="2.8" text-anchor="middle" font-weight="bold" fill="#222">${v}:1</text>`,
    `</g>`,
  ].join("");
}
