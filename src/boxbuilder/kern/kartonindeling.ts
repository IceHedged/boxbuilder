// Plan 0.2, hoofdstuk 9 (T10): aftekentekening van de kartondelen. Kartondelen zijn rechthoeken of (H19.1) polygonen;
// R1–R8 blijven gelden. Rechte randen geven een gedeelde snee (R6): P-platen van O5, K1 = K3.
import { herzien } from "./herzien";
import { maakAftekening, type Aftekening } from "./aftekenen";
import type { Plaat } from "./bouwstenen/karton";
import { rechteRanden, TUSSENRUIMTE, type VelMaat } from "./indeling";
import type { PapierDeel } from "./papier";
import type { Draai } from "./paren";
import { kartonLooprichting, oudeSchotcode } from "./plaatnamen";
import { gedeeldBinnen, metParen, pakPapierUit } from "./samenplaatsen";
import { isPolygoon as isVeelhoek } from "./polygoon";
import { ROMP_LETTERS_KAAL } from "./rompletters";
import { teSnijden, type Stukregel, type Stuklijst } from "./stuklijst";
import type { Uitslagdeel } from "./uitslag";

/** E3 (voorstel): standaard vel grijsbord 1000 × 700 (70 × 100 cm). */
export const GRIJSBORD: VelMaat = { breedte: 1000, hoogte: 700 };
/** RP5: een stuk van een deel in een romp ("A.2ZR"): de letters van de vormen die op een letter eindigen. */
const ROMP_STUK = new RegExp(`\\.\\d+(${ROMP_LETTERS_KAAL})$`);

function rechthoek(p: Plaat, label: string, looprichting: "x" | "y" | null = null): PapierDeel {
  // H19.1, M11: een polygoon ligt met zijn omvattende rechthoek op het vel; de snijlijn is de polygoon
  const contour = p.vorm
    ? p.vorm.map(([x, y]) => ({ x, y }))
    : [
        { x: 0, y: 0 },
        { x: p.lengte, y: 0 },
        { x: p.lengte, y: p.breedte },
        { x: 0, y: p.breedte },
      ];
  const uitslag: Uitslagdeel = {
    naam: "plaat",
    laag: "karton",
    methode: "rechthoek",
    breedte: p.lengte,
    hoogte: p.breedte,
    contour,
    vouwlijnen: [],
    hulpvouwen: [],
    naDrogenSnijden: [],
    flappen: [],
    looprichting,
  };
  return {
    id: `karton:${label}`,
    laag: "karton",
    naam: p.code,
    label,
    b: p.lengte,
    h: p.breedte,
    // H27.23, LP1, V304: karton is vrij, tenzij de gebruiker het deel vastzette
    looprichting,
    uitslag,
    randen: rechteRanden(contour, p.lengte, p.breedte),
  };
}

/**
 * Label per exemplaar: blok-id als de regel gesplitst is (H14, G1), anders code + volgnummer. H25.13, HT6 c (bouwplan
 * 0.9, ronde 0.9.0; was B5 van 0.8.6: een punt, "MC1.1"): met `stukLetter` (alleen modulair en magneetdoos, G22) heeft
 * een stuk van een code die op een cijfer eindigt dezelfde schrijfwijze als in de zin en in het beeld: "MC1a", "MC1b"
 * (het id van het blok), niet "MC11" en niet "MC1.1".
 */
export function plaatLabels(p: { code: string; aantal: number; label?: string; blokken?: string[] }, stukLetter = false): string[] {
  if (p.blokken && p.blokken.length === p.aantal) return p.blokken;
  const naam = p.label ?? p.code;
  // (V888: een schot met een eigen nummer altijd: "SK1a", niet "SK11")
  // (V998: ook "MK1.1a", en met de letters van een romp "MK1.1T2a", "MK1.1Ra")
  const letter = ((stukLetter || oudeSchotcode(p.code) !== p.code) && /\d$/.test(naam)) || ROMP_STUK.test(naam);
  return Array.from({ length: p.aantal }, (_, i) => (p.aantal > 1 ? `${naam}${letter ? stukNaam(i) : i + 1}` : naam));
}
/** HT6 c: de letter van stuk i (0 → a, 1 → b … 25 → z, daarna aa, ab …), zoals de id's van de blokken. */
export function stukNaam(i: number): string {
  return i < 26 ? String.fromCharCode(97 + i) : stukNaam(Math.floor(i / 26) - 1) + String.fromCharCode(97 + (i % 26));
}
const labels = (p: Plaat | Stukregel, stukLetter = false): string[] => plaatLabels(p as Plaat & Partial<Stukregel>, stukLetter);

