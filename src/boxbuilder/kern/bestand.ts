// H9: een ontwerp wordt opgeslagen als één JSON-bestand (.boxbuilder, met schemaversie).
// Bouwplan H1: zod controleert het bestand bij openen; bij een fout een duidelijke melding.
import { z } from "zod";
import { INVOER, SCHEMAVERSIE, TEMPLATES, type Ontwerp } from "./ontwerp";
import { migreerBekleding } from "./bekleding/toewijzing";
import { DIKTEN, ETIKET, VULLING, type Niveau, type Ruimte } from "./modulair/boom";
import { BASIS, BASISSEN } from "./modulair/basis";
import { zetOm } from "./modulair/zet-om";

const maat = z.number().finite();
const positief = maat.positive();
const nietNegatief = maat.nonnegative();

// H9.1: Parameter = waarde, bron, status.
const parameter = (waarde: z.ZodNumber) =>
  z.object({
    waarde,
    bron: z.enum(["template", "gebruiker", "nagemeten"]),
    status: z.enum(["afgeleid", "vastgezet"]),
  });

// bouwplan 0.8.7, MD19, MD20: een uitsnede van een inzet en haar voorwerp (een kopie van de maten)
const vormUitsnede = z.enum(["rechthoek", "afgerond", "cirkel", "ovaal", "veelhoek"]);
const punten = z.array(z.tuple([maat, maat]));
// H27.27, VV1 (0.9.4, V377): één vorm, gedeeld door de uitsnede, het vrije gat, de acrylspiegel (en het venster); de
// velden in twee delen, zodat de uitsnede haar velden en hun volgorde houdt (het bestand verandert niet, G21)
const vormMaat = {
  vorm: vormUitsnede,
  x: maat,
  y: maat,
  l: positief,
  b: positief,
  straal: nietNegatief.optional(),
  punten: punten.optional(),
  draai: maat.optional(),
};
// hotfix 0.9.1, SV8 (G21): een ingelezen SVG-vorm; beide optioneel
const vormBron = { naam: z.string().max(80).optional(), bron: z.literal("svg").optional() };
const vorm = z.object({ ...vormMaat, ...vormBron });
// MD20, IZ5: een voorwerp uit de voorwerpenlijst (een kopie van de maten); H27.27, VM1: ook in een vak
const voorwerp = z.object({ id: z.string(), naam: z.string().max(80), vorm: vormUitsnede, l: positief, b: positief, h: positief });
const uitsnede = z.object({
  ...vormMaat,
  soort: z.enum(["open", "lippen"]),
  vinger: z.boolean().optional(),
  voorwerp: voorwerp.optional(),
  speling: nietNegatief.optional(),
  ...vormBron,
});
// H27.27, SPI1–SPI3 (0.9.4, V377): de acrylspiegel; de vorm ontbreekt = een rechthoek, de dikte ontbreekt = 1
const acrylspiegel = z.object({ vorm: vorm.optional(), dikte: positief.optional() });

const punt3 = z.object({ x: maat, y: maat, z: maat });

// H12, plan 0.2 2.2: vakindeling. H27.27, VM1 (0.9.4, V377): + het voorwerp (een kopie) en de maat van het voorwerp
const vak = z.object({ aandeel: positief, vastMm: positief.optional(), voorwerp: voorwerp.optional(), voorwerpMaat: z.boolean().optional() });
const vakindeling = z.object({
  richting: z.enum(["lengte", "breedte"]),
  methode: z.enum(["doorlopend", "kruis"]),
  rijen: z.array(z.object({ aandeel: positief, vastMm: positief.optional(), vakken: z.array(vak).min(1) })),
});

