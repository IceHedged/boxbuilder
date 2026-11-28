// Plan 0.7, S4 (G2): de controleregels van de motor (Engels, gelijk aan de referentie) in de taal van de interface.
import { describe, expect, it } from "vitest";
import en from "../../src/i18n/en.json";
import nl from "../../src/i18n/nl.json";
import { vul } from "../../src/i18n";
import { VORMEN, controleTekst, herken } from "../../src/stab/ui/studio/controletekst";

const VOORBEELDEN = [
  "step 4: needle is on the back but the step says exit 7",
  "the sequence does not start at the knot hole 1",
  "segment 3–9 (front) is not a line of the pattern",
  "hidden knot: the first step must be a half pass from inside the block",
  "hidden knot: the last step must enter the knot hole 1 halfway",
  "hidden knot: only the first and the last pass are half passes",
  "hidden knot: the last step must sew the tie line 1–8 on the front",
  "hidden knot: the last step must finish the head edge wrap",
  "with a tie-off edge wrap the sequence must end entering the knot hole 1",
  "the sequence ends at 5, not at an end of the tie line 1–8",
  "the needle ends on the back; the tie must close the front line 1–8",
  "line 2–3 sewn 2 times on the back",
  "step 12: hook through the loop from head, but no wrap from head at that point yet",
  "hole 4: wraps expected ['head', 'spine'], sequence has ['spine']",
  "weave refers to {'over': [1, 2], 'under': [3, 4]}, which is not a line or angled wrap of the pattern",
  "holes are not numbered in order of first use (first wrong: [3, 5, 6])",
  "tightest spacing 3.5 mm between holes 2 and 3 (aim for at least 5)",
  "busiest hole 1 has 7 passes (aim for at most 5)",
  "hole 9 lies outside the spine (x = -2.5)",
  "hole 9 lies on or below the spine edge",
  "holes with no line: [4, 5]",
  "angled-wrap point at 12.34 mm is no simple fraction between holes; the sequence says 'a bit past 3' (consider moving it to a half, third or quarter)",
  "no knot hole yet (Knot tool, K)",
  "no tie line yet (Tie tool, T)",
  "holes not reachable from the knot: [7]",
  'format must be "stab-motif"',
  "format_version must be 1, 2 or 3",
  "missing field 'grid'",
  "rule 1: holes off the 2.5 mm grid: [3]",
  "rule 2: holes outside 4-45 mm from the spine: [1, 2]",
  "rule 3: holes not reachable from entry 1 along the motif's lines: [5]",
  "rule 4: no spine, angled or bridge wrap: the motif does not hold the block",
  "rule 5: entry and exit must be holes of the motif",
  "rule 5: entry and exit must lie at stem.depth 10 mm",
  "rule 5: entry must be on the head side of exit",
  'rule 5: tie_local "stem" needs exit = 1',
  "rule 6: symmetry mirror_x but 2 holes and 1 lines have no mirror image",
  "rule 9: the sequence check fails on 3 copies: line 2–3 sewn 2 times on the back",
  "rule 7: 2 crossings without a hole have no weave entry",
  "rule 8: an angled-wrap point is no half, third or quarter between holes",
  "rule 2: hole 1 takes 6 passes (allowed by notes.passes)",
  "rule 2: hole 1 takes 6 passes (at most 5, or explain it in notes.passes)",
  "rule 9: the motif does not expand: bad hole",
  "rule 1: 4.2 mm at scale 0.80 (allowed by notes)",
  "rule 1: holes 4.2 mm apart at scale.min 0.80 (at least 5 mm)",
];

const tEn = (k: string) => (en as Record<string, string>)[k]!;
const tNl = (k: string) => (nl as Record<string, string>)[k]!;

describe("S4 G2: controleregels vertaald", () => {
  it("elke vorm heeft een voorbeeld en een sleutel in beide talen", () => {
    const codes = VORMEN.map((v) => v.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(VOORBEELDEN.map((v) => herken(v)?.code)).toEqual(codes);
    for (const c of codes) {
      expect(tEn(`stab.controle.${c}`), c).toBeTruthy();
      expect(tNl(`stab.controle.${c}`), c).toBeTruthy();
    }
  });
  it("Engels geeft de regel van de motor letter voor letter terug", () => {
    for (const v of VOORBEELDEN) expect(controleTekst(v, "en", tEn, vul)).toBe(v);
  });
  it("Nederlands: alles ingevuld, termen van de handleiding", () => {
    for (const v of VOORBEELDEN) {
      const n = controleTekst(v, "nl", tNl, vul);
      expect(n, v).not.toMatch(/\{[a-z]+\}/);
      expect(n, v).not.toBe(v);
    }
    expect(controleTekst(VOORBEELDEN[0]!, "nl", tNl, vul)).toBe("stap 4: de naald is aan de achterkant, maar de stap zegt uit 7");
    expect(controleTekst("no knot hole yet (Knot tool, K)", "nl", tNl, vul)).toBe("nog geen knoopgat (gereedschap Knoop, K)");
  });
  it("een onbekende regel blijft zoals hij is", () => {
    expect(controleTekst("something new", "nl", tNl, vul)).toBe("something new");
  });
});
