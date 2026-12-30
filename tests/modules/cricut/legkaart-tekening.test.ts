// H25.15, stap 7 (plan 0.9.11, 6.1 en 6.2): de tekening en de kop van een legkaart in de randgevallen: een code naast een
// uitsnede, een lange naam, veel tekst, grijsbord zonder rillijnen, en twee materialen met bijna dezelfde naam.
import { describe, expect, it } from "vitest";
import { breedtePt } from "../../../src/gedeeld/lettertype/maten";
import { STANDAARD_KEUZES, type CricutUitkomst } from "../../../src/boxbuilder/kern/cricut";
import { voorbeeld } from "../../../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../../../src/boxbuilder/kern/templates";
import { cricutLegkaarten, type Legkaart } from "../../../src/boxbuilder/teken/cricutlegkaart";
import { berekenCricut, maakCricutBestanden } from "../../../src/boxbuilder/ui/export/cricut";

const VEL = { breedte: 500, hoogte: 700, aantal: 4, looprichting: "hoogte" as const };
const metVellen = (o: Ontwerp): Ontwerp => ({ ...o, papiersoorten: (o.papiersoorten ?? []).map((p) => (p.soort === "linnen" || p.soort === "vouwkarton" ? p : { ...p, vellen: [VEL] })) });
const reken = (o: Ontwerp) => berekenCricut(o, berekenTemplate(o), "nl", STANDAARD_KEUZES);
// de inzet met de eigen vorm (een sleutel als uitsnede, midden in VK1) en de magneetdoos met inzet (een snede midden in VK1)
const uInzet = reken(metVellen(voorbeeld("inzetEigen")));
const uMagneet = reken(metVellen(nieuwOntwerpVan("modulair", "nl", "magneetInzet")));

const attr = (tag: string, naam: string) => new RegExp(` ${naam}="([^"]*)"`).exec(tag)?.[1];
const teksten = (k: Legkaart) => [...k.svg.matchAll(/<text\b([^>]*)>([^<]*)<\/text>/g)].map((m) => ({ tag: m[1]!, tekst: m[2]!, g: Number(attr(m[1]!, "font-size")), x: Number(attr(m[1]!, "x")), y: Number(attr(m[1]!, "y")), vet: attr(m[1]!, "font-weight") === "bold" }));
const breedte = (x: { tekst: string; g: number; vet: boolean }) => breedtePt(x.tekst, x.vet ? "Libron-Bold" : "Libron", x.g);
/** De snij- en rillijnen van de tekening van de mat, als lijnstukken in mm op de pagina. */
const lijnstukken = (k: Legkaart) =>
  [...k.svg.matchAll(/<path d="([^"]+)"[^>]*data-groep="(?:snijden|rillen)"/g)].flatMap((m) => {
    const p = [...m[1]!.matchAll(/([\d.]+) ([\d.]+)/g)].map((q) => ({ x: +q[1]!, y: +q[2]! }));
    const stukken = p.slice(1).map((q, i) => [p[i]!, q] as const);
    return m[1]!.trim().endsWith("Z") ? [...stukken, [p.at(-1)!, p[0]!] as const] : stukken;
  });

