// H27, MR22 (bouwplan 0.8.5 MK4, MU2–MU4, MT3): `pasToe(ontwerp, gereedschap, pad)` is een zuivere functie. Uitkomst: het
// nieuwe ontwerp, of een weigering met een reden en een remedie als tekstsleutels (AR10). Geen stille correctie: een
// gereedschap dat een kader van MA8 zou breken, verandert niets. Geen DOM.
import { volOnderDek } from "./dek-onder-dek";
import { reeksenBovenNiveau } from "./reeks-onder";
import { bewerk, type Bewerking } from "../bouwstenen/vakindeling";
import { EEN_VAK } from "../templates/lades";
import { dikten } from "../templates/gemeen";
import type { Ontwerp, Parameter, Vak, Vakindeling } from "../ontwerp";
import type { Uitsnede } from "../bouwstenen/inzet";
import type { Voorwerp } from "../bouwstenen/uitsnede";
import { plateauPlaat, plateauUitsnede } from "./module/plateau";
import { alleRuimtes, BAK_GREPEN, bakGreep, bakIn, celOp, deurIn, DIKTEN, inzetIn, plateauIn, herindeel, KADERS, DEK_GREPEN, dekGrepen, FRONTPLAAT_DIKTE, LADE_GREPEN, LADE_KANTEN, ladeIn, leesPad, legeRuimte, maakPad, niveausVan, ruimteIn, ruimteOp, STANDAARD_MODULAIR, wijzigNiveaus, wijzigRuimte, type Lade, type BakGreep, type Dek, type DekGreep, type Deur, type DeurGreep, type DeurScharnier, type KlepStop, type DragerSoort, type DragerZijden, type Inzet, type Kant, type KnopMaat, type LadeGreep, type LosseBak, type ModuleMagneet, type Modulair, type Niveau, type Ruimte, type VrijGat, type Acrylspiegel, type DekVenster, type Plateau } from "./boom";
import { alleRuimteMaten, buitenwanden, cellenVan, doosMaten, ladeKetting, telNiveaus, vakInDoos, type CelMaten, type RuimteMaten } from "./cellen";
import { LUS } from "./module/gedeeld";
import { HALVE_MAAN } from "../bouwstenen/uitsparing";
import { celHaaks, MAGNEET_CEL, vrijeZijde } from "./module/klep";
import { BASIS, ietsBoven } from "./basis";
import { inRomp, meerRompen, uitRompOntwerp, type InRomp } from "./rompen";
import { isZwenk, metZwenk, splitpenPast, zwenkFouten, zwenkfoutSleutel, type ZwenkWijziging } from "./zwenk";
import { splitsRompPad, VULLING, ZWENK, ZWENK_SPLITPEN, type Etiketvak, type Voetjes } from "./boom";
import { basisWissel } from "./basis-wissel";
import { torenFouten, torenKaderRemedie } from "./toren";
import { isLadetoren, ladetorenFouten, metLadetoren, type LadetorenWijziging } from "./ladetoren";
import { MAGNEET_STANDAARD } from "../bouwstenen/magneet";
import { berekenTemplate } from "../templates";
import type { TemplateMelding } from "../templates/type";
import { VENSTER, vensterFout, vensterMinimum, vensterStandaard } from "./module/venster";
import { vangerPast } from "./module/vanger";
import { kaderFouten, kaderSleutel, type Kadercode } from "./kaders";
import { KLEPSTOP } from "../bouwstenen/lint";
import type { UitsnedeVorm, Vorm } from "../bouwstenen/vorm";
import { basisSpiegelPlaat, RONDOM, spiegelPlan, spiegelSoort } from "./module/acrylspiegel";
import { dekGreep } from "./grepen";
import { doosVraag } from "./voorwerp-maat";
import { heeftSier, sierFouten, sierfoutSleutel } from "./sier";

/** MU1–MU3, MU6, MU7: de gereedschappen en de keuzes van de optiezone en van Eigenschappen. */
export type Gereedschap =
  /** MU2: een nieuw niveau boven op het vak van de cel, met steunen aan de korte zijden. */
  | { soort: "niveau" }
  /** MU3: een losse bak in de cel. */
  | { soort: "bak"; schuif?: boolean }
  /** Gum (E): eerst de bak uit de cel; een lege cel op het bovenste niveau: het niveau. */
  | { soort: "gum" }
  /** Vakken (W) op een ruimte: `pad` = "" (de doos) of het pad van de cel met de bak. */
  | { soort: "vakken"; bewerking: Bewerking }
  | { soort: "indeling"; vakindeling: Vakindeling }
  /** MR13: de drager van het niveau van de cel; MD17, DR7 (bouwplan 0.8.6): "geen" alleen bij de soort vakken. */
  | { soort: "drager"; drager: DragerZijden }
  /** DR1, MU29 (bouwplan 0.8.6, K2): de soort van de drager van het niveau van de cel: steun, richel of vakken. */
  | { soort: "dragerSoort"; dragerSoort: DragerSoort }
  /** MD7, MD9, MD16 (bouwplan 0.8.6): het dek op de cel: een tussenbodem of (bovenste niveau) een dek; null = weg. */
  | { soort: "dek"; dek: Dek | null }
  /** ME1, ME2: de hoogte van het niveau van de cel vastzetten; null = vrijgeven (berekend). */
  | { soort: "hoogte"; waarde: number | null }
  /** MR19, MR20, MS4: de losse bak in de cel. */
  | { soort: "schuif"; aan: boolean }
  | { soort: "lussen"; aan: boolean }
  | { soort: "speling"; waarde: number | null }
  /** LC1, MR26, MD16 (bouwplan 0.8.6): een lade in de cel; zonder kant: de volgende buitenwand (voor, rechts, achter, links). */
  /**
   * LO3, V546 (0.9.6): met `boven` op een lade van de doos: een lade aan dezelfde kant op het niveau boven de reeks; is
   * dat niveau er niet, dan komt het erbij (het niveau en de lade in één stap).
   */
  | { soort: "lade"; kant?: Kant; boven?: true }
  /**
   * DT1, MU18, MD16 (bouwplan 0.8.6): een deurtje in de cel; zonder kant: de volgende buitenwand (voor, rechts, achter,
   * links). Alleen `scharnier`: de scharnierzijde van het deurtje dat er al staat (een klik op zijn verticale rand).
   */
  | { soort: "deur"; kant?: Kant; scharnier?: DeurScharnier; schot?: boolean }
  /**
   * H27.25, KT1, VL2 (bouwplan 0.9, 0.9.3): de klepstop van de klep of de valklep in de cel, of (pad "") van het deksel
   * van de scharnierdoos of de voorklep van de magneetdoos. null = uit; {} = aan met de standaard (KT1: α 100°, de linten
   * afgeleid; VL2: 2 linten, α 90°).
   */
  | { soort: "klepstop"; klepstop: KlepStop | null }
  /** H27.25, LW1 (bouwplan 0.9, 0.9.3): het doorlopende schot `wand` (0 = tussen rij 1 en 2) van de ruimte op `pad` los of vast. */
  | { soort: "losseWand"; wand: number; aan: boolean }
  /**
   * MU41, MD24 (bouwplan 0.8.7): de magneet op de module in de cel (de ladevanger, MG22). Zonder velden: aan (de
   * standaard, MG26) of uit. `paar` en `vorm`/maat: de magneet wijzigen (en aanzetten); `plaats`: vastzetten (MG12), null
   * = Automatisch.
   */
  /** MD26, VN1, MU42 (bouwplan 0.8.7): het venster in een dek: aan/uit (een klik), de folie, de maat. */
  /** H27.27, VV6 (0.9.4): de maat met een vorm (VV1): x en y blijven de hoek van de omvattende rechthoek (V189). */
  | { soort: "venster"; aan?: boolean; folie?: boolean; maat?: { x: number; y: number; l: number; b: number; vorm?: UitsnedeVorm; straal?: number; punten?: [number, number][]; bron?: "svg" }; standaard?: boolean }
  /**
   * H27.27, SPI1–SPI3 (0.9.4): de acrylspiegel van de klep of het dekseltje in de cel, of (pad "") van het deksel F of K3.
   * Zonder velden: aan (de standaard: de plaat − 20 rondom, 1 dik) of uit; `vorm` (VV1, x en y het midden) en `dikte`
   * (null = 1) wijzigen haar; `standaard`: terug naar de standaardvorm.
   */
  | { soort: "acrylspiegel"; aan?: boolean; vorm?: Vorm; dikte?: number | null; standaard?: boolean }
  /**
   * FP1, V449 (bouwplan 0.9, 0.9.5): de frontplaat van de lade in de cel. Zonder velden: aan (standaard 3 dik) of uit;
   * `aan` zet haar aan of uit; `dikte` (27.23: 1 tot en met 4 in stappen van 0,5; null of 3 = de standaard) zet haar aan
   * met die dikte. Een keuze van de groep Lade (zoals de acrylspiegel), geen gereedschap van het venster (MU14).
   */
  | { soort: "frontplaat"; aan?: boolean; dikte?: number | null }
  | { soort: "magneet"; paar?: "magneet" | "staal"; magneet?: ModuleMagneet["magneet"]; plaats?: { x: number; y: number }[] | null }
  /** GP1, GP5 (bouwplan 0.8.6): de greep van de module in de cel; zonder greep: de volgende in de lijst van GP1. */
  /**
   * GP5 (0.9.6, stap D; V578, O-096-8): `doel`: het deel van de cel waarop de greep werkt (de lade of de losse bak, het
   * deurtje, het dek), zoals het gereedschap Dikte. Zonder doel: het eerste deel van de cel (lade, deurtje, dek, losse
   * bak), zoals altijd.
   */
  | { soort: "greep"; greep?: string; doel?: GreepDoel }
  /** GP4, MU21 (bouwplan 0.8.6): de maat van de knop van de lade of het dek in de cel; null = vrijgeven (berekend). */
  /** GP5 (0.9.6, V578): `doel`: de knop van dat deel; zonder doel: de eerste knop van de cel (lade, deurtje, dek). */
  | { soort: "knop"; doorsnee?: number | null; hoogte?: number | null; doel?: GreepDoel }
  /** MS5, MS7, MU21 (bouwplan 0.8.6): de speling per zijde van het dek op de cel; null = vrijgeven (de pasregel). */
  | { soort: "dekSpeling"; waarde: number | null }
  /**
   * H27.23, DI1, DI5 (bouwplan 0.9, 0.9.2): de eigen dikte van de module (losse bak of lade), de drager van het niveau,
   * het dek, zijn deksteunen (en scharniersteun) of het deurtje in de cel; null = "Zoals het ontwerp" (het veld weg).
   */
  | { soort: "dikte"; doel: DikteDoel; waarde: number | null }
  /** GP3, V86 (bouwplan 0.8.6, stap K): de straal van de halve maan of de duimuitsparing in de cel; null = 10 (V25). */
  /**
   * GP5 (0.9.7, stap D; V834, O-096-20): `doel`, zoals bij `greep`: de uitsparing van de module (de lade of de losse bak)
   * of van het dek (het schuifdeksel). Zonder doel: de eerste uitsparing in de volgorde lade, losse bak, dek, zoals altijd.
   */
  | { soort: "straal"; waarde: number | null; doel?: GreepDoel }
  /** IZ11, IZ12, MU34 (bouwplan 0.8.7): een gevouwen inzet zonder uitsnede in de cel. */
  | { soort: "inzet" }
  /**
   * H27.27, BE1–BE3, V380 (0.9.4): een plateau van grijsbord in de cel (standaard bed, 3 lagen), of het plateau in de cel
   * bijwerken. `voorwerp`: het gat midden in de plaat (IZ5, een kopie van de maten); null = geen gat. `speling` (BE3,
   * B15): null = vrijgeven (1,0 of die van de uitsnede).
   */
  | { soort: "plateau"; type?: Plateau["type"]; lagen?: Plateau["lagen"]; voorwerp?: Voorwerp | null; speling?: number | null }
  /** IZ3, IZ7, MD18, MU35: de speling of de hoogte van de inzet in de cel vastzetten; null = vrijgeven (berekend). */
  | { soort: "inzetMaat"; maat: "hoogte" | "speling"; waarde: number | null }
  /** MD19, MU36: de uitsnedes van de inzet in de cel (de uitsnede-editor bewaart ze in één keer). */
  | { soort: "uitsnedes"; uitsnedes: Uitsnede[] }
  /** MD21, MU35: het vouwkarton van de inzet (de naam uit de papierbibliotheek); null = de standaard. */
  | { soort: "inzetMateriaal"; materiaal: string | null }
  /**
   * H27.27, VV5 (0.9.4): een vrij gat in een wand of een schot van de cel. Zonder `index`: een gat erbij (of, met null,
   * alle gaten weg); met `index`: dat gat vervangen (of, met null, weghalen). Een gat dat een kader breekt (gatRand,
   * gatKlein, gatDeur, gatVorm, gatPlaats, gatSluiting), komt niet in het ontwerp (MR22).
   */
  | { soort: "gat"; gat: VrijGat | null; index?: number }
  /**
   * H27.27, VM1, V389 (0.9.4): het voorwerp van het vak van de cel (een kopie uit de voorwerpenlijst, IZ5) en de keuze
   * "maat van het voorwerp". `voorwerp` null: het voorwerp weg (en de keuze); `maat`: aan of uit.
   */
  | { soort: "voorwerp"; voorwerp?: Voorwerp | null; maat?: boolean }
  /** MR15, MA2: de basisdoos. */
  | { soort: "deksel"; aan: boolean }
  | { soort: "basis"; basis: Modulair["basis"] }
  /**
   * 27.31, LO1 (0.9.6, V531): het middendeel van de ladetoren (pad ""): de diepte Dm, de lade onderin (`hoogte` = de
   * hoogte van het ladevak) en de sluiting over de naad. null = terug naar de standaard (Dm 60, geen lade, geen sluiting).
   */
  | ({ soort: "ladetoren" } & LadetorenWijziging)
  /**
   * 27.31, ZN1, ZN3 (0.9.6, V525, V529): de zwenkniveaus (pad ""): de hoogte hb van de bakken en de doorsnee van de
   * splitpen. null = terug naar de standaard (hb 40, splitpen 4).
   */
  | ({ soort: "zwenk" } & ZwenkWijziging)
  /**
   * 27.31, SI1 (0.9.6, V536): de vulling van de klep of het dekseltje in de cel, of (pad "") van het deksel F van de basis
   * bak. Zonder velden: aan (standaard 3 dik) of uit; `aan` zet haar aan of uit; `dikte` (1 tot en met 5; null = 3) zet
   * haar aan met die dikte.
   */
  | { soort: "vulling"; aan?: boolean; dikte?: number | null }
  /** 27.31, SI2 (0.9.6, V537): de voetjes onder de doos (pad ""): blokjes of gekocht (met doorsnee en hoogte); null = geen. */
  | { soort: "voetjes"; voetjes: Voetjes | null }
  /**
   * 27.31, SI3 (0.9.6, V538): het etiketvak. Met `kant`: op die wand van het vak van de cel; zonder `kant`: op de
   * frontplaat van de lade in de cel. Zonder andere velden: aan (venster 40 × 15, rand 15, de plaats afgeleid) of uit;
   * `aan` zet het aan of uit; `venster`, `rand` en `plaats` wijzigen het (en zetten het aan); null = terug naar de standaard.
   */
  | { soort: "etiketvak"; kant?: Kant; aan?: boolean; venster?: { b: number; h: number } | null; rand?: number | null; plaats?: { x: number; y: number } | null };

/** H27.23, DI5: waar het gereedschap Dikte op werkt (zie `dikteDoel` in bediening.ts). */
export type DikteDoel = "module" | "drager" | "dek" | "dekDrager" | "deur";

/**
 * GP5 (0.9.6, stap D; V578): waar het gereedschap Greep en het gereedschap Knop op werken: de module (de lade of de losse
 * bak), het deurtje of het dek (een klep, een dekseltje of een schuifdeksel). Zie `greepDoelen` in bediening.ts.
 */
export type GreepDoel = "module" | "deur" | "dek";

/** MR22: een weigering: de sleutels van de reden en de remedie (nl.json en en.json), met hun waarden. */
export interface Weigering {
  reden: string;
  remedie: string;
  waarden?: Record<string, string | number>;
}

