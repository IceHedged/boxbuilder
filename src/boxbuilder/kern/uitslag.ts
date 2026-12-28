// Uitslagen voor de buitenbekleding: kruis en band + 2 stroken (H2, H3).
// Zuivere functies, geen DOM. Alle maten in mm.
// Coördinaten: x naar rechts, y naar beneden, oorsprong linksboven van de omhullende rechthoek
// (H5: aftekenen vanaf linker- en bovenrand).
import type { Maten } from "./maten";

export interface Punt {
  x: number;
  y: number;
}

export interface Lijn {
  van: Punt;
  naar: Punt;
}

/** Verticale rib van bak of deksel. "Voor" en "achter" zijn de lange wanden (B, G). */
export type Naad = "achter-links" | "achter-rechts" | "voor-rechts" | "voor-links";
export const NADEN: readonly Naad[] = ["achter-links", "achter-rechts", "voor-rechts", "voor-links"];

export interface Flap {
  /** H3: de verticale naad waar deze zijflap onder ligt. */
  naad: Naad;
  vorm: Punt[];
}

/** Laag van 0.1, of (vanaf 0.3, H15) de id van een bekledingsvlak. */
export type Laag = "buiten-bak" | "buiten-deksel" | "binnen-deksel" | "kraag" | "binnenbodem" | "karton" | (string & {});
export type Methode = "kruis" | "band" | "rechthoek" | "strook" | "stuk" | "kast";
export type DeelNaam = "kruis" | "band" | "S1" | "S2" | "D" | "E" | "binnenbodem" | "strook" | "bodem" | "wandB" | "wandC" | "linnen" | "plaat" | (string & {});

export interface Uitslagdeel {
  /** V884 (0.9.7, stap F): het vel heeft een verstek op de deellijn (de klep van de Kubus); al zijn omslagen gaan in één ronde om. */
  verstek?: true;
  /** V885 (0.9.7, stap F): het vel van een steun heeft aan dit eind geen flap (de opening van een lade). */
  zonderFlap?: "begin" | "eind" | "beide";
  /** V1005, V1007 (0.9.7, STOP 3): per eind de helft van het vel van een schot of magneetvlak zonder flap (0 = y boven de bovenrand, 1 = eronder). */
  openFlap?: import("./bekleding/vormen").OpenFlappen;
  /** V1007 (0.9.7, STOP 3; KP4): de flappen van dit vel gaan om de kopse kant (een scharniersteun staat met zijn rug tegen de wand). */
  kopseFlap?: true;
  /** V883 (0.9.7, stap F): stuk per stuk: het stuk op C is langer dan dat op B, en heet dan "Lange wand" (`velnaam.ts`). */
  wandOmgekeerd?: true;
  naam: DeelNaam;
  laag: Laag;
  methode: Methode;
  breedte: number;
  hoogte: number;
  /** Snijlijn: gesloten veelhoek, met de klok mee. */
  contour: Punt[];
  /** H6, R2, R3: alleen de eerste omslagvouw; lijnen in elkaars verlengde zijn één lijn. */
  vouwlijnen: Lijn[];
  /**
   * H6, R2: de vouw t verder (binnenkant van de bovenrand). Niet op de potloodtekening: het papier vouwt
   * zelf om de rand van het karton. Alleen de uitslagweergave in de app toont hem.
   */
  hulpvouwen: Lijn[];
  /** H3: rand met overmaat; deze lijn is de plaats waar na drogen gelijk gesneden wordt. */
  naDrogenSnijden: Lijn[];
  flappen: Flap[];
  /** H5, A11: looprichting evenwijdig aan de verticale ribben; null als het niet uitmaakt. */
  looprichting: "x" | "y" | null;
  /** H15.3, BK1: losse sneden binnen de contour (inkeping 45° bij de hoeken van een opening). */
  sneden?: Lijn[];
  /** V996 (0.9.7, stap H; H18.4): bij een knip waar de omslag van richting wisselt: van het eind van de knip tot de vouwlijn. Niet op de tekening. */
  overgangen?: Lijn[];
  /**
   * H30, OP6 (stap I): de randen van een gat in het vel. Ze staan ook in `vouwlijnen` (de tekening); bij het plakken ligt
   * het vel over het gat, dus de vouwstanden (vouwreeks, panelen) delen het vel er niet mee op.
   */
  gatRanden?: Lijn[];
  /** HS5, V99 (bouwplan 0.8.7): de wanden met een inkeping voor een volle opening (BK1); de naad ligt dan achter-links. */
  volleOpening?: ("achter" | "voor" | "links" | "rechts")[];
  /** LK1, BK1 (0.9.5): de strook om drie wanden: de kant van de wand die ontbreekt (de opening van een LK-groep). */
  drieWanden?: "achter" | "voor" | "links" | "rechts";
  /** PH-095-3 (0.9.7, V677): de wanden van de strook rondom van links naar rechts, als de naad niet achter-links ligt. */
  wandVolgorde?: ("achter" | "rechts" | "voor" | "links")[];
  /** O-096-52 (0.9.7, V675): het bodemvel met een omslag om de rand van bodem A: de kant van de wand die ontbreekt. */
  omslagOmRand?: "achter" | "voor" | "links" | "rechts";
  /** O-096-50 (0.9.7, V679): het binnenkruis van een lage lade met een lusje: deze arm is langer en hoort op de voorwand. */
  lusjeArm?: "voor";
  /** LO1, V597 (0.9.6; N54): een stuk van de strook, geknipt op de hoek met het linnen scharnier: de hoek waar het stopt. */
  scharnierRand?: "achter-links" | "achter-rechts";
  /** LO1, V597: de wanden waar dit stuk op komt, van links naar rechts op het vel (voor de plaats in de handleiding). */
  scharnierWanden?: ("achter" | "rechts" | "voor" | "links")[];
  /** H18.5, N50: een punt in het basispaneel, als dat niet het grootste paneel is (de bodem van een kruis met een klep). */
  basis?: Punt;
}

export interface Bekledingsuitslag {
  laag: Laag;
  /** Buitenmaat van het beklede deel: Lo × Wo × Ho. */
  Lo: number;
  Wo: number;
  Ho: number;
  o: number;
  f: number;
  kruis: Uitslagdeel;
  /** Band, S1, S2. */
  band: Uitslagdeel[];
}

export type UitslagMelding =
  | { code: "o-onder-minimum"; laag: Laag; o: number; minimum: number }
  | { code: "f-onder-minimum"; f: number; minimum: number }
  | { code: "naad-zonder-flap"; laag: Laag; methode: Methode; naad: Naad; flappen: number };

export interface Uitslagen {
  buitenBak: Bekledingsuitslag;
  buitenDeksel: Bekledingsuitslag;
  /** H4: binnenbekleding deksel (kruis zonder omslag). */
  binnenDeksel: Uitslagdeel;
  meldingen: UitslagMelding[];
}

