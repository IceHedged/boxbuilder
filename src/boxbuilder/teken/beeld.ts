// H25.2 (plan 0.8, N38–N41, BT1–BT11): één beeld → SVG. Drie kanalen: vulkleur = materiaal, contour = actie,
// arcering = lijm. Geesten doorzichtig; de tekenvolgorde uit de BSP-boom (TV1). Elk beeld heeft een tafel (BT10),
// een oriëntatiekubus (BT11), zijn letter en zijn symbolen (3.3); een klein detail een loep (SH3). Zonder DOM.
import { TOON_KORT, type Beeld, type BeeldDeel, type BeeldMaat, type BeeldPapier, type BeeldPijl, type Materiaal, type Vouw } from "../kern/instructie/handeling";
import { lijmPunten } from "../kern/instructie/lijmrand";
import { boogPunt, boogVanVouw } from "../kern/instructie/vouw";
import { KLEUR, tint } from "../kern/instructie/kleur";
import { eigenKarton, gladdeNaden, teZien, veelhoekenVan, zichtbaarKarton, type Veelhoek } from "../kern/instructie/raster";
import { GROEP_LUS } from "../kern/modulair/module/gedeeld";
import { matPunt, matRichting, type Vec3 } from "../kern/ruimte";
import { KIJK_MAT, projecteer, vlakkenVan } from "../kern/zicht";
import { bspVolgorde, type Fragment } from "./bsp";
import { LOEP_STRAAL, puntenVanBeeld, TAFEL_RAND, tekenGebied } from "../kern/instructie/camera";
import { breedtePt } from "../../gedeeld/lettertype/maten";
import { afstandTotLijn, afstandTotRand, bijRand, dichterDan, kruisen, lijnDoorVak, lijnenDichterDan, lijnInVak, omhullingVan, Rooster, type P2, type Vak } from "./meetkunde";
import { DRAAIPUNT_STRAAL, draaipuntSvg, punt, DROGEN_TEKST, symboolSvg, zigzag } from "./symbolen";

const n3 = (n: number) => String(Math.round(n * 1000) / 1000 + 0);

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
  rolLabel: (rol: string, nr?: number) => string;
  /** BR1a (V7): het label van een paneel op een vel met meer panelen: "op BV". */
  opLabel: (code: string) => string;
  /** BT13: de naam van het actiedeel zonder code (de P-code van een vel, "lusje", "band"). */
  actieNaam?: (b: Beeld) => string | undefined;
  getal: (n: number) => string;
  /** HM6 (0.9.7, V700): het nummer van een doelvak in woorden: "vak 1". */
  vakLabel?: (nummer: string) => string;
  /** Stap M (Engelse PDF): een tekst uit de kern in de taal ("24 u" bij een symbool, "1, 2 en 3" bij een doelvak). */
  inTaal?: (tekst: string) => string;
  /** BT11 (0.9.7, V907): de letters van voor en boven op de kubus, bij het woord in de taal: V en B, in het Engels F en T. */
  kubusLetters?: { voor: string; boven: string };
  /** LY3: de letter linksboven (standaard aan). */
  letter?: boolean;
  /** H25.13 (bouwplan 0.9, ronde 0.9.0): de beeldtaal van de kaarten met `herzien` (HT1–HT7); de 19 oude kaarten niet (G22). */
  herzien?: boolean;
  /** O-096-96 k (0.9.7, V736): een voorbeeld in de legenda heeft geen rij symbolen (het oog van een geest). */
  zonderSymbolen?: boolean;
  /** V911 (0.9.7): het voorbeeld van de loep in de legenda: een vaste straal (mm) zonder rij erboven, en geen kubus over K1. */
  loepStraal?: number;
  zonderKubus?: boolean;
  /** LY1: een kleine tekening (locator, legenda): geen kubus, symbolen, tafeltekst; de schaal past in het kader. */
  klein?: boolean;
  /**
   * HS26, BC39 (bouwplan 0.8.8): krijgt het tekenen een verslag mee, dan schrijft het daarin waar elke tekst, elk
   * symbool, de loep en elke pijl op papier liggen. Alleen lezen: de tekening hangt er niet van af.
   */
  verslag?: BeeldVerslag;
  /**
   * G19 (bouwplan 0.8.8, stap H): alleen de plaats van teksten, symbolen en lijnen telt (BC39). Patronen (weefsel,
   * stippels, arcering) en de inhoud van de loep blijven weg; zij schrijven niets in het verslag.
   */
  alleenPlaats?: boolean;
}

export type { Vak };

/** HS26, BC39: wat een beeld op papier zet en wat een label niet mag raken. */
export interface BeeldVerslag {
  /** `lijn`: de korte lijn naar het deel; `eigenDelen`: de delen van de tekst; `eindDelen`: wat vooraan ligt waar de lijn eindigt. */
  /** `los` (O-096-82): hoe ver een getal zonder korte lijn van zijn maatlijn staat (mm op papier). */
  teksten: { tekst: string; soort: "code" | "label" | "naam" | "vaknummer" | "maat" | "hoek"; vak: Vak; lijn?: [P2, P2]; eigenDelen?: string[]; eindDelen?: string[]; op?: LijnSoort[]; deel?: string; groep?: string; los?: number }[];
  hindernissen: { soort: "symbool" | "letter" | "kubus" | "loep" | "loepvak" | "loepdoel" | "pijl" | "nummer" | "draaipunt"; vak?: Vak; cirkel?: { x: number; y: number; r: number }; lijn?: P2[] }[];
  /**
   * HT3 (H25.13, 0.9.0): het beeld is getekend met de strengere regels van `herzien`: `op` (de lijnen onder een tekst),
   * `deel` (de plaat van een code) en `groep` (twee regels van één label) zijn ingevuld en BC39 keurt ze.
   */
  streng?: boolean;
}

/**
 * H25.13, HT3 a (bouwplan 0.9, ronde 0.9.0): de lijnen waar een label niet op ligt: de getekende rand van een deel (ook
 * de gestreepte rand van een geest), een maatlijn en een middenlijn; ook de korte lijn van een getal of een nummer dat
 * naast zijn plaats staat (`verwijslijn`). In het verslag: `op` van een tekst.
 */
export type LijnSoort = "rand" | "geestrand" | "maatlijn" | "middenlijn" | "verwijslijn";

/** HT3 c (H25.13, 0.9.0): een label op een arcering heeft een witte rand van 0,4 mm. */
export const WITTE_RAND = 0.4;

/** HT3 b (H25.13, 0.9.0): tussen twee labels is ten minste 1 mm lucht. */
export const LABEL_LUCHT = 1;

/** H25.8: tekst ten minste 2,8 mm (8 pt), ook codes, rolnamen en de letters van de kubus. */
export const TEKST_MIN = 2.8;

function esc(t: string): string {
  return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function pad(p: P2[], sluit = true): string {
  return p.map((q, i) => `${i ? "L" : "M"}${n3(q.x)} ${n3(q.y)}`).join(" ") + (sluit ? " Z" : "");
}

function opp2(p: readonly P2[]): number {
  let a = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i]!;
    const r = p[(i + 1) % p.length]!;
    a += q.x * r.y - r.x * q.y;
  }
  return Math.abs(a) / 2;
}

/** De n grootste veelhoeken, van groot naar klein (gelijke in hun eigen volgorde). */
const grootsteEerst = (stukken: readonly P2[][], n: number): P2[][] => stukken.map((q) => ({ q, a: opp2(q) })).sort((x, y) => y.a - x.a).slice(0, n).map((x) => x.q);

/** De lijnstukken van een lijn van punten. */
const lijnstukkenVan = (l: readonly P2[]): [P2, P2][] => l.slice(1).map((e, i) => [l[i]!, e]);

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

