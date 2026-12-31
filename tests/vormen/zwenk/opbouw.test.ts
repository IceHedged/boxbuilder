// 27.35 GG1–GG4, OB2, OB3, OB6, OU1 (0.9.12): de opbouw van de zwenkdoos: de boom, de standaard, het bestand.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { rompNamen, zwenkBak } from "../../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { armstelMaten, zwenkMaten } from "../../../src/boxbuilder/vormen/zwenk/armstel";
import { boomFouten, isStandaard, lagenVan, metOpbouw, opbouwVan, rompVolgorde, STANDAARD_OPBOUW, vrijeNaam, zonderRomp, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { rompMaat, rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";

const ZD = voorbeeldRomp("zwenk");
/** Het ontwerp met de opbouw letterlijk in het veld (ook als zij de standaard is). */
const metVeld = (o: Ontwerp, ob: Opbouw): Ontwerp => ({ ...o, modulair: { ...o.modulair!, zwenk: { ...(o.modulair!.zwenk ?? {}), opbouw: ob } } });
const kloon = (): Opbouw => structuredClone(STANDAARD_OPBOUW);
/** De standaard met op elke bak nog `n` lagen (ketting, de hele rand). */
function metLagen(n: number): Opbouw {
  const ob = kloon();
  let teller = 1;
  for (const kant of ["zwenkLinks", "zwenkRechts"]) {
    let ouder = kant;
    for (let i = 0; i < n; i++) {
      const naam = `r${teller}`;
      ob.knopen[naam] = { ouder, plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: `a${teller + 2}` } };
      ob.armstellen![`a${teller + 2}`] = { soort: "ketting" };
      ouder = naam;
      teller++;
    }
  }
  return ob;
}

describe("GG1, OU1: de standaard is de zwenkdoos van nu", () => {
  it("zonder het veld: twee bakken op links en rechts, elk aan een armstel ketting", () => {
    expect(opbouwVan(ZD)).toBe(STANDAARD_OPBOUW);
    expect(rompNamen(ZD)).toEqual(["bak", "zwenkLinks", "zwenkRechts"]);
    expect(lagenVan(STANDAARD_OPBOUW, "bak")).toEqual(new Map([["bak", 0], ["zwenkLinks", 1], ["zwenkRechts", 1]]));
  });
  it("de afleiding geeft voor de standaard de zwenkbak van ZN1 (117 × 150 × 38), gelijk met de kopwand", () => {
    for (const romp of ["zwenkLinks", "zwenkRechts"]) expect(rompMaat(ZD, romp)).toEqual(zwenkBak(ZD));
    expect(rompMaat(ZD, "zwenkLinks")).toEqual({ Li: 117, Wi: 150, Hi: 38 });
    const [doos, links, rechts] = rompMaten(ZD).rompen;
    expect(rompMaten(ZD).fouten).toEqual([]);
    expect([doos!.x, doos!.y]).toEqual([0, 0]);
    expect(links!.x).toBeCloseTo(-(244.4 / 2 - 121.4 / 2), 6);
    expect(rechts!.x).toBeCloseTo(244.4 / 2 - 121.4 / 2, 6);
    expect(links!.y).toBeCloseTo(62.2, 6);
    expect([links!.kant, rechts!.kant]).toEqual([-1, 1]);
  });
  it("hetzelfde ontwerp met de standaardboom uitgeschreven geeft hetzelfde resultaat", () => {
    expect(berekenTemplate(metVeld(ZD, kloon()))).toEqual(berekenTemplate(ZD));
  });
});

describe("AK2: de rekenfunctie van één armstel krijgt niet het ontwerp", () => {
  it("de Zwenkdoos: arm 70,5, e 28,5, de draaipunten 12 en 40,5; 4 armen en 8 splitpennen per armstel", () => {
    const m = zwenkMaten(ZD);
    const a = armstelMaten({ lengte: 121.4, t: 2, p: 0.2, lagen: 3, breedte: 15, splitpen: 4 });
    expect([a.arm, a.e, a.inDoos]).toEqual([70.5, 28.5, [12, 40.5]]);
    for (const k of ["stop", "hoogte", "armExact", "arm", "half", "opzij", "rust", "beginhoek", "draai", "omhoog", "e", "inDoos", "inBak", "past", "perKant"] as const) expect(a[k], k).toEqual(m[k]);
    expect([a.armplaat.armen, a.armplaat.platen, a.splitpen.aantal]).toEqual([4, 12, 8]);
    expect([m.armplaat.armen, m.armplaat.platen, m.splitpen.aantal]).toEqual([8, 24, 16]);
  });
});

describe("GG3: het bestand leest en schrijft het veld", () => {
  it("een bestand zonder het veld (0.9.11) leest en schrijft gelijk", () => {
    const eerst = leesOntwerp(readFileSync("tests/fixtures/0.9.6/zwenk.boxbuilder", "utf8"));
    if (!eerst.ok) throw new Error("het bestand van 0.9.6 leest niet");
    const tekst = schrijfOntwerp(eerst.ontwerp);
    expect(tekst).not.toContain("opbouw");
    const terug = leesOntwerp(tekst);
    expect(terug.ok && terug.ontwerp.modulair).toEqual(eerst.ontwerp.modulair);
    expect(terug.ok && terug.ontwerp.parameters).toEqual(eerst.ontwerp.parameters);
  });
  it("een opbouw met een romp r1 gaat heen en terug", () => {
    const o = metOpbouw(ZD, metLagen(1));
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok && terug.ontwerp.modulair?.zwenk?.opbouw).toEqual(metLagen(1));
  });
  it("een waarde buiten het schema wordt geweigerd", () => {
    const o = metOpbouw(ZD, metLagen(1));
    const tekst = schrijfOntwerp(o);
    expect(leesOntwerp(tekst.replace('"heleRand"', '"bovenop"')).ok).toBe(false);
    expect(leesOntwerp(tekst.replace('"soort":"ketting"', '"soort":"ketting","kleur":"rood"').replace('"soort": "ketting"', '"soort": "ketting", "kleur": "rood"')).ok).toBe(false);
    expect(leesOntwerp(tekst.replace('"r1"', '"romp1"')).ok).toBe(false);
  });
});

