// 27.35 (0.9.12, fase E, herstel na het nakijken, de kern): de stopnok met speling, de omslag bij een trap, de codes van de armen,
// wat een bestand kan vragen en niet gebouwd kan worden (trap, onder, kring), de remedies die helpen, de tafel, het kantelen,
// de losse wand, de armen in één vlak en de vulringen.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../../../src/boxbuilder/kern/bekleding/papier";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { plaatLabels } from "../../../src/boxbuilder/kern/kartonindeling";
import { metRompRuimte } from "../../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ruimte } from "../../../src/boxbuilder/kern/modulair/boom";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import type { Bekledingsvlak } from "../../../src/boxbuilder/kern/bekleding/vlakken";
import { vertaal, type Sleutel } from "../../../src/i18n";
import { etiketBedekt, naadWanden } from "../../../src/boxbuilder/vormen/zwenk/afleiding";
import { boorgatTelling } from "../../../src/boxbuilder/vormen/zwenk/boorgaten";
import { armenInEenVlak, kantelGevallen, pas, zwenkStellen } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { zwenkFouten } from "../../../src/boxbuilder/vormen/zwenk/fouten";
import { armenRaken } from "../../../src/boxbuilder/vormen/zwenk/koppeling/armplaats";
import { TRAP, trapMaten } from "../../../src/boxbuilder/vormen/zwenk/koppeling/trap";
import { moduleFouten, TRAP_OMSLAG } from "../../../src/boxbuilder/vormen/zwenk/modules";
import { metOpbouw, opbouwVan, STANDAARD_OPBOUW, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { snel } from "../../../src/boxbuilder/vormen/zwenk/opbouw-romp";
import { armDeelVan } from "../../../src/boxbuilder/vormen/zwenk/splitpennen";
import { armCode } from "../../../src/boxbuilder/vormen/zwenk/armstel";
import { doos4, doos5, doos6Kaal, ladevakOnder, metLagen, metMaten, proefstukTrap, VOORBEELDEN_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { randOpTafel, rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";

const INVOER = { ouder: 244.4, lengte: 244.4, h: 30.2, n: 3, openHoek: 100, t: 2, p: 0.2, lagen: 2, breedte: 15, splitpen: 3, gatSpel: 0, spreiden: 5, been: 12 };
const trapOp = (n: number, ouder?: string, van = 1) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`r${i + van}`, { ...(ouder ? { ouder } : {}), plaats: { op: "heleRand" as const }, koppeling: { soort: "zwenk" as const, armstel: "a9" } }]));
const codes = (o: Ontwerp) => zwenkFouten(o).map((f) => [f.code, f.romp]);
/** Het ontwerp komt zo uit een bestand: het lezen neemt het aan. */
const uitBestand = (o: Ontwerp): Ontwerp => {
  const x = leesOntwerp(schrijfOntwerp(o));
  expect(x.ok).toBe(true);
  return (x as { ontwerp: Ontwerp }).ontwerp;
};
const wijzig = (o: Ontwerp, doe: (ob: Opbouw) => void): Ontwerp => {
  const ob = structuredClone(opbouwVan(o)) as Opbouw;
  doe(ob);
  return metOpbouw(o, ob);
};
const DUBBEL = (richting: "lengte" | "breedte"): Ruimte => ({ vakindeling: { richting, methode: "doorlopend", rijen: [0, 1].map(() => ({ aandeel: 1, vakken: [{ aandeel: 1 }] })) }, inhoud: {}, losseWanden: [0] }) as Ruimte;

