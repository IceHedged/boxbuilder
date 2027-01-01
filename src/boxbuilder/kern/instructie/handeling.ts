// H25 (plan 0.8, N36, N42): het handelingsmodel en het beeldmodel. Eén beeld = één handeling. Het beeldmodel is data
// (JSON-baar, AR5): de tekening (teken/beeld.ts) en de beeldcontrole (controle.ts) lezen hetzelfde beeldmodel.
// Geen DOM.
import { tekensInBeelden, type LegendaTeken } from "./legendatekens";
import { HERZIEN } from "../herzien";
import type { Gat, Punt2 } from "../bouwstenen/karton";
import type { Blok3D, Vec3 } from "../ruimte";
import type { Kijk } from "../zicht";

/** H25.5, 6.1: de soorten handeling. */
export type HandelingSoort =
  | "plaatsen" // van boven neerzetten op een contactvlak
  | "schuiven" // horizontaal in een vak of tegen een aanslag
  | "dichtklappen" // om een scharnieras
  | "omdraaien" // het werkstuk 180° om een horizontale as
  | "lijmen" // lijm op een vlak (arcering)
  | "vouwen" // papier of linnen om een vouwlijn
  | "aandrukken" // wrijven, vouwbeen
  | "snijden"
  | "controleren"; // haaks, passen, meet na

export const HANDELINGEN: readonly HandelingSoort[] = ["plaatsen", "schuiven", "dichtklappen", "omdraaien", "lijmen", "vouwen", "aandrukken", "snijden", "controleren"];

/** Een tekst uit i18n (zoals `Tekst` van kern/handleiding.ts). */
export interface Tekst {
  /** RP5 (0.9.6, V585): de naam van de romp vóór de tekst ("Bak 1: Bak bouwen"); alleen bij een doos met meer rompen. */
  voor?: Tekst;
  sleutel: string;
  /** Plaatshouders die zelf een sleutel zijn. */
  sleutels?: Record<string, string>;
  /** Vaste waarden (getallen al als tekst of als getal). */
  waarden?: Record<string, string | number>;
  /** BR8, BC11: de P-code van het vel, achter de zin ("(vel P3)") als een stap meer vellen heeft. */
  vel?: string;
  /** V896 (PH-095-22): bij "× n": alle vellen van de gelijke delen, in plaats van de ene code in `waarden.code` of `vel` ("P14, P15"). */
  vellen?: string;
  /** V896, BC22: met de lijst van vellen erachter geldt de kortere zin (`<sleutel>.kort`). */
  kort?: true;
}

/** H25.4, WS1: het materiaal van een zijvlak. */
export type Materiaal = { soort: "karton" } | { soort: "papier" | "linnen"; rol: string; kleur: string; vlak: string; stap: number };

/** H25.2: de rol van een deel in een beeld. Kanaal "contour" = actie (BT, N39); geest = doorzichtig (N41, BT5). */
export type DeelRol = "actie" | "gastheer" | "rest";

export interface BeeldDeel {
  /** Het blok in de stand van dit beeld (wereld, na draaien en omdraaien). */
  blok: Blok3D;
  rol: DeelRol;
  /** KH5: doorzichtig getekend. Het actiedeel en het doelvlak zijn nooit een geest. */
  geest?: boolean;
  /** WS1: per zijvlak (index uit vlakkenVan) het materiaal, alleen als het geen karton is. */
  bekleed?: { index: number; materiaal: Materiaal }[];
  /** De code op het deel (alleen kartondelen). */
  code?: string;
  /** HT1 (V244): dit deel is een plaat met een gat als één vlak; de ids van haar stukken (BC10: zij staan in het beeld). */
  stukken?: string[];
  /**
   * HS6, V126 (bouwplan 0.8.7): het deel ligt onder het actiedeel (een deksteun onder een dekseltje); zijn bovenkant is
   * gestippeld in de actiekleur te zien, over het beeld heen.
   */
  doorzien?: true;
  /** SN4: een strook over een andere strook (0,7), zodat de plaat eronder zichtbaar blijft. */
  dekking?: number;
  /** KH5a (besluit gebruiker, STOP 2): binnen bekleden: de wand is laag afgesneden (doorsnede); het snijvlak is donker. */
  doorsnede?: boolean;
  /** KH5a: het hele blok (vóór de doorsnede), voor een beeld van achter. */
  vol?: Blok3D;
}