// H27, MA1, MA4, MA5 (bouwplan 0.8.5, MD1–MD4; G2: het veld is optioneel): de boom van de modulaire doos.
type RuimteSchema = z.ZodType<Ruimte>;
// bouwplan 0.8.6, GP4, MD12: de maat van een knop (doorsnee × hoogte)
// MD24 (bouwplan 0.8.7): een magneet op een module; MG22: ten hoogste 2 paren in een ladevanger
const moduleMagneet = z.object({
  magneet: z.object({ vorm: z.enum(["blok", "schijf"]), l: positief, b: positief, d: positief }),
  paar: z.enum(["magneet", "staal"]),
  plaats: z.array(z.object({ x: nietNegatief, y: nietNegatief })).max(2).optional(),
});
// H27.23, DI1, DI5, V301 (bouwplan 0.9, 0.9.2): een eigen dikte van 1 tot en met 4, in stappen van 0,5
const eigenDikte = z.number().refine((d) => DIKTEN.includes(d), { params: { fout: "onbekende-waarde" } });
// H27.25, KT1, KT2 (V318, V330): de klepstop: de hoek 90–120 en 1 of 2 linten
const klepstop = z.object({ hoek: z.number().min(90).max(120).optional(), linten: z.union([z.literal(1), z.literal(2)]).optional() });
const knopMaat = z.object({ doorsnee: parameter(positief).optional(), hoogte: parameter(positief).optional() });
// 27.31, SI1 (0.9.6, V536, V542): de dikte van de vulling van een gevuld dek of deksel: 1 tot en met 5
const vulling = z.number().min(VULLING.min).max(VULLING.max);
// 27.31, SI3 (0.9.6, V538, V542): het etiketvak: het venster (ten minste 10 × 10), de rand en de plaats; elk veld optioneel
const etiketVelden = { venster: z.object({ b: z.number().min(ETIKET.min), h: z.number().min(ETIKET.min) }).optional(), rand: positief.optional(), plaats: z.object({ x: maat, y: maat }).optional() };
// SI3: op een frontplaat (de lade); op een wand van het vak (met de kant)
const etiketLade = z.object(etiketVelden);
const etiketWand = z.object({ kant: z.enum(["voor", "achter", "links", "rechts"]), ...etiketVelden });
// 27.31, SI2 (0.9.6, V537, V542): de voetjes: blokjes van grijsbord of gekocht (doorsnee en hoogte)
const voetjes = z.union([z.object({ soort: z.literal("blokjes") }), z.object({ soort: z.literal("gekocht"), doorsnee: positief.optional(), hoogte: positief.optional() })]);
// 27.31, EG3 (0.9.6, V535): het schema van een cel (een niveau van een vak, MA5) heeft een naam: het ontwerp en de eigen
// modules (modules.json) lezen een cel met hetzelfde schema, met dezelfde melding over onbekende velden (G21). De
// velden en hun volgorde zijn die van vóór 0.9.6: een bestand leest en schrijft letter voor letter gelijk (G22).
export const celSchema: z.ZodType<Niveau> = z.lazy(
  () =>
    z.object({
      hoogte: parameter(positief).optional(),
      // bouwplan 0.8.6, MD17: de zijden "geen" (alleen bij de soort vakken) en de soort van de drager
      drager: z.enum(["kort", "lang", "rondom", "geen"]).optional(),
      dragerSoort: z.enum(["steun", "richel", "vakken"]).optional(),
      // H27.23, DI1, DI2: de eigen dikte van de drager van het niveau
      dragerDikte: eigenDikte.optional(),
      module: z
        .union([
          z.object({ soort: z.literal("bak"), ruimte, lussen: z.boolean().optional(), schuif: z.boolean().optional(), speling: parameter(nietNegatief).optional(), duim: z.boolean().optional(), straal: parameter(positief).optional(), dikte: eigenDikte.optional() }),
          // bouwplan 0.8.6, MD8: een lade met haar kant, vakindeling (LC5) en greep (GP1)
          // LR1, FP1, V457 (0.9.5, G21): + de eigen ruimte en de frontplaat, achteraan (de tekst van een oude lade
          // blijft gelijk); B1: geen refine voor ruimte + vakindeling (LR3: de weigering ladeVakindeling)
          z.object({ soort: z.literal("lade"), kant: z.enum(["voor", "achter", "links", "rechts"]), vakindeling: vakindeling.optional(), greep: z.enum(["lusje", "halveMaan", "knop"]).optional(), knop: knopMaat.optional(), straal: parameter(positief).optional() , vanger: moduleMagneet.optional(), dikte: eigenDikte.optional(), ruimte: ruimte.optional(), frontplaat: z.object({ dikte: eigenDikte.optional() }).optional(), etiketvak: etiketLade.optional() }),
          // bouwplan 0.8.7, MD18, MD19, MD20: een gevouwen inzet met haar uitsnedes
          z.object({ soort: z.literal("inzet"), materiaal: z.string().max(80).optional(), hoogte: parameter(positief).optional(), speling: parameter(nietNegatief).optional(), uitsnedes: z.array(uitsnede) }),
          // H27.27, BE1–BE3 (0.9.4, V377): een plateau van grijsbord met 1, 2 of 3 lagen; het gat met een voorwerp
          z.object({ soort: z.literal("plateau"), type: z.enum(["bed", "door"]), lagen: z.union([z.literal(1), z.literal(2), z.literal(3)]), uitsnede: uitsnede.optional(), speling: parameter(nietNegatief).optional() }),
        ])
        .optional(),
      // bouwplan 0.8.6, MD7, MD9: het dek op de cel
      dek: z
        .object({
          // H27.25, VZ1, SF1 (V330): + vals en schuif
          soort: z.enum(["vast", "los", "klep", "vals", "schuif"]),
          drager: z.enum(["kort", "lang", "rondom", "geen"]).optional(),
          dragerSoort: z.enum(["steun", "richel", "vakken"]).optional(),
          kant: z.enum(["links", "rechts", "achter", "voor"]).optional(),
          // bouwplan 0.8.6, GP1, GP4, MD12: lipje of knop, met de maat van de knop; SF3, V360: + duim (alleen bij
          // een schuifdeksel), met de straal (GP3, V86)
          greep: z.enum(["lipje", "knop", "duim"]).optional(),
          knop: knopMaat.optional(),
          straal: parameter(positief).optional(),
          speling: parameter(nietNegatief).optional(),
          // bouwplan 0.8.7, MD24, MG23: de magneet onder de vrije rand
          magneet: moduleMagneet.optional(),
          // bouwplan 0.8.7, MD25, VN1: het venster (x, y vanaf de linker- en de voorrand), met of zonder folie
          // H27.27, VV6 (0.9.4, V377): + de vorm van het venster (VV1); ontbreekt = een rechthoek
          venster: z.object({ x: z.number().nonnegative(), y: z.number().nonnegative(), l: z.number().positive(), b: z.number().positive(), folie: z.boolean().optional(), vorm: vormUitsnede.optional(), straal: nietNegatief.optional(), punten: punten.optional(), bron: z.literal("svg").optional() }).optional(),
          // H27.23, DI1: de eigen dikte van het dek en van zijn deksteunen (en de scharniersteun, V298)
          dikte: eigenDikte.optional(),
          dragerDikte: eigenDikte.optional(),
          // H27.25, KT1: de klepstop van een klep
          klepstop: klepstop.optional(),
          // H27.27, SPI1 (0.9.4, V377): de acrylspiegel van een klep of een dekseltje
          acrylspiegel: acrylspiegel.optional(),
          // 27.31, SI1 (0.9.6, V542): de vulling van een klep of een dekseltje (achteraan: een oud dek blijft gelijk)
          vulling: vulling.optional(),
        })
        // SF3, V360 (G21): de duimuitsparing alleen bij een schuifdeksel
        .refine((d) => d.greep !== "duim" || d.soort === "schuif", { message: "SF3: een duimuitsparing alleen bij een schuifdeksel", path: ["greep"] })
        .optional(),
      // bouwplan 0.8.6, MD10, MD16: het deurtje van de cel: de wand, de scharnierzijde en de greep (GP1)
      deur: z
        .object({
          kant: z.enum(["voor", "achter", "links", "rechts"]),
          // H27.25, VL1 (V330): + onder en boven (de valklep)
          scharnier: z.enum(["links", "rechts", "onder", "boven"]),
          greep: z.enum(["lipje", "knop"]).optional(),
          knop: knopMaat.optional(),
          // bouwplan 0.8.7, MD24, MG24: de magneet in de aanslag
          magneet: moduleMagneet.optional(),
          // H27.23, DI1: de eigen dikte van het deurtje
          dikte: eigenDikte.optional(),
          // H27.25, VL2, DH1 (V330): de klepstop van een valklep onder; het deurtje in een schot
          klepstop: z.union([klepstop, z.literal("geen")]).optional(),
          schot: z.boolean().optional(),
        })
        .optional(),
      // bouwplan 0.8.6, MD13: de eigen ruimte van de cel
      ruimte: ruimte.optional(),
      // H27.27, VV5 (0.9.4, V377): de vrije gaten in een wand of een schot van de cel
      gaten: z.array(z.object({ kant: z.enum(["voor", "achter", "links", "rechts"]), schot: z.literal(true).optional(), vorm })).optional(),
      // 27.31, SI3 (0.9.6, V542): het etiketvak op een wand van het vak
      etiketvak: etiketWand.optional(),
    })
) as z.ZodType<Niveau>;
const ruimte: RuimteSchema = z.lazy(() =>
  z.object({
    vakindeling,
    inhoud: z.record(
      z.string().regex(/^\d+\.\d+$/),
      z
        .array(
          celSchema,
        )
        .min(1),
    ),
    // H27.25, LW1 (V330): de doorlopende schotten die los zijn
    losseWanden: z.array(z.number().int().nonnegative()).optional(),
    // 27.35, MO3 (0.9.12): het doorlopende schot met een handvat; de uitsteek 25 tot en met 80
    handvat: z.object({ schot: z.number().int().nonnegative(), uitsteek: z.number().min(25).max(80).optional() }).strict().optional(),
  }),
) as RuimteSchema;
// H27.25, KT1 (V330): de klepstop van het deksel of de voorklep van de basis
// H27.27, SPI1 (0.9.4, V377): de acrylspiegel van het deksel F of K3
// 27.31, SI1, SI2 (0.9.6, V542): de vulling van het deksel F en de voetjes; elk optioneel, achteraan
// 27.31, RP1 (0.9.6, V515): de andere rompen onder hun naam (toren: laag2 … laag12), elk met een eigen ruimte; alleen bij
// een basis met meer rompen (de tabel BASIS). Het veld is optioneel: een bestand zonder is zoals vóór 0.9.6 (G2, G22).
// LO1 (0.9.6): de rechter romp van de ladetoren heet rompRechts
// ZN1 (0.9.6): de twee bakken van de zwenkniveaus heten zwenkLinks en zwenkRechts
// 27.35, GG2 (0.9.12): elke andere romp van de opbouw heet r1, r2, …
const rompNaam = z.string().regex(/^(laag([2-9]|1[0-2])|rompRechts|zwenkLinks|zwenkRechts|r[1-9]\d{0,2})$/);
// 27.35, GG3 (0.9.12): de opbouw van de zwenkdoos: de knopen (ouder, soort, plaats, koppeling, titel, maten, korter, gelijkAan)
// en de armstellen (AK7: 2 tot en met 4 lagen, 10 tot en met 25 breed; ZN3: splitpen 2 tot en met 8). Een waarde buiten deze lijst wordt geweigerd (strict).
const knoopNaam = z.string().regex(/^(bak|zwenkLinks|zwenkRechts|r[1-9]\d{0,2})$/);
const plaats = z.union([z.object({ op: z.enum(["links", "midden", "rechts", "heleRand"]) }).strict(), z.object({ rand: z.enum(["voor", "achter"]) }).strict(), z.object({ cel: z.string() }).strict()]);
const koppeling = z.discriminatedUnion("soort", [
  z.object({ soort: z.literal("vast") }).strict(),
  z.object({ soort: z.literal("los"), speling: maat.nonnegative().optional() }).strict(),
  z.object({ soort: z.literal("zwenk"), armstel: z.string().regex(/^a[1-9]\d{0,2}$/) }).strict(),
  z.object({ soort: z.literal("scharnier"), hoek: positief.optional() }).strict(),
]);
const knoop = z.object({ ouder: knoopNaam.optional(), soort: z.enum(["bak", "schaal"]).optional(), plaats, koppeling, titel: z.string().max(60).optional(), maten: z.object({ Li: positief.optional(), Wi: positief.optional(), Hi: positief.optional() }).strict().optional(), korter: maat.nonnegative().optional(), gelijkAan: knoopNaam.optional() }).strict();
const armstel = z.object({ soort: z.enum(["ketting", "trap"]), lagen: z.number().int().min(2).max(4).optional(), breedte: maat.min(10).max(25).optional(), splitpen: maat.min(2).max(8).optional(), openHoek: positief.optional(), nok: z.literal(false).optional() }).strict();
const opbouw = z.object({ knopen: z.record(knoopNaam, knoop), armstellen: z.record(z.string().regex(/^a[1-9]\d{0,2}$/), armstel).optional(), onder: knoopNaam.optional(), kap: z.object({ sluiting: z.enum(["penLus", "lint", "magneet"]).optional(), aantal: z.union([z.literal(1), z.literal(2)]).optional(), handvat: z.literal(true).optional() }).strict().optional() }).strict(); // (SA4, SA5: de kap)
// 27.31, ZN1, ZN3 (0.9.6, V525, V529): de zwenkniveaus: de hoogte van de bakken en de doorsnee van de splitpen; elk veld optioneel
const zwenk = z.object({ hb: positief.optional(), splitpen: positief.optional(), opbouw: opbouw.optional(), gaten: z.literal("boren").optional(), been: maat.min(8).max(25).optional() }); // (27.35, BO5: het been 8 tot en met 25)
// 27.31, LO1 (0.9.6, V531): het middendeel van de ladetoren: de diepte, de lade onderin en de sluiting; elk veld optioneel
const ladetoren = z.object({ dm: positief.optional(), lade: z.object({ hoogte: positief.optional(), greep: z.enum(["lusje", "knop"]).optional() }).optional(), sluiting: z.enum(["penLus"]).optional() });
const modulair = z
  .object({ basis: z.enum(BASISSEN), deksel: z.boolean().optional(), ruimte, rompen: z.record(rompNaam, z.object({ ruimte })).optional(), ladetoren: ladetoren.optional(), zwenk: zwenk.optional(), klepstop: klepstop.optional(), acrylspiegel: acrylspiegel.optional(), vulling: vulling.optional(), voetjes: voetjes.optional() })
  .refine((m) => m.rompen === undefined || BASIS[m.basis].rompen !== "een", { message: "rompen: deze basis heeft één romp", path: ["rompen"] });