/** H27.27, W17 (0.9.4): de glans van de acrylspiegel: witte strepen op −35°, om de 3,3 mm, afwisselend 0,5 en 0,25 dik. */
export function glans(p: P2[], venster?: Venster): string {
  const l = lijnenIn(p, 3.3, -35, venster);
  const pad2 = (x: [P2, P2][]) => x.map(([a, b]) => `M${n3(a.x)} ${n3(a.y)} L${n3(b.x)} ${n3(b.y)}`).join(" ");
  const [dik, dun] = [l.filter((_, i) => i % 2 === 0), l.filter((_, i) => i % 2 === 1)];
  return [dik.length ? `<path d="${pad2(dik)}" stroke="#ffffff" stroke-width="0.5" fill="none" data-glans="1"/>` : "", dun.length ? `<path d="${pad2(dun)}" stroke="#ffffff" stroke-width="0.25" fill="none" data-glans="1"/>` : ""].join("");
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

/** Het deel van een vlak binnen een bol vlak `om` (Sutherland–Hodgman). */
export function knipVlak(p: P2[], om: P2[]): P2[] {
  const draai = om.reduce((s, a, i) => { const c = om[(i + 1) % om.length]!; return s + a.x * c.y - c.x * a.y; }, 0) >= 0 ? 1 : -1;
  let uit = p;
  for (let i = 0; i < om.length && uit.length; i++) {
    const a = om[i]!;
    const c = om[(i + 1) % om.length]!;
    const d = (q: P2) => draai * ((c.x - a.x) * (q.y - a.y) - (c.y - a.y) * (q.x - a.x));
    uit = uit.flatMap((q, j) => {
      const r = uit[(j + 1) % uit.length]!;
      const [x, y] = [d(q), d(r)];
      const f = x / (x - y);
      return [...(x >= 0 ? [q] : []), ...(x >= 0 !== y >= 0 ? [{ x: q.x + (r.x - q.x) * f, y: q.y + (r.y - q.y) * f }] : [])];
    });
  }
  return uit;
}

/** `binnen` onder een naam die in `beeldSvg` niet overschaduwd is. */
const binnenVak = (p: P2[], x: number, y: number): boolean => binnen(p, x, y);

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
  /** H27.27, W17 (0.9.4): de acrylspiegel: witte glansstrepen. */
  glans?: true;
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
      // H27.27, W17 (0.9.4): de acrylspiegel heeft haar eigen kleur en glansstrepen (geen papier, geen karton)
      const acryl = d.blok.groep === "acrylspiegel" && !snede.has(index);
      uit.set(v.id, { ...(acryl ? { glans: true as const } : {}), kleur: snede.has(index) ? KLEUR.snede : acryl ? KLEUR.acryl : folie ? KLEUR.folie : m?.kleur ?? KLEUR.karton, linnen: m?.soort === "linnen", ...(m?.rol === "vouwkarton" ? { vouwkarton: true } : {}), geest: !!d.geest, actie: d.rol === "actie", ...(d.dekking ? { dekking: d.dekking } : folie ? { dekking: 0.55 } : {}), lijm: lijm.has(v.id), ...(d.code ? { code: d.code } : {}) });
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
function labelVanPapier(p: BeeldPapier): { label?: string; op?: string; code?: string } {
  if (p.code) return { code: p.code };
  if (p.vastOp || p.kaal) return {};
  if (p.op) return { op: p.op };
  return p.rol ? { label: p.rol } : {};
}

/**
 * HS27b (bouwplan 0.8.8, blinde lezer J-7; V237): een plaat met een gat (stukken, OP7) die een geest is, onder
 * of op een vel dat het gat nog bedekt (het papier is nog niet ingesneden): de randen van het gat staan niet in de
 * tekening, anders lezen ze als het al ingesneden gat in het vel. Per deel: is dit punt (wereld) binnen de plaat, niet
 * op haar buitenrand?
 */
function gatOnderVel(b: Beeld): Map<string, (p: Vec3) => boolean> {
  const uit = new Map<string, (p: Vec3) => boolean>();
  const groepen = new Map<string, Beeld["delen"]>();
  for (const d of b.delen) if (d.blok.stuk) groepen.set(d.blok.stuk, [...(groepen.get(d.blok.stuk) ?? []), d]);
  for (const delen of groepen.values()) {
    if (delen.length < 2 || !delen.some((d) => d.geest)) continue;
    const min = [0, 1, 2].map((k) => Math.min(...delen.map((d) => d.blok.min[k]!)));
    const max = [0, 1, 2].map((k) => Math.max(...delen.map((d) => d.blok.max[k]!)));
    const as = [0, 1, 2].reduce((a, k) => (max[k]! - min[k]! < max[a]! - min[a]! ? k : a), 0);
    const [u, v] = [0, 1, 2].filter((k) => k !== as) as [number, number];
    const c: Vec3 = [(min[0]! + max[0]!) / 2, (min[1]! + max[1]!) / 2, (min[2]! + max[2]!) / 2];
    // het midden is een gat (geen stuk ligt erop)
    if (delen.some((d) => d.blok.min[u]! < c[u]! && c[u]! < d.blok.max[u]! && d.blok.min[v]! < c[v]! && c[v]! < d.blok.max[v]!)) continue;
    // een vel (een paneel in het vlak van de plaat) bedekt het midden
    const bedekt = b.papier.some((p) => {
      if (p.punten.length < 3 || !p.punten.every((q) => Math.abs(q[as]! - min[as]!) < 1 || Math.abs(q[as]! - max[as]!) < 1)) return false;
      let binnen = false;
      for (let i = 0, j = p.punten.length - 1; i < p.punten.length; j = i++) {
        const [a, e] = [p.punten[i]!, p.punten[j]!];
        if (a[v]! > c[v]! !== e[v]! > c[v]! && c[u]! < ((e[u]! - a[u]!) * (c[v]! - a[v]!)) / (e[v]! - a[v]!) + a[u]!) binnen = !binnen;
      }
      return binnen;
    });
    if (!bedekt) continue;
    const r = 0.3;
    const dicht = (p: Vec3) => p[u]! > min[u]! + r && p[u]! < max[u]! - r && p[v]! > min[v]! + r && p[v]! < max[v]! - r;
    for (const d of delen) uit.set(d.blok.id, dicht);
  }
  return uit;
}

/** De breedtes van de teksten in Libron vet, per mm letterhoogte (elke code komt in veel beelden terug). */
const libron = new Map<string, number>();

/**
 * HT3, O-096-96 a (0.9.7, stap C1; V694): de breedte van een tekst op een beeld (mm), met 0,6 mm lucht. De PDF zet haar in Libron,
 * een code, naam of getal vet: "MB1" is daar 7,0 mm breed, de schatting van 0,55 × de hoogte per letter gaf 4,6. De breedste van de
 * twee telt. `vet` onwaar: een label ("op B").
 */
export function tekstBreed(tekst: string, grootte: number, vet = true): number {
  const sleutel = `${vet ? "v" : "n"}${tekst}`;
  let em = libron.get(sleutel);
  if (em === undefined) libron.set(sleutel, (em = breedtePt(tekst, vet ? "Libron-Bold" : "Libron", 1)));
  return Math.max(tekst.length * 0.55, em) * grootte + 0.6;
}

/**
 * BT12 (O17): de maten van een tekst op een beeld: haar breedte, haar vak met het midden op c (met 0,3 mm lucht) en of zij binnen een
 * veelhoek past (haar midden op het zwaartepunt). G22 (V694): een kaart zonder `herzien` houdt de schatting van 0,55 × de hoogte.
 */
function letterMaat(herzien: boolean) {
  const breed = herzien ? tekstBreed : (tekst: string, grootte: number, _vet = true): number => tekst.length * grootte * 0.55 + 0.6;
  const tekstVak = (c: P2, tekst: string, grootte: number, vet = true): Vak => vakVan(c, breed(tekst, grootte, vet), grootte);
  const pastIn = (q: P2[], tekst: string, grootte: number, vet = true): boolean => {
    const c = zwaartepunt(q);
    if (!c) return false;
    const w = breed(tekst, grootte, vet) - 0.6;
    return [
      [c.x - w / 2, c.y - grootte / 2],
      [c.x + w / 2, c.y - grootte / 2],
      [c.x + w / 2, c.y + grootte / 2],
      [c.x - w / 2, c.y + grootte / 2],
    ].every(([x, y]) => binnen(q, x!, y!));
  };
  return { breed, tekstVak, pastIn };
}

/** Het vak van een tekst van w mm breed met haar midden op c (met 0,3 mm lucht boven en onder; zie `letterMaat`). */
const vakVan = (c: P2, w: number, grootte: number): Vak => ({ x0: c.x - w / 2, x1: c.x + w / 2, y0: c.y - grootte / 2 - 0.3, y1: c.y + grootte / 2 + 0.3 });

const raakt = (a: Vak, b: Vak) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const groei = (v: Vak, d: number): Vak => ({ x0: v.x0 - d, x1: v.x1 + d, y0: v.y0 - d, y1: v.y1 + d });

/**
 * HT3 a (0.9.0): de inkt van een tekst in haar vak: het vak heeft boven en onder 0,3 mm lucht en de hoogte van de
 * letter met staart; een hoofdletter of een cijfer is 0,72 × de lettergrootte hoog. Een lijn door de lucht van het vak
 * ligt niet op het label.
 */
const inkt = (v: Vak): Vak => {
  const marge = Math.min(0.6, (v.y1 - v.y0) * 0.17);
  return { x0: v.x0 + 0.05, x1: v.x1 - 0.05, y0: v.y0 + marge, y1: v.y1 - marge };
};

/**
 * Ligt het punt zeker buiten de veelhoek met omhulling o? Dan geeft `binnen` false (buiten de omhulling snijdt de
 * horizontale straal geen rand, of elke rand: een even aantal). Met een kleine marge in x, voor de afronding van het
 * snijpunt. Alleen om sneller te rekenen; de uitkomst blijft die van `binnen`.
 */
const zekerBuiten = (o: Vak, x: number, y: number): boolean => y < o.y0 || y >= o.y1 || x > o.x1 + 1e-6 || x < o.x0 - 1e-6;

/** Het rooster van de lijnproef (mm per vakje). */
const ROOSTER = 8;

/**
 * De stukken van een beeld op papier: hun punten, hun omhulling en een rooster erover ("welke stukken liggen bij dit punt?"). RS4
 * (0.9.7, stap F, V880): één keer per tekening gerekend, voor de lijnproef en voor de plaatsing van de teksten.
 */
interface OpPapier {
  Q: P2[][];
  O: Vak[];
  /** De stukken bij een punt, in tekenvolgorde (van achter naar voor); de aanroeper toetst met `binnen`. */
  bij: (x: number, y: number) => readonly number[];
}
function opPapier(frags: Fragment[], P: (p: Vec3) => P2): OpPapier {
  const Q = frags.map((f) => f.punten.map(P));
  const O = Q.map(omhullingVan);
  let rooster: Rooster | undefined;
  return { Q, O, bij: (x, y) => (rooster ??= new Rooster(O, CEL)).bij(x, y) };
}

/**
 * HT3 a (H25.13, 0.9.0): de proef "welke lijnen lopen door dit vak?". De getekende randen: van elk stuk de echte randen
 * (een vouwlijn van papier is geen rand; de snede van de BSP ook niet), alleen waar zij te zien zijn: een later,
 * dekkend stuk over een rand bedekt hem (de stukken staan van achter naar voor). `hulplijnen`: de maatlijnen en de
 * middenlijnen van het beeld (zij komen erbij terwijl de maten geplaatst worden).
 */
function maakLijnProef(frags: Fragment[], st: Map<string, Stijl>, papier: OpPapier, hulplijnen: { soort: LijnSoort; a: P2; e: P2 }[]): LijnProef {
  type RandLijn = Vak & { a: P2; e: P2; i: number; soort: LijnSoort };
  let klaar: { dekt: boolean[]; randLijnen: RandLijn[]; rooster: Rooster } | undefined;
  // pas rekenen bij de eerste vraag (een beeld zonder labels vraagt niets)
  const maak = () => {
    const stijlVan = frags.map((f) => st.get(f.bron.id));
    const randLijnen: RandLijn[] = [];
    frags.forEach((f, i) => {
      const q = papier.Q[i]!;
      const soort: LijnSoort = stijlVan[i]?.geest ? "geestrand" : "rand";
      f.punten.forEach((_, k) => {
        if (!f.rand[k] || f.vouw[k]) return;
        const [a, e] = [q[k]!, q[(k + 1) % q.length]!];
        randLijnen.push({ a, e, i, soort, x0: Math.min(a.x, e.x), x1: Math.max(a.x, e.x), y0: Math.min(a.y, e.y), y1: Math.max(a.y, e.y) });
      });
    });
    // een rooster van vakjes van ROOSTER mm: welke randen (op volgorde) liggen in welk vakje (alleen om sneller te zoeken)
    return { dekt: stijlVan.map((sf) => !sf?.geest && sf?.dekking === undefined), randLijnen, rooster: new Rooster(randLijnen, ROOSTER) };
  };
  const teZienOp = (x: number, y: number, i: number): boolean => {
    const { Q, O, bij } = papier;
    const hier = bij(x, y);
    for (let n = hier.length - 1; n >= 0; n--) {
      const j = hier[n]!;
      if (j <= i) break;
      const o = O[j]!;
      if (!klaar!.dekt[j] || x <= o.x0 || x >= o.x1 || y <= o.y0 || y >= o.y1 || !binnen(Q[j]!, x, y)) continue;
      // op de rand van het latere stuk (twee vlakken delen een rand): te zien
      if (!bijRand(x, y, Q[j]!, 0.1)) return false;
    }
    return true;
  };
  const laatst: RandLijn[] = [];
  /** Loopt deze getekende rand door het vak, op een plek waar zij te zien is? */
  const randDoor = (r: RandLijn, v: Vak): boolean => {
    if (r.x1 <= v.x0 || r.x0 >= v.x1 || r.y1 <= v.y0 || r.y0 >= v.y1) return false;
    const stuk = lijnInVak(r.a, r.e, v);
    if (!stuk) return false;
    const [t0, t1] = stuk;
    const op = (f: number): boolean => teZienOp(r.a.x + (r.e.x - r.a.x) * f, r.a.y + (r.e.y - r.a.y) * f, r.i);
    return op(t0 + (t1 - t0) * 0.1) || op((t0 + t1) / 2) || op(t1 - (t1 - t0) * 0.1);
  };
  return {
    soorten: (v) => {
      klaar ??= maak();
      const { randLijnen, rooster } = klaar;
      const uit = new Set<LijnSoort>();
      // (op volgorde van de randen: de eerste rand bepaalt welke soort eerst in de lijst staat)
      const kandidaten: number[] = [];
      rooster.eenInVak(v, (k) => { kandidaten.push(k); return false; });
      kandidaten.sort((a, e) => a - e);
      for (const k of kandidaten) if (!uit.has(randLijnen[k]!.soort) && randDoor(randLijnen[k]!, v)) uit.add(randLijnen[k]!.soort);
      for (const h of hulplijnen) if (!uit.has(h.soort) && lijnInVak(h.a, h.e, v)) uit.add(h.soort);
      return [...uit];
    },
    raakt: (v) => {
      // (plekken na elkaar liggen vaak op dezelfde rand: eerst de randen die het laatst raak waren; de volgorde verandert de uitkomst niet)
      for (let n = 0; n < laatst.length; n++) if (randDoor(laatst[n]!, v)) {
        if (n) [laatst[0], laatst[n]] = [laatst[n]!, laatst[0]!];
        return true;
      }
      for (const h of hulplijnen) if (lijnInVak(h.a, h.e, v)) return true;
      const { randLijnen, rooster } = (klaar ??= maak());
      return rooster.eenInVak(v, (k) => {
        if (!randDoor(randLijnen[k]!, v)) return false;
        laatst.unshift(randLijnen[k]!);
        if (laatst.length > 6) laatst.pop();
        return true;
      });
    },
  };
}

/** De lijnproef: welke soorten lijnen lopen door dit vak (`soorten`), en loopt er een doorheen (`raakt`: stopt bij de eerste)? */
interface LijnProef {
  soorten: (v: Vak) => LijnSoort[];
  raakt: (v: Vak) => boolean;
}

/** Tekent de fragmenten met een afbeelding van de kijkruimte naar papier. */
function tekenStukken(frags: Fragment[], st: Map<string, Stijl>, P: (p: Vec3) => P2, t: BeeldTeken, b: Beeld, opties: { labels: boolean; schaal: number; bezet?: Vak[]; venster?: Venster; lijnen?: P2[][]; loep?: { x: number; y: number; r: number }; opLijnen?: (v: Vak) => boolean; papier?: OpPapier; labelVakken?: Vak[]; pijlen?: P2[][]; verwijslijnen?: [P2, P2][]; uit?: { opArcering?: (v: Vak) => boolean } }): string[] {
  const { breed, tekstVak, pastIn } = letterMaat(!!t.herzien);
  const uit: string[] = [];
  // HS26, BC39 (bouwplan 0.8.8): geen tekst op een pijl of op de lijn van de loep (de hele lijn, met de breedte van de pijl)
  const lijnen = opties.lijnen ?? [];
  /** HT3 (alleen `herzien`): de strengere regels voor een tekst (zie `opRand` en `teDicht`). */
  const streng = !!t.herzien && opties.labels;
  // PH-9, O-094-17 (0.9.7, stap C1; V695; alleen `herzien`): liefst 1 mm lucht tot een pijl, zoals tussen twee labels (HT3 b);
  // is die er niet, dan 0,5 mm (een tekst vervalt daar niet door)
  const lijnStukken = lijnen.flatMap(lijnstukkenVan);
  const opLijn = (v: Vak, lucht = 0.5): boolean => {
    const w = { x0: v.x0 - lucht, x1: v.x1 + lucht, y0: v.y0 - lucht, y1: v.y1 + lucht };
    for (const [a, e] of lijnStukken) if (lijnDoorVak(a, e, w)) return true;
    return false;
  };
  const teksten: { q: P2[]; i: number; tekst: string; kleur: string; code: boolean; deel?: string }[] = [];
  // HS25 (bouwplan 0.8.8, blinde lezer J-5): de blokken van één plaat (OP7, `stuk`) delen één code; die staat op het
  // grootste vrije stuk van de hele plaat, niet alleen op het blok dat de code in het model draagt
  const sleutelVan = new Map(b.delen.map((d) => [d.blok.id, d.blok.stuk ?? d.blok.id]));
  const stukCode = new Map<string, string>();
  for (const d of b.delen) if (d.code && d.blok.stuk) stukCode.set(d.blok.stuk, d.code);
  const karton = new Set(b.delen.filter((d) => d.blok.materiaal === "karton").map((d) => d.blok.id));
  const codeVan = (f: Fragment, sf: Stijl | undefined): string | undefined => sf?.code ?? (sf && !sf.geest && !f.bron.id.startsWith("papier:") && karton.has(f.bron.deel) ? stukCode.get(sleutelVan.get(f.bron.deel)!) : undefined);
  const sleutel = (f: Fragment) => sleutelVan.get(f.bron.deel) ?? f.bron.deel;
  // wat de plaatsing over elk stuk vraagt, één keer per beeld (V880): `dekt`: geen geest en niet doorschijnend; `vast`: het deel onder vast papier
  const info = frags.map((f) => {
    const sf = st.get(f.bron.id);
    const vast = f.bron.vastOp ? f.bron.vastOp.split("#")[0]! : undefined;
    return { deel: f.bron.deel, id: f.bron.id, sleutel: sleutel(f), vast: vast !== undefined ? sleutelVan.get(vast) ?? vast : undefined, papier: f.bron.id.startsWith("papier:"), geest: !!sf?.geest, dekt: !sf?.geest && sf?.dekking === undefined, slaOver: !!sf?.geest && !sf.actie };
  });
  // de grootste stukken per veelhoek dragen de code en het label
  const grootste = new Map<string, { f: Fragment; a: number }>();
  const perDeel = new Map<string, { f: Fragment; a: number }>();
  // de omhulling van elk stuk: een punt erbuiten ligt niet op het stuk (`zekerBuiten`); `bij`: de stukken bij een punt, in
  // tekenvolgorde (alleen om sneller te rekenen: de plaatsing van V695 vraagt voor veel punten wat daar vooraan ligt)
  const { Q, O, bij: bijXY } = opties.papier ?? opPapier(frags, P);
  const opStuk = (j: number, c: P2): boolean => !zekerBuiten(O[j]!, c.x, c.y) && binnen(Q[j]!, c.x, c.y);
  const bij = (c: P2): readonly number[] => bijXY(c.x, c.y);
  // HT3 (H25.13, 0.9.0; alleen `herzien`, G22). (a) Een label ligt niet op een getekende lijn: de randen waar zij te
  // zien zijn, de maatlijnen en de middenlijnen. (b) Tussen twee labels is 1 mm lucht (`labelVakken`: de labels van
  // dit beeld en de getallen van de maten en de doelvakken); twee regels van één label (`groep`) tellen als één.
  const opRand = (v: Vak): boolean => streng && !!opties.opLijnen?.(inkt(v));
  const labelVakken: { vak: Vak; groep?: string }[] = (opties.labelVakken ?? []).map((vak) => ({ vak }));
  const teDicht = (v: Vak, groep?: string): boolean => {
    if (!streng) return false;
    const w = groei(v, LABEL_LUCHT);
    for (const o of labelVakken) if (raakt(w, o.vak) && !(groep !== undefined && o.groep === groep)) return true;
    return false;
  };
  // HT3 c: de vlakken met een arcering (lijm) en het stuk waar zij bij getekend zijn
  const gearceerd: { q: P2[]; i: number }[] = [];
  // HS26, BC39: de delen die op een punt van papier vooraan liggen (het bovenste stuk; bij papier ook het karton eronder)
  // (V745: het doorzichtige deel waarvan de code nu een plek krijgt, telt wel: de lijn eindigt erop)
  let geestNu: string | undefined;
  const bovenAan = (c: P2): string[] => {
    const uit2: string[] = [];
    const hier = bij(c);
    for (let n = hier.length - 1; n >= 0; n--) {
      const d = info[hier[n]!]!;
      // een geest telt niet, behalve het actiedeel dat een geest is (HS22: de proef van de magneten; zijn contour staat er)
      if ((d.slaOver && d.deel !== geestNu) || !opStuk(hier[n]!, c)) continue;
      uit2.push(d.sleutel, ...(d.vast !== undefined ? [d.vast] : []));
      if (!d.papier) break;
    }
    return uit2;
  };
  /** Staat een van de delen `eigen` in `bovenAan(c)`? (zonder de lijst te maken; "vrij" van `ondergrond` is ook: er ligt niets) */
  const eigenBovenAan = (c: P2, eigen: string[]): boolean => {
    const hier = bij(c);
    for (let n = hier.length - 1; n >= 0; n--) {
      const d = info[hier[n]!]!;
      if ((d.slaOver && d.deel !== geestNu) || !opStuk(hier[n]!, c)) continue;
      if (eigen.includes(d.sleutel) || (d.vast !== undefined && eigen.includes(d.vast))) return true;
      if (!d.papier) return false;
    }
    return false;
  };
  // BT12a (plan 0.8.1, P7, blinde lezer): een tekst staat alleen op een stuk dat op haar plaats te zien is. De stukken
  // staan in tekenvolgorde (van achter naar voor): een later, dekkend stuk karton van een ander deel over het midden
  // van dit stuk bedekt het. Papier telt niet: onder vast papier ligt karton, en de code van een plaat staat op haar
  // bekleding.
  const bedekt = (i: number): boolean => {
    const c = zwaartepunt(Q[i]!);
    if (!c) return true;
    const deel = info[i]!.deel;
    const hier = bij(c);
    for (let n = hier.length - 1; n >= 0 && hier[n]! > i; n--) {
      const o = info[hier[n]!]!;
      if (o.dekt && !o.papier && o.deel !== deel && opStuk(hier[n]!, c)) return true;
    }
    return false;
  };
  const opGrootte = frags.map((f, i) => ({ f, i, a: opp2(Q[i]!) })).sort((x, y) => y.a - x.a);
  // HS25, HT3 (V694): deze proef kiest alleen het stuk, met de schatting van 0,55 zoals altijd: past de code in de echte letter niet
  // op dat stuk, dan staat zij ernaast (`zetNaast`). Met de echte breedte viel een code weg (WK in 13e van de Bakkentoren)
  const kiesStuk = letterMaat(false).pastIn;
  const gezien = new Set<string>();
  for (const { f, i, a } of opGrootte) {
    const sf = st.get(f.bron.id);
    if (sf?.geest) continue;
    // het grootste stuk van het deel draagt de code, ook als zij er niet in past (zoals vóór BT12a); een kleiner stuk
    // alleen als de code erin past (geen code op de smalle rand van een wand die verder bedekt is)
    const code = codeVan(f, sf);
    const eerste = !gezien.has(sleutel(f));
    gezien.add(sleutel(f));
    const wilCode = !perDeel.has(sleutel(f)) && !!code && a > 30 && (eerste || kiesStuk(Q[i]!, code, TEKST_MIN));
    const wilLabel = !grootste.has(f.bron.id) && !!(sf?.op || sf?.label);
    if (!wilCode && !wilLabel) continue;
    if (bedekt(i)) continue;
    if (wilCode) perDeel.set(sleutel(f), { f, a });
    if (wilLabel) grootste.set(f.bron.id, { f, a });
  }
  const m = KIJK_MAT[b.camera];
  // N40, B-3 (bouwplan 0.8.7): een lijmstrook hoort bij het stuk van haar vlak waar haar midden in ligt (een vlak kan in
  // stukken gedeeld zijn; een later stuk van hetzelfde vlak zou de lijm anders overschilderen); geen: het laatste stuk
  // V771 (0.9.7, stap C2; alleen `herzien`): een deel hangt nog boven de lijm (`beweging`) en het midden van de lijm ligt op geen
  // stuk van het vaste papier (de inslag van de kast loopt langs de rand): elk stuk krijgt alleen de lijm die erop ligt. Eerst
  // tekende het laatste stuk de hele lijm, ook over de romp die erboven hangt
  const lijmBij = new Map<number, { q: P2[]; bron: (typeof b.lijm)[number]; deels?: true }[]>();
  const randen0 = new Set(b.papier.filter((p) => p.rand).map((p) => `papier:${p.id}`));
  for (const l of b.lijm.filter((x) => x.punten)) {
    const z = l.punten!.map((p) => P(matPunt(m, p)));
    const mid = { x: z.reduce((a, q) => a + q.x, 0) / z.length, y: z.reduce((a, q) => a + q.y, 0) / z.length };
    const passend = frags.map((f, i) => i).filter((i) => `${l.blok}#${l.index}` === frags[i]!.bron.id || `${l.blok}#${l.index}` === frags[i]!.bron.vastOp);
    // N40a: één keer per bron (het vlak zelf en elk vast papier erop)
    for (const id of new Set(passend.map((i) => frags[i]!.bron.id))) {
      const groep = passend.filter((i) => frags[i]!.bron.id === id);
      const inMidden = groep.find((i) => binnen(Q[i]!, mid.x, mid.y));
      // (V742: de rest van een ouder vel ligt naast de lijm, niet eronder: geen tweede keer de lijm)
      if (inMidden === undefined && randen0.has(id)) continue;
      if (inMidden === undefined && t.herzien && b.beweging && id.startsWith("papier:")) {
        for (const i of groep) {
          const q = knipVlak(z, Q[i]!);
          if (opp2(q) > 0.05) lijmBij.set(i, [...(lijmBij.get(i) ?? []), { q, bron: l, deels: true }]);
        }
        continue;
      }
      const doel = inMidden ?? groep.at(-1)!;
      lijmBij.set(doel, [...(lijmBij.get(doel) ?? []), { q: z, bron: l }]);
    }
  }
  const gatDicht = gatOnderVel(b);
  const metLijm = new Set(b.lijm.filter((l) => l.punten).map((l) => l.blok));
  // BT1, KH5 (V742): het papier dat al op het actiedeel zit, dekt de contour van dat deel af. Een rand van dat papier die op een
  // ribbe van het actiedeel ligt, is daarom de contour in de actiekleur (ook als het een vouw van het papier is)
  const opActie = new Set(b.papier.filter((p) => p.opActie && !p.actie && !p.geest).map((p) => `papier:${p.id}`));
  const ribben = opActie.size ? b.delen.filter((d) => d.rol === "actie" && !d.geest).flatMap((d) => vlakkenVan(d.blok).flatMap((v) => v.punten.map((x, i): [Vec3, Vec3] => [matPunt(m, x), matPunt(m, v.punten[(i + 1) % v.punten.length]!)]))) : [];
  const bij3 = (x: Vec3, [u, w]: [Vec3, Vec3]): boolean => {
    const e = [w[0] - u[0], w[1] - u[1], w[2] - u[2]];
    const s = Math.max(0, Math.min(1, [0, 1, 2].reduce((n, i) => n + (x[i]! - u[i]!) * e[i]!, 0) / Math.max(1e-9, e[0]! ** 2 + e[1]! ** 2 + e[2]! ** 2)));
    return Math.hypot(...[0, 1, 2].map((i) => x[i]! - u[i]! - s * e[i]!)) < 0.9;
  };
  // G-24, BR7b (0.9.7, stap G; V941): "Strijk vel … glad op de bodem": de wanden van datzelfde vel die nog los hangen en doorzichtig zijn, zijn
  // alleen een licht vlak: hun gestreepte randen liepen kriskras over de bodem
  const losWand = new Set(t.herzien && b.zin.sleutel === "beeld.binnenBodem" ? b.papier.filter((p) => p.geest && !p.vastOp && p.id.startsWith(`${b.zin.waarden?.code}:`)).map((p) => `papier:${p.id}`) : []);
  const bodemStuk = !!t.herzien && b.zin.sleutel === "beeld.binnenBodem";
  // V991 (O-097-66): de losse wanden staan in dit beeld op 8° en dekten de contour van het bodemstuk af: zij komt na alle vlakken, met
  // elk stuk dat alleen achter die losse wanden ligt. Wat achter dicht karton of ander papier ligt, blijft weg
  const bodemContour: string[] = [];
  const voegBodemContour = (i: number, a: P2, e: P2): void => {
    const vel = info[i]!.id.slice(0, info[i]!.id.lastIndexOf(":") + 1);
    const n = Math.max(1, Math.ceil(Math.hypot(e.x - a.x, e.y - a.y)));
    const op = (f: number): P2 => ({ x: a.x + (e.x - a.x) * f, y: a.y + (e.y - a.y) * f });
    const vrij = (c: P2) => !bij(c).some((j) => j > i && info[j]!.dekt && !info[j]!.id.startsWith(vel) && opStuk(j, c));
    for (let j = 0; j < n; ) {
      const zicht = vrij(op((j + 0.5) / n));
      let r = j + 1;
      while (r < n && vrij(op((r + 0.5) / n)) === zicht) r++;
      if (zicht) bodemContour.push(`M${n3(op(j / n).x)} ${n3(op(j / n).y)} L${n3(op(r / n).x)} ${n3(op(r / n).y)}`);
      j = r;
    }
  };
  for (const [i, f] of frags.entries()) {
    const s = st.get(f.bron.id) ?? { kleur: KLEUR.karton, linnen: false, geest: false, actie: false, lijm: false };
    // N39, BT1 (V781): de contour van de actiekleur ligt om de lijm, niet om de hele wand
    const omDeel = s.actie && !(b.omtrekLijm && t.herzien && metLijm.has(f.bron.deel));
    const q = Q[i]!;
    if (streng && !s.geest) {
      if (s.lijm) gearceerd.push({ q, i });
      for (const l of lijmBij.get(i) ?? []) gearceerd.push({ q: l.q, i });
    }
    // G19 (bouwplan 0.8.8): BC39 tekent alleen de plaatsen; de vlakken en randen zijn tekst die niemand leest
    if (!t.alleenPlaats) {
      const vul = tint(s.kleur, licht(f.bron.normaal));
      const dek = s.geest ? 0.12 : s.dekking;
      const dekking = dek !== undefined ? ` fill-opacity="${n3(dek)}"` : "";
      uit.push(`<path d="${pad(q)}" fill="${vul}"${dekking} stroke="${s.geest ? "none" : vul}" stroke-width="0.08" stroke-linejoin="round"/>`);
      if (!s.geest && !t.alleenPlaats) {
        if (s.glans) uit.push(glans(q, opties.venster));
        else if (s.linnen) uit.push(weefsel(q, s.kleur, opties.venster));
        // HT4 (H25.13, 0.9.0): vouwkarton heeft altijd zijn streepjes, ook in een kleur die ver van karton ligt (de
        // legenda zegt "met streepjes")
        else if (t.patroon.has(s.kleur.toLowerCase()) || s.vouwkarton) uit.push(stippels(q, s.kleur, opties.venster, s.vouwkarton));
        if (s.lijm) uit.push(`<path d="${pad(q)}" fill="${t.lijm}" fill-opacity="0.12" stroke="none"/>`, arcering(q, t.lijm, 1.2, 0.15, opties.venster));
      }
      // N40: een lijmstrook op een deel van het zijvlak
      // N40a (plan 0.8.1, P7, blinde lezer): ligt er vast papier of linnen op het vlak (de inslag van de kast), dan staat de
      // lijm ook boven dat papier; anders is het lijmvlak niet te zien
      for (const l of t.alleenPlaats ? [] : (lijmBij.get(i) ?? [])) {
        const z = l.q;
        uit.push(`<path d="${pad(z)}" fill="${t.lijm}" fill-opacity="0.28" ${l.deels ? 'stroke="none"' : `stroke="${t.lijm}" stroke-width="0.12"`}/>`, arcering(z, t.lijm, 0.8, 0.15, opties.venster));
      }
      // de randen: echt (geen snede van de BSP); een vouwlijn van het papier dun gestreept
      const randen: string[] = [];
      const vouwen: string[] = [];
      const contour: string[] = [];
      const dicht = s.geest ? gatDicht.get(f.bron.deel) : undefined;
      const stuk = i;
      f.punten.forEach((_, i) => {
        if (!f.rand[i] || losWand.has(f.bron.id)) return;
        // HS27b (bouwplan 0.8.8, blinde lezer J-7): de rand van het gat onder een vel dat nog niet is ingesneden
        if (dicht && dicht(f.punten[i]!) && dicht(f.punten[(i + 1) % f.punten.length]!)) return;
        const a = q[i]!;
        const c = q[(i + 1) % q.length]!;
        // (V941, N39: het bodemstuk dat je glad strijkt, heeft alleen vouwen als rand: zij zijn hier zijn contour)
        if (bodemStuk && s.actie) return voegBodemContour(stuk, a, c);
        const ribbe = opActie.has(f.bron.id) && ribben.some((r) => bij3(f.punten[i]!, r) && bij3(f.punten[(i + 1) % f.punten.length]!, r));
        (ribbe ? contour : f.vouw[i] ? vouwen : randen).push(`M${n3(a.x)} ${n3(a.y)} L${n3(c.x)} ${n3(c.y)}`);
      });
      if (vouwen.length && !s.geest) uit.push(`<path d="${vouwen.join(" ")}" stroke="${tint(s.kleur, 0.55)}" stroke-width="0.15" stroke-dasharray="0.9 0.6" fill="none" data-vouw="1"/>`);
      // de witte rand met platte uiteinden: hij loopt niet over een aansluitend stuk contour heen (geen gaatjes)
      const actieLijn = (d: string) => uit.push(`<path d="${d}" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linecap="butt"/><path d="${d}" stroke="${t.actie}" stroke-width="0.6" fill="none" stroke-linecap="round" data-actie="1"/>`);
      if (contour.length) actieLijn(contour.join(" "));
      if (randen.length) {
        const d = randen.join(" ");
        if (omDeel) actieLijn(d);
        else uit.push(`<path d="${d}" stroke="${s.geest ? KLEUR.geestLijn : KLEUR.lijn}" stroke-width="0.2" fill="none" stroke-linecap="round"${s.geest ? ' stroke-dasharray="0.8 0.5"' : ""}/>`);
      }
    }
    // de code van een kartondeel op zijn grootste zichtbare stuk; het label van een paneel
    if (!s.geest && opties.labels) {
      const g = perDeel.get(sleutel(f));
      const code = codeVan(f, s);
      if (code && g?.f === f && g.a > 30) teksten.push({ q, i, tekst: code, kleur: "#3a3a3a", code: true, deel: sleutel(f) });
      const gl = grootste.get(f.bron.id);
      const tekst = s.op ? t.opLabel(s.op) : s.label ? `${t.rolLabel(s.label)}${s.labelCode ? ` ${s.labelCode}` : ""}` : undefined;
      if (tekst && gl?.f === f) {
        const w = Math.max(...q.map((p) => p.x)) - Math.min(...q.map((p) => p.x));
        const h = Math.max(...q.map((p) => p.y)) - Math.min(...q.map((p) => p.y));
        if (w > tekst.length * 1.6 + 2 && h > 4 && gl.a > 25 && pastIn(q, tekst, TEKST_MIN, false)) teksten.push({ q, i, tekst, kleur: tint(s.kleur, 0.45), code: false });
        // HS25: past "plaat KL1" niet, dan staat de code alleen, als code (op het vel of ernaast)
        else if (s.labelCode) teksten.push({ q, i, tekst: s.labelCode, kleur: "#3a3a3a", code: true, deel: f.bron.deel });
      }
    }
  }
  if (bodemContour.length) {
    const d = bodemContour.join(" ");
    uit.push(`<path d="${d}" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linecap="butt"/><path d="${d}" stroke="${t.actie}" stroke-width="0.6" fill="none" stroke-linecap="round" data-actie="1"/>`);
  }
  // N39, N40, BT1 (V781; 0.9.7, stap C2; O-094-14, G-14, D-5): de omtrek van elke lijmstrook in de actiekleur, na alle
  // vlakken. Waar een ander deel ervoor staat (de strook op de binnenkant van de wand bij de lezer), een streeplijn zoals een
  // deel dat door een ander heen te zien is (HS6, V126)
  if (b.omtrekLijm && t.herzien && !t.alleenPlaats) {
    const plek = new Map<(typeof b.lijm)[number], number>();
    for (const [i, ls] of lijmBij) for (const l of ls) plek.set(l.bron, i);
    const dekt = frags.map((f) => { const sf = st.get(f.bron.id); return !sf?.geest && sf?.dekking === undefined; });
    for (const l of b.lijm.filter((x) => x.punten)) {
      const q = l.punten!.map((p) => P(matPunt(m, p)));
      const i = plek.get(l);
      const zelf = `${l.blok}#${l.index}`;
      const vrij = (c: P2) => i !== undefined && !bij(c).some((j) => j > i && dekt[j] && frags[j]!.bron.id !== zelf && frags[j]!.bron.vastOp !== zelf && opStuk(j, c));
      const [wel, niet]: [string[], string[]] = [[], []];
      q.forEach((a, k) => {
        const e = q[(k + 1) % q.length]!;
        const n = Math.max(1, Math.ceil(Math.hypot(e.x - a.x, e.y - a.y)));
        const op = (f: number): P2 => ({ x: a.x + (e.x - a.x) * f, y: a.y + (e.y - a.y) * f });
        const zicht = Array.from({ length: n }, (_, j) => vrij(op((j + 0.5) / n)));
        for (let j = 0; j < n; ) {
          let r = j + 1;
          while (r < n && zicht[r] === zicht[j]) r++;
          (zicht[j] ? wel : niet).push(`M${n3(op(j / n).x)} ${n3(op(j / n).y)} L${n3(op(r / n).x)} ${n3(op(r / n).y)}`);
          j = r;
        }
      });
      // (een strook smaller dan 3 mm op papier: een dunne lijn zonder witte rand, anders verdwijnt de arcering eronder)
      const hoog = (x: P2, y: P2, z: P2) => Math.abs((y.x - x.x) * (z.y - x.y) - (y.y - x.y) * (z.x - x.x)) / Math.max(1e-9, Math.hypot(y.x - x.x, y.y - x.y));
      const breed = Math.min(...q.map((a, k) => Math.max(...q.map((z) => hoog(a, q[(k + 1) % q.length]!, z)))));
      const smal = breed < 3;
      // (V928, 0.9.7, stap G, blinde lezer G-28: een strook smaller dan 0,8 mm op papier verdween helemaal onder de contour: zij is zelf
      // een lijn in de kleur van de lijm)
      if (breed < 0.8 && wel.length) uit.push(`<path d="${wel.join(" ")}" stroke="${t.lijm}" stroke-width="0.6" fill="none" stroke-linecap="round" data-omtrek-lijm="smal"/>`);
      else if (wel.length) uit.push(`${smal ? "" : `<path d="${wel.join(" ")}" stroke="#ffffff" stroke-width="1.2" fill="none"/>`}<path d="${wel.join(" ")}" stroke="${t.actie}" stroke-width="${smal ? 0.35 : 0.6}" fill="none" stroke-linecap="round" data-omtrek-lijm="1"/>`);
      if (niet.length) uit.push(`<path d="${niet.join(" ")}" stroke="${t.actie}" stroke-width="0.3" stroke-dasharray="0.6 0.5" fill="none" data-omtrek-lijm="achter"/>`);
    }
  }
  // PH-10 (V903): lijm op een rand die je niet ziet: haar omtrek gestreept in de kleur van de lijm
  if (t.herzien && !t.alleenPlaats)
    for (const d of new Set(b.lijm.flatMap((l) => (l.verborgen ? [lijmPunten(b, l)] : [])).map((z) => pad((z ?? []).map((p) => P(matPunt(m, p))))))) {
      uit.push(`<path d="${d}" stroke="${t.lijm}" stroke-width="0.45" stroke-dasharray="1.2 0.7" fill="none" data-lijmrand="1"/>`);
    }
  // BT12 (plan 0.8.1, P5, O17): één plaatsing voor alle teksten op de delen, na de vlakken (geen vlak over een tekst).
  // Eerst de codes, dan de labels. Een tekst die een andere tekst of een pijl raakt, schuift binnen haar vlak
  // (boven, onder, links, rechts). Past een label nergens, dan vervalt het; een code blijft op haar midden.
  // HS6, V127 (bouwplan 0.8.7): een code zonder vrije plek in haar vlak (een pijl of een andere tekst erover) staat
  // naast het deel, met een korte lijn naar het midden (zoals de naam, BT13); alleen als daar plaats is
  // blinde lezer stap G (bouwplan 0.8.7, 19d): "naast het deel" is niet op een ander deel (een zichtbaar stuk, karton of
  // papier, dat niet op het eigen deel ligt), en de korte lijn loopt niet door een andere tekst; liefst loopt zij alleen
  // over het eigen deel. Een latere tekst komt niet op zo'n lijn.
  const leiders: [P2, P2][] = [...(opties.verwijslijnen ?? [])];
  const opAnderDeel = (c: P2, eigen: P2[][], ookPapier = true) =>
    !eigen.some((e) => binnen(e, c.x, c.y)) && bij(c).some((i) => !info[i]!.geest && (ookPapier || !info[i]!.papier) && opStuk(i, c));
  // HS26, BC39: waar de lijn van een tekst eindigt en welke delen daar vooraan liggen
  // V229: ligt het deel nergens vooraan (BC2, BC2b), dan is er geen punt om op te eindigen: `eindDelen` blijft weg
  const nergens = new Set<P2>();
  const eindOp = (c0: P2, eigen: string[]) => (nergens.has(c0) ? { eigenDelen: eigen } : { eigenDelen: eigen, eindDelen: bovenAan(c0) });
  // HS26 (bouwplan 0.8.8): de lijn van een naam of een code eindigt op het eigen deel, op een plek waar dat deel vooraan
  // ligt; het zwaartepunt van het grootste stuk kan onder een ander deel of onder een tekst liggen (de bodem onder de
  // wanden). Dan een punt van het deel dat te zien is, zo ver mogelijk van de randen van zijn stuk.
  const zichtbaarPunt = (stukken: P2[][], eigen: string[], c0: P2): P2 => {
    if (!eigen.length) return c0;
    // en niet onder een tekst van dit beeld (de lijn zou door die tekst lopen)
    const ok = (c: P2) => eigenBovenAan(c, eigen) && !bezet.slice(vooraf).some((v) => c.x > v.x0 && c.x < v.x1 && c.y > v.y0 && c.y < v.y1);
    if (ok(c0)) return c0;
    let best: P2 | undefined;
    let ruim = -1;
    for (const q of grootsteEerst(stukken, 8)) {
      const xs = q.map((p) => p.x);
      const ys = q.map((p) => p.y);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      // een raster over de omhulling, en (voor een smalle, schuine strook) punten tussen het midden en elke hoek en rand
      const m = { x: xs.reduce((a, x) => a + x, 0) / q.length, y: ys.reduce((a, y) => a + y, 0) / q.length };
      const punten: P2[] = [];
      for (let i = 1; i < 10; i++) for (let j = 1; j < 10; j++) punten.push({ x: x0 + ((x1 - x0) * i) / 10, y: y0 + ((y1 - y0) * j) / 10 });
      q.forEach((a, k) => {
        const e = q[(k + 1) % q.length]!;
        for (const f of [0.3, 0.6, 0.85]) {
          punten.push({ x: m.x + (a.x - m.x) * f, y: m.y + (a.y - m.y) * f });
          punten.push({ x: m.x + ((a.x + e.x) / 2 - m.x) * f, y: m.y + ((a.y + e.y) / 2 - m.y) * f });
        }
      });
      for (const c of punten) {
        if (!binnen(q, c.x, c.y) || !ok(c)) continue;
        const d = afstandTotRand(c, q);
        if (d > ruim + 1e-9) [best, ruim] = [c, d];
      }
      if (ruim >= 1) break;
    }
    if (!best) nergens.add(c0);
    return best ?? c0;
  };
  // HT3 c: ligt het vak op een arcering die daar te zien is (geen later, dekkend stuk van een ander vlak erover)?
  const bovenop = (i: number, c: P2): boolean => {
    const id = info[i]!.id;
    const hier = bij(c);
    for (let n = hier.length - 1; n >= 0 && hier[n]! > i; n--) {
      const o = info[hier[n]!]!;
      if (o.dekt && o.id !== id && opStuk(hier[n]!, c)) return false;
    }
    return true;
  };
  const opArcering = (v: Vak): boolean =>
    gearceerd.some(({ q, i }) => [[(v.x0 + v.x1) / 2, (v.y0 + v.y1) / 2], [v.x0, v.y0], [v.x1, v.y0], [v.x1, v.y1], [v.x0, v.y1]].some(([x, y]) => binnen(q, x!, y!) && bovenop(i, { x: x!, y: y! })));
  if (opties.uit) opties.uit.opArcering = opArcering;
  /** HT3 c: de witte rand van 0,4 mm onder een tekst op een arcering (niets: geen arcering). */
  const rand04 = (c: P2, tekst: string, grootte = TEKST_MIN): string[] => (streng && !t.alleenPlaats && opArcering(tekstVak(c, tekst, grootte)) ? [witteRand(c, tekst, grootte, true)] : []);
  // HT3 a: een stuk is op een punt te zien: geen later, dekkend stuk van een ander deel erover (zoals BT12a: papier
  // over karton telt niet; de code van een plaat staat op haar bekleding. Over papier telt ander papier wel.)
  const teZienIn = (i: number, c: P2): boolean => {
    const { deel, papier } = info[i]!;
    const hier = bij(c);
    for (let n = hier.length - 1; n >= 0 && hier[n]! > i; n--) {
      const o = info[hier[n]!]!;
      if (o.dekt && o.deel !== deel && (papier || !o.papier) && opStuk(hier[n]!, c)) return false;
    }
    return true;
  };
  /** Raakt het vak iets wat er al staat: een vak, een ander label (met 1 mm lucht), een pijl of een korte lijn (HT3 b, BT12)? */
  const nietVrij = (v: Vak, groep: string | undefined): boolean => {
    for (const o of bezet) if (raakt(v, o)) return true;
    if (teDicht(v, groep) || opLijn(v)) return true;
    for (const [a, e] of leiders) if (lijnDoorVak(a, e, v)) return true;
    return false;
  };
  /**
   * HT3 a, b (alleen `herzien`): een vrije plek voor de tekst op de stukken `idx` van haar deel: op het zwaartepunt van
   * het grootste stuk, anders op een raster over dat stuk, dan over de volgende stukken (de acht grootste). Vrij: het
   * midden ligt op het stuk en het stuk is daar te zien; het vak raakt geen ander label, geen pijl en geen korte lijn,
   * houdt 1 mm lucht en de inkt ligt op geen getekende lijn (zo blijft de tekst binnen de randen van het vlak; de snede
   * van de BSP is geen rand).
   */
  const zoekOp = (idx: number[], tekst: string, groep?: string): P2 | undefined => {
    const w = breed(tekst, TEKST_MIN, groep === undefined);
    let krap: P2 | undefined;
    const ruim = (c: P2, k: Vak): boolean => {
      if (!opLijn(k, LABEL_LUCHT)) return true;
      krap ??= c;
      return false;
    };
    const stukken = idx.map((i) => ({ i, a: opp2(Q[i]!) })).filter((x) => x.a > 2).sort((x, y) => y.a - x.a).slice(0, 8);
    for (const { i } of stukken) {
      const q = Q[i]!;
      const c0 = zwaartepunt(q);
      if (!c0) continue;
      // eerst de eigen randen van het stuk (goedkoop): een smalle strook heeft nergens plaats
      const f = frags[i]!;
      const eigenRand = q.flatMap((a, k): [P2, P2][] => (f.rand[k] && !f.vouw[k] ? [[a, q[(k + 1) % q.length]!]] : []));
      const goed = (c: P2): boolean => {
        if (!binnen(q, c.x, c.y)) return false;
        const k = vakVan(c, w, TEKST_MIN);
        const v = inkt(k);
        for (const [a, e] of eigenRand) if (lijnInVak(a, e, v)) return false;
        // (de volgorde van de proeven verandert de uitkomst niet; de duurste, de getekende lijnen, als laatste)
        return !nietVrij(k, groep) && teZienIn(i, c) && !opRand(k) && ruim(c, k);
      };
      if (goed(c0)) return c0;
      const xs = q.map((p) => p.x);
      const ys = q.map((p) => p.y);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const [nx, ny] = [Math.min(14, Math.max(3, Math.round(x1 - x0))), Math.min(14, Math.max(3, Math.round(y1 - y0)))];
      const punten: { c: P2; d: number }[] = [];
      for (let a = 1; a < nx; a++) for (let e = 1; e < ny; e++) {
        const c = { x: x0 + ((x1 - x0) * a) / nx, y: y0 + ((y1 - y0) * e) / ny };
        punten.push({ c, d: (c.x - c0.x) ** 2 + (c.y - c0.y) ** 2 });
      }
      punten.sort((a, e) => a.d - e.d);
      for (const { c } of punten) if (goed(c)) return c;
    }
    return krap;
  };
  // PH-9, HT3 (0.9.7, stap C1; V695; alleen `herzien`): één plaatsing voor elke tekst naast haar deel (een code, een rollabel, een naam).
  // Zij kiest de plek én het punt op het deel samen: de laagste prijs wint. De prijs is de lengte van de lijn (mm op
  // papier) met een toeslag voor alles waar de lijn een lezer op het verkeerde deel zet.
  const pijlStukken = (opties.pijlen ?? []).map(lijnstukkenVan);
  const koppen = (opties.pijlen ?? []).flatMap((l) => (l.length ? [l[l.length - 1]!] : []));
  /** De toeslag van een lijn die op dit punt van het deel eindigt: vlak bij de punt van een pijl. */
  const puntToeslag = (e: P2): number => (koppen.some((c) => Math.hypot(c.x - e.x, c.y - e.y) < PRIJS.puntLucht) ? PRIJS.punt : 0);
  /**
   * De toeslag van een lijn van a naar het punt e op het deel, met `punt` de toeslag van dat punt. Elke toeslag is een geheel getal en
   * komt erbij: wordt basis + toeslag ten minste `grens`, dan stopt het rekenen (die lijn kan niet meer winnen) en is de uitkomst Infinity.
   */
  const lijnToeslag = (a: P2, e: P2, punt: number, basis: number, grens: number): number => {
    let som = punt;
    for (const [p, q] of leiders) if (kruisen(a, e, p, q)) som += PRIJS.lijn;
    if (basis + som >= grens) return Infinity;
    for (const o of labelVakken) if (lijnDoorVak(a, e, o.vak)) som += PRIJS.tekst;
    if (opties.loep && dichterDan(opties.loep, a, e, opties.loep.r)) som += PRIJS.loep;
    for (const l of pijlStukken) {
      if (basis + som >= grens) return Infinity;
      let raak = false;
      for (const [p, q] of l) if (lijnenDichterDan(a, e, p, q, PRIJS.pijlLucht)) { raak = true; break; }
      if (!raak) continue;
      // een lijn die langs of onder de pijl loopt, is slechter dan een lijn die hem dwars kruist
      const onder = LANGS.filter((f) => l.some(([p, q]) => dichterDan({ x: a.x + (e.x - a.x) * f, y: a.y + (e.y - a.y) * f }, p, q, 1.2))).length;
      som += PRIJS.pijl * (1 + Math.max(0, onder - 1) / 4);
    }
    return som;
  };
  /**
   * De punten van een deel waar een lijn op mag eindigen: te zien (het deel ligt daar vooraan) en vrij van teksten, ten
   * hoogste zes per stuk van de acht grootste. `kaal`: de lijn eindigt liever op het karton dan op het losse vel dat er in dit
   * beeld op komt (O-094-18: de lijn van PV1 eindigde op P12).
   */
  const eindPunten = (stukken: P2[][], eigen: string[], code: boolean, vrijVanPijl = false): { c: P2; prijs: number }[] => {
    const uit2: { c: P2; prijs: number }[] = [];
    if (!eigen.length) return uit2;
    for (const q of grootsteEerst(stukken, 8)) {
      const o = omhullingVan(q);
      const m = { x: q.reduce((a, p) => a + p.x, 0) / q.length, y: q.reduce((a, p) => a + p.y, 0) / q.length };
      const punten: P2[] = [m];
      const z = zwaartepunt(q);
      if (z) punten.push(z);
      for (const i of [0.12, 0.3, 0.5, 0.7, 0.88]) for (const j of [0.12, 0.3, 0.5, 0.7, 0.88]) punten.push({ x: o.x0 + (o.x1 - o.x0) * i, y: o.y0 + (o.y1 - o.y0) * j });
      q.forEach((a, k) => {
        const e = q[(k + 1) % q.length]!;
        for (const f of [0.6, 0.85]) punten.push({ x: m.x + (a.x - m.x) * f, y: m.y + (a.y - m.y) * f }, { x: m.x + ((a.x + e.x) / 2 - m.x) * f, y: m.y + ((a.y + e.y) / 2 - m.y) * f });
      });
      const goed: { c: P2; prijs: number; d: number }[] = [];
      for (const c of punten) {
        if ((vrijVanPijl && puntToeslag(c) > 0) || !binnen(q, c.x, c.y) || !eigenBovenAan(c, eigen) || labelVakken.some(({ vak: v }) => c.x > v.x0 && c.x < v.x1 && c.y > v.y0 && c.y < v.y1)) continue;
        const d = afstandTotRand(c, q);
        // een punt vlak langs de rand leest als het deel ernaast
        goed.push({ c, d, prijs: (d < PRIJS.randLucht ? PRIJS.rand * (1 - d / PRIJS.randLucht) : 0) + (code && onderLosVel(c) ? PRIJS.losVel : 0) });
      }
      goed.sort((a, e) => a.prijs - e.prijs || e.d - a.d);
      // gespreid: niet twee punten binnen 3 mm van elkaar
      let n = 0;
      for (const x of goed) {
        if (n >= 6) break;
        if (uit2.some((y) => Math.hypot(y.c.x - x.c.x, y.c.y - x.c.y) < 3)) continue;
        uit2.push({ c: x.c, prijs: x.prijs });
        n++;
      }
    }
    return uit2;
  };
  /**
   * Waar een tekst op dit punt staat: vrij of op het eigen deel, op het papier of op het karton van een ander deel (wat vooraan ligt telt).
   * RS4 (V880): hetzelfde als kijken naar de lijst van `bovenAan`, zonder die lijst te maken (dit is de binnenste lus van `besteNaast`).
   */
  const ondergrond = (x: number, y: number, eigen: string[]): "vrij" | "papier" | "karton" => {
    let uit2: "vrij" | "papier" | "karton" = "vrij";
    const hier = bijXY(x, y);
    for (let n = hier.length - 1; n >= 0; n--) {
      const i = hier[n]!;
      const d = info[i]!;
      if ((d.slaOver && d.deel !== geestNu) || zekerBuiten(O[i]!, x, y) || !binnen(Q[i]!, x, y)) continue;
      if (eigen.includes(d.sleutel) || (d.vast !== undefined && eigen.includes(d.vast))) return "vrij";
      if (!d.sleutel.startsWith("papier:") || (d.vast !== undefined && !d.vast.startsWith("papier:"))) uit2 = "karton";
      else if (uit2 === "vrij") uit2 = "papier";
      if (!d.papier) break;
    }
    return uit2;
  };
  // het losse vel van dit beeld: een vel met een actiedeel waarvan nog niets vast zit
  const velVan = (id: string) => id.slice(0, id.indexOf(":") < 0 ? undefined : id.indexOf(":"));
  const vastVel = new Set(b.papier.filter((p) => p.vastOp).map((p) => velVan(p.id)));
  const losVel = new Set(b.papier.filter((p) => p.actie && !p.geest && !vastVel.has(velVan(p.id))).map((p) => `papier:${velVan(p.id)}`));
  /** Ligt op dit punt een los vel (het actiedeel van dit beeld) vooraan? */
  const onderLosVel = (c: P2): boolean => {
    const hier = bij(c);
    for (let n = hier.length - 1; n >= 0; n--) {
      const i = hier[n]!;
      const sf = st.get(frags[i]!.bron.id);
      if (sf?.geest || !opStuk(i, c)) continue;
      const id = frags[i]!.bron.id;
      return id.startsWith("papier:") && losVel.has(`papier:${velVan(id.slice(7))}`);
    }
    return false;
  };
  /**
   * De beste plek naast het deel met de lijn erbij (V695); niets: geen plek vrij. Een plek is vrij zoals bij HT3 a en b: binnen het kader, op
   * geen lijn, pijl, symbool, loep of andere tekst, met 1 mm lucht.
   */
  const besteNaast = (tekst: string, eigen: P2[][], eigenSleutels: string[], code: boolean, groep?: string): { naast: P2; eind: P2 } | undefined => {
    let doelen = eindPunten(eigen, eigenSleutels, code);
    // V992 (V695, HT3; volgt uit V989): ligt elk gekozen punt van een klein stuk vlak bij een pijlpunt, dan de punten die er wel vrij van
    // zijn (H in 15f van de vrije vorm: het deksel ligt nu op zijn kop en zijn wand is maar een smal stuk te zien)
    if (doelen.length && doelen.every((d) => puntToeslag(d.c) > 0)) {
      const vrij = eindPunten(eigen, eigenSleutels, code, true);
      if (vrij.length) doelen = vrij;
    }
    if (!doelen.length) return undefined;
    const w = breed(tekst, TEKST_MIN, groep === undefined);
    const g = tekenGebied(t.kader);
    const o = omhullingVan(eigen.flat());
    const h = RING_H;
    const vast: P2[] = [...rondom(o.x0, o.x1, o.y0, o.y1, w), ...buitenRanden(eigen, w)];
    // per punt op het deel: de toeslag van het punt zelf (een pijlpunt vlakbij)
    const punt = doelen.map((d) => puntToeslag(d.c));
    // de prijs van een lijn zonder toeslagen: haar lengte vanaf de rand van de tekst, en de prijs van het punt
    const kaal = (c: P2, d: { c: P2; prijs: number }): number => {
      const dx = Math.max(Math.abs(d.c.x - c.x) - w / 2, 0);
      const dy = Math.max(Math.abs(d.c.y - c.y) - h, 0);
      return Math.sqrt(dx * dx + dy * dy) + d.prijs;
    };
    // de plekken per mm laagste prijs (`min`, zonder toeslag; `nr`: hun eigen volgorde). De plekken op de ringen (r mm van een punt tot de
    // rand van de tekst) komen er pas bij als hun mm aan de beurt is: van de honderden zijn er meestal maar een paar nodig (V880)
    const perMm: { c: P2; min: number; nr: number }[][] = [];
    const zetIn = (c: P2, nr: number): void => {
      if (c.x - w / 2 < g.x || c.x + w / 2 > g.x + g.b || c.y - TEKST_MIN < g.y || c.y + TEKST_MIN > g.y + g.h) return;
      let min = Infinity;
      for (let j = 0; j < doelen.length; j++) {
        const d = doelen[j]!;
        // `kaal`, met een grove voortoets: de lijn is ten minste zo lang als haar stuk in x of in y
        const dx = Math.max(Math.abs(d.c.x - c.x) - w / 2, 0);
        if (dx + d.prijs >= min) continue;
        const dy = Math.max(Math.abs(d.c.y - c.y) - h, 0);
        if (dy + d.prijs >= min) continue;
        min = Math.min(min, Math.sqrt(dx * dx + dy * dy) + d.prijs);
      }
      (perMm[Math.floor(min)] ??= []).push({ c, min, nr });
    };
    vast.forEach(zetIn);
    // de ring om een punt: per plek de verschuiving en de lengte van de lijn naar dat punt, van kort naar lang
    const ring = ringVan(w);
    // een lijn naar een ander punt is ten hoogste de afstand tussen de twee punten korter: zo laag kan `min` van een plek op de ring worden
    const ringen = doelen.slice(0, 8).map(({ c }, j) => ({ c, j, i: 0, laag: Math.min(...doelen.map((d) => d.prijs - Math.hypot(d.c.x - c.x, d.c.y - c.y))) - 1e-6 }));
    const haalOp = (mm: number): boolean => {
      let rest = false;
      for (const x of ringen) {
        for (; x.i < ring.length && ring[x.i]!.l + x.laag < mm + 1; x.i++) {
          const q = ring[x.i]!;
          zetIn({ x: x.c.x + q.x, y: x.c.y + q.y }, vast.length + x.j * ring.length + q.nr);
        }
        if (x.i < ring.length) rest = true;
      }
      return rest;
    };
    let best: { naast: P2; eind: P2; prijs: number } | undefined;
    // RS4 (V880): elke toeslag maakt de prijs hoger, nooit lager. Is een deel van de prijs al ten minste de laagste prijs tot nu toe, dan
    // kan deze plek of deze lijn niet meer winnen en stopt het rekenen. De goedkope toeslagen gaan voor; de uitkomst verandert niet
    const kan = (c: P2, plek: number): boolean => !best || doelen.some((d, j) => plek + kaal(c, d) + punt[j]! < best!.prijs);
    // van goedkoop naar duur (gelijke in hun eigen volgorde): is een plek al duurder dan de beste, dan kan de rest niet meer winnen
    for (let mm = 0, rest = true; (rest || mm < perMm.length) && !(best && mm >= best.prijs); mm++) {
      rest = haalOp(mm);
      for (const { c, min } of perMm[mm]?.sort((a, e) => a.min - e.min || a.nr - e.nr) ?? []) {
        if (best && min >= best.prijs) break;
        const v = vakVan(c, w, TEKST_MIN);
        if (nietVrij(v, groep)) continue;
        const grond = ondergrond(c.x, c.y, eigenSleutels);
        let plek: number = PRIJS[grond];
        if (!kan(c, plek)) continue;
        const hoekOp = (x: number, y: number) => ondergrond(x, y, eigenSleutels) === "karton";
        if (!plek && (hoekOp(v.x0, v.y0) || hoekOp(v.x1, v.y0) || hoekOp(v.x1, v.y1) || hoekOp(v.x0, v.y1))) plek = PRIJS.hoekOp;
        if (opLijn(v, LABEL_LUCHT)) plek += PRIJS.krap;
        if (!kan(c, plek) || opRand(v)) continue;
        for (let j = 0; j < doelen.length; j++) {
          const d = doelen[j]!;
          const prijs0 = plek + kaal(c, d);
          const grens = best ? best.prijs : Infinity;
          if (prijs0 + punt[j]! >= grens) continue;
          const begin = lijnUitVak(v, d.c) ?? d.c;
          // O-096-96 f: het stuk van de lijn over het karton van een ander deel telt dubbel (LV1 dwars over lade 2)
          const l = Math.hypot(d.c.x - begin.x, d.c.y - begin.y);
          const n = Math.ceil(l / 2);
          // BT12: de korte lijn is te zien; op een ander deel is zij langer: anders leest de tekst als de naam van dat deel (ST1 op MC1)
          let over = PRIJS.kort * Math.max(0, (grond === "vrij" ? PRIJS.teZien : PRIJS.teZienOp) - l);
          const toeslag = lijnToeslag(begin, d.c, punt[j]!, prijs0 + over, grens);
          for (let k = 0; k < n && prijs0 + over + toeslag < grens; k++) if (ondergrond(begin.x + ((d.c.x - begin.x) * (k + 0.5)) / n, begin.y + ((d.c.y - begin.y) * (k + 0.5)) / n, eigenSleutels) === "karton") over += l / n;
          const prijs = prijs0 + over + toeslag;
          if (prijs < grens) best = { naast: c, eind: d.c, prijs };
        }
      }
    }
    return best;
  };
  function zetNaast(q: P2[], c00: P2, tekst: string, kleur: string, eigen: P2[][], eigenSleutels: string[], soort: "code" | "label" = "code", groep?: string): boolean {
    const beste = streng ? besteNaast(tekst, eigen, eigenSleutels, soort === "code", groep) : undefined;
    const c0 = beste?.eind ?? zichtbaarPunt(eigen, eigenSleutels, c00);
    const xs = q.map((p) => p.x);
    const ys = q.map((p) => p.y);
    const w = breed(tekst, TEKST_MIN, soort === "code");
    const g = tekenGebied(t.kader);
    const inKader = (p: P2) => p.x - w / 2 >= g.x && p.x + w / 2 <= g.x + g.b && p.y - TEKST_MIN >= g.y && p.y + TEKST_MIN <= g.y + g.h;
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const r0 = rondom(x0, x1, y0, y1, w);
    // HS26: ook net buiten elke rand van het deel (een schuine wand: onder haar onderrand), na de vier plekken op 2 mm
    const rond = [...r0.slice(0, 4), ...buitenRanden(eigen, w), ...r0.slice(4)];
    // HT3 a, b (`lijnVrij`, alleen `herzien`): de tekst ligt ook op geen getekende lijn en houdt 1 mm lucht
    const kies = (lijnVrij: boolean): P2[] => {
      const vakVrij = (c: P2) => inKader(c) && !bezet.some((o) => raakt(tekstVak(c, tekst, TEKST_MIN, soort === "code"), o)) && !opLijn(tekstVak(c, tekst, TEKST_MIN, soort === "code")) && !(lijnVrij && (teDicht(tekstVak(c, tekst, TEKST_MIN, soort === "code"), groep) || opRand(tekstVak(c, tekst, TEKST_MIN, soort === "code"))));
      const mag = (c: P2, ookPapier: boolean | undefined) => vakVrij(c) && (ookPapier === undefined || !opAnderDeel(c, eigen, ookPapier)) && !bezet.slice(vooraf).some((o) => lijnDoorVak(c, c0, o));
      let k = rond.filter((c) => mag(c, true));
      // HS26 (bouwplan 0.8.8): nergens vrij naast het deel (het werkstuk staat op een groot vel): dan op het vel, niet op
      // ander karton, liever dan op een pijl of een ander label
      if (!k.length) k = rond.filter((c) => mag(c, false));
      // HS26: ook daar niets: op een ander deel, met de lijn naar het eigen deel, liever dan over een andere tekst
      if (!k.length) k = [...rond, ...rondom(x0 - 10, x1 + 10, y0 - 10, y1 + 10, w)].filter((c) => mag(c, undefined));
      // HS26: in een vol beeld (het snijbeeld met veel kleine stroken) loopt elke korte lijn door een tekst: dan de plek
      // waar zij door de minste teksten loopt; een dunne lijn door een code leest beter dan twee codes over elkaar
      if (!k.length) {
        const kruist = (c: P2) => bezet.slice(vooraf).filter((o) => lijnDoorVak(c, c0, o)).length;
        const vrijVak = [...rond, ...rondom(x0 - 10, x1 + 10, y0 - 10, y1 + 10, w)].filter(vakVrij);
        const best = vrijVak.reduce<P2 | undefined>((m, c) => (m === undefined || kruist(c) < kruist(m) ? c : m), undefined);
        if (best) k = [best];
      }
      return k;
    };
    let kandidaten = beste ? [beste.naast] : kies(streng);
    // HT3: nergens een plek vrij van lijnen: een code vervalt niet (zij staat dan zoals in 0.8.8); een label vervalt
    if (!kandidaten.length && streng && soort === "code") kandidaten = kies(false);
    // liefst een plek waar de lijn alleen over het eigen deel loopt
    const overAnder = (c: P2) => [0.2, 0.35, 0.5, 0.65, 0.8].some((f) => opAnderDeel({ x: c.x + (c0.x - c.x) * f, y: c.y + (c0.y - c.y) * f }, eigen));
    const naast = kandidaten.find((c) => !overAnder(c)) ?? kandidaten[0];
    if (!naast) return false;
    zet(tekstVak(naast, tekst, TEKST_MIN, soort === "code"), groep);
    leiders.push([naast, c0]);
    // blinde lezer stap G, ronde 2 (19b): de lijn begint aan de rand van de tekst (met 0,2 mm lucht), niet in haar midden
    const v = tekstVak(naast, tekst, TEKST_MIN, soort === "code");
    const [ddx, ddy] = [c0.x - naast.x, c0.y - naast.y];
    const uitVak = Math.min(ddx ? (v.x1 - v.x0) / 2 / Math.abs(ddx) : Infinity, ddy ? (v.y1 - v.y0) / 2 / Math.abs(ddy) : Infinity) + 0.2 / Math.max(Math.hypot(ddx, ddy), 1e-9);
    const begin = { x: naast.x + ddx * Math.min(uitVak, 1), y: naast.y + ddy * Math.min(uitVak, 1) };
    // HS26 (bouwplan 0.8.8): ligt het punt op het deel in het vak van de tekst zelf, dan raakt de tekst haar deel: geen lijn
    const plaat = soort === "code" && eigenSleutels.length === 1 ? { deel: eigenSleutels[0]! } : {};
    if (uitVak >= 1) {
      t.verslag?.teksten.push({ tekst, soort, vak: v, ...plaat, ...(groep !== undefined ? { groep } : {}) });
    } else {
      uit.push(`<path d="M${n3(begin.x)} ${n3(begin.y)} L${n3(c0.x)} ${n3(c0.y)}" stroke="${kleur}" stroke-width="0.15" fill="none" ${soort === "code" ? `data-codelijn="${esc(tekst)}"` : 'data-labellijn="1"'}/>`);
      t.verslag?.teksten.push({ tekst, soort, vak: v, lijn: [begin, c0], ...eindOp(c0, eigenSleutels), ...plaat, ...(groep !== undefined ? { groep } : {}) });
    }
    uit.push(...rand04(naast, tekst), tekstOp(naast, tekst, TEKST_MIN, kleur, soort === "code").replace("<text ", soort === "code" ? `<text data-code="${esc(tekst)}" ` : '<text data-label="1" '));
    return true;
  }
  const bezet: Vak[] = [...(opties.bezet ?? [])];
  /** Een geplaatste tekst: bezet, en een label voor de lucht van HT3 b. */
  const zet = (v: Vak, groep?: string): void => {
    bezet.push(v);
    labelVakken.push(groep !== undefined ? { vak: v, groep } : { vak: v });
  };
  // de teksten van dit beeld staan in bezet na de pijlen en maten van buiten (opties.bezet)
  const vooraf = bezet.length;
  // HT3 d: de plaat van een code in het verslag. De code van een vel ("plaat KL1" past niet: "KL1") hoort bij de plaat
  // met die code, als er één is.
  const plaatVan = (deel: string, code: string): string => {
    if (!deel.startsWith("papier:") && b.delen.some((d) => sleutelVan.get(d.blok.id) === deel)) return deel;
    const platen = [...new Set(b.delen.filter((d) => !d.geest && (d.code ?? (d.blok.stuk ? stukCode.get(d.blok.stuk) : undefined)) === code).map((d) => sleutelVan.get(d.blok.id)!))];
    return platen.length === 1 ? platen[0]! : deel;
  };
  const velMetPlaat = /^beeld\.vel(Op|Onder)Plaat$/.test(b.zin.sleutel) && b.papier.some((p) => p.actie && !!p.op && p.op === b.zin.waarden?.plaat);
  // (de code van het vel zelf telt niet: P3 is bij een chitsu ook een plaat)
  const andereGenoemd = (code: string): boolean => {
    const genoemd = (c: string) => (b.noemt ?? []).some((n) => n === c || n.startsWith(`${c} `));
    // (G-13, V929: ook een doorzichtige plaat waarvan het vel de code draagt: DZL en T stonden op het vel dat tegen DV komt)
    if (!genoemd(code) && velMetPlaat && code !== b.zin.waarden!.plaat) return true;
    return !genoemd(code) && b.delen.some((d) => !!d.code && !d.geest && d.blok.materiaal === "karton" && d.code !== code && !losVel.has(`papier:${d.code}`) && genoemd(d.code));
  };
  for (const x of [...teksten.filter((y) => y.code), ...teksten.filter((y) => !y.code)]) {
    const c0 = zwaartepunt(x.q);
    if (!c0) continue;
    // O-094-17 (0.9.7, stap C1; V696; alleen `herzien`): het losse vel van dit beeld bedekt een plaat helemaal en de zin noemt
    // een andere plaat waar het vel op komt: de bedekte plaat is niet te zien (HS25): haar code op het vel zou als de naam van het vel lezen (PV1 op P11)
    if (streng && x.code && x.deel !== undefined && andereGenoemd(x.tekst) && onderLosVel(c0)) {
      const eigen = frags.flatMap((f, i) => (sleutel(f) === x.deel && !f.bron.id.startsWith("papier:") ? [Q[i]!] : []));
      if (!eindPunten(eigen, [x.deel], true).some((e) => e.prijs < PRIJS.losVel)) continue;
    }
    const dy = TEKST_MIN * 1.25;
    const dx = x.tekst.length * TEKST_MIN * 0.55 + 1;
    const plaatsen = [c0, ...[[0, -dy], [0, dy], [-dx, 0], [dx, 0], [0, -2 * dy], [0, 2 * dy]].map(([a, b]) => ({ x: c0.x + a!, y: c0.y + b! })).filter((c) => {
      const k = tekstVak(c, x.tekst, TEKST_MIN, x.code);
      return [[k.x0, k.y0], [k.x1, k.y0], [k.x1, k.y1], [k.x0, k.y1]].every(([px, py]) => binnen(x.q, px!, py!));
    })];
    // HT3 (alleen `herzien`): de twee regels van één label (de naam van een vel boven "op B") delen hun `groep`
    const bron = frags[x.i]!.bron;
    const groep = x.code ? undefined : bron.id;
    const plaat = x.code && x.deel !== undefined ? { deel: plaatVan(x.deel, x.tekst) } : {};
    let vrij: P2 | undefined;
    if (streng) {
      // HT3 a, b: een vrije plek op het deel (de stukken van de plaat met deze code; voor een label de stukken van
      // zijn vlak); anders naast het deel met een korte lijn (BT12). Een code vervalt niet; een label wel.
      const eigenCode = x.code && x.deel !== undefined ? frags.flatMap((f, i) => (sleutel(f) === x.deel && !st.get(f.bron.id)?.geest && codeVan(f, st.get(f.bron.id)) === x.tekst ? [i] : [])) : [];
      const idx = eigenCode.length ? eigenCode : frags.flatMap((f, i) => (f.bron.id === bron.id ? [i] : []));
      vrij = zoekOp(idx, x.tekst, groep);
      // (V929: draagt het vel zelf de code van zijn plaat, dan komt de code van een plaat erachter er niet op te staan)
      if (vrij && x.code && velMetPlaat && andereGenoemd(x.tekst) && onderLosVel(vrij)) continue;
      if (!vrij) {
        const eigen = x.code && x.deel !== undefined ? frags.flatMap((f, i) => (sleutel(f) === x.deel ? [Q[i]!] : [])) : idx.map((i) => Q[i]!);
        if (zetNaast(x.q, c0, x.tekst, x.kleur, eigen, [x.code && x.deel !== undefined ? x.deel : sleutel(frags[x.i]!)], x.code ? "code" : "label", groep)) continue;
        if (!x.code) continue;
      }
    } else {
      vrij = plaatsen.find((c) => !bezet.some((o) => raakt(tekstVak(c, x.tekst, TEKST_MIN, x.code), o)) && !opLijn(tekstVak(c, x.tekst, TEKST_MIN, x.code)) && !leiders.some(([a, e]) => lijnDoorVak(a, e, tekstVak(c, x.tekst, TEKST_MIN, x.code))));
      if (!vrij && !x.code) continue;
      if (!vrij && zetNaast(x.q, c0, x.tekst, x.kleur, x.deel ? frags.flatMap((f, i) => (sleutel(f) === x.deel ? [Q[i]!] : [])) : [x.q], x.deel ? [x.deel] : [])) continue;
    }
    const c = vrij ?? c0;
    zet(tekstVak(c, x.tekst, TEKST_MIN, x.code), groep);
    t.verslag?.teksten.push({ tekst: x.tekst, soort: x.code ? "code" : "label", vak: tekstVak(c, x.tekst, TEKST_MIN, x.code), ...plaat, ...(groep !== undefined ? { groep } : {}) });
    uit.push(...rand04(c, x.tekst), tekstOp(c, x.tekst, TEKST_MIN, x.kleur, x.code).replace("<text ", x.code ? `<text data-code="${esc(x.tekst)}" ` : '<text data-label="1" '));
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
    if (c0) zetNaast(stukken.flatMap((x) => x.q), c0, code, "#3a3a3a", stukken.map((x) => x.q), [...new Set(stukken.map((x) => sleutel(x.f)))]);
  }
  // HS25, O-095-23 (0.9.7, V745): een doorzichtig deel dat de zin noemt (de bodem), met zijn code ernaast
  if (opties.labels) for (const id of b.codeGeest ?? []) {
    const deel = b.delen.find((d) => d.blok.id === id);
    if (!deel?.geest) continue;
    const stukken = frags.map((f, i) => ({ f, q: Q[i]! })).filter(({ f }) => f.bron.deel === id);
    const code = deel.code ?? deel.blok.code;
    // G-13 (0.9.7, stap G; V929): een andere plaat met dezelfde code (D voor en D achter) telt niet
    const zelf = sleutelVan.get(id);
    if (!code || !stukken.length || teksten.some((x) => x.code && x.tekst === code && (!streng || x.deel === zelf))) continue;
    const g0 = stukken.reduce((a, x) => (opp2(x.q) > opp2(a.q) ? x : a));
    const c0 = zwaartepunt(g0.q);
    geestNu = id;
    if (c0) zetNaast(stukken.flatMap((x) => x.q), c0, code, "#3a3a3a", stukken.map((x) => x.q), [...new Set(stukken.map((x) => sleutel(x.f)))]);
    geestNu = undefined;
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
        // HT3 a (alleen `herzien`): eerst een vrije plek op een van de stukken van het deel (ook een klein stuk)
        const op = streng ? zoekOp(frags.flatMap((f, i) => (stukken.some((x) => x.f === f) ? [i] : [])), code) : undefined;
        // (V929: het vel draagt de code van zijn plaat: geen code van een plaat erachter op het vel)
        if (op && velMetPlaat && andereGenoemd(code) && onderLosVel(op)) continue;
        if (!op && zetNaast(stukken.flatMap((x) => x.q), c0, code, "#3a3a3a", stukken.map((x) => x.q), [k])) continue;
        // HS26: onder de loep is de code niet te lezen (de loep dekt haar); daar staat zij niet
        if (!op && opties.loep && Math.hypot(c0.x - opties.loep.x, c0.y - opties.loep.y) < opties.loep.r + 3) continue;
        const c = op ?? c0;
        zet(tekstVak(c, code, TEKST_MIN));
        t.verslag?.teksten.push({ tekst: code, soort: "code", vak: tekstVak(c, code, TEKST_MIN), deel: k });
        uit.push(...rand04(c, code), tekstOp(c, code, TEKST_MIN, "#3a3a3a", true).replace("<text ", `<text data-code="${esc(code)}" `));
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
      // (V917: een mal houdt haar naam als zij doorzichtig is: de zin noemt beide mallen)
      const zicht = frags.filter((f) => ids.has(f.bron.deel) && (!st.get(f.bron.id)?.geest || (streng && n.rol === "mal")));
      if (zicht.length) zetNaam(t.rolLabel(n.rol, n.nr), zicht, "#555");
    }
  // O-095-11, V81 (0.9.7, stap C1; V698; alleen `herzien`): de lussen van een losse bak hebben geen code; zijn zij te zien, dan
  // krijgt één lus haar naam, als er een vrije plek is (een naam mag vervallen, HT3)
  if (streng && !naam && !(b.namen ?? []).some((n) => n.rol === "lus")) {
    const lussen = new Set(b.delen.filter((d) => !d.geest && d.blok.groep === GROEP_LUS).map((d) => d.blok.id));
    const zicht = lussen.size ? frags.filter((f, i) => lussen.has(f.bron.deel) && !bedekt(i) && opp2(Q[i]!) > LUS_TE_ZIEN) : [];
    if (zicht.length) {
      const groot = zicht.reduce((a, f) => (opp2(Q[frags.indexOf(f)]!) > opp2(Q[frags.indexOf(a)]!) ? f : a));
      const een = zicht.filter((f) => f.bron.deel === groot.bron.deel);
      const lus = t.rolLabel("lus");
      const plek = besteNaast(lus, een.map((f) => Q[frags.indexOf(f)]!), [sleutel(groot)], false);
      if (plek) zetNaam(lus, een, "#555", plek);
    }
  }
  /** `plek`: de plek van `besteNaast` voor deze naam bij deze stukken, als de aanroeper haar al heeft (de lussen). */
  function zetNaam(naam: string, act: Fragment[], lijn = t.actie, plek?: { naast: P2; eind: P2 }): void {
    {
      const qs = act.map((f) => f.punten.map(P));
      const groot = qs.reduce((a, q) => (opp2(q) > opp2(a) ? q : a));
      let c0 = zwaartepunt(groot);
      // HT3 b: de naam van een vel boven of onder het label van hetzelfde vlak ("op B") is één label van twee regels
      const groot0 = act[qs.indexOf(groot)]!;
      const groep = groot0.bron.id;
      const vrijOp = (c: P2, lijnVrij = streng, g: string | undefined = undefined) => !bezet.some((o) => raakt(tekstVak(c, naam, TEKST_MIN), o)) && !opLijn(tekstVak(c, naam, TEKST_MIN)) && !(lijnVrij && (teDicht(tekstVak(c, naam, TEKST_MIN), g) || opRand(tekstVak(c, naam, TEKST_MIN))));
      const inVlak = (c: P2) => {
        const k = tekstVak(c, naam, TEKST_MIN);
        return [[k.x0, k.y0], [k.x1, k.y0], [k.x1, k.y1], [k.x0, k.y1]].every(([px, py]) => binnen(groot, px!, py!));
      };
      if (c0) {
        const dy = TEKST_MIN * 1.25;
        let op = [c0, { x: c0.x, y: c0.y - dy }, { x: c0.x, y: c0.y + dy }, { x: c0.x, y: c0.y - 2 * dy }, { x: c0.x, y: c0.y + 2 * dy }].find((c) => inVlak(c) && vrijOp(c, streng, groep));
        const regel2 = !!op && streng;
        // HT3 a (alleen `herzien`): anders een vrije plek op een van de stukken van het deel
        if (!op && streng) op = zoekOp(act.map((f) => frags.indexOf(f)), naam);
        let c = op;
        if (!c) {
          const beste = streng ? plek ?? besteNaast(naam, qs, [...new Set(act.map(sleutel))], false) : undefined;
          c0 = beste?.eind ?? zichtbaarPunt(qs, [...new Set(act.map(sleutel))], c0);
          const alle = qs.flat();
          const x0 = Math.min(...alle.map((p) => p.x));
          const x1 = Math.max(...alle.map((p) => p.x));
          const y0 = Math.min(...alle.map((p) => p.y));
          const y1 = Math.max(...alle.map((p) => p.y));
          const w = breed(naam, TEKST_MIN);
          const g = tekenGebied(t.kader);
          const klem = (p: P2): P2 => ({ x: Math.min(Math.max(p.x, g.x + w / 2), g.x + g.b - w / 2), y: Math.min(Math.max(p.y, g.y + TEKST_MIN), g.y + g.h - TEKST_MIN) });
          const r0 = rondom(x0, x1, y0, y1, w);
          // HT3 a, b (alleen `herzien`): ook net buiten elke rand van het deel; liefst vrij van lijnen en niet op een ander deel
          const naast = (streng ? [...r0.slice(0, 4), ...buitenRanden(qs, w), ...r0.slice(4)] : r0).map(klem);
          c = beste?.naast ?? (streng ? (naast.find((p) => vrijOp(p) && !opAnderDeel(p, qs)) ?? naast.find((p) => vrijOp(p))) : undefined) ?? naast.find((p) => vrijOp(p, false)) ?? naast[0]!;
          // HT3, V268, V286 (bouwplan 0.9, stap H, paginacontrole; alleen `herzien`): heeft het deel meer stukken (een vel
          // met twee flappen aan weerszijden van een plaat), dan eindigt de lijn op het stuk dat het dichtst bij de tekst
          // ligt: zij loopt niet dwars over de plaat en door haar code naar het verste stuk
          if (streng && !beste && qs.length > 1) {
            const eigenNaam = [...new Set(act.map(sleutel))];
            const cc = c;
            const ver = (p: P2) => Math.hypot(p.x - cc.x, p.y - cc.y);
            for (const q of [...qs].sort((a, e) => opp2(e) - opp2(a)).slice(0, 8)) {
              if (q === groot) continue;
              const m = zwaartepunt(q);
              if (!m || ver(m) >= ver(c0)) continue;
              const p = zichtbaarPunt([q], eigenNaam, m);
              if (!nergens.has(p) && ver(p) < ver(c0)) c0 = p;
            }
          }
          // HT3, V280 (bouwplan 0.9, stap G, blinde lezer G-5; alleen `herzien`): de lijn van een naam begint aan de rand
          // van de tekst (met 0,2 mm lucht), niet in haar midden: zij loopt niet door haar eigen letters (zoals de lijn
          // van een code, 0.8.8). Ligt het punt op het deel in het vak van de tekst, dan is er geen lijn.
          const vk = tekstVak(c, naam, TEKST_MIN);
          const [ex, ey] = [c0.x - c.x, c0.y - c.y];
          const uitVak = streng ? Math.min(ex ? (vk.x1 - vk.x0) / 2 / Math.abs(ex) : Infinity, ey ? (vk.y1 - vk.y0) / 2 / Math.abs(ey) : Infinity) + 0.2 / Math.max(Math.hypot(ex, ey), 1e-9) : 0;
          const begin = { x: c.x + ex * Math.min(uitVak, 1), y: c.y + ey * Math.min(uitVak, 1) };
          if (uitVak < 1) uit.push(`<path d="M${n3(begin.x)} ${n3(begin.y)} L${n3(c0.x)} ${n3(c0.y)}" stroke="${lijn}" stroke-width="0.15" fill="none" data-naamlijn="1"/>`);
          // PH-9: een latere tekst komt niet op deze lijn en kruist haar niet
          if (streng && uitVak < 1) leiders.push([begin, c0]);
          t.verslag?.teksten.push({ tekst: naam, soort: "naam", vak: vk, ...(uitVak < 1 ? { lijn: [begin, c0] as [P2, P2], ...eindOp(c0, [...new Set(act.map(sleutel))]) } : {}) });
        } else t.verslag?.teksten.push({ tekst: naam, soort: "naam", vak: tekstVak(c, naam, TEKST_MIN), ...(regel2 ? { groep } : {}) });
        zet(tekstVak(c, naam, TEKST_MIN), regel2 ? groep : undefined);
        uit.push(...rand04(c, naam), tekstOp(c, naam, TEKST_MIN, "#3a3a3a", true).replace("<text ", `<text data-naam="${esc(naam)}" `));
      }
    }
  }
  void opties.schaal;
  void matRichting;
  return uit;
}

/** De vakjes van het raster over de stukken (mm op papier; zie `bij`). */
const CEL = 6;

/** HM6 (V700): de letterhoogte van "vak 1" (mm). */
const VAK_TEKST = 3.2;
/** O-095-11: een stuk van een lus dat kleiner is (mm² op papier), krijgt geen naam. */
const LUS_TE_ZIEN = 1.5;

/** `besteNaast`: de afstanden (mm) van een punt op het deel tot de rand van de tekst, en de 16 richtingen (cosinus, sinus). */
const RINGEN = [2, 4, 6.5, 9.5, 13, 17, 22, 28, 36] as const;
const ROND: readonly (readonly [number, number])[] = Array.from({ length: 16 }, (_, i) => [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)] as const);

