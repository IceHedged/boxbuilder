// Plan 0.7, S4 (G2, K2): de controlemotor schrijft Engels, gelijk aan de referentie (rapport, CLI, skill).
// De Studio toont de regels in de taal van de interface: elke vorm hieronder herkent één regel van
// kern/controles.ts of kern/motief.ts en geeft een i18n-sleutel met de waarden. Een onbekende regel blijft zoals hij is.
import type { Taal } from "../../../i18n";

export interface Vorm {
  code: string;
  re: RegExp;
}

const G = String.raw`(?<g>[\d\[\], ]+)`; // een lijst gaten zoals Python hem schrijft

export const VORMEN: Vorm[] = [
  { code: "stapZijde", re: /^step (?<n>\d+): needle is on the (?<zijde>front|back) but the step says (?<werkw>enter|exit) (?<h>\d+)$/ },
  { code: "nietBijKnoop", re: /^the sequence does not start at the knot hole (?<h>\d+)$/ },
  { code: "geenLijn", re: /^segment (?<a>\d+)–(?<b>\d+) \((?<zijde>front|back)\) is not a line of the pattern$/ },
  { code: "vkEersteHalf", re: /^hidden knot: the first step must be a half pass from inside the block$/ },
  { code: "vkLaatsteIn", re: /^hidden knot: the last step must enter the knot hole (?<h>\d+) halfway$/ },
  { code: "vkAlleenHalf", re: /^hidden knot: only the first and the last pass are half passes$/ },
  { code: "vkAfhechtlijn", re: /^hidden knot: the last step must sew the tie line (?<a>\d+)–(?<b>\d+) on the front$/ },
  { code: "vkRandOmslag", re: /^hidden knot: the last step must finish the (?<rand>\w+) edge wrap$/ },
  { code: "omslagEindeKnoop", re: /^with a tie-off edge wrap the sequence must end entering the knot hole (?<h>\d+)$/ },
  { code: "eindeNietAfhecht", re: /^the sequence ends at (?<h>\d+), not at an end of the tie line (?<a>\d+)–(?<b>\d+)$/ },
  { code: "eindeAchter", re: /^the needle ends on the back; the tie must close the front line (?<a>\d+)–(?<b>\d+)$/ },
  { code: "lijnVaker", re: /^line (?<a>\d+)–(?<b>\d+) sewn (?<n>\d+) times on the (?<zijde>front|back)$/ },
  { code: "haakZonderOmslag", re: /^step (?<n>\d+): hook through the loop from (?<v>\w+), but no wrap from \k<v> at that point yet$/ },
  { code: "omslagenAnders", re: /^hole (?<h>\d+): wraps expected (?<a>\[.*\]), sequence has (?<b>\[.*\])$/ },
  { code: "weefOnbekend", re: /^weave refers to (?<w>\{.*\}), which is not a line or angled wrap of the pattern$/ },
  { code: "nummering", re: new RegExp(String.raw`^holes are not numbered in order of first use \(first wrong: ${G}\)$`) },
  { code: "krap", re: /^tightest spacing (?<d>[\d.]+) mm between holes (?<a>\d+) and (?<b>\d+) \(aim for at least (?<m>\d+)\)$/ },
  { code: "druk", re: /^busiest hole (?<h>\d+) has (?<n>\d+) passes \(aim for at most (?<m>\d+)\)$/ },
  { code: "buitenRug", re: /^hole (?<h>\d+) lies outside the spine \(x = (?<x>-?[\d.]+)\)$/ },
  { code: "onderRugkant", re: /^hole (?<h>\d+) lies on or below the spine edge$/ },
  { code: "zonderLijn", re: new RegExp(String.raw`^holes with no line: ${G}$`) },
  { code: "schuinPunt", re: /^angled-wrap point at (?<x>[\d.]+) mm is no simple fraction between holes; the sequence says '(?<t>.*)' \(consider moving it to a half, third or quarter\)$/ },
  // niet naaibaar (toestand.svelte.ts)
  { code: "geenKnoop", re: /^no knot hole yet \(Knot tool, K\)$/ },
  { code: "geenAfhecht", re: /^no tie line yet \(Tie tool, T\)$/ },
  { code: "onbereikbaar", re: new RegExp(String.raw`^holes not reachable from the knot: ${G}$`) },
  // motiefregels (motief.ts validate)
  { code: "mFormat", re: /^format must be "stab-motif"$/ },
  { code: "mVersie", re: /^format_version must be 1, 2 or 3$/ },
  { code: "mVeld", re: /^missing field '(?<f>\w+)'$/ },
  { code: "m1Raster", re: new RegExp(String.raw`^rule 1: holes off the (?<r>[\d.]+) mm grid: ${G}$`) },
  { code: "m2Diepte", re: new RegExp(String.raw`^rule 2: holes outside 4-45 mm from the spine: ${G}$`) },
  { code: "m3Bereik", re: new RegExp(String.raw`^rule 3: holes not reachable from entry (?<e>\w+) along the motif's lines: ${G}$`) },
  { code: "m4Houvast", re: /^rule 4: no spine, angled or bridge wrap: the motif does not hold the block$/ },
  { code: "m5Gaten", re: /^rule 5: entry and exit must be holes of the motif$/ },
  { code: "m5Diepte", re: /^rule 5: entry and exit must lie at stem\.depth (?<d>[\d.]+) mm$/ },
  { code: "m5Volgorde", re: /^rule 5: entry must be on the head side of exit$/ },
  { code: "m5Stengel", re: /^rule 5: tie_local "stem" needs exit = 1$/ },
  { code: "m6Spiegel", re: /^rule 6: symmetry mirror_x but (?<a>\d+) holes and (?<b>\d+) lines have no mirror image$/ },
  { code: "m9Kopieen", re: /^rule 9: the sequence check fails on (?<n>\d+) copies: (?<t>.*)$/ },
  { code: "m7Weven", re: /^rule 7: (?<n>\d+) crossings without a hole have no weave entry$/ },
  { code: "m8Punt", re: /^rule 8: an angled-wrap point is no half, third or quarter between holes$/ },
  { code: "m2Toegestaan", re: /^rule 2: hole (?<h>\d+) takes (?<n>\d+) passes \(allowed by notes\.passes\)$/ },
  { code: "m2Te", re: /^rule 2: hole (?<h>\d+) takes (?<n>\d+) passes \(at most 5, or explain it in notes\.passes\)$/ },
  { code: "m9Uitvouwen", re: /^rule 9: the motif does not expand: (?<t>.*)$/ },
  { code: "m1Toegestaan", re: /^rule 1: (?<d>[\d.]+) mm at scale (?<s>[\d.]+) \(allowed by notes\)$/ },
  { code: "m1Te", re: /^rule 1: holes (?<d>[\d.]+) mm apart at scale\.min (?<s>[\d.]+) \(at least 5 mm\)$/ },
];

