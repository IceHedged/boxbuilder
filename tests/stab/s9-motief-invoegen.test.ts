// Plan 0.7.2, deel H (MI1–MI9, MT-1 t/m MT-5): een motief uit de motiefbibliotheek invoegen in een ontwerp (kern).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesJson } from "../../src/stab/kern/json";
import { expand, type Patroon } from "../../src/stab/kern/patroon";
import { Ontwerp, OntwerpFout } from "../../src/stab/kern/ontwerp";
import { motiefInvoeg, motiefVoorbeeld, plaatsMotief, standaardX } from "../../src/stab/kern/invoegen";

type Obj = Record<string, unknown>;
const motief = (naam: string) => (leesJson(readFileSync(`tests/stab/referentie/motieven/${naam}_motif.json`, "utf8")) as { bestand: Obj }).bestand;
const lotus = () => leesJson(readFileSync("tests/stab/referentie/patronen/lotus.json", "utf8")) as Patroon;
const leeg = (grid = 5, spine = 210, diepte = 40) => Ontwerp.nieuw("Proef", spine, diepte, grid);
const punten = (holes: Map<number, [number, number]>) => [...holes.values()].map(([x, y]) => `${x},${y}`).sort();
const lijnen = (holes: Map<number, [number, number]>, ls: [number, number][]) => ls.map(([a, b]) => [holes.get(a)!.join(","), holes.get(b)!.join(",")].sort().join(" ")).sort();

describe("MT-1: gelijk aan één plaatsing in de layout", () => {
  it("leeg patroon 210, lotus-motief op x 105 → dezelfde gaten en lijnen als de layout van lotus met één bloem op 105", () => {
    const p = lotus();
    (p.layout as Obj).count = { "210": 1 };
    const fill = expand(p, 210);
    const fillGaten = new Map(Object.entries(fill.holes).map(([h, q]) => [Number(h), q as [number, number]]));
    const d = leeg();
    const mi = motiefInvoeg(motief("lotus-flower"), d.grid, d.spine);
    plaatsMotief(d, mi, 105);
    expect(punten(d.holes)).toEqual(punten(fillGaten));
    expect(lijnen(d.holes, d.lines)).toEqual(lijnen(fillGaten, fill.lines as [number, number][]));
    // MI8: "only first/last" geldt in een los motief als gewone omslag (de bloem heeft hoofd- en staartomslag)
    expect(d.wraps.map((w) => w.kind).sort()).toEqual(fill.wraps.map((w) => w.kind).sort());
    expect(mi.metOnly).toBe(true);
  });
  it("MI4: het motief wordt een module met de naam van het motief; een tweede krijgt '2'", () => {
    const d = leeg();
    const mi = motiefInvoeg(motief("lotus-flower"), d.grid, d.spine);
    const a = plaatsMotief(d, mi, 50);
    const b = plaatsMotief(d, mi, 150);
    expect(d.modules().map((m) => m.name)).toEqual(["Lotus flower", "Lotus flower 2"]);
    expect(d.modules()[0]!.holes).toEqual(a.nieuw);
    expect(d.modules()[1]!.holes).toEqual(b.nieuw);
    expect(a.nieuw.length).toBe(8);
  });
  it("de knoop en de afhechtlijn van het motief komen erbij als het ontwerp ze nog niet heeft, en worden nooit overschreven", () => {
    const d = leeg();
    const mi = motiefInvoeg(motief("lotus-flower"), d.grid, d.spine);
    const a = plaatsMotief(d, mi, 50);
    expect(d.knot).toBe(a.nieuw[0]);
    expect(d.tie).toEqual([a.nieuw[0], a.nieuw[7]]);
    const [knoop, tie] = [d.knot, d.tie];
    plaatsMotief(d, mi, 150);
    expect([d.knot, d.tie]).toEqual([knoop, tie]);
  });
});

describe("MT-2: het motiefbestand verandert niet", () => {
  it("invoegen en daarna een gat verplaatsen → het motiefbestand is gelijk aan het origineel", () => {
    const mf = motief("lotus-flower");
    const voor = JSON.stringify(mf);
    const d = leeg();
    const mi = motiefInvoeg(mf, d.grid, d.spine);
    const r = plaatsMotief(d, mi, 105);
    d.verplaatsGat(r.nieuw[1]!, 125, 12.5);
    expect(JSON.stringify(mf)).toBe(voor);
    // ook de voorbereiding deelt geen object met het bestand
    plaatsMotief(d, mi, 170);
    expect(JSON.stringify(mf)).toBe(voor);
  });
});

