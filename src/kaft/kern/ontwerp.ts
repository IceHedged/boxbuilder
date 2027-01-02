// KaftCraft: de gegevens van een boekontwerp (KC:BS3). Geen DOM, geen three.js. Alle maten in mm.
import type { ReliefVorm } from "../../boxbuilder/kern/bouwstenen/relief";
import { sizesOf, type Patroon } from "../../stab/kern/patroon";

export type Kant = "voor" | "achter";
export const KANTEN = ["voor", "achter"] as const;
/** KC:KB1: "geen" heet op het scherm Vast. */
export type Scharniersoort = "geen" | "enkel" | "notebook";
export interface Scharnierkeuze {
  soort: Scharniersoort;
  /** De kneep per scharnier (KC:KB6: 7). */
  k: number;
  /** De bindstrook; 0 = auto (KC:KR1). */
  strip: number;
}
/** De delen met een papier of linnen. */
export const STOFDELEN = ["voor", "achter", "strook", "hoek", "kado", "schut"] as const;
export type Stofdeel = (typeof STOFDELEN)[number];
/** De delen die uit kunnen (KC:KB8). */
export const OPTIONEEL = ["strook", "kado", "hoek"] as const;
export type Optioneel = (typeof OPTIONEEL)[number];
export const isOptioneel = (k: string): k is Optioneel => (OPTIONEEL as readonly string[]).includes(k);
export const isStofdeel = (k: string): k is Stofdeel => (STOFDELEN as readonly string[]).includes(k);

/** Het papier op een deel: het nummer in de papierbibliotheek (null = een effen kleur, KC:GA2), de draai en de verschuiving. */
export interface Stof {
  id: string | null;
  draai: number;
  dx: number;
  dy: number;
}
/** KC:KB16, KC:KS8: de dozen van KaftCraft. */
export const DOOSMODELLEN = ["clamshell", "chitsuA", "chitsuB", "chitsuC"] as const;
export type Doosmodel = (typeof DOOSMODELLEN)[number];
/** Het papier op een vlak van de doos; null = geen papier (gum, KC:KP3). */
export interface Dooslaag {
  id: string;
  draai: 0 | 90 | 180 | 270;
}
export interface Dooskeuze {
  soort: Doosmodel;
  /** De dikte van het grijsbord van de doos. */
  t: number;
  /** "Dunne platen in linnen laten" (chitsu). */
  dunne: boolean;
  /** KC:KD5: alleen de vlakken met een eigen keuze; een ander vlak volgt het boek. */
  lagen: Record<string, Dooslaag | null>;
}
/** Een vorm van het reliëf op een vlak (KC:RL1, KC:RL2, KC:RL15). */
export interface Kaftvorm extends ReliefVorm {
  id: number;
  /** Het vlak: "voor", "achter:rugdeel", "chitsu/P3/2" … */
  vlak: string;
  /** KC:RL4: de verhouding blijft. */
  vast?: boolean;
  /** Ster: de diepte van de punten in procent (hoort bij `binnen`). */
  diep?: number;
  /** KC:RL15: vormen met hetzelfde nummer gaan als één vorm. */
  groep?: number;
}
/** KC:KE2, KC:KE4, KC:KE6, KC:KE8, KC:RL10: de keuzes van de export. */
export interface Exportkeuzes {
  omslag: number;
  formaat: "standaard" | "A4";
  mat: "auto" | "klein" | "groot";
  rand: number;
  richting: "motief" | "langs" | "vrij";
  langs: boolean;
  karton: boolean;
  relief: "cricut" | "hand";
  schut: boolean;
}

