// H25.15 (plan 0.9.11, hoofdstuk 7): de hele export voor de Cricut op echte ontwerpen: wat de export met de uitslag doet
// en wat de schakelaars doen (4.1, 4.5): CI1, CR13, CI5, CI8–CI15.
import { describe, expect, it } from "vitest";
import { alleVlakken } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { uitslagenPerVlak } from "../../../src/boxbuilder/kern/bekleding/uitslagen";
import { maakCricut, STANDAARD_KEUZES, type Lijn, type Punt } from "../../../src/boxbuilder/kern/cricut";
import { afstandTotRand, inVeelhoek, omhullende } from "../../../src/boxbuilder/kern/cricut/meetkunde";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { OVERMAAT } from "../../../src/boxbuilder/kern/uitslag";
import { pasOnderdelenToe } from "../../../src/boxbuilder/kern/vrij/vertaal";
import { handleidingLui } from "../../../src/boxbuilder/pdf/handleiding";
import { tekenUitslag } from "../../../src/boxbuilder/teken/uitslag";
import {
  bekijk, blikken, exporteer, foutenVanMat, keuzes, lengte, materiaalVan, metVellen, naarBlok, naarUitslag, nietGedekt, opLijnen, proefpunten, referentiekaart, stukjes, TOL, uitFixture, uitslagenVan, vel,
  voorbeeldVanHetPlan, waar, type Blik, type Geval,
} from "./export-hulp";

const eens = <T>(maak: () => T): (() => T) => {
  let x: T | undefined;
  return () => (x ??= maak());
};
const zonderGrijsbord = (o: Ontwerp, k: { overmaten?: boolean; bogen?: boolean } = {}) => exporteer(o, keuzes(o, { grijsbord: false, ...k }));
const VIER = [[true, true], [true, false], [false, true], [false, false]] as const;
const zelfde = (a: Punt, b: Punt): boolean => Math.hypot(a.x - b.x, a.y - b.y) <= TOL;
/** De mat waar het deel met deze code op ligt, teruggelezen, met de plaats en de uitslag van de kern. */
function deelOpMat(g: Geval, sleutel: string, code: string) {
  const m = materiaalVan(g.uit, sleutel);
  const w = waar(m, code);
  if (!w) throw new Error(`${code} ligt op geen mat`);
  return { b: bekijk(m, w.mat), plaats: w.plaats, u: uitslagenVan(g.o, g.r).get(w.plaats.deel.id)! };
}
const opMat = (l: Lijn, plaats: Parameters<typeof naarBlok>[1]): Lijn => ({ van: naarBlok(l.van, plaats), naar: naarBlok(l.naar, plaats) });
/** De clipPath-id's van een tekening komen uit een teller: per svg op volgorde nummeren. */
function normaal(svg: string): string {
  const ids = new Map<string, string>();
  for (const m of svg.matchAll(/id="([^"]+)"/g)) if (!ids.has(m[1]!)) ids.set(m[1]!, `id${ids.size}`);
  return svg.replace(/(id="|url\(#)([^")]+)/g, (_, a: string, id: string) => a + (ids.get(id) ?? id));
}

