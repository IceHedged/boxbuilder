// 27.35, besluiten: FA24, FA28.
// 27.35 FA24, AT3, AT4, AT7 (0.9.12, fase E, na STOP 2): de stopnok van een trap aan of uit, en een kleine trap: de maten, wat er niet
// gebouwd wordt, de zinnen van de handleiding, het veld in het bestand, het gereedschap, en de kleinste maten in elke weigering.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../../../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../../../src/boxbuilder/kern/instructie/stappen";
import { isWeigering, pasToe, type Gereedschap } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { teksten } from "../../../src/boxbuilder/pdf/handleiding";
import { tekstVan } from "../../../src/boxbuilder/teken/handleiding";
import { kopUitleg } from "../../../src/boxbuilder/teken/stapblad";
import { boorgatTelling } from "../../../src/boxbuilder/vormen/zwenk/boorgaten";
import { BAKJES_OP_STRIPS, montages, NOK_OP_WAND, STRIPS_OP_ROMP } from "../../../src/boxbuilder/vormen/zwenk/bouwplan";
import { pas } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { trapMaten } from "../../../src/boxbuilder/vormen/zwenk/koppeling/trap";
import { metOpbouw, opbouwVan, type Armstel } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { metNok, trapNok } from "../../../src/boxbuilder/vormen/zwenk/opbouw-lagen";
import { metArmstel, metMaat } from "../../../src/boxbuilder/vormen/zwenk/opbouw-romp";
import { bakkenPassen } from "../../../src/boxbuilder/vormen/zwenk/regels";
import { trapKleinst, trapKleinsteLengte, trapStellen, trapUitleg } from "../../../src/boxbuilder/vormen/zwenk/trap-regels";
import { doos6, metMaten, proefstukTrap } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";

const trap = (n: number, m: { Li: number; Wi?: number; Hi?: number; hb?: number }, a: Partial<Armstel> = {}): Ontwerp =>
  metMaten({ Wi: 120, Hi: 50, hb: 30, ...m }, { knopen: Object.fromEntries(Array.from({ length: n }, (_, i) => [`r${i + 1}`, { plaats: { op: "heleRand" as const }, koppeling: { soort: "zwenk" as const, armstel: "a1" } }])), armstellen: { a1: { soort: "trap", ...a } } });
const zonder = (o: Ontwerp): Ontwerp => metOpbouw(o, metNok(o, "r1", false));
const prikken = (o: Ontwerp): Ontwerp => { const uit = structuredClone(o); delete uit.modulair!.zwenk!.gaten; return uit; };
const UIT = zonder(proefstukTrap());
const R = berekenTemplate(UIT);
const MET = berekenTemplate(proefstukTrap());
const INVOER = { ouder: 244.4, lengte: 244.4, h: 30.2, n: 3, openHoek: 100, t: 2, p: 0.2, lagen: 2, breedte: 15, splitpen: 3, gatSpel: 0, spreiden: 5, been: 12 };

