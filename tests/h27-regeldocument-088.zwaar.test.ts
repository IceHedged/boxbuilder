// Bouwplan 0.8.8, stap B (STOP 1): de voorbeelden van 27.22 en 25.12 die een beeldmodel nodig hebben (> 1 s per
// ontwerp; daarom in de zware tests: `npm run test:zwaar:boxbuilder`). De stand van nu, zoals het document hem noemt
// ("was", "nu"); het herstel zelf heeft zijn tests in stap F, G en H (MT45). De lichte test ernaast rekent de formules.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { isWeigering, pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { basisdoos, modulaireVoorbeelden, proefNieuw } from "./helpers/composities";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const rij = (c: string) => heel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";

/** V209: de zinnen van een proef (12 sleutels). "Haaks" (beeld.haaks) hoort er niet bij: dat houdt de winkelhaak. */
const PROEF = ["beeld.bakPast", "beeld.bakPast2", "beeld.bakkenPassen", "beeld.bakkenPassen2", "beeld.zitOp", "beeld.ladeLoopt", "beeld.proef", "beeld.magneetProef", "beeld.vangerProef", "beeld.inzetControle", "beeld.inzetVoorwerp", "beeld.inzetVoorwerpen"];

const modellen = new Map<string, Beeldmodel>();
function model(naam: string, maak: () => Ontwerp): Beeldmodel {
  let m = modellen.get(naam);
  if (!m) {
    const o = maak();
    m = maakBeeldmodel(o, berekenTemplate(o)).model;
    modellen.set(naam, m);
  }
  return m;
}
const vb = (naam: Parameters<typeof voorbeeld>[0]) => model(naam, () => voorbeeld(naam));
const beelden = (m: Beeldmodel): Beeld[] => m.stappen.flatMap((s) => s.beelden);
const beeld = (m: Beeldmodel, id: string): Beeld => beelden(m).find((b) => b.id === id)!;
const vanStap = (m: Beeldmodel, nr: number): Beeld[] => m.stappen.find((s) => s.nummer === nr)!.beelden;
const symbolen = (m: Beeldmodel) => [...new Set(beelden(m).flatMap((b) => b.symbolen.map((s) => s.soort)))].sort();
const pijlen = (m: Beeldmodel) => [...new Set(beelden(m).flatMap((b) => b.pijlen.map((p) => p.soort)))].sort();
const proeven = (m: Beeldmodel) => beelden(m).filter((b) => PROEF.includes(b.zin.sleutel));
const codes = (b: Beeld, rol?: string) => b.delen.filter((d) => !rol || d.rol === rol).map((d) => d.code);

describe("HS22 (V209): de proefbeelden (stap G: met het symbool \"controleer\")", () => {
  it("V209 noemt 12 zinnen", () => {
    expect(PROEF).toHaveLength(12);
    expect(rij("V209")).toContain("| 12 zinnen |");
  });
  it("Sieradendoos met ladevanger: 5 proefbeelden (2g, 3g, 25e, 27b, 28c), elk met het symbool (was zonder)", () => {
    const p = proeven(vb("sieradendoosVanger"));
    expect(p.map((b) => [b.id, b.zin.sleutel])).toEqual([
      ["2g", "beeld.vangerProef"],
      ["3g", "beeld.vangerProef"],
      ["25e", "beeld.proef"],
      ["27b", "beeld.bakPast"],
      ["28c", "beeld.ladeLoopt"],
    ]);
    // G18, HS22 (stap G): "controleer" staat als eerste symbool rechtsboven (was: geen symbool)
    for (const b of p) expect(b.symbolen[0]?.soort, b.id).toBe("controleer");
    expect(rij("HS22")).toContain("Sieradendoos met ladevanger: 5 proefbeelden (2g en 3g: de magneten; 25e: het scharnier; 27b: de losse bak; 28c: de lade), elk met het symbool (was 0)");
  });
  it("Magneetdoos met inzet: 3 proefbeelden (3g, 7b, 10e)", () => {
    expect(proeven(vb("magneetInzet")).map((b) => b.id)).toEqual(["3g", "7b", "10e"]);
    expect(rij("HS22")).toContain("Magneetdoos met inzet: 3 (3g, 7b, 10e)");
  });
  it("Theedoos met magneten 16g: DS1 komt op MV1 (L-3: MV1 moet te zien blijven)", () => {
    const b = beeld(vb("theedoosMagneet"), "16g");
    expect(b.zin).toMatchObject({ sleutel: "beeld.vangerProef", waarden: { wand: "MV1", lade: "DS1" } });
    expect(codes(b, "actie")).toEqual(["DS1"]);
    expect(codes(b)).toContain("MV1");
    expect(rij("HS22")).toContain("Theedoos met magneten 16g: DS1 ligt op MV1; MV1 blijft te zien");
  });
});

