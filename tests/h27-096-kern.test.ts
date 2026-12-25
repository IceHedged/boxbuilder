// H27, 27.31 RP2 (V517; bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6; stap C, eerste deel): elke keuze op de
// basis is volledig. De tabel BASIS (src/boxbuilder/kern/modulair/basis.ts) heeft precies de drie bestaande basissen;
// elke waarde is gelijk aan wat de oude code gaf (hier staat de oude vergelijking letterlijk, als bewijs); de echte
// functies geven op de voorbeelden (één per basis) wat de tabel zegt; en in src/boxbuilder staat buiten de tabel geen
// vergelijking van de basis met een naam meer (geen stille terugval op de Scharnierdoos). Geen nieuwe functie (G22).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { BASIS, BASISSEN, dekselPlaat, ietsBoven, losDeksel, type Basis } from "../src/boxbuilder/kern/modulair/basis";
import { acrylspiegelKeuzes, basisKeuzes, klepstopKeuzes } from "../src/boxbuilder/kern/modulair/bediening";
import { basisOntwerp } from "../src/boxbuilder/kern/modulair/bouw";
import { basisWeigering, pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { kaderFouten } from "../src/boxbuilder/kern/modulair/kaders";
import { basisSpiegelDikte, basisSpiegelPlaat } from "../src/boxbuilder/kern/modulair/module/acrylspiegel";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, templateInfo } from "../src/boxbuilder/kern/templates";

const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const reden = (o: Ontwerp, g: Gereedschap, pad: string) => {
  const x = pasToe(o, g, pad);
  return isWeigering(x) ? x.reden : "toegestaan";
};
const met = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};

/** De drie bestaande basissen; als string, zodat de oude vergelijkingen hieronder ook na een nieuwe basis blijven gelden. */
const OUD = ["bak", "scharnier", "magneet"];

