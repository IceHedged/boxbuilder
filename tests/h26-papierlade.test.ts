// H26.9 (plan 0.9.10, PL1–PL14): de papierlade lezen, omzetten en samenvoegen, met de proeflade.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { papierUv, type Draai } from "../src/boxbuilder/kern/bekleding/papieruv";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { nieuwOntwerpVan, berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { Ontwerp, Papiersoort } from "../src/boxbuilder/kern/ontwerp";
import { bibliotheekSchema, metBibliotheek, voegBibliotheekPapierToe, type PapierRegel } from "../src/boxbuilder/kern/papierbibliotheek";
import { ladePad, leesPapierlade, patroonMaat, regelVan, rekenMetHeleVellen, rekenMetVoorraad, voegLadeSamen } from "../src/boxbuilder/kern/papierlade";

const TEKST = readFileSync("tests/fixtures/papierlade/Papierlade/papierlade.js", "utf8");
const lade = leesPapierlade(TEKST)!;
const van = (nummer: string): PapierRegel => lade.regels.find((r) => r.lade!.nummer === nummer)!;
const bestand = (...m: object[]) => `window.PAPIERLADE = ${JSON.stringify({ versie: 1, materialen: m })}`;
const met = (p: Partial<Papiersoort>): Ontwerp => {
  const o = nieuwOntwerpVan("o1", "nl", undefined, "Proef");
  return { ...o, papiersoorten: [...(o.papiersoorten ?? []), { id: "x", naam: "oud", kleur: "#000000", vellen: [], ...p }] };
};
const x = (o: Ontwerp) => o.papiersoorten!.find((p) => p.id === "x")!;

describe("PL1, PL12: het bestand lezen", () => {
  it("leest elk materiaal; het schema van de bibliotheek keurt elke regel goed", () => {
    expect(lade.fout).toEqual([]);
    expect(lade.regels.map((r) => r.lade!.nummer)).toEqual(["P014", "P021", "P027", "P029", "P031", "L001", "O050", "P047", "P048"]);
    expect(bibliotheekSchema.safeParse({ versie: 1, papieren: lade.regels }).success).toBe(true);
  });
  it("een fout bestand geeft null", () => {
    for (const t of ["", "geen lade", "window.PAPIERLADE = {", "window.PAPIERLADE = {}", TEKST.slice(0, 2000)]) expect(leesPapierlade(t)).toBeNull();
  });
  it("velden mogen ontbreken en er mogen velden bij komen; een fout materiaal houdt de andere niet tegen", () => {
    const l = leesPapierlade(bestand({ id: "P1", soort: "papier", nieuwVeld: { a: 1 } }, { id: "P2", soort: "papier", vel: { breedte: -3, hoogte: 1 } }, { id: "P3", soort: "origami" }))!;
    expect(l.regels.map((r) => [r.id, r.naam, r.lade!.draai, r.lade!.tegelVersie, r.lade!.voorraad])).toEqual([["P1", "P1", 0, 0, null], ["P3", "P3", 0, 0, null]]);
    expect(l.fout).toEqual(["P2"]);
  });
});

describe("PL2, PL11: de id's en de oude bibliotheek", () => {
  it("bound.id, anders het nummer; bound_ook en het nummer vinden hetzelfde papier", () => {
    expect(van("P027").id).toBe("pbmxa8j4dt");
    expect(van("P047").id).toBe("P047");
    for (const id of ["pbmxa7m6ld", "pbmxp8rkkw", "P031"]) expect(regelVan(lade.regels, id)?.naam).toBe("japans_waaiers");
    expect(regelVan(lade.regels, "onbekend")).toBeUndefined();
    expect(regelVan(lade.regels, undefined)).toBeUndefined();
  });
  it("twee materialen met dezelfde bound.id: het tweede krijgt zijn eigen nummer", () => {
    const l = leesPapierlade(bestand({ id: "P1", soort: "papier", bound: { id: "a" } }, { id: "P2", soort: "papier", bound: { id: "a" } }))!;
    expect(l.regels.map((r) => r.id)).toEqual(["a", "P2"]);
  });
  it("een oud papier dat in de lade staat, vervalt; de andere blijven, ook vouwkarton", () => {
    const oud = (id: string, soort: PapierRegel["soort"] = "papier"): PapierRegel => ({ id, naam: id, breedte: 1, hoogte: 1, soort, kleur: "#000000", origineel: "o", werkbeeld: "w", toegevoegd: "" });
    const alles = voegLadeSamen(lade.regels, [oud("pbmxa8j4dt"), oud("pbmxp8rkkw"), oud("eigen"), oud("k", "vouwkarton")]);
    expect(alles.slice(lade.regels.length).map((r) => r.id)).toEqual(["eigen", "k"]);
  });
  it("een bestaand ontwerp met het tweede id houdt zijn papier, zonder tweede rol", () => {
    const o = met({ bibliotheek: "pbmxp8rkkw", vellen: [{ breedte: 1, hoogte: 2, aantal: 3 }] });
    const na = metBibliotheek(o, lade.regels).ontwerp;
    expect(x(na)).toMatchObject({ naam: "japans_waaiers", bibliotheek: "pbmxp8rkkw", vellen: [{ breedte: 500, hoogte: 700, aantal: 3 }] });
    expect(voegBibliotheekPapierToe(na, van("P031"))).toEqual({ ontwerp: na, id: "x" });
  });
});