describe("AT4, FA14: de stopnok laat de strip vrij, met speling", () => {
  /** Het hoogste punt van de beklede strip links van de zijkant van de nok, onder de rand, over de hele draai (de papierhoek is rond: straal p). */
  const hoogst = (breedte: number, openHoek: number, afstand: number, diep: number): number => {
    let y = -Infinity;
    for (let g = TRAP.alfa; g < openHoek - 0.01; g += 0.5) {
      const [c, s] = [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180)];
      // de linkerhoek achter het draaipunt, en de punten van de zijkant daarnaast
      for (let langs = -breedte / 2; langs < 40; langs += 0.25) {
        const [qx, qy] = [langs * c - (breedte / 2) * s, langs * s + (breedte / 2) * c];
        for (const [rx, ry] of [[-s, c], [-c, -s], [-(s + c) * Math.SQRT1_2, (c - s) * Math.SQRT1_2]] as const) {
          if (langs > -breedte / 2 + 1e-9 && rx !== -s) continue;
          const [x, hoog] = [qx + 0.2 * rx, qy + 0.2 * ry];
          if (x < -afstand && hoog < diep) y = Math.max(y, hoog);
        }
      }
    }
    return y;
  };
  it("dicht en over de hele draai blijft ten minste 1,5 vrij, en de nok is niet lager dan nodig", () => {
    for (const breedte of [10, 15, 20, 22, 25]) for (const openHoek of [90, 95, 100, 110, 120]) {
      const m = trapMaten({ ...INVOER, breedte, openHoek });
      const vrij = m.diep - m.nok.hoogte - 0.4 - hoogst(breedte, openHoek, m.nok.afstand, m.diep);
      // (0,2: in de berekening is de papierhoek rond)
      expect(vrij, `${breedte} ${openHoek}`).toBeGreaterThan(TRAP.nok.spel - 0.21);
      if (m.nok.hoogte < TRAP.nok.maat) expect(vrij, `${breedte} ${openHoek}`).toBeLessThan(TRAP.nok.spel + 0.8);
    }
  });
  it("het proefstuk: een nok van 10,5; bij 25 breed en 90 graden past er een nok (geen `trapHoek`)", () => {
    expect(trapMaten(INVOER).nok.hoogte).toBe(10.5);
    expect(trapMaten({ ...INVOER, breedte: 25, openHoek: 90 })).toMatchObject({ nokPast: true, nok: { hoogte: 5.5 } });
  });
});

describe("AT3, BO17: de omslag van een romp met draaipunten van een trap is 10", () => {
  const P = vulBekleding(proefstukTrap());
  const R = berekenTemplate(P);
  const omslag = (v: Bekledingsvlak) => v.extra?.o;
  it("de doos en elk bakje, buiten en binnen; de strips en de nokken niet, en geen andere vorm van opbouw", () => {
    const met = R.bekleding.filter((v) => omslag(v) !== undefined);
    expect(met.map((v) => [v.id, omslag(v)])).toEqual(["", "r1~", "r2~", "r3~"].flatMap((r) => [[`${r}bak.buiten`, TRAP_OMSLAG], [`${r}bak.binnen`, TRAP_OMSLAG]]));
    for (const o of [doos6Kaal(), doos4()]) expect(berekenTemplate(o).bekleding.filter((v) => omslag(v) !== undefined)).toEqual([]);
  });
  it("het gat blijft vrij en het binnenpapier dekt de benen ruim: het binnenvel is 5 hoger per arm, het buitenvel 5 minder per rand", () => {
    const kaal = { ...R, bekleding: R.bekleding.map((v) => ({ ...v, ...(v.extra ? { extra: { ...v.extra, o: undefined } } : {}) })) } as typeof R;
    const maat = (r: typeof R, id: string) => berekenPapier(P, r).flatMap((x) => x.keuzes).find((k) => k.laag === id)!.optie.delen.find((d) => d.naam === "kruis" || d.b > 200)!;
    for (const id of ["bak.binnen", "r1~bak.binnen"]) expect(maat(R, id).h - maat(kaal, id).h, id).toBeCloseTo(10, 6);
    expect(maat(kaal, "r1~bak.buiten").h - maat(R, "r1~bak.buiten").h).toBeGreaterThanOrEqual(5);
    // het hart van het gat ligt 15 onder de kartonrand (het gat is 3); de omslag dekt 10; het binnenvel begint 8 onder de rand
    expect(15 - 3 / 2).toBeGreaterThan(TRAP_OMSLAG);
  });
  it("de omslag die de gebruiker bij het vel kiest, gaat voor", () => {
    const o: Ontwerp = { ...P, bekleding: P.bekleding!.map((b) => ({ ...b, o: 12 })) };
    const d = berekenPapier(o, R).flatMap((x) => x.keuzes).find((k) => k.laag === "r1~bak.binnen")!.optie.delen[0]!;
    expect(d.h).toBeCloseTo(120 + 2 * (28 - 12 + 2), 0);
  });
});

