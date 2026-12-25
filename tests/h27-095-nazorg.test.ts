// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap C, nazorg (MT50, MT54): de open punten na de controle van
// stap C. (1) INV6 en de frontplaat (FP1: zij steekt d + 2p voor de wand uit, zoals de knop; de buitenmaat van de doos
// blijft die van het karton). (2) LR1 in een lade in een losse bak: de ruimte van de lade (netto = de lade binnen − 2p,
// Hr = H − t − p), bakjes erin (MA8 a: bak → lade → bakje = 3 lagen), INV5 open en dicht. (3) De ladevanger (MG22, MG25)
// op een lade in een bak. (4) OP3: twee gedeeltelijke openingen in dezelfde wand van de bak (INV7). (7) frontplaatBak
// geeft {uitsteek} in elk pad mee. Zonder de nieuwe keuze verandert niets (G22).
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { invarianten, inv6 } from "../src/boxbuilder/kern/invarianten";
import { celOp, KADERS, ladeIn } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan, type CelMaten } from "../src/boxbuilder/kern/modulair/cellen";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { kaderFouten } from "../src/boxbuilder/kern/modulair/kaders";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp, Parameter } from "../src/boxbuilder/kern/ontwerp";
import { standVan } from "../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { vul } from "../src/i18n";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const gr = (x: Record<string, unknown>) => x as unknown as Gereedschap;
const stappen = (o: Ontwerp, lijst: [Record<string, unknown>, string][]): Ontwerp =>
  lijst.reduce((x, [g, pad]) => {
    const n = pasToe(x, gr(g), pad);
    if (isWeigering(n)) throw new Error(`weigering ${n.reden} bij ${JSON.stringify(g)} op ${pad}`);
    return n;
  }, o);
const reden = (o: Ontwerp, g: Record<string, unknown>, pad: string) => {
  const x = pasToe(o, gr(g), pad);
  return isWeigering(x) ? x.reden : "toegestaan";
};
/** Het bouwen van een voorbeeld mag de hele file niet stoppen (MT50: elke test apart rood of groen). */
const veilig = <T>(f: () => T): T => {
  try {
    return f();
  } catch {
    return undefined as T;
  }
};
const cel = (o: Ontwerp, pad: string): CelMaten => {
  const c = cellenVan(o).find((x) => x.pad === pad);
  if (!c) throw new Error(`geen cel ${pad}`);
  return c;
};
const blok = (r: TemplateResultaat, id: string) => {
  const b = r.blokken.find((x) => x.id === id);
  if (!b) throw new Error(`geen blok ${id}`);
  return b;
};
const t = 2;
const p = 0.2;
const par = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });
const NIVEAU = { soort: "niveau" };
const FRONTPLAAT = { soort: "frontplaat" };

