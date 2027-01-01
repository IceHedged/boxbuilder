// 27.35, besluiten: FA17.
// 27.35 BO9, BO11, BO12, BO13 (0.9.12, aanvulling 1): de kruisjes van de boorgaten op de aftekentekening van het
// grijsbord en op de print 1:1.
import { describe, expect, it } from "vitest";
import type { Aftekening } from "../../../src/boxbuilder/kern/aftekenen";
import { vormVan } from "../../../src/boxbuilder/kern/contract/vormen";
import { maakCricut, STANDAARD_KEUZES } from "../../../src/boxbuilder/kern/cricut";
import { grijsbordKeuze, grijsbordPerDikte } from "../../../src/boxbuilder/kern/kartonindeling";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst } from "../../../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { verdeelInTegels } from "../../../src/boxbuilder/kern/tegels";
import { grijsbordPaginas, handleidingDelen, tekstenVan } from "../../../src/boxbuilder/pdf/handleiding";
import { BOORKRUIS, boorkruisSvg, ketting, kruisjesOpVel } from "../../../src/boxbuilder/teken/boorkruis";
import { letterKader, overlappen } from "../../../src/boxbuilder/teken/labels";
import { boorgaten, boorgatTelling } from "../../../src/boxbuilder/vormen/zwenk/boorgaten";
import { doos2, doos4, doos6Kaal, proefstukTrap } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

/** Wat de export doet (`handleidingDelen`): de stuklijst, de vellen en de pagina's van het grijsbord. */
function grijsbord(o: Ontwerp, metAansluiting = true) {
  const r = berekenTemplate(o);
  const stuklijst = effectieveStuklijst(o, r);
  const { formaten, instelling } = grijsbordKeuze(o.grijsbord, o.template, o.looprichting);
  const vellen = grijsbordPerDikte(stuklijst, formaten, instelling).flatMap((x) => x.vellen.map((v) => v.aftekening));
  const per = vormVan(r).boorgaten?.(r);
  const paginas = grijsbordPaginas(stuklijst, tekstenVan("nl", o, r), { aftekening: true, print: true }, o.instellingen.t ?? 2, formaten, instelling, ...(metAansluiting ? [per] : []));
  return { o, r, vellen, per, paginas, stuklijst, kruisjes: (a: Aftekening, p = per) => kruisjesOpVel(a, p, stuklijst, instelling.stukLetter) };
}
const tel = (s: string, wat: string) => s.split(wat).length - 1;
/** De middens van de kruisjes in een SVG (in de assen van die SVG): het pad is "M x−h y L x+h y M x y−h L x y+h". */
function kruisMiddens(svg: string): { x: number; y: number; arm: number }[] {
  return [...svg.matchAll(/<path d="M([-\d.]+) ([-\d.]+) L([-\d.]+) ([-\d.]+) M([-\d.]+) ([-\d.]+) L([-\d.]+) ([-\d.]+)"[^>]*data-boorgat="kruis"/g)].map((m) => {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = m.slice(1).map(Number) as [number, number, number, number, number, number, number, number];
    // BO9: haaks, even lang, met één midden
    expect(y0).toBe(y1);
    expect(x2).toBe(x3);
    expect(Math.abs((x0 + x1) / 2 - x2)).toBeLessThan(0.002);
    expect(Math.abs((y2 + y3) / 2 - y0)).toBeLessThan(0.002);
    expect(Math.abs(x1 - x0 - (y3 - y2))).toBeLessThan(0.002);
    return { x: x2, y: y0, arm: x1 - x0 };
  });
}