/** Papier of linnen als dun vel (veelhoek in 3D). */
export interface BeeldPapier {
  id: string;
  punten: Vec3[];
  materiaal: Exclude<Materiaal, { soort: "karton" }>;
  /** N39: dit vel is het actiedeel. */
  actie?: boolean;
  /**
   * V789 (0.9.7, stap C2; O-3): pas na het kiezen van de camera wordt dit paneel actiedeel: de camera van
   * een reeks stappen volgt het vlak waar het om gaat, niet de flappen eromheen. stappen.ts haalt het veld na gebruik weg.
   */
  actieNaCamera?: true;
  geest?: boolean;
  /** N40: lijm op de kant naar de kijker (arcering). */
  lijm?: boolean;
  /** Normaal aan de lijmkant (de kant die op het karton komt). */
  lijmkant?: Vec3;
  /** BR1, BR4: de rol van het paneel ("bodem", "langeWand" …), als naam in het beeld. */
  rol?: string;
  /**
   * BR1a (plan 0.8.1, P5, V7): de code van de plaat waar dit paneel op komt. Alleen op een vel met meer dan één
   * hoofdpaneel (een kruis, een strook, een kast): het label in het beeld is dan "op BV", niet de rolnaam.
   */
  op?: string;
  /** Slot van stap G (0.9.5, G-28; BT13): de P-code van het vel op dit paneel, in plaats van de rolnaam. */
  code?: string;
  /** BR1a (V7): het enige hoofdpaneel van zijn vel: geen rolnaam in het beeld (het vel heeft zijn P-code). */
  kaal?: boolean;
  /** Een dekking voor stroken die elkaar overlappen (SN4: 0,7). */
  dekking?: number;
  /** Per rand (punt i → i + 1): true = een vouwlijn (dun gestreept), anders een snijrand. */
  vouw?: boolean[];
  /** VN3 (stap J): gaten in het paneel (het vooraf uitgesneden gat van een spiegel), elk als veelhoek. */
  gaten?: Vec3[][];
  /** BR1 (N56): de blok-ids van de platen waar dit vel op komt (uit de template), voor BC19. */
  doel?: string[];
  /** BR1, N56 d: de doelplaten zijn exemplaren van één plaat (KV1, KV2 bij "× 2"): het vel ligt op één ervan. */
  doelEen?: boolean;
  /** O7, WS5 (plan 0.8.1, P4): in een eerdere stap geplakt op dit zijvlak ("blok#index"); het hoort nu bij dat zijvlak. */
  vastOp?: string;
  /** KH5, O-096-96 c (0.9.7, V742): dit vel zit al op het actiedeel (de bak die op het vel gaat): het hoort erbij en wordt geen geest. */
  opActie?: true;
  /** PH-095-17 (0.9.7, V742): de rest van een ouder vel naast het nieuwe vel (de bovenrand boven het binnenvel). */
  rand?: true;
  /** K14, HL8 (0.9.7, V744): papier per lade: dit vel zit op lade 2 of 3; schuift die lade, dan hoort het papier bij het actiedeel. */
  eigenLade?: true;
  /** BB6: het vel is hier afgebroken getekend (breuklijn); de volle maat staat in "Nodig". */
  breuk?: [Vec3, Vec3];
}

/** BT6: soorten pijlen. Bouwplan 0.8.6, MH9: "heenEnTerug", een rechte pijl met een punt aan beide einden. */
export type PijlSoort = "recht" | "boog" | "zigzag" | "draai" | "heenEnTerug";

/** V915 (0.9.7, stap G): een maat met `toon` staat in het beeld vanaf deze lengte op papier (mm); een andere vanaf 0,3. */
export const TOON_KORT = 0.1;

export interface BeeldPijl {
  soort: PijlSoort;
  van: Vec3;
  naar: Vec3;
  /** Boog: een punt halverwege (de pijl gaat door dit punt). */
  via?: Vec3;
  /** Draai: "180°". */
  tekst?: string;
  /**
   * V441 (PH-094-3, 0.9.4): de hoek ("180°") buiten de boog, op een vrije plek, als tekst die BC39 keurt. Alleen het
   * omdraaien van een plateau (BE4, V431); de andere draaipijlen niet (G22, PH-9).
   */
  hoekBuiten?: true;
  /**
   * BT6a (STOP 1): een rechte pijl heeft een vaste lengte op papier. "begin": de pijl begint in `van` (aan het
   * actiedeel) en wijst naar `naar`; "eind": de pijl eindigt in `naar` (op het doel).
   */
  vast?: "begin" | "eind";
  /** HS28 (bouwplan 0.8.8, K8): de plaats in de volgorde (1, 2, …) als de pijlen van het beeld een volgorde hebben. */
  nummer?: number;
}

/**
 * H25.13, VT1 (bouwplan 0.9, ronde 0.9.0): het vouwsymbool: de vouwlijn (streep-punt, in de actiekleur) en een boogpijl
 * om het midden van de lijn, in het vlak haaks op de lijn. Alleen op de kaarten met `herzien` (G22).
 */
export interface Vouw {
  /** De vouwlijn (wereld), van eind tot eind van de vouw. */
  van: Vec3;
  naar: Vec3;
  /** De richting (eenheid, haaks op de lijn) van de lijn naar het paneel vóór de vouw: daar begint de boog. */
  vanaf: Vec3;
  /** De hoek van de vouw in graden, met teken: rechtsom gezien langs van → naar (V241: 90 = haaks, 180 = plat om). */
  hoek: number;
  /** Het midden van het paneel ná de vouw (wereld): de boog wijst daarheen (BC41). */
  paneel: Vec3;
  /** HS28: de plaats in de volgorde, als de vouwen van het beeld een volgorde hebben. */
  nummer?: number;
  /** De rest van een kromme vouwlijn (de flappen in een boog, GP3): stukken lijn zonder eigen boogpijl. */
  extra?: [Vec3, Vec3][];
}

/** BT7: richtlijn van een hoek van het actiedeel naar dezelfde hoek op het doel. */
export interface Richtlijn {
  van: Vec3;
  naar: Vec3;
  /** IZ9, IZ10 (bouwplan 0.8.7): een rillijn op een vel vouwkarton (gestreept, donker), geen richtlijn van een beweging. */
  ril?: true;
}

