// Plan 0.7, S3b: de regressietests van de skill (stab-binding/scripts/run_tests.py), overgezet naar de TypeScript-kern.
// Eén `it` per controle van run_tests.py; PDF-controles op de tekst van de SVG-pagina's in plaats van pdftotext.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkGeometry, checkSequence } from "../../src/stab/kern/controles";
import { calc } from "../../src/stab/kern/draad";
import { validate } from "../../src/stab/kern/motief";
import { crossings, expand, holesOf, itemKey, itemKeyStr, leesPatroon, minSpacing, moduleBase, modulesRepeat, renumber, type Instance, type Patroon } from "../../src/stab/kern/patroon";
import { describe as punt } from "../../src/stab/kern/punten";
import { formatText, parseText, STRINGS, stepsEqual, write } from "../../src/stab/kern/reeks";
import { G, maakHandleiding, modulesText, sequenceItems } from "../../src/stab/teken/handleiding";
import { schetsSvg } from "../../src/stab/teken/schets";
import { maakStappenblad } from "../../src/stab/teken/stappenblad";
import { DRAAD, RAND } from "../../src/stab/teken/svg";
import { diagramNumbers, maakTemplate, PREVIEW_RATIO, TEXT } from "../../src/stab/teken/template";
import { Frame, Pagina } from "../../src/stab/teken/svg";
import { numW } from "../../src/stab/teken/labels";
import { svgTeksten } from "./helpers/pdfvergelijk";

const REF = "tests/stab/referentie";
const lees = (naam: string): Patroon => {
  const r = leesPatroon(readFileSync(`${REF}/patronen/${naam}.json`, "utf8"));
  if (!r.ok) throw new Error(r.fouten.join("; "));
  return r.patroon;
};
const tekstVan = (svgs: string[]) => svgs.flatMap((s) => svgTeksten(s).map((t) => t.tekst)).join(" ");

describe("run_tests.py: lotus en tornado tegen de gezaaide referenties", () => {
  const refHoles = JSON.parse(readFileSync(`${REF}/skill/reference_holes.json`, "utf8")) as Record<string, Record<string, [number, number]>>;
  for (const [name, size, key, seqref, cut] of [
    ["lotus", 297, "lotus_297", "lotus_sequence_297_reference.txt", 350],
    ["lotus", 210, "lotus_210", "lotus_sequence_210_reference.txt", 250],
    ["tornado-spaced", 210, "tornado_210", "tornado-spaced_sequence_210_reference.txt", 395],
  ] as const) {
    const inst = expand(lees(name), size);
    const steps = write(inst);
    it(`${name} ${size}: gatposities zoals de genaaide template`, () => {
      const bad = Object.entries(inst.holes).filter(([h, v]) => Math.abs(v[0] - refHoles[key]![h]![0]) > 0.05 || Math.abs(v[1] - refHoles[key]![h]![1]) > 0.05);
      expect(bad).toEqual([]);
    });
    it(`${name} ${size}: de schrijver geeft de referentiereeks stap voor stap`, () => {
      expect(stepsEqual(steps, parseText(readFileSync(`${REF}/skill/${seqref}`, "utf8")))).toEqual([]);
    });
    it(`${name} ${size}: reekscontrole, draad ${cut} cm, template zonder problemen, handleiding EN/NL, schets`, () => {
      expect(checkSequence(inst, steps)).toEqual([]);
      const t = calc(inst, steps);
      expect(t.cut_cm).toBe(cut);
      expect(maakTemplate(inst, t).problemen).toEqual([]);
      for (const lang of ["en", "nl"] as const) expect(maakHandleiding(inst, steps, t, lang).problemen).toEqual([]);
      expect(schetsSvg(inst).startsWith("<svg")).toBe(true);
    });
  }
});