describe("BO8, AK7, HT6 c: elke maat arm een eigen code", () => {
  it("geen label van een stuk is gelijk aan een code of een label van een andere plaat", () => {
    for (const v of VOORBEELDEN_OPBOUW) for (const letter of [false, true]) {
      const { karton } = berekenTemplate(v.ontwerp());
      const van = new Map<string, string>(karton.map((k) => [k.code, k.code]));
      const fout = karton.flatMap((k) => plaatLabels(k, letter).filter((l) => l !== k.code && (van.has(l) || !van.set(`${l}`, k.code))).map((l) => `${k.code}: ${l}`));
      expect(fout, `${v.id} ${letter}`).toEqual([]);
    }
  });
  it("ZA, ZAB, ZAC … met hun onderdeel en hun naam, ook van het bekledingsvlak, in beide talen", () => {
    expect([0, 1, 2].map(armCode)).toEqual(["ZA", "ZAB", "ZAC"]);
    expect(["ZA", "ZAB", "ZAC", "ZT", "ZN"].map(armDeelVan)).toEqual(["arm", "arm.2", "arm.3", "arm.strip", "nok"]);
    const o = doos5();
    const r = berekenTemplate(o);
    expect(r.karton.filter((k) => k.code.startsWith("ZA")).map((k) => k.code)).toContain("ZAB");
    const naam = handleidingStappen(o, r).filter((s) => s.id.startsWith("arm.2.")).flatMap((s) => Object.values(s.kop.sleutels ?? {}));
    expect(naam).toContain("onderdeel.zwenkArmB");
    for (const taal of ["nl", "en"] as const) {
      expect(vertaal(taal, "onderdeel.zwenkArmB" as Sleutel)).toBe("Arm (ZAB)");
      for (const v of r.bekleding.filter((x) => x.id.startsWith("arm."))) expect(vertaal(taal, `vlak.${v.id}` as Sleutel), v.id).not.toContain("arm.");
    }
  });
});

describe("AT7, ZN2: kortere bakjes: het eerste draaipunt blijft 12 van het begin van het bakje", () => {
  const trap = (extra: object) => metMaten({ Li: 500, Wi: 120, Hi: 50, hb: 30 }, { knopen: Object.fromEntries(Object.entries(trapOp(2)).map(([n, k]) => [n, { ...k, ...extra }])), armstellen: { a9: { soort: "trap" } } });
  it.each([["een vastgezette Li", { maten: { Li: 150 } }], ["`korter`", { korter: 300 }]])("%s: `opbouwMaatKlein` met een Li die past; dan alle gaten", (_naam, extra) => {
    const [f, ...rest] = pas(uitBestand(trap(extra)));
    expect([f!.code, rest]).toEqual(["opbouwMaatKlein", []]);
    const min = f!.waarden.min as number;
    const goed = trap({ maten: { Li: min } });
    expect(pas(goed)).toEqual([]);
    expect(pas(trap({ maten: { Li: min - 0.5 } }))).toHaveLength(1);
    expect(boorgatTelling(berekenTemplate(goed)).perCode).toMatchObject({ B: 4, BZTA: 4, BZTB: 4 });
  });
});