/** BT8, HM8: een maat die de lezer voor deze handeling nodig heeft. */
export interface BeeldMaat {
  van: Vec3;
  naar: Vec3;
  /** De waarde uit de geometrie (mm). */
  waarde: number;
  /**
   * V442 (PH-094-1): het getal dat in het beeld staat, als het anders is dan de waarde (een vrij gat met een vorm: op 0,5,
   * zoals de zin en het snijvel). De waarde blijft de lengte voor de loep en de camera (SH3b).
   */
  getoond?: number;
  /** De naam van de maat (template): "uk", "j", "spleet" … */
  naam: string;
  /** HM8: een aanslag (maat 0): "tegen de rug". Een i18n-sleutel. */
  tegen?: string;
  /** SH3: de belangrijkste maat van het beeld. */
  hoofd?: boolean;
  /**
   * V636 (2) (0.9.6, stap G, blinde lezer G-2): deze maat staat altijd in het beeld. Een beeld met een loep liet een maat
   * buiten de loep die op papier korter is dan 8 mm weg (SH3b): de lezer miste dan een maat uit de zin (de hoogte van een
   * gat, van een etiketvak). Met de vlag staat zij in het beeld zelf, met haar getal ernaast. Alleen de nieuwe recepten
   * van 0.9.6 zetten de vlag (G22).
   */
  toon?: boolean;
  /**
   * V915 (0.9.7, stap G; SH3b): twee plaatsen (bij de twee einden) voor deze maat als zij kort is en buiten de loep valt: zij krijgt
   * dan `toon` en staat aan het eind bij de lezer (camera.ts, `zetLoep`). Het veld gaat daarna weg.
   */
  buitenLoep?: { van: Vec3; naar: Vec3 }[];
  /** V948 (0.9.7, stap G): deze maat blijft in de loep; ligt haar plaats achter een deel, dan neemt zij een van `buitenLoep`. Het veld gaat daarna weg. */
  blijftHoofd?: true;
  /**
   * V916 (0.9.7, stap G; HS23): plaatsen waar deze maat ook kan staan; `zetLoep` (camera.ts) neemt de plaats waarvan het vlak
   * (`normaal`) naar de lezer kijkt en die geen deel bedekt, het dichtst bij de lezer. Het veld gaat daarna weg.
   */
  einden?: { van: Vec3; naar: Vec3; normaal?: Vec3 }[];
  /** V916 (SH3g): deze maat hoort in het volgende beeld (het deel op zijn plaats), op deze plaats: de punt van een driehoek. */
  inVolgende?: { van: Vec3; naar: Vec3 };
  /** Richting op papier waarin de maatlijn uitsteekt (wereld). */
  opzij?: Vec3;
  /**
   * MS1, MH5 (blinde lezer, 0.8.5): dezelfde maat aan de overkant (een spleet aan beide zijden van een bak). De camera
   * kiest de zijde waar de lezer in de spleet kijkt (camera.ts, `kiesZijde`).
   */
  overkant?: { van: Vec3; naar: Vec3 };
}

/** H25.2.3: de vaste set symbolen. */
export type SymboolSoort = "lijm" | "aandrukken" | "omdraaien" | "drogen" | "snijden" | "haaks" | "meetNa" | "geest" | "herhaal" | "merk" | "halveSlag" | "ril" | "controleer" | "draaipunt" | "doorsnede";
export const SYMBOLEN: readonly SymboolSoort[] = ["lijm", "aandrukken", "omdraaien", "drogen", "snijden", "haaks", "meetNa", "geest", "herhaal"];
/**
 * H25.2.3, bouwplan 0.8.6 MH9: de symbolen die erbij kwamen (merk met potlood, halve slag om de staande as). Zij staan
 * alleen in de legenda van een handleiding die ze gebruikt; zo blijft de legenda van de andere kaarten gelijk (G1).
 */
export const SYMBOLEN_EXTRA: readonly SymboolSoort[] = ["merk", "halveSlag", "ril", "controleer"];
/**
 * H27.31, ZN4, V530, V624 (W17: akkoord bij STOP 1; 0.9.6): de twee tekens van de zwenkniveaus. Zij staan in het beeld zelf
 * (`Beeld.draaipunten`, `Beeld.snede`), niet in de rij rechtsboven; hun regel staat in de legenda van een handleiding die ze
 * gebruikt.
 */
export const SYMBOLEN_096: readonly SymboolSoort[] = ["draaipunt", "doorsnede"];

/**
 * HS22, V209 (bouwplan 0.8.8): de zinnen van een proef: de lezer controleert of iets past, loopt, draait of aantrekt.
 * Elk beeld met een van deze zinnen heeft het symbool "controleer" (BC36). "Haaks" (beeld.haaks) hoort er niet bij: dat
 * houdt de winkelhaak. FP3 (0.9.5): de maat van de frontplaat tegen de opening; LN1: de lade loopt in de losse bak (nieuwe zinnen: geen oud
 * beeld verandert).
 */
export const PROEF_ZINNEN: readonly string[] = ["beeld.bakPast", "beeld.bakPast2", "beeld.bakkenPassen", "beeld.bakkenPassen2", "beeld.zitOp", "beeld.ladeLoopt", "beeld.ladesLopen", "beeld.proef", "beeld.magneetProef", "beeld.folieProef", "beeld.folieProefDicht", "beeld.vangerProef", "beeld.inzetControle", "beeld.inzetVoorwerp", "beeld.inzetVoorwerpen", "beeld.frontplaatMaat", "beeld.frontplaatMaatVol", "beeld.ladeLooptIn", "beeld.ladeLooptNiveau"];
/**
 * PN3, V279 (bouwplan 0.9, stap G, blinde lezer G-3): op een kaart met `herzien` is ook de proef van pen en lus ("Sluit
 * de doos: de lus gaat over de pen") een proef met het symbool "controleer". De oude kaarten houden hun beeld (G22).
 */
export const PROEF_ZINNEN_090: readonly string[] = ["beeld.sluitProef"];
/** H27.31, ZN1, ZN4, V603 (0.9.6): de controle en de proef van de zwenkbakken (nieuwe zinnen: geen oud beeld verandert). */
export const PROEF_ZINNEN_096: readonly string[] = ["beeld.zwenkDicht", "beeld.zwenkOpen"];
/** HS22, PN3: is dit de zin van een proef? `nieuw`: de kaart heeft `herzien`. */
export const isProefZin = (sleutel: string, nieuw: boolean): boolean => PROEF_ZINNEN.includes(sleutel) || PROEF_ZINNEN_096.includes(sleutel.replace(/Een$/, "")) || sleutel.startsWith("beeld.proefBeweging") /* 27.35, HB8 */ || (nieuw && PROEF_ZINNEN_090.includes(sleutel));

/**
 * HS21: de stalen van de legenda (kleur = materiaal). Grijsbord, papier en linnen staan er altijd.
 * V288 (0.9.0, stap I; besluit van de gebruiker na STOP 3: "regels in legenda"): "stippen" (BT3: papier met bijna de
 * kleur van karton heeft stippen) en "magneetfolie" (MF3: de donkere strook met het gele merk), alleen als de beelden
 * ze gebruiken en alleen op een kaart met `herzien` (G22).
 */