// H1, H3: minimum omslag 8, minimum zijflap 3.
export const O_MINIMUM = 8;
export const F_MINIMUM = 3;
// H3: "na drogen gelijk snijden" krijgt 1–2 mm overmaat; de app neemt 2 (zoals B7).
export const OVERMAAT = 2;
// H3: zijflap stopt 1 mm onder de omslagvouw.
export const FLAP_ONDER_OMSLAG = 1;

const schoon = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

export type UV = [number, number];

export interface Maat {
  Ho: number;
  t: number;
  o: number;
  f: number;
  /** false: geen omslag over een rand (binnenbekleding); de arm eindigt op hoogte Ho. */
  omslag?: boolean;
}

// H4: binnenbekleding deksel valt 2 mm over de omslagrand.
export const OVERLAP_BINNEN = 2;

/** H3, H4: omslag in het deksel = de helft van de binnenhoogte (hd − t) / 2. */
export function omslagDeksel(maten: Maten): number {
  return maten.binnenhoogteDeksel / 2;
}

/**
 * Zijprofiel van een arm of strook aan de kant u = 0, van de middenrib (v = 0) naar buiten.
 * u > 0 is de arm in, u < 0 is naar buiten (flap).
 */
export function zijprofiel(m: Maat, flap: boolean, overmaat: number): UV[] {
  const { Ho, t, o } = m;
  const A = Ho + t + o;
  const p: UV[] = [];
  if (overmaat > 0) p.push([0, -overmaat]);
  p.push([0, 0]);
  if (flap) {
    const fe = flapbreedte(m);
    const eind = Ho - FLAP_ONDER_OMSLAG;
    // H2, H3: flap eindigt 45° schuin naar het hoekpunt van bodem/bovenkant.
    p.push([-fe, fe]);
    // H3: flap stopt 1 mm onder de omslagvouw (alleen in de wandzone).
    p.push([-fe, eind], [0, eind]);
  }
  if (m.omslag === false) {
    // H4: binnenbekleding zonder omslag; de arm eindigt recht op hoogte Ho.
    p.push([0, Ho]);
    return p;
  }
  // H3: V-inkeping bij de omslag (binnenhoek): punt op de vouwlijn,
  // t breed op t boven de vouw, dan recht naar de rand.
  p.push([0, Ho], [t, Ho + t], [t, A]);
  return p;
}

/** Zijflap breedte f, maar nooit langer dan de wandzone toelaat (45° en 1 mm onder de omslag). */
export function flapbreedte(m: Maat): number {
  return Math.min(m.f, m.Ho - FLAP_ONDER_OMSLAG);
}

export function flapvorm(m: Maat): UV[] {
  const fe = flapbreedte(m);
  const eind = m.Ho - FLAP_ONDER_OMSLAG;
  return [
    [0, 0],
    [-fe, fe],
    [-fe, eind],
    [0, eind],
  ];
}

/** Arm of strook met breedte w; zijkant 0 en zijkant w, elk met of zonder flap. */
export interface Arm {
  oorsprong: Punt;
  eu: Punt;
  ev: Punt;
  w: number;
  flapLinks?: Naad;
  flapRechts?: Naad;
}

export function naarXY(arm: Arm, [u, v]: UV): Punt {
  return {
    x: arm.oorsprong.x + u * arm.eu.x + v * arm.ev.x,
    y: arm.oorsprong.y + u * arm.eu.y + v * arm.ev.y,
  };
}

export const spiegel = (w: number, p: UV[]): UV[] => p.map(([u, v]) => [w - u, v] as UV);

/** Omtrek van een arm, van hoekpunt (u = 0, v = 0) naar buiten en terug naar (u = w, v = 0). */
export function armOmtrek(arm: Arm, m: Maat, overmaat = 0): Punt[] {
  const links = zijprofiel(m, arm.flapLinks !== undefined, overmaat);
  const rechts = spiegel(arm.w, zijprofiel(m, arm.flapRechts !== undefined, overmaat)).reverse();
  return [...links, ...rechts].map((p) => naarXY(arm, p));
}

export function armVouwen(arm: Arm, m: Maat): Lijn[] {
  const { Ho } = m;
  const lijn = (a: UV, b: UV): Lijn => ({ van: naarXY(arm, a), naar: naarXY(arm, b) });
  // H2: bovenrib (begin omslag). H6, R2: alleen deze eerste omslagvouw.
  const vouwen = m.omslag === false ? [] : [lijn([0, Ho], [arm.w, Ho])];
  const eind = Ho - FLAP_ONDER_OMSLAG;
  // H6, R3: de flapvouw ligt in het verlengde van de bodemrib; voegSamen maakt er één lijn van.
  if (arm.flapLinks) vouwen.push(lijn([0, 0], [0, eind]));
  if (arm.flapRechts) vouwen.push(lijn([arm.w, 0], [arm.w, eind]));
  return vouwen;
}

/** H2: binnenvouw na de dikte t. H6, R2: alleen in de uitslagweergave. */
export function armHulpvouwen(arm: Arm, m: Maat): Lijn[] {
  if (m.omslag === false) return [];
  const { Ho, t } = m;
  return [{ van: naarXY(arm, [t, Ho + t]), naar: naarXY(arm, [arm.w - t, Ho + t]) }];
}

export function armFlappen(arm: Arm, m: Maat): Flap[] {
  const flappen: Flap[] = [];
  if (arm.flapLinks) flappen.push({ naad: arm.flapLinks, vorm: flapvorm(m).map((p) => naarXY(arm, p)) });
  if (arm.flapRechts) {
    flappen.push({
      naad: arm.flapRechts,
      vorm: spiegel(arm.w, flapvorm(m)).map((p) => naarXY(arm, p)),
    });
  }
  return flappen;
}

export function zonderDubbel(punten: Punt[]): Punt[] {
  const uit: Punt[] = [];
  for (const p of punten) {
    const vorige = uit[uit.length - 1];
    if (!vorige || Math.abs(vorige.x - p.x) > 1e-9 || Math.abs(vorige.y - p.y) > 1e-9) uit.push(p);
  }
  const eerste = uit[0];
  const laatste = uit[uit.length - 1];
  if (eerste && laatste && uit.length > 1 && Math.abs(eerste.x - laatste.x) < 1e-9 && Math.abs(eerste.y - laatste.y) < 1e-9) {
    uit.pop();
  }
  return uit;
}

const kruisproduct = (a: Punt, b: Punt) => a.x * b.y - a.y * b.x;
const verschil = (a: Punt, b: Punt): Punt => ({ x: b.x - a.x, y: b.y - a.y });

/** H6, R3 (snee met snee): een hoekpunt midden op een rechte snijlijn vervalt. */
function zonderTussenpunten(punten: Punt[]): Punt[] {
  let uit = punten;
  let veranderd = true;
  while (veranderd && uit.length > 3) {
    veranderd = false;
    for (let i = 0; i < uit.length; i++) {
      const a = uit[(i + uit.length - 1) % uit.length]!;
      const p = uit[i]!;
      const b = uit[(i + 1) % uit.length]!;
      const u = verschil(a, p);
      const v = verschil(p, b);
      if (Math.abs(kruisproduct(u, v)) < 1e-9 && u.x * v.x + u.y * v.y > 0) {
        uit = uit.filter((_, j) => j !== i);
        veranderd = true;
        break;
      }
    }
  }
  return uit;
}