describe("AT1, BN2, OB8, ET5: wat alleen uit een bestand komt: geweigerd met een reden, en niet gebouwd", () => {
  it("een trap op een vaste romp die op een zwenkbak staat: `opbouwTrap`, ook met nog een vaste romp ertussen", () => {
    const ob = structuredClone(STANDAARD_OPBOUW) as Opbouw;
    ob.armstellen!.a9 = { soort: "trap" };
    ob.knopen.r1 = { ouder: "zwenkLinks", plaats: { op: "midden" }, koppeling: { soort: "vast" }, maten: { Li: 230, Hi: 50 } };
    const een = uitBestand(metMaten({ Li: 600, Wi: 120, Hi: 60, hb: 40 }, { ...ob, knopen: { ...ob.knopen, ...trapOp(2, "r1", 2) } }));
    expect(codes(een)).toEqual([["opbouwTrap", "r2"], ["opbouwTrap", "r3"]]);
    const twee = uitBestand(metMaten({ Li: 600, Wi: 120, Hi: 60, hb: 40 }, { ...ob, knopen: { ...ob.knopen, r4: { ouder: "r1", plaats: { op: "heleRand" }, koppeling: { soort: "vast" } }, ...trapOp(2, "r4", 2) } }));
    expect(codes(twee).filter((x) => x[0] === "opbouwTrap")).toHaveLength(2);
    expect(berekenTemplate(een).modulair!.zwenk!.trappen).toBeUndefined();
  });
  it("een romp op een bakje van een trap: `opbouwPlaats`, niet gebouwd; de handleiding werkt", () => {
    const o = uitBestand(wijzig(proefstukTrap(), (ob) => {
      delete ob.knopen.r3;
      ob.knopen.r4 = { ouder: "r1", plaats: { op: "heleRand" }, koppeling: { soort: "vast" } };
      ob.knopen.r5 = { ouder: "r2", plaats: { op: "heleRand" }, koppeling: { soort: "vast" } };
    }));
    expect(codes(o).filter((x) => x[0] === "opbouwPlaats")).toEqual([["opbouwPlaats", "r4"], ["opbouwPlaats", "r5"]]);
    const r = berekenTemplate(o);
    expect(r.blokken.some((b) => /^r[45]~/.test(b.id))).toBe(false);
    expect(handleidingStappen(o, r).length).toBeGreaterThan(5);
  });
  it("`onder` wijst naar een zwenkbak, een bakje of een romp zonder knoop: `opbouwPlaats`, geen stil ladevak", () => {
    const zwenk = uitBestand(metMaten({ Li: 300, Wi: 120, Hi: 60, hb: 40 }, { ...(structuredClone(STANDAARD_OPBOUW) as Opbouw), onder: "zwenkLinks" }));
    const bakje = uitBestand(wijzig(proefstukTrap(), (ob) => void (ob.onder = "r1")));
    const geen = uitBestand(wijzig(proefstukTrap(), (ob) => void (ob.onder = "r9")));
    for (const [o, romp] of [[zwenk, "zwenkLinks"], [bakje, "r1"], [geen, "r9"]] as const) {
      expect(codes(o), romp).toContainEqual(["opbouwPlaats", romp]);
      expect(berekenTemplate(o).modulair!.zwenk!.onder, romp).toBeUndefined();
      expect(Math.min(...berekenTemplate(o).blokken.map((b) => b.min[1])), romp).toBeGreaterThan(-5);
    }
    expect(pas(ladevakOnder())).toEqual([]);
  });
  it("OB2: een kring in de boom: geen buren, geen oneindige lus", () => {
    for (const ouder of ["r2", "r1"]) {
      const o = uitBestand(wijzig(doos6Kaal(), (ob) => {
        ob.knopen.r1 = { ouder, plaats: { op: "heleRand" }, koppeling: { soort: "vast" } };
        ob.knopen.r2 = { ouder: "r1", plaats: { op: "heleRand" }, koppeling: { soort: "vast" } };
      }));
      expect([naadWanden(o, "r1"), etiketBedekt(o, "r1")]).toEqual([[], []]);
    }
  });
});

describe("ET5: een remedie die helpt", () => {
  const korter = (Li: number) => metMaten({ Li, Wi: 120, Hi: 60, hb: 36 }, metLagen(STANDAARD_OPBOUW, 1, 30, 25));
  it("AK3: helpt geen enkele lengte, dan noemt de app er geen: `armstelPlaatsVast`, niet `zwenkLengte`", () => {
    for (const Li of [230, 300, 342, 600]) expect(codes(korter(Li)).map((x) => x[0]), String(Li)).toEqual(["armstelPlaatsVast"]);
  });
  it("PA1, OB5: past de nodige Li niet op de bak eronder: `armstelBakKort` met de grootste Li, niet een Li die te lang is", () => {
    const o = wijzig(metMaten({ Li: 300, Wi: 120, Hi: 60, hb: 40 }, metLagen(STANDAARD_OPBOUW, 1)), (ob) => {
      ob.knopen.zwenkLinks!.maten = { Li: 120 };
      ob.knopen.r1!.maten = { Li: 80 };
      ob.armstellen!.a3!.breedte = 25;
    });
    const f = zwenkFouten(o).filter((x) => x.romp === "r1");
    expect(f.map((x) => [x.code, x.waarden])).toEqual([["armstelBakKort", { max: 120, breedte: 25 }]]);
    expect(berekenTemplate(o).modulair!.zwenk!.bakken).toEqual([]);
  });
});

