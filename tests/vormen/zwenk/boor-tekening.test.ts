// 27.35 BO9, BO11, BO12, BO13 (0.9.12, aanvulling 1): de kruisjes van de boorgaten op de aftekentekening van het
// grijsbord en op de print 1:1.
import { describe, expect, it } from "vitest";
import { vormVan } from "../../../src/boxbuilder/kern/contract/vormen";
import { grijsbordKeuze, grijsbordPerDikte } from "../../../src/boxbuilder/kern/kartonindeling";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst } from "../../../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { grijsbordPaginas, handleidingDelen, tekstenVan } from "../../../src/boxbuilder/pdf/handleiding";
import { BOORKRUIS, boorkruisSvg, kruisjesOpVel } from "../../../src/boxbuilder/teken/boorkruis";
import { boorgaten, boorgatTelling } from "../../../src/boxbuilder/vormen/zwenk/boorgaten";
import { doos6Kaal } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

/** Wat de export doet (`handleidingDelen`): de stuklijst, de vellen en de pagina's van het grijsbord. */
function grijsbord(o: Ontwerp, metAansluiting = true) {
  const r = berekenTemplate(o);
  const stuklijst = effectieveStuklijst(o, r);
  const { formaten, instelling } = grijsbordKeuze(o.grijsbord, o.template, o.looprichting);
  const vellen = grijsbordPerDikte(stuklijst, formaten, instelling).flatMap((x) => x.vellen.map((v) => v.aftekening));
  const per = vormVan(r).boorgaten?.(r);
  const paginas = grijsbordPaginas(stuklijst, tekstenVan("nl", o, r), { aftekening: true, print: true }, o.instellingen.t ?? 2, formaten, instelling, ...(metAansluiting ? [per] : []));
  return { r, vellen, per, paginas };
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
  const { r, vellen, per, paginas } = grijsbord(doos6Kaal());
  const perVel = vellen.map((a) => kruisjesOpVel(a, per));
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

  it("twee maten per kruisje: van de dichtstbijzijnde randen van het deel tot het midden", () => {
    vellen.forEach((a, i) => {
      for (const k of perVel[i]!) {
        const d = a.delen.find((x) => x.label === k.label)!;
        const lengte = (l: { van: { x: number; y: number }; naar: { x: number; y: number } }) => Math.hypot(l.naar.x - l.van.x, l.naar.y - l.van.y);
        const opRand = (p: { x: number; y: number }) => [p.x - d.x, d.x + d.breedte - p.x, p.y - d.y, d.y + d.hoogte - p.y].some((e) => Math.abs(e) < 1e-6);
        const staand = Math.min(k.midden.x - d.x, d.x + d.breedte - k.midden.x);
        const liggend = Math.min(k.midden.y - d.y, d.y + d.hoogte - k.midden.y);
        for (const l of [k.maatLinks, k.maatOnder]) {
          expect(opRand(l.van), k.label).toBe(true);
          expect(l.naar).toEqual(k.midden);
          // haaks op een rand
          expect(Math.min(Math.abs(l.naar.x - l.van.x), Math.abs(l.naar.y - l.van.y))).toBeLessThan(1e-6);
        }
        // de twee maatlijnen zijn de twee kortste afstanden tot de randen: één staand, één liggend
        expect([lengte(k.maatLinks), lengte(k.maatOnder)].sort((x, y) => x - y).map((x) => Math.round(x * 100))).toEqual([staand, liggend].sort((x, y) => x - y).map((x) => Math.round(x * 100)));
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
    for (const a of met.vellen) expect(kruisjesOpVel(a, met.per)).toEqual([]);
    const tekst = (g: typeof met) => [...g.paginas.inhoud, ...g.paginas.print].map((p) => `${p.titel}\n${p.maak("")}`);
    expect(tekst(met)).toEqual(tekst(zonder));
    expect(tekst(met).length).toBeGreaterThan(2);
    for (const svg of tekst(met)) {
      expect(svg).not.toContain("data-boorgat");
      expect(svg).not.toContain("Boor op");
    }
  });

  it("een code zonder boorgaten, en een gat dat niet op het deel ligt: geen kruisje", () => {
    const { vellen } = grijsbord(doos6Kaal());
    expect(vellen.flatMap((a) => kruisjesOpVel(a, {}))).toEqual([]);
    expect(vellen.flatMap((a) => kruisjesOpVel(a, { ZA: [{ x: 500, y: 7.5, d: 3 }] }))).toEqual([]);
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
