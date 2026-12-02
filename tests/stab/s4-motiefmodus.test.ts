// Plan 0.7, S4 (lijst H): de motiefmodus. Openen en ongewijzigd bewaren geeft hetzelfde bestand (H2); gaten en lijnen
// erbij laten alle andere velden staan (H3); prev-lijnen en lead-gaten vergrendeld; hernummeren (H5).
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MotiefOntwerp } from "../../src/stab/kern/motiefontwerp";
import { validate } from "../../src/stab/kern/motief";

const map = "tests/stab/referentie/motieven";
const motief = (f: string) => (JSON.parse(readFileSync(`${map}/${f}`, "utf8")) as { bestand: Record<string, unknown> }).bestand;

describe("H2: openen en bewaren zonder wijziging", () => {
  for (const f of readdirSync(map))
    it(f, () => {
      const mf = motief(f);
      const d = MotiefOntwerp.vanMotief(mf);
      expect(JSON.stringify(d.naarMotief())).toBe(JSON.stringify(mf));
    });
});

describe("H3–H5", () => {
  it("lotus-flower: een gat en een lijn erbij, de rest blijft; momentopname terug", () => {
    const mf = motief("lotus-flower_motif.json");
    const d = MotiefOntwerp.vanMotief(mf);
    const s = d.momentopname();
    const [x, y] = d.holes.get(1)!;
    const h = d.voegGatToe(x, y + 25);
    d.voegLijnToe(1, h);
    const uit = d.naarMotief() as { motif: { holes: Record<string, number[]>; lines: number[][] }; generator: unknown };
    expect(uit.motif.holes[String(h)]).toEqual([0, (mf.motif as { holes: Record<string, number[]> }).holes["1"]![1]! + 25]);
    expect(uit.motif.lines[uit.motif.lines.length - 1]).toEqual([1, h]);
    expect(uit.generator).toEqual(mf.generator);
    d.herstel(s);
    expect(JSON.stringify(d.naarMotief())).toBe(JSON.stringify(mf));
  });
  it("stars: prev-lijnen en lead-gaten vergrendeld en grijs getekend", () => {
    const d = MotiefOntwerp.vanMotief(motief("stars_motif.json"));
    expect(Object.keys(d.vergrendeld()).length).toBeGreaterThan(0);
    expect(d.vergrendeldeGaten().size).toBeGreaterThan(0);
    const o = d.overlay();
    expect(o.gaten.length).toBeGreaterThan(d.holes.size);
    expect(o.gestreept.length).toBeGreaterThan(0);
  });
  it("H4: kopvelden, en H5: hernummeren laat het motief geldig", () => {
    const d = MotiefOntwerp.vanMotief(motief("tornado-funnel_motif.json"));
    d.zetKop(["generator", "tags"], ["twist"]);
    d.zetKop(["rating"], 4);
    const uit = d.naarMotief() as Record<string, unknown>;
    expect((uit.generator as { tags: string[] }).tags).toEqual(["twist"]);
    expect("rating" in uit).toBe(false); // plan 0.7.4, D1: een oud veld wordt niet meer geschreven
    d.hernummer();
    expect(validate(d.naarMotief()).problems).toEqual(validate(motief("tornado-funnel_motif.json")).problems);
  });
});
