// Bouwplan 0.8.8, stap I: de eigen controle van elke pagina van drie kaarten (de Engelse PDF van Magneetdoos met
// inzet). Elke herstelling heeft een test die eerst rood was (MT45).
import { describe, expect, it } from "vitest";
import { metFrontplaat } from "./voorbeeld";
import { snijoverzicht } from "../src/boxbuilder/kern/snijoverzicht";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { STANDAARD_VOUWKARTON, vouwkartonVan } from "../src/boxbuilder/kern/vouwkarton";
import { papierNaam, snijoverzichtPagina } from "../src/boxbuilder/teken/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { teksten } from "../src/boxbuilder/pdf/handleiding";

/** De koppen van de tabel van het snijoverzicht: x en tekst, van links naar rechts. */
const koppen = (svg: string) =>
  [...svg.matchAll(/<text x="([\d.]+)" y="36" font-family="sans-serif" font-size="2.4" font-weight="bold">([^<]+)<\/text>/g)].map((m) => ({ x: Number(m[1]), t: m[2]! }));

describe("stap I: het snijoverzicht in het Engels", () => {
  const o = metFrontplaat(nieuwOntwerpVan("o5", "nl"));
  const r = berekenTemplate(o);
  const regels = snijoverzicht(effectieveStuklijst(o, r));
  const vellen = new Map(regels.flatMap((x) => x.codes.map((c): [string, number[]] => [c, [1]])));
  it("een kop die breder is dan zijn kolom ('Thickness') raakt de volgende kop ('Sheet') niet", () => {
    const k = koppen(snijoverzichtPagina(o.naam, r.template, regels, teksten("en"), "voet", vellen));
    // O-096-94 (0.9.7, V721): zonder looprichting geen kolom "Grain"
    expect(k.map((x) => x.t)).toEqual(["Code", "Name", "Size", "Qty", "Thickness", "Sheet"]);
    for (const [i, a] of k.slice(0, -1).entries()) expect(a.x + a.t.length * 2.4 * 0.5).toBeLessThan(k[i + 1]!.x);
  });
  // O-096-94 (0.9.7, V719): "Aantal" en "Dikte" zijn in de vette Libron breder dan hun kolom: de kolommen erna schuiven op
  it("in het Nederlands schuiven alleen de kolommen na Aantal op", () => {
    const k = koppen(snijoverzichtPagina(o.naam, r.template, regels, teksten("nl"), "voet", vellen));
    expect(k.map((x) => Math.round(x.x - k[0]!.x))).toEqual([0, 16, 48, 70, 80, 88]);
  });
});

describe("stap I: getallen en namen in het Engels", () => {
  it("een maat met meer getallen in een zin krijgt de notatie van de taal ('10 × 10 × 1.5')", () => {
    const t = { sleutel: "hulp.magneet", waarden: { n: "4", maat: "10 × 10 × 1,5" }, sleutels: { naam: "hulpmiddel.magneet.meer", vorm: "magneet.vorm.blok" } };
    expect(zinTekst(teksten("en"), t)).toContain("10 × 10 × 1.5");
    expect(zinTekst(teksten("nl"), t)).toContain("10 × 10 × 1,5");
  });
  it("het standaard vouwkarton heet in een Engels ontwerp 'Folding board 350 g'; in het Nederlands 'Vouwkarton 350 g'", () => {
    expect(vouwkartonVan(voorbeeld("magneetInzet", "en")).naam).toBe("Folding board 350 g");
    expect(vouwkartonVan(voorbeeld("magneetInzet", "nl"))).toBe(STANDAARD_VOUWKARTON);
  });
  it("het voorwerp van het voorbeeld heet in het Engels 'Bottle' (was 'Flesje')", () => {
    const tekst = (taal: "nl" | "en") => JSON.stringify(voorbeeld("magneetInzet", taal).modulair);
    expect(tekst("en")).toContain('"naam":"Bottle"');
    expect(tekst("en")).not.toContain("Flesje");
    expect(tekst("nl")).toContain('"naam":"Flesje"');
  });
  it("de tekst bij de magneten heet in het Engels 'Supplies' (magneten zijn geen gereedschap)", () => {
    expect(teksten("en").t("stuklijst.hulpmiddelen")).toBe("Supplies");
  });
  it("linnen dat 'Linnen' heet, krijgt geen '(linnen)' erachter; een andere naam wel", () => {
    expect(papierNaam({ naam: "Cloth", linnen: true }, teksten("en"))).toBe("Cloth");
    expect(papierNaam({ naam: "Linnen", linnen: true }, teksten("nl"))).toBe("Linnen");
    expect(papierNaam({ naam: "Boekbinderslinnen", linnen: true }, teksten("nl"))).toBe("Boekbinderslinnen (linnen)");
    expect(papierNaam({ naam: "Sierpapier 1" }, teksten("nl"))).toBe("Sierpapier 1");
  });
});
