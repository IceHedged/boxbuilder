// H27 (27.3, 27.4, 27.9), bouwplan 0.8.5 MK5–MK8 (G6: één motor): de modules in de cellen van een modulaire doos:
// steunen (MR2, MR12, MR13), losse bakken (MR4, MR5), bak in bak (MR16), schuifbak (MR19) en lussen (MR20). Zij leveren
// wat de basisdoos ook levert: kartondelen, blokken, bekledingsvlakken, segmenten, band, en de gegevens voor het
// bouwplan (MR21, MR23, MR24). De maten komen uit cellen.ts; hier staat geen formule dubbel. Geen DOM.
import { bakBinnen, bakBuiten, binnen, buiten, ladeVlakken, vlak, type Bekledingsvlak, type Opening } from "../bekleding/vlakken";
import type { Bouwplan, OnderdeelDef, SamenDef } from "../bouwplan";
import { plaat, type Plaat } from "../bouwstenen/karton";
import type { Gebied, OpeningSoort } from "../bouwstenen/opening";
import { bouwSchotten, schotDikte, schotHoogte } from "../bouwstenen/schotten";
import { LUSJE } from "../bouwstenen/lade";
import { vakMaten } from "../bouwstenen/vakindeling";
import { EEN_VAK } from "../templates/lades";
import { HALVE_MAAN, halveMaan } from "../bouwstenen/uitsparing";
import { blokTussen, prismaBlok, verschuif, type Blok3D, type Ladebeweging, type Scharnier, type Vec3 } from "../ruimte";
import { STROOK_PER_KANT, type LinnenScharnier } from "../scharnieren";
import { bakBlokken, schotBlokken } from "../templates/gemeen";
import type { Linnendeel, SegmentResultaat, TemplateMelding, TemplateResultaat } from "../templates/type";
import { deurSpleet, type CelMaten, type LadeInCel, type RuimteMaten } from "./cellen";
import type { DekGreep, DekSoort, DeurScharnier, Kant } from "./boom";
import { dekGreep, knopMaat, LIPJE } from "./grepen";
import { nummer } from "./kaders";
import type { LosseBakMaten } from "./losse-bak";
import type { Hulpmiddel } from "../templates/type";
import { CODE_RICHEL, CODE_STEUN, type Steun, type Zijde } from "./steun";
import { DEK_PAS } from "./pasregels";
import { rondKarton } from "../afronden";

/** De groep van de blokken van een losse bak en van een steun (kleur, keuze in 3D). */
export const GROEP_LOSSE_BAK = "losseBak";
export const GROEP_STEUN = "steun";
/** DK1 (bouwplan 0.8.6): de groep van een dek (tussenbodem, dichte bovenkant). */
export const GROEP_DEK = "dek";
/** MR20: de groep van de lussen van een losse bak (band). */
export const GROEP_LUS = "bandlus";
/** LC8 (bouwplan 0.8.6): de groep van de blokken van een lade in een cel (zoals de lade van H11.5). */
export const GROEP_LADE = "lade";
/** GP2 (bouwplan 0.8.6): de groep van het lipje van een dekseltje of klep (linnen). */
export const GROEP_LIPJE = "lipje";
/** GP4 (bouwplan 0.8.6): de groep van een knop (gekocht). */
/** DT5 (bouwplan 0.8.6): de groep van de aanslag van een deurtje. */
export const GROEP_AANSLAG = "aanslag";
export const GROEP_KNOP = "knop";
/** KP4 (bouwplan 0.8.6): het vlak met de linnen stroken van de kleppen (pagina Linnen). */

/** H27, MR20: een lus: 25 vrij boven de rand, de uiteinden 15 op de wand (zoals het lusje van een lade, LT1, LT5). */
export const LUS = { breedte: LUSJE.breedte, vrij: LUSJE.vrij, lijm: LUSJE.lijm, lengte: 2 * LUSJE.vrij + 2 * LUSJE.lijm } as const;

/** H27, MR23 (bouwplan MK5, L4): een steun in de samenvoeging "steunen plaatsen": de wand en de richting staan erbij. */
export interface SteunPlaats {
  blok: string;
  zijde: Zijde;
  /** De richting waarin de steun op zijn plaats komt (naar de wand toe). */
  richting: Vec3;
  /** Het niveau (vanaf 0) dat op deze steun rust. */
  niveau: number;
  /** MR2: de hoogte van het karton. */
  hoogte: number;
  lengte: number;
  /** ME1, ME3: de cel (pad) waarvan deze steun de hoogte draagt: het niveau eronder. Slepen schrijft daar. */
  eigenaar: string;
  /** DR2, DR4 (bouwplan 0.8.6): een richel; `mal` = de hoogte van de mal (de onderkant van de richel boven de vloerplaat). */
  richel?: true;
  mal?: number;
}

/** H27, MR24: een losse bak in de samenvoeging "bak passen". */
export interface BakPlaats {
  /** De blokken van dit exemplaar (alleen de bak zelf). */
  blokken: string[];
  /** MA6: het pad van de cel waarin dit exemplaar staat. */
  pad: string;
  /** Het karton van de bak in de ruimte (dichte stand). */
  min: Vec3;
  max: Vec3;
  /** TS4: het nummer van het vak (vanaf 1) en van het niveau (vanaf 1). */
  vak: number;
  niveau: number;
  /** De ruimte van de gastheer heeft één vak (geen schotten): de teksten noemen dan de gastheer, niet "vak 1". */
  enigVak: boolean;
  /** MS1, MS2: de speling per zijde na het afronden (0 in de schuifrichting). */
  speling: { lengte: number; breedte: number; boven: number };
  /** De bak rust op steunen (niveau 2 of hoger); anders op de bodem. */
  opSteunen: boolean;
  /** DR6, DR7 (bouwplan 0.8.6): de bak rust (ook) op dragende schotten: "met" de steunen, of "alleen" (zijden "geen"). */
  opSchotten?: "met" | "alleen";
  /** MR19: een schuifbak, met zijn as en zijn schuifweg. */
  schuif?: { as: "lengte" | "breedte"; weg: number };
}

export interface BakSoort {
  /** Het onderdeel: "losseBak", "losseBak2", "schuifbak" … */
  id: string;
  /** Het onderdeel waarin deze bakken staan ("bak" = de basisdoos). */
  gastheer: string;
  schuif: boolean;
  lussen: boolean;
  /** GP3 (stap K): de duimuitsparing in de twee korte wanden, met haar straal. */
  duim?: number;
  /** De codes van bodem, lange wand en korte wand in de stuklijst. */
  codes: { A: string; B: string; C: string };
  maten: LosseBakMaten;
  exemplaren: BakPlaats[];
}

export interface SteunSoort {
  /**
   * Het onderdeel: "steunen.bak.1" (gastheer, nummer van het vak); richels (DR11): "richels.bak.1". DK4, DK10: de steunen
   * op een tussenbodem zijn een eigen onderdeel: "steunen.bak.1.1" (op de tussenbodem boven niveau 1).
   */
  id: string;
  /** DR11: de richels van één cel: één onderdeel van de soort steun. */
  richel?: true;
  /** DK4, DK10: de steunen staan op de tussenbodem boven dit niveau (vanaf 1); zonder: op de bodem. */
  op?: number;
  /**
   * K5, DK4 (stap L): de steunen staan op de vloer van een eigen ruimte (MD13) en die ligt op een tussenbodem: de
   * samenvoeging "dek plaatsen" van die tussenbodem (eerder staat de plaat in de weg, HM2).
   */
  opDek?: string;
  gastheer: string;
  vak: number;
  /** De codes in de stuklijst: één per maat (lengte × hoogte). */
  codes: string[];
  /** Per exemplaar (een gastheer met herhaling) de steunen, de hoge eerst (MR12). */
  exemplaren: SteunPlaats[][];
}

/** De gegevens van de modules voor het bouwplan (MR21, MR23, MR24). */
/** H27, MR1 (bouwplan MU2, MU3, MU5): een cel in de ruimte: haar netto maat als doos, op haar vloer. */
export interface CelPlaats {
  /** MA6 */
  pad: string;
  /** MA8 (a): het aantal bakken om de cel (0 = een cel van de doos). */
  diepte: number;
  /** TS4: het nummer van het vak (vanaf 1); het niveau vanaf 0. */
  vak: number;
  niveau: number;
  min: Vec3;
  max: Vec3;
  /** De cel bevat een losse bak. */
  bak: boolean;
}

/** DK1, DK9, DK10 (bouwplan 0.8.6): een dek: een tussenbodem of een dichte bovenkant, een eigen onderdeel van de soort plaat. */
export interface DekPlaats {
  /** Het onderdeel: "tussenbodem.bak.1.1" (vak 1, op niveau 1) of "dek.bak.2" (de bovenkant van vak 2). */
  id: string;
  gastheer: string;
  /** DK1: een tussenbodem (tussen twee niveaus) of een dek op het bovenste niveau. */
  tussen: boolean;
  /** MA6: de cel waarop het dek ligt. */
  pad: string;
  /** TS4: het nummer van het vak (vanaf 1) en van het niveau van de cel (vanaf 1). */
  vak: number;
  niveau: number;
  blok: string;
  code: string;
  /** DK6: karton. */
  lengte: number;
  breedte: number;
  /** DK10: de blokken van de drager waarop het dek ligt: lijm op hun bovenkant. */
  dragers: string[];
  /** K5 (stap L): het dek ligt in een vak van een eigen ruimte (MD13): het segment van die ruimte (haar schotten eerst). */
  inRuimte?: string;
}

/** KP2–KP7 (bouwplan 0.8.6): één dekseltje of klep in een cel. */
export interface KlepPlaats {
  /** MA6: de cel waarop het dek ligt; ook het id van zijn beweging. */
  pad: string;
  /** TS4: het nummer van het vak (vanaf 1) en van het niveau van de cel (vanaf 1). */
  vak: number;
  niveau: number;
  /** Het karton van het dek. */
  blok: string;
  /** Alle blokken van dit exemplaar: de plaat, het lipje of de knop, de scharniersteun (klep). */
  blokken: string[];
  /** DK10, KP5: de deksteunen waarop het dek rust (zonder de scharniersteun). */
  dragers: string[];
  /** KP4: de scharniersteun (klep). */
  scharniersteun?: string;
}

/**
 * KP2–KP7, GP1–GP4 (bouwplan 0.8.6): gelijke dekseltjes of kleppen zijn één soort: één onderdeel, hun stappen samen (× n),
 * zoals gelijke bakken (MR21) en lades (LC8).
 */
export interface KlepSoort {
  /** Het onderdeel: "dekseltje" of "klep" (één soort), anders met een nummer. */
  id: string;
  soort: Exclude<DekSoort, "vast">;
  gastheer: string;
  /** De code van het karton (DS1, KL1 …). */
  code: string;
  lengte: number;
  breedte: number;
  greep: DekGreep;
  /** KP3: de scharnierzijde van een klep. */
  kant?: Kant;
  /** KP4: de scharniersteun (karton), met de mal als hij een richel is (DR4). */
  scharniersteun?: { code: string; lengte: number; hoogte: number; richel: boolean; mal?: number };
  /** KP4: de linnen strook: breedte = spleet + 2 × 10 (BB8), lengte = de klep − 4. */
  linnen?: { breedte: number; lengte: number };
  /** GP4: de knop (doorsnee × hoogte). */
  knop?: { doorsnee: number; hoogte: number };
  exemplaren: KlepPlaats[];
}

/** MR27, DR6 (bouwplan 0.8.6, MD13): een cel met een eigen ruimte: haar schotten zijn een eigen onderdeel (DR11). */
export interface CelRuimte {
  /** MA7: het segment = het pad van de cel. */
  segment: string;
  /** Het onderdeel waarin de cel ligt ("bak" = de basisdoos). */
  gastheer: string;
  /** TS4: het nummer van het vak (vanaf 1) en van het niveau (vanaf 1). */
  vak: number;
  niveau: number;
  /** DR6: de schotten dragen het niveau of het dek erboven; `hs`: hun hoogte (karton). */
  dragend: boolean;
  hs: number;
  /** K5, DK4 (stap L): de cel ligt op een tussenbodem: de samenvoeging "dek plaatsen" daarvan (de schotten erna, HM2). */
  opDek?: string;
}

/** H27, LC7, LC8 (bouwplan 0.8.6): een lade in een cel van de doos. */
export interface LadePlaats {
  /** MA6: het pad van de cel; ook het id van haar Ladebeweging en haar segment (LC5). */
  pad: string;
  kant: Kant;
  /** De blokken van de lade zelf (bodem, voor- en achterwand, zijwanden), zonder haar schotten. */
  blokken: string[];
  /** TS4: het nummer van het vak (vanaf 1) en van het niveau (vanaf 1). */
  vak: number;
  niveau: number;
  /** OP2: vol of gedeeltelijk. */
  vol: boolean;
}

/** H27, LC8: gelijke lades zijn één soort: één onderdeel, hun stappen samen (× n). */
export interface LadeSoort {
  /** Het onderdeel: "lade" (één soort) of "lade1", "lade2" … */
  id: string;
  /**
   * De codes van bodem, voor- en achterwand en zijwand in de stuklijst (LB1, LV1, LZ1 …). GP3, V105 (stap K): een front
   * met een halve maan heeft een eigen code (LH1 …); LV is dan alleen de achterwand.
   */
  codes: { B: string; V: string; Z: string; H?: string };
  maten: LadeInCel;
  exemplaren: LadePlaats[];
  /** GP1: zonder lusje (de greep is een halve maan of een knop). */
  lusje: boolean;
  /** GP4, V59: de knop in het midden van het front (alleen bij de greep knop). */
  knop?: { doorsnee: number; hoogte: number };
}

/** LC4, OP2 (bouwplan 0.8.6): een wand met een volle opening: de wandplaat wordt een strook boven (en onder). */
export interface WandOpening {
  kant: Kant;
  /** Het pad van de cel met de lade. */
  pad: string;
  /** Karton, vanaf de onderrand van de wand. */
  z0: number;
  z1: number;
  wand: { lengte: number; hoogte: number };
  strookOnder: number;
  strookBoven: number;
  /** OP2 (stap I): vol, uitsparing of gat. */
  soort?: OpeningSoort;
  /** LC4, OP3 (stap I): een gedeeltelijke opening in de wandplaat (x vanaf de linkerrand van buiten gezien, y vanaf de onderrand). */
  gebied?: Gebied;
  /** DT4, N54 (stap J): het gat van een deurtje: de scharnierzijde (van buiten gezien) heeft geen flap; het linnen ligt daar. */
  scharnier?: DeurScharnier;
}

/** DT1–DT7 (bouwplan 0.8.6): één deurtje in een cel van de doos. */
export interface DeurPlaats {
  /** MA6: de cel met het deurtje. */
  pad: string;
  kant: Kant;
  /** TS4: het nummer van het vak (vanaf 1) en van het niveau (vanaf 1). */
  vak: number;
  niveau: number;
  /** Het karton van het deurtje. */
  blok: string;
  /** Alle blokken van dit exemplaar: het deurtje, het lipje of de knop. */
  blokken: string[];
  /** DT5: de aanslag (karton). */
  aanslag: string;
  /** DT7: het scharnier (de beweging), `deurtje.<pad>`. */
  draai: string;
}

/** DT1–DT7, GP1 (bouwplan 0.8.6): gelijke deurtjes zijn één soort: één onderdeel, hun stappen samen (× n). */
export interface DeurSoort {
  /** Het onderdeel: "deurtje" (één soort), anders met een nummer. */
  id: string;
  /** De code van het karton (DE1 …). */
  code: string;
  lengte: number;
  hoogte: number;
  scharnier: DeurScharnier;
  greep: DekGreep;
  /** GP4: de knop (doorsnee × hoogte). */
  knop?: { doorsnee: number; hoogte: number };
  /** DT4: elke strook linnen (buiten en binnen): breedte g + 2 × 10, lengte = het deurtje − 4. */
  linnen: { breedte: number; lengte: number };
  /** DT3: de spleet aan de scharnierzijde: g (bekleed) en op het kale karton (g + 2p, de buitenstrook). */
  spleet: { bekleed: number; kaal: number };
  /** DT5: de aanslag: een eigen onderdeel (soort steun) met haar code. */
  aanslag: { id: string; code: string; lengte: number; hoogte: number };
  exemplaren: DeurPlaats[];
}

