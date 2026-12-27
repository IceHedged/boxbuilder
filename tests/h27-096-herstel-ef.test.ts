// H27.31 en 27.32 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6): herstel na het nakijken van stap D, E en F (V618, V619) en de
// eigen gedragstests van V587, V590 en V558. Elke test van een hersteld punt was rood vóór het herstel.
import { beforeAll, describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { gvFouten, handleidingStappen, stappenVanGeheel } from "../src/boxbuilder/kern/handleiding";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { veelhoekenVan } from "../src/boxbuilder/kern/instructie/raster";
import { beeldproef } from "../src/boxbuilder/kern/instructie/proef";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { ladetorenFouten } from "../src/boxbuilder/kern/modulair/ladetoren";
import { losseRompen } from "../src/boxbuilder/kern/modulair/romp-los";
import { voetjesPlaatsen } from "../src/boxbuilder/kern/modulair/sier";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { lusBandVan, snedenTotRand } from "../src/boxbuilder/kern/sluiting3d";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { bspStukken } from "../src/boxbuilder/teken/bsp";
import { breek } from "../src/boxbuilder/teken/handleiding";
import { BLAD, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { ladetoren, LEEG, reeks } from "./helpers/ladetorens";
import { SIERDOZEN } from "./helpers/sierdozen";
import { TORENS } from "./helpers/torens";
import { ZWENKDOZEN } from "./helpers/zwenkdozen";

type Model = ReturnType<typeof maakBeeldmodel>["model"];
const tk = teksten("nl");
const hulp = {
  tekst: (t: unknown) => zinTekst(tk, t as Parameters<typeof zinTekst>[1]),
  volgorde: (b: Beeld) => bspStukken(veelhoekenVan(b), b.camera),
  regels: (z: string) => breek(z, 72, BLAD.zin).length,
};
const maak = (o: Ontwerp) => {
  const r = berekenTemplate(o);
  return { o, r, model: maakBeeldmodel(o, r).model };
};
const stap = (m: Model, id: RegExp) => m.stappen.find((s) => id.test(s.id))!;
const zinnen = (l: { sleutel: string; waarden?: Record<string, string | number> }[] | undefined) => (l ?? []).map((t) => Object.entries(t.waarden ?? {}).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), (nl as Record<string, string>)[t.sleutel]!));
const inhoud = (r: ReturnType<typeof reeks>) => ladetoren(r, r, { lade: { greep: "knop" }, sluiting: "penLus" });

