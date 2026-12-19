// H27.25, MT53 (bouwplan 0.9, ronde 0.9.2, versie 0.9.3): klepstop, valse bodem, schuifdeksel, valklep, deurtje in een
// schot en losse wand in de matrix, paarsgewijs. Licht: de reeksen zelf, de nieuwe velden in de ontwerpen en de
// invarianten per ontwerp. De volledige proef (beeldmodel, alle beeldcontroles, de matrixhash):
// tests/h27-matrix.zwaar.test.ts (`npm run test:matrix`).
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { Niveau, Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { MATRIX093_ASSEN, MATRIX093_WAND_ASSEN, matrix093DekDeurWand, paarsgewijs086, paarsgewijs092, paarsgewijs093, paarsgewijs093Wand, proefLicht, telling } from "./helpers/composities";

/** Elk paar waarden van twee assen komt ten minste één keer voor (MT12). */
function ontbrekendeParen(assen: Record<string, readonly string[]>, combinaties: Record<string, string>[]): string[] {
  const namen = Object.keys(assen);
  const mist: string[] = [];
  for (let i = 0; i < namen.length; i++)
    for (let j = i + 1; j < namen.length; j++)
      for (const x of assen[namen[i]!]!) for (const y of assen[namen[j]!]!) if (!combinaties.some((c) => c[namen[i]!] === x && c[namen[j]!] === y)) mist.push(`${namen[i]}=${x} × ${namen[j]}=${y}`);
  return mist;
}

/** Alle niveaus en ruimten van de boom (op elke diepte). */
function boom(r: Ruimte, uit: { niveaus: Niveau[]; ruimten: Ruimte[] } = { niveaus: [], ruimten: [] }) {
  uit.ruimten.push(r);
  for (const lijst of Object.values(r.inhoud)) for (const n of lijst ?? []) {
    uit.niveaus.push(n);
    const b = n.module as { ruimte?: Ruimte } | undefined;
    if (b?.ruimte) boom(b.ruimte, uit);
  }
  return uit;
}

describe("MT53 (ronde 0.9.2, versie 0.9.3): dek, deur en wand paarsgewijs", () => {
  const ddw = paarsgewijs093();
  const wand = paarsgewijs093Wand();
  const reeks = matrix093DekDeurWand();

  it("de assen", () => {
    expect(Object.keys(MATRIX093_ASSEN)).toEqual(["maat", "basis", "basisKlepstop", "dek", "klepstop", "deur", "greep"]);
    expect(Object.keys(MATRIX093_WAND_ASSEN)).toEqual(["maat", "basis", "indeling", "wand", "dek"]);
  });

  it("38 + 26 combinaties; elk paar waarden van twee assen komt voor", () => {
    expect(ddw).toHaveLength(38);
    expect(wand).toHaveLength(26);
    expect(ontbrekendeParen(MATRIX093_ASSEN, ddw)).toEqual([]);
    expect(ontbrekendeParen(MATRIX093_WAND_ASSEN, wand)).toEqual([]);
  });

  it("de oudere reeksen zijn niet veranderd (de vaste seed van MT12 en 0.9.2)", () => {
    expect(createHash("md5").update(JSON.stringify(paarsgewijs086())).digest("hex")).toBe("ab31533e1c9af024c88c1a154ff318b0");
    expect(paarsgewijs092()).toHaveLength(94);
  });

  it("64 ontwerpen met een eigen id (modulair-ddw-NNN en modulair-wand-NNN)", () => {
    expect(reeks).toHaveLength(64);
    expect(new Set(reeks.map((c) => c.id)).size).toBe(64);
    for (const c of reeks) expect(c.kaart).toMatch(/^modulair-(ddw|wand)-\d{3}$/);
  });

  it("elke nieuwe functie staat in ten minste twee ontwerpen (het gereedschap nam haar aan)", () => {
    const tel = { klepstopKlep: 0, klepstopBasis: 0, valklepOnder: 0, valklepZonderStop: 0, valklepBoven: 0, deurSchot: 0, vals: 0, schuif: 0, losseWand: 0, tweeWanden: 0, wandInBak: 0 };
    for (const c of reeks) {
      const m = c.maak().modulair!;
      if (m.klepstop) tel.klepstopBasis++;
      const { niveaus, ruimten } = boom(m.ruimte);
      for (const n of niveaus) {
        if (n.dek?.soort === "klep" && n.dek.klepstop) tel.klepstopKlep++;
        if (n.dek?.soort === "vals") tel.vals++;
        if (n.dek?.soort === "schuif") tel.schuif++;
        if (n.deur?.scharnier === "onder") tel.valklepOnder++;
        if (n.deur?.scharnier === "onder" && n.deur.klepstop === "geen") tel.valklepZonderStop++;
        if (n.deur?.scharnier === "boven") tel.valklepBoven++;
        if (n.deur?.schot) tel.deurSchot++;
      }
      const wanden = ruimten.flatMap((r) => r.losseWanden ?? []);
      if (wanden.length) tel.losseWand++;
      if (wanden.length > 1) tel.tweeWanden++;
      if (ruimten.slice(1).some((r) => r.losseWanden?.length)) tel.wandInBak++;
    }
    // (een valklep zonder klepstop: alleen het paar deur=onder × klepstop=geen)
    for (const [k, n] of Object.entries(tel)) expect(n, k).toBeGreaterThanOrEqual(k === "valklepZonderStop" ? 1 : 2);
  });

  for (const c of reeks) {
    it(`${c.id}: rekent zonder fout en houdt de invarianten`, () => {
      const t = telling(proefLicht(c).fouten);
      expect(Object.entries(t).filter(([, n]) => n > 0)).toEqual([]);
    });
  }
});
