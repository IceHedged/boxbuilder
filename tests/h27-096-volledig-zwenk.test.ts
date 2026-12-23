// H27, 27.31 ZN1–ZN4 en 27.32 V567, V568 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): herstel na de
// volledigheidscontrole van stap C, de zwenkniveaus. De buitenmaat met de koppen van de splitpennen (ZN3), de teksten
// van `zwenkRand` en `zwenkHoogte`, en de gemeten getallen van V567 en V568: elk getal in het document staat hier met de
// echte kern (KB5), zodat een wijziging in de kern het document niet ongemerkt onwaar maakt.
import { describe, expect, it } from "vitest";
import { kb5, kb5Van, type BaanBotsing } from "../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { pasToe, zetDoosMaat, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { metRompRuimte, ZWENK_LINKS } from "../src/boxbuilder/kern/modulair/rompen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { zwenkFouten, zwenkMaten } from "../src/boxbuilder/kern/modulair/zwenk";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { omhulling } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

type Stap = [Gereedschap, string];
const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;
const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const doe = (o: Ontwerp, lijst: Stap[]): Ontwerp => {
  let x = o;
  for (const [g, pad] of lijst) {
    const y = pasToe(x, g, pad);
    if (isW(y)) throw new Error(`weigering: ${y.reden}`);
    x = y;
  }
  return x;
};
const ZD = voorbeeldRomp("zwenk");
const dek = (soort: "klep" | "los" | "vals" | "schuif", pad: string, kant?: "voor" | "achter" | "links" | "rechts"): Stap => [{ soort: "dek", dek: { soort, ...(kant ? { kant } : {}) } } as Gereedschap, pad];
/** Een doos met de basis bak en deze binnenmaten: daar gelden de regels van de zwenkniveaus niet ("uit een bestand"). */
const kaal = (Li: number, Wi: number, Hi: number): Ontwerp => {
  let o = voorbeeld("leeg");
  for (const [naam, w] of [["Li", Li], ["Wi", Wi], ["Hi", Hi]] as const) {
    const x = zetDoosMaat(o, naam, w);
    if (isW(x)) throw new Error("weigering");
    o = x;
  }
  return o;
};
/** Uit een bestand: de inhoud van een romp buiten het gereedschap van de zwenkniveaus om (RP4: de rode proef). */
const uitBestand = (romp: string, lijst: Stap[], o: Ontwerp = ZD, maat?: [number, number, number]): Ontwerp => metRompRuimte(o, romp, doe(kaal(...(maat ?? (romp === "bak" ? ([240, 150, 60] as [number, number, number]) : ([117, 150, 38] as [number, number, number])))), lijst).modulair!.ruimte);
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const pct = (x: number) => Math.round(x * 1000) / 10;
const paar = (lijst: BaanBotsing[], a: string, b: string) => lijst.find((x) => [x.a, x.b].sort().join("|") === [a, b].sort().join("|"));

describe("ZN3 (V529): de buitenmaat van de Zwenkdoos telt de armen én de koppen van de splitpennen", () => {
  const r = berekenTemplate(ZD);
  const m = zwenkMaten(ZD);
  it("per kant 3t + 2p + 1,5 = 7,9: het karton 154 + 2 × 7,9 = 169,8 breed; bekleed 154,4 + 2 × 7,9 = 170,2 (het getal van ZN3)", () => {
    expect(m.perKant).toBe(7.9);
    expect(r.buitenmaat).toEqual({ lengte: 244, breedte: 169.8, hoogte: 102.2 });
    expect(r.modulair!.zwenk!.dicht).toEqual({ lengte: 244.4, breedte: 170.2, hoogte: 102.4 });
    // dezelfde afstand als bij de lengte en bij elke bak: de beklede maat is 2p breder dan de buitenmaat van het karton
    expect(r3(r.modulair!.zwenk!.dicht.breedte - r.buitenmaat.breedte)).toBe(0.4);
    expect(r3(r.modulair!.zwenk!.dicht.lengte - r.buitenmaat.lengte)).toBe(0.4);
  });
  it("de blokken (de armen) liggen 1,5 per kant binnen de buitenmaat: de kop van de splitpen is geen blok (INV6 blijft groen)", () => {
    const om = omhulling(r.blokken.filter((b) => b.materiaal === "karton"));
    expect(r3(om.max[2] - om.min[2])).toBe(166.8);
    expect(r3((r.buitenmaat.breedte - (om.max[2] - om.min[2])) / 2)).toBe(1.5);
    expect(invarianten(r)).toEqual([]);
  });
  it("zonder bakken (de doos te laag, `zwenkHoogte`): de buitenmaat van de doos alleen", () => {
    const laag: Ontwerp = { ...ZD, parameters: { ...ZD.parameters, Hi: { waarde: 29.5, bron: "gebruiker", status: "vastgezet" } } };
    expect(berekenTemplate(laag).buitenmaat.breedte).toBe(154);
  });
});