/** De halve hoogte van een tekst naast een deel (mm). */
const RING_H = TEKST_MIN / 2 + 0.3;
/** De plekken op de ringen om een punt voor een tekst van w bij 2 × RING_H mm: de verschuiving, de lengte `l` van de lijn naar dat punt en hun volgorde `nr`; van kort naar lang. */
type RingPlek = { x: number; y: number; l: number; nr: number };
/** V880: per breedte één keer (dezelfde codes staan in veel beelden); een breedte bepaalt de plekken helemaal, dus het geheugen veroudert niet. */
const ringGeheugen = new Map<number, RingPlek[]>();
function ringVan(w: number): RingPlek[] {
  const h = RING_H;
  const oud = ringGeheugen.get(w);
  if (oud) return oud;
  const ring: RingPlek[] = [];
  for (const r of RINGEN) for (const [cos, sin] of ROND) {
    const [x, y] = [cos * (r + (w / 2) * Math.abs(cos)), sin * (r + h * Math.abs(sin))];
    ring.push({ x, y, l: Math.hypot(Math.max(Math.abs(x) - w / 2, 0), Math.max(Math.abs(y) - h, 0)), nr: ring.length });
  }
  ring.sort((a, e) => a.l - e.l);
  if (ringGeheugen.size > 500) ringGeheugen.clear();
  ringGeheugen.set(w, ring);
  return ring;
}

