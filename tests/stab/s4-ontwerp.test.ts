// Plan 0.7, S4: het ontwerpmodel van de Studio (lijst A–E), overgezet uit stabapp tests/test_design.py.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EDGE_TOL, isRand, Ontwerp, OntwerpFout } from "../../src/stab/kern/ontwerp";
import { leesPatroon, type Patroon } from "../../src/stab/kern/patroon";
import { checkSequence } from "../../src/stab/kern/controles";
import { expand } from "../../src/stab/kern/patroon";
import { formatText, write } from "../../src/stab/kern/reeks";
import { kloonJson } from "../../src/stab/kern/json";

const vers = () => Ontwerp.nieuw("Test figure", 210, 40, 2.5, 5);
const gooit = (f: () => unknown, code?: string) => {
  try {
    f();
  } catch (e) {
    expect(e).toBeInstanceOf(OntwerpFout);
    if (code) expect((e as OntwerpFout).code).toBe(code);
    return;
  }
  throw new Error("geen fout");
};

describe("B5: vangen", () => {
  it("eerst gaten, dan randen, dan het raster", () => {
    const d = vers();
    const h = d.voegGatToe(50, 10);
    expect(d.snap(50.9, 10.6)).toMatchObject({ kind: "hole", hole: h });
    expect(d.snap(61.2, 0.4)).toMatchObject({ x: 60, y: 0, kind: "angled", target: "grid" });
    expect(d.snap(50.4, 0.4, undefined, null, h).kind).toBe("spine");
    expect(d.snap(0.3, 12.1)).toMatchObject({ kind: "head", y: 12.5 });
    expect(d.snap(209.8, 7.0).kind).toBe("tail");
    expect(d.snap(33.4, 17.9)).toMatchObject({ x: 32.5, y: 17.5, kind: "grid" });
    expect(d.snap(33.4, 1.6).y).toBe(2.5);
    expect(["spine", "angled"]).toContain(d.snap(33.4, 0.9).kind);
    expect(d.snap(300, 99)).toMatchObject({ x: 210, y: 40 });
  });
  it("B4: Shift houdt 45°", () => {
    const d = vers();
    expect(d.snap(20, 19, undefined, [10, 10])).toMatchObject({ x: 20, y: 20 });
    expect(d.snap(20, 12, undefined, [10, 10])).toMatchObject({ x: 20, y: 10 });
  });
});

describe("B3: een rand geeft een omslag, nooit een gat", () => {
  for (const grid of [1.0, 1.25, 2.5, 5.0, 1.3])
    for (const spine of [210, 297, 270, 233.5])
      for (const edge of ["head", "tail", "spine"] as const)
        it(`raster ${grid}, rug ${spine}, ${edge}`, () => {
          const d = Ontwerp.nieuw("edge", spine, 40, grid);
          const [hx, hy] = [Math.round(spine / 2 / grid) * grid, 8 * grid];
          const a = d.voegGatToe(hx, Math.min(hy, 40));
          const veelvoud = Math.abs(Math.round(spine / grid) * grid - spine) < 1e-9;
          const proeven = {
            head: [
              [0.0, 20],
              [-0.6, 20],
              [0.3 * grid, 20],
              [0.004, 20],
            ],
            tail: [
              [spine, 20],
              [spine + 0.6, 20],
              [spine - (veelvoud ? 0.3 * grid : 0.004), 20],
              [spine - 0.004, 20],
            ],
            spine: [
              [hx, 0.0],
              [hx, -0.6],
              [hx, 0.3 * grid],
              [hx, 0.004],
            ],
          }[edge];
          for (const tol of [0.0, 0.4, 2.0])
            for (const [x, y] of proeven) {
              const s = d.snap(x!, y!, tol, null, a);
              expect(s.kind, `${x} ${y} ${tol}`).toBe(edge);
              const r = d.maakLijnAf(a, s);
              expect(r[0]).toBe("wrap");
              expect(d.wraps[r[1] as number]).toEqual({ hole: a, kind: edge });
              expect(d.holes.size).toBe(1);
              d.verwijderOmslag(r[1] as number);
            }
          const s = d.snap(proeven[1]![0]!, proeven[1]![1]!, 0.4);
          expect(isRand(s)).toBe(true);
          const [k, pt] = d.omslagVanRand(a, s, 0.4);
          d.voegOmslagToe(a, k, pt);
          expect(d.wraps).toEqual([{ hole: a, kind: edge }]);
          for (const x of [0.1, spine - 0.1, spine / 3, 0.49 * grid, spine - 0.49 * grid])
            for (const y of [0.49 * grid, 5.1, 39.9, 0.6 * grid]) {
              const s2 = d.snap(x, y, 0.0);
              if (s2.kind === "grid") {
                expect(s2.x).toBeGreaterThan(EDGE_TOL);
                expect(s2.x).toBeLessThan(spine - EDGE_TOL);
                expect(s2.y).toBeGreaterThan(EDGE_TOL);
              }
            }
        });
});

