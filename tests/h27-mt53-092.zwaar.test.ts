// Het zware deel van h27-matrix-092.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { materiaalVan, tegenkasjerenKanten } from "../src/boxbuilder/kern/materiaal";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakCombinatie092, maakCombinatie092Plaat, MATRIX092_MATEN, matrix092Materiaal, paarsgewijs092, paarsgewijs092Plaat } from "./helpers/composities";

const maat = (id: string) => MATRIX092_MATEN.find((m) => m.id === id)!;

describe("MT53 (ronde 0.9.2): dikte, looprichting en tegenkasjeren paarsgewijs", () => {
  const combinaties = paarsgewijs092();
  const platen = paarsgewijs092Plaat();
  const reeks = matrix092Materiaal();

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
});