/** Alle kartondelen (aantal uitgeschreven) op zo weinig mogelijk vellen grijsbord; één aftekening per vel. */
export function kartonAftekeningen(platen: (Plaat | Stukregel)[], vel: VelMaat = GRIJSBORD): Aftekening[] {
  const delen = platen.flatMap((p) => labels(p).map((label) => rechthoek(p, label)));
  if (delen.length === 0) return [];
  const f: Grijsbordformaat = { naam: "vel", breedte: vel.breedte, hoogte: vel.hoogte };
  return beste(delen, [f], 0).vellen.map((v) => naarAftekening(v, vel));
}

// ------------------------------------------------------------------ H24 (plan 0.6): grijsbord in vellen

/** GB2: een formaat grijsbord: naam, maat, looprichting (standaard langs de lange zijde, N21) en voorraad. */
export interface Grijsbordformaat {
  naam: string;
  breedte: number;
  hoogte: number;
  /** N21: de looprichting loopt langs de lange zijde (standaard) of de korte. */
  looprichting?: "lang" | "kort";
  /** GB2: aantal vellen op voorraad (optioneel). */
  voorraad?: number;
}

/** GB1, N17: standaard vellen A5 en A4. */
export const STANDAARD_FORMATEN: readonly Grijsbordformaat[] = [
  { naam: "A5", breedte: 148, hoogte: 210 },
  { naam: "A4", breedte: 210, hoogte: 297 },
];

/** GB4: één vel van de indeling. */
export interface Grijsbordvel {
  naam: string;
  breedte: number;
  hoogte: number;
  aftekening: Aftekening;
  /** GB12: het grootste restdeel (b × h), bruikbaar voor een volgend werk. */
  rest: { b: number; h: number } | null;
  /** GB8: de velrand die eerst recht gesneden wordt. */
  velrand: number;
}

export interface GrijsbordIndeling {
  vellen: Grijsbordvel[];
  /** GB1: "Groter vel nodig voor <code>". */
  meldingen: { code: "groter-vel"; waarden: { code: string } }[];
}

/** N21: de looprichting van een vel (lang = langs de lange zijde). */
function velMaat(f: Grijsbordformaat): VelMaat {
  const lang = f.hoogte >= f.breedte ? "hoogte" : "breedte";
  const kort = lang === "hoogte" ? "breedte" : "hoogte";
  return { breedte: f.breedte, hoogte: f.hoogte, looprichting: f.looprichting === "kort" ? kort : lang };
}

/** Past een deel (in een van beide richtingen) op een vel? */
const past = (d: { b: number; h: number }, f: { breedte: number; hoogte: number }) => (d.b <= f.breedte + 1e-9 && d.h <= f.hoogte + 1e-9) || (d.h <= f.breedte + 1e-9 && d.b <= f.hoogte + 1e-9);

/**
 * H27.23, LP1 (bouwplan 0.9, 0.9.2; H5.1, B5, N21): een kartondeel met een looprichting draait op een vel alleen 0° of
 * 180°: zijn as (x of y) ligt langs de looprichting van het vel. Een vrij deel: beide richtingen.
 */
function richtingen(d: { looprichting: "x" | "y" | null }, f: Grijsbordformaat): boolean[] {
  if (!d.looprichting) return [false, true];
  const velAs = velMaat(f).looprichting === "breedte" ? "x" : "y";
  return [false, true].filter((gedraaid) => (gedraaid ? (d.looprichting === "x" ? "y" : "x") : d.looprichting) === velAs);
}

