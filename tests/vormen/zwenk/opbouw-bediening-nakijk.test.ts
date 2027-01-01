// 27.35 BD3, BD6, BD8, OB6, OB8, AK4, FA9 (0.9.12, fase E, de nakijkronde): de vraag vóór het wisselen van ladevak en ladekast,
// de plaatsen waar een gesleepte romp niet past, de remedies met een maat, en de smallere armen van "Laag erbij".
import { describe, expect, it } from "vitest";
import { isWeigering, pasToe, type Gereedschap } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { zwenkStellen } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { opbouwVan, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import type { OpbouwWijziging } from "../../../src/boxbuilder/vormen/zwenk/opbouw-bediening";
import { metOnder, metOnderHoogte, metRijen, onderEigen } from "../../../src/boxbuilder/vormen/zwenk/opbouw-lagen";
import { metArmstel, metKorter, sleepDoelen, snel } from "../../../src/boxbuilder/vormen/zwenk/opbouw-romp";
import { doos4, doos5, doos6Kaal } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";

const ZD = voorbeeldRomp("zwenk");
const doe = (o: Ontwerp, w: OpbouwWijziging) => pasToe(o, { soort: "zwenk", ...w } as Gereedschap, "");
const mag = (o: Ontwerp, w: OpbouwWijziging): Ontwerp => {
  const uit = doe(o, w);
  if (isWeigering(uit)) throw new Error(uit.reden);
  return uit;
};
const lang = (o: Ontwerp, Li: number): Ontwerp => ({ ...o, parameters: { ...o.parameters, Li: { ...o.parameters.Li!, waarde: Li } } });

describe("OB6, OB8: van ladevak naar ladekast of andersom", () => {
  it("een ladevak of ladekast zoals de app haar zet, ook met een ander aantal rijen: niets van de gebruiker vervalt", () => {
    expect(onderEigen(ZD)).toBe(false);
    for (const soort of ["ladevak", "ladekast"] as const) expect(onderEigen(metOnder(ZD, soort))).toBe(false);
    expect(onderEigen(metRijen(metOnder(ZD, "ladekast"), 2))).toBe(false);
  });
  it("een andere greep, een eigen indeling of een eigen hoogte: de app vraagt eerst", () => {
    const kast = metOnder(ZD, "ladekast");
    const naam = opbouwVan(kast).onder!;
    const greep = structuredClone(kast);
    Object.assign(greep.modulair!.rompen![naam]!.ruimte.inhoud["0.0"]![1]!.module!, { greep: "knop" });
    expect(onderEigen(greep)).toBe(true);
    const vakken = structuredClone(kast);
    vakken.modulair!.rompen![naam]!.ruimte.vakindeling.rijen[0]!.vakken.push({ aandeel: 1 });
    expect(onderEigen(vakken)).toBe(true);
    expect(onderEigen(metOnderHoogte(kast, 150))).toBe(true);
  });
});

describe("BD3, PA1: slepen naar een plaats waar de romp niet past", () => {
  const weigert = (o: Ontwerp) => (opbouw: Opbouw) => {
    const uit = doe(o, { opbouw });
    return isWeigering(uit) ? uit.reden : undefined;
  };
  it("doos 4: een zwenkbak van laag 2 past niet op de middenbak van 56: links en rechts zijn grijs, de overkant is bezet", () => {
    const o = doos4();
    expect(sleepDoelen(o, "r2", weigert(o)).filter((d) => d.ouder === "r1")).toEqual(["links", "rechts"].map((zone) => ({ ouder: "r1", zone, reden: "past", tekst: "weiger.opbouwMaatKlein.reden" })));
  });
  it("een plaats waar zij wel past, blijft vrij", () => {
    const o = mag(ZD, { opbouw: { knopen: { zwenkLinks: opbouwVan(ZD).knopen.zwenkLinks! }, armstellen: { a1: { soort: "ketting" } } } });
    expect(sleepDoelen(o, "zwenkLinks", weigert(o)).find((d) => d.zone === "rechts")).toEqual({ ouder: "bak", zone: "rechts" });
  });
  it("de weigering van een te kleine maat noemt de maat (nl en en)", () => {
    for (const t of [nl, en] as Record<string, string>[]) expect(t["weiger.opbouwMaatKlein.reden"]).toContain("({maat})");
  });
});

describe("FA9, BD8: een remedie met een maat", () => {
  const w = (o: Ontwerp, x: OpbouwWijziging) => {
    const uit = doe(o, x);
    if (!isWeigering(uit)) throw new Error("niet geweigerd");
    return uit;
  };
  it("+ Middenbak op een zwenkdoos van 200: de nodige lengte; met die lengte lukt het, 0,5 korter niet", () => {
    const o = lang(ZD, 200);
    const uit = w(o, { opbouw: snel(o, "middenbak").opbouw });
    expect([uit.reden, uit.remedie]).toEqual(["weiger.zwenkLengte.reden", "weiger.zwenkLengte.remedieLengte"]);
    const min = uit.waarden!.min as number;
    expect(min).toBeGreaterThan(200);
    const net = lang(ZD, min);
    expect(isWeigering(doe(net, { opbouw: snel(net, "middenbak").opbouw }))).toBe(false);
    expect(isWeigering(doe(lang(ZD, min - 0.5), { opbouw: snel(net, "middenbak").opbouw }))).toBe(true);
  });
  it("doos 5 met bakken die 90 korter zijn: de remedie noemt ook minder kort", () => {
    const o = doos5();
    const uit = w(o, { opbouw: metKorter(o, "r2", 90) });
    expect([uit.reden, uit.remedie]).toEqual(["weiger.zwenkLengte.reden", "weiger.zwenkLengte.remedieKort"]);
    expect(uit.waarden!.min).toBeGreaterThan(360);
  });
});

describe("BD6, AK4: Laag erbij op de gewone zwenkdoos", () => {
  it("de armen worden smaller (240 lang: 13; 320 lang: 15 past al) en liggen in één vlak: geen vulringen, en bij boren is het been van 12 lang genoeg", () => {
    for (const [Li, breedte, gaten] of [[240, 13, null], [240, 13, "boren"], [320, 15, null], [320, 15, "boren"]] as const) {
      const voor = mag(lang(ZD, Li), { gaten });
      const o = mag(voor, { opbouw: snel(voor, "laagErbij").opbouw });
      expect(zwenkStellen(o).map((s) => [s.keuze.breedte, s.buiten ?? 0, s.a.past])).toEqual(Array.from({ length: 4 }, () => [breedte, 0, true]));
      expect(berekenTemplate(o).meldingen.map((m) => m.code).filter((c) => !c.includes("Kantelt"))).toEqual([]);
    }
  });
  it("koos de gebruiker bredere armen, of passen zij al: er verandert niets aan de breedte", () => {
    const o = doos6Kaal();
    const breed = mag(o, { opbouw: metArmstel(o, "zwenkLinks", "breedte", 18) });
    const ob = snel(breed, "laagErbij").opbouw;
    expect([ob.armstellen!.a1!.breedte, ob.armstellen!.a3!.breedte]).toEqual([18, 18]);
    const smal = mag(o, { opbouw: metArmstel(o, "zwenkLinks", "breedte", 12) });
    expect(snel(smal, "laagErbij").opbouw.armstellen!.a1!.breedte).toBe(12);
  });
});
