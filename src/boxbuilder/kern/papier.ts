// Papier: keuzelogica per bekledingslaag (H2), indeling op de vellen (H5) en status per papiersoort (H9.3).
// Zuivere functies, geen DOM. Alle maten in mm.
import type { SamengesteldDeel } from "./paren";
import { metParen, pakPapierUit } from "./samenplaatsen";
import { deelIn, rechteRanden, speling, TUSSENRUIMTE, TUSSENRUIMTE_KRAP, oriëntaties, type Indeling, type TePlaatsen, type VelMaat } from "./indeling";
import type { Maten } from "./maten";
import type { Bekledingslaag, Ontwerp, Papiersoort } from "./ontwerp";
import { opScharnierHoek, strookRondom, stukPerStuk, type Wandmaten } from "./bekleding/vormen";
import { strookInTweeen } from "./bekleding/strook-delen";
import type { Opening } from "./bekleding/vlakken";
import {
  binnenDekselMaat,
  bouwBand,
  bouwBinnenbodemPapier,
  bouwKraagpapier,
  bouwKruis,
  type KlepOpArm,
  bouwStrook,
  bouwStukPerStuk,
  NADEN_STUK_PER_STUK,
  F_MINIMUM,
  O_MINIMUM,
  omslagDeksel,
  vrijeHoekenKruis,
  type Maat,
  type Uitslagdeel,
} from "./uitslag";

/** Bekledingslagen in versie 0.1 (bouwplan H2). */
/** "karton": aftekening van de kartondelen (plan 0.2, T10); geen bekledingslaag. */
/** Laag van 0.1, of (vanaf 0.3, H15) de id van een bekledingsvlak. */
export type LaagId = "buiten-bak" | "buiten-deksel" | "kraag" | "binnenbodem" | "binnen-deksel" | "karton" | (string & {});
export const LAGEN: readonly LaagId[] = ["buiten-bak", "buiten-deksel", "kraag", "binnenbodem", "binnen-deksel"];
/** H5, A8: binnenlagen krijgen eerst een eenvoudiger methode. */
const BINNENLAGEN: readonly LaagId[] = ["kraag", "binnenbodem", "binnen-deksel"];

/** H16.3: vlak-ids van de kraagdoos → de lagen van 0.1. */
const LAAG_VAN_VLAK: Record<string, LaagId> = {
  "bak.buiten": "buiten-bak",
  "deksel.buiten": "buiten-deksel",
  kraag: "kraag",
  "bak.binnenbodem": "binnenbodem",
  "deksel.binnen": "binnen-deksel",
};

/** H9.1 "vlakken" van een bekledingslaag → lagen. "buitenkant"/"binnenkant" uit het voorbeeld in H9.4. */
export function lagenVan(vlakken: string): LaagId[] {
  if (vlakken === "buitenkant") return ["buiten-bak", "buiten-deksel"];
  if (vlakken === "binnenkant") return ["kraag", "binnenbodem", "binnen-deksel"];
  if (LAAG_VAN_VLAK[vlakken]) return [LAAG_VAN_VLAK[vlakken]!];
  return (LAGEN as readonly string[]).includes(vlakken) ? [vlakken as LaagId] : [];
}

export type OptieMethode = "kruis" | "band" | "rechthoek" | "strook" | "stuk" | "kast";

/** Eén deel om te plaatsen, met de uitslag als die er is (kruis, band, S1, S2). */
export interface PapierDeel extends TePlaatsen {
  laag: LaagId;
  naam: string;
  /** Legenda: P1, P2… label van een papier-uitslagdeel in de handleiding. */
  label?: string;
  uitslag?: Uitslagdeel;
  /**
   * V998 (0.9.7, stap H; O-097-61): de code van de plaat, als er een punt in staat (MK1.1): de naam van het vel is die code, of de code met
   * een punt en het volgnummer (MK1.1.2). Zonder: de code is het stuk van de naam vóór de punt.
   */
  plaatCode?: string;
  /** BR1 (N56): de blok-ids van de platen waar dit vel op komt (uit de template). */
  doel?: string[];
  /** SM6 (H5.1): een samengesteld deel (samen geplaatst); alleen tijdens de indeling, daarna uitgepakt (SM11). */
  paar?: SamengesteldDeel<PapierDeel>;
  /** H27.23, LP1: de looprichting die de app koos, als de gebruiker het deel vastzette (`Ontwerp.looprichting`). */
  appLooprichting?: "x" | "y" | null;
}

