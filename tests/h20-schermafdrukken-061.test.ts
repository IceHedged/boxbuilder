// Plan 0.6.1, hoofdstuk 12: pagina's van de handleiding als SVG in docs/0.6.1/svg/ (daarna als PNG met
// SCHERMAFDRUK=1 npx playwright test schermafdrukken-061). Alleen met SCHERMAFDRUK=1, anders overgeslagen.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import { pasToe, vertaalOntwerp } from "../src/boxbuilder/kern/vrij/vertaal";
import { describe, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "../src/boxbuilder/pdf/handleiding";

const MAP = "docs/0.6.1/svg";
const indeling = (rijen: number, vakken: number) => ({
  vakindeling: { richting: "lengte" as const, methode: "doorlopend" as const, rijen: Array.from({ length: rijen }, () => ({ aandeel: 1, vakken: Array.from({ length: vakken }, () => ({ aandeel: 1 })) })) },
});

/** Schrijf de pagina's waarvan de titel past bij `patroon` als `<naam>-<n>.svg`. */
function pagina(naam: string, o: Ontwerp, patroon: RegExp, aftekening = false): void {
  const h = maakHandleidingVan(o, berekenTemplate(o), "nl", { aftekening, print: false });
  h.paginas.filter((p) => patroon.test(p.titel)).forEach((p, i) => writeFileSync(`${MAP}/${naam}-${i + 1}.svg`, p.svg));
}

describe.skipIf(!process.env.SCHERMAFDRUK)("0.6.1: pagina's voor de schermafdrukken", () => {
  it("W4: clamshell met lade: twee stappen schotten (romp en lade)", () => {
    mkdirSync(MAP, { recursive: true });
    const o = vulBekleding({ ...nieuwOntwerpVan("o3", "nl", undefined, "Clamshell met lade"), segmenten: { bakBoven: indeling(2, 1), lade1: indeling(2, 2) } });
    pagina("w4-clamshell-schotten-plaatsen", o, /Schot(ten)? in de/);
  });

  it("W6: ladekast legplanken plaatsen, kabinet kast plat, veelhoekbak kraag", () => {
    mkdirSync(MAP, { recursive: true });
    pagina("w6-ladekast-legplanken-plaatsen", nieuwOntwerpVan("o5", "nl", undefined, "Ladekast"), /Legplanken plaatsen/);
    pagina("w6-kabinet-kast-plat", nieuwOntwerpVan("o4", "nl", undefined, "Kabinet"), /Kast buiten bekleden/);
    const v = nieuwOntwerpVan("veelhoek", "nl", undefined, "Veelhoekbak");
    for (const [k, w] of Object.entries({ W: 100, Hi: 100, bovenkant: 2 })) v.parameters[k] = { waarde: w, bron: "gebruiker", status: "vastgezet" };
    pagina("w6-veelhoekbak-kraag-vouwreeks", vulBekleding(v), /Kraag maken en bekleden/);
  });

  it("W7: ladekast grijsbord (snijoverzicht en een vel met gedeelde sneden)", () => {
    mkdirSync(MAP, { recursive: true });
    const o = vulBekleding({ ...nieuwOntwerpVan("o5", "nl", undefined, "Ladekast"), segmenten: { lade1: indeling(2, 2), lade2: indeling(2, 2), lade3: indeling(2, 2) } });
    pagina("w7-ladekast-snijoverzicht", o, /^Snijoverzicht/);
    pagina("w7-ladekast-grijsbord-vel", o, /^Grijsbord – vel 1[23] van/, true);
  });

  it("W8: vrij-bestand na Doorvoeren: voorblad en stap 2", () => {
    mkdirSync(MAP, { recursive: true });
    const r = leesOntwerp(readFileSync("tests/fixtures/0.6/Clamshell met lade_vrij.boxbuilder", "utf8"));
    if (!r.ok) throw new Error("bestand");
    const n = pasToe(r.ontwerp, vertaalOntwerp(r.ontwerp));
    const h = maakHandleidingVan(n, berekenTemplate(n), "nl", { aftekening: false, print: false });
    writeFileSync(`${MAP}/w8-vrij-voorblad.svg`, h.paginas[0]!.svg);
    writeFileSync(`${MAP}/w8-vrij-stap-2.svg`, h.paginas.find((p) => /^2\. /.test(p.titel))!.svg);
  });
});