describe("BO11: de kruisjes op de vellen van doos 6", () => {
  const { r, vellen, per, paginas, kruisjes } = grijsbord(doos6Kaal());
  const perVel = vellen.map((a) => kruisjes(a));
  const alle = perVel.flat();

  it("het aantal kruisjes op alle vellen is het aantal boorgaten", () => {
    expect(per).toEqual(boorgaten(r));
    expect(boorgatTelling(r).totaal).toBe(48);
    expect(alle).toHaveLength(boorgatTelling(r).totaal);
    // per code: elk exemplaar heeft zijn kruisjes, ook beide lagen van een arm
    const perCode: Record<string, number> = {};
    vellen.forEach((a, i) => perVel[i]!.forEach((k) => {
      const code = a.delen.find((d) => d.label === k.label)!.deel.naam;
      perCode[code] = (perCode[code] ?? 0) + 1;
    }));
    expect(perCode).toEqual(boorgatTelling(r).perCode);
  });

  it("de plaats op het vel (± 0,01), ook bij een gedraaid deel; BO9: een vierkant van 5 × 5 om het midden", () => {
    const draaiingen = new Set<number>();
    vellen.forEach((a, i) => {
      for (const d of a.delen) {
        const lijst = per![d.deel.naam] ?? [];
        const eigen = perVel[i]!.filter((k) => k.label === d.label);
        expect(eigen, d.label).toHaveLength(lijst.length);
        if (!lijst.length) continue;
        draaiingen.add(d.draai);
        const [L, B] = [d.deel.b, d.deel.h];
        lijst.forEach((g, n) => {
          // de plaat: x vanaf links, y vanaf onder; het vel: y omlaag; SM13: draai met de klok mee
          const [u, v] = [g.x, B - g.y];
          const p = d.draai === 90 ? { x: d.x + B - v, y: d.y + u } : d.draai === 180 ? { x: d.x + L - u, y: d.y + B - v } : d.draai === 270 ? { x: d.x + v, y: d.y + L - u } : { x: d.x + u, y: d.y + v };
          const k = eigen[n]!;
          expect(Math.abs(k.midden.x - p.x), `${d.label} x`).toBeLessThan(0.01);
          expect(Math.abs(k.midden.y - p.y), `${d.label} y`).toBeLessThan(0.01);
          // binnen het deel op het vel
          expect(k.midden.x).toBeGreaterThan(d.x);
          expect(k.midden.x).toBeLessThan(d.x + d.breedte);
          expect(k.midden.y).toBeGreaterThan(d.y);
          expect(k.midden.y).toBeLessThan(d.y + d.hoogte);
          expect(k.soort).toBe("kruis");
          const xs = k.omtrek.map((q) => q.x);
          const ys = k.omtrek.map((q) => q.y);
          expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(BOORKRUIS, 6);
          expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(BOORKRUIS, 6);
          expect((Math.max(...xs) + Math.min(...xs)) / 2).toBeCloseTo(k.midden.x, 6);
          expect((Math.max(...ys) + Math.min(...ys)) / 2).toBeCloseTo(k.midden.y, 6);
        });
      }
    });
    // doos 6 heeft liggende en gedraaide armen op haar vellen
    expect(draaiingen.size).toBeGreaterThan(1);
  });

  it("twee maten per kruisje: van de dichtstbijzijnde rand, of van het kruisje dat ertussen ligt, tot het midden", () => {
    vellen.forEach((a, i) => {
      for (const k of perVel[i]!) {
        const d = a.delen.find((x) => x.label === k.label)!;
        const anderen = perVel[i]!.filter((x) => x.label === k.label && x !== k).map((x) => x.midden);
        const lengte = (l: { van: { x: number; y: number }; naar: { x: number; y: number } }) => Math.hypot(l.naar.x - l.van.x, l.naar.y - l.van.y);
        const begin = (p: { x: number; y: number }) => [p.x - d.x, d.x + d.breedte - p.x, p.y - d.y, d.y + d.hoogte - p.y].some((e) => Math.abs(e) < 1e-6) || anderen.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 1e-6);
        for (const l of [k.maatLinks, k.maatOnder]) {
          expect(begin(l.van), k.label).toBe(true);
          expect(l.naar).toEqual(k.midden);
          // haaks op een rand
          expect(Math.min(Math.abs(l.naar.x - l.van.x), Math.abs(l.naar.y - l.van.y))).toBeLessThan(1e-6);
        }
        // het getal: op 0,1 (H1.1)
        expect(Math.abs(k.vanLinks - lengte(k.maatLinks))).toBeLessThanOrEqual(0.05 + 1e-9);
        expect(Math.abs(k.vanOnder - lengte(k.maatOnder))).toBeLessThanOrEqual(0.05 + 1e-9);
        expect(k.vanLinks * 10).toBeCloseTo(Math.round(k.vanLinks * 10), 9);
      }
    });
    // de arm: 7,5 van elke rand; de wand van de doos: 11,8 van de zijrand
    expect(alle.some((k) => k.vanLinks === 7.5 && k.vanOnder === 7.5)).toBe(true);
    expect(alle.some((k) => k.vanLinks === 11.8)).toBe(true);
  });

  it("de aftekentekening: per vel haar kruisjes, elk met twee getallen, en de zin over het boren", () => {
    const tekeningen = paginas.inhoud.map((p) => p.maak(""));
    expect(tekeningen).toHaveLength(vellen.length);
    tekeningen.forEach((svg, i) => {
      const n = perVel[i]!.length;
      const middens = kruisMiddens(svg);
      expect(middens).toHaveLength(n);
      expect(tel(svg, 'data-gat-lijn="links"') + tel(svg, 'data-gat-lijn="onder"')).toBe(2 * n);
      expect(tel(svg, 'data-gat-maat="links"') + tel(svg, 'data-gat-maat="onder"')).toBe(2 * n);
      // geen maat l × b en geen snijlijn bij een kruisje: de Cricut en het mes snijden een boorgat niet
      expect(svg).not.toContain('data-gat-maat="maat"');
      expect(svg).not.toContain('data-gat="omtrek"');
      expect(svg.includes("Boor op elk kruisje een gat van 3 mm."), paginas.inhoud[i]!.titel).toBe(n > 0);
      if (n < 2) return;
      // op schaal: de afstanden tussen de kruisjes kloppen met het vel, en een kruisje is 5 mm × de schaal
      const schaal = middens[0]!.arm / BOORKRUIS;
      const [p, q] = [perVel[i]![0]!.midden, perVel[i]![1]!.midden];
      expect(Math.hypot(middens[1]!.x - middens[0]!.x, middens[1]!.y - middens[0]!.y) / schaal).toBeCloseTo(Math.hypot(q.x - p.x, q.y - p.y), 1);
    });
    expect(perVel.some((x) => x.length === 0)).toBe(true);
  });

  it("de print 1:1: de unieke plaatsen zijn die van de aftekentekening, op ware grootte", () => {
    const naam = (i: number) => paginas.inhoud[i]!.titel;
    vellen.forEach((_, i) => {
      // de tegels van dit vel (de overzichtspagina heeft geen kruisjes)
      const tegels = paginas.print.filter((p) => p.titel.endsWith(` – ${naam(i)}`)).map((p) => p.maak(""));
      const middens = tegels.flatMap(kruisMiddens);
      for (const m of middens) expect(m.arm).toBeCloseTo(BOORKRUIS, 3);
      const uniek = [...new Set(middens.map((m) => `${m.x.toFixed(2)} ${m.y.toFixed(2)}`))].sort();
      expect(uniek).toEqual([...new Set(perVel[i]!.map((k) => `${k.midden.x.toFixed(2)} ${k.midden.y.toFixed(2)}`))].sort());
    });
  });

  it("BO9: het kruisje is twee lijnen van 5 mm; op schaal 0,5 van 2,5", () => {
    expect(BOORKRUIS).toBe(5);
    expect(kruisMiddens(boorkruisSvg({ x: 10, y: 20 }, 1))).toEqual([{ x: 10, y: 20, arm: 5 }]);
    expect(kruisMiddens(boorkruisSvg({ x: 10, y: 20 }, 0.5))).toEqual([{ x: 10, y: 20, arm: 2.5 }]);
  });
});

