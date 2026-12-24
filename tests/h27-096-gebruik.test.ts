// H27, 27.31 en 27.32 V580 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap D): de punten die vier blinde gebruikers in de
// draaiende app vonden, voor zover de kern ze levert (MK4: de UI rekent niets uit). Per punt een test die eerst rood was.
import { describe, expect, it } from "vitest";
import { isWeigering, pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import * as rb from "../src/boxbuilder/kern/modulair/romp-bediening";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;
const doe = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isWeigering(x)) throw new Error(`geweigerd: ${x.reden}`);
  return x;
};
const weiger = (o: Ontwerp, g: Gereedschap, pad: string): Weigering => {
  const x = pasToe(o, g, pad);
  if (!isWeigering(x)) throw new Error("niet geweigerd");
  for (const t of [NL, EN]) for (const k of [x.reden, x.remedie]) expect(t[k], k).toBeTruthy();
  return x;
};
const LEEG = voorbeeld("leeg");
const ZWENK = doe(LEEG, { soort: "basis", basis: "zwenk" }, "");
const TOREN = doe(LEEG, { soort: "basis", basis: "toren" }, "");
const LADETOREN = doe(LEEG, { soort: "basis", basis: "ladetoren" }, "");
const niveauVan = (o: Ontwerp, pad: string) => rb.celIn(o, pad);

describe("MR26, MU15, MU18, ZN1 (V580): Lade en Deurtje zonder kant kiezen de volgende wand die het HELE ontwerp aanvaardt", () => {
  it("zwenkniveaus: een klik met Lade in een zwenkbak of in de doos: niet de voorwand (de armen) maar de linker- of de rechterwand", () => {
    for (const pad of ["zwenkLinks~0.0.0", "zwenkRechts~0.0.0", "0.0.0"]) {
      const na = doe(ZWENK, { soort: "lade" }, pad);
      // de eerste wand na voor die mag: rechts (in de linker zwenkbak de wand aan de naad; de kern aanvaardt haar)
      expect(niveauVan(na, pad)?.niveau.module, pad).toMatchObject({ soort: "lade", kant: "rechts" });
      const deur = doe(ZWENK, { soort: "deur" }, pad);
      expect(["links", "rechts"], pad).toContain(niveauVan(deur, pad)?.niveau.deur?.kant);
      expect(berekenTemplate(na).meldingen.filter((m) => m.code.startsWith("zwenk-")), pad).toEqual([]);
    }
  });
  it("nog een klik: de volgende wand die mag (in de doos van rechts naar links); een kant met naam blijft geweigerd met `zwenkArmWand`", () => {
    const rechts = doe(ZWENK, { soort: "lade" }, "0.0.0");
    const links = doe(rechts, { soort: "lade" }, "0.0.0");
    expect(niveauVan(links, "0.0.0")?.niveau.module).toMatchObject({ kant: "links" });
    expect(weiger(ZWENK, { soort: "lade", kant: "voor" }, "0.0.0").reden).toBe("weiger.zwenkArmWand.reden");
  });
  it("een vak zonder linker- of rechterwand (het middelste van drie): geweigerd met een remedie die kan (`zwenkArmVak`: een ander vak)", () => {
    let o = ZWENK;
    for (let i = 0; i < 2; i++) o = doe(o, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "");
    const w = weiger(o, { soort: "lade" }, "0.1.0");
    expect([w.reden, w.remedie]).toEqual(["weiger.zwenkArmVak.reden", "weiger.zwenkArmVak.remedie"]);
    expect(NL["weiger.zwenkArmVak.remedie"]).toBe("Kies een vak tegen de linker- of de rechterwand.");
    expect(weiger(o, { soort: "deur" }, "0.1.0").reden).toBe("weiger.zwenkArmVak.reden");
  });
  it("toren en ladetoren: de eerste wand die mag blijft de eerste (voor); een weigering van alle kanten houdt haar eigen reden", () => {
    expect(niveauVan(doe(LADETOREN, { soort: "lade" }, "rompRechts~0.0.0"), "rompRechts~0.0.0")?.niveau.module).toMatchObject({ kant: "voor" });
    expect(niveauVan(doe(TOREN, { soort: "lade" }, "0.0.0"), "0.0.0")?.niveau.module).toMatchObject({ soort: "lade" });
    expect(weiger(TOREN, { soort: "lade" }, "laag2~0.0.0").reden).toBe("weiger.torenLadeLaag.reden");
  });
});

describe("SI3 (V580): het etiketvak: een kleiner etiketvak vóór het plaatsen; een ander gereedschap noemt het etiketvak dat in de weg zit", () => {
  // de wand van een zwenkbak is 40 hoog: het standaard etiketvak (bord 70 × 45) past er niet
  const PAD = "zwenkLinks~0.0.0";
  it("zwenkbak: de standaard is grijs met etiketPast; met een venster van 30 × 10 en een rand van 5 past het, in één stap", () => {
    const standaard = rb.etiketKeuzes(ZWENK, PAD)!.kanten.find((k) => k.waarde === "links")!;
    expect(standaard.weigering?.reden).toBe("weiger.etiketPast.reden");
    const klein = rb.etiketKeuzes(ZWENK, PAD, { venster: { b: 30, h: 10 }, rand: 5 })!.kanten.find((k) => k.waarde === "links")!;
    expect(klein.weigering).toBeUndefined();
    const na = doe(ZWENK, klein.gereedschap, PAD);
    expect(niveauVan(na, PAD)?.niveau.etiketvak).toEqual({ kant: "links", venster: { b: 30, h: 10 }, rand: 5 });
    // het etiketvak dat er is, houdt zijn eigen maten: de chip die aan staat, haalt het weg (geen maten vooraf erin)
    const aan = rb.etiketKeuzes(na, PAD, { venster: { b: 20, h: 10 }, rand: 5 })!.kanten.find((k) => k.waarde === "links")!;
    expect(aan.gereedschap).toEqual({ soort: "etiketvak", kant: "links" });
  });
  it("een gat dat het etiketvak raakt: de reden noemt het etiketvak dat er is, niet 'Kies een kleiner etiketvak of een andere wand'", () => {
    const met = doe(LEEG, { soort: "etiketvak", kant: "voor" }, "0.0.0");
    const gat = rb.gatKeuzes(met, "0.0.0");
    const voor = (Array.isArray(gat) ? gat : ((gat as { kanten?: unknown[] } | null)?.kanten ?? [])) as { waarde: string; weigering?: Weigering }[];
    const k = voor.find((x) => x.waarde === "voor");
    expect(k?.weigering?.reden).toBe("weiger.etiketInDeWeg.reden");
    expect(NL["weiger.etiketInDeWeg.reden"]).toBe("Het etiketvak in deze cel past dan niet meer.");
    expect(NL["weiger.etiketInDeWeg.remedie"]).toBe("Haal eerst het etiketvak weg, of maak het kleiner of verplaats het.");
  });
});
