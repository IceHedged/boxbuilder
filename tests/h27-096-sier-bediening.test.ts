// H27, 27.31 SI1–SI3, LO3, GP5 en 27.32 V578 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap D): de bediening van de
// sierkeuzes en de open punten van de lades, voor zover de kern haar levert (MK4: de UI rekent niets uit).
// (a) de keuzes Vulling, Voetjes en Etiketvak, grijs met reden en remedie; klep ↔ dekseltje bewaart de vulling; wat mee
// weggaat, wordt gemeld. (b) "Lade erboven" tot 6 lades; de eigen teksten in een losse bak en bij de gum midden in een
// reeks (O-096-7). (c) het doel van Greep en Knop (O-096-8); zonder doel verandert er niets (G22). (d) de eigen tekst van
// Vakken op een vak met één niveau (O-096-9).
import { describe, expect, it } from "vitest";
import * as oud from "../src/boxbuilder/kern/modulair/bediening";
import { celOp, ETIKET, STANDAARD_MODULAIR, VOETJES, VULLING, type Niveau } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { bewaarAlsModule, plaatsModule } from "../src/boxbuilder/kern/modulair/eigen-module";
import { isWeigering, pasToe, pasToeMeldingen, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import * as rb from "../src/boxbuilder/kern/modulair/romp-bediening";
import { rompNamen, padInRomp } from "../src/boxbuilder/kern/modulair/rompen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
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
const reden = (o: Ontwerp, g: Gereedschap, pad: string): string => {
  const x = pasToe(o, g, pad);
  return isWeigering(x) ? x.reden : "";
};
/** Een weigering heeft een reden en een remedie met een tekst in nl en en (grens 7). */
const metTekst = (w: Weigering | undefined, code: string) => {
  expect(w?.reden).toBe(`weiger.${code}.reden`);
  expect(w?.remedie).toBe(`weiger.${code}.remedie`);
  for (const t of [NL, EN]) for (const k of [w!.reden, w!.remedie]) expect(t[k], k).toBeTruthy();
};
const niveau = (o: Ontwerp, pad: string): Niveau => celOp(o.modulair ?? STANDAARD_MODULAIR, pad)!.niveau;
const LEEG = voorbeeld("leeg");
const CEL = "0.0.0";
const KLEP = doe(LEEG, { soort: "dek", dek: { soort: "klep" } }, CEL);
const LADE = doe(LEEG, { soort: "lade", kant: "voor" }, CEL);
const FRONT = doe(doe(LADE, { soort: "frontplaat", aan: true }, CEL), { soort: "etiketvak" }, CEL);

describe("(a) SI1: de keuze Vulling op een klep, een dekseltje en het losse deksel", () => {
  it("de chip zet de vulling aan en uit; met een vulling haar dikte (3 = berekend, 1 tot en met 5)", () => {
    const uit = rb.vullingKeuzes(KLEP, CEL)!;
    expect(uit.aan).toMatchObject({ aan: false, gereedschap: { soort: "vulling", aan: true } });
    expect(uit.aan.weigering).toBeUndefined();
    expect(uit.dikte).toBeUndefined();
    const gevuld = doe(KLEP, uit.aan.gereedschap, CEL);
    expect(niveau(gevuld, CEL).dek).toEqual({ soort: "klep", vulling: VULLING.dikte });
    expect(rb.vullingKeuzes(gevuld, CEL)).toMatchObject({ aan: { aan: true, gereedschap: { soort: "vulling", aan: false } }, dikte: { waarde: 3, vrij: false, min: 1, max: 5 } });
    expect(rb.vullingKeuzes(doe(gevuld, { soort: "vulling", aan: true, dikte: 4 }, CEL), CEL)!.dikte).toMatchObject({ waarde: 4, vrij: true });
    expect(niveau(doe(gevuld, rb.vullingKeuzes(gevuld, CEL)!.aan.gereedschap, CEL), CEL).dek).toEqual({ soort: "klep" });
    metTekst(pasToe(gevuld, { soort: "vulling", aan: true, dikte: 6 }, CEL) as Weigering, "vullingDikte");
  });
  it("het losse deksel F (pad \"\"): alleen bij de basis bak met een deksel; een cel zonder dek: geen chip", () => {
    expect(rb.vullingKeuzes(LEEG, "")).toBeNull();
    const deksel = doe(LEEG, { soort: "deksel", aan: true }, "");
    const k = rb.vullingKeuzes(deksel, "")!;
    expect(k.aan.weigering).toBeUndefined();
    const gevuld = doe(deksel, k.aan.gereedschap, "");
    expect(gevuld.modulair!.vulling).toBe(3);
    expect(rb.vullingKeuzes(gevuld, "")!.dikte).toMatchObject({ waarde: 3, vrij: false });
    expect(rb.vullingKeuzes(doe(LEEG, { soort: "basis", basis: "scharnier" }, ""), "")).toBeNull();
    expect(rb.vullingKeuzes(LEEG, CEL)).toBeNull();
  });
  it("grijs met reden en remedie: een schuifdeksel (vullingDek); op een gevuld dek de knop (vullingGreep) en het venster (vullingVenster)", () => {
    const schuif = doe(LEEG, rb.klepGereedschap(LEEG, CEL, "schuif", "voor"), CEL);
    metTekst(rb.vullingKeuzes(schuif, CEL)!.aan.weigering, "vullingDek");
    const gevuld = doe(KLEP, { soort: "vulling" }, CEL);
    metTekst(rb.greepKeuzes(gevuld, CEL).find((k) => k.waarde === "knop")!.weigering, "vullingGreep");
    metTekst(rb.vensterKeuzes(gevuld, CEL)!.venster.weigering, "vullingVenster");
  });
  it("V578: klep ↔ dekseltje en een andere scharnierzijde bewaren de vulling; een schuifdeksel of een dicht dek niet: de melding vullingWeg", () => {
    const gevuld = doe(KLEP, { soort: "vulling", aan: true, dikte: 4 }, CEL);
    const los = rb.klepGereedschap(gevuld, CEL, "los");
    expect(niveau(doe(gevuld, los, CEL), CEL).dek).toEqual({ soort: "los", vulling: 4 });
    expect(pasToeMeldingen(gevuld, los, CEL)).toEqual([]);
    const terug = doe(gevuld, los, CEL);
    expect(niveau(doe(terug, rb.klepGereedschap(terug, CEL, "klep", "links"), CEL), CEL).dek).toEqual({ soort: "klep", kant: "links", vulling: 4 });
    for (const soort of ["schuif", "vast"] as const) {
      const g = rb.klepGereedschap(gevuld, CEL, soort, soort === "schuif" ? "voor" : undefined);
      expect(niveau(doe(gevuld, g, CEL), CEL).dek!.vulling, soort).toBeUndefined();
      expect(pasToeMeldingen(gevuld, g, CEL), soort).toEqual([{ code: "vullingWeg", waarden: { pad: CEL } }]);
    }
    // een dek zonder vulling: geen melding; de gum (het dek zelf weg): geen melding
    expect(pasToeMeldingen(KLEP, rb.klepGereedschap(KLEP, CEL, "schuif", "voor"), CEL)).toEqual([]);
    expect(pasToeMeldingen(gevuld, { soort: "gum" }, CEL)).toEqual([]);
    for (const t of [NL, EN]) for (const k of ["melding.vullingWeg", "melding.etiketWeg"]) expect(t[k], k).toBeTruthy();
  });
});

describe("(a) SI2: de keuze Voetjes", () => {
  it("geen · blokjes · gekocht; bij gekocht de doorsnee en de hoogte (10 × 5 = berekend)", () => {
    expect(rb.voetjesKeuzes(LEEG).soorten.map((k) => [k.waarde, k.aan, !!k.weigering])).toEqual([["geen", true, false], ["blokjes", false, false], ["gekocht", false, false]]);
    expect(rb.voetjesKeuzes(LEEG).maat).toBeUndefined();
    const blokjes = doe(LEEG, rb.voetjesKeuzes(LEEG).soorten[1]!.gereedschap, "");
    expect(blokjes.modulair!.voetjes).toEqual({ soort: "blokjes" });
    expect(rb.voetjesKeuzes(blokjes).maat).toBeUndefined();
    const gekocht = doe(blokjes, rb.voetjesKeuzes(blokjes).soorten[2]!.gereedschap, "");
    expect(rb.voetjesKeuzes(gekocht).maat).toEqual({ doorsnee: { waarde: VOETJES.gekocht.doorsnee, vrij: false }, hoogte: { waarde: VOETJES.gekocht.hoogte, vrij: false } });
    const eigen = doe(gekocht, { soort: "voetjes", voetjes: { soort: "gekocht", doorsnee: 12 } }, "");
    expect(rb.voetjesKeuzes(eigen).maat).toEqual({ doorsnee: { waarde: 12, vrij: true }, hoogte: { waarde: 5, vrij: false } });
    // de chip Gekocht houdt de eigen maat
    expect(rb.voetjesKeuzes(eigen).soorten[2]!.gereedschap).toEqual({ soort: "voetjes", voetjes: { soort: "gekocht", doorsnee: 12 } });
    expect(doe(eigen, rb.voetjesKeuzes(eigen).soorten[0]!.gereedschap, "").modulair!.voetjes).toBeUndefined();
  });
  it("de weigeringen met reden en remedie: voetjesBasis (toren, ladetoren), voetjesMaat, voetjesKlein", () => {
    for (const b of ["toren", "ladetoren"] as const) {
      const k = rb.voetjesKeuzes(voorbeeldRomp(b)).soorten;
      expect(k[0]!.weigering, b).toBeUndefined();
      metTekst(k[1]!.weigering, "voetjesBasis");
      metTekst(k[2]!.weigering, "voetjesBasis");
    }
    expect(rb.voetjesKeuzes(voorbeeldRomp("zwenk")).soorten.every((k) => !k.weigering)).toBe(true);
    metTekst(pasToe(LEEG, { soort: "voetjes", voetjes: { soort: "gekocht", doorsnee: 0 } }, "") as Weigering, "voetjesMaat");
    metTekst(pasToe(LEEG, { soort: "voetjes", voetjes: { soort: "gekocht", doorsnee: 200 } }, "") as Weigering, "voetjesKlein");
  });
});

describe("(a) SI3: de keuze Etiketvak op een wand en op een frontplaat", () => {
  it("op een wand: vier kanten, één per cel; het venster 40 × 15 en de rand 15 berekend, de plaats afgeleid (midden op de wand)", () => {
    const leeg = rb.etiketKeuzes(LEEG, CEL)!;
    expect(leeg.kanten.map((k) => [k.waarde, k.aan, !!k.weigering])).toEqual([["voor", false, false], ["achter", false, false], ["links", false, false], ["rechts", false, false]]);
    expect([leeg.front, leeg.wand, leeg.lade]).toEqual([null, undefined, undefined]);
    const voor = doe(LEEG, leeg.kanten[0]!.gereedschap, CEL);
    const e = rb.etiketKeuzes(voor, CEL)!;
    expect(e.wand).toEqual({ kant: "voor", venster: { b: ETIKET.venster.b, h: ETIKET.venster.h, vrij: false }, rand: { waarde: ETIKET.rand, vrij: false }, plaats: { x: 67, y: 13.5, vrij: false } });
    // de plaats is die van het gebouwde bord
    expect(berekenTemplate(voor).modulair!.etiketvakken![0]!.exemplaren[0]!.plaats).toMatchObject({ x0: 67, y0: 13.5 });
    // een andere kant: het etiketvak verhuist (één per cel); dezelfde kant nog eens: weg
    expect(niveau(doe(voor, e.kanten[2]!.gereedschap, CEL), CEL).etiketvak).toEqual({ kant: "links" });
    expect(niveau(doe(voor, e.kanten[0]!.gereedschap, CEL), CEL).etiketvak).toBeUndefined();
    const eigen = doe(voor, { soort: "etiketvak", kant: "voor", venster: { b: 30, h: 12 }, plaats: { x: 10, y: 5 } }, CEL);
    expect(rb.etiketKeuzes(eigen, CEL)!.wand).toMatchObject({ venster: { b: 30, h: 12, vrij: true }, plaats: { x: 10, y: 5, vrij: true } });
  });
  it("de weigeringen met reden en remedie: etiketKlein, etiketPast (te groot; de wand met de ladeopening), etiketFront, etiketLade", () => {
    const voor = doe(LEEG, { soort: "etiketvak", kant: "voor" }, CEL);
    metTekst(pasToe(voor, { soort: "etiketvak", kant: "voor", venster: { b: 5, h: 15 } }, CEL) as Weigering, "etiketKlein");
    metTekst(pasToe(voor, { soort: "etiketvak", kant: "voor", venster: { b: 400, h: 15 } }, CEL) as Weigering, "etiketPast");
    const e = rb.etiketKeuzes(LADE, CEL)!;
    metTekst(e.kanten[0]!.weigering, "etiketPast");
    expect(e.kanten.slice(1).every((k) => !k.weigering)).toBe(true);
    metTekst(e.front!.weigering, "etiketFront");
    metTekst(pasToe(LEEG, { soort: "etiketvak" }, CEL) as Weigering, "etiketLade");
  });
  it("op de frontplaat: de chip, de maten en de afgeleide plaats (links van de greep)", () => {
    const e = rb.etiketKeuzes(FRONT, CEL)!;
    expect(e.front).toMatchObject({ aan: true, gereedschap: { soort: "etiketvak" } });
    expect(e.front!.weigering).toBeUndefined();
    expect(e.lade).toEqual({ venster: { b: 40, h: 15, vrij: false }, rand: { waarde: 15, vrij: false }, plaats: { x: 27, y: 13.25, vrij: false } });
    expect(rb.etiketKeuzes(doe(FRONT, { soort: "etiketvak", rand: 10 }, CEL), CEL)!.lade!.rand).toEqual({ waarde: 10, vrij: true });
  });
  it("V559, V578: de frontplaat weg: het etiketvak gaat mee weg en dat wordt gemeld (etiketWeg); de lade zelf weg: geen melding", () => {
    const g: Gereedschap = { soort: "frontplaat", aan: false };
    expect(niveau(doe(FRONT, g, CEL), CEL).module).toEqual({ soort: "lade", kant: "voor" });
    expect(pasToeMeldingen(FRONT, g, CEL)).toEqual([{ code: "etiketWeg", waarden: { pad: CEL } }]);
    expect(NL["melding.etiketWeg"]).toContain("Zet de frontplaat terug");
    // een frontplaat zonder etiketvak: geen melding; de dikte van de frontplaat: het etiketvak blijft, geen melding
    const kaal = doe(LADE, { soort: "frontplaat", aan: true }, CEL);
    expect(pasToeMeldingen(kaal, g, CEL)).toEqual([]);
    expect(pasToeMeldingen(FRONT, { soort: "frontplaat", aan: true, dikte: 2 }, CEL)).toEqual([]);
    expect(pasToeMeldingen(FRONT, { soort: "gum" }, CEL)).toEqual([]);
  });
  it("RP1: in een romp van een toren werken de keuzes op het pad met de naam van de romp", () => {
    const T = voorbeeldRomp("toren");
    const romp = rompNamen(T).at(-1)!;
    const pad = padInRomp(T, romp, CEL);
    const e = rb.etiketKeuzes(T, pad);
    expect(e?.kanten.length).toBe(4);
    const vrij = e!.kanten.find((k) => !k.weigering);
    if (vrij) expect(rb.etiketKeuzes(doe(T, vrij.gereedschap, pad), pad)!.wand?.kant).toBe(vrij.waarde);
    expect(rb.vullingKeuzes(T, "")).toBeNull();
  });
});

describe("(b) LO3, V546: de chip Lade erboven tot 6 lades; de eigen teksten (O-096-7)", () => {
  const hoog = (): Ontwerp => {
    const o = structuredClone(LADE);
    o.parameters.Hi = { ...o.parameters.Hi!, waarde: 140 };
    return o;
  };
  it("zes lades boven elkaar, elk één stap op de chip; daarna kan de chip nog (het aantal is vrij) tot de lade te laag wordt", () => {
    let o = hoog();
    for (let n = 2; n <= 6; n++) {
      const k = rb.ladeBovenKeuze(o, CEL)!;
      expect(k.weigering, String(n)).toBeUndefined();
      o = doe(o, k.gereedschap, CEL);
      expect(cellenVan(o).filter((c) => c.lade).length).toBe(n);
    }
    expect(cellenVan(o).map((c) => c.ladeGroep?.tot)).toEqual([5, 5, 5, 5, 5, 5]);
    // in de doos van 70 hoog: de vierde lade past niet (LC6): grijs met reden en remedie
    let laag = LADE;
    for (let n = 2; n <= 3; n++) laag = doe(laag, { soort: "lade", boven: true }, CEL);
    metTekst(rb.ladeBovenKeuze(laag, CEL)!.weigering, "lade");
  });
  it("in een losse bak: de chip staat er, grijs met de eigen reden (ladeBovenBak); geen lade in de cel: geen chip", () => {
    // LN2: een lade in een losse bak ligt onder een niveau (ladeBakDek)
    const binnen = `${CEL}/0.0.0`;
    let o = doe(doe(LEEG, { soort: "bak" }, CEL), { soort: "niveau" }, binnen);
    o = doe(o, { soort: "lade", kant: "voor" }, binnen);
    const k = rb.ladeBovenKeuze(o, binnen)!;
    metTekst(k.weigering, "ladeBovenBak");
    metTekst(pasToe(o, { soort: "lade", boven: true }, binnen) as Weigering, "ladeBovenBak");
    expect(NL["weiger.ladeBovenBak.remedie"]).toContain("vak van de doos");
    expect(rb.ladeBovenKeuze(LEEG, CEL)).toBeUndefined();
    // geen lade in de cel van de doos: de oude tekst blijft
    expect(reden(LEEG, { soort: "lade", boven: true }, CEL)).toBe("weiger.ladeBovenElkaar.reden");
  });
  it("de gum midden in een reeks: de eigen tekst (gumReeks: van boven af weghalen), niet 'gebruik de Ladekast'; van boven af lukt het", () => {
    let o = hoog();
    for (let n = 2; n <= 4; n++) o = doe(o, { soort: "lade", boven: true }, CEL);
    for (const pad of ["0.0.1", "0.0.2"]) metTekst(pasToe(o, { soort: "gum" }, pad) as Weigering, "gumReeks");
    expect(NL["weiger.gumReeks.remedie"]).toBe("Haal de lades van boven af weg: eerst de bovenste lade van de reeks.");
    expect(NL["weiger.gumReeks.remedie"]).not.toContain("Ladekast");
    // de remedie werkt: van boven af, lade voor lade (stap D, V580: de gum haalt de lade, haar dek en het niveau in één stap weg)
    const niveaus = () => o.modulair!.ruimte.inhoud["0.0"]!;
    for (let stap = 0; stap < 3; stap++) o = doe(o, { soort: "gum" }, `0.0.${niveaus().length - 1}`);
    expect(niveaus().map((n) => n.module?.soort)).toEqual(["lade"]);
    // twee volle openingen in één wand die geen reeks zijn (een ander gereedschap dan de gum): de oude weigering blijft
    expect(NL["weiger.openingBoven.remedie"]).toContain("Ladekast");
  });
});

describe("(c) GP5, V578: het doel van Greep en Knop (O-096-8)", () => {
  const DEUR_DEK = doe(doe(LEEG, { soort: "dek", dek: { soort: "los" } }, CEL), { soort: "deur", kant: "voor", scharnier: "links" }, CEL);
  it("de delen van de cel in de volgorde van pasToe: lade, deurtje, dek, losse bak; één deel: geen keuze", () => {
    expect(rb.greepDoelen(LEEG, CEL)).toEqual([]);
    expect(rb.greepDoelen(LADE, CEL)).toEqual([{ doel: "module", deel: "lade" }]);
    expect(rb.greepDoelen(KLEP, CEL)).toEqual([{ doel: "dek", deel: "dek" }]);
    expect(rb.greepDoelen(DEUR_DEK, CEL)).toEqual([{ doel: "deur", deel: "deur" }, { doel: "dek", deel: "dek" }]);
    const bakDek = doe(doe(LEEG, { soort: "bak" }, CEL), { soort: "dek", dek: { soort: "los" } }, CEL);
    expect(rb.greepDoelen(bakDek, CEL)).toEqual([{ doel: "dek", deel: "dek" }, { doel: "module", deel: "bak" }]);
    // een vast dek en een valse bodem hebben geen greep
    expect(rb.greepDoelen(doe(LEEG, { soort: "dek", dek: { soort: "vast" } }, CEL), CEL)).toEqual([]);
    for (const t of [NL, EN]) for (const d of ["lade", "deur", "dek", "bak"]) expect(t[`box.greep.van.${d}`], d).toBeTruthy();
  });
  it("zonder doel verandert er niets (G22): de keuzes en hun gereedschap zijn die van vóór 0.9.6, ook voor het eerste deel met een doel", () => {
    for (const o of [LADE, KLEP, DEUR_DEK]) {
      expect(rb.greepKeuzes(o, CEL)).toEqual(oud.greepKeuzes(o, CEL));
      for (const k of rb.greepKeuzes(o, CEL)) expect("doel" in k.gereedschap).toBe(false);
    }
    // het eerste deel van de cel (het deurtje): met zijn doel gevraagd, hetzelfde gereedschap zonder doel
    expect(rb.greepKeuzes(DEUR_DEK, CEL, false, "deur")).toEqual(rb.greepKeuzes(DEUR_DEK, CEL));
    expect(doe(DEUR_DEK, { soort: "greep", greep: "knop" }, CEL)).toEqual(doe(DEUR_DEK, { soort: "greep", greep: "knop", doel: "deur" }, CEL));
    expect(niveau(doe(DEUR_DEK, { soort: "greep", greep: "knop" }, CEL), CEL)).toEqual({ dek: { soort: "los" }, deur: { kant: "voor", scharnier: "links", greep: "knop" } });
  });
  it("met het doel dek: de greep van het dekseltje naast het deurtje; de knop van elk deel met zijn eigen maat", () => {
    const k = rb.greepKeuzes(DEUR_DEK, CEL, false, "dek");
    expect(k.map((x) => [x.waarde, x.aan])).toEqual([["lipje", true], ["knop", false]]);
    expect(k[1]!.gereedschap).toEqual({ soort: "greep", greep: "knop", doel: "dek" });
    let o = doe(DEUR_DEK, k[1]!.gereedschap, CEL);
    expect(niveau(o, CEL)).toEqual({ dek: { soort: "los", greep: "knop" }, deur: { kant: "voor", scharnier: "links" } });
    // de knop: zonder doel de eerste knop van de cel (nu die van het dek, de enige): zoals altijd
    expect(rb.knopVanCel(o, CEL)).toEqual({ knop: undefined });
    expect(rb.knopVanCel(o, CEL, "deur")).toBeUndefined();
    expect(rb.knopVanCel(o, CEL, "dek")).toEqual({ knop: undefined });
    o = doe(o, { soort: "greep", greep: "knop" }, CEL);
    // twee knoppen: die van het dek is niet de eerste en krijgt haar doel
    expect(rb.knopVanCel(o, CEL, "dek")).toEqual({ knop: undefined, doel: "dek" });
    o = doe(o, { soort: "knop", doorsnee: 14, doel: "dek" }, CEL);
    o = doe(o, { soort: "knop", hoogte: 9 }, CEL);
    expect(niveau(o, CEL).dek!.knop).toMatchObject({ doorsnee: { waarde: 14 } });
    expect(niveau(o, CEL).deur!.knop).toMatchObject({ hoogte: { waarde: 9 } });
    expect(niveau(o, CEL).deur!.knop!.doorsnee).toBeUndefined();
    // het gereedschap Greep wisselt de greep van het deel onder de muis
    expect(rb.volgendeGreep(DEUR_DEK, CEL, false, "dek")).toEqual({ soort: "greep", greep: "knop", doel: "dek" });
    expect(rb.volgendeGreep(DEUR_DEK, CEL)).toEqual({ soort: "greep", greep: "knop" });
  });
  it("de losse bak onder een dekseltje: met het doel module zijn lussen, duimuitsparing of geen; een doel dat er niet staat: greepDoel", () => {
    const bakDek = doe(doe(LEEG, { soort: "bak" }, CEL), { soort: "dek", dek: { soort: "los" } }, CEL);
    expect(rb.greepKeuzes(bakDek, CEL, false, "module").map((k) => k.waarde)).toEqual(["lussen", "duim", "geen"]);
    expect(rb.greepKeuzes(bakDek, CEL).map((k) => k.waarde)).toEqual(["lipje", "knop"]);
    metTekst(pasToe(LADE, { soort: "greep", greep: "knop", doel: "deur" }, CEL) as Weigering, "greepDoel");
    metTekst(pasToe(LADE, { soort: "greep", greep: "knop", doel: "dek" }, CEL) as Weigering, "greepDoel");
    expect(reden(KLEP, { soort: "knop", doorsnee: 12, doel: "deur" }, CEL)).toBe("weiger.geenKnop.reden");
  });
  it("het doel uit het blok onder de muis: het dekseltje, het deurtje, de lade", () => {
    const r = berekenTemplate(doe(DEUR_DEK, { soort: "greep", greep: "knop", doel: "dek" }, CEL));
    const plan = r.modulair!;
    const dek = (plan.kleppen ?? []).flatMap((k) => k.exemplaren.flatMap((e) => e.blokken));
    const deur = (plan.deuren ?? []).flatMap((d) => d.exemplaren.flatMap((e) => e.blokken));
    expect(dek.length).toBeGreaterThan(0);
    expect(deur.length).toBeGreaterThan(0);
    for (const id of dek) expect(rb.greepDoelVanBlok(DEUR_DEK, r, id), id).toBe("dek");
    for (const id of deur) expect(rb.greepDoelVanBlok(DEUR_DEK, r, id), id).toBe("deur");
    const rl = berekenTemplate(LADE);
    expect(rb.greepDoelVanBlok(LADE, rl, rl.modulair!.lades![0]!.exemplaren[0]!.blokken[0]!)).toBe("module");
    expect(rb.greepDoelVanBlok(LADE, rl, "bestaat-niet")).toBeUndefined();
  });
});

describe("(d) V578: de eigen tekst van Vakken op een vak met één niveau zonder dek (O-096-9)", () => {
  it("vakkenCel met reden en remedie; met een dek of een tweede niveau kan het; een cel die niet bestaat: de oude tekst", () => {
    const w = pasToe(LEEG, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, CEL) as Weigering;
    metTekst(w, "vakkenCel");
    expect(NL[w.reden]).not.toBe(NL["weiger.cel.reden"]);
    expect(NL[w.remedie]).toContain("tweede niveau of een dek");
    // de remedie werkt
    expect(isWeigering(pasToe(doe(LEEG, { soort: "niveau" }, CEL), { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, CEL))).toBe(false);
    expect(isWeigering(pasToe(KLEP, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, CEL))).toBe(false);
    expect(isWeigering(pasToe(LEEG, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, ""))).toBe(false);
    expect(reden(LEEG, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "7.7.7")).toBe("weiger.cel.reden");
    // O-096-9: een eigen module met vakken in de cel (de Ladedoos, cel 0.0.1) in een vak met één niveau: dezelfde tekst
    const module = bewaarAlsModule(voorbeeld("ladedoos"), "0.0.1", "Vakken");
    if (isWeigering(module)) throw new Error(module.reden);
    metTekst(plaatsModule(LEEG, module.module, CEL) as Weigering, "vakkenCel");
  });
});