export interface ModulairPlan {
  bakken: BakSoort[];
  steunen: SteunSoort[];
  /** MR27, DR6 (bouwplan 0.8.6): de cellen met een eigen ruimte. */
  celRuimtes?: CelRuimte[];
  /** DK1–DK10 (bouwplan 0.8.6): de dekken (tussenbodems en dichte bovenkanten). */
  dekken?: DekPlaats[];
  /** KP2–KP7 (bouwplan 0.8.6): de dekseltjes en kleppen, per soort. */
  kleppen?: KlepSoort[];
  /** LC1–LC9 (bouwplan 0.8.6): de lades in de cellen, per soort. */
  lades?: LadeSoort[];
  /** LC4, OP2 (bouwplan 0.8.6): de wanden van de doos met een volle opening. */
  openingen?: WandOpening[];
  /** DT1–DT8 (bouwplan 0.8.6): de deurtjes, per soort. */
  deuren?: DeurSoort[];
  /** Alle cellen van het ontwerp, de doos eerst (ook van een lege basisdoos). */
  cellen: CelPlaats[];
}

export interface ModuleDelen {
  karton: Plaat[];
  blokken: Blok3D[];
  bekleding: Bekledingsvlak[];
  segmenten: Record<string, SegmentResultaat>;
  band: Linnendeel[];
  plan: ModulairPlan;
  /** DR4 (bouwplan 0.8.6): de mallen van de richels, één per richelhoogte (stuklijst, Hulpmiddelen; GV3). */
  hulpmiddelen: Hulpmiddel[];
  /** DR7 (bouwplan 0.8.6): "De bak kan kantelen" (de app weigert niet, AR10). */
  meldingen: TemplateMelding[];
  /** LC7 (bouwplan 0.8.6): de lades in de cellen schuiven langs hun kant; een dekseltje gaat recht omhoog (KP2). */
  lades: Ladebeweging[];
  /** KP7 (bouwplan 0.8.6): de kleppen draaien om hun scharnier. */
  scharnieren: Scharnier[];
  /** KP4 (bouwplan 0.8.6): de linnen stroken van de kleppen. */
  linnenScharnieren: LinnenScharnier[];
}

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const letter = (i: number) => LETTERS[i % 26]! + (i >= 26 ? String(Math.floor(i / 26)) : "");

interface BakExemplaar {
  cel: CelMaten;
  opSchotten?: "met" | "alleen";
  vak: number;
  enigVak: boolean;
  /** De hoek (min) van het karton van de bak in de wereld. */
  hoek: Vec3;
  /** De oorsprong van zijn ruimte: de hoek links achter op de beklede bodem. */
  oorsprong: Vec3;
}
interface BakVerzameld {
  sleutel: string;
  gast: number;
  maten: LosseBakMaten;
  schuif: boolean;
  lussen: boolean;
  /** GP3 (stap K): de straal van de duimuitsparing; ontbreekt: geen duimuitsparing. */
  duim?: number;
  exemplaren: BakExemplaar[];
}
/** K5, DK4 (stap L): een tussenbodem als vloerplaat: de gastheer, het vak en het niveau eronder (vanaf 1). */
interface Vloerplaat {
  gast: number;
  vak: number;
  niveau: number;
}
interface SteunVerzameld {
  sleutel: string;
  gast: number;
  vak: number;
  /** K5 (stap L): de vloer van de ruimte van dit vak is een tussenbodem (een eigen ruimte op een tussenbodem). */
  vloer?: Vloerplaat;
  exemplaren: { oorsprong: Vec3; x: number; y: number; b: number; h: number; steunen: Steun[]; paden: string[] }[];
}

/**
 * H27: de modules van een modulair ontwerp. `doos` = de maten van de boom (cellen.ts); `oorsprong` = de hoek links
 * achter van de netto ruimte van de basisdoos, op de beklede bodem (x langs de lengte, z langs de breedte, −z = achter).
 */