describe("D1, D2, B6: hoeken en gaten op een rand", () => {
  it("een hoek vraagt; geen gat op een rand", () => {
    const d = vers();
    const a = d.voegGatToe(50, 10);
    const s = d.snap(0.2, 0.3, 0.5);
    expect(s).toMatchObject({ kind: "corner", corner: ["head", "spine"] });
    gooit(() => d.maakLijnAf(a, s), "hoekKiezen");
    expect(d.maakLijnAf(a, s, "spine")).toEqual(["wrap", 0]);
    expect(d.snap(210.4, -0.2, 0.5).corner).toEqual(["tail", "spine"]);
    gooit(() => d.voegGatToe(210, 20), "gatOpRand");
    gooit(() => d.voegGatToe(30, 0), "gatOpRand");
  });
  it("een bestaand randgat: Fix maakt er een omslag van, ongedaan te maken", () => {
    const d = vers();
    const a = d.voegGatToe(50, 10);
    d.holes.set(9, [210, 10]);
    d.lines.push([a, 9]);
    expect(d.randGaten()).toEqual([[9, "tail", a]]);
    const s = d.momentopname();
    d.randGatNaarOmslag(9, "tail", a);
    expect(d.holes.has(9)).toBe(false);
    expect(d.lines).toEqual([]);
    expect(d.wraps).toEqual([{ hole: a, kind: "tail" }]);
    d.herstel(s);
    expect(d.holes.get(9)).toEqual([210, 10]);
    expect(d.lines).toEqual([[a, 9]]);
    expect(d.wraps).toEqual([]);
  });
});

