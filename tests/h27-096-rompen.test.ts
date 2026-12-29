// H27, 27.31 RP1, RP5, RP6 (V515, V520, V521; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): meer rompen in de kern:
// het veld `modulair.rompen`, de paden met een tilde, het schema van het bestand, de soorten "× n" en het wisselen van basis.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { legeRuimte, rompPad, splitsRompPad } from "../src/boxbuilder/kern/modulair/boom";
import { doosMaten } from "../src/boxbuilder/kern/modulair/cellen";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { alleRompen, eersteRomp, inRomp, meerRompen, metRompRuimte, rompenZonderPlaats, rompNamen, rompOntwerp, rompRuimte, rompSoorten } from "../src/boxbuilder/kern/modulair/rompen";
import { basisWissel } from "../src/boxbuilder/kern/modulair/basis-wissel";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import nl from "../src/i18n/nl.json";

const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const met = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const BTA = voorbeeldRomp("toren");
const BTE = voorbeeldRomp("torenDeksel");

describe("RP1: rompen, hun namen en hun paden", () => {
  it("het pad: de naam, een tilde en het gewone pad; de diepte blijft het aantal schuine strepen", () => {
    expect(splitsRompPad("laag3~0.0.0")).toEqual({ romp: "laag3", pad: "0.0.0" });
    expect(splitsRompPad("laag2~0.0.0/0.0.0")).toEqual({ romp: "laag2", pad: "0.0.0/0.0.0" });
    expect(splitsRompPad("laag2~")).toEqual({ romp: "laag2", pad: "" });
    expect(splitsRompPad("0.0.1/0.0.0")).toEqual({ pad: "0.0.1/0.0.0" });
    expect(rompPad("laag2", "0.0.0/0.0.0")).toBe("laag2~0.0.0/0.0.0");
    expect(rompPad(undefined, "0.0.1")).toBe("0.0.1");
    expect("laag2~0.0.0/0.0.0".split("/").length - 1).toBe(1);
  });

  it("BT-a heeft 5 rompen: modulair.ruimte (laag 1) en laag2 … laag5; de cel van bak 3 is laag3~0.0.0", () => {
    expect(rompNamen(BTA)).toEqual(["laag1", "laag2", "laag3", "laag4", "laag5"]);
    expect(eersteRomp(BTA)).toBe("laag1");
    expect(rompRuimte(BTA, "laag1")).toBe(BTA.modulair!.ruimte);
    expect(alleRompen(BTA).map((r) => r.voor)).toEqual(["", "laag2~", "laag3~", "laag4~", "laag5~"]);
    expect(inRomp(BTA, "laag3~0.0.0")).toMatchObject({ romp: "laag3", eerste: false, pad: "0.0.0" });
    expect(inRomp(BTA, "0.0.0")).toMatchObject({ romp: "laag1", eerste: true, pad: "0.0.0" });
    // een laag die er niet is
    expect(inRomp(BTA, "laag6~0.0.0")).toBeUndefined();
    expect(berekenTemplate(BTA).modulair!.cellen[2]!.pad).toBe("laag3~0.0.0");
  });

  it("een romp die in het veld ontbreekt, is een lege ruimte met één vak; een lege romp staat niet in het veld", () => {
    expect(BTA.modulair!.rompen).toBeUndefined();
    expect(rompRuimte(BTA, "laag4")).toEqual(legeRuimte());
    const o = met(BTE, { soort: "bak" }, "laag2~0.0.0");
    expect(Object.keys(o.modulair!.rompen!)).toEqual(["laag2"]);
    expect(o.modulair!.ruimte).toBe(BTE.modulair!.ruimte);
    // weer leeg: het veld verdwijnt
    const leeg = met(o, { soort: "gum" }, "laag2~0.0.0");
    expect(leeg.modulair!.rompen).toBeUndefined();
    expect(metRompRuimte(o, "laag2", legeRuimte()).modulair!.rompen).toBeUndefined();
  });

  it("een cel in een losse bak in bak 2 van BT-e: laag2~0.0.0/0.0.0 (diepte 1); het gereedschap werkt daar", () => {
    const o = met(BTE, { soort: "bak" }, "laag2~0.0.0");
    const d = doosMaten(rompOntwerp(o, "laag2"));
    const cel = d.vakken[0]!.niveaus[0]!;
    expect(cel.bak?.ruimte.vakken[0]!.niveaus[0]!.pad).toBe("0.0.0/0.0.0");
    expect(inRomp(o, "laag2~0.0.0/0.0.0")).toMatchObject({ romp: "laag2", pad: "0.0.0/0.0.0" });
    const in2 = met(o, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "laag2~0.0.0");
    expect(JSON.stringify(in2.modulair!.rompen!.laag2)).not.toBe(JSON.stringify(o.modulair!.rompen!.laag2));
    expect(in2.modulair!.ruimte).toEqual(legeRuimte());
  });

  it("G21, G22: bak, scharnier en magneet hebben precies één romp; hun paden en het segment bak blijven letterlijk gelijk", () => {
    for (const naam of ["leeg", "naaidoos", "magneetInzet"] as const) {
      const o = voorbeeld(naam);
      expect(meerRompen(o)).toBe(false);
      expect(rompNamen(o)).toEqual(["bak"]);
      expect(rompOntwerp(o, "bak")).toBe(o);
      expect(alleRompen(o)).toEqual([{ romp: "bak", eerste: true, voor: "", ontwerp: o }]);
      expect(doosMaten(o).segment).toBe("bak");
    }
    // de Naaidoos houdt "0.0.1" en "0.0.1/0.0.0"
    const cellen = berekenTemplate(voorbeeld("naaidoos")).modulair!.cellen.map((c) => c.pad);
    expect(cellen).toContain("0.0.1");
    expect(cellen).toContain("0.0.1/0.0.0");
    expect(cellen.some((p) => p.includes("~"))).toBe(false);
  });

  it("een pad met een romp in een doos met één romp: geweigerd (rompOnbekend), met reden en remedie", () => {
    const x = pasToe(voorbeeld("leeg"), { soort: "niveau" }, "laag2~0.0.0");
    expect(isWeigering(x) && x.reden).toBe("weiger.rompOnbekend.reden");
    const y = pasToe(BTA, { soort: "niveau" }, "laag9~0.0.0");
    expect(isWeigering(y) && y.reden).toBe("weiger.rompOnbekend.reden");
  });

  it("het bestand: rompen onder hun naam; een onbekende naam of rompen bij een basis met één romp: geweigerd", () => {
    const o = met(BTE, { soort: "bak" }, "laag2~0.0.0");
    const tekst = schrijfOntwerp(o);
    expect(tekst).toContain('"rompen"');
    const terug = leesOntwerp(tekst);
    expect(terug.ok && terug.ontwerp.modulair).toEqual(o.modulair);
    expect(leesOntwerp(tekst.replace('"laag2"', '"laag13"')).ok).toBe(false);
    expect(leesOntwerp(tekst.replace('"laag2"', '"zolder"')).ok).toBe(false);
    // een basis met één romp heeft het veld niet
    const leeg = JSON.parse(schrijfOntwerp(voorbeeld("leeg")));
    expect("rompen" in leeg.modulair).toBe(false);
    leeg.modulair.rompen = { laag2: { ruimte: legeRuimte() } };
    expect(leesOntwerp(JSON.stringify(leeg)).ok).toBe(false);
  });

  it("minder lagen: een romp zonder plaats blijft bewaard en de app meldt het", () => {
    const vijf = met(BTA, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "laag5~");
    const drie: Ontwerp = { ...vijf, parameters: { ...vijf.parameters, n: { waarde: 3, bron: "gebruiker", status: "vastgezet" } } };
    expect(rompNamen(drie)).toEqual(["laag1", "laag2", "laag3"]);
    expect(rompenZonderPlaats(drie)).toEqual(["laag5"]);
    expect(drie.modulair!.rompen!.laag5).toBeDefined();
    expect(berekenTemplate(drie).meldingen).toContainEqual({ code: "romp-zonder-plaats", waarden: { romp: "laag5" } });
  });
});

