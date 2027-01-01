// H27, 27.35 MO3, FA33 (0.9.12): het vel om het handvatschot: één vel over de bovenrand, om alle lagen. Tot de rand van de bak
// is het gewoon schotpapier met flappen van 8 op de wanden (H11.2). Boven de rand is er geen wand: daar gaat het papier van
// de eerste helft in tongen om de zijkant en om de ronde hoeken, en ligt de tweede helft er gelijk met het karton overheen.
// Zuivere functies, geen DOM. Alle maten in mm.
import type { Schotpapier } from "../bouwstenen/schotten";
import { VRIJE_OPENING, vrijGatLijnen } from "../bouwstenen/opening";
import { BOOG_VV2, boogVan, omtrekVan, type Punt as P2 } from "../bouwstenen/vorm";
import { FLAP_ONDER_OMSLAG, normaliseer, type Laag, type Lijn, type Punt, type Uitslagdeel } from "../uitslag";
import { SCHOT_FLAP } from "./vormen";

/** FA33: de omslag om een gat van het papier, als die niet door het gat begrensd wordt (VV3). */
export const HANDVAT_OMSLAG = 15;

/** FA33: een tong om de rand: de lijn langs het karton (`rand`) en haar vrije rand (`vrij`), even veel punten, in de plaat (u langs, v omhoog). */
export interface Tong {
  rand: P2[];
  vrij: P2[];
}

/** FA33: de maten van het vel in de assen van de plaat: u van links naar rechts, v vanaf de onderrand (groter dan de hoogte: voorbij de bovenrand). */
export interface HandvatvelVorm {
  L: number;
  H: number;
  /** De dikte van alle lagen samen. */
  T: number;
  /** De straal van de ronde hoeken. */
  s: number;
  /** De flappen op de wanden lopen van de onderrand tot hier: 1 onder de rand van de bak. */
  flapTot: number;
  /** Rechts: de tongen om de ronde hoek (van boven naar de zijkant), dan de tong om de rechte zijkant. Links is het spiegelbeeld. */
  tongen: Tong[];
  /** De inkepingen tussen de tongen: van buiten naar 1 van het karton. */
  inkepingen: [P2, P2][];
  /** Rechts: de rand van de tweede helft in de assen van het vel (v = H + T + …): van de bovenrand langs de ronde hoek tot waar de tong begint. */
  snede: P2[];
  /** Rechts: de buitenrand van de tongen om de hoek, van `snede` tot de zijkant. */
  buiten: P2[];
  /** Rechts: de ronde hoek van de tweede helft vanaf het eind van `snede` tot de zijkant. */
  hoek: P2[];
}

/**
 * FA33: de vorm van het vel. De eerste helft (waar de plaat op ligt) heeft boven de rand een omslag van 8 om de zijkant en om de ronde
 * hoek, met inkepingen om de 5 (VV3). De tweede helft volgt daar het karton. Bij de bovenrand raken zij elkaar: daar is de tong
 * precies zo breed als de dikte en is de rand van de tweede helft één snede.
 */
export function handvatvelVorm(s0: Pick<Schotpapier, "lengte" | "breedte"> & { handvat: NonNullable<Schotpapier["handvat"]> }, T: number): HandvatvelVorm {
  const F = SCHOT_FLAP;
  const L = s0.lengte - 2 * F;
  const H = (s0.breedte - T) / 2;
  const { rand, hoek: s } = s0.handvat;
  const R = s + F;
  const M: P2 = [L - s, H - s];
  // het midden van de ronde hoek van de tweede helft ligt D boven dat van de eerste
  const D = 2 * s + T;
  const straal = (a: number): number => {
    const d = (D * Math.sin(a)) ** 2 - D * D + s * s;
    return d < 0 ? R : Math.min(R, D * Math.sin(a) - Math.sqrt(d));
  };
  const op = (a: number, r: number): P2 => [M[0] + r * Math.cos(a), M[1] + r * Math.sin(a)];
  const recht = Math.PI / 2;
  // waar de buitenrand van de tongen de tweede helft raakt
  const raak = Math.asin(Math.min(1, (D * D + R * R - s * s) / (2 * D * R)));
  const bij = Math.atan2(R * Math.cos(raak), D - R * Math.sin(raak));
  const C: P2 = [M[0], M[1] + D];
  const boven = (van: number, tot: number): P2[] => boogVan(C, s, van, tot, BOOG_VV2);
  const n = Math.max(1, Math.ceil((s * recht) / VRIJE_OPENING.inkeping - 1e-9));
  const hoekVan = (i: number) => recht * (1 - i / n);
  const DEEL = 4;
  const tongen = Array.from({ length: n }, (_, i): Tong => {
    const as = Array.from({ length: DEEL + 1 }, (_x, k) => hoekVan(i + k / DEEL));
    return { rand: as.map((a) => op(a, s)), vrij: as.map((a) => op(a, straal(a))) };
  });
  tongen.push({ rand: [[L, H - s], [L, rand]], vrij: [[L + F, H - s], [L + F, rand]] });
  return {
    L, H, T, s,
    flapTot: rand - FLAP_ONDER_OMSLAG,
    tongen,
    inkepingen: Array.from({ length: n + 1 }, (_, i) => [op(hoekVan(i), straal(hoekVan(i))), op(hoekVan(i), s + VRIJE_OPENING.totRand)]),
    snede: boven(-recht, -recht + bij),
    buiten: boogVan(M, R, raak, 0, BOOG_VV2),
    hoek: boven(-recht + bij, 0),
  };
}

