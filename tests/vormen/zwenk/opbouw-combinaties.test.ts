// 27.35 OB3, OB8, ZO6, ZO7, AK3, AK4, AK6, AK7, AT2, BN1, BN2, VG1, KA1, KA3, BO7, BO8 (0.9.12, fase E; hoofdstuk 10 van het plan): doos 4 en
// doos 5 als geheel, proefontwerpen die echt botsen, brede armen die elkaar in het midden raken, en wat bij een combinatie van
// lagen, een trap en een romp eronder anders is. Elke combinatie door de hele matrix: opbouw-combinaties.zwaar.test.ts.
import { describe, expect, it } from "vitest";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import type { Ruimte } from "../../../src/boxbuilder/kern/modulair/boom";
import { metRompRuimte } from "../../../src/boxbuilder/kern/modulair/rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { omhulling } from "../../../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { zwenkPlafond } from "../../../src/boxbuilder/vormen/zwenk/beeld";
import { baan, blokkeert, kantelGevallen, kleinsteDoos, openFasen, plaatsFout, volgorde, zwenkStellen } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { zwenkFouten } from "../../../src/boxbuilder/vormen/zwenk/fouten";
import { boomFouten, lagenVan, opbouwVan, STANDAARD_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { doos4, doos5, doos6Kaal, metLagen, metMaten, proefstukTrap } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";
import { codeFouten, doorElkaar, gatFouten, penFouten } from "../../helpers/matrix-opbouw";
import { metBoom } from "../../helpers/opbouw-combinaties";

const D4 = doos4();
const D5 = doos5();
const R4 = berekenTemplate(D4);
const codes = (o: Ontwerp) => zwenkFouten(o).map((f) => f.code);
const vak = (niveau: object): Ruimte => ({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: { "0.0": [niveau] } }) as unknown as Ruimte;
/** Een doos zonder middenbak met armen van deze breedte; `Li`: elke zwenkbak vastgezet. */
const breed = (lengte: number, breedte: number, Li?: number): Ontwerp => metBoom(metMaten({ Li: lengte, Wi: 100, Hi: 50, hb: 40 }, metLagen(STANDAARD_OPBOUW, 0, 0, breedte)), (ob) => { if (Li) for (const k of Object.values(ob.knopen)) k.maten = { Li }; });

describe("AK7, ZN2: brede armen van links en rechts raken elkaar dicht niet in het midden", () => {
  it("zonder middenbak, armen van 20, doos 225: niet gebouwd, `zwenkLengte` met de kleinste lengte (239); vanaf daar vrij", () => {
    const [f] = zwenkFouten(breed(225, 20));
    expect(f).toMatchObject({ code: "zwenkLengte", romp: "zwenkLinks", waarden: { lengte: 225, min: 239 } });
    expect(zwenkStellen(breed(225, 20)).map((s) => [s.midden, s.a.past])).toEqual([[true, false], [true, false]]);
    expect(berekenTemplate(breed(225, 20)).modulair!.zwenk!.bakken).toEqual([]);
    expect(kleinsteDoos(breed(225, 20))).toBe(239);
    expect(codes(breed(238.5, 20))).toEqual(["zwenkLengte"]);
    for (const Li of [239, 239.5, 240, 250, 275.5]) {
      const r = berekenTemplate(breed(Li, 20));
      expect(r.modulair!.zwenk!.bakken, String(Li)).toHaveLength(2);
      expect([...invarianten(r).map((x) => x.fout), ...doorElkaar(r, "dicht")], String(Li)).toEqual([]);
    }
  });
  it("armen van 25: 342; armen tot en met 16 raken nooit: de grens van 27.31 blijft (177,5 bij 15)", () => {
    expect(kleinsteDoos(breed(225, 25))).toBe(342);
    expect(invarianten(berekenTemplate(breed(342, 25)))).toEqual([]);
    expect([10, 15, 16].map((b) => kleinsteDoos(breed(240, b)))).toEqual([140.5, 177.5, 185.5]);
    expect(zwenkStellen(breed(185.5, 16)).every((s) => s.a.past)).toBe(true);
  });
  it("met vastgezette lengten helpt een langere doos ook: de naad wordt breder", () => {
    expect(zwenkFouten(breed(225, 20, 109.5)).map((f) => [f.code, f.waarden.min])).toEqual([["zwenkLengte", 227.5]]);
    expect(codes(breed(227.5, 20, 109.5))).toEqual([]);
  });
  it("met een middenbak ertussen: geen andere grens (doos 6 met armen van 20 en 25)", () => {
    for (const b of [20, 25]) expect(zwenkStellen(metBoom(doos6Kaal(), (ob) => { for (const a of Object.values(ob.armstellen!)) a.breedte = b; })).every((s) => !s.midden)).toBe(true);
  });
});

describe("AK3: de weigering noemt de bovenste bak van de twee", () => {
  it("laag 2 is 60 korter en laag 3 past daar niet meer op: `armstelPlaats` bij laag 3 (r3), niet bij laag 2", () => {
    const ob = metLagen(STANDAARD_OPBOUW, 2);
    for (const n of ["r1", "r2"]) ob.knopen[n]!.korter = 60;
    const o = metMaten({ Li: 300, Wi: 100, Hi: 50, hb: 40 }, ob);
    expect(plaatsFout(o)).toEqual([{ code: "armstelPlaats", romp: "r3", waarden: { lengte: 300, min: 374.5 } }]);
    // zonder laag 3 past laag 2 wel
    expect(plaatsFout(metBoom(o, (x) => { for (const n of ["r3", "r4"]) delete x.knopen[n]; }))).toEqual([]);
  });
  it("twee lagen met armen van 25: laag 2 zelf past niet: bij laag 2", () => {
    expect(plaatsFout(metMaten({ Li: 400, Wi: 100, Hi: 50, hb: 40 }, metLagen(STANDAARD_OPBOUW, 1, 0, 25))).map((f) => [f.code, f.romp])).toEqual([["armstelPlaatsVast", "r1"]]);
  });
});
