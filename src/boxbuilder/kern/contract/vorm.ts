// Onderhoud 0.9.9, stap F2: het contract van een vorm (een basis met een eigen opbouw: src/boxbuilder/vormen/<naam>/). De
// gedeelde code roept een vorm alleen via het register aan (vormen.ts, vormen-regels.ts, vormen-handleiding.ts). Elke
// aansluiting is optioneel: ontbreekt zij, dan doet de gedeelde code wat zij voor een doos zonder vorm doet. Alleen typen.
// De lagen en de reden ervan: docs/0.9.9/aansluitingen.md.
import type { Sleutel } from "../../../i18n";
import type { Bouwplan } from "../bouwplan";
import type { ZwenkMaten } from "../../vormen/zwenk/regels";
import type { HStap, Tekst } from "../handleiding";
import type { Beelden, ReceptContext } from "../instructie/recept";
import type { Beeld, Beeldmodel } from "../instructie/handeling";
import type { Basis, BasisRegel } from "../modulair/basis";
import type { RompDeel } from "../modulair/module/gedeeld";
import type { BasisWissel } from "../modulair/basis-wissel";
import type { Kant, Modulair } from "../modulair/boom";
import type { EigenModule, ModuleRomp } from "../modulair/eigen-module";
import type { Gereedschap, Weigering } from "../modulair/gereedschap";
import type { BasisInvoer, RompKnoop, RompNaam } from "../modulair/romp-bediening";
import type { SchuifSleutel } from "../modulair/schuiven";
import type { Samenvoeging, Verbinding } from "../onderdelen";
import type { Ontwerp, Parameter, TemplateId } from "../ontwerp";
import type { Blok3D, Mat, Vec3 } from "../ruimte";
import type { Stand } from "../stand";
import type { Hulpmiddel, TemplateInfo, TemplateMelding, TemplateResultaat } from "../templates/type";

/** Wat een vorm in een resultaat zet: een veld van het plan (`TemplateResultaat.modulair`). */
export type MetPlan = Pick<TemplateResultaat, "modulair">;

