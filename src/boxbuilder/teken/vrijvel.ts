// H6, HT6, B5, V358, V436 (bouwplan 0.9, ronde 0.9.6, versie 0.9.7, stap C1; V704 … V708): namen en maten op een vel
// die elkaar en de lijnen vrij laten, voor de kaarten met `herzien`. De volgorde: eerst de maten van de openingen en de
// inkepingen (hun lijnen liggen vast), dan de namen van de delen, dan (in `aftekentekening.ts`) de pijlen van de
// looprichting, dan de lengten van de snijlijnen. Zuivere meetkunde in paginacoördinaten (mm); geen DOM. Geen maat van
// een deel en geen plaats op het vel verandert: alleen waar de tekst staat.
import { MAAT_GRENS, type AftekenDeel, type Aftekening, type Segment } from "../kern/aftekenen";
import { getoondeGatMaat } from "../kern/bouwstenen/opening";
import { binnenPunt } from "../kern/polygoon";
import type { Punt } from "../kern/uitslag";
import type { GatOpVel, InkepingOpVel } from "./aftekentekening";
import { DIRECT, dichtstePunt, lijnRaaktKader, overlappen, letterKader, zoekBijLijn, type GeplaatstLabel, type Kader, type Plaatser } from "./labels";

type Stuk = [Punt, Punt];

/** De openingen en inkepingen van de platen op dit vel (velcoördinaten). */
export interface Openingen {
  gaten: GatOpVel[];
  inkepingen: InkepingOpVel[];
}

/** OP5, MG9: een maat van een opening of een inkeping, met zijn plaats (paginacoördinaten). */
export interface OpeningLabel extends GeplaatstLabel {
  bron: "gat" | "inkeping";
  soort: "links" | "onder" | "maat" | "midden" | "rand";
  /** Het label van de plaat. */
  deel: string;
}

export interface VrijeNaam {
  label: string;
  midden: Punt;
  kader: Kader;
  leider?: { van: Punt; naar: Punt };
  staand?: true;
  letter?: number;
}

/** V708: afbreken na het laatste deel: 10 mm vel voorbij dat deel, alleen als de tekening ten minste 1,25 × zo groot wordt. */
export const AFBREEK_RAND = 10;
export const AFBREEK_WINST = 1.25;
/** V704: de letters van een naam in een smal deel (mm); 4 is de gewone letter. */
export const NAAM_LETTERS = [4, 3.2, 2.6] as const;
/** Letters als er ook naast het deel geen plek is zonder een lijn van een ander deel te kruisen. */
const NAAM_KLEIN = [2.2, 1.8, 1.5] as const;
/** De letter van een maat van een opening of een inkeping (OP5, MG9). */
const LETTER_OPENING = 1.9;
/** De rand tussen een naam en de snijlijn van zijn deel (B5: 0,5 mm). */
const NAAM_RAND = 0.5;
/** De lucht tussen een naam en een maat, samen met de marge van de plaatser (0,35): 1 mm. */
const NAAM_LUCHT = 0.65;
/** Hoe ver een verwijslijn gaat zolang er een plek zonder kruising is (mm). */
const DICHTBIJ = 40;
const KORT = 12;

const midden = (k: Kader): Punt => ({ x: k.x + k.b / 2, y: k.y + k.h / 2 });
const ruimer = (k: Kader, m: number): Kader => ({ x: k.x - m, y: k.y - m, b: k.b + 2 * m, h: k.h + 2 * m });
const hoeken = (k: Kader): Punt[] => [{ x: k.x, y: k.y }, { x: k.x + k.b, y: k.y }, { x: k.x + k.b, y: k.y + k.h }, { x: k.x, y: k.y + k.h }];
const zijden = (c: Punt[]): Stuk[] => c.map((p, i) => [p, c[(i + 1) % c.length]!]);
const kaderVan = (c: Punt[]): Kader => {
  const [x, y] = [Math.min(...c.map((p) => p.x)), Math.min(...c.map((p) => p.y))];
  return { x, y, b: Math.max(...c.map((p) => p.x)) - x, h: Math.max(...c.map((p) => p.y)) - y };
};

/** Ligt een punt in een veelhoek (even-oneven)? */
export function inVeelhoek(p: Punt, veelhoek: Punt[]): boolean {
  let binnen = false;
  for (let i = 0, j = veelhoek.length - 1; i < veelhoek.length; j = i++) {
    const a = veelhoek[i]!;
    const b = veelhoek[j]!;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) binnen = !binnen;
  }
  return binnen;
}

/** Alles wat de drie stappen delen. */
export interface VrijVel {
  a: Aftekening;
  P: (p: Punt) => Punt;
  pl: Plaatser;
  /** Het getekende vel (paginacoördinaten); `pl.grens` is een strook ruimer. */
  vel: Kader;
  /** De vrije ruimte op de pagina rechts van en onder het vel. */
  buiten: Kader;
  getal: (n: number) => string;
  openingen: Openingen;
}

/**
 * Zoekt een plek naast een lijn, van goed naar minder goed: direct ernaast; (`draai`) 90° gedraaid langs een staande lijn; met een verwijslijn die geen andere lijn kruist,
 * op het vel; zo ook in de strook naast het vel; met een verwijslijn die een snijlijn kruist (V266).
 */
function zoek(v: VrijVel, lijnen: Stuk[], inhoud: string, letter: number, vet: boolean, normalen: Punt[], mag: (k: Kader) => boolean, sneden: Stuk[], draai = false, wat: "alles" | "direct" | "verder" = "alles"): { l: GeplaatstLabel; i: number; staand: boolean } | null {
  const { pl } = v;
  const ruim = pl.grens;
  const rondes: { grens: Kader; straal: number; kruis: boolean; staand?: true }[] = [
    { grens: v.vel, straal: 0, kruis: false },
    ...(draai ? [{ grens: v.vel, straal: 0, kruis: false, staand: true as const }] : []),
    { grens: v.vel, straal: DICHTBIJ, kruis: false },
    { grens: ruim, straal: DICHTBIJ, kruis: false },
    { grens: v.vel, straal: 120, kruis: true },
    { grens: ruim, straal: 120, kruis: true },
    { grens: v.buiten, straal: 120, kruis: true },
  ];
  try {
    for (const r of rondes) {
      if ((wat === "direct" && r.straal) || (wat === "verder" && !r.straal)) continue;
      pl.grens = r.grens;
      pl.nietKruisen = r.kruis ? [...pl.leiders] : [...pl.leiders, ...sneden];
      for (const [i, [p, q]] of lijnen.entries()) {
        // 90° gedraaid alleen langs een staande lijn (A13)
        if (r.staand && Math.abs(q.x - p.x) > 1e-6) continue;
        const l = zoekBijLijn(pl, p, q, inhoud, letter, vet, normalen[i]!, mag, r.straal, !!r.staand);
        if (l) return { l, i, staand: !!r.staand };
      }
    }
    return null;
  } finally {
    pl.grens = ruim;
    delete pl.nietKruisen;
  }
}

