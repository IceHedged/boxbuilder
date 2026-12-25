// H27, 27.31 TO2 en 27.32 V573 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): herstel na het nakijken van het
// herstel van stap C. Een willekeurige lus over ketens van gereedschappen op de toren (3340 ontwerpen, elk door de
// invarianten) vond twee ketens die het gereedschap aanvaardde terwijl INV5 (KB5) rood was: een knop op een
// schuifdeksel van een torenbak en een deurtje met het scharnier boven onder een bak van de andere helft. Elk getal
// hier komt uit de echte kern (KB5); de rode proef bouwt het ontwerp "uit een bestand", buiten het gereedschap om.
import { describe, expect, it } from "vitest";
import { kb5Van } from "../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { legeRuimte, type Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { TOREN_ANDERE_HELFT, torenFouten } from "../src/boxbuilder/kern/modulair/toren";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp, Parameter } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;
const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const doe = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isW(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const nee = (o: Ontwerp, g: Gereedschap, pad: string): Weigering => {
  const x = pasToe(o, g, pad);
  if (!isW(x)) throw new Error("geen weigering");
  return x;
};
const par = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });
/** BT-e als toren (deksel, hb 62) met andere invoer van H17.2 (n, dak of deksel, de helft per laag, de scharnierhoek). */
const bte = (extra: Record<string, number> = {}): Ontwerp => {
  const o = voorbeeldRomp("torenDeksel");
  return { ...o, parameters: { ...o.parameters, ...Object.fromEntries(Object.entries(extra).map(([k, w]) => [k, par(w)])) } };
};
/** Uit een bestand: de inhoud van één cel van een bak, buiten het gereedschap om (RP4: de rode proef). */
const uitBestand = (o: Ontwerp, bak: number, niveau: object): Ontwerp => {
  const ruimte = { ...legeRuimte(), inhoud: { "0.0": [niveau] } } as Ruimte;
  return bak === 1 ? { ...o, modulair: { ...o.modulair!, ruimte } } : { ...o, modulair: { ...o.modulair!, rompen: { ...(o.modulair!.rompen ?? {}), [`laag${bak}`]: { ruimte } } } };
};
const pad = (bak: number) => `${bak === 1 ? "" : `laag${bak}~`}0.0.0`;
const r3 = (x: number) => Math.round(x * 1000) / 1000;

describe("TO2 (c), V573: een knop op een schuifdeksel van een torenbak steekt in de bak, het dak of het deksel erboven", () => {
  it.each([
    ["BT-e, bak 1 (onder bak 2)", bte(), 1, "voor"],
    ["BT-e, bak 2 (de bovenste, onder het deksel)", bte(), 2, "achter"],
    ["BT-a, bak 5 (de bovenste, onder het dak)", voorbeeldRomp("toren"), 5, "links"],
  ] as const)("%s: geweigerd met `torenKnop`; een lipje en een duimuitsparing passen", (_naam, o, bak, kant) => {
    const schuif = doe(o, { soort: "dek", dek: { soort: "schuif", kant } }, pad(bak));
    const w = nee(schuif, { soort: "greep", greep: "knop" }, pad(bak));
    expect([w.reden, w.remedie, w.waarden]).toEqual(["weiger.torenKnop.reden", "weiger.torenKnop.remedie", { bak }]);
    // ook in één stap (het dek met de knop erop)
    expect(nee(o, { soort: "dek", dek: { soort: "schuif", kant, greep: "knop" } }, pad(bak)).reden).toBe("weiger.torenKnop.reden");
    for (const greep of ["lipje", "duim"]) expect(invarianten(berekenTemplate(doe(schuif, { soort: "greep", greep }, pad(bak))), ["INV5"]), greep).toEqual([]);
  });
  it("rood, uit een bestand: de knop zit in de dichte stand 2 in de bodem van bak 2, in het deksel en in het dak; gebouwd en gemeld", () => {
    const dek = (kant: string) => ({ dek: { soort: "schuif", kant, greep: "knop" } });
    for (const [o, bak, kant, in_] of [[bte(), 1, "voor", "L2A"], [bte(), 2, "achter", "KA"], [voorbeeldRomp("toren"), 5, "links", "DB2"]] as const) {
      const x = uitBestand(o, bak, dek(kant));
      expect(torenFouten(x).map((f) => [f.code, f.pad])).toEqual([["torenKnop", pad(bak)]]);
      const r = berekenTemplate(x);
      expect(r.meldingen).toEqual([{ code: "toren-torenKnop", waarden: { bak } }]);
      const b = (kb5Van(r) ?? []).find((y) => y.deel === "dicht" && [y.a, y.b].includes(in_) && [y.a, y.b].includes(`laag${bak}~knop.SH1a`))!;
      expect([b.deel, r3(b.diep)], in_).toEqual(["dicht", 2]);
    }
  });
});