/**
 * H6, R3: lijnen in elkaars verlengde die elkaar raken of overlappen, zijn één lijn
 * (vouw met vouw; bijvoorbeeld bodemrib en flapvouw samen van omslag tot omslag).
 */
export function voegSamen(lijnen: Lijn[]): Lijn[] {
  const uit = lijnen.map((l) => ({ van: { ...l.van }, naar: { ...l.naar } }));
  let veranderd = true;
  while (veranderd) {
    veranderd = false;
    zoek: for (let i = 0; i < uit.length; i++) {
      for (let j = i + 1; j < uit.length; j++) {
        const a = uit[i]!;
        const b = uit[j]!;
        const r = verschil(a.van, a.naar);
        const lengte = Math.hypot(r.x, r.y);
        if (lengte < 1e-9) continue;
        // op dezelfde rechte?
        if (Math.abs(kruisproduct(r, verschil(a.van, b.van))) / lengte > 1e-6) continue;
        if (Math.abs(kruisproduct(r, verschil(a.van, b.naar))) / lengte > 1e-6) continue;
        // plaats langs de lijn: 0 = a.van, lengte = a.naar
        const t = (p: Punt) => ((p.x - a.van.x) * r.x + (p.y - a.van.y) * r.y) / lengte;
        const punten = [
          { t: 0, p: a.van },
          { t: lengte, p: a.naar },
          { t: t(b.van), p: b.van },
          { t: t(b.naar), p: b.naar },
        ].sort((x, y) => x.t - y.t);
        const bMin = Math.min(t(b.van), t(b.naar));
        const bMax = Math.max(t(b.van), t(b.naar));
        if (bMin > lengte + 1e-9 || bMax < -1e-9) continue; // raken elkaar niet
        uit[i] = { van: punten[0]!.p, naar: punten[3]!.p };
        uit.splice(j, 1);
        veranderd = true;
        break zoek;
      }
    }
  }
  return uit;
}

/** Verschuift alles zodat de omhullende rechthoek bij (0, 0) begint; rondt rekenruis weg. */
export function normaliseer(
  basis: Omit<Uitslagdeel, "breedte" | "hoogte" | "hulpvouwen"> & { hulpvouwen?: Lijn[] },
): Uitslagdeel {
  const xs = basis.contour.map((p) => p.x);
  const ys = basis.contour.map((p) => p.y);
  const dx = Math.min(...xs);
  const dy = Math.min(...ys);
  const p = (q: Punt): Punt => ({ x: schoon(q.x - dx), y: schoon(q.y - dy) });
  const l = (q: Lijn): Lijn => ({ van: p(q.van), naar: p(q.naar) });
  return {
    ...basis,
    contour: zonderTussenpunten(basis.contour.map(p)),
    vouwlijnen: voegSamen(basis.vouwlijnen.map(l)),
    hulpvouwen: (basis.hulpvouwen ?? []).map(l),
    naDrogenSnijden: basis.naDrogenSnijden.map(l),
    ...(basis.sneden ? { sneden: basis.sneden.map(l) } : {}),
    ...(basis.gatRanden ? { gatRanden: basis.gatRanden.map(l) } : {}),
    ...(basis.basis ? { basis: p(basis.basis) } : {}),
    flappen: basis.flappen.map((f) => ({ naad: f.naad, vorm: f.vorm.map(p) })),
    breedte: schoon(Math.max(...xs) - dx),
    hoogte: schoon(Math.max(...ys) - dy),
  };
}

/**
 * H18.5, N50 (besluit V13, V14, V21): een klep aan de bovenrand van de achterwand, in hetzelfde vel. Het paneel van de
 * klep zit aan de arm van de achterwand, in het midden; `breedte` langs de rand, `lengte` van de scharnierrand naar de
 * vrije rand, `omslag` langs de drie vrije randen.
 */
export interface KlepOpArm {
  breedte: number;
  lengte: number;
  omslag: number;
}

/**
 * H2 kruis: midden Lo × Wo, lange armen (B) met zijflap aan beide kanten,
 * korte armen (C) zonder flap, rand precies op de hoekrib.
 * N50: met een klep heeft de arm achter geen omslag over de bovenrand (V21); het paneel van de klep begint op de
 * bovenrand (geen extra maat over de naad, V13) en heeft een omslag langs de drie vrije randen. Naast de klep een rechte
 * snede op de lijn van de naad (V14); bij de twee vrije hoeken van de klep een inkeping op de bissectrice tot t van de
 * hoek (BK4).
 */
export function bouwKruis(laag: Laag, Lo: number, Wo: number, m: Maat, klep?: KlepOpArm): Uitslagdeel {
  if (klep) return bouwKruisMetKlep(laag, Lo, Wo, m, klep);
  const A = m.Ho + m.t + m.o;
  const armen: Arm[] = [
    // achter (B), van links naar rechts, naar boven
    { oorsprong: { x: A, y: A }, eu: { x: 1, y: 0 }, ev: { x: 0, y: -1 }, w: Lo, flapLinks: "achter-links", flapRechts: "achter-rechts" },
    // rechts (C), naar beneden, naar rechts
    { oorsprong: { x: A + Lo, y: A }, eu: { x: 0, y: 1 }, ev: { x: 1, y: 0 }, w: Wo },
    // voor (B), van rechts naar links, naar beneden
    { oorsprong: { x: A + Lo, y: A + Wo }, eu: { x: -1, y: 0 }, ev: { x: 0, y: 1 }, w: Lo, flapLinks: "voor-rechts", flapRechts: "voor-links" },
    // links (C), naar boven, naar links
    { oorsprong: { x: A, y: A + Wo }, eu: { x: 0, y: -1 }, ev: { x: -1, y: 0 }, w: Wo },
  ];
  const hoeken = armen.map((a) => a.oorsprong);
  return normaliseer({
    naam: "kruis",
    laag,
    methode: "kruis",
    contour: zonderDubbel(armen.flatMap((a) => armOmtrek(a, m))),
    // H2: vouwlijnen op de ribben van bodem/bovenkant, en in de armen.
    vouwlijnen: [
      ...hoeken.map((van, i) => ({ van, naar: hoeken[(i + 1) % 4]! })),
      ...armen.flatMap((a) => armVouwen(a, m)),
    ],
    hulpvouwen: armen.flatMap((a) => armHulpvouwen(a, m)),
    naDrogenSnijden: [],
    flappen: armen.flatMap((a) => armFlappen(a, m)),
    // H5, A11: kruis evenwijdig aan de hoogte van de lange armen (B).
    looprichting: "y",
  });
}

