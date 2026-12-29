// H27, bouwplan 0.8.7 HS10: wat de modules delen: de groepen, de gegevens voor het bouwplan en de hulpjes. Geen DOM.
import type { InzetSoort, Vouwkartondeel } from "./inzet";
import type { PlateauSoort } from "./plateau";
import { type Bekledingsvlak, type VlakExtra } from "../../bekleding/vlakken";
import { type Gat, type Plaat } from "../../bouwstenen/karton";
import type { Gebied, OpeningSoort } from "../../bouwstenen/opening";
import { LUSJE, type LusjeMaat } from "../../bouwstenen/lade";
import { type Blok3D, type Ladebeweging, type Scharnier, type Vec3 } from "../../ruimte";
import { type LinnenScharnier } from "../../scharnieren";
import type { Linnendeel, SegmentResultaat, TemplateMelding } from "../../templates/type";
import { type CelMaten, type LadeInCel } from "../cellen";
import type { DekGreep, DekSoort, DekVenster, DeurScharnier, Kant, ModuleMagneet } from "../boom";
import type { LosseBakMaten } from "../losse-bak";
import type { Hulpmiddel } from "../../templates/type";
import { type Steun, type Zijde } from "../steun";
import type { Vorm } from "../../bouwstenen/vorm";
import type { LadetorenPlan } from "../../../vormen/ladetoren/regels";
import type { ZwenkPlan } from "../../../vormen/zwenk/regels";
import type { TorenPlan } from "../../../vormen/toren/regels";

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

/**
 * MU9 (0.9.6, stap D; V577): een losse bak in een romp (RP1), in de dichte stand: zijn pad (met de naam van de romp), zijn
 * karton, het voorvoegsel van de ids van zijn romp ("" = geen tilde in het id), de bovenrand van zijn romp en de id van
 * zijn eigen beweging (een bak met een lade, LN2).
 */
export interface RompBak {
  pad: string;
  min: Vec3;
  max: Vec3;
  voor: string;
  rand: number;
  beweging: string;
  /**
   * TO2 (c), MU9 (0.9.6, stap D; V581): de onderkant van wat er vast boven de romp hangt (de eerstvolgende bak van
   * dezelfde helft van de toren): "Uit elkaar" tilt de bak niet verder dan daar. Ontbreekt = vrij naar boven.
   */
  plafond?: number;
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
  /**
   * H27.27, BE5, VZ2 (0.9.4): de steunen rondom van het plateau op dit niveau (vanaf 1); het onderdeel heet dan
   * "steunen.plateau.<gastheer>.<vak>.<niveau>".
   */
  plateau?: number;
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
  /** VN1, VN6 (bouwplan 0.8.7): het venster (als het past) en de stukken van de plaat (OP7). */
  venster?: DekVenster;
  blokken?: string[];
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
  /** GP2, KP3, VN5 (bouwplan 0.8.7): de vrije rand (klep: tegenover het scharnier; dekseltje: de rand met de greep). */
  vrij?: Kant;
  /** DK10, KP5: de deksteunen waarop het dek rust (zonder de scharniersteun). */
  dragers: string[];
  /** KP4: de scharniersteun (klep). */
  scharniersteun?: string;
  /** MG23 (bouwplan 0.8.7): het magneetvlak en zijn steun (blok-ids), en de vrije zijde. */
  magneet?: { vlak: string; steun: string; vrij: Kant };
  /**
   * H27.25, KT1, KT3: de linten van de klepstop in de dichte stand: het punt onder de klep (draait mee) en het punt op de
   * zijkant (de deksteun of het schot), per lint. 3D tekent het lint ertussen.
   */
  linten?: { klep: Vec3; zijkant: Vec3 }[];
  /** H27.25, SF2: de geleiders boven een schuifdeksel (blok-ids). */
  geleiders?: string[];
  /** H27.25, LI2, VZ3, LW2: het lusje van lint (blok-id). */
  lusje?: string;
  /** H27.27, SPI3 (0.9.4): het blok van de acrylspiegel (volgt de plaat). */
  acrylspiegel?: string;
}

