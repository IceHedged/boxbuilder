// KaftCraft, zwaar (plan 0.9.17, hoofdstuk 12): alle Cricut-bestanden door de bestaande controle (KC:KE1, H25.15 stap 8),
// en het hele snijdocument als PDF in NL en EN (KC:KE10, KC:KE11). Draait met ZWAAR=1.
import { describe, expect, it, test } from "vitest";
import { controleer } from "../../src/boxbuilder/kern/cricut/controle";
import { maakPdf } from "../../src/boxbuilder/pdf/pdf";
import type { Taal } from "../../src/i18n";
import type { Kaftontwerp, Kaftvorm } from "../../src/kaft/kern/ontwerp";
import { reliefstukken, reliefvlakken } from "../../src/kaft/kern/reliefvlakken";
import { berekenUitvoer } from "../../src/kaft/kern/uitvoer";
import { maakBladen, voetVan } from "../../src/kaft/teken/bladen";
import { zetDom } from "../helpers/dom";
import { testLetters } from "../helpers/letters";
import { alles, boek, papier, REFERENTIE } from "./helpers/boek";

zetDom();
const bib = new Map([papier("P1"), papier("P2", { looprichting: "breedte" }), papier("L1", { soort: "linnen" })].map((p) => [p.id, p]));
const regel = (id: string) => bib.get(id);
const vorm = (id: number, vlak: string, wijzig: Partial<Kaftvorm>): Kaftvorm => ({ id, vlak, vorm: "ster", x: 0, y: 0, l: 16, b: 16, draai: 0, hoog: false, ...wijzig }) as Kaftvorm;

/** Een boek met alles aan, ook het grijsbord op de Cricut, met een verdiepte en een verhoogde vorm. */
function maak(naam: string, maat: number, omslag: string, taal: Taal, wijzig: Partial<Kaftontwerp> = {}) {
  const S = boek(naam, maat, omslag, { strook: true, kado: true, hoek: true, W: REFERENTIE.formaten[`${naam}/${maat}`]!, relief: [vorm(1, "voor", {}), vorm(2, "achter", { vorm: "cirkel", hoog: true })], ...wijzig });
  S.mat = { ...S.mat, voor: { ...S.mat.voor, id: "P1" }, achter: { ...S.mat.achter, id: "P1" }, strook: { ...S.mat.strook, id: "L1" }, hoek: { ...S.mat.hoek, id: "L1" }, schut: { ...S.mat.schut, id: "P2" }, kado: { ...S.mat.kado, id: "P2" } };
  S.ex = { ...S.ex, karton: true };
  const a = alles(S, regel);
  const u = berekenUitvoer(S, a.m, reliefstukken(S, reliefvlakken({ S, ...a }, { boek: true, doos: true }, taal), taal), regel, taal);
  return { S, a, u };
}

const gevallen = Object.keys(REFERENTIE.formaten).flatMap((k) => ["enkel-vast", "notebook-vast", "vast-notebook", "enkel-enkel"].map((o) => [k, o] as const));
describe("KC:KE1: de Cricut", () => {
  test.each(gevallen)("%s, %s: elk snijbestand komt door de controle; elk deel ligt op één mat, of staat in een melding", (sleutel, omslag) => {
    const [naam, maat] = sleutel.split("/") as [string, string];
    const { u } = maak(naam, Number(maat), omslag, "nl");
    expect(u.bestanden.length).toBeGreaterThan(3);
    for (const m of u.cricut.materialen) {
      for (const x of m.matten) expect([x.controle.goed, controleer(x.svg, x.indeling).fouten]).toEqual([true, []]);
      expect([...m.matten.flatMap((x) => x.codes.flat()), ...m.pastNiet.map((p) => p.code), ...(m.tekort?.codes ?? [])].sort()).toEqual(m.groep.delen.map((d) => d.code).sort());
    }
  });
});

describe("KC:KE10, KC:KE11: het snijdocument", () => {
  it.each(["nl", "en"] as const)("de PDF in %s: een pagina per blad, A4, met de letters van Bound, en geen sleutel in de tekst", async (taal) => {
    const { S, a, u } = maak("tornado-210", 210, "notebook-enkel", taal);
    const bladen = maakBladen({ S, m: a.m, u, regel, taal });
    const paginas = bladen.map((b, i) => ({ titel: b.titel, formaat: b.formaat, svg: b.maak(voetVan(S, i, bladen.length, taal)) }));
    for (const p of paginas) {
      expect(p.svg, p.titel).not.toMatch(/NaN|undefined|Infinity/);
      expect(p.svg, p.titel).not.toMatch(/>[^<]*\b(?:kaft|blad|mal|uit)\.[a-z][A-Za-z0-9]+|\{[a-z]+\}</);
      if (taal === "en") expect(p.svg, p.titel).not.toMatch(/>[^<]*\b(?:Snijd|Lijm|Vel|Grijsbord|bekleding|schutblad)\b/);
    }
    const pdf = Buffer.from(await maakPdf(paginas, "proef", testLetters)).toString("latin1");
    expect(pdf.startsWith("%PDF-")).toBe(true);
    expect(pdf.match(/\/Type\s*\/Page\b(?!s)/g)).toHaveLength(bladen.length);
    expect(pdf).toContain("Libron");
  });
});