describe("FA24: de maten zonder stopnok", () => {
  it("het eerste draaipunt op 12 van de kopwand: 14 korter dan met de nok; de rest blijft gelijk", () => {
    const [met, uit] = [trapMaten(INVOER), trapMaten({ ...INVOER, nok: false })];
    expect([met.inOuder, uit.inOuder]).toEqual([[26, 58], [12, 44]]);
    expect(met.kleinsteOuder - uit.kleinsteOuder).toBeCloseTo(14, 6);
    expect(uit.nok).toEqual({ afstand: 0, breedte: 0, hoogte: 0, lagen: 0 });
    for (const k of ["alfa", "beta", "d", "sprong", "diep", "e", "opzij", "omhoog", "strip", "splitpen"] as const) expect(uit[k], k).toEqual(met[k]);
    // de strip met haar koppen: 4,4 + 1,5; de nok was 6,4
    expect([met.perKant, uit.perKant].map((x) => Math.round(x * 10) / 10)).toEqual([6.4, 5.9]);
  });
  it("AT7: de kleinste Li van de doos is 209 in plaats van 223", () => {
    expect(pas(trap(3, { Li: 209 }, { nok: false }))).toEqual([]);
    expect(pas(trap(3, { Li: 209 })).map((f) => f.code)).toEqual(["trapLengte"]);
    expect(pas(trap(3, { Li: 208.5 }, { nok: false })).map((f) => [f.code, f.waarden.min])).toEqual([["trapLengte", 209]]);
  });
  it("AT4: alleen de open hoek telt (`trapOpenHoek`): een brede strip waar geen nok bij past, mag", () => {
    for (const openHoek of [90, 120]) expect(pas(trap(3, { Li: 260 }, { nok: false, openHoek }))).toEqual([]);
    expect(pas(trap(3, { Li: 260 }, { nok: false, openHoek: 130 })).map((f) => [f.code, f.waarden])).toEqual([["trapOpenHoek", { hoek: 130, min: 90, max: 120 }]]);
    const breed = { Li: 300, hb: 27 };
    expect(pas(trap(2, breed, { breedte: 25 })).map((f) => f.code)).toEqual(["trapHoek"]);
    expect(pas(trap(2, breed, { breedte: 25, nok: false }))).toEqual([]);
  });
});

describe("FA24: het proefstuk zonder stopnok, gebouwd", () => {
  it("geen nok in het karton, de bekleding, 3D en het plan; geen knijpers; de gaten en de splitpennen blijven", () => {
    expect(R.karton.some((k) => k.code.startsWith("ZN"))).toBe(false);
    expect(R.karton.find((k) => k.code === "ZT")).toMatchObject({ aantal: 8 });
    expect(R.blokken.some((b) => b.id.includes(".nok."))).toBe(false);
    expect(R.bekleding.filter((v) => v.id.startsWith("arm.")).map((v) => v.id)).toEqual(["arm.strip"]);
    expect(R.modulair!.zwenk!.trappen![0]!.nokken).toEqual([]);
    expect([MET, R].map((r) => r.hulpmiddelen!.some((h) => h.code === "knijper"))).toEqual([true, false]);
    expect(boorgatTelling(R)).toEqual(boorgatTelling(MET));
    expect(R.buitenmaat.breedte).toBeCloseTo(124 + 2 * 5.9, 6);
  });
  it("HB5: de samenvoegingen beginnen met de strips", () => {
    expect(montages(R.modulair!.zwenk!, () => "arm").samen.map((s) => [s.id, s.na])).toEqual([[STRIPS_OP_ROMP, undefined], [`${BAKJES_OP_STRIPS}.r1`, [STRIPS_OP_ROMP]], [`${BAKJES_OP_STRIPS}.r2`, [`${BAKJES_OP_STRIPS}.r1`]], [`${BAKJES_OP_STRIPS}.r3`, [`${BAKJES_OP_STRIPS}.r2`]]]);
    expect(handleidingStappen(UIT, R).some((s) => s.id.includes(NOK_OP_WAND) || s.id.startsWith("nok"))).toBe(false);
  });
});

