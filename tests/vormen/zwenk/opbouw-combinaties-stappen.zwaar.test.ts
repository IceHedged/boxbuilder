// 27.35 HB1, HB3, OB8 (0.9.12, fase E): de handleiding van elke combinatie: geen kring in de bouwvolgorde, elk deel in een stap.
// Zwaar: draait met `npm run test:zwaar:boxbuilder`.
import { describe, expect, it } from "vitest";
import { handleidingStappen, volgordeFouten } from "../../../src/boxbuilder/kern/handleiding";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { COMBINATIES } from "../../helpers/opbouw-combinaties";

describe("HB1, HB3: de stappen van elke combinatie", () => {
  for (const c of COMBINATIES) {
    it(c.naam, () => {
      const o = c.maak();
      const r = berekenTemplate(o);
      const stappen = handleidingStappen(o, r);
      expect(stappen.at(-1)!.id).toBe("klaar");
      expect(volgordeFouten(o, r, stappen)).toEqual([]);
    });
  }
});
