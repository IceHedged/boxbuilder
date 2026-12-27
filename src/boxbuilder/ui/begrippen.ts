// Bouwplan 0.8.4, 6.6 (BG1–BG9): elk veld krijgt een begrip in plaats van een letter.
// Per parameter: groep (het deel, BG2), plaats (binnen / buiten / inhoud, BG3), begrip met icoon (BG4, BG5),
// of "intern" (niet op het scherm). De letter blijft in het bestand en de kern (BG1).
// Bron: de tabel NIEUW van de mockup (docs/ui-mockup-boxbuilder/data.js), gecontroleerd tegen BG4 en BB-B7.
import type { TemplateId } from "../kern/ontwerp";

/** BG4, BG5: de begrippen. x, z en y zijn richtingen: hun woord hangt af van de groep van de template. */
export type BegripId =
  | "x"
  | "z"
  | "y"
  | "lengte"
  | "dikte"
  | "aantal"
  | "speling"
  | "afstand"
  | "uitsteek"
  | "overlap"
  | "omslag"
  | "flap"
  | "terugligging"
  | "straal"
  | "hoek"
  | "punt"
  | "keuze";

export type Plaats = "binnen" | "buiten" | "inhoud";

export type GroepId =
  | "inhoud"
  | "bak"
  | "kast"
  | "kubus"
  | "molenwiek"
  | "mantel"
  | "middenbak"
  | "toren"
  | "bakken"
  | "zijden"
  | "bovenbak"
  | "buitenbak"
  | "dekselbak"
  | "lades"
  | "lade"
  | "deksel"
  | "kraag"
  | "kap"
  | "klep"
  | "uitsparing"
  | "schot"
  | "scharnier"
  | "deellijn"
  // H27 (bouwplan 0.8.5, MU6): de modulaire doos
  | "basisdoos"
  | "cel"
  | "lossebak"
  // bouwplan 0.8.6, MU21: het dek (tussenbodem, dichte bovenkant, dekseltje, klep) en de greep van de cel
  | "dek"
  // stap J (MU21): het deurtje van de cel
  | "deurtje"
  | "greep"
  // bouwplan 0.8.7, MU35: de inzet van de cel
  | "inzet"
  // H27.27, BE1 (0.9.4): het plateau van de cel
  | "plateau"
  | "materiaal";

export interface Regel {
  groep: GroepId;
  plaats?: Plaats;
  begrip: BegripId;
  /** Eigen woord (bb.begrip.<woord>) als het begrip alleen niet genoeg zegt, bijv. "punt links". */
  woord?: string;
  /** Een berekende maat die alleen te lezen is (geen invoer, geen vastzetten), toch op het scherm onder Alles. */
  berekend?: boolean;
}

export type Begrip = Regel | "intern";

/** BB-B6, BB-B7: kasten en lades: breedte × diepte × hoogte; dozen: lengte × breedte × hoogte. */
export const KASTEN: readonly TemplateId[] = ["o3", "o4", "o5", "d2", "d6", "bakkentoren"];

/** BG5: het icoon van elk begrip (img/icons/ui/). Berekend: `slot`. */
export const BEGRIP_ICOON: Record<BegripId, string> = {
  x: "b-x",
  z: "b-z",
  y: "b-y",
  lengte: "b-lengte",
  dikte: "b-dikte",
  aantal: "b-aantal",
  speling: "b-speling",
  afstand: "b-spleet",
  uitsteek: "b-uitsteek",
  overlap: "b-overlap",
  omslag: "b-omslag",
  flap: "b-flap",
  terugligging: "b-terug",
  straal: "b-straal",
  hoek: "b-hoek",
  punt: "b-punt",
  keuze: "instellingen",
};

/** BG3: de iconen van de plaats. */
export const PLAATS_ICOON: Record<Plaats, string> = { binnen: "b-binnen", buiten: "b-buiten", inhoud: "b-inhoud" };