describe("ZN2, AK7: brede armen steken niet onder de doos uit", () => {
  const laagst = (o: Ontwerp) => Math.min(...berekenTemplate(o).blokken.map((b) => b.min[1]));
  const ketting = (Hi: number) => metMaten({ Li: 420, Wi: 120, Hi, hb: 40 }, metLagen(STANDAARD_OPBOUW, 0, 0, 25));
  const trap = (Hi: number) => metMaten({ Li: 400, Wi: 120, Hi, hb: 30 }, { knopen: trapOp(2), armstellen: { a9: { soort: "trap", breedte: 25 } } });
  it.each([["een ketting", ketting, 30], ["een trap", trap, 26]])("%s met armen van 25: `zwenkHoogte` met een hoogte die past", (_naam, maak, Hi) => {
    const f = zwenkFouten(maak(Hi)).find((x) => x.code === "zwenkHoogte")!;
    expect(f.waarden.deel).toBe("doos");
    const goed = maak(Math.ceil((f.waarden.min as number) - 2.2));
    expect(zwenkFouten(goed)).toEqual([]);
    expect(berekenTemplate(goed).modulair!.zwenk!.bakken.length).toBe(2);
    expect(laagst(goed)).toBeGreaterThanOrEqual(-1e-6);
  });
  it("tot 16 breed blijft het 12; voetjes tillen de doos op; op een romp eronder geldt de grens niet", () => {
    const o = ketting(30);
    expect([10, 15, 16, 25].map((b) => randOpTafel(o, b))).toEqual([12, 12, 12, 17.9]);
    expect(randOpTafel({ ...o, modulair: { ...o.modulair!, voetjes: { soort: "blokjes" } } }, 25)).toBe(12);
  });
});

describe("KA1, KA3: wat op een zwenkbak staat, gaat mee", () => {
  it("een vaste romp op het midden, of op links van de rechterbak, telt bij de kant van de zwenkbak", () => {
    const met = (ouder: string, op: "midden" | "links" | "heleRand") => {
      const o = wijzig(metMaten({ Li: 300, Wi: 120, Hi: 60, hb: 40 }, STANDAARD_OPBOUW), (ob) => void (ob.knopen.r1 = { ouder, plaats: { op }, koppeling: { soort: "vast" }, maten: { Li: 60, Hi: 60 } }));
      const kant = ouder === "zwenkLinks" ? "links" : "rechts";
      return kantelGevallen(o, berekenTemplate(o)).find((g) => g.geval === "eenKant" && g.kant === kant)!.massa;
    };
    expect(met("zwenkLinks", "midden")).toBeCloseTo(met("zwenkLinks", "heleRand"), 3);
    expect(met("zwenkRechts", "links")).toBeCloseTo(met("zwenkRechts", "heleRand"), 3);
  });
});

describe("AT2: de open lengte van een trap", () => {
  it("het derde bakje van het proefstuk gaat 3 × 62,8 naar links: 244,4 + 188,4", () => {
    const plan = berekenTemplate(proefstukTrap()).modulair!.zwenk!;
    expect(plan.open.lengte).toBeCloseTo(244.4 + 3 * plan.trappen![0]!.opzij, 3);
  });
});

describe("MO1: een losse wand onder een andere romp", () => {
  it.each(["lengte", "breedte"] as const)("indeling %s: geweigerd in elke romp met iets op haar rand en in de romp onder de doos; boven niet", (richting) => {
    const code = (o: Ontwerp, romp: string) => moduleFouten(metRompRuimte(o, romp, DUBBEL(richting))).map((f) => f.code);
    for (const romp of ["bak", "zwenkLinks"]) expect(code(doos4(), romp), romp).toContain("klepOnderRomp");
    expect(code(doos4(), "r4")).toContain("opbouwOnderDicht");
    expect(["r1", "r3"].map((n) => code(doos4(), n).length)).toEqual([0, 0]);
    expect([code(proefstukTrap(), "bak"), code(proefstukTrap(), "r1"), code(proefstukTrap(), "r3")]).toEqual([["klepOnderRomp"], ["klepOnderRomp"], []]);
  });
});