function bouwKruisMetKlep(laag: Laag, Lo: number, Wo: number, m: Maat, klep: KlepOpArm): Uitslagdeel {
  const A = m.Ho + m.t + m.o;
  const armen: Arm[] = [
    { oorsprong: { x: A, y: A }, eu: { x: 1, y: 0 }, ev: { x: 0, y: -1 }, w: Lo, flapLinks: "achter-links", flapRechts: "achter-rechts" },
    { oorsprong: { x: A + Lo, y: A }, eu: { x: 0, y: 1 }, ev: { x: 1, y: 0 }, w: Wo },
    { oorsprong: { x: A + Lo, y: A + Wo }, eu: { x: -1, y: 0 }, ev: { x: 0, y: 1 }, w: Lo, flapLinks: "voor-rechts", flapRechts: "voor-links" },
    { oorsprong: { x: A, y: A + Wo }, eu: { x: 0, y: -1 }, ev: { x: -1, y: 0 }, w: Wo },
  ];
  const achter = armen[0]!;
  // V21: de arm achter stopt op de bovenrand (geen omslag)
  const mAchter: Maat = { ...m, omslag: false };
  const w = klep.omslag;
  const u0 = (Lo - klep.breedte) / 2;
  const u1 = u0 + klep.breedte;
  // (de klep in het verlengde van de achterwand: tussen de bovenrand van de wand en de klep ligt de dikte t van de
  // klep, om zijn achterrand; dat is geen extra maat over de naad, V13)
  const top = m.Ho + m.t + klep.lengte;
  const xy = (p: UV) => naarXY(achter, p);
  const lijn = (a: UV, b: UV): Lijn => ({ van: xy(a), naar: xy(b) });
  const links = zijprofiel(mAchter, true, 0);
  const rechts = spiegel(Lo, zijprofiel(mAchter, true, 0)).reverse();
  const omtrekAchter = [...links, [u0 - w, m.Ho] as UV, [u0 - w, top + w] as UV, [u1 + w, top + w] as UV, [u1 + w, m.Ho] as UV, ...rechts].map(xy);
  // BK4: inkeping op de bissectrice van de vrije hoeken van de klep, tot t van de hoek
  const d = m.t / Math.SQRT2;
  const hoeken = armen.map((a) => a.oorsprong);
  return normaliseer({
    naam: "kruis",
    laag,
    methode: "kruis",
    contour: zonderDubbel([...omtrekAchter, ...armen.slice(1).flatMap((a) => armOmtrek(a, m))]),
    vouwlijnen: [
      ...hoeken.map((van, i) => ({ van, naar: hoeken[(i + 1) % 4]! })),
      ...armVouwen(achter, mAchter),
      ...armen.slice(1).flatMap((a) => armVouwen(a, m)),
      // de naad (scharnierrand) en de drie vrije randen van de klep
      lijn([u0, m.Ho], [u1, m.Ho]),
      lijn([u0, m.Ho], [u0, top]),
      lijn([u1, m.Ho], [u1, top]),
      lijn([u0, top], [u1, top]),
    ],
    hulpvouwen: armen.slice(1).flatMap((a) => armHulpvouwen(a, m)),
    naDrogenSnijden: [],
    sneden: [
      // V14: rechte snede op de lijn van de naad, van de rand van het vel naar de hoek van de klep
      lijn([u0 - w, m.Ho], [u0, m.Ho]),
      lijn([u1 + w, m.Ho], [u1, m.Ho]),
      lijn([u0 - w, top + w], [u0 - d, top + d]),
      lijn([u1 + w, top + w], [u1 + d, top + d]),
    ],
    // (een klep over de hele bovenkant is groter dan de bodem: het vel begint toch op de bodem)
    basis: { x: A + Lo / 2, y: A + Wo / 2 },
    flappen: armen.flatMap((a) => armFlappen(a, m)),
    looprichting: "y",
  });
}

/**
 * H2 band + 2 stroken: band = bovenkant + beide korte armen, elk met een zijflap aan één kant;
 * S1 met flap aan beide einden, S2 zonder flap. Zo ligt onder elke verticale naad één flap.
 */
export function bouwBand(laag: Laag, Lo: number, Wo: number, m: Maat): Uitslagdeel[] {
  const A = m.Ho + m.t + m.o;
  const armen: Arm[] = [
    // rechts (C): zijkant w ligt aan de voorkant → flap voor-rechts
    { oorsprong: { x: A + Lo, y: A }, eu: { x: 0, y: 1 }, ev: { x: 1, y: 0 }, w: Wo, flapRechts: "voor-rechts" },
    // links (C): zijkant 0 ligt aan de voorkant → flap voor-links
    { oorsprong: { x: A, y: A + Wo }, eu: { x: 0, y: -1 }, ev: { x: -1, y: 0 }, w: Wo, flapLinks: "voor-links" },
  ];
  const band = normaliseer({
    naam: "band",
    laag,
    methode: "band",
    contour: zonderDubbel(armen.flatMap((a) => armOmtrek(a, m))),
    vouwlijnen: [
      { van: { x: A, y: A }, naar: { x: A, y: A + Wo } },
      { van: { x: A + Lo, y: A }, naar: { x: A + Lo, y: A + Wo } },
      ...armen.flatMap((a) => armVouwen(a, m)),
    ],
    hulpvouwen: armen.flatMap((a) => armHulpvouwen(a, m)),
    naDrogenSnijden: [],
    flappen: armen.flatMap((a) => armFlappen(a, m)),
    // H5, A11: band evenwijdig aan de hoogte van de korte armen.
    looprichting: "x",
  });

  const strook = (naam: "S1" | "S2"): Uitslagdeel => {
    // Van rechts naar links langs de rib, naar beneden: zo blijft de snijlijn met de klok mee.
    const arm: Arm = {
      oorsprong: { x: Lo, y: 0 },
      eu: { x: -1, y: 0 },
      ev: { x: 0, y: 1 },
      w: Lo,
      ...(naam === "S1" ? { flapLinks: "achter-links" as const, flapRechts: "achter-rechts" as const } : {}),
    };
    return normaliseer({
      naam,
      laag,
      methode: "band",
      contour: zonderDubbel(armOmtrek(arm, m, OVERMAAT)),
      vouwlijnen: armVouwen(arm, m),
      hulpvouwen: armHulpvouwen(arm, m),
      // H2, H3: rand precies op de bovenrib; overmaat, na drogen gelijk snijden.
      naDrogenSnijden: [{ van: naarXY(arm, [Lo, 0]), naar: naarXY(arm, [0, 0]) }],
      flappen: armFlappen(arm, m),
      // H5, A11: strook evenwijdig aan de korte zijde.
      looprichting: "y",
    });
  };

  return [band, strook("S1"), strook("S2")];
}

/**
 * H5: vrije hoeken van een kruis (buiten de armen en de zijflappen), voor kleine delen.
 * Coördinaten binnen de omhullende rechthoek van het kruis. 27.31, LO1, V625 (0.9.6): `zij` = de lengte van de armen links en
 * rechts als die langer zijn dan de armen achter en voor (over het linnen van een scharnier).
 */