describe("HS21: symbolen, pijlen en materialen van de beelden", () => {
  it("Magneetdoos met inzet: 11 symbolen (stap G: met controleer), 4 pijlsoorten, vouwkarton als vierde staal", () => {
    const m = vb("magneetInzet");
    // G18, HS22 (stap G): "controleer" in de 3 proefbeelden (V227)
    expect(symbolen(m)).toEqual(["aandrukken", "controleer", "drogen", "haaks", "herhaal", "lijm", "meetNa", "merk", "omdraaien", "ril", "snijden"]);
    expect(pijlen(m)).toEqual(["boog", "draai", "recht", "zigzag"]);
    const rollen = new Set(beelden(m).flatMap((b) => b.delen.flatMap((d) => d.bekleed ?? []).map((x) => (x.materiaal as { rol?: string }).rol)));
    expect(rollen.has("vouwkarton")).toBe(true);
    const r = rij("HS21");
    expect(r).toContain("Magneetdoos met inzet: 11 symbolen in de beelden (aandrukken, controleer, drogen, haaks, lijm, meet na, merk, omdraaien, ril, snijden, × n)");
    expect(r).toContain("4 pijlsoorten (recht, boog, zigzag, draai); 4 stalen (grijsbord, papier, linnen, vouwkarton)");
  });
  it("Lege basisdoos: 5 symbolen, 2 pijlsoorten en het vouwsymbool (0.9.0; was 3 pijlsoorten), geen vouwkarton (3 stalen)", () => {
    const m = vb("leeg");
    expect(symbolen(m)).toEqual(["aandrukken", "drogen", "haaks", "lijm", "snijden"]);
    // bouwplan 0.9, ronde 0.9.0 (VT1): een vouw heeft het vouwsymbool, geen boogpijl; de Lege basisdoos heeft geen
    // klap en geen proef, dus geen boogpijl meer (2 pijlsoorten en het vouwsymbool)
    expect(pijlen(m)).toEqual(["recht", "zigzag"]);
    expect(beelden(m).some((b) => b.vouwen?.length)).toBe(true);
    expect(rij("HS21")).toContain("Lege basisdoos: 5 symbolen in de beelden; de legenda toont de 9 vaste; 3 stalen");
  });
});

describe("HS23: een maat uit het midden", () => {
  it("Sieradendoos met ladevanger 2a: twee maten 70,5 'uit het midden', op B en op LA1", () => {
    const b = beeld(vb("sieradendoosVanger"), "2a");
    expect(b.zin.sleutel).toBe("beeld.vangerAftekenen");
    expect(b.maten.filter((x) => x.naam === "midden").map((x) => x.waarde)).toEqual([70.5, 70.5]);
    expect(b.maten.filter((x) => x.naam === "hoog").map((x) => x.waarde)).toEqual([21.5, 18.5]);
    expect(codes(b, "actie")).toEqual(["B", "LA1"]);
    expect(rij("HS23")).toContain('Sieradendoos met ladevanger 2a: "70,5 uit het midden": 2 middenlijnen (op B en op LA1)');
  });
  it("Magneetdoos met inzet 3a: 57 uit het midden, op B2 en op K4", () => {
    const b = beeld(vb("magneetInzet"), "3a");
    expect(b.zin).toMatchObject({ sleutel: "beeld.magneetAftekenen", waarden: { wand: "B2", klep: "K4", x: "57" } });
    expect(b.maten.filter((x) => x.naam === "midden").map((x) => x.waarde)).toEqual([57, 57]);
    expect(rij("HS23")).toContain("Magneetdoos met inzet 3a: 57 uit het midden, op B2 en op K4");
  });
});

describe("HS19, HS28 (V100): twee-openingen, stap 3", () => {
  // V793 (0.9.7, stap C2; O-095-22): de strook vouwt wand voor wand. Dat zijn 10 beelden (was 8); de rij HS19 houdt het getal van 0.8.8
  it("10 beelden (3a–3j); elke wand in een beeld waarin hij te zien is; de omslagen in 3g, na de overlap en alle wanden", () => {
    const m = model("twee", () => modulaireVoorbeelden().find((c) => c.id === "modulair-twee-openingen@standaard")!.maak());
    const stap = vanStap(m, 3);
    expect(stap.map((b) => b.id)).toEqual(["3a", "3b", "3c", "3d", "3e", "3f", "3g", "3h", "3i", "3j"]);
    // (V793: elk beeld van de strook kiest de camera waarin het vel te zien is, BC2b; de rest van de stap houdt één kijkrichting)
    expect(stap.map((b) => b.camera.replace("boven-", ""))).toEqual(["achter-links", "achter-links", "voor-links", "voor-rechts", "voor-rechts", ...Array<string>(5).fill("achter-links")]);
    expect(stap.slice(1, 6).map((b) => b.zin.sleutel)).toEqual(["beeld.strookBegin", "beeld.overlap", "beeld.strookWand", "beeld.strookWand", "beeld.strookWand"]);
    const e = stap[6]!;
    // bouwplan 0.9, ronde 0.9.0 (VT1): één vouwsymbool per vouwlijn in plaats van één boogpijl per paneel
    expect(e.pijlen).toHaveLength(0);
    expect(e.soort).toBe("vouwen");
    expect(e.vouwen).toHaveLength(11);
    expect(e.vouwen!.map((v) => v.nummer).filter((n) => n !== undefined)).toEqual([1, 7, 2, 4, 5, 6, 3]);
    expect(rij("HS19")).toContain("nu 8 beelden (3a–3h); in 3e vouwt de lezer de omslagen en ook de laatste wand (links) en de overlap: 6 pijlen");
  });
});