describe("(1) FP1, INV6: de frontplaat steekt d + 2p voor de wand uit, zoals de knop; de buitenmaat blijft die van het karton", () => {
  // de Lege basisdoos (200 × 130 × 70) met een niveau en een lade voor met een frontplaat (de basis bak, geen deksel)
  const leeg = voorbeeld("leeg");
  const zonder = stappen(leeg, [[NIVEAU, "0.0.0"], [{ soort: "lade", kant: "voor" }, "0.0.0"]]);
  const met = veilig(() => stappen(zonder, [[FRONTPLAAT, "0.0.0"]]));
  const rZonder = berekenTemplate(zonder);
  const rMet = veilig(() => berekenTemplate(met));
  // de doos van LK1 (binnen 160 × 123 × 132, 3 lades voor) met een frontplaat op elke lade
  const lkBasis: Ontwerp = { ...leeg, parameters: { ...leeg.parameters, Li: par(160), Wi: par(123), Hi: par(132) } };
  const LV = { soort: "lade", kant: "voor" };
  const lk = stappen(lkBasis, [[NIVEAU, "0.0.0"], [NIVEAU, "0.0.1"], [{ soort: "hoogte", waarde: 44 }, "0.0.0"], [{ soort: "hoogte", waarde: 44 }, "0.0.1"], [LV, "0.0.0"], [LV, "0.0.1"], [LV, "0.0.2"]]);
  const lkFp = veilig(() => stappen(lk, [[FRONTPLAAT, "0.0.0"], [FRONTPLAAT, "0.0.1"], [FRONTPLAAT, "0.0.2"]]));
  const rLkFp = veilig(() => berekenTemplate(lkFp));
  it("de Lege basisdoos: de frontplaat (3 dik, op haar papier p) steekt uit: het karton 134 + 0,2 + 3 = 137,2; de buitenmaat blijft 134", () => {
    expect(rMet.buitenmaat.breedte).toBe(rZonder.buitenmaat.breedte);
    expect(rMet.buitenmaat.breedte).toBe(134);
    const fp = blok(rMet, rMet.modulair!.lades![0]!.exemplaren[0]!.frontplaat!);
    expect(r6(fp.max[2] - fp.min[2])).toBe(3);
  });
  it("de Lege basisdoos met een frontplaat: 0 invarianten-fouten (INV1–INV7)", () => {
    expect(invarianten(rMet)).toEqual([]);
  });
  it("de doos van LK1 met drie frontplaten: 0 invarianten-fouten", () => {
    expect(rLkFp.modulair!.lades!.flatMap((l) => l.exemplaren.map((e) => e.frontplaat))).toHaveLength(3);
    expect(invarianten(rLkFp)).toEqual([]);
  });
  it("zonder frontplaat onveranderd: 0 fouten, en een kartonblok buiten de buitenmaat blijft een fout van INV6", () => {
    expect(invarianten(rZonder)).toEqual([]);
    expect(invarianten(berekenTemplate(lk))).toEqual([]);
    const lv = rZonder.modulair!.lades![0]!.exemplaren[0]!.blokken[1]!;
    const uit = { ...rZonder, blokken: rZonder.blokken.map((b) => (b.id === lv ? { ...b, min: [b.min[0], b.min[1], b.min[2] + 3.4] as typeof b.min, max: [b.max[0], b.max[1], b.max[2] + 3.4] as typeof b.max } : b)) };
    expect(inv6(uit)).toEqual(["breedte: de blokken meten 137,4, de buitenmaat is 134"]);
  });
  it("de frontplaat zelf blijft binnen de doos dwars op haar dikte (FP2); een plaat die daar buiten steekt, is een fout", () => {
    const id = rMet.modulair!.lades![0]!.exemplaren[0]!.frontplaat!;
    const breed = { ...rMet, blokken: rMet.blokken.map((b) => (b.id === id ? { ...b, max: [b.max[0] + 10, b.max[1], b.max[2]] as typeof b.max } : b)) };
    expect(inv6(breed).length).toBe(1);
    expect(inv6(breed)[0]).toContain(id);
  });
});

// ---- de Naaidoos: de bak van vak 1 (cel 0.0.1) met 2 niveaus en een lade rechts op niveau 1 (LN1)
const BAK = "0.0.1";
const LP = "0.0.1/0.0.0";
const naai = voorbeeld("naaidoos");
const naaiLade = stappen(naai, [[NIVEAU, LP], [{ soort: "lade", kant: "rechts" }, LP]]);
// het niveau van de lade in de bak op 28 (vast): de lade 23,5 hoog (een bakje past, LR2: H ≥ 20,5)
const hoog = stappen(naai, [[NIVEAU, LP], [{ soort: "hoogte", waarde: 28 }, LP], [{ soort: "lade", kant: "rechts" }, LP]]);

