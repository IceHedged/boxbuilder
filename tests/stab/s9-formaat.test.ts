// Plan 0.7.2, deel G (FW1–FW10, FT-1 t/m FT-6): rugmaat en bindingsdiepte van een bestaand patroon wijzigen (kern).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sleutels, leesJson } from "../../src/stab/kern/json";
import { expand, isInstance, sizesOf, type Patroon } from "../../src/stab/kern/patroon";
import { Ontwerp, OntwerpFout } from "../../src/stab/kern/ontwerp";
import { formaatVoorbeeld, huidigeDiepte, kanVerdelen, kopieTitel, maten, pasFormaatToe, standaardMethode, wijzigFormaat, type FormaatOpties } from "../../src/stab/kern/formaat";

type Obj = Record<string, unknown>;
const ref = (naam: string) => leesJson(readFileSync(`tests/stab/referentie/patronen/${naam}.json`, "utf8")) as Patroon;
const lotus = () => ref("lotus");
const opt = (extra: Partial<FormaatOpties> = {}): FormaatOpties => ({ rug: 210, diepte: 15, langsRug: "midden", inDiepte: "vast", ...extra });
const gatenVan = (p: Patroon) => Object.fromEntries(Object.entries(expand(p, sizesOf(p)[0]).holes)) as Record<string, [number, number]>;
const punten = (inst: { holes: Record<string, number[]> }) => Object.values(inst.holes).map(([x, y]) => `${x},${y}`).sort();

/** Een getekend patroon (geen layout): 5 gaten, hoofd-, staart-, rug- en schuine omslagen, een haak, een weefregel. */
function tekenpatroon(): Patroon {
  return {
    name: "proef",
    title: "Proef",
    designer: "test",
    status: "draft",
    spine: 210,
    grid: 2.5,
    block: 5,
    holes: { "1": [40, 7.5], "2": [80, 12], "3": [105, 7.5], "4": [130, 12], "5": [170, 7.5] },
    lines: [[1, 2], [2, 3], [3, 4], [4, 5]],
    knot: 1,
    tie: [1, 2],
    wraps: [
      { hole: 1, kind: "head" },
      { hole: 5, kind: "tail" },
      { hole: 3, kind: "spine", hook: true, hook_style: "loop" },
      { hole: 2, kind: "angled", point: 60 },
      { hole: 4, kind: "angled", point: 150 },
    ],
    weave: [{ over: [1, 2], under: { wrap: [2, 60] }, back: "same" }],
    modules: [{ name: "alles", holes: [1, 2, 3, 4, 5] }],
    studio: { grid: 2.5, depth: 15, zoom: null, reference: null, drill: 1.5 },
  } as Patroon;
}

describe("FW2, FW3: wat kan en wat is de standaard", () => {
  it("een patroon met layout: opnieuw verdelen is de standaard en kan; een getekend patroon: vast in het midden, verdelen kan niet", () => {
    expect(kanVerdelen(lotus())).toBe(true);
    expect(standaardMethode(lotus())).toBe("verdelen");
    expect(kanVerdelen(tekenpatroon())).toBe(false);
    expect(standaardMethode(tekenpatroon())).toBe("midden");
  });
  it("maten en bindingsdiepte van het patroon", () => {
    expect(maten(lotus())).toEqual([297, 210]);
    expect(maten(tekenpatroon())).toEqual([210]);
    expect(huidigeDiepte(tekenpatroon())).toBe(15);
  });
  it("de grenzen: rugmaat 50–1000 en bindingsdiepte 5–200", () => {
    for (const bad of [{ rug: 49 }, { rug: 1001 }, { diepte: 4 }, { diepte: 201 }, { rug: NaN }])
      expect(() => wijzigFormaat(tekenpatroon(), opt(bad))).toThrow(OntwerpFout);
  });
  it("opnieuw verdelen en maat toevoegen kunnen niet bij een getekend patroon", () => {
    expect(() => wijzigFormaat(tekenpatroon(), opt({ langsRug: "verdelen" }))).toThrow(/formaatVerdelen/);
    expect(() => wijzigFormaat(tekenpatroon(), opt({ toevoegen: true }))).toThrow(/formaatToevoegen/);
  });
});

