// H25.15 (plan 0.9.11, 6.1): de legkaarten langs de bestaande weg van SVG naar PDF (maakPdf, aanroepen en niet gewijzigd).
// Zwaar (CW1): de echte PDF met de letters van schijf. Draait met ZWAAR=1.
import { describe, expect, it } from "vitest";
import { STANDAARD_KEUZES } from "../../../src/boxbuilder/kern/cricut";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../../../src/boxbuilder/kern/templates";
import { maakPdf } from "../../../src/boxbuilder/pdf/pdf";
import { cricutLegkaarten } from "../../../src/boxbuilder/teken/cricutlegkaart";
import { berekenCricut, maakCricutBestanden } from "../../../src/boxbuilder/ui/export/cricut";
import { zetDom } from "../../helpers/dom";
import { testLetters } from "../../helpers/letters";

zetDom();

const latin = (b: Uint8Array) => Buffer.from(b).toString("latin1");
const paginas = (pdf: string) => pdf.match(/\/Type\s*\/Page\b(?!s)/g)?.length ?? 0;

describe("6.1: de PDF met de legkaarten", () => {
  // de magneetdoos met inzet: papier op vellen van 500 × 700 (matstuk), linnen van de rol, vouwkarton en grijsbord
  const basis = nieuwOntwerpVan("modulair", "nl", "magneetInzet");
  const o: Ontwerp = { ...basis, naam: "Magneetdoos met inzet", papiersoorten: (basis.papiersoorten ?? []).map((p) => (p.soort === "linnen" || p.soort === "vouwkarton" ? p : { ...p, vellen: [{ breedte: 500, hoogte: 700, aantal: 2, looprichting: "hoogte" as const }] })) };
  const u = berekenCricut(o, berekenTemplate(o), "nl", { ...STANDAARD_KEUZES, materialen: { "papier:linnen": { materiaal: "Boekbinderslinnen" } } });

  it("6.1: maakPdf maakt van de legkaarten één PDF met evenveel pagina's, A4 staand, met de letters ingebed", async () => {
    const kaarten = cricutLegkaarten(u, o.naam, "nl");
    const matten = u.materialen.reduce((s, m) => s + m.matten.length, 0);
    expect(matten).toBeGreaterThan(5);
    expect(kaarten).toHaveLength(1 + matten);
    const pdf = latin(await maakPdf(kaarten, "Magneetdoos met inzet – Cricut", testLetters));
    expect(pdf.startsWith("%PDF-")).toBe(true);
    expect(paginas(pdf)).toBe(kaarten.length);
    // elke pagina staand A4 (595,28 × 841,89 punten)
    const vakken = [...pdf.matchAll(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/g)].map((m) => [Math.round(+m[1]!), Math.round(+m[2]!)]);
    expect(vakken).toHaveLength(kaarten.length);
    expect(vakken.every(([b, h]) => b === 595 && h === 842)).toBe(true);
    expect(pdf).toContain("Libron");
  });

  it("6.1: maakCricutBestanden met de echte maakPdf: de PDF in de map Cricut, daarna één snijbestand per mat", async () => {
    const veilig = (s: string) => s.replace(/[\\/:*?"<>|]/g, "_").trim() || "ontwerp";
    const bestanden = await maakCricutBestanden(u, o.naam, veilig, "nl", (p, titel) => maakPdf(p, titel, testLetters));
    expect(bestanden[0]!.naam).toBe("Cricut/Magneetdoos met inzet – Cricut – legkaarten.pdf");
    expect(paginas(latin(bestanden[0]!.data as Uint8Array))).toBe(bestanden.length);
    expect(bestanden.slice(1).every((b) => b.naam.startsWith("Cricut/Magneetdoos met inzet – Cricut – ") && b.naam.endsWith(").svg") && typeof b.data === "string")).toBe(true);
  });
});
