// Bouwplan 0.8.8, stap G: de tekening, deel 1 (HS21, HS22, HS25) met de controles BC35, BC36 en BC38. Licht: het
// symbool, de lijsten, de maat "te zien" en de controles op een klein beeld. De voorbeelden (een beeldmodel per
// ontwerp, > 1 s) staan in `h25-tekening-088.zwaar.test.ts`.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bc35, bc36, bc38, BC_EXTRA } from "../src/boxbuilder/kern/instructie/controle";
import { gebruiktInBeelden, legendaInhoud, nieuwBeeld, PROEF_ZINNEN, SYMBOLEN, SYMBOLEN_EXTRA, type Beeld, type BeeldDeel, type Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { KLEUR } from "../src/boxbuilder/kern/instructie/kleur";
import { CODE_DEEL, CODE_HEEL, CODE_MIN, CODE_OPP, teZien } from "../src/boxbuilder/kern/instructie/raster";
import type { Blok3D, Vec3 } from "../src/boxbuilder/kern/ruimte";
import { symboolSvg } from "../src/boxbuilder/teken/symbolen";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const rij = (c: string) => heel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;

const doos = (id: string, min: Vec3, max: Vec3, groep = "bak"): Blok3D => ({ id, code: id, groep, materiaal: "karton", min, max });
const deel = (b: Blok3D, rol: BeeldDeel["rol"] = "rest", extra: Partial<BeeldDeel> = {}): BeeldDeel => ({ blok: b, rol, code: b.id, ...extra });
const beeld = (x: Partial<Beeld>): Beeld => nieuwBeeld(1, 0, { soort: "plaatsen", camera: "boven-voor-rechts", groep: "g", zin: { sleutel: "beeld.lijmOp" }, schaal: 0.5, ...x });
const model = (...beelden: Beeld[]): Beeldmodel => ({ kaart: "t", template: "modulair", actiekleur: KLEUR.actie, lijmkleur: KLEUR.lijm, patroon: [], stappen: [{ nummer: 1, id: "s1", beelden } as Beeldmodel["stappen"][number]] });

describe("HS22 (V209, K8): het symbool \"controleer\"", () => {
  it("een vinkje in een cirkel, met een tekst in beide talen; een extra symbool (alleen in de legenda als het gebruikt wordt)", () => {
    const svg = symboolSvg("controleer", 0, 0, 6, { actie: KLEUR.actie, lijm: KLEUR.lijm });
    expect(svg).toContain('data-symbool="controleer"');
    expect(svg).toContain("<circle");
    expect(NL["symbool.controleer"]).toBe("Proef: past, loopt, draait of trekt het aan?");
    expect(EN["symbool.controleer"]).toBe("Test: check that it fits, runs, turns or attracts");
    expect(SYMBOLEN).not.toContain("controleer");
    expect(SYMBOLEN_EXTRA).toContain("controleer");
  });
  it("de 12 zinnen van een proef bestaan (0.9.0, MF3: + 2 voor de magneetfolie; 0.9.5, FP3 en LN1: + 3, LK1: + 1; 0.9.7, V770: + 1); \"haaks\" hoort er niet bij (die houdt de winkelhaak)", () => {
    // V209: 12 zinnen; H28.13, MF3 (bouwplan 0.9, ronde 0.9.0): de proef van de folie, onder en op het papier
    // 0.9.5, stap E: de maat van de frontplaat tegen de opening (FP3) en de lade die vrij loopt in de losse bak (LN1)
    // (herstel na de controle van stap G, G-13: + de frontplaat voor een opening zo breed als de wand)
    // (stap H, paginacontrole: + de lade die vrij loopt op haar niveau, bij lades boven elkaar)
    const z095 = PROEF_ZINNEN.filter((z) => ["beeld.frontplaatMaat", "beeld.frontplaatMaatVol", "beeld.ladeLooptIn", "beeld.ladeLooptNiveau"].includes(z));
    expect(z095).toHaveLength(4);
    expect(PROEF_ZINNEN.filter((z) => !z.startsWith("beeld.folieProef") && !z095.includes(z) && z !== "beeld.ladesLopen")).toHaveLength(12);
    // (0.9.7, stap C2, V770: "de lade loopt" in het meervoud, voor meer lades in één beeld)
    expect(PROEF_ZINNEN).toContain("beeld.ladesLopen");
    expect(PROEF_ZINNEN.filter((z) => z.startsWith("beeld.folieProef"))).toEqual(["beeld.folieProef", "beeld.folieProefDicht"]);
    for (const z of PROEF_ZINNEN) expect(NL[z], z).toBeTruthy();
    expect(PROEF_ZINNEN).not.toContain("beeld.haaks");
    expect(rij("HS22")).toContain("De winkelhaak blijft het symbool van \"haaks\"");
  });
  it("BC36: een proef zonder het symbool is een fout; het symbool zonder proef ook; de proef met het symbool vooraan niet", () => {
    const plaat = doos("A", [0, 0, 0], [60, 2, 40]);
    const proef = (symbolen: Beeld["symbolen"], sleutel = "beeld.bakPast") => model(beeld({ zin: { sleutel }, delen: [deel(plaat)], symbolen }));
    expect(bc36(proef([]))).toHaveLength(1);
    expect(bc36(proef([{ soort: "drogen" }, { soort: "controleer" }]))).toHaveLength(1);
    expect(bc36(proef([{ soort: "controleer" }]))).toEqual([]);
    expect(bc36(proef([{ soort: "controleer" }], "beeld.lijmOp"))).toHaveLength(1);
  });
});

describe("HS21: de legenda is compleet (BC35)", () => {
  it("de legenda leest de lijst van de beelden: vast + wat gebruikt wordt (ril, controleer, folie, heen en terug)", () => {
    const plaat = doos("A", [0, 0, 0], [60, 2, 40]);
    const folie = { ...doos("FO", [5, 2, 5], [55, 2.3, 35], "folie"), materiaal: "papier" as const, code: "" };
    const m = model(beeld({ delen: [deel(plaat), deel(folie, "rest", { code: undefined })], symbolen: [{ soort: "ril" }], pijlen: [{ soort: "heenEnTerug", van: [0, 0, 0], naar: [10, 0, 0] }] }), beeld({ zin: { sleutel: "beeld.ladeLoopt" }, delen: [deel(plaat)], symbolen: [{ soort: "controleer" }] }));
    const g = gebruiktInBeelden(m);
    expect(g.symbolen).toEqual(expect.arrayContaining(["ril", "controleer"]));
    expect(g.stalen).toContain("folie");
    const l = legendaInhoud(m);
    expect(l.symbolen.slice(0, 9)).toEqual([...SYMBOLEN]);
    expect(l.symbolen.slice(9)).toEqual(["ril", "controleer"]);
    expect(l.pijlen).toContain("heenEnTerug");
    expect(l.stalen).toEqual(["karton", "papier", "linnen", "folie"]);
    expect(bc35(m)).toEqual([]);
    // zonder folie en zonder extra symbolen: de vaste legenda van 0.8.5 (G1)
    const leeg = legendaInhoud(model(beeld({ delen: [deel(plaat)] })));
    expect(leeg.symbolen).toEqual([...SYMBOLEN]);
    expect(leeg.stalen).toEqual(["karton", "papier", "linnen"]);
    expect(leeg.pijlen).not.toContain("heenEnTerug");
  });
  it("folie: een staal \"Folie: doorzichtig\" in een eigen kleur", () => {
    expect(NL["legenda.folie"]).toBe("Folie: doorzichtig");
    expect(EN["legenda.folie"]).toBe("Film: transparent");
    expect(KLEUR.folie).toBe("#cfe6ee");
    expect(rij("HS21")).toContain('Folie krijgt een staal "Folie: doorzichtig"');
  });
});

describe("HS25: elk deel in een beeld heeft zijn code (BC38)", () => {
  it("te zien: ten minste 30 mm² op papier en 5 % van het deel, of een klein deel dat (bijna) vrij ligt", () => {
    expect([CODE_OPP, CODE_MIN, CODE_HEEL, CODE_DEEL]).toEqual([30, 5, 0.8, 0.05]);
    expect(teZien(87, 117)).toBe(true); // venster 11c: de klep naast de omslag
    expect(teZien(30, 30)).toBe(true); // de aanslag AS1 (F-5)
    expect(teZien(19, 19)).toBe(true); // een strook H in het snijbeeld (J-6)
    expect(teZien(10, 10)).toBe(true); // een smal stuk van de wand WG1 (luikjes 13d)
    expect(teZien(33, 2693)).toBe(false); // de rand van een wand achter de andere helft (BT12a)
    expect(teZien(79, 2783)).toBe(false);
    expect(teZien(4, 4)).toBe(false);
    expect(teZien(20, 100)).toBe(false);
  });
  it("BC38: een kartondeel zonder code is een fout; een geest, een mal (V225) en een uitgesneden stuk (V224) niet", () => {
    const a = doos("A", [0, 0, 0], [60, 2, 40]);
    const b = doos("B", [80, 0, 0], [140, 2, 40]);
    expect(bc38(model(beeld({ delen: [deel(a), deel(b)] })))).toEqual([]);
    expect(bc38(model(beeld({ delen: [deel(a), deel(b, "rest", { code: undefined })] })))).toHaveLength(1);
    expect(bc38(model(beeld({ delen: [deel(a), deel(b, "rest", { code: undefined, geest: true })] })))).toEqual([]);
    expect(bc38(model(beeld({ delen: [deel(a), deel({ ...b, groep: "mal" }, "rest", { code: undefined })] })))).toEqual([]);
    expect(bc38(model(beeld({ delen: [deel(a), deel({ ...b, groep: "uitgesneden" }, "rest", { code: undefined })] })))).toEqual([]);
    // een code in `codeNaast` staat in het beeld (V125)
    expect(bc38(model(beeld({ delen: [deel(a), deel({ ...b, code: "B" }, "rest", { code: undefined })], codeNaast: [] })))).toHaveLength(1);
  });
  it("de stukken van één plaat delen één code: het stuk met de code moet te zien zijn", () => {
    const voor = { ...doos("P-g1", [0, 0, 0], [60, 2, 40]), stuk: "P", code: "P" };
    const achter = { ...doos("P-g2", [10, 0.5, 10], [20, 1.5, 20]), stuk: "P", code: "P" };
    // het stuk binnenin (niet te zien) draagt de code: fout
    expect(bc38(model(beeld({ delen: [deel(voor, "rest", { code: undefined }), deel(achter, "rest", { code: "P" })] })))).toHaveLength(1);
    expect(bc38(model(beeld({ delen: [deel(voor, "rest", { code: "P" }), deel(achter, "rest", { code: undefined })] })))).toEqual([]);
  });
  it("de regels en de controles staan in het regeldocument", () => {
    for (const c of ["BC35", "BC36", "BC38"] as const) {
      expect(BC_EXTRA).toContain(c);
      expect(rij(c), c).not.toBe("");
    }
    expect(rij("HS25")).toContain("elk exemplaar in een snijbeeld");
  });
});