describe("ZN2 (V556): de melding zwenkHoogte zegt of de bak of de doos te laag is", () => {
  it("de doos te laag (uit een maat): `zwenk-zwenkHoogteDoos`; de tekst noemt de doos en de remedie \"Maak de doos hoger\"", () => {
    const laag: Ontwerp = { ...ZD, parameters: { ...ZD.parameters, Hi: { waarde: 29.5, bron: "gebruiker", status: "vastgezet" } } };
    const meld = berekenTemplate(laag).meldingen;
    expect(meld).toEqual([{ code: "zwenk-zwenkHoogteDoos", waarden: { deel: "doos", hoogte: 31.7, min: 32 } }]);
    expect(NL["melding.zwenk-zwenkHoogteDoos"]).toContain("De doos is buiten {hoogte} mm hoog");
    expect(NL["melding.zwenk-zwenkHoogteDoos"]).toContain("Maak de doos hoger.");
    expect(EN["melding.zwenk-zwenkHoogteDoos"]).toMatch(/The box is \{hoogte\} mm high on the outside/);
  });
  it("de bak te laag (uit een bestand): `zwenk-zwenkHoogteBak`; de tekst noemt de zwenkbak en de remedie \"Maak de bakken hoger\"", () => {
    const o: Ontwerp = { ...ZD, modulair: { ...ZD.modulair!, zwenk: { hb: 30 } } };
    expect(zwenkFouten(o).map((f) => [f.code, f.waarden.deel])).toEqual([["zwenkHoogte", "bak"]]);
    expect(berekenTemplate(o).meldingen).toEqual([{ code: "zwenk-zwenkHoogteBak", waarden: { deel: "bak", hoogte: 30, min: 32 } }]);
    expect(NL["melding.zwenk-zwenkHoogteBak"]).toContain("De zwenkbakken zijn {hoogte} mm hoog");
    expect(NL["melding.zwenk-zwenkHoogteBak"]).toContain("Maak de bakken hoger.");
    expect(EN["melding.zwenk-zwenkHoogteBak"]).toMatch(/The cantilever trays are \{hoogte\} mm high/);
    // de oude tekst zonder het deel bestaat niet meer
    expect(NL["melding.zwenk-zwenkHoogte"]).toBeUndefined();
    expect(EN["melding.zwenk-zwenkHoogte"]).toBeUndefined();
  });
});

describe("V568 (5): de weigering en de melding zwenkRand noemen de valse bodem", () => {
  it("een valse bodem in het vak van de doos: geweigerd met `zwenkRand`; reden en remedie noemen haar (nl en en)", () => {
    const w = pasToe(doe(ZD, [[{ soort: "niveau" }, "0.0.0"]]), { soort: "dek", dek: { soort: "vals" } }, "0.0.0");
    expect(isW(w) && w.reden).toBe("weiger.zwenkRand.reden");
    expect(NL["weiger.zwenkRand.reden"]).toBe("De open zwenkbak ligt over dit vak: een klep, een dekseltje, een plateau of een valse bodem kan er niet langs.");
    expect(NL["weiger.zwenkRand.remedie"]).toBe("Kies een vak dat niet tegen de linker- of de rechterwand ligt, of een schuifdeksel naar links of rechts.");
    expect(NL["melding.zwenk-zwenkRand"]).toContain("een klep, een dekseltje, een plateau of een valse bodem");
    for (const s of ["weiger.zwenkRand.reden", "melding.zwenk-zwenkRand"]) expect(EN[s]).toContain("a false bottom");
  });
});