describe("HS20: de naam van de inzet in de beelden (stap F: de code)", () => {
  it("Magneetdoos met inzet: 6a noemt VK1 en 306 × 216 (HS15); 7a VK1; het label 6d–7a is VK1 (was 'inzet')", () => {
    const m = vb("magneetInzet");
    expect(beeld(m, "6a").zin).toMatchObject({ sleutel: "beeld.inzetOmtrek", waarden: { l: "306", b: "216", naam: "VK1" } });
    expect(beeld(m, "6a").zin.sleutels).toBeUndefined();
    expect(beeld(m, "7a").zin).toMatchObject({ sleutel: "beeld.inzetInVak", waarden: { actie: "VK1" } });
    expect(beeld(m, "6d").actieNaam).toEqual({ code: "VK1" });
    expect(beeld(m, "7a").actieNaam).toEqual({ code: "VK1" });
    expect(rij("HS20")).toContain('het label in de beelden 6d tot en met 7a is "VK1" (was "inzet")');
  });
});

describe("HS25, HS26, HS27: de beelden van de voorbeelden bestaan zoals het document ze noemt", () => {
  it("HS25: Doos met luikjes 27c: KS1 is het actiedeel, B ligt in het beeld; Doos met venster 1a: 2 stroken G (was 1)", () => {
    const b = beeld(vb("luikjes"), "27c");
    expect(b.zin).toMatchObject({ sleutel: "beeld.klepAan", waarden: { code: "KS1" }, sleutels: { wand: "wand.achter" } });
    expect(codes(b, "actie")).toContain("KS1");
    expect(codes(b, "rest")).toContain("B");
    const snij = beeld(vb("venster"), "1a");
    // G18, HS25 (stap G; J-6): elk exemplaar ligt in het snijbeeld, met zijn code (was 1 strook)
    expect(codes(snij).filter((c) => c === "G")).toHaveLength(2);
    const G = berekenTemplate(voorbeeld("venster")).karton.find((k) => k.code === "G")!;
    expect([G.aantal, G.lengte, G.breedte]).toEqual([2, 209.5, 22]);
    expect(rij("HS25")).toContain('Doos met venster 1a: G is 2 keer nodig (209,5 × 22): het snijbeeld toont 2 stroken, elk met "G" (was 1 strook)');
  });
  it("HS26: Theedoos met magneten 19c: MV1 is het actiedeel, met twee symbolen rechtsboven", () => {
    const b = beeld(vb("theedoosMagneet"), "19c");
    expect(new Set(codes(b, "actie"))).toEqual(new Set(["MV1"]));
    expect(b.symbolen.map((s) => s.soort)).toEqual(["aandrukken", "drogen"]);
  });
  it("HS27: Sieradendoos met ladevanger stap 2: 7 beelden (2a–2g); Doos met venster: 11c, 11d de omslagen, 11f het insnijden", () => {
    expect(vanStap(vb("sieradendoosVanger"), 2).map((b) => b.id)).toEqual(["2a", "2b", "2c", "2d", "2e", "2f", "2g"]);
    expect(vanStap(vb("sieradendoosVanger"), 2).map((b) => b.zin.sleutel.replace("beeld.", ""))).toEqual(["vangerAftekenen", "vangerSnijden", "vangerStip", "vangerLijmen", "vangerTweede", "vangerLade", "vangerProef"]);
    const v = vanStap(vb("venster"), 11);
    expect(v.map((b) => [b.id, b.zin.sleutel.replace("beeld.", "")]).filter(([id]) => ["11c", "11d", "11f"].includes(id!))).toEqual([
      ["11c", "omslagLang"],
      ["11d", "omslagKort"],
      ["11f", "papierInsnijden"],
    ]);
    expect(rij("HS27")).toContain("stap 2 (7 beelden, 2a–2g)");
  });
});

describe("HS17 (O2): de fouten van het ontwerp van V95 (hersteld in stap F)", () => {
  const maak = (papier: boolean) => () => {
    const x = pasToe(basisdoos({ Li: 113, Wi: 78, Hi: 100 }, "v95"), { soort: "lade", kant: "achter" } as Gereedschap, "0.0.0");
    if (isWeigering(x)) throw new Error("geweigerd");
    return papier ? vulBekleding(x) : x;
  };
  const fouten = (papier: boolean) => Object.fromEntries(Object.entries(proefNieuw({ id: `v95-${papier}`, kaart: "v95", variant: "standaard", maak: maak(papier) }).fouten).filter(([, v]) => v.length));
  it("stap F: zonder papier op de steunen 0 fouten (was BC23 en BC34, elk 1, in de skeletstap van de steunen)", () => {
    expect(fouten(false)).toEqual({});
    expect(rij("HS17")).toContain("BC23 en BC34: 0 (was 1 en 1)");
  });
  it("met papier op de steunen: 0 fouten", () => {
    expect(fouten(true)).toEqual({});
  });
});