describe("BO12: zonder het veld gaten geen kruisjes", () => {
  it("de zwenkdoos van nu: de aftekentekening en de print zijn tekst-gelijk met en zonder de aansluiting", () => {
    const o = voorbeeldRomp("zwenk");
    const met = grijsbord(o);
    const zonder = grijsbord(o, false);
    expect(met.per).toBeUndefined();
    for (const a of met.vellen) expect(met.kruisjes(a)).toEqual([]);
    const tekst = (g: typeof met) => [...g.paginas.inhoud, ...g.paginas.print].map((p) => `${p.titel}\n${p.maak("")}`);
    expect(tekst(met)).toEqual(tekst(zonder));
    expect(tekst(met).length).toBeGreaterThan(2);
    for (const svg of tekst(met)) {
      expect(svg).not.toContain("data-boorgat");
      expect(svg).not.toContain("Boor op");
    }
  });

  it("een code zonder boorgaten, en een gat dat niet op het deel ligt: geen kruisje", () => {
    const { vellen, kruisjes } = grijsbord(doos6Kaal());
    expect(vellen.flatMap((a) => kruisjes(a, {}))).toEqual([]);
    expect(vellen.flatMap((a) => kruisjes(a, { ZA: [{ x: 500, y: 7.5, d: 3 }] }))).toEqual([]);
  });
});