/** Past een deel op een formaat, in een richting die zijn looprichting toelaat (LP1)? */
const pastMet = (d: PapierDeel, f: Grijsbordformaat, rand: number) => {
  const n = nuttig(f, rand);
  return richtingen(d, f).some((g) => (g ? d.h : d.b) <= n.breedte + 1e-9 && (g ? d.b : d.h) <= n.hoogte + 1e-9);
};

// ------------------------------------------------------------------ H24, GB6–GB11 (plan 0.6.1): guillotine-indeling

/** GB11, SM12 (V905): de gedane zoekstappen; de teller van één zoektocht. */
export interface Zoekwerk {
  stappen: number;
}

/** Een vrije rechthoek op een vel. */
interface Vrij {
  x: number;
  y: number;
  b: number;
  h: number;
}

/** Een deel op een vel: linkerbovenhoek en maat op het vel (na draaien). */
interface Geplaatst {
  deel: PapierDeel;
  x: number;
  y: number;
  b: number;
  h: number;
  gedraaid: boolean;
  /** SM13: draaiing op het vel (na uitpakken, SM11). */
  draai?: Draai;
  /** SM11: id van het samengestelde deel waar dit deel lid van was. */
  paar?: string;
}

/** Een vel van de indeling in aanbouw. */
interface OpenVel {
  f: Grijsbordformaat;
  vrij: Vrij[];
  delen: Geplaatst[];
}

type Volgorde = "oppervlak" | "lang" | "kort" | "hoogte" | "omtrek";
type Keuze = "korte-zijde" | "oppervlak" | "lange-zijde";
type Splitsing = "kort" | "lang";

const EPS = 1e-9;

/** GB7, N30, H19.1: een polygoon houdt tussenruimte 2 rondom; tussen twee rechthoeken is de rand één snee. */
const isPolygoon = (d: PapierDeel): boolean => isVeelhoek(d.uitslag!.contour, d.b, d.h);

/** GB8: het bruikbare deel van een vel na het bijsnijden van de velrand (rondom). */
function nuttig(f: { breedte: number; hoogte: number }, rand: number) {
  return { breedte: f.breedte - 2 * rand, hoogte: f.hoogte - 2 * rand };
}

/** Ruimte die een deel in een vrije rechthoek inneemt: een polygoon met tussenruimte, niet aan de (bijgesneden) velrand. */
function ruimteVoor(d: PapierDeel, gedraaid: boolean, r: Vrij, vel: OpenVel, rand: number, poly: boolean, krap = false) {
  const b = gedraaid ? d.h : d.b;
  const h = gedraaid ? d.b : d.h;
  if (!poly) return { dx: 0, dy: 0, w: b, hh: h, b, h };
  const g = TUSSENRUIMTE;
  const dx = r.x > rand + EPS ? g : 0;
  const dy = r.y > rand + EPS ? g : 0;
  // O-097-4 (0.9.7, V691), GB7: `krap` (alleen op een nieuw, leeg vel): een reep van minder dan 2 tussen de polygoon en
  // de velrand is afval en telt als de tussenruimte; daar past geen buur
  const tot = (over: number) => (over < EPS ? 0 : krap ? Math.min(g, over) : g);
  const w = dx + b + tot(vel.f.breedte - rand - (r.x + dx + b));
  const hh = dy + h + tot(vel.f.hoogte - rand - (r.y + dy + h));
  return { dx, dy, w, hh, b, h };
}

/** Score van een vrije rechthoek voor een deel (lager = beter). */
function score(k: Keuze, r: Vrij, w: number, h: number): number {
  const rb = r.b - w;
  const rh = r.h - h;
  if (k === "korte-zijde") return Math.min(rb, rh) * 1e4 + Math.max(rb, rh);
  if (k === "lange-zijde") return Math.max(rb, rh) * 1e4 + Math.min(rb, rh);
  return (r.b * r.h - w * h) * 1e4 + Math.min(rb, rh);
}

/** Guillotine (H5): de rest van een vrije rechthoek in twee rechthoeken, langs de korte of de lange rest. */
function splits(r: Vrij, w: number, h: number, s: Splitsing): Vrij[] {
  const rb = r.b - w;
  const rh = r.h - h;
  const horizontaal = s === "kort" ? rb < rh : rb >= rh;
  const stukken = horizontaal
    ? [
        { x: r.x + w, y: r.y, b: rb, h },
        { x: r.x, y: r.y + h, b: r.b, h: rh },
      ]
    : [
        { x: r.x + w, y: r.y, b: rb, h: r.h },
        { x: r.x, y: r.y + h, b: w, h: rh },
      ];
  return stukken.filter((q) => q.b > EPS && q.h > EPS);
}

