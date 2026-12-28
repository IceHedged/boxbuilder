// Bouwplan 0.9.7, stap C3 (27.33, HZ1, OZ3; V824, V826, V827; O-097-5, O-097-7): de omgezette kaarten in de maten klein,
// standaard en groot en de vier torens met schotten zonder papier uit de proef: geen fout die telt en BC2c 0. Zwaar: elk
// ontwerp met zijn hele beeldmodel. Draaien: ZWAAR=1 npx vitest run tests/h27-097-omgezet
import { describe, expect, it } from "vitest";
import { zetOm } from "../src/boxbuilder/kern/modulair/zet-om";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { isWeigering, pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { vakkenNaarAlleLagen, zetVakindeling } from "../src/boxbuilder/kern/modulair/plaats";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { omgezetteKaarten, proefNieuw } from "./helpers/composities";
import { lastigeGevallen, papierPerVlak } from "./helpers/omzetten";

const telt = (o: Ontwerp) => {
  const p = proefNieuw({ id: "x", kaart: "x", variant: "standaard", maak: () => o });
  return { fouten: Object.fromEntries(Object.entries(p.fouten).filter(([, f]) => f.length)), bc2c: p.bc2c };
};
const niets = { fouten: {}, bc2c: [] };
describe("HZ1, OZ3 (stap C3, V824): elke omgezette kaart in elke maat telt 0", () => {
  for (const c of omgezetteKaarten()) it(`${c.id}: geen fout die telt, BC2c 0 (O-097-5: ook de Pennenbak)`, () => expect(telt(c.maak())).toEqual(niets), 60000);
});

describe("V826 (O-097-7; HS17, V207; BC34): torens met schotten zonder papier die elkaar niet raken", () => {
  const naam = (n: string) => lastigeGevallen().find((g) => g.naam.startsWith(`${n} `))!.o;
  for (const n of ["N10", "N19", "N49", "N50"]) it(`${n}: telt 0 na het omzetten (was BC34)`, () => expect(telt(zetOm(naam(n)))).toEqual(niets), 60000);
});

describe("V827 (O-097-7; HL9, N34, N49; BC2b, BC10): de kast van de Scharnierdoos in sierpapier", () => {
  it("telt 0 na het omzetten (was BC10 2 en BC2b 4)", () => expect(telt(zetOm(papierPerVlak(nieuwOntwerpVan("o2", "nl"))))).toEqual(niets), 60000);
});

describe("OZ1, V830, V831 (stap C3 en D samen): de omgezette Bakkentoren en D5 na het bewerken", () => {
  const zet = (o: Ontwerp, naam: string, waarde: number): Ontwerp => ({ ...o, parameters: { ...o.parameters, [naam]: { waarde, bron: "gebruiker", status: "vastgezet" } } });
  const ok = (x: Ontwerp | object): Ontwerp => {
    if ("weigering" in x || isWeigering(x)) throw new Error(JSON.stringify(x));
    return x as Ontwerp;
  };
  const alle = (o: Ontwerp) => ok(vakkenNaarAlleLagen(ok(zetVakindeling(o, "laag1", gelijkeIndeling("lengte", [1, 1]))), "laag1"));
  for (const preset of [undefined, "d5"]) for (const hoek of [0, 1]) for (const deksel of [0, 1])
    it(`${preset ?? "bakkentoren"}, scharnier ${hoek ? "voor" : "achter"}, ${deksel ? "deksel" : "dak"}: Naar alle lagen telt 0`, () => {
      const o = zet(zet(zetOm(nieuwOntwerpVan("bakkentoren", "nl", preset)), "scharnierhoek", hoek), "bovenkant", deksel);
      expect(telt(alle(o))).toEqual(niets);
    }, 60000);
  for (const preset of [undefined, "d5"]) it(`${preset ?? "bakkentoren"}: een inzet in bak 2 telt 0`, () => {
    expect(telt(ok(pasToe(zetOm(nieuwOntwerpVan("bakkentoren", "nl", preset)), { soort: "inzet" }, "laag2~0.0.0")))).toEqual(niets);
  }, 60000);
});