/**
 * H27.25, KT1–KT4 (V316–V320): de klepstop van een klep (of het deksel en de voorklep van de basis): de hoek, de punten
 * a, b, c, de vrije lengte L, de lengte van het lint (L + 40), de hoek waarop het lint spant en de linten.
 */
export interface KlepstopPlan {
  hoek: number;
  a: number;
  b: number;
  c: number;
  L: number;
  lengte: number;
  stopt: number;
  linten: 1 | 2;
  /** V320: de zijden van de cel waar de linten zitten. */
  zijden: Kant[];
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
  /** GP3, SF3, V360 (O-093-4): de duimuitsparing van een schuifdeksel: de rand (de schuifkant), het midden langs die rand en de straal. */
  duim?: { rand: Kant; midden: number; straal: number };
  /** KP3: de scharnierzijde van een klep. */
  kant?: Kant;
  /** KP4: de scharniersteun (karton), met de mal als hij een richel is (DR4). */
  scharniersteun?: { code: string; lengte: number; hoogte: number; richel: boolean; mal?: number };
  /** KP4: de linnen strook: breedte = spleet + 2 × 10 (BB8), lengte = de klep − 4. */
  linnen?: { breedte: number; lengte: number };
  /** GP4: de knop (doorsnee × hoogte). */
  knop?: { doorsnee: number; hoogte: number };
  /**
   * MD24, MG23 (bouwplan 0.8.7): de magneet onder de vrije rand: het magneetvlak (een eigen onderdeel, soort steun) op
   * zijn steun (ook een eigen onderdeel), met hun codes en maten (karton).
   */
  magneet?: { bron: ModuleMagneet; vlak: { id: string; code: string; lengte: number; breedte: number }; steun: { id: string; code: string; lengte: number; hoogte: number } };
  /** MD25, VN1 (bouwplan 0.8.7): het venster in de klep of het dekseltje (als het past, VN2, VN5). */
  venster?: DekVenster;
  /** 27.31, SI1 (0.9.6, V536): de vulling op de plaat (onder het buitenpapier): dikte en maat; ontbreekt = niet gevuld. */
  vulling?: { dikte: number; lengte: number; breedte: number };
  /** H27.27, SPI1, SPI3 (0.9.4): de acrylspiegel aan de binnenkant (als zij past): de vorm (VV1) en de dikte. */
  acrylspiegel?: { vorm: Vorm; dikte: number };
  /** H27.25, KT1–KT4: de klepstop van een klep. */
  klepstop?: KlepstopPlan;
  /** H27.25, SF2, GL1: de geleiders boven een schuifdeksel (karton lengte × 5). */
  geleiders?: { id: string; code: string; lengte: number; breedte: number; aantal: number };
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
  /** FP1 (0.9.5): het blok van de frontplaat (een eigen onderdeel); ontbreekt = geen frontplaat. */
  frontplaat?: string;
}