/** De maatlijnen van een opening of een inkeping, met hun getallen. */
function openingMaten(v: VrijVel): { bron: OpeningLabel["bron"]; soort: OpeningLabel["soort"]; deel: string; tekst: string; lijn: Stuk }[] {
  const g = v.getal;
  const stuk = (l: { van: Punt; naar: Punt }): Stuk => [v.P(l.van), v.P(l.naar)];
  return [
    ...v.openingen.inkepingen.flatMap((k) => [
      { bron: "inkeping" as const, soort: "midden" as const, deel: k.label, tekst: g(k.vanMidden), lijn: stuk(k.maatMidden), waarde: k.vanMidden },
      { bron: "inkeping" as const, soort: "rand" as const, deel: k.label, tekst: g(k.vanRand), lijn: stuk(k.maatRand), waarde: k.vanRand },
    ]),
    ...v.openingen.gaten.flatMap((k) => {
      const toon = getoondeGatMaat({ x: k.vanLinks, y: k.vanOnder, l: k.l, b: k.b, vorm: k.vrij });
      return [
        { bron: "gat" as const, soort: "links" as const, deel: k.label, tekst: g(toon.x), lijn: stuk(k.maatLinks), waarde: k.vanLinks },
        { bron: "gat" as const, soort: "onder" as const, deel: k.label, tekst: g(toon.y), lijn: stuk(k.maatOnder), waarde: k.vanOnder },
      ];
    }),
  ].filter((x) => x.waarde >= 1e-6);
}

/** OP5: de maat van een opening: l × b, of Ø bij een rond gat (V436). */
export function openingMaat(k: GatOpVel, g: (n: number) => string): string {
  const toon = getoondeGatMaat({ x: k.vanLinks, y: k.vanOnder, l: k.l, b: k.b, vorm: k.vrij });
  return k.vorm === "cirkel" && Math.abs(k.l - k.b) < 1e-6 ? `Ø ${g(toon.l)}` : `${g(toon.l)} × ${g(toon.b)}`;
}

/** De lijnen van de openingen en inkepingen: omtrekken, maatlijnen en middenlijnen. */
function openingLijnen(v: VrijVel): Stuk[] {
  const { gaten, inkepingen } = v.openingen;
  return [
    ...gaten.filter((k) => k.soort === "gat" || k.soort === "kruis").flatMap((k) => zijden(k.omtrek.map(v.P))),
    ...inkepingen.flatMap((k) => [...zijden(k.omtrek.map(v.P)), [v.P(k.middenlijn.van), v.P(k.middenlijn.naar)] as Stuk]),
    ...openingMaten(v).map((m) => m.lijn),
  ];
}

const dwarsOp = ([p, q]: Stuk): Punt => {
  const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  return { x: Math.abs(q.y - p.y) / l, y: -Math.abs(q.x - p.x) / l };
};

/** V706 (O-092-9, PH-095-13): stap 1, de maten van de openingen: niet over een lijn of over een andere maat. */
export function plaatsOpeningen(v: VrijVel): OpeningLabel[] {
  const { pl } = v;
  const uit: OpeningLabel[] = [];
  const eigen = openingLijnen(v);
  pl.lijnen.push(...eigen, ...v.a.delen.flatMap((d) => sneeLijnen(v, d)));
  pl.leiders.push(...eigen);
  const sneden = zijdenVan(v);
  // de maat l × b in de opening zelf, als hij daar vrij ligt
  const teDoen: { k: GatOpVel; tekst: string; omtrek: Punt[] }[] = [];
  for (const k of v.openingen.gaten) {
    // V993: een knip heeft alleen haar maatlijn, geen l × b
    if (k.soort === "knip" || k.soort === "kruis") continue;
    const tekst = openingMaat(k, v.getal);
    const omtrek = k.omtrek.map(v.P);
    const vak = kaderVan(omtrek);
    const m = midden(vak);
    const vrij = (kader: Kader) =>
      kader.x >= vak.x && kader.y >= vak.y && kader.x + kader.b <= vak.x + vak.b && kader.y + kader.h <= vak.y + vak.h &&
      !pl.lijnen.some(([p, q]) => lijnRaaktKader(p, q, kader)) && !pl.bezet.some((b) => overlappen(b, kader));
    // in het midden, of (een boog) iets naar een kant toe
    const plek = [0, 0.1, 0.2, 0.3].flatMap((f) => [{ x: 0, y: f }, { x: 0, y: -f }, { x: f, y: 0 }, { x: -f, y: 0 }]).map((d) => ({ x: m.x + d.x * vak.b, y: m.y + d.y * vak.h })).find((p) => vrij(letterKader(p.x, p.y, tekst, LETTER_OPENING)));
    if (plek) {
      const kader = letterKader(plek.x, plek.y, tekst, LETTER_OPENING);
      pl.bezet.push(kader);
      uit.push({ bron: "gat", soort: "maat", deel: k.label, tekst, kader, anker: plek });
    } else teDoen.push({ k, tekst, omtrek });
  }
  const inEigen = (label: string) => {
    const anderen = v.a.delen.filter((d) => d.label !== label).map((d) => d.contour.map(v.P));
    return (k: Kader) => !anderen.some((c) => inVeelhoek(midden(k), c));
  };
  const { margeBezet, randMarge } = pl;
  const plaats = (bron: OpeningLabel["bron"], soort: OpeningLabel["soort"], deel: string, tekst: string, lijnen: Stuk[]) => {
    const normalen = lijnen.map(dwarsOp);
    let l: GeplaatstLabel | undefined;
    // direct naast de maatlijn; in een klein deel met minder lucht (0,6), voordat er een verwijslijn komt
    for (const lucht of [margeBezet ?? pl.marge, 0.6]) {
      pl.margeBezet = lucht;
      pl.randMarge = Math.min(randMarge ?? 0, lucht);
      for (const [i, [p, q]] of lijnen.entries()) if (!l) l = zoekBijLijn(pl, p, q, tekst, LETTER_OPENING, false, normalen[i]!, inEigen(deel), 0) ?? undefined;
    }
    pl.margeBezet = 0.6;
    l ??= zoek(v, lijnen, tekst, LETTER_OPENING, false, normalen, inEigen(deel), sneden)?.l;
    if (!l) {
      // geen vrije plek: naast het midden van de maatlijn, zoals 0.9.6
      const [p, q] = lijnen[0]!;
      const b = letterKader(0, 0, tekst, LETTER_OPENING).b;
      const ligt = Math.abs(q.x - p.x) >= Math.abs(q.y - p.y);
      const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      const kader = letterKader(ligt ? m.x : m.x + 0.6 + b / 2, ligt ? m.y - 1.3 : m.y, tekst, LETTER_OPENING);
      pl.bezet.push(kader);
      l = { kader, tekst, anker: m };
    }
    uit.push({ ...l, bron, soort, deel });
  };
  // korte maatlijnen eerst: die hebben de minste ruimte
  const lengte = ([p, q]: Stuk) => Math.hypot(q.x - p.x, q.y - p.y);
  for (const m of openingMaten(v).sort((x, y) => lengte(x.lijn) - lengte(y.lijn))) plaats(m.bron, m.soort, m.deel, m.tekst, [m.lijn]);
  for (const { k, tekst, omtrek } of teDoen) plaats("gat", "maat", k.label, tekst, zijden(kaderHoeken(omtrek)));
  pl.margeBezet = margeBezet;
  pl.randMarge = randMarge;
  // een snijmaat staat niet in het gat; in een uitsparing wel, als zij van het eigen deel is (zie `plaatsSnijmaten`)
  pl.vast.push(...v.openingen.gaten.filter((k) => k.soort === "gat" || k.soort === "kruis").map((k) => kaderVan(k.omtrek.map(v.P))));
  return uit;
}