describe("CI1, CR13: de export voor de Cricut staat apart", () => {
  it("CI1, CR13: maakCricut verandert het ontwerp en het resultaat niet; de aftekentekening, de print 1:1 en de uitslagen in SVG blijven gelijk", () => {
    const o = metVellen(referentiekaart("modulair-leeg"), [vel(500, 700)]);
    const r = berekenTemplate(o);
    /** De andere uitvoer van Export: de tekeningen van de handleiding (zonder de stappen) en de uitslagen zoals ExportScherm ze maakt. */
    const uitvoer = () => ({
      paginas: handleidingLui(o, r, "nl", { aftekening: true, print: true, handleiding: false }).paginas.map((p) => [p.deel, p.titel, normaal(p.maak())]),
      uitslagen: uitslagenPerVlak(o, alleVlakken(o, r), pasOnderdelenToe(r.blokken, o.onderdelen)).flatMap((u) => (u.opties[0]?.delen ?? []).filter((d) => d.uitslag).map((d) => tekenUitslag(d.uitslag!, d.label ?? d.naam))),
    });
    const [oVoor, rVoor] = [JSON.stringify(o), JSON.stringify(r)];
    const voor = uitvoer();
    expect(new Set(voor.paginas.map((p) => p[0]))).toEqual(new Set(["grijsbord", "papier", "print"]));
    expect(voor.uitslagen.length).toBeGreaterThan(1);
    // de regel Cricut aan, met elke stand van de schakelaars
    const uit = VIER.map(([overmaten, bogen]) => maakCricut(o, r, { ...STANDAARD_KEUZES, overmaten, bogen }));
    expect(uit[0]!.materialen.flatMap((m) => m.matten).length).toBeGreaterThan(2);
    // CR13: het ontwerp en het resultaat zijn diep gelijk aan vóór de export
    expect(JSON.stringify(o)).toBe(oVoor);
    expect(JSON.stringify(r)).toBe(rVoor);
    // CI1: de andere uitvoer is tekst voor tekst gelijk
    expect(uitvoer()).toEqual(voor);
    // dezelfde invoer geeft dezelfde bestanden
    expect(maakCricut(o, r, STANDAARD_KEUZES).materialen.map((m) => m.matten.map((x) => x.svg))).toEqual(uit[0]!.materialen.map((m) => m.matten.map((x) => x.svg)));
  });
});

describe("CI8: de overmaat door de hele keten", () => {
  it("CI4, CI8: met de overmaten aan ligt elke contour binnen de uitslag; alleen het deel met overmaat is kleiner, precies de overmaat", () => {
    const g = zonderGrijsbord(metVellen(referentiekaart("o2"), [vel(500, 700)]));
    const uitslagen = uitslagenVan(g.o, g.r);
    const kleiner: string[] = [];
    for (const b of blikken(g.uit))
      for (const d of b.delen) {
        const u = uitslagen.get(d.plaats.deel.id)!;
        // elk punt van de contour op de mat ligt, teruggedraaid en teruggeschoven, in of op de contour van de uitslag
        const terug = d.contour.map((p) => naarUitslag(p, d.plaats));
        for (const p of terug) expect(inVeelhoek(p, u.contour, TOL) || afstandTotRand(p, u.contour) <= TOL, `${b.naam} ${d.plaats.deel.code}`).toBe(true);
        const vak = omhullende(terug);
        const maat = [vak.x1 - vak.x0, vak.y1 - vak.y0].map((x) => Number(x.toFixed(3)));
        if (!d.plaats.deel.zonderOvermaat) {
          expect(maat).toEqual([u.breedte, u.hoogte]);
          continue;
        }
        kleiner.push(d.plaats.deel.code);
        // CI8: de strook om de bak (478 × 45) heeft twee overmaatlijnen: bij de sluiting (x 476) en bij de verborgen onderrand (y 43)
        expect([u.breedte, u.hoogte]).toEqual([478, 45]);
        expect(u.naDrogenSnijden.map((l) => [l.van.x, l.van.y, l.naar.x, l.naar.y])).toEqual([[476, 0, 476, 45], [0, 43, 478, 43]]);
        // het deel is precies de overmaat korter en de rand ligt op de overmaatlijn
        expect(maat).toEqual([478 - OVERMAAT, 45 - OVERMAAT]);
        expect([vak.x1, vak.y1]).toEqual([476, 43]);
        expect(b.mat.zonderOvermaat).toBe(true);
        // de overmaatlijn is de rand: zij ligt op een snijlijn van het bestand, en de strook erbuiten is weg
        expect(nietGedekt(u.naDrogenSnijden.map((l) => opMat({ van: { x: Math.min(l.van.x, 476), y: Math.min(l.van.y, 43) }, naar: { x: Math.min(l.naar.x, 476), y: Math.min(l.naar.y, 43) } }, d.plaats)), b.sneden)).toEqual([]);
      }
    expect(kleiner).toEqual(["P1"]);
    expect(blikken(g.uit).flatMap(foutenVanMat)).toEqual([]);
    // CI11a uit: de contour van de uitslag, met de overmaat: 2 mm groter
    const met = zonderGrijsbord(g.o, { overmaten: false });
    const p1 = waar(materiaalVan(met.uit, "papier:p1"), "P1")!;
    expect([p1.plaats.b, p1.plaats.h, p1.plaats.deel.zonderOvermaat, p1.mat.zonderOvermaat]).toEqual([45, 478, false, false]);
  });
});

