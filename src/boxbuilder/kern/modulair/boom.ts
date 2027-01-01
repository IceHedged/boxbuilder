// H27 (modulaire doos, vanaf 0.8.5), bouwplan 0.8.5 MD1–MD6, MK1: de boom van een modulair ontwerp: typen, paden en
// `herindeel`. Een ruimte is een vakindeling van H12 (ongewijzigd) met per vak de niveaus; een losse bak heeft
// dezelfde boom als de doos (MR16). Zuivere functies, geen DOM.
import type { Bewerking } from "../bouwstenen/vakindeling";
import type { Uitsnede } from "../bouwstenen/inzet";
import type { UitsnedeVorm, Vorm } from "../bouwstenen/vorm";
import type { Parameter, Vakindeling } from "../ontwerp";

/** H27, MR13: waar een niveau op rust: steunen aan de korte zijden, aan de lange zijden of rondom. */
export type Drager = "kort" | "lang" | "rondom";
export const DRAGERS: readonly Drager[] = ["kort", "lang", "rondom"];

/** H27, DR1 (bouwplan 0.8.6, MD17): de soort van een drager: steun (standaard), richel of vakken. */
export type DragerSoort = "steun" | "richel" | "vakken";
export const DRAGERSOORTEN: readonly DragerSoort[] = ["steun", "richel", "vakken"];

/** H27, DR7 (MD17): de zijden van een drager; "geen" alleen bij de soort vakken (alleen de schotten dragen). */
export type DragerZijden = Drager | "geen";

/**
 * H27, DK1 (bouwplan 0.8.6, MD9): de soort van een dek: vast (tussenbodem of dichte bovenkant), los (dekseltje), klep.
 * H27.25, VZ1, SF1 (V330): + vals (een losse plaat op niveau 1, met een niveau erboven) en schuif (het bovenste niveau).
 */
export type DekSoort = "vast" | "los" | "klep" | "vals" | "schuif";

/**
 * H27.25, KT1, KT2 (V318, V330): de klepstop van een klep: de openingshoek α (90–120°, standaard 100°; ten hoogste de
 * vrije hoek, KT4) en het aantal linten (ontbreekt = afgeleid uit de breedte: 2 boven 150, anders 1).
 */
export interface KlepStop {
  hoek?: number;
  linten?: 1 | 2;
}

/**
 * H27, DK1, DK2 (MD9): een dek op een cel. Op een niveau dat niet het bovenste is: een tussenbodem; die rust op de
 * drager van het niveau erboven. Op het bovenste niveau: een dichte bovenkant, een dekseltje of een klep op deksteunen
 * met een eigen soort en eigen zijden (`dragerSoort`, `drager`; standaard steun, kort).
 */
export interface Dek {
  soort: DekSoort;
  /** DK2: de zijden van de deksteunen (alleen op het bovenste niveau). */
  drager?: DragerZijden;
  /** DK2: de soort van de deksteunen (alleen op het bovenste niveau). */
  dragerSoort?: DragerSoort;
  /** KP3: de scharnierzijde van een klep; SF1 (V330): de schuifkant van een schuifdeksel. */
  kant?: "links" | "rechts" | "achter" | "voor";
  /** H27.25, KT1 (V330): de klepstop van een klep; ontbreekt = geen. */
  klepstop?: KlepStop;
  /** GP1, GP2, GP4 (bouwplan 0.8.6): de greep van een dekseltje of een klep; ontbreekt = het lipje (K8). SF3, V360: de duimuitsparing alleen bij het schuifdeksel. */
  greep?: DekGreep;
  /** GP3, SF3, V360 (O-093-4): de straal van de duimuitsparing van een schuifdeksel; ontbreekt = 10 (V25). */
  straal?: Parameter;
  /** GP4, MD12: de maat van de knop (doorsnee × hoogte); ontbreekt = 10 × 10 (voorstel). */
  knop?: KnopMaat;
  /** MS5, MS7, ME2: de speling per zijde; ontbreekt of afgeleid = de pasregel. */
  speling?: Parameter;
  /** MD24, MG23 (bouwplan 0.8.7): een magneet onder de vrije rand van een klep of een dekseltje; ontbreekt = geen (MG26). */
  magneet?: ModuleMagneet;
  /** MD25, VN1 (bouwplan 0.8.7): een venster in een klep, een dekseltje of een dichte bovenkant; ontbreekt = geen. */
  venster?: DekVenster;
  /** H27.23, DI1 (bouwplan 0.9, 0.9.2): de eigen dikte van het dek (1–4, stap 0,5; V301); ontbreekt = t. */
  dikte?: number;
  /** H27.23, DI1: de eigen dikte van de deksteunen en de scharniersteun (alleen op het bovenste niveau); ontbreekt = t. */
  dragerDikte?: number;
  /** H27.27, SPI1–SPI3 (0.9.4, V377): een acrylspiegel aan de binnenkant van een klep of een dekseltje; ontbreekt = geen. */
  acrylspiegel?: Acrylspiegel;
  /**
   * 27.31, SI1 (0.9.6, V536): een gevulde klep of een gevuld dekseltje: de dikte van de laag vulling (vilt of watten, 1
   * tot en met 5) op de plaat, onder het buitenpapier; ontbreekt = niet gevuld (G22).
   */
  vulling?: number;
}

/**
 * H27.27, SPI1–SPI3 (0.9.4, V377): een acrylspiegel (gekocht, een hulpmiddel). `vorm` (VV1): x en y het midden, vanaf
 * dezelfde hoek als het venster (V380, V189); ontbreekt = een rechthoek, de plaat − 20 rondom. `dikte` d: ontbreekt = 1
 * (SPI3).
 */
export interface Acrylspiegel {
  vorm?: Vorm;
  dikte?: number;
}

/**
 * MD25, VN1–VN4 (regeldocument 30.3): het venster, een rechthoekig gat in het dek. x vanaf de linkerrand, y vanaf de
 * voorrand van de plaat (OP5); l × b. `folie`: een vel folie tussen het dek en de spiegel (K9); ontbreekt = een open gat.
 */