describe("PL3, PL4, PL13, PL14: twee maten en de draai", () => {
  it("lm_roze_marmer: 100 mm op het model is 100 / 207,9 van het beeld; het vel is 300 × 90", () => {
    const r = van("P027");
    expect([r.breedte, r.hoogte]).toEqual([300, 90]);
    const uv = papierUv({ punten: [[0, 0, 0], [100, 0, 0]], normaal: [0, 0, 1] }, [50, 0, 0], patroonMaat(r));
    expect(Math.abs(uv[1]![0] - uv[0]![0])).toBeCloseTo(0.481, 3);
  });
  it("zonder beeldmaat geldt de velmaat", () => {
    const { beeldmaat: _, ...r } = van("P027");
    expect(patroonMaat(r)).toEqual({ breedte: 300, hoogte: 90 });
  });
  it.each([0, 90, 180, 270] as const)("draai %i: het beeld wisselt bij 90 en 270; vel, voorraad en looprichting niet", (draai: Draai) => {
    const m = { id: "P1", soort: "papier", vel: { breedte: 500, hoogte: 700 }, voorraad: [{ breedte: 100, hoogte: 200, aantal: 1 }], looprichting: "hoogte", beelden: [{ bestand: "a.jpg", breedte: 300, hoogte: 200 }] };
    const r = leesPapierlade(bestand({ ...m, draai }))!.regels[0]!;
    expect(r.beeldmaat).toEqual(draai % 180 ? { breedte: 200, hoogte: 300 } : { breedte: 300, hoogte: 200 });
    expect(r.lade!.draai).toBe(draai);
    const zonder = leesPapierlade(bestand(m))!.regels[0]!;
    expect({ ...r, beeldmaat: 0, lade: { ...r.lade, draai: 0 } }).toEqual({ ...zonder, beeldmaat: 0 });
  });
  it("de draai verandert het ontwerp niet: vellen, snijplan en stuklijst blijven gelijk", () => {
    const o = met({ bibliotheek: "P047", vellen: [{ breedte: 500, hoogte: 700, aantal: 1 }] });
    const anders = leesPapierlade(TEKST.replace('"draai": 90', '"draai": 270'))!;
    expect(anders.regels.find((r) => r.id === "P047")!.lade!.draai).toBe(270);
    expect(metBibliotheek(o, anders.regels)).toEqual(metBibliotheek(o, lade.regels));
  });
});