describe("FA24, HB8: de handleiding zonder stopnok", () => {
  for (const [naam, maak] of Object.entries({ boren: () => UIT, prikken: () => prikken(UIT) })) {
    const o = vulBekleding(maak());
    const r = berekenTemplate(o);
    const stappen = handleidingStappen(o, r);
    const { model, fouten } = maakBeeldmodel(o, r, { camera: false });
    for (const taal of ["nl", "en"] as const) {
      const tk = teksten(taal);
      const zin = (x: unknown) => tekstVan(tk, x as Parameters<typeof tekstVan>[1]);
      const van = (id: string) => {
        const s = model.stappen.find((x) => x.id === id)!;
        return [zin(stappen.find((x) => x.id === id)!.uitleg), ...s.beelden.map((b) => zin(b.zin)), ...(s.nodig.notities ?? []).map(zin)].join("\n");
      };
      it(`${naam}, ${taal}: geen zin noemt de nok; de beweging en Klaar zeggen dat de trap niet vanzelf open blijft staan`, () => {
        const alles = model.stappen.map((s) => `${zin(s.kop)}\n${van(s.id)}\n${[...(s.nodig.hulp ?? []), ...(s.nodig.onderdelen ?? [])].map(zin).join("\n")}`).join("\n");
        expect(alles).not.toMatch(taal === "nl" ? /\b(stop)?nok(ken)?\b|knijper/i : /stop block|\bclips?\b/i);
        expect(alles).not.toMatch(/\{[a-z]+\d?\}|ZonderNok|(samen|beeld|huitleg|nodig)\.[a-zA-Z]/);
        for (const id of ["beweging", "klaar"]) {
          expect(van(id)).toMatch(taal === "nl" ? /niet vanzelf open staan\. Houd haar met de hand tegen/ : /does not stay open by itself\. Hold it by hand/);
        }
        expect(van("beweging")).toContain(taal === "nl" ? "Zwenk de bakjes open en houd de trap met de hand tegen." : "Swing the small trays open and hold the staircase by hand.");
        expect(van("klaar")).toContain(taal === "nl" ? "een steun onder de bakjes" : "a support under the small trays");
        for (const s of model.stappen) expect(kopUitleg({ stap: s, uitleg: stappen.find((x) => x.id === s.id)!.uitleg }, tk)?.past ?? true, s.id).toBe(true);
      });
    }
    it(`${naam}: geen fout in de stappen en de beelden`, () => {
      expect([...fouten, ...dekking(o, r, stappen), ...volgordeFouten(o, r, stappen), ...gvFouten(o, r, stappen)]).toEqual([]);
    });
  }
  it("met de stopnok blijft de handleiding zoals zij was", () => {
    const s = handleidingStappen(proefstukTrap(), MET);
    expect(s.find((x) => x.id === "klaar")!.uitleg.sleutel).toBe("huitleg.klaarTrap");
    expect(s.map((x) => x.uitleg.sleutel).filter((k) => k.endsWith("ZonderNok"))).toEqual([]);
  });
});

describe("FA24: het veld en het gereedschap", () => {
  it("uit: `nok: false` in het bestand, heen en terug; aan: het veld verdwijnt; `true` staat nooit in het bestand", () => {
    expect(opbouwVan(UIT).armstellen).toEqual({ a1: { soort: "trap", nok: false } });
    const terug = leesOntwerp(schrijfOntwerp(UIT));
    expect(terug.ok && terug.ontwerp).toEqual(UIT);
    expect(metNok(UIT, "r2", true)).toEqual(opbouwVan(proefstukTrap()));
    expect([trapNok(proefstukTrap(), "r3"), trapNok(UIT, "r3"), trapNok(doos6(), "r1")]).toEqual([true, false, undefined]);
    expect(leesOntwerp(schrijfOntwerp(trap(3, { Li: 240 }, { nok: true }))).ok).toBe(false);
    // een ander veld van het armstel laat de keuze staan
    expect(metArmstel(UIT, "r1", "breedte", 12).armstellen!.a1).toEqual({ soort: "trap", nok: false, breedte: 12 });
    expect(metNok(doos6(), "r1", false)).toEqual(opbouwVan(doos6()));
  });
  it("weer aan in een doos die daarvoor te kort is: geweigerd met de lengte die wel past", () => {
    const o = trap(3, { Li: 215 }, { nok: false });
    const uit = pasToe(o, { soort: "zwenk", opbouw: metNok(o, "r1", true) } as Gereedschap, "");
    expect(isWeigering(uit) && [uit.reden, uit.waarden]).toEqual(["weiger.trapLengte.reden", { lengte: 215, min: 223, kleinst: 136.5, hb: 24, breedte: 10 }]);
    expect(isWeigering(pasToe(trap(3, { Li: 240 }), { soort: "zwenk", opbouw: metNok(trap(3, { Li: 240 }), "r1", false) } as Gereedschap, ""))).toBe(false);
  });
});