export interface DekVenster {
  x: number;
  y: number;
  l: number;
  b: number;
  folie?: boolean;
  /**
   * H27.27, VV6 (0.9.4, V377): de vorm van het venster (VV1); ontbreekt = een rechthoek. x en y blijven de hoek van de
   * omvattende rechthoek l × b (MD25, V189).
   */
  vorm?: UitsnedeVorm;
  /** VV6: de straal van een afgeronde rechthoek of een veelhoek. */
  straal?: number;
  /** VV6: de punten van een veelhoek, ten opzichte van het midden, in mm. */
  punten?: [number, number][];
  /** VV7: "svg" = een ingelezen vorm (29.9). */
  bron?: "svg";
}

/**
 * H27, GP1 (bouwplan 0.8.6, MD9, MD12): de greep van een dekseltje of een klep: lipje (standaard, K8) of knop. SF3, V360
 * (O-093-4): het schuifdeksel kan ook de duimuitsparing hebben (GP3, in de rand aan de schuifkant).
 */
export type DekGreep = "lipje" | "knop" | "duim";

/** GP1, GP5: de grepen van een dekseltje, een klep of een deurtje, in de volgorde van het gereedschap Greep. */
export const DEK_GREPEN: readonly DekGreep[] = ["lipje", "knop"];

/** GP1: de greep van een deurtje: lipje of knop (geen duimuitsparing, V360). */
export type DeurGreep = Exclude<DekGreep, "duim">;

/** SF3, GP1, GP5, V360: de grepen van een schuifdeksel: lipje · knop · duimuitsparing. */
export const SCHUIF_GREPEN: readonly DekGreep[] = ["lipje", "knop", "duim"];

/** GP1, V360: de grepen van een dek naar zijn soort. */
export const dekGrepen = (soort: DekSoort): readonly DekGreep[] => (soort === "schuif" ? SCHUIF_GREPEN : DEK_GREPEN);

/** H27, GP4, MD12 (bouwplan 0.8.6): de maat van een knop; elke maat is een Parameter (B15). */
export interface KnopMaat {
  doorsnee?: Parameter;
  hoogte?: Parameter;
}

/** H27, MA5 (MD3): een niveau van één vak. Het bovenste niveau heeft geen hoogte; niveau 1 heeft geen drager. */
export interface Niveau {
  /** MR18: afgeleid of vastgezet. */
  hoogte?: Parameter;
  /** MR13: standaard "kort" (besluiten B3, B10); "geen" alleen bij de soort vakken (DR7, MD17). */
  drager?: DragerZijden;
  /** DR1 (MD17): de soort van de drager van dit niveau; ontbreekt = "steun" (G11: de uitvoer van 0.8.5). */
  dragerSoort?: DragerSoort;
  /** H27.23, DI1, DI2 (bouwplan 0.9, 0.9.2): de eigen dikte van de drager van dit niveau (steun, richel); ontbreekt = t. */
  dragerDikte?: number;
  /** De module in deze cel: een losse bak, of (vanaf 0.8.6, MD7, MD8) een lade. */
  module?: Module;
  /** DK1 (MD7): het dek op deze cel: een tussenbodem, of op het bovenste niveau een dichte bovenkant, dekseltje of klep. */
  dek?: Dek;
  /** DT1 (MD7, MD10): het deurtje in een buitenwand van deze cel. */
  deur?: Deur;
  /** MR27, DR6 (MD13): de eigen ruimte van deze cel: een vakindeling van H12 met inhoud. Alleen in een cel met een vloer. */
  ruimte?: Ruimte;
  /** H27.27, VV5 (0.9.4, V377): de vrije gaten in de wanden en de schotten van deze cel; ontbreekt = geen. */
  gaten?: VrijGat[];
  /**
   * 27.31, SI3 (0.9.6, V538): het etiketvak op de buitenkant van een wand van het vak (`kant`: een buitenwand van de
   * doos); ontbreekt = geen (G22). Het hoort bij het vak, niet bij een eigen module (EG1).
   */
  etiketvak?: Etiketvak & { kant: Kant };
}

/**
 * H27.27, VV5 (0.9.4, V377, V380): een vrij gat in een wand van een cel (`kant`) of, met `schot`, in het schot aan die
 * zijde. De vorm (VV1): x en y het midden, vanaf links en vanaf onder op de plaat, gezien van buiten (OP5); een schot
 * gezien van voor (een schot over de breedte) of van links (een schot over de lengte).
 */
export interface VrijGat {
  kant: Kant;
  schot?: true;
  vorm: Vorm;
}

/** H27, MA4 (MD2): een ruimte: de vakindeling van H12 en per vak ("rij.vak", vanaf 0) de niveaus van onder naar boven. */
export interface Ruimte {
  vakindeling: Vakindeling;
  inhoud: Record<string, Niveau[]>;
  /** H27.25, LW1 (V330): de nummers van de doorlopende schotten die los zijn (0 = het schot tussen rij 1 en rij 2). */
  losseWanden?: number[];
  /** 27.35, MO3 (0.9.12): het doorlopende schot met een handvat (alleen in een romp van een opbouw). */
  handvat?: import("./module/handvat").Handvat;
}

/** H27, MR4, MR16 (MD4, daar `Bak`): een losse bak met een eigen ruimte. */
export interface LosseBak {
  soort: "bak";
  ruimte: Ruimte;
  /** MR20: 2 lussen van band (bij een schuifbak standaard uit). */
  lussen?: boolean;
  /** MR19: schuifbak. */
  schuif?: boolean;
  /** MS4, ME2 (MK10): de speling van deze bak per zijde; ontbreekt of afgeleid = de pasregel. */
  speling?: Parameter;
  /** GP1, GP3 (bouwplan 0.8.6, stap K): de greep duimuitsparing, in de twee korte wanden (dan geen lussen). */
  duim?: boolean;
  /** GP3, V86: de straal van de duimuitsparing; ontbreekt = 10 (V25). */
  straal?: Parameter;
  /** H27.23, DI1, DI3 (bouwplan 0.9, 0.9.2): de eigen dikte van de bak; ontbreekt = t. De buitenmaat blijft (V297). */
  dikte?: number;
}

/** H27, LC1 (MD8): de wand waar een lade uit schuift. */
export type Kant = "voor" | "achter" | "links" | "rechts";