export function bouwModules(doos: RuimteMaten, oorsprong: Vec3, t: number, p: number): ModuleDelen {
  const ts = schotDikte(t, p);
  const bakken: BakVerzameld[] = [];
  const steunen: SteunVerzameld[] = [];
  const cellen: CelPlaats[] = [];

  // 1. verzamelen: gelijke bakken in dezelfde gastheer zijn één soort (MR21: hun stappen samen, × n)
  const celRuimtes: { cel: CelMaten; vak: number; oorsprong: Vec3; gast: number; vloer?: Vloerplaat }[] = [];
  const dekken: { cel: CelMaten; vak: number; oorsprong: Vec3; gast: number; rect: { x: number; y: number; b: number; h: number }; inRuimte?: string }[] = [];
  const kleppen: KlepCel[] = [];
  const ladeCellen: { cel: CelMaten; vak: number; oorsprong: Vec3; netto: RuimteMaten["netto"] }[] = [];
  const deurCellen: DeurCel[] = [];
  // V111 (voorstel, stap L): de vakken van een eigen ruimte (MD13) tellen door na de vakken van de ruimte van hun
  // gastheer (de doos: vak 1; de drie vakken van de eigen ruimte daarin: vak 2, 3, 4). Zo heeft elk vak een eigen nummer
  // in de namen van de onderdelen ("Steunen in vak 4"), ook als de eigen ruimte zelf "vak 1" heet.
  const volgend = new Map<number, number>();
  /** `basisNr`: het nummer vóór het eerste vak van een eigen ruimte; `vloer0`: de tussenbodem onder die ruimte (K5). */
  const loop = (rm: RuimteMaten, o: Vec3, gast: number, basisNr?: number, vloer0?: Vloerplaat) => {
    if (basisNr === undefined) volgend.set(gast, rm.vakken.length);
    for (const v of rm.vakken) {
      const vakNr = (basisNr ?? 0) + nummer(rm, v.rij, v.vak);
      // DK4: de vloerplaat onder niveau i: de hoogste tussenbodem eronder in dit vak, anders die onder de ruimte (K5)
      const vloerOnder = (i: number): Vloerplaat | undefined => {
        for (let k = i - 1; k >= 0; k--) if (v.niveaus[k]!.dek?.tussen) return { gast, vak: vakNr, niveau: k + 1 };
        return vloer0;
      };
      if (v.steunen.length) {
        const sleutel = `${gast}|${vakNr}`;
        let s = steunen.find((x) => x.sleutel === sleutel);
        if (!s) steunen.push((s = { sleutel, gast, vak: vakNr, ...(vloer0 ? { vloer: vloer0 } : {}), exemplaren: [] }));
        s.exemplaren.push({ oorsprong: o, x: v.x, y: v.y, b: v.b, h: v.h, steunen: v.steunen, paden: v.niveaus.map((n) => n.pad) });
      }
      for (const n of v.niveaus) {
        // MR1: de cel in de ruimte: haar netto maat, op haar vloer
        const min: Vec3 = [o[0] + n.x, o[1] + n.vloer, o[2] + n.y];
        cellen.push({ pad: n.pad, diepte: rm.diepte, vak: vakNr, niveau: n.niveau, min, max: [min[0] + n.netto.lengte, min[1] + n.netto.hoogte, min[2] + n.netto.breedte], bak: !!n.bak });
        // DK1 (bouwplan 0.8.6): een vast dek op de cel (de soorten los, klep en dekseltje komen met hun stap)
        if (n.dek && n.bron.dek?.soort === "vast") dekken.push({ cel: n, vak: vakNr, oorsprong: o, gast, rect: { x: v.x, y: v.y, b: v.b, h: v.h }, ...(basisNr !== undefined ? { inRuimte: rm.segment } : {}) });
        // KP2–KP7 (bouwplan 0.8.6): een dekseltje of een klep op het bovenste niveau
        else if (n.dek) kleppen.push({ cel: n, vak: vakNr, oorsprong: o, gast, rect: { x: v.x, y: v.y, b: v.b, h: v.h }, steunen: v.steunen, Hr: rm.Hr });
        // LC1–LC4 (bouwplan 0.8.6): een lade in een cel van de doos
        if (n.lade) ladeCellen.push({ cel: n, vak: vakNr, oorsprong: o, netto: rm.netto });
        // DT1–DT3 (bouwplan 0.8.6): een deurtje in een cel van de doos; een opening die niet past, meldt het kader (OP3)
        if (n.deur && !n.deur.weigering) deurCellen.push({ cel: n, vak: vakNr, oorsprong: o, netto: rm.netto });
        // MR27, DR6 (MD13): de eigen ruimte van de cel begint op haar vloer, in haar hoek; haar cellen horen bij dezelfde gastheer
        if (n.eigen) {
          const vloer = vloerOnder(n.niveau);
          celRuimtes.push({ cel: n, vak: vakNr, oorsprong: min, gast, ...(vloer ? { vloer } : {}) });
          const start = volgend.get(gast) ?? 0;
          volgend.set(gast, start + n.eigen.ruimte.vakken.length);
          loop(n.eigen.ruimte, min, gast, start, vloer);
          continue;
        }
        if (!n.bak) continue;
        const m = n.bak.maten;
        // een bak zonder maat (de cel is te klein: MA8, de melding staat erbij) wordt niet gebouwd
        if (m.Li <= 0 || m.Wi <= 0 || m.Hi <= 0) continue;
        // GP3 (stap K): de duimuitsparing (met haar straal) maakt een andere soort bak
        const duim = n.bak.bron.duim ? (n.bak.bron.straal?.waarde ?? HALVE_MAAN) : undefined;
        const sleutel = `${gast}|${m.Li}|${m.Wi}|${m.Hi}|${!!n.bak.bron.lussen}|${!!n.bak.bron.schuif}|${JSON.stringify(n.bak.bron.ruimte)}${duim !== undefined ? `|duim${duim}` : ""}`;
        let k = bakken.findIndex((x) => x.sleutel === sleutel);
        if (k < 0) k = bakken.push({ sleutel, gast, maten: m, schuif: !!n.bak.bron.schuif, lussen: !!n.bak.bron.lussen, ...(duim !== undefined ? { duim } : {}), exemplaren: [] }) - 1;
        // MR4: de beklede bak staat met zijn speling in de cel; het karton ligt p binnen de beklede maat
        const hoek: Vec3 = [o[0] + n.bak.x + p, o[1] + n.vloer + p, o[2] + n.bak.y + p];
        // MR16: de ruimte van de bak: binnen de wanden (t) en de binnenbekleding (p), op de beklede bodem
        const eigen: Vec3 = [hoek[0] + t + p, hoek[1] + t + p, hoek[2] + t + p];
        // DR6, DR7: rust de bak op de dragende schotten van de cel eronder (met of zonder steunen aan de wand)?
        const onder = n.niveau > 0 ? v.niveaus[n.niveau - 1] : undefined;
        const opSchotten = onder?.eigen?.dragend ? (n.drager === "geen" ? ("alleen" as const) : ("met" as const)) : undefined;
        bakken[k]!.exemplaren.push({ cel: n, vak: vakNr, enigVak: rm.vakken.length === 1, hoek, oorsprong: eigen, ...(opSchotten ? { opSchotten } : {}) });
        loop(n.bak.ruimte, eigen, k);
      }
    }
  };
  loop(doos, oorsprong, -1);

  // TS4, MH4: één losse bak heet "Losse bak"; meer soorten krijgen een nummer
  const bakId = (k: number) => `${bakken[k]!.schuif ? "schuifbak" : "losseBak"}${bakken.length > 1 ? k + 1 : ""}`;
  const gastId = (g: number) => (g < 0 ? "bak" : bakId(g));
  // K5, DK4 (stap L): de samenvoeging "dek plaatsen" van een tussenbodem (zie de dekken hieronder)
  const dekPlaatsenVan = (x: Vloerplaat) => `dekPlaatsen.tussenbodem.${gastId(x.gast)}.${x.vak}.${x.niveau}`;

  const uit: ModuleDelen = { karton: [], blokken: [], bekleding: [], segmenten: {}, band: [], plan: { bakken: [], steunen: [], cellen }, hulpmiddelen: [], meldingen: [], lades: [], scharnieren: [], linnenScharnieren: [] };

  // 2. steunen (MR2, MR12, MR13): beklede stroken tegen de binnenwand, op de beklede bodem; DR2, DR11 (bouwplan 0.8.6):
  // de richels van een vak zijn een eigen onderdeel (van de soort steun), met hun eigen codes (RI1, RI2 …)
  const nr = { steun: 0, richel: 0 };
  const groepen = steunen.flatMap((s) =>
    (["steun", "richel"] as const).flatMap((soortNaam) => {
      const richel = soortNaam === "richel";
      // KP4, KP5: de scharniersteun hoort bij de klep (op het linnen), niet bij de steunen van het vak
      const exemplaren = s.exemplaren.map((ex) => ({ ...ex, steunen: ex.steunen.filter((st) => !!st.richel === richel && !st.scharnier) }));
      // DK4, DK10: een steun staat op de hoogste vloerplaat onder zijn niveau; de steunen op een tussenbodem zijn een eigen
      // onderdeel: zij komen pas na "dek plaatsen" van die tussenbodem (eerder staat de plaat in de weg, HM2)
      const vloeren = [...new Set(exemplaren[0]!.steunen.map((st) => st.vanaf))].sort((a, b) => a - b);
      return vloeren.map((op) => ({ s: { ...s, exemplaren: exemplaren.map((ex) => ({ ...ex, steunen: ex.steunen.filter((st) => st.vanaf === op) })) }, richel, op }));
    }),
  );
  groepen.forEach(({ s, richel, op }) => {
    const id = `${richel ? "richels" : "steunen"}.${gastId(s.gast)}.${s.vak}${op ? `.${op}` : ""}`;
    const soort: SteunSoort = { id, ...(richel ? { richel: true as const } : {}), ...(op ? { op } : s.vloer ? { opDek: dekPlaatsenVan(s.vloer) } : {}), gastheer: gastId(s.gast), vak: s.vak, codes: [], exemplaren: [] };
    const ids: string[] = [];
    const prefix = richel ? CODE_RICHEL : CODE_STEUN;
    // H12.2: elke maat (lengte × hoogte) heeft haar eigen code in de stuklijst: ST1, ST2 …
    const codeVan = new Map<string, string>();
    s.exemplaren.forEach((ex, e) => {
      const sfx = e === 0 ? "" : `.${e + 1}`;
      const plaatsen: SteunPlaats[] = [];
      const teller = new Map<string, number>();
      ex.steunen.forEach((st) => {
        const maat = `${st.lengte}×${st.hoogte}`;
        if (!codeVan.has(maat)) {
          const n = ++nr[richel ? "richel" : "steun"];
          codeVan.set(maat, `${prefix}${n}`);
          soort.codes.push(`${prefix}${n}`);
        }
        const code = codeVan.get(maat)!;
        const i = teller.get(code) ?? 0;
        teller.set(code, i + 1);
        const blok = `${code}${letter(i)}${sfx}`;
        const [x0, x1, z0, z1] = steunRechthoek(st, ex, t, p);
        const o = ex.oorsprong;
        // DR2: een richel hangt met zijn onderkant op de hoogte van de mal (`voet`); een steun staat op de vloerplaat
        uit.blokken.push(blokTussen(blok, code, GROEP_STEUN, [o[0] + x0, o[1] + st.basis + st.voet, o[2] + z0], [o[0] + x1, o[1] + st.basis + st.voet + st.hoogte, o[2] + z1]));
        ids.push(blok);
        const richting: Vec3 = st.zijde === "achter" ? [0, 0, -1] : st.zijde === "voor" ? [0, 0, 1] : st.zijde === "links" ? [-1, 0, 0] : [1, 0, 0];
        plaatsen.push({ blok, zijde: st.zijde, richting, niveau: st.niveau, hoogte: st.hoogte, lengte: st.lengte, eigenaar: ex.paden[st.niveau - 1]!, ...(st.richel ? { richel: true as const, mal: st.voet } : {}) });
        // MR2: karton lengte × hoogte, naar beneden op 0,5 (H1.1); gelijke maten samen op één regel
        const regel = uit.karton.find((r) => r.code === code);
        if (regel) regel.aantal += 1;
        else uit.karton.push({ ...plaat(code, st.lengte, st.hoogte, "in"), exact: { lengte: st.vrij, breedte: st.hoogte } });
      });
      soort.exemplaren.push(plaatsen);
    });
    // MR2: bekleed als een schot (H11.2): papier (lengte + 2 × 8) × (2 × hoogte + t), over de bovenrand
    const papier = uit.karton.filter((r) => soort.codes.includes(r.code)).map((r) => ({ code: r.code, lengte: r.lengte + 2 * 8, breedte: 2 * r.breedte + t, aantal: r.aantal }));
    const eerste = uit.karton.find((r) => r.code === soort.codes[0])!;
    uit.bekleding.push(
      vlak(id, "schotten", "schotpapier", { Lo: eerste.lengte, Wo: ts, Ho: eerste.breedte }, ids.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
        zichtbaar: "open",
        extra: { schotten: papier },
      }),
    );
    uit.plan.steunen.push(soort);
    // DR4: elke richelhoogte één mal: onbekleed grijsbord uit de rest, zo hoog als de onderkant van de richel. De lengte:
    // de kortste richel van die hoogte (bij rondom past de mal dan ook tussen de richels van de korte zijden)
    if (richel)
      for (const x of soort.exemplaren[0]!) {
        const bestaand = uit.hulpmiddelen.find((h) => h.breedte === x.mal);
        if (!bestaand) uit.hulpmiddelen.push({ code: "mal", lengte: x.lengte, breedte: x.mal!, aantal: 1 });
        else bestaand.lengte = Math.min(bestaand.lengte, x.lengte);
      }
  });

  // 3. losse bakken (MR4, MR5), met hun schotten (MR16, H11.2) en lussen (MR20)
  bakken.forEach((b, k) => {
    const id = bakId(k);
    const nr = k + 1;
    const codes = { A: `MA${nr}`, B: `MB${nr}`, C: `MC${nr}` };
    const bak = b.maten.bak;
    const n = b.exemplaren.length;
    // GP3, V25, V86 (stap K): de duimuitsparing in het midden van de bovenrand van de twee korte wanden (MR20: waar de
    // lussen zitten); past zij niet (OP3), dan geen uitsparing: de kaderregel (straalPast) meldt het
    const kortLangsZ = bak.A.lengte >= bak.A.breedte;
    const kort = kortLangsZ ? "C" : "B";
    const wandB = b.duim !== undefined && kort === "B" ? maanPlaat({ code: codes.B, ...bak.B, aantal: 2 * n }, b.duim) : undefined;
    const wandC = b.duim !== undefined && kort === "C" ? maanPlaat({ code: codes.C, ...bak.C, aantal: 2 * n }, b.duim) : undefined;
    const duimPlaat = wandB ?? wandC;
    uit.karton.push({ code: codes.A, ...bak.A, aantal: n }, wandB ?? { code: codes.B, ...bak.B, aantal: 2 * n }, wandC ?? { code: codes.C, ...bak.C, aantal: 2 * n });
    const soort: BakSoort = { id, gastheer: gastId(b.gast), schuif: b.schuif, lussen: b.lussen, ...(duimPlaat ? { duim: b.duim! } : {}), codes, maten: b.maten, exemplaren: [] };
    const alleIds: string[] = [];
    const schotIds: string[] = [];
    let schotPapier: { code: string; lengte: number; breedte: number; aantal: number }[] = [];
    let hsBak = 0;
    b.exemplaren.forEach((ex, e) => {
      const sfx = e === 0 ? "" : `.${e + 1}`;
      const naam: Record<string, string> = { A: codes.A, B1: `${codes.B}a`, B2: `${codes.B}b`, C1: `${codes.C}a`, C2: `${codes.C}b` };
      const segment = ex.cel.bak!.ruimte.segment;
      // bakBlokken zet de bak met zijn midden op x = z = 0
      const dx = ex.hoek[0] + bak.karton.lengte / 2;
      const dz = ex.hoek[2] + bak.karton.breedte / 2;
      const eigen = verschuif(bakBlokken(bak, t, 0, 0, GROEP_LOSSE_BAK, segment), [dx, ex.hoek[1], dz]).map((z): Blok3D => {
        const id = `${naam[z.id]}${sfx}`;
        const code = codes[z.code as "A" | "B" | "C"];
        // GP3: een korte wand met de duimuitsparing is een prisma met de vorm van de plaat (B dwars op z, C dwars op x)
        if (!duimPlaat?.vorm || z.code !== kort) return { ...z, id, code };
        const punten = duimPlaat.vorm.map(([a, y]) => (kort === "B" ? [z.min[0] + a, z.min[1] + y] : [z.min[1] + y, z.min[2] + a]) as [number, number]);
        return { ...prismaBlok(id, code, z.groep, kort === "B" ? 2 : 0, punten, z.min[kort === "B" ? 2 : 0], z.max[kort === "B" ? 2 : 0]), ...(z.segment ? { segment: z.segment } : {}) };
      });
      uit.blokken.push(...eigen);
      alleIds.push(...eigen.map((z) => z.id));
      const cel = ex.cel;
      const m = cel.bak!.maten;
      soort.exemplaren.push({
        blokken: eigen.map((z) => z.id),
        pad: cel.pad,
        min: [ex.hoek[0], ex.hoek[1], ex.hoek[2]],
        max: [ex.hoek[0] + bak.karton.lengte, ex.hoek[1] + bak.karton.hoogte, ex.hoek[2] + bak.karton.breedte],
        vak: ex.vak,
        niveau: cel.niveau + 1,
        enigVak: ex.enigVak,
        speling: m.speling,
        opSteunen: cel.niveau > 0,
        ...(ex.opSchotten ? { opSchotten: ex.opSchotten } : {}),
        ...(m.schuifAs ? { schuif: { as: m.schuifAs, weg: m.schuifweg ?? 0 } } : {}),
      });
      // MR16: de ruimte van de bak is een segment (MA7); zijn schotten: H11.2, hs = Hi − p − 1
      const rm = cel.bak!.ruimte;
      const hs = schotHoogte(m.Hi, p);
      hsBak = hs;
      const seg: SegmentResultaat = { netto: rm.netto, vakindeling: rm.bron.vakindeling, maten: rm.maten, hs, voet: ex.oorsprong[1] };
      uit.segmenten[segment] = seg;
      const schotten = verschuif(schotBlokken(seg, t, segment), [ex.oorsprong[0] + rm.netto.lengte / 2, 0, ex.oorsprong[2] + rm.netto.breedte / 2]).map((z) => {
        const code = z.code === "SL" ? `ML${nr}` : `MK${nr}`;
        return { ...z, id: `${code}${letter(Number(z.id.replace(/\D+/g, "")) - 1)}${sfx}`, code };
      });
      uit.blokken.push(...schotten);
      schotIds.push(...schotten.map((z) => z.id));
      if (e === 0) {
        const s = bouwSchotten(rm.maten, hs, t, p);
        const hernoem = <T extends { code: string }>(x: T): T => ({ ...x, code: x.code === "SL" ? `ML${nr}` : `MK${nr}` });
        uit.karton.push(...[...s.lang, ...s.kort].map(hernoem).map((x) => ({ ...x, aantal: x.aantal * n })));
        schotPapier = s.papier.map(hernoem).map((x) => ({ ...x, aantal: x.aantal * n }));
      }
      // MR20: 2 lussen van band, in het midden van de korte wanden, aan de binnenkant; 25 vrij boven de rand
      if (b.lussen) {
        const wanden = eigen.filter((z) => z.code === (kortLangsZ ? codes.C : codes.B));
        wanden.forEach((w, i) => {
          const as = kortLangsZ ? 0 : 2;
          const langs = kortLangsZ ? 2 : 0;
          const binnenkant = i === 0 ? w.max[as] : w.min[as];
          const naarBinnen = i === 0 ? 1 : -1;
          const midden = (w.min[langs] + w.max[langs]) / 2;
          const min: Vec3 = [0, w.max[1] - LUS.lijm, 0];
          const max: Vec3 = [0, w.max[1] + LUS.vrij, 0];
          min[as] = Math.min(binnenkant, binnenkant + naarBinnen * 0.3);
          max[as] = Math.max(binnenkant, binnenkant + naarBinnen * 0.3);
          min[langs] = midden - LUS.breedte / 2;
          max[langs] = midden + LUS.breedte / 2;
          uit.blokken.push({ id: `lus.${w.id}`, code: "lus", groep: GROEP_LUS, materiaal: "papier", min, max, volgt: w.id });
        });
      }
    });
    if (b.lussen) uit.band.push({ code: "lus", lengte: LUS.lengte, breedte: LUS.breedte, aantal: 2 * n });
    // H15.2: de vlakken van de bak: buiten (kruis of strook, H2), binnen (kruis, H15.3); bij herhaling per exemplaar
    const eerste = soort.exemplaren[0]!.blokken;
    const wanden = { achter: eerste[1]!, voor: eerste[2]!, links: eerste[3]!, rechts: eerste[4]! };
    const basisBuiten = { ...bakBuiten(bak, { id: `${id}.buiten` }), ...(duimPlaat ? { openingen: duimOpeningen(bak, kort, b.duim!) } : {}) };
    uit.bekleding.push(
      { ...basisBuiten, blokken: buiten(...alleIds), extra: n > 1 ? { lades: b.exemplaren.map(() => ({ lengte: bak.karton.lengte, diepte: bak.karton.breedte, hoogte: bak.karton.hoogte })) } : { wanden } },
      bakBinnen(b.maten.Li, b.maten.Wi, b.maten.Hi, binnen(...alleIds), "bakBinnen", `${id}.binnen`, n > 1 ? { lades: b.exemplaren.map(() => ({ lengte: bak.A.lengte, diepte: bak.A.breedte, hoogte: b.maten.Hi })) } : undefined),
    );
    if (schotIds.length && schotPapier.length) {
      const eersteSchot = schotPapier[0]!;
      uit.bekleding.push(
        vlak(`schotten.${id}`, "schotten", "schotpapier", { Lo: eersteSchot.lengte - 16, Wo: ts, Ho: hsBak }, schotIds.map((s) => ({ id: s, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
          zichtbaar: "open",
          extra: { schotten: schotPapier },
        }),
      );
    }
    uit.plan.bakken.push(soort);
  });

  // 4. MR27, DR6, DR11 (bouwplan 0.8.6): de schotten van een cel met een eigen ruimte: H11.2 en H12.9, op de vloer van
  // de cel; dragend: zo hoog als de steun (DR1). Codes CL (doorlopend) en CK (kort), per cel genummerd.
  const schottenVan = new Map<string, Blok3D[]>();
  celRuimtes.forEach((c, k) => {
    const e = c.cel.eigen!;
    const rm = e.ruimte;
    const nr = k + 1;
    const segment = rm.segment;
    const seg: SegmentResultaat = { netto: rm.netto, vakindeling: rm.bron.vakindeling, maten: rm.maten, hs: e.hs, voet: c.oorsprong[1] };
    uit.segmenten[segment] = seg;
    const hernoemCode = (code: string) => (code === "SL" ? `CL${nr}` : `CK${nr}`);
    const schotten = verschuif(schotBlokken(seg, t, segment), [c.oorsprong[0] + rm.netto.lengte / 2, 0, c.oorsprong[2] + rm.netto.breedte / 2]).map((z) => {
      const code = hernoemCode(z.code);
      return { ...z, id: `${code}${letter(Number(z.id.replace(/\D+/g, "")) - 1)}`, code };
    });
    if (schotten.length === 0) return;
    uit.blokken.push(...schotten);
    const sch = bouwSchotten(rm.maten, e.hs, t, p);
    const hernoem = <T extends { code: string }>(x: T): T => ({ ...x, code: hernoemCode(x.code) });
    uit.karton.push(...[...sch.lang, ...sch.kort].map(hernoem));
    const papier = sch.papier.map(hernoem);
    const niveau = c.cel.niveau + 1;
    uit.bekleding.push(
      vlak(`schotten.vak${c.vak}${niveau > 1 ? `.${niveau}` : ""}`, "schotten", "schotpapier", { Lo: papier[0]!.lengte - 16, Wo: ts, Ho: e.hs }, schotten.map((z) => ({ id: z.id, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
        zichtbaar: "open",
        extra: { schotten: papier },
      }),
    );
    (uit.plan.celRuimtes ??= []).push({ segment, gastheer: gastId(c.gast), vak: c.vak, niveau, dragend: e.dragend, hs: e.hs, ...(c.vloer ? { opDek: dekPlaatsenVan(c.vloer) } : {}) });
    schottenVan.set(segment, schotten);
  });

  // 6. DK1, DK5, DK6, DK9 (bouwplan 0.8.6): de dekken. Karton = de netto maat van het vak − 2 × MS7 − 2p, naar beneden op
  // 0,5, midden in het vak; het karton ligt op de beklede drager (de bovenkant van de drager + 2p: zijn papier en dat van
  // het dek). Aan beide zijden bekleed (vrij-plaat, BK3): boven met een omslag van 15, onder een spiegel 2 binnen de rand.
  dekken.forEach((d, k) => {
    const dek = d.cel.dek!;
    const tussen = dek.tussen;
    const L = rondKarton(d.rect.b - 2 * DEK_PAS.vast - 2 * p, "in");
    const B = rondKarton(d.rect.h - 2 * DEK_PAS.vast - 2 * p, "in");
    const x0 = d.oorsprong[0] + d.rect.x + (d.rect.b - L) / 2;
    const z0 = d.oorsprong[2] + d.rect.y + (d.rect.h - B) / 2;
    const y0 = d.oorsprong[1] + dek.basis + dek.top + 2 * p;
    const code = `${tussen ? "TB" : "DK"}${k + 1}`;
    const gastheer = gastId(d.gast);
    const niveau = d.cel.niveau + 1;
    const id = tussen ? `tussenbodem.${gastheer}.${d.vak}.${niveau}` : `dek.${gastheer}.${d.vak}`;
    const blok = blokTussen(code, code, GROEP_DEK, [x0, y0, z0], [x0 + L, y0 + t, z0 + B]);
    uit.blokken.push(blok);
    uit.karton.push({ ...plaat(code, L, B, "in"), exact: { lengte: d.rect.b - 2 * DEK_PAS.vast - 2 * p, breedte: d.rect.h - 2 * DEK_PAS.vast - 2 * p } });
    // DK10: de drager: elk blok (steun, richel, dragend schot) waarvan de beklede bovenkant onder het dek ligt
    const dragers = uit.blokken
      .filter((z) => (z.groep === GROEP_STEUN || z.groep === "schot") && Math.abs(z.max[1] + 2 * p - y0) < 1e-6)
      .filter((z) => z.max[0] > x0 && z.min[0] < x0 + L && z.max[2] > z0 && z.min[2] < z0 + B)
      .map((z) => z.id);
    uit.bekleding.push(
      vlak(`${id}.boven`, "binnen", "vrij-plaat", { Lo: L, Wo: t, Ho: B }, [{ id: code, zijde: "buiten", alleen: ["boven", "links", "rechts", "achter", "voor"] }], "plaatBekleden", {
        randen: { boven: "omslag", onder: "omslag" },
        extra: { plaat: { lengte: L, breedte: B } },
      }),
      vlak(`${id}.onder`, "binnen", "vrij-plaat", { Lo: L - 4, Wo: t, Ho: B - 4 }, [{ id: code, zijde: "buiten", alleen: ["onder"] }], "plaatBekleden", {
        extra: { plaat: { lengte: L - 4, breedte: B - 4, omslag: 0 } },
      }),
    );
    (uit.plan.dekken ??= []).push({ id, gastheer, tussen, pad: d.cel.pad, vak: d.vak, niveau, blok: code, code, lengte: L, breedte: B, dragers, ...(d.inRuimte ? { inRuimte: d.inRuimte } : {}) });
    // DK7 (MR6, MR14): de cel onder een vast dek zonder lade en zonder deurtje is niet bereikbaar; de app weigert niet
    if (!d.cel.lade && !(d.cel.deur && !d.cel.deur.weigering)) uit.meldingen.push({ code: "niet-bereikbaar", waarden: { vak: d.vak, niveau } });
  });

  // 7. LC1–LC9 (bouwplan 0.8.6): de lades in de cellen
  bouwLades(ladeCellen, uit, t, p);

  // 8. KP2–KP9, GP1–GP4 (bouwplan 0.8.6): de dekseltjes en de kleppen
  bouwKleppen(kleppen, uit, gastId, t, p);

  // 9. DT1–DT7, GP1 (bouwplan 0.8.6): de deurtjes, met hun linnen en hun aanslag
  bouwDeuren(deurCellen, uit, t, p);

  // 5. DR7, V29 (bouwplan 0.8.6): een bak die alleen op dragende schotten rust (zijden "geen"). Per richting (x en z):
  // de buitenste schotten moeten de middelste helft van de beklede bak omvatten (¼ tot ¾, op zijn plaats in de cel).
  // Anders: de melding "De bak kan kantelen"; geen weigering (AR10).
  for (const soort of uit.plan.bakken)
    for (const ex of soort.exemplaren) {
      if (ex.opSchotten !== "alleen") continue;
      const st = leesStap(ex.pad);
      const onder = st && st.niveau > 0 ? `${st.voor}${st.rij}.${st.vak}.${st.niveau - 1}` : undefined;
      const schotten = onder ? schottenVan.get(onder) : undefined;
      if (!schotten?.length) continue;
      const kantelt = ([0, 2] as const).some((as) => {
        // de beklede bak: het karton ligt p binnen de beklede maat
        const a = ex.min[as] - p;
        const b = ex.max[as] + p;
        const van = Math.min(...schotten.map((z) => z.min[as]));
        const tot = Math.max(...schotten.map((z) => z.max[as]));
        return van > a + (b - a) / 4 + 1e-9 || tot < a + (3 * (b - a)) / 4 - 1e-9;
      });
      if (kantelt) uit.meldingen.push({ code: "kantelen", waarden: { vak: ex.vak, niveau: ex.niveau } });
    }
  return uit;
}

/**
 * GP3, V25, V86 (bouwplan 0.8.6, stap K): een plaat met de halve maan (of duimuitsparing) in het midden van de bovenrand;
 * past zij niet (OP3: 8 tot de zijrand, straal kleiner dan de hoogte), dan undefined (de kaderregel straalPast meldt het).
 */
function maanPlaat(p: Plaat, straal: number): Plaat | undefined {
  try {
    return halveMaan(p, straal);
  } catch {
    return undefined;
  }
}

/**
 * GP3, BK4 (stap K): de duimuitsparingen in het buitenvel van een losse bak: in de twee korte wanden (B: achter en voor,
 * C: links en rechts), midden in de wand van de strook, van de bovenrand tot de straal eronder.
 */
function duimOpeningen(bak: LosseBakMaten["bak"], kort: "B" | "C", straal: number): Opening[] {
  const breed = kort === "B" ? bak.karton.lengte : bak.karton.breedte;
  const H = bak.karton.hoogte;
  const wanden = kort === "B" ? (["achter", "voor"] as const) : (["links", "rechts"] as const);
  return wanden.map((wand) => ({ wand, z0: H - straal, z1: H, x0: breed / 2 - straal, x1: breed / 2 + straal, boog: { straal } }));
}

/** LC7: de schuifrichting van een lade per kant (−z = achter). */
const RICHTING: Record<Kant, Vec3> = { voor: [0, 0, 1], achter: [0, 0, -1], rechts: [1, 0, 0], links: [-1, 0, 0] };

/**
 * H27, LC3–LC9 (bouwplan 0.8.6): de lades in de cellen van de doos. De lade is de bouwsteen van H11.5 (`bouwLade`, in
 * cellen.ts) en staat in de dichte stand met haar front gelijk met de buitenkant van de wand (tf = 0, r = 0), dwars
 * midden in haar cel en in de hoogte midden in haar vak (zoals de romp, H11.4). Gelijke lades zijn één soort (LC8).
 */
function bouwLades(cellen: { cel: CelMaten; vak: number; oorsprong: Vec3; netto: RuimteMaten["netto"] }[], uit: ModuleDelen, t: number, p: number): void {
  if (cellen.length === 0) return;
  const ts = schotDikte(t, p);
  const soorten: { sleutel: string; cellen: typeof cellen }[] = [];
  for (const c of cellen) {
    const l = c.cel.lade!;
    const sleutel = `${l.maten.lengte}|${l.maten.hoogte}|${l.maten.diepte}|${l.bron.greep ?? "lusje"}|${l.bron.greep === "halveMaan" ? (l.bron.straal?.waarde ?? HALVE_MAAN) : ""}|${JSON.stringify(l.bron.vakindeling ?? EEN_VAK)}`;
    const s = soorten.find((x) => x.sleutel === sleutel);
    if (s) s.cellen.push(c);
    else soorten.push({ sleutel, cellen: [c] });
  }
  const lades: LadeSoort[] = [];
  soorten.forEach((s, k) => {
    const nr = k + 1;
    const id = soorten.length > 1 ? `lade${nr}` : "lade";
    const eerste = s.cellen[0]!.cel.lade!;
    const l = eerste.maten;
    const n = s.cellen.length;
    // GP3, V25, V86: de halve maan in de bovenrand van het front, midden; straal 10 of vrij gegeven. Past zij niet (OP3),
    // dan geen halve maan: de kaderregel (straalPast) meldt het
    const straal = eerste.bron.straal?.waarde ?? HALVE_MAAN;
    const maan = eerste.bron.greep === "halveMaan" ? maanPlaat({ ...l.voorAchter, code: `LH${nr}`, aantal: n }, straal) : undefined;
    const codes = { B: `LB${nr}`, V: `LV${nr}`, Z: `LZ${nr}`, ...(maan ? { H: maan.code } : {}) };
    // LC9, H11.5: de delen van de lade (ladeDelen), met het nummer van de soort; V105: het front met de halve maan apart
    uit.karton.push({ ...l.bodem, code: codes.B, aantal: n }, { ...l.voorAchter, code: codes.V, aantal: (maan ? 1 : 2) * n, ...(maan ? { naam: "deel.modulair.LVachter#" } : {}) }, { ...l.zij, code: codes.Z, aantal: 2 * n }, ...(maan ? [maan] : []));
    const soort: LadeSoort = { id, codes, maten: eerste, exemplaren: [], lusje: (eerste.bron.greep ?? "lusje") === "lusje", ...(eerste.bron.greep === "knop" ? { knop: knopMaat(eerste.bron.knop) } : {}) };
    const ids: { front: string; voorwand: string; achter: string; zij: [string, string]; bodem: string }[] = [];
    const schotIds: string[] = [];
    let schotPapier: { code: string; lengte: number; breedte: number; aantal: number }[] = [];
    let hsLade = 0;
    s.cellen.forEach((c, e) => {
      const sfx = e === 0 ? "" : `.${e + 1}`;
      const cel = c.cel;
      const lc = cel.lade!;
      const o = c.oorsprong;
      const kant = lc.kant;
      const langsZ = kant === "voor" || kant === "achter";
      // de voorkant (karton) van de lade = de buitenkant van de wand; dwars midden in de cel; in de hoogte midden in het vak
      const F = kant === "voor" ? o[2] + c.netto.breedte + p + t : kant === "achter" ? o[2] - p - t : kant === "rechts" ? o[0] + c.netto.lengte + p + t : o[0] - p - t;
      const inwaarts = kant === "voor" || kant === "rechts" ? -1 : 1;
      // OP3 (stap I): volgt de lade een smallere opening, dan staat zij midden voor die opening (vak.van)
      const vakVan = lc.vak.van ?? ((langsZ ? cel.netto.lengte : cel.netto.breedte) - lc.vak.lengte) / 2;
      const A0 = (langsZ ? o[0] + cel.x : o[2] + cel.y) + vakVan + (lc.vak.lengte - l.lengte) / 2;
      const y0 = o[1] + cel.vloer + (lc.vak.hoogte - l.hoogte) / 2;
      // lokaal: a dwars (0 … lengte), y omhoog, d van de voorkant naar binnen (0 … diepte)
      const wereld = (a: number, y: number, d: number): Vec3 => (langsZ ? [A0 + a, y0 + y, F + inwaarts * d] : [F + inwaarts * d, y0 + y, A0 + a]);
      const blok = (bid: string, code: string, a: [number, number], y: [number, number], d: [number, number]): Blok3D => {
        const p0 = wereld(a[0], y[0], d[0]);
        const p1 = wereld(a[1], y[1], d[1]);
        return { ...blokTussen(bid, code, GROEP_LADE, [Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2])], [Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2])]), segment: cel.pad };
      };
      const L = l.lengte;
      const H = l.hoogte;
      const D = l.diepte;
      // H11.5 (zoals rompBlokken): bodem tussen de wanden, voor- en achterwand over de hele lengte, zijwanden ertussen
      const naam = { B: `${codes.B}${sfx}`, front: maan ? `${maan.code}${sfx}` : `${codes.V}a${sfx}`, achter: `${codes.V}b${sfx}`, z1: `${codes.Z}a${sfx}`, z2: `${codes.Z}b${sfx}` };
      // GP3: het front met de halve maan is een prisma met de vorm van de plaat (dwars op de schuifrichting)
      const frontBlok = (): Blok3D => {
        if (!maan?.vorm) return blok(naam.front, codes.V, [0, L], [0, H], [0, t]);
        const as = langsZ ? 2 : 0;
        const punten = maan.vorm.map(([a, y]) => {
          const w = wereld(a, y, 0);
          return (langsZ ? [w[0], w[1]] : [w[1], w[2]]) as [number, number];
        });
        return { ...prismaBlok(naam.front, maan.code, GROEP_LADE, as, punten, F, F + inwaarts * t), segment: cel.pad };
      };
      const eigen = [
        blok(naam.B, codes.B, [t, L - t], [0, t], [t, D - t]),
        frontBlok(),
        blok(naam.achter, codes.V, [0, L], [0, H], [D - t, D]),
        blok(naam.z1, codes.Z, [0, t], [0, H], [t, D - t]),
        blok(naam.z2, codes.Z, [L - t, L], [0, H], [t, D - t]),
      ];
      uit.blokken.push(...eigen);
      ids.push({ front: naam.front, voorwand: naam.front, achter: naam.achter, zij: [naam.z1, naam.z2], bodem: naam.B });
      // LC5, LD1–LD4: de lade is een segment met het pad van haar cel: netto = de bodem − 2p, op de beklede bodem; de
      // schotten H11.2 met hs = de binnenhoogte − p − 1 (LD4); zij schuiven mee met de lade
      const netto = { lengte: l.bodem.lengte - 2 * p, breedte: l.bodem.breedte - 2 * p };
      const vakindeling = lc.bron.vakindeling ?? EEN_VAK;
      const maten = vakMaten(vakindeling, netto, ts);
      const hs = schotHoogte(H - t, p);
      hsLade = hs;
      const voet = y0 + t + p;
      const seg: SegmentResultaat = { netto, vakindeling, maten, hs, voet };
      uit.segmenten[cel.pad] = seg;
      // schotBlokken: midden op x = z = 0, lengte langs x; voor een lade links of rechts: x en z omgewisseld
      const midden = wereld(L / 2, 0, D / 2);
      const schotten = schotBlokken(seg, t, cel.pad).map((z): Blok3D => {
        const [mn, mx] = langsZ ? [z.min, z.max] : [[z.min[2], z.min[1], z.min[0]] as Vec3, [z.max[2], z.max[1], z.max[0]] as Vec3];
        // een lade naar voor (of rechts) heeft haar achterwand aan de min-kant: de breedte van het segment loopt dan
        // van de achterwand naar het front, zoals de lade van H12.8
        const code = z.code === "SL" ? `LL${nr}` : `LS${nr}`;
        return { ...z, id: `${code}${letter(Number(z.id.replace(/\D+/g, "")) - 1)}${sfx}`, code, min: [mn[0] + midden[0], mn[1], mn[2] + midden[2]], max: [mx[0] + midden[0], mx[1], mx[2] + midden[2]] };
      });
      uit.blokken.push(...schotten);
      schotIds.push(...schotten.map((z) => z.id));
      if (e === 0 && schotten.length) {
        const sch = bouwSchotten(maten, hs, t, p);
        const hernoem = <T extends { code: string }>(x: T): T => ({ ...x, code: x.code === "SL" ? `LL${nr}` : `LS${nr}` });
        uit.karton.push(...[...sch.lang, ...sch.kort].map(hernoem).map((x) => ({ ...x, aantal: x.aantal * n })));
        schotPapier = sch.papier.map(hernoem).map((x) => ({ ...x, aantal: x.aantal * n }));
      }
      // GP4, V59: de knop in het midden van het front (zoals het lusje, LT1), op het papier, naar buiten
      const knop = soort.knop ? knopBlok(`knop.${naam.front}`, wereld(L / 2, H / 2, -p), langsZ ? 2 : 0, -inwaarts as 1 | -1, soort.knop, naam.front) : undefined;
      if (knop) uit.blokken.push(knop);
      const knopIds = knop ? [knop.id] : [];
      // LC7: de lade schuift langs haar kant over haar hele diepte; GP1: zonder lusje bij een andere greep
      uit.lades.push({ id: cel.pad, blokken: [...eigen.map((b) => b.id), ...schotten.map((z) => z.id), ...knopIds], richting: RICHTING[kant], afstand: D, ...(soort.lusje ? {} : { zonderLusje: true as const }) });
      soort.exemplaren.push({ pad: cel.pad, kant, blokken: [...eigen.map((b) => b.id), ...knopIds], vak: c.vak, niveau: cel.niveau + 1, vol: lc.vol });
      // LC4, OP2: de wand aan de kant van de lade krijgt de opening
      (uit.plan.openingen ??= []).push({ kant, pad: cel.pad, z0: lc.opening.z0, z1: lc.opening.z1, wand: lc.wand, strookOnder: lc.strookOnder, strookBoven: lc.strookBoven, soort: lc.soort, ...(lc.gebied && !lc.vol ? { gebied: lc.gebied } : {}) });
    });
    // H11.5, BK2: de bekleding van de lade (buiten, binnen, front), per exemplaar haar eigen vel (BR1, N56)
    // GP3, BK4 (stap K): de halve maan is een boog in de bovenrand van de voorwand in het buitenvel
    const boog = maan?.uitsparingen?.[0];
    const maanOpening = boog ? [{ wand: "voor" as const, z0: boog.y, z1: boog.y + boog.b, x0: boog.x, x1: boog.x + boog.l, boog: { straal } }] : undefined;
    uit.bekleding.push(
      ...ladeVlakken(s.cellen.map((c) => c.cel.lade!.maten), ids, t, 0).map((v) => ({
        ...v,
        id: v.id.replace(/^lade\./, `${id}.`), ...(maanOpening && v.id === "lade.buiten" ? { openingen: maanOpening } : {}),
        // HS9, V109: een opleg op het front (ander frontpapier) krijgt dezelfde boog
        ...(boog && v.id === "lade.front" && v.extra?.front ? { extra: { ...v.extra, front: { ...v.extra.front, boog: { midden: boog.x + boog.l / 2, straal: boog.b } } } } : {}),
      })),
    );
    if (schotIds.length && schotPapier.length) {
      const eersteSchot = schotPapier[0]!;
      uit.bekleding.push(
        vlak(`schotten.${id}`, "schotten", "schotpapier", { Lo: eersteSchot.lengte - 16, Wo: ts, Ho: hsLade }, schotIds.map((x) => ({ id: x, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
          zichtbaar: "open",
          extra: { schotten: schotPapier },
        }),
      );
    }
    // LT5, GP1: het lusje (band 6 × 80), één per lade met de greep lusje
    if (soort.lusje) {
      const band = uit.band.find((b) => b.code === "lusje");
      if (band) band.aantal += n;
      else uit.band.push({ code: "lusje", lengte: 2 * LUSJE.vrij + 2 * LUSJE.lijm, breedte: LUSJE.breedte, aantal: n });
    }
    // GP4: de knop bij de hulpmiddelen
    if (soort.knop) voegKnopToe(uit, soort.knop, n);
    lades.push(soort);
  });
  uit.plan.lades = lades;
}

/** Het laatste deel van een pad ("0.0.0/1.0.1" → voor "0.0.0/", 1, 0, 1). */
function leesStap(pad: string): { voor: string; rij: number; vak: number; niveau: number } | undefined {
  const m = /^(.*\/)?(\d+)\.(\d+)\.(\d+)$/.exec(pad);
  return m ? { voor: m[1] ?? "", rij: Number(m[2]), vak: Number(m[3]), niveau: Number(m[4]) } : undefined;
}

/**
 * H27, MR21, MR23, MR24 (OD4, AR2): de onderdelen en samenvoegingen van de modules, na die van de basisdoos.
 * `basisSamen`: de samenvoegingen van de basisdoos met de bak (bak op de kast): die komen vóór "bak passen".
 */
export function modulesBouwplan(r: TemplateResultaat, basis: Bouwplan): Bouwplan {
  const plan = r.modulair;
  if (!plan || (plan.bakken.length === 0 && plan.steunen.length === 0 && !plan.celRuimtes?.length && !plan.dekken?.length && !plan.lades?.length && !plan.kleppen?.length && !plan.deuren?.length)) return basis;
  const vanBlok = new Map<string, { deel: string; exemplaar: string }>();
  for (const d of plan.dekken ?? []) vanBlok.set(d.blok, { deel: d.id, exemplaar: "1" });
  for (const s of plan.steunen) s.exemplaren.forEach((ex, e) => ex.forEach((x) => vanBlok.set(x.blok, { deel: s.id, exemplaar: String(e + 1) })));
  for (const b of plan.bakken) b.exemplaren.forEach((ex, e) => ex.blokken.forEach((id) => vanBlok.set(id, { deel: b.id, exemplaar: String(e + 1) })));
  // LC8: de lade zelf; haar schotten zijn een eigen onderdeel (zoals bij een losse bak, H11.2), in de lade geplaatst; in
  // het passen schuiven zij mee (LC5)
  for (const l of plan.lades ?? []) l.exemplaren.forEach((ex, e) => ex.blokken.forEach((id) => vanBlok.set(id, { deel: l.id, exemplaar: String(e + 1) })));
  // KP2, KP3 (bouwplan 0.8.6): een dekseltje of klep met haar lipje, knop en scharniersteun
  for (const k of plan.kleppen ?? []) k.exemplaren.forEach((ex, e) => ex.blokken.forEach((id) => vanBlok.set(id, { deel: k.id, exemplaar: String(e + 1) })));
  // DT3, DT5 (bouwplan 0.8.6): een deurtje met zijn lipje of knop; de aanslag is een eigen onderdeel
  for (const d of plan.deuren ?? [])
    d.exemplaren.forEach((ex, e) => {
      ex.blokken.forEach((id) => vanBlok.set(id, { deel: d.id, exemplaar: String(e + 1) }));
      vanBlok.set(ex.aanslag, { deel: d.aanslag.id, exemplaar: String(e + 1) });
    });
  const def = (id: string, soort: OnderdeelDef["soort"]): OnderdeelDef => ({ id, soort, bij: (z) => vanBlok.get(z.id)?.deel === id, exemplaar: (z) => vanBlok.get(z.id)?.exemplaar ?? "1" });
  // de volgorde (BV1): per gastheer eerst zijn steunen, dan zijn bakken (met hun eigen steunen en bakken)
  const delen: OnderdeelDef[] = [];
  const na = (gast: string) => {
    for (const s of plan.steunen.filter((x) => x.gastheer === gast)) delen.push(def(s.id, "steun"));
    // DK1, DK9 (bouwplan 0.8.6): een dek is een eigen onderdeel van de soort plaat, na de steunen van zijn gastheer
    for (const d of (plan.dekken ?? []).filter((x) => x.gastheer === gast)) delen.push(def(d.id, "plaat"));
    // KP2, KP3 (bouwplan 0.8.6): een dekseltje is een plaat; een klep (met haar scharniersteun) een eigen soort
    for (const k of (plan.kleppen ?? []).filter((x) => x.gastheer === gast)) delen.push(def(k.id, k.soort === "klep" ? "klep" : "plaat"));
    for (const b of plan.bakken.filter((x) => x.gastheer === gast)) {
      delen.push(def(b.id, "bak"));
      na(b.id);
    }
  };
  na("bak");
  // LC8 (bouwplan 0.8.6): de lades (soort lade), na de bakken van de doos; gelijke lades zijn één onderdeel (× n)
  for (const l of plan.lades ?? []) delen.push(def(l.id, "lade"));
  // DT3, DT5 (bouwplan 0.8.6): het deurtje (soort deur) en zijn aanslag (soort steun), na de lades
  // (blinde lezer J: in een zin "het deurtje" en "de aanslag", niet "de deur" en "de steunen")
  for (const d of plan.deuren ?? []) delen.push({ ...def(d.id, "deur"), lid: "lid.deurtje" }, { ...def(d.aanslag.id, "steun"), lid: "lid.aanslag" });
  const samen: SamenDef[] = [];
  const plaatsenId = (x: SteunSoort) => `${x.richel ? "richelsPlaatsen" : "steunenPlaatsen"}.${x.id.slice(x.id.indexOf(".") + 1)}`;
  // DK4, DK10 (bouwplan 0.8.6): steunen op een tussenbodem komen ná "dek plaatsen" van die tussenbodem (niet `eerst`)
  // K5 (stap L): steunen in een eigen ruimte op een tussenbodem: ná "dek plaatsen" van die tussenbodem
  const opTussenbodem = (x: SteunSoort) => (x.op ? { na: [`dekPlaatsen.tussenbodem.${x.gastheer}.${x.vak}.${x.op}`] } : x.opDek ? { na: [x.opDek] } : { eerst: true as const });
  // MR23: steunen plaatsen: lijm, ná binnen bekleden van de gastheer en ná zijn schotten, vóór elke andere samenvoeging
  for (const s of plan.steunen.filter((x) => !x.richel)) {
    const zijden = new Set(s.exemplaren[0]!.map((x) => x.zijde));
    const soort = zijden.size === 4 ? "rondom" : zijden.has("achter") ? "achterVoor" : "linksRechts";
    const hoogten = [...new Set(s.exemplaren[0]!.map((x) => x.hoogte))].sort((a, b) => b - a);
    samen.push({
      id: plaatsenId(s),
      delen: [s.gastheer, s.id],
      verbinding: "lijm",
      ...opTussenbodem(s),
      steunen: s.exemplaren[0]!,
      kop: { sleutel: "samen.steunenPlaatsen.kop", sleutels: { onderdeel: `onderdeel.${s.id}` } },
      uitleg: { sleutel: `samen.steunenPlaatsen.uitleg.${hoogten.length > 1 ? "meer" : soort}`, waarden: { h: hoogten.map((h) => String(h).replace(".", ",")).join(" / ") } },
    });
  }
  // DR5 (bouwplan 0.8.6): richels plaatsen: lijm, zoals MR23, ná de steunen van dezelfde gastheer; de mal per hoogte
  for (const s of plan.steunen.filter((x) => x.richel)) {
    const mallen = [...new Set(s.exemplaren[0]!.map((x) => x.mal!))].sort((a, b) => b - a);
    const hoogten = [...new Set(s.exemplaren[0]!.map((x) => x.mal! + x.hoogte))].sort((a, b) => b - a);
    const tekst = (xs: number[]) => xs.map((h) => String(h).replace(".", ",")).join(" / ");
    samen.push({
      id: plaatsenId(s),
      delen: [s.gastheer, s.id],
      verbinding: "lijm",
      ...opTussenbodem(s),
      // DK4: de steunen op dezelfde vloerplaat
      na: [...(opTussenbodem(s).na ?? []), ...plan.steunen.filter((x) => !x.richel && x.gastheer === s.gastheer && x.op === s.op && (!s.op || x.vak === s.vak)).map(plaatsenId)],
      richels: s.exemplaren[0]!,
      kop: { sleutel: "samen.richelsPlaatsen.kop", sleutels: { onderdeel: `onderdeel.${s.id}` } },
      uitleg: { sleutel: "samen.richelsPlaatsen.uitleg", waarden: { m: tekst(mallen), h: tekst(hoogten) } },
    });
  }
  // MR24: bak passen: schuif; de bak is helemaal klaar (ook zijn eigen bakken); in één vak het laagste niveau eerst;
  // de gastheer staat dan al op zijn plaats (bak op de kast)
  const basisNa = basis.samen.filter((x) => x.verbinding !== "schuif" && x.delen.includes("bak")).map((x) => x.id);
  const passen = (b: BakSoort) => `bakPassen.${b.id}`;
  for (const b of plan.bakken) {
    const eerste = b.exemplaren[0]!;
    // KP2, KP4 (bouwplan 0.8.6): ook de dekseltjes en kleppen in de bak zitten er al in
    const kinderen = [...plan.bakken.filter((x) => x.gastheer === b.id).map(passen), ...(plan.kleppen ?? []).filter((k) => k.gastheer === b.id).map((k) => `${k.soort === "los" ? "dekseltjePassen" : "klepPlaatsen"}.${k.id}`)];
    const lager = plan.bakken.filter((x) => x !== b && x.gastheer === b.gastheer && x.exemplaren.some((e) => b.exemplaren.some((y) => y.vak === e.vak && e.niveau < y.niveau))).map(passen);
    const s = String(Math.round(Math.max(eerste.speling.lengte, eerste.speling.breedte) * 10) / 10).replace(".", ",");
    samen.push({
      id: passen(b),
      delen: [b.gastheer, b.id],
      verbinding: "schuif",
      na: [...kinderen, ...lager, ...(b.gastheer === "bak" ? basisNa : [])],
      cel: b.exemplaren,
      kop:
        b.exemplaren.length > 1 || eerste.enigVak
          ? { sleutel: "samen.bakPassen.kopMeer", sleutels: { onderdeel: `onderdeel.${b.id}`, gastheer: `gastheer.${b.gastheer}` } }
          : { sleutel: b.gastheer === "bak" ? "samen.bakPassen.kop" : "samen.bakPassen.kopIn", sleutels: { onderdeel: `onderdeel.${b.id}`, gastheer: `gastheer.${b.gastheer}` }, waarden: { vak: String(eerste.vak) } },
      uitleg: { sleutel: `samen.bakPassen.uitleg.${b.schuif ? "schuif" : eerste.opSchotten === "alleen" ? "schotten" : eerste.opSchotten ? "steunenSchotten" : eerste.opSteunen ? "steunen" : "bodem"}`, waarden: { s } },
    });
  }
  // DK10 (bouwplan 0.8.6): dek plaatsen: lijm op de bovenkant van de drager. Volgorde: steunen (en richels, en de schotten
  // in de cel) plaatsen → wat in de cel onder het dek hoort (bak passen) → dek plaatsen → de modules erboven.
  const zelfdeVak = (d: DekPlaats, g: string, vak: number) => g === d.gastheer && vak === d.vak;
  for (const d of plan.dekken ?? []) {
    const id = `dekPlaatsen.${d.id}`;
    const onder = plan.bakken.filter((b) => b.exemplaren.some((e) => zelfdeVak(d, b.gastheer, e.vak) && e.niveau <= d.niveau)).map(passen);
    // DK4: onder een tussenbodem alleen de dragers die lager staan (de steunen erop komen erna)
    const dragers = plan.steunen.filter((x) => x.gastheer === d.gastheer && x.vak === d.vak && (!d.tussen || (x.op ?? 0) < d.niveau)).map(plaatsenId);
    // K5 (stap L): een dek in een vak van een eigen ruimte komt ná de schotten van die ruimte (het dek ligt ertussen)
    const schotten = d.inRuimte && plan.celRuimtes?.some((c) => c.segment === d.inRuimte) ? [`schottenPlaatsen.${d.inRuimte}`] : [];
    samen.push({
      id,
      delen: [d.gastheer, d.id],
      verbinding: "lijm",
      na: [...dragers, ...onder, ...schotten],
      dek: d,
      kop: { sleutel: "samen.dekPlaatsen.kop", sleutels: { onderdeel: `onderdeel.${d.id}` } },
      uitleg: { sleutel: d.tussen ? "samen.dekPlaatsen.uitlegTussen" : "samen.dekPlaatsen.uitleg", waarden: { l: String(d.lengte).replace(".", ","), b: String(d.breedte).replace(".", ",") } },
    });
    // DK10, MT12 (stap M): het dek op een losse bak komt vóór "bak passen" van die bak: de losse bak is eerst af
    const gast = plan.bakken.find((b) => b.id === d.gastheer);
    const gp = gast && samen.find((x) => x.id === passen(gast));
    if (gp) gp.na = [...(gp.na ?? []), id];
    // de bakken boven de tussenbodem komen erna, en ná de steunen op die tussenbodem (DK4)
    const erop = d.tussen ? plan.steunen.filter((x) => x.gastheer === d.gastheer && x.vak === d.vak && x.op === d.niveau).map(plaatsenId) : [];
    for (const b of plan.bakken.filter((x) => x.exemplaren.some((e) => zelfdeVak(d, x.gastheer, e.vak) && e.niveau > d.niveau))) {
      const sb = samen.find((x) => x.id === passen(b));
      if (sb) sb.na = [...(sb.na ?? []), id, ...erop];
    }
  }
  // LC8 (bouwplan 0.8.6): lade passen: schuif, meet na (H11.5: de stopstrook), ná de drager en het dek boven de lade
  const ladePassen = (l: LadeSoort) => ((plan.lades ?? []).length > 1 ? `ladePassen.${l.id}` : "ladePassen");
  for (const l of plan.lades ?? []) {
    const vakken = new Set(l.exemplaren.map((e) => e.vak));
    const dragers = plan.steunen.filter((x) => x.gastheer === "bak" && vakken.has(x.vak)).map((x) => `${x.richel ? "richelsPlaatsen" : "steunenPlaatsen"}.${x.id.slice(x.id.indexOf(".") + 1)}`);
    const dekken = (plan.dekken ?? []).filter((d) => d.gastheer === "bak" && vakken.has(d.vak)).map((d) => `dekPlaatsen.${d.id}`);
    samen.push({
      id: ladePassen(l),
      delen: ["bak", l.id],
      verbinding: "schuif",
      meetNa: true,
      // LC8: de lade blijft daarna in de doos (zij staat erbij als het deksel komt)
      blijftIn: true,
      na: [...dragers, ...dekken, ...basisNa],
      // AZ5 (stap L): met meer lades noemt de kop de lade ("Lade 2 passen")
      kop: (plan.lades ?? []).length > 1 ? { sleutel: "samen.ladePassen.kopMeer", sleutels: { onderdeel: `onderdeel.${l.id}` } } : { sleutel: "samen.ladePassen.kop" },
      uitleg: { sleutel: "samen.ladePassen.uitleg" },
    });
  }
  // KP2 (bouwplan 0.8.6): dekseltje past: schuif, zoals "deksel passen"; het blijft in de doos (geen lijm). KP4: klep in de
  // cel: lijm (de scharniersteun tegen de wand). Beide ná de deksteunen van hun vak en ná wat in de cel eronder hoort.
  const kleppen = (plan.kleppen ?? []).map((k) => {
    const vakken = new Set(k.exemplaren.map((e) => e.vak));
    const dragers = plan.steunen.filter((x) => x.gastheer === k.gastheer && vakken.has(x.vak)).map((x) => `${x.richel ? "richelsPlaatsen" : "steunenPlaatsen"}.${x.id.slice(x.id.indexOf(".") + 1)}`);
    const onder = plan.bakken.filter((b) => b.exemplaren.some((e) => b.gastheer === k.gastheer && vakken.has(e.vak))).map(passen);
    const los = k.soort === "los";
    const id = `${los ? "dekseltjePassen" : "klepPlaatsen"}.${k.id}`;
    const meer = k.exemplaren.length > 1;
    samen.push({
      id,
      delen: [k.gastheer, k.id],
      verbinding: los ? "schuif" : "lijm",
      ...(los ? { blijftIn: true } : {}),
      na: [...dragers, ...onder],
      klep: k,
      kop: { sleutel: `samen.${los ? "dekseltjePassen" : "klepPlaatsen"}.kop${meer ? "Meer" : ""}`, sleutels: { onderdeel: `onderdeel.${k.id}` }, waarden: { vak: String(k.exemplaren[0]!.vak) } },
      uitleg: { sleutel: `samen.${los ? "dekseltjePassen" : "klepPlaatsen"}.uitleg${!los && k.scharniersteun?.richel ? "Richel" : ""}`, waarden: { m: String(k.scharniersteun?.mal ?? 0).replace(".", ",") } },
    });
    return id;
  });
  // DT4 (bouwplan 0.8.6, N49, zoals `deurenOpRomp` van D2): "deurtje in de opening": de buitenstrook op het kale karton,
  // vóór het buiten bekleden van de doos en van het deurtje; de binnenstrook ná het buiten bekleden, vóór het binnen
  // bekleden. DT5: "aanslag plaatsen": lijm op het binnenpapier van de wand, vóór het dek van het vak (de cel is dan
  // nog open).
  for (const d of plan.deuren ?? []) {
    const meer = d.exemplaren.length > 1;
    const vak = String(d.exemplaren[0]!.vak);
    const g = (x: number) => String(Math.round(x * 10) / 10).replace(".", ",");
    samen.push(
      {
        id: `deurtjeInOpening.${d.id}`,
        delen: ["bak", d.id],
        verbinding: "linnen",
        vlak: `${d.id}.linnen.buiten`,
        fase: { bak: 1, [d.id]: 1 },
        voor: { bak: 3, [d.id]: 3 },
        kop: { sleutel: `samen.deurtjeInOpening.kop${meer ? "Meer" : ""}`, sleutels: { onderdeel: `onderdeel.${d.id}` }, waarden: { vak } },
        uitleg: { sleutel: `samen.deurtjeInOpening.uitleg.${d.scharnier}`, waarden: { g: g(d.spleet.bekleed), s: g(d.spleet.kaal), b: g(d.linnen.breedte), l: g(d.linnen.lengte) } },
      },
      {
        id: `deurtjeBinnenScharnier.${d.id}`,
        delen: ["bak", d.id],
        verbinding: "linnen",
        vlak: `${d.id}.linnen.binnen`,
        fase: { bak: 3, [d.id]: 3 },
        voor: { bak: 6, [d.id]: 6 },
        kop: { sleutel: "samen.deurtjeBinnenScharnier.kop", sleutels: { onderdeel: `onderdeel.${d.id}` } },
        uitleg: { sleutel: "samen.deurtjeBinnenScharnier.uitleg", waarden: { b: g(d.linnen.breedte), l: g(d.linnen.lengte) } },
      },
      {
        id: `aanslagPlaatsen.${d.id}`,
        delen: ["bak", d.aanslag.id],
        verbinding: "lijm",
        // GV4, N24: zoals de steunen een inzet: vóór elke andere samenvoeging met de doos (behalve het linnen onder het papier)
        eerst: true,
        kop: { sleutel: "samen.aanslagPlaatsen.kop", sleutels: { onderdeel: `onderdeel.${d.id}` } },
        uitleg: { sleutel: "samen.aanslagPlaatsen.uitleg", waarden: { l: g(d.aanslag.lengte), h: g(d.aanslag.hoogte) } },
      },
    );
    // het dek boven de cel komt ná de aanslag
    const vakken = new Set(d.exemplaren.map((e) => e.vak));
    for (const x of samen.filter((y) => y.dek && y.dek.gastheer === "bak" && vakken.has(y.dek.vak))) x.na = [...(x.na ?? []), `aanslagPlaatsen.${d.id}`];
  }
  // het deksel van de basisdoos komt als laatste: eerst de bakken, de lades, de dekseltjes en de kleppen erin
  const top = [...plan.bakken.filter((b) => b.gastheer === "bak").map(passen), ...(plan.lades ?? []).map(ladePassen), ...kleppen];
  const basisSamen = basis.samen.map((x) => (x.verbinding === "schuif" && x.delen.includes("deksel") ? { ...x, na: [...(x.na ?? []), ...top] } : x));
  // MR21: de volgorde van de onderdelen: bak, (schotten,) steunen, losse bakken, en dan de rest van de basisdoos (kast, deksel)
  const i = basis.delen.findIndex((d) => d.id === "bak") + 1;
  return { delen: [...basis.delen.slice(0, i), ...delen, ...basis.delen.slice(i)], samen: [...basisSamen, ...samen] };
}

/** KP2–KP7 (bouwplan 0.8.6): een cel met een dekseltje of een klep, met de steunen van haar vak. */
interface KlepCel {
  cel: CelMaten;
  vak: number;
  oorsprong: Vec3;
  gast: number;
  rect: { x: number; y: number; b: number; h: number };
  steunen: Steun[];
  /** MR1: de hoogte van de ruimte (van de beklede bodem tot de bovenrand van de wand). */
  Hr: number;
}

/**
 * H27, MR2, MR12: de rechthoek (x0, x1, z0, z1) van het karton van een steun in zijn vak (lokaal, vanaf de hoek van de
 * ruimte). De steun staat in het midden van zijn vrije lengte (de rest van het afronden aan beide einden gelijk), op de
 * afstand van de hogere steunen aan dezelfde zijde, dan p papier, dan het karton.
 */
function steunRechthoek(st: Steun, ex: { x: number; y: number; b: number; h: number }, t: number, p: number): [number, number, number, number] {
  const langsX = st.zijde === "achter" || st.zijde === "voor";
  const a0 = st.begin + (st.vrij - st.lengte) / 2;
  const d0 = st.afstand + p;
  return langsX
    ? [ex.x + a0, ex.x + a0 + st.lengte, st.zijde === "achter" ? ex.y + d0 : ex.y + ex.h - d0 - t, st.zijde === "achter" ? ex.y + d0 + t : ex.y + ex.h - d0]
    : [st.zijde === "links" ? ex.x + d0 : ex.x + ex.b - d0 - t, st.zijde === "links" ? ex.x + d0 + t : ex.x + ex.b - d0, ex.y + a0, ex.y + a0 + st.lengte];
}

/** KP3, GP2: de zijde tegenover het scharnier: de vrije rand van een klep. */
const TEGENOVER: Record<Kant, Kant> = { achter: "voor", voor: "achter", links: "rechts", rechts: "links" };

/** KP7: de draaias van een klep per scharnierzijde: de vrije rand gaat omhoog (rechterhand-regel). */
const KLEP_AS: Record<Kant, Vec3> = { achter: [-1, 0, 0], voor: [1, 0, 0], links: [0, 0, 1], rechts: [0, 0, -1] };

/** KP7 (bouwplan 0.8.6): de klep draait van 0 tot ten minste 100°. */
export const KLEP_HOEK = (100 * Math.PI) / 180;

/**
 * KP7, KP8 (voorstel, open vraag na stap F): de hoek tot waar een klep vrij draait. Voorbij 90° kantelt de klep naar de
 * wand aan de scharnierzijde; ligt de bovenrand van de wand `H` boven de as (KP8: een klep met een knop onder een
 * deksel ligt knophoogte + 1 lager), dan rust de beklede klep (dikte `T`, spleet `g` tot de beklede wand) eerder tegen
 * die rand: g·cos δ − T = H·sin δ. Ten hoogste 100° (KP7), ten minste 90°; 1° marge voor de botscontrole (KB1).
 */
export function klepHoek(H: number, g: number, T: number): number {
  const R = Math.hypot(g, H);
  const delta = T < R ? Math.acos(T / R) - Math.atan2(H, g) : 0;
  const graden = Math.min(100, Math.max(90, 90 + (delta * 180) / Math.PI - 1));
  return (graden * Math.PI) / 180;
}

/** GP4: het aantal hoeken van de knop in 3D (een cilinder als veelhoek). */
const KNOP_HOEKEN = 16;

/**
 * H27, KP2–KP7, GP1–GP4 (bouwplan 0.8.6): de dekseltjes en kleppen. Het karton (DK6, KP3) en de deksteunen (DK5, KP5,
 * KP8) komen uit cellen.ts. Een dekseltje ligt midden in zijn vak; een klep ligt aan de scharnierzijde op de spleet
 * g = t + 1 (H11.3). Het dek ligt op de beklede deksteunen (hun bovenkant + 2p). Gelijke dekseltjes of kleppen zijn één
 * soort (× n). De scharniersteun (KP4) hoort bij de klep; het linnen ligt onder het papier van de onderzijde (KP6).
 */
function bouwKleppen(cellen: KlepCel[], uit: ModuleDelen, gastId: (g: number) => string, t: number, p: number): void {
  if (cellen.length === 0) return;
  const ts = schotDikte(t, p);
  const deksteunen = (c: KlepCel) => c.steunen.filter((s) => s.niveau === c.cel.niveau + 1);
  const groepen: { sleutel: string; cellen: KlepCel[] }[] = [];
  for (const c of cellen) {
    const d = c.cel.bron.dek!;
    const pl = c.cel.dek!.plaat;
    const ks = deksteunen(c).find((s) => s.scharnier);
    const sleutel = [d.soort, c.gast, pl.lengte, pl.breedte, dekGreep(d.greep), d.soort === "klep" ? (d.kant ?? "achter") : "", JSON.stringify(knopMaat(d.knop)), ks ? `${ks.lengte}×${ks.hoogte}×${!!ks.richel}` : ""].join("|");
    const g = groepen.find((x) => x.sleutel === sleutel);
    if (g) g.cellen.push(c);
    else groepen.push({ sleutel, cellen: [c] });
  }
  const aantal = { los: groepen.filter((g) => g.cellen[0]!.cel.bron.dek!.soort === "los").length, klep: groepen.filter((g) => g.cellen[0]!.cel.bron.dek!.soort === "klep").length };
  const nr = { los: 0, klep: 0, ks: 0 };
  for (const g of groepen) {
    const eerste = g.cellen[0]!;
    const bron = eerste.cel.bron.dek!;
    const soortNaam = bron.soort === "klep" ? "klep" : "los";
    const k = ++nr[soortNaam];
    const id = `${bron.soort === "klep" ? "klep" : "dekseltje"}${aantal[soortNaam] > 1 ? k : ""}`;
    const code = `${bron.soort === "klep" ? "KL" : "DS"}${k}`;
    const pl = eerste.cel.dek!.plaat;
    const L = pl.lengte;
    const B = pl.breedte;
    const n = g.cellen.length;
    const greep = dekGreep(bron.greep);
    const knop = greep === "knop" ? knopMaat(bron.knop) : undefined;
    const kant: Kant | undefined = bron.soort === "klep" ? (bron.kant ?? "achter") : undefined;
    const ks0 = deksteunen(eerste).find((s) => s.scharnier);
    const ksCode = ks0 ? `KS${++nr.ks}` : undefined;
    // KP4, BB8: de strook = de spleet tussen klep en scharniersteun (g − ts) + 2 × 10; lengte = de klep − 4
    const langsX = kant === "achter" || kant === "voor";
    const linnen = kant ? { breedte: t + 1 - ts + 2 * STROOK_PER_KANT, lengte: (langsX ? L : B) - 4 } : undefined;
    const soort: KlepSoort = {
      id,
      soort: bron.soort as KlepSoort["soort"],
      gastheer: gastId(eerste.gast),
      code,
      lengte: L,
      breedte: B,
      greep,
      ...(kant ? { kant } : {}),
      ...(ks0 && ksCode ? { scharniersteun: { code: ksCode, lengte: ks0.lengte, hoogte: ks0.hoogte, richel: !!ks0.richel, ...(ks0.richel ? { mal: ks0.voet } : {}) } } : {}),
      ...(linnen ? { linnen } : {}),
      ...(knop ? { knop } : {}),
      exemplaren: [],
    };
    const plaatIds: string[] = [];
    const ksIds: string[] = [];
    g.cellen.forEach((c, e) => {
      const dm = c.cel.dek!;
      const o = c.oorsprong;
      const R = c.rect;
      const sp = dm.plaat.spleet;
      // KP3: een klep ligt aan de scharnierzijde op de spleet; anders (en langs het scharnier) midden in het vak
      const x0 = kant === "links" ? R.x + sp.links + p : kant === "rechts" ? R.x + R.b - sp.rechts - p - L : R.x + (R.b - L) / 2;
      const z0 = kant === "achter" ? R.y + sp.achter + p : kant === "voor" ? R.y + R.h - sp.voor - p - B : R.y + (R.h - B) / 2;
      const X0 = o[0] + x0;
      const Z0 = o[2] + z0;
      const y0 = o[1] + dm.basis + dm.top + 2 * p;
      const blok = `${code}${letter(e)}`;
      const plaatBlok = blokTussen(blok, code, GROEP_DEK, [X0, y0, Z0], [X0 + L, y0 + t, Z0 + B]);
      // DK10, KP5: de deksteunen waarop het dek rust (de bovenkant van hun papier onder het papier van het dek)
      const dragers = uit.blokken
        .filter((z) => (z.groep === GROEP_STEUN || z.groep === "schot") && Math.abs(z.max[1] + 2 * p - y0) < 1e-6)
        .filter((z) => z.max[0] > X0 - p && z.min[0] < X0 + L + p && z.max[2] > Z0 - p && z.min[2] < Z0 + B + p)
        .map((z) => z.id);
      uit.blokken.push(plaatBlok);
      plaatIds.push(blok);
      const blokken = [blok];
      const plaats: KlepPlaats = { pad: c.cel.pad, vak: c.vak, niveau: c.cel.niveau + 1, blok, blokken, dragers };
      // KP4: de scharniersteun, op de plaats van een steun aan de scharnierzijde (MR2, MR12)
      const ks = deksteunen(c).find((s) => s.scharnier);
      let ksBlok: Blok3D | undefined;
      if (ks && ksCode) {
        const [a, b, cz, dz] = steunRechthoek(ks, R, t, p);
        ksBlok = blokTussen(`${ksCode}${letter(e)}`, ksCode, GROEP_STEUN, [o[0] + a, o[1] + ks.basis + ks.voet, o[2] + cz], [o[0] + b, o[1] + ks.basis + ks.voet + ks.hoogte, o[2] + dz]);
        uit.blokken.push(ksBlok);
        ksIds.push(ksBlok.id);
        blokken.push(ksBlok.id);
        plaats.scharniersteun = ksBlok.id;
      }
      // GP2, KP3: het lipje in het midden van de vrije rand. Een klep: tegenover het scharnier. Een dekseltje: de eerste
      // rand (voor, rechts, achter, links) zonder deksteun.
      const vrij: Kant = kant ? TEGENOVER[kant] : ((["voor", "rechts", "achter", "links"] as const).find((z) => !deksteunen(c).some((s) => s.zijde === z)) ?? "voor");
      if (greep === "lipje") blokken.push(...lipjeBlokken(plaatBlok, vrij, t, p, uit));
      // GP4: de knop op de bovenzijde: een dekseltje in het midden; een klep midden langs het scharnier, 15 van de vrije
      // rand (zoals de vrije lengte van het lipje)
      if (knop) {
        const mx = (X0 + X0 + L) / 2;
        const mz = (Z0 + Z0 + B) / 2;
        const afstand = LIPJE.vrij;
        const midden: [number, number] = !kant ? [mx, mz] : vrij === "voor" ? [mx, Z0 + B - afstand] : vrij === "achter" ? [mx, Z0 + afstand] : vrij === "rechts" ? [X0 + L - afstand, mz] : [X0 + afstand, mz];
        const kb = knopBlok(`knop.${blok}`, [midden[0], y0 + t + p, midden[1]], 1, 1, knop, blok);
        uit.blokken.push(kb);
        blokken.push(kb.id);
      }
      if (kant && ksBlok && linnen) {
        // KP7: de as langs de onderrand van de klep aan de scharnierzijde (boven de scharniersteun)
        const as = KLEP_AS[kant];
        const punt: Vec3 = kant === "achter" ? [X0 + L / 2, y0 - p, Z0 - p] : kant === "voor" ? [X0 + L / 2, y0 - p, Z0 + B + p] : kant === "links" ? [X0 - p, y0 - p, Z0 + B / 2] : [X0 + L + p, y0 - p, Z0 + B / 2];
        const draai = `klep.${c.cel.pad}`;
        // KP7: tot 100°; KP8 (voorstel): een klep die lager ligt voor haar knop, tot zij tegen de bovenrand van de wand
        // rust (de wand: Hr boven de beklede bodem, met het papier over de rand)
        const hoek = dm.verlaagd ? klepHoek(o[1] + c.Hr + p - (y0 - p), t + 1, t + 2 * p) : KLEP_HOEK;
        uit.scharnieren.push({ id: draai, blokken: [blok], punt, as, hoek, volgorde: 0, module: true });
        // KP4: de strook linnen: 10 onder de klep (onder het papier van de onderzijde, KP6), de spleet, en 10 op de
        // binnenkant van de scharniersteun
        uit.linnenScharnieren.push(klepStrook(`${id}.scharnier${e ? `.${e + 1}` : ""}`, `${id}.linnen`, plaatBlok, ksBlok, kant, linnen, { punt, richting: as.map(Math.abs) as Vec3 }, draai, t + 1 - ts, p));
      } else {
        // KP2, MR29: een dekseltje gaat recht omhoog, na het deksel of de kast, tot boven de bovenrand van de wand
        const boven = o[1] + c.Hr;
        uit.lades.push({ id: `dekseltje.${c.cel.pad}`, blokken: [...blokken], richting: [0, 1, 0], afstand: boven - (y0 - p) + LIPJE.vrij, zonderLusje: true, naDeksel: true });
      }
      soort.exemplaren.push(plaats);
    });
    // DK6, KP3: het karton van het dek; KP4: de scharniersteun (MR2: lengte × hoogte)
    uit.karton.push({ ...plaat(code, L, B, "in"), exact: pl.exact, aantal: n });
    if (ks0 && ksCode) uit.karton.push({ ...plaat(ksCode, ks0.lengte, ks0.hoogte, "in"), exact: { lengte: ks0.vrij, breedte: ks0.hoogte }, aantal: n });
    // DK9, KP6: aan beide zijden bekleed (vrij-plaat, BK3): de bovenzijde met een omslag van 15; de onderzijde een spiegel
    // 2 binnen de rand, ná het linnen en het lipje (fase binnen)
    uit.bekleding.push(
      vlak(`${id}.boven`, "binnen", "vrij-plaat", { Lo: L, Wo: t, Ho: B }, plaatIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["boven", "links", "rechts", "achter", "voor"] })), "plaatBekleden", {
        randen: { boven: "omslag", onder: "omslag" },
        extra: { plaat: { lengte: L, breedte: B } },
      }),
      vlak(`${id}.onderzijde`, "binnen", "vrij-plaat", { Lo: L - 4, Wo: t, Ho: B - 4 }, plaatIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["onder"] })), "plaatBekleden", {
        extra: { plaat: { lengte: L - 4, breedte: B - 4, omslag: 0 } },
      }),
    );
    // KP4, MR2: de scharniersteun bekleed als een schot (H11.2), vóór hij op het linnen komt
    if (ks0 && ksCode) {
      uit.bekleding.push(
        vlak(`${id}.scharniersteun`, "schotten", "schotpapier", { Lo: ks0.lengte, Wo: ts, Ho: ks0.hoogte }, ksIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
          zichtbaar: "open",
          extra: { schotten: [{ code: ksCode, lengte: ks0.lengte + 2 * 8, breedte: 2 * ks0.hoogte + t, aantal: n }] },
        }),
      );
      // DR4: een scharniersteun die een richel is, gaat op de mal (zoals de richels)
      if (ks0.richel) {
        const mal = uit.hulpmiddelen.find((h) => h.code === "mal" && h.breedte === ks0.voet);
        if (!mal) uit.hulpmiddelen.push({ code: "mal", lengte: ks0.lengte, breedte: ks0.voet, aantal: 1 });
        else mal.lengte = Math.min(mal.lengte, ks0.lengte);
      }
    }
    // KP4, KP6: de strook linnen van deze klep (× n) op de pagina Linnen; een eigen vlak per soort, zodat de stap
    // "klep en scharniersteun op het linnen" bij de klep hoort
    if (linnen) uit.bekleding.push(vlak(`${id}.linnen`, "kast", "binnenlinnen", { Lo: 0, Wo: 0, Ho: 0 }, [], "plaatBekleden", { zichtbaar: "open", extra: { stroken: [{ code: `${id}.scharnier`, breedte: linnen.breedte, lengte: linnen.lengte, aantal: n }] } }));
    // GP2: het lipje (linnen 15 × 60) in de stuklijst; GP4: de knop bij de hulpmiddelen
    if (greep === "lipje") {
      const band = uit.band.find((b) => b.code === "lipje");
      if (band) band.aantal += n;
      else uit.band.push({ code: "lipje", lengte: LIPJE.lengte, breedte: LIPJE.breedte, aantal: n });
    }
    if (knop) voegKnopToe(uit, knop, n);
    (uit.plan.kleppen ??= []).push(soort);
  }
}

