// H27.32, V636 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap G; MT57, MH13): het herstel na de eerste
// lezing van de blinde lezer (docs/0.9.6/blinde-lezer.md, G-1 … G-7). Elk punt geldt alleen in de nieuwe vormen van
// 0.9.6 (de toren, de zwenkdoos, de ladetoren en hun losse rompen, de sierkeuzes): een doos met één romp houdt haar
// uitvoer (G22; de matrix bewijst dat).
import { describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import type { Beeld, BeeldMaat } from "../src/boxbuilder/kern/instructie/handeling";
import { bc38 } from "../src/boxbuilder/kern/instructie/controle";
import { LUSJE_VOOR_SNEDE } from "../src/boxbuilder/kern/instructie/overig";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { nieuwOntwerpVan, berekenTemplate } from "../src/boxbuilder/kern/templates";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { nodigKolom, tekenInstelling, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { LADETORENS } from "./helpers/ladetorens";
import { SIERDOZEN } from "./helpers/sierdozen";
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

describe("V636 (1), G-1: het lusje van een lade in een nieuwe vorm", () => {
  it("de zwenkbak met een lade aan de naad: de zin van de snede noemt de hoogte en het beeld heeft haar maat", () => {
    const [a] = beelden(naad.model, /lade\.lusje$/).filter((b) => b.soort === "snijden");
    expect(a!.zin.sleutel).toBe("beeld.lusjeSnedeHoogte");
    // O-096-44 (0.9.7, stap C1; V663): de zin noemde de breedte van het band (6); de snede is 6 + 1 = 7 (S5, BV3)
    expect(zinVan(a!)).toMatch(/^Snijd een snede van 7 mm in LV1Z: [\d,]+ van opzij, [\d,]+ mm van onder\.$/);
    expect(a!.maten.map((x) => x.naam).sort()).toEqual(["l", "o", "p"]);
  });
  it("het lusje hangt 28 mm voor het front; de pijl eindigt 4 mm voor de snede, die vrij blijft; de loep toont lusje en snede", () => {
    const [b] = met(naad.model, /lade\.lusje$/, "beeld.lusjeDoor");
    expect(b!.beweging!.afstand).toBe(28);
    const snede = b!.richtlijnen[0]!;
    const mid = snede.van.map((v, i) => (v + snede.naar[i]!) / 2);
    const p = b!.pijlen[0]!;
    expect(p.vast).toBe("eind");
    expect(Math.hypot(p.naar[0] - mid[0]!, p.naar[1] - mid[1]!, p.naar[2] - mid[2]!)).toBeCloseTo(LUSJE_VOOR_SNEDE, 6);
    expect(LUSJE_VOOR_SNEDE).toBe(4);
    expect(b!.loepDelen?.length).toBeGreaterThan(0);
    expect(b!.loepPunten?.length).toBe(2);
  });
  it("de lade inschuiven: het lusje is geen actiedeel en de pijl staat op het front, naast het lusje", () => {
    const [b] = met(naad.model, /ladePassen/, "beeld.schuif");
    const actie = b!.delen.filter((d) => d.rol === "actie").map((d) => d.blok.id);
    expect(actie.length).toBeGreaterThan(0);
    expect(actie.filter((id) => id.startsWith("lusje-"))).toEqual([]);
    const lusje = b!.delen.find((d) => d.blok.id.startsWith("lusje-"))!.blok;
    const p = b!.pijlen[0]!;
    // (de pijl eindigt niet binnen de breedte van het lusje)
    const dwars = [0, 2].find((i) => Math.abs(p.naar[i]! - p.van[i]!) < 0.5)!;
    expect(p.naar[dwars]! < lusje.min[dwars]! || p.naar[dwars]! > lusje.max[dwars]!).toBe(true);
  });
  it("de lade onderin de ladetoren met een lusje: ook daar stopt de pijl voor de snede", () => {
    const m = maak(LADETORENS["de foto (5 lades met knoppen, een lade onderin)"]!()).model;
    const [b] = beelden(m, /^middenlade\.lusje$/).filter((x) => x.soort === "plaatsen");
    const snede = b!.richtlijnen[0]!;
    const mid = snede.van.map((v, i) => (v + snede.naar[i]!) / 2);
    expect(Math.hypot(b!.pijlen[0]!.naar[0] - mid[0]!, b!.pijlen[0]!.naar[1] - mid[1]!, b!.pijlen[0]!.naar[2] - mid[2]!)).toBeCloseTo(4, 6);
  });
});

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
  it("het etiketvak: de plaats van links en van onder heeft de vlag; de vulling op een klep: de 10 mm van het scharnier ook", () => {
    const [a] = met(sier.model, /etiketvakPlakken/, "beeld.etiketvakPlaats");
    expect(a!.maten.map((x) => [x.naam, x.toon])).toEqual([["x", true], ["y", true]]);
    const klep = maak(SIERDOZEN["scharnier met blokjes, een gevulde klep en een etiketvak"]!()).model;
    const [l] = met(klep, /klep\.vulling$/, "beeld.vullingLijmKlep");
    const b = l!.maten.find((x) => x.naam === "b")!;
    expect([b.waarde, b.toon]).toEqual([10, true]);
    expect(svg(klep, l!)).toMatch(/>10</);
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
  // (0.9.7, stap C1, O-096-72; V669: het vel van een arm volgt N10: 1,5 × 6 + 0,5 = 9,5; eerst 6 × √2 = 8,5)
  it("de zin en de maat noemen de knip van het vel (9,5, N10), gemeten op het vel van de hoek van de plaat haaks op de knip", () => {
    const [b] = met(zwenk.model, /^arm\.buiten/, "beeld.hoeken");
    expect(zinVan(b!)).toBe("Knip de hoeken af onder 45°, 9,5 mm van de plaat.");
    const hm = b!.maten.find((x) => x.naam === "hm")!;
    expect(hm.waarde).toBe(9.5);
    // de maat ligt op het vel (V788, 0.9.7: de arm ligt op het vel, dus het vel ligt aan zijn onderkant; eerst erbovenop)
    const onder = Math.min(...b!.delen.filter((d) => d.blok.groep === "arm").map((d) => d.blok.min[1]));
    expect(hm.van[1]).toBeCloseTo(onder, 3);
    // en eindigt op de knip: op de schuine rand van het hoekstuk van het vel (V669: een vijfhoek; eerst een driehoekje)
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
  it("een gewone plaat houdt 1,5 × de dikte + 0,5 (G22): de dekplaat van de sierdoos", () => {
    const hoeken = sier.model.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.hoeken");
    for (const b of hoeken) expect(b.zin.waarden?.hm).toBe("3,5");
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

describe("V636 (6), G-6: 'Nodig' bij drogen zonder gewicht", () => {
  const kolom = (m: Model, stap: RegExp) => nodigKolom({ model: m, stap: m.stappen.find((s) => stap.test(s.id))!, template: m.template }, tk).join("\n");
  it("de vulling: de tekst 'zonder gewicht' staat er, het teken met het gewicht niet", () => {
    const k = kolom(sier.model, /^deksel\.vulling$/);
    expect(k.replace(/<[^>]+>/g, " ")).toMatch(/zonder\s+gewicht/);
    expect(k).not.toContain('data-symbool="drogen"');
  });
  it("een stap die onder gewicht droogt, houdt het teken", () => {
    expect(kolom(sier.model, /^voetjes\.lagen$/)).toContain('data-symbool="drogen"');
  });
});

describe("V636 (7), G-7: 'Nodig' bij de linnen stroken van de ladetoren", () => {
  it("een regel per maat: de buitenstroken 22 × 130 en de binnenstroken 20 × 130, elk met haar naden", () => {
    const s = toren.model.stappen.find((x) => x.id === "samen.rompenOpMidden")!;
    expect(s.nodig.papier.filter((p) => p.linnen).map((p) => [p.codes.join(", "), p.strook!.join(", "), p.maat])).toEqual([
      // V701 (0.9.7, O-096-91): de codes van het snijvel erbij
      ["P48, P49", "B L–NC L, B R–NC R", "22 × 130"],
      ["P50, P51", "C L–NC L, C R–NC R", "20 × 130"],
    ]);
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
    expect(zinVan(leg[0]!)).toBe("Leg vel P19 op NB, op de merktekens, en wrijf het glad.");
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