export type Staal = "karton" | "papier" | "stippen" | "linnen" | "vouwkarton" | "folie" | "acrylspiegel" | "magneetfolie";
export const STALEN_VAST: readonly Staal[] = ["karton", "papier", "linnen"];
/** HS21: de pijlsoorten die altijd in de legenda staan; "heenEnTerug" alleen als de handleiding hem gebruikt (MH9). */
export const PIJLEN_VAST: readonly PijlSoort[] = ["recht", "boog", "zigzag", "draai"];
/** De groep van de folie over een venster (`modulair/module/venster.ts`, GROEP_FOLIE). */
const GROEP_FOLIE_BEELD = "folie";

/**
 * BT3, V288: de kleur van het eerste papier met stippen in de beelden (niet het vouwkarton: dat heeft streepjes; niet
 * een magneet). Alleen op een kaart met `herzien`; anders undefined.
 */
export function stippelPapier(model: Pick<Beeldmodel, "stappen"> & Partial<Pick<Beeldmodel, "patroon" | "template">>): string | undefined {
  if (!model.patroon?.length || !model.template || !HERZIEN.includes(model.template)) return undefined;
  const patroon = new Set(model.patroon.map((k) => k.toLowerCase()));
  for (const b of model.stappen.flatMap((s) => s.beelden)) {
    for (const m of [...b.papier.map((p) => p.materiaal), ...b.delen.flatMap((d) => d.bekleed ?? []).map((x) => x.materiaal)]) {
      if (m.soort === "papier" && m.rol !== "vouwkarton" && m.rol !== "magneet" && patroon.has(m.kleur.toLowerCase())) return m.kleur;
    }
  }
  return undefined;
}

/** HS21, VT1 d, V287, V904: wat er in de legenda van een handleiding staat, of wat haar beelden gebruiken. */
export interface LegendaInhoud {
  symbolen: SymboolSoort[];
  pijlen: PijlSoort[];
  stalen: Staal[];
  vouw: boolean;
  inzet: boolean;
  /** V904 (vraag 9 en 10; W17): de tekens met een eigen regel (`legendatekens.ts`); alleen op een kaart met `herzien` (G22). */
  tekens: LegendaTeken[];
}

/** HS21: wat de beelden van een handleiding gebruiken: symbolen, pijlsoorten en stalen (BC35). */
export function gebruiktInBeelden(model: Pick<Beeldmodel, "stappen"> & Partial<Pick<Beeldmodel, "patroon" | "template">>): LegendaInhoud {
  const beelden = model.stappen.flatMap((s) => s.beelden);
  const symbolen = new Set<SymboolSoort>();
  const pijlen = new Set<PijlSoort>();
  const stalen = new Set<Staal>();
  for (const b of beelden) {
    for (const x of b.symbolen) symbolen.add(x.soort);
    // V530, V624: de stip met de ring en de inzet met de doorsnede
    if (b.draaipunten?.length) symbolen.add("draaipunt");
    if (b.inzet === "doorsnede") symbolen.add("doorsnede");
    for (const p of b.pijlen) pijlen.add(p.soort);
    for (const d of b.delen) {
      if (d.blok.groep === GROEP_FOLIE_BEELD) stalen.add("folie");
      // H27.27, W17 (0.9.4): de acrylspiegel (glansstrepen)
      else if (d.blok.groep === "acrylspiegel") stalen.add("acrylspiegel");
      // V288: de strook magneetfolie (MF3)
      else if (d.blok.code === "magneetfolie" && !d.geest && model.template && HERZIEN.includes(model.template)) stalen.add("magneetfolie");
      else if (d.blok.materiaal === "karton") stalen.add("karton");
      for (const x of d.bekleed ?? []) if (x.materiaal.soort !== "karton") stalen.add(x.materiaal.rol === "vouwkarton" ? "vouwkarton" : x.materiaal.soort);
    }
    for (const p of b.papier) stalen.add(p.materiaal.rol === "vouwkarton" ? "vouwkarton" : p.materiaal.soort);
  }
  // V288: papier met stippen (BT3)
  if (stippelPapier(model)) stalen.add("stippen");
  // VT1 d (0.9.0): het vouwsymbool (alleen op de kaarten met `herzien`: de andere hebben het teken niet)
  return { symbolen: [...symbolen], pijlen: [...pijlen], stalen: [...stalen], vouw: beelden.some((b) => !!b.vouwen?.length), inzet: beelden.some((b) => b.inzet === "vanBoven"), tekens: model.template && HERZIEN.includes(model.template) ? tekensInBeelden(model) : [] };
}

/**
 * HT4 (H25.13, 0.9.0): het materiaal van het vouwkarton in de beelden (de inzet). Het staal van de legenda neemt
 * hetzelfde materiaal: zo heeft het de streepjes van de beelden. BC35 leest het ook.
 */
export function vouwkartonMateriaal(model: Pick<Beeldmodel, "stappen">): Exclude<Materiaal, { soort: "karton" }> | undefined {
  for (const b of model.stappen.flatMap((s) => s.beelden)) {
    for (const m of [...b.delen.flatMap((d) => d.bekleed ?? []).map((x) => x.materiaal), ...b.papier.map((p) => p.materiaal)]) if (m.soort !== "karton" && m.rol === "vouwkarton") return m;
  }
  return undefined;
}

/**
 * HS21 (bouwplan 0.8.8): de inhoud van de legenda van een handleiding. De legenda (`teken/legenda.ts`) en de controle
 * (BC35) lezen deze ene lijst: de vaste symbolen, pijlen en stalen, en de extra die de beelden gebruiken.
 */