/** GP4: een knop in de stuklijst (Hulpmiddelen): doorsnee × hoogte ("knop 10 × 10 (doorsnee × hoogte)"). */
export function voegKnopToe(uit: { hulpmiddelen: Hulpmiddel[] }, knop: { doorsnee: number; hoogte: number }, n: number): void {
  const h = uit.hulpmiddelen.find((x) => x.code === "knop" && x.lengte === knop.doorsnee && x.breedte === knop.hoogte);
  if (h) h.aantal += n;
  else uit.hulpmiddelen.push({ code: "knop", lengte: knop.doorsnee, breedte: knop.hoogte, aantal: n });
}

/**
 * GP4: een knop als cilinder (veelhoek) met zijn voet in `voet`, zijn as langs `as`, naar `richting` (+1 of −1). De
 * punten liggen in de twee andere assen (as 1: (x, z); as 0: (y, z); as 2: (x, y); H19.1).
 */
function knopBlok(id: string, voet: Vec3, as: 0 | 1 | 2, richting: 1 | -1, knop: { doorsnee: number; hoogte: number }, volgt: string): Blok3D {
  const r = knop.doorsnee / 2;
  const [u, v]: [0 | 1 | 2, 0 | 1 | 2] = as === 1 ? [0, 2] : as === 0 ? [1, 2] : [0, 1];
  const punten = Array.from({ length: KNOP_HOEKEN }, (_, i) => [voet[u] + r * Math.cos((2 * Math.PI * i) / KNOP_HOEKEN), voet[v] + r * Math.sin((2 * Math.PI * i) / KNOP_HOEKEN)] as [number, number]);
  const min: Vec3 = [voet[0], voet[1], voet[2]];
  const max: Vec3 = [voet[0], voet[1], voet[2]];
  min[u] -= r;
  max[u] += r;
  min[v] -= r;
  max[v] += r;
  if (richting > 0) max[as] += knop.hoogte;
  else min[as] -= knop.hoogte;
  return { id, code: "knop", groep: GROEP_KNOP, materiaal: "papier", min, max, prisma: { as, punten }, volgt };
}