/**
 * FA33, MO3, H11.2: de uitslag. Van boven naar onder: de tweede helft (de onderrand van het schot boven), de strook over de bovenrand en
 * de eerste helft. Het greepgat: in de eerste helft de lijnen van een vrij gat (VV3), in de tweede helft de omtrek: beide
 * worden pas na het plakken gesneden (`naDrogenSnijden`).
 */
export function handvatvel(laag: Laag, s: Schotpapier & { handvat: NonNullable<Schotpapier["handvat"]> }, T: number): Uitslagdeel {
  const v = handvatvelVorm(s, T);
  const { L, H } = v;
  const F = SCHOT_FLAP;
  const onder = 2 * H + T;
  // de eerste helft ligt onder in het vel; de tweede helft staat daarboven op haar kop
  const P = ([u, w]: P2): Punt => ({ x: F + u, y: onder - w });
  const spiegel = ([u, w]: P2): P2 => [L - u, w];
  const breed = 2 * F + L;
  const y = (w: number) => onder - w;
  const rand = s.handvat.rand;
  const rechts: Punt[] = [
    { x: breed, y: 0 }, { x: breed, y: v.flapTot }, { x: F + L, y: v.flapTot },
    ...[...v.hoek].reverse().map(P), ...v.buiten.slice(1).map(P),
    { x: breed, y: y(rand) }, { x: F + L, y: y(rand) }, { x: F + L, y: y(v.flapTot) }, { x: breed, y: y(v.flapTot) }, { x: breed, y: onder },
  ];
  const links = rechts.map((q): Punt => ({ x: breed - q.x, y: q.y })).reverse();
  const contour = [...rechts, ...links].filter((q, i, l) => { const p = l[(i + l.length - 1) % l.length]!; return Math.abs(p.x - q.x) + Math.abs(p.y - q.y) > 1e-6; });
  const reeks = (p: P2[]): Lijn[] => p.slice(1).map((q, i) => ({ van: P(p[i]!), naar: P(q) }));
  const beide = (f: (k: (q: P2) => P2) => Lijn[]): Lijn[] => [...f((q) => q), ...f(spiegel)];
  const bochten = v.tongen.slice(0, -1).flatMap((x, i) => (i ? x.rand.slice(1) : x.rand));
  const gat = s.handvat.gat;
  const lijnen = vrijGatLijnen({ ...gat, omtrek: omtrekVan(gat.vorm, BOOG_VV2) }, T, HANDVAT_OMSLAG, { x0: 0, y0: 0, x1: L, y1: H });
  const naar = ([a, b]: [P2, P2]): Lijn => ({ van: P(a), naar: P(b) });
  const gatRanden = lijnen.vouwlijnen.map(naar);
  const open = omtrekVan(gat.vorm, BOOG_VV2).map(([a, b]): Punt => ({ x: F + a, y: b }));
  return normaliseer({
    naam: "schot",
    laag,
    methode: "rechthoek",
    contour,
    vouwlijnen: [
      ...beide((k) => [[L, 0, v.flapTot]].map(([u, a, b]) => ({ van: P(k([u!, a!])), naar: P(k([u!, b!])) }))),
      ...[F, F + L].map((x): Lijn => ({ van: { x, y: 0 }, naar: { x, y: v.flapTot } })),
      { van: { x: F + v.s, y: H }, naar: { x: F + L - v.s, y: H } },
      { van: { x: F + v.s, y: H + T }, naar: { x: F + L - v.s, y: H + T } },
      ...beide((k) => reeks([...bochten, [L, rand]].map((q) => k(q as P2)))),
      ...gatRanden,
    ],
    gatRanden,
    sneden: beide((k) => [...reeks(v.snede.map(k)), ...v.inkepingen.map((x) => naar(x.map(k) as [P2, P2]))]),
    naDrogenSnijden: [...lijnen.sneden.map(naar), ...open.map((q, i): Lijn => ({ van: q, naar: open[(i + 1) % open.length]! }))],
    flappen: [],
    looprichting: "y",
  });
}
