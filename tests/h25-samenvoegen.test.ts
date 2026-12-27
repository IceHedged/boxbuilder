// Plan 0.8, W5 (H25.5, HM1–HM9, 6.3): samenvoegen. Testgevallen 6.3 voor de bakkentoren (HM4a: per laag).
import { matrix } from "../scripts/analyse-matrix";
import { naamOpTekening } from "../src/boxbuilder/kern/instructie/recept";
import { plaatCode } from "../src/boxbuilder/kern/instructie/scharnier";
import { describe, expect, it } from "vitest";
import { botsingInBaan } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "./helpers/eens";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { baanVrij } from "../src/boxbuilder/kern/instructie/geometrie";
import { hoekenVan } from "../src/boxbuilder/kern/ruimte";
import { standVan } from "../src/boxbuilder/kern/stand";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";

describe("6.3, HM4a: bakken verlijmen per laag", () => {
  const o = nieuwOntwerpVan("bakkentoren", "nl");
  const r = berekenTemplate(o);
  const { model, fouten } = maakBeeldmodel(o, r);
  const stap = model.stappen.find((s) => s.id === "samen.bakkenVerlijmen")!;
  it("geen fout; per laag één beeld en één beeld aandrukken", () => {
    expect(fouten).toEqual([]);
    expect(stap.beelden).toHaveLength((r.lagen?.length ?? 0) + 1);
    expect(stap.beelden.at(-1)!.soort).toBe("aandrukken");
  });
  it("elke bak: geen botsing in de baan; eindstand = de hoogte uit r.lagen (y0)", () => {
    const lagen = [...(r.lagen ?? [])].sort((a, b) => a.y0 - b.y0);
    stap.beelden.slice(0, -1).forEach((b, i) => {
      expect(botsingInBaan(b), b.id).toBeUndefined();
      const eind = b.beweging!.eind;
      const actie = b.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
      expect(Math.min(...actie.map((x) => x.min[1]))).toBeGreaterThanOrEqual(lagen[i]!.y0 - 1e-6);
      expect(eind[1]).toBeGreaterThan(lagen[i]!.y0);
    });
  });
  it("BC10: de bakken die nog komen, staan in het beeld", () => {
    const eerste = stap.beelden[0]!;
    const ids = new Set(eerste.delen.map((d) => d.blok.id));
    for (const l of r.lagen ?? []) expect(ids.has(`L${l.i}A`), `L${l.i}A`).toBe(true);
  });
});

describe("6.3, HM2a, HM6a: geen fout 'geen vrije baan'; elke lade in haar eigen richting", () => {
  it.each(["d2", "d6", "d7", "kraagdoos"] as const)("%s: geen fouten en geen botsing in een baan", (id) => {
    const o = nieuwOntwerpVan(id, "nl");
    const { model, fouten } = maakBeeldmodel(o, berekenTemplate(o));
    expect(fouten).toEqual([]);
    for (const b of model.stappen.flatMap((s) => s.beelden)) expect(botsingInBaan(b), b.id).toBeUndefined();
  });
  it("D7: de twee kappen schuiven in tegengestelde richting naar het midden", () => {
    const o = nieuwOntwerpVan("d7", "nl");
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const stap = model.stappen.find((s) => s.id === "samen.kappenSchuiven")!;
    const r = stap.beelden.filter((b) => b.beweging).map((b) => b.beweging!.richting);
    expect(r).toHaveLength(2);
    expect(r[0]![0] * r[1]![0]).toBeLessThan(0);
  });
  it("kraagdoos: deksel passen zonder lijm: geen aandrukken of drogen", () => {
    const o = nieuwOntwerpVan("kraagdoos", "nl");
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const stap = model.stappen.find((s) => s.id === "samen.dekselPassen")!;
    expect(stap.beelden.map((b) => b.soort)).not.toContain("aandrukken");
    expect(stap.beelden.at(-1)!.zin.sleutel).toBe("beeld.zitOp");
  });
});

describe("6.3, HM4: bak op de kast, daarna dichtklappen met een tussenbeeld op 90°", () => {
  it.each(["o2", "o3"] as const)("%s: kast plat open; bak erboven, dan erop; twee beelden dichtklappen met een boogpijl", (id) => {
    const o = nieuwOntwerpVan(id, "nl");
    const { model, fouten } = maakBeeldmodel(o, berekenTemplate(o));
    expect(fouten).toEqual([]);
    const stap = model.stappen.find((s) => s.beelden.filter((b) => b.soort === "dichtklappen").length > 0)!;
    const klap = stap.beelden.filter((b) => b.soort === "dichtklappen");
    expect(klap.map((b) => b.zin.sleutel)).toEqual(["beeld.klapHalf", "beeld.klapDicht"]);
    for (const b of klap) expect(b.pijlen.map((p) => p.soort)).toEqual(["boog"]);
    const plaats = stap.beelden.find((b) => b.soort === "plaatsen")!;
    // richting (0, −1, 0) van begin naar eind
    expect(plaats.beweging!.richting[1]).toBeCloseTo(-1, 6);
  });
});