export interface Optie {
  methode: OptieMethode;
  o?: number;
  f?: number;
  /** H2: o en f verlaagd tot hun minimum. */
  verlaagd: boolean;
  /** TW1 (hotfix 0.9.13): de strook rondom in twee stukken; alleen als de hele strook op geen vel past (TW4). */
  gedeeld?: true;
  delen: PapierDeel[];
}

export type Reden =
  | { code: "te-groot"; laag: LaagId; methode: OptieMethode; deel: string; nodig: number; beschikbaar: number }
  | { code: "verlaagd"; laag: LaagId; methode: OptieMethode; o: number; f: number }
  | { code: "laag-aangepast"; laag: LaagId; van: OptieMethode; naar: OptieMethode; verlaagd: boolean }
  | { code: "tussenruimte-krap"; tussenruimte: number }
  | { code: "speling-krap"; speling: number }
  | { code: "samen-past-niet"; delen: string[] }
  /** TW5: de strook is langer dan elk vel en ligt in twee stukken op de doos. */
  | { code: "strook-gedeeld"; laag: LaagId; nodig: number; beschikbaar: number }
  /** H2 (0.2): stuk per stuk is altijd de laatste keuze; de app noemt het aantal naden. */
  | { code: "stuk-per-stuk"; laag: LaagId; naden: number };

/** H9.3: alternatieven bij "past niet". */
export type Alternatief =
  | { code: "andere-methode"; laag: LaagId }
  | { code: "andere-papiersoort"; laag: LaagId }
  | { code: "kleinste-vel"; laag: LaagId; breedte: number; hoogte: number }
  | { code: "extra-vel" };

export interface LaagKeuze {
  laag: LaagId;
  optie: Optie;
}

export interface VelIndeling {
  vel: VelMaat;
  plaatsingen: (Indeling["plaatsingen"][number] & { deel: PapierDeel })[];
  speling: number;
}

export type Papierstatus = "past" | "krap" | "past-niet" | "geen-maat";

export interface PapierResultaat {
  papier: Papiersoort;
  status: Papierstatus;
  /** Kleinste speling over de gebruikte vellen (alleen met velmaat). */
  speling?: number;
  keuzes: LaagKeuze[];
  redenen: Reden[];
  alternatieven: Alternatief[];
  vellen: VelIndeling[];
  /** H9.3 zonder velmaat: kleinste vel per deel (hele mm). */
  kleinsteVellen: { deel: PapierDeel; breedte: number; hoogte: number }[];
  /** H9.3 zonder velmaat: minimale velmaat voor deze papiersoort (grootste deel). */
  minimaleVelmaat?: { breedte: number; hoogte: number };
}

// H1.1: papier op hele millimeters waar dat kan.
const heleMm = (n: number) => Math.ceil(n - 1e-9);
const oppervlak = (o: Optie) => o.delen.reduce((som, d) => som + d.b * d.h, 0);

function alsDeel(laag: LaagId, u: Uitslagdeel, vrij?: TePlaatsen["vrij"]): PapierDeel {
  return {
    id: `${laag}:${u.naam}`,
    laag,
    naam: u.naam,
    b: u.breedte,
    h: u.hoogte,
    looprichting: u.looprichting,
    uitslag: u,
    // H6, R6: rechte randen voor een gedeelde snee
    randen: rechteRanden(u.contour, u.breedte, u.hoogte),
    ...(vrij ? { vrij } : {}),
  };
}