/** Voeg naast elkaar liggende vrije rechthoeken met dezelfde rand samen (minder versnippering). */
function voegSamen(lijst: Vrij[], werk: Zoekwerk): void {
  const is = (p: number, q: number) => Math.abs(p - q) < EPS;
  let veranderd = true;
  while (veranderd) {
    veranderd = false;
    zoek: for (let i = 0; i < lijst.length; i++) {
      werk.stappen += lijst.length;
      for (let j = 0; j < lijst.length; j++) {
        if (i === j) continue;
        const a = lijst[i]!;
        const c = lijst[j]!;
        if (is(a.y, c.y) && is(a.h, c.h) && is(a.x + a.b, c.x)) lijst[i] = { ...a, b: a.b + c.b };
        else if (is(a.x, c.x) && is(a.b, c.b) && is(a.y + a.h, c.y)) lijst[i] = { ...a, h: a.h + c.h };
        else continue;
        lijst.splice(j, 1);
        veranderd = true;
        break zoek;
      }
    }
  }
}

/** Sorteersleutel van een deel (groter eerst). */
function sleutel(v: Volgorde, d: PapierDeel): number {
  const l = Math.max(d.b, d.h);
  const k = Math.min(d.b, d.h);
  if (v === "oppervlak") return d.b * d.h;
  if (v === "lang") return l * 1e4 + k;
  if (v === "kort") return k * 1e4 + l;
  if (v === "hoogte") return d.h * 1e4 + d.b;
  return (l + k) * 1e4 + l;
}

/**
 * Eén indeling met één volgorde, keuzeregel en splitsing. Elk deel gaat op de vrije plaats met de beste score op het
 * eerste open vel waar het past; past het nergens, dan komt er een vel bij van het kleinste formaat waar het op past
 * (GB6: geen deel kwijt). GB10: de delen die een groter formaat nodig hebben eerst; de kleinere vullen daarna de
 * rest van die vellen. GB11: gelijke delen staan in de volgorde naast elkaar en komen zo in een blok.
 */
function pak(delen: PapierDeel[], lijst: readonly Grijsbordformaat[], v: Volgorde, k: Keuze, s: Splitsing, rand: number, werk: Zoekwerk): OpenVel[] {
  const klasse = (d: PapierDeel) => lijst.findIndex((f) => pastMet(d, f, rand));
  const volgorde = [...delen].sort(
    (a, b) => klasse(b) - klasse(a) || sleutel(v, b) - sleutel(v, a) || a.naam.localeCompare(b.naam) || (a.label ?? "").localeCompare(b.label ?? "", undefined, { numeric: true }),
  );
  const vellen: OpenVel[] = [];
  for (const d of volgorde) {
    const poly = isPolygoon(d);
    const zoek = (vel: OpenVel, krap = false) => {
      let keus: { ri: number; gedraaid: boolean; sc: number } | null = null;
      werk.stappen += vel.vrij.length;
      vel.vrij.forEach((r, ri) => {
        for (const gedraaid of richtingen(d, vel.f)) {
          const m = ruimteVoor(d, gedraaid, r, vel, rand, poly, krap);
          if (m.w > r.b + EPS || m.hh > r.h + EPS) continue;
          const sc = score(k, r, m.w, m.hh);
          if (!keus || sc < keus.sc - EPS) keus = { ri, gedraaid, sc };
        }
      });
      return keus as { ri: number; gedraaid: boolean; sc: number } | null;
    };
    let vel: OpenVel | undefined;
    let keus: { ri: number; gedraaid: boolean } | null = null;
    let krap = false;
    for (const w of vellen) {
      keus = zoek(w);
      if (keus) {
        vel = w;
        break;
      }
    }
    if (!vel || !keus) {
      const f = lijst[klasse(d)]!;
      const n = nuttig(f, rand);
      vel = { f, vrij: [{ x: rand, y: rand, b: n.breedte, h: n.hoogte }], delen: [] };
      vellen.push(vel);
      keus = zoek(vel);
      // O-097-4 (0.9.7, V691), GB1, GB6, GB7: een polygoon die op dit formaat past (`pastMet`, de kale maat) maar minder
      // dan 2 van de velrand blijft, vond op het lege vel geen plaats (de tussenruimte paste niet) en de indeling stopte
      // met een fout (D7 groot: KU 147,5 op A5 148). Zij krijgt haar plaats in de hoek van het nieuwe vel; de reep tot
      // de rand (< 2) is afval. Op een vel waar al delen liggen verandert niets.
      if (!keus) {
        krap = true;
        keus = zoek(vel, true);
      }
      if (!keus) throw new Error(`kartonindeling: ${d.naam} past niet op ${f.naam}`);
    }
    const r = vel.vrij[keus.ri]!;
    const m = ruimteVoor(d, keus.gedraaid, r, vel, rand, poly, krap);
    vel.vrij.splice(keus.ri, 1);
    vel.delen.push({ deel: d, x: r.x + m.dx, y: r.y + m.dy, b: m.b, h: m.h, gedraaid: keus.gedraaid });
    vel.vrij.push(...splits(r, m.w, m.hh, s));
    voegSamen(vel.vrij, werk);
  }
  return vellen;
}