/**
 * 0.9.4, stap D: een kopie van gegevens uit een gereedschap (een voorwerp, een gat, een vorm). Niet `structuredClone`: de
 * bediening geeft soms delen van het reactieve ontwerp van de UI mee (een proxy), en die kan structuredClone niet kopiëren.
 */
const kopie = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

const weiger = (code: string, waarden?: Weigering["waarden"]): Weigering => ({ reden: `weiger.${code}.reden`, remedie: `weiger.${code}.remedie`, ...(waarden ? { waarden } : {}) });

export const isWeigering = (x: object): x is Weigering => "reden" in x && "remedie" in x;

/**
 * MU40 (bouwplan 0.8.7): de weigering van een keuze van de basisdoos (de chip is grijs met de reden), of undefined als
 * de keuze kan. Dezelfde weg als het gereedschap Basis (MK4: één motor).
 */
export function basisWeigering(o: Ontwerp, basis: Modulair["basis"]): Weigering | undefined {
  const x = pasToe(o, { soort: "basis", basis }, "");
  return isWeigering(x) ? x : undefined;
}

const vast = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });

/** Een andere bak in de cel op `pad`. */
function wijzigBak(m: Modulair, pad: string, f: (bak: LosseBak) => LosseBak): Modulair {
  return wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => { const b = bakIn(n); return j === i && b ? { ...n, module: f(b) } : n; }));
}

/** De kaders die een weigering geven, met hun tekst (MA8, MR18). */
const KADER_WEIGERING: Record<Kadercode, string> = { gatRand: "gatRand", gatKlein: "gatKlein", gatDeur: "gatDeur", gatVorm: "gatVorm", gatPlaats: "gatPlaats", gatSluiting: "gatSluiting", spiegelRand: "spiegelRand", spiegelDek: "spiegelDek", spiegelVenster: "spiegelVenster", spiegelKnop: "spiegelKnop", plateauCel: "plateauCel", plateauHoog: "plateauHoog", plateauLagen: "plateauLagen", plateauGat: "plateauGat", klepstopHoek: "klepstopHoek", valsNiveau: "valsNiveau", schuifKant: "schuifKant", valklepSchot: "valklepSchot", deurSchotKruis: "deurSchotKruis", deurSchotCel: "deurSchotCel", deurLosseWand: "deurLosseWand", losseWandKruis: "losseWandKruis", losseWandSchot: "losseWandSchot", losseWandDrager: "losseWandDrager", bakken: "bakken", vak: "vak", bakhoogte: "bakhoogte", niveaus: "niveaus", niveauhoogte: "niveauhoogte", vast: "niveauhoogte", richel: "richel", lussen: "lussen", lade: "lade", ladeDeksel: "ladeDeksel", klep: "klep", openingLaag: "openingLaag", openingSmal: "openingSmal", deurDeksel: "deurDeksel", straal: "straalPast", duimSamen: "duimSamen", inzetPlateau: "inzetPlateau", inzetLaag: "inzetLaag", inzetHoog: "inzetHoog", inzetVoorwerp: "inzetVoorwerp", inzetRand: "inzetRand", inzetOverlap: "inzetOverlap", inzetAfstand: "inzetAfstand", inzetStraal: "inzetStraal", inzetVel: "inzetVel", inzetLooprichting: "inzetLooprichting", inzetSmal: "inzetSmal" };

/** MR15; ZN1, TO1, LO1 (V569, voorlopig): de weigering van het gereedschap Deksel per soort deksel van de basis (de tabel BASIS). */
const DEKSEL_WEIGERING = { vast: "deksel", bakken: "zwenkDeksel", toren: "torenDeksel", geen: "ladetorenDeksel" } as const;

/**
 * RP6 (V521; V569, voorlopig), MK4: wat de app MELDT bij een gereedschap dat doorgaat. `pasToe` geeft alleen het nieuwe
 * ontwerp; de melding `basisMaat` ("deze maten kregen hun standaard") hoort bij het wisselen zelf en is na het wisselen
 * niet meer uit het ontwerp af te leiden. De bediening roept dit naast `pasToe` aan, met hetzelfde gereedschap. Een
 * weigering, een ander gereedschap of een wissel zonder nieuwe maten: geen melding.
 */
export function pasToeMeldingen(o: Ontwerp, g: Gereedschap, pad: string): TemplateMelding[] {
  if (g.soort !== "basis") return sierWeg(o, g, pad);
  if (isWeigering(pasToe(o, g, pad))) return [];
  if (!(meerRompen(o) || BASIS[g.basis].rompen !== "een")) return [];
  const uit = basisWissel(o, g.basis);
  return "weigering" in uit ? [] : uit.meldingen;
}

/**
 * 27.31, SI1, SI3 (0.9.6, stap D; V559, V578): een sierkeuze die met een ander gereedschap mee weggaat, wordt gemeld
 * (niets verandert stil): het etiketvak van een lade als haar frontplaat weggaat (`etiketWeg`), en de vulling van een dek
 * dat een schuifdeksel, een dicht dek of een valse bodem wordt (`vullingWeg`). De lade of het dek zelf weg (de gum): geen
 * melding. Een ontwerp zonder die sierkeuze in de cel: niets, en geen tweede berekening.
 */
function sierWeg(o: Ontwerp, g: Gereedschap, pad: string): TemplateMelding[] {
  if ((g.soort !== "frontplaat" && g.soort !== "dek") || pad === "") return [];
  const niveauOp = (x: Ontwerp): Niveau | undefined => {
    const z = meerRompen(x) ? inRomp(x, pad) : { ontwerp: x, pad };
    return z ? celOp(z.ontwerp.modulair ?? STANDAARD_MODULAIR, z.pad)?.niveau : undefined;
  };
  const voor = niveauOp(o);
  const etiket = g.soort === "frontplaat" && ladeIn(voor)?.etiketvak !== undefined;
  const vulling = g.soort === "dek" && voor?.dek?.vulling !== undefined;
  if (!etiket && !vulling) return [];
  const na = pasToe(o, g, pad);
  if (isWeigering(na)) return [];
  const nu = niveauOp(na);
  const lade = ladeIn(nu);
  if (etiket && lade && lade.etiketvak === undefined) return [{ code: "etiketWeg", waarden: { pad } }];
  if (vulling && nu?.dek && nu.dek.vulling === undefined) return [{ code: "vullingWeg", waarden: { pad } }];
  return [];
}

/**
 * H27, MR22, MK4: past een gereedschap toe op de cel (of de ruimte) op `pad`. Geeft het nieuwe ontwerp terug; het
 * origineel blijft gelijk. Kan het niet, dan een weigering met reden en remedie; het ontwerp verandert dan niet.
 */
export function pasToe(o: Ontwerp, g: Gereedschap, pad: string): Ontwerp | Weigering {
  const uit = pasToeZonderSier(o, g, pad);
  if (isWeigering(uit)) return uit;
  return sierWeigering(o, uit, g) ?? uit;
}

/**
 * 27.31, SI1–SI3 (0.9.6, V536–V538; MR22): de regels van de sierkeuzes gelden na elk gereedschap: een NIEUWE fout
 * (`sierFouten`: een knop of een venster in een gevuld dek, een vulling op een dek dat niet gevuld kan worden, voetjes
 * onder de toren of de ladetoren, een etiketvak dat niet past, bedekt is of op een front zonder frontplaat ligt) is een
 * weigering; wat al in het ontwerp zat, houdt niets tegen. Het wisselen van de basis gaat door (RP6, MR22): het bouwen
 * meldt dan wat niet meer kan. `voetjesKlein` hangt van de onderkant af en komt uit het bouwen. Een ontwerp zonder
 * sierkeuze: niets (G22).
 */
function sierWeigering(o: Ontwerp, nieuw: Ontwerp, g: Gereedschap): Weigering | undefined {
  if (g.soort === "basis" || !heeftSier(nieuw)) return undefined;
  const oud = new Set(sierFouten(o).map(sierfoutSleutel));
  const fout = sierFouten(nieuw).find((f) => !oud.has(sierfoutSleutel(f)));
  // SI3 (0.9.6, stap D; V580): een ANDER gereedschap (een gat, een lade, geen frontplaat meer) dat een etiketvak dat er
  // al is in de weg zit: de reden noemt dat etiketvak ("Kies een kleiner etiketvak of een andere wand" hoort bij het
  // plaatsen van het etiketvak zelf, niet bij een gat)
  if (fout && g.soort !== "etiketvak" && (fout.code === "etiketPast" || fout.code === "etiketBedekt" || fout.code === "etiketFront")) return weiger("etiketInDeWeg", fout.waarden);
  if (fout) return weiger(fout.code, fout.waarden);
  if (g.soort === "voetjes" && nieuw.modulair?.voetjes) {
    const klein = berekenTemplate(nieuw).meldingen.find((x) => x.code === "sier-voetjesKlein");
    if (klein) return weiger("voetjesKlein", klein.waarden);
  }
  return undefined;
}

/** `pasToe` zonder de regels van de sierkeuzes (alles van vóór de sierkeuzes). */
function pasToeZonderSier(o: Ontwerp, g: Gereedschap, pad: string): Ontwerp | Weigering {
  // 27.31, RP1, RP6, TO2 (0.9.6): een basis met meer rompen (de toren), of het wisselen daarheen: per romp (`pasToeRomp`).
  // Een ontwerp met één romp loopt door precies dezelfde code als vóór 0.9.6 (G22)
  if (meerRompen(o) || (g.soort === "basis" && BASIS[g.basis].rompen !== "een")) return pasToeRomp(o, g, pad);
  // RP1: een pad met de naam van een romp in een doos met één romp: die romp bestaat niet
  if (splitsRompPad(pad).romp !== undefined) return weiger("rompOnbekend");
  const uit = pasToeDoos(o, g, pad);
  // RP6, MR22: het wisselen van de basis gaat door
  if (isWeigering(uit) || g.soort === "basis") return uit;
  return bouwWeigering(o.modulair ?? STANDAARD_MODULAIR, uit.modulair ?? STANDAARD_MODULAIR) ?? uit;
}

/**
 * 27.34, V667 en V668 (0.9.7, stap C1; MR22: alleen een NIEUWE fout weigert, een bestand dat haar al heeft wordt gebouwd
 * zoals het was). V668 (O-096-71; V634, DR6, LC2): onder het dek van een cel met vakken blijft het bovenste niveau van
 * elk vak leeg, nu ook in een doos met één romp (`vakOnderDek`; INV1: twee dekken op dezelfde hoogte). V667, V692
 * (O-096-4; LO3, INV7): een reeks lades boven elkaar die tot het bovenste niveau reikt, begint op het onderste niveau van
 * haar vak (`ladeReeksOnder`).
 */
function bouwWeigering(voor: Modulair, na: Modulair): Weigering | undefined {
  const vol = new Set(volOnderDek(voor));
  if (volOnderDek(na).some((x) => !vol.has(x))) return weiger("vakOnderDek");
  const reeksen = new Set(reeksenBovenNiveau(voor));
  if (reeksenBovenNiveau(na).some((x) => !reeksen.has(x))) return weiger("ladeReeksOnder");
  return undefined;
}

/**
 * 27.31, RP1 (V515), RP6 (V521), TO1, TO2 (V522, V523): het gereedschap in een doos met meer rompen. Het pad kiest de
 * romp ("laag2~0.0.0"; zonder naam: de eerste); het gereedschap werkt op het ontwerp gezien vanuit die romp (één ruimte,
 * dezelfde motor, MK4) en de uitkomst komt terug in die romp. Daarna de regels van de toren (TO2): een nieuwe fout is een
 * weigering (wat al in het ontwerp zat, houdt het gereedschap niet tegen, zoals de kaders, MR22).
 */
function pasToeRomp(o: Ontwerp, g: Gereedschap, pad: string): Ontwerp | Weigering {
  if (g.soort === "basis") {
    // RP6: wisselen van basis
    const uit = basisWissel(o, g.basis);
    // RP6 (0.9.7, stap D; V842, O-096-30): de ladetoren heeft rompen, geen bakken
    if ("weigering" in uit) return isLadetoren(o) ? { reden: "weiger.basisRompen.reden.ladetoren", remedie: "weiger.basisRompen.remedie.ladetoren" } : weiger(uit.weigering);
    // terug naar een basis met één romp: daarna de regels van die basis (MG19: de rug, de voorklep), zoals altijd
    return BASIS[g.basis].rompen === "een" ? pasToeDoos(uit.ontwerp, g, "") : uit.ontwerp;
  }
  // LO1, LO2 (0.9.6): alleen een NIEUWE fout van de ladetoren weigert (wat al in het ontwerp zat, houdt niets tegen, MR22)
  const ladetorenFout = (nieuw: Ontwerp): Weigering | undefined => {
    const oud = new Set(ladetorenFouten(o).map((f) => `${f.code}|${f.pad}`));
    const fout = ladetorenFouten(nieuw).find((f) => !oud.has(`${f.code}|${f.pad}`));
    // LO2 (V570, voorlopig): een deurtje of een gat in een dichte wand heeft zijn eigen woord in de remedie
    return fout ? { ...weiger(fout.code, fout.waarden), ...(fout.reden ? { reden: fout.reden } : {}), ...(fout.remedie ? { remedie: fout.remedie } : {}) } : undefined;
  };
  if (g.soort === "ladetoren") {
    // LO1: het middendeel hoort bij de basis ladetoren
    if (!isLadetoren(o)) return weiger("ladetorenBasis");
    const { soort: _s, ...wijziging } = g;
    void _s;
    const nieuw = metLadetoren(o, wijziging);
    return ladetorenFout(nieuw) ?? nieuw;
  }
  // ZN1, ZN2 (0.9.6): alleen een NIEUWE fout van de zwenkniveaus weigert (MR22)
  const zwenkFout = (nieuw: Ontwerp): Weigering | undefined => {
    const oud = new Set(zwenkFouten(o).map(zwenkfoutSleutel));
    const fout = zwenkFouten(nieuw).find((f) => !oud.has(zwenkfoutSleutel(f)));
    return fout ? weiger(fout.code, fout.waarden) : undefined;
  };
  if (g.soort === "zwenk") {
    // ZN1: de bakken en de splitpen horen bij de basis zwenk
    if (!isZwenk(o)) return weiger("zwenkBasis");
    const { soort: _s, ...wijziging } = g;
    void _s;
    // ZN3 (V556; herstel na de controle): de doorsnee van de splitpen is een getal groter dan 0 (`zwenkSplitpen`); het
    // bestand leest niets anders (`positief`), dus het gereedschap laat het ook niet in het ontwerp
    // ZN3 (V567, voorlopig): het kader: 2 tot en met 8 (het gat past dan in de arm met 3 karton aan elke kant)
    if (wijziging.splitpen !== undefined && wijziging.splitpen !== null && !splitpenPast(wijziging.splitpen)) return weiger("zwenkSplitpen", { doorsnee: String(wijziging.splitpen), min: ZWENK_SPLITPEN.min, max: ZWENK_SPLITPEN.max });
    // ZN1, ZN2: een hoogte die geen getal is, is geen hoogte (`zwenkHoogte`; de vergelijking met 32 ziet NaN niet)
    if (wijziging.hb !== undefined && wijziging.hb !== null && !Number.isFinite(wijziging.hb)) return weiger("zwenkHoogte", { deel: "bak", hoogte: String(wijziging.hb), min: ZWENK.draai + ZWENK.rand });
    const nieuw = metZwenk(o, wijziging);
    return zwenkFout(nieuw) ?? nieuw;
  }
  // MR15, SPI1, KT1: het deksel, de klepstop en de acrylspiegel van de basis horen niet bij een toren (de tabel BASIS)
  const r = inRomp(o, pad);
  if (!r) return weiger("rompOnbekend");
  // MR26, MU15, MU18, ZN1, LO2, TO2 (0.9.6, stap D; V580): Lade of Deurtje zonder kant kiest "de volgende buitenwand die
  // mag". De wand die de romp alleen aanvaardt (voor), kan door een regel tussen de rompen geweigerd zijn (de armen van de
  // zwenkniveaus, de dichte wand van de ladetoren, de wand van de andere helft van de toren): dan de volgende kant die het
  // hele ontwerp aanvaardt. Kan geen kant, dan de eerste weigering (bij de armen met de remedie van een ander vak)
  if ((g.soort === "lade" || g.soort === "deur") && Object.keys(g).length === 1) {
    const eerste = inRompToe(o, g, pad, r);
    if (!isWeigering(eerste)) return eerste;
    const niveau = celOp(r.ontwerp.modulair ?? STANDAARD_MODULAIR, r.pad)?.niveau;
    const nu = g.soort === "lade" ? ladeIn(niveau)?.kant : deurIn(niveau)?.kant;
    const start = nu ? LADE_KANTEN.indexOf(nu) + 1 : 0;
    for (let i = 0; i < LADE_KANTEN.length; i++) {
      const kant = LADE_KANTEN[(start + i) % LADE_KANTEN.length]!;
      if (kant === nu) continue;
      const uit = inRompToe(o, { ...g, kant }, pad, r);
      if (!isWeigering(uit)) return uit;
    }
    return eerste.reden === "weiger.zwenkArmWand.reden" ? { ...eerste, reden: "weiger.zwenkArmVak.reden", remedie: "weiger.zwenkArmVak.remedie" } : eerste;
  }
  return inRompToe(o, g, pad, r);
}