/** EV3: de groepen in de volgorde van het scherm, met hun icoon. */
export const GROEPEN: readonly { id: GroepId; icoon: string }[] = [
  { id: "inhoud", icoon: "b-inhoud" },
  { id: "bak", icoon: "box" },
  { id: "kast", icoon: "kast" },
  { id: "kubus", icoon: "box" },
  { id: "molenwiek", icoon: "kast" },
  { id: "mantel", icoon: "kast" },
  { id: "middenbak", icoon: "box" },
  { id: "toren", icoon: "kast" },
  { id: "bakken", icoon: "box" },
  { id: "zijden", icoon: "box" },
  { id: "bovenbak", icoon: "box" },
  { id: "buitenbak", icoon: "box" },
  { id: "dekselbak", icoon: "box" },
  { id: "lades", icoon: "lade" },
  { id: "lade", icoon: "lade" },
  { id: "deksel", icoon: "box" },
  { id: "kraag", icoon: "box" },
  { id: "kap", icoon: "box" },
  { id: "klep", icoon: "deur" },
  { id: "uitsparing", icoon: "b-straal" },
  { id: "schot", icoon: "vakken" },
  { id: "scharnier", icoon: "scharnier" },
  { id: "deellijn", icoon: "deellijn" },
  { id: "basisdoos", icoon: "box" },
  { id: "cel", icoon: "niveau" },
  { id: "lossebak", icoon: "bak" },
  { id: "dek", icoon: "klep" },
  { id: "deurtje", icoon: "deur" },
  { id: "greep", icoon: "greep" },
  { id: "inzet", icoon: "inzet" },
  { id: "plateau", icoon: "plateau" },
  { id: "materiaal", icoon: "materiaal" },
];

const r = (groep: GroepId, plaats: Plaats | undefined, begrip: BegripId, woord?: string, berekend?: boolean): Regel => ({
  groep,
  ...(plaats ? { plaats } : {}),
  begrip,
  ...(woord ? { woord } : {}),
  ...(berekend ? { berekend } : {}),
});

/**
 * BG6: de tabel. Sleutel "naam" geldt voor alle templates, "naam@template" gaat voor.
 * Ook de instellingen (t, l, sk, o, f, binnenbodem), de schakelaars, de keuzes en de nagemeten maten van de kraagdoos.
 */