/** GB9, doel 3: lengte van de gedeelde sneden (randen van twee rechthoeken tegen elkaar). */
function gedeeldeLengte(vellen: OpenVel[], werk: Zoekwerk): number {
  const is = (p: number, q: number) => Math.abs(p - q) < 1e-6;
  let som = 0;
  for (const v of vellen) {
    const r = v.delen.filter((d) => !isPolygoon(d.deel));
    for (let i = 0; i < r.length; i++) {
      werk.stappen += r.length - i;
      for (let j = i + 1; j < r.length; j++) {
        const a = r[i]!;
        const c = r[j]!;
        if (is(a.x + a.b, c.x) || is(c.x + c.b, a.x)) som += Math.max(0, Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y));
        if (is(a.y + a.h, c.y) || is(c.y + c.h, a.y)) som += Math.max(0, Math.min(a.x + a.b, c.x + c.b) - Math.max(a.x, c.x));
      }
    }
  }
  return som;
}

/**
 * GB9, doel 3 (voorstel V113, bouwplan 0.8.6 stap L): geen spleet van minder dan 2 mm tussen twee rechthoekige buren
 * (twee sneden vlak naast elkaar waar één snee kan). Een deel dat aan de andere kant geen buur raakt, schuift tegen de
 * buur aan; de rest blijft daardoor aan de velrand (GB8), niet als reepje tussen twee delen. Zelfde maatstaf als de
 * controlelijst (H11, plan 0.6.1). Zonder spleet verandert er niets.
 */
