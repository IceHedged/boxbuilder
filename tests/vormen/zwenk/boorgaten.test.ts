// 27.35 BO1, BO2, BO5, BO7, BO8 (0.9.12, aanvulling 1): de werkwijze boren: de standaarden en de boorgaten.
import { describe, expect, it } from "vitest";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { armstelMaten, zwenkMaten } from "../../../src/boxbuilder/vormen/zwenk/armstel";
import { boorgaten, boorgatenInBlokken, boorgatTelling } from "../../../src/boxbuilder/vormen/zwenk/boorgaten";
import { boorDelen } from "../../../src/boxbuilder/vormen/zwenk/boorstap";
import { BOREN, metOpbouw, STANDAARD_OPBOUW, werkwijze } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { doos2, metMaten } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { DOOS2_RUIMTE } from "../../helpers/zwenk-modules";

const ZD = voorbeeldRomp("zwenk");
const boren = (o: Ontwerp, extra: Record<string, unknown> = {}): Ontwerp => ({ ...o, modulair: { ...o.modulair!, zwenk: { ...(o.modulair!.zwenk ?? {}), gaten: "boren", ...extra } } });
/** Als doos 6: 300 × 150 × 60, een middenbak van 56, zwenkbakken hb 60. */
function alsDoos6(): Ontwerp {
  const ob = structuredClone(STANDAARD_OPBOUW);
  ob.knopen.r1 = { plaats: { op: "midden" }, koppeling: { soort: "vast" } };
  const o: Ontwerp = { ...ZD, parameters: { ...ZD.parameters, Li: { ...ZD.parameters.Li!, waarde: 300 } }, modulair: { ...ZD.modulair!, zwenk: { hb: 60 } } };
  return boren(metOpbouw(o, ob));
}

describe("BO1, BO2: het veld en de standaarden", () => {
  it("zonder het veld: 3 lagen, splitpen 4, gat 4,5, spreiden 6; geen boorgaten", () => {
    expect(werkwijze(ZD)).toEqual({ boren: false, lagen: 3, splitpen: 4, gatSpel: 0.5, spreiden: 6 });
    const r = berekenTemplate(ZD);
    expect(r.modulair?.zwenk?.gaten).toBeUndefined();
    expect(boorgaten(r)).toBeUndefined();
    expect(boorgatenInBlokken(r)).toEqual([]);
  });
  it("met het veld: arm 2 lagen (4,0 karton), splitpen 3, gat 3,0, been 12", () => {
    expect(werkwijze(boren(ZD))).toEqual({ boren: true, lagen: BOREN.lagen, splitpen: 3, gatSpel: 0, spreiden: 5, been: 12 });
    const m = zwenkMaten(boren(ZD));
    expect(m.armplaat).toMatchObject({ lagen: 2, dikte: 4, armen: 8, platen: 16 });
    expect(m.splitpen).toMatchObject({ doorsnee: 3, gat: 3, lengte: 12, aantal: 16 });
    // de buitenmaat rekent met de dunnere arm: per kant 4 + 0,4 + 1,5
    expect(m.perKant).toBeCloseTo(5.9, 6);
    expect(zwenkMaten(ZD).perKant).toBeCloseTo(7.9, 6);
    const r = berekenTemplate(boren(ZD));
    expect(r.karton.find((k) => k.code === "ZA")?.aantal).toBe(16);
    expect(r.buitenmaat.breedte).toBeCloseTo(154 + 2 * 5.9, 6);
  });
  it("een vastgezette splitpen blijft", () => {
    expect(werkwijze(boren(ZD, { splitpen: 4 })).splitpen).toBe(4);
    expect(werkwijze(boren(ZD, { been: 16 })).been).toBe(16);
  });
});

describe("BO5: het been is bij boren een gegeven", () => {
  const basis = { lengte: 121.4, t: 2, p: 0.2, breedte: 15, splitpen: 3, gatSpel: 0, spreiden: 5, been: 12 };
  it("been 12 bij 2 lagen: het pakket 6,8 + 5 = 11,8 → 12: past", () => {
    const a = armstelMaten({ ...basis, lagen: 2 });
    expect(a.splitpen).toMatchObject({ lengte: 12, nodig: 12 });
  });
  it("been 12 bij 4 lagen: nodig 16: te kort", () => {
    const a = armstelMaten({ ...basis, lagen: 4 });
    expect(a.splitpen.nodig).toBe(16);
    expect(a.splitpen.lengte).toBeLessThan(a.splitpen.nodig!);
  });
});

