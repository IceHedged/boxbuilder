// H27.23, MT53 (bouwplan 0.9, ronde 0.9.2): de assen dikte, looprichting en tegenkasjeren in de matrix, paarsgewijs.
// Licht: de reeksen zelf, de velden in elk ontwerp en de invarianten per ontwerp. De volledige proef (beeldmodel, alle
// beeldcontroles, de matrixhash): tests/h27-matrix.zwaar.test.ts (`npm run test:matrix`).
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { materiaalVan, tegenkasjerenKanten } from "../src/boxbuilder/kern/materiaal";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { BEKEND_092, maakCombinatie092, maakCombinatie092Plaat, MATRIX092_ASSEN, MATRIX092_MATEN, MATRIX092_PLAAT_ASSEN, matrix092Materiaal, paarsgewijs086, paarsgewijs091, paarsgewijs092, paarsgewijs092Plaat, proefLicht, telling } from "./helpers/composities";

/** Elk paar waarden van twee assen komt ten minste één keer voor (MT12). */
function ontbrekendeParen(assen: Record<string, readonly string[]>, combinaties: Record<string, string>[]): string[] {
  const namen = Object.keys(assen);
  const mist: string[] = [];
  for (let i = 0; i < namen.length; i++)
    for (let j = i + 1; j < namen.length; j++)
      for (const x of assen[namen[i]!]!) for (const y of assen[namen[j]!]!) if (!combinaties.some((c) => c[namen[i]!] === x && c[namen[j]!] === y)) mist.push(`${namen[i]}=${x} × ${namen[j]}=${y}`);
  return mist;
}

const maat = (id: string) => MATRIX092_MATEN.find((m) => m.id === id)!;

describe("MT53 (ronde 0.9.2): dikte, looprichting en tegenkasjeren paarsgewijs", () => {
  const combinaties = paarsgewijs092();
  const platen = paarsgewijs092Plaat();
  const reeks = matrix092Materiaal();

  it("de assen: die van MT12 (met de basis magneet en de maat groot) en de drie nieuwe", () => {
    expect(Object.keys(MATRIX092_ASSEN)).toEqual(["maat", "basis", "drager", "lade", "dek", "deur", "greep", "dikte", "looprichting", "tegenkasjeren"]);
    expect(Object.keys(MATRIX092_PLAAT_ASSEN)).toEqual(["maat", "basis", "dek", "greep", "dikte", "looprichting", "tegenkasjeren"]);
    // V301: elke dikte van de as ligt tussen 1 en 4, in stappen van 0,5
    for (const d of [...MATRIX092_ASSEN.dikte, ...MATRIX092_PLAAT_ASSEN.dikte].filter((x) => x !== "geen")) expect([1, 1.5, 2, 2.5, 3, 3.5, 4]).toContain(Number(d.split("-")[1]));
    expect(MATRIX092_MATEN.map((m) => m.id)).toEqual(["standaard", "klein", "groot"]);
  });

  it("94 + 39 combinaties; elk paar waarden van twee assen komt voor", () => {
    expect(combinaties).toHaveLength(94);
    expect(platen).toHaveLength(39);
    expect(ontbrekendeParen(MATRIX092_ASSEN, combinaties)).toEqual([]);
    expect(ontbrekendeParen(MATRIX092_PLAAT_ASSEN, platen)).toEqual([]);
  });

  it("de oudere reeksen zijn niet veranderd (de vaste seed van MT12 en 0.9.1)", () => {
    expect(createHash("md5").update(JSON.stringify(paarsgewijs086())).digest("hex")).toBe("ab31533e1c9af024c88c1a154ff318b0");
    expect(paarsgewijs091()).toHaveLength(27);
  });

  it("133 ontwerpen met een eigen id (modulair-mat-NNN en modulair-mat-plaat-NNN)", () => {
    expect(reeks).toHaveLength(133);
    expect(new Set(reeks.map((c) => c.id)).size).toBe(133);
    for (const c of reeks) expect(c.kaart).toMatch(/^modulair-mat-(plaat-)?\d{3}$/);
  });

  it("DI5: het gereedschap Dikte neemt de dikte aan op elk doel (een doel dat er niet is, weigert het)", () => {
    const aangenomen: Record<string, number> = {};
    combinaties.forEach((c, i) => {
      if (maakCombinatie092(c, maat(c.maat), `x${i}`).dikte) aangenomen[c.dikte.split("-")[0]!] = (aangenomen[c.dikte.split("-")[0]!] ?? 0) + 1;
    });
    platen.forEach((c, i) => {
      if (maakCombinatie092Plaat(c, maat(c.maat), `x${i}`).dikte) aangenomen[c.dikte.split("-")[0]!] = (aangenomen[c.dikte.split("-")[0]!] ?? 0) + 1;
    });
    for (const doel of ["module", "drager", "dek", "dekDrager", "deur"]) expect(aangenomen[doel] ?? 0, doel).toBeGreaterThanOrEqual(5);
  });

  it("LP3, TG1, TG2: elke as heeft effect (de melding krom trekken, de stap tegenkasjeren, looprichting dwars)", () => {
    const tel = { krom: 0, kraft: 0, dwars: 0, looprichting: 0, tegenkasjeren: 0 };
    for (const c of reeks) {
      const o = c.maak();
      const r = berekenTemplate(o);
      const m = materiaalVan(o, r).meldingen;
      if (m.some((x) => x.code === "kromTrekken")) tel.krom++;
      if (m.some((x) => x.code === "looprichtingDwars")) tel.dwars++;
      if (tegenkasjerenKanten(o, r).length) tel.kraft++;
      if (o.looprichting && Object.keys(o.looprichting).length) tel.looprichting++;
      if (o.tegenkasjeren?.length) tel.tegenkasjeren++;
    }
    expect(tel.krom).toBeGreaterThanOrEqual(10);
    expect(tel.kraft).toBeGreaterThanOrEqual(10);
    expect(tel.dwars).toBeGreaterThanOrEqual(5);
    expect(tel.looprichting).toBeGreaterThanOrEqual(80);
    expect(tel.tegenkasjeren).toBeGreaterThanOrEqual(20);
  });

  for (const c of reeks) {
    it(`${c.id}: rekent zonder fout en houdt de invarianten`, () => {
      const t = telling(proefLicht(c).fouten);
      expect(Object.entries(t).filter(([, n]) => n > 0)).toEqual([]);
    });
  }
});

describe("V313 (besluit bij STOP 2): BEKEND_092", () => {
  // O-092-4 (a) (0.9.7, stap C1; V680): mat-007 (12 × BC3) is hersteld en uit de lijst; de lijst is korter geworden
  // O-092-4 (b) met O-095-7 (0.9.7, stap C1; V664 draait V486 om): mat-034 (1 × BC3 in beeld 31b) is hersteld en uit de
  // lijst. Deze test eiste "nog één ontwerp"; hij eist nu een lege lijst (zij mag alleen dalen).
  it("is leeg: de twee ontwerpen van deze reeks (mat-007, mat-034) zijn hersteld en bestaan nog in de reeks", () => {
    expect(BEKEND_092).toEqual({});
    const reeks = matrix092Materiaal();
    for (const id of ["modulair-mat-007@klein", "modulair-mat-034@groot"]) expect(reeks.some((c) => c.id === id), id).toBe(true);
  });
});