describe("TS3 (W10, blinde lezer): de strook heet naar de codes op de tekening", () => {
  const blok = (id: string, code: string, x = 0) => ({ id, code, groep: "helft", materiaal: "karton" as const, min: [x, 0, 0] as [number, number, number], max: [x + 1, 1, 1] as [number, number, number] });
  const blokken = [blok("WB2", "WL"), blok("WA1", "WK"), blok("DZL", "DZ", 0), blok("DZR", "DZ", 100), blok("Z1", "Z", 2), blok("Z2", "Z", 98)];
  it("uniek codepaar: de code; twee gelijke paren (twee deuren): L en R (TS3a)", () => {
    const r = { linnenScharnieren: [{ platen: ["WB2", "WA1"] }, { platen: ["DZL", "Z1"] }, { platen: ["DZR", "Z2"] }] as never };
    expect(plaatCode(r, blokken, "WB2")).toBe("WL");
    expect(plaatCode(r, blokken, "WA1")).toBe("WK");
    expect(plaatCode(r, blokken, "DZL")).toBe("DZ L");
    expect(plaatCode(r, blokken, "Z2")).toBe("Z R");
  });
});

describe("TS3 (W10, STOP 2): delen heten in de zin zoals op de tekening", () => {
  it("id als het met de code begint, anders de code (met volgnummer)", () => {
    const b = [{ id: "L1B2", code: "B" }, { id: "L1A", code: "A" }, { id: "WA2", code: "WK" }, { id: "DA1", code: "DD" }, { id: "B1", code: "B" }];
    expect(b.map((x) => naamOpTekening(b, x.id))).toEqual(["B2", "A", "WK", "DD", "B1"]);
  });
});

describe("HM2b (plan 0.8.1, P7, O5): band is geen hindernis voor een bak", () => {
  it("bakkentoren 220 × 180, 6 bakken, H 360: de export stopt niet; elke laag heeft een beeld", () => {
    const o = matrix().find((x) => x.id === "bakkentoren-groot")!.maak();
    const x = maakBeeldmodel(o, berekenTemplate(o), { camera: false });
    expect(x.fouten).toEqual([]);
    const s = x.model.stappen.find((y) => y.id === "samen.bakkenVerlijmen")!;
    expect(s.beelden.filter((b) => b.soort === "plaatsen").length).toBe(6);
    // (alleen 2 s; in de volle reeks naast andere bestanden meer dan de standaardgrens van 5 s)
  }, 20000);
});