describe("FT-1: opnieuw verdelen (layout)", () => {
  it("lotus 210 → 297, opnieuw verdelen → dezelfde gaten als de kern geeft voor lotus op 297 (layout fill)", () => {
    const p = lotus();
    const r = wijzigFormaat(p, { rug: 297, diepte: 35, langsRug: "verdelen", inDiepte: "vast", maat: 210 });
    expect(punten(expand(r.patroon, 297) as never)).toEqual(punten(expand(p, 297) as never));
  });
  it("ook als de nieuwe maat nog niet in het bestand staat: de dichtheid blijft gelijk (7 bloemen op 210 → 10 op 297)", () => {
    const p = lotus();
    (p.layout as Obj).count = { "210": 7 };
    const r = wijzigFormaat(p, { rug: 297, diepte: 35, langsRug: "verdelen", inDiepte: "vast", maat: 210 });
    expect(((r.patroon.layout as Obj).count as Record<string, number>)["297"]).toBe(10);
    expect(sizesOf(r.patroon)).toEqual([297]); // de oude maat is veranderd, niet toegevoegd
    expect(punten(expand(r.patroon, 297) as never)).toEqual(punten(expand(lotus(), 297) as never));
  });
  it("lotus 297 → 210 geeft dezelfde 7 bloemen als het bestand", () => {
    const r = wijzigFormaat(lotus(), { rug: 210, diepte: 35, langsRug: "verdelen", inDiepte: "vast", maat: 297, toevoegen: false });
    expect(((r.patroon.layout as Obj).count as Record<string, number>)["210"]).toBe(7);
  });
  it("de oorspronkelijke invoer verandert niet", () => {
    const p = lotus();
    const voor = JSON.stringify(p);
    wijzigFormaat(p, { rug: 148, diepte: 35, langsRug: "verdelen", inDiepte: "vast", maat: 210 });
    expect(JSON.stringify(p)).toBe(voor);
  });
  it("een layout met placements: even veel plaatsingen als dichtheid vraagt, gelijk verdeeld, motieven in dezelfde volgorde", () => {
    const p = lotus();
    const fl = (p.motifs as Obj).flower;
    (p.motifs as Obj).tweede = fl;
    p.layout = { placements: { "210": [{ motif: "flower", x: 30 }, { motif: "tweede", x: 90 }, { motif: "flower", x: 150 }, { motif: "tweede", x: 190 }] } };
    const r = wijzigFormaat(p, { rug: 105, diepte: 35, langsRug: "verdelen", inDiepte: "vast", maat: 210 });
    const pl = (r.patroon.layout as { placements: Record<string, { motif: string; x: number }[]> }).placements["105"]!;
    expect(pl.map((x) => x.motif)).toEqual(["flower", "tweede"]);
    expect(pl.map((x) => x.x)).toEqual([26.25, 78.75]);
  });
  it("een eigen schaal per maat (unit) gaat mee naar de nieuwe maat", () => {
    const p = ref("marionette-reconstructed");
    const r = wijzigFormaat(p, { rug: 250, diepte: 35, langsRug: "verdelen", inDiepte: "vast", maat: 210, toevoegen: true });
    expect((r.patroon.unit as Record<string, number>)["250"]).toBe(9);
  });
});

describe("FT-2: langs de rug (getekend patroon)", () => {
  it("210 → 148, vast in het midden → elk gat op x − 31 (het midden 105 → 74); y gelijk", () => {
    const p = tekenpatroon();
    const r = wijzigFormaat(p, opt({ rug: 148 }));
    const nu = r.patroon.holes as Record<string, number[]>;
    for (const [h, [x, y]] of Object.entries(p.holes as Record<string, number[]>)) expect(nu[h]).toEqual([x! - 31, y]);
    expect(nu["3"]![0]).toBe(74);
    expect(r.patroon.spine).toBe(148);
    expect(r.afwijking).toBe(0);
  });
  it("vast vanaf kop → x gelijk; vast vanaf staart → x − 62", () => {
    const p = tekenpatroon();
    expect((wijzigFormaat(p, opt({ rug: 148, langsRug: "kop" })).patroon.holes as Record<string, number[]>)["5"]).toEqual([170, 7.5]);
    expect((wijzigFormaat(p, opt({ rug: 148, langsRug: "staart" })).patroon.holes as Record<string, number[]>)["5"]).toEqual([108, 7.5]);
  });
  it("schalen → x × 148/210, daarna op het raster; de grootste afwijking wordt getoond (FW5)", () => {
    const p = tekenpatroon();
    const r = wijzigFormaat(p, opt({ rug: 148, langsRug: "schalen" }));
    const nu = r.patroon.holes as Record<string, number[]>;
    let max = 0;
    for (const [h, [x, y]] of Object.entries(p.holes as Record<string, number[]>)) {
      const exact = (x! * 148) / 210;
      const raster = Math.round(exact / 2.5) * 2.5;
      expect(nu[h]![0]).toBeCloseTo(raster, 9);
      max = Math.max(max, Math.hypot(raster - exact, nu[h]![1]! - y!));
    }
    expect(r.afwijking).toBeCloseTo(max, 6);
    expect(r.afwijking).toBeGreaterThan(0);
  });
  it("schalen zonder afwijking (de gaten vallen al op het raster) meldt 0", () => {
    const p = tekenpatroon();
    p.holes = { "1": [50, 7.5], "2": [100, 7.5] };
    p.lines = [[1, 2]];
    p.wraps = [];
    p.weave = [];
    p.modules = [];
    p.tie = [1, 2];
    expect(wijzigFormaat(p, opt({ rug: 105, langsRug: "schalen" })).afwijking).toBe(0);
  });
});