/** H27, MR26, MU15 (bouwplan 0.8.6): de volgorde waarin het gereedschap Lade de wanden van een cel afloopt. */
export const LADE_KANTEN: readonly Kant[] = ["voor", "rechts", "achter", "links"];

/** H27, GP1 (MD8, MD12): de greep van een lade; standaard het lusje (K8). */
export type LadeGreep = "lusje" | "halveMaan" | "knop";

/** GP1, GP5: de grepen van een lade, in de volgorde van het gereedschap Greep. */
export const LADE_GREPEN: readonly LadeGreep[] = ["lusje", "halveMaan", "knop"];

/**
 * H27, 27.15 (bouwplan 0.8.6, MD8): een lade in een cel. Een lade heeft een vakindeling (H12.8; LC5: zij is een segment
 * met het pad van de cel), geen niveaus en geen bakken.
 */
export interface Lade {
  soort: "lade";
  kant: Kant;
  vakindeling?: Vakindeling;
  greep?: LadeGreep;
  /** GP4, MD12: de maat van de knop (alleen bij de greep knop); ontbreekt = 10 × 10. */
  knop?: KnopMaat;
  /** GP3, V86 (stap K): de straal van de halve maan (alleen bij de greep halve maan); ontbreekt = 10 (V25). */
  straal?: Parameter;
  /** MD24, MG22 (bouwplan 0.8.7): de ladevanger; ontbreekt = geen (MG26). */
  vanger?: ModuleMagneet;
  /** H27.23, DI1, LC3 (bouwplan 0.9, 0.9.2): de eigen dikte van de lade; ontbreekt = t. De buitenmaat blijft (V297). */
  dikte?: number;
  /**
   * LR1–LR3, V447, V457 (bouwplan 0.9, 0.9.5): de eigen ruimte van de lade (zoals `LosseBak.ruimte`): vakken, niveaus,
   * schotten en bakjes. LR3: niet samen met `vakindeling` (weigering `ladeVakindeling`; het bestand opent wel, B1).
   */
  ruimte?: Ruimte;
  /** FP1, V449, V457 (bouwplan 0.9, 0.9.5): de frontplaat óp de wand, voor het front van de lade; ontbreekt = geen. */
  frontplaat?: Frontplaat;
  /** 27.31, SI3 (0.9.6, V538): het etiketvak op de frontplaat van de lade (zonder frontplaat: `etiketFront`); ontbreekt = geen. */
  etiketvak?: Omit<Etiketvak, "kant">;
}

/**
 * 27.31, SI3 (0.9.6, V538): een etiketvak: een dun bord (1 dik) met een venster, op een wand of een frontplaat gelijmd.
 * `venster`: breed × hoog (ontbreekt = 40 × 15; ten minste 10 × 10); `rand`: het bord is rondom zoveel groter (ontbreekt
 * = 15); `plaats`: de hoek linksonder van het bord in de assen van de wandplaat of de frontplaat (x vanaf de linkerrand,
 * van buiten gezien; y vanaf de onderrand); ontbreekt = midden op de wand, of op een frontplaat links van de greep.
 */
export interface Etiketvak {
  kant?: Kant;
  venster?: { b: number; h: number };
  rand?: number;
  plaats?: { x: number; y: number };
}

/**
 * SI3 (V538): de vaste maten van het etiketvak. `venster`: 40 × 15; `rand`: het bord rondom 15 groter; `bord`: 1 dik;
 * `omslag`: bekleed zoals de frontplaat (FP3: 12 rondom); `afstand`: 2 binnen de rand van de wand of de frontplaat en 2
 * van een opening, een andere frontplaat, een greep of de rand van een deksel (MR28); `min`: het venster ten minste 10 × 10.
 */
export const ETIKET = { venster: { b: 40, h: 15 }, rand: 15, bord: 1, omslag: 12, afstand: 2, min: 10 } as const;

/**
 * 27.31, SI1 (0.9.6, V536): de vaste maten van de vulling. `dikte`: standaard 3 (1 tot en met 5); `rand`: de vulling
 * ligt 5 binnen de rand van de plaat; `scharnier`: bij een klep 10 vrij van de scharnierrand.
 */
export const VULLING = { dikte: 3, min: 1, max: 5, rand: 5, scharnier: 10 } as const;

/**
 * SI1 (V536): de dikte van de vulling die op dit dek GEBOUWD wordt: alleen op een klep of een dekseltje, zonder knop
 * (`vullingGreep`) en zonder venster (`vullingVenster`); anders 0 (de app meldt of weigert het, sier.ts). Zonder het
 * veld `vulling`: 0 (G22).
 */
export const dekVulling = (dek: Dek | undefined): number =>
  // herstel na de controle: een dikte buiten 1 tot en met 5 (`vullingDikte`) wordt ook niet gebouwd (NaN valt hier ook af)
  dek?.vulling !== undefined && (dek.soort === "klep" || dek.soort === "los") && dek.greep !== "knop" && !dek.venster && dek.vulling >= VULLING.min && dek.vulling <= VULLING.max ? dek.vulling : 0;

/**
 * 27.31, SI2 (0.9.6, V537): de voetjes onder de doos: blokjes van grijsbord (3 lagen van t, 10 × 10) of gekochte voetjes
 * (een hulpmiddel, met `doorsnee` en `hoogte` als invoer; ontbreken zij bij gekocht: 10 en 5, voorstel).
 */
export type Voetjes = { soort: "blokjes" } | { soort: "gekocht"; doorsnee?: number; hoogte?: number };

/**
 * SI2 (V537): de vaste maten van de voetjes. `maat`: het blokje 10 × 10; `hoek`: op 10 van elke hoek; `lagen`: 3 lagen
 * van t; `mal`: de lengte van de mal voor de plaats (V607); `gekocht`: de standaard van een gekocht voetje (doorsnee 10, hoogte 5; voorstel, de regel noemt geen standaard).
 */
export const VOETJES = { maat: 10, hoek: 10, lagen: 3, mal: 60, gekocht: { doorsnee: 10, hoogte: 5 } } as const;

