// H6: alle maten in de aftekentekening blijven leesbaar en wijzen naar de juiste lijn.
import { describe, expect, it } from "vitest";
import { aftekeningen, MAAT_GRENS, type Aftekening } from "../src/boxbuilder/kern/aftekenen";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { berekenPapier } from "../src/boxbuilder/kern/papier";
import { opmaakAftekening, opmaakInzet, type Maatlabel } from "../src/boxbuilder/teken/aftekentekening";
import { afstandTotLijn, lijnRaaktKader, overlappen, spreid, type Kader } from "../src/boxbuilder/teken/labels";
import { voorbeeldOntwerp } from "./voorbeeld";

const teksten = { getal: (n: number) => String(Math.round(n * 100) / 100).replace(".", ","), recht: "recht", schuin: "schuin" };

function tekeningen(vellen: { breedte: number; hoogte: number; aantal: number }[], lagen: string[], Li = 112): Aftekening[] {
  const o = voorbeeldOntwerp();
  o.parameters.Li = { waarde: Li, bron: "gebruiker", status: "vastgezet" };
  o.papiersoorten = [{ id: "p1", naam: "Papier", kleur: "#7fb3d5", vellen }];
  o.bekleding = lagen.map((vlakken) => ({ papier: "p1", vlakken, methode: "automatisch" as const }));
  return aftekeningen(berekenPapier(o, berekenMaten(o))[0]!);
}

const gevallen: [string, Aftekening[]][] = [
  ["bouwplan 385 × 245, kruis bak", tekeningen([{ breedte: 385, hoogte: 245, aantal: 1 }], ["buiten-bak"])],
  ["binnenpapier 300 × 300", tekeningen([{ breedte: 300, hoogte: 300, aantal: 1 }], ["kraag", "binnenbodem", "binnen-deksel"])],
  // kleine schaal: alles op één groot vel, veel korte lijnen dicht op elkaar
  [
    "alles op 1000 × 700 (kleine schaal)",
    tekeningen([{ breedte: 1000, hoogte: 700, aantal: 1 }], ["buiten-bak", "buiten-deksel", "kraag", "binnenbodem", "binnen-deksel"]),
  ],
  ["band + stroken op smalle vellen", tekeningen([{ breedte: 300, hoogte: 100, aantal: 3 }], ["buiten-bak"])],
  ["zonder velmaat, lang doosje", tekeningen([], ["buiten-bak", "kraag"], 300)],
];

/** Wijst het label naar zijn lijn? Direct ernaast, of via een verwijslijn die op de lijn begint en bij het label eindigt. */
function wijstNaarLijn(l: Maatlabel): boolean {
  const [a, b] = l.lijn;
  const randpunten = [
    { x: l.kader.x, y: l.kader.y },
    { x: l.kader.x + l.kader.b, y: l.kader.y },
    { x: l.kader.x + l.kader.b, y: l.kader.y + l.kader.h },
    { x: l.kader.x, y: l.kader.y + l.kader.h },
    { x: l.kader.x + l.kader.b / 2, y: l.kader.y + l.kader.h / 2 },
    // middens van de randen
    { x: l.kader.x + l.kader.b / 2, y: l.kader.y },
    { x: l.kader.x + l.kader.b / 2, y: l.kader.y + l.kader.h },
    { x: l.kader.x, y: l.kader.y + l.kader.h / 2 },
    { x: l.kader.x + l.kader.b, y: l.kader.y + l.kader.h / 2 },
  ];
  const direct = Math.min(...randpunten.map((p) => afstandTotLijn(p, a, b))) <= 1.5;
  if (!l.leider) return direct;
  const begintOpLijn = afstandTotLijn(l.leider.van, a, b) < 1e-6;
  const k = l.kader;
  const eindigtBijLabel =
    l.leider.naar.x >= k.x - 1e-6 - (l.soort.startsWith("liniaal") ? 1 : 0) &&
    l.leider.naar.x <= k.x + k.b + 1e-6 + (l.soort.startsWith("liniaal") ? 1 : 0) &&
    l.leider.naar.y >= k.y - 1e-6 - (l.soort.startsWith("liniaal") ? 1 : 0) &&
    l.leider.naar.y <= k.y + k.h + 1e-6 + (l.soort.startsWith("liniaal") ? 1 : 0);
  return begintOpLijn && eindigtBijLabel;
}