describe("bewerkingen", () => {
  it("gaten houden een rasterstap afstand", () => {
    const d = vers();
    d.voegGatToe(50, 10);
    gooit(() => d.voegGatToe(51, 10), "gatTeDicht");
    d.voegGatToe(52.5, 10);
    gooit(() => d.verplaatsGat(2, 50.5, 10), "gatTeDicht");
  });
  it("gat weg en terug (momentopname) met lijnen, omslagen, knoop en afhechtlijn", () => {
    const d = vers();
    const [a, b, c] = [d.voegGatToe(50, 10), d.voegGatToe(60, 10), d.voegGatToe(70, 10)];
    d.voegLijnToe(a, b);
    d.voegLijnToe(b, c);
    d.voegOmslagToe(b, "spine");
    d.zetKnoop(b);
    d.zetAfhechting(b, c);
    const s = d.momentopname();
    d.verwijderGat(b);
    expect([d.lines, d.wraps, d.knot, d.tie]).toEqual([[], [], null, null]);
    d.herstel(s);
    expect(d.momentopname()).toEqual(s);
  });
  it("lijn en omslag; doorsteken", () => {
    const d = vers();
    const [a, b] = [d.voegGatToe(50, 10), d.voegGatToe(60, 10)];
    d.voegLijnToe(a, b);
    gooit(() => d.voegLijnToe(a, b), "lijnBestaat");
    d.verwijderLijn(a, b);
    expect(d.lines).toEqual([]);
    d.voegLijnToe(a, b);
    const i = d.voegOmslagToe(a, "head");
    gooit(() => d.voegOmslagToe(a, "head"), "omslagBestaat");
    expect(i).toBe(0);
    expect(d.doorsteken(a)).toBe(3);
  });
  it("B8: de afhechtlijn vraagt eerst de knoop en maakt de lijn", () => {
    const d = vers();
    const [a, b] = [d.voegGatToe(50, 10), d.voegGatToe(60, 10)];
    gooit(() => d.zetAfhechting(a, b), "eerstKnoop");
    d.zetKnoop(a);
    d.zetAfhechting(b, a);
    expect(d.tie).toEqual([a, b]);
    expect(d.heeftLijn(a, b)).toBe(true);
  });
  it("B2: de tweede klik maakt lijnen, omslagen en nieuwe gaten", () => {
    const d = vers();
    const a = d.voegGatToe(50, 10);
    const r = d.maakLijnAf(a, d.snap(60, 10));
    expect(r).toEqual(["hole+line", 2, [a, 2]]);
    expect(d.holes.get(2)).toEqual([60, 10]);
    expect(d.maakLijnAf(a, d.snap(50, 0.3))).toEqual(["wrap", 0]);
    expect(d.wraps).toEqual([{ hole: a, kind: "spine" }]);
    expect(d.maakLijnAf(2, d.snap(209.9, 10))[0]).toBe("wrap");
    expect(d.wraps[d.wraps.length - 1]!.kind).toBe("tail");
    expect(d.maakLijnAf(2, d.snap(0.2, 10))[0]).toBe("wrap");
    expect(d.wraps[d.wraps.length - 1]!.kind).toBe("head");
    gooit(() => d.maakLijnAf(a, d.snap(60, 10)), "lijnBestaat");
  });
  it("C7, C5: spiegelen en kopiëren/plakken", () => {
    const d = vers();
    const [a, b] = [d.voegGatToe(50, 10), d.voegGatToe(60, 20)];
    d.voegLijnToe(a, b);
    d.voegOmslagToe(a, "spine");
    d.spiegel([a, b], 100);
    expect(d.holes.get(a)).toEqual([150, 10]);
    expect(d.holes.get(b)).toEqual([140, 20]);
    d.spiegel([a, b], 100);
    const clip = d.kopieerGroep([a, b]);
    const r = d.plakGroep(clip, 20, 0);
    expect(r.new.length).toBe(2);
    expect(d.holes.get(r.new[0]!)).toEqual([70, 10]);
    expect(d.heeftLijn(r.new[0]!, r.new[1]!)).toBe(true);
    expect(d.wraps).toContainEqual({ hole: r.new[0], kind: "spine" });
    // op de originelen: samensmelten (niets nieuws)
    expect(d.plakGroep(clip, 0, 0).new).toEqual([]);
    expect(d.holes.size).toBe(4);
  });
  it("bereikbaar vanaf de knoop", () => {
    const d = vers();
    const [a, b, c] = [d.voegGatToe(50, 10), d.voegGatToe(60, 10), d.voegGatToe(90, 10)];
    d.voegLijnToe(a, b);
    expect(d.bereikbaar().size).toBe(0);
    d.zetKnoop(a);
    expect([...d.bereikbaar()].sort()).toEqual([a, b]);
    expect(d.bereikbaar().has(c)).toBe(false);
  });
});

