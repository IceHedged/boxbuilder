// 27.35, besluiten: FA32, FA34.
// 27.35 SA1–SA7, KL4, ZO8, BN3, VG1, KA3, FA6, HB3, HB6, BO7 (0.9.12, fase F): de kern van de kap: de maten van een schaal, de
// plaats onder de kap, het linnen scharnier en de open hoek, de sluiting, het handvat, de fouten, de namen en het bouwplan.
import { describe, expect, it } from "vitest";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { regelsVan } from "../../../src/boxbuilder/kern/contract/vormen-regels";
import { verzamel } from "../../../src/boxbuilder/kern/cricut/verzamelen";
import { dekking, handleidingStappen, volgordeFouten } from "../../../src/boxbuilder/kern/handleiding";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { schuiven } from "../../../src/boxbuilder/kern/modulair/schuiven";
import { pasToe } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { dichteWandenVan, rompNamen } from "../../../src/boxbuilder/kern/modulair/rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { uitslagenPerVlak } from "../../../src/boxbuilder/kern/bekleding/uitslagen";
import { vouw, type Geplaatst } from "../../../src/boxbuilder/kern/bekleding/vouwreeks";
import { matPunt, omhulling } from "../../../src/boxbuilder/kern/ruimte";
import { vlakkenVan } from "../../../src/boxbuilder/kern/zicht";
import { standBij, standInFasen, standVan } from "../../../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { boorgaten, boorgatTelling } from "../../../src/boxbuilder/vormen/zwenk/boorgaten";
import { blokkeert, kantelGevallen, openFasen, pas, volgorde } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { baanInDoos } from "../../../src/boxbuilder/vormen/zwenk/onder-kap";
import { zetEronder } from "../../../src/boxbuilder/vormen/zwenk/eronder";
import { zwenkFouten } from "../../../src/boxbuilder/vormen/zwenk/fouten";
import { openHoek } from "../../../src/boxbuilder/vormen/zwenk/koppeling/scharnier";
import { rompNaamVan } from "../../../src/boxbuilder/vormen/zwenk/namen";
import { DOOS, rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";
import { opbouwVan, zonderRomp, type Knoop, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { splitpenBlokken } from "../../../src/boxbuilder/vormen/zwenk/regels";
import { kapFouten, naastHandvat } from "../../../src/boxbuilder/vormen/zwenk/schaal";
import { trapStellen } from "../../../src/boxbuilder/vormen/zwenk/trap-regels";
import { doos1, metMaten } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

const schaal = (rand: "voor" | "achter", hoek?: number): Knoop => ({ soort: "schaal", plaats: { rand }, koppeling: { soort: "scharnier", ...(hoek !== undefined ? { hoek } : {}) } });
const KAP = { r8: schaal("voor"), r9: schaal("achter") };
const met = (ob: Opbouw, maten = { Li: 300, Wi: 180, Hi: 60, hb: 40 }): Ontwerp => metMaten(maten, ob);
const anders = (wijzig: (ob: Opbouw) => void, o = doos1()): Ontwerp => { const c = structuredClone(o); wijzig(c.modulair!.zwenk!.opbouw!); return c; };
const O = doos1();
const R = berekenTemplate(O);
const O_VOL = vulBekleding(O);
const PLAN = R.modulair!.zwenk!;
const plaat = (code: string) => { const k = R.karton.find((x) => x.code === code)!; return [k.lengte, k.breedte, k.aantal]; };
/** Het ontwerp met andere binnenmaten van de doos (en een andere hoogte hb). */
const groter = (o: Ontwerp, maten: { Li?: number; Hi?: number; hb?: number }): Ontwerp => {
  const c = structuredClone(o);
  for (const k of ["Li", "Hi"] as const) if (maten[k] !== undefined) c.parameters[k]!.waarde = maten[k];
  if (maten.hb !== undefined) c.modulair!.zwenk!.hb = maten.hb;
  return c;
};
const metDikte = (o: Ontwerp, t: number): Ontwerp => ({ ...o, instellingen: { ...o.instellingen, t } });
const van = (o: Ontwerp, romp: string) => rompMaten(o).rompen.find((x) => x.naam === romp)!;
const codes = (o: Ontwerp) => zwenkFouten(o).map((f) => [f.code, f.romp]);

describe("SA1, SA2: de maten", () => {
  it("de binnenhoogte is de trap dicht + 2, naar boven op 0,5; de buitenmaat is die van de doos", () => {
    // drie bakjes van 30,2 = 90,6; + 2 = 92,6
    expect(PLAN.kap).toMatchObject({ binnen: 93, hoogte: 95, lengte: 264, breedte: 184, rand: 62.2, naad: 1 });
    expect(R.meldingen).toEqual([]);
  });
  it("H18.3: de lange wand dekt de kopse kanten, het dak ligt op de halve kopwanden", () => {
    expect([plaat("SZZK"), plaat("SDZK"), plaat("SDZKR"), plaat("SVZK")]).toEqual([[264, 95, 2], [264, 89.5, 1], [264, 89.5, 1], [89.5, 93, 4]]);
    const b = new Map(R.blokken.map((x) => [x.id, x]));
    expect([b.get("r4~SZ")!.min, b.get("r4~SZ")!.max]).toEqual([[-132, 62.2, 90], [132, 157.2, 92]]);
    expect([b.get("r4~SD")!.min, b.get("r4~SD")!.max]).toEqual([[-132, 155.2, 0.5], [132, 157.2, 90]]);
    // SA4: de naad c midden op het dak
    expect(b.get("r4~SD")!.min[2] - b.get("r5~SD")!.max[2]).toBeCloseTo(1, 9);
  });
  it("G6, 2.1: de binnenvellen zijn de vrije binnenkant van elke plaat, 2 kleiner rondom: het dak en de kopwanden ook", () => {
    const vrij = (id: string) => { const b = R.blokken.find((x) => x.id === id)!; return [0, 1, 2].map((i) => b.max[i]! - b.min[i]!).sort((p, q) => q - p); };
    const vellen = uitslagenPerVlak(O_VOL, R.bekleding, R.blokken).filter((v) => /^kap(Voor|Achter)\.binnen$/.test(v.vlak.id)).map((v) => v.opties[0]!.delen.map((d) => [d.uitslag!.breedte, d.uitslag!.hoogte].sort((p, q) => q - p)));
    // de lange wand 260 × 93, het dak 260 × 89,5, twee kopwanden 93 × 89,5
    for (const helft of vellen) expect(helft).toEqual([[256, 89], [256, 85.5], [89, 85.5], [89, 85.5]]);
    expect(vellen).toHaveLength(2);
    expect([vrij("r4~SV1")[0], vrij("r4~SV1")[1], vrij("r4~SD")[1]].map((x) => Math.round(x! * 10) / 10)).toEqual([93, 89.5, 89.5]);
  });
  it("H18.1, K8, BR1: de twee vellen van de kopwanden zijn elkaars spiegelbeeld: elk vel past met de lijmkant op zijn eigen kopwand, met de 10 aan de naad", () => {
    for (const [vlak, s] of [["kapVoor.buiten", "r4~"], ["kapAchter.buiten", "r5~"]] as const) {
      const delen = uitslagenPerVlak(O_VOL, R.bekleding, R.blokken).find((v) => v.vlak.id === vlak)!.opties[0]!.delen.filter((d) => d.uitslag!.naam.startsWith("halve wand"));
      expect(delen.map((d) => d.doel![0]).sort(), vlak).toEqual([`${s}SV1`, `${s}SV2`]);
      for (const d of delen) {
        const wand = R.blokken.find((b) => b.id === d.doel![0])!;
        const buiten = wand.id.endsWith("1") ? -1 : 1;
        const zijden = new Map([[wand.id, new Set(vlakkenVan(wand).filter((f) => f.normaal[0] * buiten > 0.99).map((f) => f.index))]]);
        /** De lijmkant van het paneel ligt op het karton; de smalle omslag (10) ligt aan de naad. */
        const mis = (g: Geplaatst[]): number => {
          const op = (q: { x: number; y: number }, hoog = 0) => matPunt(g[0]!.gevouwen, [q.x, hoog, q.y]);
          const p = g[0]!.paneel.punten;
          const m = { x: p.reduce((n, q) => n + q.x, 0) / p.length, y: p.reduce((n, q) => n + q.y, 0) / p.length };
          const [midden, lijm] = [op(m), op(m, -1)];
          return (lijm[0] - midden[0]) * buiten < 0 ? 0 : 10;
        };
        const g = vouw(d.uitslag!, [wand], zijden, "polygoon", 2, undefined, undefined, false, mis, true);
        expect(mis(g), d.doel![0]).toBe(0);
        const smal = g.find((y) => y.ouder && y.paneel.punten.every((q) => Math.min(Math.abs(q.x - y.scharnier!.van.x), 99) <= 10.01) && Math.abs(y.scharnier!.van.x - y.scharnier!.naar.x) < 0.01)!;
        expect(Math.abs(matPunt(g[0]!.gevouwen, [smal.scharnier!.van.x, 0, smal.scharnier!.van.y])[2]), d.doel![0]).toBeLessThan(1);
      }
    }
  });
  it("een brede strip die boven het bovenste bakje uitsteekt, telt mee; met niets op de rand is de kap ten minste 30 hoog", () => {
    const r = berekenTemplate(anders((ob) => { delete ob.knopen.r3; ob.armstellen!.a1!.breedte = 25; }, groter(O, { Li: 340 })));
    const top = (code: RegExp) => Math.max(...r.blokken.filter((b) => code.test(b.code)).map((b) => b.max[1]));
    expect(top(/^ZT$/)).toBeGreaterThan(top(/ZTB$/) + 1);
    expect(r.modulair!.zwenk!.kap!.binnen + 62.2 - top(/^ZT$/)).toBeGreaterThanOrEqual(2);
    expect(berekenTemplate(met({ knopen: KAP })).modulair!.zwenk!.kap!.binnen).toBe(30);
  });
  it("OB5: een vastgezette hoogte mag hoger zijn; te laag: `opbouwMaatKlein` met de kleinste", () => {
    const Hi = (h: number) => berekenTemplate(anders((ob) => void (ob.knopen.r4!.maten = { Hi: h })));
    expect(Hi(110).modulair!.zwenk!.kap!.binnen).toBe(110);
    expect(Hi(110).meldingen).toEqual([]);
    expect(Hi(80).modulair!.zwenk!.kap!.binnen).toBe(93);
    expect(Hi(80).meldingen.map((m) => [m.code, m.waarden])).toEqual([["zwenk-opbouwMaatKlein", { maat: "Hi", waarde: 80, min: 93 }]]);
  });
});

describe("ZO8: de inspringing onder de kap", () => {
  it("een trap: ts + de arm + de kop + 1; de strips liggen tegen de bakjes, binnen de wand van de doos", () => {
    // 2,4 + 4 + 0,4 + 1,5 + 1 = 9,3; H1.1: 180 − 2 × 9,3 = 161,4 wordt 161: er blijft 9,5 over aan elke kant
    expect(van(O, "r1").inspringing).toEqual({ lang: 9.5, kops: 3.4 });
    expect([van(O, "r1").Li, van(O, "r1").Wi]).toEqual([253, 161]);
    const kap = 90 - 0.2;
    for (const b of splitpenBlokken(R).filter((x) => x.id.includes("bak"))) expect(Math.max(b.max[2], -b.min[2])).toBeLessThanOrEqual(kap - 1 + 1e-9);
    const strip = omhulling(R.blokken.filter((x) => x.code === "ZT"));
    expect([-strip.min[2], strip.max[2]].map((x) => Math.round(x * 10) / 10)).toEqual([86.9, 86.9]);
    // de kop in de doos zit buiten op haar wand; de stopnok ligt in het vlak van de strip en vrij van de kopwand
    for (const b of splitpenBlokken(R).filter((x) => x.id.endsWith("doos"))) expect(Math.min(Math.abs(b.min[2]), Math.abs(b.max[2]))).toBeCloseTo(92.2, 6);
    const nok = omhulling(R.blokken.filter((b) => b.id.startsWith("arm.a1.nok.voor")));
    expect([nok.min[2], nok.max[2]].map((x) => Math.round(x * 10) / 10)).toEqual([83.6, 89.6]);
    expect(nok.min[0]).toBeGreaterThan(-130 + 0.2);
  });
  it("BO5: het been gaat ook door de ruimte naast de wand (een vulring): 15", () => {
    expect(trapStellen(O)[0]).toMatchObject({ spleet: 2.7, m: { splitpen: { nodig: 15, lengte: 15 }, perKant: 1.5 } });
    expect(R.hulpmiddelen!.filter((h) => h.code === "vulring")).toMatchObject([{ breedte: 15, lengte: 1, aantal: 4 }]);
    const kort = structuredClone(O);
    delete kort.modulair!.zwenk!.been;
    expect(berekenTemplate(kort).meldingen.map((m) => [m.code, m.waarden?.nodig])).toEqual([["zwenk-splitpenKort", 15]]);
  });
  it("zonder kap: geen inspringing", () => {
    const o = anders((ob) => { delete ob.knopen.r4; delete ob.knopen.r5; delete ob.kap; });
    expect(van(o, "r1").Wi).toBe(180);
    expect(trapStellen(o)[0]!.spleet).toBeUndefined();
    expect(berekenTemplate(o).modulair!.zwenk!.kap).toBeUndefined();
  });
});

describe("KL4, SA3: het scharnier", () => {
  it("de open hoek: tot de schaal op de tafel rust, met de voetjes en de romp eronder; ten hoogste 165", () => {
    expect(openHoek(95, 62.2)).toBeCloseTo((Math.acos(-62.2 / 95) * 180) / Math.PI, 9);
    expect(openHoek(40, 62)).toBe(165);
    const laagst = (o: Ontwerp) => { const r = berekenTemplate(o); return Math.min(...standVan(r, standInFasen(r, 1)).filter((b) => b.groep === "schaal").map((b) => b.min[1])); };
    expect(laagst(O)).toBeCloseTo(0, 3);
    const voetjes = { ...O, modulair: { ...O.modulair!, voetjes: { soort: "blokjes" as const } } };
    expect(laagst(voetjes)).toBeCloseTo(-6, 3);
    const onder = anders((ob) => { ob.onder = "r6"; ob.knopen.r6 = { plaats: { op: "heleRand" }, koppeling: { soort: "vast" }, maten: { Hi: 20 } }; });
    expect(laagst(onder)).toBeCloseTo(-22.2, 3);
  });
  it("VG1: een lade naar voren: in de ladekast eronder blijft de voorste schaal boven die kast (131 in plaats van 165), in de doos zelf gaat zij 90 open", () => {
    const hoeken = (o: Ontwerp) => berekenTemplate(o).modulair!.zwenk!.kap!.schalen.map((s) => Math.round(s.hoek));
    expect(hoeken(zetEronder(O, "ladekast"))).toEqual([131, 165]);
    const lade = pasToe(met({ knopen: KAP }), { soort: "lade", kant: "voor" }, "0.0.0") as Ontwerp;
    expect(hoeken(lade)).toEqual([90, 165]);
    expect(kb5Van(berekenTemplate(lade))).toEqual([]);
  });
  it("een eigen hoek: 90 tot en met 165; een hoek door de tafel stopt op de tafel", () => {
    const hoek = (h: number) => anders((ob) => void (ob.knopen.r4 = schaal("voor", h)));
    expect(berekenTemplate(hoek(100)).modulair!.zwenk!.kap!.schalen.map((s) => Math.round(s.hoek))).toEqual([100, 131]);
    expect(Math.round(berekenTemplate(hoek(160)).modulair!.zwenk!.kap!.schalen[0].hoek)).toBe(131);
    expect(codes(hoek(80))).toEqual([["kapHoek", "r4"]]);
  });
  it("H10, BB8: per schaal één strook linnen, buiten, 10 op elke plaat en 4 korter dan de wand", () => {
    const s = R.linnenScharnieren!.filter((x) => x.vlak === "scharnier");
    expect(s.map((x) => [x.platen, x.zijde, x.breedte, x.lengte, x.apart])).toEqual([[["r4~SZ", "B2"], "buiten", 20, 260, true], [["r5~SZ", "B1"], "buiten", 20, 260, true]]);
    for (const x of s) expect(x.stroken.map((b) => Math.round((b.max[1] - b.min[1]) * 10) / 10)).toEqual([10, 10]);
  });
  it("VG1: de kap is fase 1, de trap fase 2, het handvat en de inhoud daarna", () => {
    expect(openFasen(R).map((f) => [f.fase, f.soort, f.ids])).toEqual([[1, "kap", ["r4.kap", "r5.kap"]], [2, "zwenk", ["r1.arm.voor1"]], [3, "inhoud", ["r5.handvat"]]]);
    expect(volgorde(R)).toEqual([]);
    const fout = { ...R, scharnieren: R.scharnieren!.map((s) => (s.id === "r5.handvat" ? { ...s, fase: 1 } : s)) };
    expect(volgorde(fout).map((f) => f.waarden.deel)).toEqual(["r5.handvat"]);
    expect(schuiven(O, R).map((s) => s.romp?.sleutel)).toEqual(["box.romp.kapVoor", "box.romp.kapAchter", "box.opbouwb.trap"]);
  });
  it("VG1, BN3: de schuif Alles: de trap begint pas als de kap helemaal open is, en het handvat pas na de trap; terug andersom", () => {
    for (let i = 0; i <= 60; i++) {
      const s = standBij(R, i / 60).scharnieren!;
      const [kap, trap, greep] = [Math.min(s["r4.kap"]!, s["r5.kap"]!), s["r1.arm.voor1"]!, s["r5.handvat"]!];
      if (trap > 0) expect(kap, `${i}`).toBe(1);
      if (greep > 0) expect(trap, `${i}`).toBe(1);
    }
  });
  it("VG1, VG2: met de kap dicht blijft de trap staan: geen melding; een trap die vóór de kap opent: `opbouwVolgorde`; een kap die niet open kan, blokkeert de trap", () => {
    // met de kap dicht staat alles stil: de dichte stand is vrij
    expect([volgorde(R), blokkeert(R), blokkeert(R, true)]).toEqual([[], [], []]);
    const om = { ...R, scharnieren: R.scharnieren!.map((s) => (s.id.endsWith(".kap") ? { ...s, fase: 2 } : s.fase === 2 ? { ...s, fase: 1 } : s)) };
    expect(volgorde(om).map((f) => f.code)).toContain("opbouwVolgorde");
    const vast = { ...R, scharnieren: R.scharnieren!.map((s) => (s.id.endsWith(".kap") ? { ...s, hoek: 0 } : s)) };
    const codes = blokkeert(vast, true).map((f) => [f.code, f.waarden.a, f.waarden.b].sort());
    expect(codes.some((c) => c.some((x) => /ZK$/.test(String(x))) && c.some((x) => /^(ZT|.*ZT[ABC])$/.test(String(x))))).toBe(true);
  });
  it("KA3: open kantelen rekent met de kap open; haar twee helften houden elkaar langs Wi in evenwicht", () => {
    const g = kantelGevallen(O, R);
    expect(g.map((x) => `${x.geval} ${x.stand}`)).toEqual(["leeg dicht", "vol dicht", "leeg open", "vol open", "trap open"]);
    expect(g.find((x) => x.geval === "trap")!.buiten).toBeLessThan(0);
    // (alleen het handvat achter trekt leeg een paar mm)
    for (const x of g) expect(Math.abs(x.z)).toBeLessThan(3);
    expect(kantelGevallen(met({ knopen: KAP }), berekenTemplate(met({ knopen: KAP }))).filter((x) => x.stand === "open")).toHaveLength(2);
  });
});

describe("SA4, SA5, FA6: de sluiting en het handvat", () => {
  it("pen en lus: twee sluitingen over de naad, de pen aan het dak achter; of één", () => {
    expect(R.sluiting).toMatchObject({ penAan: "r5~SD", lusOp: "r4~SD", rand: 264 });
    expect(R.sluiting!.posities).toHaveLength(2);
    expect(berekenTemplate(anders((ob) => void (ob.kap = { aantal: 1 }))).sluiting!.posities).toEqual([132]);
  });
  it("M5: een lint om de dichte doos met de kap: 2 × 157,2 + 184 + 300, naar boven", () => {
    const r = berekenTemplate(anders((ob) => void (ob.kap = { sluiting: "lint", aantal: 2 })));
    expect(r.sluiting).toBeUndefined();
    expect(r.band).toEqual([{ code: "lint", lengte: 799, breedte: 10, aantal: 2 }]);
  });
  it("een magneet: `kapMagneet`; de kap wordt niet gebouwd, de trap wel", () => {
    const o = anders((ob) => void (ob.kap = { sluiting: "magneet" }));
    expect(codes(o)).toEqual([["kapMagneet", "r4"]]);
    const r = berekenTemplate(o);
    expect([r.modulair!.zwenk!.kap, r.modulair!.zwenk!.trappen!.length, r.meldingen.map((m) => m.code)]).toEqual([undefined, 1, ["zwenk-kapMagneet"]]);
  });
  it("de beugel: een U van 120 × 45 in 2 lagen, plat op het dak; zij klapt 90° omhoog en blijft boven het dak", () => {
    expect(plaat("ZH")).toEqual([120, 45, 2]);
    expect(R.karton.find((k) => k.code === "ZH")!.vorm).toHaveLength(8);
    const plat = omhulling(R.blokken.filter((b) => b.code === "ZH"));
    expect([plat.max[0] - plat.min[0], plat.max[2] - plat.min[2], plat.max[1] - plat.min[1]].map((x) => Math.round(x * 1e6) / 1e6)).toEqual([120, 45, 4]);
    const dicht = standInFasen(R, 0);
    const op = omhulling(standVan(R, { ...dicht, scharnieren: { ...dicht.scharnieren, "r5.handvat": 1 } }).filter((b) => b.code === "ZH"));
    expect(op.min[1]).toBeCloseTo(157.6, 6);
    expect(plat.max[2]).toBeCloseTo(-10.5, 6);
    expect(op.max[1]).toBeCloseTo(202.6, 6);
  });
  it("FA26: twee stroken linnen van 15 × 40: 20 op de onderkant van een been, door het dak (2), en 18 binnen op het karton, van de naad af", () => {
    expect(PLAN.kap!.handvat!.strook).toEqual({ breedte: 15, lengte: 40, aantal: 2, lijm: 20, binnen: 18 });
    expect(R.bekleding.find((v) => v.id === "scharnier.handvat")!.extra!.stroken).toEqual([{ code: "scharnier.handvat", breedte: 15, lengte: 40, aantal: 2 }]);
    expect(vulBekleding(O).bekleding!.find((b) => b.vlakken === "scharnier.handvat")!.papier).toBe("linnen");
    const s = R.linnenScharnieren!.filter((x) => x.vlak === "scharnier.handvat");
    expect(s.map((x) => [x.id, x.platen, x.draai, x.breedte, x.lengte])).toEqual([1, 2].map((i) => [`r5.handvat.linnen.${i}`, ["r5~beugel.1", "r5~SD"], "r5.handvat", 40, 15]));
    const maat = (b: { min: number[]; max: number[] }, i: number) => Math.round((b.max[i]! - b.min[i]!) * 10) / 10;
    const dak = R.blokken.find((b) => b.id === "r5~SD")!;
    for (const x of s) {
      const [been, door] = x.stroken;
      expect([maat(been, 0), maat(been, 2), maat(door, 0), maat(door, 2)]).toEqual([15, 20, 15, 18]);
      expect([been.volgt, door.volgt]).toEqual(["r5~beugel.1", "r5~SD"]);
      // op de onderkant van het been; de andere helft van de bovenkant tot onder het karton van het dak
      expect(been.max[1]).toBeCloseTo(R.blokken.find((b) => b.id === "r5~beugel.1")!.min[1], 9);
      expect(door.max[1]).toBeCloseTo(dak.max[1], 9);
      expect(door.min[1]).toBeCloseTo(dak.min[1] - 0.4, 9);
    }
    // omhoog gaat het linnen op het been mee en blijft het recht boven de snede
    const dicht = standInFasen(R, 0);
    const op = standVan(R, { ...dicht, scharnieren: { ...dicht.scharnieren, "r5.handvat": 1 } }, s.map((x) => x.stroken[0]));
    for (const b of op) expect(omhulling([b]).max[2]).toBeCloseTo(-10.5, 6);
  });
  it("FA26: twee sneden van 16 × 1 in het dak achter, 10 van de naad, recht onder de benen; als snijlijn in het snijbestand en op het vel", () => {
    const sneden = [{ x: 71.5, y: 10, l: 16, b: 1 }, { x: 176.5, y: 10, l: 16, b: 1 }];
    expect(R.karton.find((k) => k.code === "SDZKR")).toMatchObject({ aantal: 1, lengte: 264, breedte: 89.5, gaten: sneden });
    expect(R.karton.filter((k) => k.gaten?.length).map((k) => k.code)).toEqual(["SDZKR"]);
    expect(PLAN.kap!.handvat!.sneden).toEqual(sneden);
    // het midden van elke snede is het midden van een been
    expect(PLAN.kap!.handvat!.punten.map((p) => p[0] + 132)).toEqual(sneden.map((g) => g.x + 8));
    const deel = verzamel(vulBekleding(O), R).flatMap((g) => g.delen).filter((d) => d.sneden.length && d.id.startsWith("karton:"));
    expect(deel.map((d) => [d.code, d.sneden.length])).toEqual([["SDZKR", 8]]);
    // karton van 3: 17 binnen
    expect(berekenTemplate({ ...O, instellingen: { ...O.instellingen, t: 3 } }).modulair!.zwenk!.kap!.handvat!.strook).toMatchObject({ lengte: 40, binnen: 17 });
  });
  it("FA26: het lipje van een pen ligt naast de benen: de automatische plaats schuift naar buiten, of naar binnen als daar geen 30 tot het eind is", () => {
    expect(naastHandvat([58.08, 205.92], 132, 8)).toEqual([58.08, 205.92]);
    expect(naastHandvat([44, 156], 100, 8)).toEqual([33.5, 166.5]);
    expect(naastHandvat([33, 117], 75, 8)).toEqual([36.5, 113.5]);
    expect(naastHandvat([100], 100, 8)).toEqual([100]);
    const o = met({ knopen: KAP, kap: { handvat: true } }, { Li: 196, Wi: 180, Hi: 50, hb: 40 });
    const r = berekenTemplate(o);
    expect([r.sluiting!.posities, r.sluiting!.vastgezet, kb5Van(r)]).toEqual([[33.5, 166.5], false, []]);
    // een eigen plaats van de gebruiker blijft
    expect(berekenTemplate({ ...o, sluiting: { posities: [44, 156] } } as Ontwerp).sluiting!.posities).toEqual([44, 156]);
  });
  it("FA26, BO7: geen splitpennen en geen boorgaten in het dak of de beugel; alleen het dak achter is een eigen soort", () => {
    const g = boorgaten(R)!;
    expect([g.ZH, g.SDZK, g.SDZKR]).toEqual([undefined, undefined, undefined]);
    expect(boorgatTelling(R).perCode).toMatchObject({ B: 4 });
    expect([PLAN.splitpen.aantal, R.hulpmiddelen!.find((h) => h.code === "splitpenBeen")!.aantal]).toEqual([16, 16]);
    expect(splitpenBlokken(R)).toHaveLength(16);
    expect(Object.fromEntries(R.karton.filter((k) => /ZK/.test(k.code)).map((k) => [k.code, k.aantal]))).toEqual({ SZZK: 2, SDZK: 1, SDZKR: 1, SVZK: 4 });
  });
  it("een dak dat te klein is: `kapHandvat` met de kleinste maten; zonder handvat kan het wel, en zijn de schalen gelijk", () => {
    const klein = (kap: Opbouw["kap"]) => met({ knopen: KAP, ...(kap ? { kap } : {}) }, { Li: 100, Wi: 80, Hi: 50, hb: 40 });
    expect(kapFouten(klein({ handvat: true }))).toEqual([{ code: "kapHandvat", romp: "r9", waarden: { lengte: 116, breedte: 111 } }]);
    const r = berekenTemplate(klein(undefined));
    expect(r.meldingen).toEqual([]);
    expect(r.karton.filter((k) => /ZK/.test(k.code)).map((k) => [k.code, k.aantal])).toEqual([["SZZK", 2], ["SDZK", 2], ["SVZK", 4]]);
    const past = met({ knopen: KAP, kap: { handvat: true } }, { Li: 116, Wi: 111, Hi: 50, hb: 40 });
    expect([kapFouten(past), kb5Van(berekenTemplate(past))]).toEqual([[], []]);
  });
});

describe("SA1, SA6, 7.9: de fouten en de afleiding", () => {
  it("SA1: een halve kap, twee keer dezelfde rand: `kapHalf`; niet gebouwd", () => {
    const half = anders((ob) => void delete ob.knopen.r5);
    expect(codes(half)).toEqual([["kapHalf", "r4"]]);
    expect(berekenTemplate(half).modulair!.zwenk!.kap).toBeUndefined();
    expect(codes(anders((ob) => void (ob.knopen.r5 = schaal("voor"))))).toEqual([["kapHalf", "r4"]]);
  });
  it("KL4, SA6: een schaal op een zone, op een bakje, of een romp op een schaal: `opbouwPlaats`; een eigen lengte: `opbouwMaat`", () => {
    expect(codes(anders((ob) => void (ob.knopen.r5 = { ...schaal("achter"), plaats: { op: "midden" } })))).toEqual([["opbouwPlaats", "r5"]]);
    expect(codes(anders((ob) => void (ob.knopen.r5 = { ...schaal("achter"), ouder: "r1" })))).toContainEqual(["opbouwPlaats", "r5"]);
    expect(codes(anders((ob) => void (ob.knopen.r6 = { ouder: "r4", plaats: { op: "midden" }, koppeling: { soort: "vast" } })))).toEqual([["opbouwPlaats", "r6"]]);
    expect(codes(anders((ob) => void (ob.knopen.r4!.maten = { Li: 200 })))).toEqual([["opbouwMaat", "r4"]]);
  });
  it("KL4: een bak aan een scharnier (uit een bestand): `opbouwPlaats`; zij wordt niet stil een vaste bak", () => {
    for (const op of ["links", "midden", "heleRand"] as const) {
      const o = met({ knopen: { r1: { plaats: { op }, koppeling: { soort: "scharnier" } } } });
      expect(codes(o), op).toEqual([["opbouwPlaats", "r1"]]);
      expect(berekenTemplate(o).modulair!.zwenk!.anderen, op).toBeUndefined();
    }
  });
  it("HB2, SA1: staat er niets op de rand, of is dat geweigerd, dan houdt wat in de doos zit zijn stappen in de handleiding", () => {
    const halfKap = { r8: schaal("voor") };
    const teKort = metMaten({ Li: 150, Wi: 180, Hi: 60, hb: 30 }, { knopen: { r1: opbouwVan(O).knopen.r1!, r2: opbouwVan(O).knopen.r2! }, armstellen: { a1: { soort: "trap" } } });
    for (const [naam, kaal, melding] of [["leeg", met({ knopen: {} }), []], ["een halve kap", met({ knopen: halfKap }), ["zwenk-kapHalf"]], ["een trap die niet past", teKort, ["zwenk-zwenkArmWand", "zwenk-trapLengte"]]] as const) {
      const lade = pasToe(met({ knopen: {} }, { Li: naam.startsWith("een trap") ? 150 : 300, Wi: 180, Hi: 60, hb: 30 }), { soort: "lade", kant: "voor" }, "0.0.0") as Ontwerp;
      const o = vulBekleding({ ...kaal, modulair: { ...kaal.modulair!, ruimte: lade.modulair!.ruimte } });
      const r = berekenTemplate(o);
      expect(r.blokken.some((b) => b.code === "LB1"), naam).toBe(true);
      expect(r.meldingen.map((m) => m.code), naam).toEqual(melding);
      const stappen = handleidingStappen(o, r);
      expect([...dekking(o, r, stappen), ...volgordeFouten(o, r, stappen)], naam).toEqual([]);
      expect(invarianten(r), naam).toEqual([]);
    }
  });
  it("SA6: een schaal is geen romp met een ruimte; inhoud uit een bestand blijft bewaard en wordt gemeld", () => {
    expect(rompNamen(O)).toEqual([DOOS, "r1", "r2", "r3"]);
    const o = { ...O, modulair: { ...O.modulair!, rompen: { r4: { ruimte: { ...O.modulair!.ruimte, inhoud: { "0.0": [{ dek: { soort: "los" } }] } } } } } } as Ontwerp;
    expect(berekenTemplate(o).meldingen.map((m) => m.code)).toEqual(["romp-zonder-plaats"]);
  });
  it("7.9: onder een kap is elke wand dicht: een lade in een bakje heet `kapWand`; in de doos zelf blijft links vrij", () => {
    expect(dichteWandenVan(O, "r3")).toEqual(["voor", "achter", "links", "rechts"]);
    expect(dichteWandenVan(O, DOOS)).toEqual(["voor", "achter"]);
    const o = { ...O, modulair: { ...O.modulair!, rompen: Object.fromEntries(["r1", "r2", "r3"].map((n) => [n, { ruimte: { ...O.modulair!.ruimte, inhoud: { "0.0": [{ dek: { soort: "vast" }, module: { soort: "lade", kant: "links" } }] } } }])) } } as unknown as Ontwerp;
    expect([...new Set(zwenkFouten(o).map((f) => f.code))]).toContain("kapWand");
    expect(zwenkFouten(o).map((f) => f.code)).not.toContain("zwenkArmWand");
  });
  it("OB6: met de laatste schaal vervallen ook de sluiting en het handvat", () => {
    const een = zonderRomp(opbouwVan(O), "r4", DOOS);
    expect(een.kap).toEqual({ handvat: true });
    expect(zonderRomp(een, "r5", DOOS).kap).toBeUndefined();
  });
  it("GG2, FA3: de namen; elke fout heeft een reden, een remedie en een melding in beide talen", () => {
    expect([rompNaamVan(O, "r4")?.sleutel, rompNaamVan(O, "r5")?.sleutel]).toEqual(["box.romp.kapVoor", "box.romp.kapAchter"]);
    expect([(nl as Record<string, string>)["box.romp.kapVoor"], (nl as Record<string, string>)["box.romp.kapAchter"]]).toEqual(["Kap voor", "Kap achter"]);
    for (const t of [nl, en] as Record<string, string>[]) {
      for (const c of ["kapHalf", "kapMagneet", "kapHandvat", "kapHoek", "kapWand", "kapKetting", "kapBak", "kapTrap", "kapStrips"]) for (const k of [`weiger.${c}.reden`, `weiger.${c}.remedie`, `melding.zwenk-${c}`]) expect(t[k], k).toBeTruthy();
      for (const v of R.bekleding.filter((x) => /^kap/.test(x.id))) expect(t[`vlak.${v.id}`], v.id).toBeTruthy();
      for (const c of ["SZ", "SD", "SV", "ZH"]) expect(t[`deel.${c}`], c).toBeTruthy();
    }
  });
});

describe("FA25, FA27: wat onder een kap niet kan", () => {
  const ketting = (extra: Opbouw["knopen"] = {}, ouder?: string): Ontwerp => met({ knopen: { ...extra, r2: { ...(ouder ? { ouder } : {}), plaats: { op: "links" }, koppeling: { soort: "zwenk", armstel: "a1" } }, ...KAP }, armstellen: { a1: { soort: "ketting" } } });
  it("FA27: een ketting direct op de doos: `kapKetting`; de bak en haar armen staan er zoals zonder kap, de kap niet", () => {
    const o = ketting();
    expect(codes(o)).toEqual([["kapKetting", "r2"]]);
    const r = berekenTemplate(o);
    expect([r.modulair!.zwenk!.kap, r.modulair!.zwenk!.bakken.length, r.meldingen.map((m) => m.code)]).toEqual([undefined, 1, ["zwenk-kapKetting", "zwenk-opbouwKanteltEenKant"]]);
    expect(rompMaten(o).rompen.find((x) => x.naam === "r2")!.inspringing).toBeUndefined();
    expect(kb5Van(r)).toEqual([]);
  });
  it("FA32: een vaste of een losse bak op de doos, ook met een ketting erop: `kapBak`; de bak staat op de rand zoals zonder kap, de kap niet", () => {
    const vast = { plaats: { op: "heleRand" as const }, koppeling: { soort: "vast" as const } };
    for (const [o, romp] of [[met({ knopen: { r1: vast, ...KAP } }), "r1"], [met({ knopen: { r1: { plaats: { op: "midden" }, koppeling: { soort: "los" } }, ...KAP } }), "r1"], [ketting({ r1: vast }, "r1"), "r1"]] as const) {
      expect(codes(o)).toEqual([["kapBak", romp]]);
      const r = berekenTemplate(o);
      expect(r.modulair!.zwenk!.kap).toBeUndefined();
      expect(r.meldingen.map((m) => m.code)).toContain("zwenk-kapBak");
      // de bak is even breed als de doos en staat met haar wanden op die van de doos (KL1, ZO5)
      expect([van(o, romp).Wi, van(o, romp).inspringing]).toEqual([180, undefined]);
      expect(kb5Van(r) ?? []).toEqual([]);
    }
    // naast een trap: ook geweigerd
    expect(codes(anders((ob) => void (ob.knopen.r6 = vast))).map((c) => c[0])).toContain("kapBak");
  });
  const rij = (n: number, o = O): Ontwerp => ({ ...o, modulair: { ...o.modulair!, ruimte: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: Array.from({ length: n }, () => ({ aandeel: 1 })) }] }, inhoud: {} } } }) as unknown as Ontwerp;
  it("FA25: de baan van de strips in de doos: tot 101 van de linkerwand, 27 onder de rand, 8 van de lange wand", () => {
    // 60,5 + (15,2 + 7,7 ÷ cos 30°) ÷ tan 30° − 2,4 + 1; 2,7 + 4 + 0,4 + 1; 15,2 + √2 × 7,7 + 1
    const b = baanInDoos(O)!;
    expect([b.lengte, b.breed, b.diep].map((x) => Math.round(x * 10) / 10)).toEqual([100.8, 8.1, 27.1]);
    expect(baanInDoos(anders((ob) => { delete ob.knopen.r4; delete ob.knopen.r5; }))).toBeUndefined();
  });
  it("FA25: een schot in de baan (4 vakken: op 63) is geweigerd; 2 vakken (op 129) niet; zonder kap ook 4", () => {
    const fout = zwenkFouten(rij(4)).map((f) => [f.code, f.pad, f.waarden]);
    expect(fout).toEqual([["kapStrips", "", { x: 101 }]]);
    expect(kb5Van(berekenTemplate(rij(4)))!.every((b) => [b.a, b.b].includes("SK1"))).toBe(true);
    expect([codes(rij(2)), kb5Van(berekenTemplate(rij(2)))]).toEqual([[], []]);
    expect(codes(rij(4, anders((ob) => { delete ob.knopen.r4; delete ob.knopen.r5; delete ob.kap; })))).toEqual([]);
  });
  it("FA25: het gereedschap weigert een losse bak links in de doos met reden en remedie; rechts mag zij", () => {
    expect(pasToe(rij(2), { soort: "bak" }, "0.0.0")).toMatchObject({ reden: "weiger.kapStrips.reden", remedie: "weiger.kapStrips.remedie" });
    expect(zwenkFouten(pasToe(rij(2), { soort: "bak" }, "0.1.0") as Ontwerp)).toEqual([]);
  });
});