/** De lichte laag (`vormen/<naam>/index.ts`): geen import van de regels, zodat elk bestand van de kern haar mag lezen. */
export interface Vorm {
  /** De waarde van `rompen` in de tabel BASIS die bij deze vorm hoort. */
  rompen?: BasisRegel["rompen"];
  /** Heeft dit resultaat deze vorm? */
  inResultaat?(r: MetPlan): boolean;
  /** H7: de naam van een romp voor de gebruiker; undefined: de naam van altijd ("Doos"). */
  rompNaam?(o: Pick<Ontwerp, "modulair">, romp: string): RompNaam | undefined;
  /** H7: de sleutel van de naam van meer gelijke rompen samen. */
  gelijkeRompen?: string;
  /** H7, 27.35 HB9: de naam van deze gelijke rompen samen ("Zwenkbak, laag 2"); undefined: `gelijkeRompen`. */
  groepNaam?(o: Pick<Ontwerp, "modulair">, rompen: readonly string[]): string | undefined;
  /** H7, 27.35 OB8, HB9: de romp van een blok zonder voorvoegsel dat niet bij de eerste romp hoort (een voetje onder de romp eronder). */
  rompVanBlok?(o: Pick<Ontwerp, "modulair">, code: string): string | undefined;
  /** H8, V592, 27.35 HB9 (0.9.12): meet het controleblok de echte breedte van de codes (lange codes met brede letters)? Ontbreekt: nee. */
  codesMeten?(o: Pick<Ontwerp, "modulair">): boolean;
  /** H7: de letters achter de code van een deel in een romp, met de sleutel van de naam ({n} = het tweede deel van het patroon). */
  letters?: readonly (readonly [RegExp, Sleutel])[];
  /** H4, ZN4 (V567): de bakken die ook dicht gebruikt worden: het voorvoegsel van hun blokken en hun lades aan de naad. */
  zwenkendeBakken?(r: MetPlan): readonly { voor: string; naadLades?: string[] }[];
  /** H4, 27.35 BN3, VG1 (0.9.12): de scharnieren die altijd eerst open gaan (een kap over de bakken, met wat erop draait): bij de toets met de bakken dicht staan zij open; ontbreekt: geen. */
  eerstOpen?(r: MetPlan): readonly string[];
  /** H1, RP1: de namen van de rompen, de eerste eerst (`segment`); ontbreekt: één romp. */
  rompNamen?(o: Ontwerp, segment: string): string[];
  /** H1, ZN1: de eigen Li, Wi en Hi van een romp met andere maten dan de invoer van de doos (een zwenkbak). */
  /** (27.35, MO5: `wandenDoor`: haar wanden C lopen naast een volle opening voor lades door tot de voorrand, zoals in de tabel BASIS.) */
  eigenMaat?(o: Ontwerp, romp: string): { Li: number; Wi: number; Hi: number; wandenDoor?: true } | undefined;
  /** H2, SI2, 27.35 OB8: de onderkant (karton: x en z) waar de voetjes onder komen, met het blok van de bodem; ontbreekt: de basisdoos. */
  grondplaat?(r: Pick<TemplateResultaat, "modulair" | "blokken">): { blok: Blok3D; min: [number, number]; max: [number, number] } | undefined;
  /** H1, V833: per romp haar plaats in het geheel: de matrix van haar eigen assen naar de dichte stand. */
  rompPlaatsen?(r: MetPlan): readonly { romp: string; matrix: Mat; voor: string }[];
  /** H5: de uitleg bij een onderdeel dat uit lagen karton op elkaar bestaat (de sleutel), of undefined. */
  lagenUitleg?(onderdeel: string): string | undefined;
  /** H5, ZN3: de uitleg van de stap die gaten door het beklede bord prikt, na het bekleden van de buitenkant; undefined: geen gaten. */
  gatenUitleg?(r: MetPlan, onderdeel: string): Tekst | undefined;
  /**
   * H5, ZN3: de splitpennen: hun maten, het gat en het aantal (de verbinding "splitpen" en de greep "splitpengat").
   * 27.35, HB3, BO6: met een samenvoeging: `inStap` = het aantal splitpennen van die stap (ontbreekt: de helft); `been`: de regel noemt de doorsnee en het been.
   * 27.35, AK7: `soorten`: de splitpennen van die stap per maat (ontbreekt: één maat); met een onderdeel als `stap`: `gat` of `gatTekst` ("3,5 / 4,5") van dat onderdeel.
   */
  splitpen?(r: MetPlan, stap?: string): ZwenkMaten["splitpen"] & { inStap?: number; been?: boolean; soorten?: { doorsnee: number; lengte: number; aantal: number }[]; gatTekst?: string };
  /** H6, 27.35 BO6, BO15, BO17: wat een stap van de vorm nog nodig heeft: hulpmiddelen en notities bij de kolom "Nodig". */
  stapNodig?(r: Pick<TemplateResultaat, "modulair" | "blokken" | "karton" | "meldingen">, s: Pick<HStap, "id" | "vormstap" | "samenvoeging" | "soort">): { hulp?: Tekst[]; notities?: Tekst[] } | undefined;
  /**
   * H6, RP5, ZN3, V601 (27.35, HB2, BO16): de notities van de vorm bij een stap van een losse doos (`deel`: haar romp). `naMontage`:
   * de eerste stap nadat de romp in het geheel kwam. `r` is het geheel.
   */
  rompNotities?(r: Pick<TemplateResultaat, "modulair" | "blokken" | "karton">, deel: RompDeel, s: Pick<HStap, "soort" | "onderdeel" | "fase" | "samenvoeging" | "vlak">, naMontage: boolean): Tekst[];
  /** H5, 27.35 HB3, BO14, BO15: de vorm schikt de stappen van het geheel (vóór de droogtijd en de nummers): een stap erbij, een andere plaats, een andere kop of uitleg. */
  stappen?(r: Pick<TemplateResultaat, "modulair" | "blokken" | "karton" | "scharnieren" | "lades">, uit: Omit<HStap, "nummer" | "aanzicht">[]): void;
  /** H5, 27.35 BO8: per code van een kartondeel de boorgaten van één exemplaar: x vanaf de linkerrand, y vanaf de onderrand (karton, van buiten gezien), d = de doorsnee; undefined: geen boren. */
  boorgaten?(r: Pick<TemplateResultaat, "modulair" | "blokken" | "karton">): Readonly<Record<string, readonly { x: number; y: number; d: number }[]>> | undefined;
  /** H6, V609: de kartondelen één keer op de tafel: altijd, of boven 45 delen. */
  eenKeerOpTafel?: "altijd" | "veel";
  /** H9: de sleutel van de naam van een maat van deze basis in de melding van het wisselen (RP6, V580). */
  maatNamen?: Readonly<Record<string, Sleutel>>;
  /** H9, V581: de naam van de groep met de binnenmaten in Eigenschappen; ontbreekt: "Bak". */
  binnenGroep?: Sleutel;
  /** H9, ZN2, V580: de meldingen van de kern die in de groep Basisdoos staan, bij de maten. */
  kaderMelding?: RegExp;
  /** H4, LO2: de grootste hoek (graden) waarover KB5 een scharnier van deze vorm toetst. */
  maxHoek?(r: MetPlan): Record<string, number>;
  /** H4, RP3 (V581): de romp van een scharnier dat niet naar zijn romp heet; undefined: geen. */
  rompVanScharnier?(o: Ontwerp, scharnier: string): string | undefined;
  /** H4, 27.35 BD7 (0.9.12): de naam van de schuif van een scharnier dat meer rompen samen beweegt (een trap); undefined: de naam van haar romp. */
  schuifRomp?(o: Ontwerp, scharnier: string): RompNaam | undefined;
  /** H4, V581: de naam (sleutel) van de schuif van een lade die bij geen romp hoort. */
  schuifNaam?(lade: string): SchuifSleutel | undefined;
  /** H5, LO1 (V600, V873): de sluiting loopt over de naad tussen twee rompen: één stap, met de naam van beide platen. */
  sluitingOverNaad?: true;
  /** H5, S5a (V618): de stuklijst en de handleiding noemen de lengte van het band voor een lus. */
  lusBand?: true;
  /** H5, LO1 (V597): de delen worden stuk voor stuk bekleed: het papier gaat mee rechtop en het linnen ligt eronder. */
  stukVoorStuk?: true;
  /** H5, 27.35 HB6 (0.9.12): ligt dit onderdeel bij het binnen bekleden los op zijn dak, de binnenkant boven (een schaal die nog niet aan de doos zit)? Ontbreekt: nee. */
  opKop?(r: MetPlan, onderdeel: string): boolean;
  /**
   * H6, 27.35 SA1, K8, N54 (0.9.12): bekleedt dit vlak de platen van een losse schaal, elk met een eigen vel? Dan gelden V954 (de omslag om de
   * vrije randen) en V956 (wat al geplakt is, blijft te zien) ook hier, en krijgt elk van twee gespiegelde vellen zijn eigen beelden. Ontbreekt: nee.
   */
  schaalVlak?(r: MetPlan, vlak: string): boolean;
  /** H6, LO1: de strook linnen van een scharnier is kort: hij ligt ook over de speling, en elk beeld kiest zijn camera. */
  korteStrook?: true;
  /** H6, LO1 (V623): zo ver ligt het front van de lade buiten de rompen terug. */
  ladeTerug?(r: MetPlan): number | undefined;
  /** H6, LO1: de romp staat dicht een kwartslag gedraaid: Li loopt langs z (de maatlijnen in 3D). */
  gedraaid?: true;
  /** H9, LO3 (V546): elke romp heeft een reeks lades: het paneel toont hun aantal en "Lade erboven". */
  ladeReeks?: true;
  /** H7, TO1: de delen van het geheel heten zoals die van deze oudere template (`deel.<template>.<code>`, H17). */
  deelNamenVan?: TemplateId;
  /** H1, TO1: het ontwerp met elke invoer die de formules van deze vorm nodig hebben (wat ontbreekt: de standaard). */
  volledigeInvoer?(o: Ontwerp): Ontwerp;
  /** H1, TO1: Li, Wi en Hi van een romp als zij niet de invoer zijn (alle rompen gelijk: de torenbak). */
  bakMaat?(o: Ontwerp): { Li: number; Wi: number; Hi: number };
  /** H1, BT1, BT3: de helft van een romp (A staat vast, B draait mee). */
  rompHelft?(o: Ontwerp, romp: string): "A" | "B" | undefined;
  /** H1, M9 (V581): staat het geheel gespiegeld (voor en achter gewisseld)? */
  gespiegeld?(o: Ontwerp): boolean;
  /** H5, TO1: deze samenvoeging is één stap voor alle rompen: zonder "× n". */
  eenKeer?: readonly string[];
  /** H6, TO1, RP5 (V588): de rompen gaan per laag het geheel in, elk als een losse, al afgewerkte bak. */
  bakkenPerLaag?: true;
  /** H6, V588: het voorvoegsel van de scharnieren die in een romp zitten (zij blijven dicht als het geheel open staat). */
  scharnierenInRomp?(r: MetPlan): readonly string[];
  /** H1, RP2, 27.35 ET3: de dichte wanden van een romp (geen lade, deurtje of vrij gat); ontbreekt: de tabel BASIS. */
  dichteWanden?(o: Pick<Ontwerp, "modulair">, romp: string): Kant[];
  /** H1, RP2, 27.35 ET3: de wanden van een romp waar een andere romp dicht voor staat; ontbreekt: de tabel BASIS. */
  naadWanden?(o: Ontwerp, romp: string): Kant[];
  /** H1, RP5, 27.35 OB7: wat rompen naast hun inhoud gelijk moeten hebben om één soort te zijn (de maten, de koppeling); ontbreekt: elke romp met een eigen maat gelijk. */
  soortSleutel?(o: Ontwerp, romp: string): string;
  /** H1, ZN1, 27.35 ET3: staat er iets op de rand van een romp met een eigen maat? Ontbreekt: nee (boven een zwenkbak ligt niets). */
  ietsOpRand?(o: Pick<Ontwerp, "modulair">, romp: string): boolean;
  /** H1, RP1, 27.35 AT1: de rompen die altijd dezelfde inhoud hebben als deze romp (zijzelf ook): een gereedschap in de ene geldt voor elk; ontbreekt: alleen zijzelf. */
  gelijkeInhoud?(o: Pick<Ontwerp, "modulair">, romp: string): readonly string[];
  /** H12, V4, 27.35 FA23: de grootste verhouding van een vak in deze romp, als de vorm daar een eigen regel voor heeft; undefined: de instelling (1 : 4). */
  vakregels?(o: Pick<Ontwerp, "modulair" | "instellingen">, romp: string): { vmax: number } | undefined;
  /** H1, SI3, 27.35 ET3: de wanden van een romp waar geen etiketvak kan (`romp` ontbreekt: de eerste romp; `o` mag het ontwerp vanuit de romp zijn); ontbreekt: de tabel BASIS. */
  etiketBedekt?(o: Pick<Ontwerp, "modulair">, romp: string | undefined): Kant[];
  /**
   * H10, 27.35 BO3, FA20 (0.9.12): een nieuw ontwerp dat de gebruiker vanaf een kaart opent: de velden die alleen een nieuw ontwerp
   * krijgt; ontbreekt: het ontwerp van de kaart zelf. Niet voor de kaart, een bestand of een voorbeeld.
   */
  nieuweKaart?(o: Ontwerp): Ontwerp;
  /** H8: de open stand in "Klaar" en op het voorblad, uit de stand van altijd (`standBij(r, 1)`). */
  openStand?(r: Pick<TemplateResultaat, "lades">, stand: Stand): Stand;
}