describe("V618: de handleiding van de ladetoren", () => {
  let x: ReturnType<typeof maak>;
  beforeAll(() => {
    x = maak(inhoud(reeks(3, 40, { greep: "knop" })));
  });

  it("LO1, V597: een strook linnen ligt nooit zichtbaar op een beklede plaat; in Klaar is geen strook meer te zien", () => {
    const klaar = x.model.stappen.at(-1)!;
    const stroken = (b: Beeld) => b.delen.filter((d) => x.r.linnenScharnieren!.some((s) => d.blok.id.startsWith(`${s.id}:`)));
    // (alleen in de spleet naast de plaat is het linnen nog te zien; in Klaar zijn alle platen bekleed)
    const opPlaat = klaar.beelden.flatMap((b) =>
      stroken(b).filter((d) => {
        const plaat = b.delen.find((y) => y.blok.id === d.blok.volgt)!.blok;
        const samen = [0, 1, 2].map((i) => Math.min(plaat.max[i]!, d.blok.max[i]!) - Math.max(plaat.min[i]!, d.blok.min[i]!));
        return samen.filter((v) => v > 0.1).length >= 2;
      }),
    );
    expect(opPlaat.map((d) => d.blok.id)).toEqual([]);
    // vóór het buitenvel zijn zij er wel: de rompen hangen eraan
    expect(stap(x.model, /tussenbodemPlaatsen/).beelden.flatMap(stroken).length).toBeGreaterThan(0);
  });

  it("S5, S5a, V600: het band voor één lus is 10 + 2 × (4 + 2) + 2 × 15 = 52; de sneden op 7 en 17 uit de rand", () => {
    expect(lusBandVan(x.r)).toBe(10 + 2 * (4 + 2) + 2 * 15);
    expect(snedenTotRand(x.r)!.sneden).toEqual([12 - 5, 12 + 5]);
  });

  it("H13, LO1: Nodig noemt pen, lipje, band met lengte, mes en potlood; Let op noemt de romp, de onderkant en de rand", () => {
    const s = x.model.stappen.find((y) => y.beelden.some((b) => b.zin.sleutel === "beeld.snedenLinks"))!;
    // V702 (0.9.7): pen, lipje en band onder Onderdelen; het lipje met zijn vrije deel en zijn lijmvlak (S4)
    expect(zinnen(s.nodig.onderdelen)).toEqual(["2× pen 30 × 7", "2× lipje 71 × 8 (linnen band): 46 vrij, 25 op de plaat", "2× linnen band 52 × 6 (lus)"]);
    expect(zinnen(s.nodig.hulp)).toEqual(expect.arrayContaining([nl["hulp.mes"], nl["hulp.meetlat"]]));
    const op = zinnen(s.nodig.notities).join(" ");
    expect(op).toContain("pen op C van de rechter romp, lus op C van de linker romp");
    expect(op).toContain("vanaf de onderkant: 30; 104 mm");
    expect(op).toContain("7 en 17 mm uit de rand van C bij de naad");
    // de maat rand → snede staat in het beeld; beide rompen hebben hun naam; de loep houdt de omgeving in beeld
    expect(s.beelden[0]!.maten).toContainEqual(expect.objectContaining({ naam: "r", waarde: 7 }));
    const m = s.beelden[0]!.maten.find((y) => y.naam === "r")!;
    expect(Math.hypot(...m.van.map((v, i) => v - m.naar[i]!))).toBeCloseTo(7, 1);
    expect(s.beelden.at(-1)!.namen!.map((n) => n.rol)).toEqual(expect.arrayContaining(["rompLinks", "rompRechts"]));
    for (const b of s.beelden) expect(b.loep?.vergroting ?? 0).toBeLessThanOrEqual(7);
  });

  it("GV3, LK1: evenveel mallen als ladeplanken op een mal: 2 per romp onder Nodig, 4 in de stuklijst, × 2 op de beelden", () => {
    const s = x.model.stappen.find((y) => y.beelden.some((b) => /ladeplank(en)?Aan/.test(b.zin.sleutel)) && /legplanken/.test(y.id))!;
    expect(zinnen(s.nodig.hulp).find((h) => /mallen/.test(h))).toMatch(/^2 mallen .* per romp/);
    const mal = x.r.hulpmiddelen!.filter((h) => h.code === "mal").map((h) => h.aantal);
    expect(mal.sort()).toEqual([1, 4]); // (de ene is de mal van de tussenbodem)
    for (const b of s.beelden) expect(b.symbolen).toContainEqual(expect.objectContaining({ soort: "herhaal", tekst: "× 2" }));
  });

  it("V598: het plaatsen van de tussenbodem toont de achterwand en beide zijwanden heel; de maat van de mal ligt op haar zichtbare eind", () => {
    // (V783, 0.9.7: het eerste beeld is de lijm op de randen)
    const [a, b] = stap(x.model, /tussenbodemPlaatsen/).beelden.slice(1) as [Beeld, Beeld];
    for (const code of ["NA", "NC"]) for (const d of a.delen.filter((y) => y.blok.code === code)) expect([d.doorsnede, d.geest]).toEqual([undefined, undefined]);
    const mal = b.delen.find((d) => d.blok.id === "mal.NT")!.blok;
    const m = b.maten.find((y) => y.naam === "m")!;
    expect([m.van, m.naar]).toEqual([mal.min, [mal.min[0], mal.max[1], mal.min[2]]]);
  });
});

describe("V619: de voetjes (SI2) en de splitpennen (ZN3)", () => {
  it("SI2, GV3: de mal van 60 × 10 staat in de stuklijst; Nodig noemt de voetjes en het potlood; de laatste zin zegt waar zij staan", () => {
    const { r, model } = maak(SIERDOZEN["bak met blokjes"]!());
    expect(r.hulpmiddelen).toContainEqual({ code: "mal", lengte: 60, breedte: 10, aantal: 1 });
    const s = stap(model, /voetjesPlakken/);
    expect(zinnen(s.nodig.onderdelen)).toEqual(["4 voetjes VJ (blokjes)"]); // V702 (0.9.7)
    expect(zinnen(s.nodig.hulp)).toContain(nl["hulp.meetlat"]);
    // (van boven vallen de voetjes achter de wanden: de zin bij het terugdraaien zegt waar zij zijn)
    expect(zinnen([s.beelden.at(-1)!.zin])[0]).toContain("uit het zicht");
    expect(zinnen([s.beelden[1]!.zin])[0]).toMatch(/mal vier plekken op .*, 10 mm uit beide randen; lijm/);
    for (const t of [nl, en]) expect(t["beeld.voetjesLijm"].split(" ").length).toBeLessThanOrEqual(15);
  });

  it("ZN3: Klaar toont de koppen van de 16 splitpennen, dicht en open", () => {
    const { model } = maak(ZWENKDOZEN["het voorbeeld (leeg)"]!());
    for (const b of model.stappen.at(-1)!.beelden) expect(b.delen.filter((d) => /splitpen/i.test(`${d.blok.id} ${d.blok.groep}`)).length).toBeGreaterThanOrEqual(16);
  });
});

