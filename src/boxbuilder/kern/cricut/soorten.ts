// H25.15 (plan 0.9.11): de gegevens van de export voor de Cricut. Geen DOM, geen bijwerkingen. Alle maten in mm, x naar
// rechts, y omlaag. De export berekent geen uitslag opnieuw (CI2): hij leest wat de kern al maakt.
import type { Lijn, Methode, Punt } from "../uitslag";

export type { Lijn, Punt };

/** F1: het raster en het snijvlak van de twee matten. De breedte (x) is 304,8; de lengte (y) gaat de machine in. */
export const MAT = {
  klein: { raster: { b: 304.8, h: 304.8 }, snijvlak: { b: 292.1, h: 292.1 } },
  groot: { raster: { b: 304.8, h: 609.6 }, snijvlak: { b: 292.1, h: 596.9 } },
} as const;
export type Matsoort = keyof typeof MAT;
/** CR4, F4: het snijblok begint 6,35 mm uit de rasterhoek van de mat (dat is ook de hoek van het vel). */
export const BLOKHOEK = 6.35;
/** CR1: de rand tussen de velrand en de eerste snijlijn. */
export const RAND_STANDAARD = 10;
export const RAND_MINIMUM = 6.35;
/** CR2a: twee evenwijdige snijlijnen vallen samen of liggen ten minste zo ver uit elkaar. */
export const BIJNA = 3;
/** CR5: de ankersnede loopt van (0, 0) naar (2, 2). */
export const ANKER = 2;
/** CR6: punten per mm. */
export const PUNT = 72 / 25.4;
/** CR7: de drie groepen van het snijbestand met hun lijnkleur. */
export const KLEUR = { snijden: "#000000", rillen: "#0096d6", schrijven: "#00a651" } as const;
export type Groepnaam = keyof typeof KLEUR;
/** CR7a: hoogte van de lijnletters, de kleinste hoogte waarbij een code nog geschreven wordt, en de afstand tot een snijlijn. */
export const CODE = { hoogte: 5, kleinste: 2, vrij: 2, smalste: 8 } as const;
/** 27.35, BO9: een kruisje op een boorgat: twee lijnen van 5 mm, haaks, evenwijdig aan de randen van het deel. */
export const KRUIS = 5;
export const TOL = 1e-6;

export type Materiaalsoort = "papier" | "linnen" | "vouwkarton" | "grijsbord";
/** CM6: de mat per materiaal. */
export type Matkeuze = "auto" | "klein" | "groot";

/** De keuzes per materiaal (6.3). `materiaal` is de tekst "Materiaal in Design Space" (CR11, V3). */
export interface MateriaalKeuze {
  mat: Matkeuze;
  rand: number;
  /** CR2: 0 = delen tegen elkaar; anders ten minste BIJNA. */
  tussen: number;
  materiaal: string;
}
/** De keuzes van de regel Cricut (6.3, CI11). De sleutel van `materialen` is `Materiaalgroep.sleutel`. */
export interface CricutKeuzes {
  /** CI11a: "Cricut snijdt de overmaten". */
  overmaten: boolean;
  /** CI11b: "Cricut snijdt de bogen". */
  bogen: boolean;
  grijsbord: boolean;
  /** CR7a: "code met de pen". */
  pen: boolean;
  /** 27.35, BO10: "boorgaten met de pen": een kruisje op elk boorgat. Ontbreekt het veld, dan staat de keuze aan. */
  boorgaten?: boolean;
  materialen: Record<string, Partial<MateriaalKeuze>>;
}
export const STANDAARD_KEUZES: CricutKeuzes = { overmaten: true, bogen: true, grijsbord: true, pen: true, materialen: {} };
export const STANDAARD_MATERIAAL: MateriaalKeuze = { mat: "auto", rand: RAND_STANDAARD, tussen: 0, materiaal: "" };

/**
 * CR1, CR5: een rand is ten minste 6,35. Tussen 6,35 en 6,85 is er geen plaats voor een ankersnede in het afval: dan geldt
 * 6,35 en begint het eerste deel zelf in de hoek van het blok.
 */
export const randOpMat = (rand: number): number => (rand < BLOKHOEK + 0.5 ? RAND_MINIMUM : rand);