/** FP1, V449 (bouwplan 0.9, 0.9.5): de frontplaat van een lade in een cel; `dikte` ontbreekt = FRONTPLAAT_DIKTE. */
export interface Frontplaat {
  /** FP1: de eigen dikte van 27.23 (DIKTEN: 1 tot en met 4 in stappen van 0,5). */
  dikte?: number;
}

// FP1, V449: standaard 3; eigen dikte 1–4 (DIKTEN)
export const FRONTPLAAT_DIKTE = 3;

/**
 * MD24 (bouwplan 0.8.7, 28.11): een magneet op een module (de ladevanger; later de klep, het dekseltje en het deurtje),
 * zoals `sluiting.magneet` (H28): de magneet (MG4), het paar (MG3) en de vastgezette plaatsen (MG12; ontbreekt =
 * automatisch). Bij een lade: ten hoogste 2 paren (MG22); x van de linkerrand van de achterwand van de lade (van voren
 * gezien), y van haar onderrand.
 */
export interface ModuleMagneet {
  magneet: { vorm: "blok" | "schijf"; l: number; b: number; d: number };
  paar: "magneet" | "staal";
  plaats?: { x: number; y: number }[];
}

/** MG22: ten hoogste 2 paren in een ladevanger. */
export const VANGER_PAREN = 2;

/** GP1 (stap K): de grepen van een losse bak, in de volgorde van het gereedschap Greep. */
export const BAK_GREPEN = ["lussen", "duim", "geen"] as const;
export type BakGreep = (typeof BAK_GREPEN)[number];
/** GP1: de greep van een losse bak uit zijn velden (lussen, duim). */
export const bakGreep = (b: Pick<LosseBak, "lussen" | "duim">): BakGreep => (b.duim ? "duim" : b.lussen ? "lussen" : "geen");

/**
 * H27, DT1, MU18 (bouwplan 0.8.6, MD10): de scharnierzijde van een deurtje, van buiten gezien. H27.25, VL1 (V330):
 * + onder en boven (de valklep).
 */
export type DeurScharnier = "links" | "rechts" | "onder" | "boven";

/**
 * H27, 27.17 (bouwplan 0.8.6, MD10): een deurtje in een buitenwand van een cel: de wand (`kant`), de scharnierzijde
 * (standaard links) en de greep (GP1: lipje, standaard, of knop).
 */
export interface Deur {
  kant: Kant;
  scharnier: DeurScharnier;
  greep?: DeurGreep;
  /** GP4, MD12: de maat van de knop (alleen bij de greep knop); ontbreekt = 10 × 10. */
  knop?: KnopMaat;
  /** MD24, MG24 (bouwplan 0.8.7): een magneet in de aanslag van het deurtje; ontbreekt = geen (MG26). */
  magneet?: ModuleMagneet;
  /** H27.23, DI1, DT3 (bouwplan 0.9, 0.9.2): de eigen dikte van het deurtje; ontbreekt = t (V299: g = de dikte + 1). */
  dikte?: number;
  /** H27.25, VL2 (V330): de klepstop van een valklep onder; ontbreekt = 2 linten, α = 90°; "geen" = zonder. */
  klepstop?: KlepStop | "geen";
  /** H27.25, DH1 (V330): het deurtje ligt in het schot aan de zijde `kant` (niet in een buitenwand). */
  schot?: boolean;
}

/** DT1 (MD10): het deurtje van een cel. */
export const deurIn = (n: Niveau | undefined): Deur | undefined => n?.deur;

/**
 * H29, MD18 (bouwplan 0.8.7): een gevouwen inzet in een cel: één stuk vouwkarton (IZ1). `materiaal` = de naam van een
 * vouwkarton uit de papierbibliotheek (MD21; ontbreekt = de standaard). `hoogte` en `speling` zijn een Parameter:
 * berekend (IZ7, IZ3) en vrij te geven (B15).
 */
export interface Inzet {
  soort: "inzet";
  materiaal?: string;
  hoogte?: Parameter;
  speling?: Parameter;
  uitsnedes: Uitsnede[];
}

/**
 * H27.27, BE1–BE3 (0.9.4, V377): een plateau van grijsbord in een cel: 1, 2 of 3 lagen op steunen rondom. Bed: de
 * onderste laag is vol; door: alle lagen hebben het gat (BE2). `uitsnede` (V380): het gat, met een kopie van het voorwerp
 * (IZ5); x en y het midden, vanaf de hoek linksvoor van het plateau; ontbreekt = geen gat. `speling` (BE3): standaard
 * 1,0 (IZ5), vrij te geven (B15).
 */
export interface Plateau {
  soort: "plateau";
  type: "bed" | "door";
  lagen: 1 | 2 | 3;
  uitsnede?: Uitsnede;
  speling?: Parameter;
}

/** MD7, MD18: de module in een cel. H27.27, BE1 (0.9.4): + het plateau van grijsbord. */
export type Module = LosseBak | Lade | Inzet | Plateau;

/** IZ11, IZ12 (MD18): de inzet in een cel. */
export const inzetIn = (n: Niveau | undefined): Inzet | undefined => (n?.module?.soort === "inzet" ? n.module : undefined);
// BE1, V379: het plateau van grijsbord in de cel (één ding per cel)
export const plateauIn = (n: Niveau | undefined): Plateau | undefined => (n?.module?.soort === "plateau" ? n.module : undefined);

/** De losse bak in een cel (geen lade). */
export const bakIn = (n: Niveau | undefined): LosseBak | undefined => (n?.module?.soort === "bak" ? n.module : undefined);

/** LC1 (MD8): de lade in een cel. */
export const ladeIn = (n: Niveau | undefined): Lade | undefined => (n?.module?.soort === "lade" ? n.module : undefined);

