// Plan 0.7, S7, N4 (4.5): naaiproeven bewaren bij het patroon en vergelijken met de draadberekening.
// NP2: de proeven staan in het patroonbestand in een lijst `sewn_tests` (een oud bestand zonder lijst blijft geldig).
// NP3: gebruikt = gesneden − rest − afgeknipt; berekend = de snijlengte van het draadmodel (2.4) bij de gemeten dikte.
// NP4: met ten minste 3 proeven een voorstel voor speling en staarten; de gebruiker beslist.
import start from "../data/naaiproeven.json";
import { calc, params, type Marges } from "./draad";
import { expand, type Patroon } from "./patroon";
import { write } from "./reeks";

export interface Naaiproef {
  /** JJJJ-MM-DD */
  date: string;
  /** De rugmaat (mm). */
  size: number;
  /** De genaaide dikte (mm). */
  thickness: number;
  /** Gesneden lengte, rest aan het eind en afgeknipt van de beginstaart (cm). */
  cut: number;
  left: number;
  trimmed: number;
  hidden_knot: boolean;
  note?: string;
}

export type Kleur = "groen" | "oranje" | "rood";

export interface Uitkomst {
  gebruikt: number;
  berekend: number;
  verschilCm: number;
  verschilPct: number;
  kleur: Kleur;
}

/** NP5: de bestaande proeven (uit stab-binding), met hun patroon. */
export const STARTPROEVEN = (start as { proeven: { naam: string; opmerking: string; patroon: Patroon; proef: Naaiproef }[] }).proeven;

export const proevenVan = (p: Patroon): Naaiproef[] => ((p as Record<string, unknown>).sewn_tests as Naaiproef[] | undefined) ?? [];

/** De draad volgens het model voor een proef (verborgen knoop zoals bij de proef). */
function draadVoor(p: Patroon, t: Naaiproef, m: Marges) {
  const q = { ...p, hidden_knot: t.hidden_knot } as Patroon;
  const inst = expand(q, t.size);
  return calc(inst, write(inst), t.thickness, m);
}

export function kleurVan(pct: number): Kleur {
  const a = Math.abs(pct);
  return a <= 5 + 1e-9 ? "groen" : a <= 15 + 1e-9 ? "oranje" : "rood";
}

/** NP3: gebruikt, berekend en het verschil (cm en % van berekend). */
export function proefUitkomst(p: Patroon, t: Naaiproef, m: Marges = {}): Uitkomst {
  const gebruikt = Math.round((t.cut - t.left - t.trimmed) * 10) / 10;
  const berekend = draadVoor(p, t, m).cut_cm;
  const verschilCm = Math.round((gebruikt - berekend) * 10) / 10;
  const verschilPct = Math.round((verschilCm / berekend) * 1000) / 10;
  return { gebruikt, berekend, verschilCm, verschilPct, kleur: kleurVan(verschilPct) };
}

// ---------------------------------------------------------------- het bestand (NP2)

/** Zoekt een sleutel op het hoogste niveau van een JSON-object: [begin van de sleutel, einde van de waarde]. */
function lid(tekst: string, sleutel: string): [number, number] | null {
  let diep = 0;
  let i = 0;
  let begin = -1;
  while (i < tekst.length) {
    const c = tekst[i]!;
    if (c === '"') {
      let j = i + 1;
      while (tekst[j] !== '"') j += tekst[j] === "\\" ? 2 : 1;
      if (diep === 1) {
        const k = JSON.parse(tekst.slice(i, j + 1)) as string;
        const na = tekst.slice(j + 1).match(/^\s*:/);
        if (na && k === sleutel) begin = i;
        if (na && begin === i) {
          // het einde van de waarde: de volgende komma of } op niveau 1
          let d = 0;
          let x = j + 1 + na[0].length;
          for (; x < tekst.length; x++) {
            const y = tekst[x]!;
            if (y === '"') {
              x++;
              while (tekst[x] !== '"') x += tekst[x] === "\\" ? 2 : 1;
            } else if (y === "[" || y === "{") d++;
            else if (y === "]" || y === "}") {
              if (d === 0) break;
              d--;
            } else if (y === "," && d === 0) break;
          }
          let eind = x;
          while (/\s/.test(tekst[eind - 1]!)) eind--;
          return [begin, eind];
        }
      }
      i = j + 1;
      continue;
    }
    if (c === "{" || c === "[") diep++;
    else if (c === "}" || c === "]") diep--;
    i++;
  }
  return null;
}