/** H27, LC8: gelijke lades zijn één soort: één onderdeel, hun stappen samen (× n). */
export interface LadeSoort {
  /** Het onderdeel: "lade" (één soort) of "lade1", "lade2" … */
  id: string;
  /**
   * De codes van bodem, voor- en achterwand en zijwand in de stuklijst (LB1, LV1, LZ1 …). GP3, V105 (stap K): een front
   * met een halve maan heeft een eigen code (LH1 …); LV is dan alleen de achterwand.
   */
  codes: { B: string; V: string; Z: string; H?: string; /** MG22 (bouwplan 0.8.7): de achterwand met de magneten van de ladevanger (LA1 …). */ A?: string; /** FP1 (0.9.5): de frontplaat (LF1 …). */ F?: string };
  maten: LadeInCel;
  exemplaren: LadePlaats[];
  /** GP1: zonder lusje (de greep is een halve maan of een knop). */
  lusje: boolean;
  /** LO1, V623 (0.9.6): in de ladetoren: de maten van het korte lusje; ontbreekt = LT5. */
  lusjeMaat?: LusjeMaat;
  /** GP4, V59: de knop in het midden van het front (alleen bij de greep knop). */
  knop?: { doorsnee: number; hoogte: number };
  /** FP1–FP3 (0.9.5): de frontplaat: het onderdeel ("frontplaat", "frontplaat2" …), haar maat (FP2) en dikte. */
  frontplaat?: { id: string; lengte: number; hoogte: number; dikte: number };
  /** LN1, MR24 (0.9.5): de lade staat in een losse bak: het onderdeel van die bak ("losseBak" …); ontbreekt = de doos. */
  gastheer?: string;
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
  /**
   * LN1, V444 (0.9.5): de opening ligt in een wand van een losse bak (MB of MC), niet in de doos: het pad van de cel met de
   * bak, het blok van de wand, het onderdeel van de bak (zijn bekledingsvlakken `<vlak>.buiten` en `.binnen`) en de dikte
   * van de bak. Ontbreekt = een wand van de doos.
   */
  gastheer?: { pad: string; blok: string; vlak: string; dikte: number };
  /**
   * LK1, V452 (0.9.5): één opening over lades boven elkaar: het deel van de opening per lade (van haar vloer tot haar
   * plafond; de onderste vanaf z0, de bovenste tot z1), van onder naar boven. Ontbreekt = één lade (of deurtje).
   */
  lades?: { pad: string; z0: number; z1: number }[];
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
  /** H27.25, KT1, VL2: de linten van de klepstop van een valklep onder (dichte stand), zoals bij een klep. */
  linten?: { klep: Vec3; zijkant: Vec3 }[];
  /** DT7: het scharnier (de beweging), `deurtje.<pad>`. */
  draai: string;
}

/** DT1–DT7, GP1 (bouwplan 0.8.6): gelijke deurtjes zijn één soort: één onderdeel, hun stappen samen (× n). */
/** H27.25, DH2 (V332): een gat in een schot voor een deurtje (x vanaf links gezien vanuit de cel ervoor, y vanaf de bodem). */
export interface SchotOpening {
  /** Het blok van het schot (SK1, SL1 …). */
  schot: string;
  kant: Kant;
  pad: string;
  gebied: Gebied;
  scharnier: DeurScharnier;
}

export interface DeurSoort {
  /** Het onderdeel: "deurtje" (één soort), anders met een nummer. */
  id: string;
  /** H27.25, DH1: het deurtje ligt in een schot (het blok van het eerste exemplaar). */
  schot?: string;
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
  /** MD24, MG24 (bouwplan 0.8.7): de magneet in de aanslag; de aanslag heeft dan een uitstek (voor de opening, in het midden). */
  magneet?: { bron: ModuleMagneet; uitstek: { breedte: number; hoogte: number } };
  /** H27.25, VL2: de klepstop van een valklep onder. */
  klepstop?: KlepstopPlan;
  exemplaren: DeurPlaats[];
}

/** H27.25, LW1–LW4 (V327, V331): een losse tussenwand (één soort per gastheer en maat), met haar vier geleiders. */
export interface LosseWandSoort {
  /** "losseWand", "losseWand2" … */
  id: string;
  /** TW1, TW2 … */
  code: string;
  /** "bak" (de doos) of de id van de losse bak. */
  gastheer: string;
  lengte: number;
  hoogte: number;
  /** GL1: de wijdte van de sleuf (t + 2p + 0,5). */
  sleuf: number;
  /** GL1: de geleiders (karton hoogte × 5), 4 per wand. */
  geleiders: { id: string; code: string; lengte: number; breedte: number; aantal: number };
  exemplaren: {
    /** Het segment van de ruimte (MA7) en het nummer van het doorlopende schot (0 = tussen rij 1 en rij 2). */
    segment: string;
    wand: number;
    /** Het blok van de wand en wat ermee omhoog gaat (het lusje). */
    blok: string;
    blokken: string[];
    geleiders: string[];
    lusje: string;
    /** Het doorlopende schot dat de wand vervangt. */
    schot: string;
  }[];
}