function sluitSpleten(v: OpenVel, rand: number): OpenVel {
  const delen = v.delen.map((d) => ({ ...d }));
  const recht = (d: Geplaatst) => d.deel.uitslag!.contour.length === 4;
  const over = (p0: number, p1: number, q0: number, q1: number) => Math.min(p1, q1) - Math.max(p0, q0);
  const raakt = (p: Geplaatst, kant: "links" | "rechts" | "boven" | "onder") =>
    delen.some((c) => {
      if (c === p || !recht(c)) return false;
      const oy = over(p.y, p.y + p.h, c.y, c.y + c.h) > 1;
      const ox = over(p.x, p.x + p.b, c.x, c.x + c.b) > 1;
      if (kant === "links") return oy && Math.abs(c.x + c.b - p.x) < 0.01;
      if (kant === "rechts") return oy && Math.abs(p.x + p.b - c.x) < 0.01;
      if (kant === "boven") return ox && Math.abs(c.y + c.h - p.y) < 0.01;
      return ox && Math.abs(p.y + p.h - c.y) < 0.01;
    });
  // schuif p over (dx, dy) als het niets raakt (een polygoon houdt zijn tussenruimte, GB7) en op het vel blijft
  const schuif = (p: Geplaatst, dx: number, dy: number): boolean => {
    const x = p.x + dx;
    const y = p.y + dy;
    if (x < rand - EPS || y < rand - EPS || x + p.b > v.f.breedte - rand + EPS || y + p.h > v.f.hoogte - rand + EPS) return false;
    const vrij = delen.every((c) => {
      if (c === p) return true;
      const g = recht(c) ? 0 : TUSSENRUIMTE;
      return over(x, x + p.b, c.x - g, c.x + c.b + g) < 0.01 || over(y, y + p.h, c.y - g, c.y + c.h + g) < 0.01;
    });
    if (vrij) Object.assign(p, { x, y });
    return vrij;
  };
  for (let ronde = 0; ronde < 4 * delen.length; ronde++) {
    let veranderd = false;
    for (const a of delen.filter(recht))
      for (const b of delen.filter(recht)) {
        if (a === b) continue;
        const gx = b.x - (a.x + a.b);
        const gy = b.y - (a.y + a.h);
        if (over(a.y, a.y + a.h, b.y, b.y + b.h) > 1 && gx > 0.01 && gx < 1.99) {
          if (!raakt(a, "links") && schuif(a, gx, 0)) veranderd = true;
          else if (!raakt(b, "rechts") && schuif(b, -gx, 0)) veranderd = true;
        }
        if (over(a.x, a.x + a.b, b.x, b.x + b.b) > 1 && gy > 0.01 && gy < 1.99) {
          if (!raakt(a, "boven") && schuif(a, 0, gy)) veranderd = true;
          else if (!raakt(b, "onder") && schuif(b, 0, -gy)) veranderd = true;
        }
      }
    if (!veranderd) break;
  }
  return { ...v, delen };
}

/** GB12: de grootste vrije rechthoek van een vel (b × h). */
function grootsteRest(v: OpenVel): { b: number; h: number } | null {
  const r = [...v.vrij].sort((a, c) => c.b * c.h - a.b * a.h)[0];
  return r ? { b: Math.round(r.b * 10) / 10, h: Math.round(r.h * 10) / 10 } : null;
}

/**
 * GB11 (0.9.7, V905): een vast aantal zoekstappen in plaats van 250 ms; daarna de beste tot dan. Eén stap = één vrije
 * rechthoek of één paar rechthoeken bekijken. Geen klok: hetzelfde ontwerp geeft op elke computer dezelfde vellen.
 * Gemeten op alle kaarten, voorbeelden en matrixontwerpen: ten hoogste 281.092 stappen, dus overal de volle zoektocht;
 * 500.000 stappen duren daar korter dan de 250 ms van voorheen.
 */
export const ZOEKSTAPPEN = 500_000;

/**
 * GB9–GB11: probeer de volgordes, keuzeregels en splitsingen en neem de beste: 1. elk deel op een vel (altijd, GB6),
 * 2. zo weinig mogelijk vellen (en het kleinste oppervlak: geen A4 waar A5 kan), 3. zo veel mogelijk gedeelde sneden.
 * SM14 (H5.1): een vierde lus, met en zonder paren; "aan" eerst, zodat de grens van GB11 die kans altijd geeft. De
 * samengestelde delen worden na de indeling weer hun leden (SM11).
 */