/** H2: mogelijke vormen voor een laag, in de volgorde van de keuzelogica. */
export function optiesVoorLaag(
  laag: LaagId,
  maten: Maten,
  instelling: Pick<Bekledingslaag, "methode" | "o" | "f">,
): Optie[] {
  const t = maten.instellingen.t;
  if (laag === "kraag") {
    // H4: papier D (met 2 × 3 flap) en E, elk 2×; H5: looprichting langs de hoogte van de kraag.
    const D = bouwKraagpapier(maten, "D");
    const E = bouwKraagpapier(maten, "E");
    const deel = (u: Uitslagdeel, nr: number): PapierDeel => ({ ...alsDeel(laag, u), id: `kraag:${u.naam}${nr}`, naam: `${u.naam}${nr}` });
    return [{ methode: "rechthoek", verlaagd: false, delen: [deel(D, 1), deel(D, 2), deel(E, 1), deel(E, 2)] }];
  }
  if (laag === "binnenbodem") {
    return [{ methode: "rechthoek", verlaagd: false, delen: [alsDeel(laag, bouwBinnenbodemPapier(maten))] }];
  }

  if (laag === "binnen-deksel") {
    // H4: binnenbekleding deksel als kruis zonder omslag.
    const { Lo, Wo, m } = binnenDekselMaat(maten, instelling.f ?? maten.instellingen.f);
    const u = bouwKruis(laag, Lo, Wo, m);
    return [{ methode: "kruis", f: m.f, verlaagd: false, delen: [alsDeel(laag, u, vrijeHoekenKruis(Lo, Wo, m))] }];
  }

  const blok = laag === "buiten-bak" ? maten.buitenmaatBak : maten.buitenmaatDeksel;
  const oStandaard = instelling.o ?? maten.instellingen.o;
  const fStandaard = instelling.f ?? maten.instellingen.f;
  // H3, H4: in het deksel is o altijd de helft van de binnenhoogte (de binnenbekleding bedekt de rest).
  const deksel = laag === "buiten-deksel";
  const o = deksel ? omslagDeksel(maten) : oStandaard;
  const f = fStandaard;
  // H2: verlaagd tot het minimum (H1: o min. 8, f min. 3). Mag hier: de omslag van de buitenbekleding
  // wordt later bedekt door de kraag (bak) en de binnenbekleding (deksel) (H3). In het deksel ligt o vast.
  const oMin = deksel ? o : Math.min(o, O_MINIMUM);
  const fMin = Math.min(f, F_MINIMUM);
  return bakOpties(laag, blok, { t, o, oMin, f, fMin, methode: instelling.methode });
}

/** Opties voor de vorm van een bak (H2): buitenmaat, o en f (standaard en minimum), methode. */
export interface BakInvoer {
  t: number;
  o: number;
  oMin: number;
  f: number;
  fMin: number;
  methode: Bekledingslaag["methode"];
  /** H15.6, F5: eigen lengte per wand (achter, rechts, voor, links) voor strook rondom en stuk per stuk. */
  wanden?: Wandmaten;
  /** H15.3: verborgen onderrand (op K1): strook zonder omslag onder en zonder losse bodem. */
  onder?: "omslag" | "verborgen";
  /** H15.3, BK1: openingen in een wand (alleen in de strook rondom). */
  openingen?: Opening[];
  /** N55: alleen stuk per stuk; het stuk van een korte wand stopt op de onderrand (scharnier onder het papier). */
  scharnierOnder?: "wandC";
  /** LO1, V597 (0.9.6): alleen stuk per stuk; het stuk van een korte wand stopt op de bovenrand (de open kant). */
  scharnierBoven?: "wandC";
  /** LO1, V597 (0.9.6): alleen de strook rondom, geknipt op de hoek met het linnen scharnier (N54). */
  scharnierHoek?: "achter-links" | "achter-rechts";
  /** N50: alleen kruis; het paneel van de klep zit aan de arm van de achterwand (één vel voor doos en klep). */
  klep?: KlepOpArm;
}