export function vrijeHoekenKruis(Lo: number, Wo: number, m: Maat, zij = m.Ho + m.t + m.o): { x: number; y: number; b: number; h: number }[] {
  const A = m.Ho + m.t + m.o;
  const fe = flapbreedte(m);
  const b = zij - fe;
  if (b <= 0) return [];
  return [
    { x: 0, y: 0, b, h: A },
    { x: zij + Lo + fe, y: 0, b, h: A },
    { x: 0, y: A + Wo, b, h: A },
    { x: zij + Lo + fe, y: A + Wo, b, h: A },
  ];
}

/** H3: aantal zijflappen per verticale naad. */
export function flappenPerNaad(delen: Uitslagdeel[]): Record<Naad, number> {
  const telling = Object.fromEntries(NADEN.map((n) => [n, 0])) as Record<Naad, number>;
  for (const deel of delen) for (const flap of deel.flappen) telling[flap.naad]++;
  return telling;
}

function bekleding(
  laag: Laag,
  Lo: number,
  Wo: number,
  m: Maat,
  meldingen: UitslagMelding[],
): Bekledingsuitslag {
  const kruis = bouwKruis(laag, Lo, Wo, m);
  const band = bouwBand(laag, Lo, Wo, m);
  // H3: elke verticale naad krijgt precies één flap; de app meldt naden zonder flap.
  for (const [methode, delen] of [["kruis", [kruis]], ["band", band]] as const) {
    const telling = flappenPerNaad([...delen]);
    for (const naad of NADEN) {
      if (telling[naad] !== 1) {
        meldingen.push({ code: "naad-zonder-flap", laag, methode, naad, flappen: telling[naad] });
      }
    }
  }
  if (m.o < O_MINIMUM) meldingen.push({ code: "o-onder-minimum", laag, o: m.o, minimum: O_MINIMUM });
  return { laag, Lo, Wo, Ho: m.Ho, o: m.o, f: m.f, kruis, band };
}

/** Uitslagen van de buitenbekleding van bak en deksel, uit de berekende maten. */
export function berekenUitslagen(maten: Maten): Uitslagen {
  const { t, o, f } = maten.instellingen;
  const meldingen: UitslagMelding[] = [];
  if (f < F_MINIMUM) meldingen.push({ code: "f-onder-minimum", f, minimum: F_MINIMUM });

  const bak = maten.buitenmaatBak;
  const buitenBak = bekleding("buiten-bak", bak.lengte, bak.breedte, { Ho: bak.hoogte, t, o, f }, meldingen);

  // H3, H4: omslag in het deksel = de helft van de binnenhoogte; de binnenbekleding bedekt de andere helft.
  const oDeksel = omslagDeksel(maten);
  const deksel = maten.buitenmaatDeksel;
  const buitenDeksel = bekleding(
    "buiten-deksel",
    deksel.lengte,
    deksel.breedte,
    { Ho: deksel.hoogte, t, o: oDeksel, f },
    meldingen,
  );

  const binnenDeksel = bouwBinnenDeksel(maten, f);

  return { buitenBak, buitenDeksel, binnenDeksel, meldingen };
}

/**
 * H4: binnenbekleding deksel = kruis: midden = binnenkant dekselplaat (F), armen (hd − t) / 2 + 2 hoog,
 * lange armen met zijflap om de binnenhoek, geen omslag.
 */
export function binnenDekselMaat(maten: Maten, f: number): { Lo: number; Wo: number; m: Maat } {
  const { F } = maten.delen;
  return {
    Lo: F.lengte,
    Wo: F.breedte,
    m: { Ho: maten.binnenhoogteDeksel / 2 + OVERLAP_BINNEN, t: 0, o: 0, f, omslag: false },
  };
}

export function bouwBinnenDeksel(maten: Maten, f: number): Uitslagdeel {
  const { Lo, Wo, m } = binnenDekselMaat(maten, f);
  return bouwKruis("binnen-deksel", Lo, Wo, m);
}

/**
 * H4: papier voor de kraag. Van boven naar beneden: buitenzijde (20, ≥ u + 5), bovenrand (t), binnenzijde. E: een rechthoek.
 * H4, H16.3 (V988; O-097-76): de korte wanden E staan tussen de lange wanden D. Daarom is het deel aan de binnenzijde van D zo breed
 * als de kale ruimte tussen de E's (D − 2t); de sprong ligt op de tweede vouw. De bovenrand en de buitenzijde houden de lengte van D,
 * en aan de buitenzijde zit aan elk eind een flap van 3 om de kopse kant van D (t), alleen in het uitstekende deel (u); flaphoek
 * 45°. Papier E komt er daarna overheen.
 * H5: looprichting langs de hoogte van de kraag (y).
 */
export function bouwKraagpapier(maten: Maten, naam: "D" | "E"): Uitslagdeel {
  const t = maten.instellingen.t;
  const plaat = maten.delen[naam];
  const buiten = maten.kraagBuitenzijde;
  const H = buiten + t + plaat.breedte;
  const flap = naam === "D" ? 3 : 0;
  const L = plaat.lengte;
  const zone = Math.min(maten.uitsteekWerkelijk, plaat.breedte, buiten); // H4: u
  const in_ = naam === "D" ? t : 0; // V988: de E's staan tussen de D's
  const x0 = flap;
  const x1 = flap + L;
  const contour: Punt[] = [{ x: x0, y: 0 }, { x: x1, y: 0 }];
  // H4: flaphoek 45° aan beide einden van de flap.
  const f = Math.min(flap, zone / 2);
  if (flap > 0) contour.push({ x: x1, y: buiten - zone }, { x: x1 + f, y: buiten - zone + f }, { x: x1 + f, y: buiten - f }, { x: x1, y: buiten });
  contour.push({ x: x1, y: buiten + t }, { x: x1 - in_, y: buiten + t }, { x: x1 - in_, y: H }, { x: x0 + in_, y: H }, { x: x0 + in_, y: buiten + t }, { x: x0, y: buiten + t });
  if (flap > 0) contour.push({ x: x0, y: buiten }, { x: x0 - f, y: buiten - f }, { x: x0 - f, y: buiten - zone + f }, { x: x0, y: buiten - zone });
  // H6, R2: alleen de eerste vouw op de bovenrand van de kraag; de vouw t verder alleen in de uitslagweergave.
  const vouwlijnen: Lijn[] = [{ van: { x: x0, y: buiten }, naar: { x: x1, y: buiten } }];
  const hulpvouwen: Lijn[] = [{ van: { x: x0 + in_, y: buiten + t }, naar: { x: x1 - in_, y: buiten + t } }];
  if (flap > 0) {
    vouwlijnen.push(
      { van: { x: x0, y: buiten - zone }, naar: { x: x0, y: buiten } },
      { van: { x: x1, y: buiten - zone }, naar: { x: x1, y: buiten } },
    );
  }
  return normaliseer({
    naam,
    laag: "kraag",
    methode: "rechthoek",
    contour: zonderDubbel(contour),
    vouwlijnen,
    hulpvouwen,
    naDrogenSnijden: [],
    flappen: [],
    looprichting: "y",
  });
}

