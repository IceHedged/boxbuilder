// H25.15 (plan 0.9.11, hoofdstuk 7): de hele export voor de Cricut op echte ontwerpen, van ontwerp tot snijbestand
// (`maakCricut`). De regels van 4.2 op de teruggelezen bestanden van een zwenkdoos (referentiekaart) en van het voorbeeld
// van het plan (4.5), CI4 door de hele keten en de controle van stap 8.
import { describe, expect, it } from "vitest";
import { BLOKHOEK, MAT } from "../../../src/boxbuilder/kern/cricut";
import { controleer } from "../../../src/boxbuilder/kern/cricut/controle";
import { lijnletters } from "../../../src/boxbuilder/kern/cricut/letters";
import { afstandTotRand, afstandTotStuk, inVeelhoek, omhullende } from "../../../src/boxbuilder/kern/cricut/meetkunde";
import { schrijf } from "../../../src/boxbuilder/kern/cricut/schrijven";
import { snijlijnen } from "../../../src/boxbuilder/kern/cricut/snijlijnen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import {
  bekijk, blikken, exporteer, foutenCR1, foutenCR2a, foutenCR3, foutenCR6, foutenCR7, foutenDekking, foutenDubbel, foutenOverlap, foutenVanMat, keuzes, kleinsteAfstand, lengte, materiaalVan, metVellen,
  naarBlok, naarUitslag, nietGedekt, opLijnen, proefpunten, referentiekaart, stukjes, TOL, uitslagenVan, vel, voorbeeldVanHetPlan, type Blik, type Geval,
} from "./export-hulp";

const eens = <T>(maak: () => T): (() => T) => {
  let x: T | undefined;
  return () => (x ??= maak());
};
/** De referentiekaart "modulair-zwenkdoos" met vellen van 500 × 700 in het sierpapier en het binnenpapier. */
const zwenkdoos = eens((): Ontwerp => metVellen(referentiekaart("modulair-zwenkdoos"), [vel(500, 700)]));
/** Het voorbeeld van het plan met vellen van 700 × 1000. */
const voorbeeld = eens((): Ontwerp => metVellen(voorbeeldVanHetPlan(), [vel(700, 1000)]));

const zwenk = eens(() => exporteer(zwenkdoos()));
const plan = eens(() => exporteer(voorbeeld()));
const planMetOvermaat = eens(() => exporteer(voorbeeld(), keuzes(voorbeeld(), { overmaten: false })));
const zwenkRand15 = eens(() => exporteer(zwenkdoos(), keuzes(zwenkdoos(), {}, { rand: 15 })));
const zwenkTussen5 = eens(() => exporteer(zwenkdoos(), keuzes(zwenkdoos(), {}, { tussen: 5 })));
const beide = (): [string, Geval][] => [["zwenkdoos", zwenk()], ["voorbeeld", plan()]];
const perGeval = (f: (b: Blik) => string[]): string[] => beide().flatMap(([naam, g]) => blikken(g.uit).flatMap(f).map((x) => `${naam}: ${x}`));

