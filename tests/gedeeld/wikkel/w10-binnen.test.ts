// Plan 0.7.2, deel E (WD1–WD9), WT-18 t/m WT-23: dubbelzijdig, met de naaivolgorde binnenin. Geen DOM.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { wikkel99 } from "../../../src/gedeeld/wikkel/formaten/wikkel-99";
import { BINNEN, binnenIndeling, binnenPlaats, controleBinnen, maakBinnenSvg } from "../../../src/gedeeld/wikkel/binnen";
import { breedteMm } from "../../../src/gedeeld/wikkel/tekst";
import { expand, holesOf, leesPatroon, type Patroon } from "../../../src/stab/kern/patroon";
import { korteVorm, write } from "../../../src/stab/kern/reeks";

const f = wikkel99;
const bijna = (a: number, b: number, tol = 0.01) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);
const laad = (n: string) => {
  const r = leesPatroon(readFileSync(`tests/gedeeld/wikkel/data/${n}.json`, "utf8"));
  if (!r.ok) throw new Error("ongeldig");
  return expand(r.patroon as Patroon, 99);
};
const stappen = (n: string, lang: "nl" | "en" = "nl") => korteVorm(write(laad(n)), lang);
/** B2: een vak voor maakBinnenSvg en controleBinnen: de stappen, zonder gaten (het schema komt in B3). */
const vak = (stappen: string[]) => ({ stappen, gaten: [], rug: 99 });
/** Zonder gaten: alleen de stappen (de tekstregels van WD5, geen gatenschema). */
const indeling = (fm: typeof f, rechts: boolean, titel: string, items: string[]) => binnenIndeling(fm, rechts, titel, vak(items));
const lang = (n: number) => Array.from({ length: n }, (_, i) => `${i % 2 ? "uit" : "in"} ${(i % 40) + 1}`);

describe("KV1, KV3, BT-1: korte vorm uit de kern (reeks.ts)", () => {
  it("yotsume-99 in het Nederlands: in/uit, gat, omslagen tussen haakjes, geen stapnummer", () => {
    expect(stappen("yotsume-99")).toEqual(["in 1 (rug, kop)", "uit 2", "in 3", "uit 4 (rug, staart)", "in 3 (rug)", "uit 2 (rug)"]);
  });
  it("Engels", () => expect(stappen("yotsume-99", "en")[0]).toBe("in 1 (spine, head)"));
  it("Engels gebruikt 'out'", () => expect(stappen("yotsume-99", "en")[1]).toBe("out 2"));
  it("kikko-99: 22 items, geen item begint met een cijfer, geen ' bij ' of ' at '", () => {
    for (const taal of ["nl", "en"] as const) {
      const s = stappen("kikko-99", taal);
      expect(s).toHaveLength(22);
      for (const it of s) {
        expect(it).not.toMatch(/^\d/);
        expect(it).not.toContain(" bij ");
        expect(it).not.toContain(" at ");
      }
    }
  });
  it("één item per stap van de reeks", () => {
    for (const n of ["yotsume-99", "asanoha-99", "kikko-99", "koki-99"]) expect(stappen(n)).toHaveLength(write(laad(n)).length);
  });
});

