// H28, 28.11 (bouwplan 0.8.7, stap I, MT31): de matrixreeks van de magneet op een klep, een dekseltje en een deurtje.
// Zwaar (W1): elk ontwerp wordt berekend. Alleen met ZWAAR=1.
import { describe, expect, it } from "vitest";
import { matrix087Module } from "./helpers/composities";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";

describe.runIf(process.env.ZWAAR === "1")("MG23, MG24: de matrixreeks modulair-mm", () => {
  it("matrix087Module: elk ontwerp heeft een magneet op een klep, dekseltje of deurtje, zonder melding over de magneet", () => {
    const reeks = matrix087Module();
    expect(reeks.length).toBeGreaterThan(40);
    for (const c of reeks) {
      const r = berekenTemplate(c.maak());
      expect((r.vangers ?? []).some((v) => v.module === "klep" || v.module === "deur"), c.id).toBe(true);
      expect(r.meldingen.filter((m) => m.code.startsWith("magneet")), c.id).toEqual([]);
    }
  }, 120_000);
});
