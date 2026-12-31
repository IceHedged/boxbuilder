// H25.15 (plan 0.9.11, hoofdstuk 7): alle referentiekaarten door de export voor de Cricut, met de schakelaar voor de
// overmaten aan en uit: geen fout, CR1, CR2, CR3, CR6, CR7 en stap 8 voor elke mat. Daarna CI1 en CR13 met de hele
// handleiding. Draait met ZWAAR=1.
import { describe, expect, it } from "vitest";
import { referentieKaarten } from "../../../scripts/referenties";
import { maakCricut, STANDAARD_KEUZES } from "../../../src/boxbuilder/kern/cricut";
import { alleVlakken } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { uitslagenPerVlak } from "../../../src/boxbuilder/kern/bekleding/uitslagen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { pasOnderdelenToe } from "../../../src/boxbuilder/kern/vrij/vertaal";
import { maakHandleidingVan } from "../../../src/boxbuilder/pdf/handleiding";
import { tekenUitslag } from "../../../src/boxbuilder/teken/uitslag";
import { blikken, foutenVanBestand, foutenVanMat, vel, voorbeeldVanHetPlan } from "./export-hulp";

/** Papier zonder vellen krijgt vellen van 500 × 700 (20 stuks, looprichting langs de hoogte); linnen en eigen vellen blijven. */
function metVellen(o: Ontwerp): Ontwerp {
  const k = structuredClone(o);
  return { ...k, papiersoorten: (k.papiersoorten ?? []).map((p) => (p.soort === "linnen" || p.vellen.length > 0 ? p : { ...p, vellen: [vel(500, 700)] })) };
}

describe.each(referentieKaarten())("$naam", ({ o: kaart }) => {
  const o = metVellen(kaart);
  const r = berekenTemplate(o);
  it.each([["aan", true], ["uit", false]] as const)("de export met de overmaten %s: geen fout, CR1, CR2, CR3 en stap 8 voor elke mat", (_, overmaten) => {
    const uit = maakCricut(o, r, { ...STANDAARD_KEUZES, overmaten });
    expect(uit.standen).toEqual({ overmaten, bogen: true });
    const bl = blikken(uit);
    expect(bl.length).toBeGreaterThan(0);
    // stap 8 slaagt voor elk bestand
    expect(bl.filter((b) => !b.mat.controle.goed).map((b) => `${b.naam}: ${JSON.stringify(b.mat.controle.fouten)}`)).toEqual([]);
    // CR1, CR2 (geen dubbel lijnstuk), CR3, CR6 en CR7, nagerekend op het teruggelezen bestand
    expect(bl.flatMap(foutenVanBestand)).toEqual([]);
    // CR2 (elke rand op een snijlijn, geen overlap) en CR2a
    expect(bl.flatMap(foutenVanMat)).toEqual([]);
    for (const m of uit.materialen) {
      // CR9, CM10: elk deel ligt op precies één mat, staat in pastNiet of ontbreekt
      const codes = [...m.matten.flatMap((x) => x.codes.flat()), ...m.pastNiet.map((p) => p.code), ...(m.tekort?.codes ?? [])].sort();
      expect(codes, m.groep.sleutel).toEqual(m.groep.delen.map((d) => d.code).sort());
      // PL6, besluit 1: zonder bestand geen matten
      if (m.groep.geenBestand) expect(m.matten).toEqual([]);
      // CR12: de nummers tellen door
      expect(m.matten.map((x) => x.nummer)).toEqual(m.matten.map((_, i) => i + 1));
    }
  });
});

describe("CI1, CR13: met de regel Cricut aan en uit is elke andere uitvoer gelijk", () => {
  /** De clipPath-id's van een tekening komen uit een teller: per svg op volgorde nummeren. */
  function normaal(svg: string): string {
    const ids = new Map<string, string>();
    for (const m of svg.matchAll(/id="([^"]+)"/g)) if (!ids.has(m[1]!)) ids.set(m[1]!, `id${ids.size}`);
    return svg.replace(/(id="|url\(#)([^")]+)/g, (_, a: string, id: string) => a + (ids.get(id) ?? id));
  }
  const kaarten = referentieKaarten();
  const gevallen: [string, Ontwerp][] = [
    ...["modulair-zwenkdoos", "o2", "modulair-ladekastje", "modulair-venster"].map((n): [string, Ontwerp] => [n, kaarten.find((k) => k.naam === n)!.o]),
    ["het voorbeeld van het plan", voorbeeldVanHetPlan()],
  ];
  it.each(gevallen)("CI1, CR13: %s: de handleiding, de aftekentekening, de print 1:1 en de uitslagen in SVG", (_, kaart) => {
    const o = metVellen(kaart);
    const r = berekenTemplate(o);
    const uitvoer = () => ({
      // de hele handleiding met de aftekentekeningen en de print 1:1 (de pagina's van de PDF)
      handleiding: maakHandleidingVan(o, r, "nl", { aftekening: true, print: true }).paginas.map((p) => [p.titel, p.formaat ?? "", normaal(p.svg)]),
      // de uitslagen in SVG, zoals ExportScherm.svelte ze maakt
      uitslagen: uitslagenPerVlak(o, alleVlakken(o, r), pasOnderdelenToe(r.blokken, o.onderdelen)).flatMap((u) => (u.opties[0]?.delen ?? []).filter((d) => d.uitslag).map((d) => tekenUitslag(d.uitslag!, d.label ?? d.naam))),
    });
    const [oVoor, rVoor] = [JSON.stringify(o), JSON.stringify(r)];
    // de regel uit
    const voor = uitvoer();
    expect(voor.handleiding.length).toBeGreaterThan(10);
    expect(voor.uitslagen.length).toBeGreaterThan(1);
    // de regel aan, in elke stand van de schakelaars
    for (const overmaten of [true, false]) for (const bogen of [true, false]) expect(maakCricut(o, r, { ...STANDAARD_KEUZES, overmaten, bogen }).materialen.length).toBeGreaterThan(1);
    // CR13: er komen alleen bestanden bij: het ontwerp, het resultaat en de andere uitvoer zijn gelijk
    expect(JSON.stringify(o)).toBe(oVoor);
    expect(JSON.stringify(r)).toBe(rVoor);
    const na = uitvoer();
    expect(na.handleiding.map((p) => p[0])).toEqual(voor.handleiding.map((p) => p[0]));
    na.handleiding.forEach((p, i) => expect(p[2] === voor.handleiding[i]![2], `pagina ${i + 1}: ${p[0]}`).toBe(true));
    expect(na.uitslagen).toEqual(voor.uitslagen);
  });
});