describe("AK4, BN2: de armen van twee lagen", () => {
  it("ook als alleen de hogere laag opengaat, blijven de armen in één vlak 1 vrij", () => {
    const o = metMaten({ Li: 320, Wi: 120, Hi: 60, hb: 32 }, metLagen(STANDAARD_OPBOUW, 2, 15, 10));
    const stellen = zwenkStellen(o);
    const inv = (n: string) => { const s = stellen.find((x) => x.romp === n)!; return { ...s, breedte: s.keuze.breedte, dik: 4.4, splitpen: s.keuze.splitpen, a: { ...s.a, inDoos: s.a.inDoos.map((u) => u - (s.schuif ?? 0)) as [number, number], inBak: s.a.inBak.map((u) => u - (s.schuif ?? 0)) as [number, number] } }; };
    for (const [onder, boven] of [["zwenkLinks", "r1"], ["r1", "r3"]] as const) {
      const [a, b] = [stellen.find((x) => x.romp === onder)!, stellen.find((x) => x.romp === boven)!];
      if ((a.buiten ?? 0) !== (b.buiten ?? 0)) continue;
      // alleen de hogere laag draait: de onderste met draai 0
      expect(armenRaken({ ...inv(onder), a: { ...inv(onder).a, draai: 0 } }, a.schuif ?? 0, inv(boven), b.schuif ?? 0), `${onder} ${boven}`).toBe(false);
    }
    expect(zwenkFouten(o)).toEqual([]);
  });
});

describe("AK4, BD6, HB9: Laag erbij: de armen in één vlak, of vulringen in de stuklijst", () => {
  const erbij = (o: Ontwerp) => {
    const { opbouw } = snel(o, "laagErbij");
    const nieuw = Object.keys(opbouw.knopen).filter((n) => !opbouwVan(o).knopen[n]);
    return { o: metOpbouw(o, { ...opbouw, armstellen: Object.fromEntries(Object.entries(opbouw.armstellen!).map(([n, a]) => [n, { ...a, ...(nieuw.some((r) => { const k = opbouw.knopen[r]!.koppeling; return k.soort === "zwenk" && k.armstel === n; }) ? { breedte: 15 } : {}) }])) }), nieuw };
  };
  const boren = (o: Ontwerp): Ontwerp => ({ ...o, modulair: { ...o.modulair!, zwenk: { ...o.modulair!.zwenk, gaten: "boren" } } });
  it.each([["zonder boren", (o: Ontwerp) => o, 3, 13], ["met boren", boren, 2, 13]] as const)("%s: armen van 15 vragen vulringen; `armenInEenVlak` kiest de breedste arm zonder", (_naam, doe, lagen, breedte) => {
    const { o, nieuw } = erbij(doe(voorbeeldRomp("zwenk")));
    const ringen = (x: Ontwerp) => (berekenTemplate(x).hulpmiddelen ?? []).filter((h) => h.code === "vulring");
    expect(zwenkStellen(o).some((s) => s.buiten)).toBe(true);
    // per bak 4 armen met elk 2 splitpennen
    expect(ringen(o)).toEqual([{ code: "vulring", lengte: lagen, breedte: 15, aantal: 16, regel: "hulpmiddel.regel.vulring" }]);
    const vlak = armenInEenVlak(o, nieuw);
    expect(zwenkStellen(vlak).filter((s) => nieuw.includes(s.romp)).map((s) => [s.keuze.breedte, s.buiten])).toEqual(nieuw.map(() => [breedte, undefined]));
    expect(zwenkStellen(vlak).filter((s) => !nieuw.includes(s.romp)).every((s) => s.keuze.breedte === 15)).toBe(true);
    expect([ringen(vlak), berekenTemplate(vlak).meldingen.filter((m) => m.code.includes("splitpenKort"))]).toEqual([[], []]);
    // al in één vlak: niets te doen
    expect(armenInEenVlak(vlak, nieuw)).toBe(vlak);
    expect(rompMaten(vlak).fouten).toEqual([]);
  });
});