describe("BO8, BO11: de export geeft de boorgaten van de vorm door", () => {
  it("doos 6: de pagina's van het grijsbord in de export hebben samen 48 kruisjes; de zwenkdoos van nu geen", () => {
    const kruisjes = (o: Ontwerp) =>
      handleidingDelen(o, berekenTemplate(o), "nl", { aftekening: true, print: false, handleiding: false })
        .paginas.filter((p) => p.deel === "grijsbord")
        .reduce((n, p) => n + tel(p.maak(), 'data-boorgat="kruis"'), 0);
    expect(kruisjes(doos6Kaal())).toBe(48);
    expect(kruisjes(voorbeeldRomp("zwenk"))).toBe(0);
  });
});

describe("BO9–BO13: een plaat met een vorm (doos 2: de voorwand WU1 met de lade-opening)", () => {
  const g = grijsbord(doos2());
  // de punten van de achterwand B (dezelfde maat, geen vorm) ook op WU1: de toets hangt niet af van de lijst van de vorm
  const per = { ...g.per, WU1: g.per!.B! };
  const wu1 = g.vellen.find((a) => a.delen.some((d) => d.label === "WU1"))!;
  const uitsparing = g.stuklijst.karton.find((p) => p.code === "WU1")!.uitsparingen![0]!;
  /** Een punt van de plaat (x, y zoals haar contour) op het vel, zelf nagerekend (SM13: met de klok mee). */
  const opBlad = (d: { x: number; y: number; draai: number }, [L, B]: [number, number], x: number, y: number) =>
    d.draai === 90 ? { x: d.x + B - y, y: d.y + x } : d.draai === 180 ? { x: d.x + L - x, y: d.y + B - y } : d.draai === 270 ? { x: d.x + y, y: d.y + L - x } : { x: d.x + x, y: d.y + y };
  const rond = (p: { x: number; y: number }) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
  const afstand = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.hypot(p.x - q.x, p.y - q.y);

  it("BO11: het kruisje staat 52,2 van de rand met de uitsparing (de onderkant); de maat 19,8 begint op de hele rand", () => {
    const d = wu1.delen.find((x) => x.label === "WU1")!;
    expect(d.draai).toBe(0);
    // op het vel ligt de uitsparing boven: daar is de contour onderbroken
    expect(d.contour.some((p) => Math.abs(p.y - d.y) < 1e-6 && Math.abs(p.x - d.x - uitsparing.x) < 1e-6)).toBe(true);
    const k = g.kruisjes(wu1, per).filter((x) => x.label === "WU1");
    expect(k).toHaveLength(4);
    for (const x of k) {
      expect(x.midden.y - d.y).toBeCloseTo(52.2, 6);
      expect(x.vanOnder).toBe(19.8);
      expect(x.maatOnder.van.y).toBeCloseTo(d.y + 72, 6);
    }
  });

  it("BO10, BO11: elk kruisje van elk deel staat op dezelfde plaats als in het snijbestand, ook op een gedraaid deel", () => {
    const groepen = maakCricut(g.o, g.r, STANDAARD_KEUZES).materialen.map((m) => m.groep);
    const draaiingen = new Set<number>();
    for (const a of g.vellen)
      for (const d of a.delen) {
        const snij = groepen.flatMap((x) => x.boorgaten?.[`karton:${d.label}`] ?? []);
        if (snij.length) draaiingen.add(d.draai);
        const hier = g.kruisjes(a).filter((k) => k.label === d.label).map((k) => rond(k.midden)).sort();
        expect(hier, d.label).toEqual(snij.map((p) => rond(opBlad(d, [d.deel.b, d.deel.h], p.x, p.y))).sort());
      }
    expect(draaiingen.size).toBeGreaterThan(1);
  });

  it("SM13: bij elke draaiing van WU1 houdt het kruisje zijn afstand tot de twee onderste hoeken van de wand", () => {
    const basis = wu1.delen.find((x) => x.label === "WU1")!;
    for (const draai of [0, 90, 180, 270] as const) {
      const d = { ...basis, x: 7, y: 11, draai };
      const k = g.kruisjes({ ...wu1, delen: [d] }, per);
      const [links, rechts] = [opBlad(d, [324, 72], 0, 0), opBlad(d, [324, 72], 324, 0)];
      per.WU1.forEach((gat, i) => {
        expect(afstand(k[i]!.midden, links), `${draai}`).toBeCloseTo(Math.hypot(gat.x, gat.y), 5);
        expect(afstand(k[i]!.midden, rechts), `${draai}`).toBeCloseTo(Math.hypot(324 - gat.x, gat.y), 5);
      });
    }
  });

  it("een punt in de uitsparing: geen kruisje; boven de uitsparing: de maat vanaf een rand die er is", () => {
    const x = uitsparing.x + uitsparing.l / 2;
    expect(g.kruisjes(wu1, { WU1: [{ x, y: 20, d: 3 }] })).toEqual([]);
    expect(g.kruisjes(wu1, { WU1: [{ x, y: uitsparing.b + 2, d: 3 }] })[0]!.vanOnder).toBe(6);
    // onder de halve hoogte, maar de onderkant is daar weg: de maat komt van de bovenkant
    const d = wu1.delen.find((p) => p.label === "WU1")!;
    const contour = d.deel.uitslag!.contour.map((p) => (p.y === uitsparing.b ? { ...p, y: 10 } : p));
    const vel = { ...wu1, delen: [{ ...d, deel: { ...d.deel, uitslag: { ...d.deel.uitslag!, contour } } }] };
    const [k] = g.kruisjes(vel, { WU1: [{ x, y: 20, d: 3 }] });
    expect(k!.vanOnder).toBe(52);
    expect(k!.maatOnder.van.y).toBeCloseTo(d.y + 72, 6);
  });

  it("een wand met een eigen maat staat apart in de stuklijst en houdt haar kruisjes, net als de andere wand", () => {
    const o = doos6Kaal();
    const eigen = grijsbord({ ...o, onderdelen: { B2: { code: "B", status: "uitzondering", lengte: 304, dikte: 72, breedte: 2, x: 0, y: 0, z: 0 } } } as unknown as Ontwerp);
    expect(eigen.stuklijst.karton.find((p) => p.eigenMaat)).toMatchObject({ label: "B2", lengte: 304, breedte: 72 });
    const k = eigen.vellen.flatMap((a) => eigen.kruisjes(a));
    for (const label of ["B1", "B2"]) expect(k.filter((x) => x.label === label), label).toHaveLength(4);
  });
});