describe("V567 en V568: de gemeten getallen van de besluiten, met KB5 op de echte kern", () => {
  const baan = (o: Ontwerp) => kb5Van(berekenTemplate(o)) ?? [];
  it("V567 (1): een klep in het vak van de doos zit 1,39 in de wand van de open bak", () => {
    const b = paar(baan(uitBestand("bak", [dek("klep", "0.0.0", "achter")])), "KL1a", "zwenkLinks~C2")!;
    expect([b.deel, r3(b.diep)]).toEqual(["fase 2", 1.392]);
  });
  it("V567 (5): een frontplaat op een lade links in de doos: het karton meet 247,2 tegen de buitenmaat 244", () => {
    const r = berekenTemplate(uitBestand("bak", [[{ soort: "lade", kant: "links" }, "0.0.0"], [{ soort: "frontplaat", aan: true }, "0.0.0"]]));
    const om = omhulling(r.blokken.filter((b) => b.materiaal === "karton"));
    expect([r3(om.max[0] - om.min[0]), r.buitenmaat.lengte]).toEqual([247.2, 244]);
    expect(invarianten(r, ["INV6"]).map((x) => x.fout)).toEqual(["lengte: de blokken meten 247,2, de buitenmaat is 244"]);
  });
  it("V567 (4): een klep onder de rand met het scharnier naar de wand: 2 diep in de eigen ruimte van een cel", () => {
    const hoog = doe(ZD, [[{ soort: "zwenk", hb: 60 }, ""]]);
    const o = uitBestand(ZWENK_LINKS, [[{ soort: "niveau" }, "0.0.0"], [{ soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "0.0.0"], dek("klep", "0.0.0/0.0.0", "links")], hoog, [117, 150, 58]);
    const b = paar(baan(o), "zwenkLinks~C1", "zwenkLinks~KL1a")!;
    expect([b.deel, r3(b.diep)]).toEqual(["fase 2", 2]);
  });
  it("V567 (4): dezelfde klep in een losse bak: 1,54 diep (het besluit: 1,5 tot 1,7)", () => {
    const hoog = doe(ZD, [[{ soort: "zwenk", hb: 60 }, ""]]);
    const o = uitBestand(ZWENK_LINKS, [[{ soort: "niveau" }, "0.0.0"], [{ soort: "bak" }, "0.0.0"], dek("klep", "0.0.0/0.0.0", "links")], hoog, [117, 150, 58]);
    const b = paar(baan(o), "zwenkLinks~C1", "zwenkLinks~KL1a")!;
    expect(r3(b.diep)).toBe(1.541);
    expect(b.diep).toBeGreaterThanOrEqual(1.5);
    expect(b.diep).toBeLessThanOrEqual(1.7);
  });
  it("V568 (1) en (2): een klep in een losse bak onder een dekseltje: zonder \"weg\" 2 diep bij 9 %; in dezelfde fase 2 diep bij 1,3 %", () => {
    const o = doe(ZD, [[{ soort: "bak" }, "zwenkLinks~0.0.0"], dek("los", "zwenkLinks~0.0.0"), dek("klep", "zwenkLinks~0.0.0/0.0.0", "voor")]);
    const r = berekenTemplate(o);
    expect(kb5Van(r)).toEqual([]);
    // (2) zonder de regel "een dekseltje is na zijn fase weg" (kb5 zonder de opties van kb5Van)
    const zonderWeg = paar(kb5(r), "zwenkLinks~DS1a", "zwenkLinks~KL1a")!;
    expect([zonderWeg.deel, r3(zonderWeg.diep), pct(zonderWeg.bij)]).toEqual(["fase 3", 2, 9]);
    // (1) de klep in dezelfde fase als het dekseltje erboven
    const samen = { ...r, scharnieren: r.scharnieren!.map((x) => (x.id === "zwenkLinks~klep.0.0.0/0.0.0" ? { ...x, fase: 2 } : x)) };
    const zelfde = paar(kb5Van(samen) ?? [], "zwenkLinks~DS1a", "zwenkLinks~KL1a")!;
    expect([r3(zelfde.diep), pct(zelfde.bij)]).toEqual([2, 1.3]);
  });
  it("V568 (3): een deurtje links in de doos met het scharnier boven: 2 diep in de bodem van de open bak, bij 93 % van 110°", () => {
    const b = paar(baan(uitBestand("bak", [[{ soort: "deur", kant: "links", scharnier: "boven" } as Gereedschap, "0.0.0"]])), "DE1a", "zwenkLinks~A")!;
    expect([b.deel, r3(b.diep), Math.round(b.bij * 100)]).toEqual(["fase 2", 2, 93]);
  });
  it("V568 (4): een knop op een schuifdeksel op de doos zit in de dichte stand 2 in de bodem van de bak", () => {
    const b = paar(baan(uitBestand("bak", [dek("schuif", "0.0.0", "links"), [{ soort: "greep", greep: "knop" }, "0.0.0"]])), "knop.SH1a", "zwenkLinks~A")!;
    expect([b.deel, r3(b.diep)]).toEqual(["dicht", 2]);
  });
  it("V568 (5): een valse bodem in het vak van de doos raakt de wand van de open bak: 1,39 diep, bij 65 %", () => {
    const b = paar(baan(uitBestand("bak", [[{ soort: "niveau" }, "0.0.0"], dek("vals", "0.0.0")])), "VB1a", "zwenkLinks~C2")!;
    expect([b.deel, r3(b.diep), Math.round(b.bij * 100)]).toEqual(["fase 2", 1.392, 65]);
  });
  it("V568 (open punt): een lade met een lusje door de naad en een klep in het middelste vak van de doos: aanvaard, en INV5 rood (2 diep, bij 68 %)", () => {
    const vak: Stap = [{ soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, ""];
    const o = doe(ZD, [vak, vak, dek("klep", "0.1.0", "achter"), [{ soort: "lade", kant: "rechts" }, "zwenkLinks~0.0.0"]]);
    const b = paar(baan(o), "KL1a", "zwenkLinks~LV1a")!;
    expect([b.deel, r3(b.diep), Math.round(b.bij * 100)]).toEqual(["fase 2", 2, 68]);
  });
});
