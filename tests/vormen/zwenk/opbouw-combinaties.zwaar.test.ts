// 27.35 BN1, BN2, AK3, AK7, BO6–BO8, BO10, RP5, GG3 (0.9.12, fase E): combinaties van lagen, een romp onder de doos en een trap: de
// invarianten, KB5 over de hele baan, elke stand, elk kartonblok een plaat, de boorgaten, de codes, de splitpennen, het
// snijbestand en het bestand heen en terug. Zwaar: draait met `npm run test:zwaar:boxbuilder`.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { cricutFouten, rodePunten } from "../../helpers/matrix-opbouw";
import { COMBINATIES, KAP_COMBINATIES, KAP_GEWEIGERD } from "../../helpers/opbouw-combinaties";

describe("27.35: de combinaties van de opbouw: nul rood", () => {
  it.each(COMBINATIES)("$naam", ({ bakken, maak }) => {
    const o = vulBekleding(maak());
    const r = berekenTemplate(o);
    expect(r.modulair!.zwenk!.bakken).toHaveLength(bakken);
    expect(rodePunten(r)).toEqual([]);
    expect(cricutFouten(o, r)).toEqual([]);
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok && terug.ontwerp).toEqual(o);
  }, 60_000);
  it.each(KAP_COMBINATIES)("SA1, SA7: $naam: de kap is gebouwd, zonder weigering", ({ maak }) => {
    const r = berekenTemplate(maak());
    expect(r.modulair!.zwenk!.kap).toBeDefined();
    expect(r.meldingen.map((m) => m.code)).toEqual([]);
  });
  it.each(KAP_GEWEIGERD)("FA32: $naam onder een kap: geweigerd met reden; de kap is niet gebouwd, de rest staat zoals zonder kap", ({ maak }) => {
    const o = vulBekleding(maak());
    const r = berekenTemplate(o);
    expect(r.modulair!.zwenk!.kap).toBeUndefined();
    expect(r.meldingen.map((m) => m.code)).toContain("zwenk-kapBak");
    expect(r.modulair!.zwenk!.anderen!.length).toBeGreaterThan(0);
    expect(rodePunten(r)).toEqual([]);
  }, 60_000);
});