/** RP1: één gereedschap in zijn romp (`pasToeDoos` op het ontwerp gezien vanuit de romp), daarna de regels tussen de rompen. */
function inRompToe(o: Ontwerp, g: Gereedschap, pad: string, r: InRomp): Ontwerp | Weigering {
  void pad;
  // LO1, LO2 (0.9.6): alleen een NIEUWE fout van de ladetoren weigert (MR22)
  const ladetorenFout = (nieuw: Ontwerp): Weigering | undefined => {
    const oud = new Set(ladetorenFouten(o).map((f) => `${f.code}|${f.pad}`));
    const fout = ladetorenFouten(nieuw).find((f) => !oud.has(`${f.code}|${f.pad}`));
    return fout ? { ...weiger(fout.code, fout.waarden), ...(fout.reden ? { reden: fout.reden } : {}), ...(fout.remedie ? { remedie: fout.remedie } : {}) } : undefined;
  };
  // ZN1, ZN2 (0.9.6): alleen een NIEUWE fout van de zwenkniveaus weigert (MR22)
  const zwenkFout = (nieuw: Ontwerp): Weigering | undefined => {
    const oud = new Set(zwenkFouten(o).map(zwenkfoutSleutel));
    const fout = zwenkFouten(nieuw).find((f) => !oud.has(zwenkfoutSleutel(f)));
    return fout ? weiger(fout.code, fout.waarden) : undefined;
  };
  const uit = pasToeDoos(r.ontwerp, g, r.pad);
  if (isWeigering(uit)) {
    // TO1: de remedie van een kader in een torenbak. LO3, V570 (herstel na de volledigheidscontrole): alleen in de
    // toren; een romp van de ladetoren en een zwenkbak hebben geen lagen: daar houdt het kader zijn eigen remedie
    const code = BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen === "lagen" ? /^weiger\.(.+)\.reden$/.exec(uit.reden)?.[1] : undefined;
    const remedie = code ? torenKaderRemedie(code, uit.waarden) : undefined;
    return remedie ? { ...uit, remedie: `weiger.${remedie}.remedie` } : uit;
  }
  // V634 (O-096-65; DR6, LC2): onder het dek van een cel met vakken blijft het bovenste niveau van elk vak leeg: een dek,
  // een lade (met haar vaste dek) of een losse bak daar ligt in het dek van de cel. Alleen een NIEUWE fout weigert (MR22)
  // V667, V692 (0.9.7, O-096-4): en een reeks lades tot het bovenste niveau begint op het onderste (`ladeReeksOnder`)
  const bouw = bouwWeigering(r.ontwerp.modulair ?? STANDAARD_MODULAIR, uit.modulair ?? STANDAARD_MODULAIR);
  if (bouw) return bouw;
  // de uitkomst terug in haar romp: de eerste romp en de andere rompen blijven zoals zij waren
  const nieuw = uitRompOntwerp(o, r.romp, uit);
  // TO2: de regels van de toren; alleen een nieuwe fout weigert
  const oud = new Set(torenFouten(o).map((f) => `${f.code}|${f.pad}`));
  const fout = torenFouten(nieuw).find((f) => !oud.has(`${f.code}|${f.pad}`));
  if (fout) return { reden: `weiger.${fout.code}.reden`, remedie: fout.remedie ?? `weiger.${fout.code}.remedie`, waarden: fout.waarden };
  // LO2: de dichte wanden van een romp van de ladetoren (`ladeTorenWand`)
  // ZN1: de wanden waar de armen draaien (`zwenkArmWand`)
  return ladetorenFout(nieuw) ?? zwenkFout(nieuw) ?? nieuw;
}

/** `pasToe` in een doos met één romp (alles van vóór 0.9.6). */
function pasToeDoos(o: Ontwerp, g: Gereedschap, pad: string): Ontwerp | Weigering {
  // LO3, V546 (0.9.6, O-096-6): "Lade erboven" neemt de vastgezette hoogte van de reeks over; past die niet (een kader
  // of een regel van de lade breekt), dan komt de lade er met de afgeleide hoogte (MR18) in plaats van een weigering.
  // Past ook dat niet, dan geldt de weigering van de afgeleide hoogte (dat is wat werkelijk niet kan)
  if (g.soort === "lade" && g.boven) {
    const eerst = pasToeEen(o, g, pad, true);
    if (!isWeigering(eerst) || !ladeBovenVast(o.modulair ?? STANDAARD_MODULAIR, pad)) return eerst;
    return pasToeEen(o, g, pad, false);
  }
  return pasToeEen(o, g, pad, true);
}