export function legendaInhoud(model: Pick<Beeldmodel, "stappen"> & Partial<Pick<Beeldmodel, "patroon" | "template">>): LegendaInhoud {
  const g = gebruiktInBeelden(model);
  return {
    symbolen: [...SYMBOLEN, ...[...SYMBOLEN_EXTRA, ...SYMBOLEN_096].filter((x) => g.symbolen.includes(x))],
    pijlen: [...PIJLEN_VAST, ...(g.pijlen.includes("heenEnTerug") ? (["heenEnTerug"] as const) : [])],
    // V288: "stippen" direct na "papier"; "magneetfolie" als laatste
    stalen: (["karton", "papier", "stippen", "linnen", "vouwkarton", "folie", "acrylspiegel", "magneetfolie"] as const).filter((x) => STALEN_VAST.includes(x) || g.stalen.includes(x)),
    // VT1 d: de regel "Vouw" (en "Klappen" voor de boogpijl) als de handleiding het vouwsymbool gebruikt
    vouw: g.vouw,
    // HT8, V287: de uitleg van de inzet "van boven" als een beeld haar heeft
    inzet: g.inzet,
    // V904: elke regel alleen als het teken in een beeld van de handleiding staat
    tekens: g.tekens,
  };
}

export interface BeeldSymbool {
  soort: SymboolSoort;
  /** Drogen: "10 min" / "24 u"; herhaal: "× 3". */
  tekst?: string;
}

/** SH3: een loep op een klein detail. */
export interface Loep {
  /** Het detail (wereld). */
  midden: Vec3;
  /** Straal van het detail in de wereld (mm). */
  straal: number;
  /** SH3e: een heel getal: 2 tot 20 bij een maat (de kleinste waarbij de maat 8 mm is en de ketting in de loep past), 2 tot 4 bij een actiedeel. */
  vergroting: number;
}

/** HM2, HM5: een beweging van het actiedeel van begin naar eind. */
export interface Beweging {
  actie: string[];
  /** Eenheidsvector van begin naar eind. */
  richting: Vec3;
  afstand: number;
  /** Midden van het actiedeel aan het begin en aan het eind. */
  begin: Vec3;
  eind: Vec3;
}

/** H27.31, ZN3, V530, V624: de doorsnede van arm, wand en splitpen: de lagen van buiten naar binnen (mm). */
export interface SplitpenSnede {
  lagen: { soort: "kop" | "papier" | "karton" | "benen"; van?: "arm" | "wand"; dik: number }[];
  /** De doorsnee van de kop, de splitpen en het gat. */
  kop: number;
  pen: number;
  gat: number;
  /** Van het hart van de splitpen tot het eind van een been, en tot het (beklede) eind van de arm. */
  been: number;
  eind: number;
}