describe("run_tests.py: weven, bruggen, lead-gaten, rails", () => {
  it("marionette: haken en weven, lopen in volgorde, punten in derden, afhechten om de kop, 30 kruisingen", () => {
    for (const size of [297, 210]) {
      const inst = expand(lees("marionette-reconstructed"), size);
      const steps = write(inst);
      expect(checkSequence(inst, steps)).toEqual([]);
      const txt = formatText(inst, steps);
      expect(txt).toContain("weaving through loops from 4, 3 and 2 (over, under, over)");
      expect(txt).toContain("back through loops from 2, 3 and 4 (over, under, over)");
      expect(txt).toContain("cross under the loop from 1, pull tight");
      expect(txt).toContain("1/3 of the way from hole 4 to hole 5");
      expect(txt).toContain("below hole 5");
      expect(txt.split("\n").slice(3).join("\n")).not.toContain(" mm");
      expect(txt).toContain("wrap around the head edge to the front and tie off");
      const g = checkGeometry(inst, 5, 5, steps);
      expect(g.crossings_without_hole).toBe(30);
      expect(g.crossings_unspecified).toEqual([]);
    }
  });
  it("stars: prev-lijnen en lead-gat, elk blok nummers, kruisingen gespecificeerd", () => {
    for (const [size, nh] of [
      [210, 16],
      [297, 22],
    ] as const) {
      const inst = expand(lees("stars-reconstructed"), size);
      const steps = write(inst);
      expect(Object.keys(inst.holes).length).toBe(nh);
      expect(checkSequence(inst, steps)).toEqual([]);
      for (const m of inst.modules.map((x) => x.holes)) expect(m).toEqual(Array.from({ length: m.length }, (_, i) => m[0]! + i));
      expect(checkGeometry(inst, 5, 5, steps).crossings_unspecified).toEqual([]);
    }
  });
  it("plugs: rugomslagen als weefitems binnen een motief", () => {
    const plug = {
      holes: { "1": [-20, 30], "2": [-20, 7.5], "3": [20, 7.5], "4": [20, 30], "5": [10, 30], "6": [10, 15], "7": [-10, 15], "8": [-10, 30], "9": [0, 30], "10": [0, 22.5] },
      lines: [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [1, 8], [9, 5]],
      wraps: [
        { hole: 1, kind: "head", only: "first" },
        { hole: 7, kind: "spine" },
        { hole: 6, kind: "spine" },
        { hole: 4, kind: "tail", only: "last" },
      ],
      weave: [
        { over: { spine_wrap: 7 }, under: [2, 3] },
        { over: { spine_wrap: 6 }, under: [2, 3] },
      ],
      entry: 1,
      exit: 4,
      tie_local: [1, 8],
    };
    const inst = expand({ name: "plugs", grid: 2.5, motifs: { plug }, layout: { mode: "pitch", motif: "plug", pitch: 50, count: { "210": 3 } } } as Patroon, 210);
    expect(JSON.stringify(inst.weave)).toContain("spine_wrap");
    expect(checkSequence(inst, write(inst))).toEqual([]);
  });
  it("woven: bruggen, naalden om en om, de laatste twee recht door; weven door de rugomslagen; terug te lezen", () => {
    const inst = expand(lees("woven-reconstructed"), 210);
    const steps = write(inst);
    expect(checkSequence(inst, steps)).toEqual([]);
    const txt = formatText(inst, steps);
    expect(stepsEqual(steps, parseText(txt))).toEqual([]);
    const br = steps.flatMap((s) => s.wrap_data).filter((w) => w.kind === "bridge");
    expect(br.length).toBe(10);
    expect(br.slice(1, 8).map((w) => w.needle)).toEqual(["LEFT", "RIGHT", "LEFT", "RIGHT", "LEFT", "RIGHT", "LEFT"]);
    expect([br[8]!.hook_kind, br[9]!.hook_kind]).toEqual(["through", "through"]);
    expect(txt).toContain("weaving through the spine wraps of 2, 3, 4, 5 and 6 (under, over, under, over, under)");
    expect(txt).toContain("(over, under, over, under, over) to 13");
    expect(maakStappenblad(inst, steps, calc(inst, steps), 3).verslag.split).toBe(20);
  });
  it("rails: kabelband met 3 rails en de afhechting op de stengel; geweven X tussen kopieën", () => {
    const band = {
      name: "band",
      grid: 1.25,
      block: 5,
      motifs: {
        m: {
          holes: { "1": [0, 18.75], "2": [-7.5, 12.5], "3": [-7.5, 25], "4": [7.5, 12.5], "5": [7.5, 25] },
          lines: [[1, 2], [1, 3], [1, 4], [1, 5]],
          rails: [[4, 2], [5, 3]],
          wraps: [
            { hole: 2, kind: "spine" },
            { hole: 4, kind: "spine" },
          ],
          weave: [],
          entry: 1,
          exit: 1,
          tie_local: "stem",
        },
      },
      layout: { placements: { "210": [32.5, 105, 177.5].map((x) => ({ motif: "m", x })) } },
    } as unknown as Patroon;
    let inst = expand(band, 210);
    expect(inst.rails!.length).toBe(4);
    expect(inst.tie).toEqual([1, 6]);
    expect(checkSequence(inst, write(inst))).toEqual([]);
    const lat = {
      name: "lat",
      grid: 5,
      block: 5,
      motifs: {
        m: {
          holes: { "1": [0, 15], "2": [0, 25] },
          lines: [[1, 2]],
          rails: [[2, 2], [1, 2], [2, 1]],
          wraps: [{ hole: 1, kind: "spine" }],
          weave: [{ over: { rail: [2, 1] }, under: { rail: [1, 2] } }],
          entry: 1,
          exit: 1,
          tie_local: "stem",
        },
      },
      layout: { placements: { "210": [85, 105, 125].map((x) => ({ motif: "m", x })) } },
    } as unknown as Patroon;
    inst = expand(lat, 210);
    expect(inst.weave.length).toBe(2);
    expect(checkSequence(inst, write(inst))).toEqual([]);
    const paren = inst.weave.map((w) => new Set([itemKeyStr(itemKey(w.over)), itemKeyStr(itemKey(w.under))]));
    for (const [a, b] of crossings(inst)) expect(paren.some((s) => s.has(itemKeyStr(a)) && s.has(itemKeyStr(b)))).toBe(true);
  });
});