/**
 * H2: mogelijke vormen voor een bak, in de volgorde van de keuzelogica (A7): kruis, kruis verlaagd, band,
 * band verlaagd, strook rondom, stuk per stuk. H15.3: met een verborgen onderrand eerst de strook rondom;
 * met een opening (BK1) alleen de strook rondom.
 */
export function bakOpties(laag: LaagId, blok: { lengte: number; breedte: number; hoogte: number }, b: BakInvoer): Optie[] {
  const { t, o, oMin, f, fMin } = b;
  const instelling = { methode: b.methode };

  const kruis = (m: Maat, verlaagd: boolean): Optie => {
    const u = bouwKruis(laag, blok.lengte, blok.breedte, m, b.klep);
    // (met een klep liggen de vrije hoeken van het kruis niet meer op hun vaste plaats: geen vrije hoeken)
    return { methode: "kruis", o: m.o, f: m.f, verlaagd, delen: [b.klep ? alsDeel(laag, u) : alsDeel(laag, u, vrijeHoekenKruis(blok.lengte, blok.breedte, m))] };
  };
  const band = (m: Maat, verlaagd: boolean): Optie => ({
    methode: "band",
    o: m.o,
    f: m.f,
    verlaagd,
    delen: bouwBand(laag, blok.lengte, blok.breedte, m).map((u) => alsDeel(laag, u)),
  });
  // H2 (0.2): strook rondom en stuk per stuk; delen met dezelfde naam krijgen een volgnummer
  const genummerd = (delen: Uitslagdeel[]): PapierDeel[] => {
    const teller = new Map<string, number>();
    return delen.map((u) => {
      const n = (teller.get(u.naam) ?? 0) + 1;
      teller.set(u.naam, n);
      const dubbel = delen.filter((d) => d.naam === u.naam).length > 1;
      const naam = dubbel ? `${u.naam}${n}` : u.naam;
      return { ...alsDeel(laag, u), id: `${laag}:${naam}`, naam };
    });
  };
  const strookDelen = (m: Maat): Uitslagdeel[] =>
    opScharnierHoek(
      b.wanden || b.onder === "verborgen" || b.openingen?.length
        ? strookRondom(laag, blok.lengte, blok.breedte, m, {
            ...(b.wanden ? { wanden: b.wanden } : {}),
            ...(b.onder ? { onder: b.onder } : {}),
            ...(b.openingen ? { openingen: b.openingen } : {}),
            // (PH-095-3, V677: het vel wordt op de scharnierhoek geknipt: de naad blijft waar zij was)
            ...(b.scharnierHoek ? { naadVast: true } : {}),
          })
        : bouwStrook(laag, blok.lengte, blok.breedte, m),
      b.scharnierHoek,
      blok.hoogte,
    );
  const strook = (m: Maat, verlaagd: boolean): Optie => ({ methode: "strook", o: m.o, f: m.f, verlaagd, delen: genummerd(strookDelen(m)) });
  // H2.2, TW1 (hotfix 0.9.13): dezelfde strook in twee stukken, na de hele strook
  const inTweeen = (m: Maat, verlaagd: boolean): Optie[] => {
    const delen = b.scharnierHoek ? null : strookInTweeen(strookDelen(m), m, b.wanden ?? [blok.lengte, blok.breedte, blok.lengte, blok.breedte], b.openingen);
    return delen ? [{ methode: "strook", o: m.o, f: m.f, verlaagd, gedeeld: true, delen: genummerd(delen) }] : [];
  };
  const stuk = (m: Maat, verlaagd: boolean): Optie => ({
    methode: "stuk",
    o: m.o,
    f: m.f,
    verlaagd,
    delen: genummerd(b.wanden ? stukPerStuk(laag, blok.lengte, blok.breedte, m, b.wanden) : bouwStukPerStuk(laag, blok.lengte, blok.breedte, m, b.scharnierOnder, b.scharnierBoven)),
  });

  const standaard: Maat = { Ho: blok.hoogte, t, o, f };
  const laag_: Maat = { Ho: blok.hoogte, t, o: oMin, f: fMin };
  const kanVerlagen = oMin < o || fMin < f;
  const kruisen = [kruis(standaard, false), ...(kanVerlagen ? [kruis(laag_, true)] : [])];
  const banden = [band(standaard, false), ...(kanVerlagen ? [band(laag_, true)] : [])];
  const stroken = [strook(standaard, false), ...(kanVerlagen ? [strook(laag_, true)] : [])];
  const gedeeld = () => [...inTweeen(standaard, false), ...(kanVerlagen ? inTweeen(laag_, true) : [])];
  const stukken = [stuk(standaard, false), ...(kanVerlagen ? [stuk(laag_, true)] : [])];

  // H2 keuzelogica, A7: kruis, kruis verlaagd, band, band verlaagd; H2 stap 5 (0.2): strook rondom,
  // dan stuk per stuk (zelfde volgorde: eerst standaard, dan verlaagd).
  // H15.3, BK1: met een opening alleen de strook rondom
  if (b.openingen?.length) return [...stroken, ...gedeeld()];
  // N55: met een scharnier onder het papier aan een wand kan alleen stuk per stuk
  if (b.scharnierOnder || b.scharnierBoven) return stukken;
  // LO1, V597 (0.9.6): een romp van de ladetoren zonder opening: ook de strook, geknipt op de scharnierrand
  if (b.scharnierHoek) return stroken;
  // N50: één vel voor doos en klep: alleen het kruis
  if (b.klep) return kruisen;
  if (instelling.methode === "kruis") return kruisen;
  if (instelling.methode === "band") return banden;
  if (instelling.methode === "strook") return [...stroken, ...gedeeld()];
  if (instelling.methode === "stuk") return stukken;
  // H15.3: verborgen onderrand: strook rondom (standaard), kruis mag ook
  if (b.onder === "verborgen") return [...stroken, ...kruisen, ...stukken];
  return [...kruisen, ...banden, ...stroken, ...stukken];
}

