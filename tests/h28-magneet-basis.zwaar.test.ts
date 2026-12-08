// Bouwplan 0.8.7, stap G: de zware tests van de basis magneet (meer dan 1 s per test, W1): de codes naast hun deel in
// alle beelden van beide kaarten (blinde lezer, V174) en de drie rode ontwerpen van de matrix (lade in een open kast).
import { describe, expect, it } from "vitest";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";

describe("Stap G, blinde lezer (19d): een verwijslijn van een code (V127) loopt niet door een andere code en staat niet op een ander deel", () => {
  // de lijn M x y L x y van data-codelijn en de vakken van de codes (tekstOp: y is de basislijn, 0,35 × grootte onder het midden)
  const vak = (x: number, y: number, tekst: string, g: number) => {
    const w = tekst.length * g * 0.55 + 0.6;
    const cy = y - g * 0.35;
    return { x0: x - w / 2, x1: x + w / 2, y0: cy - g / 2, y1: cy + g / 2 };
  };
  const snijdt = (a: { x: number; y: number }, b: { x: number; y: number }, v: { x0: number; x1: number; y0: number; y1: number }) => {
    // het lijnstuk a–b tegen het vak (Liang–Barsky)
    let t0 = 0;
    let t1 = 1;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    for (const [p, q] of [[-dx, a.x - v.x0], [dx, v.x1 - a.x], [-dy, a.y - v.y0], [dy, v.y1 - a.y]] as const) {
      if (p === 0) {
        if (q < 0) return false;
        continue;
      }
      const r = q / p;
      if (p < 0) t0 = Math.max(t0, r);
      else t1 = Math.min(t1, r);
      if (t0 > t1) return false;
    }
    return true;
  };
  it.each(["magneetLade", "magneetInzet"] as const)("%s: geen codelijn door de tekst van een andere code", async (naam) => {
    const { beeldSvg } = await import("../src/boxbuilder/teken/beeld");
    const { KLEUR } = await import("../src/boxbuilder/kern/instructie/kleur");
    const { teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const { maakBeeldmodel } = await import("../src/boxbuilder/kern/instructie/stappen");
    const o = voorbeeld(naam);
    const m = maakBeeldmodel(o, berekenTemplate(o)).model;
    const tk = teksten("nl");
    const fout: string[] = [];
    for (const b of m.stappen.flatMap((s) => s.beelden)) {
      const svg = beeldSvg(b, { kader: { x: 0, y: 0, b: 73, h: 75.18 }, actie: KLEUR.actie, lijm: KLEUR.lijm, patroon: new Set(), rolLabel: (r) => r, opLabel: (c) => "op " + c, getal: tk.g });
      const codes = [...svg.matchAll(/<text data-code="([^"]+)" x="([\d.-]+)" y="([\d.-]+)"[^>]*font-size="([\d.]+)"/g)].map((x) => ({ code: x[1]!, v: vak(Number(x[2]), Number(x[3]), x[1]!, Number(x[4])) }));
      for (const l of svg.matchAll(/<path d="M([\d.-]+) ([\d.-]+) L([\d.-]+) ([\d.-]+)"[^>]*data-codelijn="([^"]+)"/g)) {
        const a = { x: Number(l[1]), y: Number(l[2]) };
        const c = { x: Number(l[3]), y: Number(l[4]) };
        for (const k of codes.filter((x) => x.code !== l[5])) if (snijdt(a, c, k.v)) fout.push(`${b.zin.sleutel}: de lijn van ${l[5]} door ${k.code}`);
        // blinde lezer ronde 2 (19b): de lijn begint aan de rand van haar eigen tekst, niet erdoor
        const eigen = codes.find((x) => x.code === l[5] && Math.abs((x.v.x0 + x.v.x1) / 2 - a.x) < 4 && Math.abs((x.v.y0 + x.v.y1) / 2 - a.y) < 4);
        if (eigen && a.x > eigen.v.x0 + 0.05 && a.x < eigen.v.x1 - 0.05 && a.y > eigen.v.y0 + 0.05 && a.y < eigen.v.y1 - 0.05) fout.push(`${b.zin.sleutel}: de lijn van ${l[5]} door de eigen tekst`);
      }
    }
    expect(fout).toEqual([]);
  }, 60000);
});

describe("Stap G, matrix (MG20, HM4d): bij de basis magneet schuift de lade in een open kast, ook met een deurtje of een klep in de bak", () => {
  // de drie rode ontwerpen van de matrix van stap G: de kast stond dicht en K4 hing voor de opening (BC4, BC2b)
  it.each(["modulair-mg-002@klein", "modulair-mg-051@klein", "modulair-mg-055@standaard"])("%s: geen fout in de beeldcontroles", async (id) => {
    const { matrix087Magneet, proefNieuw, telling, CONTROLES } = await import("./helpers/composities");
    const c = matrix087Magneet().find((x) => x.id === id)!;
    const uit = proefNieuw(c);
    const t = telling(uit.fouten);
    expect(CONTROLES.filter((code) => t[code]! > 0).map((code) => `${code}: ${uit.fouten[code]![0]}`)).toEqual([]);
  }, 120000);
});