describe("PL6: velmaat onbekend", () => {
  it("een nieuw papier krijgt geen vel", () => {
    const { ontwerp, id } = voegBibliotheekPapierToe(met({}), van("L001"));
    expect(ontwerp.papiersoorten!.find((p) => p.id === id)).toMatchObject({ soort: "linnen", vellen: [] });
  });
  it("papier: status geen-maat; linnen: de standaardbaan", () => {
    const o = nieuwOntwerpVan("o2", "nl", undefined, "Proef");
    const zet = (soort: "papier" | "linnen", r: PapierRegel) => {
      const { ontwerp } = voegBibliotheekPapierToe(o, r);
      const nieuw = ontwerp.papiersoorten!.at(-1)!;
      const weg = o.papiersoorten!.filter((p) => (p.soort ?? "papier") === soort).map((p) => p.id);
      const klaar = { ...ontwerp, bekleding: (ontwerp.bekleding ?? []).map((b) => (b.papier && weg.includes(b.papier) ? { ...b, papier: nieuw.id } : b)) };
      return berekenPapier(klaar, berekenTemplate(klaar)).find((p) => p.papier.id === nieuw.id);
    };
    expect(zet("papier", van("P029"))?.status).toBe("geen-maat");
    const linnen = zet("linnen", van("L001"));
    expect(linnen?.status).toMatch(/^(past|krap)$/);
  });
  it("de maat van de scan in een oud ontwerp vervalt, met een melding; een vel van de gebruiker blijft", () => {
    const na = metBibliotheek(met({ bibliotheek: "pbmxalb8av", vellen: [{ breedte: 203.5, hoogte: 295, aantal: 1 }] }), lade.regels);
    expect(x(na.ontwerp).vellen).toEqual([]);
    expect(na.verschillen).toContainEqual({ papier: "okerbruin_marmer", veld: "maat", oud: "203.5 × 295", nieuw: "" });
    const eigen = [{ breedte: 480, hoogte: 640, aantal: 2 }];
    expect(x(metBibliotheek(met({ bibliotheek: "pbmxalb8av", vellen: eigen }), lade.regels).ontwerp).vellen).toEqual(eigen);
  });
  it("PL9: wordt de velmaat later bekend, dan komt het vel in het ontwerp; niet bij linnen op rol", () => {
    const bekend = leesPapierlade(TEKST.replace('"naam": "linnen_donkerblauw", "soort": "linnen", "groep": "Linnen", "vel": null', '"naam": "linnen_donkerblauw", "soort": "linnen", "groep": "Linnen", "vel": {"breedte": 500, "hoogte": 1000}'))!;
    expect(x(metBibliotheek(met({ bibliotheek: "pbmxalfyt5", vellen: [] }), bekend.regels).ontwerp).vellen).toEqual([{ breedte: 500, hoogte: 1000, aantal: 1 }]);
    expect(x(metBibliotheek(met({ bibliotheek: "pbmxalfyt5", vellen: [], rol: 1000 }), bekend.regels).ontwerp).vellen).toEqual([]);
  });
});

describe("PL7: de soort", () => {
  it("origami wordt papier, linnen blijft linnen, garen telt niet mee", () => {
    expect(van("O050").soort).toBe("papier");
    expect(van("L001").soort).toBe("linnen");
    expect(TEKST).toContain('"soort": "garen"');
    expect(van("G001")).toBeUndefined();
  });
});

describe("PL10: de voorraad", () => {
  const groen = met({ bibliotheek: "pbmxalbn1a", vellen: [{ breedte: 290, hoogte: 410, aantal: 1 }] });
  const stukken = [{ breedte: 290, hoogte: 410, aantal: 1 }, { breedte: 260, hoogte: 120, aantal: 1 }, { breedte: 120, hoogte: 140, aantal: 1 }];
  it("zonder de knop blijft het ene vel", () => {
    expect(x(metBibliotheek(groen, lade.regels).ontwerp).vellen).toEqual(stukken.slice(0, 1));
  });
  it("de knop zet de drie stukken; zij blijven na een wijziging in de lade en na bewaren en openen", () => {
    const na = rekenMetVoorraad(groen, "x", van("P021"));
    expect(x(na).vellen).toEqual(stukken);
    const afgeboekt = leesPapierlade(TEKST.replace('{"breedte": 290, "hoogte": 410, "aantal": 1}, ', "").replace('"vel": {"breedte": 290, "hoogte": 410}', '"vel": {"breedte": 291, "hoogte": 411}'))!;
    expect(x(metBibliotheek(na, afgeboekt.regels).ontwerp).vellen).toEqual(stukken);
    const terug = leesOntwerp(schrijfOntwerp(na));
    expect(terug.ok && x(terug.ontwerp)).toMatchObject({ uitVoorraad: true, vellen: stukken });
  });
  it("terug naar hele vellen", () => {
    const na = rekenMetHeleVellen(rekenMetVoorraad(groen, "x", van("P021")), "x", van("P021"));
    expect(x(na)).toEqual(x(groen));
  });
  it("op en niet geteld: het ontwerp verandert niet", () => {
    expect(van("P048").lade!.voorraad).toEqual([]);
    expect(van("L001").lade!.voorraad).toBeNull();
    for (const n of ["P048", "L001"]) expect(rekenMetVoorraad(groen, "x", van(n))).toBe(groen);
  });
});

describe("PL4: het pad van een beeld", () => {
  it("vanaf de map Papierlade, ook met ..; nooit een absoluut pad", () => {
    const map = "C:/D/Atelier Zadoks/Papierlade";
    expect(ladePad(map, "beelden/P027_scan.jpg")).toBe(`${map}/beelden/P027_scan.jpg`);
    expect(ladePad(map, van("O050").lade!.bron!)).toBe("C:/D/Atelier Zadoks/Foto's/Scans/Cropped/Origami/Yuhzen Batch A (2).jpg");
    expect(ladePad(map, "C:/geheim.jpg")).toBeNull();
    expect(ladePad(map, "\\\\server\\x.jpg")).toBeNull();
  });
});