/** Woorden in een waarde die mee vertaald worden (de termen van de handleiding). */
const WOORDEN: Record<string, Record<string, string>> = {
  front: { nl: "voorkant" },
  back: { nl: "achterkant" },
  enter: { nl: "in" },
  exit: { nl: "uit" },
  spine: { nl: "rug" },
  head: { nl: "kop" },
  tail: { nl: "staart" },
};

export interface Herkend {
  code: string;
  waarden: Record<string, string>;
}

export function herken(tekst: string, taal: Taal = "en"): Herkend | null {
  for (const v of VORMEN) {
    const m = v.re.exec(tekst);
    if (!m) continue;
    const waarden: Record<string, string> = {};
    for (const [k, w] of Object.entries(m.groups ?? {})) {
      if (w === undefined) continue;
      waarden[k] = ["zijde", "werkw", "rand", "v"].includes(k) ? (WOORDEN[w]?.[taal] ?? w) : w;
    }
    return { code: v.code, waarden };
  }
  return null;
}

/** De regel in de taal van de interface; `t` is de vertaalfunctie van de UI. */
export function controleTekst(tekst: string, taal: Taal, t: (sleutel: string) => string, vul: (s: string, w: Record<string, string>) => string): string {
  const h = herken(tekst, taal);
  return h ? vul(t(`stab.controle.${h.code}`), h.waarden) : tekst;
}
