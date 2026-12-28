// V1003 (0.9.7, STOP 3, antwoord 14; O-097-87, H-39; H6, R2, H2.1): waar een vel op de plaat komt. Op een vel staan geen merktekens, alleen
// vouwlijnen: de plaat ligt tussen de vouwlijnen. Heeft het vel er maar één, dan ligt die op de rand van de plaat. Heeft het er geen (een
// spiegel, een losse bodem), dan zegt de zin hoe ver het vel van de rand blijft: tot de rand van de plaat, of tot de plaat die erop staat.
// Geen DOM.
import { binnenVeelhoek, lichaamVan, lokaal, type Geplaatst, type Lichaam } from "../bekleding/vouwreeks";
import { matPunt, matRichting, type Blok3D, type Vec3 } from "../ruimte";
import { dot, eenheid, maal, midden, min, plus } from "./geometrie";

export interface Plek {
  waarden?: Record<string, string | number>;
  sleutel: string;
}

/** Zover zoekt de maat (mm); verder weg is er geen rand die de lezer kan gebruiken. */
const VER = 12;
const STAP = 0.05;

/** Ligt het punt in een van de lichamen (op 0,01 na: twee stukken van één plaat sluiten aan)? */
const inKarton = (p: Vec3, lichamen: readonly Lichaam[]): boolean =>
  lichamen.some((l) => (l.omtrek ? binnenVeelhoek(l.omtrek.punten, dot(p, l.omtrek.e1), dot(p, l.omtrek.e2)) && l.omtrek.kappen.every((v) => dot(v.n, p) <= v.c + 0.01) : l.vlakken.every((v) => dot(v.n, p) <= v.c + 0.01)));

/** De afstanden van de randen van het vel tot de rand van het karton eronder, of tot het karton dat erop staat (mm, op 0,05). */
export function randAfstanden(g0: readonly Geplaatst[], karton: readonly Blok3D[]): number[] {
  const basis = g0[0]!;
  const lichamen = karton.filter((b) => b.materiaal === "karton").map(lichaamVan);
  const pts = basis.paneel.punten.map((p) => matPunt(basis.gevouwen, lokaal(p)));
  const c = midden(pts);
  const n0 = eenheid(matRichting(basis.gevouwen, [0, 1, 0]));
  const in_ = (p: Vec3) => inKarton(p, lichamen);
  // (de kant van het karton: 0,6 diep; dan ligt 0,6 aan de andere kant in de lucht)
  const kant = in_(plus(c, maal(n0, 0.6))) ? 1 : -1;
  const uit: number[] = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length]!;
    if (Math.hypot(...min(b, a)) < 10) return;
    const m = maal(plus(a, b), 0.5);
    const langs = eenheid(min(b, a));
    let naar: Vec3 = [langs[1] * n0[2] - langs[2] * n0[1], langs[2] * n0[0] - langs[0] * n0[2], langs[0] * n0[1] - langs[1] * n0[0]];
    if (naar[0] * (m[0] - c[0]) + naar[1] * (m[1] - c[1]) + naar[2] * (m[2] - c[2]) < 0) naar = maal(naar, -1);
    let d = 0;
    for (; d <= VER; d += STAP) {
      const p = plus(m, maal(naar, d));
      if (!in_(plus(p, maal(n0, 0.6 * kant))) || in_(plus(p, maal(n0, -0.6 * kant)))) break;
    }
    uit.push(d);
  });
  return uit;
}

/**
 * Waar het vel op zijn plaat komt, voor de zin ("…, tussen de vouwlijnen"). `opVel`: het werkstuk gaat op het vel ("Zet de bak … op het
 * vel, rondom 1 mm erbuiten"), anders gaat het vel op de plaat ("Leg vel … op KL1, 2 mm van elke rand").
 */
export function plekOpVel(g0: readonly Geplaatst[], karton: readonly Blok3D[], opVel = false): Plek {
  const basis = g0[0]!;
  const lijnen = g0.filter((y) => y.ouder === basis.paneel.id && y.scharnier).map((y) => y.scharnier!);
  // (twee stukken van één vouwlijn, onder en boven een inkeping, tellen als één)
  const soorten = new Set(lijnen.map((l) => (Math.abs(l.van.x - l.naar.x) < 0.01 ? `x${Math.round(l.van.x)}` : Math.abs(l.van.y - l.naar.y) < 0.01 ? `y${Math.round(l.van.y)}` : `s${Math.round(l.van.x + l.naar.x)}|${Math.round(l.van.y + l.naar.y)}`)));
  if (soorten.size) return { sleutel: soorten.size > 1 ? "plek.vouwlijnen" : opVel ? "plek.langsVouwlijn" : "plek.vouwlijn" };
  const af = randAfstanden(g0, karton).filter((d) => d < VER);
  if (!af.length) return { sleutel: "plek.midden" };
  // (op hele millimeters: de maten van het vel zijn op 0,5 afgerond, H1.1)
  const [m, n] = [Math.round(Math.min(...af) - 0.1), Math.round(Math.max(...af) - 0.1)].map((x) => Math.max(0, x)) as [number, number];
  if (n === 0) return { sleutel: opVel ? "plek.gelijk" : "plek.totRand" };
  return m === n ? { sleutel: opVel ? "plek.over" : "plek.rand", waarden: { m } } : { sleutel: opVel ? "plek.overTot" : "plek.randTot", waarden: { m, n } };
}