describe("H6 leesbaarheid van de aftekentekening", () => {
  for (const [naam, lijst] of gevallen) {
    it(`${naam}: geen labels over elkaar, elk label bij zijn lijn`, () => {
      expect(lijst.length).toBeGreaterThan(0);
      for (const a of lijst) {
        const { labels, vast } = opmaakAftekening(a, teksten);
        // geen overlap tussen labels
        for (let i = 0; i < labels.length; i++) {
          for (let j = i + 1; j < labels.length; j++) {
            expect(overlappen(labels[i]!.kader, labels[j]!.kader), `${labels[i]!.soort} ${labels[i]!.tekst} / ${labels[j]!.soort} ${labels[j]!.tekst} ${JSON.stringify(labels[i]!.kader)} ${JSON.stringify(labels[j]!.kader)}`).toBe(false);
          }
        }
        // geen maat over de naam van een deel of een detailnummer
        for (const l of labels.filter((x) => x.soort === "segment")) {
          for (const v of vast) expect(overlappen(l.kader, v), l.tekst).toBe(false);
        }
        // een maat staat nooit over een snijlijn
        const snij = labels.filter((x) => x.soort === "segment").map((x) => x.lijn);
        for (const l of labels.filter((x) => x.soort === "segment")) {
          for (const [p, q] of snij) expect(lijnRaaktKader(p, q, l.kader), l.tekst).toBe(false);
        }
        // elk label wijst naar de juiste lijn
        for (const l of labels) expect(wijstNaarLijn(l), `${l.soort} ${l.tekst}`).toBe(true);
        // R4: elke snijlijn van 20 mm of meer (niet op de velrand) heeft precies één maat, en geen maat is korter
        const verwacht = a.delen.flatMap((d) => d.segmenten).filter((sg) => !sg.opRand && sg.lengte >= MAAT_GRENS).length;
        const segmentlabels = labels.filter((l) => l.soort === "segment");
        expect(segmentlabels).toHaveLength(verwacht);
        for (const l of segmentlabels) {
          expect(Math.hypot(l.lijn[1].x - l.lijn[0].x, l.lijn[1].y - l.lijn[0].y) / opmaakAftekening(a, teksten).schaal).toBeGreaterThanOrEqual(MAAT_GRENS - 1e-6);
        }
        // elke liniaalmaat staat erop
        expect(labels.filter((l) => l.soort === "liniaal-x")).toHaveLength(a.xLiniaal.length);
        expect(labels.filter((l) => l.soort === "liniaal-y")).toHaveLength(a.yLiniaal.length);
        // een verwijslijn loopt nooit door een ander label
        for (const l of labels) {
          if (!l.leider) continue;
          for (const m of labels) {
            if (m === l) continue;
            expect(lijnRaaktKader(l.leider.van, l.leider.naar, m.kader), `${l.soort} ${l.tekst} door ${m.tekst}`).toBe(false);
          }
        }
        // niet in de kop (titel, legenda, "vanaf linkerrand") of over "vanaf bovenrand"
        for (const l of labels) {
          expect(l.kader.y, l.tekst).toBeGreaterThanOrEqual(26.5);
          expect(l.kader.x, l.tekst).toBeGreaterThanOrEqual(9);
        }
        // alles op de pagina (A4 liggend)
        for (const l of labels) {
          expect(l.kader.x).toBeGreaterThanOrEqual(0);
          expect(l.kader.y).toBeGreaterThanOrEqual(0);
          expect(l.kader.x + l.kader.b).toBeLessThanOrEqual(297);
          expect(l.kader.y + l.kader.h).toBeLessThanOrEqual(210);
        }
      }
    });
  }

  it("inzetten: labels overlappen niet en wijzen naar hun lijn", () => {
    for (const [, lijst] of gevallen) {
      for (const a of lijst) {
        for (const det of a.inzetten) {
          const kader: Kader = { x: 0, y: 0, b: 37, h: 32 };
          const { labels } = opmaakInzet(det, kader, teksten);
          for (let i = 0; i < labels.length; i++) {
            expect(wijstNaarLijn(labels[i]!), `${labels[i]!.tekst} ${JSON.stringify(labels[i]!.kader)} ${JSON.stringify(labels[i]!.lijn)} ${JSON.stringify(labels[i]!.leider)}`).toBe(true);
            for (let j = i + 1; j < labels.length; j++) expect(overlappen(labels[i]!.kader, labels[j]!.kader), `${labels[i]!.tekst} / ${labels[j]!.tekst}`).toBe(false);
          }
        }
      }
    }
  });
});

describe("spreiden van liniaalmaten", () => {
  it("dicht op elkaar: uit elkaar geschoven, volgorde blijft", () => {
    const p = spreid([10, 10.5, 11, 30], [2, 2, 2, 2], 0.5, 0, 100);
    for (let i = 1; i < p.length; i++) expect(p[i]! - p[i - 1]!).toBeGreaterThanOrEqual(2.5 - 1e-9);
    expect(p[1]).toBeCloseTo(10.5, 9); // groep blijft gecentreerd op de gewenste plaats
    expect(p[3]).toBe(30);
  });

  it("tegen de grens: blijft binnen [min, max]", () => {
    const p = spreid([0, 0.2, 0.4], [2, 2, 2], 0.5, 0, 50);
    expect(p[0]! - 1).toBeGreaterThanOrEqual(0);
  });
});