describe("de snijbestanden van een zwenkdoos en van het voorbeeld van het plan", () => {
  it("CR9, CM10: de zwenkdoos geeft bestanden voor sierpapier, binnenpapier en grijsbord; het voorbeeld ook voor linnen en vouwkarton", () => {
    expect(zwenk().uit.materialen.map((m) => [m.groep.sleutel, m.groep.soort, m.matten.length])).toEqual([
      ["papier:p1", "papier", 2],
      ["papier:p2", "papier", 2],
      ["grijsbord:2", "grijsbord", 5],
    ]);
    expect(plan().uit.materialen.map((m) => [m.groep.sleutel, m.groep.soort, m.matten.length])).toEqual([
      ["papier:p1", "papier", 0],
      ["papier:p2", "papier", 2],
      ["papier:linnen", "linnen", 1],
      ["vouwkarton:vouwkarton", "vouwkarton", 1],
      ["grijsbord:2", "grijsbord", 3],
    ]);
    // elk deel van elk materiaal ligt op precies één mat, of staat in pastNiet (CR9); niets ontbreekt (CM10)
    for (const [, g] of beide())
      for (const m of g.uit.materialen) {
        const codes = [...m.matten.flatMap((x) => x.codes.flat()), ...m.pastNiet.map((p) => p.code)].sort();
        expect(codes).toEqual(m.groep.delen.map((d) => d.code).sort());
        expect(m.tekort).toBeNull();
      }
  });

  it("CR6: de maat van het blok, in punten × 25,4 / 72, is de berekende maat op 0,01 mm; width en height in mm", () => {
    expect(perGeval(foutenCR6)).toEqual([]);
    // een vast getal: het vouwkarton VK1 van 192 × 192 begint op 10 − 6,35 = 3,65: blok 195,65 × 195,65 mm = 554,598 punten
    const vk = materiaalVan(plan().uit, "vouwkarton:vouwkarton").matten[0]!;
    expect(vk.svg).toContain('width="195.65mm" height="195.65mm" viewBox="0 0 554.598 554.598"');
    expect(vk.indeling.blok).toEqual({ b: 195.65, h: 195.65 });
  });

  it("CR1: elke snijlijn ligt ten minste 10 mm binnen het stuk; ook met een rand van 15 mm", () => {
    expect(perGeval(foutenCR1)).toEqual([]);
    for (const b of [...blikken(zwenk().uit), ...blikken(plan().uit)]) expect([b.mat.indeling.rand, b.mat.indeling.smalleRand]).toEqual([10, false]);
    const ruim = blikken(zwenkRand15().uit);
    expect(ruim.flatMap(foutenVanMat)).toEqual([]);
    for (const b of ruim) {
      expect([b.mat.indeling.rand, b.mat.indeling.smalleRand]).toEqual([15, false]);
      // CR5: het eerste deel ligt rand − 6,35 verder; de ankersnede (0, 0) → (2, 2) ligt in het afval
      const punten = b.sneden.flatMap((l) => [l.van, l.naar]);
      expect(Math.min(...punten.map((p) => p.x))).toBeCloseTo(15 - BLOKHOEK, 2);
      expect(Math.min(...punten.map((p) => p.y))).toBeCloseTo(15 - BLOKHOEK, 2);
      expect(b.anker?.naar.x).toBeCloseTo(2, 2);
      // de kleinste afstand tot de vier randen van het stuk is ten minste 15
      const { breedte, hoogte } = b.mat.indeling.stuk;
      const dicht = Math.min(...punten.map((p) => Math.min(p.x + BLOKHOEK, p.y + BLOKHOEK, breedte - BLOKHOEK - p.x, hoogte - BLOKHOEK - p.y)));
      expect(dicht).toBeGreaterThanOrEqual(15 - TOL);
    }
  });

  it("CR2: geen lijnstuk staat twee keer in een bestand; elke rand van elk deel ligt op een snijlijn; twee delen overlappen niet", () => {
    expect(perGeval(foutenDubbel)).toEqual([]);
    expect(perGeval(foutenDekking)).toEqual([]);
    expect(perGeval(foutenOverlap)).toEqual([]);
    // delen tegen elkaar (tussen 0): de acht scharnierstroken van 111,5 × 41 delen hun randen: minder snijlijn dan acht losse omtrekken
    const b = blikken(zwenk().uit).find((x) => x.mat.codes[0]!.length === 8)!;
    expect(kleinsteAfstand(b)).toBeLessThanOrEqual(TOL);
    const som = b.sneden.reduce((s, l) => s + lengte(l), 0);
    const omtrekken = b.delen.reduce((s, d) => s + d.contour.reduce((t, p, i) => t + lengte({ van: p, naar: d.contour[(i + 1) % d.contour.length]! }), 0), 0);
    // vier rijen van twee: 4 × 41 tussen de kolommen en zes randen tussen de rijen zijn gedeeld
    expect(omtrekken - som).toBeGreaterThan(4 * 41 + 6 * 60);
    expect(b.g.groepen.snijden.filter((p) => p.gesloten)).toEqual([]);
    // een deel zonder gedeelde rand blijft één gesloten pad
    const los = blikken(zwenk().uit).find((x) => x.mat.codes[0]!.join() === "P12")!;
    expect(los.g.groepen.snijden.filter((p) => p.gesloten)).toHaveLength(1);
  });

  it("CR2: met tussen 5 is de kleinste afstand tussen twee delen ten minste 5 mm, en deelt geen deel een rand", () => {
    const bl = blikken(zwenkTussen5().uit);
    expect(bl.flatMap(foutenVanMat)).toEqual([]);
    const meer = bl.filter((b) => b.delen.length > 1);
    expect(meer.length).toBeGreaterThan(3);
    for (const b of meer) {
      expect(kleinsteAfstand(b), b.naam).toBeGreaterThanOrEqual(5 - TOL);
      // elk deel is één gesloten pad
      expect(b.g.groepen.snijden.filter((p) => p.gesloten), b.naam).toHaveLength(b.delen.length);
    }
    expect(Math.min(...meer.map(kleinsteAfstand))).toBeCloseTo(5, 2);
  });

  it("CR2a: geen twee evenwijdige randen van twee delen dichter dan 3 mm bij elkaar, tenzij zij samenvallen", () => {
    expect(perGeval(foutenCR2a)).toEqual([]);
    expect(blikken(zwenkRand15().uit).flatMap(foutenCR2a)).toEqual([]);
  });

  it("CR3: geen blok groter dan het snijvlak van zijn mat; de mat volgt uit de lengte van het stuk (CM3)", () => {
    expect(perGeval(foutenCR3)).toEqual([]);
    for (const [, g] of beide())
      for (const b of blikken(g.uit)) {
        const { mat, stuk, blok } = b.mat.indeling;
        expect(mat, b.naam).toBe(stuk.hoogte > MAT.klein.raster.h + 1e-9 ? "groot" : "klein");
        expect(blok.b).toBeLessThanOrEqual(MAT[mat].snijvlak.b + 1e-9);
        expect(blok.h).toBeLessThanOrEqual(MAT[mat].snijvlak.h + 1e-9);
      }
  });

  it("CR7: elk bestand bevat alleen svg, title, g en path, met M, L en Z, fill none en de kleur van zijn groep", () => {
    expect(perGeval(foutenCR7)).toEqual([]);
    const alle = [...blikken(zwenk().uit), ...blikken(plan().uit)];
    // papier, linnen en vouwkarton: snijden en rillen; grijsbord: snijden en schrijven, geen rillen (CR11)
    for (const b of alle) {
      const groepen = [...b.mat.svg.matchAll(/<g id="([^"]*)">/g)].map((x) => x[1]);
      expect(groepen, b.naam).toEqual(b.materiaal.groep.soort === "grijsbord" ? ["snijden", "schrijven"] : ["snijden", "rillen"]);
      expect(b.g.titel).toBe(`${b.materiaal.naam} – mat ${b.mat.nummer}`);
    }
    expect(alle.map((b) => b.mat.svg).join("")).not.toMatch(/<text|<use|transform|dasharray|<rect|<line|<poly|<circle/);
  });
});

