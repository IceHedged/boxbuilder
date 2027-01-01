// 27.35 FA22, MO3, KB5, HB2 (0.9.12): het handvat op de lange en op de korte zijde, met en zonder dwarsschotten, en met een module in
// een vak: geen rood (de invarianten, elke stand, KB5 over de hele baan, de stuklijst), en de handleiding bouwt het schot.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../../../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../../../src/boxbuilder/kern/instructie/stappen";
import type { Niveau } from "../../../src/boxbuilder/kern/modulair/boom";
import { pasToe, type Gereedschap } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { metRompRuimte } from "../../../src/boxbuilder/kern/modulair/rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { gelijkeIndeling } from "../../../src/boxbuilder/kern/bouwstenen/vakindeling";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { doos6Kaal, metMaten } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { metMiddenbak } from "../../helpers/zwenk-modules";
import { isWeigering, moduleRood, modulesIn } from "../../helpers/opbouw-modules";

const doosMet = (Li: number): Ontwerp => metMaten({ Li: 340, Wi: 150, Hi: 60, hb: 60 }, metMiddenbak(Li));
const zet = (o: Ontwerp, kant: "lang" | "kort", uitsteek?: number): Ontwerp => {
  const x = pasToe(o, { soort: "zwenk", handvat: { romp: "r1", kant, keuze: { schot: 0, ...(uitsteek ? { uitsteek } : {}) } } } as Gereedschap, "");
  if (isWeigering(x)) throw new Error(x.reden);
  return x;
};
const metVakken = (o: Ontwerp, richting: "lengte" | "breedte", vakken: number[], inhoud: Record<string, Niveau[]> = {}) => metRompRuimte(o, "r1", { vakindeling: gelijkeIndeling(richting, vakken), inhoud });

describe("FA22: het handvat aan beide kanten", () => {
  for (const kant of ["lang", "kort"] as const) {
    for (const [naam, maak] of [
      ["zonder dwarsschotten", () => doos6Kaal()],
      ["met een dwarsschot per helft", () => metVakken(doos6Kaal(), "breedte", [2, 2])],
      ["drie rijen", () => metVakken(doosMet(90), kant === "lang" ? "breedte" : "lengte", [1, 1, 1])],
    ] as const) {
      it(`${kant}, ${naam}: nul rood, ook met een uitsteek van 80; de stuklijst en de handleiding hebben het schot`, () => {
        for (const uitsteek of [undefined, 80]) {
          const o = vulBekleding(zet(maak(), kant, uitsteek));
          expect(moduleRood(o)).toEqual([]);
          const r = berekenTemplate(o);
          const hv = r.karton.find((k) => k.code === "HVZM")!;
          expect(hv.aantal).toBe(2);
          // langs de lange zijde 149,x; langs de korte de lengte van de bak
          expect(kant === "lang" ? hv.lengte > 145 : hv.lengte < 95).toBe(true);
          expect(hv.gaten).toHaveLength(1);
          // de handleiding: elk deel in een stap, elk beeld zonder fout, en de stap die de twee lagen lijmt
          const stappen = handleidingStappen(o, r);
          const { model, fouten } = maakBeeldmodel(o, r, { camera: false });
          expect([...fouten, ...dekking(o, r, stappen), ...volgordeFouten(o, r, stappen), ...gvFouten(o, r, stappen)]).toEqual([]);
          expect(stappen.find((s) => s.id === "karton")!.codes).toContain("HVZM");
          const lijm = model.stappen.find((s) => s.id === "r1~schotten.bak.handvat")!;
          expect(lijm.nodig.karton.map((k) => [k.code, k.aantal])).toEqual([["HVZM", 2]]);
        }
      }, 60_000);
    }
    it(`${kant}: elke module in een vak naast het handvat: nul rood, of een weigering`, () => {
      const { rood, aanvaard } = modulesIn(zet(doosMet(90), kant), ["r1~", "zwenkLinks~"]);
      expect(rood).toEqual([]);
      expect(aanvaard).toBeGreaterThan(8);
    }, 180_000);
  }
});