/**
 * 27.35, MO6 (0.9.12): het deel van een eigen module die een romp is (`modules.json`): de basis waar zij bij hoort, een stuk van de
 * opbouw (de knopen zonder ouder zijn de romp zelf; geen romp onder de doos, geen kap; KL4: geen scharnier) en de inhoud per romp. Elke ouder en elk armstel staat erin.
 */
export const moduleRompSchema = z.object({ basis: z.enum(BASISSEN), opbouw: opbouw.pick({ knopen: true, armstellen: true }), rompen: z.record(rompNaam, z.object({ ruimte })).optional() }).refine((m) => {
  const alle = Object.values(m.opbouw.knopen);
  return alle.some((k) => k.ouder === undefined) && alle.every((k) => k.soort !== "schaal" && k.koppeling.soort !== "scharnier" && (k.ouder === undefined || k.ouder in m.opbouw.knopen) && (k.koppeling.soort !== "zwenk" || k.koppeling.armstel in (m.opbouw.armstellen ?? {})));
}, { message: "MO6: een ouder of een armstel ontbreekt, of een kap of een scharnier", path: ["opbouw"] });

// H9.1, B5: onderdeel (uitzondering of vrij)
const onderdeel = z.object({
  code: z.string(),
  lengte: positief,
  breedte: positief,
  dikte: positief,
  positie: punt3,
  rotatie: punt3,
  status: z.enum(["uitzondering", "vrij", "verwijderd"]),
});

