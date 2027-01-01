// H11.2: bouwsteen schotten, uit een vakindeling met maten in mm (H12).
import { rondKarton } from "../afronden";
import { plaat, type Gat, type Plaat } from "./karton";
import type { Vorm } from "./vorm";

/** H11.2: hs = Hi − p − 1, naar beneden (schot 1 lager dan de wand, staat op de beklede bodem). */
export function schotHoogte(Hi: number, p: number): number {
  return rondKarton(Hi - p - 1, "in");
}

/** H11.2: dikte bekleed schot ts = t + 2p. */
export const schotDikte = (t: number, p: number) => t + 2 * p;

/** Vakindeling met netto maten (H12, V3). */
export interface Schotindeling {
  richting: "lengte" | "breedte";
  methode: "doorlopend" | "kruis";
  /** Netto lengte van de doorlopende schotten. */
  A: number;
  /** Netto maat in de andere richting. */
  B: number;
  /** Per rij: rijmaat en de vakmaten in de rij; `dikker` (27.35, MO3): het schot ná deze rij is zoveel dikker dan ts. */
  rijen: { maat: number; vakken: number[]; dikker?: number }[];
}

/** V999 (0.9.7, STOP 3, antwoord 9): hier heeft het vel van een schot geen flap: het eind (min of max langs het schot, as x of z) en de kant (min of max haaks erop). */
export interface OpenKant {
  langs: 0 | 2;
  eind: "min" | "max";
  kant: "min" | "max";
}

/** V999: de vorm van het vel van een schot: gelijk bij twee schotten waarvan het vel op elkaar past (met de lijmkant naar dezelfde kant). */
export function flapSleutel(e: { zonder?: string; open?: readonly OpenKant[] }): string {
  return [e.zonder ?? "", ...(e.open ?? []).map((o) => `${(o.eind === "min") === (o.langs === 0) ? "begin" : "eind"}${o.kant === "max" ? 0 : 1}`).sort()].join("|");
}

/** 27.35, MO3, FA33 (0.9.12): het vel om een handvatschot: tot `rand` (de rand van de bak) flappen op de wanden, daarboven om het karton; `hoek`: de straal van de bovenhoeken; `gat`: het greepgat in de plaat. */
export interface Handvatpapier {
  rand: number;
  hoek: number;
  gat: Gat & { vorm: Vorm };
}

export interface Schotpapier {
  code: string;
  /** 27.35, FA33: dit vel gaat om een handvatschot (kern/bekleding/handvatvel.ts). */
  handvat?: Handvatpapier;
  /** V888 (0.9.7, stap F): de code van vóór de nummering (SK); het id van het vel in een bestand houdt die. */
  was?: string;
  lengte: number;
  breedte: number;
  aantal: number;
  /** De breedte van de bovenrand in het vel, als die niet t is (M3: de kraag van D3 is kt = t + 2p dik). */
  rand?: number;
  /** M3a: false = geen flappen van 8 aan de einden (een kraagdeel van D3: het vel is zo lang als het deel). */
  flappen?: boolean;
  /** M3a: de binnenhelft van het vel is aan elk eind zoveel korter (KV van D3: kt). */
  binnenKorter?: number;
  /**
   * V885 (0.9.7, stap F): per vel van een steun de zijde van het vlak (zijn plaats in `blokken`) en het eind zonder flap (daar ligt
   * de opening van een lade; het vel is per eind 8 korter). Ontbreekt: elk vel heeft aan beide einden een flap.
   */
  exemplaren?: { zijde: number; zonder?: "begin" | "eind" | "beide"; open?: OpenKant[]; /** V999: een schot met een gat: al zijn stukken. */ stukken?: string[] }[];
  /** V1001 (0.9.7, STOP 3; MG23): elk vel heeft aan beide einden maar op één helft een flap (het magneetvlak: boven geen flap). */
  eenHelft?: true;
  /** V1001 (0.9.7, STOP 3; KP4): de flappen gaan om de kopse kant (de scharniersteun). */
  kops?: true;
  /**
   * HS18, V208: een aanslag met uitstek (MG24). Het vel volgt de plaat: alleen tussen `van` en `tot` (langs de lengte van
   * het vel, de flap van 8 meegeteld) is het `breedte` breed; daarbuiten `strook` breed (2 × de strook + t).
   */
  uitstek?: { van: number; tot: number; strook: number };
}

export interface Schotten {
  hs: number;
  /** Doorlopende schotten (code SL). */
  lang: Plaat[];
  /** Korte schotten (code SK); bij "kruis" de schotten in de andere richting, ook doorlopend. */
  kort: Plaat[];
  papier: Schotpapier[];
  /** H11.2, H12.6: alleen bij methode "kruis". */
  inkeping?: { breedte: number; diepte: number };
}

/** Voegt gelijke maten samen tot één regel met een aantal. */
function groepeer(lengtes: number[], code: string, hs: number): Plaat[] {
  const uit: Plaat[] = [];
  for (const l of lengtes) {
    // H1.1: een schot past ín de bak → naar beneden
    const d = plaat(code, l, hs, "in");
    const zelfde = uit.find((u) => u.lengte === d.lengte);
    if (zelfde) zelfde.aantal += 1;
    else uit.push(d);
  }
  return uit;
}

const herhaal = <T>(n: number, w: T): T[] => Array.from({ length: Math.max(0, n) }, () => w);

export function bouwSchotten(ind: Schotindeling, hs: number, t: number, p: number): Schotten {
  // H11.2: doorlopend: aantal = rijen − 1, over de netto lengte A
  const lang = groepeer(herhaal(ind.rijen.length - 1, ind.A), "SL", hs);
  let kort: Plaat[];
  let inkeping: Schotten["inkeping"];
  if (ind.methode === "kruis") {
    // H12.6: regelmatig raster; elk schot loopt door over de netto maat B
    const k = ind.rijen[0]?.vakken.length ?? 1;
    kort = groepeer(herhaal(k - 1, ind.B), "SK", hs);
    // H11.2, H7, C2: inkeping ts + 0,3 breed, hs / 2 diep
    if (lang.length > 0 && kort.length > 0) inkeping = { breedte: schotDikte(t, p) + 0.3, diepte: hs / 2 };
  } else {
    // H11.2: korte schotten per rij: lengte = rijmaat, aantal = vakken − 1
    kort = groepeer(
      ind.rijen.flatMap((rij) => herhaal(rij.vakken.length - 1, rij.maat)),
      "SK",
      hs,
    );
  }
  // H11.2: schotpapier = (lengte + 2 × 8) × (2hs + t); flappen van 8 op de wanden
  const papier = [...lang, ...kort].map((d) => ({
    code: d.code,
    lengte: d.lengte + 2 * 8,
    breedte: 2 * hs + t,
    aantal: d.aantal,
  }));
  return { hs, lang, kort, papier, ...(inkeping ? { inkeping } : {}) };
}