describe("run_tests.py: punten, nummering, terug lezen", () => {
  it("punten: onder een gat, halverwege, derden, kwarten, gemeten", () => {
    const inst = expand(lees("tornado-spaced"), 210);
    expect(punt(inst, 22.5)[0]).toBe("below hole 1");
    expect(punt(inst, 25.0)[0]).toBe("halfway between holes 1 and 5");
    expect(punt(inst, 20.0)[0]).toBe("halfway between holes 6 and 1");
    const two = { spine: 210, holes: { "1": [60.0, 30.0], "2": [72.0, 30.0] }, wraps: [] } as unknown as Instance;
    expect(punt(two, 64.0)[0]).toBe("1/3 of the way from hole 1 to hole 2");
    expect(punt(two, 69.0)[0]).toBe("3/4 of the way from hole 1 to hole 2");
    const [t, simple] = punt(two, 61.6);
    expect(simple).toBe(false);
    expect(t.startsWith("1.5 mm towards the tail from below hole 1")).toBe(true);
    const fig = renumber(expand(lees("example-figure")));
    fig.wraps.push({ hole: 3, kind: "angled", point: 63.7 });
    expect(checkGeometry(fig).warnings.some((w) => w.includes("no simple fraction"))).toBe(true);
  });
  it("figuur: de controle vindt de verkeerde nummering, renumber herstelt hem", () => {
    const inst = expand(lees("example-figure"));
    expect(checkSequence(inst, write(inst)).length).toBeGreaterThan(0);
    const inst2 = renumber(inst);
    expect(checkSequence(inst2, write(inst2))).toEqual([]);
  });
  it("format_text / parse_text heen en terug", () => {
    const inst = expand(lees("tornado-spaced"), 210);
    const steps = write(inst);
    expect(stepsEqual(steps, parseText(formatText(inst, steps)))).toEqual([]);
  });
});