/** De punten langs een korte lijn (deel van haar lengte) waar `lijnToeslag` kijkt of zij langs een pijl loopt. */
const LANGS = [0.1, 0.3, 0.5, 0.7, 0.9] as const;

/** PH-9 (0.9.7, stap C1; V695): de prijs van een plek naast het deel, in mm lijn op papier (`besteNaast`). */
const PRIJS = {
  /** De lijn loopt door een pijl, of dichter dan `pijlLucht` langs de pijl. */
  pijl: 60,
  pijlLucht: 0.6,
  /** De lijn eindigt binnen `puntLucht` van de punt van een pijl. */
  punt: 30,
  puntLucht: 2,
  /** De lijn kruist een andere verwijslijn. */
  lijn: 40,
  /** De lijn loopt door een andere tekst. */
  tekst: 80,
  /** De lijn loopt onder de loep door. */
  loep: 60,
  /** De lijn eindigt vlak langs een rand (0 op `randLucht` mm van de rand). */
  rand: 12,
  randLucht: 0.8,
  /** De code van een plaat eindigt op het losse vel dat erop komt. */
  losVel: 25,
  /** De tekst staat op het karton of op het papier van een ander deel. */
  vrij: 0,
  karton: 30,
  papier: 12,
  /** … of steekt er met een hoek overheen. */
  hoekOp: 8,
  /** De lijn is korter dan `teZien` mm, of dan `teZienOp` mm bij een tekst op een ander deel: per mm die ontbreekt. */
  kort: 6,
  teZien: 2,
  teZienOp: 4,
  /** De tekst staat dichter dan 1 mm bij een pijl. */
  krap: 6,
} as const;

/**
 * BT12, HS6 (V127): de plekken naast een deel (omhulling x0–x1, y0–y1) voor een tekst van w mm breed: rechts, boven,
 * links, onder op 2 mm. HS26 (bouwplan 0.8.8): is daar niets vrij (een pijl, de loep, een symbool), dan ook de hoeken en
 * verder weg (5, 9 en 14 mm).
 */
function rondom(x0: number, x1: number, y0: number, y1: number, w: number): P2[] {
  const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2];
  const h = TEKST_MIN + 1.5 - 2;
  return [2, 5, 9, 14].flatMap((g) => [
    { x: x1 + w / 2 + g, y: my },
    { x: mx, y: y0 - h - g },
    { x: x0 - w / 2 - g, y: my },
    { x: mx, y: y1 + h + g },
    ...(g > 2 ? [{ x: x1 + w / 2 + g, y: y0 - h - g }, { x: x0 - w / 2 - g, y: y0 - h - g }, { x: x0 - w / 2 - g, y: y1 + h + g }, { x: x1 + w / 2 + g, y: y1 + h + g }] : []),
  ]);
}

/**
 * HS26 (bouwplan 0.8.8): plekken voor een tekst van w mm breed net buiten de randen (langer dan 4 mm) van de drie
 * grootste stukken van een deel, op 1,5 en 4 mm van de rand, loodrecht erop, van het midden van het stuk af.
 */
function buitenRanden(stukken: P2[][], w: number): P2[] {
  const uit: P2[] = [];
  const h = TEKST_MIN / 2 + 0.3;
  const grootste = grootsteEerst(stukken, 3);
  for (const g of [1.5, 4])
    for (const q of grootste) {
      const m = { x: q.reduce((t, p) => t + p.x, 0) / q.length, y: q.reduce((t, p) => t + p.y, 0) / q.length };
      q.forEach((a, i) => {
        const e = q[(i + 1) % q.length]!;
        const l = Math.hypot(e.x - a.x, e.y - a.y);
        if (l < 4) return;
        const c = { x: (a.x + e.x) / 2, y: (a.y + e.y) / 2 };
        let n = { x: -(e.y - a.y) / l, y: (e.x - a.x) / l };
        if ((c.x - m.x) * n.x + (c.y - m.y) * n.y < 0) n = { x: -n.x, y: -n.y };
        const d = g + Math.abs(n.x) * (w / 2) + Math.abs(n.y) * h;
        uit.push({ x: c.x + n.x * d, y: c.y + n.y * d });
      });
    }
  return uit;
}

function zwaartepunt(q: readonly P2[]): P2 | undefined {
  let cx = 0;
  let cy = 0;
  let a = 0;
  for (let i = 0; i < q.length; i++) {
    const p = q[i]!;
    const r = q[(i + 1) % q.length]!;
    const k = p.x * r.y - r.x * p.y;
    a += k;
    cx += (p.x + r.x) * k;
    cy += (p.y + r.y) * k;
  }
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

/**
 * HT3 c (H25.13, 0.9.0): de witte rand van 0,4 mm om een tekst op een arcering: dezelfde tekst in wit met een lijn van
 * 0,8 mm (0,4 mm aan elke kant van de letter), onder de tekst zelf.
 */
function witteRand(c: P2, tekst: string, grootte: number, vet: boolean): string {
  return `<text x="${n3(c.x)}" y="${n3(c.y + grootte * 0.35)}" font-family="sans-serif" font-size="${n3(grootte)}" text-anchor="middle" fill="#ffffff" stroke="#ffffff" stroke-width="${n3(2 * WITTE_RAND)}" stroke-linejoin="round"${vet ? ' font-weight="bold"' : ""} data-witte-rand="1">${esc(tekst)}</text>`;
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

/** HS26, BC39: punten op een kwadratische boog a–c–b (de lijn van een boogpijl op papier). */
function boogPunten(a: P2, c: P2, b: P2, n = 8): P2[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return { x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t * t * b.x, y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t * t * b.y };
  });
}

/** BT6: een pijl op papier. HS26, BC39: `vorm` krijgt de lijn van de pijl (punten op papier), voor de labels. */
/**
 * HS28 (bouwplan 0.8.8, K8, schets `pijlen-nummers`): het nummer van een pijl met een volgorde, in een cirkel in de
 * actiekleur, aan het begin van de pijl (tegen de richting van de pijl in, vrij van de lijn). V230: het
 * cijfer is 2,8 mm (H25.8: geen tekst kleiner dan 2,8 mm; de schets had 2,2 mm), de cirkel Ø 4 mm.
 */
export const NUMMER = { r: 2, tekst: 2.8 } as const;
function nummerSvg(p: BeeldPijl, a: P2, richting: P2, kleur: string, nummers?: { x: number; y: number; r: number; svg?: string }[]): string {
  if (p.nummer === undefined) return "";
  const l = Math.hypot(richting.x - a.x, richting.y - a.y) || 1;
  // HS26 (bouwplan 0.8.8, blinde lezer H, 3d): een nummer raakt geen ander nummer: het schuift langs zijn pijl naar
  // achteren (stappen van 1 mm) tot het vrij ligt, met 0,5 mm lucht
  const plek = (d: number) => ({ x: a.x - ((richting.x - a.x) / l) * d, y: a.y - ((richting.y - a.y) / l) * d });
  const vrij = (c: P2) => !(nummers ?? []).some((o) => Math.hypot(o.x - c.x, o.y - c.y) < o.r + NUMMER.r + 0.5);
  let c = plek(NUMMER.r + 0.6);
  for (let k = 1; k <= 8 && !vrij(c); k++) c = plek(NUMMER.r + 0.6 + k);
  // HS28 (blinde lezer H, 3d): de nummers liggen in een eigen laag boven alle pijlen (een latere pijl bedekt geen nummer)
  const svg = `<g data-nummer="${p.nummer}"><circle cx="${n3(c.x)}" cy="${n3(c.y)}" r="${NUMMER.r}" fill="#ffffff" stroke="${kleur}" stroke-width="0.3"/>${tekstOp(c, String(p.nummer), NUMMER.tekst, kleur, true)}</g>`;
  if (!nummers) return svg;
  nummers.push({ ...c, r: NUMMER.r, svg });
  return "";
}

