// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap G. V490 (O-095-5; uitbreiding van V474): het binnenvel van
// "bak binnen bekleden" bij een LK-groep (LK1, een ladeplank) in een doos met een vierkante bodem. Het binnenkruis mist
// de wand van de opening; bij een vierkante bodem past het basispaneel een kwart gedraaid even goed, en dan lag een
// wandpaneel in de opening (BC19, stap 4: "vel P5 ligt niet op C1"). Het herstel (`opWanden` van `vouw`,
// kern/bekleding/vouwreeks.ts): van de standen met dezelfde score die met elk wandpaneel haaks omhoog, langs een wand.
// Alleen bij een ladeplank; andere ontwerpen houden hun beelden (G22). Zwaar: elk ontwerp > 1 s (test:zwaar:boxbuilder).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { BEKEND_IN_BEKLEEDSTAP, matrix095Vierkant, proef, proefNieuw, telling } from "./helpers/composities";
import { lkDoos } from "./helpers/ontwerpen-095";

type Maat = [number, number, number];

describe("V490: bak binnen bekleden bij een LK-groep (lkDoos): geen tellende melding in het hele ontwerp", () => {
  it.each([
    // O-095-5: de gemelde maten
    [2, "voor", [160, 160, 80]],
    [2, "voor", [160, 160, 100]],
    [2, "voor", [160, 160, 130]],
    [2, "voor", [200, 200, 80]],
    [2, "voor", [200, 200, 100]],
    [2, "voor", [200, 200, 130]],
    // de andere kanten, en 3 lades
    [2, "achter", [160, 160, 100]],
    [2, "links", [160, 160, 100]],
    [2, "rechts", [200, 200, 100]],
    [3, "voor", [160, 160, 132]],
    [3, "achter", [200, 200, 132]],
    [3, "links", [200, 200, 132]],
    [3, "rechts", [160, 160, 132]],
    // bijna vierkant: was goed en blijft goed
    [2, "voor", [160, 158, 100]],
    [2, "links", [158, 160, 100]],
    [3, "achter", [160, 158, 132]],
  ] as [2 | 3, string, Maat][])("%i lades %s, %j", (n, kant, maat) => {
    const o = vulBekleding(lkDoos(n, kant, maat));
    const f = proef({ id: `lk-${n}-${kant}-${maat.join("x")}`, kaart: "lk", variant: "standaard" as never, maak: () => o });
    // (BC2b en BC3x in een bekleedstap zijn bekend, zoals in de proef van de matrix: BEKEND_IN_BEKLEEDSTAP)
    expect(Object.entries(f).flatMap(([k, v]) => ((BEKEND_IN_BEKLEEDSTAP as readonly string[]).includes(k) ? [] : v).map((x) => `${k}: ${x}`))).toEqual([]);
  }, 60000);
});

describe("V490, MT53: de ontwerpen met een vierkante bodem van de matrix (matrix095Vierkant)", () => {
  for (const c of matrix095Vierkant()) {
    it(c.id, () => {
      const uit = proefNieuw(c);
      expect(uit.bc2c).toEqual([]);
      expect(Object.entries(telling(uit.fouten)).filter(([k, n]) => n > 0 && !k.startsWith("bekend")).map(([k]) => `${k}: ${uit.fouten[k as keyof typeof uit.fouten]![0]}`)).toEqual([]);
    }, 60000);
  }
});