describe("CR7a: de code op het grijsbord van een echt ontwerp", () => {
  const grijs = (g: Geval): Blik[] => blikken(g.uit).filter((b) => b.materiaal.groep.soort === "grijsbord");

  it("CR7a: elk kartondeel breder dan 8 mm heeft zijn code binnen zijn contour, ten minste 2 mm van elke snijlijn", () => {
    for (const [naam, g] of beide()) {
      const bl = grijs(g);
      expect(bl.length).toBeGreaterThan(2);
      for (const b of bl) {
        const paden = b.g.groepen.schrijven;
        const perDeel = b.delen.map(() => [] as typeof paden);
        for (const p of paden) {
          // het hele pad ligt binnen precies één deel
          const thuis = b.delen.flatMap((d, i) => (p.punten.every((q) => inVeelhoek(q, d.contour)) ? [i] : []));
          expect(thuis, `${naam} ${b.naam}`).toHaveLength(1);
          perDeel[thuis[0]!]!.push(p);
          // CR7a: 2 mm van elke snijlijn van het bestand (de contour, een gedeelde lijn, een gat, de ankersnede)
          for (const s of stukjes(p))
            for (const l of [...b.sneden, ...(b.anker ? [b.anker] : [])]) {
              const d = Math.min(afstandTotStuk(s.van, l.van, l.naar), afstandTotStuk(s.naar, l.van, l.naar), afstandTotStuk(l.van, s.van, s.naar), afstandTotStuk(l.naar, s.van, s.naar));
              expect(d, `${naam} ${b.naam}`).toBeGreaterThanOrEqual(2 - TOL);
            }
        }
        b.delen.forEach((d, i) => {
          const { code } = d.plaats.deel;
          const zonder = b.mat.zonderCode.includes(code);
          // de code past op elk deel van deze twee ontwerpen
          expect(zonder, `${naam} ${code}`).toBe(Math.min(d.plaats.b, d.plaats.h) < 8);
          if (zonder) return expect(perDeel[i]).toEqual([]);
          // dezelfde streken als de tabel van de lijnletters, ten hoogste 5 mm hoog
          expect(perDeel[i]!.length, `${naam} ${code}`).toBe(lijnletters(code, 5).paden.filter((x) => x.length > 1).length);
          const vak = omhullende(perDeel[i]!.flatMap((p) => p.punten));
          expect(Math.min(vak.x1 - vak.x0, vak.y1 - vak.y0)).toBeLessThanOrEqual(5 + TOL);
          // een kwartslag gedraaid als het deel hoger is dan breed
          if (code.length > 1) expect(vak.y1 - vak.y0 > vak.x1 - vak.x0, `${naam} ${code}`).toBe(d.plaats.h > d.plaats.b);
        });
      }
    }
    expect(grijs(zwenk()).flatMap((b) => b.mat.zonderCode)).toEqual([]);
  });

  it('CR7a: met "code met de pen" uit heeft geen bestand een groep schrijven; de snijlijnen blijven gelijk', () => {
    const uit = exporteer(voorbeeld(), keuzes(voorbeeld(), { pen: false }));
    const zonder = blikken(uit.uit);
    const met = blikken(plan().uit);
    expect(zonder.map((b) => b.mat.svg).join("")).not.toContain("schrijven");
    expect(zonder.every((b) => b.g.groepen.schrijven.length === 0 && b.mat.zonderCode.length === 0)).toBe(true);
    expect(zonder.map((b) => b.g.groepen.snijden)).toEqual(met.map((b) => b.g.groepen.snijden));
    expect(met.filter((b) => b.g.groepen.schrijven.length > 0).map((b) => b.materiaal.groep.soort)).toEqual(["grijsbord", "grijsbord", "grijsbord"]);
    // papier, linnen en vouwkarton krijgen nooit een code in het bestand (CI16)
    expect(zonder.filter((b) => b.materiaal.groep.soort !== "grijsbord").map((b) => b.mat.svg)).toEqual(met.filter((b) => b.materiaal.groep.soort !== "grijsbord").map((b) => b.mat.svg));
    expect(zonder.every((b) => b.mat.controle.goed)).toBe(true);
  });
});