describe("plan 0.8.1, P8: ernstige fouten uit de visuele controle (HM4d, RC2a, HM4e, KH2d, TS3b, BR7d, BR7e, WS4a)", () => {
  const tk8 = teksten("nl");
  // (W1: elk geval één keer)
  const gemaakt = new Map<string, { r: ReturnType<typeof berekenTemplate> } & ReturnType<typeof maakBeeldmodel>>();
  const model = (id: string) => {
    if (!gemaakt.has(id)) {
      const o = matrix().find((x) => x.id === id)!.maak();
      const r = berekenTemplate(o);
      gemaakt.set(id, { r, ...maakBeeldmodel(o, r, { camera: false }) });
    }
    return gemaakt.get(id)!;
  };
  const zinnen = (id: string) => model(id).model.stappen.flatMap((s) => s.beelden).map((b) => zinTekst(tk8, b.zin));
  it.each(["o3-std", "o4-std"])("HM4d: %s: de lade schuift in een open doos; de plaat vóór het vak staat niet dicht", (id) => {
    const { r, model: m, fouten } = model(id);
    expect(fouten).toEqual([]);
    const voor = m.stappen.flatMap((s) => s.beelden).find((b) => b.zin.sleutel === "beeld.schuifVoor")!;
    const dicht = standVan(r, { open: 0, lades: {}, deksel: 0 }, r.blokken);
    const draait = new Set((r.scharnieren ?? []).flatMap((x) => x.blokken));
    // ten minste één blok aan een scharnier staat in dit beeld op een andere plaats dan in de dichte stand
    const anders = voor.delen.filter((d) => draait.has(d.blok.id)).filter((d) => {
      const z = dicht.find((q) => q.id === d.blok.id)!;
      return JSON.stringify(hoekenVan(z).map((p) => p.map((v) => Math.round(v)))) !== JSON.stringify(hoekenVan(d.blok).map((p) => p.map((v) => Math.round(v))));
    });
    expect(anders.length).toBeGreaterThan(0);
    // de lade raakt op haar weg geen ander blok
    const actie = voor.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
    const rest = voor.delen.filter((d) => d.rol !== "actie").map((d) => d.blok);
    expect(baanVrij(actie, rest, voor.beweging!.richting, voor.beweging!.afstand)).toBeUndefined();
  });
  it.each([["o3-std", "45,5"], ["o4-std", "80"]])("RC2a: %s: T komt tussen de wanden, met de diepte onder de bovenrand in zin en maat", (id, d) => {
    const b = model(id).model.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.plaatTussen")!;
    expect(zinTekst(tk8, b.zin)).toBe(`Lijm T tussen de wanden, ${d} mm onder de bovenrand.`);
    expect(b.maten.filter((x) => x.hoofd).map((x) => tk8.g(x.waarde))).toEqual([d]);
    // T begint ten minste 15 mm boven de wanden
    const top = Math.max(...b.delen.filter((x) => x.rol !== "actie").map((x) => x.blok.max[1]));
    expect(Math.min(...b.delen.filter((x) => x.rol === "actie").map((x) => x.blok.min[1]))).toBeGreaterThanOrEqual(top + 15 - 1e-6);
  });
  it("RC2a: een plaat op de bodem of op een rand houdt haar zin (kraagdoos, o1)", () => {
    for (const id of ["kraagdoos-std", "o1-std"]) expect(zinnen(id).some((z) => z.includes("tussen de wanden")), id).toBe(false);
  });
  it("HM4e: bakkentoren-d5: bak 2 hangt 63 mm boven de tafel (zin en maat); bak 1 staat op de tafel", () => {
    const s = model("bakkentoren-d5").model.stappen.find((y) => y.id === "samen.bakkenVerlijmen")!;
    const [b1, b2] = s.beelden.filter((b) => b.soort === "plaatsen");
    expect(zinTekst(tk8, b1!.zin)).toBe("Lijm bak 1 in helft A.");
    expect(b1!.maten).toEqual([]);
    expect(zinTekst(tk8, b2!.zin)).toBe("Lijm bak 2 in helft B, 63 mm boven de tafel.");
    expect(b2!.maten.map((x) => x.waarde)).toEqual([63]);
    // de maat staat rechtop, van de tafel tot de onderkant van de bak
    const mt = b2!.maten[0]!;
    expect(mt.van[0]).toBeCloseTo(mt.naar[0], 6);
    expect(mt.naar[1] - mt.van[1]).toBeCloseTo(63, 6);
  });
  it("HM4e: een bak die op een plaat rust (bakkentoren-std, bak 1 op de bodemdriehoek) heeft geen maat", () => {
    const s = model("bakkentoren-std").model.stappen.find((y) => y.id === "samen.bakkenVerlijmen")!;
    expect(zinTekst(tk8, s.beelden[0]!.zin)).toBe("Lijm bak 1 in helft A.");
  });
  it("TS3b: o4-lade-vakken: de zin noemt het schot SK, niet lade1.SK1", () => {
    const z = zinnen("o4-lade-vakken");
    expect(z.some((x) => x.includes("lade1"))).toBe(false);
    // (V888, 0.9.7: de schotten van de lade en van het vak hebben een andere maat en dus elk een nummer: SK2)
    expect(z).toContain("Leg SK2a plat op het vel, op de merktekens.");
  });
  it("TS3b: geen zin van de matrix noemt een segment (\"lade1.\", \"schotten.\")", () => {
    for (const id of ["o5-lade-vakken", "o4-lade-vakken"]) expect(zinnen(id).filter((x) => /(lade[0-9]+|schotten)[.]/.test(x)), id).toEqual([]);
  });
  it("BR7d: kraagdoos: geen zin \"de flap van de flap\"", () => {
    expect(zinnen("kraagdoos-std").filter((x) => x.includes("flap van de flap"))).toEqual([]);
  });
  it("BR7e: o3a-klein: de strook heeft drie wanden; het paneel op de bodem is omslag", () => {
    const z = zinnen("o3a-klein").filter((x) => /naar wand \d/.test(x));
    expect([...new Set(z)]).toEqual([
      // O-096-92 (2) (0.9.7, stap C2; V798): met de code van de plaat; de tweede strook gaat om B2 en C2
      "Vouw de strook naar wand 2, de lange wand B1, en wrijf aan.",
      "Vouw de strook naar wand 3, de korte wand C1, en wrijf aan.",
      "Vouw de strook naar wand 2, de lange wand B2, en wrijf aan.",
      "Vouw de strook naar wand 3, de korte wand C2, en wrijf aan.",
    ]);
    // gelijk aan het standaardgeval
    expect(zinnen("o3a-std").filter((x) => /naar wand \d/.test(x))).toEqual(z);
  });
  it("WS4a: een bak zonder deksel, scharnier of lade: \"Klaar: de bak.\"; een doos die open kan: dicht en open", () => {
    expect(zinnen("o1-std").filter((x) => x.startsWith("Klaar"))).toEqual(["Klaar: de bak."]);
    expect(zinnen("veelhoek-std").filter((x) => x.startsWith("Klaar"))).toEqual(["Klaar: de bak."]);
    expect(zinnen("o3-std").filter((x) => x.startsWith("Klaar"))).toEqual(["Klaar: de doos dicht.", "Klaar: de doos open."]);
  });
});