/**
 * H27.27, VV5 (0.9.4): een vrij gat in een wand of een schot van de doos. Niet in `openingen`: er beweegt niets door
 * (INV7 en OP9 gelden niet; MG20 en de binnenkant lezen `openingen`). `plaat`: het blok (B1 … C2, SK#, SL#); `gat`: de
 * omvattende rechthoek, de vorm en de omtrek in de assen van de plaat (OP5, V380).
 */
export interface VrijGatPlan {
  kant: Kant;
  /** Het pad van de cel met het gat. */
  pad: string;
  plaat: string;
  schot?: true;
  gat: Gat;
}

export interface ModulairPlan {
  /** 27.31, SI3 (0.9.6, V538): de etiketvakken per soort bord (op een wand of op een frontplaat). */
  etiketvakken?: import("../sier").EtiketSoort[];
  /** 27.31, SI2 (0.9.6, V537): de voetjes onder de doos. */
  voetjes?: import("../sier").VoetjesPlan;
  /** 27.31, SI1 (0.9.6, V536): de vulling op het deksel F van de basis bak. */
  dekselVulling?: { dikte: number; lengte: number; breedte: number; blok: string };
  /** H27.27, VV5 (0.9.4): de vrije gaten (alleen die de kaders toelaten). */
  vrijeGaten?: VrijGatPlan[];
  /** H27.25, KT1 (V330): de klepstop van het deksel (basis scharnier, K3) of de voorklep (basis magneet, K4). */
  klepstop?: KlepstopPlan & { scharnier: string; /** V349: de punten van de linten (basis scharnier). */ punten?: { klep: Vec3; zijkant: Vec3 }[] };
  /** H27.25, DH2: de gaten in de schotten voor de deurtjes. */
  schotOpeningen?: SchotOpening[];
  /** H27.25, LW1 (V330): de losse tussenwanden. */
  losseWanden?: LosseWandSoort[];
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
  /** IZ1, IZ11, IZ16 (bouwplan 0.8.7): de gevouwen inzetten, per soort. */
  inzetten?: InzetSoort[];
  /** H27.27, BE1–BE5 (0.9.4): de plateaus van grijsbord, per soort (alleen als er een plateau is). */
  plateaus?: PlateauSoort[];
  /** Alle cellen van het ontwerp, de doos eerst (ook van een lege basisdoos). */
  cellen: CelPlaats[];
  /** LK1 (0.9.5): de ladeplanken en bovenplaten LG van lades boven elkaar (alleen als er een groep is). */
  ladeplanken?: LadeplankPlaats[];
  /** 27.31, LO1, LO2 (0.9.6): de berekende gegevens van de ladetoren (alleen bij de basis ladetoren). */
  ladetoren?: LadetorenPlan;
  /** 27.31, ZN1–ZN4 (0.9.6): de berekende gegevens van de zwenkniveaus (alleen bij de basis zwenk). */
  zwenk?: ZwenkPlan;
  /**
   * MU9 (0.9.6, stap D; V577): de losse bakken in een doos met meer rompen, op hun plaats in de dichte stand, voor
   * "Uit elkaar" (`banen`, plaats.ts). `bakken` blijft bij meer rompen leeg (de handleiding bouwt per romp). Ontbreekt =
   * geen losse bak in een romp (elk ontwerp van vóór 0.9.6, G22).
   */
  rompBakken?: RompBak[];
  /** 27.31, TO1, TO2 (0.9.6, stap C deel 3): de berekende gegevens van een toren met inhoud in een bak (alleen dan). */
  toren?: TorenPlan;
  /**
   * 27.31, RP5 (0.9.6, stap E; V585): de rompen met eigen inhoud die de handleiding als een losse doos bouwt, per soort
   * (alleen bij een doos met meer rompen; ontbreekt = elk ontwerp van vóór 0.9.6, G22).
   */
  rompDelen?: RompDeel[];
}