/** KC:BS3: alles wat het bestand bewaart. */
export interface Kaftontwerp {
  /** KC:BS2: het hele steekpatroon. */
  patroon: Patroon;
  /** De rugmaat (KC:KB7). */
  maat: number;
  W: number;
  T: number;
  c: number;
  /** Overstek (KC:KB5: 0). */
  o: number;
  /** De dikte van de draad; 0 = die van het garen. */
  d: number;
  verborgen: boolean;
  sch: Record<Kant, Scharnierkeuze>;
  /** Materiaal onder de binding, en de breedte per kant (0 = auto, KC:KR5). */
  strook: boolean;
  strookb: Record<Kant, number>;
  kado: boolean;
  kL: number;
  kD: number;
  hoek: boolean;
  hoekm: number;
  achterZelfde: boolean;
  garen: string;
  /** De kleur van de bladen. */
  blok: string;
  mat: Record<Stofdeel, Stof>;
  doos: Dooskeuze;
  relief: Kaftvorm[];
  /** KC:RL3: één dikte voor het hele ontwerp. */
  reliefLaag: number;
  ex: Exportkeuzes;
}

export const stof = (id: string | null = null): Stof => ({ id, draai: 0, dx: 0, dy: 0 });
/** De materialen van een vorig ontwerp (KC:GA2). */
export interface Materialen {
  mat?: Partial<Record<Stofdeel, string | null>>;
  garen?: string;
}

/** De standaard bij een nieuw ontwerp (hoofdstuk 5). De breedte en de dikte van het boekblok zet de aanroeper (KC:KR11, KC:KS4). */
export function nieuwKaftontwerp(patroon: Patroon, maat?: number, m: Materialen = {}): Kaftontwerp {
  const maten = sizesOf(patroon);
  const s = (k: Stofdeel) => stof(m.mat?.[k] ?? null);
  return {
    patroon,
    maat: maat !== undefined && maten.includes(maat) ? maat : maten.includes(210) ? 210 : maten[0]!,
    W: 148,
    T: 10,
    c: 2,
    o: 0,
    d: 0,
    verborgen: false,
    sch: { voor: { soort: "enkel", k: 7, strip: 0 }, achter: { soort: "geen", k: 7, strip: 0 } },
    strook: false,
    strookb: { voor: 0, achter: 0 },
    kado: false,
    kL: 25,
    kD: 25,
    hoek: false,
    hoekm: 28,
    achterZelfde: true,
    garen: m.garen ?? "G001",
    blok: "#f3ecdc",
    mat: { voor: s("voor"), achter: s("achter"), strook: s("strook"), hoek: s("hoek"), kado: s("kado"), schut: s("schut") },
    doos: { soort: "clamshell", t: 2, dunne: false, lagen: {} },
    relief: [],
    reliefLaag: 1,
    ex: { omslag: 15, formaat: "standaard", mat: "auto", rand: 10, richting: "motief", langs: true, karton: false, relief: "cricut", schut: true },
  };
}

/** KC:KR14: de grenzen van de invoer, per veld [kleinste, grootste]. De auto-velden mogen ook 0 zijn. */
export const GRENZEN = {
  W: [30, 400],
  T: [1, 60],
  c: [0.5, 4],
  o: [0, 10],
  d: [0, 3],
  k: [2, 20],
  strip: [0, 120],
  strookb: [0, 300],
  kL: [5, 120],
  kD: [5, 120],
  hoekm: [5, 90],
  verschuif: [-500, 500],
  doosT: [1, 4],
  reliefLaag: [0.5, 3],
  omslag: [8, 25],
  rand: [6.35, 30],
} as const satisfies Record<string, readonly [number, number]>;
/** KC:KB11: de grenzen bij het slepen aan een pijl (auto = 0 kan daar niet). */
export const SLEEPGRENZEN = { W: [30, 400], T: [1, 60], strookb: [5, 300], strip: [5, 120], kL: [5, 120], kD: [5, 120], hoekm: [5, 90] } as const satisfies Record<string, readonly [number, number]>;

/** Het papier van een kant: het achterplat volgt het voorplat zolang `achterZelfde` aan staat. */
export const stofVan = (S: Pick<Kaftontwerp, "mat" | "achterZelfde">, k: Stofdeel): Stof => S.mat[k === "achter" && S.achterZelfde ? "voor" : k];

/** De kleuren van het boekblok: inhoud van het ontwerp, geen kleur van het scherm. */
export const BLADEN = [["#ffffff", "wit"], ["#f3ecdc", "creme"], ["#e2d2b0", "bruin"]] as const;
