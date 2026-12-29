// De vorm toren (H27.31, TO1–TO3), de lichte laag van het register (kern/contract/vorm.ts): alles wat de gedeelde code van
// de toren vraagt en waar de regels (regels.ts) niet voor nodig zijn. De maten komen uit de Bakkentoren (H17). Geen DOM.
import { bouwBak } from "../../kern/bouwstenen/bak";
import type { Vorm } from "../../kern/contract/vorm";
import { P, standaardInstellingen, type Ontwerp, type Parameter } from "../../kern/ontwerp";
import { BAKKENTOREN_INVOER, helftVan, torenMaten } from "../../kern/templates/bakkentoren";

/**
 * TO1, H17.2: een ontwerp met de basis toren met elke invoer die de formules van H17.3 nodig hebben: wat ontbreekt
 * (een bestand zonder Ab, Db of n), krijgt de standaard van de Bakkentoren (Ab = Db = 117, n = 5). Heeft het alles: het
 * object zelf.
 */
export function metTorenInvoer(o: Ontwerp): Ontwerp {
  const mist = (["Ab", "Db", "n"] as const).filter((k) => o.parameters[k] === undefined);
  if (mist.length === 0) return o;
  const par = (waarde: number): Parameter => ({ waarde, bron: "template", status: "vastgezet" });
  return { ...o, parameters: { ...o.parameters, ...Object.fromEntries(mist.map((k) => [k, par(BAKKENTOREN_INVOER[k])])) } };
}

/**
 * TO1 (V516), MR16: de binnenmaten van het karton van een torenbak: Li = de lengte van A, Wi = de breedte van A, Hi = de
 * hoogte van B − t. De bak is de bouwsteen bak van H17.3 (Li = Ab − 2t − 2p, Hi = hb − t − p); alle bakken van een toren
 * zijn gelijk. De netto ruimte is daarna Li − 2p × Wi − 2p, Hr = Hi − p (MR1, zoals elke doos).
 */
export function torenBak(o: Ontwerp): { Li: number; Wi: number; Hi: number } {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const { Ab, Db, hb } = torenMaten(metTorenInvoer(o));
  const bak = bouwBak(Ab - 2 * t - 2 * P, Db - 2 * t - 2 * P, hb - t - P, t, P);
  return { Li: bak.A.lengte, Wi: bak.A.breedte, Hi: bak.B.breedte - t };
}

/** TO1: het nummer van de laag van een romp van de toren ("laag3" → 3); geen laag: undefined. */
export function laagVan(naam: string): number | undefined {
  const m = /^laag(\d+)$/.exec(naam);
  return m ? Number(m[1]) : undefined;
}

export const TOREN_VORM: Vorm = {
  rompen: "lagen",
  // (alleen een toren met inhoud heeft een plan; een lege toren is een Bakkentoren)
  inResultaat: (r) => !!r.modulair?.toren,
  // TO1: elke bak is een romp: laag1 (de eerste) … laagN, met N het aantal lagen van H17.3 (2 … 12, K3)
  rompNamen: (o) => Array.from({ length: torenMaten(metTorenInvoer(o)).n }, (_, i) => `laag${i + 1}`),
  rompPlaatsen: (r) => r.modulair?.toren?.bakken ?? [],
  volledigeInvoer: metTorenInvoer,
  bakMaat: torenBak,
  // BT1, BT3 (H17): A: de vaste helft; B draait
  rompHelft(o, romp) {
    const i = laagVan(romp);
    return i === undefined ? undefined : helftVan(o, i);
  },
  // M9: met de scharnierhoek voor staat de toren gespiegeld
  gespiegeld: (o) => !torenMaten(metTorenInvoer(o)).achter,
  eenKeer: ["bakkenVerlijmen"],
  // S5a, V618: de lengte van het band voor één lus
  lusBand: true,
  bakkenPerLaag: true,
  scharnierenInRomp: (r) => (r.modulair?.toren?.bakken ?? []).map((x) => x.idVoor),
  // TO1: de delen van de toren zelf (WL, DD, V …) en de gewone bakken heten zoals in de Bakkentoren (H17)
  deelNamenVan: "bakkentoren",
  letters: [[/^(.+)T(\d+)$/, "box.romp.laag"]],
};
