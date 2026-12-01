// Analyse 0.8.1, stap 1: proef van de matrix. Elk geval moet een ontwerp geven dat de kern kan berekenen. Schrijft per
// geval: stappen, beelden, harde fouten (N45), meldingen. Alleen met ANALYSE081=proef.
import { mkdirSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { matrix } from "../scripts/analyse-matrix";

describe.skipIf(process.env.ANALYSE081 !== "proef")("analyse 0.8.1: proef van de matrix", () => {
  it("elk geval", () => {
    const regels: string[] = ["id\tstappen\tbeelden\tms\tfouten\tmeldingen"];
    for (const g of matrix()) {
      const t0 = performance.now();
      try {
        const o = g.maak();
        const r = berekenTemplate(o);
        const { model, fouten } = maakBeeldmodel(o, r);
        const n = model.stappen.reduce((s, x) => s + x.beelden.length, 0);
        regels.push([g.id, model.stappen.length, n, Math.round(performance.now() - t0), fouten.join(" | ") || "-", r.meldingen.map((m) => m.code).join(",") || "-"].join("\t"));
      } catch (e) {
        regels.push([g.id, "-", "-", Math.round(performance.now() - t0), `GOOIT: ${(e as Error).message.slice(0, 300)}`, "-"].join("\t"));
      }
    }
    mkdirSync("docs/0.8.1/analyse", { recursive: true });
    writeFileSync("docs/0.8.1/analyse/proef-matrix.tsv", regels.join("\n") + "\n");
    expect(regels.length).toBeGreaterThan(1);
  }, 1800000);
});