/**
 * GP2 (bouwplan 0.8.6): het lipje in 3D, dicht: 15 gelijmd onder de plaat (onder het papier van de onderzijde), om de
 * rand in de spleet, en het vrije eind plat op de bovenzijde (het ligt dan onder een deksel, zoals de lussen MR20).
 * Dikte 0,6 (dubbel linnen); 15 breed, in het midden van de rand `rand`.
 */
function lipjeBlokken(plaat: Blok3D, rand: Kant, t: number, p: number, uit: ModuleDelen): string[] {
  const d = LIPJE.dikte;
  const langsX = rand === "achter" || rand === "voor";
  const as = langsX ? 2 : 0;
  const langs = langsX ? 0 : 2;
  const midden = (plaat.min[langs] + plaat.max[langs]) / 2;
  const max = rand === "voor" || rand === "rechts";
  const rd = max ? plaat.max[as] : plaat.min[as];
  const naar = max ? -1 : 1;
  const y0 = plaat.min[1];
  const y1 = plaat.max[1] + p;
  const vrijBoven = LIPJE.vrij - (t + 2 * p);
  const maak = (deel: string, a: [number, number], y: [number, number]): Blok3D => {
    const min: Vec3 = [0, y[0], 0];
    const mx: Vec3 = [0, y[1], 0];
    min[as] = Math.min(a[0], a[1]);
    mx[as] = Math.max(a[0], a[1]);
    min[langs] = midden - LIPJE.breedte / 2;
    mx[langs] = midden + LIPJE.breedte / 2;
    return { id: `lipje.${plaat.id}.${deel}`, code: "lipje", groep: GROEP_LIPJE, materiaal: "papier", min, max: mx, volgt: plaat.id };
  };
  const blokken = [
    maak("onder", [rd, rd + naar * LIPJE.lijm], [y0 - d, y0]),
    maak("rand", [rd - naar * p, rd - naar * (p + d)], [y0 - d, y1 + d]),
    maak("boven", [rd, rd + naar * vrijBoven], [y1, y1 + d]),
  ];
  uit.blokken.push(...blokken);
  return blokken.map((b) => b.id);
}