describe("run_tests.py: termen, labels, voorbeeld, handleiding", () => {
  const inst = expand(lees("tornado-spaced"), 210);
  const steps = write(inst);
  const t = calc(inst, steps);
  it("Nederlandse termen: rugkant, kopkant, ponssjabloon, geen wikkel of plat", () => {
    expect(TEXT.nl.spine!.startsWith("RUGKANT")).toBe(true);
    expect(TEXT.nl.HEAD).toBe("KOPKANT");
    expect(TEXT.nl.template).toBe("ponssjabloon");
    expect(JSON.stringify(TEXT.nl) + JSON.stringify(G.nl) + JSON.stringify(STRINGS.nl)).not.toContain("wikkel");
    expect(JSON.stringify(G.nl)).not.toContain("plat");
  });
  it("Engelse termen", () => {
    expect(TEXT.en.finished).toBe("Finished pattern (not to scale)");
    expect(TEXT.en.scale!.endsWith("/ Actual size")).toBe(true);
    expect((G.en.facts as string[])[2]).toBe("Modules");
    expect(G.en.return).toBe("Back along the stem");
  });
  it("Nederlandse omslagregels en modulekop uit names_nl; Engels houdt de woorden van de reeks", () => {
    const items = sequenceItems(inst, steps, "nl");
    const wl = items.flatMap((it) => (it[0] === "step" ? it[1].filter((ln) => ln.startsWith("–")) : []));
    expect(wl.some((ln) => ln.includes("schuin om de rug naar het trechterpunt") && ln.includes("steek de naald onder de knoop door") && ln.includes("naald naar rechts") && ln.includes("opnieuw uit"))).toBe(true);
    expect(wl.some((ln) => ln.startsWith("– om de rug, opnieuw"))).toBe(true);
    expect(wl.some((ln) => ln.includes("om de kopkant"))).toBe(true);
    expect(wl.some((ln) => ln.includes("met je duim vasthouden"))).toBe(true);
    expect(items.some((it) => it[0] === "header" && it[1].startsWith("Trechter 1 ·"))).toBe(true);
    const en = sequenceItems(inst, steps, "en");
    expect(en.some((it) => it[0] === "step" && it[1].some((ln) => ln.includes("wrap around the spine at an angle to the funnel point") && ln.includes("thread needle under the twist") && ln.includes("point needle RIGHT")))).toBe(true);
  });
  it("handleiding (nl): sjabloon met onderschrift, rugkant en draadregel", () => {
    const h = maakHandleiding(inst, steps, t, "nl");
    expect(h.problemen).toEqual([]);
    const txt = tekstVan([h.paginas[h.paginas.length - 1]!.svg]);
    expect(txt).toContain("Afgewerkt patroon (niet op schaal)");
    expect(txt).toContain("RUGKANT");
    expect(txt).toContain("Draad: knip 395 cm (18,8 × de rug) bij 5 mm (aangenomen)");
  });
  it("voorbeeld: 0,43 × de rug, draadgoud #B8860B, rand #6B6B6B", () => {
    expect(PREVIEW_RATIO).toBe(0.43);
    expect(DRAAD).toBe("#b8860b");
    expect(RAND).toBe("#6b6b6b");
    const svg = maakTemplate(inst, t).paginas[1]!;
    const tekening = /<g data-rol="afgewerkt">(.*?)<\/g>/.exec(svg)![1]!;
    expect(tekening).not.toContain("<circle");
    expect(tekening).not.toContain("<path");
  });
  it("handleiding zonder voorblad: reekspagina en dan het sjabloon (liggend), geen lege pagina", () => {
    const l = expand(lees("lotus"), 210);
    const ls = write(l);
    const h = maakHandleiding(l, ls, calc(l, ls), "en", false);
    expect(h.problemen).toEqual([]);
    expect(h.paginas.map((p) => p.formaat)).toEqual(["staand", "liggend"]);
    expect(tekstVan(h.paginas.map((p) => p.svg))).not.toContain("intentionally left blank");
  });
  it("finalise: 2 pagina's zonder optie, 3 met voorblad (figuur)", () => {
    const f = expand(lees("example-figure"), 210);
    const fs = write(f);
    expect(maakHandleiding(f, fs, calc(f, fs), "en", false).paginas.length).toBe(2);
    expect(maakHandleiding(f, fs, calc(f, fs), "en", true).paginas.length).toBe(3);
  });
  it("vol diagram (running fret op 77 %): nummers op de schaal, vrij van elkaar en van de gaten; handleiding slaagt", () => {
    const fret = expand(lees("running-fret-210"), 210);
    const F = new Frame(new Pagina(210, 297), 0, 0, 0.77);
    const [bx, pr] = diagramNumbers(F, fret, 4.6);
    expect(pr).toEqual([]);
    for (const [h, b] of bx) expect(b.w).toBeGreaterThanOrEqual(numW(h, 4.6 / 0.77) - 1e-6);
    const fs = write(fret);
    expect(maakHandleiding(fret, fs, calc(fret, fs), "en", false).problemen).toEqual([]);
  });
  it("modulenamen: alleen een getal aan het eind telt als herhaling", () => {
    expect(moduleBase("funnel 2")).toBe("funnel");
    expect(moduleBase("base and gate")).toBe("base and gate");
    const single = { modules: [{ name: "base and gate", holes: [1] }, { name: "clock", holes: [2] }] } as unknown as Instance;
    const rep = { modules: [{ name: "funnel 1", holes: [1] }, { name: "funnel 2", holes: [2] }] } as unknown as Instance;
    expect(modulesRepeat(single)).toBe(false);
    expect(modulesRepeat(rep)).toBe(true);
    expect(modulesText(single, "en")).toBe("1 base and gate, 1 clock");
    expect(modulesText(rep, "en")).toBe("2 funnels");
  });
});

describe("run_tests.py: stappenbladen", () => {
  it("tornado: zoomt in op ware grootte, één vakje per stap + afhechten; gaten ≥ 4,5 mm op papier", () => {
    const inst = expand(lees("tornado-spaced"), 210);
    const steps = write(inst);
    const r = maakStappenblad(inst, steps, calc(inst, steps), 2);
    expect(r.verslag.zoomed).toBe(true);
    expect(r.verslag.window_mm).toBeLessThan(210);
    expect(r.verslag.frames).toBe(steps.length + 1);
    expect(minSpacing(inst)[0] * r.verslag.scale).toBeGreaterThanOrEqual(4.49);
  });
  it("marionette: weefstappen gesplitst in a en b; a toont de achterkant boven", () => {
    const inst = expand(lees("marionette-reconstructed"), 210);
    const steps = write(inst);
    const r = maakStappenblad(inst, steps, calc(inst, steps), 3);
    expect(r.verslag.split).toBeGreaterThanOrEqual(2);
    expect(r.paginas.join("")).toContain(">back cover up</text>");
  });
});