describe("FA24, FA25, AT7: de trap binnen in de doos onder een kap", () => {
  const nok = (o: Ontwerp, breedte: number, metNok = false, openHoek?: number): Ontwerp => anders((ob) => void (ob.armstellen!.a1 = { soort: "trap", breedte, ...(metNok ? {} : { nok: false as const }), ...(openHoek !== undefined ? { openHoek } : {}) }), o);
  const waarden = (o: Ontwerp, code: string) => zwenkFouten(o).find((f) => f.code === code)?.waarden;
  it("AT3, FA25: op de kleinste hoogte die `zwenkHoogte` noemt, raken de strips de bodem van de doos niet; zonder kap blijft de grens 27,2", () => {
    // 15,2 + 2,4 + 15 × √½ + 0,2 = 28,4, naar boven op 0,1: 28,5
    expect(waarden(groter(O, { Hi: 25 }), "zwenkHoogte")).toMatchObject({ deel: "doos", hoogte: 27.2, min: 28.5 });
    for (const [t, breedte] of [[2, 15], [2, 10], [3, 15], [3, 20]] as const) {
      const o = (Hi: number) => nok(metDikte(groter(O, { Hi, Li: 340 }), t), breedte, true);
      const min = Number(waarden(o(10), "zwenkHoogte")!.min);
      const Hi = Math.ceil((min - t - 0.2) * 2 - 1e-6) / 2;
      expect(codes(o(Hi)), `${t} ${breedte}`).toEqual([]);
      expect(kb5Van(berekenTemplate(o(Hi))), `${t} ${breedte}`).toEqual([]);
      expect(codes(o(Hi - 0.5)).map((c) => c[0]), `${t} ${breedte}`).toContain("zwenkHoogte");
    }
    const zonder = anders((ob) => { delete ob.knopen.r4; delete ob.knopen.r5; delete ob.kap; }, groter(O, { Hi: 25 }));
    expect([codes(zonder), kb5Van(berekenTemplate(zonder))]).toEqual([[], []]);
  });
  it("FA24, AK7: zonder stopnok blijft de strip vrij van de kopwand, ook een brede strip, een hoog bakje en een wijde open hoek", () => {
    for (const [naam, o] of [
      ["strip 18", nok(groter(O, { Li: 340 }), 18)], ["strip 25", nok(groter(O, { Li: 340 }), 25)],
      ["bakjes van 45", nok(groter(O, { Li: 400, hb: 45 }), 15)], ["bakjes van 60", nok(groter(O, { Li: 520, hb: 60 }), 15)],
      ["open hoek 110", nok(groter(O, { Li: 300 }), 15, false, 110)], ["open hoek 120", nok(groter(O, { Li: 300 }), 15, false, 120)],
    ] as const) {
      const r = berekenTemplate(o);
      expect(r.modulair!.zwenk!.trappen, naam).toHaveLength(1);
      expect(r.meldingen.map((m) => m.code).filter((c) => !/Kantelt/.test(c)), naam).toEqual([]);
      expect(kb5Van(r), naam).toEqual([]);
    }
    // de standaardstrip: 12 van de binnenkant van de kopwand, zoals FA24 zegt; zonder kap telt de kopwand niet
    expect(trapStellen(nok(O, 15))[0]!.m.inOuder[0]).toBe(14.5);
    expect(trapStellen(anders((ob) => { delete ob.knopen.r4; delete ob.knopen.r5; }, nok(O, 25)))[0]!.m.inOuder[0]).toBe(12);
  });
  it("AT7, AK7: op de kleinste lengte die `trapLengte` noemt, raakt een brede strip ook de kopwand van de kap rechts niet", () => {
    for (const [t, breedte, hb, metNok] of [[2, 15, 30, true], [3, 20, 26, false], [4, 25, 30, false], [3, 20, 40, true]] as const) {
      const o = (Li: number) => nok(metDikte(groter(O, { Li, hb }), t), breedte, metNok);
      const min = Number(waarden(o(180), "trapLengte")!.min);
      expect(codes(o(min)), `${t} ${breedte}`).toEqual([]);
      expect(kb5Van(berekenTemplate(o(min))), `${t} ${breedte}`).toEqual([]);
    }
  });
  it("ET5, ZN2: past de trap niet, dan verdwijnt de kap niet stil: de melding `kapTrap` naast die van de trap", () => {
    expect(berekenTemplate(groter(O, { Li: 230 })).modulair!.zwenk!.kap).toBeDefined();
    const r = berekenTemplate(groter(O, { Li: 225 }));
    expect([r.modulair!.zwenk!.kap, r.blokken.some((b) => b.groep === "schaal")]).toEqual([undefined, false]);
    expect(r.meldingen.map((m) => [m.code, m.rompen])).toEqual([["zwenk-trapLengte", ["r1"]], ["zwenk-kapTrap", ["r4"]]]);
    expect(kapFouten(groter(O, { Li: 225 }))).toEqual([{ code: "kapTrap", romp: "r4", waarden: {} }]);
    // zonder trap past de kap op dezelfde doos
    expect(berekenTemplate(anders((ob) => { for (const n of ["r1", "r2", "r3"]) delete ob.knopen[n]; }, groter(O, { Li: 225 }))).modulair!.zwenk!.kap).toBeDefined();
  });
  it("AT7, ET5: de kleinste trap die `trapLengte` noemt, past echt onder de kap: met die maten is er geen fout meer", () => {
    for (const [t, metNok, kleinst] of [[2, true, 142.5], [2, false, 131.5], [3, true, 142.5]] as const) {
      const kort = nok(metDikte(groter(O, { Li: 120 }), t), 15, metNok);
      const zonderHandvat = anders((ob) => void delete ob.kap, kort);
      const w = waarden(zonderHandvat, "trapLengte")!;
      expect(w.kleinst, `${t} ${metNok}`).toBe(kleinst);
      const past = anders((ob) => { delete ob.knopen.r3; ob.armstellen!.a1!.breedte = Number(w.breedte); }, groter(zonderHandvat, { Li: Number(w.kleinst), hb: Number(w.hb) }));
      expect(codes(past), `${t} ${metNok}`).toEqual([]);
      expect(kb5Van(berekenTemplate(past)), `${t} ${metNok}`).toEqual([]);
    }
    const los = anders((ob) => { delete ob.knopen.r4; delete ob.knopen.r5; delete ob.kap; }, groter(O, { Li: 120 }));
    expect(waarden(los, "trapLengte")!.kleinst).toBe(136.5);
  });
});