/** H27, MA1 (MD1): het veld `modulair` van een ontwerp. */
export interface Modulair {
  /** MA2; MD23 (bouwplan 0.8.7): "magneet" = de bak in de kast van de Magneetdoos (MG17). 27.31, TO1 (0.9.6): "toren" = de Bakkentoren (H17). LO1 (0.9.6): "ladetoren" = een vast middendeel met twee rompen met lades. ZN1 (0.9.6): "zwenk" = een doos met twee bakken erop die op armen uitzwenken. */
  basis: "bak" | "scharnier" | "magneet" | "toren" | "ladetoren" | "zwenk";
  /** MR15: alleen bij de basis bak. */
  deksel?: boolean;
  /** MA4; 27.31, RP1 (0.9.6): de ruimte van de doos; bij een basis met meer rompen de ruimte van de eerste romp. */
  ruimte: Ruimte;
  /**
   * 27.31, RP1 (0.9.6, V515): de andere rompen, onder hun naam (toren: laag2 … laag12). Ontbreekt het veld of een naam:
   * die romp is een lege ruimte met één vak. De basissen bak, scharnier en magneet hebben precies één romp (geen veld).
   * LO1 (0.9.6): bij de ladetoren is `ruimte` de linker romp en heet de andere `rompRechts`.
   * ZN1 (0.9.6): bij de zwenkniveaus is `ruimte` de doos en heten de bakken `zwenkLinks` en `zwenkRechts`.
   */
  rompen?: Record<string, Romp>;
  /** 27.31, LO1 (0.9.6, V531): het middendeel van de ladetoren: zijn diepte, de lade onderin en de sluiting; ontbreekt = de standaard. */
  ladetoren?: Ladetoren;
  /** 27.31, ZN1–ZN3 (0.9.6, V525–V529): de zwenkniveaus: de hoogte van de bakken en de doorsnee van de splitpen; ontbreekt = de standaard. */
  zwenk?: Zwenk;
  /** H27.25, KT1 (V330, V356): de klepstop van het deksel K3 (basis scharnier of magneet; de voorklep K4 heeft geen lint); ontbreekt = geen. */
  klepstop?: KlepStop;
  /** H27.27, SPI1 (0.9.4, V377, V378): de acrylspiegel van het deksel F (basis bak met deksel) of K3; ontbreekt = geen. */
  acrylspiegel?: Acrylspiegel;
  /** 27.31, SI1 (0.9.6, V536): het gevulde deksel F van de basis bak: de dikte van de vulling (1 tot en met 5); ontbreekt = niet gevuld. */
  vulling?: number;
  /** 27.31, SI2 (0.9.6, V537): de voetjes onder de doos; ontbreekt = geen. */
  voetjes?: Voetjes;
  /**
   * 27.31, RP5 (0.9.6, stap E; V585): alleen in de losse doos van een romp (`losseRomp`, romp-los.ts): de naam van de
   * romp in het geheel ("laag1"). Nooit in een bestand; de kern leest het voor een wand die ontbreekt (V605), de handleiding voor het binnenvel (V590).
   */
  losVan?: string;
  /**
   * LO1, V623 (0.9.6, stap F): alleen in de losse doos van een romp (`losseRomp`): de basis van het geheel. De regels van
   * die basis voor haar rompen (`lusjeTerug`, `wandenDoor` van de tabel BASIS) gelden ook als de romp los gebouwd wordt.
   */
  losUit?: Modulair["basis"]; /** 27.35, MO5 (0.9.12): alleen in het ontwerp gezien vanuit een romp, nooit in een bestand: `wandenDoor` van de tabel BASIS voor deze romp. */ wandenDoor?: true;
}

/**
 * 27.31, RP1 (0.9.6, V515): een romp: een deel van de doos met een eigen ruimte (MA4): een bak van de toren. Wat een romp
 * EIGEN heeft: haar ruimte (de vakindeling en de inhoud per vak, met alles erin). Wat zij DEELT met de doos: de basis en
 * haar invoer (de maten van de toren), de dikten t en p, de pasregels, de instellingen, de sluiting en de bekleding.
 */
export interface Romp {
  ruimte: Ruimte;
}

/**
 * 27.31, LO1 (0.9.6, V531): het middendeel van de ladetoren (geen romp: het heeft geen eigen ruimte). Elk veld is
 * optioneel; een veld dat ontbreekt, is de standaard (G21).
 */
export interface Ladetoren {
  /** LO1: de diepte Dm van het middendeel (karton); ontbreekt = 60. */
  dm?: number;
  /** LO1 (H11.4, H11.5): de lade onderin het middendeel; `hoogte` = de hoogte van het ladevak (ontbreekt = 42, L1); ontbreekt = geen lade. */
  lade?: {
    hoogte?: number;
    /** LO1, GP4 (0.9.6, stap D; V582): de greep van de lade onderin: een lusje (ontbreekt) of een knop (haar front ligt dan terug). */
    greep?: "lusje" | "knop";
  };
  /** LO1 (H13): de sluiting over de naad; ontbreekt = geen. */
  sluiting?: "penLus";
}

/** LO1: de standaard van het middendeel: Dm = 60; de lade onderin: een ladevak van 42 hoog (H18.1, L1). */
export const LADETOREN = { dm: 60, ladevak: 42, dmMin: 30, dmMax: 300 } as const;

/** 27.31, LO1, RP6 (0.9.6): de standaardinvoer van de ladetoren: één romp van binnen 100 × 80 × 132 (het voorbeeld Ladetoren). */
export const LADETOREN_INVOER = { Li: 100, Wi: 80, Hi: 132 } as const;

/** 27.31, ZN1–ZN3 (0.9.6, V525–V529): de zwenkniveaus (de basis zwenk). Elk veld is optioneel; een veld dat ontbreekt, is de standaard (G21). */
export interface Zwenk extends ZwenkVelden {
  /** ZN1: de hoogte hb van de twee bakken (karton: de wand B); ontbreekt = 40. */
  hb?: number;
  /** ZN3: de doorsnee van de splitpen; ontbreekt = 4. */
  splitpen?: number;
}
type ZwenkVelden = import("../../vormen/zwenk/opbouw").ZwenkVelden; // 27.35, GG1, BO1 (0.9.12): de opbouw en de werkwijze

/**
 * ZN1–ZN3 (V525–V529): de vaste maten van de zwenkniveaus. `hb`: de bak 40 hoog; `splitpen`: doorsnee 4; `c`: 1 tussen
 * de bakken; `draai`: het draaipunt 20 onder de rand van de doos en 20 boven de onderkant van de bak; `rand`: elk
 * draaipunt ten minste 12 van een rand; `armBreed` 15, `armLagen` 3 lagen grijsbord, `armSpel` 1 tussen de armen van een
 * paar; `stop`: de bak rust open ten minste ts + 2 op de rand; `gatSpel`: het gat = de splitpen + 0,5; `spreiden`: 6 om
 * de benen te spreiden; `kop`: de kop van de splitpen steekt 1,5 uit.
 */