describe("CI11: de twee schakelaars, los van elkaar", () => {
  /** De referentiekaart Ladekastje: P3 is de strook om de losse bak, met overmaat bij de sluiting en de sneden van twee bogen. */
  const kastje = eens(() => metVellen(referentiekaart("modulair-ladekastje"), [vel(700, 1000)]));
  const vier = eens(() => VIER.map(([overmaten, bogen]) => ({ overmaten, bogen, g: zonderGrijsbord(kastje(), { overmaten, bogen }) })));
  const stand = (overmaten: boolean, bogen: boolean) => vier().find((x) => x.overmaten === overmaten && x.bogen === bogen)!.g;
  const plaatsen = (g: Geval) => g.uit.materialen.map((m) => m.matten.map((x) => [x.indeling.mat, x.indeling.stuk, x.indeling.blok, x.indeling.plaatsen.map((p) => [p.deel.code, p.x, p.y, p.b, p.h, p.gedraaid])]));

  it("CI11: de vier combinaties geven elk goede bestanden en noemen hun standen", () => {
    for (const { overmaten, bogen, g } of vier()) {
      expect(g.uit.standen).toEqual({ overmaten, bogen });
      expect(blikken(g.uit).flatMap(foutenVanMat)).toEqual([]);
      const strook = waar(materiaalVan(g.uit, "papier:p1"), "P3")!;
      expect([strook.mat.zonderOvermaat, strook.mat.metSneden, strook.mat.losStuk]).toEqual([overmaten, bogen, []]);
    }
  });

  it("CI11b: de schakelaar bogen verandert geen maat en geen plaats", () => {
    expect(plaatsen(stand(true, false))).toEqual(plaatsen(stand(true, true)));
    expect(plaatsen(stand(false, false))).toEqual(plaatsen(stand(false, true)));
    // en de rillijnen blijven dezelfde
    expect(blikken(stand(true, false).uit).map((b) => b.g.groepen.rillen)).toEqual(blikken(stand(true, true).uit).map((b) => b.g.groepen.rillen));
  });

  it("CI11a: de maat van het deel met overmaat verschilt 2 mm tussen de standen; de andere delen zijn gelijk", () => {
    const maten = (g: Geval) => new Map(g.uit.materialen.flatMap((m) => m.matten.flatMap((x) => x.indeling.plaatsen.map((p) => [p.deel.code, [p.deel.b, p.deel.h]] as const))));
    const [aan, uit] = [maten(stand(true, true)), maten(stand(false, true))];
    expect(uit.get("P3")).toEqual([422, 74.5]);
    expect(aan.get("P3")).toEqual([422 - OVERMAAT, 74.5]);
    for (const [code, maat] of uit) if (code !== "P3") expect(aan.get(code), code).toEqual(maat);
  });

  it("CI9, CI11: met CI11a uit en CI11b aan liggen de sneden op dezelfde plaats in het deel, even lang als in de uitslag", () => {
    const [aan, uit] = [deelOpMat(stand(true, true), "papier:p1", "P3"), deelOpMat(stand(false, true), "papier:p1", "P3")];
    // de uitslag: één overmaatlijn (x 420) en 2 × 17 sneden van de bogen
    const sneden = aan.u.naDrogenSnijden.filter((l) => !(l.van.x === 420 && l.naar.x === 420));
    expect([aan.u.naDrogenSnijden.length, sneden.length]).toEqual([35, 34]);
    for (const { b, plaats } of [aan, uit]) {
      // elke snede van de uitslag staat één keer in de groep snijden, met dezelfde eindpunten
      const open = b.g.groepen.snijden.filter((p) => !p.gesloten && p.punten.length === 2);
      for (const s of sneden) {
        const l = opMat(s, plaats);
        expect(open.filter((p) => (zelfde(p.punten[0]!, l.van) && zelfde(p.punten[1]!, l.naar)) || (zelfde(p.punten[0]!, l.naar) && zelfde(p.punten[1]!, l.van))), JSON.stringify(s)).toHaveLength(1);
      }
      // in het deel: teruggezet naar de assen van de uitslag dezelfde punten, in beide standen van CI11a
      expect(plaats.deel.sneden).toHaveLength(34);
      plaats.deel.sneden.forEach((s, i) => {
        expect(s.gesloten).toBe(false);
        expect(s.punten.map((p) => ({ x: p.x + plaats.deel.verschuiving.x, y: p.y + plaats.deel.verschuiving.y }))).toEqual([sneden[i]!.van, sneden[i]!.naar]);
      });
    }
    // CI8 en CI9 samen: de overmaatlijn is de rand geworden, geen snede
    expect(nietGedekt([opMat(aan.u.naDrogenSnijden.find((l) => l.van.x === 420)!, aan.plaats)], aan.b.sneden)).toEqual([]);
    expect(aan.b.g.groepen.snijden.filter((p) => p.gesloten)).toHaveLength(0);
    // CI11b uit: geen enkele snede van de bogen in het bestand (de sneden liggen binnen het deel, niet op de rand)
    const zonder = deelOpMat(stand(true, false), "papier:p1", "P3");
    const binnen = sneden.map((s) => naarBlok({ x: (s.van.x + s.naar.x) / 2, y: (s.van.y + s.naar.y) / 2 }, zonder.plaats));
    expect(binnen.filter((p) => opLijnen(p, zonder.b.sneden))).toEqual([]);
    expect(binnen.filter((p) => !opLijnen(p, aan.b.sneden))).toEqual([]);
    expect(zonder.plaats.deel.sneden).toEqual([]);
    expect(aan.b.g.groepen.snijden.length - zonder.b.g.groepen.snijden.length).toBe(34);
  });

  it("CI11: op een ontwerp zonder overmaat en zonder sneden geeft elke combinatie byte voor byte dezelfde snijbestanden", () => {
    const o = metVellen(referentiekaart("modulair-zwenkdoos"), [vel(500, 700)]);
    const alle = VIER.map(([overmaten, bogen]) => zonderGrijsbord(o, { overmaten, bogen }));
    // de zwenkdoos heeft geen overmaat en geen sneden in papier
    for (const u of uitslagenVan(alle[0]!.o, alle[0]!.r).values()) expect([u.naDrogenSnijden.length, u.sneden?.length ?? 0]).toEqual([0, 0]);
    const bestanden = (g: Geval) => g.uit.materialen.flatMap((m) => m.matten.map((x) => [m.groep.sleutel, x.nummer, x.keer, x.svg]));
    expect(bestanden(alle[0]!).length).toBe(4);
    for (const g of alle.slice(1)) expect(bestanden(g)).toEqual(bestanden(alle[0]!));
  });
});

