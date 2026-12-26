// H27.32, V638 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap H; paginacontrole): het herstel na de eigen
// controle van elke pagina (docs/0.9.6/paginacontrole.md). Alleen in de ladetoren (LO1); een doos met één romp houdt
// haar namen en teksten (G22).
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { teksten, uitslagdeelNaam } from "../src/boxbuilder/pdf/handleiding";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

const delenVan = (kaal: Ontwerp) => {
  const o = vulBekleding(kaal, berekenTemplate(kaal));
  const r = berekenTemplate(o);
  return { o, r, delen: berekenPapier(o, r).flatMap((p) => [...p.kleinsteVellen.map((k) => k.deel), ...p.vellen.flatMap((v) => v.plaatsingen.map((x) => x.deel))]) };
};
const toren = delenVan(nieuwOntwerpVan("modulair", "nl", "ladetoren", "Ladetoren"));

describe("V638 (1), LO1: de vellen van 'Middendeel buiten' heten naar de plaat waar zij op komen", () => {
  const midden = toren.delen.filter((d) => d.uitslag?.laag === "midden.buiten");
  const naam = (taal: "nl" | "en") => midden.map((d) => `${d.uitslag!.naam}: ${uitslagdeelNaam(teksten(taal), d)}`).sort();

  it("het middendeel ligt bij het bekleden op zijn achterwand: het vel 'bodem' komt op NA, 'wandB' op NB en 'wandC' op NC", () => {
    expect(midden.map((d) => d.uitslag!.naam).sort()).toEqual(["bodem", "wandB", "wandB", "wandC", "wandC"]);
    expect(naam("nl")).toEqual(["bodem: Achterwand", "wandB: Bodem of dak", "wandB: Bodem of dak", "wandC: Zijwand", "wandC: Zijwand"]);
  });
  it("ook in het Engels (was 'Loose base', 'Long wall', 'Short wall')", () => {
    expect(naam("en")).toEqual(["bodem: Back wall", "wandB: Base or top", "wandB: Base or top", "wandC: Side wall", "wandC: Side wall"]);
  });
  it("de namen passen bij de kartondelen NA, NB en NC", () => {
    expect([nl["deel.NA"], nl["deel.NB"], nl["deel.NC"]]).toEqual(["Achterwand middendeel", "Bodem en dak middendeel", "Zijwand middendeel"]);
    expect([en["deel.NA"], en["deel.NB"], en["deel.NC"]].every((x) => typeof x === "string")).toBe(true);
  });
  it("G22: een romp van de ladetoren en een gewone doos houden 'Losse bodem', 'Lange wand' en 'Korte wand'", () => {
    const tk = teksten("nl");
    for (const n of ["bodem", "wandB", "wandC"] as const) {
      const sleutel = `uitslag.deel.${n}` as keyof typeof nl;
      for (const laag of ["bak.buiten", "bak~bak.buiten", "lade.buiten", "midden.binnen"])
        expect(uitslagdeelNaam(tk, { naam: n, uitslag: { naam: n, laag } } as Parameters<typeof uitslagdeelNaam>[1]), `${laag} ${n}`).toBe(nl[sleutel]);
    }
    const oud = delenVan(voorbeeld("naaidoos", "nl")).delen;
    expect(oud.map((d) => uitslagdeelNaam(tk, d)).filter((x) => /Achterwand|Bodem of dak|Zijwand/.test(x))).toEqual([]);
  });
});

describe("V638 (2), LO1: 'Let op' bij de sluiting over de naad noemt de vrije lengte van het lipje met mm", () => {
  it("de zin van de ladetoren eindigt op 'vrije lengte lipje {vrij} mm.'; de oude zin van één romp is gelijk (G22)", () => {
    expect(nl["sluiting.regelNaad"]).toMatch(/vrije lengte lipje \{vrij\} mm\.$/);
    expect(en["sluiting.regelNaad"]).toMatch(/free tab length \{vrij\} mm\.$/);
    // V716 (0.9.7, stap C1; O-096-96 p): ook de regel van de andere kaarten noemt de eenheid
    expect(nl["sluiting.regel"]).toBe("{n} sluitingen: pen aan {pen}, lus op {lus}; vrije lengte lipje {vrij} mm.");
    expect(en["sluiting.regel"]).toMatch(/free tab length \{vrij\} mm\.$/);
  });
  it("in het beeldmodel van de kaart staat de notitie met de maat 46", () => {
    const { model } = maakBeeldmodel(toren.o, toren.r);
    const notities = model.stappen.flatMap((s) => s.nodig.notities ?? []).filter((n) => n.sleutel === "sluiting.regelNaad");
    expect(notities.length).toBe(1);
    expect(notities[0]!.waarden).toMatchObject({ n: "2", vrij: "46" });
  });
});
