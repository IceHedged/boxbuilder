// Bouwplan 0.9.7, stap C3 (27.33, OZ2; V652, V828, V844): wat de onafhankelijke lezer van stap C3 vond: de maatlijnen, een
// laag met één vak die van de standaard afwijkt, de notitie over de diagonaal, de woorden en het slot bij hs.
import { describe, expect, it } from "vitest";
import { maakBeeldmodel } from "./helpers/eens";
import { maatlijnen } from "../src/boxbuilder/kern/maatlijnen";
import { hsVrij, BASISSEN } from "../src/boxbuilder/kern/modulair/basis";
import { rompenMetInhoud } from "../src/boxbuilder/kern/modulair/rompen";
import { zetOm } from "../src/boxbuilder/kern/modulair/zet-om";
import type { Ontwerp, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { begripVan, woordSleutel, type Regel } from "../src/boxbuilder/ui/begrippen";

const toren = () => nieuwOntwerpVan("bakkentoren", "nl");
const d5 = () => nieuwOntwerpVan("bakkentoren", "nl", "d5");

describe("V844 (MO1): de maten op het model blijven bij het omzetten", () => {
  it.each([["Bakkentoren", toren, 7], ["D5", d5, 9]] as const)("%s: dezelfde maatlijnen vóór en na zetOm", (_n, maak, aantal) => {
    const o = maak();
    const om = zetOm(o);
    const na = maatlijnen(om, berekenTemplate(om));
    expect(na).toEqual(maatlijnen(o, berekenTemplate(o)));
    expect(na).toHaveLength(aantal);
  });
});

describe("V844 (OZ2): een laag met één vak die van de standaard afwijkt, houdt haar vakindeling", () => {
  const een = (v: Partial<Vakindeling>, rij = {}): Vakindeling => ({ richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }], ...rij }], ...v });
  const met = (v: Vakindeling): Ontwerp => ({ ...toren(), segmenten: { laag3: { vakindeling: v } } });
  it.each([["een vaste rijmaat van 33", een({}, { vastMm: 33 })], ["methode kruis", een({ methode: "kruis" })], ["richting breedte", een({ richting: "breedte" })]] as const)("%s", (_n, v) => {
    const o = met(v);
    const om = zetOm(o);
    expect(om.modulair!.rompen!.laag3!.ruimte.vakindeling).toEqual(v);
    const [a, b] = [berekenTemplate(o), berekenTemplate(om)];
    expect(b.segmenten).toEqual(a.segmenten);
    expect(b.karton).toEqual(a.karton);
    expect(b.meldingen).toEqual(a.meldingen);
    // geen bak met inhoud erbij (RP1)
    expect(rompenMetInhoud(om)).toEqual([]);
    expect(b.modulair?.toren).toBeUndefined();
  });
  it("de standaard met één vak krijgt geen regel (V645)", () => expect(zetOm(met(een({}))).modulair!.rompen).toBeUndefined());
});

describe("V844 (H17.2): de notitie over de diagonaal bij 'Helft A bouwen'", () => {
  // V893 (O-097-46): D5 heeft een los deksel en geen dak: daar is geen diagonaal van het dak
  it.each([["Bakkentoren", toren, ["helftA.skelet"]], ["D5", d5, []]] as const)("%s: ook na het omzetten", (_n, maak, stappen) => {
    const om = zetOm(maak());
    const { model } = maakBeeldmodel(om, berekenTemplate(om));
    const met = model.stappen.filter((s) => s.nodig.notities?.some((n) => n.sleutel === "handleiding.diagonaal"));
    expect(met.map((s) => s.id)).toEqual(stappen);
  });
});

describe("V652, V844: de woorden bij de omgezette toren", () => {
  it("Ab heet breedte en Db diepte, zoals bij de Bakkentoren", () => {
    const w = (t: "bakkentoren" | "modulair", n: string) => woordSleutel(t, begripVan(t, n) as Regel);
    for (const n of ["Ab", "Db"]) expect(w("modulair", n), n).toBe(w("bakkentoren", n));
    expect(w("modulair", "Db")).toBe("bb.begrip.diepte");
  });
});

describe("V828, V844 (H11.2): hs vast te zetten bij de basis bak en scharnier", () => {
  it("de andere basissen: alleen lezen", () => expect(BASISSEN.filter(hsVrij)).toEqual(["bak", "scharnier"]));
  it.each(["o1", "o2"] as const)("%s, omgezet: hs op slot met dezelfde waarde verandert niets", (t) => {
    const om = zetOm(nieuwOntwerpVan(t, "nl"));
    const r = berekenTemplate(om);
    const vast: Ontwerp = { ...om, segmenten: { bak: { schotHoogte: { waarde: r.afgeleid.hs!, bron: "gebruiker", status: "vastgezet" } } } };
    const na = berekenTemplate(vast);
    expect(na.segmenten).toEqual(r.segmenten);
    expect(na.meldingen).toEqual(r.meldingen);
  });
});