describe("RP2: de tabel van de basissen", () => {
  it("heeft de drie bestaande basissen, in de volgorde van de keuze (MA2, MU40), en daarna de toren (TO1), de ladetoren (LO1) en de zwenkniveaus (ZN1, stap C)", () => {
    expect(Object.keys(BASIS)).toEqual([...OUD, "toren", "ladetoren", "zwenk"]);
    expect([...BASISSEN]).toEqual([...OUD, "toren", "ladetoren", "zwenk"]);
  });

  it("de tabel is een Record over Modulair[\"basis\"]: TypeScript meldt een basis die ontbreekt", () => {
    const bron = readFileSync("src/boxbuilder/kern/modulair/basis.ts", "utf8");
    expect(bron).toContain('export type Basis = Modulair["basis"];');
    expect(bron).toContain("export const BASIS: Record<Basis, BasisRegel> = {");
    // geen deel-tabel en geen vrije sleutel
    expect(bron).not.toMatch(/Partial<Record<Basis/);
    expect(bron).not.toMatch(/Record<string, BasisRegel>/);
  });

  // De oude code, letterlijk: de vergelijkingen die vóór RP2 in bouw.ts, klep.ts, cellen.ts, acrylspiegel.ts,
  // voorwerp-maat.ts, bediening.ts, gereedschap.ts en kaders.ts stonden.
  for (const b of OUD) {
    const basis = b as Basis;
    const regel = BASIS[basis];
    it(`basis ${b}: elke waarde is gelijk aan wat de oude code gaf`, () => {
      // bouw.ts: basisTemplate = bak ? O1 : magneet ? MAGNEETDOOS : O2
      expect(regel.template).toBe(b === "bak" ? "o1" : b === "magneet" ? "magneetdoos" : "o2");
      // klep.ts: BASIS_KLEP = { scharnier: { id: "K3", vrij: 105 }, magneet: { id: "K3", vrij: 105 } }
      const oudeKlep: Record<string, { id: string; vrij: number }> = { scharnier: { id: "K3", vrij: 105 }, magneet: { id: "K3", vrij: 105 } };
      expect(regel.klepstop).toEqual(oudeKlep[b] ?? null);
      // bediening.ts, gereedschap.ts: de klepstop van de basis bestaat niet bij basis === "bak"
      expect(!regel.klepstop).toBe(b === "bak");
      // gereedschap.ts (MR15): het deksel hoort bij de basis bak
      expect(regel.deksel === "keuze").toBe(b === "bak");
      // gereedschap.ts, kaders.ts: achter && scharnier → …Kast; achter && magneet → …MagneetRug
      expect(regel.rug).toBe(b === "scharnier" ? "Kast" : b === "magneet" ? "MagneetRug" : null);
      // kaders.ts (V344): rug = scharnier || magneet
      expect(regel.rug !== null).toBe(b === "scharnier" || b === "magneet");
      // bouw.ts (MG20), cellen.ts (MG17), gereedschap.ts (MG19): basis === "magneet"
      expect(regel.voorklep).toBe(b === "magneet");
      // bouw.ts, bouwplan: de kast (O2) of het ontbreken ervan (O1)
      expect(regel.kast).toBe(b !== "bak");
      // RP2: de dichte wanden zijn nu bij elke basis leeg
      expect(regel.dichteWanden).toEqual([]);
      for (const deksel of [undefined, false, true]) {
        const m = { basis, ...(deksel === undefined ? {} : { deksel }) };
        // cellen.ts, voorwerp-maat.ts, acrylspiegel.ts: m.basis !== "bak" || !!m.deksel
        expect(ietsBoven(m)).toBe(b !== "bak" || !!deksel);
        // bouw.ts, cellen.ts, kaders.ts: m.basis === "bak" && m.deksel
        expect(losDeksel(m)).toBe(b === "bak" && !!deksel);
        // acrylspiegel.ts: code = bak ? (deksel ? "F" : undefined) : "K3"
        expect(dekselPlaat(m)).toBe(b === "bak" ? (deksel ? "F" : undefined) : "K3");
        // bediening.ts, gereedschap.ts: geen acrylspiegel bij m.basis === "bak" && !m.deksel
        expect(!ietsBoven(m)).toBe(b === "bak" && !deksel);
        expect(basisSpiegelDikte({ ...m, acrylspiegel: { dikte: 3 } })).toBe(b !== "bak" || deksel ? 3 : 0);
      }
    });
  }

  it("de template Magneetdoos hoort alleen bij de basis magneet (Sluitingpaneel, Studio: basis === \"magneet\")", () => {
    expect(BASISSEN.filter((b) => BASIS[b].template === "magneetdoos")).toEqual(["magneet"]);
  });

  it("het bouwplan herkent de basis aan de kast: zonder kast O1 (bak), met kast O2 (scharnier)", () => {
    // bouw.ts, bouwplan: r.blokken.some(kast) ? O2 : O1; de eerste basis van de tabel met (zonder) kast geeft dat
    expect(BASIS[BASISSEN.find((b) => BASIS[b].kast)!].template).toBe("o2");
    expect(BASIS[BASISSEN.find((b) => !BASIS[b].kast)!].template).toBe("o1");
  });
});

