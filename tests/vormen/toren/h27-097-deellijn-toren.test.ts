// H27.33, V652 en V648 (antwoord 7b van STOP 1; ronde 0.9.6, versie 0.9.7, stap D; V830 tot en met V832): het
// gereedschap Deellijn en "Naar alle lagen" van de Bakkentoren (H17.2, H19.2, K6) ook voor de modulaire toren (TO1).
// De bediening zelf staat in tests/ui/deellijn-toren-097.spec.ts.
import { describe, expect, it } from "vitest";
import { gelijkeIndeling } from "../../../src/boxbuilder/kern/bouwstenen/vakindeling";
import { BASISSEN } from "../../../src/boxbuilder/kern/modulair/basis";
import { isWeigering, pasToe, type Gereedschap } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { vakkenNaarAlleLagen, zetVakindeling } from "../../../src/boxbuilder/kern/modulair/plaats";
import { rompNamen, rompRuimte } from "../../../src/boxbuilder/kern/modulair/rompen";
import { heeftDeellijn, HELFT_B, torenKeuzeFout } from "../../../src/boxbuilder/vormen/toren/regels";
import { zetInFasen } from "../../../src/boxbuilder/kern/stand";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { TEMPLATES, type Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../../../src/boxbuilder/kern/templates";
import { vakkenVeranderd } from "../../../src/boxbuilder/ui/geschiedenis";

const doe = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isWeigering(x)) throw new Error(x.reden);
  return x;
};
const DRIE = gelijkeIndeling("lengte", [1, 1, 1]);
const metVakken = (o: Ontwerp, romp: string, vi = DRIE): Ontwerp => {
  const x = zetVakindeling(o, romp, vi);
  if (isWeigering(x)) throw new Error(x.reden);
  return x;
};
const zet = (o: Ontwerp, naam: string, waarde: number): Ontwerp => ({ ...o, parameters: { ...o.parameters, [naam]: { waarde, bron: "gebruiker", status: "vastgezet" } } });
const alle = (o: Ontwerp, romp: string): Ontwerp => {
  const x = vakkenNaarAlleLagen(o, romp);
  if ("weigering" in x) throw new Error(x.weigering.reden);
  return x;
};

describe("H19.2, V652 (V830): de deellijn van de modulaire toren", () => {
  it("Deellijn hoort bij d2, d3, de Bakkentoren en de modulaire toren; bij geen andere template of basis (GR2)", () => {
    const zonder = TEMPLATES.filter((x) => x !== "modulair").filter((template) => heeftDeellijn({ template }));
    expect(zonder).toEqual(["bakkentoren", "d2", "d3"]);
    const toren = voorbeeldRomp("toren");
    expect(BASISSEN.filter((basis) => heeftDeellijn({ template: "modulair", modulair: { ...toren.modulair!, basis } }))).toEqual(["toren"]);
    expect(heeftDeellijn({ template: "modulair" })).toBe(false);
  });

  it("H17.1, M9: de scharnierhoek voor spiegelt de deellijn: helft B draait om de hoek voor; de toren doet wat de Bakkentoren doet", () => {
    const toren = voorbeeldRomp("toren");
    const oud: Ontwerp = { ...nieuwOntwerpVan("bakkentoren", "nl"), parameters: toren.parameters };
    for (const hoek of [0, 1]) {
      const [a, b] = [toren, oud].map((o) => berekenTemplate(zet(o, "scharnierhoek", hoek)).scharnieren!.find((s) => s.id === "helftB")!);
      expect(a!.punt).toEqual(b!.punt);
      expect(Math.sign(a!.punt[2])).toBe(hoek === 0 ? -1 : 1);
      expect(Math.round((Math.abs(a!.hoek) * 180) / Math.PI)).toBe(120);
    }
  });

  it("M9, TO2: de scharnierhoek spiegelt de inhoud mee en wordt nooit geweigerd; de helft van een laag wel", () => {
    const o = doe(voorbeeldRomp("torenDeksel"), { soort: "lade", kant: "voor" }, "0.0.0");
    expect(torenKeuzeFout(o, "scharnierhoek", 1)).toBeUndefined();
    // de helft van bak 1: de lade past alleen in helft A
    expect(torenKeuzeFout(o, "helft1", 1)?.code).toBe("torenLadeLaag");
  });
});

describe("V845 (RP3, V577): de schuif Open van het paneel Deellijn is de hoek van helft B", () => {
  it("een toren met een los deksel en een inzet: 60° is helft B half open, het deksel af en de inzet nog op zijn plaats", () => {
    const r = berekenTemplate(doe(voorbeeldRomp("torenDeksel"), { soort: "inzet" }, "laag2~0.0.0"));
    const dicht = { open: 0, lades: {}, deksel: 0 };
    // de schuif van alle scharnieren begint met het deksel: op de helft is helft B nog dicht (dit toonde het paneel als 60°)
    expect(zetInFasen(r, dicht, { scharnieren: 0.5 }).scharnieren![HELFT_B]).toBe(0);
    const s = zetInFasen(r, dicht, { scharnier: { [HELFT_B]: 0.5 } });
    expect(s.scharnieren![HELFT_B]).toBe(0.5);
    const fase = (id: string) => r.lades!.find((l) => l.id === id)!.fase ?? 1;
    const helft = r.scharnieren!.find((x) => x.id === HELFT_B)!.fase ?? 1;
    const eerder = r.lades!.filter((l) => fase(l.id) < helft);
    const later = r.lades!.filter((l) => fase(l.id) > helft);
    expect(eerder.length).toBeGreaterThan(0);
    expect(later.length).toBeGreaterThan(0);
    for (const l of eerder) expect(s.lades[l.id], l.id).toBe(1);
    for (const l of later) expect(s.lades[l.id], l.id).toBe(0);
  });
});