/**
 * H4: papier voor de binnenbodem. Karton: plaat + 2 × (t + 8), hoeken in verstek, omslag onder de plaat.
 * H3 (buitenhoek, bol): schuine hoek, 45°, punt t buiten het hoekpunt van de plaat.
 * Papier: alleen papier, Li − 1 × Wi − 1.
 */
export function bouwBinnenbodemPapier(maten: Maten): Uitslagdeel {
  const t = maten.instellingen.t;
  const { lengte: B, breedte: H } = maten.binnenbodem.papier;
  if (maten.binnenbodem.soort === "papier") {
    return normaliseer({
      naam: "binnenbodem",
      laag: "binnenbodem",
      methode: "rechthoek",
      contour: [{ x: 0, y: 0 }, { x: B, y: 0 }, { x: B, y: H }, { x: 0, y: H }],
      vouwlijnen: [],
      naDrogenSnijden: [],
      flappen: [],
      looprichting: null,
    });
  }
  const onder = 8; // H4: omslag onder de plaat
  const m = onder + t; // afstand papierrand → plaatrand
  const k = 2 * (m - t); // verstek: lijn x + y = 2(m − t) door het punt t buiten het plaathoekpunt
  const contour: Punt[] = [
    { x: k, y: 0 }, { x: B - k, y: 0 },
    { x: B, y: k }, { x: B, y: H - k },
    { x: B - k, y: H }, { x: k, y: H },
    { x: 0, y: H - k }, { x: 0, y: k },
  ];
  const rand = (d: number): Lijn[] => [
    { van: { x: d, y: d }, naar: { x: B - d, y: d } },
    { van: { x: B - d, y: d }, naar: { x: B - d, y: H - d } },
    { van: { x: B - d, y: H - d }, naar: { x: d, y: H - d } },
    { van: { x: d, y: H - d }, naar: { x: d, y: d } },
  ];
  return normaliseer({
    naam: "binnenbodem",
    laag: "binnenbodem",
    methode: "rechthoek",
    contour,
    // vouw op de plaatrand (bovenkant); H6, R2: de vouw op de onderkant van de plaat (t verder)
    // alleen in de uitslagweergave
    vouwlijnen: rand(m),
    hulpvouwen: rand(onder),
    naDrogenSnijden: [],
    flappen: [],
    looprichting: null,
  });
}

// ---------------------------------------------------------------- vanaf 0.2: strook rondom, stuk per stuk, kast

/** H2: de strook rondom begint 5 mm om een achterhoek. */
export const STROOK_OVERLAP = 5;
/** H2, B7: het einde krijgt 2 mm overmaat; na drogen op dezelfde hoekrib snijden. */
export const STROOK_OVERMAAT = 2;
/** H2: losse bodem en bovenstuk 1 mm kleiner rondom. */
const BODEM_KLEINER = 1;

/** H2: losse bodem (of bovenstuk), 1 mm kleiner rondom, over de omgevouwen flappen. */
export function bouwBodem(laag: Laag, methode: Methode, Lo: number, Wo: number): Uitslagdeel {
  const b = Lo - 2 * BODEM_KLEINER;
  const h = Wo - 2 * BODEM_KLEINER;
  return normaliseer({
    naam: "bodem",
    laag,
    methode,
    contour: [
      { x: 0, y: 0 },
      { x: b, y: 0 },
      { x: b, y: h },
      { x: 0, y: h },
    ],
    vouwlijnen: [],
    naDrogenSnijden: [],
    flappen: [],
    looprichting: null,
  });
}

/**
 * H2 strook rondom: 2(Lo + Wo) + 5 overlap + 2 overmaat lang, Ho + t + 2o hoog; begint 5 mm om een
 * achterhoek; inkepingen bij de hoeken volgens H3 (boven V-inkeping, onder verstek); losse bodem.
 * y = 0 is de rand van de omslag binnen; daarna o, t (bovenrand), Ho (wand) en o onder de bodem.
 */
export function bouwStrook(laag: Laag, Lo: number, Wo: number, m: Maat): Uitslagdeel[] {
  const { Ho, t, o } = m;
  const rand = o + t; // H6, R2: eerste omslagvouw (buitenkant bovenrand)
  const rib = rand + Ho; // onderrib
  const eind = rib + o;
  const ribben = [0, Lo, Lo + Wo, 2 * Lo + Wo].map((x) => STROOK_OVERLAP + x);
  const sluit = STROOK_OVERLAP + 2 * (Lo + Wo);
  const lengte = sluit + STROOK_OVERMAAT;
  const d = Math.max(0, o - t);
  const contour: Punt[] = [{ x: 0, y: 0 }];
  // boven: V-inkeping bij elke hoek (H3: punt op de vouwlijn, t breed op t boven de vouw, recht naar de rand)
  for (const x of ribben) contour.push({ x: x - t, y: 0 }, { x: x - t, y: o }, { x, y: rand }, { x: x + t, y: o }, { x: x + t, y: 0 });
  contour.push({ x: lengte, y: 0 }, { x: lengte, y: eind });
  // onder: verstek (H3: punt t onder de vouwlijn, 45° naar de rand), van rechts naar links
  let links: Punt = { x: 0, y: eind };
  for (const x of [...ribben].reverse()) {
    contour.push({ x: x + d, y: eind }, { x, y: rib + t });
    if (x - d >= 0) contour.push({ x: x - d, y: eind });
    else links = { x: 0, y: rib + t + x };
  }
  contour.push(links);
  const strook = normaliseer({
    naam: "strook",
    laag,
    methode: "strook",
    contour: zonderDubbel(contour),
    vouwlijnen: [
      { van: { x: 0, y: rand }, naar: { x: lengte, y: rand } },
      { van: { x: 0, y: rib }, naar: { x: lengte, y: rib } },
      ...ribben.map((x) => ({ van: { x, y: rand }, naar: { x, y: rib } })),
    ],
    hulpvouwen: [{ van: { x: 0, y: o }, naar: { x: lengte, y: o } }],
    // H2: einde na drogen precies op dezelfde hoekrib snijden
    naDrogenSnijden: [{ van: { x: sluit, y: 0 }, naar: { x: sluit, y: eind } }],
    // H3: de overlap van 5 mm ligt onder de enige verticale naad
    flappen: [
      {
        naad: "achter-links",
        vorm: [
          { x: 0, y: rand },
          { x: STROOK_OVERLAP, y: rand },
          { x: STROOK_OVERLAP, y: rib },
          { x: 0, y: rib },
        ],
      },
    ],
    // H5, A11: strook evenwijdig aan de korte zijde (de hoogte van de wand)
    looprichting: "y",
  });
  return [strook, bouwBodem(laag, "strook", Lo, Wo)];
}

/**
 * H2 stuk per stuk: elk vlak los. Lange wanden (B) met een zijflap aan beide kanten (A13: elke verticale
 * naad één flap, bij de lange wanden); korte wanden (C) zonder flap. Boven half V-inkeping, onder verstek.
 */