/** G-27 (V937): een boog in de omtrek van een deel (velcoördinaten): zijn straal, zijn punten en het deel. */
export interface Boog {
  deel: AftekenDeel;
  straal: number;
  punten: Punt[];
}

/**
 * G-27, M7, H18.6 (0.9.7, stap G; V937): de bogen in de omtrek van de delen: zes of meer schuine stukjes achter elkaar (zoals `boogStukken`)
 * met hun punten op één cirkel. Een ovaal of een vrije vorm heeft geen straal en telt niet; een boog van een opening (OP5) heeft haar
 * maat al (`gaten`).
 */
export function bogenVan(a: Aftekening, gaten: readonly GatOpVel[]): Boog[] {
  return a.delen.flatMap((deel): Boog[] => {
    const s = deel.segmenten;
    const begin = s.findIndex((x) => !x.schuin);
    if (begin < 0) return [];
    const uit: Boog[] = [];
    let rij: Segment[] = [];
    const klaar = () => {
      const p = [...rij.map((x) => x.van), ...rij.slice(-1).map((x) => x.naar)];
      rij = [];
      if (p.length < 7) return;
      const [q0, q1, q2] = [p[0]!, p[Math.floor(p.length / 2)]!, p.at(-1)!];
      const d = 2 * (q0.x * (q1.y - q2.y) + q1.x * (q2.y - q0.y) + q2.x * (q0.y - q1.y));
      if (Math.abs(d) < 1e-9) return;
      const k = (q: Punt) => q.x ** 2 + q.y ** 2;
      const m = { x: (k(q0) * (q1.y - q2.y) + k(q1) * (q2.y - q0.y) + k(q2) * (q0.y - q1.y)) / d, y: (k(q0) * (q2.x - q1.x) + k(q1) * (q0.x - q2.x) + k(q2) * (q1.x - q0.x)) / d };
      const r = Math.hypot(q0.x - m.x, q0.y - m.y);
      if (p.some((q) => Math.abs(Math.hypot(q.x - m.x, q.y - m.y) - r) > 0.05)) return;
      const vak = kaderVan(p);
      if (gaten.some((g) => g.label === deel.label && overlappen(vak, kaderVan(g.omtrek)))) return;
      uit.push({ deel, straal: Math.round(r * 10) / 10, punten: p });
    };
    for (let i = 0; i < s.length; i++) {
      const x = s[(begin + i) % s.length]!;
      if (x.schuin) rij.push(x);
      else klaar();
    }
    klaar();
    return uit;
  });
}

/** G-27 (V937): "straal 25" in de mond van de boog, of ernaast; vóór de snijmaten, zodat geen maat van een ander deel in de boog komt. */
export function plaatsStralen(v: VrijVel, bogen: readonly Boog[], tekst: (straal: string) => string): Snijmaat[] {
  const { pl } = v;
  return bogen.map(({ punten, straal, deel }) => {
    const p = punten.map(v.P);
    const vak = kaderVan(p);
    const inhoud = tekst(v.getal(straal));
    const m = { x: p.reduce((s, q) => s + q.x, 0) / p.length, y: p.reduce((s, q) => s + q.y, 0) / p.length };
    const lijnen = [...pl.lijnen, ...zijdenVan(v)];
    const c = midden(vak);
    const plek = [0, 0.1, 0.2, 0.3, -0.1, -0.2].map((f) => ({ x: c.x + f * (m.x - c.x), y: c.y + f * (m.y - c.y) })).find((q) => {
      const k = letterKader(q.x, q.y, inhoud, MAAT_LETTER, true);
      return k.x >= vak.x && k.x + k.b <= vak.x + vak.b && k.y >= vak.y && k.y + k.h <= vak.y + vak.h && !lijnen.some(([a, b]) => lijnRaaktKader(a, b, k)) && !pl.bezet.some((x) => overlappen(k, x, 0.4)) && !pl.hindernissen?.some((x) => overlappen(k, x));
    });
    const i = Math.floor((p.length - 1) / 2);
    const lijn: Stuk = [p[i]!, p[i + 1]!];
    if (plek) {
      const kader = letterKader(plek.x, plek.y, inhoud, MAAT_LETTER, true);
      pl.bezet.push(kader);
      return { kader, tekst: inhoud, anker: plek, lijn, staand: false };
    }
    const anderen = v.a.delen.filter((d) => d !== deel).map((d) => d.contour.map(v.P));
    const n = dwarsOp(lijn);
    const l = zoek(v, [lijn, lijn], inhoud, MAAT_LETTER, true, [n, { x: -n.x, y: -n.y }], (k) => !anderen.some((x) => inVeelhoek(midden(k), x)), zijdenVan(v))?.l;
    if (l) return { ...l, lijn, staand: false };
    const kader = letterKader(m.x, m.y, inhoud, MAAT_LETTER, true);
    pl.bezet.push(kader);
    return { kader, tekst: inhoud, anker: m, lijn, staand: false };
  });
}