/** Twee rijen met een brugpaar (vergrendeld), een route, weefregels, modules, wrap_first en koppelingen. */
function wovenLike() {
  const d = Ontwerp.nieuw("Delete test", 210, 40, 5, 5);
  const ids = (
    [
      [50, 10],
      [60, 10],
      [70, 10],
      [80, 10],
      [50, 20],
      [60, 20],
      [70, 20],
      [80, 20],
    ] as const
  ).map(([x, y]) => d.voegGatToe(x, y));
  const [a, b, c, e, f, g, h, i] = ids as [number, number, number, number, number, number, number, number];
  for (const [p, q] of [
    [a, b],
    [b, c],
    [c, e],
    [f, g],
    [g, h],
    [h, i],
    [a, f],
    [b, g],
  ])
    d.voegLijnToe(p!, q!);
  d.voegOmslagToe(a, "spine");
  d.voegOmslagToe(c, "spine");
  d.voegOmslagToe(e, "tail");
  d.voegOmslagToe(i, "tail");
  d.wraps.push({ hole: b, kind: "angled", point: 65.0 });
  d.wraps.push({ hole: e, kind: "bridge", to: i, point: 75.0 });
  d.zetKnoop(a);
  d.zetAfhechting(a, b);
  d.pattern.route = [e, { hole: i, via: "bridge" }];
  d.pattern.weave = [
    { over: [a, f], under: [b, g] },
    { over: { wrap: [b, 65.0] }, under: [c, e] },
    { over: { spine_wrap: c }, under: [h, i] },
  ];
  d.pattern.modules = [
    { name: "top", holes: [a, b, c] },
    { name: "bottom", holes: [f, g, h] },
  ];
  d.pattern.wrap_first = [a, c];
  d.pattern.links = [
    [a, f],
    [c, h],
  ];
  return { d, ids: [a, b, c, e, f, g, h, i] as const };
}

describe("C4: verwijderen", () => {
  it("een gat neemt lijnen, omslagen, weefregels, modules en koppelingen mee", () => {
    const { d, ids } = wovenLike();
    const [a, b, c, , f, g, h, i] = ids;
    const snap = d.momentopname();
    expect(d.verwijderSelectie([b])).toEqual({ holes: 1, lines: 3, wraps: 1, orphans: 0, locked: 0, knot_cleared: false });
    expect(d.tie).toBeNull();
    expect(d.knot).toBe(a);
    expect(d.pattern.weave).toEqual([{ over: { spine_wrap: c }, under: [h, i] }]);
    expect(d.pattern.modules).toEqual([
      { name: "top", holes: [a, c] },
      { name: "bottom", holes: [f, g, h] },
    ]);
    d.herstel(snap);
    expect(d.holes.get(b)).toEqual([60, 10]);
    const r = d.verwijderSelectie([a, b, c]);
    expect(r.holes).toBe(3);
    expect(r.knot_cleared).toBe(true);
    expect(d.pattern.modules).toEqual([{ name: "bottom", holes: [f, g, h] }]);
    expect(d.pattern.wrap_first).toEqual([]);
    expect(d.pattern.links).toEqual([]);
  });
  it("een lijn alleen; wezen; een omslag alleen; de afhechtlijn", () => {
    const { d, ids } = wovenLike();
    const [a, b, c, , f, g, h] = ids;
    expect(d.verwijderSelectie([], [[b, g]])).toEqual({ holes: 0, lines: 1, wraps: 0, orphans: 0, locked: 0, knot_cleared: false });
    expect((d.pattern.weave as unknown[]).length).toBe(2);
    const r = d.verwijderSelectie(
      [],
      [
        [f, g],
        [g, h],
      ],
    );
    expect([r.lines, r.orphans, d.holes.has(g), d.holes.has(f), d.holes.has(h)]).toEqual([2, 1, false, true, true]);
    const idx = d.wraps.findIndex((w) => w.hole === c && w.kind === "spine");
    expect(d.verwijderSelectie([], [], [idx]).wraps).toBe(1);
    expect(d.holes.has(c)).toBe(true);
    d.verwijderSelectie([], [[a, b]]);
    expect(d.tie).toBeNull();
    expect(d.knot).toBe(a);
  });
  it("vergrendelde delen blijven en worden geteld", () => {
    const { d, ids } = wovenLike();
    const [a, , c, e, , , h, i] = ids;
    const brug = d.wraps.findIndex((w) => w.kind === "bridge");
    expect(d.verwijderbaar([e, i], [], [brug])).toBe("alleenVergrendeld");
    expect(d.verwijderbaar()).toBe("nietsTeVerwijderen");
    expect(d.verwijderbaar([a])).toBeNull();
    gooit(() => d.verwijderSelectie([e, i]), "alleenVergrendeld");
    const r = d.verwijderSelectie([c, e, i], [[h, i]], [brug]);
    expect([r.locked, r.holes, d.holes.has(e), d.holes.has(i)]).toEqual([3, 1, true, true]);
    expect(d.wraps.some((w) => w.kind === "bridge")).toBe(true);
    expect(d.wraps).toContainEqual({ hole: e, kind: "tail" });
  });
});

