// H27.25, KT1, LI1 (bouwplan 0.9, ronde 0.9.2, versie 0.9.3; herstel V359, O-093-15): het lint van een klepstop in de
// beelden. In een stap waarin een eind van het lint onder het papier komt (de notities van `klepstopNotities`), staat
// vooraan een beeld "lijm het lint": het werkstuk zoals in het eerste beeld van de stap, met het gelijmde stuk van het
// lint (8 × 20, linnen, V321) op zijn plaats, de maat l (het lijmvlak) en de maat a (van het scharnier) of h (onder de
// bovenkant), zoals de notitie. Het vrije deel van het lint is afgebroken getekend (BB6); de volle maat staat in Nodig.
// Geen DOM.
import { LINT } from "../bouwstenen/lint";
import { matPunt, matRichting, type Blok3D, type Mat, type Vec3 } from "../ruimte";
import { vlakkenVan } from "../zicht";
import { dot, maal, plus } from "./geometrie";
import { standTussen } from "./geheel";
import type { Beeld, BeeldMaat, BeeldPapier, Materiaal } from "./handeling";
import { letterVan } from "./handeling";
import { g, zin } from "./recept";

/** Een eind van een lint dat in deze stap vast gaat (dichte stand, wereld). */
export interface LintEind {
  /** Het karton waar het eind op komt. */
  blok: string;
  /** Het midden van het lint op dat karton (KT2: a van de as op de klep; b onder de as op de zijkant). */
  punt: Vec3;
  /** Het andere eind (de richting van het vrije deel). */
  ander: Vec3;
  /** De as van het scharnier (bij het eind op de klep: het lijmvlak ligt van de as af). */
  as?: { punt: Vec3; richting: Vec3 };
  /** De maat in de notitie: a (van het scharnier) of h (onder de bovenkant). */
  maat: { naam: "a" | "h"; waarde: number };
  /** De naam van het karton zoals op de tekening (de zin). */
  deel: string;
}

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const eenheid = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a);
  return l < 1e-9 ? [0, 0, 0] : maal(a, 1 / l);
};
const kruis = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Het deel van v dat in het vlak met normaal n ligt. */
const inVlak = (v: Vec3, n: Vec3): Vec3 => sub(v, maal(n, dot(v, n)));

/** Het zijvlak van het blok waar het punt op ligt (het dichtste vlak). */
function vlakOnder(b: Blok3D, p: Vec3) {
  return vlakkenVan(b)
    .map((v) => ({ v, d: Math.abs(dot(sub(p, v.punten[0]!), v.normaal)) }))
    .sort((x, y) => x.d - y.d)[0]?.v;
}

/** Vrij deel van het lint dat afgebroken getekend wordt (mm, BB6). */
const VRIJ = 15;

/**
 * V359 (O-093-15): het beeld "lijm het lint" vooraan in de stap. Het werkstuk zoals in het eerste beeld van de stap
 * waarin elk karton van een eind te zien is; geen ander papier dan wat er al vastzit. Lukt dat niet (een prisma, geen
 * beeld met het karton), dan blijven de beelden zoals ze waren.
 */