describe("WD3: plaats op de binnenkant", () => {
  it("WT-19: wikkel (kolom 0, rij 1) → binnenkant in kolom 1, rij 1", () => {
    expect(binnenPlaats(f, 0, 1)).toEqual([1, 1]);
    expect(binnenPlaats(f, 1, 2)).toEqual([0, 2]);
  });
  it("WT-19: voorkant rechts → de tekst begint in het linkerpaneel; uit → het rechterpaneel", () => {
    const r = indeling(f, true, "Naaivolgorde", lang(6));
    const l = indeling(f, false, "Naaivolgorde", lang(6));
    expect(r.titel.x).toBeLessThan(50.5);
    expect(l.titel.x).toBeGreaterThan(54.5);
  });
  it("WT-19: gespiegeld om de lange as van het vel valt elk tekstvak binnen zijn wikkel en zijn paneel", () => {
    for (const rechts of [true, false]) {
      const b = indeling(f, rechts, "Naaivolgorde", lang(120));
      const voorX = rechts ? 54.5 : 0; // het voorpaneel buiten, in de wikkel
      // een regel op de binnenpagina, gespiegeld naar de buitenpagina: in de wikkel (c, r) = spiegel van (c', r)
      for (const [kol, rij] of [[0, 0], [1, 1], [0, 2]] as const) {
        const [kolB] = binnenPlaats(f, kol, rij);
        for (const rg of b.regels) {
          const paginaX0 = kolB * 105 + rg.x;
          const paginaX1 = paginaX0 + rg.breedte;
          const buiten0 = 210 - paginaX1;
          const buiten1 = 210 - paginaX0;
          expect(buiten0).toBeGreaterThanOrEqual(kol * 105);
          expect(buiten1).toBeLessThanOrEqual((kol + 1) * 105);
          // het eerste paneel (de binnenkant van de voorkant) ligt op het voorpaneel
          if (rg.paneel === 0) {
            expect(buiten0).toBeGreaterThanOrEqual(kol * 105 + voorX - 0.01);
            expect(buiten1).toBeLessThanOrEqual(kol * 105 + voorX + 50.5 + 0.01);
          }
        }
      }
    }
  });
});

describe("WT-20: inhoud", () => {
  it("yotsume-99: titel, daarna alle stappen van de kern in volgorde, en niets anders", () => {
    const items = stappen("yotsume-99");
    const b = indeling(f, true, "Naaivolgorde", items);
    expect(b.titel.tekst).toBe("Naaivolgorde");
    expect(b.regels.map((r) => r.tekst)).toEqual(items);
    expect(b.stappen).toBe(write(laad("yotsume-99")).length);
  });
  it("Engelse Export → 'Sewing order' staat als titel in het SVG", () => {
    const svg = maakBinnenSvg(f, { voorkantRechts: true, titel: "Sewing order", kop: "head", staart: "tail", vakken: Array(6).fill(vak(stappen("yotsume-99", "en"))) });
    expect(svg.match(/>Sewing order</g)).toHaveLength(6);
    expect(svg).not.toContain("Naaivolgorde");
  });
  it("elke stap staat heel in een eigen vak (SR8: geen stap breekt af)", () => {
    const items = stappen("kikko-99");
    const b = indeling(f, true, "Naaivolgorde", items);
    expect(b.regels).toHaveLength(items.length);
    for (const rg of b.regels) expect(items.includes(rg.tekst)).toBe(true);
  });
  it("geen snijlijnen en geen tekening op de binnenpagina (WD9)", () => {
    const svg = maakBinnenSvg(f, { voorkantRechts: true, titel: "N", kop: "kop", staart: "staart", vakken: Array(6).fill(vak(lang(5))) });
    expect(svg).not.toContain("data-snij");
    expect(svg).not.toContain("<circle");
    expect(svg.match(/<line (?!data-raster)/g)).toBeNull(); // alleen de dunne rasterlijnen (BK2), geen andere lijnen
  });
});