/**
 * 27.31, RP5 (0.9.6, stap E; V585): één soort romp met eigen inhoud in het bouwplan van een doos met meer rompen. De
 * handleiding bouwt haar als een losse modulaire doos (`losseRomp`, kern/modulair/romp-los.ts) en zet haar daarna in
 * het geheel. De template vult deze lijst; de handleiding (kern/handleiding.ts, kern/instructie/rompen.ts) leest haar.
 */
export interface RompDeel {
  /** De id van haar onderdeel in het bouwplan van het geheel ("torenbak1"): op de plaats van zijn eerste stap komen haar stappen. */
  id: string;
  /** De naam van de (eerste) romp van de soort ("laag1", "rompRechts"). */
  romp: string;
  /** Het voorvoegsel van haar blok-ids en van haar bekledingsvlakken in het geheel ("laag1~"; "" = geen). */
  voor: string;
  /** RP5 (V520): het aantal gelijke rompen van deze soort (× n). */
  aantal: number;
  /** RP5 (V585): de voorvoegsels van de andere gelijke rompen van deze soort ("laag4~"): hun vellen horen bij dezelfde stap ("P6, P7"). */
  ook?: string[];
  /** RP5: de naam van de romp voor de lezer: de sleutel van de tekst en haar waarden ("box.romp.laag", { n: 1 }). */
  naam: { sleutel: string; waarden?: Record<string, string> };
  /**
   * Alle onderdelen en samenvoegingen van het bouwplan van het geheel die ín deze romp horen (zijzelf, haar lades, haar
   * ladeplanken; "lade passen"): hun stappen staan niet los in de handleiding, de losse doos bouwt ze.
   */
  onderdelen: string[];
  samen: string[];
  /**
   * 27.31, LO1, V596 (0.9.6, stap E): de stappen van de losse doos staan op twee plaatsen in het geheel: wat vóór haar
   * buitenvel komt (het vlak met deze id in de losse doos: het skelet) bij het skelet van de romp, en de rest bij het
   * bekleden van de romp. Zo komen de scharnieren onder het papier (N49) ertussen. Ontbreekt = alle stappen op de plaats
   * van de eerste (de toren).
   */
  splits?: string;
  /**
   * 27.31, ZN3, V601 (0.9.6, stap E): de samenvoeging van het geheel die tussen de buitenkant en de binnenkant van deze romp
   * komt (de armen met de splitpennen): de stappen van de losse doos tot en met haar buitenvel staan bij haar eerste stap
   * in het geheel, de rest (binnen bekleden en de inhoud) direct na deze samenvoeging.
   */
  montage?: string;
  /** 27.31, LO1, V597 (0.9.6): `extra` van vlakken van de losse doos die alleen het geheel kent (de scharnierhoek). */
  vlakExtra?: Record<string, Partial<VlakExtra>>;
}

/**
 * LK1, V452 (bouwplan 0.9, 0.9.5): een ladeplank (tussen twee lades van een groep, `soort` "tussen") of de bovenplaat
 * ("boven") in de doos: het blok, de code (LG1 …), de cel eronder (`pad`, `vak`, `niveau` vanaf 1) en de maat (karton).
 */