const TABEL: Record<string, Begrip> = {
  // bak, binnenmaat (dozen)
  Li: r("bak", "binnen", "x"),
  Wi: r("bak", "binnen", "z"),
  Hi: r("bak", "binnen", "y"),
  // kasten: o3, o4 (BG4: breedte, diepte)
  "Li@o3": r("kast", "binnen", "x"),
  "Wi@o3": r("kast", "binnen", "z"),
  "Li@o4": r("kast", "binnen", "x"),
  "Wi@o4": r("kast", "binnen", "z"),
  Bi: r("kast", "binnen", "x"),
  D: r("kast", "binnen", "z"),
  // inhoud: clamshell (o3a), chitsu
  L: r("inhoud", "inhoud", "x"),
  W: r("inhoud", "inhoud", "z"),
  T: r("inhoud", "inhoud", "dikte"),
  // chitsu: het boek ligt plat; het woord volgt het boek (breedte, hoogte), het icoon de richting
  "W@chitsu": r("inhoud", "inhoud", "x", "breedte"),
  "H@chitsu": r("inhoud", "inhoud", "z", "hoogte"),
  "aantal@chitsu": r("inhoud", "inhoud", "aantal", "aantalStuks"),
  "dikte@chitsu": r("inhoud", "inhoud", "dikte", "diktePerStuk"),
  // kubus (D3), buitenmaat
  "L@d3": r("kubus", "buiten", "x"),
  "W@d3": r("kubus", "buiten", "z"),
  "H@d3": r("kubus", "buiten", "y"),
  // veelhoekbak
  "W@veelhoek": r("bak", "buiten", "x", "breedteOverVlakken"),
  "n@veelhoek": r("zijden", undefined, "aantal"),
  "hoek@veelhoek": r("zijden", undefined, "keuze", "hoekmethode"),
  "bovenkant@veelhoek": r("deksel", undefined, "keuze", "bovenkant"),
  // lades
  n: r("lades", undefined, "aantal"),
  Hk: r("lade", undefined, "y"),
  r: r("lade", undefined, "terugligging"),
  frontplaat: r("lades", undefined, "keuze", "frontplaat"),
  // bovenbak, buitenbak, dekselbak
  Hb: r("bovenbak", "binnen", "y"),
  "Hb@o3a": r("buitenbak", "binnen", "y"),
  Hd: r("dekselbak", "binnen", "y"),
  c: r("dekselbak", undefined, "speling"),
  // deksel, kraag, kast, schot, scharnier
  hd: r("deksel", undefined, "y"),
  s: r("deksel", undefined, "speling"),
  deksel: r("deksel", undefined, "keuze", "heeftDeksel"),
  u: r("kraag", undefined, "uitsteek"),
  "hk@d3": r("kraag", undefined, "y"),
  uk: r("kast", undefined, "uitsteek"),
  hs: r("schot", undefined, "y"),
  g: r("scharnier", undefined, "afstand"),
  // H28, MG15 (0.8.5): de hoogte van de voorklep K4 van de Magneetdoos
  "K4@magneetdoos": r("klep", undefined, "y"),
  // MG17, MD23 (bouwplan 0.8.7): bij de basis magneet gelden de velden van de Magneetdoos, ook de hoogte van K4
  "K4@modulair": r("klep", undefined, "y"),
  // D2: kast en mantel buiten (BG7: Mantel, niet Middenbak), berekend
  "Kx@d2": r("kast", "buiten", "x", undefined, true),
  "Kz@d2": r("kast", "buiten", "z", undefined, true),
  "Kh@d2": r("kast", "buiten", "y", undefined, true),
  "Mx@d2": r("mantel", "buiten", "x", undefined, true),
  "Mz@d2": r("mantel", "buiten", "z", undefined, true),
  "Mh@d2": r("mantel", "buiten", "y", undefined, true),
  // D4: middenbak, binnenmaat
  Mx: r("middenbak", "binnen", "x"),
  Mz: r("middenbak", "binnen", "z"),
  Mh: r("middenbak", "binnen", "y"),
  // D6: molenwiek, buitenmaat
  "S@d6": r("molenwiek", "buiten", "x", "zijde"),
  "H@d6": r("molenwiek", "buiten", "y"),
  // deellijn (D2, D3, O4)
  a: r("deellijn", undefined, "punt", "puntLinks"),
  b: r("deellijn", undefined, "punt", "puntRechts"),
  S: r("deellijn", undefined, "punt", "puntVoor"),
  PL: r("deellijn", undefined, "punt", "puntAchterLinks"),
  PR: r("deellijn", undefined, "punt", "puntAchterRechts"),
  naad: r("deellijn", undefined, "punt", "hoogteNaad"),
  "hoek@d3": r("klep", undefined, "hoek"),
  // D7: kap en uitsparing
  e: r("kap", undefined, "lengte"),
  ov: r("kap", undefined, "overlap"),
  heleKlep: r("kap", undefined, "keuze", "heleKlep"),
  ru: r("uitsparing", undefined, "straal"),
  uitsparing: r("uitsparing", undefined, "keuze", "uitsparing"),
  // bakkentoren
  "Ab@bakkentoren": r("bakken", "buiten", "x"),
  "Db@bakkentoren": r("bakken", "buiten", "z"),
  "n@bakkentoren": r("bakken", undefined, "aantal"),
  "H@bakkentoren": r("toren", "buiten", "y"),
  "hb@bakkentoren": r("bakken", undefined, "y", "hoogtePerLaag"),
  "c@bakkentoren": r("bakken", undefined, "speling"),
  "v@bakkentoren": r("bakken", undefined, "speling", "spelingTussen"),
  "vo@bakkentoren": r("bakken", undefined, "afstand", "afstandOnder"),
  "vb@bakkentoren": r("bakken", undefined, "afstand", "afstandBoven"),
  "meeOnder@bakkentoren": r("bakken", undefined, "keuze", "meeOnder"),
  "meeBoven@bakkentoren": r("bakken", undefined, "keuze", "meeBoven"),
  "hd@bakkentoren": r("deksel", undefined, "y"),
  "sd@bakkentoren": r("deksel", undefined, "speling"),
  // 27.31, TO1 (0.9.6): een modulaire toren heeft de velden van de Bakkentoren
  // V652, V844 (0.9.7, stap C3): de woorden Breedte en Diepte blijven voor de toren (BG4: zij is een kast)
  "Ab@modulair": r("bakken", "buiten", "x", "breedte"),
  "Db@modulair": r("bakken", "buiten", "z", "diepte"),
  "H@modulair": r("toren", "buiten", "y"),
  "hb@modulair": r("bakken", undefined, "y", "hoogtePerLaag"),
  // V829 (0.9.7, stap C3): ook de twee spelingen (BG9: v had geen begrip, c heette naar het dekselbakje van de kraagdoos)
  "c@modulair": r("bakken", undefined, "speling"),
  "v@modulair": r("bakken", undefined, "speling", "spelingTussen"),
  "vo@modulair": r("bakken", undefined, "afstand", "afstandOnder"),
  "vb@modulair": r("bakken", undefined, "afstand", "afstandBoven"),
  "sd@modulair": r("deksel", undefined, "speling"),
  // 27.31, LO1 (0.9.6): de naad, de breedte en de diepte van het middendeel van de ladetoren staan in hun eigen paneel
  "naad@modulair": "intern",
  "Mb@modulair": "intern",
  "Dm@modulair": "intern",
  // materiaal (EV8)
  t: r("materiaal", undefined, "dikte", "dikteGrijsbord"),
  l: r("materiaal", undefined, "dikte", "dikteLinnen"),
  sk: r("materiaal", undefined, "speling", "spelingKraag"),
  o: r("materiaal", undefined, "omslag"),
  f: r("materiaal", undefined, "flap"),
  binnenbodem: r("materiaal", undefined, "keuze", "binnenbodem"),
  dunneLinnen: r("materiaal", undefined, "keuze", "dunneLinnen"),
  // H27, MU6 (BG9): de modulaire doos: de hoogte van een niveau (MR18), de speling van een losse bak (MS4), de keuzes
  "niveauhoogte@modulair": r("cel", "binnen", "y", "niveauhoogte"),
  "speling@modulair": r("lossebak", undefined, "speling"),
  "drager@modulair": r("cel", undefined, "keuze", "drager"),
  "basis@modulair": r("basisdoos", undefined, "keuze", "basissoort"),
  "lussen@modulair": r("lossebak", undefined, "keuze", "lussen"),
  "schuifbak@modulair": r("lossebak", undefined, "keuze", "schuifbak"),
  // MS1–MS3 (MK9): de pasregels van het materiaalprofiel
  "pas.losseBak": r("materiaal", undefined, "speling", "pasLosseBak"),
  "pas.schuifbak": r("materiaal", undefined, "speling", "pasSchuifbak"),
  "pas.bovenrand": r("materiaal", undefined, "speling", "pasBovenrand"),
  // EV7: de nagemeten maten van de kraagdoos (berekend, met de meetlat)
  "Lb@kraagdoos": r("bak", "binnen", "x", "lengteNaBekleden", true),
  "Wb@kraagdoos": r("bak", "binnen", "z", "breedteNaBekleden", true),
  "kraagL@kraagdoos": r("kraag", "buiten", "x", undefined, true),
  "kraagB@kraagdoos": r("kraag", "buiten", "z", undefined, true),
  // intern: tussenmaten van de kern, niet op het scherm
  ...Object.fromEntries(
    [
      "binnenbakL", "binnenbakW", "binnenbakH", "buitenbakLi", "buitenbakWi", "buitenbakHi", "dekselbakL", "dekselbakW", "Hr",
      "Wc", "Hc", "Tc", "hm", "Sx", "Sy", "vTussen", "hkMax", "ao", "kant", "strook", "vak", "ladeB", "ladeD", "ladeH",
      "Lo", "Wo", "Ho", "Lm", "vast", "kapB", "kapH", "kapD", "ek", "ekb", "schuif", "overlap", "s@d4", "a@veelhoek", "g@veelhoek",
    ].map((n) => [n, "intern" as const]),
  ),
};