/** Wat de gedeelde code aan het bouwen van een vorm meegeeft. */
export interface BouwHulp {
  /** De bestaande motor voor één romp, in haar eigen assen (RP1). */
  berekenRomp(o: Ontwerp, romp?: string): TemplateResultaat;
  voegHulpmiddel(lijst: Hulpmiddel[], h: Hulpmiddel): void;
  /** MA4, MR22: de meldingen van een vak dat verdween met een module erin. */
  zonderVak(m: Modulair): TemplateMelding[];
}

/** `weiger` van het gereedschap (gereedschap.ts): de code met haar reden en remedie. */
export type Weiger = (code: string, waarden?: Weigering["waarden"]) => Weigering;

/** De laag van de regels (`vormen/<naam>/regels.ts`, register vormen-regels.ts): bouwen, bedienen en wisselen. */
export interface VormRegels {
  vorm: Vorm;
  /** H3: het gereedschap van de basis zelf (het hele ontwerp; `weiger` maakt een weigering uit een code). */
  gereedschap?: {
    soort: string;
    /** De code van de weigering bij een andere basis. */
    basis: string;
    pas(o: Ontwerp, g: object, weiger: Weiger): Ontwerp | Weigering;
  };
  /** H9: de invoer van de basis in Eigenschappen › Basisdoos (V574). */
  invoer?(m: Modulair, o: Ontwerp): BasisInvoer;
  /** H9, MU8: de knopen van het venster Opbouw die geen romp zijn (het middendeel), na de rompen. */
  eigenKnopen?(o: Ontwerp): RompKnoop[];
  /** H9, GP4 (V582): Greep op de lade buiten de rompen: haar greep wisselt. */
  wisselGreep?(o: Ontwerp): Gereedschap;
  /** H3, 27.35 MO6 (0.9.12): een romp als eigen module: haar binnenmaat en haar deel van de module, of een weigering. Plaatsen gaat met het gereedschap van de vorm. Ontbreekt: alleen een cel. */
  bewaarRomp?(o: Ontwerp, romp: string, weiger: Weiger): { maat: EigenModule["maat"]; romp: Omit<ModuleRomp, "basis"> } | Weigering;
  /** H3: de fouten tussen de rompen, elk met een sleutel: alleen een NIEUWE fout weigert (MR22). */
  fouten?(o: Ontwerp, weiger: Weiger): { sleutel: string; weigering: Weigering }[];
  /** H3, RP6 (V842): de weigering om van basis te wisselen zolang een andere romp inhoud heeft; ontbreekt: `basisRompen`. */
  basisRompen?: Weigering;
  /** H3, TO1, LO3 (V570): een andere remedie bij een kader dat in een romp breekt; undefined: de weigering zelf. */
  kaderRemedie?(uit: Weigering): Weigering | undefined;
  /** H3, MU15, MU18: de weigering als een lade of een deurtje in geen enkele wand kan. */
  geenKant?(eerste: Weigering): Weigering;
  /** H2: het hele resultaat van een ontwerp met deze vorm. */
  bouw?(o: Ontwerp, hulp: BouwHulp): TemplateResultaat;
  /** H2, MA2: het ontwerp zoals de template van de basisdoos het leest; ontbreekt: O1 of O2 met de vakken van de doos. */
  basisOntwerp?(o: Ontwerp): Ontwerp;
  /** H2, MR16: de kale basis van één romp als zij niet de basisdoos zelf is (een bak van de toren). */
  rompBasis?(o: Ontwerp, romp: string | undefined): TemplateResultaat;
  /** H2: de onderdelen en samenvoegingen; undefined: het bouwplan van de basisdoos en de modules. */
  bouwplan?(r: TemplateResultaat, bekleding: Parameters<TemplateInfo["bouwplan"]>[1]): Bouwplan | undefined;
  /** H5, RP5, 27.35 MO2, MO3: een romp als losse doos voor de handleiding, zoals de vorm haar bouwt (`los`: de kale losse doos); ontbreekt: `bereken(los)`. */
  losseDoos?(o: Ontwerp, romp: string, los: Ontwerp, bereken: (o: Ontwerp) => TemplateResultaat): { ontwerp: Ontwerp; r: TemplateResultaat };
  /** H6, LO2: de stand met de rompen open en de lades dicht. */
  rompenOpen?(r: TemplateResultaat): Stand;
  /** H6, V577, V619: de koppen van de splitpennen (geen karton, niet in `blokken`), voor 3D en de beelden. */
  koppen?(r: Pick<TemplateResultaat, "modulair" | "blokken">): Blok3D[];
  /** H4, V837: de stand van de schuif Alles in 3D (ook onder Uit elkaar). */
  inBeeld?(r: TemplateResultaat, s: Stand, uitElkaar: boolean): Stand;
  /** H2, V837: tot hoe hoog een losse bak in de romp met dit voorvoegsel mag stijgen; undefined: vrij. */
  plafond?(r: Pick<TemplateResultaat, "modulair" | "lades" | "blokken">, kist: { min: Vec3; max: Vec3 }, voor: string | undefined): number | undefined;
  /** H2, RP6: wisselen naar deze basis; `rest`: de doos zonder de velden van een vorm, `par`: een waarde van de template. */
  wissel?(o: Ontwerp, rest: Modulair, basis: Basis, par: (waarde: number) => Parameter): BasisWissel;
}