describe("CI4: van de uitslag tot het snijbestand", () => {
  /** De delen van papier, linnen en vouwkarton op een mat, met hun uitslag van de kern. */
  const metUitslag = (g: Geval) => {
    const uitslagen = uitslagenVan(g.o, g.r);
    return blikken(g.uit)
      .filter((b) => b.materiaal.groep.soort !== "grijsbord")
      .map((b) => ({ b, delen: b.mat.indeling.plaatsen.map((plaats) => ({ plaats, u: uitslagen.get(plaats.deel.id)! })) }));
  };
  const ring = (c: { x: number; y: number }[]) => c.map((van, i) => ({ van, naar: c[(i + 1) % c.length]! }));

  it("CI4: met de overmaten uit zijn contour en vouwlijnen in het bestand, teruggedraaid en teruggeschoven, die van de uitslag op 0,01 mm", () => {
    let delen = 0;
    let gedraaid = 0;
    let rilpunten = 0;
    for (const [naam, g] of [["zwenkdoos", zwenk()], ["voorbeeld", planMetOvermaat()]] as const)
      for (const { b, delen: op } of metUitslag(g)) {
        for (const { plaats, u } of op) {
          expect(u, plaats.deel.id).toBeDefined();
          delen++;
          if (plaats.gedraaid) gedraaid++;
          const wie = `${naam} ${b.naam} ${plaats.deel.code}`;
          const zet = (l: { van: { x: number; y: number }; naar: { x: number; y: number } }) => ({ van: naarBlok(l.van, plaats), naar: naarBlok(l.naar, plaats) });
          // heen: de contour van de uitslag, op zijn plaats gezet, ligt op de snijlijnen van het bestand
          expect(nietGedekt(ring(u.contour).map(zet), b.sneden), wie).toEqual([]);
          // heen: elke vouwlijn van de uitslag (binnen de contour) ligt op een rillijn van het bestand
          // (een vouwlijn loopt in de uitslag soms door tot buiten de contour: daar is zij ingekort, CI5)
          const binnen = u.vouwlijnen.flatMap(proefpunten).filter((p) => inVeelhoek(p, u.contour) && afstandTotRand(p, u.contour) > 0.5);
          rilpunten += binnen.length;
          expect(binnen.map((p) => naarBlok(p, plaats)).filter((p) => !opLijnen(p, b.rillen)), wie).toEqual([]);
          // de maat van het deel is de omhullende van de uitslag, een kwartslag gedraaid of niet
          expect([plaats.b, plaats.h].map((x) => Number(x.toFixed(2)))).toEqual(plaats.gedraaid ? [u.hoogte, u.breedte] : [u.breedte, u.hoogte]);
        }
        // terug: elke snijlijn en rillijn van het bestand is, teruggedraaid en teruggeschoven, een lijn van de uitslag van een deel
        // (per proefpunt: een doorlopende lijn van CR2 loopt over meer dan één deel)
        const vanDeel = (lijnen: typeof b.sneden, bron: (u: (typeof op)[number]["u"]) => typeof b.sneden) =>
          lijnen.flatMap(proefpunten).filter((p) => !op.some(({ plaats, u }) => opLijnen(naarUitslag(p, plaats), bron(u))));
        expect(vanDeel(b.sneden, (u) => [...ring(u.contour), ...(u.sneden ?? []), ...u.naDrogenSnijden]), `${naam} ${b.naam}`).toEqual([]);
        expect(vanDeel(b.rillen, (u) => u.vouwlijnen), `${naam} ${b.naam}`).toEqual([]);
      }
    expect([delen, gedraaid]).toEqual([20, 8]);
    expect(rilpunten).toBeGreaterThan(1000);
  });
});