describe("BO11: kettingmaten (nakijkronde E, bevinding 1)", () => {
  const voorbeelden = [["proefstuk", grijsbord(proefstukTrap())], ["doos 4", grijsbord(doos4())]] as const;

  it("de regel: vanaf de rand, of vanaf het kruisje ertussen; een rij op gelijke afstanden is één ketting", () => {
    // een wand met twee paar gaten: elk paar vanaf zijn eigen zijrand
    const paren = [11.8, 39.8, 284.2, 312.2];
    expect(paren.map((x) => ketting(x, 324, x <= 324 - x, paren))).toEqual([0, 11.8, 312.2, 324]);
    // de strip: 7,5 / 60,4 / 60,4 / 60,4, alles vanaf één kant
    const strip = [7.5, 67.9, 128.3, 188.7];
    expect(strip.map((x) => ketting(x, 196, x <= 196 - x, strip))).toEqual([0, 7.5, 67.9, 128.3]);
    // is daar geen rand (een uitsparing), dan niet
    expect(strip.map((x) => ketting(x, 196, false, strip, false))).toEqual([67.9, 128.3, 188.7, 196]);
  });

  it("geen maatlijn loopt door een ander kruisje van het deel; de maten van het proefstuk", () => {
    for (const [naam, g] of voorbeelden)
      for (const a of g.vellen) {
        const ks = g.kruisjes(a);
        for (const k of ks)
          for (const l of [k.maatLinks, k.maatOnder]) {
            const [dx, dy] = [l.naar.x - l.van.x, l.naar.y - l.van.y];
            const len = Math.hypot(dx, dy);
            for (const q of ks.filter((x) => x.label === k.label && x !== k)) {
              const langs = ((q.midden.x - l.van.x) * dx + (q.midden.y - l.van.y) * dy) / len;
              const dwars = Math.abs((q.midden.x - l.van.x) * dy - (q.midden.y - l.van.y) * dx) / len;
              expect(dwars <= BOORKRUIS / 2 && langs > 0.01 && langs < len - 0.01, `${naam} ${k.label}`).toBe(false);
            }
          }
      }
    const proef = voorbeelden[0][1].vellen.flatMap((a) => voorbeelden[0][1].kruisjes(a));
    const van = (label: string) => proef.filter((k) => k.label === label).map((k) => k.vanLinks).sort((x, y) => x - y);
    expect(van("B1")).toEqual([25.8, 32]);
    expect(van("BZTC1")).toEqual([29.3, 32]);
    expect(van("ZT1")).toEqual([7.5, 60.4, 60.4, 60.4]);
  });

  it("op de tekening staat elk getal naast zijn eigen lijn, tussen haar twee punten", () => {
    for (const [naam, g] of voorbeelden)
      g.paginas.inhoud.forEach((p, i) => {
        if (!g.kruisjes(g.vellen[i]!).length) return;
        const svg = p.maak("");
        const schaal = kruisMiddens(svg)[0]!.arm / BOORKRUIS;
        const lijnen = [...svg.matchAll(/<line x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"[^>]*data-gat-lijn/g)].map((m) => m.slice(1).map(Number) as [number, number, number, number]);
        const getallen = [...svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"[^>]*data-gat-maat="(?:links|onder)"[^>]*>([\d,]+)</g)];
        expect(getallen.length).toBe(lijnen.length);
        for (const [, tx, ty, w] of getallen) {
          const [x, y, waarde] = [Number(tx), Number(ty), Number(w!.replace(",", "."))];
          const past = lijnen.some(([x1, y1, x2, y2]) => {
            const len = Math.hypot(x2 - x1, y2 - y1);
            const langs = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / len;
            const dwars = Math.abs((x - x1) * (y2 - y1) - (y - y1) * (x2 - x1)) / len;
            return Math.abs(len / schaal - waarde) < 0.1 && langs > -0.5 && langs < len + 0.5 && dwars < 6;
          });
          expect(past, `${naam} ${p.titel}: ${w}`).toBe(true);
        }
      });
  });
});

describe("FA13, BO11: de code van elk deel op de print 1:1 (nakijkronde E, bevinding 5)", () => {
  type Vak = { tekst: string; x: number; y: number; b: number; h: number };
  /** De codes en de maten op een tegel, met hun kader (mm op de pagina). */
  const teksten = (svg: string, soort: "deelcode" | "maat"): Vak[] =>
    [...svg.matchAll(new RegExp(`<text x="([-\\d.]+)" y="([-\\d.]+)"([^>]*)data-${soort}="([^"]+)"`, "g"))].map((m) => {
      const k = letterKader(Number(m[1]), Number(m[2]), m[4]!, Number(/font-size="([\d.]+)"/.exec(m[3]!)![1]), soort === "deelcode", m[3]!.includes("rotate"));
      return { tekst: m[4]!, ...k };
    });

  it("proefstuk en doos 4: elk deel heeft zijn code, in het deel; geen code en geen maat over een kruisje of over elkaar", () => {
    for (const g of [grijsbord(proefstukTrap()), grijsbord(doos4())])
      g.vellen.forEach((a, i) => {
        const ind = verdeelInTegels(a.vel);
        const gezien = new Set<string>();
        for (const p of g.paginas.print.filter((x) => x.titel.endsWith(` – ${g.paginas.inhoud[i]!.titel}`))) {
          const svg = p.maak("");
          const tegel = ind.tegels.find((t) => p.titel.startsWith(`${t.code} – `));
          if (!tegel) continue; // de overzichtspagina
          expect(svg).toContain("Schrijf op elk deel zijn code.");
          const codes = teksten(svg, "deelcode");
          const alles = [...codes, ...teksten(svg, "maat"), ...kruisMiddens(svg).map((k) => ({ tekst: "+", x: k.x + 10 - tegel.x - 2.5, y: k.y + 10 - tegel.y - 2.5, b: 5, h: 5 }))];
          alles.forEach((k, n) => alles.slice(n + 1).forEach((q) => expect(k.tekst !== "+" || q.tekst !== "+" ? overlappen(k, q) : false, `${p.titel}: ${k.tekst} en ${q.tekst}`).toBe(false)));
          for (const c of codes) {
            gezien.add(c.tekst);
            const d = a.delen.find((x) => x.label === c.tekst)!;
            const [x, y] = [c.x - 10 + tegel.x, c.y - 10 + tegel.y];
            expect(x > d.x && y > d.y && x + c.b < d.x + d.breedte && y + c.h < d.y + d.hoogte, c.tekst).toBe(true);
          }
        }
        expect([...gezien].sort()).toEqual(a.delen.map((d) => d.label).sort());
      });
  });

  it("BO12: zonder boorgaten staan er geen codes op de print", () => {
    for (const p of grijsbord(voorbeeldRomp("zwenk")).paginas.print) expect(p.maak("")).not.toMatch(/data-deelcode|data-codezin/);
  });
});