describe("WT-21: tekstvak", () => {
  it("niet op de rug, niet binnen 2,5 mm van een vouw of snijlijn, niet binnen 3 mm van de papierrand", () => {
    for (const rechts of [true, false])
      for (const n of [6, 60, 200]) {
        const b = indeling(f, rechts, "Naaivolgorde", lang(n));
        const alles = [b.titel, ...b.regels];
        for (const [kol, rij] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]] as const) {
          const ox = kol * 105;
          const oy = rij * 99;
          for (const rg of alles) {
            const [x0, x1] = [ox + rg.x, ox + rg.x + (rg as { breedte?: number }).breedte!];
            const [y0, y1] = [oy + rg.top, oy + rg.top + rg.hoogte];
            // vouwen (en dus ook de rug)
            for (const v of [ox + 50.5, ox + 54.5]) expect(x1 <= v - 2.5 + 1e-9 || x0 >= v + 2.5 - 1e-9).toBe(true);
            // snijlijnen
            if (kol === 0) expect(x1).toBeLessThanOrEqual(105 - 2.5 + 1e-9);
            if (kol === 1) expect(x0).toBeGreaterThanOrEqual(105 + 2.5 - 1e-9);
            if (rij > 0) expect(y0).toBeGreaterThanOrEqual(rij * 99 + 2.5 - 1e-9);
            if (rij < 2) expect(y1).toBeLessThanOrEqual((rij + 1) * 99 - 2.5 + 1e-9);
            // papierrand
            expect(x0).toBeGreaterThanOrEqual(3 - 1e-9);
            expect(x1).toBeLessThanOrEqual(210 - 3 + 1e-9);
            expect(y0).toBeGreaterThanOrEqual(3 - 1e-9);
            expect(y1).toBeLessThanOrEqual(297 - 3 + 1e-9);
          }
        }
      }
  });
  it("de breedte van elke regel komt uit de maten van het lettertype", () => {
    const b = indeling(f, true, "N", lang(40));
    for (const rg of b.regels) bijna(rg.breedte, breedteMm(rg.tekst, "regulier", b.pt), 1e-6);
  });
});

describe("WT-22: passend maken", () => {
  it("yotsume-99 → 6,5 pt", () => expect(indeling(f, true, "Naaivolgorde", stappen("yotsume-99")).pt).toBe(6.5));
  it("veel stappen → kleiner, in stappen van 0,25, niet onder 5 pt", () => {
    const gevonden = [20, 80, 160, 260, 400, 600, 800, 1000, 1200, 1600].map((n) => indeling(f, true, "N", lang(n)));
    const klein = gevonden.find((b) => b.pt < 6.5 && b.past);
    expect(klein).toBeTruthy();
    expect((6.5 - klein!.pt) / 0.25).toBeCloseTo(Math.round((6.5 - klein!.pt) / 0.25), 9);
    expect(klein!.pt).toBeGreaterThanOrEqual(BINNEN.minPt);
  });
  it("past niet op 5 pt → past = false, de melding komt uit de controle", () => {
    const b = indeling(f, true, "N", lang(3000));
    expect(b.past).toBe(false);
    expect(b.pt).toBe(5);
    const c = controleBinnen(f, true, "N", [vak(stappen("yotsume-99")), vak(lang(3000))]);
    expect(c.past).toBe(false);
    expect(c.slecht).toEqual([{ vak: 2, stappen: 3000 }]);
    expect(controleBinnen(f, true, "N", [vak(stappen("yotsume-99"))]).past).toBe(true);
  });
});