describe("RP2: de echte functies geven op de voorbeelden wat de tabel zegt", () => {
  // de drie bestaande basissen; de toren (TO1) heeft zijn eigen tests in tests/h27-096-toren.test.ts
  const VOORBEELD = { bak: "leeg", scharnier: "schrijfdoos", magneet: "magneetInzet" } as const;

  for (const basis of ["bak", "scharnier", "magneet"] as const) {
    const regel = BASIS[basis];
    const o = voorbeeld(VOORBEELD[basis]);
    describe(`basis ${basis} (${VOORBEELD[basis]})`, () => {
      it("het voorbeeld heeft deze basis", () => {
        expect(o.modulair?.basis).toBe(basis);
      });

      it("MA2, MG17: de template van de basisdoos", () => {
        expect(basisOntwerp(o).template).toBe(regel.template);
        expect(basisOntwerp(o).template).toBe(basis === "bak" ? "o1" : basis === "magneet" ? "magneetdoos" : "o2");
      });

      it("OD4, AR2: het bouwplan heeft de kast, of niet; SPI1: de plaat van het deksel", () => {
        const r = berekenTemplate(o);
        const plan = templateInfo("modulair").bouwplan(r, r.bekleding);
        expect(plan.delen.some((d) => d.id === "kast")).toBe(regel.kast);
        expect(plan.delen.some((d) => d.id === "kast")).toBe(basis !== "bak");
        expect(r.blokken.some((b) => b.groep === "kast")).toBe(regel.kast);
        const m = o.modulair!;
        expect(basisSpiegelPlaat(r, m)?.code).toBe(dekselPlaat(m));
        expect(basisSpiegelPlaat(r, m)?.code).toBe(basis === "bak" ? undefined : "K3");
        // KT1: het scharnier van de klepstop bestaat in het resultaat
        if (regel.klepstop) expect(r.scharnieren?.some((s) => s.id === regel.klepstop!.id)).toBe(true);
      });

      it("MR15: de schakelaar Deksel alleen bij een basis met het deksel als keuze", () => {
        expect(reden(o, { soort: "deksel", aan: true }, "")).toBe(regel.deksel === "keuze" ? "toegestaan" : "weiger.deksel.reden");
        expect(reden(o, { soort: "deksel", aan: true }, "")).toBe(basis === "bak" ? "toegestaan" : "weiger.deksel.reden");
      });

      it("KT1: de klepstop van de basis alleen met een regel in de tabel; KT4: ten hoogste de vrije hoek", () => {
        expect(klepstopKeuzes(o, "") !== undefined).toBe(regel.klepstop !== null);
        expect(klepstopKeuzes(o, "") !== undefined).toBe(basis !== "bak");
        const uit = reden(o, { soort: "klepstop", klepstop: { hoek: 90 } }, "");
        expect(uit).toBe(basis === "bak" ? "weiger.klepstopKlep.reden" : "toegestaan");
      });

      it("KT4, V318: het kader klepstopHoek toetst de vrije hoek uit de tabel (kaders.ts)", () => {
        // de oude code: BASIS_KLEP[basis] (scharnier en magneet: 105°; bak: geen kader). 120° > 105°
        const hoog: Ontwerp = { ...o, modulair: { ...o.modulair!, klepstop: { hoek: 120 } } };
        const kader = kaderFouten(hoog).find((k) => k.code === "klepstopHoek");
        expect(kader?.waarden.max).toBe(regel.klepstop?.vrij);
        expect(kader?.waarden.max).toBe(basis === "bak" ? undefined : 105);
        // op de vrije hoek zelf: geen kader
        const vrij: Ontwerp = { ...o, modulair: { ...o.modulair!, klepstop: { hoek: 105 } } };
        expect(kaderFouten(vrij).some((k) => k.code === "klepstopHoek")).toBe(false);
      });

      it("SPI1: de acrylspiegel van het deksel alleen als er iets boven de doos ligt", () => {
        expect(acrylspiegelKeuzes(o, "") !== null).toBe(ietsBoven(o.modulair!));
        expect(acrylspiegelKeuzes(o, "") !== null).toBe(basis !== "bak");
      });

      it("het bestand leest en schrijft de basis", () => {
        const terug = leesOntwerp(schrijfOntwerp(o));
        expect(terug.ok && terug.ontwerp.modulair?.basis).toBe(basis);
      });
    });
  }

  it("MR15: de basis bak met deksel: het deksel F ligt boven de doos; de wissel naar een basis met een kast laat het veld los", () => {
    const o = met(voorbeeld("leeg"), { soort: "deksel", aan: true }, "");
    expect(o.modulair?.deksel).toBe(true);
    expect(acrylspiegelKeuzes(o, "")).not.toBeNull();
    expect(basisSpiegelPlaat(berekenTemplate(o), o.modulair!)?.code).toBe("F");
    for (const basis of BASISSEN) {
      const n = met(o, { soort: "basis", basis }, "").modulair!;
      expect(n.basis).toBe(basis);
      expect("deksel" in n).toBe(BASIS[basis].deksel === "keuze");
      expect("deksel" in n).toBe(basis === "bak");
    }
  });

  it("LC1 (b), MG19: een lade naar achter weigert de basis met een rug, met de code uit de tabel", () => {
    const o = met(met(voorbeeld("leeg"), { soort: "niveau" }, "0.0.0"), { soort: "lade", kant: "achter" }, "0.0.0");
    const oud: Record<string, string | undefined> = { bak: undefined, scharnier: "weiger.ladeKast.reden", magneet: "weiger.ladeMagneetRug.reden" };
    for (const basis of BASISSEN) {
      const rug = BASIS[basis].rug;
      expect(basisWeigering(o, basis)?.reden).toBe(rug ? `weiger.lade${rug}.reden` : undefined);
      expect(basisWeigering(o, basis)?.reden).toBe(oud[basis]);
    }
  });

  it("DT1, MG19: een deurtje naar achter weigert de basis met een rug, met de code uit de tabel", () => {
    const o = met(met(voorbeeld("leeg"), { soort: "niveau" }, "0.0.0"), { soort: "deur", kant: "achter" }, "0.0.0");
    const oud: Record<string, string | undefined> = { bak: undefined, scharnier: "weiger.deurKast.reden", magneet: "weiger.deurMagneetRug.reden" };
    for (const basis of BASISSEN) expect(basisWeigering(o, basis)?.reden).toBe(oud[basis]);
  });

  it("MU40: de keuzes van de basis zijn de basissen van de tabel, in haar volgorde", () => {
    // (stap D, V574: ook de basissen met meer rompen hebben een chip; de drie van vóór 0.9.6 staan vooraan)
    expect(basisKeuzes(voorbeeld("leeg")).map((k) => k.waarde)).toEqual([...BASISSEN]);
    expect(basisKeuzes(voorbeeld("leeg")).map((k) => k.waarde).slice(0, OUD.length)).toEqual(OUD);
    expect(basisKeuzes(voorbeeld("leeg")).map((k) => k.waarde).filter((b) => BASIS[b].rompen === "een")).toEqual(OUD);
    expect(basisKeuzes(voorbeeld("schrijfdoos")).filter((k) => k.aan).map((k) => k.waarde)).toEqual(["scharnier"]);
  });

  it("het bestand weigert een basis die niet in de tabel staat (de nieuwe basissen komen later)", () => {
    const tekst = schrijfOntwerp(voorbeeld("leeg"));
    expect(tekst).toContain('"basis": "bak"');
    // TO1 (stap C): de toren staat nu in de tabel en wordt gelezen
    // (de toren vraagt zijn eigen invoer, H17.2: Ab, Db, n; de naam van de basis zelf is geen fout meer)
    const toren = leesOntwerp(tekst.replace('"basis": "bak"', '"basis": "toren"'));
    expect(toren.ok ? [] : toren.fouten.filter((f) => f.pad.startsWith("modulair"))).toEqual([]);
    expect(toren.ok ? [] : toren.fouten.every((f) => f.code === "ontbreekt" && f.pad.startsWith("parameters."))).toBe(true);
    // LO1 (stap C): ook de ladetoren staat nu in de tabel en wordt gelezen (Li, Wi en Hi van de bak zijn haar invoer)
    expect(leesOntwerp(tekst.replace('"basis": "bak"', '"basis": "ladetoren"')).ok).toBe(true);
    // ZN1 (stap C): ook de zwenkniveaus staan nu in de tabel en worden gelezen (Li, Wi en Hi van de doos zijn hun invoer)
    expect(leesOntwerp(tekst.replace('"basis": "bak"', '"basis": "zwenk"')).ok).toBe(true);
    for (const b of ["kast", "zwenkniveaus"]) expect(leesOntwerp(tekst.replace('"basis": "bak"', `"basis": "${b}"`)).ok).toBe(false);
  });
});