/** Kleinste speling over de gebruikte vellen (H9.3). */
function minsteSpeling(indeling: Indeling, vellen: VelMaat[]): number {
  return Math.min(...vellen.map((v, i) => speling(indeling, v, i) ?? Infinity));
}

/** SM15 (H5.1): deelIn met de samengestelde delen; daarna elk lid op zijn eigen plaats (SM11). */
function deelInSamen(delen: PapierDeel[], vellen: VelMaat[], g: number): Indeling | null {
  // SM5: het paar past (met zijn looprichting) op een van de vellen; B5: met looprichting alleen 0° en 180°
  const past = (b: number, h: number, looprichting: "x" | "y" | null) =>
    vellen.some((v) => oriëntaties({ id: "", b, h, looprichting }, v).some((gd) => (gd ? h : b) <= v.breedte + 1e-9 && (gd ? b : h) <= v.hoogte + 1e-9));
  const paren = metParen(delen, { velLooprichting: vellen.some((v) => v.looprichting), past });
  if (paren.aantal === 0) return null;
  const res = deelIn(paren.delen, vellen, g);
  if (!res.gelukt) return null;
  const perId = new Map(paren.delen.map((d) => [d.id, d]));
  const plaatsingen = pakPapierUit(res.plaatsingen.map((p) => ({ ...p, deel: perId.get(p.id)! }))).map(({ deel: _deel, ...p }) => p);
  return { ...res, plaatsingen };
}

/**
 * Indeling met 2 mm tussenruimte, anders 1 mm (H5). SM15 (H5.1): met en zonder paren; lukt het met beide, dan de
 * indeling met de minste gebruikte vellen, dan de grootste speling. `samen` = false: het gedrag van 0.8.2.
 */