/** H25.1: één tekening in een kader, met een letter en één zin. */
export interface Beeld {
  /** "7a". */
  id: string;
  letter: string;
  soort: HandelingSoort;
  /** KH1: altijd een camera van boven. (Het type laat de oude kijkhoeken toe, zodat BC1 ze kan vinden.) */
  camera: Kijk;
  /** KH2: het werkstuk ligt omgedraaid op de tafel (de oriëntatiekubus toont "B" onder). */
  omgedraaid?: boolean;
  /** SH1, SH2: de schaalgroep (onderdeel of samenvoeging). */
  groep: string;
  /**
   * H28, PN3, MF3 (bouwplan 0.9, ronde 0.9.0): dit beeld toont een ander onderdeel dan dat van de stap (de bak met de
   * lus in de stap van de kast; de kast plat in de stap van de bak): BC10 toetst het werkstuk van dít onderdeel. Of "lipje" (V894): het losse
   * lipje met de pen, vóór het aan de doos komt; dan staat er geen karton van de doos in het beeld.
   */
  werkstuk?: string;
  /**
   * SH1b (STOP 1, voorstel): dit beeld (een groot vel plat naast het werkstuk) heeft een eigen, kleinere schaal; de
   * andere beelden van de stap vullen hun kader. De schaal staat dan in het beeld zelf.
   */
  eigenSchaal?: boolean;
  /** LY3b (plan 0.8.1, P5, V8): het raster van de stap: elk kader van de stap is even groot, op elke pagina (camera.ts). */
  raster?: { kolommen: number; rijen: number; b: number; h: number };
  /** SH1: mm op papier per mm in de wereld (camera.ts). */
  schaal?: number;
  delen: BeeldDeel[];
  papier: BeeldPapier[];
  /** N40: zijvlakken van karton met lijm (arcering); `punten` = alleen dit deel van het zijvlak (de lijmstrook). */
  // PH-10 (V903): `verborgen`: de strook is in dit beeld niet te zien: een gestreepte omtrek in de lijmkleur (lijmrand.ts)
  lijm: { blok: string; index: number; punten?: Vec3[]; verborgen?: true }[];
  /** KH4, BC2: het doelvlak van de handeling (zijvlakken), naast het actiedeel. */
  doel?: { blok: string; index: number }[];
  /** LC8 (bouwplan 0.8.6), KH4, BC2b: het doel moet te zien zijn als de geest afdekt; anders een beeld van achter. */
  zonderGeest?: true;
  /**
   * HT8, V277 (bouwplan 0.9, stap G, blinde lezer G-1): de plaat van de flappen haaks blijft dicht (geen geest, KH5), met
   * haar code: de flappen in hun beginstand (gestreept) zijn dan het enige doorzichtige in het beeld. Blok-id's.
   */
  dicht?: string[];
  /**
   * HT8, V287 (bouwplan 0.9, stap I; besluit 1 van STOP 3): de inzet "van boven" bij flappen haaks. De cirkel van de loep
   * toont de vouw recht van boven: de plaat als balk, elke flap in haar beginstand (gestreept, in het verlengde van de
   * plaat) en in haar eindstand (haaks), met één kwartboog per flap en de maat van de flap. In het beeld zelf houden
   * de vouwen alleen hun lijn. Alleen als de vouwlijnen rechtop staan (de plaat staat op haar rand).
   */
  inzet?: "vanBoven" | "doorsnede";
  /**
   * H27.31, ZN3, ZN4, V530, V624 (0.9.6): bij de inzet "doorsnede": de delen op de as van een splitpen, op volgorde van
   * buiten naar binnen, met hun echte dikte (`zwenkMaten`).
   */
  snede?: SplitpenSnede;
  /** H27.31, ZN4, V530, V624 (0.9.6): de draaipunten die de lezer in dit beeld nodig heeft (wereld): een stip met een ring. */
  draaipunten?: Vec3[];
  /**
   * V274 (bouwplan 0.9, MT53): haalt het actiedeel in de camera van de groep geen 60 % als de geest afdekt (BC2b), dan
   * kiest dit beeld de camera waarin dat wel zo is (eerst de tegenovergestelde). Een klep aandrukken (KP4).
   */
  kiesCamera?: true;
  /**
   * V312 (ronde 0.9.1, na STOP 2): zoals `kiesCamera` (bak passen, dek plaatsen). camera.ts haalt de vlag na gebruik weg:
   * zo staat zij niet in het beeldmodel en blijft een beeld dat 60 % haalt gelijk (DI6).
   */
  kiesZicht?: true;
  /**
   * O-096-52 (0.9.7, V675): bij `kiesZicht`: dit beeld telt niet mee voor de camera van zijn groep (de andere beelden van de
   * groep houden hun camera, G22). Gaat na het kiezen weg, zoals `kiesZicht`.
   */
  buitenGroep?: true;
  /**
   * O-096-53 (0.9.7, stap C1; V680; BC31, V614): het werkstuk blijft in dit beeld op een vlak staan: is na het kiezen van de
   * geesten alleen een plaat op haar rand nog dicht (minder dan 100 mm² op de tafel), dan wordt de plaat op de tafel die het
   * doel het minst bedekt weer dicht, als het doel dan nog voor 60 % te zien is. Gaat na gebruik weg, zoals `kiesZicht`.
   */
  voetVast?: true;
  /**
   * Stap H (0.9.5, paginacontrole P1; BC2): bij `kiesZicht`: het zicht op een fijn raster. Een flap van 2,5 mm valt anders
   * tussen de vakjes: geen wand werd doorzichtig en de flap was niet te zien. Gaat na het kiezen weg, zoals `kiesZicht`.
   */
  fijnZicht?: true;
  /**
   * V785 (0.9.7, stap C2; O-096-73; BC2b): blokken die alleen actiedeel worden als het smallere actiedeel (de scharniersteun)
   * geen 60 % haalt als de geest afdekt. camera.ts haalt het veld na gebruik weg.
   */
  actieTerug?: string[];
  /**
   * V428 (ronde 0.9.3, versie 0.9.4, stap G; O-094-10): haalt het beeld binnen in de bak geen 60 % als de geest afdekt
   * (BC2b), dan worden de delen die het doel het meest bedekken één voor één laag afgesneden, ook onder de grens van
   * 15 % (KH5). camera.ts haalt de vlag na gebruik weg (DI6).
   */
  snijTotZicht?: true | "gedraaid"; // ("gedraaid": V969, ook een wand van een gekanteld deel)
  /**
   * H27.31, ZN3, V626 (0.9.6): is één actiedeel op zich voor minder dan 60 % te zien (een paar benen van een splitpen in de
   * hoek), dan wordt de wand ervoor laag afgesneden, ook als het beeld als geheel wel 60 % haalt. camera.ts haalt de vlag na
   * gebruik weg (DI6).
   */
  elkDeelInZicht?: true;
  /**
   * HS6, V125 (bouwplan 0.8.7): deze codes staan altijd in het beeld; is het deel afgedekt (BT12a), dan staat de code
   * naast het deel met een korte lijn.
   */
  codeNaast?: string[];
  /**
   * HS25, O-095-23 (0.9.7, stap C1; V745): deze delen (blok-ids) noemt de zin; is zo'n deel een geest, dan houdt het zijn code
   * (ernaast, met een korte lijn, zoals HS22): "vouw de omslagen onder de bodem" toont dan ook waar de bodem is.
   */
  codeGeest?: string[];
  /**
   * G-13 (0.9.7, stap G; V929): de platen (blok-ids) waar het papier van dit beeld op komt. `plaatVanVel` (stappen.ts) maakt er na
   * het kiezen van de camera "op X" op het papier of `codeGeest` van en haalt het veld weg.
   */
  plaatVanVel?: string[];
  /** KH5 (bouwplan 0.8.6, blinde lezer E-7): het papier dat op het actiedeel geplakt is, wordt nooit een geest. */
  papierMetActie?: true;
  pijlen: BeeldPijl[];
  /**
   * O-096-79 (V903; W17; KH2b): het deel kantelt 90° om deze onderrand (dik, in de actiekleur; de rand blijft op de tafel);
   * `na`: de omhulling waar het daarna staat (grijze streepjes). Het beeld toont het deel zoals het nu ligt; `rechtop`: weer omhoog.
   */
  kantel?: { rand: [Vec3, Vec3]; na: { min: Vec3; max: Vec3 }; rechtop?: true };
  /** VT1 (0.9.0): de vouwsymbolen van een vouwbeeld (alleen op de kaarten met `herzien`). */
  vouwen?: Vouw[];
  richtlijnen: Richtlijn[];
  /**
   * HS23, V212 (bouwplan 0.8.8): de middenlijn van een deel (wereld), voor een maat "uit het midden": een streep-punt-
   * lijn over het deel; de tekenlaag verlengt haar 2 mm voorbij elke rand.
   */
  middenlijnen?: Richtlijn[];
  maten: BeeldMaat[];
  /**
   * V925 (0.9.7, stap G; SH3f): dezelfde maat op verschillende hoeken: camera.ts voegt de set toe die de lezer het best ziet (vooraan,
   * niet achter een deel) en haalt het veld weg.
   */
  kiesMaten?: BeeldMaat[][];
  symbolen: BeeldSymbool[];
  loep?: Loep;
  /** SH3h (plan 0.8.1, P7, blinde lezer ronde 4): de loep staat op deze delen (blok-ids), ook als er meer actiedelen zijn. */
  loepDelen?: string[];
  /**
   * V637 (2) (0.9.6, stap G, tweede lezing van de blinde lezer, G-11): het midden van de loep (wereld), als dat niet het
   * midden van `loepDelen` en `loepPunten` is: bij "steek het lusje door de snede" staat de loep op de snede.
   */
  loepMidden?: Vec3;
  /**
   * V637 (1) (0.9.6, stap G, tweede lezing van de blinde lezer, G-10; SI3): dit beeld krijgt geen loep, ook als het
   * actiedeel een klein detail is (SH3e). Alleen "houd het etiketvak los voor de wand": de maten staan in het beeld zelf.
   */
  zonderLoep?: true;
  /** Blinde lezer 0.8.6, B-3 (bouwplan 0.8.7): punten (wereld) die ook in de loep van `loepDelen` vallen (de lijm in de plaat). */
  loepPunten?: Vec3[];
  /** V946 (0.9.7, stap G; BC25): deze punten staan alle in de loep: haar midden ligt ertussen en zij vergroot zo nodig minder (twee inkepingen). */
  loepHeel?: Vec3[];
  /** HS24 (bouwplan 0.8.8): de loep staat op een punt van een vlak (`loepPunten`) met ten minste deze vergroting. */
  loepMin?: number;
  /** SU2, V618 (0.9.6): de loep vergroot ten hoogste zoveel: het detail blijft in zijn omgeving te herkennen. */
  loepMax?: number;
  /**
   * V781 (0.9.7, stap C2; O-094-14, G-14, D-5; N39, BT1): de contour in de actiekleur ligt om elke lijmstrook (`lijm`), niet
   * om het hele deel dat de lijm krijgt; een strook achter een wand krijgt een streeplijn. Alleen herziene kaarten.
   */
  omtrekLijm?: true;
  /** HS24: de loep toont één van zoveel gelijke details ("× 4" naast de loep). */
  loepAantal?: number;
  beweging?: Beweging;
  /** HM6: het doelvak (streeplijn in de actiekleur) met een nummer. */
  vak?: { punten: Vec3[]; nummer?: string };
  /** V81, F-6 (stap M2): meer doelvakken in één beeld (elk dekseltje zijn eigen vak met zijn nummer). */
  vakken?: { punten: Vec3[]; nummer?: string }[];
  /**
   * BT13 (plan 0.8.1, P7, blinde lezer): de naam van het actiedeel als het geen code op de tekening heeft: de P-code
   * van een vel ("P4") of een sleutel van een naam ("rolkort.lusje"). De tekening zet de naam op of naast het deel.
   */
  actieNaam?: { code?: string; sleutel?: string; /** V896: alle vellen bij "× n" ("P14, P15") */ alle?: string };
  /** V81, F-8 (stap M2): delen zonder code (blok-ids) met hun naam (een rol: `rolkort.<rol>`), zoals BT13. */
  namen?: { blokken: string[]; rol: string; /** V895: het nummer in de naam ("bak 1") */ nr?: number }[];
  /** O-093-14 (V897): dit beeld legt of zet een los deel op de tafel: geen pijl (BC23 toetst dat het er ook ligt). */
  neerleggen?: true;
  /** KH4b (plan 0.8.1, P6, O15): de handeling gebeurt aan de binnenkant: de camera waarin het actiedeel het best te zien is. */
  vanBinnen?: boolean;
  /**
   * V43, D-3 (blinde lezer D, stap M2): de normaal van het vlak waar de lezer tegenaan moet kijken (de binnenkant van de
   * wand van een richel): kijkt het van de camera van de groep af, dan klapt de camera om (camera.ts, `kijkNaar`).
   */
  kijkOp?: Vec3;
  /**
   * V43, D-7 (blinde lezer D, stap M2): dit beeld toont de delen zoals het volgende beeld van de groep (de snede van de
   * wanden binnen in een bak, MR25), zodat beide beelden dezelfde delen tonen (camera.ts, `neemSnedeOver`).
   */
  snedeAls?: "volgende";
  /** KH4: dit beeld is dezelfde handeling van achter gezien. */
  vanAchter?: boolean;
  /**
   * O7, WS5 (bouwplan 0.8.5, BC2): ook een paneel dat in déze stap al geplakt is, volgt zijn blok: is de wand een geest
   * of afgesneden, dan het paneel ook (anders zweeft een strook papier voor het doel). Alleen de ontwerpen van 0.8.5
   * (G1, `herzien`): de 19 bestaande kaarten houden hun beelden.
   */
  papierVolgt?: boolean;
  /**
   * KH5a, H27 MR25: de handeling gebeurt binnen in een bak (een steun tegen de wand, een bak in zijn vak): een wand die
   * het doel bedekt, is laag afgesneden (doorsnede) in plaats van doorzichtig, zoals bij binnen bekleden.
   */
  inBak?: boolean;
  /** BT9: een fout-beeld (✗) naast het goede beeld. */
  fout?: boolean;
  /** TS1, TS2: de zin, uit de handeling. */
  zin: Tekst;
  /** Woorden die de zin noemt (codes en rolnamen van de actiedelen), voor TS3. */
  noemt?: string[];
  /** Alleen bij de omzetting van 0.7.1: de tekenvolgorde (blok-ids en papier-ids van achter naar voor). */
  volgorde?: string[];
}