/** `pasToe` voor één poging; `vastOvernemen` (LO3): "Lade erboven" neemt de vastgezette hoogte van de reeks over. */
function pasToeEen(o: Ontwerp, g: Gereedschap, pad: string, vastOvernemen: boolean): Ontwerp | Weigering {
  const m0 = o.modulair ?? STANDAARD_MODULAIR;
  // LR1–LR3, B1, V447 (0.9.5): een gereedschap op een lade of in haar ruimte
  const inLade = pad !== "" ? ladeBoven(m0, pad) : undefined;
  let m = m0;
  if (inLade && g.soort !== "gum") {
    const { lade, diep } = inLade;
    // LR3, B1: een lade met een ruimte én een vakindeling (uit een bestand): eerst één van beide weg
    if (lade.ruimte && lade.vakindeling && (diep > 0 || g.soort === "vakken" || g.soort === "indeling" || g.soort === "losseWand")) return weiger("ladeVakindeling");
    if (diep > 0 || (g.soort === "losseWand" && g.aan && lade.ruimte)) {
      // LR1, V447: in de ruimte van een lade alleen een vak, een niveau, een schot en een bakje
      if (nietInLade(g, diep)) return weiger("ladeRuimte");
      // B1: een niveau of een bakje in een cel van een lade zonder ruimte geeft de lade een ruimte; haar vakindeling
      // (LC5) verhuist mee (de lade houdt nooit beide)
      if (!lade.ruimte && diep === 1 && (g.soort === "niveau" || g.soort === "bak")) {
        const { vakindeling, ...rest } = lade;
        m = wijzigNiveaus(m0, inLade.pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, module: { ...rest, ruimte: legeRuimte(vakindeling) } } : n)));
      }
    }
  }
  let nieuw: Modulair;
  switch (g.soort) {
    case "voetjes":
      // SI2 (0.9.6, V537): de voetjes onder de doos; `voetjesBasis` en `voetjesKlein` toetst `sierWeigering`
      nieuw = g.voetjes === null ? zonder(m, "voetjes") : { ...zonder(m, "voetjes"), voetjes: kopie(g.voetjes) };
      break;
    case "ladetoren":
      // LO1 (0.9.6): het middendeel hoort bij de basis ladetoren (`pasToeRomp`); in een doos met één romp bestaat het niet
      return weiger("ladetorenBasis");
    case "zwenk":
      // ZN1 (0.9.6): de bakken en de splitpen horen bij de basis zwenk (`pasToeRomp`)
      return weiger("zwenkBasis");
    case "deksel":
      // MR15: het deksel hoort bij de basis bak
      // ZN1, TO1, LO1 (V569, voorlopig): een nieuwe basis heeft haar eigen reden (de tekst van de kast, "Een scharnierdoos
      // heeft geen los deksel", klopt daar niet): de zwenkbakken liggen op de doos, de toren heeft zijn dak of deksel,
      // de ladetoren heeft er geen
      if (BASIS[m.basis].deksel !== "keuze") return weiger(DEKSEL_WEIGERING[BASIS[m.basis].deksel as Exclude<(typeof BASIS)[Modulair["basis"]]["deksel"], "keuze">]);
      // H27.27, V384 (herstel na nakijken, voorstel): zonder deksel wordt de acrylspiegel van het deksel niet gebouwd; het
      // veld blijft (zoals de klepstop), het bouwen meldt het (acrylspiegel-basis) en het deksel weer aan zet haar terug
      nieuw = { ...m, deksel: g.aan };
      break;
    case "basis": {
      const { deksel: _d, ...rest } = m;
      void _d;
      // MR15: het deksel hoort bij de basis bak; MD23 (bouwplan 0.8.7): de basis magneet (MG17)
      // H27.27, V384: de basis bak zonder deksel bouwt de acrylspiegel niet (de melding acrylspiegel-basis; het veld
      // blijft, zoals de klepstop); scharnier en magneet (K3) houden haar
      nieuw = BASIS[g.basis].deksel === "keuze" ? { ...m, basis: g.basis } : { ...rest, basis: g.basis };
      break;
    }
    case "acrylspiegel": {
      const uit = metAcrylspiegel(o, m, g, pad);
      if ("reden" in uit) return uit;
      nieuw = uit;
      break;
    }
    case "losseWand": {
      // H27.25, LW1: een doorlopend schot van een ruimte (de doos of een losse bak) wordt een losse wand; de kaders
      // (losseWandKruis, losseWandSchot, losseWandDrager) weigeren wat niet kan
      const ruimte = ruimteOp(m, pad);
      if (!ruimte) return weiger("cel");
      const rijen = ruimte.vakindeling.rijen.length;
      if (!Number.isInteger(g.wand) || g.wand < 0 || g.wand >= rijen - 1) return weiger("losseWandGeen");
      const rest = (ruimte.losseWanden ?? []).filter((w) => w !== g.wand);
      const wanden = g.aan ? [...rest, g.wand].sort((a, b) => a - b) : rest;
      nieuw = wijzigRuimte(m, pad, (r) => {
        const { losseWanden: _w, ...zonderWanden } = r;
        void _w;
        return wanden.length ? { ...zonderWanden, losseWanden: wanden } : zonderWanden;
      });
      break;
    }
    case "klepstop": {
      const fout = klepstopBereik(g.klepstop);
      if (fout) return fout;
      if (pad === "") {
        // H27.25, KT1: het deksel van de scharnierdoos of de voorklep van de magneetdoos
        if (!BASIS[m.basis].klepstop) return weiger("klepstopKlep");
        const { klepstop: _k, ...rest } = m;
        void _k;
        nieuw = g.klepstop ? { ...rest, klepstop: { ...g.klepstop } } : rest;
        break;
      }
      const cel = celOp(m, pad);
      if (!cel) return weiger("cel");
      const deur = deurIn(cel.niveau);
      const dek = cel.niveau.dek;
      if (deur && deur.scharnier === "onder") {
        // VL2: een valklep heeft standaard een klepstop (2 linten, 90°): {} = de standaard (geen veld), null = "geen"
        const ks = g.klepstop;
        nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, deur: ks === null ? { ...deur, klepstop: "geen" } : Object.keys(ks).length ? { ...deur, klepstop: { ...ks } } : zonder(deur, "klepstop") } : n)));
        break;
      }
      // KT1: een klep (geen dekseltje: dat draait niet)
      if (dek?.soort !== "klep") return weiger("klepstopKlep");
      const ks = g.klepstop;
      nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, dek: ks ? { ...dek, klepstop: { ...ks } } : zonder(dek, "klepstop") } : n)));
      break;
    }
    case "vakken":
    case "indeling": {
      const ruimte = ruimteOp(m, pad);
      const op = g.soort === "vakken" ? g.bewerking : undefined;
      if (ruimte) {
        const indeling = g.soort === "vakken" ? bewerk(ruimte.vakindeling, g.bewerking) : g.vakindeling;
        // MA4: de inhoud verhuist mee met zijn vak
        nieuw = wijzigRuimte(m, pad, (r) => herindeel(r, indeling, op).ruimte);
        // DR9 (bouwplan 0.8.6): de eigen ruimte van een cel met nog één vak vervalt; de drager erboven is weer een steun
        if (celOp(m, pad)?.niveau.ruimte) nieuw = normaliseerCel(nieuw, pad);
        break;
      }
      // DR6, MR27, MU31 (bouwplan 0.8.6, MD13): Vakken op een cel zonder bak: de vakken komen in die cel (een eigen ruimte)
      const cel = celOp(m, pad);
      if (!cel) return weiger("cel");
      // LC5 (bouwplan 0.8.6): een lade is een segment met het pad van haar cel; Vakken werkt op haar vakindeling (H12.8)
      const lade = ladeIn(cel.niveau);
      if (lade) {
        const indeling = g.soort === "vakken" ? bewerk(lade.vakindeling ?? EEN_VAK, g.bewerking) : g.vakindeling;
        nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, module: { ...lade, vakindeling: indeling } } : n)));
        break;
      }
      // IZ12 (bouwplan 0.8.7): een cel met een inzet krijgt geen eigen ruimte (één ding per cel)
      if (inzetIn(cel.niveau)) return weiger("celInzet");
      // BE1, V379: een cel met een plateau krijgt geen eigen ruimte (één ding per cel)
      if (plateauIn(cel.niveau)) return weiger("celPlateau");
      const boven = cel.niveaus[cel.stap.niveau + 1];
      // MU31: in een vak met één niveau en zonder dek werkt Vakken op de ruimte (de app kiest dan de ruimte, pad "")
      // V578 (0.9.6, stap D; O-096-9): de cel bestaat wel: zij is het hele vak. Een eigen tekst die zegt wat wel kan
      if (!boven && cel.niveaus.length === 1 && !cel.niveau.dek) return weiger("vakkenCel");
      // DR6, MR27: de cel heeft een vloer: de bodem (niveau 1) of een tussenbodem (DK1: het dek van de cel eronder)
      if (cel.stap.niveau > 0 && !cel.niveaus[cel.stap.niveau - 1]?.dek) return weiger("vloer");
      const leeg = legeRuimte();
      const indeling = g.soort === "vakken" ? bewerk(leeg.vakindeling, g.bewerking) : g.vakindeling;
      const eigen = herindeel(leeg, indeling, op).ruimte;
      nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, ruimte: eigen } : n)));
      nieuw = normaliseerCel(nieuw, pad);
      break;
    }
    default: {
      // SI1 (0.9.6, V536): pad "": de vulling van het deksel F van de basis bak (`vullingDek` toetst `sierWeigering`)
      if (g.soort === "vulling" && pad === "") {
        const dikte = nieuweVulling(g, m.vulling);
        nieuw = dikte === undefined ? zonder(m, "vulling") : { ...zonder(m, "vulling"), vulling: dikte };
        break;
      }
      const cel = celOp(m, pad);
      if (!cel) return weiger("cel");
      const bak = bakIn(cel.niveau);
      switch (g.soort) {
        case "vulling": {
          // SI1 (0.9.6, V536): de vulling van de klep of het dekseltje in de cel; de regels (`vullingDek`, `vullingGreep`,
          // `vullingVenster`, de dikte 1 tot en met 5) toetst `sierWeigering`
          const dek = cel.niveau.dek;
          if (!dek) return weiger("geenDek");
          const dikte = nieuweVulling(g, dek.vulling);
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j !== i ? n : { ...n, dek: dikte === undefined ? zonder(dek, "vulling") : { ...zonder(dek, "vulling"), vulling: dikte } })));
          break;
        }
        case "etiketvak": {
          // SI3 (0.9.6, V538): met een kant op die wand van het vak; zonder kant op de frontplaat van de lade in de cel.
          // `etiketPast`, `etiketBedekt`, `etiketFront` en `etiketKlein` toetst `sierWeigering`
          const lade = ladeIn(cel.niveau);
          if (g.kant === undefined && !lade) return weiger("etiketLade");
          const huidig = g.kant === undefined ? lade!.etiketvak : cel.niveau.etiketvak?.kant === g.kant ? cel.niveau.etiketvak : undefined;
          const kaal = g.venster === undefined && g.rand === undefined && g.plaats === undefined;
          const aan = g.aan ?? (kaal ? !huidig : true);
          const velden: Omit<Etiketvak, "kant"> = { ...(huidig?.venster ? { venster: { ...huidig.venster } } : {}), ...(huidig?.rand !== undefined ? { rand: huidig.rand } : {}), ...(huidig?.plaats ? { plaats: { ...huidig.plaats } } : {}) };
          if (g.venster === null) delete velden.venster;
          else if (g.venster) velden.venster = { b: g.venster.b, h: g.venster.h };
          if (g.rand === null) delete velden.rand;
          else if (g.rand !== undefined) velden.rand = g.rand;
          if (g.plaats === null) delete velden.plaats;
          else if (g.plaats) velden.plaats = { x: g.plaats.x, y: g.plaats.y };
          const kant = g.kant;
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) =>
            niveaus.map((n, j) => {
              if (j !== i) return n;
              if (kant !== undefined) return aan ? { ...zonder(n, "etiketvak"), etiketvak: { kant, ...velden } } : cel.niveau.etiketvak?.kant === kant || g.aan === false ? zonder(n, "etiketvak") : n;
              return { ...n, module: aan ? { ...zonder(lade!, "etiketvak"), etiketvak: velden } : zonder(lade!, "etiketvak") };
            }),
          );
          break;
        }
        case "niveau":
          // MA8 (d)
          // LO3, V546 (0.9.6): de niveaus van één reeks lades boven elkaar tellen samen als één niveau; een vierde
          // niveau dat geen lade van de reeks wordt, blijft geweigerd
          if (cel.niveaus.length >= KADERS.niveaus && getelNiveaus(o, m, pad, cel.niveaus.length) >= KADERS.niveaus) return weiger("niveaus", { max: KADERS.niveaus });
          // KP1, V121 (stap M, MT12, voorstel): een dekseltje of klep ligt alleen op het bovenste niveau; een niveau
          // erboven zou het eronder leggen. Een vaste bovenkant mag: zij wordt een tussenbodem (DK4).
          if (cel.niveaus.at(-1)?.dek && cel.niveaus.at(-1)!.dek!.soort !== "vast") return weiger("niveauOnderDek");
          // MU2: een nieuw niveau bovenop, drager kort (B10); het niveau eronder krijgt een afgeleide hoogte (MR18)
          nieuw = wijzigNiveaus(m, pad, (niveaus) => [...niveaus, { drager: "kort" }]);
          break;
        case "voorwerp": {
          // H27.27, VM1, V389: op het vak (in de ruimte van de cel); de vakmaat en de groei van de doos worden bij het
          // bouwen afgeleid (voorwerp-maat.ts), het ontwerp bewaart alleen het voorwerp en de keuze. V374: bij de methode
          // kruis of naast een losse wand een melding, geen weigering
          const zetVak = (vak: Vak): Vak => {
            if (g.voorwerp === null) return zonder(zonder(vak, "voorwerp"), "voorwerpMaat");
            const v = g.voorwerp ? { ...vak, voorwerp: kopie(g.voorwerp) } : vak;
            return g.maat === undefined ? v : g.maat ? { ...v, voorwerpMaat: true } : zonder(v, "voorwerpMaat");
          };
          const { rij, vak } = cel.stap;
          nieuw = wijzigRuimte(m, cel.ruimtePad, (r) => ({ ...r, vakindeling: { ...r.vakindeling, rijen: r.vakindeling.rijen.map((x, ri) => (ri !== rij ? x : { ...x, vakken: x.vakken.map((y, vk) => (vk === vak ? zetVak(y) : y)) })) } }));
          break;
        }
        case "gat": {
          // H27.27, VV5: de app kiest niets (vorm, maat en midden komen van de gebruiker); de kaders toetsen hieronder
          const oud = cel.niveau.gaten ?? [];
          if (g.index !== undefined && (!Number.isInteger(g.index) || g.index < 0 || g.index >= oud.length)) return weiger("gatGeen");
          const gaten = g.gat === null ? (g.index === undefined ? [] : oud.filter((_, k) => k !== g.index)) : g.index === undefined ? [...oud, kopie(g.gat)] : oud.map((x, k) => (k === g.index ? kopie(g.gat!) : x));
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j !== i ? n : gaten.length ? { ...n, gaten } : zonder(n, "gaten"))));
          break;
        }
        case "deur": {
          const uit = metDeur(o, m, pad, g.kant, g.scharnier, g.schot);
          if ("reden" in uit) return uit;
          nieuw = uit;
          break;
        }
        case "lade": {
          // DT1: een cel met een deurtje heeft geen lade
          if (deurIn(cel.niveau)) return weiger("celDeur");
          const uit = g.boven ? metLadeBoven(o, m, pad, vastOvernemen) : metLade(o, m, pad, g.kant);
          if ("reden" in uit) return uit;
          nieuw = uit;
          break;
        }
        case "greep": {
          // GP1, GP5: lade: lusje · halve maan · knop; dekseltje en klep: lipje · knop (de losse bak volgt met zijn stap)
          // GP5 (0.9.6, V578; O-096-8): met een doel alleen dat deel (de andere delen tellen dan niet); zonder doel het
          // eerste deel, zoals altijd (G22)
          const kies = g.doel;
          const lade = kies && kies !== "module" ? undefined : ladeIn(cel.niveau);
          const dek = kies && kies !== "dek" ? undefined : cel.niveau.dek;
          // GP1, GP5: deurtje: lipje · knop (na de module, vóór het dek: de volgorde van de gum, MR30)
          const deur = kies && kies !== "deur" ? undefined : deurIn(cel.niveau);
          const bak = kies && kies !== "module" ? undefined : bakIn(cel.niveau);
          // GP5 (V578): het doel staat niet in de cel
          if (kies && !(kies === "module" ? lade || bak : kies === "deur" ? deur : dek && dek.soort !== "vast")) return weiger("greepDoel");
          if (!lade && deur) {
            const nu = deur.greep ?? "lipje";
            const greep = g.greep ?? DEK_GREPEN[(DEK_GREPEN.indexOf(nu) + 1) % DEK_GREPEN.length]!;
            if (!DEK_GREPEN.includes(greep as DekGreep)) return weiger("greep");
            nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, deur: greep === "lipje" ? zonder(deur, "greep") : { ...deur, greep: greep as DeurGreep } } : n)));
            break;
          }
          // H27.25, VZ3: een valse bodem heeft alleen haar lusje
          if (!lade && dek?.soort === "vals") return weiger("greep");
          if (!lade && dek && dek.soort !== "vast") {
            const nu = dek.greep ?? "lipje";
            // SF3, V360 (O-093-4): het schuifdeksel: lipje · knop · duimuitsparing; met een magneet slaat de cyclus de
            // duimuitsparing over (V361: niet met een magneet of een venster; de kaderregel weigert een keuze)
            // SI1 (0.9.6, V536): op een gevuld dek slaat de cyclus de knop over (een knop houdt niet in de vulling; een
            // gekozen knop weigert `sierWeigering` met `vullingGreep`)
            const lijst = dekGrepen(dek.soort).filter((x) => g.greep !== undefined || !((x === "duim" && (dek.magneet || dek.venster)) || (x === "knop" && dek.vulling !== undefined)));
            const greep = g.greep ?? lijst[(lijst.indexOf(nu) + 1) % lijst.length]!;
            if (!dekGrepen(dek.soort).includes(greep as DekGreep)) return weiger("greep");
            // GP3, V86: weg van de duimuitsparing gaat haar straal mee weg
            const kaal = greep === "duim" ? dek : zonder(dek, "straal");
            nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, dek: greep === "lipje" ? zonder(kaal, "greep") : { ...kaal, greep: greep as DekGreep } } : n)));
            break;
          }
          // GP1, GP3 (stap K): de losse bak: lussen · duimuitsparing · geen (de duimuitsparing in de twee korte wanden)
          if (!lade && bak) {
            const greep = g.greep ?? BAK_GREPEN[(BAK_GREPEN.indexOf(bakGreep(bak)) + 1) % BAK_GREPEN.length]!;
            if (!BAK_GREPEN.includes(greep as BakGreep)) return weiger("greep");
            nieuw = wijzigBak(m, pad, (b) => {
              const { duim: _d, straal: _s, ...rest } = b;
              void _d;
              void _s;
              return greep === "duim" ? { ...rest, lussen: false, duim: true, ...(b.straal ? { straal: b.straal } : {}) } : { ...rest, lussen: greep === "lussen" };
            });
            break;
          }
          if (!lade) return weiger("greep");
          const nu = lade.greep ?? "lusje";
          // FP1, V449: met een frontplaat slaat de cyclus de halve maan over; een gekozen halve maan wordt geweigerd
          const lijst = lade.frontplaat && g.greep === undefined ? LADE_GREPEN.filter((x) => x !== "halveMaan") : LADE_GREPEN;
          const greep = g.greep ?? lijst[(lijst.indexOf(nu) + 1) % lijst.length]!;
          if (!LADE_GREPEN.includes(greep as LadeGreep)) return weiger("greep");
          if (greep === "halveMaan" && lade.frontplaat) return weiger("frontplaatMaan");
          // V86: de straal hoort bij de halve maan; een andere greep laat hem weg
          const zonderStraal = greep === "halveMaan" ? lade : zonder(lade, "straal");
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, module: greep === "lusje" ? zonder(zonderStraal, "greep") : { ...zonderStraal, greep: greep as LadeGreep } } : n)));
          break;
        }
        case "magneet": {
          // MU41 (bouwplan 0.8.7): op een lade de ladevanger (MG22); op een klep of dekseltje het magneetvlak (MG23); op
          // een deurtje de aanslag met magneet (MG24). Een klik zet de magneet aan (de standaard, MG26) en weer uit; een
          // keuze (paar, magneet, plaats) wijzigt hem
          const lade = ladeIn(cel.niveau);
          const deur = deurIn(cel.niveau);
          const dek = cel.niveau.dek;
          const huidig: ModuleMagneet | undefined = lade ? lade.vanger : deur ? deur.magneet : dek && dek.soort !== "vast" ? dek.magneet : undefined;
          if (!lade && !deur && !(dek && dek.soort !== "vast")) return weiger("magneetModule");
          const wijzig = g.paar !== undefined || g.magneet !== undefined || g.plaats !== undefined;
          const zet = (v: ModuleMagneet | undefined) =>
            wijzigNiveaus(m, pad, (niveaus, i) =>
              niveaus.map((n, j) => {
                if (j !== i) return n;
                if (lade) return { ...n, module: v ? { ...lade, vanger: v } : zonder(lade, "vanger") };
                if (deur) return { ...n, deur: v ? { ...deur, magneet: v } : zonder(deur, "magneet") };
                return { ...n, dek: v ? { ...dek!, magneet: v } : zonder(dek!, "magneet") };
              }),
            );
          if (huidig && !wijzig) {
            nieuw = zet(undefined);
            break;
          }
          // MG26, MG4: de standaard is het blok 10 × 10 × 1,5, magneet + magneet
          const oud: ModuleMagneet = huidig ?? { magneet: { vorm: MAGNEET_STANDAARD.vorm, l: MAGNEET_STANDAARD.l, b: MAGNEET_STANDAARD.b, d: MAGNEET_STANDAARD.d }, paar: "magneet" };
          const vanger: ModuleMagneet = { ...oud, ...(g.paar ? { paar: g.paar } : {}), ...(g.magneet ? { magneet: { ...g.magneet } } : {}) };
          if (g.plaats === null) delete vanger.plaats;
          else if (g.plaats) vanger.plaats = g.plaats.map((q) => ({ x: q.x, y: q.y }));
          if (lade) {
            // MG6: in een lade die te laag is, past geen magneet
            const maten = cellenVan(o).find((c) => c.pad === pad)?.lade?.maten;
            if (maten && !vangerPast(maten.voorAchter, vanger)) return weiger("magneetLaag", { hoogte: maten.voorAchter.breedte });
          } else if (!deur && dek) {
            // V181 (voorlopig): het magneetvlak en zijn steun staan in een lege cel met een vloer: geen module of eigen
            // ruimte, en het niveau eronder (als dat er is) heeft een dichte bovenkant (een tussenbodem, DK4)
            const onder = cel.stap.niveau > 0 ? cel.niveaus[cel.stap.niveau - 1] : undefined;
            if (cel.niveau.module || cel.niveau.ruimte || (cel.stap.niveau > 0 && onder?.dek?.soort !== "vast")) return weiger("magneetCel");
            // MG23: een cel die haaks op de vrije rand korter is dan 60, krijgt geen magneet; een deksteun aan de vrije
            // rand laat geen plaats voor het magneetvlak
            const plek = alleRuimteMaten(doosMaten(o))
              .flatMap((r) => r.vakken)
              .map((v) => ({ v, c: v.niveaus.find((n) => n.pad === pad) }))
              .find((x) => x.c);
            if (plek?.c) {
              const zijden = new Set(plek.v.steunen.filter((s) => s.niveau === plek.c!.niveau + 1 && !s.scharnier).map((s) => s.zijde as string));
              const vrij = vrijeZijde(dek.soort === "klep" ? (dek.kant ?? "achter") : undefined, zijden);
              const maat = celHaaks({ b: plek.v.b, h: plek.v.h }, vrij);
              if (maat < MAGNEET_CEL - 1e-9) return weiger("magneetKort", { maat: Math.round(maat * 10) / 10, minimum: MAGNEET_CEL });
              if (zijden.has(vrij)) return weiger("magneetVrij");
            }
          }
          nieuw = zet(vanger);
          break;
        }
        case "venster": {
          // VN1: een venster in een klep, een dekseltje of een dichte bovenkant; niet in een tussenbodem; één per dek
          const dek = cel.niveau.dek;
          const r = berekenTemplate(o);
          const klep = (r.modulair?.kleppen ?? []).flatMap((k) => k.exemplaren.map((x) => ({ k, x }))).find((y) => y.x.pad === pad);
          const vast = (r.modulair?.dekken ?? []).find((d) => d.pad === pad && !d.tussen);
          // H27.25, VN1: niet in een valse bodem of een schuifdeksel (geen klep, dekseltje of dichte bovenkant)
          if (!dek || (!klep && !vast) || dek.soort === "vals" || dek.soort === "schuif") return weiger("vensterDek");
          const L = klep ? klep.k.lengte : vast!.lengte;
          const B = klep ? klep.k.breedte : vast!.breedte;
          const minimum = klep ? vensterMinimum(dek, klep.x.vrij ?? "voor") : vensterMinimum(dek, "voor");
          const zet = (v: Dek["venster"]) => wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j !== i ? n : { ...n, dek: v ? { ...n.dek!, venster: v } : zonder(n.dek!, "venster") })));
          const huidig = dek.venster;
          if (g.aan === false || (g.aan === undefined && g.folie === undefined && !g.maat && !g.standaard && huidig)) {
            nieuw = zet(undefined);
            break;
          }
          if (g.aan === true && huidig) return weiger("vensterEen");
          // SI1 (0.9.6, V536): een venster kan niet door de vulling
          if (!huidig && dek.vulling !== undefined) return weiger("vullingVenster");
          // VN2, VN5: de standaard, of de gekozen maat; past het niet, dan een weigering met reden en remedie
          // MU42: standaard (dubbelklik) = terug naar VN2, ook met een venster
          // VV6: de vorm gaat mee (de maat van de gebruiker, of het venster dat er al is)
          const basis = g.maat ?? (huidig && !g.standaard ? { x: huidig.x, y: huidig.y, l: huidig.l, b: huidig.b, ...vormVelden(huidig) } : vensterStandaard(L, B, minimum));
          if (!basis) return weiger(minimum === null ? "vensterAfstand" : "vensterKlein", { lengte: L, breedte: B, minimum: VENSTER.min + 2 * VENSTER.rand });
          const fout = vensterFout(basis, L, B, minimum);
          if (fout === "rand") return weiger("vensterRand", { minimum: VENSTER.min, rand: VENSTER.minRand });
          if (fout === "afstand") return weiger("vensterAfstand", { afstand: VENSTER.afstand });
          const folie = g.folie ?? huidig?.folie ?? false;
          nieuw = zet({ x: basis.x, y: basis.y, l: basis.l, b: basis.b, ...vormVelden(basis), ...(folie ? { folie: true } : {}) });
          break;
        }
        case "straal": {
          // GP3, V86: alleen bij de halve maan (lade) of de duimuitsparing (losse bak); OP3 toetst de kaderregel (straalPast)
          // GP5 (0.9.7, stap D; V834): met een doel alleen dat deel
          const lade = g.doel && g.doel !== "module" ? undefined : ladeIn(cel.niveau);
          if (lade?.greep === "halveMaan") {
            nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, module: g.waarde === null ? zonder(lade, "straal") : { ...lade, straal: vast(g.waarde) } } : n)));
            break;
          }
          if (!lade && bak?.duim && (!g.doel || g.doel === "module")) {
            nieuw = wijzigBak(m, pad, (b) => (g.waarde === null ? zonder(b, "straal") : { ...b, straal: vast(g.waarde) }));
            break;
          }
          // SF3, V360: de duimuitsparing van een schuifdeksel
          const dek = g.doel && g.doel !== "dek" ? undefined : cel.niveau.dek;
          if (!lade && dek?.soort === "schuif" && dek.greep === "duim") {
            nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, dek: g.waarde === null ? zonder(dek, "straal") : { ...dek, straal: vast(g.waarde) } } : n)));
            break;
          }
          return weiger("geenUitsparing");
        }
        case "inzet":
          // IZ12: één inzet (of één module) per cel; niet in een cel met een lade, een losse bak of een eigen ruimte
          if (inzetIn(cel.niveau)) return weiger("celInzet");
          // BE1, V379: niet in een cel met een plateau
          if (plateauIn(cel.niveau)) return weiger("celPlateau");
          if (bak) return weiger("celVol");
          if (ladeIn(cel.niveau)) return weiger("celLade");
          if (cel.niveau.ruimte) return weiger("eigenRuimte");
          // IZ12: de cel heeft een vloer: de bodem (niveau 1, van de doos of van een losse bak) of een tussenbodem (DK1)
          if (cel.stap.niveau > 0 && !cel.niveaus[cel.stap.niveau - 1]?.dek) return weiger("inzetVloer");
          // IZ13: een cel waarin de inzet niet past, weigert de kaderregel hieronder (MR22)
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, module: { soort: "inzet", uitsnedes: [] } } : n)));
          break;
        case "inzetMaat":
        case "inzetMateriaal":
        case "uitsnedes": {
          const inzet = inzetIn(cel.niveau);
          if (!inzet) return weiger("geenInzet");
          const maat = g.soort === "inzetMaat" ? g.maat : undefined;
          const nieuweInzet: Inzet =
            g.soort === "uitsnedes"
              ? { ...inzet, uitsnedes: g.uitsnedes }
              : g.soort === "inzetMateriaal"
                ? g.materiaal === null
                  ? zonder(inzet, "materiaal")
                  : { ...inzet, materiaal: g.materiaal }
                : g.waarde === null
                  ? zonder(inzet, maat!)
                  : { ...inzet, [maat!]: vast(g.waarde) };
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, module: nieuweInzet } : n)));
          break;
        }
        case "plateau": {
          // H27.27, BE1, V372, V387: in een cel van de doos, met een vloer, zonder andere module en zonder eigen ruimte (de
          // valse bodem en de losse wand: het kader plateauCel hieronder, MR22)
          const oud = plateauIn(cel.niveau);
          if (cel.bakken > 0) return weiger("plateauCel");
          // voorstel bij V372: niet in een cel met een deurtje (de aanslag DT5 en de steunen botsen; zoals een lade, DT1)
          if (deurIn(cel.niveau)) return weiger("celDeur");
          if (!oud && (bak || ladeIn(cel.niveau) || inzetIn(cel.niveau) || cel.niveau.ruimte)) return weiger("plateauCel");
          if (cel.stap.niveau > 0 && !cel.niveaus[cel.stap.niveau - 1]?.dek) return weiger("plateauCel");
          let pl: Plateau = { soort: "plateau", type: g.type ?? oud?.type ?? "bed", lagen: g.lagen ?? oud?.lagen ?? 3, ...(oud?.uitsnede ? { uitsnede: oud.uitsnede } : {}), ...(oud?.speling ? { speling: oud.speling } : {}) };
          // BE3, B15: de speling vastzetten of vrijgeven
          if (g.speling === null) pl = zonder(pl, "speling");
          else if (g.speling !== undefined) pl = { ...pl, speling: vast(g.speling) };
          // BE2, V380: het gat midden in de plaat (BE1), met de lange zijde langs de lange zijde
          if (g.voorwerp === null) pl = zonder(pl, "uitsnede");
          else if (g.voorwerp) {
            const netto = cellenVan(o).find((c) => c.pad === pad)?.netto;
            if (!netto) return weiger("plateauCel");
            pl = { ...pl, uitsnede: plateauUitsnede(g.voorwerp, plateauPlaat(netto, dikten(o).p)) };
          }
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, module: pl } : n)));
          break;
        }
        case "bak":
          if (bak) return weiger("celVol");
          // IZ12 (bouwplan 0.8.7): één ding per cel
          if (inzetIn(cel.niveau)) return weiger("celInzet");
          // BE1, V379: één ding per cel; een losse bak vervangt het plateau niet
          if (plateauIn(cel.niveau)) return weiger("celPlateau");
          if (ladeIn(cel.niveau)) return weiger("celLade");
          // DR10 (bouwplan 0.8.6): een cel met een eigen ruimte heeft zelf geen module; de bak gaat in een van haar vakken
          if (cel.niveau.ruimte) return weiger("eigenRuimte");
          // MA8 (a)
          if (cel.bakken + 1 > KADERS.bakken) return weiger("bakken", { max: KADERS.bakken });
          // LR1, V447 (0.9.5): een bakje in een lade: geen lussen, standaard een duimuitsparing (geen schuifbak: hierboven)
          if (inLade?.diep === 1) {
            nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, module: { soort: "bak", lussen: false, duim: true, ruimte: legeRuimte() } } : n)));
            break;
          }
          // MR20: lussen aan; bij een schuifbak standaard uit; GP1, V39 (bouwplan 0.8.6): onder een vast dek ook uit (DK7)
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, module: { soort: "bak", ...(g.schuif ? { schuif: true, lussen: false } : { lussen: n.dek?.soort !== "vast" }), ruimte: legeRuimte() } } : n)));
          break;
        case "dek":
          // LC2: boven een lade ligt altijd een vast dek
          if (ladeIn(cel.niveau) && g.dek?.soort !== "vast") return weiger("ladeDek");
          // KP1 (bouwplan 0.8.6): een dekseltje of klep ligt alleen op het bovenste niveau van een vak
          // H27.25, SF1: een schuifdeksel ook; VZ1: een valse bodem juist niet (de kaderregel valsNiveau hieronder)
          if (g.dek && g.dek.soort !== "vast" && g.dek.soort !== "vals" && cel.stap.niveau !== cel.niveaus.length - 1) return weiger("dekBoven");
          // DK1, DK7 (AR10): een dek mag op elke cel; een cel eronder zonder lade of deurtje geeft een melding, geen weigering
          // GP1, MR20, V39: onder een vast dek staan de lussen van een losse bak standaard uit
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) =>
            niveaus.map((n, j) => (j !== i ? n : g.dek === null ? zonder(n, "dek") : { ...n, dek: g.dek, ...(g.dek.soort === "vast" && bakIn(n)?.lussen ? { module: { ...bakIn(n)!, lussen: false } } : {}) })),
          );
          // DR6: de schotten in een cel met een eigen ruimte dragen het dek op het bovenste niveau
          if (cel.niveau.ruimte) nieuw = normaliseerCel(nieuw, pad);
          break;
        case "gum":
          // MR30 (bouwplan 0.8.6): de gum haalt weg: module (bak of lade) → dek → niveau; het dek boven een lade blijft
          if (cel.niveau.module) {
            nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? zonder(n, "module") : n)));
            // LO3, V546, MA8 (d) (0.9.6, O-096-6): de bovenste lade van een reeks op het bovenste niveau. Zonder de lade
            // telt haar niveau niet meer mee met de reeks; breekt dat het kader van 3 niveaus (2 gewone niveaus en een
            // reeks), dan haalt de gum de lade, haar dek en het niveau in één stap weg (het niveau eronder is dan het
            // bovenste en heeft geen hoogte, MA5). Anders blijft het bij de lade (MR30)
            const top = cel.stap.niveau === cel.niveaus.length - 1;
            const kant = ladeIn(cel.niveau)?.kant;
            // Stap D (V580): "Lade erboven" maakt het niveau en de lade in één stap; de gum op de bovenste lade van de reeks
            // haalt ze daarom altijd in één stap weg (anders blijft er een dicht, leeg niveau boven de reeks staan dat
            // nergens meer weg te halen is)
            const reeksOnder = kant !== undefined && cel.stap.niveau > 0 && ladeIn(cel.niveaus[cel.stap.niveau - 1])?.kant === kant;
            if (top && reeksOnder) {
              nieuw = wijzigNiveaus(m, pad, (niveaus) => niveaus.slice(0, -1).map((n, j, alle) => (j === alle.length - 1 ? zonder(n, "hoogte") : n)));
            }
            // LO3, O-096-4 (stap D, V580): de onderste lade van een reeks van drie of meer: zonder haar begint de reeks boven
            // een dicht, leeg niveau (de bovenplaat van die cel ligt in de opening van de lade erboven, INV7): geweigerd
            const boven = (d: number) => kant !== undefined && ladeIn(cel.niveaus[cel.stap.niveau + d])?.kant === kant;
            if (!reeksOnder && boven(1) && boven(2)) return weiger("gumReeksOnder");
          } else if (cel.niveau.deur) {
            // MR30: na de module het deurtje
            nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? zonder(n, "deur") : n)));
          } else if (cel.niveau.dek) {
            nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? zonder(n, "dek") : n)));
          } else if (cel.niveaus.length > 1 && cel.stap.niveau === cel.niveaus.length - 1) {
            // het bovenste niveau weg: het niveau eronder is nu het bovenste en heeft geen hoogte (MA5)
            nieuw = wijzigNiveaus(m, pad, (niveaus) => niveaus.slice(0, -1).map((n, j, alle) => (j === alle.length - 1 ? zonder(n, "hoogte") : n)));
          } else return weiger(cel.niveaus.length > 1 ? "gumNiveau" : "gum");
          break;
        case "drager":
          // MA5: niveau 1 ligt op de bodem
          if (cel.stap.niveau === 0) return weiger("drager");
          // LC2: boven een lade zijn de zijden afgeleid (de twee zijden langs de schuifrichting)
          if (ladeIn(cel.niveaus[cel.stap.niveau - 1])) return weiger("ladeDrager");
          // MR19: een schuifbak rust altijd op steunen aan de lange zijden
          if (bak?.schuif && g.drager !== "lang") return weiger("dragerSchuif");
          // MD17, DR7 (bouwplan 0.8.6): de zijden "geen" alleen als de schotten eronder dragen (de soort vakken)
          if (g.drager === "geen" && cel.niveau.dragerSoort !== "vakken") return weiger("dragerGeen");
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, drager: g.drager } : n)));
          break;
        case "dragerSoort":
          // MA5: niveau 1 ligt op de bodem
          if (cel.stap.niveau === 0) return weiger("drager");
          // LC2, DR10: boven een lade steun of richel; vakken niet (een cel met een lade heeft geen eigen ruimte)
          if (g.dragerSoort === "vakken" && ladeIn(cel.niveaus[cel.stap.niveau - 1])) return weiger("ladeVakken");
          // DR1: "steun" is de standaard: geen veld (G11: een ontwerp zonder dragerSoort geeft de uitvoer van 0.8.5).
          // DR2: een richel boven een te lage cel weigert de kaderregel hieronder ("Kies steunen").
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? (g.dragerSoort === "steun" ? zonder(n, "dragerSoort") : { ...n, dragerSoort: g.dragerSoort }) : n)));
          break;
        case "hoogte":
          // MA5: het bovenste niveau krijgt de rest
          if (cel.stap.niveau === cel.niveaus.length - 1) return weiger("hoogteBoven");
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? (g.waarde === null ? zonder(n, "hoogte") : { ...n, hoogte: vast(g.waarde) }) : n)));
          break;
        case "schuif":
          if (!bak) return weiger("geenBak");
          // MR19: drager lang; MR20: bij een schuifbak staan de lussen standaard uit
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i && bakIn(n) ? { ...n, ...(g.aan && j > 0 ? { drager: "lang" as const } : {}), module: { ...bakIn(n)!, schuif: g.aan, ...(g.aan ? { lussen: false } : {}) } } : n)));
          break;
        case "lussen":
          if (!bak) return weiger("geenBak");
          // GP1: lussen en de duimuitsparing samen kan niet: lussen aan haalt de duimuitsparing weg
          nieuw = wijzigBak(m, pad, (b) => (g.aan ? { ...zonder(zonder(b, "duim"), "straal"), lussen: true } : { ...b, lussen: false }));
          break;
        case "dikte": {
          // V301: een dikte van 1 tot en met 4, in stappen van 0,5
          if (g.waarde !== null && !DIKTEN.includes(g.waarde)) return weiger("dikte", { min: DIKTEN[0]!, max: DIKTEN[DIKTEN.length - 1]! });
          const zet = <T extends object>(x: T, veld: "dikte" | "dragerDikte"): T => (g.waarde === null ? zonder(x, veld as keyof T) : { ...x, [veld]: g.waarde });
          if (g.doel === "module") {
            const lade = ladeIn(cel.niveau);
            // DI1: een losse bak of een lade (een inzet is vouwkarton: geen eigen borddikte)
            if (!bak && !lade) return weiger("dikteGeen");
            nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, module: zet((bak ?? lade)!, "dikte") } : n)));
          } else if (g.doel === "drager") {
            // MA5: niveau 1 ligt op de bodem en heeft geen drager
            if (cel.stap.niveau === 0) return weiger("drager");
            nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? zet(n, "dragerDikte") : n)));
          } else if (g.doel === "deur") {
            const deur = deurIn(cel.niveau);
            if (!deur) return weiger("dikteGeen");
            nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, deur: zet(deur, "dikte") } : n)));
          } else {
            const dek = cel.niveau.dek;
            if (!dek) return weiger("geenDek");
            nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, dek: zet(dek, g.doel === "dek" ? "dikte" : "dragerDikte") } : n)));
          }
          break;
        }
        case "speling":
          if (!bak) return weiger("geenBak");
          nieuw = wijzigBak(m, pad, (b) => (g.waarde === null ? zonder(b, "speling") : { ...b, speling: vast(g.waarde) }));
          break;
        case "knop": {
          // GP4, MU21: de knop van de lade (in het front) of van het dekseltje of de klep; alleen bij de greep knop
          // GP5 (0.9.6, V578; O-096-8): met een doel de knop van dat deel; zonder doel de eerste knop van de cel (G22)
          const lade = g.doel && g.doel !== "module" ? undefined : ladeIn(cel.niveau);
          const dek = g.doel && g.doel !== "dek" ? undefined : cel.niveau.dek;
          const deur = g.doel && g.doel !== "deur" ? undefined : deurIn(cel.niveau);
          const eigenaar = lade?.greep === "knop" ? lade : deur?.greep === "knop" ? deur : dek?.greep === "knop" ? dek : undefined;
          if (!eigenaar) return weiger("geenKnop");
          const knop: KnopMaat = { ...eigenaar.knop };
          for (const k of ["doorsnee", "hoogte"] as const) {
            const w = g[k];
            if (w === null) delete knop[k];
            else if (w !== undefined) knop[k] = vast(w);
          }
          const met = <T extends { knop?: KnopMaat }>(x: T): T => (Object.keys(knop).length ? { ...x, knop } : zonder(x, "knop"));
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j !== i ? n : eigenaar === lade ? { ...n, module: met(lade!) } : eigenaar === deur ? { ...n, deur: met(deur!) } : { ...n, dek: met(dek!) })));
          break;
        }
        case "frontplaat": {
          // FP1, V449 (0.9.5): de frontplaat van een lade in een cel, standaard 3, eigen dikte 1–4 (27.23)
          const lade = ladeIn(cel.niveau);
          if (!lade) return weiger("frontplaatGeen");
          if (g.dikte !== undefined && g.dikte !== null && !DIKTEN.includes(g.dikte)) return weiger("dikte", { min: DIKTEN[0]!, max: DIKTEN[DIKTEN.length - 1]! });
          const aan = g.aan ?? (g.dikte !== undefined ? true : !lade.frontplaat);
          if (aan) {
            // FP1: geen frontplaat op een lade in een losse bak (zij steekt d + 2p, standaard 3,4, in de speling van 1,1)
            if (pad.split("/").slice(0, -1).some((_, i, a) => bakIn(celOp(m, a.slice(0, i + 1).join("/"))?.niveau)))
              return weiger("frontplaatBak", { uitsteek: frontplaatUitsteek(g.dikte ?? lade.frontplaat?.dikte, dikten(o).p) });
            // FP1: geen halve maan met een frontplaat (de bogen van de plaat en het front liggen d + spleet uit elkaar)
            if (lade.greep === "halveMaan") return weiger("frontplaatMaan");
          }
          // FP1, DI6: de standaard (3) is geen eigen dikte
          const dikte = g.dikte === undefined ? lade.frontplaat?.dikte : g.dikte === null || g.dikte === FRONTPLAAT_DIKTE ? undefined : g.dikte;
          // SI3 (0.9.6, V538): zonder frontplaat geen etiketvak op de lade: het gaat met de frontplaat mee weg
          const met: Lade = aan ? { ...lade, frontplaat: dikte !== undefined ? { dikte } : {} } : lade.etiketvak ? zonder(zonder(lade, "frontplaat"), "etiketvak") : zonder(lade, "frontplaat");
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, module: met } : n)));
          break;
        }
        case "dekSpeling": {
          // MS5, MS7, ME2: de speling per zijde van het dek; vastgezet of de pasregel
          const dek = cel.niveau.dek;
          if (!dek) return weiger("geenDek");
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, dek: g.waarde === null ? zonder(dek, "speling") : { ...dek, speling: vast(g.waarde) } } : n)));
          break;
        }
      }
    }
  }
  const uit: Ontwerp = { ...o, modulair: nieuw };
  // LR1, V447 (0.9.5): wat een gereedschap in de ruimte van een lade zet dat er niet mag (een schuifbak, lussen, een
  // derde niveau, een eigen ruimte, een bak in een bakje …): `ladeRuimte`. Wat al zo was (uit een bestand), telt niet.
  const ladeNa = ladeRuimteFouten(nieuw);
  if (ladeNa.size) {
    const ladeAl = ladeRuimteFouten(m0);
    for (const f of ladeNa) if (!ladeAl.has(f)) return weiger("ladeRuimte");
  }
  // LC1, DT1, MR22, V116 (bouwplan 0.8.6, stap M): LC1 en DT1 gelden ook na de lade of het deurtje: een gereedschap dat
  // een steun voor de opening zet, iets in de cel van een deurtje, de cel van haar buitenwand haalt (Vakken) of de rug
  // van een kast voor de opening zet (Basis), wordt geweigerd
  const moduleAl = moduleFouten(o);
  // LO3, V546 (0.9.6, stap D; V578, O-096-7): de gum op een lade midden in haar reeks laat twee volle openingen met een
  // leeg niveau ertussen achter (`openingBoven`): de eigen tekst zegt wat wel kan (van boven af weghalen)
  for (const [cel, w] of moduleFouten(uit)) if (!moduleAl.has(cel)) return g.soort === "gum" && w.reden === "weiger.openingBoven.reden" ? weiger("gumReeks") : w;
  // LN1–LN3, V444–V446 (0.9.5; MR22): de regels van een lade in een losse bak gelden ook na een ander gereedschap (de
  // schuif aan, de greep geen, een vast dek op de bak, het niveau boven de lade weg, een knop …). Wat al zo was, telt niet.
  const bakNa = ladeInBakFouten(uit);
  if (bakNa.size) {
    const bakAl = ladeInBakFouten(o);
    for (const [k, w] of bakNa) if (!bakAl.has(k)) return w;
  }
  // V120 (stap M, voorstel): een dekseltje of klep op een losse bak onder een vast dek kan niet open (INV5)
  const dekAl = dekOnderDek(o);
  const dekFout = dekOnderDek(uit).find((pad) => !dekAl.includes(pad));
  if (dekFout !== undefined) return weiger("dekOnderDek");
  // MR22: een gereedschap dat een kader breekt, wordt geweigerd. Een kader dat al gebroken was (door een maat), telt niet.
  const al = new Set(kaderFouten(o).map(kaderSleutel));
  const fout = kaderFouten(uit).find((f) => !al.has(kaderSleutel(f)));
  if (fout) return weiger(KADER_WEIGERING[fout.code], fout.waarden);
  // H27.27, SPI1, SPI3 (b), V381 (herstel na nakijken): de acrylspiegel van F of K3 heeft geen kader (de maat van de plaat
  // komt uit de template); een gereedschap waarna zij niet meer past (acrylspiegel-rand) of een schot, een module of een
  // geleider eronder raakt (acrylspiegel-ruimte), wordt geweigerd. Wat al zo was, telt niet (zoals MR22).
  if (nieuw.acrylspiegel) {
    const codes = (x: Ontwerp) => new Set(berekenTemplate(x).meldingen.map((w) => w.code));
    const na = codes(uit);
    const voor = na.has("acrylspiegel-ruimte") || na.has("acrylspiegel-rand") ? codes(o) : na;
    if (na.has("acrylspiegel-ruimte") && !voor.has("acrylspiegel-ruimte")) return weiger("spiegelRuimte");
    if (na.has("acrylspiegel-rand") && !voor.has("acrylspiegel-rand")) return weiger("spiegelRand");
  }
  return uit;
}