function probeer(delen: PapierDeel[], vellen: VelMaat[], samen = true): Indeling | null {
  for (const g of [TUSSENRUIMTE, TUSSENRUIMTE_KRAP]) {
    const los = deelIn(delen, vellen, g);
    const met = samen ? deelInSamen(delen, vellen, g) : null;
    const goed = [...(los.gelukt ? [los] : []), ...(met ? [met] : [])];
    if (goed.length === 0) continue;
    const aantal = (i: Indeling) => new Set(i.plaatsingen.map((p) => p.vel)).size;
    goed.sort((a, b) => aantal(a) - aantal(b) || minsteSpeling(b, vellen) - minsteSpeling(a, vellen));
    return goed[0]!;
  }
  return null;
}

/** H2: waarom past dit deel niet? Kleinste overschrijding over alle vellen en toegestane oriëntaties. */
function teGroot(optie: Optie, vellen: VelMaat[]): Reden | null {
  let beste: Extract<Reden, { code: "te-groot" }> | null = null;
  let besteOver = Infinity;
  for (const deel of optie.delen) {
    let deelBeste: { over: number; nodig: number; beschikbaar: number } | null = null;
    for (const vel of vellen) {
      for (const gedraaid of oriëntaties(deel, vel)) {
        const b = gedraaid ? deel.h : deel.b;
        const h = gedraaid ? deel.b : deel.h;
        const overB = b - vel.breedte;
        const overH = h - vel.hoogte;
        const over = Math.max(overB, overH);
        if (!deelBeste || over < deelBeste.over) {
          deelBeste = overB >= overH ? { over, nodig: b, beschikbaar: vel.breedte } : { over, nodig: h, beschikbaar: vel.hoogte };
        }
      }
    }
    if (deelBeste && deelBeste.over > 1e-9 && deelBeste.over < besteOver) {
      besteOver = deelBeste.over;
      beste = { code: "te-groot", laag: deel.laag, methode: optie.methode, deel: deel.naam, nodig: deelBeste.nodig, beschikbaar: deelBeste.beschikbaar };
    }
  }
  return beste;
}

function velIndelingen(indeling: Indeling, vellen: VelMaat[], delen: PapierDeel[]): VelIndeling[] {
  const perId = new Map(delen.map((d) => [d.id, d]));
  return vellen
    .map((vel, i) => ({
      vel,
      plaatsingen: indeling.plaatsingen.filter((p) => p.vel === i).map((p) => ({ ...p, deel: perId.get(p.id)! })),
      speling: speling(indeling, vel, i) ?? 0,
    }))
    .filter((v) => v.plaatsingen.length > 0);
}

/** H9.3: status van één papiersoort met de lagen die er bekleed worden. */
export function berekenPapiersoort(
  papier: Papiersoort,
  lagen: { laag: LaagId; instelling: Bekledingslaag }[],
  maten: Maten,
): PapierResultaat {
  return berekenMetOpties(
    papier,
    lagen.map(({ laag, instelling }) => ({
      laag,
      opties: optiesVoorLaag(laag, maten, {
        methode: instelling.methode,
        ...(instelling.o !== undefined ? { o: instelling.o } : {}),
        ...(instelling.f !== undefined ? { f: instelling.f } : {}),
      }),
      binnen: BINNENLAGEN.includes(laag),
      buiten: laag === "buiten-bak" || laag === "buiten-deksel",
    })),
  );
}

/** De vormen van één laag (of vlak, H15) in de volgorde van de keuzelogica. */
export interface LaagOpties {
  laag: LaagId;
  opties: Optie[];
  /** H5, A8: binnenlagen krijgen eerst een eenvoudiger methode. */
  binnen: boolean;
  /** H9.3: bij "past niet" altijd het alternatief "andere methode". */
  buiten: boolean;
}

/**
 * H9.3, H5: status van één papiersoort uit de vormen van zijn lagen of vlakken.
 * H16.5, G2: zonder vellen geldt `standaardVel` als die er is (linnen: baan 1000 × 700).
 */