const kaderHoeken = (c: Punt[]): Punt[] => hoeken(kaderVan(c));
/** De snijlijnen van de delen (BK1: ook de losse sneden bij een opening), behalve die van `niet`. */
const zijdenVan = (v: VrijVel, niet?: AftekenDeel): Stuk[] => v.a.delen.filter((d) => d !== niet).flatMap((d) => [...zijden(d.contour.map(v.P)), ...sneeLijnen(v, d)]);
const sneeLijnen = (v: VrijVel, d: AftekenDeel): Stuk[] => (d.sneden ?? []).map((l) => [v.P(l.van), v.P(l.naar)]);

/**
 * V704 (O-096-86, O-093-16 b, PH-094-7; B5, V358, V436): stap 2, de naam van een deel. Hij ligt in zijn deel, 0,5 mm van
 * de snijlijn, niet op een maatlijn, een maat of een opening: in het midden, of de plek die daar het dichtst bij ligt;
 * liggend of 90° gedraaid; zo nodig met een kleinere letter (3,2 of 2,6). Past dat niet, dan staat hij naast het deel met
 * een lijntje (B5).
 */
export function plaatsNamen(v: VrijVel, overslaan: ReadonlySet<string>): VrijeNaam[] {
  const { pl, P } = v;
  const obstakels = openingLijnen(v);
  const kaders = [...pl.bezet];
  // V729: ook niet in een gat van een vel papier (V436)
  const gaten = [...v.openingen.gaten.map((k) => k.omtrek.map(P)), ...velGaten(v.a).map((k) => hoeken(k).map(P))];
  const uit = new Map<string, VrijeNaam>();
  const inDeel = (d: AftekenDeel, contour: Punt[], letters: readonly number[], vouwVrij = false): VrijeNaam | null => {
    const rand = [...zijden(contour), ...(d.sneden ?? []).map((l): Stuk => [P(l.van), P(l.naar)])];
    const bb = kaderVan(contour);
    // V730 (PH-092-7): eerst ook 1 mm van een vouwlijn en van de lijn "na drogen snijden"
    const lijnen = [...(vouwVrij ? vouwStukken(v, d) : []), ...obstakels.filter(([p, q]) => lijnRaaktKader(p, q, bb) || overlappen(kaderVan([p, q]), bb))];
    const vakken = kaders.filter((k) => overlappen(k, bb));
    const open = gaten.filter((c) => overlappen(kaderVan(c), bb));
    // 1 mm van een maatlijn (HT3 b); een kleine naam in een smalle rand 0,35
    const vrij = (k: Kader, lucht: number) =>
      k.b <= bb.b && k.h <= bb.h &&
      hoeken(ruimer(k, NAAM_RAND - 1e-6)).every((h) => inVeelhoek(h, contour)) &&
      !rand.some(([p, q]) => lijnRaaktKader(p, q, ruimer(k, NAAM_RAND - 1e-6))) &&
      !lijnen.some(([p, q]) => lijnRaaktKader(p, q, ruimer(k, lucht))) &&
      !vakken.some((b) => overlappen(k, b, 0.35)) &&
      !open.some((c) => inVeelhoek(midden(k), c) || c.some((p) => inVeelhoek(p, hoeken(k))));
    const m = P(binnenPunt(d.contour));
    const plekken = [m];
    // alleen zoeken als er in dit deel iets in de weg ligt, of als het deel geen rechthoek is
    if (lijnen.length || vakken.length || open.length || d.contour.length !== 4) {
      const stap = Math.max(1, Math.max(bb.b, bb.h) / 60);
      for (let x = bb.x + 1; x < bb.x + bb.b; x += stap) for (let y = bb.y + 1; y < bb.y + bb.h; y += stap) plekken.push({ x, y });
      // ook de middenlijnen van het deel
      for (let x = bb.x + 1; x < bb.x + bb.b; x += stap) plekken.push({ x, y: m.y });
      for (let y = bb.y + 1; y < bb.y + bb.h; y += stap) plekken.push({ x: m.x, y });
      // en de randen tussen een opening en de rand van het deel
      for (const c of open.map(kaderVan)) {
        const [x1, y1, bx, by] = [c.x + c.b, c.y + c.h, bb.x + bb.b, bb.y + bb.h];
        for (let x = bb.x + 1; x < bx; x += stap) plekken.push({ x, y: (bb.y + c.y) / 2 }, { x, y: (y1 + by) / 2 });
        for (let y = bb.y + 1; y < by; y += stap) plekken.push({ x: (bb.x + c.x) / 2, y }, { x: (x1 + bx) / 2, y });
      }
      const ver = (p: Punt) => Math.hypot(p.x - m.x, p.y - m.y);
      plekken.sort((p, q) => ver(p) - ver(q));
    }
    for (const letter of letters)
      for (const staand of [false, true])
        for (const p of plekken) {
          const k = letterKader(p.x, p.y, d.label, letter, true, staand);
          if (vrij(k, letter === 4 ? 1 : 0.35)) return { label: d.label, midden: p, kader: k, ...(staand ? { staand: true as const } : {}), ...(letter !== 4 ? { letter } : {}) };
        }
    return null;
  };
  const smal: { d: AftekenDeel; contour: Punt[] }[] = [];
  for (const d of v.a.delen) {
    if (overslaan.has(d.label)) continue;
    const contour = d.contour.map(P);
    const n = (d.vouwlijnen.length + d.naDrogenSnijden.length ? inDeel(d, contour, NAAM_LETTERS, true) : null) ?? inDeel(d, contour, NAAM_LETTERS);
    if (n) uit.set(d.label, n);
    else smal.push({ d, contour });
  }
  // een maat blijft 1 mm van een naam (HT3 b)
  (pl.hindernissen ??= []).push(...[...uit.values()].map((n) => ruimer(n.kader, NAAM_LUCHT)));
  for (const { d, contour } of smal) {
    const bb = kaderVan(contour);
    const staand = bb.h >= bb.b;
    // het lijntje begint in het karton: op de as van de strook, bij een van haar uiteinden, of (een plaat met een opening)
    // 1 mm binnen een van haar randen
    const [mx, my, x1, y1] = [bb.x + bb.b / 2, bb.y + bb.h / 2, bb.x + bb.b, bb.y + bb.h];
    const r = 1;
    const heeftGat = gaten.some((c) => overlappen(kaderVan(c), bb));
    const hart = P(binnenPunt(d.contour));
    // een deel dat geen rechthoek is: het punt van SM19 (ver van de rand); de as van de omhullende kan ernaast liggen
    const vorm = d.contour.length !== 4;
    const begin: { lijn: Stuk; n: Punt }[] = vorm ? [{ lijn: [hart, { x: hart.x, y: hart.y + 0.1 }], n: { x: 1, y: 0 } }, { lijn: [hart, { x: hart.x + 0.1, y: hart.y }], n: { x: 0, y: 1 } }] : [
      ...(heeftGat ? [] : [{ lijn: (staand ? [{ x: mx, y: bb.y }, { x: mx, y: y1 }] : [{ x: bb.x, y: my }, { x: x1, y: my }]) as Stuk, n: staand ? { x: 1, y: 0 } : { x: 0, y: 1 } }]),
      ...(heeftGat || !staand ? [{ lijn: (heeftGat ? [{ x: x1 - r, y: bb.y }, { x: x1 - r, y: y1 }] : [{ x: x1 - r, y: my }, { x: x1 - r / 2, y: my }]) as Stuk, n: { x: 1, y: 0 } }] : []),
      ...(heeftGat || staand ? [{ lijn: (heeftGat ? [{ x: bb.x, y: y1 - r }, { x: x1, y: y1 - r }] : [{ x: mx, y: y1 - r }, { x: mx, y: y1 - r / 2 }]) as Stuk, n: { x: 0, y: 1 } }] : []),
    ];
    // HS9, P10: niet over een ander deel
    const anderen = v.a.delen.filter((x) => x !== d).map((x) => kaderVan(x.contour.map(P)));
    // de plek van de breedte aan het vrije uiteinde van een strook (V705): daar liefst geen naam
    const breedte = d.contour.length !== 4 ? [] : d.segmenten.filter((sg) => !sg.opRand && !sg.schuin && sg.lengte < MAAT_GRENS - 1e-9).map((sg) => {
      const m = P({ x: (sg.van.x + sg.naar.x) / 2, y: (sg.van.y + sg.naar.y) / 2 });
      const k0 = letterKader(0, 0, v.getal(sg.lengte), MAAT_LETTER, true);
      const [nx, ny] = [sg.dy / sg.lengte, -sg.dx / sg.lengte];
      return letterKader(m.x + nx * (DIRECT + k0.b / 2), m.y + ny * (DIRECT + k0.h / 2), v.getal(sg.lengte), MAAT_LETTER, true);
    });
    const mag = (k: Kader) => !anderen.some((x) => overlappen(k, x));
    const magVrij = (k: Kader) => mag(k) && !breedte.some((x) => overlappen(k, x, 1));
    const ruim = pl.grens;
    const naast = (kruis: boolean): GeplaatstLabel | null => {
      pl.nietKruisen = kruis ? undefined : [...pl.leiders, ...zijdenVan(v, d)];
      let l: GeplaatstLabel | null = null;
      // een kort lijntje eerst
      for (const straal of kruis ? [120] : [KORT, DICHTBIJ])
        for (const mg of breedte.length ? [magVrij, mag] : [mag])
          for (const grens of [v.vel, ruim, v.buiten]) {
            pl.grens = grens;
            for (const { lijn, n } of begin) l ??= zoekBijLijn(pl, lijn[0], lijn[1], d.label, 4, true, n, mg, straal);
          }
      pl.grens = ruim;
      delete pl.nietKruisen;
      return l;
    };
    const buiten = (l: GeplaatstLabel): VrijeNaam => ({ label: d.label, midden: midden(l.kader), kader: l.kader, leider: l.leider ?? { van: l.anker, naar: dichtstePunt(l.kader, l.anker) } });
    // naast het deel; anders klein in het deel (nooit kleiner dan 1,5; V607: 1,2); anders met een lijntje door een ander deel
    const ernaast = naast(false);
    const klein = ernaast ? null : inDeel(d, contour, NAAM_KLEIN);
    const verder = ernaast || klein ? null : naast(true);
    const over = ernaast ?? verder;
    const n: VrijeNaam = over ? buiten(over) : (klein ?? { label: d.label, midden: hart, kader: letterKader(hart.x, hart.y, d.label, 4, true) });
    uit.set(d.label, n);
    pl.hindernissen!.push(ruimer(n.kader, NAAM_LUCHT));
  }
  return v.a.delen.flatMap((d) => (uit.has(d.label) ? [uit.get(d.label)!] : []));
}