describe("CI9, CI10, CI12, CI13: sneden in papier en uitsnedes in vouwkarton, in één ontwerp", () => {
  /**
   * De referentiekaart Doos met venster, met in het eerste vak een inzet met een uitsnede met lippen en een open cirkel.
   * Papier: P10 en P14 hebben acht sneden na het drogen (een venster met ingekorte flappen), P11 en P15 een gat als ring.
   */
  const metInzet = eens(() => {
    const o = referentiekaart("modulair-venster");
    const vak = (o.modulair!.ruimte.inhoud as unknown as Record<string, { module?: unknown }[]>)["0.0"]![0]!;
    vak.module = { soort: "inzet", uitsnedes: [{ vorm: "rechthoek", x: 40, y: 40, l: 30, b: 20, soort: "lippen" }, { vorm: "cirkel", x: 40, y: 80, l: 20, b: 20, soort: "open" }] };
    return metVellen(o, [vel(700, 1000)]);
  });
  const aan = eens(() => zonderGrijsbord(metInzet()));
  const uit = eens(() => zonderGrijsbord(metInzet(), { bogen: false }));
  const vouwkarton = (g: Geval): Blik => blikken(g.uit).find((b) => b.materiaal.groep.soort === "vouwkarton")!;

  it("CI12: een ontwerp met een inzet geeft een snijbestand voor het vouwkarton, met de groepen snijden en rillen en geen groep schrijven", () => {
    expect(aan().r.meldingen).toEqual([]);
    const m = materiaalVan(aan().uit, "vouwkarton:vouwkarton");
    expect([m.groep.soort, m.naam, m.groep.stukken, m.matten.length]).toEqual(["vouwkarton", "Vouwkarton 350 g", [vel(500, 700, 4)], 1]);
    expect(m.matten[0]!.codes).toEqual([["VK1"]]);
    expect([...m.matten[0]!.svg.matchAll(/<g id="([^"]*)">/g)].map((x) => x[1])).toEqual(["snijden", "rillen"]);
    // CI16: de code staat niet in het bestand, en ontbreekt daar niet als melding
    expect([m.matten[0]!.zonderCode, m.profiel.gereedschap]).toEqual([[], { mes: "fijn", rilpen: true, pen: false }]);
    expect(blikken(aan().uit).flatMap(foutenVanMat)).toEqual([]);
    expect(blikken(uit().uit).flatMap(foutenVanMat)).toEqual([]);
  });

  it("CI13: met bogen uit staan alle uitsnedes van het vouwkarton nog in het bestand; de sneden van het papier in hetzelfde ontwerp niet", () => {
    // vouwkarton: byte voor byte hetzelfde bestand
    expect(vouwkarton(uit()).mat.svg).toBe(vouwkarton(aan()).mat.svg);
    expect([vouwkarton(uit()).mat.metSneden, vouwkarton(aan()).mat.metSneden]).toEqual([true, true]);
    const { b, plaats, u } = deelOpMat(uit(), "vouwkarton:vouwkarton", "VK1");
    // de uitsnedes: 3 open sneden (de H-snede van de lippen) en 1 gesloten ring (de cirkel van 64 stukjes)
    expect(u.sneden).toHaveLength(3 + 64);
    expect(plaats.deel.sneden.map((s) => [s.gesloten, s.punten.length])).toEqual([[false, 2], [false, 2], [false, 2], [true, 64]]);
    expect(nietGedekt(u.sneden!.map((l) => opMat(l, plaats)), b.sneden)).toEqual([]);
    // papier: met bogen aan de sneden, met bogen uit alleen de contouren
    for (const code of ["P10", "P11", "P14", "P15"]) {
      const [met, zonder] = [deelOpMat(aan(), "papier:p2", code), deelOpMat(uit(), "papier:p2", code)];
      const sneden = [...met.u.naDrogenSnijden, ...(met.u.sneden ?? [])];
      expect(sneden.length, code).toBe(code === "P10" || code === "P14" ? 8 : 4);
      const midden = sneden.map((s) => ({ x: (s.van.x + s.naar.x) / 2, y: (s.van.y + s.naar.y) / 2 }));
      expect(midden.filter((p) => !opLijnen(naarBlok(p, met.plaats), met.b.sneden)), code).toEqual([]);
      expect(midden.filter((p) => opLijnen(naarBlok(p, zonder.plaats), zonder.b.sneden)), code).toEqual([]);
      expect([met.plaats.deel.sneden.length > 0, zonder.plaats.deel.sneden.length, met.b.mat.metSneden, zonder.b.mat.metSneden], code).toEqual([true, 0, true, false]);
    }
  });

  it("CI13, CI5: elke rillijn van een lip staat in de groep rillen; geen hulpvouw staat in een bestand", () => {
    const { b, plaats, u } = deelOpMat(aan(), "vouwkarton:vouwkarton", "VK1");
    // 8 rillijnen van de inzet en 2 van de lippen van de uitsnede
    expect(u.vouwlijnen).toHaveLength(10);
    const lippen = u.vouwlijnen.slice(8);
    expect(lippen.map((l) => Number(lengte(l).toFixed(2)))).toEqual([30, 30]);
    for (const l of u.vouwlijnen.map((x) => opMat(x, plaats))) expect(b.g.groepen.rillen.filter((p) => (zelfde(p.punten[0]!, l.van) && zelfde(p.punten[1]!, l.naar)) || (zelfde(p.punten[0]!, l.naar) && zelfde(p.punten[1]!, l.van)))).toHaveLength(1);
    expect(b.g.groepen.rillen).toHaveLength(10);
    // CI5: de hulpvouwen van de uitslagen (die geen vouwlijn zijn) liggen op geen rillijn en op geen snijlijn
    const uitslagen = uitslagenVan(aan().o, aan().r);
    let hulp = 0;
    for (const x of blikken(aan().uit))
      for (const d of x.delen) {
        const w = uitslagen.get(d.plaats.deel.id)!;
        const punten = w.hulpvouwen.flatMap(proefpunten).filter((p) => !opLijnen(p, w.vouwlijnen) && !opLijnen(p, w.contour.map((van, i) => ({ van, naar: w.contour[(i + 1) % w.contour.length]! }))));
        hulp += punten.length;
        expect(punten.map((p) => naarBlok(p, d.plaats)).filter((p) => opLijnen(p, [...x.rillen, ...x.sneden])), `${x.naam} ${d.plaats.deel.code}`).toEqual([]);
      }
    expect(hulp).toBeGreaterThan(20);
  });

  it("CI9: elke snede staat één keer in de groep snijden, met dezelfde eindpunten als in de uitslag", () => {
    // P10: acht losse sneden uit naDrogenSnijden
    const p10 = deelOpMat(aan(), "papier:p2", "P10");
    expect(p10.u.naDrogenSnijden).toHaveLength(8);
    const open = p10.b.g.groepen.snijden.filter((p) => !p.gesloten && p.punten.length === 2);
    for (const s of p10.u.naDrogenSnijden.map((l) => opMat(l, p10.plaats)))
      expect(open.filter((p) => (zelfde(p.punten[0]!, s.van) && zelfde(p.punten[1]!, s.naar)) || (zelfde(p.punten[0]!, s.naar) && zelfde(p.punten[1]!, s.van)))).toHaveLength(1);
    // P11: het gat uit `sneden` (vier stukjes kop aan staart) is één gesloten pad met dezelfde vier punten (CI15)
    const p11 = deelOpMat(aan(), "papier:p2", "P11");
    const ring = p11.b.g.groepen.snijden.filter((p) => p.gesloten && p.punten.length === 4 && p.punten.every((q, i) => zelfde(naarUitslag(q, p11.plaats), p11.u.sneden![i]!.van)));
    expect(ring).toHaveLength(1);
  });

  it("CI10: een kring van alleen sneden is een bedoeld gat en wordt gesneden; geen deel van dit ontwerp is een los stuk", () => {
    const bl = blikken(aan().uit);
    expect(bl.flatMap((b) => b.mat.losStuk)).toEqual([]);
    expect(bl.flatMap((b) => b.mat.indeling.plaatsen.filter((p) => p.deel.losStuk))).toEqual([]);
    // besluit 2: de acht sneden van P10 (vier schuin, vier recht) sluiten samen een kring binnen het deel en blijven alle acht
    expect(deelOpMat(aan(), "papier:p2", "P10").plaats.deel.sneden.map((s) => [s.gesloten, s.punten.length])).toEqual(Array.from({ length: 8 }, () => [false, 2]));
  });
});

describe("CI14, CI15: de ingelezen SVG in het snijbestand", () => {
  /** Het voorbeeld van het plan met vier uitsnedes: twee uit een bestaand SVG-bestand, een open cirkel en een rechthoek met lippen. */
  const fixtures = eens(() => [uitFixture("sleutel", "Sleutel", 78, 32), uitFixture("C-abs", "C", 40, 78)]);
  const geval = eens(() => {
    const o = voorbeeldVanHetPlan([...fixtures(), { vorm: "cirkel", x: 115, y: 78, l: 24, b: 24, soort: "open" }, { vorm: "rechthoek", x: 78, y: 124, l: 50, b: 20, soort: "lippen" }]);
    return deelOpMat(zonderGrijsbord(metVellen(o, [vel(700, 1000)])), "vouwkarton:vouwkarton", "VK1");
  });

  it("CI14: de punten van de uitsnede uit tests/fixtures/svg/ zijn in het snijbestand, teruggezet, de punten in sneden op 0,01 mm; het aantal is gelijk", () => {
    const { b, plaats, u } = geval();
    expect(fixtures().map((f) => [f.bron, f.punten!.length])).toEqual([["svg", 51], ["svg", 17]]);
    // de uitslag: 51 + 17 stukjes van de twee vormen, 64 van de cirkel, 3 van de lippen
    expect(u.sneden).toHaveLength(51 + 17 + 64 + 3);
    let begin = 0;
    for (const f of fixtures()) {
      const n = f.punten!.length;
      const bron = u.sneden!.slice(begin, begin + n);
      begin += n;
      // de stukjes van de uitslag sluiten kop aan staart en komen terug op hun begin
      bron.forEach((l, i) => expect(zelfde(l.naar, bron[(i + 1) % n]!.van)).toBe(true));
      // in het bestand: één gesloten pad met dezelfde punten in dezelfde volgorde, geen punt erbij of eraf
      const pad = b.g.groepen.snijden.filter((p) => p.gesloten && p.punten.length === n && zelfde(naarUitslag(p.punten[0]!, plaats), bron[0]!.van));
      expect(pad, f.naam).toHaveLength(1);
      pad[0]!.punten.forEach((p, i) => {
        const q = naarUitslag(p, plaats);
        expect(Math.hypot(q.x - bron[i]!.van.x, q.y - bron[i]!.van.y), `${f.naam} punt ${i}`).toBeLessThanOrEqual(TOL);
      });
      // de vorm is die van het bestand (SV5), niet opnieuw vereenvoudigd: dezelfde zijden als de ingelezen veelhoek
      const zijden = (punten: Punt[]) => punten.map((p, i) => Math.hypot(p.x - punten[(i + 1) % n]!.x, p.y - punten[(i + 1) % n]!.y)).sort((x, y) => x - y);
      const [bestand, ingelezen] = [zijden(pad[0]!.punten), zijden(f.punten!.map(([x, y]) => ({ x, y })))];
      bestand.forEach((z, i) => expect(Math.abs(z - ingelezen[i]!), `${f.naam} zijde ${i}`).toBeLessThanOrEqual(TOL));
    }
  });

  it("CI15: elke gesloten uitsnede is één gesloten pad; het aantal gesloten paden van de uitsnedes is het aantal uitsnedes", () => {
    const { b, plaats } = geval();
    // het deel ligt alleen op de mat: zijn contour is één gesloten pad (CR2), de andere gesloten paden zijn de uitsnedes
    const gesloten = b.g.groepen.snijden.filter((p) => p.gesloten);
    expect(gesloten.map((p) => p.punten.length)).toEqual([plaats.deel.contour.length, 51, 17, 64]);
    // de rechthoek met lippen is geen gesloten vorm: drie open sneden (naast de ankersnede)
    const open = b.g.groepen.snijden.filter((p) => !p.gesloten);
    expect(open.map((p) => p.punten.length)).toEqual([2, 2, 2, 2]);
    expect(b.anker).not.toBeNull();
    expect(plaats.deel.sneden.map((s) => s.gesloten)).toEqual([true, true, true, false, false, false]);
    expect(foutenVanMat(b)).toEqual([]);
    // het mes snijdt elke uitsnede in één gang: de stukjes van één pad sluiten aan
    for (const p of gesloten) expect(stukjes(p)).toHaveLength(p.punten.length);
  });
});