/** H25.13, VT1 (bouwplan 0.9, ronde 0.9.0): de maten van het vouwsymbool op papier (mm). */
export const VOUW = { straal: 4, lijn: 0.35, ritme: "3 0.8 0.4 0.8", boog: PIJL.dikte, achter: "1.2 0.8" } as const;
/**
 * VT1, HZ2 (0.9.7, stap C2; V750): de straal van de boog (mm op papier): 4 bij een vouw van 90° of meer. Bij een kleinere
 * hoek (de hoekflap van 45° van een veelhoek) is de boog met 4 mm maar 3,1 mm lang: korter dan de punt met zijn lijn, en er
 * bleef alleen een punt over. Dan is de straal zo groot dat de boog even lang is als een kwartboog, tot 3 × zo groot.
 */
export const vouwStraal = (v: Pick<Vouw, "hoek">): number => VOUW.straal * Math.min(3, Math.max(1, 90 / Math.max(Math.abs(v.hoek), 1e-6)));

/**
 * VT1, O-096-74 (2) (0.9.7, stap C2; V801): kijkt de lezer langs de vouwlijn-doorsnede (de boog ligt in een vlak met de
 * kijkrichting), dan valt de boog op papier samen tot een recht streepje op en neer: dat leest als "schuif". De boog buigt dan
 * langs zijn vouwlijn opzij (3 mm), met begin en eind op hun plaats. Een boog die al bol is, verandert niet.
 */
export function bolleBoog<T extends P2>(boog: T[], lijn: [P2, P2]): T[] {
  const [a, e] = [boog[0]!, boog.at(-1)!];
  const [kx, ky] = [e.x - a.x, e.y - a.y];
  const k = Math.hypot(kx, ky);
  const l = Math.hypot(lijn[1].x - lijn[0].x, lijn[1].y - lijn[0].y);
  if (k < 1 || l < 3) return boog;
  const bol = Math.max(...boog.map((q) => Math.abs((q.x - a.x) * ky - (q.y - a.y) * kx) / k));
  const u = { x: (lijn[1].x - lijn[0].x) / l, y: (lijn[1].y - lijn[0].y) / l };
  // (een vouwlijn die op papier langs de pijl loopt, geeft geen bolling)
  if (bol >= 0.6 || Math.abs(u.x * ky - u.y * kx) / k < 0.4) return boog;
  const n = boog.length - 1;
  return boog.map((q, i) => ({ ...q, x: q.x + 3 * Math.sin((Math.PI * i) / n) * u.x, y: q.y + 3 * Math.sin((Math.PI * i) / n) * u.y }));
}

/**
 * VT1: het vouwsymbool: de vouwlijn (streep-punt, in de actiekleur, van eind tot eind) en de boogpijl om het midden
 * van de lijn (straal 4 mm op papier, in het vlak haaks op de lijn). Het deel van de boog achter een deel (van je af)
 * is gestreept. `s`: mm op papier per mm in de wereld; `naarKijker`: de richting naar de kijker (wereld).
 */
export function vouwSvg(v: Vouw, P: (x: Vec3) => P2, s: number, kleur: string, naarKijker: Vec3, blokken: { min: Vec3; max: Vec3 }[], vorm?: P2[][], nummers?: { x: number; y: number; r: number; svg?: string }[], bij: number | null = 0.5): string {
  const lijnen = [[v.van, v.naar] as [Vec3, Vec3], ...(v.extra ?? [])].map(([p, q]) => [P(p), P(q)] as [P2, P2]);
  const lijn = lijnen.map(([a, b]) => `M${n3(a.x)} ${n3(a.y)} L${n3(b.x)} ${n3(b.y)}`).join(" ");
  const lijnSvg = `<path d="${lijn}" stroke="${kleur}" stroke-width="${VOUW.lijn}" stroke-dasharray="${VOUW.ritme}" fill="none" data-vouwlijn="1"/>`;
  if (bij === null) {
    // V263: geen vrije plaats voor de boog: alleen de vouwlijn
    vorm?.push(...lijnen.map(([p, q]) => [p, q]));
    return `<g data-vouw="${Math.abs(v.hoek)}" data-zonder-boog="1">${lijnSvg}</g>`;
  }
  const boog = bolleBoog(boogVanVouw(v, vouwStraal(v) / Math.max(s, 1e-6), naarKijker, blokken, 24, bij).map((q) => ({ ...P(q.punt), achter: q.achter })), lijnen[0]!);
  const eind = boog.at(-1)!;
  // de as van de punt: de raaklijn aan het eind van de boog (over de laatste punten, ten minste 0,3 mm)
  let i = boog.length - 2;
  while (i > 0 && Math.hypot(eind.x - boog[i]!.x, eind.y - boog[i]!.y) < 0.3) i--;
  const tl = Math.hypot(eind.x - boog[i]!.x, eind.y - boog[i]!.y) || 1;
  const u: [number, number] = [(eind.x - boog[i]!.x) / tl, (eind.y - boog[i]!.y) / tl];
  const kop = PIJL.kop;
  // de boog stopt op de basis van de punt
  const tot = boog.filter((q) => Math.hypot(eind.x - q.x, eind.y - q.y) >= kop * 0.9);
  const basis = { x: eind.x - u[0] * kop * 0.95, y: eind.y - u[1] * kop * 0.95, achter: eind.achter };
  const punten = [...(tot.length ? tot : [boog[0]!]), basis];
  // stukken vóór en achter het deel (een stuk van één punt telt niet)
  const stukken: { achter: boolean; p: P2[] }[] = [];
  for (const q of punten) {
    const laatste = stukken.at(-1);
    if (laatste && laatste.achter === q.achter) laatste.p.push(q);
    else stukken.push({ achter: q.achter, p: laatste ? [laatste.p.at(-1)!, q] : [q] });
  }
  const d = (p: P2[]) => p.map((q, k) => `${k ? "L" : "M"}${n3(q.x)} ${n3(q.y)}`).join(" ");
  const heel = d(punten);
  const delen = stukken.filter((x) => x.p.length > 1).map((x) => `<path d="${d(x.p)}" stroke="${kleur}" stroke-width="${VOUW.boog}" fill="none"${x.achter ? ` stroke-dasharray="${VOUW.achter}" data-achter="1"` : ""}/>`);
  vorm?.push(...lijnen.map(([a, b]) => [a, b]), boog);
  const richting = { x: boog[0]!.x + (boog[1]!.x - boog[0]!.x), y: boog[0]!.y + (boog[1]!.y - boog[0]!.y) };
  const nummer = v.nummer !== undefined ? nummerSvg({ soort: "boog", van: v.van, naar: v.naar, nummer: v.nummer }, boog[0]!, richting, kleur, nummers) : "";
  return `<g data-vouw="${Math.abs(v.hoek)}"${Math.abs(bij - 0.5) > 1e-6 ? ` data-bij="${n3(bij)}"` : ""}>${lijnSvg}<path d="${heel}" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linecap="round"/>${delen.join("")}${punt([eind.x, eind.y], u, kop, kleur)}${nummer}</g>`;
}

/**
 * VT1 b, V263: de plaats van de boog op elke vouwlijn (0 … 1; het midden = 0,5). De langste lijn kiest
 * eerst. Raakt een boog een boog die er al staat (2,5 mm, gemeten over het deel van de boog na het eerste derde: twee
 * bogen die op één plaats beginnen en uit elkaar gaan, raken elkaar niet), dan schuift hij langs zijn lijn, in stappen
 * van 1 mm, zo dicht mogelijk bij het midden; de boog blijft tussen de einden van de lijn. Is er geen vrije plaats, dan
 * heeft de vouw alleen haar lijn (`null`).
 */
export function vouwPlaatsen(vouwen: Vouw[], P: (x: Vec3) => P2, s: number): (number | null)[] {
  const straal = (v: Vouw) => vouwStraal(v) / Math.max(s, 1e-6);
  const lang = vouwen.map((v) => {
    const [a, b] = [P(v.van), P(v.naar)];
    return Math.hypot(b.x - a.x, b.y - a.y);
  });
  const monsters = (v: Vouw, bij: number) => [1 / 3, 1 / 2, 2 / 3, 5 / 6, 1].map((t) => P(boogPunt(v, straal(v), t, bij)));
  const staan: P2[][] = [];
  const uit: (number | null)[] = vouwen.map(() => null);
  // HT8, V277 (stap G, blinde lezer G-1): twee flappen die op één plaats beginnen en haaks uit elkaar gaan (een T: de
  // flappen aan één eind van een schot): hun bogen samen lazen als één boog met twee punten. Elke boog schuift langs
  // zijn lijn van het midden af, de ene naar de ene kant, de andere naar de andere (3,5 mm, of tot 1 mm van het eind).
  const paar = new Set<number>();
  for (let i = 0; i < vouwen.length; i++) {
    if (paar.has(i)) continue;
    const [vi, ai] = [vouwen[i]!, P(boogPunt(vouwen[i]!, straal(vouwen[i]!), 0))];
    const j = vouwen.findIndex((vj, k) => {
      if (k <= i || paar.has(k) || Math.abs(Math.abs(vi.hoek) - 90) > 1 || Math.abs(Math.abs(vj.hoek) - 90) > 1) return false;
      const [aj, ei, ej] = [P(boogPunt(vj, straal(vj), 0)), P(boogPunt(vi, straal(vi), 1)), P(boogPunt(vj, straal(vj), 1))];
      return Math.hypot(ai.x - aj.x, ai.y - aj.y) < 2.5 && Math.hypot(ei.x - ej.x, ei.y - ej.y) > VOUW.straal;
    });
    if (j < 0 || lang[i]! < 3 || lang[j]! < 3) continue;
    const ui = { x: (P(vi.naar).x - P(vi.van).x) / lang[i]!, y: (P(vi.naar).y - P(vi.van).y) / lang[i]! };
    const vj = vouwen[j]!;
    const zelfde = (P(vj.naar).x - P(vj.van).x) * ui.x + (P(vj.naar).y - P(vj.van).y) * ui.y >= 0 ? 1 : -1;
    const e = Math.min(3.5, Math.max(0, lang[i]! / 2 - 1), Math.max(0, lang[j]! / 2 - 1));
    if (e < 1.5) continue;
    uit[i] = 0.5 - e / lang[i]!;
    uit[j] = 0.5 + (zelfde * e) / lang[j]!;
    paar.add(i).add(j);
    staan.push(monsters(vi, uit[i]!), monsters(vj, uit[j]!));
  }
  for (const i of vouwen.map((_, k) => k).sort((p, q) => lang[q]! - lang[p]! || p - q)) {
    if (paar.has(i)) continue;
    const l = lang[i]!;
    const rand = l > 0 ? Math.min(0.5, VOUW.straal / l) : 0.5;
    const kandidaten = [0.5];
    for (let d = 1; l > 0 && 0.5 - d / l >= rand - 1e-9; d++) kandidaten.push(0.5 + d / l, 0.5 - d / l);
    for (const bij of kandidaten) {
      const m = monsters(vouwen[i]!, bij);
      if (staan.some((x) => x.some((p) => m.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 2.5)))) continue;
      uit[i] = bij;
      staan.push(m);
      break;
    }
  }
  return uit;
}

function pijlSvg(p: BeeldPijl, P: (x: Vec3) => P2, kleur: string, vorm?: P2[][], nummers?: { x: number; y: number; r: number; svg?: string }[], hoeken?: { tekst: string; top: P2; kleur: string }[]): string {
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
    vorm?.push([van, tot]);
    return `<g data-pijl="recht"><path d="${d}" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${kleur}" stroke-width="${PIJL.dikte}" fill="none"/>${punt([tot.x, tot.y], u, kop, kleur)}${nummerSvg(p, van, tot, kleur, nummers)}</g>`;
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
    vorm?.push([A, B]);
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
    vorm?.push(boogPunten(a, c, b));
    return `<g data-pijl="boog"><path d="${boog}" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="${boog}" stroke="${kleur}" stroke-width="${PIJL.dikte}" fill="none"/>${punt([b.x, b.y], u, kop, kleur)}${nummerSvg(p, a, c, kleur, nummers)}</g>`;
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
    vorm?.push([A, ...pts, B]);
    return `<g data-pijl="zigzag"><path d="${pad(pts, false)}" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linejoin="round"/><path d="${pad(pts, false)}" stroke="${kleur}" stroke-width="${PIJL.dikte}" fill="none" stroke-linejoin="round"/>${punt([B.x, B.y], u, kop, kleur)}${punt([A.x, A.y], [-u[0], -u[1]], kop, kleur)}</g>`;
  }
  // draai: een boog boven het werkstuk met "180°"; de punt volgt de raaklijn
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const h = Math.max(5, l * 0.35);
  const c = { x: m.x, y: m.y - 2 * h };
  const tl = Math.hypot(b.x - c.x, b.y - c.y) || 1;
  const u: [number, number] = [(b.x - c.x) / tl, (b.y - c.y) / tl];
  const e = { x: b.x - u[0] * kop * 0.95, y: b.y - u[1] * kop * 0.95 };
  vorm?.push(boogPunten(a, c, b));
  // V441 (PH-094-3): de hoek buiten de boog: de tekst komt later, op een vrije plek boven het hoogste punt van de boog
  if (p.hoekBuiten && hoeken) {
    const den = a.y - 2 * c.y + b.y;
    const t0 = Math.abs(den) > 1e-9 ? Math.min(1, Math.max(0, (a.y - c.y) / den)) : 0.5;
    const top = { x: (1 - t0) ** 2 * a.x + 2 * (1 - t0) * t0 * c.x + t0 * t0 * b.x, y: (1 - t0) ** 2 * a.y + 2 * (1 - t0) * t0 * c.y + t0 * t0 * b.y };
    hoeken.push({ tekst: p.tekst ?? "180°", top, kleur });
    return `<g data-pijl="draai"><path d="M${n3(a.x)} ${n3(a.y)} Q${n3(c.x)} ${n3(c.y)} ${n3(e.x)} ${n3(e.y)}" stroke="${kleur}" stroke-width="${PIJL.dikte}" fill="none"/>${punt([b.x, b.y], u, kop, kleur)}</g>`;
  }
  return `<g data-pijl="draai"><path d="M${n3(a.x)} ${n3(a.y)} Q${n3(c.x)} ${n3(c.y)} ${n3(e.x)} ${n3(e.y)}" stroke="${kleur}" stroke-width="${PIJL.dikte}" fill="none"/>${punt([b.x, b.y], u, kop, kleur)}<text x="${n3(m.x)}" y="${n3(m.y - h - 1.5)}" font-family="sans-serif" font-size="3" text-anchor="middle" font-weight="bold" fill="${kleur}">${esc(p.tekst ?? "180°")}</text></g>`;
}

/**
 * BT8, BT8a (STOP 1): een maatlijn met hulplijnen en het getal (3 mm hoog). De hulplijnen lopen in het vlak van wat
 * gemeten wordt (`opzij`, in de wereld), dus onder dezelfde hoek als dat vlak in de tekening.
 */
function maatSvg(m: BeeldMaat, P: (x: Vec3) => P2, midden: P2, t: BeeldTeken, verslag?: BeeldVerslag, vrij?: { hind: BeeldVerslag["hindernissen"]; teksten: Vak[]; lijnen?: { soort: LijnSoort; a: P2; e: P2 }[]; op?: (v: Vak) => boolean; gebied?: Vak; opActie?: (p: P2, q: P2) => boolean }, loep?: { teksten: Vak[]; past: (v: Vak) => boolean }): string {
  const geo = maatRichting(m, P, midden);
  if (!geo) return "";
  const { a, b, l, u } = geo;
  let nrm = geo.nrm;
  let off = MAAT_AF;
  const tekst = m.tegen ? m.tegen : t.getal(m.getoond ?? m.waarde);
  const vakVan = (T: P2): Vak => ({ x0: T.x - tekst.length * 0.9 - 0.4, x1: T.x + tekst.length * 0.9 + 0.4, y0: T.y - 2.5, y1: T.y + 0.8 });
  const lijn = (n: P2) => ({ A: { x: a.x + n.x * off, y: a.y + n.y * off }, B: { x: b.x + n.x * off, y: b.y + n.y * off } });
  const plek = (n: P2, f: number, o: number) => {
    const { A, B } = lijn(n);
    return { x: A.x + (B.x - A.x) * f + n.x * o, y: A.y + (B.y - A.y) * f + n.y * o + 1 };
  };
  const eigenLijnen = (n: P2) => maatLijnen(a, b, n, off);
  // O-095-25 (0.9.7, stap C1; V699; alleen `herzien`): de maatlijn loopt niet over het zwevende actiedeel dat zij niet meet (54 over
  // LF3): dan verder van wat zij meet, tot naast dat deel; helpt dat niet, dan zoals eerst
  if (vrij?.opActie?.(...eigenLijnen(nrm)[0]!)) off = [5, 7, 9, 11, 13, 15].find((o) => { const [p, q] = maatLijnen(a, b, nrm, o)[0]!; return !vrij.opActie!(p, q) && (!vrij.gebied || [p, q].every((e) => e.x > vrij.gebied!.x0 + 4 && e.x < vrij.gebied!.x1 - 4 && e.y > vrij.gebied!.y0 && e.y < vrij.gebied!.y1)); }) ?? off;
  // HS26 (bouwplan 0.8.8): het getal raakt geen pijl, geen loep, geen symbool en geen ander getal: het schuift langs de
  // maatlijn of verder van de lijn af; is daar niets vrij, dan staat de hele maat aan de andere kant van wat zij meet;
  // nergens vrij: in het midden (zoals vóór 0.8.8)
  let T = plek(nrm, 0.5, 2.6);
  let verwijs: [P2, P2] | undefined;
  // BT8a, HT3 b, V928 (0.9.7, stap G, blinde lezer G-28): in de loep staan de getallen van een rij korte maten om en om: raakt een getal
  // een getal dat er al staat, dan komt het aan de andere kant van zijn maatlijn, of verder ervan af (3 dekte de 10 af)
  if (loep) {
    const plekken = [2.6, -2.6, 6, -6].map((o) => plek(nrm, 0.5, o));
    T = plekken.find((q) => loep.past(vakVan(q)) && !loep.teksten.some((o) => raakt(vakVan(q), o))) ?? T;
    loep.teksten.push(vakVan(T));
  }
  if (vrij) {
    // HT3 a (alleen `herzien`: `vrij.op`): meer plekken langs en naast de maatlijn (na die van 0.8.8)
    const verTot = (n: P2, f: number, o: number) => o + (n === nrm ? 0 : 3) + Math.abs(f - 0.5) * 2;
    const fijn = vrij.op ? [nrm, { x: -nrm.x, y: -nrm.y }].flatMap((n) => [4, 8, 14, 2.6, 6, 10].flatMap((o) => [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9, 0, 1].map((f) => ({ n, T: plek(n, f, o), ver: verTot(n, f, o) })))) : [];
    const kandidaten = [...[nrm, { x: -nrm.x, y: -nrm.y }].flatMap((n) => [2.6, 6, 10].flatMap((o) => [0.5, 0.3, 0.7, 0.15, 0.85].map((f) => ({ n, T: plek(n, f, o), ver: verTot(n, f, o) })))), ...fijn];
    // HT3 a, b (alleen `herzien`: `vrij.op`): het getal ligt ook op geen getekende lijn (een rand, een middenlijn, een
    // andere maatlijn of de eigen maatlijn met haar hulplijnen) en houdt 1 mm lucht tot een ander getal
    const lijnVrij = (c: { n: P2; T: P2 }): boolean => {
      const v = vakVan(c.T);
      if (vrij.teksten.some((o) => raakt(groei(v, LABEL_LUCHT), o))) return false;
      const i = inkt(v);
      // de eigen lijnen lopen ook niet door een getal dat er al staat
      return !eigenLijnen(c.n).some(([p, q]) => lijnInVak(p, q, i) || vrij.teksten.some((o) => lijnInVak(p, q, inkt(o)))) && !vrij.op!(i);
    };
    /** V697: de korte lijn van een getal op T naar zijn maatlijn; niets: het staat dichtbij; "dicht": zij loopt door een ander getal. */
    const kortVan = (n: P2, q: P2): [P2, P2] | "dicht" | undefined => {
      const { A, B } = lijn(n);
      const m0 = { x: q.x, y: q.y - 0.85 };
      const f = Math.min(0.85, Math.max(0.15, ((m0.x - A.x) * u.x + (m0.y - A.y) * u.y) / l));
      const naar = { x: A.x + (B.x - A.x) * f, y: A.y + (B.y - A.y) * f };
      const van = lijnUitVak(vakVan(q), naar);
      if (!van || Math.hypot(van.x - naar.x, van.y - naar.y) <= GETAL_BIJ) return undefined;
      return vrij.teksten.some((o) => lijnInVak(van, naar, inkt(o))) ? "dicht" : [van, naar];
    };
    // O-096-82 (0.9.7, stap C1; V697; alleen `herzien`): de plek het dichtst bij de maatlijn gaat voor (2,6 en 4 mm aan beide kanten,
    // dan verder); de andere kant van wat zij meet telt als 3 mm
    if (vrij.op) kandidaten.sort((x, y) => x.ver - y.ver);
    const vrije = kandidaten.filter((c) => tekstVrij(vakVan(c.T), vrij.hind, vrij.teksten));
    // V697: eerst een plek binnen het kader, met een lijn die door geen ander getal loopt als het getal verderop staat; V699: en met de
    // maatlijn naast een zwevend deel dat zij niet meet (de andere kant kan over dat deel liggen)
    const binnenKader = ({ T: q }: { T: P2 }): boolean => { const v = inkt(vakVan(q)); const g = vrij.gebied; return !g || (v.x0 >= g.x0 && v.x1 <= g.x1 && v.y0 >= g.y0 && v.y1 <= g.y1); };
    // PH-9: een maat gaat niet naar de andere kant als haar maatlijn dan een pijl kruist (112,5 bij het gat van een venster)
    const eigenKant = nrm;
    const overPijl = (n: P2): boolean => { const [p, q] = eigenLijnen(n)[0]!; return n !== eigenKant && vrij.hind.some((h) => h.soort === "pijl" && h.lijn?.slice(1).some((e, i) => kruisen(p, q, h.lijn![i]!, e))); };
    const net = (c: { n: P2; T: P2 }): boolean => binnenKader(c) && !overPijl(c.n) && kortVan(c.n, c.T) !== "dicht" && lijnVrij(c);
    const k = (vrij.op ? (vrije.find((c) => !vrij.opActie?.(...eigenLijnen(c.n)[0]!) && net(c)) ?? vrije.find(net) ?? vrije.find(lijnVrij)) : undefined) ?? vrije[0];
    if (k) [nrm, T] = [k.n, k.T];
    // HT3 (BT12; alleen `herzien`): past het getal nergens bij zijn maatlijn (een vol beeld), dan staat het op een vrije
    // plek verderop, met een korte lijn naar het midden van de maatlijn
    if (vrij.op && (!k || !lijnVrij(k))) {
      const { A, B } = lijn(nrm);
      const mid = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
      const g = vrij.gebied;
      const verBij = (n: P2, m0: P2, kortVrij = false) =>
        ringPlekken({ x: m0.x, y: m0.y + 0.85 }, [8, 11, 14, 18, 23, 29, 36]).find((p) => {
          const v = vakVan(p);
          if (!((!g || (v.x0 >= g.x0 && v.x1 <= g.x1 && v.y0 >= g.y0 && v.y1 <= g.y1)) && tekstVrij(v, vrij.hind, vrij.teksten) && lijnVrij({ n, T: p }))) return false;
          if (!kortVrij) return true;
          // (de korte lijn naar het midden van de maatlijn loopt ook door geen getal dat er al staat)
          const begin = lijnUitVak(v, m0);
          return !!begin && !vrij.teksten.some((o) => lijnInVak(begin, m0, inkt(o)));
        });
      const ver = verBij(nrm, mid);
      const van = ver ? lijnUitVak(vakVan(ver), mid) : undefined;
      if (ver && van) [T, verwijs] = [ver, [van, mid]];
      else if (!ver) {
        // HS26, HT3, O-091-1 (0.9.7, stap C1; V687): loopt de eigen maatlijn aan deze kant door een getal dat er al staat
        // (de maat b van een uitsnede in het snijbeeld van de inzet), dan is geen plek vrij. Dan de maatlijn aan de andere
        // kant van wat zij meet, met het getal op een vrije plek verderop. Alleen als er anders een botsing blijft.
        const om = { x: -nrm.x, y: -nrm.y };
        const andere = lijn(om);
        const midOm = { x: (andere.A.x + andere.B.x) / 2, y: (andere.A.y + andere.B.y) / 2 };
        const verOm = verBij(om, midOm, true);
        const vanOm = verOm ? lijnUitVak(vakVan(verOm), midOm) : undefined;
        if (verOm && vanOm) [nrm, T, verwijs] = [om, verOm, [vanOm, midOm]];
      }
    }
    // O-096-82 (V697; alleen `herzien`): een getal dat verder dan GETAL_BIJ van zijn maatlijn staat, krijgt een korte lijn naar
    // het dichtste punt van de maatlijn
    const kort = vrij.op && !verwijs ? kortVan(nrm, T) : undefined;
    if (kort && kort !== "dicht") verwijs = kort;
    vrij.teksten.push(vakVan(T));
  }
  const { A, B } = lijn(nrm);
  // HT3 a: de maatlijn en haar twee hulplijnen
  vrij?.lijnen?.push(...eigenLijnen(nrm).map(([p, q]) => ({ soort: "maatlijn" as const, a: p, e: q })), ...(verwijs ? [{ soort: "verwijslijn" as const, a: verwijs[0], e: verwijs[1] }] : []));
  const hulp = `M${n3(a.x + nrm.x * 0.6)} ${n3(a.y + nrm.y * 0.6)} L${n3(A.x + nrm.x)} ${n3(A.y + nrm.y)} M${n3(b.x + nrm.x * 0.6)} ${n3(b.y + nrm.y * 0.6)} L${n3(B.x + nrm.x)} ${n3(B.y + nrm.y)}`;
  const kop = Math.min(1.2, l / 3);
  const binnenPijl = l > 3 ? `${punt([A.x, A.y], [-u.x, -u.y], kop, KLEUR.maat)}${punt([B.x, B.y], [u.x, u.y], kop, KLEUR.maat)}` : `${punt([A.x, A.y], [u.x, u.y], 1.2, KLEUR.maat)}${punt([B.x, B.y], [-u.x, -u.y], 1.2, KLEUR.maat)}`;
  verslag?.teksten.push({ tekst, soort: "maat", vak: vakVan(T), ...(verwijs ? { lijn: verwijs } : { los: losVan(vakVan(T), A, B) }) });
  const kort = verwijs ? `<path d="M${n3(verwijs[0].x)} ${n3(verwijs[0].y)} L${n3(verwijs[1].x)} ${n3(verwijs[1].y)}" stroke="${KLEUR.maat}" stroke-width="0.15" fill="none" data-verwijslijn="1"/>` : "";
  return `<g data-maat="${esc(m.naam)}"><path d="${hulp} M${n3(A.x)} ${n3(A.y)} L${n3(B.x)} ${n3(B.y)}" stroke="${KLEUR.maat}" stroke-width="0.15" fill="none"/>${binnenPijl}${kort}<rect x="${n3(T.x - tekst.length * 0.9 - 0.4)}" y="${n3(T.y - 2.5)}" width="${n3(tekst.length * 1.8 + 0.8)}" height="3.3" rx="0.5" fill="#ffffff" fill-opacity="0.9"/><text x="${n3(T.x)}" y="${n3(T.y)}" font-family="sans-serif" font-size="3" text-anchor="middle" fill="${KLEUR.maat}">${esc(tekst)}</text></g>`;
}