/**
 * KP4 (bouwplan 0.8.6): de strook linnen van een klep: 10 op de onderzijde van de klep vanaf de scharnierrand, over de
 * spleet, en 10 op de binnenkant van de scharniersteun vanaf zijn bovenkant. Lengte = de klep − 4, midden langs de as.
 */
function klepStrook(id: string, vlakId: string, klep: Blok3D, steun: Blok3D, kant: Kant, maat: { breedte: number; lengte: number }, as: { punt: Vec3; richting: Vec3 }, draai: string, spleet: number, p: number): LinnenScharnier {
  const D = 0.4;
  const langsX = kant === "achter" || kant === "voor";
  const lg = langsX ? 0 : 2;
  const dw = langsX ? 2 : 0;
  const m = (klep.min[lg] + klep.max[lg]) / 2;
  const naarBinnen = kant === "achter" || kant === "links" ? 1 : -1;
  const rand = naarBinnen > 0 ? klep.min[dw] : klep.max[dw];
  const op = STROOK_PER_KANT;
  // op de klep: onder de plaat, vanaf de rand (+ de helft van de spleet over de rand) 10 de klep in
  const kMin: Vec3 = [0, klep.min[1] - D, 0];
  const kMax: Vec3 = [0, klep.min[1], 0];
  kMin[lg] = m - maat.lengte / 2;
  kMax[lg] = m + maat.lengte / 2;
  const k0 = rand - naarBinnen * (p + spleet / 2);
  const k1 = rand + naarBinnen * op;
  kMin[dw] = Math.min(k0, k1);
  kMax[dw] = Math.max(k0, k1);
  // op de scharniersteun: de binnenkant (naar de cel), de bovenste 10; op het karton, zoals op de klep (het papier van de
  // steun is in 3D geen blok; BC15, SN5: de strook ligt binnen 0,1 op zijn plaat)
  const binnen = naarBinnen > 0 ? steun.max[dw] : steun.min[dw];
  const sMin: Vec3 = [0, steun.max[1] - op, 0];
  const sMax: Vec3 = [0, steun.max[1] + p, 0];
  sMin[lg] = m - maat.lengte / 2;
  sMax[lg] = m + maat.lengte / 2;
  sMin[dw] = Math.min(binnen, binnen + naarBinnen * D);
  sMax[dw] = Math.max(binnen, binnen + naarBinnen * D);
  const strook = (sid: string, min: Vec3, max: Vec3, volgt: string): Blok3D => ({ id: sid, code: "scharnier", groep: "scharnier-binnen", materiaal: "papier", min, max, volgt });
  return {
    id,
    platen: [klep.id, steun.id],
    zijde: "binnen",
    breedte: maat.breedte,
    lengte: maat.lengte,
    apart: true,
    vlak: vlakId,
    stap: "plaatBekleden",
    as,
    draai,
    spleet,
    stroken: [strook(`${id}:a`, kMin, kMax, klep.id), strook(`${id}:b`, sMin, sMax, steun.id)],
  };
}