describe("RP2: geen stille terugval op de basis in src/boxbuilder", () => {
  const TABEL = join("src", "boxbuilder", "kern", "modulair", "basis.ts");
  const bestanden = (map: string): string[] =>
    readdirSync(map).flatMap((naam) => {
      const pad = join(map, naam);
      return statSync(pad).isDirectory() ? bestanden(pad) : /\.(ts|svelte)$/.test(naam) ? [pad] : [];
    });
  /** De verboden vormen: elke vergelijking van een basis met een naam, en elke lijst van basissen buiten de tabel. */
  const VERBODEN: [string, RegExp][] = [
    // m.basis === "bak", basis !== 'magneet', g.basis == `bak`
    ["basis vergeleken met een naam", /\bbasis\s*[!=]==?\s*["'`]/],
    // "magneet" === m.basis
    ["een naam vergeleken met de basis", /["'`]\s*[!=]==?\s*[\w.?!()[\]]*\bbasis\b/],
    // switch (m.basis): een default of een vergeten case is een stille keuze
    ["switch op de basis", /switch\s*\([^)]*\bbasis\s*\)/],
    // ["scharnier", "magneet"].includes(m.basis)
    ["includes op de basis", /includes\(\s*[\w.?!()[\]]*\bbasis\s*\)/],
    // een eigen tabel of lijst van basissen: ["bak", "scharnier", …], "bak" | "scharnier" (het type staat in boom.ts)
    ["een eigen lijst van basissen", /["']bak["']\s*[,|]\s*["']scharnier["']/],
    // de oude deel-tabel
    ["BASIS_KLEP", /\bBASIS_KLEP\b/],
    // een eigen tabel per basis buiten basis.ts (zoals BASIS_KLEP was): een Partial of een terugval is een stille keuze
    ["een eigen tabel per basis", /Record<\s*(Basis\b|Modulair\["basis"\])/],
    // X[m.basis] ?? …, X[m.basis] || …: een terugval voor een basis die ontbreekt
    ["een terugval na de basis", /\bbasis\s*\]\s*(\?\?|\|\|)/],
  ];
  const TYPE = join("src", "boxbuilder", "kern", "modulair", "boom.ts");

  it("de bewaking herkent de oude vormen (de regels uit de code van vóór RP2)", () => {
    const oud = [
      'const basisTemplate = (m: Modulair): TemplateInfo => (m.basis === "bak" ? O1 : m.basis === "magneet" ? MAGNEETDOOS : O2);',
      'const code = m.basis === "bak" ? (m.deksel ? "F" : undefined) : "K3";',
      'ruimteMaten(m.ruimte, bak.netto, Hi - P, t, P, pasregels(o), [], 1, m.basis !== "bak" || !!m.deksel, 0, frontBoven);',
      '{#if basis === "bak"}',
      'staat.ontwerp.modulair?.basis === "magneet"',
      'if ("magneet" === m.basis) return;',
      "switch (m.basis) {",
      '["scharnier", "magneet"].includes(md.basis)',
      'return (["bak", "scharnier", "magneet"] as const).map((b) => b);',
      "const bk = BASIS_KLEP[mb.basis];",
      'const KLEP: Partial<Record<Basis, number>> = { scharnier: 105 };',
      'const X: Record<Modulair["basis"], number> = { bak: 0, scharnier: 1, magneet: 1 };',
      "const vrij = HOEK[m.basis] ?? 105;",
    ];
    for (const regel of oud) expect(VERBODEN.some(([, re]) => re.test(regel)), regel).toBe(true);
    // wat mag: de tabel lezen, een andere "basis" (een paneel, een getal) vergelijken met iets dat geen naam is
    for (const regel of ["if (basis === undefined) return;", "if (basis === c.alle) standPer.set(klaar, T);", "const voor = BASIS[m.basis].voorklep ? a : b;", 'if (BASIS[m.basis].deksel !== "keuze") return;']) {
      expect(VERBODEN.some(([, re]) => re.test(regel)), regel).toBe(false);
    }
  });

  it("geen bestand buiten de tabel vergelijkt de basis met een naam", () => {
    const alle = bestanden(join("src", "boxbuilder"));
    expect(alle.length).toBeGreaterThan(100);
    expect(alle).toContain(TABEL);
    const fout: string[] = [];
    for (const pad of alle) {
      if (pad === TABEL) continue;
      readFileSync(pad, "utf8")
        .split(/\r?\n/)
        .forEach((regel, i) => {
          for (const [naam, re] of VERBODEN) {
            // het type Modulair["basis"] zelf staat in boom.ts (de enige plaats met de namen naast elkaar)
            if (pad === TYPE && naam === "een eigen lijst van basissen" && /^\s*basis: "bak" \| "scharnier" \| "magneet" \| "toren" \| "ladetoren" \| "zwenk";$/.test(regel)) continue;
            if (re.test(regel)) fout.push(`${pad}:${i + 1} (${naam}): ${regel.trim().slice(0, 120)}`);
          }
        });
    }
    expect(fout).toEqual([]);
  });

  it("de plaatsen van vóór RP2 lezen nu de tabel", () => {
    const leest = (pad: string) => /from "(\.\.?\/)+(kern\/modulair\/|modulair\/)?basis"/.test(readFileSync(join("src", "boxbuilder", pad), "utf8"));
    for (const pad of ["kern/modulair/bouw.ts", "kern/modulair/cellen.ts", "kern/modulair/kaders.ts", "kern/modulair/bediening.ts", "kern/modulair/gereedschap.ts", "kern/modulair/voorwerp-maat.ts", "kern/modulair/module/acrylspiegel.ts", "kern/bestand.ts", "ui/Sluitingpaneel.svelte", "ui/studio/Modulairpaneel.svelte", "ui/studio/Studio.svelte"]) {
      expect(leest(pad), pad).toBe(true);
    }
  });
});