describe("(2) LR1 in een lade in een losse bak: de ruimte, de bakjes, MA8 (a) en INV5", () => {
  const eenBakje = veilig(() => stappen(naaiLade, [[{ soort: "bak" }, `${LP}/0.0.0`]]));
  const tweeVakken = veilig(() => stappen(hoog, [[{ soort: "bak" }, `${LP}/0.0.0`], [{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, LP], [{ soort: "bak" }, `${LP}/0.1.0`]]));
  const rTwee = veilig(() => berekenTemplate(tweeVakken));
  it("de Naaidoos-lade (136 × 19,5 × 112, bodem 132 × 108): de ruimte netto 131,6 × 107,6, Hr = 19,5 − 2 − 0,2 = 17,3", () => {
    const lc = cel(eenBakje, LP).lade!;
    expect([lc.maten.lengte, lc.maten.hoogte, lc.maten.diepte]).toEqual([136, 19.5, 112]);
    expect(lc.bak?.pad).toBe(BAK);
    expect([r6(lc.ruimte!.netto.lengte), r6(lc.ruimte!.netto.breedte), r6(lc.ruimte!.Hr)]).toEqual([131.6, 107.6, 17.3]);
  });
  it("LR2: een bakje in die lade (Hi 17,3 − 3,2 = 14,1 → 14 < 15): één melding ladeInhoud, geen kaderfout", () => {
    expect(cel(eenBakje, `${LP}/0.0.0`).bak!.maten.Hi).toBe(14);
    expect(berekenTemplate(eenBakje).meldingen.filter((m) => m.code === "ladeInhoud")).toHaveLength(1);
    expect(kaderFouten(eenBakje)).toEqual([]);
  });
  it("het niveau van de lade op 28: steun 25,4 → 25, het ladevak 25,2, de lade 25,2 + 0,4 − 1,8 = 23,8 → 23,5; Hr = 21,3", () => {
    const lc = cel(tweeVakken, LP).lade!;
    expect(r6(lc.vak.hoogte)).toBe(25.2);
    expect([lc.maten.lengte, lc.maten.hoogte, lc.maten.diepte]).toEqual([136, 23.5, 112]);
    expect(r6(lc.ruimte!.Hr)).toBe(21.3);
  });
  it("twee vakken: (131,6 − 2,4) ÷ 2 = 64,6 × 107,6; bakje binnen 64,6 − 6,4 = 58,2 → 58 × 101,2 → 101 × 21,3 − 3,2 = 18,1 → 18", () => {
    const rm = cel(tweeVakken, LP).lade!.ruimte!;
    expect(rm.vakken.map((v) => [r6(v.b), r6(v.h)])).toEqual([
      [64.6, 107.6],
      [64.6, 107.6],
    ]);
    for (const pad of [`${LP}/0.0.0`, `${LP}/0.1.0`]) {
      const b = cel(tweeVakken, pad).bak!;
      expect([b.maten.Li, b.maten.Wi, b.maten.Hi], pad).toEqual([58, 101, 18]);
    }
    expect(rTwee.meldingen.filter((m) => m.code === "ladeInhoud")).toEqual([]);
    expect(kaderFouten(tweeVakken)).toEqual([]);
  });
  it("MA8 (a), B3: bak (1) → lade (2) → bakje (3) houdt KADERS.bakken = 3; een bak in het bakje wordt geweigerd", () => {
    expect(KADERS.bakken).toBe(3);
    expect(reden(tweeVakken, { soort: "bak" }, `${LP}/0.0.0/0.0.0`)).not.toBe("toegestaan");
  });
  it("de bakjes schuiven mee met de lade (zij horen bij haar beweging), niet bij de beweging van de bak", () => {
    const lade = rTwee.lades!.find((l) => l.id === LP)!;
    const bak = rTwee.lades!.find((l) => l.id === `bak.${BAK}`)!;
    for (const id of ["MA2", "MA2.2", "LS1a"]) expect(lade.blokken, id).toContain(id);
    expect(bak.blokken.some((id) => id.startsWith("MA2"))).toBe(false);
    expect(lade.naBak).toBe(`bak.${BAK}`);
  });
  it("open (t = 1): het bakje gaat 63,9 omhoog met de bak en 0,6 × 112 naar rechts met de lade", () => {
    const open = standVan(rTwee, 1).find((b) => b.id === "MA2")!;
    expect(r6(open.min[1] - blok(rTwee, "MA2").min[1])).toBe(63.9);
    expect(r6(open.min[0] - blok(rTwee, "MA2").min[0])).toBe(r6(0.6 * 112));
  });
  it("MT54: INV1–INV7 dicht 0 fouten (INV5: de banen tot open), en open (t = 1) overlapt niets", () => {
    expect(invarianten(rTwee)).toEqual([]);
    expect(invarianten({ ...rTwee, blokken: standVan(rTwee, 1) }, ["INV1"])).toEqual([]);
    const r1 = berekenTemplate(eenBakje);
    expect(invarianten(r1)).toEqual([]);
    expect(invarianten({ ...r1, blokken: standVan(r1, 1) }, ["INV1"])).toEqual([]);
  });
});

describe("(3) MG22, MG25: de ladevanger op een lade in een bak", () => {
  const vang = veilig(() => stappen(hoog, [[{ soort: "magneet" }, LP]]));
  const r = veilig(() => berekenTemplate(vang));
  it("de lade van 19,5 hoog: geweigerd met magneetLaag (MG6, de bestaande weigering)", () => {
    expect(reden(naaiLade, { soort: "magneet" }, LP)).toBe("weiger.magneetLaag.reden");
  });
  it("de lade van 23,5: de vanger in de achterwand LA1 en in de tegenwand MC1a van de bak; geen melding", () => {
    expect(ladeIn(celOp(vang.modulair!, LP)!.niveau)?.vanger).toBeDefined();
    const v = r.vangers!.find((x) => x.pad === LP)!;
    expect([v.lade, v.wand, v.kant]).toEqual(["LA1", "MC1a", "rechts"]);
    // MG22, S3: 0,22 × 136 = 29,9 → 30 van de einden; V176: de hoogte in het midden (11,75 → 11,5)
    expect(v.inLade).toEqual([
      { x: 30, y: 11.5 },
      { x: 106, y: 11.5 },
    ]);
    // de lade staat in het midden van de wand van 143: (143 − 136) ÷ 2 = 3,5
    expect(v.inWand.map((q) => r6(q.x - 3.5))).toEqual([30, 106]);
    expect(v.achterwand).toEqual({ lengte: 136, hoogte: 23.5 });
    expect(r.meldingen.filter((m) => m.code.startsWith("magneet"))).toEqual([]);
    // MG9: de inkepingen in de plaat MC1 van de bak
    expect(r.karton.find((k) => k.code === "MC1")!.inkepingen).toHaveLength(2);
  });
  it("MT54: de invarianten 0 fouten; open (t = 1) overlapt niets", () => {
    expect(invarianten(r)).toEqual([]);
    expect(invarianten({ ...r, blokken: standVan(r, 1) }, ["INV1"])).toEqual([]);
  });
});

describe("(4) OP3: twee lades naast elkaar aan dezelfde lange wand van de bak (gedeeltelijke openingen)", () => {
  const twee = veilig(() =>
    stappen(naai, [
      [{ soort: "indeling", vakindeling: gelijkeIndeling("breedte", [2]) }, BAK],
      [NIVEAU, "0.0.1/0.0.0"],
      [NIVEAU, "0.0.1/0.1.0"],
      [{ soort: "lade", kant: "rechts" }, "0.0.1/0.0.0"],
      [{ soort: "lade", kant: "rechts" }, "0.0.1/0.1.0"],
    ]),
  );
  const r = veilig(() => berekenTemplate(twee));
  it("twee uitsparingen in de wand MC1b van de bak (143 × 50,5): 8 van de rand, 10 ertussen (OP3)", () => {
    const ops = r.modulair!.openingen!.filter((o) => o.pad.startsWith(`${BAK}/`));
    expect(ops.map((o) => [o.pad, o.soort, o.gastheer?.blok, o.gebied])).toEqual([
      ["0.0.1/0.0.0", "uitsparing", "MC1b", { x0: 76.5, x1: 135, y0: 0, y1: 23.5 }],
      ["0.0.1/0.1.0", "uitsparing", "MC1b", { x0: 8, x1: 66.5, y0: 0, y1: 23.5 }],
    ]);
    // de doos krijgt geen opening (LN1)
    expect(r.modulair!.openingen!.filter((o) => !o.gastheer)).toEqual([]);
    for (const id of ["C1", "C2"]) expect(r.blokken.some((b) => b.id === id), id).toBe(true);
  });
  it("de gaten liggen in de stukken van MC1b (de bak), niet in een wand van de doos", () => {
    const stukken = r.blokken.filter((b) => b.stuk === "MC1b");
    expect(stukken.length).toBeGreaterThan(0);
    expect(r.blokken.some((b) => b.stuk === "C1" || b.stuk === "C2")).toBe(false);
  });
  it("INV7 0 fouten; zonder de lade beweegt er niets door de opening (de opening is echt in die wand)", () => {
    expect(invarianten(r, ["INV7"])).toEqual([]);
    for (const pad of ["0.0.1/0.0.0", "0.0.1/0.1.0"]) {
      const zonder = { ...r, lades: r.lades!.filter((l) => l.id !== pad) };
      expect(invarianten(zonder, ["INV7"]).some((f) => f.fout.includes(`rechts:${pad}`)), pad).toBe(true);
    }
  });
  it("MT54: alle invarianten 0 fouten", () => {
    expect(invarianten(r)).toEqual([]);
  });
});

describe("(7) frontplaatBak: {uitsteek} in elk pad (geen '{uitsteek}' letterlijk in de UI)", () => {
  const vulIn = (taal: Record<string, string>, w: Weigering) => vul(taal[w.reden]!, Object.fromEntries(Object.entries(w.waarden ?? {}).map(([k, v]) => [k, String(v)])));
  it("het gereedschap Frontplaat op de lade in de bak: uitsteek 3,4; de tekst is gevuld", () => {
    const x = pasToe(naaiLade, gr(FRONTPLAAT), LP);
    expect(isWeigering(x) && x.waarden).toEqual({ uitsteek: 3.4 });
    for (const taal of [nl, en] as Record<string, string>[]) expect(vulIn(taal, x as Weigering)).not.toContain("{");
  });
  it("elk pad in de code dat frontplaatBak maakt (het gereedschap en de controle ladeInBakFouten), geeft uitsteek mee", () => {
    const bestanden = readdirSync("src/boxbuilder", { recursive: true, encoding: "utf8" }).filter((f) => /\.(ts|svelte)$/.test(f));
    const plekken = bestanden.flatMap((f) => readFileSync(`src/boxbuilder/${f}`, "utf8").split("\n").filter((r) => /["']frontplaatBak["']/.test(r)).map((r) => `${f}: ${r.trim()}`));
    expect(plekken).toHaveLength(2);
    for (const r of plekken) expect(r).toMatch(/\{ uitsteek: frontplaatUitsteek\(/);
    // de UI vult de waarden in (weigerTekst, MB2); de teksten hebben geen ander veld dan {uitsteek}
    for (const taal of [nl, en] as Record<string, string>[]) expect(`${taal["weiger.frontplaatBak.reden"]} ${taal["weiger.frontplaatBak.remedie"]}`.match(/\{\w+\}/g)).toEqual(["{uitsteek}"]);
  });
});

describe("(5), (6) verwijzingen in de code (CLAUDE.md: elke regel een verwijzing)", () => {
  it("LK2 heeft een regelcommentaar `// LK2` in de kern, bij het ladevak van LK1 (cellen.ts)", () => {
    expect(readFileSync("src/boxbuilder/kern/modulair/cellen.ts", "utf8")).toMatch(/\/\/ LK2\b/);
  });
  it("ladeMetFrontplaat heeft het commentaar FP1–FP3 (met FP1), ladeInBak dat van LN1", () => {
    const regels = readFileSync("src/boxbuilder/kern/modulair/soorten.ts", "utf8").split("\n");
    const boven = (f: string) => regels[regels.findIndex((r) => r.startsWith(`function ${f}()`)) - 1] ?? "";
    expect(boven("ladeMetFrontplaat")).toMatch(/FP1/);
    expect(boven("ladeInBak")).toMatch(/LN1/);
    expect(boven("ladeInBak")).not.toMatch(/FP1/);
  });
});