/** V729: een gat in een vel papier of vouwkarton (een gesloten omtrek van losse sneden): de omhullende rechthoek. */
export interface VelGat extends Kader {
  deel: string;
}

/** De gaten van een vel: sneden die samen een gesloten omtrek vormen (geen inkeping van 45°, BK1). */
export function velGaten(a: Pick<Aftekening, "delen">): VelGat[] {
  const uit: VelGat[] = [];
  const s = (p: Punt) => `${Math.round(p.x * 1e3)},${Math.round(p.y * 1e3)}`;
  for (const d of a.delen) {
    const over = new Set(d.sneden ?? []);
    while (over.size) {
      const [eerste] = over;
      over.delete(eerste!);
      const keten = [eerste!.van, eerste!.naar];
      for (let verder = true; verder && s(keten[0]!) !== s(keten.at(-1)!); ) {
        const eind = s(keten.at(-1)!);
        const l = [...over].find((x) => s(x.van) === eind || s(x.naar) === eind);
        verder = !!l;
        if (!l) break;
        over.delete(l);
        keten.push(s(l.van) === eind ? l.naar : l.van);
      }
      if (keten.length > 3 && s(keten[0]!) === s(keten.at(-1)!)) uit.push({ ...kaderVan(keten), deel: d.label });
    }
  }
  return uit;
}