export const ZWENK = { hb: 40, splitpen: 4, c: 1, draai: 20, rand: 12, armBreed: 15, armLagen: 3, armSpel: 1, stop: 2, gatSpel: 0.5, spreiden: 6, kop: 1.5 } as const;

/**
 * ZN3 (V567, voorlopig): het kader van de doorsnee van de splitpen: `min` 2 tot en met `max` 8; `rand`: naast het gat
 * blijft aan elke kant ten minste 3 karton van de arm (het grootste gat 8,5 in een arm van 15: 3,25 aan elke kant).
 */
export const ZWENK_SPLITPEN = { min: 2, max: 8, rand: 3 } as const;

/** 27.31, RP1 (V515): het teken tussen de naam van een romp en het gewone pad: `laag2~0.0.0`. */
export const ROMP_TEKEN = "~";

/**
 * 27.31, RP1: een pad met de naam van een romp ervoor. "laag2~0.0.0/0.0.0" → de romp laag2 en het pad "0.0.0/0.0.0";
 * "laag2~" → de ruimte van die romp zelf (pad ""). Een pad zonder tilde: de eerste romp (`romp` ontbreekt), zoals altijd.
 * De naam zit aan de eerste stap vast: de diepte (MA8 a) blijft het aantal schuine strepen.
 */
export function splitsRompPad(pad: string): { romp?: string; pad: string } {
  const i = pad.indexOf(ROMP_TEKEN);
  return i < 0 ? { pad } : { romp: pad.slice(0, i), pad: pad.slice(i + 1) };
}

/** 27.31, RP1: het pad van een cel (of, met pad "", van de ruimte) in een romp; zonder romp (de eerste): het pad zelf. */
export const rompPad = (romp: string | undefined, pad: string): string => (romp === undefined ? pad : `${romp}${ROMP_TEKEN}${pad}`);

/** H27, MA8 (MD5): de kaders. */
export const KADERS = {
  /** (a) ten hoogste 3 bakken in elkaar. */
  bakken: 3,
  /** (c) de binnenhoogte van een losse bak. */
  bakhoogte: 15,
  /** (d) ten hoogste 3 niveaus per vak. */
  niveaus: 3,
} as const;

/** H27, MA7: het segment-id van de ruimte van de doos (zoals O1 en O2). */
export const SEGMENT_DOOS = "bak";

/** H27, MA4: de sleutel van een vak. */
export const vakSleutel = (rij: number, vak: number): string => `${rij}.${vak}`;

/** Eén stap van een pad: een cel in een ruimte. */
export interface Stap {
  rij: number;
  vak: number;
  niveau: number;
}

/** H27, MA6: "0.0.1/0.1.0" → de cellen van buiten naar binnen; een pad dat geen pad is: undefined. */
export function leesPad(pad: string): Stap[] | undefined {
  if (pad === "") return undefined;
  const uit: Stap[] = [];
  for (const deel of pad.split("/")) {
    const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(deel);
    if (!m) return undefined;
    uit.push({ rij: Number(m[1]), vak: Number(m[2]), niveau: Number(m[3]) });
  }
  return uit;
}

/** H27, MA6: het pad van een cel. */
export const maakPad = (stappen: Stap[]): string => stappen.map((s) => `${s.rij}.${s.vak}.${s.niveau}`).join("/");