describe("WT-23: gemengd vel, naaivolgorde per vak", () => {
  it("elk vak de reeks van zijn eigen patroon, op de gespiegelde plaats", () => {
    const namen = ["yotsume-99", "asanoha-99", "kikko-99", "koki-99", "yotsume-99", "kikko-99"];
    const vakken = namen.map((n) => stappen(n));
    const svg = maakBinnenSvg(f, { voorkantRechts: true, titel: "Naaivolgorde", kop: "kop", staart: "staart", vakken: vakken.map(vak) });
    const delen = svg.split('data-binnen="" data-vak="').slice(1);
    expect(delen).toHaveLength(6);
    delen.forEach((d, n) => {
      const nr = Number(d.split('"')[0]);
      expect(nr).toBe(n);
      const kol = n % 2;
      const tekst = [...d.matchAll(/<text data-stap=""[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!.replaceAll("&amp;", "&"));
      expect(tekst).toEqual(vakken[n]);
    });
    // de groep van vak n staat op kolom 1 − (n mod 2)
    namen.forEach((_, n) => expect(svg).toContain(`translate(${(1 - (n % 2)) * 105} ${Math.floor(n / 2) * 99})" data-binnen="" data-vak="${n}"`));
  });
});

import { binnenInhoud } from "../../../src/stab/wikkel/maak";
import { leegVak, standaardInstellingen } from "../../../src/gedeeld/wikkel/instellingen";
import { boekVan } from "../../../src/stab/wikkel/boek";

describe("WD4, WD8: de inhoud komt uit de kern, per vak van zijn eigen patroon", () => {
  const std = standaardInstellingen(boekVan("Geladen", 99), "wikkel-99", "M");
  const zoek = (n: string) => (["yotsume-99", "kikko-99"].includes(n) ? laad(n) : null);
  it("niet gemengd: alle vakken de reeks van het geladen patroon, in de taal van Export", () => {
    const b = binnenInhoud(f, laad("kikko-99"), { ...std, dubbelzijdig: true }, { taal: "en", titel: "Sewing order", kop: "head", staart: "tail", verborgenKnoop: false });
    expect(b.titel).toBe("Sewing order");
    for (const v of b.vakken) expect(v.stappen).toEqual(korteVorm(write(laad("kikko-99")), "en"));
  });
  it("gemengd: elk vak de reeks van zijn patroon; een vak zonder keuze of met een verdwenen patroon het geladen patroon", () => {
    const i = { ...std, gemengd: true, dubbelzijdig: true, vakken: [{ ...leegVak(), patroon: "yotsume-99" }, { ...leegVak(), patroon: "weg" }, leegVak()] };
    const b = binnenInhoud(f, laad("kikko-99"), i, { taal: "nl", titel: "Naaivolgorde", kop: "kop", staart: "staart", verborgenKnoop: false }, zoek);
    expect(b.vakken[0]!.stappen).toEqual(stappen("yotsume-99"));
    expect(b.vakken[1]!.stappen).toEqual(stappen("kikko-99"));
    expect(b.vakken[2]!.stappen).toEqual(stappen("kikko-99"));
    expect(b.vakken).toHaveLength(6);
  });
  it("verborgen knoop volgens Export: één stap erbij, 'binnen' in de korte vorm", () => {
    const met = binnenInhoud(f, laad("yotsume-99"), std, { taal: "nl", titel: "N", kop: "kop", staart: "staart", verborgenKnoop: true }).vakken[0]!.stappen;
    expect(met).toHaveLength(stappen("yotsume-99").length + 1);
    expect(met[0]).toContain("binnen");
  });
});

describe("GS9, B2: gaten en rug komen uit de kern via maak.ts", () => {
  const std = standaardInstellingen(boekVan("Geladen", 99), "wikkel-99", "M");
  const opt = { taal: "nl" as const, titel: "Naaivolgorde", kop: "kop", staart: "staart", verborgenKnoop: false };
  it("elk vak: gaten { nummer, x, d } van holesOf en de rugmaat van het uitgebreide patroon", () => {
    const inst = laad("kikko-99");
    const b = binnenInhoud(f, inst, std, opt);
    const H = [...holesOf(inst)].map(([nummer, [x, d]]) => ({ nummer, x, d }));
    expect(H).toHaveLength(12);
    for (const v of b.vakken) {
      expect(v.gaten).toEqual(H);
      expect(v.rug).toBe(inst.spine);
    }
  });
  it("gemengd (GS10): elk vak de gaten van zijn eigen patroon", () => {
    const zoek = (n: string) => (["yotsume-99", "asanoha-99"].includes(n) ? laad(n) : null);
    const i = { ...std, gemengd: true, vakken: [{ ...leegVak(), patroon: "yotsume-99" }, { ...leegVak(), patroon: "asanoha-99" }] };
    const b = binnenInhoud(f, laad("kikko-99"), i, opt, zoek);
    expect(b.vakken[0]!.gaten).toEqual([...holesOf(laad("yotsume-99"))].map(([nummer, [x, d]]) => ({ nummer, x, d })));
    expect(b.vakken[1]!.gaten).toHaveLength(7);
    expect(b.vakken[2]!.gaten).toHaveLength(12);
  });
});
