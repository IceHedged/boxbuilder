// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap C1, mechanisme T6: namen van delen en vellen.
// - PH-095-21: geen intern id ("steunen.bak.1.1") in de titel van een vel (TS4; V727).
// - O-096-33, PH-092-8, PH-8 (TS3b; V726): de zin en het beeld noemen een plaat gelijk.
// - PH-092-13 (LT5, V321; V725): een lusje, lus en lipje zijn linnen, geen plaatje karton.
import { describe, expect, it } from "vitest";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { handleidingDelen, laagNaam, teksten } from "../src/boxbuilder/pdf/handleiding";
import { pasGrootte } from "../src/boxbuilder/teken/aftekentekening";
import { breedtePt } from "../src/gedeeld/lettertype/maten";
import { zonderHerzien } from "./helpers/zonder-herzien";
import { nieuweOntwerpen095 } from "./helpers/ontwerpen-095";

const model = (o: Ontwerp): Beeldmodel => maakBeeldmodel(o, berekenTemplate(o)).model;
const beelden = (m: Beeldmodel) => m.stappen.flatMap((s) => s.beelden);
const doosje = model(nieuwOntwerpVan("magneetdoos", "nl"));
const naaidoos = model(voorbeeld("naaidoos", "nl"));
const materiaal = model(voorbeeld("materiaal", "nl"));

describe("PH-095-21 (TS4, V727): de naam van steunen en richels op een tussenbodem", () => {
  it("elke gastheer heeft een naam in nl en en", () => {
    for (const taal of ["nl", "en"] as const) for (const soort of ["steunen", "richels"]) for (const gast of ["bak", "losseBak", "losseBak2"]) {
      const naam = laagNaam(teksten(taal), `${soort}.${gast}.1.2`);
      expect(naam, naam).not.toMatch(/\.|#|\{/);
      // dezelfde naam als het onderdeel in de stappen
      expect(naam).toBe(teksten(taal).t(`onderdeel.${soort}.${gast}.1.2`));
    }
    expect(laagNaam(teksten("nl"), "steunen.bak.1.1")).toBe("Steunen in vak 1, op de tussenbodem boven niveau 1");
  });
  it("een lange titel staat kleiner: binnen de kantlijn op het snijvel, en vrij van de printinstructie op een tegel", () => {
    const o = structuredClone(nieuweOntwerpen095().find(([n]) => n === "lade in een bak niveau 2")![1]);
    const { paginas } = handleidingDelen(o, berekenTemplate(o), "en", { aftekening: true, print: true, handleiding: false });
    const lang = paginas.filter((p) => p.titel.includes("Supports in the loose tray") && p.titel.includes("ST3a"));
    const teksten_ = (svg: string) => [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"([^>]*)>([^<]*)</g)].map((m) => {
      const g = Number(/font-size="([\d.]+)"/.exec(m[3]!)![1]);
      const w = breedtePt(m[4]!, m[3]!.includes("bold") ? "Libron-Bold" : "Libron", g);
      return { x: m[3]!.includes('"end"') ? Number(m[1]) - w : Number(m[1]), y: m[2], w, g, t: m[4]! };
    });
    const vel = teksten_(lang.find((p) => p.deel === "papier")!.maak()).find((t) => t.y === "12")!;
    expect(vel.g).toBeLessThan(4);
    expect(vel.x + vel.w).toBeLessThanOrEqual(287.01);
    const tegels = lang.filter((p) => p.formaat);
    expect(tegels.length).toBeGreaterThan(0);
    for (const p of tegels) {
      const t = teksten_(p.maak());
      const kop = t.find((x) => x.t.includes("Supports in the loose tray"))!;
      const instructie = t.find((x) => x.t === teksten("en").t("print.instructie"))!;
      expect(kop.y).toBe(instructie.y);
      expect(kop.x + kop.w + 1.9).toBeLessThan(instructie.x);
      expect(kop.g).toBeGreaterThan(1.7);
    }
    // een korte titel houdt zijn grootte
    expect([pasGrootte("Grijsbord – vel 1 van 4", 4, 277), pasGrootte("Grijsbord – vel 1 van 4", 3, 140)]).toEqual([4, 3]);
  });
});

describe("O-096-33 (TS3b, V726): zin en beeld noemen een plaat gelijk", () => {
  it("twee gelijke wanden: het beeld toont B1 en B2, zoals de zin", () => {
    const b = beelden(doosje).find((x) => x.zin.sleutel === "beeld.wandenTegenRand")!;
    expect(b.zin.waarden!.actie).toBe("B1 en B2");
    expect(b.delen.flatMap((d) => (d.rol === "actie" && d.code ? [d.code] : [])).sort()).toEqual(["B1", "B2"]);
  });
  it("één schot: de zin noemt SK, niet SK1", () => {
    const b = beelden(naaidoos).find((x) => x.zin.sleutel === "beeld.plaatOpVel" && JSON.stringify(x.zin.waarden).includes("SK"))!;
    expect(b.zin.waarden!.actie).toBe("SK");
    expect(b.delen.some((d) => d.code === "SK")).toBe(true);
  });
  it("in elke bouwstap staat elke plaat van de zin met dezelfde code in het beeld", () => {
    for (const m of [doosje, naaidoos, materiaal]) for (const b of beelden(m).filter((x) => /^beeld\.wand(en)?Tegen/.test(x.zin.sleutel))) {
      const codes = new Set(b.delen.map((d) => d.code));
      for (const c of String(b.zin.waarden!.actie).match(/[A-Z]+\d*[a-z]?\b/g) ?? []) expect(codes, `${b.id} ${c}`).toContain(c);
    }
  });
  it("een template buiten de lijst HERZIEN houdt zijn beelden; o1 staat er sinds stap C2 in en noemt B1 en B2", () => {
    const codes = () => {
      const b = beelden(model(nieuwOntwerpVan("o1", "nl"))).find((x) => x.zin.sleutel === "beeld.wandenTegenRand")!;
      return new Set(b.delen.filter((d) => d.rol === "actie" && d.code).map((d) => d.code));
    };
    expect(zonderHerzien("o1", codes)).toEqual(new Set(["B"]));
    expect(codes()).toEqual(new Set(["B1", "B2"]));
  });
});

describe("PH-092-13 (LT5, V321, V725): band is linnen", () => {
  it("het lusje is op elk zijvlak linnen, in elk beeld", () => {
    const lusjes = beelden(materiaal).flatMap((b) => b.delen.filter((d) => d.blok.groep === "band"));
    expect(lusjes.length).toBeGreaterThan(0);
    for (const d of lusjes) {
      expect(d.bekleed).toHaveLength(6);
      expect(d.bekleed!.every((x) => x.materiaal.soort === "linnen")).toBe(true);
    }
  });
});