/** BG6: het begrip van een parameter van een template (undefined: niet in de tabel, BG9 rood). */
export function begripVan(template: TemplateId, naam: string): Begrip | undefined {
  return TABEL[`${naam}@${template}`] ?? TABEL[naam];
}

/** BG4: het woord (sleutel bb.begrip.*) van een regel in deze template. */
export function woordSleutel(template: TemplateId, regel: Regel): string {
  if (regel.woord) return `bb.begrip.${regel.woord}`;
  const kast = KASTEN.includes(template);
  if (regel.begrip === "x") return kast ? "bb.begrip.breedte" : "bb.begrip.lengte";
  if (regel.begrip === "z") return kast ? "bb.begrip.diepte" : "bb.begrip.breedte";
  if (regel.begrip === "y") return "bb.begrip.hoogte";
  return `bb.begrip.${regel.begrip}`;
}

/** Alle sleutels van de tabel (voor de test van de iconen en de taal). */
export function alleRegels(): [string, Begrip][] {
  return Object.entries(TABEL);
}

/** EV4: de groep van een aangeklikt vlak of deel (lade2.buiten → lade(s), deksel.buiten → deksel, …). */
export function groepVanVlak(vlak: string, groepen: readonly string[]): string | undefined {
  const kop = /^[a-z]+/i.exec(vlak)?.[0]?.toLowerCase() ?? "";
  const kandidaten = kop === "lade" ? ["lade", "lades"] : kop === "deur" ? ["deellijn", "klep"] : [kop];
  return kandidaten.find((k) => groepen.some((g) => g.split("·")[0] === k));
}