describe("6.2: de tekening en de kop in de randgevallen", () => {
  it("6.2: de code van een deel ligt niet over een snij- of rillijn, ook niet bij een uitsnede midden in het deel", () => {
    let naastUitsnede = 0;
    for (const u of [uInzet, uMagneet]) {
      const kaarten = cricutLegkaarten(u, "Proef", "nl");
      for (const k of kaarten.slice(1)) {
        const lijnen = lijnstukken(k);
        const codes = teksten(k).filter((x) => attr(x.tag, "data-code"));
        expect(codes.length).toBeGreaterThan(0);
        for (const c of codes) {
          // het vak van de letters: het midden van de code, half zo breed als de tekst en 0,4 × de letter hoog
          const gedraaid = !!attr(c.tag, "transform");
          const half = breedte(c) / 2;
          const [hb, hh] = gedraaid ? [c.g * 0.4, half] : [half, c.g * 0.4];
          const midden = { x: c.x, y: c.y - c.g * 0.35 };
          for (const [a, b] of lijnen) {
            if (Math.max(a.x, b.x) < midden.x - hb || Math.min(a.x, b.x) > midden.x + hb || Math.max(a.y, b.y) < midden.y - hh || Math.min(a.y, b.y) > midden.y + hh) continue;
            const stappen = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 0.05));
            for (let i = 0; i <= stappen; i++) {
              const p = { x: a.x + ((b.x - a.x) * i) / stappen, y: a.y + ((b.y - a.y) * i) / stappen };
              expect(Math.abs(p.x - midden.x) < hb && Math.abs(p.y - midden.y) < hh, `${k.titel}: ${c.tekst}`).toBe(false);
            }
          }
        }
        if (k.titel.startsWith("Vouwkarton")) naastUitsnede++;
      }
    }
    // beide ontwerpen hebben een vouwkarton met een uitsnede of snede door het midden van VK1
    expect(naastUitsnede).toBe(2);
    expect(uInzet.materialen.find((m) => m.groep.soort === "vouwkarton")!.matten[0]!.indeling.plaatsen[0]!.deel.sneden.length).toBeGreaterThan(0);
  });

  it("6.2: een lange naam van het materiaal of het ontwerp blijft leesbaar in de kop: niet kleiner dan 3,4 en 2,6 mm, ingekort met …", () => {
    const lang = "een heel lange naam die nergens ophoudt en dus niet op één regel van de kaart past – proef";
    const u: CricutUitkomst = { ...uInzet, materialen: uInzet.materialen.map((m) => ({ ...m, naam: `${m.naam} met ${lang}` })) };
    const kaarten = cricutLegkaarten(u, `Ontwerp met ${lang} ${lang}`, "nl");
    expect(kaarten.length).toBeGreaterThan(4);
    for (const k of kaarten) {
      const [titel, onder] = teksten(k);
      expect(attr(titel!.tag, "data-titel")).toBe("1");
      for (const [x, klein] of [[titel!, 3.4], [onder!, 2.6]] as const) {
        expect(x.g).toBeGreaterThanOrEqual(klein - 0.01);
        expect(x.x + breedte(x)).toBeLessThanOrEqual(198.01);
      }
      expect(onder!.tekst.endsWith("…")).toBe(true);
      expect(onder!.tekst.startsWith("Ontwerp met een heel lange naam")).toBe(true);
      // de titel van de pagina (voor de PDF) en de regel "Materiaal" houden de hele naam
      if (k !== kaarten[0]) {
        expect(titel!.tekst.endsWith("…")).toBe(true);
        expect(k.titel).toContain("past – proef – mat ");
        expect(teksten(k).map((x) => x.tekst).join(" ")).toContain("past – proef Mat: mat");
      }
    }
    // een korte naam: de gewone letter, zonder …
    const [titel, onder] = teksten(cricutLegkaarten(uInzet, "Proef", "nl")[1]!);
    expect([titel!.g, onder!.g, onder!.tekst]).toEqual([5, 3.2, "Proef"]);
    expect(titel!.tekst).not.toContain("…");
  });

  it("6.2: past de tekst niet naast de tekening, dan wordt de letter kleiner en loopt zij door op een pagina '(vervolg)'; er valt niets weg", () => {
    const codes = Array.from({ length: 90 }, (_, i) => [`B${i + 1}`, "C1", "ZA10"]);
    const u: CricutUitkomst = { ...uInzet, materialen: uInzet.materialen.filter((m) => m.groep.soort === "vouwkarton").map((m) => ({ ...m, matten: m.matten.map((x) => ({ ...x, keer: 90, codes })) })) };
    const [, kaart, vervolg, ...rest] = cricutLegkaarten(u, "Proef", "nl");
    expect(rest).toEqual([]);
    expect(vervolg!.titel).toBe(`${kaart!.titel} (vervolg)`);
    expect(kaart!.svg).toContain('data-tekening="mat"');
    expect(vervolg!.svg).not.toContain('data-tekening="mat"');
    const alles = [...teksten(kaart!), ...teksten(vervolg!)];
    for (let i = 1; i <= 90; i++) expect(alles.some((x) => x.tekst === `keer ${i}: B${i}, C1, ZA10`)).toBe(true);
    expect(alles.map((x) => x.tekst).join(" ")).toContain("4. Klik op Maken. Leg het vel volgens de legkaart op de mat.");
    // de kleinste letter van de teksten is 2,2 mm; alles blijft boven de ondermarge
    const kolom = teksten(kaart!).filter((x) => x.x >= 116);
    expect(new Set(kolom.map((x) => x.g))).toEqual(new Set([2.2]));
    for (const x of alles) expect(x.y).toBeLessThanOrEqual(285);
    // de gewone kaart: één pagina, met de grootste letter
    const gewoon = cricutLegkaarten({ ...uInzet, materialen: uInzet.materialen.filter((m) => m.groep.soort === "vouwkarton") }, "Proef", "nl");
    expect(gewoon).toHaveLength(2);
    expect(new Set(teksten(gewoon[1]!).filter((x) => x.x >= 116).map((x) => x.g))).toEqual(new Set([3.1]));
  });

  it("CR11: grijsbord heeft geen rillijnen: de uitleg onder de mat noemt 'rillen' alleen bij papier, linnen en vouwkarton", () => {
    const kaarten = cricutLegkaarten(uMagneet, "Proef", "nl");
    const soorten = new Set<string>();
    for (const mat of uMagneet.materialen) {
      for (const m of mat.matten) {
        const k = kaarten.find((x) => x.titel === `${mat.naam} – mat ${m.nummer} (${m.indeling.mat})`)!;
        const legenda = /<g data-legenda="1">(.*?)<\/g>/.exec(k.svg)![1]!;
        expect(legenda).toContain(">snijden<");
        expect(legenda).toContain(">grens van het snijvlak<");
        expect(legenda.includes(">rillen<"), k.titel).toBe(mat.groep.soort !== "grijsbord");
        expect(k.svg.includes('data-groep="rillen"'), k.titel).toBe(mat.groep.soort !== "grijsbord");
        soorten.add(mat.groep.soort);
      }
    }
    expect(soorten).toEqual(new Set(["papier", "linnen", "vouwkarton", "grijsbord"]));
  });

  it("6.1: geen twee bestanden met dezelfde naam, ook niet als alleen de hoofdletters verschillen of het nummer al bestaat", async () => {
    const vk = uInzet.materialen.find((m) => m.groep.soort === "vouwkarton")!;
    const u: CricutUitkomst = { ...uInzet, materialen: ["Karton", "karton", "Karton 2", "KARTON"].map((naam) => ({ ...vk, naam })) };
    const namen = (await maakCricutBestanden(u, "Proef", (s) => s, "nl", async () => new Uint8Array())).slice(1).map((b) => b.naam);
    expect(namen).toEqual(["Karton", "karton 2", "Karton 2 2", "KARTON 3"].map((x) => `Cricut/Proef – Cricut – ${x} – mat 1 (klein).svg`));
    expect(new Set(namen.map((x) => x.toLowerCase())).size).toBe(4);
  });
});
