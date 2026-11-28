// Plan 0.7, S7, N2 (4.3): de naaisimulatie zonder scherm.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesJson } from "../../src/stab/kern/json";
import { expand, holesOf, sleutel, type Patroon } from "../../src/stab/kern/patroon";
import { write } from "../../src/stab/kern/reeks";
import { bovenstukken, simulatie, stapZin } from "../../src/stab/kern/simulatie";

const patroon = (n: string) => leesJson(readFileSync(`tests/stab/referentie/patronen/${n}.json`, "utf8")) as Patroon;

describe("N2: naaisimulatie", () => {
  const inst = expand(patroon("lotus"), 210);
  const steps = write(inst);
  const sim = simulatie(inst, steps);
  const H = holesOf(inst);
  const gatVan = (p: [number, number]) => [...H].find(([, q]) => q[0] === p[0] && q[1] === p[1])![0];

  it("NS7: lotus 210, stap 14 → stap 1–13 genaaid, stap 14 van gat 5 naar gat 4, naald bij gat 4, tekst 'Stap 14: uit bij 4'", () => {
    const s14 = sim.stappen[13]!;
    expect(s14.gat).toBe(4);
    expect(s14.werkw).toBe("exit");
    expect(s14.naald).toEqual(H.get(4));
    expect(stapZin(s14, "nl")).toBe("Stap 14: uit bij 4");
    expect(stapZin(s14, "en")).toBe("Step 14: out at 4");
    const deel = sim.delen.filter((d) => d.stap === 14 && d.soort === "lijn");
    expect(deel.length).toBe(1);
    expect([gatVan(deel[0]!.van), gatVan(deel[0]!.naar)]).toEqual([5, 4]);
    // uit: de draad liep aan de achterkant (NS3: gestippeld op de voorkant)
    expect(deel[0]!.kant).toBe("back");
    expect(sim.delen.filter((d) => d.stap < 14).length).toBeGreaterThan(0);
    expect(sim.delen.every((d) => d.stap >= 1 && d.stap <= steps.length)).toBe(true);
  });

  it("NS7: de laatste stap toont dezelfde lijnen als het lijndiagram; elke lijn één keer op elke kant", () => {
    const lijnen = (kant: string) =>
      sim.delen
        .filter((d) => d.soort === "lijn" && d.kant === kant)
        .map((d) => sleutel(gatVan(d.van), gatVan(d.naar)).join("-"))
        .sort();
    const diagram = inst.lines.map(([a, b]) => sleutel(a, b).join("-")).sort();
    expect(lijnen("front")).toEqual(diagram);
    expect(lijnen("back")).toEqual(diagram);
    // de omslagen van het patroon komen allemaal voorbij
    expect(sim.delen.filter((d) => d.soort === "omslag").length).toBe((inst.wraps ?? []).length);
  });

  it("NS6: kruisingen volgens de weefregels (stars: lijn 3–4 ligt boven 1–2)", () => {
    const w = expand(patroon("stars-reconstructed"));
    const ws = write(w);
    const s = simulatie(w, ws);
    const laatste = ws.length;
    const voor = bovenstukken(w, s, laatste, "front");
    expect(voor.length).toBeGreaterThan(0);
    // elk bovenstuk ligt op een genaaid stuk en het kruispunt ligt op dat stuk
    for (const b of voor) {
      const t = (b.punt[0] - b.van[0]) * (b.naar[0] - b.van[0]) + (b.punt[1] - b.van[1]) * (b.naar[1] - b.van[1]);
      const l2 = (b.naar[0] - b.van[0]) ** 2 + (b.naar[1] - b.van[1]) ** 2;
      expect(t).toBeGreaterThan(0);
      expect(t).toBeLessThan(l2);
    }
    // de regel {over: [4, 3], under: [2, 1]}: op het kruispunt ligt 3–4 boven
    const Hw = holesOf(w);
    const op = (h: number) => JSON.stringify(Hw.get(h));
    // het kruispunt van 1–2 en 3–4
    const [p1, p2, p3, p4] = [1, 2, 3, 4].map((h) => Hw.get(h)!);
    const d = (p1![0] - p2![0]) * (p3![1] - p4![1]) - (p1![1] - p2![1]) * (p3![0] - p4![0]);
    const t = ((p1![0] - p3![0]) * (p3![1] - p4![1]) - (p1![1] - p3![1]) * (p3![0] - p4![0])) / d;
    const kp = [p1![0] + t * (p2![0] - p1![0]), p1![1] + t * (p2![1] - p1![1])];
    const hier = voor.filter((b) => Math.hypot(b.punt[0] - kp[0]!, b.punt[1] - kp[1]!) < 1e-6);
    expect(hier.length).toBe(1);
    expect([JSON.stringify(hier[0]!.van), JSON.stringify(hier[0]!.naar)].sort()).toEqual([op(3), op(4)].sort());
    // voor stap 1 is er nog niets genaaid
    expect(bovenstukken(w, s, 1, "front")).toEqual([]);
  });
});