/** De afstand van een tekstvak tot een lijnstuk (0: zij raken). */
const losVan = (v: Vak, a: P2, e: P2): number =>
  lijnDoorVak(a, e, v) ? 0 : Math.min(...[[v.x0, v.y0], [v.x1, v.y0], [v.x1, v.y1], [v.x0, v.y1]].map(([x, y]) => afstandTotLijn({ x: x!, y: y! }, a, e)), ...[a, e].map((p) => Math.hypot(Math.max(v.x0 - p.x, 0, p.x - v.x1), Math.max(v.y0 - p.y, 0, p.y - v.y1))));

/** HT3 (BT12): de plekken rond een punt voor een tekst die bij haar plaats niet past: 16 richtingen, van dichtbij naar ver. */
function ringPlekken(c: P2, stralen: number[]): P2[] {
  return stralen.flatMap((r) => Array.from({ length: 16 }, (_, i) => ({ x: c.x + r * Math.cos((i * Math.PI) / 8), y: c.y + r * Math.sin((i * Math.PI) / 8) })));
}

/** Het begin van een korte lijn van een tekstvak naar een punt: op de rand van het vak, met 0,2 mm lucht (niets: het punt ligt in het vak). */
function lijnUitVak(v: Vak, naar: P2): P2 | undefined {
  const c = { x: (v.x0 + v.x1) / 2, y: (v.y0 + v.y1) / 2 };
  const [dx, dy] = [naar.x - c.x, naar.y - c.y];
  const f = Math.min(dx ? (v.x1 - v.x0) / 2 / Math.abs(dx) : Infinity, dy ? (v.y1 - v.y0) / 2 / Math.abs(dy) : Infinity) + 0.2 / Math.max(Math.hypot(dx, dy), 1e-9);
  return f >= 1 ? undefined : { x: c.x + dx * f, y: c.y + dy * f };
}

/** O-096-82 (V697): zo ver mag een getal van zijn maatlijn staan zonder korte lijn (mm op papier, van de rand van het getal). */
const GETAL_BIJ = 3;

/** De afstand van de maatlijn tot wat zij meet (mm op papier). */
const MAAT_AF = 3;

/** BT8: de maat op papier: de twee punten, de lengte, de richting en de richting van de hulplijnen (zonder HS26). */
function maatRichting(m: BeeldMaat, P: (x: Vec3) => P2, midden: P2): { a: P2; b: P2; l: number; u: P2; nrm: P2 } | undefined {
  const a = P(m.van);
  const b = P(m.naar);
  const l = Math.hypot(b.x - a.x, b.y - a.y);
  // (V915: een maat met `toon` ook als zij op papier nog korter is: de twee pijlen wijzen de plek aan)
  if (l < (m.toon ? TOON_KORT : 0.3)) return undefined;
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
  return { a, b, l, u, nrm };
}

/** De maatlijn en haar twee hulplijnen bij de richting n. */
function maatLijnen(a: P2, b: P2, n: P2, af = MAAT_AF): [P2, P2][] {
  const [A, B] = [{ x: a.x + n.x * af, y: a.y + n.y * af }, { x: b.x + n.x * af, y: b.y + n.y * af }];
  return [[A, B], [{ x: a.x + n.x * 0.6, y: a.y + n.y * 0.6 }, { x: A.x + n.x, y: A.y + n.y }], [{ x: b.x + n.x * 0.6, y: b.y + n.y * 0.6 }, { x: B.x + n.x, y: B.y + n.y }]];
}

/**
 * HS23, V212 (bouwplan 0.8.8, K8): de middenlijn van een deel: streep-punt (4 / 1 / 0,5 / 1 mm), 0,15 mm, zwart, op
 * papier 2 mm voorbij elk einde (de randen van het deel).
 */
function middenlijnOpPapier(a: P2, c: P2): [P2, P2] | undefined {
  const l = Math.hypot(c.x - a.x, c.y - a.y);
  if (l < 1e-6) return undefined;
  const u = { x: (c.x - a.x) / l, y: (c.y - a.y) / l };
  return [{ x: a.x - u.x * 2, y: a.y - u.y * 2 }, { x: c.x + u.x * 2, y: c.y + u.y * 2 }];
}
function middenlijnSvg(a: P2, c: P2): string {
  const lijn = middenlijnOpPapier(a, c);
  if (!lijn) return "";
  const [p, q] = lijn;
  return `<path d="M${n3(p.x)} ${n3(p.y)} L${n3(q.x)} ${n3(q.y)}" stroke="#111" stroke-width="0.15" stroke-dasharray="4 1 0.5 1" fill="none" data-middenlijn="1"/>`;
}

/** HS26: raakt een tekstvak geen hindernis (vak, loep, cirkeltje van de loep, pijl) en geen van de andere vakken? */
function tekstVrij(v: Vak, hind: BeeldVerslag["hindernissen"], andere: Vak[]): boolean {
  if (andere.some((o) => raakt(v, o))) return false;
  for (const h of hind) {
    if (h.vak && raakt(v, h.vak)) return false;
    if (h.cirkel) {
      const dx = Math.max(v.x0 - h.cirkel.x, 0, h.cirkel.x - v.x1);
      const dy = Math.max(v.y0 - h.cirkel.y, 0, h.cirkel.y - v.y1);
      const fx = Math.max(Math.abs(h.cirkel.x - v.x0), Math.abs(h.cirkel.x - v.x1));
      const fy = Math.max(Math.abs(h.cirkel.y - v.y0), Math.abs(h.cirkel.y - v.y1));
      const [min, max] = [Math.hypot(dx, dy), Math.hypot(fx, fy)];
      if (h.soort === "loep" ? min < h.cirkel.r : min < h.cirkel.r && max > h.cirkel.r) return false;
    }
    if (h.lijn && h.lijn.slice(1).some((e, i) => lijnDoorVak(h.lijn![i]!, e, v))) return false;
  }
  return true;
}

/** BT8a: zonder opgegeven richting: horizontaal en loodrecht op de maat (een maat op een liggend vlak). */
function opzijVan(m: BeeldMaat): Vec3 | undefined {
  const d: Vec3 = [m.naar[0] - m.van[0], m.naar[1] - m.van[1], m.naar[2] - m.van[2]];
  const l = Math.hypot(...d);
  if (l < 1e-9 || Math.abs(d[1]) / l > 0.9) return undefined;
  const z: Vec3 = [-d[2] / l, 0, d[0] / l];
  return z;
}

/** BT11: de oriëntatiekubus (6 mm): V = voor, B = boven; na omdraaien ligt B onder (gestreept). In het Engels F en T (V907). */
function kubusSvg(b: Beeld, x: number, y: number, vak?: Vak[], herzien = false, letters = { voor: "V", boven: "B" }): string {
  const m = KIJK_MAT[b.camera];
  const z = 9 / 1.9; // H25.8: groot genoeg voor letters van 2,8 mm
  // HS6, J-9 (bouwplan 0.8.7): staat de doos gedraaid in het beeld (de bodem A heeft een matrix), dan draait de kubus mee:
  // V blijft de voorkant van de doos
  // LO1 (0.9.6): bij de ladetoren draait de bodem van een open romp; daar is het middendeel (NA) de doos
  const na = b.delen.find((d) => d.blok.code === "NA");
  const r = (na ?? b.delen.find((d) => d.blok.code === "A" && d.blok.vorm))?.blok.vorm?.matrix;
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
  // HS26, BC39: het vak van de kubus op papier
  vak?.push({ x0: x, y0: y, x1: x + (Math.max(...alle.map((p) => p.x)) - mx) * z, y1: y + (Math.max(...alle.map((p) => p.y)) - my) * z });
  const P = (p: Vec3) => {
    const q = hoek(p);
    return { x: x + (q.x - mx) * z, y: y + (q.y - my) * z };
  };
  // B (boven van het werkstuk): de bovenkant, of na omdraaien de onderkant
  const bNaam = b.omgedraaid ? "onder" : "boven";
  const uit: string[] = [];
  const achter: string[] = [];
  const zichtbaar: P2[] = [];
  const verborgen: { q: P2[]; label: string; streep: string }[] = [];
  const midden = (q: P2[]) => ({ x: q.reduce((t, p) => t + p.x, 0) / q.length, y: q.reduce((t, p) => t + p.y, 0) / q.length });
  for (const s of zijden) {
    const sn = s.n;
    const n = matRichting(m, r ? [r[0] * sn[0] + r[1] * sn[1] + r[2] * sn[2], r[4] * sn[0] + r[5] * sn[1] + r[6] * sn[2], r[8] * sn[0] + r[9] * sn[1] + r[10] * sn[2]] : sn);
    const zicht = n[0] + n[1] + n[2] > 1e-6;
    const q = s.punten.map(P);
    const label = s.naam === bNaam ? letters.boven : s.naam === "voor" ? letters.voor : "";
    if (zicht) uit.push(`<path d="${pad(q)}" fill="${label ? "#ffffff" : "#eeeeee"}" stroke="#555" stroke-width="0.15"/>`);
    // W10 (STOP 2): een verborgen zijde (V van achter gezien) staat gestippeld bovenop, anders dekken de zichtbare vlakken hem
    const streep = zicht || !label ? "" : `<path d="${pad(q)}" fill="none" stroke="#888" stroke-width="0.12" stroke-dasharray="0.5 0.4"/>`;
    if (streep && !herzien) achter.push(streep);
    if (label && zicht) {
      uit.push(tekstMidden(q, label, TEKST_MIN, "#222", true));
      zichtbaar.push(midden(q));
    } else if (label) verborgen.push({ q, label, streep });
  }
  // een verborgen letter alleen als hij niet over een zichtbare letter valt (de kubus na omdraaien: B onder, V voor)
  const vrij = verborgen.filter((v) => zichtbaar.every((c) => Math.hypot(c.x - midden(v.q).x, c.y - midden(v.q).y) > TEKST_MIN * 1.2));
  if (herzien) {
    // PH-092 (kubus) (0.9.7, stap C1; V737): de streepjes van een verborgen zijde staan er alleen met haar letter ("Geen V of
    // B: die zijde ligt onder of achter", de legenda) en liggen onder elke letter; een verborgen letter is donkerder en heeft
    // een rand in de kleur van de kubus, zodat geen lijn door een letter loopt
    achter.push(...vrij.map((v) => v.streep));
    for (const v of vrij) {
      const t = tekstMidden(v.q, v.label, TEKST_MIN, "#555", true);
      achter.push(t.replace('fill="#555"', 'fill="#eeeeee" stroke="#eeeeee" stroke-width="0.9" stroke-linejoin="round"'), t);
    }
  } else for (const v of vrij) achter.push(tekstMidden(v.q, v.label, TEKST_MIN, "#888", true));
  return `<g data-kubus="${b.omgedraaid ? "omgedraaid" : "boven"}"${r ? ' data-kubus-draai="1"' : ""}>${uit.join("")}${achter.join("")}</g>`;
}

let teller = 0;

/**
 * KH5a, O-096-96 e (0.9.7, stap C1; V746): de laag afgesneden wanden waar een actiedeel van karton in het afgesneden stuk
 * tegenaan komt (de ladeplank tegen de zijwand; ook als zij er nog boven zweeft): zonder teken lijkt het of de plank door de wand gaat.
 */
export function wegGesneden(b: Beeld): Beeld["delen"] {
  const actie = b.delen.filter((d) => d.rol === "actie" && d.blok.materiaal === "karton" && !d.blok.vorm).map((d) => d.blok);
  return b.delen.filter((d) => d.doorsnede && d.vol && !d.vol.vorm && !d.vol.prisma && d.rol !== "actie" && actie.some((a) => a.max[1]! > d.blok.max[1]! + 0.5 && [0, 2].every((i) => a.min[i]! < d.vol!.max[i]! + 0.5 && a.max[i]! > d.vol!.min[i]! - 0.5)));
}

/** H25: één beeld als SVG in zijn kader. */
/**
 * O-096-79 (V903; W17; KH2b): het teken van het kantelen op papier: de rand en de negen zichtbare ribben van de stand erna (zonder de
 * drie aan de hoek die van de lezer af ligt). `voor`: het deel kantelt naar de lezer toe.
 */
function kantelOpPapier(kantel: NonNullable<Beeld["kantel"]>, P: (p: Vec3) => P2, camera: Beeld["camera"]): { rand: [P2, P2]; na: [P2, P2][]; voor: boolean } {
  const m = KIJK_MAT[camera];
  const kijker = [m[0] + m[4] + m[8], m[1] + m[5] + m[9], m[2] + m[6] + m[10]];
  const { min, max } = kantel.na;
  const hoek = (bits: number): Vec3 => [0, 1, 2].map((i) => (bits & (1 << i) ? max[i]! : min[i]!)) as Vec3;
  const achter = [0, 1, 2].reduce((s, i) => s | (kijker[i]! < 0 ? 1 << i : 0), 0);
  const na: [P2, P2][] = [];
  for (let c = 0; c < 8; c++) for (const i of [0, 1, 2]) if (!(c & (1 << i)) && c !== achter && (c | (1 << i)) !== achter) na.push([P(hoek(c)), P(hoek(c | (1 << i)))]);
  const [a, e] = kantel.rand;
  const voor = [0, 2].reduce((s, i) => s + ((min[i]! + max[i]!) / 2 - (a[i]! + e[i]!) / 2) * kijker[i]!, 0) > 0;
  return { rand: [P(a), P(e)], na, voor };
}

/** V903: de rand waar het deel om kantelt: dik, in de actiekleur; het stuk achter het deel gestippeld (zoals V781 en HS6). */
function kantelRand([a, e]: [P2, P2], frags: Fragment[], st: Map<string, Stijl>, papier: OpPapier, kleur: string): string {
  const op = (f: number): P2 => ({ x: a.x + (e.x - a.x) * f, y: a.y + (e.y - a.y) * f });
  const n = 40;
  const zicht = Array.from({ length: n }, (_, i) => {
    const c = op((i + 0.5) / n);
    return !papier.bij(c.x, c.y).some((j) => !st.get(frags[j]!.bron.id)?.geest && binnen(papier.Q[j]!, c.x, c.y) && !bijRand(c.x, c.y, papier.Q[j]!, 0.3));
  });
  const uit: string[] = [];
  for (let i = 0; i < n; ) {
    let r = i + 1;
    while (r < n && zicht[r] === zicht[i]) r++;
    const d = `M${n3(op(i / n).x)} ${n3(op(i / n).y)} L${n3(op(r / n).x)} ${n3(op(r / n).y)}`;
    uit.push(zicht[i] ? `<path d="${d}" stroke="#ffffff" stroke-width="2" fill="none"/><path d="${d}" stroke="${kleur}" stroke-width="1.4" fill="none" data-kantel="rand"/>` : `<path d="${d}" stroke="${kleur}" stroke-width="1.2" stroke-dasharray="1.2 0.8" fill="none" data-kantel="rand-achter"/>`);
    i = r;
  }
  return uit.join("");
}