/** Een lege ruimte met één vak. */
export function legeRuimte(vakindeling?: Vakindeling): Ruimte {
  return { vakindeling: vakindeling ?? { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: {} };
}

/** H27, MA1: een ontwerp zonder het veld `modulair` is een bak met één vak. */
export const STANDAARD_MODULAIR: Modulair = { basis: "bak", ruimte: legeRuimte() };

/** H27, MA4, MA5: de niveaus van een vak; een vak zonder inhoud heeft één leeg niveau. */
export function niveausVan(ruimte: Ruimte, rij: number, vak: number): Niveau[] {
  const n = ruimte.inhoud[vakSleutel(rij, vak)];
  return n && n.length > 0 ? n : [{}];
}

const bestaat = (ruimte: Ruimte, rij: number, vak: number) => (ruimte.vakindeling.rijen[rij]?.vakken.length ?? 0) > vak;

export interface Cel {
  /** De ruimte waarin de cel ligt. */
  ruimte: Ruimte;
  /** Het pad van de cel met de bak van die ruimte; "" = de ruimte van de doos. */
  ruimtePad: string;
  stap: Stap;
  niveaus: Niveau[];
  niveau: Niveau;
  /** MA8 (a): het aantal bakken om deze cel (0 = in de doos). */
  bakken: number;
}

/** H27, MA6: de cel op een pad; bestaat het vak, het niveau of een bak onderweg niet: undefined. */
export function celOp(m: Modulair, pad: string): Cel | undefined {
  const stappen = leesPad(pad);
  if (!stappen) return undefined;
  let ruimte = m.ruimte;
  let uit: Cel | undefined;
  for (const [i, stap] of stappen.entries()) {
    if (!bestaat(ruimte, stap.rij, stap.vak)) return undefined;
    const niveaus = niveausVan(ruimte, stap.rij, stap.vak);
    const niveau = niveaus[stap.niveau];
    if (!niveau) return undefined;
    uit = { ruimte, ruimtePad: maakPad(stappen.slice(0, i)), stap, niveaus, niveau, bakken: i };
    if (i < stappen.length - 1) {
      // MD13, DR10: een cel met een eigen ruimte heeft zelf geen module; anders de ruimte van de losse bak
      const binnen = ruimteIn(niveau);
      if (!binnen) return undefined;
      ruimte = binnen;
    }
  }
  return uit;
}

/** MA6, MD13 (bouwplan 0.8.6): de ruimte ín een cel: haar eigen ruimte (MR27), of de ruimte van haar losse bak of lade. */
// LR3, MA7 (0.9.5): ook de eigen ruimte van een lade (LR1)
export const ruimteIn = (n: Niveau): Ruimte | undefined => n.ruimte ?? bakIn(n)?.ruimte ?? ladeIn(n)?.ruimte;

/** De ruimte op een pad: "" = de doos; anders de eigen ruimte van die cel (MD13) of de ruimte van de bak erin. */
export function ruimteOp(m: Modulair, ruimtePad: string): Ruimte | undefined {
  if (ruimtePad === "") return m.ruimte;
  const n = celOp(m, ruimtePad)?.niveau;
  return n ? ruimteIn(n) : undefined;
}

/** Een nieuwe boom met een andere ruimte op `ruimtePad` ("" = de doos). Het origineel blijft gelijk. */
export function wijzigRuimte(m: Modulair, ruimtePad: string, f: (r: Ruimte) => Ruimte): Modulair {
  const stappen = ruimtePad === "" ? [] : leesPad(ruimtePad);
  if (!stappen) return m;
  const in_ = (ruimte: Ruimte, rest: Stap[]): Ruimte => {
    const [stap, ...verder] = rest;
    if (!stap) return f(ruimte);
    const sleutel = vakSleutel(stap.rij, stap.vak);
    const niveaus = niveausVan(ruimte, stap.rij, stap.vak);
    const cel = niveaus[stap.niveau];
    // MD13: de eigen ruimte van de cel; anders de ruimte van de bak
    if (cel?.ruimte) return { ...ruimte, inhoud: { ...ruimte.inhoud, [sleutel]: niveaus.map((n, i) => (i === stap.niveau ? { ...n, ruimte: in_(cel.ruimte!, verder) } : n)) } };
    const bak = bakIn(cel);
    // LR3 (0.9.5): de ruimte van een lade (LR1); een lade zonder ruimte: niets verandert
    const lade = ladeIn(cel);
    if (!bak && !lade?.ruimte) return ruimte;
    const module = bak ? { ...bak, ruimte: in_(bak.ruimte, verder) } : { ...lade!, ruimte: in_(lade!.ruimte!, verder) };
    return { ...ruimte, inhoud: { ...ruimte.inhoud, [sleutel]: niveaus.map((n, i) => (i === stap.niveau ? { ...n, module } : n)) } };
  };
  return { ...m, ruimte: in_(m.ruimte, stappen) };
}

/** Een nieuwe boom met andere niveaus in het vak van de cel op `pad`. */
export function wijzigNiveaus(m: Modulair, pad: string, f: (niveaus: Niveau[], niveau: number) => Niveau[]): Modulair {
  const cel = celOp(m, pad);
  if (!cel) return m;
  const sleutel = vakSleutel(cel.stap.rij, cel.stap.vak);
  return wijzigRuimte(m, cel.ruimtePad, (r) => {
    const nieuw = f(niveausVan(r, cel.stap.rij, cel.stap.vak), cel.stap.niveau);
    const inhoud = { ...r.inhoud };
    // een vak met één leeg niveau heeft geen regel in de inhoud
    if (nieuw.length === 1 && Object.keys(nieuw[0]!).length === 0) delete inhoud[sleutel];
    else inhoud[sleutel] = nieuw;
    return { ...r, inhoud };
  });
}

export interface RuimteInBoom {
  /** "" = de doos; anders het pad van de cel met de bak. */
  pad: string;
  /** MA7: "bak" voor de doos; het pad van de cel voor een losse bak. */
  segment: string;
  ruimte: Ruimte;
  /** Het aantal bakken om deze ruimte heen, de bak van de ruimte zelf meegeteld (0 = de doos). */
  diepte: number;
  bak?: LosseBak;
  /** MD13: de eigen ruimte van een cel (geen bak); zij telt als één laag in MA8 (a). */
  cel?: true;
  /** LR1, LR3 (0.9.5): de ruimte van een lade; B3: zij telt als één laag in MA8 (a), zoals een bak. */
  lade?: Lade;
}

/** H27, MA7: alle ruimtes van de boom, de doos eerst, daarna per vak en per niveau (van onder naar boven). */
export function alleRuimtes(m: Modulair): RuimteInBoom[] {
  const uit: RuimteInBoom[] = [{ pad: "", segment: SEGMENT_DOOS, ruimte: m.ruimte, diepte: 0 }];
  const loop = (ruimte: Ruimte, voor: Stap[]) => {
    ruimte.vakindeling.rijen.forEach((rij, ri) =>
      rij.vakken.forEach((_v, vi) =>
        niveausVan(ruimte, ri, vi).forEach((n, ni) => {
          const binnen = ruimteIn(n);
          if (!binnen) return;
          const stappen = [...voor, { rij: ri, vak: vi, niveau: ni }];
          const pad = maakPad(stappen);
          // MD13, MA7: de eigen ruimte van een cel is een segment met het pad van de cel als id
          uit.push({ pad, segment: pad, ruimte: binnen, diepte: stappen.length, ...(n.ruimte ? { cel: true as const } : bakIn(n) ? { bak: bakIn(n)! } : { lade: ladeIn(n)! }) });
          loop(binnen, stappen);
        }),
      ),
    );
  };
  loop(m.ruimte, []);
  return uit;
}

/** Alle losse bakken van de boom met het pad van hun cel. */
export function alleBakken(m: Modulair): { pad: string; bak: LosseBak; diepte: number }[] {
  return alleRuimtes(m).flatMap((x) => (x.bak ? [{ pad: x.pad, bak: x.bak, diepte: x.diepte }] : []));
}

/** Heeft een vak iets wat verloren kan gaan: meer dan één niveau of een module? */
const heeftInhoud = (niveaus: Niveau[] | undefined) => !!niveaus && (niveaus.length > 1 || niveaus.some((n) => n.module || n.ruimte || n.dek));

/** H27, MA4: de vakken ("rij.vak") met inhoud die niet meer in de vakindeling bestaan. */
export function zonderVak(ruimte: Ruimte): string[] {
  return Object.keys(ruimte.inhoud)
    .filter((k) => {
      const [rij, vak] = k.split(".").map(Number);
      return !bestaat(ruimte, rij!, vak!) && heeftInhoud(ruimte.inhoud[k]);
    })
    .sort();
}

/**
 * H27, MA4 (MD2, MT4): de vakindeling verandert; de inhoud verhuist mee met zijn vak. `op` is de bewerking van H12.3
 * (zonder `op`: een hele nieuwe indeling; elk vak houdt zijn plaats "rij.vak"). Een vak dat verdwijnt met inhoud erin,
 * blijft bewaard onder zijn sleutel en staat in `zonderVak`: de app meldt het (MR22) en bouwt het niet. Komt het vak
 * terug, dan staat de inhoud er weer in. 27.35, MO3: het handvat blijft zolang er een doorlopend schot is (is het zijne er niet meer: het laatste). Bij "rij weg" schuiven de rijen erna op; de rij die verdwijnt, komt achteraan.
 */
export function herindeel(ruimte: Ruimte, nieuw: Vakindeling, op?: Bewerking): { ruimte: Ruimte; zonderVak: string[] } {
  let inhoud: Record<string, Niveau[]> = {};
  if (op?.soort === "rij-weg" && ruimte.vakindeling.rijen.length > 1 && op.rij < ruimte.vakindeling.rijen.length) {
    const laatste = ruimte.vakindeling.rijen.length - 1;
    for (const [k, v] of Object.entries(ruimte.inhoud)) {
      const [rij, vak] = k.split(".").map(Number) as [number, number];
      const naar = rij === op.rij ? laatste : rij > op.rij && rij <= laatste ? rij - 1 : rij;
      inhoud[vakSleutel(naar, vak)] = v;
    }
  } else inhoud = { ...ruimte.inhoud };
  // een leeg vak buiten de indeling heeft geen regel nodig
  const uit: Ruimte = { vakindeling: nieuw, inhoud: {}, ...(ruimte.handvat && nieuw.methode === "doorlopend" && nieuw.rijen.length > 1 ? { handvat: { ...ruimte.handvat, schot: Math.min(ruimte.handvat.schot, nieuw.rijen.length - 2) } } : {}) };
  for (const [k, v] of Object.entries(inhoud)) {
    const [rij, vak] = k.split(".").map(Number) as [number, number];
    if (bestaat(uit, rij, vak) || heeftInhoud(v)) uit.inhoud[k] = v;
  }
  return { ruimte: uit, zonderVak: zonderVak(uit) };
}

/** H27.23, DI5, V301 (bouwplan 0.9, 0.9.2): de toegestane eigen dikten: 1 tot en met 4, in stappen van 0,5. */
export const DIKTEN: readonly number[] = [1, 1.5, 2, 2.5, 3, 3.5, 4];

/** H27.23, DI1: de dikte van een deel met een optioneel veld: het veld, of t van het ontwerp. */
export const dikteVan = (veld: number | undefined, t: number): number => veld ?? t;

/**
 * H27.23, DI6 (bouwplan 0.9, 0.9.2): een dikte gelijk aan t is hetzelfde als geen veld. De boom zonder die velden, zodat
 * de uitvoer letter voor letter gelijk is. Een boom zonder eigen dikte komt ongewijzigd terug (dezelfde objecten).
 * `weg` kiest welke velden weggaan (standaard: die gelijk aan t; V303: ook de dragers die dikker zijn dan t).
 */
export function zonderDikteT(r: Ruimte, t: number, weg: (veld: string, waarde: unknown) => boolean = (_v, w) => w === t): Ruimte {
  let anders = false;
  const zonder = <T extends object>(x: T, velden: string[]): T => {
    const weg1 = velden.filter((v) => weg(v, (x as Record<string, unknown>)[v]));
    if (!weg1.length) return x;
    anders = true;
    const y = { ...x } as Record<string, unknown>;
    for (const v of weg1) delete y[v];
    return y as T;
  };
  const inhoud = Object.fromEntries(
    Object.entries(r.inhoud).map(([k, niveaus]) => [
      k,
      niveaus.map((n0) => {
        let n = zonder(n0, ["dragerDikte"]);
        if (n.dek) {
          const dek = zonder(n.dek, ["dikte", "dragerDikte"]);
          if (dek !== n.dek) n = { ...n, dek };
        }
        if (n.deur) {
          const deur = zonder(n.deur, ["dikte"]);
          if (deur !== n.deur) n = { ...n, deur };
        }
        if (n.module && n.module.soort !== "inzet") {
          let module = zonder(n.module, ["dikte"]);
          if (module.soort === "bak") {
            const ruimte = zonderDikteT(module.ruimte, t, weg);
            if (ruimte !== module.ruimte) module = { ...module, ruimte };
          }
          // LR1 (0.9.5): ook de ruimte van een lade; de dikte van de frontplaat blijft (FP1: de standaard is 3, niet t)
          if (module.soort === "lade" && module.ruimte) {
            const ruimte = zonderDikteT(module.ruimte, t, weg);
            if (ruimte !== module.ruimte) module = { ...module, ruimte };
          }
          if (module !== n.module) {
            anders = true;
            n = { ...n, module };
          }
        }
        if (n.ruimte) {
          const ruimte = zonderDikteT(n.ruimte, t, weg);
          if (ruimte !== n.ruimte) {
            anders = true;
            n = { ...n, ruimte };
          }
        }
        return n;
      }),
    ]),
  );
  return anders ? { ...r, inhoud } : r;
}

/**
 * LO1, V629 (0.9.6; antwoord 4a bij STOP 2, O-096-54): een klep (het scharnier niet aan de voorkant) of een los dekseltje
 * boven een lade als hele voorkant van een romp van de ladetoren loopt door tot de voorrand, zoals het vaste dek van V623
 * (10): dicht is er van boven dan 0,9 karton tot karton in plaats van t + 1,5 per romp (klep t + 1,6). Alleen met de knop
 * van GP2 op de bovenkant: het lipje van linnen om de voorrand (ongeveer 0,8 dik) past niet in de naad van 0 tot 0,4.
 * Een schuifdeksel niet: vóór zijn plaat staat de strook WB van de voorwand (de rand waar het deksel onder schuift).
 */
export const dekLooptDoor = (n: Niveau): boolean => (n.dek?.soort === "los" || (n.dek?.soort === "klep" && (n.dek.kant ?? "achter") !== "voor")) && n.dek.greep === "knop";