/**
 * V729 (PH-092 (vel), O-096-96 h, O-096-90; H5, H6 R1): de linialen van een vel. Ligt er één deel op het vel (het vel zonder
 * velmaat), dan staan ook zijn breedte en hoogte op de linialen als het deel tot de velrand loopt: zonder die twee getallen
 * had een effen rechthoek geen enkele maat in de tekening. Een gat in het vel heeft zijn vier randen op de linialen.
 */
export function linialenVrij(a: Aftekening): Aftekening {
  const [x, y] = [[...a.xLiniaal], [...a.yLiniaal]];
  const bij = (lijst: number[], w: number) => {
    // (de omtrek van een ovaal is een veelhoek: een rand op minder dan 0,05 van een waarde is die waarde)
    if (w > 1e-6 && !lijst.some((v) => Math.abs(v - w) < 0.05)) lijst.push(Math.round(w * 1e6) / 1e6);
  };
  const [d] = a.delen;
  if (a.delen.length === 1 && d) {
    bij(x, Math.max(...d.contour.map((p) => p.x)));
    bij(y, Math.max(...d.contour.map((p) => p.y)));
  }
  for (const k of velGaten(a)) {
    bij(x, k.x);
    bij(x, k.x + k.b);
    bij(y, k.y);
    bij(y, k.y + k.h);
  }
  const orde = (p: number, q: number) => p - q;
  return { ...a, xLiniaal: x.sort(orde), yLiniaal: y.sort(orde) };
}

/** V730 (PH-092-12): de vouwlijnen van een deel zonder het stuk waar de lijn "na drogen snijden" op ligt. */
export function vouwlijnenVrij(d: Pick<AftekenDeel, "vouwlijnen" | "naDrogenSnijden">): { van: Punt; naar: Punt }[] {
  return d.vouwlijnen.flatMap((l) => {
    const lengte = Math.hypot(l.naar.x - l.van.x, l.naar.y - l.van.y);
    if (lengte < 1e-6) return [];
    const u = { x: (l.naar.x - l.van.x) / lengte, y: (l.naar.y - l.van.y) / lengte };
    const langs = (p: Punt) => (p.x - l.van.x) * u.x + (p.y - l.van.y) * u.y;
    const naast = (p: Punt) => Math.abs((p.x - l.van.x) * u.y - (p.y - l.van.y) * u.x);
    let over: [number, number][] = [[0, lengte]];
    for (const n of d.naDrogenSnijden) {
      if (naast(n.van) > 1e-3 || naast(n.naar) > 1e-3) continue;
      const [p, q] = [langs(n.van), langs(n.naar)].sort((a, b) => a - b) as [number, number];
      over = over.flatMap(([a, b]): [number, number][] => [[a, Math.min(b, p)], [Math.max(a, q), b]]).filter(([a, b]) => b - a > 1e-3);
    }
    const op = (t: number): Punt => ({ x: l.van.x + u.x * t, y: l.van.y + u.y * t });
    return over.map(([p, q]) => (p === 0 && q === lengte ? l : { van: op(p), naar: op(q) }));
  });
}

/** De vouwlijnen en de lijnen "na drogen snijden" van een deel (paginacoördinaten). */
const vouwStukken = (v: VrijVel, d: AftekenDeel): Stuk[] => [...d.vouwlijnen, ...d.naDrogenSnijden].map((l) => [v.P(l.van), v.P(l.naar)]);

/** Een lengte op het vel: de sneden met deze lengte in één deel (de overkant), en wie dezelfde snee deelt. */
interface Lengte {
  tekst: string;
  lengte: number;
  sneden: Segment[];
}

/** Een lengte op haar plaats; `staand`: 90° gedraaid langs een staande snijlijn (A13). */
export type Snijmaat = GeplaatstLabel & { lijn: Stuk; staand: boolean };

const n6 = (x: number) => String(Math.round(x * 1e6) / 1e6 + 0);
/** Dezelfde snee (in welke richting ook). */
const sneeSleutel = (sg: Segment): string => [`${n6(sg.van.x)},${n6(sg.van.y)}`, `${n6(sg.naar.x)},${n6(sg.naar.y)}`].sort().join("|");
/** Een rechte snijlijn: haar richting, de lijn waar zij op ligt en haar begin en eind op die lijn. */
const recht = (sg: Pick<Segment, "van" | "naar" | "dx" | "dy">) => {
  const x = Math.abs(sg.dx) > Math.abs(sg.dy);
  const [p, q] = x ? [sg.van.x, sg.naar.x] : [sg.van.y, sg.naar.y];
  return { as: x ? "x" : "y", op: x ? sg.van.y : sg.van.x, van: Math.min(p, q), tot: Math.max(p, q) };
};
const bijna = (p: number, q: number) => Math.abs(p - q) < 1e-6;
/**
 * Geven twee snijlijnen van één deel dezelfde lengte? De overkant (hetzelfde begin en eind), twee stukken van dezelfde rand
 * (links en rechts van een uitsparing), en schuine sneden met dezelfde twee maten (de hoeken).
 */