describe("AT3, AT7, ET5: een kleine trap", () => {
  it("een bakje lager dan 27: het draaipunt zakt van 15 tot 12 boven de onderkant; 12 blijft eronder en erboven (ZN2)", () => {
    for (const [hb, boven, diep] of [[30, 15, 15.2], [27, 15, 12.2], [26, 14.2, 12], [25, 13.2, 12], [24, 12.2, 12]] as const) {
      const s = trapStellen(trap(2, { Li: 240, hb }))[0]!;
      expect(s.m.diep, String(hb)).toBeCloseTo(diep, 6);
      expect(s.m.h - s.m.diep, String(hb)).toBeCloseTo(boven, 6);
    }
  });
  it("een vastgezette Hi die te klein is: de kleinste Hi (een dikte lager dan de wand)", () => {
    const o = trap(2, { Li: 240 });
    const hoog = (Hi: number) => pas(metOpbouw(o, metMaat(o, "r1", "Hi", Hi))).map((f) => [f.code, f.waarden]);
    expect(hoog(20)).toEqual([["opbouwMaatKlein", { maat: "Hi", waarde: 20, min: 22 }]]);
    expect(hoog(22)).toEqual([]);
  });
  it("de kleinste trap van de melding past echt, en 0,5 korter niet", () => {
    for (const nok of [undefined, false] as const) for (const openHoek of [90, 100, 120]) for (const lagen of [2, 4]) {
      const a = { ...(nok === false ? { nok } : {}), openHoek, lagen };
      const o = trap(4, { Li: 100 }, a);
      const k = trapKleinst(o, trapStellen(o)[0]!);
      const klein = (Li: number) => trap(2, { Li, Hi: 30, hb: k.hb }, { ...a, breedte: k.breedte });
      expect(pas(klein(k.lengte)), JSON.stringify(a)).toEqual([]);
      expect(pas(klein(k.lengte - 0.5)).map((f) => f.code), JSON.stringify(a)).toEqual(["trapLengte"]);
    }
  });
  it("het kleine proefstuk: 2 bakjes, hb 25, breedte 60: 153 lang met en 139 zonder stopnok, in minder dan 9 dm² grijsbord", () => {
    for (const [Li, nok] of [[153, undefined], [139, false]] as const) {
      const o = trap(2, { Li, Wi: 60, Hi: 30, hb: 25 }, nok === false ? { nok } : {});
      const r = berekenTemplate(o);
      expect(r.modulair!.zwenk!.trappen).toHaveLength(1);
      expect(trapKleinsteLengte(o, trapStellen(o)[0]!)).toBe(Li);
      expect(r.karton.reduce((s, k) => s + k.lengte * k.breedte * k.aantal, 0) / 10000).toBeLessThan(9);
    }
  });
  it("het venster: de uitleg van een trap die past, en de reden als zij niet past; `bakkenPassen` volgt het bouwen", () => {
    expect(trapUitleg(proefstukTrap(), "r2")).toEqual({ opDoos: true, kleinst: { min: 223, lengte: 136.5, hb: 24, breedte: 10 } });
    const kort = trap(3, { Li: 150 });
    expect(trapUitleg(kort, "r3")!.fout!.code).toBe("trapLengte");
    expect(trapUitleg(doos6(), "r1")).toBeUndefined();
    for (const o of [proefstukTrap(), kort, doos6(), trap(1, { Li: 300 })]) expect(bakkenPassen(o)).toBe(berekenTemplate(o).modulair!.zwenk!.bakken.length > 0);
  });
  it("elke nieuwe weigering en melding in beide talen, met de maat", () => {
    for (const t of [nl, en] as Record<string, string>[]) {
      for (const k of ["weiger.trapOpenHoek.reden", "weiger.trapOpenHoek.remedie", "melding.zwenk-trapOpenHoek"]) expect(t[k], k).toBeTruthy();
      for (const k of ["weiger.trapLengte.remedie", "melding.zwenk-trapLengte"]) for (const x of ["{min}", "{kleinst}", "{hb}", "{breedte}"]) expect(t[k], k).toContain(x);
    }
  });
});