function beste(delen: PapierDeel[], lijst: readonly Grijsbordformaat[], rand: number, samen = true, werk: Zoekwerk = { stappen: 0 }): { vellen: OpenVel[] } {
  let top: { vellen: OpenVel[]; n: number; opp: number; snee: number } | null = null;
  const groot = lijst.map((f) => nuttig(f, rand));
  // SM5: het paar past op het grootste formaat (na de velrand, GB8); grijsbord heeft geen looprichting
  // LP1: een deel met een looprichting gaat niet in een paar (het paar draait vrij)
  const vrij = delen.filter((d) => !d.looprichting);
  const vast = delen.filter((d) => d.looprichting);
  const paren0 = samen ? metParen(vrij, { velLooprichting: false, past: (b, h) => groot.some((f) => past({ b, h }, f)), werk, hoogstens: ZOEKSTAPPEN }) : { delen: vrij, aantal: 0 };
  const paren = vast.length ? { delen: [...paren0.delen, ...vast], aantal: paren0.aantal } : paren0;
  const rondes = paren.aantal > 0 ? [paren.delen, delen] : [delen];
  zoektocht: for (const lijstDelen of rondes) {
    for (const v of ["oppervlak", "lang", "kort", "hoogte", "omtrek"] as Volgorde[]) {
      for (const k of ["korte-zijde", "oppervlak", "lange-zijde"] as Keuze[]) {
        for (const s of ["kort", "lang"] as Splitsing[]) {
          // GB11 (V905): de grens reikt; de beste tot dan gaat hieronder langs SM11 en V113, zoals een volle zoektocht
          if (top && werk.stappen > ZOEKSTAPPEN) break zoektocht;
          const vellen = pak(lijstDelen, lijst, v, k, s, rand, werk);
          const n = vellen.length;
          const opp = vellen.reduce((t, x) => t + x.f.breedte * x.f.hoogte, 0);
          // SM14: de gedeelde schuine sneden binnen een samengesteld deel tellen mee
          const snee = gedeeldeLengte(vellen, werk) + vellen.reduce((t, x) => t + gedeeldBinnen(x.delen.map((d) => d.deel)), 0);
          const beter = !top || n < top.n || (n === top.n && (opp < top.opp - EPS || (Math.abs(opp - top.opp) < EPS && snee > top.snee + EPS)));
          if (beter) top = { vellen, n, opp, snee };
        }
      }
    }
  }
  return { vellen: top!.vellen.map((v) => sluitSpleten({ ...v, delen: pakPapierUit(v.delen) }, rand)) };
}

function naarAftekening(v: OpenVel, maat: VelMaat): Aftekening {
  return maakAftekening(
    maat,
    v.delen.map((d) => ({ deel: d.deel, x: d.x, y: d.y, b: d.b, h: d.h, gedraaid: d.gedraaid, ...(d.draai !== undefined ? { draai: d.draai } : {}), ...(d.paar ? { paar: d.paar } : {}) })),
  );
}

/** Instellingen van de indeling (GB8). */
export interface GrijsbordInstelling {
  /** GB8: velrand die eerst recht gesneden wordt (0, 2 of 5). */
  velrand?: number;
  /** SM21 (H5.1): schuine delen samen plaatsen (ontbreekt = aan; false = de indeling van 0.8.2). */
  samenPlaatsen?: boolean;
  /** Bouwplan 0.8.6, B5: "MC1.1" in plaats van "MC11" (`plaatLabels`; alleen modulair en magneetdoos). */
  stukLetter?: boolean;
  /** H27.23, LP1 (V309: alleen modulair en magneetdoos): de looprichting per deel (`karton:<code>`). */
  looprichting?: Record<string, "x" | "y" | "vrij">;
}

/**
 * H24, GB1, GB6–GB11: de kartondelen over vellen van de beschikbare formaten. Elk deel komt op een vel (GB6). Een deel
 * dat op geen formaat past: een melding en een vel op maat (het grootste formaat waar het op past, anders de kleinste
 * rechthoek om het deel). Kleine vellen eerst in de lijst (GB9, doel 4). `werk` telt de zoekstappen (GB11, V905).
 */
