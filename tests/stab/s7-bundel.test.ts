// Plan 0.7, S7, N9 (4.9): de exportbundel "Alles voor het atelier", zonder scherm.
import { readFileSync } from "node:fs";
import { unzipSync, strFromU8 } from "fflate";
import { describe, expect, it } from "vitest";
import { bundelMap, exporteerBundel, zipSchrijver } from "../../src/stab/export/bundel";
import { standaardOpties } from "../../src/stab/export/export";
import { leesJson } from "../../src/stab/kern/json";
import type { Patroon } from "../../src/stab/kern/patroon";
import { maakTemplate } from "../../src/stab/teken/template";
import { voegProefToe } from "../../src/stab/kern/naaiproef";
import { svgTeksten } from "./helpers/pdfvergelijk";

const lotus = () => leesJson(readFileSync("tests/stab/referentie/patronen/lotus.json", "utf8")) as Patroon;

/** Een PDF-maker die de pagina's onthoudt (de echte PDF's toetsen s3 en s6). */
function nepMaker() {
  const pdfs: { titel: string; svgs: string[] }[] = [];
  return {
    pdfs,
    maak: {
      pdf: async (p: { svg: string }[], titel: string) => {
        pdfs.push({ titel, svgs: p.map((x) => x.svg) });
        return new Uint8Array([37, 80, 68, 70]);
      },
      png: async () => new Uint8Array([137, 80]),
      wikkel: async () => new Uint8Array([37, 80, 68, 70]),
    },
  };
}

describe("N9: exportbundel", () => {
  it("EB5: lotus, 210, NL → 6 bestanden in de map; het overzichtsblad noemt de draadlengte van de template", async () => {
    const geschreven = new Map<string, string | Uint8Array>();
    const s = { tekst: async (n: string, t: string) => void geschreven.set(n, t), binair: async (n: string, d: Uint8Array) => void geschreven.set(n, d) };
    const { pdfs, maak } = nepMaker();
    const o = { ...standaardOpties([210]), lang: "nl" as const, steps: false, cols: [2] as (2 | 3)[] };
    const r = await exporteerBundel(lotus(), 210, o, s, maak);
    expect(r.fout).toBeNull();
    expect(bundelMap("lotus", 210)).toBe("lotus – atelier – 210");
    expect([...geschreven.keys()].sort()).toEqual(
      ["lotus_sequence_210.txt", "lotus_template_210.pdf", "lotus_handleiding_210.pdf", "lotus_steps_210.pdf", "lotus_pattern.json", "lotus_overzicht_210.pdf"].sort(),
    );
    // EB1: de handleiding met voorblad, het stappenblad ook als het in Export uit stond
    const overzicht = pdfs.at(-1)!;
    expect(overzicht.svgs.length).toBe(1); // EB3: één pagina
    const tekst = svgTeksten(overzicht.svgs[0]!).map((x) => x.tekst).join(" | ");
    const draad = r.draden.get(210)!.cut_cm;
    const templateTekst = maakTemplate(r.voorbereid.get(210)!.inst, r.draden.get(210)!, "nl").paginas.join(" ");
    expect(templateTekst).toContain(`${draad} cm`);
    expect(tekst).toContain(`${draad} cm`);
    expect(tekst).toContain("Lotus");
    expect(tekst).toContain("210 mm");
    // de lijst van de bestanden met het aantal pagina's
    expect(tekst).toContain("lotus_template_210.pdf");
    expect(tekst).toMatch(/lotus_handleiding_210\.pdf · \d+ pagina/);
  });

  it("EB2: als zip in één map; EB3: met de laatste naaiproef en bij verborgen knoop de staarten", async () => {
    const z = zipSchrijver(bundelMap("lotus", 210));
    const { pdfs, maak } = nepMaker();
    const p = JSON.parse(voegProefToe(readFileSync("tests/stab/referentie/patronen/lotus.json", "utf8"), { date: "2026-11-27", size: 210, thickness: 5, cut: 300, left: 20, trimmed: 0, hidden_knot: true, note: "" })) as Patroon;
    const r = await exporteerBundel(p, 210, { ...standaardOpties([210]), lang: "en", hiddenKnot: true, cols: [2, 3] }, z.schrijver, maak);
    expect(r.fout).toBeNull();
    const zip = unzipSync(z.klaar());
    const namen = Object.keys(zip).sort();
    expect(namen.every((n) => n.startsWith("lotus – atelier – 210/"))).toBe(true);
    expect(namen.length).toBe(7); // twee stappenbladen (2 en 3 kolommen)
    expect(strFromU8(zip["lotus – atelier – 210/lotus_sequence_hidden-knot_210.txt"]!)).toContain("LOTUS");
    const tekst = svgTeksten(pdfs.at(-1)!.svgs[0]!).map((x) => x.tekst).join(" | ");
    expect(tekst).toContain("2026-11-27");
    expect(tekst).toMatch(/start tail \d+ cm/);
  });

  it("plan 0.7.1, WK1: staat Wikkel aan, dan zit `<naam> – wikkel 99.pdf` in de bundel (7 bestanden) en noemt het overzichtsblad hem", async () => {
    const geschreven = new Map<string, string | Uint8Array>();
    const sch = { tekst: async (n: string, t: string) => void geschreven.set(n, t), binair: async (n: string, d: Uint8Array) => void geschreven.set(n, d) };
    const { pdfs, maak } = nepMaker();
    const tortoise = leesJson(readFileSync("tests/stab/referentie/patronen/tortoise-99.json", "utf8")) as Patroon;
    const r = await exporteerBundel(tortoise, 99, { ...standaardOpties([99]), lang: "nl", wikkel: true }, sch, maak);
    expect(r.fout).toBeNull();
    expect(geschreven.size).toBe(7);
    expect(geschreven.has(`${tortoise.name} – wikkel 99.pdf`)).toBe(true);
    const tekst = svgTeksten(pdfs.at(-1)!.svgs[0]!).map((x) => x.tekst).join(" | ");
    expect(tekst).toMatch(/wikkel 99\.pdf · 1 pagina/);
    // zonder het vinkje 6 bestanden
    const zonder = new Map<string, unknown>();
    await exporteerBundel(tortoise, 99, { ...standaardOpties([99]), lang: "nl", wikkel: false }, { tekst: async (n) => void zonder.set(n, 1), binair: async (n) => void zonder.set(n, 1) }, maak);
    expect(zonder.size).toBe(6);
  });
});
