// Plan 0.9.8, BK4 en BK5: het patroon van het boek en de weg van de draad.
// De gaten en de naaivolgorde komen uit src/stab/kern (alleen lezen): het patroonbestand yotsume-toji.json
// (ongewijzigd uit docs/0.9.8/mockup/), expand() voor de rug van 210 mm en write() voor de reeks. Hier staat
// geen eigen lijst van gaten of stappen; de test tests/start/illustratie.test.ts (TT7) bewaakt dat.
import { expand, holesOf, type Instance, type Patroon } from "../../stab/kern/patroon";
import { write, type Step } from "../../stab/kern/reeks";
import patroonbestand from "./yotsume-toji.json";
import { klem, lengte, meng3, min, type V3 } from "./tekenaar";

// ---------- maten van het boek (BK1), in mm ----------
// x = diepte vanaf de rug, y = hoogte (de kop is boven), z = dikte (de voorkant is z = BOEK_DIK).

/** BK4: de rug van het boek; het patroon wordt voor deze maat uitgebreid. */
export const RUG = 210;
export const BOEK_BREED = 148;
export const BOEK_HOOG = RUG;
export const BOEK_DIK = 14;
/** de draad ligt iets boven het vlak */
export const DRAAD_OP = 0.22;
/** tijd (in mm draad) die de naald extra neemt om door een gat te gaan */
const DOOR_GAT = 16;

// ---------- het patroon en de reeks uit de kern (BK5) ----------

/** BK4: yotsume-toji voor een rug van 210 mm. */
export function boekPatroon(): Instance {
  return expand(patroonbestand as unknown as Patroon, RUG);
}

/** Eén zet van de naald in de illustratie. */
export type Zet =
  | { soort: "in" | "uit"; gat: number } // in = van voor naar achter, uit = van achter naar voor
  | { soort: "rug" | "kop" | "staart" } // een omslag bij het gat van de vorige zet
  | { soort: "bind"; gat: number }; // op de voorkant naar het knoopgat en afbinden

const OMSLAG = { spine: "rug", head: "kop", tail: "staart" } as const;

/**
 * BK5: de stappen van de kern als zetten van de illustratie. Zuiver. Elke stap geeft "in" of "uit" met zijn gat,
 * daarna zijn omslagen in de volgorde van de kern. Met `knoop`: tot slot op de voorkant naar het knoopgat en afbinden.
 */
export function reeksUitKern(stappen: readonly Step[], knoop?: number): Zet[] {
  const zetten: Zet[] = [];
  for (const st of stappen) {
    zetten.push({ soort: st.verb === "enter" ? "in" : "uit", gat: st.hole });
    for (const w of st.wrap_data) {
      if (w.kind !== "spine" && w.kind !== "head" && w.kind !== "tail") throw new Error(`de illustratie kent de omslag '${w.kind}' niet`);
      zetten.push({ soort: OMSLAG[w.kind] });
    }
  }
  if (knoop !== undefined) zetten.push({ soort: "bind", gat: knoop });
  return zetten;
}

// ---------- de weg van de draad ----------

export interface Padstuk {
  a: V3;
  b: V3;
  /** de normaal van het vlak waar de draad op ligt; zonder: het stuk gaat door een gat */
  n?: V3;
  lengte: number;
  /** de plaats van het begin op de weg (mm draad) en de duur van dit stuk */
  t0: number;
  duur: number;
}

export interface Pad {
  stukken: Padstuk[];
  totaal: number;
  /** de gaten: nummer → [s vanaf de kop, d vanaf de rug] */
  gaten: Map<number, readonly [number, number]>;
  knoop: number;
  zetten: Zet[];
}

/** De plaats van een gat op de voorkant of de achterkant, net boven het vlak. */
export function gatpunt(pad: Pick<Pad, "gaten">, gat: number, voor: boolean): V3 {
  const q = pad.gaten.get(gat);
  if (!q) throw new Error(`gat ${gat} staat niet in het patroon`);
  return [q[1], BOEK_HOOG - q[0], voor ? BOEK_DIK + DRAAD_OP : -DRAAD_OP];
}

export function bouwPad(inst: Instance = boekPatroon()): Pad {
  const gaten = holesOf(inst);
  const zetten = reeksUitKern(write(inst), inst.tie ? inst.knot : undefined);
  const basis = { gaten };
  const ruw: { a: V3; b: V3; n?: V3 }[] = [];
  const vlak = (voor: boolean): V3 => [0, 0, voor ? 1 : -1];
  const door = (gat: number, vanVoor: boolean) => ruw.push({ a: gatpunt(basis, gat, vanVoor), b: gatpunt(basis, gat, !vanVoor) });
  let nu = inst.knot; // BK4: de draad begint bij het knoopgat
  let voor = true;
  for (const zet of zetten) {
    if (zet.soort === "in" || zet.soort === "uit") {
      if (zet.gat !== nu) ruw.push({ a: gatpunt(basis, nu, voor), b: gatpunt(basis, zet.gat, voor), n: vlak(voor) });
      door(zet.gat, voor);
      voor = !voor;
      nu = zet.gat;
    } else if (zet.soort === "bind") {
      ruw.push({ a: gatpunt(basis, nu, voor), b: gatpunt(basis, zet.gat, voor), n: vlak(voor) });
      nu = zet.gat;
    } else {
      // een omslag: over het vlak naar de rand, om de rand, terug naar het gat en er weer door
      const p = gatpunt(basis, nu, voor);
      const q = gatpunt(basis, nu, !voor);
      let e1: V3;
      let e2: V3;
      let n: V3;
      if (zet.soort === "rug") {
        e1 = [-DRAAD_OP, p[1], p[2]];
        e2 = [-DRAAD_OP, q[1], q[2]];
        n = [-1, 0, 0];
      } else if (zet.soort === "kop") {
        e1 = [p[0], BOEK_HOOG + DRAAD_OP, p[2]];
        e2 = [q[0], BOEK_HOOG + DRAAD_OP, q[2]];
        n = [0, 1, 0];
      } else {
        e1 = [p[0], -DRAAD_OP, p[2]];
        e2 = [q[0], -DRAAD_OP, q[2]];
        n = [0, -1, 0];
      }
      ruw.push({ a: p, b: e1, n: vlak(voor) }, { a: e1, b: e2, n }, { a: e2, b: q, n: vlak(!voor) });
      door(nu, !voor);
    }
  }
  let t = 0;
  const stukken = ruw.map((s): Padstuk => {
    const l = lengte(min(s.b, s.a));
    const duur = l + (s.n ? 0 : DOOR_GAT);
    const stukje = { ...s, lengte: l, t0: t, duur };
    t += duur;
    return stukje;
  });
  return { stukken, totaal: t, gaten, knoop: inst.knot, zetten };
}

let bewaard: Pad | null = null;
/** De weg van de draad van het boek (één keer berekend). */
export function boekPad(): Pad {
  bewaard ??= bouwPad();
  return bewaard;
}

/** Het punt op de weg bij `tau` mm draad, met het stuk waar het op ligt. */
export function padPunt(pad: Pad, tau: number): { p: V3; stuk: Padstuk } {
  const t = Math.max(0, Math.min(pad.totaal, tau));
  const laatste = pad.stukken[pad.stukken.length - 1]!;
  for (const s of pad.stukken) {
    if (t <= s.t0 + s.duur) return { p: meng3(s.a, s.b, klem((t - s.t0) / s.duur)), stuk: s };
  }
  return { p: laatste.b, stuk: laatste };
}
