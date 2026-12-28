// H6 R1, R4, R5, R8, H27.34, V728 … V735 (bouwplan 0.9, versie 0.9.7, stap C1, mechanisme T5): de detailvakken en de
// tekening van een vel. O-096-36, O-096-88, O-096-90, O-096-96 h en i, PH-092-7 en -12, "PH-092 (vel)", "PH-092 (detail)",
// PH-095-8, PH-095-14, PC5:115 en PC5:116.
import { beforeAll, describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { aftekeningen, type Aftekening } from "../src/boxbuilder/kern/aftekenen";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import type { PapierResultaat } from "../src/boxbuilder/kern/papier";
import { knipNaPlakken } from "../src/boxbuilder/kern/bekleding/vormen";
import { herzien } from "../src/boxbuilder/kern/herzien";
import { openingSnijden } from "../src/boxbuilder/kern/instructie/opening";
import { maakBeeldmodel } from "./helpers/eens";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { Punt } from "../src/boxbuilder/kern/uitslag";
import { papierPaginas, teksten } from "../src/boxbuilder/pdf/handleiding";
import { breekRegel } from "../src/boxbuilder/teken/aftekentekening";
import { DETAIL_LETTER, detailvakken, matenIn, opmaakDetailvak, vakIndeling } from "../src/boxbuilder/teken/detailvak";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { linialenVrij, velGaten } from "../src/boxbuilder/teken/vrijvel";
import { breedtePt } from "../src/gedeeld/lettertype/maten";
import { zonderHerzien } from "./helpers/zonder-herzien";
import { composities, matrix094VrijeVorm } from "./helpers/composities";

type Vak = { x: number; y: number; b: number; h: number };
const tk = teksten("nl");
const getal = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");
const kies = { aftekening: true, print: false } as never;

// W1 (0.9.7, V906): twee kaarten hier als snelle test; alle zeven in h27-097-detailvak.zwaar.test.ts
const KAARTEN = ["ladekastje", "vrijeVorm"];
interface Kaart { papier: PapierResultaat[]; vellen: { titel: string; svg: string }[]; tekeningen: Aftekening[] }
const kaarten = new Map<string, Kaart>();
const maak = (id: string) => composities().find((c) => c.id === id)!.maak();
beforeAll(() => {
  for (const k of KAARTEN) {
    const o = maak(`modulair-${k}@standaard`);
    const papier = berekenPapier(o, berekenTemplate(o));
    const geordend = [...papier.filter((x) => x.papier.soort !== "linnen"), ...papier.filter((x) => x.papier.soort === "linnen")];
    const vellen = papierPaginas(geordend, tk, kies, true, true).inhoud.map((p) => ({ titel: p.titel, svg: p.maak("") }));
    kaarten.set(k, { papier: geordend, vellen, tekeningen: geordend.flatMap((x) => aftekeningen(x)) });
  }
}, 30000);

const vel = (kaart: string, code: string) => {
  const k = kaarten.get(kaart)!;
  const i = k.tekeningen.findIndex((a) => a.delen.length === 1 && a.delen[0]!.label === code);
  return { a: k.tekeningen[i]!, ...k.vellen[i]! };
};

const kruist = ([p, q]: Punt[], [a, b]: Punt[]): boolean => {
  const k = (o: Punt, r: Punt, s: Punt) => (r.x - o.x) * (s.y - o.y) - (r.y - o.y) * (s.x - o.x);
  return k(a!, b!, p!) * k(a!, b!, q!) < -1e-9 && k(p!, q!, a!) * k(p!, q!, b!) < -1e-9;
};
const raakt = (l: Punt[], v: Vak) => {
  const h = [{ x: v.x, y: v.y }, { x: v.x + v.b, y: v.y }, { x: v.x + v.b, y: v.y + v.h }, { x: v.x, y: v.y + v.h }];
  return l.some((p) => p.x > v.x && p.x < v.x + v.b && p.y > v.y && p.y < v.y + v.h) || h.some((p, i) => kruist(l, [p, h[(i + 1) % 4]!]));
};
const over = (a: Vak, b: Vak) => a.x < b.x + b.b && b.x < a.x + a.b && a.y < b.y + b.h && b.y < a.y + a.h;

/** Elk detailvak van een vel, zoals het in de kolom komt. */
const NL = { getal, recht: "recht", schuin: "schuin" };
const EN = { getal: (n: number) => getal(n).replace(",", "."), recht: "straight", schuin: "diagonal" };
const vakkenVan = (a: Aftekening, t = NL) => {
  const v = detailvakken(a).sort((p, q) => Number(matenIn(q) > 7) - Number(matenIn(p) > 7));
  const plaatsen = vakIndeling(v.map(matenIn), { x: 208, y: 48, b: 80, h: 150 });
  return v.map((vak, i) => {
    const kader = plaatsen[i]!;
    return { vak, kader, d: opmaakDetailvak(vak, a.vel, kader, t, 2) };
  });
};
describe("V728 (H6 R5; O-096-88, PH-095-14, PH-092 (detail)): een detailvak uit de echte omtrek", () => {

  it("PH-095-14: de frontplaat P6 (18 × 18): het punt staat recht boven het eind van de schuine snede", () => {
    const [{ d }] = vakkenVan(vel("ladekastje", "P6").a) as [ReturnType<typeof vakkenVan>[number]];
    const schuin = d.stukken.find((s) => Math.abs(s.dx) > 1 && Math.abs(s.dy) > 1)!;
    const eind = schuin.lijn.reduce((a, b) => (Math.abs(a.x - d.punt.x) < Math.abs(b.x - d.punt.x) ? a : b));
    expect(eind.x).toBeCloseTo(d.punt.x, 6);
    expect(Math.abs(eind.y - d.punt.y)).toBeGreaterThan(5);
  });

  it.each([["zwenkdoos", 1.5], ["ladedoos", 4], ["vrijeVorm", 4]] as const)("%s, dikte %s, in nl en en: geen maat op een snijlijn, de omtrek, de velrand of een andere maat", (naam, dikte) => {
    const o0 = maak(`modulair-${naam}@standaard`);
    const o = { ...o0, instellingen: { ...o0.instellingen, t: dikte } };
    const gehad = new Set<string>();
    for (const a of berekenPapier(o, berekenTemplate(o)).flatMap((x) => aftekeningen(x))) {
      // (gelijke vellen één keer)
      const vorm = JSON.stringify(a.delen.map((d) => d.contour));
      if (gehad.has(vorm)) continue;
      gehad.add(vorm);
      for (const [taal, t] of [["nl", NL], ["en", EN]] as const)
        for (const { vak, d } of vakkenVan(a, t)) {
          const kaders = d.labels.map((l) => {
            const b = breedtePt(l.tekst, "Libron", DETAIL_LETTER);
            return { x: l.kader.x + l.kader.b / 2 - b / 2 + 0.05, y: l.kader.y + 0.05, b: b - 0.1, h: l.kader.h - 0.1 };
          });
          d.labels.forEach((l, i) => {
            const wie = `${taal} ${vak.deel.label} ${vak.punt.x},${vak.punt.y}: ${l.tekst}`;
            for (const z of [...d.stukken.map((q) => q.lijn), ...d.omtrek, ...d.velrand]) expect(raakt(z, kaders[i]!), wie).toBe(false);
            for (const w of kaders.slice(i + 1)) expect(over(kaders[i]!, w), wie).toBe(false);
            // zonder verwijslijn staat de maat naast haar eigen stuk
            const [p, q] = l.lijn;
            const n = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
            const f = ((l.kader.x + l.kader.b / 2 - p.x) * (q.x - p.x) + (l.kader.y + l.kader.h / 2 - p.y) * (q.y - p.y)) / n;
            if (!l.leider) expect(f > -1e-6 && f < 1 + 1e-6, `${wie}: voorbij het eind`).toBe(true);
          });
        }
    }
  });

  it("een ovaal (het bedvel van een plateau) krijgt geen maat per stukje van de boog, en geen dubbel getal op de linialen", () => {
    const o = matrix094VrijeVorm().find((c) => c.id === "modulair-vv-022@standaard")!.maak();
    const a = berekenPapier(o, berekenTemplate(o)).flatMap((x) => aftekeningen(x)).find((x) => x.delen.some((d) => d.label === "P11"))!;
    const d = vakkenVan(a)[0]!.d;
    expect(d.stukken.filter((s) => s.boog).length).toBeGreaterThan(30);
    expect(d.labels.every((l) => !l.tekst.includes("schuin"))).toBe(true);
    const l = linialenVrij(a);
    expect(l.xLiniaal).toEqual(a.xLiniaal);
    expect(l.yLiniaal).toEqual(a.yLiniaal);
  });

  it("O-096-96 i: de vakken vullen de vrije hoogte, en alle vakken passen boven de voet", () => {
    const kolom = { x: 208, y: 48, b: 80, h: 150 };
    expect(vakIndeling([3], kolom)).toEqual([{ x: 208, y: 48, b: 62, h: 52 }]);
    expect(vakIndeling([3, 3], kolom)).toMatchObject([{ x: 208, y: 48, b: 38.5, h: 44 }, { x: 249.5, y: 48, b: 38.5, h: 44 }]);
    // meer dan zeven maten: over de hele kolom
    expect(vakIndeling([9, 3, 3], kolom)[0]).toMatchObject({ b: 80, h: 60 });
    for (const n of [[3, 3, 3, 3, 3, 3, 3, 3, 3, 3], [9, 9, 3, 3, 3], [12, 4, 4]]) {
      const k = vakIndeling(n, kolom);
      for (const [i, p] of k.entries()) {
        expect(p!.y + p!.h).toBeLessThanOrEqual(198.001);
        for (const q of k.slice(i + 1)) expect(over(p!, q!)).toBe(false);
      }
    }
  });
});

describe("V729 (H5, H6 R1; O-096-96 h, PH-092 (vel), O-096-90): de linialen noemen het hele vel en een gat", () => {
  it("een effen rechthoek (P12 van de kaart vrije vorm) heeft haar breedte en hoogte op de linialen, en geen los blauw getal", () => {
    const { a, svg } = vel("vrijeVorm", "P12");
    expect(a.xLiniaal).toEqual([]);
    const l = linialenVrij(a);
    expect([l.xLiniaal, l.yLiniaal]).toEqual([[24], [36]]);
    expect(svg).toMatch(/fill="#111"[^>]*>24</);
    expect(svg).toMatch(/fill="#111"[^>]*>36</);
  });
  it("een gat in een binnenvel (vrije vorm P6): de vier randen staan op de linialen, en de code staat niet in het gat", () => {
    const { a, svg } = vel("vrijeVorm", "P6");
    const [gat, ...rest] = velGaten(a);
    expect(rest).toEqual([]);
    expect(gat).toMatchObject({ x: 32, y: 32, b: 159.5, h: 89.5 });
    const l = linialenVrij(a);
    expect(l.xLiniaal).toEqual(expect.arrayContaining([32, 191.5]));
    expect(l.yLiniaal).toEqual(expect.arrayContaining([32, 121.5]));
    // de code: haar midden ligt buiten het gat (de schaal en het begin van de tekening uit het SVG)
    const m = /<text x="([\d.]+)" y="([\d.]+)"[^>]*>P6</.exec(svg)!;
    const s = 172 / a.vel.breedte;
    const [x, y] = [(+m[1]! - 28) / s, (+m[2]! - 42) / s];
    expect(x > gat!.x && x < gat!.x + gat!.b && y > gat!.y && y < gat!.y + gat!.h).toBe(false);
  });
});

describe("V731 (H6 R8; O-096-36): het controleblok blijft op de pagina", () => {
  it("een lange regel breekt af op een spatie en past in 80 mm", () => {
    const regel = tk.t("afteken.gedeeldeSnee", { as: "y", waarde: "87,5", delen: Array.from({ length: 24 }, (_, i) => `P${i + 1}`).join(", ") });
    expect(breedtePt(regel, "Libron-Bold", 2.3)).toBeGreaterThan(80);
    const r = breekRegel(regel, 80, 2.3, true);
    expect(r.length).toBeGreaterThan(1);
    expect(r.join(" ")).toBe(regel);
    r.forEach((z, i) => expect(breedtePt(z, "Libron-Bold", 2.3)).toBeLessThanOrEqual(i ? 78 : 80));
  });
});

describe("V732 (BK2; PH-095-8): de hoeken die het beeld na het plakken knipt, staan zo op het vel", () => {
  it.each(["ladekastje"])("%s: precies de vellen met het beeld 'Knip de hoeken af'", (naam) => {
    const o = maak(`modulair-${naam}@standaard`);
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const k = kaarten.get(naam)!;
    const delen = k.papier.flatMap((x) => x.keuzes).flatMap((x) => x.optie.delen);
    // (de armen en de lades zijn herhaalde stappen: één stap voor gelijke vellen, dus op de omtrek vergeleken)
    const vorm = (code: string) => JSON.stringify(delen.find((d) => d.label === code)!.uitslag!.contour);
    const inBeeld = new Set<string>();
    for (const s of m.stappen) {
      let code = "";
      for (const b of s.beelden) {
        const c = b.zin.waarden?.code ?? b.zin.vel;
        if (typeof c === "string" && /^P\d/.test(c)) code = c;
        if (b.zin.sleutel === "beeld.hoeken") inBeeld.add(vorm(code));
      }
    }
    const opVel = delen.filter((d) => knipNaPlakken(d.uitslag));
    expect(new Set(opVel.map((d) => vorm(d.label!)))).toEqual(inBeeld);
    // de regel staat in het detailvak van die vellen, en op geen ander vel
    k.tekeningen.forEach((a, i) => {
      const wel = a.delen.some((d) => opVel.some((x) => x.label === d.label));
      if (a.delen.length === 1) expect(k.vellen[i]!.svg.includes(nl["afteken.knipNaPlakken"]), a.delen[0]!.label).toBe(wel);
    });
  });
});

describe("V733 (H1.1; O-096-90): de kop van een vel zonder velmaat", () => {
  it("een kaart zonder herziening houdt haar kop (o1 staat sinds stap C2 in de lijst)", () => {
    const o = maak("o1@standaard");
    const titel = () => papierPaginas(berekenPapier(o, berekenTemplate(o)), tk, kies, false, herzien(o)).inhoud[0]!.titel;
    expect(zonderHerzien("o1", titel)).toContain("kleinste vel");
    expect(herzien(o)).toBe(true);
    expect(titel()).not.toContain("kleinste vel");
  });
});

describe("V734 en V735 (TS1, BC22; PC5:115, PC5:116): de zinnen", () => {
  const zinnen = (id: string) => {
    const o = maak(id);
    return maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model.stappen.flatMap((s) => s.beelden);
  };
  it("een vel dat van onder tegen een tussenbodem komt, heet zo; elk ander vel houdt 'Leg vel … op'", () => {
    const b = zinnen("modulair-ladedoos@standaard").filter((x) => /^beeld\.velO(p|nder)Plaat$/.test(x.zin.sleutel));
    const onder = b.filter((x) => x.zin.sleutel === "beeld.velOnderPlaat");
    expect(onder.map((x) => zinTekst(tk, x.zin))).toEqual(["TB1", "DK2"].map((c) => expect.stringContaining(`van onder tegen ${c}, 2 mm van elke rand`)));
    for (const x of b) {
      const pijl = x.pijlen.find((p) => p.vast === "eind")!;
      expect(pijl.naar[1] - pijl.van[1] > 0.5, zinTekst(tk, x.zin)).toBe(x.zin.sleutel === "beeld.velOnderPlaat");
    }
    expect(b.length).toBeGreaterThan(onder.length);
  });
  it("de halve maan van de losse bak van het ladekastje: 2× MB1, zoals in 'Nodig'", () => {
    const b = zinnen("modulair-ladekastje@standaard").find((x) => x.zin.sleutel.startsWith("beeld.uitsparingSnijden"))!;
    expect(zinTekst(tk, b.zin)).toBe("Snijd een halve maan (20 × 10) uit 2× MB1, midden 32,3 mm van links.");
    expect(openingSnijden({ platen: [], stap: 1, groep: "proef", t: 2, metAantal: true })).toEqual([]);
  });
  it("de nieuwe zinnen hebben ten hoogste 15 woorden, in beide talen", () => {
    for (const bron of [nl, en] as Record<string, string>[])
      for (const s of ["beeld.velOnderPlaat", "beeld.uitsparingSnijdenN", "beeld.uitsparingSnijdenZijN"]) expect(bron[s]!.split(/\s+/).length, bron[s]).toBeLessThanOrEqual(15);
  });
});