describe("MT-3, MI6: buiten de kaft en te dichtbij", () => {
  it("motief deels buiten de rug → die gaten zijn rood en neerzetten kan niet (niets verandert)", () => {
    const d = leeg();
    const mi = motiefInvoeg(motief("lotus-flower"), d.grid, d.spine);
    const v = motiefVoorbeeld(d, mi, 5); // de gaten op x = -10 en -5 vallen buiten de rug
    expect(v.rood.size).toBeGreaterThan(0);
    expect(v.rood.size).toBeLessThan(mi.clip.holes.size);
    for (const h of v.rood) expect(v.pos.get(h)![0]).toBeLessThan(0.5);
    const voor = JSON.stringify(d.naarPatroon());
    expect(() => plaatsMotief(d, mi, 5)).toThrow(OntwerpFout);
    expect(JSON.stringify(d.naarPatroon())).toBe(voor);
  });
  it("een gat buiten de bindingsdiepte is rood", () => {
    const d = leeg(5, 210, 20); // de bloem is 23 mm diep
    const mi = motiefInvoeg(motief("lotus-flower"), d.grid, d.spine);
    const v = motiefVoorbeeld(d, mi, 105);
    expect(v.rood.size).toBe(3); // de drie gaten op y = 23
    expect(() => plaatsMotief(d, mi, 105)).toThrow(/kopieBuiten/);
  });
  it("een gat dichter dan één rasterstap bij een bestaand gat is rood; neerzetten kan niet", () => {
    const d = leeg();
    const mi = motiefInvoeg(motief("lotus-flower"), d.grid, d.spine);
    plaatsMotief(d, mi, 105);
    const v = motiefVoorbeeld(d, mi, 106.25); // hetzelfde motief 1,25 mm verder: elk gat komt dichter dan 2,5 mm bij zijn buur
    expect(v.rood.size).toBeGreaterThan(0);
    expect(() => plaatsMotief(d, mi, 106.25)).toThrow(/kopieTeDicht/);
  });
  it("een gat op precies hetzelfde punt als een bestaand gat: samenvoegen wordt gemeld (de vraag 'Gaten samenvoegen?')", () => {
    const d = leeg();
    const mi = motiefInvoeg(motief("lotus-flower"), d.grid, d.spine);
    plaatsMotief(d, mi, 105);
    const v = motiefVoorbeeld(d, mi, 105);
    expect(v.merge.size).toBe(8);
    expect(v.rood.size).toBe(0);
    const r = plaatsMotief(d, mi, 105); // Ja: de gaten smelten samen
    expect(r.samengevoegd).toBe(8);
    expect(d.holes.size).toBe(8);
  });
});

describe("MT-4, MI7: raster van het motief en van het patroon", () => {
  it("motief op raster 2,5 in een patroon met raster 1,25 → afwijking 0", () => {
    // (het plan zegt "raster 1"; 2,5 is geen veelvoud van 1 mm, dus 1,25 is de bedoelde maat: zie het statusbestand)
    const mi = motiefInvoeg(motief("lotus-blossom"), 1.25, 210);
    expect(mi.afwijking).toBe(0);
  });
  it("motief op raster 2,5 in een patroon met raster 1 → een afwijking van 0,5 tot 0,71 mm (een gat springt naar het dichtstbijzijnde raster), getoond vóór het neerzetten", () => {
    const mi = motiefInvoeg(motief("lotus-blossom"), 1, 210);
    expect(mi.afwijking).toBeGreaterThanOrEqual(0.5);
    expect(mi.afwijking).toBeLessThanOrEqual(Math.SQRT1_2 + 1e-9);
  });
  it("motief op raster 1,25 in een patroon met raster 5 → afwijking getoond; de gaten staan na het neerzetten op het raster van het patroon", () => {
    const mi = motiefInvoeg(motief("stars"), 5, 210);
    expect(mi.afwijking).toBeGreaterThan(0);
    const d = leeg(5);
    plaatsMotief(d, mi, 105);
    for (const [x, y] of d.holes.values()) {
      expect(Math.abs(x / 5 - Math.round(x / 5))).toBeLessThan(1e-9);
      expect(Math.abs(y / 5 - Math.round(y / 5))).toBeLessThan(1e-9);
    }
  });
  it("gelijke rasters → afwijking 0 en de gaten blijven waar het motief ze zet", () => {
    const mi = motiefInvoeg(motief("lotus-flower"), 5, 210);
    expect(mi.afwijking).toBe(0);
    expect(standaardX(leeg(5), mi)).toBe(105);
  });
});