function zelfdeLengte(p: Segment, q: Segment): boolean {
  if (p.schuin || q.schuin) return p.schuin && q.schuin && bijna(Math.abs(p.dx), Math.abs(q.dx)) && bijna(Math.abs(p.dy), Math.abs(q.dy));
  const [a, b] = [recht(p), recht(q)];
  if (a.as !== b.as) return false;
  return (bijna(a.van, b.van) && bijna(a.tot, b.tot)) || (bijna(a.op, b.op) && bijna(p.lengte, q.lengte));
}

/**
 * V705 (O-096-86, O-096-96 g, PH-5; H6 R4, HT6 b): stap 4, de lengten van de snijlijnen. Een lengte staat één keer: niet
 * nog eens aan de overkant van het deel, niet nog eens bij de buur die precies dezelfde snee heeft, en niet nog eens als de
 * maatlijn van een opening haar al geeft. Een strook (een rechthoek met één zijde korter dan 20 mm) krijgt ook haar breedte.
 */
export function plaatsSnijmaten(v: VrijVel, opSchuineSnee: (sg: Segment) => boolean, bogen: readonly Boog[] = []): Snijmaat[] {
  const { a, P, getal: g } = v;
  const uit: Snijmaat[] = [];
  const klaar = new Set<Lengte>();
  // de maatlijnen van de openingen geven hun lengte al (velcoördinaten)
  const gegeven: { deel: string; sg: Segment }[] = [];
  for (const k of v.openingen.gaten)
    for (const l of [k.maatLinks, k.maatOnder]) {
      const [dx, dy] = [l.naar.x - l.van.x, l.naar.y - l.van.y];
      if (Math.hypot(dx, dy) > 1e-6) gegeven.push({ deel: k.label, sg: { ...l, dx, dy, lengte: Math.hypot(dx, dy), schuin: false, opRand: false } });
    }
  // V729 (O-096-90): op een vel met één deel geeft de liniaal de lengte van een snijlijn vanaf de velrand al
  if (a.delen.length === 1)
    for (const as of ["x", "y"] as const)
      for (const w of as === "x" ? a.xLiniaal : a.yLiniaal)
        for (const sg of a.delen[0]!.segmenten) {
          const [p, q] = [sg.van[as], sg.naar[as]].sort((x, y) => x - y) as [number, number];
          if (!sg.schuin && bijna(p, 0) && bijna(q, w)) gegeven.push({ deel: a.delen[0]!.label, sg });
        }
  const strook = (d: AftekenDeel) => d.segmenten.length === 4 && d.segmenten.every((sg) => !sg.schuin) && Math.max(d.breedte, d.hoogte) >= MAAT_GRENS - 1e-9;
  const lengten: { d: AftekenDeel; l: Lengte }[] = [];
  const vanSnee = new Map<string, { d: AftekenDeel; l: Lengte }[]>();
  for (const d of a.delen) {
    const eigen: Lengte[] = [];
    const kort = strook(d);
    for (const sg of d.segmenten) {
      // H6, R4: een lange snijlijn; V705: of de korte zijde van een strook
      if (sg.opRand || !(sg.lengte >= MAAT_GRENS - 1e-9 || (kort && sg.lengte > 1e-6))) continue;
      let l = eigen.find((x) => x.sneden.some((y) => zelfdeLengte(sg, y)));
      if (!l) eigen.push((l = { tekst: sg.schuin ? `${g(Math.abs(sg.dx))} × ${g(Math.abs(sg.dy))}` : g(sg.lengte), lengte: sg.lengte, sneden: [] }));
      l.sneden.push(sg);
      if (gegeven.some((x) => x.deel === d.label && zelfdeLengte(x.sg, sg))) klaar.add(l);
      const s = sneeSleutel(sg);
      vanSnee.set(s, [...(vanSnee.get(s) ?? []), { d, l }]);
    }
    lengten.push(...eigen.map((l) => ({ d, l })));
  }
  /** De breedte van een gelijke strook die een hele lange snee met deze strook deelt. */
  const evenBreed = (d: AftekenDeel, l: Lengte): Lengte[] =>
    d.segmenten
      .filter((sg) => sg.lengte > l.lengte)
      .flatMap((sg) => vanSnee.get(sneeSleutel(sg)) ?? [])
      .filter((x) => x.d !== d)
      .flatMap((x) => lengten.filter((y) => y.d === x.d && bijna(y.l.lengte, l.lengte)).map((y) => y.l));
  const contouren = a.delen.map((d) => ({ d, c: d.contour.map(P) }));
  const sneden = zijdenVan(v);
  // korte lijnen eerst: die hebben de minste ruimte (H6)
  for (const { d, l } of lengten.sort((x, y) => x.l.lengte - y.l.lengte)) {
    if (klaar.has(l)) continue;
    const buren = (sg: Segment) => vanSnee.get(sneeSleutel(sg))!.filter((x) => x.d !== d);
    const nog = (sg: Segment) => buren(sg).filter((x) => !klaar.has(x.l));
    const aanBuur = (sg: Segment) => a.delen.some((x) => x !== d && deeltSnee(sg, x));
    // eerst een snee die twee delen tegelijk hun maat geeft, dan een vrije kant van het deel
    const rang = (sg: Segment) => (opSchuineSnee(sg) ? 0 : nog(sg).length ? 1 : aanBuur(sg) ? 3 : 2);
    const keuze = [...l.sneden].sort((x, y) => rang(x) - rang(y));
    const lijnen = keuze.map((sg): Stuk => [P(sg.van), P(sg.naar)]);
    // HT6 b: aan een snijlijn tussen twee delen aan de kant van het eigen deel; anders aan de buitenkant
    const normalen = keuze.map((sg) => {
      const buiten = { x: sg.dy / sg.lengte, y: -sg.dx / sg.lengte };
      return aanBuur(sg) ? { x: -buiten.x, y: -buiten.y } : buiten;
    });
    // een maat staat nooit in een ander deel, behalve in dat van de buur met precies deze snee
    const samen = new Set(keuze.flatMap((sg) => buren(sg).map((x) => x.d)));
    const anderen = contouren.filter((x) => x.d !== d && !samen.has(x.d));
    // (G-27, V937: ook niet in de boog van een ander deel: 115,5 van KA1 las als de breedte van de boog van KU2)
    const vreemd = [...v.openingen.gaten.filter((k) => k.label !== d.label).map((k) => k.omtrek), ...bogen.filter((x) => x.deel !== d).map((x) => x.punten)].map((c) => kaderVan(c.map(P)));
    const mag = (k: Kader) => !anderen.some((x) => inVeelhoek(midden(k), x.c)) && !vreemd.some((x) => overlappen(k, x));
    // 90° gedraaid alleen bij een lange staande lijn
    const draai = l.lengte >= MAAT_GRENS - 1e-9;
    // V730: eerst vrij van de vouwlijnen; is er zo geen plek, dan zoals V705
    const [vouw, lijnen0] = [a.delen.flatMap((x) => vouwStukken(v, x)), v.pl.lijnen];
    let gevonden: ReturnType<typeof zoek> = null;
    if (vouw.length) {
      v.pl.lijnen = [...lijnen0, ...vouw];
      gevonden = zoek(v, lijnen, l.tekst, MAAT_LETTER, true, normalen, mag, sneden, draai);
      v.pl.lijnen = lijnen0;
    }
    gevonden ??= zoek(v, lijnen, l.tekst, MAAT_LETTER, true, normalen, mag, sneden, draai, "direct");
    if (!gevonden && !draai && keuze[0] && evenBreed(d, l).some((x) => klaar.has(x))) {
      // PH-5: gelijke stroken tegen elkaar: hun breedte staat al bij de buur
      klaar.add(l);
      continue;
    }
    gevonden ??= strook(d) && draai ? opAs(v, d, l) : null;
    gevonden ??= zoek(v, lijnen, l.tekst, MAAT_LETTER, true, normalen, mag, sneden, draai, "verder");
    const i = gevonden?.i ?? 0;
    let label = gevonden?.l;
    if (!label) {
      // geen vrije plek (H6: de maat staat er altijd): naast de lijn
      const [p, q] = lijnen[0]!;
      const n = normalen[0]!;
      const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      const k0 = letterKader(0, 0, l.tekst, MAAT_LETTER, true);
      const af = 0.9 + Math.abs(n.x) * (k0.b / 2) + Math.abs(n.y) * (k0.h / 2);
      label = { kader: letterKader(m.x + n.x * af, m.y + n.y * af, l.tekst, MAAT_LETTER, true), tekst: l.tekst, anker: m };
      v.pl.bezet.push(label.kader);
    }
    uit.push({ ...label, lijn: lijnen[i]!, staand: !!gevonden?.staand });
    klaar.add(l);
    for (const x of buren(keuze[i]!)) klaar.add(x.l);
  }
  return uit;
}

