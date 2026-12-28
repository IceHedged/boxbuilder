// Het zware deel van h27-096-blind.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import type { Beeld, BeeldMaat } from "../src/boxbuilder/kern/instructie/handeling";
import { bc38 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "./helpers/eens";
import { nieuwOntwerpVan, berekenTemplate } from "../src/boxbuilder/kern/templates";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { tekenInstelling, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { ZWENKDOZEN, ZWENKDOZEN_STOP2 } from "./helpers/zwenkdozen";

const tk = teksten("nl");
const maak = (kaal: Ontwerp) => {
  const o = vulBekleding(kaal, berekenTemplate(kaal));
  const r = berekenTemplate(o);
  const { model, fouten } = maakBeeldmodel(o, r);
  return { o, r, model, fouten };
};
type Model = ReturnType<typeof maak>["model"];
const beelden = (m: Model, stap: RegExp) => m.stappen.filter((s) => stap.test(s.id)).flatMap((s) => s.beelden);
const met = (m: Model, stap: RegExp, sleutel: string) => beelden(m, stap).filter((b) => b.zin.sleutel === sleutel);
const zinVan = (b: Beeld) => zinTekst(tk, b.zin);
const svg = (m: Model, b: Beeld) => beeldSvg(b, tekenInstelling(m, tk, { x: 0, y: 0, b: 110, h: 75 }));
/** SH3b: een maat staat in het beeld als zij in de loep valt, op papier ten minste 8 mm is, of de vlag `toon` heeft. */
const getekend = (b: Beeld, x: BeeldMaat) => {
  if (!b.loep) return true;
  const inLoep = [x.van, x.naar].every((p) => Math.hypot(p[0] - b.loep!.midden[0], p[1] - b.loep!.midden[1], p[2] - b.loep!.midden[2]) <= b.loep!.straal * 1.05);
  return inLoep || x.waarde * (b.schaal ?? 1) >= 8 || !!x.toon;
};

const zwenk = maak(ZWENKDOZEN["het voorbeeld (leeg)"]!());
const naad = maak(ZWENKDOZEN_STOP2["een lade met een lusje in de wand aan de naad (links)"]!());
const sier = maak(nieuwOntwerpVan("modulair", "nl", "sierdoos", "Doos met gevuld deksel, voetjes en etiketvak"));
const toren = maak(nieuwOntwerpVan("modulair", "nl", "ladetoren", "Ladetoren"));

describe("V636 (2), G-2: een maat uit de zin staat in het beeld", () => {
  it("de gaten van de zwenkbak en de doos: de hoogte (20) is getekend, voor en achter", () => {
    for (const stap of [/^zwenkbak\.gaten$/, /^bak\.gaten$/]) {
      const merk = beelden(zwenk.model, stap).filter((b) => b.symbolen.some((s) => s.soort === "merk"));
      expect(merk).toHaveLength(2);
      for (const b of merk) {
        const h = b.maten.find((x) => x.naam === "h")!;
        expect(h.waarde).toBe(20);
        expect(h.toon).toBe(true);
        expect(getekend(b, h), b.id).toBe(true);
        expect(svg(zwenk.model, b)).toMatch(/>20</);
      }
    }
  });
  it("een maat met de vlag staat in het beeld zelf, niet in de loep: het getal 20 van de zwenkbak ligt buiten de cirkel van de loep", () => {
    for (const b of beelden(zwenk.model, /^zwenkbak\.gaten$/).filter((x) => x.symbolen.some((y) => y.soort === "merk"))) {
      expect(b.loep, b.id).toBeDefined();
      const s = svg(zwenk.model, b);
      // de cirkel van de loep: de grootste cirkel van het beeld
      const cirkels = [...s.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.-]+)"/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), r: Number(m[3]) })).sort((p, q) => q.r - p.r);
      const getal = [...s.matchAll(/<text[^>]*\sx="([\d.-]+)"[^>]*\sy="([\d.-]+)"[^>]*>20<\/text>/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));
      expect(getal, b.id).toHaveLength(1);
      expect(Math.hypot(getal[0]!.x - cirkels[0]!.x, getal[0]!.y - cirkels[0]!.y), b.id).toBeGreaterThan(cirkels[0]!.r + 2);
    }
  });
  it("elke maat van de nieuwe recepten van de zwenkdoos en de sierdoos is getekend (gaten, armen, etiketvak, vulling, voetjes)", () => {
    for (const [m, stap] of [[zwenk.model, /gaten$|^samen\.(armenOpDoos|bakkenOpArmen)$/], [sier.model, /etiketvakPlakken|vulling|voetjesPlakken/]] as const)
      for (const b of beelden(m, stap)) for (const x of b.maten) expect(getekend(b, x), `${b.id} ${x.naam}`).toBe(true);
  });
});

describe("V636 (3), G-3: de priem in het beeld van het prikken", () => {
  it("elk beeld 'Prik …' toont een priem per pijl, met de naam 'priem'; het beeld van het aftekenen niet", () => {
    const prik = zwenk.model.stappen.flatMap((s) => s.beelden).filter((b) => /^beeld\.gatPrik/.test(b.zin.sleutel));
    expect(prik.map((b) => b.zin.sleutel)).toEqual(["beeld.gatPrik", "beeld.gatPrik", "beeld.gatPrikArm"]);
    for (const b of prik) {
      // (V637 (3): een priem is een naald aan een heft; de naam wijst naar het heft)
      const priemen = b.delen.filter((d) => d.blok.groep === "priem" && !d.blok.id.endsWith(".heft"));
      const heften = b.delen.filter((d) => d.blok.groep === "priem" && d.blok.id.endsWith(".heft"));
      expect(priemen.length, b.id).toBe(b.pijlen.length);
      expect(heften.length, b.id).toBe(b.pijlen.length);
      expect([...priemen, ...heften].every((d) => d.rol === "rest")).toBe(true);
      expect(b.namen).toEqual([{ blokken: heften.map((d) => d.blok.id), rol: "priem" }]);
      // (elke priem ligt in het verlengde van zijn pijl, achter het begin; naald en heft samen 30 lang)
      for (const [i, d] of priemen.entries()) {
        const p = b.pijlen[i]!;
        const as = [0, 1, 2].find((k) => Math.abs(p.van[k]! - p.naar[k]!) > 1)!;
        expect(Math.min(Math.abs(d.blok.min[as]! - p.van[as]!), Math.abs(d.blok.max[as]! - p.van[as]!))).toBeLessThan(1e-6);
        const h = heften[i]!.blok;
        expect(Math.max(d.blok.max[as]!, h.max[as]!) - Math.min(d.blok.min[as]!, h.min[as]!)).toBeCloseTo(30, 6);
      }
      expect(svg(zwenk.model, b)).toContain(">priem<");
    }
    const merk = zwenk.model.stappen.flatMap((s) => s.beelden).filter((b) => /^beeld\.gatMerk/.test(b.zin.sleutel));
    expect(merk.length).toBe(5);
    for (const b of merk) expect(b.delen.some((d) => d.blok.groep === "priem")).toBe(false);
  });
  it("de gaten van de doos en de zwenkbak: het beeld toont de voorwand en het teken '× 2' zegt: ook de andere wand (4 pijlen, 8 gaten)", () => {
    const [doos, bak] = [met(zwenk.model, /^bak\.gaten$/, "beeld.gatPrik")[0]!, met(zwenk.model, /^zwenkbak\.gaten$/, "beeld.gatPrik")[0]!];
    expect(zinVan(doos)).toBe("Prik alle 8 gaten in B2 en B1 4,5 mm wijd.");
    expect([doos.pijlen.length, doos.symbolen]).toEqual([4, [{ soort: "herhaal", tekst: "× 2" }]]);
    expect(zinVan(bak)).toBe("Prik alle 4 gaten in BZ 4,5 mm wijd.");
    expect([bak.pijlen.length, bak.symbolen]).toEqual([2, [{ soort: "herhaal", tekst: "× 2" }]]);
  });
  it("BC38: de priem is gereedschap met een naam, geen deel zonder code; zonder de naam telt hij wel", () => {
    expect(bc38(zwenk.model)).toEqual([]);
    const zonder = structuredClone(zwenk.model);
    for (const s of zonder.stappen) for (const b of s.beelden) if (/^beeld\.gatPrik/.test(b.zin.sleutel)) delete b.namen;
    expect(bc38(zonder).filter((x) => x.includes("priem")).length).toBeGreaterThan(0);
  });
  it("de naam staat in beide talen", () => {
    expect((nl as Record<string, string>)["rolkort.priem"]).toBe("priem");
    expect((en as Record<string, string>)["rolkort.priem"]).toBe("awl");
  });
});

describe("V636 (4), G-4: de hoeken van het vel van een arm", () => {
  // (0.9.7, stap F, V886; vraag 7: het vel van een arm is weer geknipt als een frontplaat: 6 × √2 = 8,5; V669 gaf 9,5)
  it("de zin en de maat noemen de knip van het vel (8,5), gemeten op het vel van de hoek van de plaat haaks op de knip", () => {
    const [b] = met(zwenk.model, /^arm\.buiten/, "beeld.hoeken");
    expect(zinVan(b!)).toBe("Knip de hoeken af onder 45°, 8,5 mm van de plaat.");
    const hm = b!.maten.find((x) => x.naam === "hm")!;
    expect(hm.waarde).toBe(8.5);
    // de maat ligt op het vel (V788, 0.9.7: de arm ligt op het vel, dus het vel ligt aan zijn onderkant; eerst erbovenop)
    const onder = Math.min(...b!.delen.filter((d) => d.blok.groep === "arm").map((d) => d.blok.min[1]));
    expect(hm.van[1]).toBeCloseTo(onder, 3);
    // en eindigt op de knip: op de schuine rand van het hoekstuk van het vel (een driehoekje)
    const knip = b!.papier.some((p) => {
      if (!p.punten.some((q) => Math.hypot(q[0] - hm.van[0], q[2] - hm.van[2]) < 0.01)) return false;
      return p.punten.some((a, i) => {
        const e = p.punten[(i + 1) % p.punten.length]!;
        if (Math.abs(e[0] - a[0]) < 0.01 || Math.abs(e[2] - a[2]) < 0.01) return false;
        const l = Math.hypot(e[0] - a[0], e[2] - a[2]);
        return Math.abs((e[0] - a[0]) * (a[2] - hm.naar[2]) - (a[0] - hm.naar[0]) * (e[2] - a[2])) / l < 0.01;
      });
    });
    expect(knip).toBe(true);
  });
});

describe("V636 (5), G-5: 'laat onder gewicht drogen' heeft het teken met de tijd", () => {
  it("de lagen van een arm en van een voetje: aandrukken en drogen (10 min)", () => {
    for (const [m, stap] of [[zwenk.model, /^arm\.lagen$/], [sier.model, /^voetjes\.lagen$/]] as const) {
      const [b] = met(m, stap, "beeld.plateauDrogen");
      expect(b!.symbolen).toEqual(expect.arrayContaining([{ soort: "aandrukken" }, { soort: "drogen", tekst: "10 min" }]));
    }
  });
});

describe("V636 (8), G-8: het vel op de bovenplaat van het middendeel", () => {
  it("'Leg vel P19 op NB': de pijl heeft een lengte en komt van de kant van het vel (was: begin = eind)", () => {
    const leg = met(toren.model, /^midden\.buiten/, "beeld.velOpPlaat");
    expect(leg.length).toBeGreaterThan(1);
    for (const b of leg) {
      expect(b.pijlen).toHaveLength(1);
      const p = b.pijlen[0]!;
      expect(Math.hypot(p.van[0] - p.naar[0], p.van[1] - p.naar[1], p.van[2] - p.naar[2]), b.id).toBeCloseTo(1, 6);
    }
    expect(zinVan(leg[0]!)).toBe("Leg vel P19, P20 op NB, tussen de vouwlijnen, en wrijf het glad.");
  });
  it("geen pijl zonder lengte in de vier handleidingen van de nieuwe vormen", () => {
    for (const x of [zwenk, naad, sier, toren])
      for (const s of x.model.stappen) for (const b of s.beelden) for (const p of b.pijlen) expect(Math.hypot(p.van[0] - p.naar[0], p.van[1] - p.naar[1], p.van[2] - p.naar[2]), `${s.id} ${b.id}`).toBeGreaterThan(0.01);
  });
});

describe("V636: de handleidingen blijven goed", () => {
  it("geen harde fout in de vier modellen", () => {
    for (const x of [zwenk, naad, sier, toren]) expect(x.fouten).toEqual([]);
  });
});
