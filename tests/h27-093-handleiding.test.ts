// H27.25 (bouwplan 0.9, ronde 0.9.2, versie 0.9.3, stap E): de handleiding van klepstop, valse bodem, schuifdeksel,
// valklep, deurtje in een schot en losse wand (W16). De beeldcontroles van alle nieuwe ontwerpen staan in de matrix
// (MT53, stap F); hier de regels zelf.
import { describe, expect, it } from "vitest";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { handleidingStappen, stapBlokken, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { nieuweOntwerpen } from "./helpers/ontwerpen-093";
import { matrix093DekDeurWand } from "./helpers/composities";

const ontwerp = (naam: string): Ontwerp => nieuweOntwerpen().find(([n]) => n === naam)![1];
const beeldmodel = (naam: string) => {
  const o = ontwerp(naam);
  return maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
};
const zinnen = (m: ReturnType<typeof beeldmodel>) => m.stappen.flatMap((s) => s.beelden.map((b) => b.zin.sleutel));

describe("27.25 KT1 (V343, V320): het lint van de klepstop in de handleiding", () => {
  it("eerst op de deksteun, onder zijn papier (V353: met de naam van het beeld, ST1); de klep komt in de cel; dan het lint op de klep en de onderzijde", () => {
    const m = beeldmodel("klepstop");
    const notities = (id: string) => (m.stappen.find((s) => s.id === id)?.nodig.notities ?? []).filter((z) => z.sleutel.startsWith("klepstop."));
    expect(notities("steunen.bak.1.buiten:steunen.bak.1").map((z) => [z.sleutel, z.waarden])).toEqual([
      ["klepstop.lintZijkantEerst", { n: "1", maat: "8 × 109", l: "20", deel: "ST1", h: "30" }],
      ["klepstop.lintLos", {}],
    ]);
    expect(notities("klep.binnen:klep.onderzijde").map((z) => [z.sleutel, z.waarden])).toEqual([["klepstop.doosOpScharnier", {}], ["klepstop.lintKlepLos", { l: "20", a: "30" }]]);
    // V320: deksteun bekleden → klep in de cel → onderzijde van de klep (als laatste)
    const nr = (id: string) => m.stappen.findIndex((s) => s.id === id);
    expect(nr("steunen.bak.1.buiten:steunen.bak.1")).toBeGreaterThanOrEqual(0);
    expect(nr("steunen.bak.1.buiten:steunen.bak.1")).toBeLessThan(nr("samen.klepPlaatsen.klep"));
    expect(nr("samen.klepPlaatsen.klep")).toBeLessThan(nr("klep.binnen:klep.onderzijde"));
  });
  it("V347, V348: in de stap van de onderzijde staat de doos erbij (BC30), op haar achterkant; de klep ligt open, onderzijde boven", () => {
    const m = beeldmodel("klepstop");
    const s = m.stappen.find((x) => x.id === "klep.binnen:klep.onderzijde")!;
    // (niet omdraaien: de klep ligt al open)
    expect(s.beelden.map((b) => b.soort)).not.toContain("omdraaien");
    for (const b of s.beelden) {
      expect(b.delen.some((d) => d.blok.id === "ST1a")).toBe(true);
      const blok = (id: string) => b.delen.find((d) => d.blok.id === id)!.blok;
      const dikte = (id: string) => [0, 1, 2].map((i) => blok(id).max[i]! - blok(id).min[i]!);
      // de klep ligt plat (haar dikte omhoog); de bodem A staat rechtop (de doos ligt op haar achterkant)
      expect(Math.min(...dikte("KL1a"))).toBeCloseTo(dikte("KL1a")[1]!, 6);
      expect(dikte("A")[1]).toBeGreaterThan(30);
    }
  });
});

describe("27.25 LW2, LI2 (V341): de losse wand ligt in haar eigen stappen plat; het lusje onder het papier van de tegenzijde", () => {
  const o = ontwerp("losse wand");
  const r = berekenTemplate(o);
  const stappen = handleidingStappen(o, r);
  it("LI2: het lusje zit op de tegenzijde (achter), de eerste zijde is voor", () => {
    const zijde = (id: string) => r.bekleding.find((v) => v.id === id)!.blokken[0]!.alleen![0];
    expect([zijde("losseWand.zijde"), zijde("losseWand.tegenzijde")]).toEqual(["voor", "achter"]);
    const wand = r.blokken.find((b) => b.id === "TW1a")!;
    const lusje = r.blokken.find((b) => b.id === "lusjeLint.TW1a.onder")!;
    expect(lusje.max[2]).toBeLessThanOrEqual(wand.min[2] + 1e-9);
  });
  it("LW2: plat (de dikte omhoog); in de stap van het lusje ligt het lint boven op de wand", () => {
    const stap = stappen.find((s) => s.id === "losseWand.lipje")!;
    const b = stapBlokken(r, stap);
    const wand = b.find((x) => x.id === "TW1a")!;
    expect(wand.max[1] - wand.min[1]).toBeCloseTo(2, 6);
    const lusje = b.find((x) => x.id === "lusjeLint.TW1a.onder")!;
    expect(lusje.min[1]).toBeGreaterThanOrEqual(wand.max[1] - 1e-6);
  });
  it("V341, V342: de koppen van de wand (eerste en tweede zijde, lusje) en de fasen", () => {
    const kop = (id: string) => stappen.find((s) => s.id === id)?.kop.sleutel;
    expect([kop("losseWand.buiten:losseWand.zijde"), kop("losseWand.lipje"), kop("losseWand.binnen:losseWand.tegenzijde")]).toEqual(["hkop.wandZijde", "hkop.lusjeLint", "hkop.wandTegenzijde"]);
    const ids = stappen.map((s) => s.id);
    expect(ids.indexOf("losseWand.lipje")).toBeLessThan(ids.indexOf("losseWand.binnen:losseWand.tegenzijde"));
  });
});

describe("27.25 LI2, VZ3, LW3 (V336, V342): de zinnen van lusje, valse bodem en losse wand", () => {
  it("de valse bodem: leggen en klaar; het lusje van lint met 10 gelijmd en 10 vrij", () => {
    const m = beeldmodel("vals");
    const z = zinnen(m);
    expect(z).toContain("beeld.valsLeg");
    expect(z).toContain("beeld.valsLigt");
    const lint = m.stappen.flatMap((s) => s.beelden).find((b) => b.zin.sleutel === "beeld.lusjeLintLijm")!;
    expect(lint.zin.waarden).toEqual({ l: "10", v: "10" });
  });
  it("de losse wand: in de sleuven zakken en staan", () => {
    const z = zinnen(beeldmodel("losse wand"));
    expect(z).toContain("beeld.losseWandZak");
    expect(z).toContain("beeld.losseWandStaat");
  });
});

describe("27.26 V345, V346 (stap F, voorlopig): uit de matrix van dek, deur en wand", () => {
  const ontwerpVan = (id: string) => matrix093DekDeurWand().find((c) => c.id === id)!.maak();
  it("V345: het stuk van het SG-schot boven de opening hoort bij de gastheer van zijn schot (geen kring, N45)", () => {
    const o = ontwerpVan("modulair-ddw-005@standaard");
    const r = berekenTemplate(o);
    expect(volgordeFouten(o, r)).toEqual([]);
    expect(handleidingStappen(o, r).filter((s) => s.id.startsWith("samen.schottenPlaatsen.bak")).length).toBe(1);
  });
  it("V346: de knop op een deurtje in een schot (90° open) meet langs de gedraaide plaat", () => {
    const o = ontwerpVan("modulair-ddw-006@klein");
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.knop")!;
    expect(b.maten.map((x) => x.waarde)).toEqual([15, 29.8]);
    // de knop hangt boven zijn gat, aan de buitenkant van het deurtje (de as van het prisma, gedraaid naar z)
    const knop = b.delen.find((d) => d.blok.id.startsWith("knop."))!.blok;
    const plaat = b.delen.find((d) => d.rol === "gastheer")!.blok;
    expect(knop.max[2] < plaat.min[2] || knop.min[2] > plaat.max[2]).toBe(true);
    // V352 (blinde lezer, stap G): het vlak onder de knop is het doel; het schot ervoor wordt laag afgesneden (KH5a)
    expect(b.doel?.map((d) => d.blok)).toEqual([plaat.id]);
    expect(b.inBak).toBe(true);
  });
});

describe("27.25 (stap F): elk nieuw kartondeel heeft een naam in nl en en (geen 'deel.VB1' in de PDF)", () => {
  it("VB, SH, GE, TW, GW en SG", async () => {
    const { deelNaamVan } = await import("../src/boxbuilder/teken/handleiding");
    const { teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const zonder = new Set<string>();
    const codes = new Set<string>();
    for (const taal of ["nl", "en"] as const) {
      const tk = teksten(taal);
      for (const [naam, o] of nieuweOntwerpen()) {
        for (const p of berekenTemplate(o).karton) {
          codes.add(p.code.replace(/\d+$/, ""));
          if (deelNaamVan(tk, "modulair", p.code).startsWith("deel.")) zonder.add(`${taal} ${naam} ${p.code}`);
        }
      }
    }
    expect([...zonder]).toEqual([]);
    for (const c of ["VB", "SH", "GE", "TW", "GW", "SG"]) expect(codes, c).toContain(c);
  });
});

describe("27.25 (stap H, paginacontrole): elk nieuw papiervlak heeft een naam in nl en en (geen 'valseBodem.boven' in de PDF)", () => {
  it("valse bodem, schuifdeksel en losse wand; ook een tweede exemplaar", async () => {
    const { laagNaam, teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const zonder = new Set<string>();
    const ids = new Set<string>();
    for (const taal of ["nl", "en"] as const) {
      const tk = teksten(taal);
      for (const [naam, o] of nieuweOntwerpen()) {
        for (const v of berekenTemplate(o).bekleding) {
          ids.add(v.id);
          const tekst = laagNaam(tk, v.id);
          if (tekst === v.id || /^[a-z]+[A-Z]?[a-z]*\.|\w\.\w/.test(tekst)) zonder.add(`${taal} ${naam} ${v.id}: ${tekst}`);
        }
      }
      expect(laagNaam(tk, "valseBodem2.boven"), taal).toMatch(/ 2$/);
    }
    expect([...zonder]).toEqual([]);
    for (const id of ["valseBodem.boven", "schuifdeksel.geleiders", "losseWand.tegenzijde"]) expect(ids, id).toContain(id);
  });
});

describe("27.25 LI2 (stap H, paginacontrole): het lusje van lint heet in het beeld 'lusje', zoals in de zin", () => {
  it("de valse bodem: het eerste beeld na het lijmen noemt het deel 'lusje', niet 'lipje'", () => {
    const o = ontwerp("vals");
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const namen = m.stappen.flatMap((s) => s.beelden.flatMap((b) => b.namen ?? []));
    expect(namen.some((n) => n.rol === "lusje" && n.blokken.every((id) => id.startsWith("lusjeLint.")))).toBe(true);
    expect(namen.some((n) => n.rol === "lipje" && n.blokken.some((id) => id.startsWith("lusjeLint.")))).toBe(false);
  });
});

describe("BC22 (stap H, paginacontrole): de zinnen van de klepstop hebben ten hoogste 15 woorden", () => {
  it("nl en en", async () => {
    const nl = (await import("../src/i18n/nl.json")).default as Record<string, string>;
    const en = (await import("../src/i18n/en.json")).default as Record<string, string>;
    for (const j of [nl, en])
      for (const [k, v] of Object.entries(j).filter(([k]) => k.startsWith("klepstop.")))
        for (const zin of v.split(/(?<=\.)\s+/)) expect(zin.split(/\s+/).filter((w) => w && w !== "×").length, `${k}: ${zin}`).toBeLessThanOrEqual(15);
  });
});

describe("27.26 V354 (stap G, blinde lezer): de lijm voor de geleiders van een schuifdeksel, van binnen gezien", () => {
  it("de lijm ligt op de binnenkant van de wand; het beeld kijkt op dat vlak (de camera aan de kant van de cel)", () => {
    const o = matrix093DekDeurWand().find((c) => c.id === "modulair-ddw-003@klein")!.maak();
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const b = m.stappen.find((s) => s.id === "samen.geleidersPlaatsen.schuifdeksel")!.beelden[0]!;
    expect(b.zin.sleutel).toBe("beeld.lijmOp");
    expect(b.doel).toEqual([{ blok: "B1", index: 4 }]);
    // B1 is de achterwand (z −62 … −60): zijn binnenkant kijkt naar voren; het beeld kijkt op dat vlak (de camera
    // kiest dan een camera van voren: docs/0.9.3/blinde-lezer.md)
    expect((b as { kijkOp?: number[] }).kijkOp).toEqual([0, 0, 1]);
  });
});

describe("27.26 V349, V350 (stap G, voorlopig): de klepstop van de basis en de volgorde van de linten", () => {
  const ontwerpVan = (id: string) => matrix093DekDeurWand().find((c) => c.id === id)!.maak();
  const o = ontwerpVan("modulair-ddw-003@klein");
  const r = berekenTemplate(o);
  const m = maakBeeldmodel(o, r, { camera: false }).model;
  const notities = (id: string) => (m.stappen.find((s) => s.id === id)?.nodig.notities ?? []).filter((z) => z.sleutel.startsWith("klepstop.")).map((z) => [z.sleutel, z.waarden]);
  it("V349: het deksel K3 van de basis scharnier: 2 linten van de onderkant van K3 naar de binnenkant van de zijwanden", () => {
    const ks = r.modulair!.klepstop!;
    expect(ks.scharnier).toBe("K3");
    const A = r.blokken.find((b) => b.id === "A")!;
    const K3 = r.blokken.find((b) => b.id === "K3")!;
    expect(ks.punten!.map((p) => p.zijkant[0])).toEqual([A.min[0], A.max[0]]);
    for (const p of ks.punten!) {
      expect(p.klep[1]).toBe(K3.min[1]);
      expect(p.zijkant[1]).toBeCloseTo(K3.min[1] - ks.b, 6);
      expect(p.klep[2]).toBeCloseTo(p.zijkant[2], 6);
    }
  });
  it("V349: in de handleiding: het eind op de wand vóór binnen bekleden; het losse eind op het deksel als de bak in de kast staat", () => {
    expect(notities("bak.binnen:bak.binnen")).toContainEqual(["klepstop.lintZijkantEerst", { n: "1", maat: "8 × 107", l: "20", deel: "C2", h: "29,5" }]);
    expect(notities("samen.bakOpKast")).toEqual([["klepstop.lintDeksel", { l: "20", a: "30" }]]);
  });
  it("V350: het eind op een schot dat vóór het deurtje bekleed wordt, gaat eerst vast; de buitenkant krijgt geen regel; 'los' één keer", () => {
    expect(notities("schotten.bak.buiten:schotten")).toEqual([["klepstop.lintZijkantEerst", { n: "1", maat: "8 × 107", l: "20", deel: "SK2", h: "40" }], ["klepstop.lintLos", {}]]);
    expect(notities("bak.buiten:bak.buiten")).toEqual([]);
    expect(notities("bak.binnen:bak.binnen").filter(([s]) => s === "klepstop.lintLos").length).toBe(1);
    expect(notities("deurtje.binnen:deurtje.binnen")).toEqual([["klepstop.lintKlepLos", { l: "20", a: "30" }]]);
  });
});

describe("27.26 V355 (stap H, voorlopig): het snijden van een uitsparing tot het eind van de wand", () => {
  it("ddw-003@klein: zin 'linksboven', geen maat 'links' (0), de maten l en b", () => {
    const o = matrix093DekDeurWand().find((c) => c.id === "modulair-ddw-003@klein")!.maak();
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.soort === "snijden" && x.noemt?.includes("WU1"))!;
    expect(b.zin.sleutel).toBe("beeld.uitsparingLinksboven");
    expect(b.maten.map((x) => [x.naam, x.waarde])).toEqual([["l", 58.8], ["b", 9]]);
  });
});