describe("RP5: gelijke rompen zijn één soort (× n)", () => {
  it("BT-a zonder modules: één soort, Bak (× 5): A × 5, B × 10, C × 10", () => {
    expect(rompSoorten(BTA)).toEqual([{ rompen: ["laag1", "laag2", "laag3", "laag4", "laag5"], eigen: false }]);
    const k = berekenTemplate(BTA).karton;
    expect(["A", "B", "C"].map((c) => k.find((x) => x.code === c)!.aantal)).toEqual([5, 10, 10]);
  });

  it("met een eigen inhoud in bak 1: Bak 1 (eigen) en Bak (× 4)", () => {
    const o = met(BTA, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "");
    expect(rompSoorten(o)).toEqual([
      { rompen: ["laag1"], eigen: true },
      { rompen: ["laag2", "laag3", "laag4", "laag5"], eigen: false },
    ]);
  });

  it("dezelfde inhoud in dezelfde helft is één soort; in de andere helft een eigen soort (de wanden staan er andersom)", () => {
    const g: Gereedschap = { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } };
    const o = met(met(met(BTA, g, ""), g, "laag3~"), g, "laag2~");
    expect(rompSoorten(o)).toEqual([
      { rompen: ["laag1", "laag3"], eigen: true },
      { rompen: ["laag2"], eigen: true },
      { rompen: ["laag4", "laag5"], eigen: false },
    ]);
  });
});