// H16.1: een papiersoort van het ontwerp. 27.31, EG1, EG3 (0.9.6): het schema heeft een naam: een eigen module bewaart
// een kopie van het vouwkarton van haar inzet met hetzelfde schema (de velden en hun volgorde zijn niet veranderd, G22).
export const papiersoortSchema = z.object({
  id: z.string(),
  naam: z.string(),
  kleur: z.string(),
  // H16.1, F3
  soort: z.enum(["papier", "linnen", "vouwkarton"]).optional(),
  // bouwplan 0.8.7, MD21: gewicht en dikte van vouwkarton
  gewicht: positief.optional(),
  dikte: positief.optional(),
  // K15: linnen op rol (breedte)
  rol: positief.optional(),
  // H16.6, PS1: vaste rol in het palet
  palet: z.enum(["sier1", "sier2", "sier3", "binnen", "linnen"]).optional(),
  // PB15 (H26): verwijzing naar de papierbibliotheek
  bibliotheek: z.string().optional(),
  // SM21 (H5.1): schuine delen samen plaatsen; ontbreekt = aan
  samenPlaatsen: z.boolean().optional(),
  // PL10 (H26.9): de vellen komen uit de voorraad van de papierlade
  uitVoorraad: z.literal(true).optional(),
  vellen: z.array(
    z.object({
      breedte: positief,
      hoogte: positief,
      aantal: z.number().int().positive(),
      looprichting: z.enum(["breedte", "hoogte"]).optional(),
    }),
  ),
});