describe("A7: elk patroon heen en terug", () => {
  const map = "tests/stab/referentie/patronen";
  // zoals StabApp: de voorbeelden (de testpatronen kraakteken en tortoise hebben geen knot/tie/wraps-sleutel, die de Studio toevoegt)
  for (const f of readdirSync(map).filter((x) => !["kraakteken-210.json", "tortoise-99.json", "lotus-148.json"].includes(x))) {
    it(f, () => {
      const r = leesPatroon(readFileSync(`${map}/${f}`, "utf8"));
      if (!r.ok) throw new Error();
      const p = r.patroon as Patroon;
      const d = Ontwerp.vanPatroon(p);
      const s = d.momentopname();
      d.herstel(s);
      const uit = d.naarPatroon();
      delete uit.studio;
      expect(JSON.parse(JSON.stringify(uit))).toEqual(JSON.parse(JSON.stringify(p)));
    });
  }
});

describe("D3, D4: schuine omslagen en punten", () => {
  it("doelen op de rug en vangen", () => {
    const d = vers();
    const [a, b] = [d.voegGatToe(50, 10), d.voegGatToe(80, 20)];
    const t = new Map(d.rugDoelen().map(([x, k, n]) => [`${x}|${k}`, n]));
    expect(t.get("50|column")).toBe(`below hole ${a}`);
    expect(t.get("65|fraction")).toBe(`halfway between holes ${a} and ${b}`);
    expect(t.get("60|fraction")).toBe(`1/3 of the way from hole ${a} to hole ${b}`);
    expect(t.has("62.5|grid") && t.has("0|grid") && t.has("210|grid")).toBe(true);
    expect(d.snapSpine(64.6, 1.0)).toMatchObject({ x: 65, kind: "angled", target: "fraction" });
    expect(d.snapSpine(50.3, 1.0, a)).toMatchObject({ kind: "spine", x: 50 });
    expect(d.snapSpine(50.3, 1.0, b)).toMatchObject({ kind: "angled", x: 50, name: `below hole ${a}` });
    const s = d.snapSpine(33.1, 0.5);
    expect(s.x).toBe(32.5);
    expect(s.name!.startsWith("17.5 mm towards the head")).toBe(true);
    expect(d.snapSpine(-3, 0.5).x).toBe(0);
    d.voegOmslagToe(a, "angled", 60.0);
    expect(d.snapSpine(61.3, 1.0)).toMatchObject({ x: 60, target: "point" });
  });
  it("omslagen naar één punt, recht eronder = rugomslag", () => {
    const d = vers();
    const [a, b] = [d.voegGatToe(50, 10), d.voegGatToe(80, 20)];
    const i = d.voegOmslagToe(a, "angled", 65.0);
    const j = d.voegOmslagToe(b, "angled", 65.02);
    expect(d.wraps[j]!.point).toBe(65);
    expect([...d.punten()]).toEqual([[65, [i, j]]]);
    gooit(() => d.voegOmslagToe(a, "angled", 65.0), "omslagBestaat");
    const k = d.voegOmslagToe(a, "angled", 50.0);
    expect(d.wraps[k]).toEqual({ hole: a, kind: "spine" });
    gooit(() => d.voegOmslagToe(a, "angled", 300), "omslagPunt");
    expect(d.puntNaam(65)).toBe(`halfway between holes ${a} and ${b}`);
  });
  it("een punt verplaatsen neemt omslagen en weefregels mee; samensmelten; verwijderen", () => {
    const d = vers();
    const [a, b, c] = [d.voegGatToe(50, 10), d.voegGatToe(80, 20), d.voegGatToe(60, 30)];
    d.voegLijnToe(a, c);
    d.voegLijnToe(c, b);
    d.voegOmslagToe(a, "angled", 65);
    d.voegOmslagToe(b, "angled", 65);
    d.voegOmslagToe(c, "angled", 70);
    d.pattern.weave = [
      { over: [a, c], under: { wrap: [b, 65.0] } },
      { over: { wrap: [a, 65.0] }, under: { wrap: [c, 70.0] } },
    ];
    const s = d.momentopname();
    d.verplaatsPunt(65, 62.5);
    expect([...d.punten().keys()]).toEqual([62.5, 70]);
    expect(d.pattern.weave).toEqual([
      { over: [a, c], under: { wrap: [b, 62.5] } },
      { over: { wrap: [a, 62.5] }, under: { wrap: [c, 70.0] } },
    ]);
    d.verplaatsPunt(62.5, 70);
    expect([...d.punten().keys()]).toEqual([70]);
    gooit(() => d.verplaatsPunt(70, 250), "puntBuitenRug");
    d.herstel(s);
    const r = d.verwijderSelectie([], [], [], [65]);
    expect([r.wraps, r.holes, d.pattern.weave]).toEqual([2, 0, []]);
  });
  it("B11: een groep verplaatsen neemt punten mee; samensmelten herkoppelt weefregels", () => {
    const d = vers();
    const [a, b, c] = [d.voegGatToe(50, 10), d.voegGatToe(80, 20), d.voegGatToe(60, 30)];
    d.voegLijnToe(a, b);
    d.voegLijnToe(b, c);
    d.voegOmslagToe(a, "angled", 65);
    d.voegOmslagToe(b, "angled", 65);
    d.pattern.weave = [{ over: [a, b], under: { wrap: [b, 65.0] } }];
    expect(d.voorbeeldVerplaatsen([a, b], 150, 0).blocked.length).toBeGreaterThan(0);
    d.verplaatsGroep([a, b], 10, 0);
    expect([...d.punten().keys()]).toEqual([75]);
    expect((d.pattern.weave as { under: unknown }[])[0]!.under).toEqual({ wrap: [b, 75] });
    d.verplaatsGroep([a], 0, 20);
    expect(d.holes.has(a)).toBe(false);
    expect(d.wraps.some((w) => w.hole === c && w.kind === "angled")).toBe(true);
  });
});

