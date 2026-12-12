// Bouwplan 0.8.7, STOP 3 (12 dec 2026): de voorstellen bij H-1, J-9, K-1 en K-3 zijn besluit.
// H-1: het symbool "meet na" is een liniaal met een vinkje (H25.2.3). J-9: vouwkarton krijgt streepjes, papier stippen
// (BT3a). K-3: geen symbool bij "controleer of de magneten aantrekken" (h28-magneet-handleiding, h28-ladevanger).
// K-1: de lijm op de bovenkant van de magneetsteun (h28-magneet-module.zwaar).
import { describe, expect, it } from "vitest";
import { nieuwBeeld, type Beeld, type BeeldDeel, type Beeldmodel, type Materiaal } from "../src/boxbuilder/kern/instructie/handeling";
import { KLEUR } from "../src/boxbuilder/kern/instructie/kleur";
import type { Blok3D } from "../src/boxbuilder/kern/ruimte";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { symboolSvg } from "../src/boxbuilder/teken/symbolen";

describe("H25.2.3, H-1: het symbool 'meet na'", () => {
  const k = { actie: KLEUR.actie, lijm: KLEUR.lijm };
  it("is een liniaal (rechthoek met maatstreepjes) met een vinkje, geen ronde pijl", () => {
    const svg = symboolSvg("meetNa", 0, 0, 6, k);
    expect(svg).toContain('data-symbool="meetNa"');
    expect(svg).toContain("<rect");
    // geen boog (de ronde pijl las als omdraaien)
    expect(svg).not.toMatch(/ A[\d.]/);
    // vijf maatstreepjes en één vinkje
    expect(svg.match(/<path/g)?.length).toBe(6);
  });
  it("verschilt van 'omdraaien': dat blijft een ronde pijl", () => {
    expect(symboolSvg("omdraaien", 0, 0, 6, k)).toMatch(/ A[\d.]/);
  });
});

describe("BT3a, J-9: vouwkarton krijgt streepjes, papier stippen", () => {
  const kleur = "#f4f1e8";
  const plaat: Blok3D = { id: "P", code: "A", groep: "bak", materiaal: "karton", min: [0, 0, 0], max: [60, 2, 40] };
  const beeld = (rol: string): Beeld => {
    const materiaal: Materiaal = { soort: "papier", rol, kleur, vlak: "v", stap: 1 };
    const deel: BeeldDeel = { blok: plaat, rol: "rest", code: "A", bekleed: [0, 1, 2, 3, 4, 5].map((index) => ({ index, materiaal })) };
    return nieuwBeeld(0, 0, { soort: "plaatsen", camera: "boven-voor-rechts", groep: "t", zin: { sleutel: "" }, delen: [deel] });
  };
  const model = { kaart: "t", template: "modulair", actiekleur: KLEUR.actie, lijmkleur: KLEUR.lijm, patroon: [kleur], stappen: [] } as unknown as Beeldmodel;
  const teken = (rol: string) => beeldSvg(beeld(rol), { ...tekenInstelling(model, teksten("nl"), { x: 0, y: 0, b: 60, h: 40 }), letter: false });
  it("papier in een kleur dicht bij karton: stippen (BT3)", () => {
    const svg = teken("papier");
    expect(svg).toContain('data-patroon="1"');
    expect(svg).not.toContain('data-patroon="vouwkarton"');
  });
  it("vouwkarton in dezelfde kleur: streepjes van 0,7 mm, geen stippen", () => {
    const svg = teken("vouwkarton");
    expect(svg).toContain('data-patroon="vouwkarton"');
    expect(svg).not.toContain('data-patroon="1"');
    expect(svg).toMatch(/h0\.7/);
    expect(svg).not.toMatch(/h0\.01/);
  });
});