/** Een smalle strook zonder plaats naast haar snijlijn: de lengte op de as van de strook, tussen de twee lange sneden. */
function opAs(v: VrijVel, d: AftekenDeel, l: Lengte): { l: GeplaatstLabel; i: number; staand: boolean } | null {
  const { pl } = v;
  const bb = kaderVan(d.contour.map(v.P));
  const staand = bb.h > bb.b;
  // past het getal naast de snijlijn, dan hoort het daar (met een lijntje); alleen in een strook die daar te smal voor is
  if (Math.min(bb.b, bb.h) > MAAT_LETTER * 1.05 + 2 * DIRECT) return null;
  if (l.sneden[0]!.schuin || (Math.abs(l.sneden[0]!.dx) > Math.abs(l.sneden[0]!.dy)) === staand) return null;
  for (const t of [0.5, 0.35, 0.65, 0.2, 0.8]) {
    const k = letterKader(staand ? bb.x + bb.b / 2 : bb.x + bb.b * t, staand ? bb.y + bb.h * t : bb.y + bb.h / 2, l.tekst, MAAT_LETTER, true, staand);
    if (k.x < bb.x || k.y < bb.y || k.x + k.b > bb.x + bb.b || k.y + k.h > bb.y + bb.h) continue;
    if (pl.lijnen.some(([p, q]) => lijnRaaktKader(p, q, k)) || pl.leiders.some(([p, q]) => lijnRaaktKader(p, q, k)) || pl.bezet.some((x) => overlappen(k, x, pl.margeBezet ?? pl.marge)) || pl.hindernissen?.some((x) => overlappen(k, x, pl.marge))) continue;
    pl.bezet.push(k);
    return { l: { kader: k, tekst: l.tekst, anker: midden(k) }, i: 0, staand };
  }
  return null;
}

/** De letter van een snijmaat (H6), zoals in `aftekentekening.ts`. */
export const MAAT_LETTER = 2.2;

/** Ligt een ander deel met een snijlijn op dezelfde lijn, met overlap (HT6 b)? */
function deeltSnee(sg: Segment, d: AftekenDeel): boolean {
  const l = sg.lengte;
  const langs = (q: Punt) => ((q.x - sg.van.x) * sg.dx + (q.y - sg.van.y) * sg.dy) / l;
  const dwars = (q: Punt) => Math.abs((q.x - sg.van.x) * sg.dy - (q.y - sg.van.y) * sg.dx) / l;
  return d.segmenten.some((x) => dwars(x.van) < 1e-6 && dwars(x.naar) < 1e-6 && Math.min(Math.max(langs(x.van), langs(x.naar)), l) - Math.max(Math.min(langs(x.van), langs(x.naar)), 0) > 1e-6);
}

/**
 * V708 (O-096-84): hoe breed een lang vel getekend wordt: tot 10 mm voorbij het laatste deel, als de tekening daardoor
 * ten minste 1,25 × zo groot wordt; nooit groter dan 1:1. Anders het hele vel (null).
 */
export function afbreekBreedte(a: Aftekening, vlak: Kader): number | null {
  const tot = Math.max(0, ...a.delen.map((d) => d.x + d.breedte)) + AFBREEK_RAND;
  if (!a.delen.length || tot >= a.vel.breedte) return null;
  const heel = Math.min(vlak.b / a.vel.breedte, vlak.h / a.vel.hoogte);
  // kort genoeg voor 1:1: dan zo veel vel als er op 1:1 past
  const breedte = Math.min(a.vel.breedte, Math.max(tot, vlak.b / Math.min(1, vlak.h / a.vel.hoogte)));
  const deel = Math.min(1, vlak.b / breedte, vlak.h / a.vel.hoogte);
  return deel >= AFBREEK_WINST * heel ? breedte : null;
}