function trechter() {
  const d = Ontwerp.nieuw("Funnel", 210, 40, 2.5);
  for (const [x, y] of [
    [97.5, 25],
    [107.5, 20],
    [87.5, 15],
    [117.5, 10],
    [102.5, 25],
    [92.5, 20],
    [112.5, 15],
    [82.5, 10],
  ])
    d.voegGatToe(x!, y!);
  for (const [a, b] of [
    [1, 2],
    [2, 3],
    [3, 4],
    [1, 5],
    [5, 6],
    [6, 7],
    [7, 8],
  ])
    d.voegLijnToe(a!, b!);
  for (const h of [1, 2, 3, 4, 8, 7, 6, 5]) d.voegOmslagToe(h, "angled", 100.0);
  d.voegOmslagToe(4, "spine");
  d.voegOmslagToe(8, "spine");
  d.zetKnoop(1);
  d.zetAfhechting(1, 5);
  return d;
}

describe("D5: haakstijlen", () => {
  it("per punt en per omslag; de kern naait ermee", () => {
    const d = trechter();
    expect(d.puntHaak(100)).toBe("twist");
    d.zetPuntHaak(100, "loop");
    expect(d.puntHaak(100)).toBe("loop");
    const inst = expand(d.naarPatroon() as Patroon);
    const txt = write(inst).flatMap((s) => s.wraps).join("\n");
    expect(txt).toContain("cross under the loop from 1, pull tight");
    const i = d.punten().get(100)![2]!;
    d.zetOmslagHaak(i, "twist");
    expect(d.puntHaak(100)).toBe("mixed");
    d.zetOmslagHaak(i, null);
    expect(d.wraps[i]!.hook_style).toBeUndefined();
    d.zetOmslagHaakAan(i, false);
    expect(d.wraps[i]!.hook).toBe(false);
    gooit(() => d.zetPuntHaak(100, "through"), "haakstijl");
  });
});