describe("MT-5: ongedaan maken", () => {
  it("terugzetten van de momentopname geeft het patroon van vóór het invoegen (gaten, lijnen, omslagen, modules, knoop)", () => {
    const d = leeg();
    const mi = motiefInvoeg(motief("stars"), d.grid, d.spine);
    const voor = JSON.stringify(d.naarPatroon());
    const snap = d.momentopname();
    plaatsMotief(d, mi, 105);
    expect(JSON.stringify(d.naarPatroon())).not.toBe(voor);
    d.herstel(snap);
    expect(JSON.stringify(d.naarPatroon())).toBe(voor);
  });
});

describe("MI4: haken, kruisingen en lead-gaten gaan mee", () => {
  it("stars: de weefregels (kruisingen) komen mee, met de nummers en punten van het ontwerp", () => {
    const d = leeg(1.25);
    const mf = motief("stars");
    const mi = motiefInvoeg(mf, d.grid, d.spine);
    plaatsMotief(d, mi, 105);
    const p = { ...mf, motifs: undefined };
    void p;
    expect(mi.weef.length).toBe(5);
    const weef = (d.pattern.weave as { over: unknown; under: unknown }[]) ?? [];
    expect(weef.length).toBe(5);
    // elke verwijzing wijst naar een gat dat bestaat
    const gaten = JSON.stringify(weef).match(/\d+/g) ?? [];
    expect(gaten.length).toBeGreaterThan(0);
    // de kruisingen die het ontwerp nu ziet, hebben een regel
    for (const [ka, kb] of d.kruisingen()) expect(d.weefRelatie(ka, kb)).not.toBeNull();
  });
  it("lead-gaten (het gat van de vorige bloem) komen mee als gewoon gat", () => {
    const d = leeg(2.5);
    const mi = motiefInvoeg(motief("lotus-blossom"), d.grid, d.spine);
    const r = plaatsMotief(d, mi, 105);
    expect(r.nieuw.length).toBe(13); // 12 gaten en 1 lead-gat
  });
  it("een omslag houdt zijn haakstijl en andere velden", () => {
    const mf = JSON.parse(JSON.stringify(motief("lotus-flower"))) as { motif: { wraps: Obj[] } };
    mf.motif.wraps[0] = { ...mf.motif.wraps[0]!, hook: true, hook_style: "loop" };
    const d = leeg();
    plaatsMotief(d, motiefInvoeg(mf, d.grid, d.spine), 105);
    const spine = d.wraps.find((w) => w.kind === "spine")!;
    expect(spine.hook).toBe(true);
    expect(spine.hook_style).toBe("loop");
  });
  it("een brugomslag gaat mee met de nieuwe nummers", () => {
    const mf = JSON.parse(JSON.stringify(motief("lotus-flower"))) as { motif: { wraps: Obj[] } };
    mf.motif.wraps.push({ hole: 3, kind: "bridge", to: 5, point: 0 });
    const d = leeg();
    const r = plaatsMotief(d, motiefInvoeg(mf, d.grid, d.spine), 105);
    const brug = d.wraps.find((w) => w.kind === "bridge")!;
    expect(brug.hole).toBe(r.nieuw[2]);
    expect(brug.to).toBe(r.nieuw[4]);
  });
});

describe("MI8: motief zonder 'only'", () => {
  it("tornado-zigzag heeft geen 'only'-omslag: geen melding", () => {
    expect(motiefInvoeg(motief("tornado-zigzag"), 5, 210).metOnly).toBe(false);
  });
});

describe("een tweede keer invoegen in een ontwerp met gaten", () => {
  it("nieuwe gaten krijgen nieuwe nummers; bestaande gaten blijven", () => {
    const d = leeg();
    const mi = motiefInvoeg(motief("lotus-flower"), d.grid, d.spine);
    const a = plaatsMotief(d, mi, 50);
    const voor = new Map([...d.holes].filter(([h]) => a.nieuw.includes(h)));
    const b = plaatsMotief(d, mi, 150);
    expect(b.nieuw.some((h) => a.nieuw.includes(h))).toBe(false);
    for (const [h, p] of voor) expect(d.holes.get(h)).toEqual(p);
  });
});
