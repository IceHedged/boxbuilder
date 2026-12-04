// H6: aftekentekening per vel (SVG-snapshot, bouwplan M6).
import { describe, expect, it } from "vitest";
import { aftekeningen } from "../src/boxbuilder/kern/aftekenen";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { berekenPapier } from "../src/boxbuilder/kern/papier";
import { tekenAftekening, type AftekenTeksten } from "../src/boxbuilder/teken/aftekentekening";
import { voorbeeldOntwerp } from "./voorbeeld";

const teksten = (titel: string): AftekenTeksten => ({
  titel,
  vanafLinks: "vanaf linkerrand",
  vanafBoven: "vanaf bovenrand",
  controleblok: "Controleblok",
  details: "Details",
  recht: "recht",
  schuin: "schuin",
  inzetPunt: (x, y) => `x ${x}, y ${y}`,
  gedeeldeSnee: (as, waarde, delen) => `${as} ${waarde} is één snee (${delen})`,
  gedeeldeSchuin: (x1, y1, x2, y2, delen) => `Schuine snee van (${x1}, ${y1}) naar (${x2}, ${y2}) is één snee (${delen})`,
  snijSchuinNa: (a, b) => `Snijd eerst de rechthoek van ${a} en ${b} uit. Snijd daarna de schuine lijn.`,
  inzetAantal: (n, gespiegeld) => (gespiegeld ? `${n}× – andere hoeken: gespiegeld` : `${n}×`),
  legenda: [
    ["snijlijn", "snij"],
    ["vouwlijn", "vouw"],
    ["na drogen snijden", "naDrogen"],
    ["Sierpapier", "papier"],
  ],
  getal: (n) => String(Math.round(n * 100) / 100).replace(".", ","),
  deelnaam: (label) => label,
});

function ontwerp(vellen: { breedte: number; hoogte: number; aantal: number }[], lagen: string[]) {
  const o = voorbeeldOntwerp();
  o.papiersoorten = [{ id: "p1", naam: "Sierpapier", kleur: "#7fb3d5", vellen }];
  o.bekleding = lagen.map((vlakken) => ({ papier: "p1", vlakken, methode: "automatisch" as const }));
  return berekenPapier(o, berekenMaten(o))[0]!;
}

describe("H6 aftekentekening (SVG-snapshots)", () => {
  it("bouwplan: vel 385 × 245, kruis buiten bak (verlaagd)", async () => {
    const [a] = aftekeningen(ontwerp([{ breedte: 385, hoogte: 245, aantal: 1 }], ["buiten-bak"]));
    await expect(tekenAftekening(a!, teksten("Sierpapier – vel 1 van 1 – 385 × 245 mm"), "#7fb3d5")).toMatchFileSnapshot(
      "./__snapshots__/aftekening-kruis-bak.svg",
    );
  });

  it("binnenpapier: kraag, binnenbodem en binnen deksel op één vel 300 × 300", async () => {
    const r = ontwerp([{ breedte: 300, hoogte: 300, aantal: 1 }], ["kraag", "binnenbodem", "binnen-deksel"]);
    expect(r.status).not.toBe("past-niet");
    const [a] = aftekeningen(r);
    await expect(tekenAftekening(a!, teksten("Binnenpapier – vel 1 van 1 – 300 × 300 mm"), "#e8dcc8")).toMatchFileSnapshot(
      "./__snapshots__/aftekening-binnen.svg",
    );
  });

  it("kleine schaal: alle lagen op één vel 1000 × 700", async () => {
    const r = ontwerp([{ breedte: 1000, hoogte: 700, aantal: 1 }], ["buiten-bak", "buiten-deksel", "kraag", "binnenbodem", "binnen-deksel"]);
    const [a] = aftekeningen(r);
    await expect(tekenAftekening(a!, teksten("Alles – vel 1 van 1 – 1000 × 700 mm"), "#7fb3d5")).toMatchFileSnapshot(
      "./__snapshots__/aftekening-klein.svg",
    );
  });

  it("geldige XML: geen dubbele attributen in één element", () => {
    const r = ontwerp([{ breedte: 300, hoogte: 300, aantal: 1 }], ["kraag", "binnenbodem", "binnen-deksel"]);
    for (const a of aftekeningen(r)) {
      const svg = tekenAftekening(a, teksten("x"), "#e8dcc8");
      for (const tag of svg.match(/<[a-z]+\s[^>]*>/g) ?? []) {
        const namen = [...tag.matchAll(/\s([a-z-]+)="/g)].map((m) => m[1]);
        expect(new Set(namen).size, tag).toBe(namen.length);
      }
    }
  });

  it("A4 liggend, vel en titel in de tekening", () => {
    const [a] = aftekeningen(ontwerp([{ breedte: 385, hoogte: 245, aantal: 1 }], ["buiten-bak"]));
    const svg = tekenAftekening(a!, teksten("Titel"), "#7fb3d5");
    expect(svg).toContain('width="297mm" height="210mm"');
    expect(svg).toContain("vanaf linkerrand");
    expect(svg).toContain("vanaf bovenrand");
    expect(svg).toContain("Controleblok");
    expect(svg).toContain("272 × 232");
  });
});