/** De laag van de handleiding (`vormen/<naam>/handleiding.ts`, register vormen-handleiding.ts). */
export interface VormHandleiding {
  vorm: Vorm;
  /** H6: de beelden van een samenvoeging met deze verbinding; 27.35, HB5 (0.9.12): undefined: de gedeelde beelden (dan is `uit` nog leeg). */
  samen?: Partial<Record<Verbinding, (c: ReceptContext, s: Samenvoeging, uit: Beelden, dicht: Blok3D[]) => Beeld[] | undefined>>;
  /** H6, N52 a (V786): de beelden van een bekleedstap, aangevuld door de vorm (de rompen dicht tijdens het bekleden). */
  bekleed?(c: Pick<ReceptContext, "r" | "alle" | "stap">, beelden: Beeld[]): Beeld[];
  /** H6: de beelden van een stap met deze greep of een eigen stap van de vorm (`HStap.vormstap`). */
  greep?: Partial<Record<string, (c: ReceptContext) => Beeld[]>>;
  /**
   * H6, RP5, 27.35 HB2, BO16: het samengestelde model van een doos met meer rompen bijwerken, met de namen en de nummers van het geheel:
   * wat de losse doos niet weet (boorgaten in een wand, een klep in een bak die al hangt). `stappen` en `model.stappen` hebben dezelfde volgorde.
   */
  werkBij?(o: Ontwerp, r: TemplateResultaat, model: Beeldmodel, stappen: HStap[]): void;
}