export function beeldSvg(b: Beeld, t: BeeldTeken): string {
  const { tekstVak } = letterMaat(!!t.herzien);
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
  const { x0: minX, x1: maxX, y0: minY, y1: maxY } = omhullingVan(pr);
  // het tekengebied (gelijk aan camera.ts): onder de rij met letter en symbolen
  const g = t.klein ? { x: k.x + 1, y: k.y + 1, b: k.b - 2, h: k.h - 2 } : tekenGebied(k);
  // zonder schaal (locator, legenda): passend in het kader
  const s = b.schaal ?? Math.min(g.b / Math.max(maxX - minX, 1e-6), g.h / Math.max(maxY - minY, 1e-6));
  // SH3: met een loep schuift de tekening naar links en staat de loep rechts, als er plaats is
  const breed = (maxX - minX) * s;
  const metLoep = !!b.loep && !t.klein && (!!t.loepStraal || g.b - breed >= 2 * loepStraal(k, t) + 4);
  const cx = metLoep ? g.x + breed / 2 + 1 : g.x + g.b / 2;
  const cy = g.y + g.h / 2;
  const ox = cx - ((minX + maxX) / 2) * s;
  const oy = cy - ((minY + maxY) / 2) * s;
  const Pk = (p: Vec3): P2 => {
    const q = projecteer(p);
    return { x: ox + q.x * s, y: oy + q.y * s };
  };
  const P = (p: Vec3): P2 => Pk(matPunt(m, p));
  const papier = opPapier(frags, Pk);
  const uit: string[] = [`<defs><clipPath id="${id}"><rect x="${n3(k.x)}" y="${n3(k.y)}" width="${n3(k.b)}" height="${n3(k.h)}"/></clipPath></defs>`, `<g clip-path="url(#${id})" data-beeld="${b.id}">`];
  // BT10 (STOP 1): de tafel onder het werkstuk; waar voor is, toont de oriëntatiekubus (geen tekst "VOOR")
  if (wereld.length) {
    let ymin = Infinity;
    let [xa, xb, za, zb] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const v of vh) for (const p of v.punten) {
      ymin = Math.min(ymin, p[1]);
      xa = Math.min(xa, p[0]);
      xb = Math.max(xb, p[0]);
      za = Math.min(za, p[2]);
      zb = Math.max(zb, p[2]);
    }
    const r = TAFEL_RAND;
    const [x0, x1, z0, z1] = [xa - r, xb + r, za - r, zb + r];
    const hoeken: Vec3[] = [[x0, ymin - 0.3, z0], [x1, ymin - 0.3, z0], [x1, ymin - 0.3, z1], [x0, ymin - 0.3, z1]];
    uit.push(`<path d="${pad(hoeken.map(P))}" fill="${KLEUR.tafel}" stroke="#dedad2" stroke-width="0.3" data-tafel="1"/>`);
  }
  // BT12 (O17): geen label op een pijl: vakjes van 2 mm langs elke pijl
  const bezet: Vak[] = b.pijlen.flatMap((p) => {
    const lijn = [p.van, ...(p.via ? [p.via] : []), p.naar].map(P);
    return lijn.slice(1).flatMap((e, i) => [0, 0.25, 0.5, 0.75, 1].map((f) => ({ x: lijn[i]!.x + (e.x - lijn[i]!.x) * f, y: lijn[i]!.y + (e.y - lijn[i]!.y) * f }))).map((c) => ({ x0: c.x - 1, x1: c.x + 1, y0: c.y - 1, y1: c.y + 1 }));
  });
  // V43, D-2 (blinde lezer D, stap M2): geen label of naam onder de loep (die komt er later overheen)
  // HS26, BC39 (bouwplan 0.8.8, blinde lezer K-6, G-7, 19c): een label raakt geen symbool, geen loep, geen vierkantje
  // van een loep, geen pijl en geen ander label. De vakken van de letter, de symbolen, de kubus, het vierkantje en het
  // doel van de loep en de lijnen van de pijlen zijn bekend vóór de labels geplaatst worden.
  const hind: BeeldVerslag["hindernissen"] = [];
  const pijlVorm: P2[][] = [];
  const pijlNummers: { x: number; y: number; r: number; svg?: string }[] = [];
  const pijlHoeken: { tekst: string; top: P2; kleur: string }[] = [];
  // H27.31, ZN4, V530, V624 (0.9.6): de draaipunten op papier; een pijl die op een draaipunt eindigt, stopt voor de ring
  const draai = (b.draaipunten ?? []).map(P);
  for (const q of draai) {
    hind.push({ soort: "draaipunt", vak: { x0: q.x - DRAAIPUNT_STRAAL, x1: q.x + DRAAIPUNT_STRAAL, y0: q.y - DRAAIPUNT_STRAAL, y1: q.y + DRAAIPUNT_STRAAL } });
  }
  const pijlen = b.pijlen.map((p) => pijlSvg(p, voorRing(p, P, draai), t.actie, pijlVorm, pijlNummers, pijlHoeken));
  // VT1 (0.9.0): de vouwsymbolen (de vouwlijn en de boog om haar midden)
  if (b.vouwen?.length) {
    const naarKijker: Vec3 = [m[0] + m[4] + m[8], m[1] + m[5] + m[9], m[2] + m[6] + m[10]];
    const dekkers = b.delen.filter((d) => !d.geest).map((d) => d.blok);
    // SH3: een vouw in het detail van de loep die op papier korter is dan 8 mm, staat in de loep (zoals de maten, SH3b)
    const inLoep = (v: Vouw) => !!b.loep && !t.klein && !t.alleenPlaats && vouwInLoep(b, v) && Math.hypot(v.naar[0] - v.van[0], v.naar[1] - v.van[1], v.naar[2] - v.van[2]) * s < 8;
    // HT8, V287: met de inzet "van boven" houdt elke vouw in het beeld alleen haar lijn; de bogen staan in de inzet
    const metInzet = b.inzet === "vanBoven" && !!b.loep && !t.klein;
    const hier = metInzet ? b.vouwen : b.vouwen.filter((v) => !inLoep(v));
    const plaats = metInzet ? hier.map(() => null) : vouwPlaatsen(hier, P, s);
    // HS28, V263: het nummer staat aan het begin van de boog; een vouw zonder boog heeft geen nummer. De nummers in het
    // beeld zijn dan 1 … n in dezelfde volgorde (minder dan twee: geen nummer)
    const metNr = hier.map((v, i) => (plaats[i] !== null && v.nummer !== undefined ? v.nummer : undefined));
    const rang = metNr.filter((n): n is number => n !== undefined).sort((p, q) => p - q);
    const zoals = hier.map(({ nummer: _n, ...v }, i): Vouw => (metNr[i] !== undefined && rang.length > 1 ? { ...v, nummer: rang.indexOf(metNr[i]!) + 1 } : v));
    pijlen.push(...zoals.map((v, i) => vouwSvg(v, P, s, t.actie, naarKijker, dekkers, pijlVorm, pijlNummers, plaats[i]!)));
  }
  for (const c of pijlNummers) hind.push({ soort: "nummer", cirkel: { x: c.x, y: c.y, r: c.r }, vak: { x0: c.x - c.r, x1: c.x + c.r, y0: c.y - c.r, y1: c.y + c.r } });
  const symbolen = [...b.symbolen];
  // KH5a, O-096-96 e (0.9.7, V746; alleen `herzien`)
  const weg = t.herzien && !t.klein ? wegGesneden(b) : [];
  const wegLijnen = weg.map((d): [P2, P2][] => {
    const [l, h, y] = [d.vol!.min, d.vol!.max, d.blok.max[1]!];
    const hoeken = ([[l[0], l[2]], [h[0], l[2]], [h[0], h[2]], [l[0], h[2]]] as const).map(([x, z]): [P2, P2] => [P([x, y, z]), P([x, h[1], z])]);
    return [...hoeken, ...hoeken.map((q, i): [P2, P2] => [q[1], hoeken[(i + 1) % 4]![1]])];
  });
  if (!t.zonderSymbolen && (weg.length || b.delen.some((d) => d.geest) || b.papier.some((p) => p.geest)) && !symbolen.some((x) => x.soort === "geest")) symbolen.push({ soort: "geest" });
  const kubusVak: Vak[] = [];
  const kubus = t.klein || t.zonderKubus ? "" : kubusSvg(b, k.x + 1.5, k.y + k.h - 11, kubusVak, !!t.herzien, t.kubusLetters);
  if (!t.klein) {
    if (t.letter !== false) hind.push({ soort: "letter", vak: { x0: k.x + 1.5, x1: k.x + 1.5 + b.id.length * 4 * 0.6, y0: k.y + 1.8, y1: k.y + 5.4 } });
    symboolPlaatsen(symbolen, k, t).forEach((p) => hind.push({ soort: "symbool", vak: p.vak }));
    for (const v of kubusVak) hind.push({ soort: "kubus", vak: v });
  }
  if (b.loep && !t.klein) {
    const c = loepMidden(b, papier, P, k, metLoep, t);
    const r = loepStraal(k, t);
    bezet.push({ x0: c.x - r, x1: c.x + r, y0: c.y - r, y1: c.y + r });
    const l = loepLijn(b, P, c, r);
    hind.push({ soort: "loep", cirkel: { x: c.x, y: c.y, r } }, { soort: "loepvak", vak: { x0: c.x - loepBijschrift(b, t).b / 2, x1: c.x + loepBijschrift(b, t).b / 2, y0: c.y + r - 2.6, y1: c.y + r + 1.4 } }, ...(b.loepAantal && b.loepAantal > 1 ? [{ soort: "loepvak" as const, vak: { x0: c.x + 5, x1: c.x + 13, y0: c.y + r - 2.6, y1: c.y + r + 1.4 } }] : []), { soort: "loepdoel", cirkel: l.doel, lijn: l.lijn });
  }
  for (const l of pijlVorm) hind.push({ soort: "pijl", lijn: l });
  // HS26: de getallen van de maten buiten de loep krijgen hun plek vóór de labels (de labels ontwijken ze)
  const midden = { x: cx, y: cy };
  // SH3: met een loep staan de maten in de loep (daar zijn ze leesbaar)
  // SH3b: een maat buiten de loep die op papier ten minste 8 mm is, staat in het beeld zelf
  const inLoep = (x: BeeldMaat) => !!b.loep && [x.van, x.naar].every((p) => Math.hypot(p[0] - b.loep!.midden[0], p[1] - b.loep!.midden[1], p[2] - b.loep!.midden[2]) <= b.loep!.straal * 1.05);
  const maatVakken: Vak[] = [];
  // HT3 a (0.9.0): de maatlijnen en de middenlijnen zijn hindernissen voor een label, zoals de randen van de delen
  const hulplijnen: { soort: LijnSoort; a: P2; e: P2 }[] = (b.middenlijnen ?? []).map((r) => middenlijnOpPapier(P(r.van), P(r.naar))).flatMap((l) => (l ? [{ soort: "middenlijn" as const, a: l[0], e: l[1] }] : []));
  // (V746: ook de omtrek van een afgesneden wand)
  hulplijnen.push(...wegLijnen.flat().map(([a, e]) => ({ soort: "geestrand" as const, a, e })));
  // O-096-79 (V903): ook de rand waar een deel om kantelt en zijn stand erna
  const kantel = b.kantel ? kantelOpPapier(b.kantel, P, b.camera) : undefined;
  if (kantel) hulplijnen.push(...[kantel.rand, ...kantel.na].map(([a, e]) => ({ soort: "geestrand" as const, a, e })));
  // PH-10 (V903): ook de gestreepte omtrek van lijm op een rand die je niet ziet
  if (t.herzien) for (const l of b.lijm) if (l.verborgen) { const q = (lijmPunten(b, l) ?? []).map(P); hulplijnen.push(...q.map((a, i) => ({ soort: "geestrand" as const, a, e: q[(i + 1) % q.length]! }))); }
  const lijnProef = maakLijnProef(frags, st, papier, hulplijnen);
  const opLijnen = lijnProef.soorten;
  // V441 (PH-094-3): "180°" boven het hoogste punt van de boog; is dat niet vrij, dan opzij of hoger (tot 6 mm): binnen
  // het tekenvlak, vrij van hindernissen (ook de boog zelf) en op geen lijn (HT3 a). Daarna een bezet vak: de codes en
  // de getallen van de maten ontwijken het. Alleen met de vlag (een plateau, G22)
  for (const h of pijlHoeken) {
    const plekken = [0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6].flatMap((d) => [0, -2, 2, -4, 4].map((dx) => ({ x: h.top.x + dx, y: h.top.y - 1 - 1.8 - d })));
    // (O-096-79, V903: bij een deel dat kantelt liggen er meer lijnen: dan ook verder opzij, en naast de boog)
    if (b.kantel) for (const d of [0, 1, 2, 3, 4, 5, 6, 8, -1, -2, -3, -4, -5, -6, -8]) for (const dx of [-6, 6, -8, 8, -10, 10, -12, 12]) plekken.push({ x: h.top.x + dx, y: h.top.y - 2.8 - d });
    const binnen = (v: Vak) => v.x0 >= g.x && v.x1 <= g.x + g.b && v.y0 >= g.y && v.y1 <= g.y + g.h;
    const vrijeHoek = (x: P2): boolean => { const v = tekstVak(x, h.tekst, 3); return binnen(v) && tekstVrij(v, hind, maatVakken) && !lijnProef.raakt(inkt(v)); };
    // G-29 (0.9.7, stap G; V938): liefst naast het werkstuk (oranje op donker papier is niet te lezen), ten hoogste 14 mm van de boog
    const naastWerk = t.herzien && !b.kantel ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14].flatMap((d) => [[-d, 0], [d, 0], [0, -d], [-d, -d / 2], [d, -d / 2], [-d, d / 2], [d, d / 2]].map(([dx, dy]) => ({ x: h.top.x + dx!, y: h.top.y - 2.8 + dy! }))) : [];
    const opDeel = (x: P2): boolean => { const v = tekstVak(x, h.tekst, 3); return [[x.x, x.y], [v.x0, v.y0], [v.x1, v.y0], [v.x1, v.y1], [v.x0, v.y1]].some(([px, py]) => papier.bij(px!, py!).some((i) => binnenVak(papier.Q[i]!, px!, py!))); };
    // V950 (0.9.7, stap H; HS26, BC39): draait de hele doos om (V942), dan is er soms geen van deze plekken vrij: dan de dichtstbijzijnde vrije
    // plek in het tekenvlak, liefst naast het werkstuk
    const verder = (): P2 | undefined => {
      if (!t.herzien) return undefined;
      const raster: P2[] = [];
      for (let y = g.y + 2; y <= g.y + g.h - 2; y += 1) for (let x = g.x + 5; x <= g.x + g.b - 5; x += 1) raster.push({ x, y });
      const vrij = raster.sort((p, q) => Math.hypot(p.x - h.top.x, p.y - h.top.y) - Math.hypot(q.x - h.top.x, q.y - h.top.y)).filter(vrijeHoek);
      return vrij.find((x) => !opDeel(x)) ?? vrij[0];
    };
    const w = naastWerk.find((x) => vrijeHoek(x) && !opDeel(x)) ?? plekken.find(vrijeHoek) ?? verder() ?? plekken[0]!;
    const vak = tekstVak(w, h.tekst, 3);
    const op = t.herzien ? opLijnen(inkt(vak)) : [];
    maatVakken.push(vak);
    t.verslag?.teksten.push({ tekst: h.tekst, soort: "hoek", vak, ...(op.length ? { op } : {}) });
    if (t.herzien) pijlen.push(witteRand(w, h.tekst, 3, true));
    pijlen.push(`<text x="${n3(w.x)}" y="${n3(w.y + 1.05)}" font-family="sans-serif" font-size="3" text-anchor="middle" font-weight="bold" fill="${h.kleur}">${esc(h.tekst)}</text>`);
  }
  // V636 (2): een maat met `toon` staat altijd in het beeld zelf, niet in de loep (daar viel haar getal op de rand)
  const matenHier = b.maten.filter((x) => !b.loep || !!x.toon || (!inLoep(x) && x.waarde * s >= 8));
  // HT3 a (alleen `herzien`): een getal ligt ook niet op de maatlijn van een maat die later komt (haar eerste richting)
  const later = t.herzien && !t.klein ? matenHier.map((x) => { const g = maatRichting(x, P, midden); return g ? maatLijnen(g.a, g.b, g.nrm) : []; }) : [];
  // V699: ligt een lijn op papier over een actiedeel dat de maat niet meet (geen van haar punten ligt aan dat deel)?
  const actief = t.herzien && !t.klein && matenHier.length ? b.delen.filter((d) => d.rol === "actie" && !d.geest && !d.blok.vorm) : [];
  const opActieVan = (x: BeeldMaat) => {
    const los = new Set(actief.filter((d) => [x.van, x.naar].every((p) => Math.hypot(...[0, 1, 2].map((i) => Math.max(d.blok.min[i]! - p[i]!, 0, p[i]! - d.blok.max[i]!))) > 1)).map((d) => d.blok.id));
    if (!los.size) return undefined;
    const vlakken = papier.Q.filter((_, i) => los.has(frags[i]!.bron.deel));
    return (p: P2, q: P2) => [0.1, 0.3, 0.5, 0.7, 0.9].some((f) => vlakken.some((v) => binnen(v, p.x + (q.x - p.x) * f, p.y + (q.y - p.y) * f)));
  };
  const maten = matenHier.map((x, i) => maatSvg(x, P, midden, t, t.verslag, t.klein ? undefined : { hind, teksten: maatVakken, lijnen: hulplijnen, gebied: { x0: g.x, x1: g.x + g.b, y0: g.y, y1: g.y + g.h }, ...(t.herzien ? { op: (v: Vak): boolean => later.some((ls, j) => j > i && ls.some(([p, q]) => lijnInVak(p, q, v))) || lijnProef.raakt(v), ...(actief.length ? { opActie: opActieVan(x) } : {}) } : {}) }));
  bezet.push(...maatVakken);
  // HT3 b: de labels die er al staan (de getallen van de maten, de nummers van de doelvakken)
  const labelVakken: Vak[] = [...maatVakken];
  // HS26: de nummers van de doelvakken staan vast vóór de labels (de labels ontwijken ze)
  const hoogte = t.herzien && t.vakLabel ? VAK_TEKST : 4;
  const vakNummers = new Map<NonNullable<Beeld["vak"]>, { w: P2; tekst: string; lijn?: [P2, P2] }>();
  for (const vak of [b.vak, ...(b.vakken ?? [])]) {
    const c = vak?.nummer ? zwaartepunt(vak.punten.map(P)) : undefined;
    if (!vak?.nummer || !c) continue;
    const nummer = t.inTaal ? t.inTaal(vak.nummer) : vak.nummer;
    // O-095-9, O-096-96 b (0.9.7, stap C1; V700; alleen `herzien`): "vak 1", zoals de zin; een los cijfer leest als een volgorde
    const tekst = t.herzien && t.vakLabel ? t.vakLabel(nummer) : nummer;
    // HS26: een lang nummer ("1, 2 en 3") ligt met zijn hele vak naast de pijlen: anders boven of onder het midden
    const w0 = naastPijlen(c, b.pijlen.map((x) => pijlLijn(x, P)));
    const plekken = [w0, ...[-5, 5, -9, 9, -13, 13].map((d) => ({ x: c.x, y: c.y + d }))];
    const vrije = plekken.filter((x) => tekstVrij(tekstVak(x, tekst, hoogte), hind, maatVakken));
    // HT3 a, b (alleen `herzien`): het nummer ligt ook op geen getekende lijn en houdt 1 mm lucht tot een ander label
    const lijnVrij = (x: P2) => !labelVakken.some((o) => raakt(groei(tekstVak(x, tekst, hoogte), LABEL_LUCHT), o)) && !lijnProef.raakt(inkt(tekstVak(x, tekst, hoogte)));
    // V700 (0.9.7; alleen `herzien`): het nummer staat in zijn vak. Past het daar niet, dan staat het ernaast, altijd met een
    // korte lijn naar het vak (HT3, BT12): zonder lijn leest "vak 1" als de naam van het deel eronder
    let w = vrije[0] ?? w0;
    let lijn: [P2, P2] | undefined;
    if (t.herzien) {
      const q = vak.punten.map(P);
      const o = omhullingVan(q);
      const inKader = (v: Vak) => v.x0 >= g.x && v.x1 <= g.x + g.b && v.y0 >= g.y && v.y1 <= g.y + g.h;
      const goed = (x: P2) => { const v = tekstVak(x, tekst, hoogte); return inKader(v) && tekstVrij(v, hind, maatVakken) && lijnVrij(x); };
      const raster = Array.from({ length: 9 }, (_, a) => Array.from({ length: 9 }, (_, e) => ({ x: o.x0 + ((o.x1 - o.x0) * (a + 1)) / 10, y: o.y0 + ((o.y1 - o.y0) * (e + 1)) / 10 }))).flat().sort((a, e) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(e.x - c.x, e.y - c.y));
      const erin = [w0, ...raster].find((x) => binnen(q, x.x, x.y) && goed(x));
      if (erin) w = erin;
      else if (!t.klein) {
        const doelen = [c, ...raster.filter((x) => binnen(q, x.x, x.y))];
        // (niet op het actiedeel: "vak 1" op de lade leest als de naam van de lade)
        const opActie = (x: P2) => papier.bij(x.x, x.y).some((i) => { const sf = st.get(frags[i]!.bron.id); return !!sf?.actie && !sf.geest && binnen(papier.Q[i]!, x.x, x.y); });
        let min = Infinity;
        const probeer = (x: P2): void => {
          if (Math.hypot(x.x - c.x, x.y - c.y) / 2 > min || !goed(x)) return;
          const plek = opActie(x) ? PRIJS.karton : 0;
          for (const d of doelen) {
            const van = lijnUitVak(tekstVak(x, tekst, hoogte), d);
            if (!van) continue;
            const prijs = plek + Math.hypot(van.x - d.x, van.y - d.y) + (hind.some((h) => h.soort === "pijl" && h.lijn?.slice(1).some((e, i) => lijnenDichterDan(van, d, h.lijn![i]!, e, PRIJS.puntLucht))) ? PRIJS.pijl : 0) + (labelVakken.some((v) => lijnDoorVak(van, d, v)) ? PRIJS.tekst : 0);
            if (prijs < min) [min, w, lijn] = [prijs, x, [van, d]];
          }
        };
        for (const x of ringPlekken(c, [6, 8, 11, 14, 18, 23, 29, 36])) probeer(x);
        // een lang nummer ("compartment 1") bij een smal kader: anders een raster van 2 mm over het hele kader
        if (!lijn) for (let x = g.x + 2; x < g.x + g.b; x += 2) for (let y = g.y + 2; y < g.y + g.h; y += 2) probeer({ x, y });
        if (lijn) hulplijnen.push({ soort: "verwijslijn", a: lijn[0], e: lijn[1] });
      }
    }
    vakNummers.set(vak, { w, tekst, ...(lijn ? { lijn } : {}) });
    t.verslag?.teksten.push({ tekst, soort: "vaknummer", vak: tekstVak(w, tekst, hoogte), ...(lijn ? { lijn } : {}) });
    bezet.push(tekstVak(w, tekst, hoogte));
    labelVakken.push(tekstVak(w, tekst, hoogte));
  }
  for (const h of hind) if (h.vak && h.soort !== "pijl") bezet.push(h.vak);
  for (const h of hind) if (h.soort === "loepdoel" && h.cirkel) bezet.push({ x0: h.cirkel.x - h.cirkel.r, x1: h.cirkel.x + h.cirkel.r, y0: h.cirkel.y - h.cirkel.r, y1: h.cirkel.y + h.cirkel.r });
  t.verslag?.hindernissen.push(...hind);
  const loepCirkel = hind.find((h) => h.soort === "loep")?.cirkel;
  const arcering04: { opArcering?: (v: Vak) => boolean } = {};
  // BB6, PH-9 (0.9.7, V695; alleen `herzien`): ook niet onder de breuklijn van een afgebroken vel
  const breuken = t.herzien ? b.papier.flatMap((p) => (p.breuk ? [p.breuk.map(P)] : [])).map(([a, c]) => zigzag([a!.x, a!.y], [c!.x, c!.y], 2, 1.3).map(([x, y]) => ({ x, y }))) : [];
  // O-096-79 (V903): de stand na het kantelen in grijze streepjes: achter het deel als het van de lezer af kantelt, anders ervoor
  const kantelNa = kantel ? `<path d="${kantel.na.map((l) => pad(l, false)).join(" ")}" fill="none" stroke="${KLEUR.kantel}" stroke-width="0.3" stroke-dasharray="1.5 1" data-kantel="na"/>` : "";
  if (kantel && !kantel.voor) uit.push(kantelNa);
  uit.push(...tekenStukken(frags, st, Pk, t, b, { labels: !t.klein, schaal: s, bezet, lijnen: [...hind.flatMap((h) => (h.lijn ? [h.lijn] : [])), ...breuken], opLijnen: lijnProef.raakt, papier, labelVakken, pijlen: pijlVorm, verwijslijnen: hulplijnen.flatMap((x): [P2, P2][] => (x.soort === "verwijslijn" ? [[x.a, x.e]] : [])), uit: arcering04, ...(loepCirkel ? { loep: loepCirkel } : {}) }));
  // HT3 a (alleen `herzien`): het verslag noemt bij elke tekst de lijnen waar zij op ligt (BC39)
  if (t.verslag && t.herzien && !t.klein) {
    t.verslag.streng = true;
    for (const x of t.verslag.teksten) {
      const op = opLijnen(inkt(x.vak));
      if (op.length) x.op = op;
    }
  }
  // HS6, V126 (bouwplan 0.8.7): de bovenkant van een deel onder het actiedeel, gestippeld in de actiekleur
  for (const d of b.delen.filter((x) => x.doorzien)) {
    const [l, h] = [d.blok.min, d.blok.max];
    const q = ([[l[0], h[1], l[2]], [h[0], h[1], l[2]], [h[0], h[1], h[2]], [l[0], h[1], h[2]]] as Vec3[]).map((p) => P(p));
    uit.push(`<path d="${pad(q)}" fill="none" stroke="${t.actie}" stroke-width="0.3" stroke-dasharray="0.6 0.5" data-doorzien="1"/>`);
  }
  if (kantel) {
    if (kantel.voor) uit.push(kantelNa);
    uit.push(kantelRand(kantel.rand, frags, st, papier, t.actie));
  }
  // O-096-96 e (V746): de omtrek van het afgesneden stuk als dunne streeplijn: de wand staat er, de plank gaat er niet door
  for (const lijnen of wegLijnen) uit.push(`<path d="${lijnen.map((l) => pad(l, false)).join(" ")}" fill="none" stroke="${KLEUR.lijn}" stroke-width="0.15" stroke-dasharray="1.5 1" data-weg="1"/>`);
  // HM6: het doelvak (streeplijn in de actiekleur) met het nummer
  // V81, F-6: meer doelvakken (elk dekseltje zijn eigen vak)
  for (const vak of [b.vak, ...(b.vakken ?? [])]) {
    if (!vak) continue;
    const q = vak.punten.map(P);
    uit.push(`<path d="${pad(q)}" fill="none" stroke="${t.actie}" stroke-width="0.4" stroke-dasharray="1.5 1" data-vak="1"/>`);
    // V81, F-6 (stap M2): een nummer onder een pijl schuift opzij (de pijl naar een dekseltje eindigt midden in zijn vak)
    const n = vakNummers.get(vak);
    if (n?.lijn) uit.push(`<path d="M${n3(n.lijn[0].x)} ${n3(n.lijn[0].y)} L${n3(n.lijn[1].x)} ${n3(n.lijn[1].y)}" stroke="${t.actie}" stroke-width="0.15" fill="none" data-verwijslijn="1"/>`);
    // HT3 c (alleen `herzien`): op een arcering met een witte rand
    if (n) uit.push(...(t.herzien && !t.alleenPlaats && arcering04.opArcering?.(tekstVak(n.w, n.tekst, hoogte)) ? [witteRand(n.w, n.tekst, hoogte, true)] : []), tekstOp(n.w, n.tekst, hoogte, t.actie, true).replace("<text", '<text data-vaknummer="1"'));
  }
  // BT7: richtlijnen
  for (const r of b.richtlijnen) {
    const a = P(r.van);
    const c = P(r.naar);
    // IZ9, IZ10 (bouwplan 0.8.7): een rillijn op het vel: gestreept en donker (zoals de rillijn in de uitslag)
    if (r.ril) uit.push(`<path d="M${n3(a.x)} ${n3(a.y)} L${n3(c.x)} ${n3(c.y)}" stroke="${KLEUR.lijn}" stroke-width="0.3" stroke-dasharray="2.5 1.2" fill="none" data-ril="1"/>`);
    else uit.push(`<path d="M${n3(a.x)} ${n3(a.y)} L${n3(c.x)} ${n3(c.y)}" stroke="${t.actie}" stroke-width="0.15" stroke-dasharray="1 1" fill="none" data-richtlijn="1"/>`);
  }
  // HS23, V212 (bouwplan 0.8.8): de middenlijn
  for (const r of b.middenlijnen ?? []) uit.push(middenlijnSvg(P(r.van), P(r.naar)));
  // BB6: breuklijn van een afgebroken vel
  for (const p of b.papier.filter((x) => x.breuk)) {
    const [a, c] = p.breuk!.map(P) as [P2, P2];
    const z = zigzag([a.x, a.y], [c.x, c.y], 2, 1.3);
    uit.push(`<path d="${pad(z.map(([x, y]) => ({ x, y })), false)}" stroke="#ffffff" stroke-width="1.4" fill="none"/><path d="${pad(z.map(([x, y]) => ({ x, y })), false)}" stroke="#333" stroke-width="0.25" fill="none" data-breuk="1"/>`);
  }
  uit.push(...pijlen, ...pijlNummers.map((c) => c.svg ?? ""));
  // ZN4, V624: de stip met de ring ligt boven op de delen en de pijlen
  uit.push(...draai.map((q) => draaipuntSvg(q.x, q.y)));
  uit.push(...maten);
  // SH3: de loep
  if (b.loep && !t.alleenPlaats) uit.push(loepSvg(b, frags, papier, st, P, t, k, { minX: ox + minX * s, maxX: ox + maxX * s, minY: oy + minY * s, maxY: oy + maxY * s }, metLoep));
  uit.push("</g>");
  if (t.klein) return uit.join("\n");
  // LY3: de letter; 3.3: de symbolen rechtsboven; BT5: "doorzichtig" bij een geest
  if (t.letter !== false) uit.push(`<text x="${n3(k.x + 1.5)}" y="${n3(k.y + 5)}" font-family="sans-serif" font-size="4" font-weight="bold" fill="#111">${esc(b.id)}</text>`);
  symboolPlaatsen(symbolen, k, t).forEach((p) => uit.push(symboolSvg(p.soort, p.x, k.y + 1, 6, { actie: t.actie, lijm: t.lijm }, p.tekst, p.naast)));
  // BT11: oriëntatiekubus linksonder
  uit.push(kubus);
  return uit.join("\n");
}

/** SH3, SH3c: de loep is 30 mm op papier (LOEP_STRAAL); in een klein kader (legenda) kleiner, zodat hij erin past. */
function loepStraal(k: Kader, t: BeeldTeken): number {
  return t.loepStraal ?? Math.min(LOEP_STRAAL, (k.h - 12) / 2);
}

/** SH3a: het midden van de loep (in mm op de pagina). */
function loepMidden(b: Beeld, papier: OpPapier, P: (p: Vec3) => P2, k: Kader, rechts: boolean, t: BeeldTeken): P2 {
  const l = b.loep!;
  const r = loepStraal(k, t);
  const doel = P(l.midden);
  // V362 (SH1b, SH3a; herstel na stap I van 0.9.3): het bijschrift onder de loep (c.y + r − 2,6 … c.y + r + 1,4) ligt
  // niet op de eigen schaal van het beeld ("Schaal 1:n", rechtsonder: 3 mm, eind op k.x + k.b − 2, voet op k.y + k.h − 2,5).
  // Alleen een plaats die de schaal raakt verandert; zonder eigen schaal blijft alles gelijk (G22).
  const schaalX0 = b.eigenSchaal && b.schaal ? k.x + k.b - 2 - (9 + String(Math.round(10 / b.schaal) / 10).length) * 3 * 0.55 : Infinity;
  const schaalY0 = k.y + k.h - 2.5 - 2.4;
  const opSchaal = (c: P2) => c.x + 6 > schaalX0 && c.y + r + 1.4 > schaalY0;
  const rechtsC = { x: k.x + k.b - r - 2, y: Math.min(Math.max(doel.y, k.y + r + (t.loepStraal ? 0.5 : 8)), k.y + k.h - r - 2) };
  if (rechts && opSchaal(rechtsC)) rechtsC.y = Math.max(k.y + r + 8, schaalY0 - r - 1.9);
  const kandidaten = rechts ? [rechtsC] : [
    { x: k.x + k.b / 2, y: k.y + r + 8 },
    { x: k.x + k.b / 2, y: k.y + k.h - r - 2 },
    { x: k.x + k.b - r - 2, y: k.y + r + 8 },
    { x: k.x + r + 2, y: k.y + r + 8 },
    { x: k.x + k.b - r - 2, y: k.y + k.h - r - 2 },
    { x: k.x + r + 2, y: k.y + k.h - r - 10 },
  ];
  // SH3a (STOP 1): de loep op de plaats waar hij het minst van de tekening bedekt (punten in de cirkel getest op de
  // getekende vlakken), en niet op het detail zelf
  const bedekt = (c: P2) => {
    let n = 0;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const x = c.x + (i / 4) * r * 0.95;
      const y = c.y + (j / 4) * r * 0.95;
      if ((x - c.x) ** 2 + (y - c.y) ** 2 > r * r) continue;
      if (papier.bij(x, y).some((i) => !zekerBuiten(papier.O[i]!, x, y) && binnen(papier.Q[i]!, x, y))) n++;
    }
    return n + (Math.hypot(c.x - doel.x, c.y - doel.y) < r + 3 ? 1000 : 0) + (opSchaal(c) ? 1000 : 0);
  };
  return rechts ? kandidaten[0]! : [...kandidaten].sort((a, b2) => bedekt(a) - bedekt(b2))[0]!;
}

/** SH3: het cirkeltje om het detail en de lijn naar de loep (op papier). */
function loepLijn(b: Beeld, P: (p: Vec3) => P2, c: P2, r: number): { doel: { x: number; y: number; r: number }; lijn: [P2, P2] } {
  const l = b.loep!;
  const doel = P(l.midden);
  const klein = l.straal * (b.schaal ?? 1);
  const d = { x: c.x - doel.x, y: c.y - doel.y };
  const dl = Math.hypot(d.x, d.y) || 1;
  const rand = { x: c.x - (d.x / dl) * r, y: c.y - (d.y / dl) * r };
  const plek = { x: doel.x + (d.x / dl) * klein, y: doel.y + (d.y / dl) * klein };
  return { doel: { x: doel.x, y: doel.y, r: klein }, lijn: [plek, rand] };
}

/**
 * 3.3: de symbolen rechtsboven in het kader, van rechts naar links (6 mm, 3,5 mm ertussen), met hun vak voor BC39.
 * HT5 (H25.13, 0.9.0; alleen `herzien`): de tijd van "drogen" staat rechts naast het symbool; het vak van het symbool
 * is het symbool met de tekst. Anders (0.8.8): de tijd onder het symbool, het vak 0,6 mm hoger.
 */
export function symboolPlaatsen(symbolen: Beeld["symbolen"], k: Kader, t: BeeldTeken): { soort: Beeld["symbolen"][number]["soort"]; x: number; tekst?: string; naast: boolean; vak: Vak }[] {
  let rechts = k.x + k.b - 1.5;
  return symbolen.map((s) => {
    const tekst = s.tekst !== undefined && t.inTaal ? t.inTaal(s.tekst) : s.tekst;
    const naast = !!t.herzien && s.soort === "drogen" && !!tekst;
    const breed = 6 + (naast ? DROGEN_TEKST.lucht + DROGEN_TEKST.breedte(tekst!, 6) : 0);
    const x = rechts - breed;
    rechts = x - 3.5;
    return { soort: s.soort, x, ...(tekst !== undefined ? { tekst } : {}), naast, vak: { x0: x, x1: x + breed, y0: k.y + 1, y1: k.y + (!naast && s.tekst !== undefined && s.soort === "drogen" ? 7.6 : 7) } };
  });
}

/** SH3; HT8, V287: de tekst onder de cirkel ("3:1", of "van boven" of "doorsnede" bij de inzet) en de breedte van haar vak (mm). */
function loepBijschrift(b: Beeld, t: BeeldTeken): { tekst: string; b: number } {
  if (!b.inzet || !b.loep) return { tekst: `${b.loep?.vergroting ?? ""}:1`, b: 8 };
  const tekst = t.rolLabel(b.inzet);
  return { tekst, b: tekst.length * 1.6 + 2 };
}