/**
 * LO3, V546 (0.9.6), MA8 (d): het aantal niveaus van het vak van de cel op `pad` voor het kader: een reeks lades boven
 * elkaar telt als één niveau (`telNiveaus`). Reeksen staan alleen in de ruimte van de doos (B9); elders: `aantal`.
 */
function getelNiveaus(o: Ontwerp, m: Modulair, pad: string, aantal: number): number {
  if (pad.includes("/")) return aantal;
  const vak = doosMaten({ ...o, modulair: m }).vakken.find((v) => v.niveaus.some((n) => n.pad === pad));
  return vak ? telNiveaus(vak.niveaus) : aantal;
}

/**
 * LO3, V546 (0.9.6): het gereedschap Lade "boven elkaar" op de lade in de cel op `pad` (een cel van de doos): een lade
 * aan dezelfde kant op het niveau boven de bovenste lade van de reeks. Is dat niveau er niet, dan komt het erbij, met
 * een afgeleide hoogte (MR18): het niveau en de lade in één stap. Het kader van 3 niveaus (MA8 d), de volle opening
 * (HS3, LK1) en de hoogte van de lade (LC6) toetst `pasToe` daarna, zoals bij elk gereedschap (MR22).
 */
function metLadeBoven(o: Ontwerp, m: Modulair, pad: string, vastOvernemen = true): Modulair | Weigering {
  const cel = celOp(m, pad);
  const lade = ladeIn(cel?.niveau);
  // B9 (V578, O-096-7): een reeks lades boven elkaar staat alleen in een vak van de doos zelf: een eigen tekst
  if (cel && lade && pad.includes("/")) return weiger("ladeBovenBak");
  if (!cel || !lade) return weiger("ladeBovenElkaar");
  // de bovenste lade van de reeks: de opeenvolgende niveaus met een lade aan dezelfde kant
  let top = cel.stap.niveau;
  while (ladeIn(cel.niveaus[top + 1])?.kant === lade.kant) top++;
  const doel = cel.niveaus[top + 1];
  // het niveau boven de reeks heeft al een lade (aan een andere kant) of een deurtje: niet stil vervangen
  if (doel && (ladeIn(doel) || deurIn(doel))) return weiger("ladeBovenElkaar");
  const doelPad = maakPad([{ ...cel.stap, niveau: top + 1 }]);
  // MU2: een nieuw niveau bovenop (zoals het gereedschap Niveau); LK1: de lade erin krijgt geen drager (ladeplank)
  // De reeks gaat door met gelijke lades: is de hoogte van de lade onder de bovenste vastgezet (ME1), dan krijgt het
  // niveau dat nu niet meer het bovenste is, dezelfde vastgezette hoogte; anders blijft zijn hoogte afgeleid (MR18)
  const onder = top > 0 && ladeIn(cel.niveaus[top - 1])?.kant === lade.kant ? cel.niveaus[top - 1]!.hoogte : undefined;
  const metNiveau = doel ? m : wijzigNiveaus(m, pad, (niveaus) => [...niveaus.map((n, j) => (j === top && vastOvernemen && onder?.status === "vastgezet" ? { ...n, hoogte: vast(onder.waarde) } : n)), { drager: "kort" }]);
  return metLade(o, metNiveau, doelPad, lade.kant);
}