export function grijsbordVellen(platen: (Plaat | Stukregel)[], formaten: readonly Grijsbordformaat[] = STANDAARD_FORMATEN, instelling: GrijsbordInstelling = {}, werk?: Zoekwerk): GrijsbordIndeling {
  const lr = (code: string) => {
    const w = kartonLooprichting(instelling.looprichting, code);
    return w === "x" || w === "y" ? w : null;
  };
  const delen = platen.flatMap((p) => labels(p, instelling.stukLetter).map((label) => rechthoek(p, label, lr(p.code))));
  const meldingen: GrijsbordIndeling["meldingen"] = [];
  if (delen.length === 0) return { vellen: [], meldingen };
  const rand = instelling.velrand ?? 0;
  const lijst = [...(formaten.length ? formaten : STANDAARD_FORMATEN)].sort((a, b) => a.breedte * a.hoogte - b.breedte * b.hoogte);
  // GB1: te groot voor elk formaat: een eigen vel op maat
  const opMaat = delen.filter((d) => !lijst.some((f) => pastMet(d, f, rand)));
  const gewoon = delen.filter((d) => !opMaat.includes(d));
  for (const d of opMaat) meldingen.push({ code: "groter-vel", waarden: { code: d.naam } });
  const uit: Grijsbordvel[] = gewoon.length
    ? beste(gewoon, lijst, rand, instelling.samenPlaatsen !== false, werk).vellen.map((v) => ({
        naam: v.f.naam,
        breedte: v.f.breedte,
        hoogte: v.f.hoogte,
        aftekening: naarAftekening(v, velMaat(v.f)),
        rest: grootsteRest(v),
        velrand: rand,
      }))
    : [];
  for (const d of opMaat) {
    const groot = [...lijst].reverse().find((f) => past(d, f));
    const f = groot ?? { naam: "op maat", breedte: Math.ceil(d.b), hoogte: Math.ceil(d.h) };
    const v = { breedte: f.breedte, hoogte: f.hoogte };
    uit.push({ naam: f.naam, breedte: f.breedte, hoogte: f.hoogte, aftekening: maakAftekening(v, [{ deel: d, x: 0, y: 0, b: d.b, h: d.h, gedraaid: false }]), rest: null, velrand: 0 });
  }
  uit.sort((a, b) => a.breedte * a.hoogte - b.breedte * b.hoogte);
  return { vellen: uit, meldingen };
}

/** H24, GB2, GB8, GB13: wat het ontwerp over het grijsbord bewaart. */
export interface GrijsbordOntwerp {
  formaten?: Grijsbordformaat[];
  /** GB13: "standaard" (A5, A4 als nodig), "A4" of de naam van een eigen formaat. */
  formaat?: string;
  /** GB8: velrand die eerst recht gesneden wordt (0, 2 of 5). */
  velrand?: number;
  /** SM21 (H5.1): schuine delen samen plaatsen (ontbreekt = aan). */
  samenPlaatsen?: boolean;
}

/** GB13 (plan 0.6.1): de formaten en de instelling voor de indeling, uit het ontwerp. Met A4 gekozen: alles op A4. */
export function grijsbordKeuze(g?: GrijsbordOntwerp, template?: string, looprichting?: Record<string, "x" | "y" | "vrij">): { formaten: Grijsbordformaat[]; instelling: GrijsbordInstelling } {
  const lijst = g?.formaten?.length ? g.formaten : [...STANDAARD_FORMATEN];
  const keuze = g?.formaat;
  let formaten = lijst;
  if (keuze && keuze !== "standaard") {
    const eigen = lijst.filter((f) => f.naam === keuze);
    formaten = eigen.length ? eigen : keuze === "A4" ? [STANDAARD_FORMATEN[1]!] : lijst;
  }
  // bouwplan 0.8.6, B5 (G1): de punt in de namen alleen voor modulair en magneetdoos
  return { formaten, instelling: { velrand: g?.velrand ?? 0, ...(g?.samenPlaatsen === false ? { samenPlaatsen: false } : {}), ...(template && herzien({ template }) ? { stukLetter: true, ...(looprichting && Object.keys(looprichting).length ? { looprichting } : {}) } : {}) } };
}

/** H14, E6, E7, H24: grijsbordindeling uit de effectieve stuklijst, één reeks vellen per dikte (dunste eerst). */
export function grijsbordPerDikte(s: Stuklijst, formaten: readonly Grijsbordformaat[] = STANDAARD_FORMATEN, instelling: GrijsbordInstelling = {}): { dikte: number; vellen: Grijsbordvel[]; aftekeningen: Aftekening[]; meldingen: GrijsbordIndeling["meldingen"] }[] {
  const delen = teSnijden(s);
  const dikten = [...new Set(delen.map((d) => d.dikte))].sort((a, b) => a - b);
  return dikten.map((dikte) => {
    const g = grijsbordVellen(delen.filter((d) => d.dikte === dikte), formaten, instelling);
    return { dikte, vellen: g.vellen, aftekeningen: g.vellen.map((v) => v.aftekening), meldingen: g.meldingen };
  });
}