/**
 * HT8, V287 (bouwplan 0.9, stap I; besluit 1 van STOP 3; schets `flappen-haaks-bovenaanzicht`): de inzet "van boven".
 * De flappen aan één eind van de plaat (het eind van de loep), recht van boven gezien: de plaat is een balk; elke flap
 * staat in haar beginstand (gestreept, in het verlengde van de plaat) en in haar eindstand (een dikke lijn in de
 * actiekleur, haaks op de plaat), met één kwartboog van begin naar eind; de maat staat langs één flap. De kijker van
 * het beeld staat onder: links en rechts zijn gelijk aan het beeld. `c`, `r`: de cirkel op papier.
 */
export function inzetVanBoven(b: Beeld, c: P2, r: number, t: BeeldTeken, naarKijker: Vec3): string[] {
  const l = b.loep;
  if (!l) return [];
  const rechtop = (v: Vouw) => Math.abs(v.naar[1] - v.van[1]) > 0.99 * Math.hypot(v.naar[0] - v.van[0], v.naar[1] - v.van[1], v.naar[2] - v.van[2]);
  const alle = (b.vouwen ?? []).filter(rechtop);
  if (!alle.length) return [];
  const vlak = (p: Vec3, q: Vec3) => Math.hypot(p[0] - q[0], p[2] - q[2]);
  const eerste = [...alle].sort((p, q) => vlak(p.van, l.midden) - vlak(q.van, l.midden))[0]!;
  // de vouwen van dit eind (de twee van een T liggen de dikte van de plaat uit elkaar); elke plaats en richting één keer
  const eind = (v: Vouw): [number, number] => {
    const [dx, dz] = [v.paneel[0] - v.van[0], v.paneel[2] - v.van[2]];
    const n = Math.hypot(dx, dz) || 1;
    return [dx / n, dz / n];
  };
  const groep: Vouw[] = [];
  for (const v of alle) {
    if (vlak(v.van, eerste.van) >= 8) continue;
    const e = eind(v);
    if (!groep.some((w) => vlak(w.van, v.van) < 0.3 && Math.hypot(eind(w)[0] - e[0], eind(w)[1] - e[1]) < 0.3)) groep.push(v);
  }
  // naar buiten langs de plaat: de beginstand van de flappen
  const som = groep.reduce<[number, number]>((a, v) => [a[0] + v.vanaf[0], a[1] + v.vanaf[2]], [0, 0]);
  const sl = Math.hypot(som[0], som[1]);
  if (sl < 1e-6) return [];
  const d: [number, number] = [som[0] / sl, som[1] / sl];
  // papier: rechts = ±d; omhoog = y × rechts (een echt bovenaanzicht); het teken zo dat de kijker onder staat
  let ex: [number, number] = d;
  let eu: [number, number] = [ex[1], -ex[0]];
  if (eu[0] * naarKijker[0] + eu[1] * naarKijker[2] > 0) [ex, eu] = [[-ex[0], -ex[1]], [-eu[0], -eu[1]]];
  const flap = b.maten.find((x) => x.naam === "flap")?.waarde ?? 8;
  const o: [number, number] = [groep.reduce((a, v) => a + v.van[0], 0) / groep.length, groep.reduce((a, v) => a + v.van[2], 0) / groep.length];
  const karton = b.delen.filter((x) => x.blok.materiaal === "karton" && !x.geest).map((x) => x.blok);
  const dwars = (x: number, z: number) => (x - o[0]) * eu[0] + (z - o[1]) * eu[1];
  const dik = karton.length ? Math.max(...karton.flatMap((k) => [dwars(k.min[0], k.min[2]), dwars(k.max[0], k.min[2]), dwars(k.min[0], k.max[2]), dwars(k.max[0], k.max[2])].map(Math.abs))) * 2 : 2;
  // de flap is 9 mm op papier; een dikke plaat (een aanslag) ten hoogste 5 mm
  const si = Math.min(9 / Math.max(flap, 1e-6), 5 / Math.max(dik, 1e-6));
  const buiten = d[0] * ex[0] + d[1] * ex[1];
  const O = { x: c.x + buiten * 2.5, y: c.y };
  const W = (x: number, z: number): P2 => ({ x: O.x + ((x - o[0]) * ex[0] + (z - o[1]) * ex[1]) * si, y: O.y - dwars(x, z) * si });
  const R = (dx: number, dz: number): P2 => ({ x: (dx * ex[0] + dz * ex[1]) * 1, y: -(dx * eu[0] + dz * eu[1]) });
  const uit: string[] = [];
  // de plaat: een balk (haar omtrek van boven)
  for (const k of karton) {
    const q = [W(k.min[0], k.min[2]), W(k.max[0], k.min[2]), W(k.max[0], k.max[2]), W(k.min[0], k.max[2])];
    uit.push(`<path d="${pad(q)}" fill="${KLEUR.karton}" stroke="${KLEUR.lijn}" stroke-width="0.3" data-inzet-plaat="1"/>`);
  }
  const L = flap * si;
  const lijn = (a: P2, e: P2) => `M${n3(a.x)} ${n3(a.y)} L${n3(e.x)} ${n3(e.y)}`;
  const flappen = groep.map((v) => {
    const p0 = W(v.van[0], v.van[2]);
    const begin = R(v.vanaf[0], v.vanaf[2]);
    const e = eind(v);
    return { p0, begin, eind: R(e[0], e[1]) };
  });
  // eerst de beginstand (gestreept), dan de eindstand, dan de bogen
  for (const f of flappen) uit.push(`<path d="${lijn(f.p0, { x: f.p0.x + f.begin.x * L, y: f.p0.y + f.begin.y * L })}" stroke="#777" stroke-width="0.4" stroke-dasharray="1.2 0.8" fill="none" data-inzet-begin="1"/>`);
  for (const f of flappen) uit.push(`<path d="${lijn(f.p0, { x: f.p0.x + f.eind.x * L, y: f.p0.y + f.eind.y * L })}" stroke="${t.actie}" stroke-width="0.9" stroke-linecap="round" fill="none" data-inzet-eind="1"/>`);
  for (const f of flappen) {
    const [a0, a1] = [Math.atan2(f.begin.y, f.begin.x), Math.atan2(f.eind.y, f.eind.x)];
    let da = a1 - a0;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    const ra = L * 0.72;
    const n = 14;
    const pts = Array.from({ length: n + 1 }, (_, i) => ({ x: f.p0.x + Math.cos(a0 + (da * i) / n) * ra, y: f.p0.y + Math.sin(a0 + (da * i) / n) * ra }));
    const top = pts[n]!;
    const u: [number, number] = [-Math.sin(a1) * Math.sign(da), Math.cos(a1) * Math.sign(da)];
    const kop = Math.min(PIJL.kop, ra * 0.45);
    // de boog stopt op de basis van de punt
    const tot = pts.filter((q) => Math.hypot(top.x - q.x, top.y - q.y) >= kop * 0.9);
    const basis = { x: top.x - u[0] * kop * 0.95, y: top.y - u[1] * kop * 0.95 };
    const dd = [...(tot.length ? tot : [pts[0]!]), basis].map((q, i) => `${i ? "L" : "M"}${n3(q.x)} ${n3(q.y)}`).join(" ");
    uit.push(`<g data-inzet-boog="1"><path d="${dd}" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="${dd}" stroke="${t.actie}" stroke-width="${PIJL.dikte}" fill="none"/>${punt([top.x, top.y], u, kop, t.actie)}</g>`);
  }
  // de maat langs de flap die op papier omhoog wijst (anders de eerste), aan de kant van de plaat
  const f = [...flappen].sort((p, q) => p.eind.y - q.eind.y)[0]!;
  const af = 3;
  const A = { x: f.p0.x - f.begin.x * af, y: f.p0.y - f.begin.y * af };
  const B = { x: A.x + f.eind.x * L, y: A.y + f.eind.y * L };
  const tekst = t.getal(flap);
  const T = { x: (A.x + B.x) / 2 - f.begin.x * 2.6, y: (A.y + B.y) / 2 - f.begin.y * 2.6 + 0.85 };
  const kopM = Math.min(1.2, L / 3);
  const hulp = `${lijn({ x: f.p0.x - f.begin.x * 0.6, y: f.p0.y - f.begin.y * 0.6 }, { x: A.x - f.begin.x, y: A.y - f.begin.y })} ${lijn({ x: f.p0.x + f.eind.x * L - f.begin.x * 0.6, y: f.p0.y + f.eind.y * L - f.begin.y * 0.6 }, { x: B.x - f.begin.x, y: B.y - f.begin.y })}`;
  uit.push(
    `<g data-maat="flap"><path d="${hulp} ${lijn(A, B)}" stroke="${KLEUR.maat}" stroke-width="0.15" fill="none"/>${punt([A.x, A.y], [-f.eind.x, -f.eind.y], kopM, KLEUR.maat)}${punt([B.x, B.y], [f.eind.x, f.eind.y], kopM, KLEUR.maat)}<rect x="${n3(T.x - tekst.length * 0.9 - 0.4)}" y="${n3(T.y - 2.5)}" width="${n3(tekst.length * 1.8 + 0.8)}" height="3.3" rx="0.5" fill="#ffffff" fill-opacity="0.9"/><text x="${n3(T.x)}" y="${n3(T.y)}" font-family="sans-serif" font-size="3" text-anchor="middle" fill="${KLEUR.maat}">${esc(tekst)}</text></g>`,
  );
  return uit;
}

/**
 * H27.31, ZN3, ZN4, V530, V624 (W17: akkoord bij STOP 1; 0.9.6): de inzet "doorsnede": recht door het hart van een splitpen,
 * langs de arm. Buiten is boven. De lagen van `b.snede` liggen op hun volgorde en op één schaal. De papierkleur is die van
 * de arm, en van de buitenkant van de wand waar de benen van het cirkeltje op liggen (niet het binnenpapier van een ander
 * deel). Een arm of een wand zonder papier in het beeld heeft geen papierlaag (V602). De benen (het actiedeel) hebben de
 * actiekleur. `c`, `r`: de cirkel op papier.
 */
export function inzetDoorsnede(b: Beeld, c: P2, r: number, t: BeeldTeken): string[] {
  if (!b.snede) return [];
  const karton = b.delen.filter((d) => d.blok.materiaal === "karton");
  const papierVan = (d: BeeldDeel | undefined, index?: number) => d?.bekleed?.flatMap((m) => (m.materiaal.soort !== "karton" && (index === undefined || m.index === index) ? [m.materiaal] : []))[0];
  // de wand: het karton achter de benen (het midden van het cirkeltje), aan de buitenkant van het werkstuk
  const diepte = (d: BeeldDeel) => (d.blok.min[2] + d.blok.max[2]) / 2;
  const hart = b.loep?.midden ?? [0, 0, 0];
  const naar = hart[2] < 0 ? -1 : 1;
  const wand = karton
    .filter((d) => d.blok.groep !== "arm" && ([0, 1] as const).every((i) => d.blok.min[i] < hart[i] && hart[i] < d.blok.max[i]) && (diepte(d) - hart[2]) * naar > 0)
    .sort((p, q) => Math.abs(diepte(p) - hart[2]) - Math.abs(diepte(q) - hart[2]))[0];
  const vel = { arm: papierVan(karton.find((d) => d.rol === "rest" && d.blok.groep === "arm" && !!papierVan(d))), wand: wand && papierVan(wand, vlakkenVan(wand.blok).find((v) => v.normaal[2] * naar > 0.999)?.index ?? -1) };
  const x = { ...b.snede, lagen: b.snede.lagen.filter((l) => l.soort !== "papier" || !!vel[l.van!]), eind: b.snede.eind - (vel.arm ? 0 : (b.snede.lagen.find((l) => l.soort === "papier" && l.van === "arm")?.dik ?? 0)) };
  const dik = x.lagen.reduce((a, l) => a + l.dik, 0);
  // boven en onder blijft plaats voor "kop" en "benen" (onder ligt ook het bijschrift van de cirkel)
  const plaats = (s: number) => {
    let y = c.y - (dik * s) / 2 - r * 0.07;
    return x.lagen.map((l) => { const v = { ...l, y0: y, y1: y + l.dik * s }; y = v.y1; return v; });
  };
  // V626: "arm" en "wand" staan rechts naast het gat, met hun echte breedte (0,65 van de letterhoogte per letter) heel binnen
  // de cirkel; bij een brede splitpen (8) wordt de tekening daarvoor kleiner
  const NAAST = 0.6;
  const breed = (naam: string) => naam.length * TEKST_MIN * 0.65;
  const midden = (lagen: { y0: number; y1: number }[]) => (lagen[0]!.y0 + lagen[lagen.length - 1]!.y1) / 2;
  const past = (s: number) =>
    (["arm", "wand"] as const).every((van) => {
      const dy = Math.abs(midden(plaats(s).filter((l) => l.soort === "karton" && l.van === van)) - c.y) + TEKST_MIN / 2;
      return Math.hypot((x.gat / 2) * s + NAAST + breed(t.rolLabel(`snede.${van}`)), dy) <= r - 0.3;
    });
  let s = Math.min((r * 1.24) / dik, r * 0.147);
  for (let i = 0; i < 40 && !past(s); i++) s *= 0.98;
  const plek = plaats(s);
  const uit: string[] = [];
  const vak = (x0: number, y0: number, x1: number, y1: number, vul: string, lijn: string, dikte: number, extra = "") => `<rect x="${n3(x0)}" y="${n3(y0)}" width="${n3(x1 - x0)}" height="${n3(y1 - y0)}" fill="${vul}" stroke="${lijn}" stroke-width="${n3(dikte)}"${extra}/>`;
  const rand = c.x + r + 1;
  const deel = (van: "arm" | "wand") => {
    const lagen = plek.filter((l) => l.van === van);
    const [boven, onder] = [lagen[0]!.y0, lagen[lagen.length - 1]!.y1];
    const papier = vel[van]?.kleur ?? KLEUR.karton;
    // de arm houdt links op (het draaipunt ligt dicht bij zijn eind); de wand loopt door
    const links = van === "arm" ? c.x - x.eind * s : c.x - r - 1;
    const p = (lagen.find((l) => l.soort === "papier")?.dik ?? 0) * s;
    uit.push(vak(links, boven, rand, onder, papier, KLEUR.lijn, 0.15, ` data-snede="${van}"`));
    for (const l of lagen) if (l.soort === "karton") uit.push(vak(van === "arm" ? links + p : links, l.y0, rand, l.y1, KLEUR.karton, KLEUR.lijn, 0.2, ` data-snede-laag="${van}"`));
    // het gat
    uit.push(`<rect x="${n3(c.x - (x.gat / 2) * s)}" y="${n3(boven)}" width="${n3(x.gat * s)}" height="${n3(onder - boven)}" fill="#ffffff"/>`);
    const naam = t.rolLabel(`snede.${van}`);
    const karton = lagen.filter((l) => l.soort === "karton");
    const w = { x: c.x + (x.gat / 2) * s + NAAST + breed(naam) / 2, y: midden(karton) };
    // (de naam past in één laag van 2 mm; bij dunner karton ligt hij op een vlakje)
    if (karton[0]!.dik * s < TEKST_MIN) uit.push(vak(w.x - breed(naam) / 2, w.y - TEKST_MIN * 0.42, w.x + breed(naam) / 2, w.y + TEKST_MIN * 0.42, KLEUR.karton, "none", 0));
    uit.push(tekstOp(w, naam, TEKST_MIN, "#222", false));
  };
  deel("arm");
  deel("wand");
  const [kop, benen] = [plek.find((l) => l.soort === "kop")!, plek.find((l) => l.soort === "benen")!];
  const METAAL = "#b8bcc2";
  uit.push(vak(c.x - (x.pen / 2) * s, kop.y1 - 0.1, c.x + (x.pen / 2) * s, benen.y1, METAAL, KLEUR.lijn, 0.25, ' data-snede="pen"'));
  uit.push(vak(c.x - (x.kop / 2) * s, kop.y0, c.x + (x.kop / 2) * s, kop.y1, METAAL, KLEUR.lijn, 0.25, ' data-snede="kop"'));
  uit.push(vak(c.x - x.been * s, benen.y0, c.x + x.been * s, benen.y1, METAAL, t.actie, 0.5, ' data-snede="benen"'));
  uit.push(tekstOp({ x: c.x, y: kop.y0 - TEKST_MIN * 0.5 - 0.6 }, t.rolLabel("snede.kop"), TEKST_MIN, "#222", false));
  uit.push(tekstOp({ x: c.x, y: benen.y1 + TEKST_MIN * 0.5 + 0.5 }, t.rolLabel("snede.benen"), TEKST_MIN, "#222", false));
  return uit;
}

/** SH3, VT1: ligt het midden van een vouwlijn in het detail van de loep? */
function vouwInLoep(b: Beeld, v: Vouw): boolean {
  const l = b.loep;
  return !!l && Math.hypot((v.van[0] + v.naar[0]) / 2 - l.midden[0], (v.van[1] + v.naar[1]) / 2 - l.midden[1], (v.van[2] + v.naar[2]) / 2 - l.midden[2]) <= l.straal * 1.05;
}

/** ZN4, V624: de projectie van een rechte pijl die op een draaipunt eindigt: zij stopt voor de ring. */
function voorRing(p: BeeldPijl, P: (x: Vec3) => P2, draai: P2[]): (x: Vec3) => P2 {
  if (!draai.length || p.soort !== "recht") return P;
  const [a, e] = [P(p.van), P(p.naar)];
  const l = Math.hypot(e.x - a.x, e.y - a.y);
  if (l < 1e-6 || !draai.some((q) => Math.hypot(q.x - e.x, q.y - e.y) < 1)) return P;
  const w = DRAAIPUNT_STRAAL + 0.6;
  return (x) => { const q = P(x); return { x: q.x - ((e.x - a.x) / l) * w, y: q.y - ((e.y - a.y) / l) * w }; };
}

function loepSvg(b: Beeld, frags: Fragment[], papier: OpPapier, st: Map<string, Stijl>, P: (p: Vec3) => P2, t: BeeldTeken, k: Kader, geo: { minX: number; maxX: number; minY: number; maxY: number }, rechts: boolean): string {
  const l = b.loep!;
  const r = loepStraal(k, t);
  void geo;
  const doel = P(l.midden);
  const c = loepMidden(b, papier, P, k, rechts, t);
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
  const inLoep = t.herzien ? { teksten: [] as Vak[], past: (v: Vak) => [[v.x0, v.y0], [v.x1, v.y0], [v.x1, v.y1], [v.x0, v.y1]].every(([x, y]) => Math.hypot(x! - c.x, y! - c.y) <= r - 0.5) } : undefined;
  const maten = b.maten.filter((x) => binnenL(x) && !x.toon).map((x) => maatSvg(x, Pw, c, t, undefined, undefined, inLoep));
  // SU1: richtlijnen (sneden) ook in de loep
  for (const r of b.richtlijnen) {
    const a0 = Pw(r.van);
    const c0 = Pw(r.naar);
    maten.unshift(`<path d="M${n3(a0.x)} ${n3(a0.y)} L${n3(c0.x)} ${n3(c0.y)}" stroke="${r.ril ? KLEUR.lijn : t.actie}" stroke-width="0.5" stroke-dasharray="${r.ril ? "2.5 1.2" : "1.2 0.8"}" fill="none" ${r.ril ? 'data-ril="1"' : 'data-richtlijn="1"'}/>`);
  }
  // HS23: de middenlijn ook in de loep
  for (const x of b.middenlijnen ?? []) maten.unshift(middenlijnSvg(Pw(x.van), Pw(x.naar)));
  // VT1 (0.9.0): het vouwsymbool van een vouw in het detail (de boog houdt 4 mm op papier)
  const naarKijker: Vec3 = [m[0] + m[4] + m[8], m[1] + m[5] + m[9], m[2] + m[6] + m[10]];
  const dekkers = b.delen.filter((d) => !d.geest).map((d) => d.blok);
  for (const x of (b.vouwen ?? []).filter((y) => vouwInLoep(b, y))) maten.push(vouwSvg(x, Pw, s, t.actie, naarKijker, dekkers));
  // HT2 b (0.9.0; alleen `herzien`): de stip op een magneet in de loep heeft het label "stip" met een korte lijn
  if (t.herzien) {
    // (V920, 0.9.7, stap G, blinde lezer G-2: alleen een stip van het actiedeel: het label stond bij de stip van de andere magneet)
    const stip = b.delen.find((d) => d.blok.code === "stip" && d.rol === "actie" && !d.geest && Math.hypot(...([0, 1, 2] as const).map((i) => (d.blok.min[i] + d.blok.max[i]) / 2 - l.midden[i])) <= l.straal);
    if (stip) {
      const naam = t.rolLabel("stip");
      const ms = Pw([0, 1, 2].map((i) => (stip.blok.min[i]! + stip.blok.max[i]!) / 2) as Vec3);
      const half = { b: (naam.length * TEKST_MIN * 0.55 + 0.6) / 2, h: TEKST_MIN / 2 };
      const past = (p: P2) => [[-half.b, -half.h], [half.b, -half.h], [half.b, half.h], [-half.b, half.h]].every(([dx, dy]) => Math.hypot(p.x + dx! - c.x, p.y + dy! - c.y) <= r - 0.8);
      // V920: ligt de stip aan de onderkant (van de lezer af), dan gestreept door de magneet heen (HS6), met het label eronder
      const pr = stip.blok.prisma;
      const onder = !!pr && pr.as === 1 && b.delen.some((d) => d.rol === "actie" && d.blok.code !== "stip" && `${d.blok.id}-stip` === stip.blok.id && d.blok.min[1] >= stip.blok.max[1] - 1e-6);
      if (onder) maten.push(`<path d="${pad(pr.punten.map(([x, z]) => Pw([x, stip.blok.max[1], z])))}" fill="${KLEUR.lijn}" fill-opacity="0.35" stroke="${KLEUR.lijn}" stroke-width="0.3" stroke-dasharray="0.8 0.5" data-stip-onder="1"/>`);
      const plaatsen = (onder ? [[1, 1], [-1, 1], [1, -1], [-1, -1]] : [[1, -1], [-1, -1], [1, 1], [-1, 1]]).flatMap(([dx, dy]) => [6, 5, 4.5].map((a) => ({ x: ms.x + dx! * (a + half.b * 0.5), y: ms.y + dy! * a })));
      const w = plaatsen.find(past);
      if (w) {
        const naar = { x: ms.x + (w.x - ms.x) * 0.25, y: ms.y + (w.y - ms.y) * 0.25 };
        // PH-3 (0.9.7, stap C1; V738): de lijn begint 0,5 mm buiten het woord, niet onder een letter
        const begin = lijnUitVak({ x0: w.x - half.b - 0.3, x1: w.x + half.b + 0.3, y0: w.y - half.h - 0.3, y1: w.y + half.h + 0.3 }, naar) ?? w;
        maten.push(`<path d="M${n3(begin.x)} ${n3(begin.y)} L${n3(naar.x)} ${n3(naar.y)}" stroke="#555" stroke-width="0.15" fill="none" data-naamlijn="1"/>`);
        maten.push(tekstOp(w, naam, TEKST_MIN, "#3a3a3a", true).replace("<text ", `<text data-naam="${esc(naam)}" `));
      }
    }
  }
  // ZN4, V624: een draaipunt in het detail heeft ook in de loep zijn stip met ring (even groot als in het beeld)
  const draai = (b.draaipunten ?? []).map(Pw);
  // V626: de pijl van de losse pen in de loep (`loepPunten`: haar draaipunt) staat er ook in: deze pen gaat door deze stip. Hij
  // loopt van de pen tot de ring
  if (draai.length) for (const p of b.pijlen) if (p.soort === "recht" && b.loepPunten?.some((q) => Math.hypot(q[0] - p.naar[0], q[1] - p.naar[1]) < 0.01)) {
    const eind = voorRing(p, Pw, draai);
    maten.push(pijlSvg({ ...p, vast: undefined }, (x) => (x === p.van ? Pw(x) : eind(x)), t.actie));
  }
  for (const q of draai) if (Math.hypot(q.x - c.x, q.y - c.y) < r + DRAAIPUNT_STRAAL) maten.push(draaipuntSvg(q.x, q.y));
  const { doel: { r: klein }, lijn: [plek, rand] } = loepLijn(b, P, c, r);
  // HT8, V287: de inzet "van boven" in de cirkel van de loep (de vouw recht van boven), met haar naam onder de cirkel
  const inzet = b.inzet === "vanBoven" ? inzetVanBoven(b, c, r, t, naarKijker) : b.inzet === "doorsnede" ? inzetDoorsnede(b, c, r, t) : undefined;
  const bij = loepBijschrift(b, t);
  if (inzet?.length)
    return [
      `<g data-loep="inzet" data-inzet="${b.inzet}">`,
      `<circle cx="${n3(doel.x)}" cy="${n3(doel.y)}" r="${n3(klein)}" fill="none" stroke="#333" stroke-width="0.25"/>`,
      `<path d="M${n3(plek.x)} ${n3(plek.y)} L${n3(rand.x)} ${n3(rand.y)}" stroke="#333" stroke-width="0.25"/>`,
      `<defs><clipPath id="${id}"><circle cx="${n3(c.x)}" cy="${n3(c.y)}" r="${n3(r)}"/></clipPath></defs>`,
      `<g clip-path="url(#${id})"><rect x="${n3(c.x - r)}" y="${n3(c.y - r)}" width="${n3(2 * r)}" height="${n3(2 * r)}" fill="${KLEUR.tafel}"/>${inzet.join("")}</g>`,
      `<circle cx="${n3(c.x)}" cy="${n3(c.y)}" r="${n3(r)}" fill="none" stroke="#333" stroke-width="0.4"/>`,
      `<rect x="${n3(c.x - bij.b / 2)}" y="${n3(c.y + r - 2.6)}" width="${n3(bij.b)}" height="4" rx="1" fill="#ffffff" stroke="#333" stroke-width="0.25"/>`,
      `<text x="${n3(c.x)}" y="${n3(c.y + r + 0.4)}" font-family="sans-serif" font-size="2.8" text-anchor="middle" font-weight="bold" fill="#222" data-inzet-naam="1">${esc(bij.tekst)}</text>`,
      `</g>`,
    ].join("");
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
    // HS24 (bouwplan 0.8.8): de loep toont één van n gelijke details: "× n" onder de loep, naast de vergroting
    ...(b.loepAantal && b.loepAantal > 1
      ? [`<g data-loep-aantal="${b.loepAantal}"><rect x="${n3(c.x + 5)}" y="${n3(c.y + r - 2.6)}" width="8" height="4" rx="1" fill="#ffffff" stroke="#333" stroke-width="0.25"/><text x="${n3(c.x + 9)}" y="${n3(c.y + r + 0.4)}" font-family="sans-serif" font-size="2.8" text-anchor="middle" font-weight="bold" fill="#222">× ${b.loepAantal}</text></g>`]
      : []),
    `</g>`,
  ].join("");
}
