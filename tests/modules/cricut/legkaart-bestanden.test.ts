// H25.15 (plan 0.9.11, 6.1): van de kern van de export voor de Cricut naar bestanden: de namen, de map en de telling.
import { describe, expect, it } from "vitest";
import { STANDAARD_KEUZES, type CricutKeuzes, type CricutMat, type CricutUitkomst, type Materiaalgroep } from "../../../src/boxbuilder/kern/cricut";
import { voorbeeld } from "../../../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../../../src/boxbuilder/kern/templates";
import type { Legkaart } from "../../../src/boxbuilder/teken/cricutlegkaart";
import { berekenCricut, cricutNaam, cricutTelling, maakCricutBestanden } from "../../../src/boxbuilder/ui/export/cricut";
import type { Taal } from "../../../src/i18n";

type Vel = { breedte: number; hoogte: number; aantal: number; looprichting?: "breedte" | "hoogte" };
/** Papier (niet linnen of vouwkarton) krijgt vellen; anders geldt PL6. */
const metVellen = (o: Ontwerp, vel: Vel): Ontwerp => ({ ...o, papiersoorten: (o.papiersoorten ?? []).map((p) => (p.soort === "linnen" || p.soort === "vouwkarton" ? p : { ...p, vellen: [vel] })) });
const reken = (o: Ontwerp, keuzes: Partial<CricutKeuzes> = {}, taal: Taal = "nl") => berekenCricut(o, berekenTemplate(o), taal, { ...STANDAARD_KEUZES, ...keuzes });
/** Zoals het exportscherm de naam van een bestand veilig maakt. */
const veilig = (s: string) => s.replace(/[\\/:*?"<>|]/g, "_").trim() || "ontwerp";
/** Een PDF-maker voor de test: één byte met het aantal pagina's. */
const nepPdf = async (paginas: Legkaart[]) => new Uint8Array([paginas.length]);

const inzet = metVellen(voorbeeld("inzetEigen"), { breedte: 500, hoogte: 700, aantal: 4, looprichting: "hoogte" });
const zwenk = metVellen(nieuwOntwerpVan("modulair", "nl", "zwenkdoos"), { breedte: 304.8, hoogte: 304.8, aantal: 6 });
const magneet = metVellen(nieuwOntwerpVan("modulair", "nl", "magneetInzet"), { breedte: 500, hoogte: 700, aantal: 2, looprichting: "hoogte" });
const uInzet = reken(inzet);
const uZwenk = reken(zwenk);
const uMagneet = reken(magneet);
const soort = (u: CricutUitkomst, s: Materiaalgroep["soort"]) => u.materialen.filter((m) => m.groep.soort === s);
/** Een kopie van de uitkomst waarin de eerste mat van één materiaal is veranderd. */
const metMat = (u: CricutUitkomst, sleutel: string, anders: Partial<CricutMat>): CricutUitkomst => ({ ...u, materialen: u.materialen.map((x) => (x.groep.sleutel === sleutel ? { ...x, matten: x.matten.map((m, i) => (i === 0 ? { ...m, ...anders } : m)) } : x)) });

describe("6.1: van de kern naar bestanden", () => {
  it("CI3: de naam van een materiaal: papier, linnen en vouwkarton hun eigen naam, grijsbord 'Grijsbord 2 mm'", () => {
    expect(uMagneet.materialen.map((m) => m.naam)).toEqual(["Sierpapier 1", "Binnenpapier", "Linnen", "Vouwkarton 350 g", "Grijsbord 2 mm"]);
    const karton = soort(uMagneet, "grijsbord")[0]!.groep;
    expect(cricutNaam("nl", karton)).toBe("Grijsbord 2 mm");
    expect(cricutNaam("en", karton)).toBe("Board 2 mm");
    expect(cricutNaam("nl", { ...karton, dikte: 1.5 })).toBe("Grijsbord 1,5 mm");
    expect(cricutNaam("en", soort(uMagneet, "linnen")[0]!.groep)).toBe("Linnen");
    // de naam staat ook in de titel van het snijbestand (F3)
    expect(soort(uMagneet, "grijsbord")[0]!.matten[0]!.svg).toContain("<title>Grijsbord 2 mm – mat 1</title>");
  });

  it("6.1: de namen: de map Cricut, het ontwerp, het materiaal, 'mat n (klein|groot)'; eerst de PDF met de legkaarten", async () => {
    const bestanden = await maakCricutBestanden(uMagneet, 'Doos: "proef"', veilig, "nl", nepPdf);
    const verwacht = uMagneet.materialen.flatMap((mat) => mat.matten.map((m) => `Cricut/Doos_ _proef_ – Cricut – ${mat.naam} – mat ${m.nummer} (${m.indeling.mat === "klein" ? "klein" : "groot"}).svg`));
    expect(bestanden.map((b) => b.naam)).toEqual(["Cricut/Doos_ _proef_ – Cricut – legkaarten.pdf", ...verwacht]);
    expect(new Set(bestanden.map((b) => b.naam)).size).toBe(bestanden.length);
    expect(bestanden.some((b) => b.naam.endsWith("(klein).svg")) && bestanden.some((b) => b.naam.endsWith("(groot).svg"))).toBe(true);
    expect(bestanden[0]!.mime).toBe("application/pdf");
    // de PDF krijgt alle legkaarten: het overzicht en één per mat
    expect([...(bestanden[0]!.data as Uint8Array)]).toEqual([bestanden.length]);
    const matten = uMagneet.materialen.flatMap((m) => m.matten);
    bestanden.slice(1).forEach((b, i) => {
      expect(b.mime).toBe("image/svg+xml");
      expect(b.data).toBe(matten[i]!.svg);
    });
    // in het Engels: small en large, placement guides
    const en = await maakCricutBestanden(reken(magneet, {}, "en"), "Proef", veilig, "en", nepPdf);
    expect(en[0]!.naam).toBe("Cricut/Proef – Cricut – placement guides.pdf");
    expect(en.at(-1)!.naam).toBe(`Cricut/Proef – Cricut – Board 2 mm – mat ${soort(uMagneet, "grijsbord")[0]!.matten.length} (small).svg`);
    expect(en.some((b) => b.naam.endsWith("(large).svg"))).toBe(true);
  });

  it("6.1, stap 8: een afgekeurde mat ontbreekt; zonder matten is er alleen de PDF; twee materialen met één naam krijgen elk hun bestanden", async () => {
    const fout = metMat(uInzet, "grijsbord:2", { controle: { goed: false, fouten: [{ regel: "CR1", tekst: "x" }] } });
    const goed = await maakCricutBestanden(uInzet, "Proef", veilig, "nl", nepPdf);
    const minder = await maakCricutBestanden(fout, "Proef", veilig, "nl", nepPdf);
    expect(goed.map((b) => b.naam).filter((x) => !minder.some((b) => b.naam === x))).toEqual(["Cricut/Proef – Cricut – Grijsbord 2 mm – mat 1 (klein).svg"]);
    // de legkaart van de afgekeurde mat staat wel in de PDF
    expect(minder[0]!.data).toEqual(goed[0]!.data);
    expect(cricutTelling(fout)).toEqual({ ...cricutTelling(uInzet), matten: cricutTelling(uInzet).matten - 1, fouten: 1 });
    const leeg = await maakCricutBestanden({ materialen: [], standen: { overmaten: true, bogen: true } }, "", veilig, "nl", nepPdf);
    expect(leeg.map((b) => b.naam)).toEqual(["Cricut/ontwerp – Cricut – legkaarten.pdf"]);
    const dubbel = await maakCricutBestanden({ ...uInzet, materialen: [...soort(uInzet, "vouwkarton"), ...soort(uInzet, "vouwkarton")] }, "Proef", veilig, "nl", nepPdf);
    expect(dubbel.map((b) => b.naam).slice(1)).toEqual(["Cricut/Proef – Cricut – Vouwkarton 350 g – mat 1 (klein).svg", "Cricut/Proef – Cricut – Vouwkarton 350 g 2 – mat 1 (klein).svg"]);
  });

  it("6.3: de telling voor de statusbalk: matten is de som van 'keer'; pastNiet telt de delen die niet passen en die ontbreken", () => {
    expect(cricutTelling(uZwenk)).toEqual({ matten: uZwenk.materialen.reduce((s, m) => s + m.matten.reduce((n, x) => n + x.keer, 0), 0), pastNiet: 0, fouten: 0 });
    expect(cricutTelling(uZwenk).matten).toBeGreaterThan(uZwenk.materialen.reduce((s, m) => s + m.matten.length, 0));
    expect(cricutTelling(uInzet).pastNiet).toBe(1);
    const krap = reken({ ...inzet, grijsbord: { formaten: [{ naam: "a", breedte: 148, hoogte: 210, voorraad: 1 }] } } as Ontwerp);
    expect(cricutTelling(krap).pastNiet).toBe(krap.materialen.reduce((s, m) => s + m.pastNiet.length + (m.tekort?.codes.length ?? 0), 0));
    expect(krap.materialen.some((m) => m.tekort)).toBe(true);
  });
});