/** DT1–DT7 (bouwplan 0.8.6): een cel van de doos met een deurtje. */
interface DeurCel {
  cel: CelMaten;
  vak: number;
  oorsprong: Vec3;
  netto: RuimteMaten["netto"];
}

/** DT7 (bouwplan 0.8.6): het deurtje draait naar buiten van 0 tot ten minste 110° (INV5, KB). */
export const DEUR_HOEK = (110 * Math.PI) / 180;

/** DT5 (voorstel, besluit V23): de aanslag is 10 breed; 5 ervan ligt voor de opening. */
export const AANSLAG = { breedte: 10, voor: 5 } as const;

/** H1, bakBlokken: de wandplaat van de basisdoos per kant (zoals WAND in bouw.ts). */
const WANDPLAAT: Record<Kant, string> = { achter: "B1", voor: "B2", links: "C1", rechts: "C2" };

/** De richting naar buiten van een wand. */
const NAAR_BUITEN: Record<Kant, Vec3> = { voor: [0, 0, 1], achter: [0, 0, -1], links: [-1, 0, 0], rechts: [1, 0, 0] };

/**
 * MD15: een punt op een wandplaat van de basisdoos in de wereld. X langs de wand vanaf de linkerrand van buiten gezien,
 * Y vanaf de onderrand, D de diepte vanaf de buitenkant van het karton naar binnen. `o` = de hoek links achter van de
 * netto ruimte, op de beklede bodem; B ligt over de kopse kanten van C (H1), de bodem tussen de wanden.
 */
function opWand(kant: Kant, o: Vec3, netto: RuimteMaten["netto"], t: number, p: number): (X: number, Y: number, D: number) => Vec3 {
  const y0 = o[1] - p - t;
  if (kant === "voor") return (X, Y, D) => [o[0] - p - t + X, y0 + Y, o[2] + netto.breedte + p + t - D];
  if (kant === "achter") return (X, Y, D) => [o[0] + netto.lengte + p + t - X, y0 + Y, o[2] - p - t + D];
  if (kant === "links") return (X, Y, D) => [o[0] - p - t + D, y0 + Y, o[2] - p + X];
  return (X, Y, D) => [o[0] + netto.lengte + p + t - D, y0 + Y, o[2] + netto.breedte + p - X];
}