// KC:RL12, KC:BS5 (0.9.17): een vorm van het reliëf. KaftCraft gebruikt hetzelfde schema voor zijn eigen bestand.
export const reliefvormSchema = z.object({
  vorm: z.enum(["cirkel", "rechthoek", "afgerond", "veelhoek", "ster", "svg"]),
  x: maat,
  y: maat,
  l: positief,
  b: positief,
  draai: maat.optional(),
  hoog: z.boolean().optional(),
  straal: nietNegatief.optional(),
  hoeken: z.number().int().min(3).max(24).optional(),
  binnen: maat.optional(),
  paden: z.array(punten).optional(),
  naam: z.string().max(80).optional(),
  groep: maat.optional(),
});

const ontwerpSchema = z.object({
  // Plan 0.2, 2.2: schema 1 (0.1) en 2 (0.2) worden gelezen; schema 1 wordt omgezet.
  schema: z.union([z.literal(1), z.literal(SCHEMAVERSIE)]),
  naam: z.string(),
  template: z.enum(TEMPLATES),
  modus: z.enum(["parametrisch", "vrij"]),
  taal: z.enum(["nl", "en"]),
  // H9.1: instellingen, overschrijfbaar per ontwerp; p is vast en wordt niet gelezen (H7).
  instellingen: z.object({
    t: positief.optional(),
    l: nietNegatief.optional(),
    sk: nietNegatief.optional(),
    o: positief.optional(),
    f: positief.optional(),
    binnenbodem: z.enum(["karton", "papier"]).optional(),
    vmin: positief.optional(),
    vmax: positief.optional(),
    // H27, MS4 (MK9): de pasregels; een bestand zonder deze waarden gebruikt de standaard
    pas: z.object({ losseBak: nietNegatief.optional(), schuifbak: nietNegatief.optional(), bovenrand: nietNegatief.optional() }).optional(),
    // H27, 27.35, KA4 (0.9.12): het kantelen; een bestand zonder deze waarden gebruikt de standaard
    kantel: z.object({ marge: nietNegatief.optional(), karton: positief.optional(), lading: nietNegatief.optional() }).optional(),
  }),
  // Bouwplan 0.8.4, MP3 (G2): de naam van het materiaalprofiel, optioneel
  materiaalprofiel: z.string().optional(),
  // Plan 0.2, 2.3: namen per template; de invoer wordt hieronder per template gecontroleerd.
  parameters: z.record(z.string(), parameter(nietNegatief)),
  papiersoorten: z
    .array(papiersoortSchema)
    .optional(),
  // K14: "Per lade"
  ladesApart: z.boolean().optional(),
  bakkenApart: z.boolean().optional(),
  // H27.23, LP1 (bouwplan 0.9, 0.9.2): de looprichting per deel (karton:<code> of het id van het papierdeel)
  looprichting: z.record(z.string(), z.enum(["x", "y", "vrij"])).optional(),
  // H27.23, TG2: de kale kanten (bekledingsvlakken) waar de gebruiker "Tegenkasjeren" koos
  tegenkasjeren: z.array(z.string()).optional(),
  // H24, GB2: de gekozen formaten grijsbord
  grijsbord: z
    .object({
      formaten: z
        .array(
          z.object({ naam: z.string(), breedte: z.number().positive(), hoogte: z.number().positive(), looprichting: z.enum(["lang", "kort"]).optional(), voorraad: z.number().int().nonnegative().optional() }),
        )
        .optional(),
      formaat: z.string().optional(),
      velrand: z.number().nonnegative().optional(),
      // SM21 (H5.1): schuine delen samen plaatsen; ontbreekt = aan
      samenPlaatsen: z.boolean().optional(),
    })
    .optional(),
  bekleding: z
    .array(
      z.object({
        // H16.1: null = niet bekleden
        papier: z.string().nullable(),
        vlakken: z.string(),
        methode: z.enum(["automatisch", "kruis", "band", "strook", "stuk"]),
        o: positief.optional(),
        f: positief.optional(),
        // PO1 (H26): draai van het bibliotheekpapier in 3D
        draai: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]).optional(),
      }),
    )
    .optional(),
  // H9.1: nagemeten maten (besluit na M2).
  nagemeten: z
    .object({
      binnenmaatBak: z.object({ lengte: positief.optional(), breedte: positief.optional() }).optional(),
      kraagBuiten: z.object({ lengte: positief.optional(), breedte: positief.optional() }).optional(),
    })
    .optional(),
  segmenten: z
    .record(z.string(), z.object({ vakindeling: vakindeling.optional(), schotHoogte: parameter(positief).optional() }))
    .optional(),
  // H13
  sluiting: z
    .object({
      // SP1 (plan 0.8.2): 0 = geen sluitpennen
      aantal: z.union([z.literal("auto"), z.number().int().nonnegative()]),
      penLengte: positief,
      lusPositie: parameter(nietNegatief).optional(),
      // SG6: versleepte plaatsen
      posities: z.array(nietNegatief).optional(),
      // H28, MG1 (0.8.5, MM1): de soort; ontbreekt = het gedrag van 0.8.4 (G2)
      soort: z.enum(["pen", "magneet", "geen"]).optional(),
      // H28, MG3, MG4, MG12 (MM2): de magneet en de vastgezette plaatsen
      magneet: z
        .object({
          vorm: z.enum(["blok", "schijf"]),
          l: positief,
          b: positief,
          d: positief,
          // H28.13, MF1 (0.9.0; V257): "folie", alleen bij de sluiting van de Magneetdoos (V256)
          paar: z.enum(["magneet", "staal", "folie"]),
          symmetrisch: z.boolean(),
          plaatsen: z.array(z.object({ x: nietNegatief, y: nietNegatief })).optional(),
          // H28.13, MF2 (0.9.0; V257): de folie op het papier
          opPapier: z.boolean().optional(),
        })
        .optional(),
    })
    .optional(),
  // H27, MA1: de modulaire doos
  modulair: modulair.optional(),
  // SG2, SG5: plaats van de lusjes
  lusjes: z.record(z.string(), nietNegatief).optional(),
  // H8.1
  wijzigingslog: z
    .array(
      z.object({
        onderdeel: z.string(),
        vlak: z.string(),
        as: z.enum(["x", "y", "z"]),
        verschuiving: maat,
        tijdstip: z.string(),
        soort: z.enum(["vlak", "verplaatst", "toegevoegd", "verwijderd", "gelijmd", "dikte"]).optional(),
        dikte: positief.optional(),
        nieuw: onderdeel.optional(),
      }),
    )
    .optional(),
  // B5
  onderdelen: z.record(z.string(), onderdeel).optional(),
  // Plan 0.7, N6 (BD4): een doos voor een boek van de steekbinding: de verwijzing naar het patroon
  bron: z
    .object({ soort: z.literal("steekbinding"), patroon: z.string(), titel: z.string(), maat: positief, breedte: positief, dikte: positief })
    .optional(),
  // KC:BS5 (0.9.17): het reliëf van een doos uit KaftCraft: lezen, bewaren en weer schrijven
  relief: z.array(z.object({ plaat: z.string(), zijvlak: z.number().int().nonnegative(), laag: positief, vormen: z.array(reliefvormSchema) })).optional(),
}).superRefine((o, ctx) => {
  // H11: de invoer van de template is verplicht en groter dan 0.
  // 27.31, TO1 (0.9.6): de basis toren van de modulaire doos heeft de invoer van de Bakkentoren (H17.2), niet Li, Wi, Hi
  const invoer = o.template === "modulair" && o.modulair && BASIS[o.modulair.basis].invoer === "toren" ? INVOER[BASIS[o.modulair.basis].template] : INVOER[o.template];
  for (const naam of invoer) {
    const par = o.parameters[naam];
    if (!par) ctx.addIssue({ code: "custom", path: ["parameters", naam], params: { fout: "ontbreekt" } });
    else if (par.waarde === 0) // negatief meldt het schema zelf al
      ctx.addIssue({ code: "custom", path: ["parameters", naam, "waarde"], params: { fout: "te-klein" } });
  }
});

