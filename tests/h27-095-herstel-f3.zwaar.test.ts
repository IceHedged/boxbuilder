// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5): herstel na de metingen van stap F (MT53: de matrix 0 rood, STOP 2).
// Het buitenvel van de bak bij lades boven elkaar (LK1) met een volle opening over de hele hoogte: de bak mist de wand
// van de opening (V276). V474 (akkoord): "het vel van bak buiten bekleden wordt alleen voor een LK-groep hersteld".
// Het herstel (alleen met een ladeplank, GROEP_LADEPLANK; de oude ontwerpen houden hun beelden, G22):
// - wand C2 hing via de smalle rand van 2 mm onder de opening scheef (BC19, beeld 3f). Het herstel van stap F (vouwen
//   langs een spookwand) is na de controle van stap G vervangen: het vel is een strook om de drie wanden (`weg` in
//   kern/bekleding/vormen.ts, G-21); deze tests gelden onveranderd;
// - het kruis van een kale doos (een strook om drie wanden met een eigen bodemvel) vouwt als een strook; als kruis lag
//   het gespiegeld en stak het door B1 en C2 (BC3, BC16);
// - het eind van de strook vouwt niet vóór de rand waaraan het hangt (BC41, beeld 4e: de overmaat en de omslag van de
//   opening aan de naad, `receptRondes`; een los hoekje zonder vouwlijn blijft plat);
// - de kopse rand van de bodem in de opening is geen doel van het vel (BC19: het vel bedekt die rand niet).
// Zwaar: elk ontwerp > 1 s (in test:zwaar:boxbuilder).
import { describe, expect, it } from "vitest";
import { BEKEND_IN_BEKLEEDSTAP, matrix095Lades, proef, proefNieuw, telling } from "./helpers/composities";
import { lkDoos } from "./helpers/ontwerpen-095";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";

const reeks = matrix095Lades();

describe("V474, V276: het buitenvel van de bak bij een LK-groep van 3 met een kast (de matrix, MT53)", () => {
  it.each([
    ["modulair-lade-013@klein", "BC19"], // scharnier, LK-groep van 3 voor, vakken, frontplaat met knop
    ["modulair-lade-031@klein", "BC19"], // scharnier, LK-groep van 3 voor, bakje, frontplaat met lusje
    ["modulair-lade-016@klein", "BC41"], // Magneetdoos, LK-groep van 3 links (de opening aan de naad), bakje, frontplaat 1,5
  ])("%s: geen %s, en geen andere tellende fout", (id, code) => {
    const c = reeks.find((x) => x.id === id)!;
    const uit = proefNieuw(c);
    const t = telling(uit.fouten);
    expect(t[code] ?? 0, code).toBe(0);
    expect(uit.bc2c).toEqual([]);
    expect(Object.entries(t).filter(([k, n]) => n > 0 && !k.startsWith("bekend")).map(([k]) => k)).toEqual([]);
  }, 60000);
});

// De maten die de kaartbouwer meldde (fd5c6f65, CHANGELOG stap F deel 2): een LK-groep van 2 lades voor in een kale
// doos (lkDoos). Stap 3 is "bak buiten bekleden" (het kruis: strook om drie wanden en een eigen bodemvel). Een melding
// van BC2b of BC3x in een bekleedstap is bekend (BEKEND_IN_BEKLEEDSTAP, zoals de proef).
// Niet hersteld (buiten V474, gemeld): bij een vierkante bodem (160 × 160, 200 × 200) ligt in stap 4 "bak binnen
// bekleden" het binnenkruis een kwart gedraaid (BC19, beeld 4f: vel P5 ligt niet op C1). Dat is het binnenvel, niet het
// vel van bak buiten bekleden.
describe("V474, V276: bak buiten bekleden bij een LK-groep van 2 voor (lkDoos), in de gemelde maten", () => {
  it.each([
    [160, 120, 80],
    [160, 120, 84],
    [160, 120, 90],
    [160, 160, 80],
    [160, 160, 100],
    [160, 160, 130],
    [200, 200, 80],
    [200, 200, 100],
    [200, 200, 130],
    [224, 160, 130],
    [240, 160, 100],
  ] as [number, number, number][])("%i × %i × %i: geen tellende melding in stap 3", (...maat) => {
    const o = vulBekleding(lkDoos(2, "voor", maat));
    const f = proef({ id: `lk-2-voor-${maat.join("x")}`, kaart: "lk", variant: "standaard" as never, maak: () => o });
    const telt = Object.entries(f)
      .flatMap(([k, v]) => ((BEKEND_IN_BEKLEEDSTAP as readonly string[]).includes(k) ? [] : v).map((x) => `${k}: ${x}`))
      .filter((x) => /: beeld 3[a-z]|stap 3 /.test(x));
    expect(telt).toEqual([]);
  }, 60000);
});