/** CR1, CR2, CR2a: de keuze van één materiaal, met de standaard en binnen de grenzen. */
export function materiaalKeuze(k: Pick<CricutKeuzes, "materialen">, sleutel: string): MateriaalKeuze {
  const x = { ...STANDAARD_MATERIAAL, ...k.materialen[sleutel] };
  const getal = (n: unknown, anders: number) => (typeof n === "number" && Number.isFinite(n) ? n : anders);
  const tussen = Math.max(0, getal(x.tussen, 0));
  return {
    mat: x.mat === "klein" || x.mat === "groot" ? x.mat : "auto",
    rand: randOpMat(getal(x.rand, RAND_STANDAARD)),
    tussen: tussen < TOL ? 0 : Math.max(BIJNA, tussen),
    materiaal: typeof x.materiaal === "string" ? x.materiaal.trim() : "",
  };
}

// ── Stap 1: verzamelen (CI2, CI3, CI12) ─────────────────────────────────────────────────────────────────────────────

/** Eén deel zoals de kern het geeft, in zijn eigen assen. Niets is veranderd. */
export interface CricutDeel {
  /** Uniek binnen de export. */
  id: string;
  /** P1, VK1, A, BZ1a: de code van de handleiding en de stuklijst. */
  code: string;
  contour: Punt[];
  /** CI5: alleen `vouwlijnen` van de uitslag; geen hulpvouwen. Leeg bij grijsbord (CR11). */
  vouwlijnen: Lijn[];
  /** Papier en linnen: `naDrogenSnijden` van de uitslag (overmaatlijnen en sneden, CI8, CI9). Anders leeg. */
  naDrogenSnijden: Lijn[];
  /** Papier en linnen: `sneden` van de uitslag (BK1, vensters). Vouwkarton: de uitsnedes (CI13). Grijsbord: gaten en sleuven. */
  sneden: Lijn[];
  /** Een uitslag met methode "kruis" heeft nooit overmaat (CI8). null bij grijsbord. */
  methode: Methode | null;
  /** De as in het deel waar de vezel langs loopt; null = maakt niet uit (CR8). */
  looprichting: "x" | "y" | null;
}
/** CM1, CM2: een vel of stuk van het ontwerp. `aantal` kan Infinity zijn (rol, grijsbord zonder voorraad). */
export interface Stuk {
  breedte: number;
  hoogte: number;
  aantal: number;
  looprichting?: "breedte" | "hoogte";
  /** CM2: een rol (of de standaardbaan van linnen, PL6) telt als stukken van 304,8 × 609,6. */
  rol?: true;
}
export interface Materiaalgroep {
  /** `papier:<id>`, `vouwkarton:<id>` of `grijsbord:<dikte>`: ook de sleutel van de keuzes. */
  sleutel: string;
  soort: Materiaalsoort;
  /** De naam van de papiersoort; leeg bij grijsbord (de legkaart maakt de naam uit `dikte`). */
  naam: string;
  dikte?: number;
  delen: CricutDeel[];
  stukken: Stuk[];
  /** PL10: de vellen zijn de echte stukken uit de papierlade. */
  uitVoorraad: boolean;
  /** PL6: papier zonder vel ("geen-maat"), of een papiersoort die op geen vel past ("past-niet"): geen snijbestand. */
  geenBestand?: "geen-maat" | "past-niet";
  /** Grijsbord: de codes van de delen met een inkeping (niet door de plaat): die blijft handwerk. */
  handwerk?: string[];
  /**
   * 27.35, BO10: grijsbord bij de werkwijze boren: per deel (`CricutDeel.id`) de middens van zijn boorgaten, in de assen
   * van de contour (y omlaag), met de doorsnee. De Cricut snijdt een boorgat niet: het staat niet in `sneden`.
   */
  boorgaten?: Record<string, { x: number; y: number; d: number }[]>;
}

// ── Stap 2: opschonen en bewerken (CI4, CI8, CI9, CI10, CI13, CI15) ────────────────────────────────────────────────

/** CI15: aansluitende stukjes van een snede als één pad. Bij `gesloten` is het eerste punt niet herhaald. */
export interface Snede {
  punten: Punt[];
  gesloten: boolean;
}
/** Een deel klaar voor de indeling. Alles staat in dezelfde assen: oorspronkelijke coördinaat min `verschuiving`. */
export interface BewerktDeel {
  id: string;
  code: string;
  looprichting: "x" | "y" | null;
  /** De omhullende van de contour (niet `breedte` en `hoogte` van de uitslag: die kloppen niet altijd). */
  b: number;
  h: number;
  /** Gesloten veelhoek zonder dubbele punten en zonder punten op een rechte lijn; de omhullende begint op (0, 0). */
  contour: Punt[];
  /** CI4: wat van de coördinaten van de uitslag is afgetrokken. */
  verschuiving: Punt;
  /** CI5: de vouwlijnen, ingekort tot binnen de contour. */
  rillen: Lijn[];
  sneden: Snede[];
  /** CI8: er is ten minste één overmaatlijn afgesneden. */
  zonderOvermaat: boolean;
  /** CI10: open sneden sneden een stuk los; zij zijn weggelaten. */
  losStuk: boolean;
}