export function berekenMetOpties(papier: Papiersoort, opties: LaagOpties[], standaardVel?: VelMaat): PapierResultaat {
  const redenen: Reden[] = [];
  const alternatieven: Alternatief[] = [];
  const basis = { papier, keuzes: [] as LaagKeuze[], redenen, alternatieven, vellen: [] as VelIndeling[], kleinsteVellen: [] as PapierResultaat["kleinsteVellen"] };

  // H9.3 zonder velmaat: simpelste en mooiste vorm (eerste optie), kleinste vel per deel.
  const eigen: VelMaat[] = papier.vellen.flatMap((v) =>
    Array.from({ length: v.aantal }, () => ({
      breedte: v.breedte,
      hoogte: v.hoogte,
      ...(v.looprichting ? { looprichting: v.looprichting } : {}),
    })),
  );
  const vellen: VelMaat[] = eigen.length === 0 && standaardVel ? [standaardVel] : eigen;
  // SM21: ontbreekt = aan
  const samen = papier.samenPlaatsen !== false;
  if (vellen.length === 0) {
    const keuzes = opties.map(({ laag, opties }) => ({ laag, optie: opties[0]! }));
    const kleinsteVellen = keuzes.flatMap((k) =>
      k.optie.delen.map((deel) => ({ deel, breedte: heleMm(deel.b), hoogte: heleMm(deel.h) })),
    );
    const lang = Math.max(0, ...kleinsteVellen.map((k) => Math.max(k.breedte, k.hoogte)));
    const kort = Math.max(0, ...kleinsteVellen.map((k) => Math.min(k.breedte, k.hoogte)));
    return {
      ...basis,
      status: "geen-maat",
      keuzes,
      kleinsteVellen,
      ...(kleinsteVellen.length > 0 ? { minimaleVelmaat: { breedte: lang, hoogte: kort } } : {}),
    };
  }

  // Stap 1 (H2): per laag de eerste vorm die op de vellen past.
  const index = new Map<LaagId, number>();
  let pastNiet = false;
  for (const { laag, opties: lijst, buiten } of opties) {
    const i = lijst.findIndex((o) => probeer(o.delen, vellen, samen) !== null);
    if (i === -1) {
      pastNiet = true;
      const reden = teGroot(lijst[0]!, vellen) ?? teGroot(lijst[lijst.length - 1]!, vellen);
      if (reden) redenen.push(reden);
      else redenen.push({ code: "samen-past-niet", delen: lijst[0]!.delen.map((d) => d.id) });
      // H9.3: alternatieven
      if (lijst.length > 1 || buiten) alternatieven.push({ code: "andere-methode", laag });
      alternatieven.push({ code: "andere-papiersoort", laag });
      const eerste = lijst.find((o) => o.gedeeld) ?? lijst[0]!; // (TW6: ook het kleinste vel rekent met twee stukken)
      const b = Math.max(...eerste.delen.map((d) => d.b));
      const h = eerste.delen.reduce((s, d) => s + d.h, 0) + TUSSENRUIMTE * (eerste.delen.length - 1);
      alternatieven.push({ code: "kleinste-vel", laag, breedte: heleMm(b), hoogte: heleMm(h) });
      continue;
    }
    if (i > 0) {
      // H2 punt 2: melden waarom de eerste keuze niet past.
      const reden = teGroot(lijst[0]!, vellen);
      if (reden && lijst[i]!.gedeeld && reden.code === "te-groot") redenen.push({ code: "strook-gedeeld", laag, nodig: reden.nodig, beschikbaar: reden.beschikbaar });
      else if (reden) redenen.push(reden);
    }
    index.set(laag, i);
  }
  if (pastNiet) return { ...basis, status: "past-niet" };

  // Stap 2 (H9.3, H5): alle delen samen. A8: anders eerst binnenlagen, dan de laag met de grootste winst.
  const keuze = () => opties.map(({ laag, opties: lijst }) => ({ laag, optie: lijst[index.get(laag)!]! }));
  const alleDelen = () => keuze().flatMap((k) => k.optie.delen);
  let indeling = probeer(alleDelen(), vellen, samen);
  while (!indeling) {
    const kandidaten = opties
      .filter(({ laag, opties: lijst }) => {
        const i = index.get(laag)!;
        // (TW4: een strook die heel op een vel past, blijft heel)
        return i + 1 < lijst.length && !(lijst[i + 1]!.gedeeld && !lijst[i]!.gedeeld) && probeer(lijst[i + 1]!.delen, vellen, samen) !== null;
      })
      .map(({ laag, opties: lijst, binnen }) => {
        const i = index.get(laag)!;
        return { laag, binnen, winst: oppervlak(lijst[i]!) - oppervlak(lijst[i + 1]!), van: lijst[i]!, naar: lijst[i + 1]! };
      })
      .sort((a, b) => {
        const binnen = Number(b.binnen) - Number(a.binnen);
        return binnen !== 0 ? binnen : b.winst - a.winst;
      });
    const gekozen = kandidaten[0];
    if (!gekozen) break;
    index.set(gekozen.laag, index.get(gekozen.laag)! + 1);
    redenen.push({ code: "laag-aangepast", laag: gekozen.laag, van: gekozen.van.methode, naar: gekozen.naar.methode, verlaagd: gekozen.naar.verlaagd });
    indeling = probeer(alleDelen(), vellen, samen);
  }

  const keuzes = keuze();
  // H2 (0.2): stuk per stuk altijd melden, met het aantal naden
  for (const k of keuzes) {
    if (k.optie.methode === "stuk") redenen.push({ code: "stuk-per-stuk", laag: k.laag, naden: NADEN_STUK_PER_STUK });
  }
  if (!indeling) {
    // H5 stap 3: pas daarna een extra vel vragen.
    const res = deelIn(alleDelen(), vellen, TUSSENRUIMTE_KRAP);
    redenen.push({ code: "samen-past-niet", delen: res.nietGeplaatst });
    alternatieven.push({ code: "extra-vel" });
    return { ...basis, status: "past-niet", keuzes, vellen: velIndelingen(res, vellen, alleDelen()) };
  }

  const gebruikt = velIndelingen(indeling, vellen, alleDelen());
  const minSpeling = Math.min(...gebruikt.map((v) => v.speling));
  // H9.3 krap: speling onder 2 mm, of o/f verlaagd naar het minimum. H5: tussenruimte 1 mm bij krap.
  for (const k of keuzes) {
    if (k.optie.verlaagd) redenen.push({ code: "verlaagd", laag: k.laag, methode: k.optie.methode, o: k.optie.o!, f: k.optie.f! });
  }
  if (indeling.tussenruimte < TUSSENRUIMTE) redenen.push({ code: "tussenruimte-krap", tussenruimte: indeling.tussenruimte });
  if (minSpeling < 2) redenen.push({ code: "speling-krap", speling: minSpeling });
  const krap =
    keuzes.some((k) => k.optie.verlaagd) || indeling.tussenruimte < TUSSENRUIMTE || minSpeling < 2;
  return { ...basis, status: krap ? "krap" : "past", speling: minSpeling, keuzes, vellen: gebruikt };
}

/** H9.3: status voor elke papiersoort van het ontwerp. */
export function berekenPapier(ontwerp: Ontwerp, maten: Maten): PapierResultaat[] {
  const bekleding = ontwerp.bekleding ?? [];
  // H16.6: een rol van het palet die niets bekleedt, staat niet in de uitvoer
  const resultaten = (ontwerp.papiersoorten ?? []).filter((p) => !p.palet || bekleding.some((b) => b.papier === p.id)).map((papier) => {
    const lagen = bekleding
      .filter((b) => b.papier === papier.id)
      .flatMap((instelling) => lagenVan(instelling.vlakken).map((laag) => ({ laag, instelling })));
    return berekenPapiersoort(papier, lagen, maten);
  });
  // Legenda: P1, P2… in de volgorde van de papiersoorten en lagen.
  let nummer = 1;
  for (const r of resultaten) {
    for (const k of r.keuzes) for (const d of k.optie.delen) d.label = `P${nummer++}`;
  }
  return resultaten;
}