describe("stap 8: de controle van elk snijbestand", () => {
  it("stap 8: elk snijbestand van deze tests is goed, en voldoet aan alle regels van 4.2", () => {
    for (const g of [zwenk(), plan(), planMetOvermaat(), zwenkRand15(), zwenkTussen5()]) {
      const bl = blikken(g.uit);
      expect(bl.map((b) => b.mat.controle)).toEqual(bl.map(() => ({ goed: true, fouten: [] })));
      expect(bl.flatMap(foutenVanMat)).toEqual([]);
    }
  });

  it("stap 8: een met opzet verschoven deel (1 mm in de rand) wordt geweigerd met CR1; op de rand zelf is het goed", () => {
    const m = materiaalVan(zwenk().uit, "papier:p1").matten.find((x) => x.indeling.plaatsen.length === 8)!.indeling;
    const schuif = (dx: number) => {
      const plaatsen = m.plaatsen.map((p, i) => (i === m.plaatsen.length - 1 ? { ...p, x: m.stuk.breedte - BLOKHOEK - m.rand - p.b + dx } : p));
      const blok = { b: Math.max(...plaatsen.map((p) => p.x + p.b)), h: Math.max(...plaatsen.map((p) => p.y + p.h)) };
      const verschoven = { ...m, plaatsen, blok };
      return controleer(schrijf(snijlijnen(verschoven), blok, "proef"), verschoven);
    };
    expect(schuif(0)).toEqual({ goed: true, fouten: [] });
    const fout = schuif(1);
    expect(fout.goed).toBe(false);
    expect(fout.fouten.map((f) => f.regel)).toEqual(["CR1"]);
    // het echte bestand tegen een kleiner stuk: ook geweigerd
    const echt = materiaalVan(zwenk().uit, "papier:p1").matten[0]!;
    expect(controleer(echt.svg, { ...echt.indeling, stuk: { breedte: echt.indeling.stuk.breedte - 1, hoogte: echt.indeling.stuk.hoogte } }).fouten.map((f) => f.regel)).toEqual(["CR1"]);
  });

  it("stap 8: de toetsen van deze tests vinden een dubbel lijnstuk, een rand zonder snijlijn, een overlap en een bijna gedeelde rand", () => {
    const m = materiaalVan(zwenk().uit, "papier:p1");
    const mat = m.matten.find((x) => x.indeling.plaatsen.length === 8)!;
    const goed = bekijk(m, mat);
    expect(foutenVanMat(goed)).toEqual([]);
    // CR2: een lijnstuk staat er twee keer (voor een deel)
    const l = goed.sneden.find((x) => lengte(x) > 50)!;
    const half = { van: l.van, naar: { x: (l.van.x + l.naar.x) / 2, y: (l.van.y + l.naar.y) / 2 } };
    expect(foutenDubbel({ ...goed, sneden: [...goed.sneden, half] })).toHaveLength(1);
    // CR2: een snijlijn ontbreekt
    expect(foutenDekking({ ...goed, sneden: goed.sneden.filter((x) => x !== l) }).length).toBeGreaterThan(0);
    // CR2, CR2a: het laatste deel 1 mm naar links: het overlapt zijn buur; 1 mm naar rechts: een rand op 1 mm van een andere
    const schuif = (dx: number) => {
      const plaatsen = mat.indeling.plaatsen.map((p, i) => (i === mat.indeling.plaatsen.length - 1 ? { ...p, x: p.x + dx } : p));
      const indeling = { ...mat.indeling, plaatsen };
      return bekijk(m, { ...mat, indeling, svg: schrijf(snijlijnen(indeling), indeling.blok, "proef") });
    };
    expect(foutenOverlap(schuif(-1))).toHaveLength(1);
    expect(foutenOverlap(schuif(1))).toEqual([]);
    expect(foutenCR2a(schuif(1)).length).toBeGreaterThan(0);
    expect(foutenCR1(schuif(1)).length).toBeGreaterThan(0);
    expect(foutenCR6(schuif(1)).length).toBeGreaterThan(0);
    expect(foutenCR7({ ...goed, mat: { ...mat, svg: mat.svg.replace("</svg>", '<text x="1" y="1">P4</text></svg>') } }).length).toBeGreaterThan(0);
    expect(foutenCR3({ ...goed, mat: { ...mat, indeling: { ...mat.indeling, blok: { b: 293, h: 100 } } } })).toHaveLength(1);
  });
});