export interface LadeplankPlaats {
  blok: string;
  code: string;
  soort: "tussen" | "boven";
  pad: string;
  vak: number;
  niveau: number;
  lengte: number;
  breedte: number;
  /** GV3: de hoogte van de mal (het ladevak eronder); alleen bij een ladeplank. */
  mal?: number;
  /** GV3, LK1 (stap E): de lengte van de mal (de netto maat dwars − 2, naar beneden op 0,5); alleen bij een ladeplank. */
  malLengte?: number;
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
  /** IZ9, MD22 (bouwplan 0.8.7): de delen van vouwkarton (de inzetten). */
  vouwkarton: Vouwkartondeel[];
}

export const LETTERS = "abcdefghijklmnopqrstuvwxyz";
export const letter = (i: number) => LETTERS[i % 26]! + (i >= 26 ? String(Math.floor(i / 26)) : "");

export interface BakExemplaar {
  cel: CelMaten;
  opSchotten?: "met" | "alleen";
  vak: number;
  enigVak: boolean;
  /** De hoek (min) van het karton van de bak in de wereld. */
  hoek: Vec3;
  /** De oorsprong van zijn ruimte: de hoek links achter op de beklede bodem. */
  oorsprong: Vec3;
}
export interface BakVerzameld {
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
export interface Vloerplaat {
  gast: number;
  vak: number;
  niveau: number;
}
export interface SteunVerzameld {
  sleutel: string;
  gast: number;
  vak: number;
  /** K5 (stap L): de vloer van de ruimte van dit vak is een tussenbodem (een eigen ruimte op een tussenbodem). */
  vloer?: Vloerplaat;
  /** H27.27, BE5 (0.9.4): de steunen rondom van een plateau op dit niveau (vanaf 1). */
  plateau?: number;
  exemplaren: { oorsprong: Vec3; x: number; y: number; b: number; h: number; steunen: Steun[]; paden: string[] }[];
}

/** Stap 1 van bouwModules: een cel met een eigen ruimte (MR27, DR6, MD13). */
export interface EigenRuimteCel {
  cel: CelMaten;
  vak: number;
  oorsprong: Vec3;
  gast: number;
  vloer?: Vloerplaat;
}

/** Stap 1 van bouwModules: een cel met een vast dek (DK1). */
export interface DekCel {
  cel: CelMaten;
  vak: number;
  oorsprong: Vec3;
  gast: number;
  rect: { x: number; y: number; b: number; h: number };
  inRuimte?: string;
}


/** KP3, GP2: de zijde tegenover het scharnier: de vrije rand van een klep. */
export const TEGENOVER: Record<Kant, Kant> = { achter: "voor", voor: "achter", links: "rechts", rechts: "links" };

/** Het laatste deel van een pad ("0.0.0/1.0.1" → voor "0.0.0/", 1, 0, 1). */
export function leesStap(pad: string): { voor: string; rij: number; vak: number; niveau: number } | undefined {
  const m = /^(.*\/)?(\d+)\.(\d+)\.(\d+)$/.exec(pad);
  return m ? { voor: m[1] ?? "", rij: Number(m[2]), vak: Number(m[3]), niveau: Number(m[4]) } : undefined;
}

/** De ruimte boven de rand van de gastheer waar een bak bij "Uit elkaar" komt te hangen; LN2, B4 (0.9.5): en waar een bak met een lade heen gaat. */
export const LUCHT = 12;

/** Alles wat met een bak meegaat: de bak zelf en wat erin staat (schotten, steunen, lussen, bakken, losse wanden). */
export function inBak(b: Blok3D, bak: Pick<BakPlaats, "min" | "max">, wandIds: ReadonlySet<string> = new Set()): boolean {
  if (![GROEP_LOSSE_BAK, GROEP_LUS, GROEP_STEUN, "schot"].includes(b.groep) && !wandIds.has(b.id)) return false;
  const x = (b.min[0] + b.max[0]) / 2;
  const z = (b.min[2] + b.max[2]) / 2;
  return x > bak.min[0] && x < bak.max[0] && z > bak.min[2] && z < bak.max[2] && b.min[1] >= bak.min[1] - 1e-6;
}