describe("H17.2, K6, V652 (V831): Naar alle lagen in de modulaire toren", () => {
  it("de vakindeling van bak 2 komt in elke bak; de uitkomst is die van de Bakkentoren met dezelfde vakken (TO3)", () => {
    const o = metVakken(voorbeeldRomp("toren"), "laag2");
    const voor = JSON.stringify(o);
    const na = alle(o, "laag2");
    expect(JSON.stringify(o), "het origineel blijft").toBe(voor);
    expect(rompNamen(na)).toHaveLength(5);
    for (const r of rompNamen(na)) expect(rompRuimte(na, r).vakindeling, r).toEqual(DRIE);
    const oud: Ontwerp = { ...nieuwOntwerpVan("bakkentoren", "nl"), parameters: na.parameters, segmenten: Object.fromEntries(rompNamen(na).map((r) => [r, { vakindeling: DRIE }])) };
    const kaal = (x: Ontwerp) => berekenTemplate(x).karton.map((k) => [k.code, k.lengte, k.breedte, k.aantal]);
    expect(kaal(na)).toEqual(kaal(oud));
    // K6: 5 bakken × 2 schotten
    expect(berekenTemplate(na).blokken.filter((b) => b.groep === "schot")).toHaveLength(10);
  });

  it("de eerste bak (modulair.ruimte) als bron, en terug naar één vak: de lege rompen staan niet in het ontwerp (RP1)", () => {
    const na = alle(metVakken(voorbeeldRomp("toren"), "laag1"), "laag1");
    expect(Object.keys(na.modulair!.rompen ?? {})).toEqual(["laag2", "laag3", "laag4", "laag5"]);
    const leeg = alle(metVakken(na, "laag3", gelijkeIndeling("lengte", [1])), "laag3");
    expect(leeg.modulair!.rompen).toBeUndefined();
    // nog een keer: niets te doen, hetzelfde ontwerp
    expect(vakkenNaarAlleLagen(leeg, "laag1")).toBe(leeg);
  });

  it("MA4: de inhoud van een andere bak verhuist mee met haar vak", () => {
    const o = metVakken(doe(voorbeeldRomp("torenDeksel"), { soort: "inzet" }, "laag2~0.0.0"), "laag1", gelijkeIndeling("lengte", [1, 1]));
    const na = alle(o, "laag1");
    expect(rompRuimte(na, "laag2").inhoud["0.0"]![0]!.module?.soort).toBe("inzet");
    expect(rompRuimte(na, "laag2").vakindeling).toEqual(gelijkeIndeling("lengte", [1, 1]));
  });

  it("V844 (RP1): een bak met één vak en een vaste rijmaat is ook een vakindeling: zij komt in elke bak", () => {
    const vast = { ...gelijkeIndeling("lengte", [1]), rijen: [{ aandeel: 1, vastMm: 33, vakken: [{ aandeel: 1 }] }] };
    const na = alle(metVakken(voorbeeldRomp("toren"), "laag3", vast), "laag3");
    for (const r of rompNamen(na)) expect(rompRuimte(na, r).vakindeling, r).toEqual(vast);
  });

  it("past het niet in een bak, dan verandert er niets en noemt de weigering die bak (MR22)", () => {
    // bak 2 heeft een inzet: naast elkaar in drieën is haar vak 37 lang (de inzet vraagt 40)
    const o = metVakken(doe(voorbeeldRomp("torenDeksel"), { soort: "inzet" }, "laag2~0.0.0"), "laag1", gelijkeIndeling("lengte", [3]));
    const uit = vakkenNaarAlleLagen(o, "laag1");
    expect("weigering" in uit).toBe(true);
    if ("weigering" in uit) {
      expect(uit.bak).toBe(2);
      expect(uit.weigering.reden).toBe("weiger.inzetPlateau.reden");
    }
  });

  it("OM2, MU13: de stap heet Vakken, ook als de andere bakken leeg waren; een losse bak of een inzet in een lege bak niet", () => {
    const o = voorbeeldRomp("torenDeksel");
    const met = metVakken(o, "laag1");
    expect(vakkenVeranderd(met.modulair, alle(met, "laag1").modulair)).toBe(true);
    expect(vakkenVeranderd(o.modulair, metVakken(o, "laag2").modulair)).toBe(true);
    expect(vakkenVeranderd(metVakken(o, "laag2").modulair, o.modulair)).toBe(true);
    expect(vakkenVeranderd(o.modulair, doe(o, { soort: "inzet" }, "laag2~0.0.0").modulair)).toBe(false);
    expect(vakkenVeranderd(o.modulair, o.modulair)).toBe(false);
  });
});