describe("G4, G5: modules, notities, koppelingen", () => {
  it("modules maken, hernoemen, verplaatsen, verwijderen", () => {
    const d = trechter();
    expect(d.voegModuleToe("funnel 1", [4, 1, 2, 3])).toBe(0);
    d.voegModuleToe("rest", [5, 6, 7, 8, 99]);
    expect(d.modules()[1]).toEqual({ name: "rest", holes: [5, 6, 7, 8] });
    d.voegModuleToe("top", [1, 5]);
    expect(d.modules().map((m) => m.holes)).toEqual([
      [2, 3, 4],
      [6, 7, 8],
      [1, 5],
    ]);
    d.voegModuleToe("all of rest", [6, 7, 8]);
    expect(d.modules().map((m) => m.name)).toEqual(["funnel 1", "top", "all of rest"]);
    d.hernoemModule(1, "  crown ");
    d.verplaatsModule(2, 0);
    expect(d.modules().map((m) => m.name)).toEqual(["all of rest", "funnel 1", "crown"]);
    d.verwijderModule(0);
    gooit(() => d.voegModuleToe("", [1]), "moduleNaam");
    gooit(() => d.voegModuleToe("x", []), "moduleGaten");
    const txt = formatTekst(d);
    expect(txt).toContain("funnel 1");
    expect(txt).toContain("crown");
  });
  it("notities en koppelingen", () => {
    const d = trechter();
    d.zetNotitie("reading", "eight holes in a funnel");
    d.zetNotitie("thread", "waxed linen");
    d.hernoemNotitie("thread", "material");
    expect(Object.keys(d.notities())).toEqual(["reading", "material"]);
    expect(Ontwerp.leesKoppelingen("1-2, 3–4 7-8")).toEqual([
      [1, 2],
      [3, 4],
      [7, 8],
    ]);
    gooit(() => Ontwerp.leesKoppelingen("1-2-3"), "koppelingVorm");
    d.zetKoppelingen([
      [1, 2],
      [5, 6],
    ]);
    gooit(() => d.zetKoppelingen([[1, 3]]), "koppelingLijn");
    gooit(() => d.zetKoppelingen([[1, 42]]), "koppelingGat");
    const e = vers();
    e.zetKoppelingen([]);
    expect("links" in e.pattern).toBe(false);
  });
});

describe("E1–E3: weven", () => {
  it("een nieuwe draad weeft om en om; omdraaien; erop", () => {
    const d = vers();
    const [a, b, c, e, f, g] = [d.voegGatToe(50, 20), d.voegGatToe(90, 20), d.voegGatToe(60, 10), d.voegGatToe(60, 30), d.voegGatToe(80, 10), d.voegGatToe(80, 30)];
    d.voegLijnToe(c, e);
    d.voegLijnToe(f, g);
    d.voegLijnToe(a, b);
    expect(d.kruisingen().length).toBe(2);
    expect(d.autoWeef(["line", a, b])).toBe(2);
    expect(d.weefRelatie(["line", a, b], ["line", c, e])).toBe("under");
    expect(d.weefRelatie(["line", a, b], ["line", f, g])).toBe("over");
    expect(d.draadWeefToestand(["line", a, b])).toBe("plain");
    d.draaiWeef(["line", a, b], ["line", c, e]);
    expect(d.weefRelatie(["line", a, b], ["line", c, e])).toBe("over");
    d.zetWeefAchter(["line", a, b], ["line", c, e], "swap");
    expect((d.pattern.weave as { back?: string }[]).some((w) => w.back === "swap")).toBe(true);
    expect(d.wisWeef(["line", a, b])).toBe(2);
    expect(d.draadWeefToestand(["line", a, b])).toBe("top");
  });
});

describe("A3: een getekend ontwerp naaien en bewaren", () => {
  it("de trechter is naaibaar, wordt hernummerd en doorstaat de controles", () => {
    const d = trechter();
    expect(d.naaibaar()).toBe(true);
    const p = d.bewaarPatroon() as Patroon;
    const inst = expand(kloonJson(p));
    expect(checkSequence(inst, write(inst))).toEqual([]);
  });
});

function formatTekst(d: Ontwerp): string {
  const inst = expand(d.naarPatroon() as Patroon);
  return formatText(inst, write(inst));
}