export function lintBeelden(beelden: Beeld[], einden: LintEind[], alle: Blok3D[], materiaal: Exclude<Materiaal, { soort: "karton" }>, nummer: number): Beeld[] {
  if (!einden.length) return beelden;
  const hosts = [...new Set(einden.map((e) => e.blok))];
  // het karton in het beeld: het blok zelf, of (een stap van gelijke delen toont er één: "SK1 (× 2)") een deel met
  // dezelfde maat, waar het lint op dezelfde plaats komt; het beeld noemt dan de code van het eind (de zin, V353)
  const maatGelijk = (a: Blok3D, b: Blok3D) => [0, 1, 2].every((i) => Math.abs(a.max[i]! - a.min[i]! - (b.max[i]! - b.min[i]!)) < 0.01);
  const vind = (b: Beeld, id: string) => {
    const oud = alle.find((x) => x.id === id);
    const eigen = b.delen.find((d) => d.blok.id === id && !d.geest);
    if (eigen || !oud) return eigen;
    return b.delen.find((d) => !d.geest && d.blok.code !== undefined && !(d.blok.prisma || d.blok.vorm?.prisma) && maatGelijk(oud, alle.find((x) => x.id === d.blok.id) ?? d.blok));
  };
  const basis = beelden.find((b) => hosts.every((id) => vind(b, id)));
  if (!basis) return beelden;
  const plaats = new Map(hosts.map((id) => [id, vind(basis, id)!]));
  const papier: BeeldPapier[] = [];
  const maten: BeeldMaat[] = [];
  const doel: { blok: string; index: number }[] = [];
  const richtlijnen: { van: Vec3; naar: Vec3 }[] = [];
  for (const [i, e] of einden.entries()) {
    const oud = alle.find((b) => b.id === e.blok);
    const d = plaats.get(e.blok);
    if (!oud || !d) return beelden;
    // een gelijk deel (niet het blok zelf): eerst naar zijn plaats in de dichte stand, dan zoals dat deel in het beeld
    const anderOud = d.blok.id === e.blok ? oud : alle.find((x) => x.id === d.blok.id);
    const schuif: Vec3 = anderOud ? sub(anderOud.min, oud.min) : [0, 0, 0];
    const vlak = vlakOnder(oud, e.punt);
    if (!anderOud || !vlak) return beelden;
    const n = vlak.normaal;
    const M = standTussen(anderOud, d.vol ?? d.blok) ?? platteStand(anderOud, d.vol ?? d.blok, n);
    if (!M) return beelden;
    // het lijmvlak ligt van de as af (V317: a ten hoogste de diepte − 20), op de zijkant van het andere eind af (b + 20)
    const r0 = e.as ? inVlak(sub(e.punt, e.as.punt), e.as.richting) : sub(e.punt, e.ander);
    const u = eenheid(inVlak(r0, n));
    if (Math.hypot(...u) < 0.5) return beelden;
    const w = eenheid(kruis(n, u));
    const p0 = plus(e.punt, maal(n, LINT.dikte / 2));
    const half = LINT.breedte / 2;
    const P = (p: Vec3) => matPunt(M, plus(p, schuif));
    const gelijmd: Vec3[] = [plus(p0, maal(w, -half)), plus(p0, maal(w, half)), plus(plus(p0, maal(w, half)), maal(u, LINT.lijm)), plus(plus(p0, maal(w, -half)), maal(u, LINT.lijm))];
    const lijmkant = matRichting(M, maal(n, -1));
    papier.push({ id: `lint.${e.blok}.${i}`, punten: gelijmd.map(P), materiaal, actie: true, lijm: true, lijmkant, kaal: true, doel: [d.blok.id] });
    // het vrije deel: een stukje naar het andere eind, afgebroken (BB6); het hangt los (geen lijm)
    const v = eenheid(inVlak(sub(e.ander, e.punt), n));
    const vrij = Math.hypot(...v) > 0.5 && dot(v, u) < 0.5 ? v : maal(u, -1);
    const wv = eenheid(kruis(n, vrij));
    const eind = plus(p0, maal(vrij, VRIJ));
    papier.push({ id: `lint.${e.blok}.${i}.vrij`, punten: [plus(p0, maal(wv, -half)), plus(p0, maal(wv, half)), plus(eind, maal(wv, half)), plus(eind, maal(wv, -half))].map(P), materiaal, actie: true, kaal: true, breuk: [P(plus(eind, maal(wv, -half))), P(plus(eind, maal(wv, half)))] });
    maten.push({ van: P(p0), naar: P(plus(p0, maal(u, LINT.lijm))), waarde: LINT.lijm, naam: "l", hoofd: true });
    // de maat van de notitie: a van het scharnier (langs u terug), of h onder de bovenkant (langs de hoogte)
    const van = e.maat.naam === "a" ? plus(p0, maal(u, -e.maat.waarde)) : ([p0[0], oud.max[1], p0[2]] as Vec3);
    maten.push({ van: P(van), naar: P(p0), waarde: e.maat.waarde, naam: e.maat.naam });
    // BC23, HS23: een peillijn over de breedte waar het lint begint (4 mm buiten het lint): de maat eindigt erop
    richtlijnen.push({ van: P(plus(p0, maal(w, -half - 4))), naar: P(plus(p0, maal(w, half + 4))) });
    if (!doel.some((x) => x.blok === d.blok.id && x.index === vlak.index)) doel.push({ blok: d.blok.id, index: vlak.index });
  }
  const e0 = einden[0]!;
  const beeld: Beeld = {
    ...basis,
    id: `${nummer}a`,
    letter: "a",
    soort: "plaatsen",
    zin: zin(e0.maat.naam === "a" ? "beeld.klepstopLintKlep" : "beeld.klepstopLintZijkant", { l: g(LINT.lijm), deel: e0.deel, [e0.maat.naam]: g(e0.maat.waarde) }),
    delen: basis.delen
      .filter((x) => !x.geest)
      .map((x) => {
        const eind = einden.find((e) => plaats.get(e.blok) === x);
        return { ...x, rol: eind ? ("gastheer" as const) : ("rest" as const), ...(eind && x.blok.id !== eind.blok && x.code ? { code: eind.deel } : {}) };
      }),
    // wat al vastzit blijft; het vel van deze stap komt pas na het lint
    papier: [...basis.papier.filter((p) => p.vastOp && !p.actie && !p.geest), ...papier],
    lijm: [],
    doel,
    pijlen: [],
    richtlijnen,
    maten,
    symbolen: [{ soort: "lijm" }],
    actieNaam: { sleutel: "rolkort.lint" },
  };
  for (const k of ["vouwen", "loep", "loepDelen", "vak", "vakken", "beweging", "middenlijnen", "inzet", "dicht", "namen", "codeNaast"] as const) delete (beeld as unknown as Record<string, unknown>)[k];
  return [beeld, ...beelden].map((b, j) => ({ ...b, letter: letterVan(j), id: `${nummer}${letterVan(j)}` }));
}