export function bouwStukPerStuk(laag: Laag, Lo: number, Wo: number, m: Maat, zonderOnder?: "wandC", zonderBoven?: "wandC"): Uitslagdeel[] {
  const { Ho, t, o } = m;
  const fe = flapbreedte(m);
  const rand = o + t;
  const rib = rand + Ho;
  const eind = rib + o;
  const boven = rand + FLAP_ONDER_OMSLAG;
  const d = Math.max(0, o - t);
  const wand = (naam: "wandB" | "wandC", w: number, naden?: [Naad, Naad]): Uitslagdeel => {
    // LO1, V597 (0.9.6; N54): aan een scharnierrand boven stopt het stuk op de bovenrand (geen omslag)
    const kaal = naam === zonderBoven;
    const contour: Punt[] = kaal
      ? [{ x: 0, y: rand }, { x: w, y: rand }]
      : [
          { x: t, y: 0 },
          { x: w - t, y: 0 },
          { x: w - t, y: o },
          { x: w, y: rand },
        ];
    const flappen: Flap[] = [];
    const vouwlijnen: Lijn[] = [
      { van: { x: 0, y: rand }, naar: { x: w, y: rand } },
      { van: { x: 0, y: rib }, naar: { x: w, y: rib } },
    ];
    if (naden) {
      // H3: flap stopt 1 mm onder de omslagvouw; eindigt 45° schuin naar het hoekpunt bij de bodem
      contour.push({ x: w, y: boven }, { x: w + fe, y: boven }, { x: w + fe, y: rib - fe });
      flappen.push({ naad: naden[1], vorm: [{ x: w, y: boven }, { x: w + fe, y: boven }, { x: w + fe, y: rib - fe }, { x: w, y: rib }] });
      flappen.push({ naad: naden[0], vorm: [{ x: 0, y: boven }, { x: -fe, y: boven }, { x: -fe, y: rib - fe }, { x: 0, y: rib }] });
      vouwlijnen.push({ van: { x: 0, y: boven }, naar: { x: 0, y: rib } }, { van: { x: w, y: boven }, naar: { x: w, y: rib } });
    }
    // N54, N55: aan een scharnierrand stopt het stuk op de rand (geen flap op de bodem)
    if (naam === zonderOnder) contour.push({ x: w, y: rib }, { x: 0, y: rib });
    else contour.push({ x: w, y: rib }, { x: w, y: rib + t }, { x: w - d, y: eind }, { x: d, y: eind }, { x: 0, y: rib + t }, { x: 0, y: rib });
    if (naden) contour.push({ x: -fe, y: rib - fe }, { x: -fe, y: boven }, { x: 0, y: boven });
    if (!kaal) contour.push({ x: 0, y: rand }, { x: t, y: o });
    return normaliseer({
      naam,
      laag,
      methode: "stuk",
      // V883: B loopt over de kopse kanten van C: B is de korte wand als C (de maat ertussen) nog langer is
      ...(Wo - Lo > 2 * t + 0.05 ? { wandOmgekeerd: true as const } : {}),
      contour: zonderDubbel(contour),
      vouwlijnen: voegSamen(naam === zonderOnder ? vouwlijnen.filter((l) => !(l.van.y === rib && l.naar.y === rib)) : kaal ? vouwlijnen.filter((l) => !(l.van.y === rand && l.naar.y === rand)) : vouwlijnen),
      hulpvouwen: kaal ? [] : [{ van: { x: t, y: o }, naar: { x: w - t, y: o } }],
      naDrogenSnijden: [],
      flappen,
      looprichting: "y",
    });
  };
  return [
    wand("wandB", Lo, ["achter-links", "achter-rechts"]),
    wand("wandB", Lo, ["voor-rechts", "voor-links"]),
    wand("wandC", Wo),
    wand("wandC", Wo),
    bouwBodem(laag, "stuk", Lo, Wo),
  ];
}

/**
 * N10, CH3: knip van 45° op een buitenhoek: de knip ligt hm (loodrecht) van het hoekpunt van het grijsbord, dat
 * `omslag` van beide randen ligt. Geeft de afstand vanaf de hoek van het linnen langs elke rand.
 */
export function hoekKnip(omslag: number, hm: number): number {
  return Math.max(0, 2 * omslag - hm * Math.SQRT2);
}

/**
 * CH2, CH3 (plan 0.5, 8.5): buitenlinnen van een chitsu met kopkleppen: een kruis in één stuk. Rij P1 … P3 (breedtes
 * `rij`, lengte `lengte`) en kolom F1 – E – P2 – E – F2 (`kolom`, breedte `kolomBreedte`), spleet g, omslag 15.
 * Buitenhoeken 45° met hoekmarge hm; binnenhoeken ingesneden tot g/2 vóór de hoek van P2.
 */
export function bouwKruisLinnen(laag: Laag, rij: number[], lengte: number, kolom: number[], kolomBreedte: number, g: number, hm: number, omslag = 15): Uitslagdeel {
  const o = omslag;
  const Brij = rij.reduce((s, w) => s + w, 0) + (rij.length - 1) * g + 2 * o;
  const Hk = kolom.reduce((s, w) => s + w, 0) + (kolom.length - 1) * g + 2 * o;
  // P2 is de middelste plaat van de rij en de middelste van de kolom
  const xP2 = o + rij[0]! + g + rij[1]! + g;
  const xP2r = xP2 + rij[2]!;
  const yP2 = o + kolom[0]! + g + kolom[1]! + g;
  const yP2o = yP2 + kolom[2]!;
  const xk0 = xP2 + (rij[2]! - kolomBreedte) / 2 - o;
  const xk1 = xk0 + kolomBreedte + 2 * o;
  const yr0 = yP2 - o;
  const yr1 = yP2o + o;
  const c = hoekKnip(o, hm);
  // CH3: binnenhoek: een smalle V tot g/2 vóór de hoek van P2 (midden in beide spleten)
  const v = 0.5;
  const contour: Punt[] = [
    { x: xk0 + c, y: 0 },
    { x: xk1 - c, y: 0 },
    { x: xk1, y: c },
    { x: xk1, y: yr0 - v },
    { x: xP2r + g / 2, y: yP2 - g / 2 },
    { x: xk1 + v, y: yr0 },
    { x: Brij - c, y: yr0 },
    { x: Brij, y: yr0 + c },
    { x: Brij, y: yr1 - c },
    { x: Brij - c, y: yr1 },
    { x: xk1 + v, y: yr1 },
    { x: xP2r + g / 2, y: yP2o + g / 2 },
    { x: xk1, y: yr1 + v },
    { x: xk1, y: Hk - c },
    { x: xk1 - c, y: Hk },
    { x: xk0 + c, y: Hk },
    { x: xk0, y: Hk - c },
    { x: xk0, y: yr1 + v },
    { x: xP2 - g / 2, y: yP2o + g / 2 },
    { x: xk0 - v, y: yr1 },
    { x: c, y: yr1 },
    { x: 0, y: yr1 - c },
    { x: 0, y: yr0 + c },
    { x: c, y: yr0 },
    { x: xk0 - v, y: yr0 },
    { x: xP2 - g / 2, y: yP2 - g / 2 },
    { x: xk0, y: yr0 - v },
    { x: xk0, y: c },
  ];
  // omslagvouwen: rondom op o van de rand (rij boven en onder, kolom links en rechts, de vier uiteinden)
  const vouwlijnen: Lijn[] = [
    { van: { x: o, y: yr0 }, naar: { x: o, y: yr1 } },
    { van: { x: Brij - o, y: yr0 }, naar: { x: Brij - o, y: yr1 } },
    { van: { x: xk0, y: o }, naar: { x: xk1, y: o } },
    { van: { x: xk0, y: Hk - o }, naar: { x: xk1, y: Hk - o } },
    { van: { x: 0, y: yr0 + o }, naar: { x: Brij, y: yr0 + o } },
    { van: { x: 0, y: yr1 - o }, naar: { x: Brij, y: yr1 - o } },
    { van: { x: xk0 + o, y: 0 }, naar: { x: xk0 + o, y: Hk } },
    { van: { x: xk1 - o, y: 0 }, naar: { x: xk1 - o, y: Hk } },
  ];
  // plaatsen van de platen (hulplijnen): elke plaatrand aan een spleet, in de rij en in de kolom
  const hulpvouwen: Lijn[] = [];
  let x = o;
  rij.forEach((w, i) => {
    x += w;
    if (i < rij.length - 1) {
      hulpvouwen.push({ van: { x, y: yr0 + o }, naar: { x, y: yr1 - o } }, { van: { x: x + g, y: yr0 + o }, naar: { x: x + g, y: yr1 - o } });
      x += g;
    }
  });
  let y = o;
  kolom.forEach((w, i) => {
    y += w;
    if (i < kolom.length - 1) {
      hulpvouwen.push({ van: { x: xk0 + o, y }, naar: { x: xk1 - o, y } }, { van: { x: xk0 + o, y: y + g }, naar: { x: xk1 - o, y: y + g } });
      y += g;
    }
  });
  return normaliseer({ naam: "linnen", laag, methode: "kast", contour, vouwlijnen, hulpvouwen, naDrogenSnijden: [], flappen: [], looprichting: "y" });
}

