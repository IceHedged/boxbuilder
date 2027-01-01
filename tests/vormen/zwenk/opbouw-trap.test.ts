// 27.35, besluiten: FA13, FA14, FA16, FA20.
// 27.35 AT1–AT8, BO2, BO5, BO7, BO8, HB5, HB7, KA3, FA4, FA5 (0.9.12, fase E): het armstel trap: de maten, de stand dicht
// en open, de stopnok, de weigeringen, de stuklijst, de boorgaten en de volgorde van het bouwen. De hele baan: zwaar.
import { describe, expect, it } from "vitest";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { matPunt, vormVan, type Blok3D, type Vec3 } from "../../../src/boxbuilder/kern/ruimte";
import { standVan } from "../../../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { boorgaten, boorgatenInBlokken, boorgatTelling } from "../../../src/boxbuilder/vormen/zwenk/boorgaten";
import { SAMEN_TRAP, splitpenVan } from "../../../src/boxbuilder/vormen/zwenk/boorstap";
import { BAKJES_OP_STRIPS, montages, NOK_OP_WAND, STRIPS_OP_ROMP } from "../../../src/boxbuilder/vormen/zwenk/bouwplan";
import { kantelGevallen, pas, splitpenKort, volgorde } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { trapMaten } from "../../../src/boxbuilder/vormen/zwenk/koppeling/trap";
import { moduleFouten } from "../../../src/boxbuilder/vormen/zwenk/modules";
import { metOpbouw, opbouwVan, type Armstel, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { splitpenBlokken, zwenkStand } from "../../../src/boxbuilder/vormen/zwenk/regels";
import { trapFouten, trapSplitpenKort, trapStellen } from "../../../src/boxbuilder/vormen/zwenk/trap-regels";
import { metMaten, proefstukTrap, VOORBEELDEN_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";
import { codeFouten, gatFouten } from "../../helpers/matrix-opbouw";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";

const P = proefstukTrap();
const R = berekenTemplate(P);
const PLAN = R.modulair!.zwenk!;
const TRAP = PLAN.trappen![0]!;
const INVOER = { ouder: 244.4, lengte: 244.4, h: 30.2, n: 3, openHoek: 100, t: 2, p: 0.2, lagen: 2, breedte: 15, splitpen: 3, gatSpel: 0, spreiden: 5, been: 12 };
const M = trapMaten(INVOER);
const met = (wijzig: (ob: Opbouw) => void, o: Ontwerp = P): Ontwerp => {
  const ob = structuredClone(opbouwVan(o)) as Opbouw;
  wijzig(ob);
  return metOpbouw(o, ob);
};
const armstel = (a: Partial<Armstel>) => met((ob) => void Object.assign(ob.armstellen!.a1!, a));
/** Een trap van n bakjes op een doos van Li lang. */
const trap = (n: number, Li = 240, hb = 30, Hi = 50): Ontwerp =>
  metMaten({ Li, Wi: 120, Hi, hb }, { knopen: Object.fromEntries(Array.from({ length: n }, (_, i) => [`r${i + 1}`, { plaats: { op: "heleRand" as const }, koppeling: { soort: "zwenk" as const, armstel: "a1" } }])), armstellen: { a1: { soort: "trap" } } });
const hoekpunten = (b: Blok3D): Vec3[] => {
  const v = vormVan(b);
  return [v.min[0], v.max[0]].flatMap((x) => [v.min[1], v.max[1]].map((y) => matPunt(v.matrix, [x, y, v.min[2]])));
};
const bodem = (blokken: Blok3D[], romp: string) => blokken.find((b) => b.id === `${romp}~A`)!;
const OPEN = standVan(R, zwenkStand(R, "open"));

describe("AT2–AT7: de maten van het proefstuk (zonder ontwerp)", () => {
  it("AT2, FA4: d = 30,2 ÷ sin 30° = 60,4; per bakje 52,31 langs de wand; het eerste draaipunt 15,2 onder de rand", () => {
    expect(M.d).toBeCloseTo(60.4, 6);
    expect(M.d * Math.sin(M.alfa)).toBeCloseTo(30.2, 6);
    expect(M.sprong).toBeCloseTo(52.3079, 3);
    expect(M.diep).toBeCloseTo(15.2, 6);
  });
  it("AT5: e × sin(30°) ≥ 15 + 1: 32; open staan de strips nog verder uit elkaar", () => {
    expect(M.e).toBe(32);
    expect(M.e * Math.sin(M.alfa)).toBeGreaterThanOrEqual(16 - 1e-9);
    expect(trapMaten({ ...INVOER, breedte: 12.3 }).e).toBe(27);
  });
  it("AT6, BO2, BO5: de strip is 3 × 60,4 + 15 = 196,2 lang, 2 lagen; 16 splitpennen van 3 met een been van 12", () => {
    expect(M.strip).toEqual({ lengte: 196.2, breedte: 15, lagen: 2, dikte: 4 });
    expect(M.splitpen).toEqual({ doorsnee: 3, gat: 3, lengte: 12, aantal: 16, nodig: 12 });
  });
  it("AT7: het laatste draaipunt (26 + 32 + 156,9) blijft 12 van het eind: de kleinste beklede lengte is 226,9", () => {
    expect(M.inOuder).toEqual([26, 58]);
    expect(M.past).toBe(true);
    expect(M.kleinsteOuder).toBeCloseTo(226.924, 2);
    expect(trapMaten({ ...INVOER, ouder: 226.9, lengte: 226.9 }).past).toBe(false);
    expect(trapMaten({ ...INVOER, ouder: 227, lengte: 227 }).past).toBe(true);
    // een korter bakje staat in het midden: aan elke kant gaat de helft eraf
    expect(trapMaten({ ...INVOER, lengte: M.kleinsteBakje + 0.01 }).past).toBe(true);
    expect(trapMaten({ ...INVOER, lengte: M.kleinsteBakje - 0.01 }).past).toBe(false);
  });
  it("AT4: de nok laat de hoek van de strip vrij over de hele draai, voor elke breedte en open hoek; past dat niet: nokPast is fout", () => {
    for (const breedte of [10, 15, 20, 25]) for (const openHoek of [90, 95, 100, 110, 120]) {
      const m = trapMaten({ ...INVOER, breedte, openHoek });
      if (!m.nokPast) {
        expect(m.nok.hoogte).toBeLessThan(5);
        continue;
      }
      // de hoek bij het eind van de strip, met het papier eromheen; de nok beklede: van `onder` tot de rand, links van −afstand
      const onder = m.diep - m.nok.hoogte - 0.4;
      const straal = Math.SQRT2 * (breedte / 2) + 0.2;
      for (let g = 30; g <= openHoek; g += 0.25) {
        const hoek = ((g + 135) * Math.PI) / 180;
        const [x, y] = [straal * Math.cos(hoek), straal * Math.sin(hoek)];
        expect(x < -m.nok.afstand - 1e-9 && y > onder + 1e-9, `${breedte} ${openHoek} ${g}`).toBe(false);
      }
    }
    // een nok van 15 hoog zou de hoek raken (10,8 tegen 10,5): het proefstuk heeft er een van 10,5 (12, met 1,5 speling)
    expect(M.nok).toMatchObject({ breedte: 15, hoogte: 10.5, lagen: 3 });
    expect(M.nok.afstand).toBeCloseTo(10.4990, 3);
  });
});

describe("AT1–AT6: het proefstuk gebouwd", () => {
  it("27.35 zones: 3 gelijke bakjes van 240 × 120 × 28, elk een eigen soort (haar gaten zitten op een andere plaats, BO8), dicht recht boven elkaar, op de rand van de doos", () => {
    const [doos, ...bakjes] = rompMaten(P).rompen;
    expect(rompMaten(P).fouten).toEqual([]);
    expect(bakjes.map((b) => [b.naam, b.Li, b.Wi, b.Hi, b.x])).toEqual(["r1", "r2", "r3"].map((n) => [n, 240, 120, 28, 0]));
    bakjes.forEach((b, i) => expect(b.y).toBeCloseTo(doos!.bak.bekleed.hoogte + i * 30.2, 6));
    expect(PLAN.soorten.map((s) => s.rompen)).toEqual([["bak"], ["r1"], ["r2"], ["r3"]]);
    expect(PLAN.bakken.map((b) => [b.romp, b.armen.length, b.trap?.nr, b.maten?.ouder])).toEqual([["r1", 0, 1, "bak"], ["r2", 0, 2, "bak"], ["r3", 0, 3, "bak"]]);
    expect(PLAN.kleinsteLengte).toBe(223);
  });
  it("AT2, AT3: elk draaipunt van een bakje ligt 15 boven haar beklede onderkant, en d van het vorige", () => {
    for (const s of TRAP.strips) {
      expect(s.punten).toHaveLength(4);
      s.punten.slice(1).forEach((q, i) => {
        expect(q[1] - rompMaten(P).rompen[i + 1]!.y).toBeCloseTo(15, 6);
        expect(Math.hypot(q[0] - s.punten[i]![0], q[1] - s.punten[i]![1])).toBeCloseTo(60.4, 6);
      });
    }
  });
  it("AT4: open gaat bakje i precies i × (62,80 naar links; 29,28 omhoog), recht; tussen twee bakjes d × sin(100°) = 59,48", () => {
    for (const [i, n] of ["r1", "r2", "r3"].entries()) {
      const [a, b] = [bodem(R.blokken, n), bodem(OPEN, n)];
      expect(b.min[0] - a.min[0]).toBeCloseTo(-(i + 1) * 62.7963, 3);
      expect(b.min[1] - a.min[1]).toBeCloseTo((i + 1) * 29.2824, 3);
      expect(b.max[1] - b.min[1]).toBeCloseTo(2, 5);
    }
    expect(bodem(OPEN, "r2").min[1] - bodem(OPEN, "r1").min[1]).toBeCloseTo(60.4 * Math.sin((100 * Math.PI) / 180), 4);
  });
  it("AT4: de nok: 3 lagen op de voor- en de achterwand, de bovenkant gelijk met de rand, op de wand; open raakt de strip haar precies", () => {
    expect(TRAP.nokken.map((x) => [x.wand, x.blokken.length])).toEqual([["voor", 3], ["achter", 3]]);
    for (const [k, naam] of [[0, "voor1"], [1, "achter1"]] as const) {
      const nok = R.blokken.find((b) => b.id === TRAP.nokken[k]!.blokken[0])!;
      expect(nok.max[1] + 0.2).toBeCloseTo(52.2, 6);
      expect(nok.min[0] - 0.2).toBeGreaterThanOrEqual(-122.2 - 1e-9);
      expect(nok.max[0] - nok.min[0]).toBeCloseTo(15, 6);
      // de afstand van de (beklede) bovenhoek van de nok tot de as van de strip is de halve beklede breedte
      const strip = TRAP.strips.find((s) => s.naam === naam)!;
      const beta = (TRAP.beta * Math.PI) / 180;
      const d: [number, number] = [nok.max[0] + 0.2 - strip.punten[0]![0], nok.max[1] + 0.2 - strip.punten[0]![1]];
      expect(Math.abs(d[0] * Math.sin(beta) - d[1] * Math.cos(beta))).toBeCloseTo(7.7, 4);
      // dicht ligt de strip naar de andere kant: geen hoek van het karton voorbij de nok
      const dicht = R.blokken.find((b) => b.id === strip.blokken[0])!;
      expect(Math.min(...hoekpunten(dicht).map((q) => q[0]))).toBeGreaterThan(nok.max[0]);
    }
  });
  it("AT5, AT6: de stuklijst: de strip (ZT) 8 ×, de nok (ZN) 6 ×, de bakjes met ZTA, ZTB en ZTC erachter; de splitpennen en hun koppen", () => {
    expect(R.karton.map((k) => [k.code, k.lengte, k.breedte, k.aantal])).toEqual([["A", 240, 120, 1], ["B", 244, 52, 2], ["C", 120, 52, 2], ...["ZTA", "ZTB", "ZTC"].flatMap((z) => [[`A${z}`, 240, 120, 1], [`B${z}`, 244, 30, 2], [`C${z}`, 120, 30, 2]]), ["ZT", 196, 15, 8], ["ZN", 15, 10.5, 6]]);
    expect(R.hulpmiddelen!.find((h) => h.code === "splitpenBeen")).toMatchObject({ lengte: 12, breedte: 3, aantal: 16 });
    expect(splitpenBlokken(R)).toHaveLength(16);
    // ZN3: per kant het meeste van de strip met haar koppen (4,4 + 1,5) en de nok (6,4)
    expect(R.buitenmaat.breedte).toBeCloseTo(124 + 2 * 6.4, 6);
    expect(R.bekleding.filter((v) => v.id.startsWith("arm.")).map((v) => v.id)).toEqual(["arm.strip", "arm.nok"]);
  });
  it("BO7, BO8: elk draaipunt heeft één gat in elk deel: 4 per laag van een strip, 4 in de doos, 4 per bakje", () => {
    expect(boorgatTelling(R)).toEqual({ perCode: { B: 4, BZTA: 4, BZTB: 4, BZTC: 4, ZT: 32 }, totaal: 48 });
    const g = boorgaten(R)!;
    expect(g.ZT!.map((q) => [q.x, q.y, q.d])).toEqual([[7.5, 7.5, 3], [67.9, 7.5, 3], [128.3, 7.5, 3], [188.7, 7.5, 3]]);
    expect(g.B!.map((q) => q.x)).toEqual([25.8, 57.8]);
    // BO8: per code één lijst: bakje i heeft haar gaten i × 52,31 verder dan de doos
    for (const [i, z] of ["ZTA", "ZTB", "ZTC"].entries()) g[`B${z}`]!.map((q) => q.x).sort((a, b) => a - b).forEach((x, j) => expect(Math.min(Math.abs(x - (25.8 + 32 * j + (i + 1) * TRAP.sprong)), Math.abs(244 - x - (25.8 + 32 * (1 - j) + (i + 1) * TRAP.sprong)))).toBeLessThan(0.001));
    expect([gatFouten(R), codeFouten(R)]).toEqual([[], []]);
    // het gat op de strip ligt in 3D op het draaipunt
    for (const q of boorgatenInBlokken(R).filter((x) => x.code === "ZT")) {
      const v = vormVan(R.blokken.find((b) => b.id === q.blok)!);
      const p = matPunt(v.matrix, [v.min[0] + q.x, v.min[1] + q.y, v.min[2]]);
      expect(Math.hypot(p[0] - q.punt[0], p[1] - q.punt[1])).toBeLessThan(0.01);
    }
  });
  it("VG1: de hele trap opent in één fase; KA3: alleen de trap vol en open is een eigen geval", () => {
    expect(volgorde(R)).toEqual([]);
    const geval = kantelGevallen(P, R).find((g) => g.geval === "trap")!;
    expect(geval.x).toBeCloseTo(-118.02, 1);
    // het proefstuk ligt dan 5,8 voorbij de marge van 10 (niet voorbij de rand): de melding, geen weigering
    expect(R.meldingen).toEqual([{ code: "zwenk-opbouwKanteltTrapLengteLagen", waarden: { buiten: 5.8, marge: 10, lengte: 260, lagen: 2 } }]);
    expect(berekenTemplate(trap(2)).meldingen).toEqual([]);
  });
  it("HB5, HB7: eerst de stopnok, dan de strips, dan elk bakje; de handleiding rekent alle stappen", () => {
    const { samen, montage } = montages(PLAN, () => "arm");
    expect(samen.map((s) => [s.id, s.delen, s.verbinding, s.na])).toEqual([[NOK_OP_WAND, ["bak", "nok"], "lijm", undefined], [STRIPS_OP_ROMP, ["bak", "arm.strip"], "splitpen", [NOK_OP_WAND]], [`${BAKJES_OP_STRIPS}.r1`, ["bak", "arm.strip", "r1"], "splitpen", [STRIPS_OP_ROMP]], [`${BAKJES_OP_STRIPS}.r2`, ["bak", "arm.strip", "r1", "r2"], "splitpen", [`${BAKJES_OP_STRIPS}.r1`]], [`${BAKJES_OP_STRIPS}.r3`, ["bak", "arm.strip", "r1", "r2", "r3"], "splitpen", [`${BAKJES_OP_STRIPS}.r2`]]]);
    expect(SAMEN_TRAP).toEqual({ nok: NOK_OP_WAND, strips: STRIPS_OP_ROMP, bakjes: BAKJES_OP_STRIPS });
    expect([montage.get("bak"), montage.get("r1"), montage.get("r3")]).toEqual([STRIPS_OP_ROMP, `${BAKJES_OP_STRIPS}.r1`, `${BAKJES_OP_STRIPS}.r3`]);
    expect([STRIPS_OP_ROMP, `${BAKJES_OP_STRIPS}.r1`].map((s) => (splitpenVan(R, s) as { inStap?: number }).inStap)).toEqual([4, 4]);
    const ids = handleidingStappen(P, R).map((s) => s.id);
    const volg = ["arm.strip.lagen", "boren", `samen.${NOK_OP_WAND}`, `samen.${STRIPS_OP_ROMP}`, `samen.${BAKJES_OP_STRIPS}.r1`, `samen.${BAKJES_OP_STRIPS}.r3`, "klaar"].map((x) => ids.indexOf(x));
    expect(volg.every((x, i) => x >= 0 && (i === 0 || x > volg[i - 1]!))).toBe(true);
  });
  it("AT8: het proefstuk staat in de lijst van de voorbeelden", () => {
    expect(VOORBEELDEN_OPBOUW.some((v) => v.ontwerp === proefstukTrap)).toBe(true);
  });
});

describe("AT1, AT3, AT4, AT7, AK7: wat niet mag, met reden en remedie; de trap wordt dan niet gebouwd", () => {
  const code = (o: Ontwerp) => pas(o).map((f) => [f.code, f.romp, f.waarden]);
  const nietGebouwd = (o: Ontwerp) => expect([berekenTemplate(o).modulair!.zwenk!.bakken, berekenTemplate(o).modulair!.zwenk!.trappen]).toEqual([[], undefined]);
  it("AT1: 2, 3 en 4 bakjes mogen; 1 en 5 niet (`trapAantal`)", () => {
    for (const n of [2, 3, 4]) expect(pas(trap(n, 320)), String(n)).toEqual([]);
    for (const n of [1, 5]) {
      const o = trap(n, 400);
      expect(code(o)).toEqual([["trapAantal", "r1", { aantal: n, min: 2, max: 4 }]]);
      nietGebouwd(o);
    }
  });
  it("AT1: bakjes met een andere hoogte of een andere inhoud: `trapGelijk`", () => {
    const o = met((ob) => void (ob.knopen.r2!.maten = { Hi: 30 }));
    expect(code(o)).toEqual([["trapGelijk", "r1", {}]]);
    nietGebouwd(o);
    const inhoud: Ontwerp = { ...P, modulair: { ...P.modulair!, rompen: { r2: { ruimte: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] }, inhoud: {} } } } } };
    expect(code(inhoud)).toEqual([["trapGelijk", "r1", {}]]);
  });
  it("AT7, FA5: 200 lang is te kort: `trapLengte` met 223; 223 past", () => {
    const o = trap(3, 200);
    expect(code(o)).toEqual([["trapLengte", "r1", { lengte: 200, min: 223, kleinst: 136.5, hb: 24, breedte: 10 }]]);
    nietGebouwd(o);
    expect(pas(trap(3, 222.5)).map((f) => f.code)).toEqual(["trapLengte"]);
    expect(pas(trap(3, 223))).toEqual([]);
  });
  it("AT7, OB5: bakjes die te kort zijn vastgezet: `opbouwMaatKlein` met de kleinste Li die past", () => {
    const kort = (Li: number) => met((ob) => { for (const k of Object.values(ob.knopen)) k.maten = { Li }; });
    const [fout] = pas(kort(180));
    expect(fout!.code).toBe("opbouwMaatKlein");
    const min = fout!.waarden.min as number;
    expect([pas(kort(min)), pas(kort(min - 0.5)).length]).toEqual([[], 1]);
  });
  it("AT3, ZN2: 12 om elk draaipunt: een te laag bakje en een te lage doos", () => {
    expect(code(trap(3, 240, 23.5))).toEqual([["zwenkHoogte", "r1", { deel: "bak", hoogte: 23.5, min: 24 }]]);
    expect(pas(trap(3, 240, 24))).toEqual([]);
    expect(pas(trap(2, 300, 60, 50)).map((f) => [f.code, f.waarden.deel])).toEqual([["zwenkHoogte", "doos"]]);
  });
  it("AT4, AK7: de open hoek 90 tot en met 120, de lagen, de breedte en de splitpen in hun kader", () => {
    for (const openHoek of [90, 120]) expect(pas(armstel({ openHoek })), String(openHoek)).toEqual([]);
    for (const openHoek of [80, 130]) expect(code(armstel({ openHoek }))).toEqual([["trapHoek", "r1", { hoek: openHoek, min: 90, max: 120 }]]);
    expect(pas(armstel({ lagen: 5 })).map((f) => [f.code, f.waarden.maat])).toEqual([["opbouwArmstelMaat", "lagen"]]);
    expect(pas(armstel({ breedte: 30 })).map((f) => [f.code, f.waarden.maat])).toEqual([["opbouwArmstelMaat", "breedte"]]);
    expect(pas(armstel({ splitpen: 9 })).map((f) => f.code)).toEqual(["zwenkSplitpen"]);
  });
  it("een trap buiten de hele rand of op een zwenkbak: `opbouwTrap`; onder een halve kap: alleen de fout van de kap (ZO8, SA1)", () => {
    expect(pas(met((ob) => void (ob.knopen = { r1: { ...ob.knopen.r1!, plaats: { op: "midden" } } }))).map((f) => f.code)).toEqual(["opbouwTrap"]);
    expect(pas(met((ob) => void (ob.knopen.r9 = { soort: "schaal", plaats: { rand: "voor" }, koppeling: { soort: "scharnier" } }))).map((f) => f.code)).toEqual([]);
  });
  it("BO5: 4 lagen vragen een langer been: de melding `splitpenKort`, geen weigering", () => {
    expect(trapSplitpenKort(P)).toEqual([]);
    const o = armstel({ lagen: 4 });
    expect(trapSplitpenKort(o)).toEqual([{ code: "splitpenKort", romp: "r1", waarden: { been: 12, nodig: 16, lagen: 4 } }]);
    expect([splitpenKort(o), pas(o)]).toEqual([[], []]);
    expect(berekenTemplate(o).meldingen.map((m) => m.code)).toContain("zwenk-splitpenKort");
  });
  it("MO2: een klep in de doos of in een bakje met een bakje erboven kan niet open: `klepOnderRomp`", () => {
    const KLEP = { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: { "0.0": [{ dek: { soort: "klep" } }] } } as never;
    expect(moduleFouten({ ...P, modulair: { ...P.modulair!, ruimte: KLEP } }).map((f) => [f.code, f.pad])).toEqual([["klepOnderRomp", "0.0.0"]]);
    expect(moduleFouten({ ...P, modulair: { ...P.modulair!, rompen: { r1: { ruimte: KLEP }, r2: { ruimte: KLEP }, r3: { ruimte: KLEP } } } }).map((f) => f.pad)).toEqual(["r1~0.0.0", "r2~0.0.0"]);
  });
  it("ET5: elke weigering en elke melding in beide talen", () => {
    for (const t of [nl, en] as Record<string, string>[]) for (const c of ["trapAantal", "trapGelijk", "trapHoek", "trapLengte"]) for (const k of [`weiger.${c}.reden`, `weiger.${c}.remedie`, `melding.zwenk-${c}`]) expect(t[k], k).toBeTruthy();
    for (const t of [nl, en] as Record<string, string>[]) expect(t["melding.zwenk-opbouwKanteltTrap"]).toBeTruthy();
  });
  it("de standaard en een ketting hebben geen trap", () => {
    for (const v of VOORBEELDEN_OPBOUW.filter((x) => x.id !== "proefstuk" && x.id !== "doos1")) expect([trapStellen(v.ontwerp()), trapFouten(v.ontwerp()), berekenTemplate(v.ontwerp()).modulair!.zwenk!.trappen]).toEqual([[], [], undefined]);
  });
});
