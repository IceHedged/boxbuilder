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

// Blinde lezer 0.8.7, K-1 (besluit STOP 3, 12 dec 2026): "Smeer lijm op de bak, op de plaats van het magneetvlak" toonde
// geen lijm (de strook van 2 mm tegen de wand). De lijm ligt op de bovenkant van de magneetsteun, met een loep.
describe.runIf(process.env.ZWAAR === "1")("MG23, K-1: de lijm voor het magneetvlak ligt op de magneetsteun", () => {
  it("Theedoos met magneten: lijm op de bovenkant van elke MS1 (2 × 84), de steun is het actiedeel (BC21), de loep staat op de lijm (BC25)", async () => {
    const { voorbeeld } = await import("../src/boxbuilder/kern/modulair/voorbeelden");
    const { vulBekleding } = await import("../src/boxbuilder/kern/bekleding/toewijzing");
    const { maakBeeldmodel } = await import("../src/boxbuilder/kern/instructie/stappen");
    const kaal = voorbeeld("theedoosMagneet", "nl");
    const o = vulBekleding(kaal, berekenTemplate(kaal));
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const stap = model.stappen.find((s) => s.id.startsWith("samen.magneetvlakPlaatsen."))!;
    const a = stap.beelden.find((b) => b.zin.sleutel === "beeld.lijmOp")!;
    expect(a.lijm.length).toBe(3);
    for (const l of a.lijm) {
      const deel = a.delen.find((d) => d.blok.id === l.blok)!;
      expect(deel.blok.code).toBe("MS1");
      expect(deel.rol).toBe("actie");
      const p = l.punten!;
      // een liggend vlak op de bovenkant van de steun
      for (const q of p) expect(q[1]).toBeCloseTo(deel.blok.max[1], 6);
      const [dx, dz] = [0, 2].map((i) => Math.max(...p.map((q) => q[i]!)) - Math.min(...p.map((q) => q[i]!)));
      expect(dx).toBeCloseTo(2, 6);
      expect(dz).toBeCloseTo(84, 6);
    }
    expect(a.delen.filter((d) => d.rol === "actie").map((d) => d.blok.code)).toEqual(["MS1", "MS1", "MS1"]);
    // de strook van 2 mm is in de loep ten minste 3 mm breed op papier
    expect(a.loep!.vergroting * 2 * (a.schaal ?? 1)).toBeGreaterThanOrEqual(3);
    expect(a.loep).toBeDefined();
    const m = a.loep!.midden;
    const p0 = a.lijm[0]!.punten!;
    const c = p0.reduce((s, q) => [s[0] + q[0] / p0.length, s[1] + q[1] / p0.length, s[2] + q[2] / p0.length], [0, 0, 0]);
    expect(Math.hypot(c[0] - m[0], c[1] - m[1], c[2] - m[2])).toBeLessThan(a.loep!.straal);
  }, 120_000);
});