// ── Stap 3: groeperen (CM1–CM4, CM6) ────────────────────────────────────────────────────────────────────────────────

/** Het profiel van één materiaal: de stukken, de mat en het gereedschap. */
export interface Profiel {
  sleutel: string;
  soort: Materiaalsoort;
  stukken: Stuk[];
  mat: Matkeuze;
  rand: number;
  tussen: number;
  /** CR11, CI16: mes "diep" = Deep-Point Blade (grijsbord). */
  gereedschap: { mes: "fijn" | "diep"; rilpen: boolean; pen: boolean };
}

// ── Stap 4 en 5: toetsen en plaatsen (CM5, CM9, CR2, CR2a, CR8–CR10, CR12) ──────────────────────────────────────────

/**
 * De plaats van een deel in het snijblok. De oorsprong van het blok is het begin van de ankersnede (CR5); (x, y) is de
 * linkerbovenhoek van de omhullende van het deel. `gedraaid`: een kwartslag met de klok mee, (x, y) → (h − y, x) met h de
 * hoogte van het niet-gedraaide deel; b en h zijn de maten ná het draaien.
 */
export interface Plaats {
  deel: BewerktDeel;
  x: number;
  y: number;
  b: number;
  h: number;
  gedraaid: boolean;
}
export interface Maat {
  breedte: number;
  hoogte: number;
}
/** CM9: het stuk dat de gebruiker met twee rechte sneden uit een hoek van het vel snijdt. */
export interface Matstuk extends Maat {
  /** Het vel (of reststuk) waar het matstuk uit komt. */
  vel: Maat;
  /** De twee reststukken (minder als een zijde opgaat), het grootste eerst. Zij gaan terug in de voorraad van de export. */
  resten: Maat[];
  /** De eerste snede loopt over de hele breedte ("dwars") of over de hele hoogte ("langs") van het vel. */
  eerst: "dwars" | "langs";
  /** Het matstuk ligt een kwartslag gedraaid op de mat ten opzichte van het vel. */
  gedraaid: boolean;
}
export interface MatIndeling {
  mat: Matsoort;
  /** Het stuk zoals het op de mat ligt: breedte langs x (ten hoogste 304,8), hoogte langs y. */
  stuk: Maat;
  /** De looprichting van het stuk op de mat, als as (CR8); ontbreekt als het vel geen looprichting heeft. */
  looprichting?: "x" | "y";
  bron: "vel" | "matstuk" | "rol";
  matstuk?: Matstuk;
  /** CM6: "alleen klein" maakte van een lang vel stukken van 304,8. */
  ingekort?: true;
  /** De rand die voor deze mat geldt (CR1); kleiner dan de keuze bij een smalle rand (CR10). */
  rand: number;
  smalleRand: boolean;
  plaatsen: Plaats[];
  /** Het snijblok met de ankersnede: van (0, 0) tot de verste snijlijn (CR3). */
  blok: { b: number; h: number };
}
/** CR9, CM7: waarom een deel in geen snijbestand komt. */
export type RedenPastNiet = "te-groot" | "grote-mat-uit" | "geen-vel-lang-genoeg";
export interface PastNiet {
  code: string;
  b: number;
  h: number;
  reden: RedenPastNiet;
}
export interface Indeling {
  matten: MatIndeling[];
  pastNiet: PastNiet[];
  /** CM10: de vellen zijn op; wat ontbreekt. */
  tekort: { oppervlak: number; codes: string[] } | null;
}

// ── Stap 5a, 5b en 6: het snijbestand (CR2, CR5–CR7a, CI15) ────────────────────────────────────────────────────────

/** Eén pad in het snijbestand, in mm in de assen van het blok. Bij `gesloten` is het eerste punt niet herhaald. */
export interface Pad {
  groep: Groepnaam;
  punten: Punt[];
  gesloten: boolean;
}