/**
 * LO3 (0.9.6, O-096-6): neemt "Lade erboven" op `pad` een vastgezette hoogte over? Alleen dan is er een tweede poging met
 * de afgeleide hoogte: de bovenste lade van de reeks ligt op het bovenste niveau en de lade eronder is vastgezet.
 */
function ladeBovenVast(m: Modulair, pad: string): boolean {
  const cel = celOp(m, pad);
  const lade = ladeIn(cel?.niveau);
  if (!cel || !lade) return false;
  let top = cel.stap.niveau;
  while (ladeIn(cel.niveaus[top + 1])?.kant === lade.kant) top++;
  return !cel.niveaus[top + 1] && top > 0 && ladeIn(cel.niveaus[top - 1])?.kant === lade.kant && cel.niveaus[top - 1]!.hoogte?.status === "vastgezet";
}

/** LR1, V447 (bouwplan 0.9, 0.9.5): ten hoogste 2 niveaus per vak in de ruimte van een lade. */
export const LADE_NIVEAUS = 2;

/**
 * LR1–LR3, B1 (0.9.5): de lade in de cel op `pad` of in een cel op weg ernaartoe: het pad van de cel van de lade, de lade
 * en hoe diep `pad` erin ligt (0 = de cel van de lade zelf, 1 = een cel in haar ruimte). Geen lade: undefined.
 */
function ladeBoven(m: Modulair, pad: string): { pad: string; lade: Lade; diep: number } | undefined {
  const stappen = leesPad(pad);
  if (!stappen) return undefined;
  let ruimte: Ruimte | undefined = m.ruimte;
  for (const [i, stap] of stappen.entries()) {
    if (!ruimte || (ruimte.vakindeling.rijen[stap.rij]?.vakken.length ?? 0) <= stap.vak) return undefined;
    const n = niveausVan(ruimte, stap.rij, stap.vak)[stap.niveau];
    if (!n) return undefined;
    const lade = ladeIn(n);
    if (lade) return { pad: maakPad(stappen.slice(0, i + 1)), lade, diep: stappen.length - i - 1 };
    ruimte = ruimteIn(n);
  }
  return undefined;
}

/**
 * LR1, V447 (0.9.5): een gereedschap dat iets in de ruimte van een lade zet dat er niet mag: een lade, een deurtje, een
 * klep, dekseltje of vast dek, een inzet, een plateau, een losse wand, een vrij gat, een schuifbak, lussen, een bak in
 * een bakje (`diep` > 1), een eigen ruimte (de drager vakken), en ook een magneet, venster, acrylspiegel, klepstop of
 * voorwerp (alleen een vak, een niveau, een schot en een bakje mogen).
 */
function nietInLade(g: Gereedschap, diep: number): boolean {
  switch (g.soort) {
    case "lade":
    case "deur":
    case "inzet":
    case "plateau":
    case "venster":
    case "acrylspiegel":
    case "klepstop":
    case "magneet":
    case "voorwerp":
    // SI1, SI3 (0.9.6): ook geen vulling en geen etiketvak in de ruimte van een lade
    case "vulling":
    case "etiketvak":
      return true;
    case "dek":
      return g.dek !== null;
    case "gat":
      return g.gat !== null;
    case "losseWand":
    case "schuif":
    case "lussen":
      return g.aan;
    case "bak":
      return !!g.schuif || diep > 1;
    case "greep":
      return g.greep === "lussen";
    case "dragerSoort":
      return g.dragerSoort === "vakken";
    default:
      return false;
  }
}

/**
 * LR1, V447 (0.9.5): de plaatsen in de ruimte van een lade die LR1 breken (een sleutel per plaats en soort): meer dan 2
 * niveaus in een vak; een dek, deurtje, vrij gat, eigen ruimte, drager vakken of een andere module dan een bakje in een
 * cel; een bakje met een schuif of lussen; iets in een bakje dat geen vak, niveau of schot is; een losse wand.
 */
function ladeRuimteFouten(m: Modulair): Set<string> {
  const uit = new Set<string>();
  for (const r of alleRuimtes(m)) {
    if (!r.lade) continue;
    const lr = r.ruimte;
    if (lr.losseWanden?.length) uit.add(`${r.pad}:wand`);
    lr.vakindeling.rijen.forEach((rij, ri) =>
      rij.vakken.forEach((_v, vi) => {
        const niveaus = niveausVan(lr, ri, vi);
        const plek = `${r.pad}/${ri}.${vi}`;
        if (niveaus.length > LADE_NIVEAUS) uit.add(`${plek}:niveaus`);
        niveaus.forEach((n, ni) => {
          const c = `${plek}.${ni}`;
          const bak = bakIn(n);
          if (n.dek || n.deur || n.ruimte || n.gaten?.length || n.dragerSoort === "vakken" || (n.module && !bak)) uit.add(`${c}:inhoud`);
          if (bak?.schuif || bak?.lussen) uit.add(`${c}:bakje`);
          if (bak && (bak.ruimte.losseWanden?.length || Object.values(bak.ruimte.inhoud).some((ns) => ns.some((x) => x.module || x.dek || x.deur || x.ruimte || x.gaten?.length)))) uit.add(`${c}:inBakje`);
        });
      }),
    );
  }
  return uit;
}

/**
 * LC1, DT1, V35, V116 (bouwplan 0.8.6, stap M): de lades en deurtjes in een cel van de doos die LC1 of DT1 breken, per
 * pad van hun cel: de cel raakt haar buitenwand niet (meer) (a); de rug van de kast ligt voor de opening (b); voor een
 * deurtje ook: een bak, vakken of een lade in de cel (celDeur), of een steun van het vak voor de opening (deurSteun; ook
 * de deksteunen van een klep).
 */