/** LY2: wat de lezer nodig heeft (de kolom "Nodig"). */
export interface Nodig {
  /** `dikte` (H27.23, DI4, V314; blinde lezer 0.9.2, G-1): alleen bij een deel met een eigen dikte (niet t). */
  karton: { code: string; naam: Tekst; aantal: number; maat: string; dikte?: number; vorm?: Punt2[]; gaten?: Gat[] }[]; // `vorm`, `gaten` (V703): het silhouet is de ware vorm
  /** MD22 (bouwplan 0.8.7): `vouwkarton`: het vel van een inzet (kop "Vouwkarton" in plaats van "Papier en linnen"). */
  papier: { naam: string; kleur: string; codes: string[]; linnen?: boolean; maat?: string; vouwkarton?: true; /** V701: de naam van een scharnierstrook zoals in de zin ("C L–NC L"), bij de codes van het snijvel. */ strook?: string[]; /** G-18 (V931): twee stroken op dezelfde naad: de kant. */ zijde?: "binnen" | "buiten" }[];
  /** V702 (0.9.7, O-096-78): wat in deze stap in de doos komt en geen karton of papier is: pen, lipje, band, lint, splitpennen, voetjes, vulling, magneten, folie, knop, kraftpapier. */
  onderdelen?: Tekst[];
  /** Het gereedschap (V702: uit de tekens van de beelden). */
  hulp: Tekst[];
  drogen?: Tekst;
  /** H27.31, LO1, V599 (0.9.6): karton snijden met elk deel één keer op de tafel: past de lijst niet op de bladzijde, dan zonder namen. */
  kort?: true;
  /** W9 (X11, H17.5, H19.4, H13): korte regels onder "Let op": laaghoogte, deellijn, plaats van de sluitingen. */
  notities?: Tekst[];
  /** H12.7, W9: het vakdiagram met de netto vakmaten bij het plaatsen van de schotten (segment, data). */
  vakdiagram?: { maten: unknown; netto: { lengte: number; breedte: number }; n: number };
}

