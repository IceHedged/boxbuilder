// 27.35 MO2–MO4 (0.9.12): de ontwerpen van tests/vormen/zwenk/opbouw-modules(.zwaar).test.ts: doos 6 met het handvatschot
// en doos 2 met de lade onder de middenbak (hoofdstuk 8 van het plan).
import type { Ruimte } from "../../src/boxbuilder/kern/modulair/boom";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { STANDAARD_OPBOUW, type Opbouw } from "../../src/boxbuilder/vormen/zwenk/opbouw";
import { metMaten } from "../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

/** De standaardboom met een vaste middenbak; `Li`: haar lengte (ontbreekt: 56). */
export function metMiddenbak(Li?: number): Opbouw {
  const ob = structuredClone(STANDAARD_OPBOUW) as Opbouw;
  ob.knopen.r1 = { plaats: { op: "midden" }, koppeling: { soort: "vast" }, ...(Li !== undefined ? { maten: { Li } } : {}) };
  return ob;
}

/** MO3: de ruimte van de middenbak van doos 6: het handvatschot dwars op Li (in het midden) en in elke helft een dwarsschot. */
export const HANDVAT_RUIMTE: Ruimte = {
  vakindeling: { richting: "breedte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] },
  inhoud: {},
  handvat: { schot: 0 },
};

/** MO4: de ruimte van de doos van doos 2: 3 vakken, het middelste 80 breed met een lade naar voren onder een dichte bovenkant. */
export const DOOS2_RUIMTE: Ruimte = {
  vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1, vastMm: 80 }, { aandeel: 1 }] }] },
  inhoud: { "0.1": [{ dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } }] },
};

/** Hoofdstuk 8: doos 2 zonder de kleppen: 320 × 140 × 70, de middenbak 76 lang, hb 45, de lade in het middelste vak. */
export function doos2(): Ontwerp {
  const o = metMaten({ Li: 320, Wi: 140, Hi: 70, hb: 45 }, metMiddenbak(76));
  return { ...o, modulair: { ...o.modulair!, ruimte: DOOS2_RUIMTE } };
}
