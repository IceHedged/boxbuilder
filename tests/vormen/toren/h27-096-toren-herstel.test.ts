// H27, 27.31 TO1 en RP6 (V516, V521; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C, nakijken): twee herstelde fouten.
// (1) TO1: alleen een kader over een MAAT krijgt in een torenbak de remedie van de toren; een kader dat telt (ten hoogste
// 3 niveaus, ten hoogste 3 bakken in elkaar) houdt zijn eigen remedie. (2) RP6: wisselen naar de toren geeft de hele
// standaard van H17.2, ook als het ontwerp eerder een toren met een deksel was.
import { describe, expect, it } from "vitest";
import { legeRuimte, type Niveau } from "../../../src/boxbuilder/kern/modulair/boom";
import { pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { torenBak } from "../../../src/boxbuilder/kern/modulair/rompen";
import { basisWissel } from "../../../src/boxbuilder/kern/modulair/basis-wissel";
import { torenKaderRemedie } from "../../../src/boxbuilder/vormen/toren/regels";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";

const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const met = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const weigering = (o: Ontwerp, g: Gereedschap, pad: string): Weigering => {
  const x = pasToe(o, g, pad);
  if (!isWeigering(x)) throw new Error("geen weigering");
  return x;
};
const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
const BTA = voorbeeldRomp("toren");
const BTE = voorbeeldRomp("torenDeksel");
/** Een toren met een deksel en 2 hoge, brede bakken (hb vast): ruimte voor 3 niveaus en 3 bakken in elkaar. */
const HOOG: Ontwerp = { ...BTE, parameters: { ...BTE.parameters, Ab: par(300), Db: par(300), hb: par(200) } };

describe("TO1 (nakijken): de remedie van de toren alleen bij een kader over een maat", () => {
  it("de tabel: hoogte, breedte, en de kaders die tellen of over de plaats gaan", () => {
    for (const c of ["niveauhoogte", "bakhoogte", "openingLaag", "plateauHoog"]) expect(torenKaderRemedie(c), c).toBe("torenKaderHoogte");
    for (const c of ["vak", "klep", "openingSmal"]) expect(torenKaderRemedie(c), c).toBe("torenKaderBreedte");
    for (const c of ["niveaus", "bakken", "valsNiveau", "richel", "lussen"]) expect(torenKaderRemedie(c), c).toBeUndefined();
    // LC6: de lade: de waarden zeggen welke maat te klein is
    expect(torenKaderRemedie("lade", { lengte: 112.5, hoogte: 14.5, minLengte: 30, minHoogte: 15 })).toBe("torenKaderHoogte");
    expect(torenKaderRemedie("lade", { lengte: 25, hoogte: 23, minLengte: 30, minHoogte: 15 })).toBe("torenKaderBreedte");
    expect(torenKaderRemedie("lade")).toBeUndefined();
  });

  it("MA8 (d): een vierde niveau in een torenbak: de eigen remedie (een niveau weghalen), niet 'Kies minder lagen'", () => {
    let o = HOOG;
    for (let i = 0; i < 2; i++) o = met(o, { soort: "niveau" }, "laag2~0.0.0");
    const w = weigering(o, { soort: "niveau" }, "laag2~0.0.0");
    expect([w.reden, w.remedie]).toEqual(["weiger.niveaus.reden", "weiger.niveaus.remedie"]);
  });

  it("MA8 (a): een vierde bak in elkaar in een torenbak: de eigen remedie, niet 'Kies minder vakken'", () => {
    let o = met(HOOG, { soort: "bak" }, "laag2~0.0.0");
    o = met(o, { soort: "bak" }, "laag2~0.0.0/0.0.0");
    o = met(o, { soort: "bak" }, "laag2~0.0.0/0.0.0/0.0.0");
    const w = weigering(o, { soort: "bak" }, "laag2~0.0.0/0.0.0/0.0.0/0.0.0");
    expect([w.reden, w.remedie]).toEqual(["weiger.bakken.reden", "weiger.bakken.remedie"]);
  });

  it("een bestand met 4 niveaus in een bak: de melding van het kader zelf (kader-niveaus), niet toren-kader-hoogte", () => {
    const vier: Niveau[] = [{ hoogte: par(40) }, { hoogte: par(40) }, { hoogte: par(40) }, {}];
    const o: Ontwerp = { ...HOOG, modulair: { basis: "toren", ruimte: { ...legeRuimte(), inhoud: { "0.0": vier } } } };
    const codes = berekenTemplate(o).meldingen.map((m) => m.code);
    expect(codes).toContain("kader-niveaus");
    expect(codes).not.toContain("toren-kader-hoogte");
  });

  it("LC6: een lade die te laag wordt (hb = 21,5): de remedie over de hoogte; een lade die te smal wordt: over de breedte", () => {
    const laag: Ontwerp = { ...BTE, parameters: { ...BTE.parameters, hb: par(21.5) } };
    const w = weigering(laag, { soort: "lade", kant: "voor" }, "0.0.0");
    expect([w.reden, w.remedie]).toEqual(["weiger.lade.reden", "weiger.torenKaderHoogte.remedie"]);
    const smal: Ontwerp = { ...BTE, parameters: { ...BTE.parameters, Ab: par(34) } };
    const s = weigering(smal, { soort: "lade", kant: "voor" }, "0.0.0");
    expect([s.reden, s.remedie]).toEqual(["weiger.lade.reden", "weiger.torenKaderBreedte.remedie"]);
  });

  it("DT3: een deurtje in BT-a (opening 14 hoog, minder dan 20): een kader over de hoogte, met de remedie van de toren", () => {
    const w = weigering(BTA, { soort: "deur", kant: "voor" }, "0.0.0");
    expect([w.reden, w.remedie]).toEqual(["weiger.openingLaag.reden", "weiger.torenKaderHoogte.remedie"]);
  });
});

describe("RP6 (nakijken): wisselen naar de toren geeft de hele standaard van H17.2", () => {
  it("BT-e (deksel, hb = 62 vast) naar de bak en terug naar de toren: BT-a, niet half de oude toren", () => {
    const bak = met(BTE, { soort: "basis", basis: "bak" }, "");
    // de invoer van de toren blijft in het ontwerp bewaard zolang het een bak is
    expect(bak.parameters.bovenkant?.waarde).toBe(1);
    const toren = met(bak, { soort: "basis", basis: "toren" }, "");
    for (const k of ["bovenkant", "vast", "hb"]) expect(toren.parameters[k], k).toBeUndefined();
    expect([toren.parameters.Ab!.waarde, toren.parameters.Db!.waarde, toren.parameters.n!.waarde, toren.parameters.H!.waarde]).toEqual([117, 117, 5, 160]);
    expect(torenBak(toren)).toEqual({ Li: 112.5, Wi: 112.5, Hi: 28 });
    const r = berekenTemplate(toren);
    expect(r.buitenmaat).toEqual({ lengte: 122, breedte: 122, hoogte: 160 });
    expect(r.karton).toEqual(berekenTemplate(BTA).karton);
  });

  it("een omgewisselde helft, de scharnierhoek voor en een eigen v vervallen; Li, Wi, Hi en de rand hd van het losse deksel blijven", () => {
    const o: Ontwerp = { ...BTA, parameters: { ...BTA.parameters, helft1: par(1), scharnierhoek: par(1), v: par(3), hd: par(25), Li: par(200), Wi: par(130), Hi: par(70) } };
    const w = basisWissel(met(o, { soort: "basis", basis: "bak" }, ""), "toren");
    if (!("ontwerp" in w)) throw new Error("geweigerd");
    for (const k of ["helft1", "scharnierhoek", "v"]) expect(w.ontwerp.parameters[k], k).toBeUndefined();
    expect([w.ontwerp.parameters.Li!.waarde, w.ontwerp.parameters.hd!.waarde]).toEqual([200, 25]);
    expect(w.meldingen).toEqual([{ code: "basisMaat", waarden: { maten: "Ab, Db, n, H" } }]);
  });
});