describe("BO7, BO8: elk draaipunt heeft een boorgat in elk deel dat het raakt", () => {
  const r = berekenTemplate(alsDoos6());
  const alle = boorgatenInBlokken(r);
  const telling = boorgatTelling(r);
  it("doos 6: 8 armen × 2 lagen × 2 gaten, 8 gaten in de doos, 4 per zwenkbak", () => {
    expect(r.meldingen.filter((m) => !m.code.includes("Kort"))).toEqual([]);
    expect(telling.perCode).toEqual({ B: 8, BZ: 8, ZA: 32 });
    expect(telling.totaal).toBe(48);
  });
  it("op dezelfde plaats als het draaipunt in 3D (± 0,01)", () => {
    const perId = new Map(r.blokken.map((b) => [b.id, b]));
    for (const g of alle.filter((x) => x.code !== "ZA")) {
      const b = perId.get(g.blok)!;
      const x = g.punt[2] >= 0 ? b.min[0] + g.x : b.max[0] - g.x;
      expect(Math.abs(x - g.punt[0])).toBeLessThan(0.01);
      expect(Math.abs(b.min[1] + g.y - g.punt[1])).toBeLessThan(0.01);
    }
    // elk draaipunt van elke arm: één gat in de wand van de ouder en één in de wand van de bak
    for (const bak of r.modulair!.zwenk!.bakken) for (const a of bak.armen) for (const punt of [a.inDoos, a.inBak]) expect(alle.filter((g) => g.code !== "ZA" && g.punt === punt)).toHaveLength(1);
  });
  it("per code één lijst; een andere wand met die code heeft dezelfde gaten of hun spiegelbeeld", () => {
    const per = boorgaten(r)!;
    expect(Object.keys(per).sort()).toEqual(["B", "BZ", "ZA"]);
    expect(per.ZA).toEqual([{ x: 7.5, y: 7.5, d: 3 }, { x: expect.closeTo(per.ZA![1]!.x, 6), y: 7.5, d: 3 }]);
    const lengte = new Map(r.karton.map((k) => [k.code, k.lengte]));
    const perBlok = new Map<string, typeof alle>();
    for (const g of alle) perBlok.set(g.blok, [...(perBlok.get(g.blok) ?? []), g]);
    for (const lijst of perBlok.values()) {
      const code = lijst[0]!.code;
      const eigen = lijst.map((g) => [g.x, g.y]).sort((a, b) => a[0]! - b[0]! || a[1]! - b[1]!);
      const gelijk = per[code]!.map((g) => [g.x, g.y]);
      const spiegel = per[code]!.map((g) => [lengte.get(code)! - g.x, g.y]).sort((a, b) => a[0]! - b[0]! || a[1]! - b[1]!);
      const zelfde = (a: number[][], b: number[][]) => a.length === b.length && a.every((p, i) => Math.abs(p[0]! - b[i]![0]!) < 0.01 && Math.abs(p[1]! - b[i]![1]!) < 0.01);
      expect(zelfde(eigen, gelijk) || zelfde(eigen, spiegel), `${lijst[0]!.blok} (${code})`).toBe(true);
    }
  });
});

describe("BO7, BO8, BO11: een wand met de opening van een lade is één plaat (in 3D meer blokken)", () => {
  it("doos 2: de voorwand WU1 heeft 4 gaten op dezelfde plaats als de achterwand B; één plaat, samen 48", () => {
    const r = berekenTemplate(doos2());
    const per = boorgaten(r)!;
    expect(r.blokken.filter((b) => b.code === "WU1").length).toBeGreaterThan(1);
    expect(per.WU1!.map((g) => g.x)).toEqual([11.8, 40.3, 283.7, 312.2]);
    expect(per.WU1).toEqual(per.B);
    // de bouwer boort WU1 één keer, met 4 gaten (niet twee delen met 2)
    expect(boorDelen(r).get("WU1")).toMatchObject({ gaten: 4, blokken: [expect.any(String)] });
    const aantal = new Map(r.karton.map((k) => [k.code, k.aantal]));
    const telling = boorgatTelling(r);
    for (const [code, gaten] of Object.entries(per).filter(([c]) => c !== "B")) expect(gaten.length * aantal.get(code)!, code).toBe(telling.perCode[code]);
    expect(telling).toMatchObject({ totaal: 48, perCode: { WU1: 4, B: 4 } });
  });
  it("een lade onder een vaste romp links: de gaten rechts tellen vanaf de rand van de plaat, niet van het blok", () => {
    const o = metMaten({ Li: 300, Wi: 150, Hi: 60, hb: 40 }, { knopen: { r2: { plaats: { op: "links" }, koppeling: { soort: "vast" } }, zwenkRechts: { plaats: { op: "rechts" }, koppeling: { soort: "zwenk", armstel: "a2" } } }, armstellen: { a2: { soort: "ketting" } } });
    const r = berekenTemplate({ ...o, modulair: { ...o.modulair!, ruimte: { ...DOOS2_RUIMTE, inhoud: { "0.0": [{ dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } }] } } } });
    const per = boorgaten(r)!;
    expect(per.WU1!.map((g) => g.x)).toEqual([258.7, 292.2]);
    // (van buiten gezien is de achterwand haar spiegelbeeld: 304 lang)
    expect(per.B!.map((g) => Math.round((304 - g.x) * 10) / 10).reverse()).toEqual([258.7, 292.2]);
  });
});
