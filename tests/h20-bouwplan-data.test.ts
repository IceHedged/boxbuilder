// Bouwplan 0.8.5, stap B (B1–B4; plan AR2): de onderdelen en samenvoegingen van een template zijn data van de
// template zelf (`TemplateInfo.bouwplan`), geen `switch` in kern/onderdelen.ts. Het bewijs dat de uitvoer gelijk is
// (B4), staat in tests/referenties.test.ts en tests/referenties.zwaar.test.ts.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import { TEMPLATES } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, TEMPLATE_INFO, templateInfo } from "../src/boxbuilder/kern/templates";
import { kaarten08 } from "./helpers/kaarten-08";

const bron = (pad: string) => readFileSync(pad, "utf8");
/** De template-id's waar een bestand een eigen geval voor heeft: `template === "d3"` of `template !== "d3"`. */
const gevallen = (pad: string) => [...bron(pad).matchAll(/template\s*[!=]==\s*"([a-z0-9]+)"/g)].map((m) => m[1]!).sort();

describe("stap B: bouwplan als data (AR2)", () => {
  it("B1: elke template geeft zijn eigen bouwplan", () => {
    for (const id of TEMPLATES) expect(typeof TEMPLATE_INFO[id].bouwplan, id).toBe("function");
  });

  it("B1: kern/onderdelen.ts heeft geen switch op de template meer", () => {
    const tekst = bron("src/boxbuilder/kern/onderdelen.ts");
    expect(tekst).not.toMatch(/switch\s*\(/);
    expect(tekst).not.toMatch(/^\s*case "/m);
    expect(gevallen("src/boxbuilder/kern/onderdelen.ts")).toEqual([]);
  });

  for (const k of kaarten08()) {
    it(`B1: ${k.naam}: de onderdelen komen uit het bouwplan van de template`, () => {
      const r = berekenTemplate(k.o);
      const plan = templateInfo(r.template).bouwplan(r, r.bekleding);
      const { onderdelen, samenvoegingen, fouten } = onderdelenVan(r);
      expect(fouten).toEqual([]);
      // B2: alleen de gedeelde hulpfuncties voegen iets toe: schotten per segment en de frontplaat van een lade
      const erbij = (id: string) => id.startsWith("schotten.") || id === "frontplaat";
      expect(onderdelen.map((o) => o.id).filter((id) => !erbij(id))).toEqual(plan.delen.map((d) => d.id).filter((id) => onderdelen.some((o) => o.id === id)));
      const samenErbij = (id: string) => id.startsWith("schottenPlaatsen.") || id === "frontOpLade";
      for (const s of samenvoegingen.filter((x) => !samenErbij(x.id))) expect(plan.samen.map((x) => x.id), s.id).toContain(s.id);
    });
  }

  // B3: deze plaatsen blijven in stap B zoals ze zijn. Een nieuwe template mag er geen geval bij zetten: wie hier een
  // id toevoegt, verandert deze lijst en moet dat verantwoorden (docs/status/0.8.5-modulair.md).
  it("B3: de andere plaatsen met een geval per template krijgen er geen bij", () => {
    expect(gevallen("src/boxbuilder/kern/handleiding.ts")).toEqual(["chitsu", "d2", "d3", "d6", "o5"]);
    expect(gevallen("src/boxbuilder/kern/instructie/stappen.ts")).toEqual(["bakkentoren", "d3"]);
    expect(gevallen("src/boxbuilder/kern/scharnieren.ts")).toEqual(["d2", "d4"]);
  });
});