/** NP2: voegt een proef toe aan `sewn_tests`; de rest van het bestand blijft letter voor letter staan. */
export function voegProefToe(tekst: string, t: Naaiproef): string {
  const oud = JSON.parse(tekst) as Record<string, unknown>;
  const lijst = [...((oud.sewn_tests as Naaiproef[] | undefined) ?? []), t];
  const waarde = JSON.stringify(lijst, null, 1).replace(/\n/g, "\n ");
  const plek = lid(tekst, "sewn_tests");
  if (plek) {
    const [b] = plek;
    return tekst.slice(0, b) + `"sewn_tests": ${waarde}` + tekst.slice(plek[1]);
  }
  const sluit = tekst.lastIndexOf("}");
  let voor = sluit;
  while (/\s/.test(tekst[voor - 1]!)) voor--;
  const leeg = tekst[voor - 1] === "{";
  return tekst.slice(0, voor) + (leeg ? "\n " : ",\n ") + `"sewn_tests": ${waarde}` + "\n" + tekst.slice(sluit);
}

// ---------------------------------------------------------------- voorstel voor de marges (NP4)

export interface Voorstel {
  marges: { SLACK: number; START_TAIL: number; END_TAIL: number };
  /** Gemiddeld absoluut verschil (%) tussen gebruikt en berekend, met de huidige en met de voorgestelde marges. */
  voor: { gemiddeldPct: number };
  na: { gemiddeldPct: number };
  aantal: number;
}

const gemiddeldPct = (pool: { patroon: Patroon; proef: Naaiproef }[], m: Marges) =>
  Math.round((pool.reduce((s, x) => s + Math.abs(proefUitkomst(x.patroon, x.proef, m).verschilPct), 0) / pool.length) * 10) / 10;

/** NP4: de speling en de staarten die het verschil het kleinst maken: het gemiddelde absolute verschil in % tussen
 * gebruikt en berekend (zoals Bound het toont, met de afronding van de snijlengte). De binding hangt niet af van de
 * marges, dus elke proef is snijlengte = afgerond(binding × (1 + speling) + staarten); gezocht op een rooster (speling
 * per 0,5 %, staarten per 0,5 cm). De twee staarten zijn alleen samen te bepalen en houden hun huidige verhouding.
 * Elke staart is ten minste 3 cm (om te kunnen knopen): "gebruikt" telt de staarten niet mee, dus zonder ondergrens
 * zou het voorstel ze naar bijna 0 trekken. Het huidige punt ligt op het rooster, dus het voorstel is nooit slechter.
 * Minder dan 3 proeven: geen voorstel. */
export function stelMargesVoor(pool: { patroon: Patroon; proef: Naaiproef }[], huidig: Marges): Voorstel | null {
  if (pool.length < 3) return null;
  const P = params(huidig);
  const rijen = pool.map(({ patroon, proef }) => ({ b: draadVoor(patroon, proef, huidig).binding_cm, u: proef.cut - proef.left - proef.trimmed }));
  const deel = P.START_TAIL / (P.START_TAIL + P.END_TAIL);
  const half = (x: number) => Math.round(x * 2) / 2;
  const r = P.ROUND_CM;
  const fout = (S: number, C: number) => rijen.reduce((som, x) => {
    const cut = Math.ceil((x.b * (1 + S) + C) / r - 1e-9) * r;
    return som + Math.abs(x.u - cut) / cut;
  }, 0);
  const MIN_STAART = 3;
  let best = { S: P.SLACK, C: P.START_TAIL + P.END_TAIL, f: fout(P.SLACK, P.START_TAIL + P.END_TAIL) };
  for (let s = 0; s <= 100; s++)
    for (let c = 4; c <= 120; c++) {
      const S = s / 200;
      const C = c / 2;
      if (half(C * deel) < MIN_STAART || C - half(C * deel) < MIN_STAART) continue;
      const f = fout(S, C);
      if (f < best.f - 1e-12) best = { S, C, f };
    }
  const st = half(best.C * deel);
  const marges = { SLACK: best.S, START_TAIL: st, END_TAIL: best.C - st };
  return { marges, voor: { gemiddeldPct: gemiddeldPct(pool, huidig) }, na: { gemiddeldPct: gemiddeldPct(pool, marges) }, aantal: rijen.length };
}