describe("RP6: wisselen van basis", () => {
  it("de Naaidoos naar de toren: laag 1 krijgt de 2 vakken; Ab = Db = 117: netto 112,1 × 112,1, Hr = 27,8; het gaat door met de melding en de remedie", () => {
    const naai = voorbeeld("naaidoos");
    const o = met(naai, { soort: "basis", basis: "toren" }, "");
    expect(o.modulair!.basis).toBe("toren");
    expect(o.modulair!.ruimte).toEqual(naai.modulair!.ruimte);
    expect(o.modulair!.rompen).toBeUndefined();
    expect([o.parameters.Ab!.waarde, o.parameters.Db!.waarde, o.parameters.n!.waarde, o.parameters.H!.waarde]).toEqual([117, 117, 5, 160]);
    const d = doosMaten(o);
    expect(d.netto.lengte).toBeCloseTo(112.1, 9);
    expect(d.netto.breedte).toBeCloseTo(112.1, 9);
    expect(d.Hr).toBeCloseTo(27.8, 9);
    expect(d.vakken).toHaveLength(2);
    // de melding van de maat
    const w = basisWissel(naai, "toren");
    expect("meldingen" in w && w.meldingen).toEqual([{ code: "basisMaat", waarden: { maten: "Ab, Db, n, H" } }]);
    // het niveau van 48 past niet: het bouwen meldt het kader, met de remedie van de toren
    const r = berekenTemplate(o);
    expect(r.meldingen.map((m) => m.code)).toContain("toren-kader-hoogte");
    expect(nl["melding.toren-kader-hoogte"]).toContain("Kies minder lagen of maak de toren hoger.");
  });

  it("terug: de eerste romp wordt de ruimte van de doos, met de maten van vóór het wisselen", () => {
    const naai = voorbeeld("naaidoos");
    const heen = met(naai, { soort: "basis", basis: "toren" }, "");
    const terug = met(heen, { soort: "basis", basis: "scharnier" }, "");
    expect(terug.modulair).toEqual(naai.modulair);
    expect([terug.parameters.Li!.waarde, terug.parameters.Wi!.waarde, terug.parameters.Hi!.waarde]).toEqual([240, 150, 100]);
    expect(berekenTemplate(terug).karton).toEqual(berekenTemplate(naai).karton);
  });

  it("terug met inhoud in een andere bak: geweigerd (basisRompen: De andere bakken hebben nog inhoud – Maak ze eerst leeg)", () => {
    const o = met(BTE, { soort: "bak" }, "laag2~0.0.0");
    const x = pasToe(o, { soort: "basis", basis: "bak" }, "");
    expect(isWeigering(x) && [x.reden, x.remedie]).toEqual(["weiger.basisRompen.reden", "weiger.basisRompen.remedie"]);
    expect(nl["weiger.basisRompen.reden"]).toBe("De andere bakken hebben nog inhoud.");
    expect(nl["weiger.basisRompen.remedie"]).toBe("Maak ze eerst leeg.");
    // een toren uit een bestand (zonder Li, Wi, Hi) terug naar de bak: de invoer van de Lege basisdoos, met de melding
    const w = basisWissel(BTE, "bak");
    expect("ontwerp" in w && [w.ontwerp.parameters.Li!.waarde, w.ontwerp.parameters.Wi!.waarde, w.ontwerp.parameters.Hi!.waarde]).toEqual([200, 130, 70]);
    expect("meldingen" in w && w.meldingen).toEqual([{ code: "basisMaat", waarden: { maten: "Li, Wi, Hi" } }]);
    expect(() => berekenTemplate(met(BTE, { soort: "basis", basis: "bak" }, ""))).not.toThrow();
  });

  it("G22: wisselen tussen bak, scharnier en magneet loopt door de code van altijd (geen maat verandert)", () => {
    const o = voorbeeld("leeg");
    const s = met(o, { soort: "basis", basis: "scharnier" }, "");
    expect(s.parameters).toBe(o.parameters);
    expect(s.modulair).toEqual({ ...o.modulair, basis: "scharnier" });
  });
});