describe("run_tests.py: lotusbloesem en de motiefcontrole", () => {
  it("lotusbloesem: prev-lijnen en lead-gat, eerste bloesem 13 gaten, spiegelsymmetrisch, naaf van 8 doorsteken toegestaan", () => {
    for (const [size, nh] of [
      [210, 49],
      [297, 61],
    ] as const) {
      const inst = expand(lees("lotus-blossom-reconstructed"), size);
      const steps = write(inst);
      const mods = inst.modules.map((m) => m.holes);
      expect(Object.keys(inst.holes).length).toBe(nh);
      expect(checkSequence(inst, steps)).toEqual([]);
      expect(mods[0]!.length).toBe(13);
      for (const m of mods.slice(1)) expect(m).toEqual(Array.from({ length: 12 }, (_, i) => m[0]! + i));
      const H = holesOf(inst);
      const x0 = H.get(3)![0];
      const first = new Set(mods[0]!.map((h) => `${Math.round((H.get(h)![0] - x0) * 1000) / 1000}|${H.get(h)![1]}`));
      for (const s of first) {
        const [x, y] = s.split("|").map(Number);
        expect(first.has(`${Math.round(-x! * 1000) / 1000 + 0}|${y}`)).toBe(true);
      }
      const g = checkGeometry(inst, 5, 5, steps);
      expect(g.busiest_passes).toBe(8);
      expect(g.passes_note).toBeTruthy();
      expect(g.warnings.some((w) => w.includes("passes"))).toBe(false);
    }
  });
  const mf = JSON.parse(readFileSync(`${REF}/skill/lotus-blossom_motif.json`, "utf8")) as Record<string, unknown>;
  it("lotus-blossom_motif.json is geldig; een losgeknipt gat breekt regel 3 en 6; zonder notes.passes regel 2", () => {
    const c = validate(mf);
    expect(c.problems).toEqual([]);
    expect(c.info.size).toEqual({ width: 50.0, depth: 25.0 });
    expect(c.info.features).toContain("shared");
    expect(c.info.features).toContain("twist");
    const bad = structuredClone(mf) as { motif: { lines: unknown[][] }; notes: Record<string, string> };
    bad.motif.lines = bad.motif.lines.filter((l) => !l.includes(12));
    const p = validate(bad as unknown as Record<string, unknown>).problems;
    expect(p.some((x) => x.startsWith("rule 3"))).toBe(true);
    expect(p.some((x) => x.startsWith("rule 6"))).toBe(true);
    const bad2 = structuredClone(mf) as { notes: Record<string, string> };
    delete bad2.notes.passes;
    expect(validate(bad2 as unknown as Record<string, unknown>).problems.some((x) => x.startsWith("rule 2"))).toBe(true);
  });
  it("een band met twee rails is geldig; een verkeerde symmetrie breekt regel 6", () => {
    const arrows: Record<string, unknown> = {
      format: "stab-motif",
      format_version: 3,
      name: "arrow-pair",
      title: "Arrow pair",
      designer: "test",
      status: "draft",
      source: { kind: "drawn" },
      grid: 2.5,
      motif: {
        holes: { "1": [-5, 25], "2": [5, 12.5], "3": [0, 7.5], "4": [12.5, 7.5], "5": [17.5, 12.5], "6": [7.5, 25] },
        lines: [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [1, 6]],
        rails: [[5, 2]],
        wraps: [
          { hole: 3, kind: "spine" },
          { hole: 4, kind: "spine" },
        ],
        weave: [],
        entry: 1,
        exit: 6,
      },
      generator: { role: "main", symmetry: "none", stem: { depth: 25, kind: "straight" }, scale: { min: 1.0, max: 1.2 }, pitch: { min: 25, preferred: 25 } },
    };
    let c = validate(arrows);
    expect(c.problems).toEqual([]);
    expect(c.info.features).toContain("rails");
    (arrows.generator as Record<string, unknown>).symmetry = "mirror_x";
    c = validate(arrows);
    expect(c.problems.some((x) => x.startsWith("rule 6"))).toBe(true);
  });
});