function moduleFouten(o: Ontwerp): Map<string, Weigering> {
  const uit = new Map<string, Weigering>();
  const m = o.modulair;
  if (!m || !heeftModule(m.ruimte)) return uit;
  const doos = doosMaten(o);
  const regel = BASIS[m.basis];
  for (const v of doos.vakken) {
    const wanden = buitenwanden(v, doos.netto);
    for (const n of v.niveaus) {
      const cel = celOp(m, n.pad);
      if (!cel) continue;
      const d = deurIn(cel.niveau);
      const l = ladeIn(cel.niveau);
      const kant = d?.kant ?? l?.kant;
      if (!kant) continue;
      const soort = d ? "deur" : "lade";
      // H27.25, DH1: een deurtje in een schot ligt niet in een buitenwand (de kaders deurSchot* gelden)
      if (d?.schot) {
        if (bakIn(cel.niveau) || cel.niveau.ruimte) uit.set(n.pad, weiger("celDeur"));
        else if (v.steunen.some((s) => s.niveau === cel.stap.niveau + 1 && s.zijde === kant)) uit.set(n.pad, weiger("deurSteun"));
        continue;
      }
      if (!wanden.some((w) => w.kant === kant)) uit.set(n.pad, weiger(`${soort}Buitenwand`));
      // LC1 (b); MG19 (bouwplan 0.8.7): achter ligt de rug van de kast (K2); voor ligt de voorklep K4: een knop raakt haar
      // RP2: de rug en de voorklep per basis uit de tabel BASIS (`${soort}Kast` of `${soort}MagneetRug`)
      else if (kant === "achter" && regel.rug) uit.set(n.pad, weiger(`${soort}${regel.rug}`));
      // FP1, V449 (0.9.5): een frontplaat aan de voorkant raakt de voorklep K4, zoals een knop. Stap E: zij gaat vóór
      // knopVoorklep, want de remedie daarvan ("Kies een lusje of een halve maan") helpt met een frontplaat niet (een
      // halve maan wordt geweigerd, frontplaatMaan; een lusje laat de frontplaat staan). Zonder frontplaat: zoals het was.
      else if (kant === "voor" && regel.voorklep && l?.frontplaat) uit.set(n.pad, weiger("frontplaatVoorklep"));
      else if (kant === "voor" && regel.voorklep && (d ?? l)?.greep === "knop") uit.set(n.pad, weiger("knopVoorklep"));
      else if (d && (bakIn(cel.niveau) || cel.niveau.ruimte || l)) uit.set(n.pad, weiger("celDeur"));
      else if (d && v.steunen.some((s) => s.niveau === cel.stap.niveau + 1 && s.zijde === kant)) uit.set(n.pad, weiger("deurSteun"));
    }
  }
  // OP2, V118 (stap M, voorstel): een wand met een volle opening (de wand wordt stroken, H11.4) heeft geen tweede opening
  // LK1 (0.9.5): met het vak, het niveau en het dek (voor de groep lades boven elkaar)
  const openingen = doos.vakken.flatMap((v) => v.niveaus.flatMap((n) => (n.lade ? [{ pad: n.pad, kant: n.lade.kant, vol: n.lade.vol, vak: `${v.rij}.${v.vak}`, niveau: n.niveau, dek: n.bron.dek?.soort, groep: !!n.ladeGroep }] : n.deur && !n.deur.schot ? [{ pad: n.pad, kant: n.deur.kant, vol: false, vak: `${v.rij}.${v.vak}`, niveau: n.niveau, dek: undefined, groep: false }] : [])));
  for (const x of openingen) {
    const wand = openingen.filter((y) => y.kant === x.kant);
    const vol = wand.filter((y) => y.vol);
    // HS3 (bouwplan 0.8.7, V115, K3): twee volle openingen boven elkaar in één wand: eigen weigering
    // LK1–LK3 (bouwplan 0.9, 6.4; was BL1)
    // LK1, B9: HS3 vervalt voor lades boven elkaar aan dezelfde kant (opeenvolgende niveaus van één vak, elk een volle
    // opening); iets anders ertussen: openingBoven. LO3, V546 (0.9.6): het aantal is vrij (was 2 of 3)
    const ketting = vol.length > 1 && ladeKetting(vol.map((y) => ({ vak: y.vak, niveau: y.niveau, lade: true, vol: true, ...(y.dek ? { dek: y.dek } : {}) })));
    if (vol.length > 1 && !ketting && !uit.has(x.pad)) uit.set(x.pad, weiger("openingBoven"));
    // OP2, V118, LK1: een deurtje (of een andere opening) naast of boven een volle opening blijft openingVol; de lades van
    // een groep (niets anders in die wand, `ladeGroep`) niet
    else if (wand.length > 1 && wand.some((y) => y.vol) && !x.groep && !uit.has(x.pad)) uit.set(x.pad, weiger("openingVol"));
  }
  return uit;
}

/**
 * V120 (bouwplan 0.8.6, stap M, voorstel): de cellen van de doos met een vast dek (een dichte bovenkant of een
 * tussenbodem) boven een losse bak met een dekseltje of klep: dat dek kan niet omhoog (INV5), zoals de lussen (V39).
 */
function dekOnderDek(o: Ontwerp): string[] {
  const m = o.modulair;
  if (!m) return [];
  const uit: string[] = [];
  for (const [sleutel, niveaus] of Object.entries(m.ruimte.inhoud))
    niveaus.forEach((n, i) => {
      const bak = bakIn(n);
      if (n.dek?.soort !== "vast" || !bak) return;
      if (Object.values(bak.ruimte.inhoud).some((ns) => ns.some((x) => x.dek && x.dek.soort !== "vast"))) uit.push(`${sleutel}.${i}`);
    });
  return uit;
}

/** LC1, DT1: staat er ergens in de doos een lade of een deurtje (in een cel van de doos). */
const heeftModule = (r: Ruimte): boolean => Object.values(r.inhoud).some((niveaus) => niveaus.some((n) => deurIn(n) || ladeIn(n)));

/** H12: het aantal vakken van een ruimte. */
const vakken = (r: Ruimte) => r.vakindeling.rijen.reduce((n, rij) => n + rij.vakken.length, 0);

/**
 * DR6, DR9 (bouwplan 0.8.6): de soort van de drager boven een cel volgt haar eigen ruimte. Meer dan één vak: de soort
 * is "vakken" (DR6). Eén vak: de eigen ruimte vervalt, de soort is weer steun, de zijden "geen" worden "kort" (DR9).
 * Een bak die in dat ene vak stond, staat daarna in de cel zelf (MA4: de inhoud verhuist mee).
 */
function normaliseerCel(m: Modulair, pad: string): Modulair {
  const cel = celOp(m, pad);
  const eigen = cel?.niveau.ruimte;
  if (!cel || !eigen) return m;
  const meer = vakken(eigen) > 1;
  const enig = Object.values(eigen.inhoud).flat();
  // één vak met meer dan een bak (niveaus) erin: de ruimte blijft (de inhoud zou anders verloren gaan, MA4)
  if (!meer && (enig.length > 1 || (enig[0] && Object.keys(enig[0]).some((k) => k !== "module")))) return m;
  return wijzigNiveaus(m, pad, (niveaus, i) =>
    niveaus.map((n, j) => {
      if (j === i) {
        const cel = meer ? n : { ...zonder(n, "ruimte"), ...(enig[0]?.module ? { module: enig[0].module } : {}) };
        // DR6, DR9: op het bovenste niveau draagt de eigen ruimte het dek: de deksteunen zijn van de soort vakken
        if (i < niveaus.length - 1 || !n.dek) return cel;
        const dek = meer ? { ...n.dek, dragerSoort: "vakken" as const } : zonder(n.dek, "dragerSoort");
        return { ...cel, dek: !meer && dek.drager === "geen" ? { ...dek, drager: "kort" as const } : dek };
      }
      if (j !== i + 1) return n;
      if (meer) return { ...n, dragerSoort: "vakken" as const };
      const steun = zonder(n, "dragerSoort");
      return steun.drager === "geen" ? { ...steun, drager: "kort" as const } : steun;
    }),
  );
}

/**
 * LN1, B2 (bouwplan 0.9, 0.9.5): de losse bak om de cel op `pad`: de eerste bak op de weg ernaartoe (zijn pad en de bak)
 * en `diep`: er ligt meer dan één laag om de cel (een bak in een bak, een bak in een eigen ruimte, een bakje). Geen bak
 * op de weg: undefined.
 */
function bakRond(m: Modulair, pad: string): { pad: string; bak: LosseBak; diep: boolean } | undefined {
  const stappen = leesPad(pad);
  if (!stappen || stappen.length < 2) return undefined;
  let ruimte: Ruimte | undefined = m.ruimte;
  let eerste: { pad: string; bak: LosseBak } | undefined;
  for (let i = 0; i < stappen.length - 1; i++) {
    const s = stappen[i]!;
    const n: Niveau | undefined = ruimte ? niveausVan(ruimte, s.rij, s.vak)[s.niveau] : undefined;
    if (!n) return undefined;
    const bak = bakIn(n);
    if (bak && !eerste) eerste = { pad: maakPad(stappen.slice(0, i + 1)), bak };
    ruimte = ruimteIn(n);
  }
  return eerste ? { ...eerste, diep: stappen.length > 2 } : undefined;
}

/** FP1, V449: hoe ver de frontplaat voor de wand uitsteekt: d + 2p (d ontbreekt of null = de standaard 3). */
const frontplaatUitsteek = (d: number | null | undefined, p: number): number => Math.round(((d ?? FRONTPLAAT_DIKTE) + 2 * p) * 1e6) / 1e6;

/** LN1: ligt rij `rij` in of naast een losse wand (de losse wand i ligt tussen rij i en rij i + 1, zoals BE1)? */
const naastLosseWand = (wanden: readonly number[] | undefined, rij: number) => (wanden ?? []).some((i) => rij === i || rij === i + 1);

/** LN3, MR20, GP3: de korte wanden van de bak (de lussen of de duimuitsparing), zoals `bouwBakken`: C als A.lengte ≥ A.breedte. */
const korteKanten = (bak: NonNullable<CelMaten["bak"]>): Kant[] => (bak.maten.bak.A.lengte >= bak.maten.bak.A.breedte ? ["links", "rechts"] : ["voor", "achter"]);

/**
 * LN1 (0.9.5): de bak in de cel `bakPad` van de doos en, in zijn ruimte, het vak en de maten van de cel `pad`. Geen bak
 * (of de cel ligt niet direct in zijn ruimte): undefined.
 */
function bakCelIn(doos: RuimteMaten, bakPad: string, pad: string): { bak: NonNullable<CelMaten["bak"]>; ruimte: RuimteMaten; vak: { x: number; y: number; b: number; h: number }; cel: CelMaten; erboven: CelMaten[] } | undefined {
  const bak = doos.vakken.flatMap((v) => v.niveaus).find((n) => n.pad === bakPad)?.bak;
  if (!bak) return undefined;
  for (const v of bak.ruimte.vakken) {
    const i = v.niveaus.findIndex((n) => n.pad === pad);
    // LN3: `erboven` = de cel van de lade en de niveaus erboven in hetzelfde vak (hun dekken liggen boven de lade)
    if (i >= 0) return { bak, ruimte: bak.ruimte, vak: { x: v.x, y: v.y, b: v.b, h: v.h }, cel: v.niveaus[i]!, erboven: v.niveaus.slice(i) };
  }
  return undefined;
}

/**
 * LN1–LN3, V444–V446 (bouwplan 0.9, 0.9.5): de lades in een losse bak die een regel van LN1 of LN3 breken, met een sleutel
 * per lade en regel (`pad|code`): ladeBakDiep, ladeInSchuifbak, ladeLosseWand, ladeBakGreep, ladeBakOnderDek, frontplaatBak
 * (FP1), ladeBakKnop, ladeBuitenwand (MR26 met de netto maat van de bak), ladeGreepwand, ladeKast en ladeMagneetRug (LC1 b,
 * MG19) en ladeBakDek (de bovenkant van het
 * beklede dek boven de lade ten minste 15 onder de rand bij lussen (MR20: de lus is 15 op de wand gelijmd), ten minste de
 * straal bij een duimuitsparing). Zonder lade in een bak: niets (en geen `doosMaten`).
 */
function ladeInBakFouten(o: Ontwerp): Map<string, Weigering> {
  const uit = new Map<string, Weigering>();
  const m = o.modulair;
  if (!m) return uit;
  const lades: { pad: string; lade: Lade; rond: NonNullable<ReturnType<typeof bakRond>> }[] = [];
  for (const r of alleRuimtes(m)) {
    // (een lade in de ruimte van een lade: ladeRuimte, LR1)
    if (r.pad === "" || r.lade) continue;
    for (const [sleutel, niveaus] of Object.entries(r.ruimte.inhoud))
      niveaus.forEach((n, i) => {
        const lade = ladeIn(n);
        if (!lade) return;
        const pad = `${r.pad}/${sleutel}.${i}`;
        const rond = bakRond(m, pad);
        if (rond) lades.push({ pad, lade, rond });
      });
  }
  if (lades.length === 0) return uit;
  const doos = doosMaten(o);
  const { t, p } = dikten(o);
  const fout = (pad: string, code: string, waarden?: Weigering["waarden"]) => uit.set(`${pad}|${code}`, weiger(code, waarden));
  for (const { pad, lade, rond } of lades) {
    if (rond.diep) {
      fout(pad, "ladeBakDiep");
      continue;
    }
    const bak = rond.bak;
    if (bak.schuif) fout(pad, "ladeInSchuifbak");
    const stap = leesPad(pad)!.at(-1)!;
    if (naastLosseWand(bak.ruimte.losseWanden, stap.rij)) fout(pad, "ladeLosseWand");
    const greep = bakGreep(bak);
    if (greep === "geen") fout(pad, "ladeBakGreep");
    if (celOp(m, rond.pad)?.niveau.dek?.soort === "vast") fout(pad, "ladeBakOnderDek");
    // FP1: de frontplaat steekt d + 2p in de speling tussen de bak en de doos
    if (lade.frontplaat) fout(pad, "frontplaatBak", { uitsteek: frontplaatUitsteek(lade.frontplaat.dikte, p) });
    // LN3, MS1: de knop steekt in de speling van 1,1
    if (lade.greep === "knop") fout(pad, "ladeBakKnop");
    const x = bakCelIn(doos, rond.pad, pad);
    if (!x) continue;
    const w = buitenwanden(x.vak, x.ruimte.netto).find((y) => y.kant === lade.kant);
    if (!w) fout(pad, "ladeBuitenwand");
    else if (korteKanten(x.bak).includes(lade.kant)) fout(pad, "ladeGreepwand");
    // LC1 (b), MG19; stap F (MT53, V456): de rug van de kast ligt ook achter een lade in een losse bak (LN1 zet alleen
    // LC1 (d) en MR28 uit), ook na het gereedschap Basis
    // RP2: ladeKast (scharnier) of ladeMagneetRug (magneet), uit de tabel BASIS
    const rug = BASIS[m.basis].rug;
    if (lade.kant === "achter" && rug) fout(pad, `lade${rug}`);
    // LN3, V446: het beklede dek boven de lade (de bovenkant van de drager + p + het dek met zijn papier): het dek van de
    // cel van de lade en elk dek (tussenbodem of dichte bovenkant) op een hoger niveau van hetzelfde vak van de bak
    if (greep !== "geen") {
      const grens = greep === "lussen" ? LUS.lijm : (bak.straal?.waarde ?? HALVE_MAAN);
      const teHoog = x.erboven.some((c) => c.dek !== undefined && c.dek.basis + c.dek.top + p + (c.bron.dek?.dikte ?? t) + 2 * p > x.ruimte.Hr - grens + 1e-9);
      if (teHoog) fout(pad, "ladeBakDek");
    }
  }
  return uit;
}

/**
 * H27, LC1, LC2, MR26 (bouwplan 0.8.6, MD16): een lade in de cel op `pad`, aan de kant `kant`; zonder kant: de eerste
 * buitenwand die mag, in de volgorde voor, rechts, achter, links, na de kant van de lade die er al staat. Het gereedschap
 * zet er een vast dek boven (een tussenbodem, of op het bovenste niveau een dichte bovenkant) en, op niveau 2 of hoger,
 * een tussenbodem eronder. De zijden van de drager onder het dek zijn afgeleid (cellen.ts, `ladeDrager`).
 */
