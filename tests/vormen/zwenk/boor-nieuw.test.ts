// 27.35 BO3, FA20 (0.9.12, STOP 2): een nieuw ontwerp van de kaart Zwenkdoos begint met de werkwijze boren. De kaart zelf,
// haar voorbeeld en een bestand krijgen het veld niet: hun uitvoer verandert niet.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { VORMEN, vormVanOntwerp } from "../../../src/boxbuilder/kern/contract/vormen";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { zetOm } from "../../../src/boxbuilder/kern/modulair/zet-om";
import { berekenTemplate, nieuwOntwerpVan } from "../../../src/boxbuilder/kern/templates";
import { ZWENKDOOS } from "../../../src/boxbuilder/vormen/zwenk";
import { ZWENK_KAART } from "../../../src/boxbuilder/vormen/zwenk/voorbeelden";
import { ROMP_LINKS, ROMP_RECHTS } from "../../../src/boxbuilder/vormen/zwenk/opbouw";

/** Zoals `openTemplate` (ui/BoxApp.svelte): het ontwerp van de kaart, met wat de vorm aan een nieuw ontwerp geeft. */
function open(kaart: string) {
  const o = zetOm(nieuwOntwerpVan("modulair", "nl", kaart, "Nieuw"));
  return { kaart: o, nieuw: vormVanOntwerp(o).nieuweKaart?.(o) ?? o };
}

describe("BO3, FA20: een nieuwe zwenkdoos van de kaart", () => {
  const { kaart, nieuw } = open("zwenkdoos");
  it("krijgt alleen het veld gaten: boren; het ontwerp van de kaart blijft zoals het was", () => {
    expect(nieuw).toEqual({ ...kaart, modulair: { ...kaart.modulair, zwenk: { gaten: "boren" } } });
    expect(kaart.modulair!.zwenk?.gaten).toBeUndefined();
    expect("zwenk" in ZWENK_KAART.modulair).toBe(false);
    expect(voorbeeldRomp("zwenk").modulair!.zwenk?.gaten).toBeUndefined();
  });
  it("rekent zonder weigering, met een boor en splitpennen van 3 mm met een been van 12", () => {
    const r = berekenTemplate(nieuw);
    // KA1, KA4: bij boren toetst de app ook het kantelen; dat is een melding, geen weigering (de kaart zelf: geen melding)
    expect(r.meldingen.map((m) => m.code)).toEqual(["zwenk-opbouwKanteltEenKant"]);
    expect(berekenTemplate(kaart).meldingen).toEqual([]);
    expect(r.hulpmiddelen!.map((h) => [h.code, h.lengte, h.breedte, h.aantal])).toEqual([["splitpenBeen", 12, 3, 16], ["boor", 0, 3, 1], ["priemPons", 0, 0, 1]]);
    expect(r.modulair!.zwenk!.bakken.map((b) => b.romp)).toEqual([ROMP_LINKS, ROMP_RECHTS]);
  });
  it("een bestand zonder het veld houdt aftekenen en prikken; een bestand met het veld houdt boren", () => {
    for (const o of [kaart, nieuw]) {
      const terug = leesOntwerp(schrijfOntwerp(o));
      expect(terug.ok && terug.ontwerp.modulair!.zwenk?.gaten).toBe(o.modulair!.zwenk?.gaten);
    }
  });
  it("een andere kaart krijgt niets: geen andere vorm vult deze aansluiting", () => {
    expect(VORMEN.filter((v) => v.nieuweKaart)).toEqual([ZWENKDOOS]);
    for (const k of ["leeg", "toren", "ladetoren"]) { const x = open(k); expect(x.nieuw).toBe(x.kaart); }
  });
});