describe("GG4: het veld verdwijnt bij de standaard", () => {
  it("metOpbouw met de standaard: geen veld; met een andere boom: de hele boom, ook de twee standaardbakken", () => {
    expect(isStandaard(kloon())).toBe(true);
    expect(metOpbouw(metVeld(ZD, metLagen(1)), kloon()).modulair?.zwenk).toBeUndefined();
    const o = metOpbouw(ZD, metLagen(1));
    expect(Object.keys(o.modulair!.zwenk!.opbouw!.knopen)).toEqual(["zwenkLinks", "zwenkRechts", "r1", "r2"]);
    const metHb = metOpbouw({ ...ZD, modulair: { ...ZD.modulair!, zwenk: { hb: 45, opbouw: metLagen(1) } } }, kloon());
    expect(metHb.modulair?.zwenk).toEqual({ hb: 45 });
  });
});

describe("OB2, OB3, OB6: de boom", () => {
  it("OB3: drie lagen op elke bak past precies (laag 4); een vierde geeft opbouwLaag", () => {
    expect(boomFouten(metLagen(3), "bak")).toEqual([]);
    expect(Math.max(...lagenVan(metLagen(3), "bak").values())).toBe(4);
    const fout = boomFouten(metLagen(4), "bak");
    expect(fout.map((f) => f.code)).toEqual(["opbouwLaag", "opbouwLaag"]);
    expect(fout[0]!.waarden).toEqual({ laag: 5, max: 4 });
  });
  it("OB2: een ouder die er niet is en een armstel dat er niet is", () => {
    const ob = kloon();
    ob.knopen.r1 = { ouder: "r9", plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: "a7" } };
    expect(boomFouten(ob, "bak").map((f) => f.code)).toEqual(["opbouwOuder", "opbouwArmstel"]);
    expect(rompVolgorde(ob, "bak")).toEqual(["zwenkLinks", "zwenkRechts"]);
  });
  it("de volgorde: per laag; de namen r1, r2, … zijn vrij te vinden", () => {
    expect(rompVolgorde(metLagen(2), "bak")).toEqual(["zwenkLinks", "zwenkRechts", "r1", "r3", "r2", "r4"]);
    expect(vrijeNaam(Object.keys(metLagen(2).knopen), "r")).toBe("r5");
    expect(vrijeNaam(["a1", "a2"], "a")).toBe("a3");
  });
  it("OB6: een romp weg: haar kinderen en hun armstellen vervallen", () => {
    const na = zonderRomp(metLagen(2), "r1", "bak");
    expect(Object.keys(na.knopen)).toEqual(["zwenkLinks", "zwenkRechts", "r3", "r4"]);
    expect(Object.keys(na.armstellen!)).toEqual(["a1", "a2", "a5", "a6"]);
  });
});
