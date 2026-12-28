// Bouwplan 0.8.5, stap H (MM12, MT6); regeldocument H28 (MG10, MG14): de hele beeldcontrole op de Magneetdoos, zoals de
// matrix (tests/composities.zwaar.test.ts, GEVAL=magneetdoos). Zwaar (W1: een proef duurt 1 tot 2 s):
//   ZWAAR=1 npx vitest run tests/h28-magneet.zwaar.test.ts
//
// De eis van het bouwplan is 0 fouten op elke controle. Het recept van de magneet (MG10) en de kast met de voorklep
// (MG14) halen dat. De Magneetdoos gebruikt voor "bak buiten bekleden" en "bak binnen bekleden" het gedeelde recept van
// de bak; dat geeft op de scharnierdoos o2 dezelfde meldingen (BC2b en BC3x, zie tests/fixtures/0.8.5/nullijn.json).
// Herstel daarvan verandert de referenties van de bestaande kaarten (G1) en hoort niet bij spoor B. Deze test legt
// daarom vast: geen enkele fout buiten die twee stappen, en daarbinnen precies de geërfde aantallen (niet meer).
import { describe, expect, it } from "vitest";
import { MAGNEET_STANDAARD } from "../src/boxbuilder/kern/bouwstenen/magneet";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import type { Magneet, Ontwerp, Sluiting } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { composities, CONTROLES, leesNullijn, proef, telling, type Compositie, type Uitkomst } from "./helpers/composities";

const GEERFD = ["bak.buiten:bak.buiten", "bak.binnen:bak.binnen"];

/** De fouten per stap-id; een fout zonder beeld of stap staat onder "?". */
function perStap(o: Ontwerp, u: Uitkomst): Record<string, string[]> {
  const stappen = handleidingStappen(o, berekenTemplate(o));
  const uit: Record<string, string[]> = {};
  for (const [code, fouten] of Object.entries(u)) {
    for (const f of fouten) {
      const nr = /^(?:beeld|stap) (\d+)/.exec(f)?.[1];
      const id = stappen.find((s) => String(s.nummer) === nr)?.id ?? "?";
      (uit[id] ??= []).push(`${code}: ${f}`);
    }
  }
  return uit;
}

const nietNul = (u: Uitkomst) => {
  const t = telling(u);
  return Object.fromEntries(CONTROLES.filter((k) => t[k]! > 0).map((k) => [k, t[k]]));
};

describe("MM12, MT6: de beeldcontrole op de Magneetdoos (3 maatvarianten)", () => {
  const o2 = leesNullijn().perOntwerp;
  for (const c of composities().filter((x) => x.kaart === "magneetdoos")) {
    it(`MG10, MG14: ${c.id}: 0 fouten in de magneetstap en in de kast; alleen de geërfde meldingen van het recept van de bak`, () => {
      const u = proef(c);
      const stap = perStap(c.maak(), u);
      // geen enkele fout buiten "bak buiten bekleden" en "bak binnen bekleden"
      expect(Object.fromEntries(Object.entries(stap).filter(([id]) => !GEERFD.includes(id)))).toEqual({});
      // en daarbinnen precies wat het gedeelde recept op o2 ook geeft (niet meer)
      expect(nietNul(u)).toEqual({ BC2b: 4, BC3x: 1 });
      const ref = o2[`o2@${c.variant}`]!;
      // (0.9.7, stap C2: 3 of 4; de omslag aan de binnenkant, 4c, is bij o2 klein en standaard nu te zien)
      expect(ref.BC2b).toBeGreaterThanOrEqual(3);
      expect(ref.BC3x).toBeGreaterThanOrEqual(1);
    }, 60000);
  }
});

describe("MG3, MG4, MG13: het recept met andere magneten en een ander aantal paren", () => {
  const met = (naam: string, s: Partial<Sluiting>): Compositie => ({
    id: `magneetdoos@${naam}`,
    kaart: "magneetdoos",
    variant: "standaard",
    maak: () => ({ ...nieuwOntwerpVan("magneetdoos", "nl", undefined, "Magneetdoos"), sluiting: { aantal: "auto", penLengte: 30, soort: "magneet", ...s } }),
  });
  const magneet = (m: Partial<Magneet>): Magneet => ({ ...MAGNEET_STANDAARD, ...m });
  const gevallen: Compositie[] = [
    met("staal", { magneet: magneet({ paar: "staal" }) }),
    met("schijf", { magneet: magneet({ vorm: "schijf", l: 10, b: 10, d: 1 }) }),
    met("schijf-staal", { magneet: magneet({ vorm: "schijf", l: 10, b: 10, d: 1.5, paar: "staal" }) }),
    met("blok-10x5", { magneet: magneet({ l: 10, b: 5, d: 1 }) }),
    met("een-paar", { aantal: 1 }),
    met("drie-paren", { aantal: 3 }),
    met("niet-symmetrisch", { magneet: magneet({ symmetrisch: false, plaatsen: [{ x: 30, y: 11 }, { x: 159, y: 20 }] }) }),
    met("geen", { soort: "geen" }),
  ];
  for (const c of gevallen) {
    it(`MG10: ${c.id}: geen fout buiten de geërfde stappen van de bak`, () => {
      const u = proef(c);
      expect(Object.fromEntries(Object.entries(perStap(c.maak(), u)).filter(([id]) => !GEERFD.includes(id)))).toEqual({});
      const t = telling(u);
      expect(t.BC2b).toBeLessThanOrEqual(4);
      expect(t.BC3x).toBeLessThanOrEqual(1);
    }, 60000);
  }
});