export interface StapBeelden {
  /** RP5 (0.9.6, V585): de stap komt uit de losse doos van een romp: de id van haar onderdeel en het voorvoegsel van haar blokken in het geheel. */
  romp?: { id: string; voor: string };
  nummer: number;
  /** Het id van de stap (kern/handleiding.ts). */
  id: string;
  kop: Tekst;
  /** LY1: "Onderdeel: <naam>". */
  onderdeel?: Tekst;
  herhaling?: number;
  nodig: Nodig;
  beelden: Beeld[];
}

/** H25.1: het beeldmodel van een kaart. */
export interface Beeldmodel {
  kaart: string;
  template: string;
  /** BT1, BT2: één actiekleur en één lijmkleur per PDF. */
  actiekleur: string;
  lijmkleur: string;
  /** BT3: papierkleuren met een stippelpatroon (te dicht bij karton). */
  patroon: string[];
  stappen: StapBeelden[];
}

/** MT54: de zinnen van een klaar-beeld ("Klaar: …"): het toont geen handeling. */
const KLAAR_ZIN = /^beeld\.(klaar|dekseltjeLigt$|valsLigt$|losseWandStaat$)/;

/**
 * HL8, O-096-96 j (V902; W17): hoe vaak de lezer de handelingen van een stap met `herhaling` nog moet doen als hij de
 * beelden gevolgd heeft. De stap toont één exemplaar: "× herhaling". Tonen de beelden van de stap zelf al meer exemplaren
 * (de twee deuren met elk hun vel, de lades in vak 1, 2 en 3), dan zoveel minder, en bij alle exemplaren 1: geen teken.
 * `exemplaren`: per herhaald deel van de stap de blokken van elk exemplaar.
 */
export function keerTeDoen(s: Pick<StapBeelden, "herhaling" | "beelden" | "nodig">, exemplaren: string[][][] = []): number {
  const n = s.herhaling ?? 1;
  if (n < 2) return 1;
  let getoond = 1;
  if (s.nodig.papier.length) {
    // een vel per exemplaar: de codes van gelijke vellen staan op één regel van "Je hebt nodig" (P9, P12)
    const codes = new Set(s.beelden.filter((b) => !b.symbolen.some((x) => x.soort === "herhaal")).map((b) => String(b.zin.waarden?.code ?? b.zin.vel ?? "")));
    for (const p of s.nodig.papier) getoond = Math.max(getoond, p.codes.filter((x) => codes.has(x)).length);
    const rij = s.nodig.papier.find((p) => p.codes.filter((x) => codes.has(x)).length === getoond);
    if (getoond > 1 && rij) return rij.codes.length % getoond ? 1 : rij.codes.length / getoond;
  } else {
    const actie = new Set(s.beelden.flatMap((b) => b.delen.filter((d) => d.rol === "actie" && !d.geest).map((d) => d.blok.id)));
    getoond = Math.max(1, ...exemplaren.map((x) => x.filter((e) => e.some((id) => actie.has(id))).length));
  }
  return n % getoond ? 1 : n / getoond;
}

export const isKlaarBeeld = (b: Pick<Beeld, "zin">): boolean => KLAAR_ZIN.test(b.zin.sleutel);

/** V902: "× n" in elk handelingsbeeld dat het teken nog niet heeft; een klaar-beeld toont geen handeling (MT54). */
export function metHerhaling(beelden: Beeld[], n: number): Beeld[] {
  if (n < 2) return beelden;
  return beelden.map((b) => (isKlaarBeeld(b) || b.symbolen.some((x) => x.soort === "herhaal") ? b : { ...b, symbolen: [...b.symbolen, { soort: "herhaal", tekst: `× ${n}` }] }));
}

/** De letter van beeld i (0 → a, 25 → z, 26 → aa). */
export function letterVan(i: number): string {
  return i < 26 ? String.fromCharCode(97 + i) : letterVan(Math.floor(i / 26) - 1) + String.fromCharCode(97 + (i % 26));
}

/** Een leeg beeld met de vaste velden; de recepten vullen het aan. */
export function nieuwBeeld(stap: number, i: number, x: Partial<Beeld> & Pick<Beeld, "soort" | "camera" | "groep" | "zin">): Beeld {
  const letter = letterVan(i);
  return { id: `${stap}${letter}`, letter, delen: [], papier: [], lijm: [], pijlen: [], richtlijnen: [], maten: [], symbolen: [], ...x };
}
