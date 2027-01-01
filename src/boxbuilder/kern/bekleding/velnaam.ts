// 0.9.5, stap H (paginacontrole; V443, FP3, LN1, BC12): de tekstsleutel van het vlak in de titel van een vel (vellen,
// aftekentekening, paneel Papier, Export). Geen DOM.
import { stukNaam } from "../kartonindeling";
import type { PapierDeel } from "../papier";
import { ROMP_LETTERS, ROMP_LETTERS_KAAL } from "../rompletters";

const VEL_CODE = new RegExp(`^([A-Z]+\\d*(?:${ROMP_LETTERS})?)\\.(\\d+)$`);
const VEL_KAAL = new RegExp(`\\d(?:${ROMP_LETTERS_KAAL})?$`);

/** LN1: de strook van een wand van een losse bak heeft de wand in haar id; haar naam is die van de strook in de doos. */
export const vlakZonderBlok = (id: string) => id.replace(/^spiegel\.strook\.[^.]+\.(voor|achter|links|rechts)\.(boven|onder)\.binnen$/, "spiegel.strook.$1.$2.binnen");

/** V443, FP3: het vel van een ladeplank en van een frontplaat heet naar zijn plaat (niet "Legplanken", "Ladefront"). */
export function plaatSleutel(d: Pick<PapierDeel, "uitslag"> & { laag?: string }): string | undefined {
  // (LO1, V598, 0.9.6: het vel van de tussenbodem van het middendeel heet naar zijn vlak)
  if (d.uitslag?.naam === "ladeplank" && /^midden\./.test(d.uitslag.laag)) return undefined;
  if (d.uitslag?.naam === "ladeplank") return "onderdeel.ladeplank";
  if (d.uitslag?.naam !== "frontplaat") return undefined;
  const nr = /^lade(\d+)\./.exec(d.uitslag.laag);
  return nr ? `onderdeel.frontplaat${nr[1]}` : "onderdeel.frontplaatLade";
}

/**
 * H27.32, V638 (1), LO1 (0.9.6, stap H): het middendeel van de ladetoren ligt bij het bekleden op zijn achterwand; het
 * vel "bodem" komt dus op de achterwand NA, "wandB" op de bodem of het dak NB en "wandC" op een zijwand NC. Die vellen
 * heten naar hun plaat (`uitslag.deel.midden.buiten.*`), niet "Losse bodem", "Lange wand" en "Korte wand". Elk ander
 * vlak houdt de naam van zijn deel (G22).
 */
const middenDeel = (laag: string | undefined, naam: string): string => (laag === "midden.buiten" && (naam === "bodem" || naam === "wandB" || naam === "wandC") ? `midden.buiten.${naam}` : naam);

/** V889: het papier van een steun, een richel of een aanslag heet daarnaar; "Schotpapier" is alleen van een schot (H11.2). */
const PAPIER_VAN: readonly [RegExp, string][] = [[/^(ST|KS|MS)\d/, "steun"], [/^RI\d/, "richel"], [/^AS\d/, "aanslag"], [/^G[EW]\d/, "geleider"], [/^MV\d/, "magneetvlak"]];

/** De tekstsleutel van een vel (`uitslag.deel.*`), voor de PDF, het paneel Papier en Export › Uitslagen. */
export function deelSleutel(d: Pick<PapierDeel, "naam" | "uitslag">, naam: string): string {
  const u = d.uitslag;
  // LO1, V597 (0.9.6): een stuk van de strook van een romp gaat niet rondom
  if ((u?.scharnierWanden?.length ?? 4) < 4) return "uitslag.deel.strookDeel";
  if (naam === "schot") return `uitslag.deel.${PAPIER_VAN.find(([p]) => p.test(d.naam))?.[1] ?? naam}`;
  // V974 (0.9.7, stap H; H-25; BB15, BB16, V636 (7)): het vlak "scharnier" van D2, D3, D4, D7 en de Bakkentoren heeft een strook die
  // buiten over de naad komt, en bij D2 en D4 een binnenstrook. Alle stroken heetten "Binnenscharnier" of "scharnier binnen"
  if (u?.laag === "scharnier" && naam === "scharnier") return "uitslag.deel.strookBuiten";
  if (u?.laag === "scharnier" && naam === "scharnier binnen") return "uitslag.deel.strookBinnen";
  const midden = middenDeel(u?.laag, naam);
  // V883 (0.9.7, stap F; vraag 4): stuk per stuk: "Lange wand" en "Korte wand" volgen de lengte, zoals in de stuklijst
  return `uitslag.deel.${midden === naam && u?.wandOmgekeerd ? (naam === "wandB" ? "wandC" : "wandB") : midden}`;
}

/**
 * V887 (0.9.7, stap F; vraag 8; PH-14): de code van een vel zonder punt: "SK.1" → "SK1". Eindigt de code op een cijfer, dan een
 * letter, zoals in de zin en in de stuklijst (HT6 c): "ST1.1" → "ST1a". De naam in de kern (`d.naam`) verandert niet.
 */
export const velCode = (naam: string, plaatCode?: string): string =>
  // V998 (0.9.7, stap H; O-097-61): een code met een punt blijft: "MK1.1", en van meer gelijke "MK1.1a"
  plaatCode ? plaatCode + (naam === plaatCode ? "" : stukNaam(Number(naam.slice(plaatCode.length + 1)) - 1)) : naam.replace(VEL_CODE, (_, code: string, n: string) => (VEL_KAAL.test(code) ? code + stukNaam(Number(n) - 1) : code + n));

/** SC4, N52: de code van de plaat waar een vel bij hoort: "SK.1" → "SK"; V998: "MK1.1.2" → "MK1.1". */
export const velPlaat = (d: Pick<PapierDeel, "naam" | "plaatCode">): string => d.plaatCode ?? d.naam.split(".")[0]!;

/**
 * V999, V190 (Z1 van de nakijker na STOP 3): een vel met aan één eind een flap minder is niet gelijk aan zijn spiegelbeeld. De tekening
 * toont de lijmkant; de naam op het snijvel zegt dat dan ("lijmkant boven", `afteken.lijmkant`).
 */
export const lijmkantNoemen = (d: Pick<PapierDeel, "uitslag">): boolean => !!d.uitslag?.openFlap && d.uitslag.openFlap.begin !== d.uitslag.openFlap.eind;

/** V975 (0.9.7, stap H; H-26; O-096-89): "Binnenkruis (1)", niet "Binnenkruis kruis (1)" (en in het Engels geen Nederlands woord). */
export const zonderSoort = (code: string): string => code.replace(/^kruis (?=\()/, "");