describe("herstel in de regels en de teksten", () => {
  it("LO2, V570, V564: een deurtje in een schot staat niet in een buitenwand: geen ladeTorenWand; in de dichte wand wel", () => {
    const met = (deur: object) => {
      const links = { ...LEEG(), inhoud: { "0.0": [{ deur }] } } as unknown as ReturnType<typeof LEEG>;
      const o = ladetoren(LEEG(), LEEG());
      return ladetorenFouten({ ...o, modulair: { ...o.modulair!, ruimte: links } }).map((f) => f.code);
    };
    const dicht = (["voor", "achter", "links", "rechts"] as const).filter((kant) => met({ kant }).includes("ladeTorenWand"));
    expect(dicht.length).toBeGreaterThan(0);
    for (const kant of dicht) expect(met({ kant, schot: true })).toEqual([]);
  });

  it("SI2, V558: de kleinste onderkant is 2 × (10 + de zijde): Ø 5 mag op 35, Ø 20 niet op 44 (60 wel)", () => {
    expect(voetjesPlaatsen(35, 35, 5)).toHaveLength(4);
    expect(voetjesPlaatsen(29.5, 35, 5)).toBeUndefined();
    expect(voetjesPlaatsen(44, 80, 20)).toBeUndefined();
    expect(voetjesPlaatsen(60, 80, 20)).toHaveLength(4);
  });

  it("de Engelse teksten van de ladetoren gebruiken één naam: middle part en middle floor", () => {
    const t = Object.entries(en).filter(([k]) => /ladetoren|midden|middendeel|deel\.N|samen\.tussenbodemPlaatsen/i.test(k)).filter(([k]) => k !== "deel.T");
    expect(t.filter(([, v]) => /centre section|intermediate floor|shelf middle/i.test(v)).map(([k]) => k)).toEqual([]);
  });
});

describe("eigen gedragstests: V587 en V590", () => {
  // twee kleine rompen met een vierkante bodem, links een lade over de hele voorwand
  const o = ladetoren(reeks(1, 0), LEEG(), undefined, { Li: 100, Wi: 100 });

  it("V590: het binnenvel van een torenbak met een open voorwand: drie wandpanelen, op achter, links en rechts, geen dubbel", () => {
    // (de vierkante bak 1 van 124 × 124: het vel past ook een kwart gedraaid, dan ligt een arm in de opening)
    const toren = new Map(TORENS).get("lade onderin")!();
    const r = berekenTemplate(toren);
    const los = losseRompen(toren, r).find((l) => l.r.lades?.length)!;
    const m = maakBeeldmodel(los.ontwerp, los.r).model;
    const panelen = m.stappen.find((s) => s.id.startsWith("bak.binnen"))!.beelden.at(-1)!.papier.filter((p) => !p.rand).map((p) => p.punten); // (V742: niet de rest van het vel dat er al op zat)
    /** De wand waar een staand paneel op ligt: de as waarop al zijn punten gelijk zijn. */
    const kant = (p: (typeof panelen)[number]) => {
      const vast = ([0, 2] as const).find((i) => p.every((q) => Math.abs(q[i] - p[0]![i]) < 0.5));
      return vast === undefined ? undefined : `${vast === 0 ? "x" : "z"}${p[0]![vast] > 0 ? "+" : "-"}`;
    };
    // (een flap om de hoek is smal; een wandpaneel is ten minste half zo breed als de bodem)
    const breed = (p: (typeof panelen)[number], i: 0 | 2) => Math.max(...p.map((q) => q[i])) - Math.min(...p.map((q) => q[i]));
    const wanden = panelen.filter((p) => kant(p) && breed(p, kant(p)!.startsWith("x") ? 2 : 0) > 50).map(kant);
    expect(wanden.sort()).toEqual(["x+", "x-", "z-"]);
  });

  let fouten: Record<string, string[]>;
  beforeAll(() => {
    // (een te lange zin in elk beeld: TS1; elke stap van de samengestelde handleiding moet hem melden)
    fouten = beeldproef(o, berekenTemplate(o), { ...hulp, tekst: () => Array(30).fill("woord").join(" ") });
  });
  it("V587: de beeldproef keurt het geheel en elke losse doos, met de nummers van de handleiding", () => {
    const r = berekenTemplate(o);
    const stappen = new Set(Object.values(fouten).flat().flatMap((x) => (/^beeld (\d+)/.exec(x) ? [Number(/^beeld (\d+)/.exec(x)![1])] : [])));
    const { model } = maakBeeldmodel(o, r);
    expect([...stappen].sort((a, b) => a - b)).toEqual(model.stappen.map((s) => s.nummer));
  });

  it("V587: de sluiting over de naad is één stap voor beide rompen (GV5): alleen bij de ladetoren", () => {
    const x = inhoud(LEEG());
    const r = berekenTemplate(x);
    // (de stappen van het geheel: met rompen rekent gvFouten ze zelf uit)
    const stappen = stappenVanGeheel(x, r).map((s) => ({ ...s, romp: undefined })) as ReturnType<typeof stappenVanGeheel>;
    expect(gvFouten(x, r, stappen).filter((f) => f.startsWith("GV5"))).toEqual([]);
    const naad = stappen.find((s) => s.sluiting)!;
    expect(naad.herhaling ?? 1).toBe(1);
    // elke andere stap van hetzelfde onderdeel zonder × n blijft een fout: de uitzondering geldt alleen voor de naad
    const fout = stappen.map((s) => (s.nummer === naad.nummer ? { ...s, sluiting: undefined } : s)) as typeof stappen;
    expect(gvFouten(x, r, fout).filter((f) => f.startsWith("GV5"))).toHaveLength(1);
  });
});
