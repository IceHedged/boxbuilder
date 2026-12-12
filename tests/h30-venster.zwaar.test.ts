// Regeldocument 30.3 (bouwplan 0.8.7, stap J, MT32): de matrixreeks van het venster (geen · open · folie). "Geen" zijn
// de combinaties van 0.8.6 zelf; deze reeks zet op het dek (dicht, dekseltje of klep) om en om een open venster en
// een venster met folie. Zwaar (W1): elk ontwerp wordt berekend. Alleen met ZWAAR=1.
import { describe, expect, it } from "vitest";
import { matrix087Venster } from "./helpers/composities";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { omhulling } from "../src/boxbuilder/kern/ruimte";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";

describe.runIf(process.env.ZWAAR === "1")("VN1–VN6, MT32: de matrixreeks modulair-vn", () => {
  it("matrix087Venster: elk ontwerp heeft een venster in een dek, zonder melding over het venster; open en folie komen voor", () => {
    const reeks = matrix087Venster();
    // de maat klein geeft cellen van 54 tot 59: VN2 weigert daar (venster 20 + 2 × 20 = 60); de maat standaard neemt het aan
    expect(reeks.length).toBeGreaterThanOrEqual(20);
    let folie = 0;
    for (const c of reeks) {
      const r = berekenTemplate(c.maak());
      const vensters = [...(r.modulair?.kleppen ?? []).map((k) => k.venster), ...(r.modulair?.dekken ?? []).map((d) => d.venster)].filter((v) => !!v);
      expect(vensters.length, c.id).toBe(1);
      if (vensters[0]!.folie) folie++;
      expect(r.meldingen.filter((m) => m.code.startsWith("venster")), c.id).toEqual([]);
    }
    expect(folie).toBeGreaterThanOrEqual(8);
    expect(reeks.length - folie).toBeGreaterThanOrEqual(8);
  }, 120_000);
});

describe.runIf(process.env.ZWAAR === "1")("VN3, OP6: het papier in het venster insnijden (blinde lezer J-1)", () => {
  it("de klep ligt op het bovenvel: eerst 'Draai de klep om', dan insnijden en omvouwen met de scharniersteun, dan 'Draai terug'", () => {
    const o = voorbeeld("venster", "nl");
    const { model } = maakBeeldmodel(o, berekenTemplate(o), { camera: false });
    const stap = model.stappen.find((s) => s.beelden.some((b) => b.zin.sleutel.startsWith("beeld.papierInsnijden")))!;
    const zinnen = stap.beelden.map((b) => b.zin.sleutel);
    const i = zinnen.findIndex((z) => z.startsWith("beeld.papierInsnijden"));
    expect(zinnen[i - 1]).toBe("beeld.omdraaien");
    expect(zinnen.at(-1)).toBe("beeld.draaiTerug");
    // de scharniersteun (KS1) blijft in de beelden van het insnijden en het omvouwen
    for (const b of stap.beelden.slice(i, -1)) expect(b.delen.some((d) => d.blok.code === "KS1"), b.id).toBe(true);
  }, 60_000);
});

describe.runIf(process.env.ZWAAR === "1")("VN3, OP6: de flappen liggen om het echte gat (een scheef venster)", () => {
  it.each([["0.0.0", "KL1"], ["0.2.0", "DK1"]] as const)("%s (%s): één keer insnijden (het bovenvel); na 'Draai terug' de flappen rond het gat; de spiegel zonder", (pad, code) => {
    const o = pasToe(voorbeeld("luikjes"), { soort: "venster", maat: { x: 15, y: 30, l: 25, b: 20 } }, pad) as Ontwerp;
    expect("reden" in o).toBe(false);
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const alle = model.stappen.flatMap((s) => s.beelden);
    const insnijden = alle.filter((b) => b.zin.sleutel.startsWith("beeld.papierInsnijden") && b.delen.some((d) => d.blok.code === code));
    expect(insnijden.length).toBe(1);
    const terug = alle.find((b) => b.zin.sleutel === "beeld.draaiTerug" && b.papier.some((q) => q.id.startsWith(`${code}-flap`)))!;
    const h = omhulling(terug.delen.filter((d) => d.blok.code === code).map((d) => d.blok));
    const f = terug.papier.filter((q) => q.id.startsWith(`${code}-flap`)).flatMap((q) => q.punten);
    const midX = (Math.min(...f.map((p) => p[0]!)) + Math.max(...f.map((p) => p[0]!))) / 2 - h.min[0];
    const midV = h.max[2] - (Math.min(...f.map((p) => p[2]!)) + Math.max(...f.map((p) => p[2]!))) / 2;
    // het gat: x 15 … 40 (midden 27,5), van de voorrand 30 … 50 (midden 40)
    expect(midX).toBeCloseTo(27.5, 0);
    expect(midV).toBeCloseTo(40, 0);
  }, 60_000);
});