describe("FT-3: in de diepte", () => {
  it("bindingsdiepte 15 → 10, vast: y gelijk; het gat op d 12 is rood in het voorbeeld", () => {
    const p = tekenpatroon();
    const v = formaatVoorbeeld(p, opt({ diepte: 10 }));
    expect((v.patroon.holes as Record<string, number[]>)["2"]).toEqual([80, 12]);
    expect(v.rood.has(2)).toBe(true);
    expect(v.rood.has(1)).toBe(false);
    expect((v.patroon.studio as Obj).depth).toBe(10);
  });
  it("schalen → d × 10/15 (op het raster)", () => {
    const r = wijzigFormaat(tekenpatroon(), opt({ diepte: 10, inDiepte: "schalen" }));
    const nu = r.patroon.holes as Record<string, number[]>;
    expect(nu["1"]![1]).toBe(5); // 7,5 × 2/3 = 5
    expect(nu["2"]![1]).toBe(7.5); // 12 × 2/3 = 8 → raster 7,5
    expect(r.afwijking).toBeCloseTo(0.5, 6);
  });
  it("een gat buiten de rug is rood (kort patroon na vast vanaf kop)", () => {
    const v = formaatVoorbeeld(tekenpatroon(), opt({ rug: 100, langsRug: "kop" }));
    expect([...v.rood].sort()).toEqual([3, 4, 5]); // x = 105, 130, 170 > 100
  });
  it("zonder wijziging van de diepte krijgt een patroon zonder studio-blok er een met het raster van het patroon", () => {
    const p = tekenpatroon();
    delete p.studio;
    const r = wijzigFormaat(p, opt({ diepte: 20 }));
    expect(r.patroon.studio).toMatchObject({ grid: 2.5, depth: 20 });
    expect(Ontwerp.vanPatroon(r.patroon).grid).toBe(2.5);
  });
});

describe("FT-4: Toepassen is één stap in Ongedaan maken", () => {
  it("pasFormaatToe verandert het open ontwerp; de momentopname van vóór terugzetten geeft alles terug (ook de rugmaat)", () => {
    const d = Ontwerp.vanPatroon(tekenpatroon());
    const voor = JSON.stringify(d.naarPatroon());
    const snap = d.momentopname();
    const r = wijzigFormaat(d.naarPatroon() as Patroon, opt({ rug: 148, diepte: 10 }));
    pasFormaatToe(d, r);
    expect(d.spine).toBe(148);
    expect(d.depth).toBe(10);
    expect(JSON.stringify(d.naarPatroon())).not.toBe(voor);
    d.herstel(snap);
    expect(JSON.stringify(d.naarPatroon())).toBe(voor);
    expect(d.spine).toBe(210);
  });
  it("de titel van een kopie: '<titel> <maat>'", () => {
    expect(kopieTitel(tekenpatroon(), 148)).toBe("Proef 148");
  });
});