function metLade(o: Ontwerp, m: Modulair, pad: string, kant?: Kant): Modulair | Weigering {
  const cel = celOp(m, pad);
  if (!cel) return weiger("cel");
  // LC1 (c), LN1, V444 (0.9.5): een lade in een cel van een losse bak, als die bak in een cel van de doos staat (B2) en
  // geen schuifbak is (MR19); een bak in een bak, een bak in een eigen ruimte of een bakje: ladeBakDiep. K5, MR26 (stap
  // L): een cel in de eigen ruimte van een cel van de doos (MD13) ook, als haar vak een buitenwand raakt; dieper (een
  // eigen ruimte in een eigen ruimte) niet
  const inBak = bakRond(m, pad);
  if (inBak?.diep) return weiger("ladeBakDiep");
  if (inBak?.bak.schuif) return weiger("ladeInSchuifbak");
  if (!inBak && cel.bakken > 1) return weiger("ladeVakken");
  if (bakIn(cel.niveau)) return weiger("celVol");
  if (inzetIn(cel.niveau)) return weiger("celInzet");
  // BE1, V379: geen lade in een cel met een plateau
  if (plateauIn(cel.niveau)) return weiger("celPlateau");
  // DR10, LC2: een cel met een eigen ruimte heeft geen lade
  if (cel.niveau.ruimte) return weiger("ladeVakken");
  if (inBak) {
    // LN1: niet in of naast een losse wand van de bak (27.25: zij schuift in een gleuf van de bak)
    if (naastLosseWand(cel.ruimte.losseWanden, cel.stap.rij)) return weiger("ladeLosseWand");
    // LN3, GP1: de bak moet eruit: lussen of een duimuitsparing
    if (bakGreep(inBak.bak) === "geen") return weiger("ladeBakGreep");
    // LN3, DK7: niet onder een vast dek van de doos (de bak kan er niet uit)
    if (celOp(m, inBak.pad)?.niveau.dek?.soort === "vast") return weiger("ladeBakOnderDek");
  }
  const doos = doosMaten({ ...o, modulair: m });
  // LN1, MR26: in een bak rekent de kant met de wanden en de netto maat van de bak
  const inRuimte = inBak ? bakCelIn(doos, inBak.pad, pad) : undefined;
  const v = inBak ? inRuimte?.vak : vakInDoos(doos, pad);
  if (!v) return weiger("cel");
  const wanden = buitenwanden(v, inRuimte ? inRuimte.ruimte.netto : doos.netto);
  // de reden waarom een kant niet kan; undefined: hij kan
  const kanNiet = (k: Kant): Weigering | undefined => {
    const w = wanden.find((x) => x.kant === k);
    // LC1 (a), MR26
    if (!w) return weiger("ladeBuitenwand");
    // LN3, MR20, GP3: in de korte wanden van de bak zitten de lussen of de duimuitsparing
    if (inRuimte && korteKanten(inRuimte.bak).includes(k)) return weiger("ladeGreepwand");
    // LC1 (b): de rug van de kast ligt voor de achterwand. LN1 zet alleen LC1 (d) en MR28 uit; stap F (MT53, V456): ook in
    // een losse bak (het open deksel staat achter de doos, boven de bak die LUCHT boven de rand hangt: INV5)
    // MG19 (bouwplan 0.8.7): de rug van de kast van de Magneetdoos (LN1: ook in een losse bak, zoals LC1 (b))
    // RP2: ladeKast (scharnier) of ladeMagneetRug (magneet), uit de tabel BASIS
    const rug = BASIS[m.basis].rug;
    if (k === "achter" && rug) return weiger(`lade${rug}`);
    if (inRuimte) return undefined;
    // OP2, V53 (stap I): een gedeeltelijke opening (uitsparing of gat) en een lade op niveau 2 of hoger kunnen; een
    // opening die niet past (OP3), weigert als kader (openingLaag, openingSmal)
    return undefined;
  };
  let gekozen: Kant;
  if (kant) {
    const fout = kanNiet(kant);
    if (fout) return fout;
    gekozen = kant;
  } else {
    // MR26, MU15: de volgende kant na de huidige (of de eerste), die de cel raakt en mag
    const nu = ladeIn(cel.niveau)?.kant;
    const start = nu ? LADE_KANTEN.indexOf(nu) + 1 : 0;
    const volgorde = LADE_KANTEN.map((_, i) => LADE_KANTEN[(start + i) % LADE_KANTEN.length]!);
    const kan = volgorde.find((k) => !kanNiet(k));
    if (!kan) return kanNiet(volgorde.find((k) => wanden.some((w) => w.kant === k)) ?? volgorde[0]!)!;
    gekozen = kan;
  }
  const oud = ladeIn(cel.niveau);
  const vastDek = (n: Niveau): Niveau => (n.dek?.soort === "vast" ? n : { ...n, dek: { soort: "vast" } });
  return wijzigNiveaus(m, pad, (niveaus, i) =>
    niveaus.map((n, j) => {
      // LC2: het dek boven de lade (vast); de lade zelf, met haar vakindeling en greep
      if (j === i) {
        const dek = vastDek(n);
        // LC2: de soort vakken kan niet boven een lade (op het bovenste niveau: de soort van de deksteunen)
        const dekZonderVakken = dek.dek?.dragerSoort === "vakken" ? { ...dek, dek: zonder(dek.dek, "dragerSoort") } : dek;
        return { ...dekZonderVakken, module: { ...(oud ?? {}), soort: "lade" as const, kant: gekozen } };
      }
      // LC2: een lade op niveau 2 of hoger ligt op een tussenbodem
      if (j === i - 1) return vastDek(n);
      // LC2: de drager boven de lade: steun of richel, geen vakken
      if (j === i + 1 && n.dragerSoort === "vakken") return zonder(n, "dragerSoort");
      return n;
    }),
  );
}

/**
 * H27, DT1, MU18 (bouwplan 0.8.6, MD10, MD16): een deurtje in de cel op `pad`, aan de kant `kant`; zonder kant: de
 * eerste buitenwand die mag, in de volgorde voor, rechts, achter, links, na de kant van het deurtje dat er al staat.
 * Alleen `scharnier` (een klik op een verticale rand): de scharnierzijde van het deurtje dat er staat.
 */
function metDeur(o: Ontwerp, m: Modulair, pad: string, kant?: Kant, scharnier?: DeurScharnier, schot?: boolean): Modulair | Weigering {
  const cel = celOp(m, pad);
  if (!cel) return weiger("cel");
  // DT1, LC1 (c): een cel in een losse bak of in de eigen ruimte van een cel staat niet aan een wand van de doos
  if (cel.bakken > 0) return weiger(bakIn(celOp(m, pad.split("/")[0]!)?.niveau) ? "deurInBak" : "deurVakken");
  if (cel.niveau.ruimte) return weiger("deurVakken");
  // DT1: een cel met een lade heeft geen deurtje
  if (ladeIn(cel.niveau)) return weiger("deurLade");
  // V116 (stap M): een cel met een losse bak heeft geen deurtje: de aanslag (DT5) steekt in de cel
  if (bakIn(cel.niveau)) return weiger("celVol");
  // BE1, V379, voorstel bij V372: een cel met een plateau heeft geen deurtje (de aanslag DT5 botst met de steunen rondom)
  if (plateauIn(cel.niveau)) return weiger("celPlateau");
  const oud = deurIn(cel.niveau);
  // MU18: een klik op een verticale rand van het deurtje: alleen de scharnierzijde
  if (oud && scharnier && !kant && schot === undefined) return wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, deur: { ...oud, scharnier } } : n)));
  const doos = doosMaten({ ...o, modulair: m });
  const v = doos.vakken.find((x) => x.rij === cel.stap.rij && x.vak === cel.stap.vak);
  if (!v) return weiger("cel");
  const wanden = buitenwanden(v, doos.netto);
  // H27.25, DH1: in een schot (een zijde zonder buitenwand); de kaders (deurSchotKruis, deurSchotCel, deurLosseWand,
  // valklepSchot) weigeren wat niet kan. Zonder `schot`: zoals het deurtje dat er staat.
  const inSchot = schot ?? oud?.schot ?? false;
  const kanNiet = (k: Kant): Weigering | undefined => {
    if (inSchot) {
      if (wanden.some((x) => x.kant === k)) return weiger("deurSchotGeen");
      if (v.steunen.some((s) => s.niveau === cel.stap.niveau + 1 && s.zijde === k)) return weiger("deurSteun");
      return undefined;
    }
    // DT1, LC1 (a), MR26
    if (!wanden.some((x) => x.kant === k)) return weiger("deurBuitenwand");
    // DT1, LC1 (b): de rug van de kast ligt voor de achterwand
    // MG19 (bouwplan 0.8.7): de rug van de kast van de Magneetdoos
    // RP2: deurKast (scharnier) of deurMagneetRug (magneet), uit de tabel BASIS
    const rug = BASIS[m.basis].rug;
    if (k === "achter" && rug) return weiger(`deur${rug}`);
    // DT1, V35: een steun van dit vak (een drager van het niveau of het dek boven de cel) staat voor de opening
    if (v.steunen.some((s) => s.niveau === cel.stap.niveau + 1 && s.zijde === k)) return weiger("deurSteun");
    return undefined;
  };
  let gekozen: Kant;
  if (kant) {
    const fout = kanNiet(kant);
    if (fout) return fout;
    gekozen = kant;
  } else {
    // MU18: de volgende wand na de huidige (of de eerste), die de cel raakt en mag
    // DH1: een klik op "In het schot" (of terug) begint bij de eerste zijde
    const start = oud && schot === undefined ? LADE_KANTEN.indexOf(oud.kant) + 1 : 0;
    const volgorde = LADE_KANTEN.map((_, i) => LADE_KANTEN[(start + i) % LADE_KANTEN.length]!);
    const kan = volgorde.find((k) => !kanNiet(k));
    if (!kan) return kanNiet(volgorde.find((k) => wanden.some((w) => w.kant === k)) ?? volgorde[0]!)!;
    gekozen = kan;
  }
  const { schot: _s, ...zonderSchot } = oud ?? ({} as Partial<Deur>);
  void _s;
  return wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, deur: { ...zonderSchot, kant: gekozen, scharnier: scharnier ?? oud?.scharnier ?? "links", ...(inSchot ? { schot: true } : {}) } } : n)));
}

/** H27.25, KT1: de hoek van een klepstop ligt tussen 90° en 120°; het aantal linten is 1 of 2. */
/** SI1 (V536): de dikte van de vulling na het gereedschap: undefined = geen vulling; zonder velden wisselt het aan (3) en uit. */
function nieuweVulling(g: Extract<Gereedschap, { soort: "vulling" }>, huidig: number | undefined): number | undefined {
  const aan = g.aan ?? (g.dikte !== undefined ? true : huidig === undefined);
  if (!aan) return undefined;
  return g.dikte === undefined ? (huidig ?? VULLING.dikte) : (g.dikte ?? VULLING.dikte);
}

function klepstopBereik(k: KlepStop | null): Weigering | undefined {
  if (k?.hoek !== undefined && (!Number.isFinite(k.hoek) || k.hoek < KLEPSTOP.min - 1e-9 || k.hoek > KLEPSTOP.max + 1e-9)) return weiger("klepstopBereik", { min: KLEPSTOP.min, max: KLEPSTOP.max });
  if (k?.linten !== undefined && k.linten !== 1 && k.linten !== 2) return weiger("klepstopBereik", { min: KLEPSTOP.min, max: KLEPSTOP.max });
  return undefined;
}

function zonder<T extends object, K extends keyof T>(x: T, sleutel: K): T {
  const { [sleutel]: _weg, ...rest } = x;
  void _weg;
  return rest as T;
}

/** MU4 (MB1): de cel waarop een gereedschap werkt, voor de geest en de weigering vóór de klik. */
export function kanToepassen(o: Ontwerp, g: Gereedschap, pad: string): Weigering | undefined {
  const uit = pasToe(o, g, pad);
  return isWeigering(uit) ? uit : undefined;
}

export type { Niveau };

/**
 * Bouwplan 0.8.6, B6 (MU20, O9): wat de gum in de cel `pad` weghaalt, voor de statusbalk; dezelfde volgorde als `pasToe`
 * (eerst de bak, dan het bovenste niveau). null: de gum weigert hier.
 */
export function gumDoel(o: Ontwerp, pad: string): "bak" | "lade" | "inzet" | "plateau" | "deur" | "dek" | "niveau" | null {
  const cel = celOp(o.modulair ?? STANDAARD_MODULAIR, pad);
  if (!cel) return null;
  if (cel.niveau.module) return cel.niveau.module.soort;
  // MR30 (bouwplan 0.8.6): na de module het deurtje, dan het dek
  if (cel.niveau.deur) return "deur";
  if (cel.niveau.dek) return "dek";
  return cel.niveaus.length > 1 && cel.stap.niveau === cel.niveaus.length - 1 ? "niveau" : null;
}

/** H27.27, VV6: de velden van de vorm van een venster (VV1), zonder lege velden (G21: een rechthoekig venster blijft zoals het was). */
function vormVelden(x: object): Partial<DekVenster> {
  const v = x as { vorm?: UitsnedeVorm; straal?: number; punten?: [number, number][]; bron?: "svg" };
  return { ...(v.vorm ? { vorm: v.vorm } : {}), ...(v.straal !== undefined ? { straal: v.straal } : {}), ...(v.punten ? { punten: v.punten.map(([a, b]) => [a, b] as [number, number]) } : {}), ...(v.bron ? { bron: v.bron } : {}) };
}

/** H27.27, SPI1: de nieuwe acrylspiegel na het gereedschap, of null (uit). */
function nieuweSpiegel(g: Extract<Gereedschap, { soort: "acrylspiegel" }>, huidig: Acrylspiegel | undefined): Acrylspiegel | null {
  if (g.aan === false) return null;
  // een klik zonder keuze zet de acrylspiegel aan en weer uit (zoals het venster)
  if (g.aan === undefined && g.vorm === undefined && g.dikte === undefined && !g.standaard && huidig) return null;
  const vorm = g.vorm ?? (g.standaard ? undefined : huidig?.vorm);
  const dikte = g.dikte === null ? undefined : (g.dikte ?? huidig?.dikte);
  return { ...(vorm ? { vorm: kopie(vorm) } : {}), ...(dikte !== undefined ? { dikte } : {}) };
}

/**
 * H27.27, SPI1–SPI3, V369, V384 (0.9.4): de acrylspiegel van de klep of het dekseltje op `pad`, of (pad "") van het deksel
 * F of K3. Geweigerd: geen klep of dekseltje (een schuifdeksel, een vast dek, een valse bodem, een tussenbodem) of een
 * basis zonder deksel (spiegelDek); met een venster (spiegelVenster); een dekseltje met een knop (spiegelKnop); minder dan
 * 15 rondom of 5 tot het scharnier, het lipje, de knop of de magneet (spiegelRand). De dikte: zoals het karton (V301).
 */
function metAcrylspiegel(o: Ontwerp, m: Modulair, g: Extract<Gereedschap, { soort: "acrylspiegel" }>, pad: string): Modulair | Weigering {
  if (g.dikte !== undefined && g.dikte !== null && !DIKTEN.includes(g.dikte)) return weiger("dikte", { min: DIKTEN[0]!, max: DIKTEN[DIKTEN.length - 1]! });
  if (pad === "") {
    // SPI1, V384: het deksel F (de basis bak met deksel) of K3 (de basis scharnier en de basis magneet); uit kan altijd
    const a = nieuweSpiegel(g, m.acrylspiegel);
    if (!a) return zonder(m, "acrylspiegel");
    if (!ietsBoven(m)) return weiger("spiegelDek");
    const pl = basisSpiegelPlaat(berekenTemplate(o), m);
    if (!pl) return weiger("spiegelDek");
    if (!spiegelPlan(a, pl.L, pl.B, RONDOM)) return weiger("spiegelRand");
    return { ...m, acrylspiegel: a };
  }
  const cel = celOp(m, pad);
  if (!cel) return weiger("cel");
  const dek = cel.niveau.dek;
  if (!dek || !spiegelSoort(dek)) return weiger("spiegelDek");
  if (dek.venster) return weiger("spiegelVenster");
  if (dek.soort === "los" && dekGreep(dek.greep) === "knop") return weiger("spiegelKnop");
  const a = nieuweSpiegel(g, dek.acrylspiegel);
  const nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j !== i ? n : { ...n, dek: a ? { ...dek, acrylspiegel: a } : zonder(dek, "acrylspiegel") })));
  // SPI1: rondom 15 en 5 van het scharnier, het lipje, de knop en de magneet: het kader van de cel (één bron)
  if (a && kaderFouten({ ...o, modulair: nieuw }).some((f) => f.pad === pad && f.code === "spiegelRand")) return weiger("spiegelRand");
  return nieuw;
}

/**
 * H27.27, VM2, V375, ME1 (0.9.4): een greep op een wand van de doos: Li, Wi of Hi op een nieuwe waarde. Onder de maat die
 * de vakken met een voorwerp vragen: weigering `voorwerpMaat` ("Zet de maat van het voorwerp uit"). Verder verandert er
 * niets aan de invoer (MR22: een maat die een kader breekt, gaat door met een melding). Zonder voorwerp: geen vraag.
 */
export function zetDoosMaat(o: Ontwerp, naam: "Li" | "Wi" | "Hi", w: number): Ontwerp | Weigering {
  const min = doosVraag(o)[naam];
  if (min !== undefined && w < min - 1e-9) return weiger("voorwerpMaat", { maat: w, min });
  return { ...o, parameters: { ...o.parameters, [naam]: vast(w) } };
}
