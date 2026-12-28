// Het zware deel van h29-svgpad-uitvoer.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { leesSvgPad, svgVeelhoek } from "../src/boxbuilder/kern/svgpad";
import { svgUitsnede } from "../src/boxbuilder/kern/modulair/uitsnede-bewerking";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakTemplateHandleiding } from "../src/boxbuilder/pdf/handleiding";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Uitsnede } from "../src/boxbuilder/kern/bouwstenen/uitsnede";

/** Het voorbeeld van SV9: een vorm van 60 × 30 met een gebogen inham (Q), in mm. */
const VORM = { d: "M0 0 H60 V30 H40 Q30 15 20 30 H0 Z", width: "60mm", height: "30mm", viewBox: "0 0 60 30" };

function uitsnedeVan(invoer: typeof VORM, naam: string): Uitsnede {
  const r = leesSvgPad(invoer);
  if (!r.ok) throw new Error(r.weigering.reden);
  const v = svgVeelhoek(r.waarde, r.waarde.breedte * (r.waarde.mmPerEenheid ?? 1));
  if (!v.ok) throw new Error(v.weigering.reden);
  return svgUitsnede(v.waarde, { lengte: 198, breedte: 128 }, naam);
}

/** De Lege basisdoos met inzet (de kaart), met één ingelezen uitsnede. */
function metUitsnede(u: Uitsnede): Ontwerp {
  const o = structuredClone(voorbeeld("inzetEigen"));
  const inhoud = o.modulair!.ruimte.inhoud as Record<string, { module: { uitsnedes?: Uitsnede[] } }[]>;
  inhoud["0.0"]![0]!.module.uitsnedes = [u];
  return o;
}

describe("V296 (besluit van de gebruiker, O-091-3): de mal op de buitenkant", () => {
  const u = uitsnedeVan(VORM, "Proef");
  const malPaginas = (o: Ontwerp, taal: "nl" | "en") =>
    maakTemplateHandleiding(o, berekenTemplate(o), taal, { aftekening: true, print: true }).paginas.filter((p) => p.svg.includes('data-mal="1"'));

  it("elke tegel van het vel vouwkarton met een vorm uit een SVG zegt het, in nl en en", () => {
    const o = metUitsnede(u);
    const nl = malPaginas(o, "nl");
    expect(nl.length).toBeGreaterThan(0);
    for (const p of nl) expect(p.svg).toContain("Leg de mal op de buitenkant.");
    for (const p of malPaginas(o, "en")) expect(p.svg).toContain("Place the template on the outside.");
    // alleen de tegels (print 1:1), niet de aftekentekening of de stappen
    const tegels = maakTemplateHandleiding(o, berekenTemplate(o), "nl", { aftekening: true, print: true }).paginas.filter((p) => p.svg.includes("data-controle") && p.svg.includes("Vouwkarton"));
    expect(nl.map((p) => p.titel)).toEqual(tegels.map((p) => p.titel));
  });
});