describe("FT-5: meer maten", () => {
  const tweeMaten = () => {
    const p = lotus();
    (p.layout as Obj).count = { "99": 3, "210": 7 };
    return p;
  };
  it("Maat toevoegen 148 → drie maten; 99 en 210 gelijk", () => {
    const p = tweeMaten();
    const r = wijzigFormaat(p, { rug: 148, diepte: 35, langsRug: "verdelen", inDiepte: "vast", toevoegen: true });
    expect(sizesOf(r.patroon).sort((a, b) => a - b)).toEqual([99, 148, 210]);
    for (const m of [99, 210]) expect(punten(expand(r.patroon, m) as never)).toEqual(punten(expand(p, m) as never));
    expect(((r.patroon.layout as Obj).count as Record<string, number>)["148"]).toBe(4); // dichtheid van de dichtstbijzijnde maat (99): 3 × 148/99
  });
  it("de volgorde van de maten in het bestand blijft: de eerste maat blijft de eerste", () => {
    const r = wijzigFormaat(tweeMaten(), { rug: 148, diepte: 35, langsRug: "verdelen", inDiepte: "vast", toevoegen: true });
    expect(sleutels((r.patroon.layout as { count: object }).count)).toEqual(["99", "210", "148"]);
  });
  it("toevoegen van een maat die er al is: niets verandert, met een melding", () => {
    expect(() => wijzigFormaat(tweeMaten(), { rug: 210, diepte: 35, langsRug: "verdelen", inDiepte: "vast", toevoegen: true })).toThrow(/formaatBestaat/);
  });
  it("de maat die verandert: 210 → 148 laat 99 staan", () => {
    const r = wijzigFormaat(tweeMaten(), { rug: 148, diepte: 35, langsRug: "verdelen", inDiepte: "vast", maat: 210 });
    expect(sizesOf(r.patroon).sort((a, b) => a - b)).toEqual([99, 148]);
  });
});

describe("FT-6: omslagen, haken en kruisingen gaan mee", () => {
  const telling = (p: Patroon) => {
    const d = Ontwerp.vanPatroon(p);
    const soorten: Record<string, number> = {};
    for (const w of d.wraps) soorten[w.kind] = (soorten[w.kind] ?? 0) + 1;
    return { soorten, haken: d.wraps.filter((w) => w.hook || w.hook_style).length, kruisingen: d.kruisingen().length, weef: ((d.pattern.weave as unknown[]) ?? []).length, lijnen: d.lines.length };
  };
  for (const methode of ["midden", "kop", "staart"] as const)
    it(`tortoise 99 → 210 (${methode}): elk aantal omslagen, haken en kruisingen gelijk`, () => {
      const p = ref("tortoise-99");
      const r = wijzigFormaat(p, { rug: 210, diepte: huidigeDiepte(p), langsRug: methode, inDiepte: "vast" });
      expect(telling(r.patroon)).toEqual(telling(p));
      expect(r.patroon.spine).toBe(210);
    });
  it("een omslag rond kop of staart blijft aan de kop of de staart; schuine punten gaan mee met de gaten", () => {
    const r = wijzigFormaat(tekenpatroon(), opt({ rug: 148 }));
    const w = r.patroon.wraps as { hole: number; kind: string; point?: number; hook?: boolean; hook_style?: string }[];
    expect(w.find((x) => x.kind === "head")).toEqual({ hole: 1, kind: "head" });
    expect(w.find((x) => x.kind === "tail")).toEqual({ hole: 5, kind: "tail" });
    expect(w.filter((x) => x.kind === "angled").map((x) => x.point)).toEqual([29, 119]);
    expect(w.find((x) => x.kind === "spine")).toMatchObject({ hook: true, hook_style: "loop" });
    // de weefregel verwijst naar het verschoven punt
    expect((r.patroon.weave as Obj[])[0]).toEqual({ over: [1, 2], under: { wrap: [2, 29] }, back: "same" });
  });
  it("een lijn tussen twee gaten blijft tussen dezelfde gaten; knoop, afhechting en modules blijven", () => {
    const r = wijzigFormaat(tekenpatroon(), opt({ rug: 148 }));
    expect(r.patroon.lines).toEqual([[1, 2], [2, 3], [3, 4], [4, 5]]);
    expect([r.patroon.knot, r.patroon.tie]).toEqual([1, [1, 2]]);
    expect(r.patroon.modules).toEqual([{ name: "alles", holes: [1, 2, 3, 4, 5] }]);
  });
});

describe("FW10: het patroonbestand houdt zijn vorm (B4)", () => {
  it("een getekend patroon blijft een instance; een patroon met layout blijft een patroon met motieven", () => {
    expect(isInstance(wijzigFormaat(tekenpatroon(), opt({ rug: 148 })).patroon)).toBe(true);
    const r = wijzigFormaat(lotus(), { rug: 148, diepte: 35, langsRug: "verdelen", inDiepte: "vast", maat: 210 });
    expect(isInstance(r.patroon)).toBe(false);
    expect(Object.keys(r.patroon).sort()).toEqual([...Object.keys(lotus()), "studio"].sort());
  });
});