describe("TO2 (c), V573: een deurtje met het scharnier boven draait omhoog tegen de bak erboven in de andere helft", () => {
  const VIER = bte({ n: 4 });
  it("de wand aan de kant van de andere helft: helft A links, helft B achter", () => {
    expect(TOREN_ANDERE_HELFT).toEqual({ A: "links", B: "achter" });
  });
  it("BT-e: bak 1 (helft A), links, scharnier boven: geweigerd met `torenDeurBoven`; voor mag, en links met een ander scharnier ook", () => {
    const w = nee(bte(), { soort: "deur", kant: "links", scharnier: "boven" }, "0.0.0");
    expect([w.reden, w.remedie, w.waarden]).toEqual(["weiger.torenDeurBoven.reden", "weiger.torenDeurBoven.remedie", { bak: 1, kant: "links" }]);
    for (const g of [{ kant: "voor", scharnier: "boven" }, { kant: "links", scharnier: "onder" }, { kant: "links", scharnier: "links" }] as const) {
      expect(invarianten(berekenTemplate(doe(bte(), { soort: "deur", ...g }, "0.0.0")), ["INV5"]), JSON.stringify(g)).toEqual([]);
    }
  });
  it("vier lagen: bak 2 (helft B) achter en bak 3 (helft A) links: geweigerd; de bovenste bak en de andere open wand mogen", () => {
    expect(nee(VIER, { soort: "deur", kant: "achter", scharnier: "boven" }, pad(2)).waarden).toEqual({ bak: 2, kant: "achter" });
    expect(nee(VIER, { soort: "deur", kant: "links", scharnier: "boven" }, pad(3)).reden).toBe("weiger.torenDeurBoven.reden");
    for (const [bak, kant] of [[4, "achter"], [2, "rechts"]] as const) expect(invarianten(berekenTemplate(doe(VIER, { soort: "deur", kant, scharnier: "boven" }, pad(bak))), ["INV5"]), `${bak} ${kant}`).toEqual([]);
  });
  it("staat de bak erboven in dezelfde helft, dan mag het (alle bakken in helft A); met de scharnierhoek voor geldt dezelfde wand", () => {
    const alleA = bte({ n: 3, helft2: 0 });
    expect(invarianten(berekenTemplate(doe(alleA, { soort: "deur", kant: "links", scharnier: "boven" }, "0.0.0")), ["INV5"])).toEqual([]);
    expect(nee(bte({ scharnierhoek: 1 }), { soort: "deur", kant: "links", scharnier: "boven" }, "0.0.0").reden).toBe("weiger.torenDeurBoven.reden");
  });
  it("rood, uit een bestand: het deurtje zit bij 94 % van zijn 110° 2 in de bodem van de bak erboven; gebouwd en gemeld", () => {
    for (const [o, bak, kant, in_] of [[bte(), 1, "links", "L2A"], [bte({ scharnierhoek: 1 }), 1, "links", "L2A"], [VIER, 2, "achter", "L3A"]] as const) {
      const x = uitBestand(o, bak, { deur: { kant, scharnier: "boven" } });
      expect(torenFouten(x).map((f) => [f.code, f.pad])).toEqual([["torenDeurBoven", pad(bak)]]);
      const r = berekenTemplate(x);
      expect(r.meldingen).toEqual([{ code: "toren-torenDeurBoven", waarden: { bak, kant } }]);
      const b = (kb5Van(r) ?? []).find((y) => [y.a, y.b].includes(in_) && [y.a, y.b].includes(`laag${bak}~DE1a`))!;
      expect([r3(b.diep), Math.round(b.bij * 100)], `${bak} ${kant}`).toEqual([2, 94]);
    }
  });
});

describe("V573: elke nieuwe weigering heeft een code, een reden en een remedie, en een melding (nl en en)", () => {
  it("de teksten", () => {
    for (const t of [NL, EN]) for (const k of ["weiger.torenKnop.reden", "weiger.torenKnop.remedie", "weiger.torenDeurBoven.reden", "weiger.torenDeurBoven.remedie", "melding.toren-torenKnop", "melding.toren-torenDeurBoven"]) expect(t[k]?.length ?? 0, k).toBeGreaterThan(5);
    expect([NL["weiger.torenKnop.reden"], NL["weiger.torenKnop.remedie"]]).toEqual(["De knop steekt in de bak, het dak of het deksel erboven.", "Kies een lipje of een duimuitsparing."]);
    expect([NL["weiger.torenDeurBoven.reden"], NL["weiger.torenDeurBoven.remedie"]]).toEqual(["Het deurtje draait omhoog tegen de bak erboven.", "Kies een scharnier links, rechts of onder."]);
    for (const t of [NL, EN]) for (const k of ["melding.toren-torenKnop", "melding.toren-torenDeurBoven"]) expect(t[k], k).toContain("{bak}");
    for (const t of [NL, EN]) expect(t["melding.toren-torenDeurBoven"]).toContain("{kant}");
  });
});