/**
 * VH8 (plan 0.5, 8.7): strook rondom een regelmatige n-hoek: lengte n · zijde + 15 (overlap), hoogte = omslag boven +
 * wand + omslag onder. De strook begint op een hoek; bij elke hoek (k · zijde, k = 1 … n) een V-inkeping van 45° in
 * elke omslag, met de punt op de vouw.
 */
export function bouwVeelhoekStrook(laag: Laag, n: number, zijde: number, hoogte: number, boven: number, onder: number, overlap = 15): Uitslagdeel {
  const L = n * zijde + overlap;
  const H = boven + hoogte + onder;
  // VH8: V van 45° (halve hoek 22,5°)
  const half = Math.tan(Math.PI / 8);
  const hoeken = Array.from({ length: n }, (_, i) => (i + 1) * zijde);
  const contour: Punt[] = [{ x: 0, y: 0 }];
  if (boven > 0) for (const x of hoeken) contour.push({ x: x - boven * half, y: 0 }, { x, y: boven }, { x: x + boven * half, y: 0 });
  contour.push({ x: L, y: 0 }, { x: L, y: H });
  if (onder > 0) for (const x of [...hoeken].reverse()) contour.push({ x: x + onder * half, y: H }, { x, y: H - onder }, { x: x - onder * half, y: H });
  contour.push({ x: 0, y: H });
  const vouwlijnen: Lijn[] = [];
  if (boven > 0) vouwlijnen.push({ van: { x: 0, y: boven }, naar: { x: L, y: boven } });
  if (onder > 0) vouwlijnen.push({ van: { x: 0, y: H - onder }, naar: { x: L, y: H - onder } });
  // de hoeken van de n-hoek: hier buigt de strook om de wand
  const hulpvouwen: Lijn[] = hoeken.map((x) => ({ van: { x, y: boven }, naar: { x, y: H - onder } }));
  return normaliseer({ naam: "strook", laag, methode: "strook", contour, vouwlijnen, hulpvouwen, naDrogenSnijden: [], flappen: [], looprichting: "y" });
}

/** H2: zichtbare naden van stuk per stuk bij een bak: 4 verticale ribben en de 4 onderribben. */
export const NADEN_STUK_PER_STUK = 8;

/**
 * H2.1 kastbekleding: platen op linnen in één stuk, met spleet g tussen de platen en omslag 15 rondom.
 * rij = breedtes van de platen naast elkaar (in volgorde), lengte = lengte van de platen.
 * Looprichting evenwijdig aan de scharnieren (A11).
 */
export function bouwKastbekleding(laag: Laag, rij: number[], lengte: number, g: number, omslag = 15, spleten?: number[], hm?: number): Uitslagdeel {
  // N3: een spleet per paar platen (een vaste hoek heeft afstand t); zonder lijst overal g
  const sp = (i: number) => spleten?.[i] ?? g;
  const b = rij.reduce((s, w) => s + w, 0) + rij.slice(1).reduce((s, _, i) => s + sp(i), 0) + 2 * omslag;
  const h = lengte + 2 * omslag;
  const vouwlijnen: Lijn[] = [
    { van: { x: omslag, y: 0 }, naar: { x: omslag, y: h } },
    { van: { x: b - omslag, y: 0 }, naar: { x: b - omslag, y: h } },
    { van: { x: 0, y: omslag }, naar: { x: b, y: omslag } },
    { van: { x: 0, y: h - omslag }, naar: { x: b, y: h - omslag } },
  ];
  // plaatsen van de platen (hulplijnen): elke plaatrand aan een spleet
  const hulpvouwen: Lijn[] = [];
  let x = omslag;
  rij.forEach((w, i) => {
    x += w;
    if (i < rij.length - 1) {
      hulpvouwen.push({ van: { x, y: omslag }, naar: { x, y: h - omslag } }, { van: { x: x + sp(i), y: omslag }, naar: { x: x + sp(i), y: h - omslag } });
      x += sp(i);
    }
  });
  // N10, CH3: elke buitenhoek op 45° geknipt, hoekmarge hm tussen de knip en het hoekpunt van het grijsbord
  const c = hm === undefined ? 0 : hoekKnip(omslag, hm);
  return normaliseer({
    naam: "linnen",
    laag,
    methode: "kast",
    contour:
      c > 0
        ? [
            { x: c, y: 0 },
            { x: b - c, y: 0 },
            { x: b, y: c },
            { x: b, y: h - c },
            { x: b - c, y: h },
            { x: c, y: h },
            { x: 0, y: h - c },
            { x: 0, y: c },
          ]
        : [
            { x: 0, y: 0 },
            { x: b, y: 0 },
            { x: b, y: h },
            { x: 0, y: h },
          ],
    vouwlijnen,
    hulpvouwen,
    naDrogenSnijden: [],
    flappen: [],
    looprichting: "y",
  });
}