/** Soort fout; de UI zet die om naar een tekst in nl of en. */
export type BestandsfoutCode =
  | "geen-json"
  | "nieuwere-versie"
  | "ontbreekt"
  | "verkeerd-type"
  | "te-klein"
  | "onbekende-waarde"
  | "ongeldig";

export interface Bestandsfout {
  code: BestandsfoutCode;
  /** Plaats in het bestand, bijv. "parameters.Li.waarde". Leeg voor het hele bestand. */
  pad: string;
}

export type Leesresultaat =
  | { ok: true; ontwerp: Ontwerp; waarschuwingen?: { code: string; waarden?: Record<string, string> }[] }
  | { ok: false; fouten: Bestandsfout[] };

function foutcode(issue: z.core.$ZodIssue): BestandsfoutCode {
  switch (issue.code) {
    case "invalid_type":
      return issue.input === undefined ? "ontbreekt" : "verkeerd-type";
    case "too_small":
      return "te-klein";
    case "invalid_value":
      return "onbekende-waarde";
    case "custom": {
      const fout = (issue.params as { fout?: BestandsfoutCode } | undefined)?.fout;
      return fout ?? "ongeldig";
    }
    default:
      return "ongeldig";
  }
}

/** Leest de tekst van een .boxbuilder-bestand. Geen bijwerkingen. */
export function leesOntwerp(tekst: string): Leesresultaat {
  let data: unknown;
  try {
    data = JSON.parse(tekst);
  } catch {
    return { ok: false, fouten: [{ code: "geen-json", pad: "" }] };
  }

  if (
    typeof data === "object" &&
    data !== null &&
    "schema" in data &&
    typeof data.schema === "number" &&
    data.schema > SCHEMAVERSIE
  ) {
    return { ok: false, fouten: [{ code: "nieuwere-versie", pad: "schema" }] };
  }

  // N6 (plan 0.5): chitsu A, B, C zijn één familie; een oud bestand opent als preset (B, C met een melding)
  const waarschuwingen: { code: string; waarden?: Record<string, string> }[] = [];
  if (typeof data === "object" && data !== null && "template" in data && typeof data.template === "string") {
    const oud = /^chitsu([ABC])$/.exec(data.template);
    if (oud) {
      const preset = oud[1] as "A" | "B" | "C";
      const d = data as { template: string; parameters?: Record<string, unknown> };
      d.template = "chitsu";
      const p = (waarde: number) => ({ waarde, bron: "template", status: "vastgezet" });
      d.parameters = { ...(d.parameters ?? {}), kleppen: p(preset === "A" ? 0 : 1), ...(preset === "A" ? {} : { verhouding: p(preset === "B" ? 0.5 : 0.37) }) };
      if (preset !== "A") waarschuwingen.push({ code: "chitsu-herzien", waarden: { preset } });
    }
  }

  // N7 (plan 0.5, 8.6): D7 van 0.4 had de onderbak L × W × Ho (karton buiten, open); vanaf 0.5 de doos binnen
  // Li × Wi × Hi (Li = L − 2t, Wi = W − 2t, Hi = Ho − t) en ov; de vlakken onderbak.* heten doos.*
  if (typeof data === "object" && data !== null && "template" in data && data.template === "d7") {
    const d = data as { parameters?: Record<string, { waarde: number } & Record<string, unknown>>; instellingen?: { t?: number }; bekleding?: { vlakken?: unknown }[] };
    const par = d.parameters ?? {};
    if (par.L && par.W && par.Ho && !par.Li) {
      const t = d.instellingen?.t ?? 2;
      const { L, W, Ho, ...rest } = par;
      d.parameters = { ...rest, Li: { ...L, waarde: L.waarde - 2 * t }, Wi: { ...W, waarde: W.waarde - 2 * t }, Hi: { ...Ho, waarde: Ho.waarde - t }, ov: { waarde: 10, bron: "template", status: "afgeleid" } };
      for (const b of d.bekleding ?? []) {
        if (typeof b.vlakken === "string") b.vlakken = b.vlakken.replace(/onderbak\./g, "doos.");
        else if (Array.isArray(b.vlakken)) b.vlakken = b.vlakken.map((v: unknown) => (typeof v === "string" ? v.replace(/^onderbak\./, "doos.") : v));
      }
    }
  }

  // N14 (plan 0.6): de frontplaat is optioneel en standaard uit. Een bestand van vóór 0.6 (O5, D2: zonder het veld)
  // houdt zijn frontplaat en toont een melding.
  if (typeof data === "object" && data !== null && "template" in data && (data.template === "o5" || data.template === "d2")) {
    const d = data as { parameters?: Record<string, unknown> };
    if (d.parameters && !("frontplaat" in d.parameters)) {
      d.parameters.frontplaat = { waarde: 1, bron: "gebruiker", status: "vastgezet" };
      waarschuwingen.push({ code: "frontplaat-behouden" });
    }
  }

  // reportInput: nodig om "ontbreekt" en "verkeerd type" uit elkaar te houden.
  const resultaat = ontwerpSchema.safeParse(data, { reportInput: true });
  // Het gelezen object moet een Ontwerp zijn; TypeScript controleert dat hier.
  // Plan 0.2, 2.2: migratie schema 1 → 2 (schema 1 is altijd de kraagdoos).
  // H16.3: migratie van 0.2.0: oude laag-ids, soort papier, standaardtoewijzing voor de nieuwe templates.
  if (resultaat.success) {
    // G21 (bouwplan 0.9): een veld dat de app niet kent, valt weg (zod) en geeft een melding met zijn plaats
    for (const pad of onbekendeVelden(data, resultaat.data)) waarschuwingen.push({ code: "onbekend-veld", waarden: { pad } });
    // KC:BS5: Boxbuilder toont het reliëf nog niet, maar houdt het wel
    if (resultaat.data.relief?.length) waarschuwingen.push({ code: "relief" });
    // OZ2 (27.33), V645: een bestand van O1, O2 of de Bakkentoren opent als modulaire doos, met dezelfde maten en stuklijst
    // (EK4: niet in de vrije modus of met eigen onderdelen). Zonder melding (antwoord 6b van STOP 1; V650)
    const ontwerp = zetOm(migreerBekleding({ ...resultaat.data, schema: SCHEMAVERSIE } satisfies Ontwerp));
    return waarschuwingen.length > 0 ? { ok: true, ontwerp, waarschuwingen } : { ok: true, ontwerp };
  }
  return {
    ok: false,
    fouten: resultaat.error.issues.map((issue) => ({
      code: foutcode(issue),
      pad: issue.path.map(String).join("."),
    })),
  };
}

/**
 * G21 (bouwplan 0.9): de plaatsen van de velden in het bestand die na het lezen ontbreken (zod laat een onbekend veld
 * weg). Een veld met de waarde undefined telt niet (JSON kent het niet).
 */
export function onbekendeVelden(invoer: unknown, gelezen: unknown, pad: string[] = []): string[] {
  if (Array.isArray(invoer) && Array.isArray(gelezen)) return invoer.flatMap((x, i) => onbekendeVelden(x, gelezen[i], [...pad, String(i)]));
  if (typeof invoer !== "object" || invoer === null || typeof gelezen !== "object" || gelezen === null || Array.isArray(gelezen)) return [];
  const g = gelezen as Record<string, unknown>;
  return Object.entries(invoer).flatMap(([k, v]) => (v === undefined ? [] : !(k in g) ? [[...pad, k].join(".")] : onbekendeVelden(v, g[k], [...pad, k])));
}

/** Zet een ontwerp om naar de tekst van een .boxbuilder-bestand. */
export function schrijfOntwerp(ontwerp: Ontwerp): string {
  return JSON.stringify(ontwerp, null, 2) + "\n";
}