/**
 * Een deel dat in het beeld plat op de tafel ligt (de schotten van een stap met gelijke delen, HM4) heeft andere assen
 * dan in de dichte stand: koppel elke ribbe aan de ribbe met dezelfde lengte. Het vlak van het lint (normaal `n`)
 * komt boven te liggen, niet tegen de tafel (O-093-15).
 */
function platteStand(van: Blok3D, naar: Blok3D, n: Vec3): Mat | undefined {
  if (van.vorm || naar.vorm || van.prisma || naar.prisma) return undefined;
  const lv = [0, 1, 2].map((i) => van.max[i]! - van.min[i]!);
  const ln = [0, 1, 2].map((i) => naar.max[i]! - naar.min[i]!);
  const naarAs: number[] = [];
  for (const i of [0, 1, 2]) {
    const j = [0, 1, 2].find((k) => !naarAs.includes(k) && Math.abs(ln[k]! - lv[i]!) < 0.01);
    if (j === undefined) return undefined;
    naarAs.push(j);
  }
  const teken = [1, 1, 1];
  // het vlak van het lint wijst omhoog (+y), niet naar de tafel
  for (const i of [0, 1, 2]) if (naarAs[i] === 1 && n[i]! * teken[i]! < -0.5) teken[i] = -1;
  const M = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (const i of [0, 1, 2]) {
    const j = naarAs[i]!;
    M[j * 4 + i] = teken[i]!;
    M[j * 4 + 3] = teken[i]! > 0 ? naar.min[j]! - van.min[i]! : naar.max[j]! + van.min[i]!;
  }
  return M as unknown as Mat;
}