describe("HB3, HB6: het bouwplan; GG3: het bestand", () => {
  it("de kap als laatste: twee helften die al af zijn (het linnen op hun kale karton: kapstappen.ts), dan het handvat", () => {
    const b = regelsVan(R).bouwplan!(R, R.bekleding as never)!;
    expect(b.delen.filter((d) => d.soort === "schaal").map((d) => [d.id, d.naam])).toEqual([["r4", "box.romp.kapVoor"], ["r5", "box.romp.kapAchter"]]);
    expect(b.samen.map((s) => s.id).slice(-2)).toEqual(["kapScharnier", "handvatOpKap"]);
    // FA29: het handvat na het buitenpapier van de achterste helft, vóór haar sluiting en haar binnenpapier
    expect(b.samen.at(-1)).toEqual({ id: "handvatOpKap", delen: ["r5", "beugel"], verbinding: "lijm", vlak: "scharnier.handvat", fase: { r5: 3, beugel: 7 }, voor: { r5: 4 } });
    expect(b.samen.find((s) => s.id === "kapScharnier")).toMatchObject({ verbinding: "lijm", vlak: "scharnier", na: ["bakjesOpStrips.r3"], fase: { bak: 7, r4: 7, r5: 7 } });
    // elk blok in precies één onderdeel
    for (const x of R.blokken) expect(b.delen.filter((d) => d.bij(x)).length, x.id).toBe(1);
  });
  it("het bestand heen en terug; een onbekende sluiting wordt geweigerd", () => {
    for (const kap of [undefined, { handvat: true as const }, { sluiting: "lint" as const, aantal: 1 as const }, { sluiting: "magneet" as const }]) {
      const o = vulBekleding(anders((ob) => { if (kap) ob.kap = kap; else delete ob.kap; }));
      const terug = leesOntwerp(schrijfOntwerp(o));
      expect(terug.ok && terug.ontwerp).toEqual(o);
    }
    expect(leesOntwerp(schrijfOntwerp(anders((ob) => void (ob.kap = { sluiting: "klittenband" } as never)))).ok).toBe(false);
  });
  it("de pas van doos 1: geen fouten", () => {
    expect([pas(O), zwenkFouten(O)]).toEqual([[], []]);
  });
});