/** Het blok tussen twee hoeken (in de assen van de wand), in de wereld. */
function wandBlok(w: (X: number, Y: number, D: number) => Vec3, id: string, code: string, groep: string, X: [number, number], Y: [number, number], D: [number, number]): Blok3D {
  const a = w(X[0], Y[0], D[0]);
  const b = w(X[1], Y[1], D[1]);
  return blokTussen(id, code, groep, [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])]);
}

/**
 * DT5, V23: de aanslag in de assen van de wand. De vrije rand ± 5 (5 voor de opening, 5 op de wand); aan de kant van de
 * wand stopt zij tegen de rand van de cel (een steun of een schot daar). Naar beneden op 0,5, vast aan de kant van de
 * opening. Voorbeeld: vrije rand 236, de cel tot 239,4: 239,4 − 231 = 8,4 → 8 × 56. V117: zonder wand eronder tegen de
 * rand van de cel.
 */
function aanslagVan(d: NonNullable<CelMaten["deur"]>): { X: [number, number]; exact: { lengte: number; breedte: number }; lengte: number; hoogte: number } {
  const gb = d.gebied;
  const links = d.bron.scharnier !== "rechts";
  const e = links ? gb.x1 : gb.x0;
  const [a0, a1] = links ? [e - AANSLAG.voor, Math.min(e + AANSLAG.breedte - AANSLAG.voor, d.ruw.x1)] : [Math.max(e - (AANSLAG.breedte - AANSLAG.voor), d.ruw.x0), e + AANSLAG.voor];
  const exact = { lengte: a1 - a0, breedte: gb.y1 - gb.y0 };
  const lengte = rondKarton(exact.lengte, "in");
  const hoogte = rondKarton(exact.breedte, "in");
  // V117 (stap M, voorstel): ligt er na het afronden niets van de aanslag op de wand (de opening loopt tot bijna aan een
  // schot of steun), dan ligt zij tegen de rand van de cel: het schot of de steun is haar lijmvlak (DT5). Een spleet van
  // ten hoogste 0,1 is al contact (O16): dan blijft zij vast aan de kant van de opening
  const opWand = lengte > AANSLAG.voor + 1e-9;
  const spleet = links ? d.ruw.x1 - (a0 + lengte) : a1 - lengte - d.ruw.x0;
  if (!opWand && spleet > 0.1 + 1e-6) return { X: links ? [d.ruw.x1 - lengte, d.ruw.x1] : [d.ruw.x0, d.ruw.x0 + lengte], exact, lengte, hoogte };
  return { X: links ? [a0, a0 + lengte] : [a1 - lengte, a1], exact, lengte, hoogte };
}

/**
 * H27, DT2–DT7, GP1–GP4 (bouwplan 0.8.6): de deurtjes. De opening en het karton van het deurtje komen uit cellen.ts.
 * Het deurtje ligt vlak met de buitenkant van de wand (K4), aan de scharnierzijde op de spleet g = t + 1 van de beklede
 * opening, in de hoogte midden in de opening. Twee stroken linnen (DT4): buiten op het kale karton (onder het papier,
 * N49) en binnen ná het buiten bekleden. De aanslag (DT5) aan de binnenkant van de wand, op het binnenpapier. Het
 * lipje (GP2) om de vrije rand: gelijmd op de binnenkant, het vrije eind plat op de buitenkant. Gelijke deurtjes zijn
 * één soort (× n).
 */
function bouwDeuren(cellen: DeurCel[], uit: ModuleDelen, t: number, p: number): void {
  if (cellen.length === 0) return;
  const ts = schotDikte(t, p);
  const g = deurSpleet(t);
  const groepen: { sleutel: string; cellen: DeurCel[] }[] = [];
  for (const c of cellen) {
    const d = c.cel.deur!;
    const greep = dekGreep(d.bron.greep);
    const a = aanslagVan(d);
    const sleutel = [d.kant, d.plaat.lengte, d.plaat.hoogte, d.bron.scharnier, greep, greep === "knop" ? JSON.stringify(knopMaat(d.bron.knop)) : "", a.lengte, a.hoogte].join("|");
    const x = groepen.find((y) => y.sleutel === sleutel);
    if (x) x.cellen.push(c);
    else groepen.push({ sleutel, cellen: [c] });
  }
  const soorten: DeurSoort[] = [];
  groepen.forEach((gr, k) => {
    const nr = k + 1;
    const id = groepen.length > 1 ? `deurtje${nr}` : "deurtje";
    const code = `DE${nr}`;
    const aCode = `AS${nr}`;
    const eerste = gr.cellen[0]!.cel.deur!;
    const L = eerste.plaat.lengte;
    const H = eerste.plaat.hoogte;
    const scharnier: DeurScharnier = eerste.bron.scharnier === "rechts" ? "rechts" : "links";
    const greep = dekGreep(eerste.bron.greep);
    const knop = greep === "knop" ? knopMaat(eerste.bron.knop) : undefined;
    const a0 = aanslagVan(eerste);
    // DT4, BB8: de strook = de spleet g + 2 × 10; lengte = het deurtje − 4
    const linnen = { breedte: g + 2 * STROOK_PER_KANT, lengte: H - 4 };
    const n = gr.cellen.length;
    const soort: DeurSoort = { id, code, lengte: L, hoogte: H, scharnier, greep, ...(knop ? { knop } : {}), linnen, spleet: { bekleed: g, kaal: g + 2 * p }, aanslag: { id: `aanslag.${id}`, code: aCode, lengte: a0.lengte, hoogte: a0.hoogte }, exemplaren: [] };
    const deurIds: string[] = [];
    const aanslagIds: string[] = [];
    gr.cellen.forEach((c, e) => {
      const d = c.cel.deur!;
      const kant = d.kant;
      const gb = d.gebied;
      const w = opWand(kant, c.oorsprong, c.netto, t, p);
      const links = scharnier === "links";
      // DT3: het karton aan de scharnierzijde op de spleet g van de beklede opening (beide bekleed: 2p); in de hoogte midden
      const X0 = links ? gb.x0 + p + g + p : gb.x1 - p - g - p - L;
      const Y0 = (gb.y0 + gb.y1) / 2 - H / 2;
      const blok = `${code}${letter(e)}`;
      const deurBlok = wandBlok(w, blok, code, GROEP_DEK, [X0, X0 + L], [Y0, Y0 + H], [0, t]);
      uit.blokken.push(deurBlok);
      deurIds.push(blok);
      const blokken = [blok];
      // DT5: de aanslag op het binnenpapier van de wand (p), zelf bekleed (p)
      const a = aanslagVan(d);
      const aBlok = wandBlok(w, `${aCode}${letter(e)}`, aCode, GROEP_AANSLAG, a.X, [gb.y0, gb.y0 + a.hoogte], [t + 2 * p, 2 * t + 2 * p]);
      uit.blokken.push(aBlok);
      aanslagIds.push(aBlok.id);
      // GP2 (voor een deurtje): het lipje in het midden van de vrije rand: 15 gelijmd op de binnenkant (onder de spiegel),
      // om de rand in de speling, het vrije eind plat op de buitenkant. Dikte 0,6 (dubbel linnen)
      const s = links ? 1 : -1;
      const rand = links ? X0 + L : X0;
      const ym = Y0 + H / 2;
      if (greep === "lipje") {
        const dl = LIPJE.dikte;
        const vrij = LIPJE.vrij - (t + 2 * p);
        const Yl: [number, number] = [ym - LIPJE.breedte / 2, ym + LIPJE.breedte / 2];
        const lip = (deel: string, X: [number, number], D: [number, number]): Blok3D => ({ ...wandBlok(w, `lipje.${blok}.${deel}`, "lipje", GROEP_LIPJE, X, Yl, D), materiaal: "papier", volgt: blok });
        const lipjes = [
          lip("onder", [rand - s * LIPJE.lijm, rand], [t, t + dl]),
          lip("rand", [rand + s * p, rand + s * (p + dl)], [-p - dl, t + dl]),
          lip("boven", [rand - s * vrij, rand], [-p - dl, -p]),
        ];
        uit.blokken.push(...lipjes);
        blokken.push(...lipjes.map((b) => b.id));
      }
      // GP4: de knop op de buitenkant, 15 van de vrije rand (zoals de vrije lengte van het lipje), in de hoogte midden
      if (knop) {
        const as = kant === "voor" || kant === "achter" ? 2 : 0;
        const kb = knopBlok(`knop.${blok}`, w(rand - s * LIPJE.vrij, ym, -p), as, NAAR_BUITEN[kant][as] as 1 | -1, knop, blok);
        uit.blokken.push(kb);
        blokken.push(kb.id);
      }
      // DT7: de as op de buitenkant van de wand (op het papier), langs de beklede rand van de opening aan de scharnierzijde;
      // de vrije rand gaat naar buiten (rechterhand-regel: as = vrije richting × buiten)
      const Xa = links ? gb.x0 + p : gb.x1 - p;
      const punt = w(Xa, ym, -p);
      const vrijRichting = (() => {
        const q = w(Xa + s, ym, -p);
        return [q[0] - punt[0], q[1] - punt[1], q[2] - punt[2]] as Vec3;
      })();
      const nb = NAAR_BUITEN[kant];
      const as: Vec3 = [vrijRichting[1] * nb[2] - vrijRichting[2] * nb[1], vrijRichting[2] * nb[0] - vrijRichting[0] * nb[2], vrijRichting[0] * nb[1] - vrijRichting[1] * nb[0]].map((x) => x + 0) as Vec3;
      const draai = `deurtje.${c.cel.pad}`;
      uit.scharnieren.push({ id: draai, blokken: [blok], punt, as, hoek: DEUR_HOEK, volgorde: 0, module: true });
      // DT4: twee stroken linnen, midden op de spleet tussen het karton van de opening en dat van het deurtje
      const m = links ? gb.x0 + (g + 2 * p) / 2 : gb.x1 - (g + 2 * p) / 2;
      const Ys: [number, number] = [ym - linnen.lengte / 2, ym + linnen.lengte / 2];
      const wandX: [number, number] = links ? [m - linnen.breedte / 2, m] : [m, m + linnen.breedte / 2];
      const deurX: [number, number] = links ? [m, m + linnen.breedte / 2] : [m - linnen.breedte / 2, m];
      const wandId = WANDPLAAT[kant];
      const sfx = e ? `.${e + 1}` : "";
      for (const zijde of ["buiten", "binnen"] as const) {
        const D: [number, number] = zijde === "buiten" ? [-0.4, 0] : [t, t + 0.4];
        const sid = `${id}.scharnier.${zijde}${sfx}`;
        const strook = (deel: string, X: [number, number], volgt: string): Blok3D => ({ ...wandBlok(w, `${sid}:${deel}`, "scharnier", `scharnier-${zijde}`, X, Ys, D), materiaal: "papier", volgt });
        uit.linnenScharnieren.push({
          id: sid,
          platen: [wandId, blok],
          zijde,
          breedte: linnen.breedte,
          lengte: linnen.lengte,
          apart: true,
          vlak: `${id}.linnen.${zijde}`,
          stap: "plaatBekleden",
          as: { punt, richting: as.map(Math.abs) as Vec3 },
          draai,
          spleet: g + 2 * p,
          ...(zijde === "buiten" ? { onderPapier: true } : {}),
          stroken: [strook("a", wandX, wandId), strook("b", deurX, blok)],
        });
      }
      soort.exemplaren.push({ pad: c.cel.pad, kant, vak: c.vak, niveau: c.cel.niveau + 1, blok, blokken, aanslag: aBlok.id, draai });
      // OP2, DT2: de wand krijgt een gat; aan de scharnierzijde zonder flap (N54)
      (uit.plan.openingen ??= []).push({ kant, pad: c.cel.pad, z0: gb.y0, z1: gb.y1, wand: d.wand, strookOnder: 0, strookBoven: 0, soort: "gat", gebied: gb, scharnier });
    });
    // DT3: het karton van het deurtje; DT5: de aanslag
    uit.karton.push({ ...plaat(code, L, H, "in"), exact: { lengte: eerste.plaat.exact.lengte, breedte: eerste.plaat.exact.hoogte }, aantal: n });
    uit.karton.push({ ...plaat(aCode, a0.lengte, a0.hoogte, "in"), exact: a0.exact, aantal: n });
    // DT6, N54: een eigen vel buiten (omslag 15 aan de drie vrije randen, geen omslag aan de scharnierrand) en een spiegel
    // binnen, 2 van de rand
    const k0 = gr.cellen[0]!.cel.deur!.kant;
    // de zijde van het blok aan de vrije rand (in de wereld): de richting van X (links → rechts) bij scharnier links
    const vrijeZijde = (kant: Kant): "voor" | "achter" | "links" | "rechts" => {
      const vrijPlus = scharnier === "links";
      if (kant === "voor") return vrijPlus ? "rechts" : "links";
      if (kant === "achter") return vrijPlus ? "links" : "rechts";
      if (kant === "links") return vrijPlus ? "voor" : "achter";
      return vrijPlus ? "achter" : "voor";
    };
    // de buitenkant van het blok is de kant van de wand; de binnenkant de kant ertegenover
    const buitenZijde = k0;
    const binnenZijde = TEGENOVER[k0];
    uit.bekleding.push(
      vlak(`${id}.buiten`, "buiten", "vrij-plaat", { Lo: L, Wo: t, Ho: H }, deurIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: [buitenZijde, "boven", "onder", vrijeZijde(k0)] })), "plaatBekleden", {
        randen: { boven: "omslag", onder: "omslag" },
        extra: { plaat: { lengte: L, breedte: H, omslag: 15, zonderOmslag: scharnier } },
      }),
      vlak(`${id}.binnen`, "binnen", "vrij-plaat", { Lo: L - 4, Wo: t, Ho: H - 4 }, deurIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: [binnenZijde] })), "plaatBekleden", {
        extra: { plaat: { lengte: L - 4, breedte: H - 4, omslag: 0 } },
      }),
      // V101 (voorstel): de aanslag bekleed als een steun (MR2): papier (lengte + 2 × 8) × (2 × breedte + t), over de rand
      // bij de opening
      vlak(`${id}.aanslag`, "schotten", "schotpapier", { Lo: a0.hoogte, Wo: ts, Ho: a0.lengte }, aanslagIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "onder", "voor", "achter"] })), "schottenBekleden", {
        zichtbaar: "open",
        extra: { schotten: [{ code: aCode, lengte: a0.hoogte + 2 * 8, breedte: 2 * a0.lengte + t, aantal: n }] },
      }),
    );
    // DT4: de twee stroken (× n) op de pagina Linnen; elk een eigen vlak, zodat elke strook bij haar samenvoeging hoort
    for (const zijde of ["buiten", "binnen"] as const) uit.bekleding.push(vlak(`${id}.linnen.${zijde}`, "kast", "binnenlinnen", { Lo: 0, Wo: 0, Ho: 0 }, [], "plaatBekleden", { zichtbaar: "open", extra: { stroken: [{ code: `${id}.scharnier.${zijde}`, breedte: linnen.breedte, lengte: linnen.lengte, aantal: n }] } }));
    // GP2: het lipje (linnen 15 × 60) in de stuklijst; GP4: de knop bij de hulpmiddelen
    if (greep === "lipje") {
      const band = uit.band.find((b) => b.code === "lipje");
      if (band) band.aantal += n;
      else uit.band.push({ code: "lipje", lengte: LIPJE.lengte, breedte: LIPJE.breedte, aantal: n });
    }
    if (knop) voegKnopToe(uit, knop, n);
    soorten.push(soort);
  });
  uit.plan.deuren = soorten;
}
