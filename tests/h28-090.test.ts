// Bouwplan 0.9, ronde 0.9.0, stap B (STOP 1; MT50): de voorstel-regels van 28.12 (pen en lus op de Magneetdoos:
// PN1–PN3) en 28.13 (magneetfolie: MF1–MF3) staan in het regeldocument, elk met een voorbeeld met getallen. Deze test
// rekent de getallen na: de stand van nu met de bestaande kern (de Magneetdoos met magneten, H13), het voorstel met de
// formules zoals ze in het document staan. De code van de regels komt in stap C (na het akkoord van STOP 1). Ook: de
// voorlopige besluiten V251–V257 en de stand van 28.6. De schetsen toetst `tests/h25-090.test.ts`.
// Stap C (na het akkoord van STOP 1): onderaan de tests van de kern zelf (eerst rood): de Magneetdoos met pen en lus
// en met magneetfolie, het bestand (G21, MT51), de stappen van de handleiding en de blokken in 3D.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";
import { bouwSluiting, GRENS, LIJMVLAK, LIPJE_BREEDTE, lus, LUS_BREEDTE, PEN, sluitingen, vrijeLengte } from "../src/boxbuilder/kern/bouwstenen/sluiting";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { bouwMagneet, hulpmiddelTekst, magneetBlokken } from "../src/boxbuilder/kern/bouwstenen/magneet";
import { dekking, handleidingStappen, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import type { Ontwerp, Sluiting } from "../src/boxbuilder/kern/ontwerp";
import { sluitingBlokken } from "../src/boxbuilder/kern/sluiting3d";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { maakBeeldmodel } from "./helpers/eens";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { voorbladTemplate } from "../src/boxbuilder/teken/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const tussen = (van: string, tot: string, bron = heel) => {
  const a = bron.indexOf(van);
  if (a < 0) return "";
  const b = bron.indexOf(tot, a + van.length);
  return bron.slice(a, b < 0 ? undefined : b);
};
const h2812 = tussen("### 28.12 Pen en lus op de Magneetdoos", "\n### 28.13");
const h2813 = tussen("### 28.13 Magneetfolie", "\n## 29.");
const rij = (deel: string, c: string) => deel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
const reeks = (v: string, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `${v}${a + i}`);
/** Een getal zoals het document het schrijft: 34,25. */
const g = (x: number) => String(Math.round(x * 100) / 100).replace(".", ",");
const m = (...xs: number[]) => xs.map(g).join(" × ");

// De Magneetdoos 200 × 110 × 70 (28.9): t = 2, p = 0,2, l = 0,3
const o = nieuwOntwerpVan("magneetdoos", "nl", undefined, "Magneetdoos");
const r = berekenTemplate(o);
const plaat = (code: string) => {
  const k = r.karton.find((x) => x.code === code)!;
  return [k.lengte, k.breedte] as [number, number];
};
const t = o.instellingen.t!;
const lagen = r.magneet!.lagen;
const p = lagen.papier;
const [Li, Wi, Hi] = [o.parameters.Li!.waarde, o.parameters.Wi!.waarde, o.parameters.Hi!.waarde];
/** De beklede buitenmaat van de bak (D1). */
const Ho = Hi + t + p;
const Wo = Wi + 2 * t + 2 * p;
const [K1, K2, K4] = [plaat("K1"), plaat("K2"), plaat("K4")];
const voorwand = plaat("B");
/** PN1: 10 (onderste snede tot de onderkant, SG5) + de helft van de afstand van de sneden (S5) + 12 (zoals O4). */
const AFSTAND_LUS = 12;
const ONDER = GRENS.lusjeRand + lus().afstandSneden / 2 + AFSTAND_LUS;
const k4Pen = (opening = 0) => rondKarton(Ho - 0.5 - ONDER - opening, "om");

describe("28.12 en 28.13 (bouwplan 0.9, hoofdstuk 6.0; MT50): elke regel heeft een voorbeeld", () => {
  it.each([
    ["28.12", h2812, ["PN1", "PN1a", "PN2", "PN3"], "pen-lus-magneetdoos", reeks("V", 251, 253)],
    ["28.13", h2813, ["MF1", "MF1a", "MF2", "MF3"], "magneetfolie", reeks("V", 254, 257)],
  ])("%s: het akkoord van STOP 1, met een schets, een botsing met het plan en de besluiten", (_naam, deel, regels, schets, besluiten) => {
    expect(deel).toContain("Akkoord van de gebruiker bij STOP 1 van het bouwplan 0.9, ronde 0.9.0 (14 december 2026)");
    expect(deel).toContain("tests/h28-090.test.ts");
    expect(deel).toContain(`Schets 0.9.0: \`${schets}\``);
    expect(deel).toContain("**Botsing met het bouwplan (");
    for (const c of regels) {
      const tekst = rij(deel, c);
      expect(tekst, c).toContain("Voorbeeld:");
      expect(tekst.slice(tekst.indexOf("Voorbeeld:")), c).toMatch(/\d/);
    }
    for (const v of besluiten) {
      const cellen = rij(deel, v).split("|").map((x) => x.trim());
      expect(cellen[2]?.length ?? 0, v).toBeGreaterThan(10);
      expect(cellen[3]?.length ?? 0, v).toBeGreaterThan(10);
    }
  });

  it("28.6: de stand van 0.9.0 verwijst naar de twee paragrafen; hoofdstuk 28 heeft geen concept", () => {
    const h286 = tussen("### 28.6", "### 28.7");
    expect(h286).toContain("**Stand 0.9.0:** pen en lus op de Magneetdoos staat in 28.12, magneetfolie in 28.13 (bouwplan 0.9, ronde 0.9.0).");
  });
});

describe("PN1: de soort en de hoogte van K4", () => {
  it("nu (MG14): K4 = Ho − 0,5 = 72; de kast 210,5 × 118,5 en de rug 72,5", () => {
    expect(g(Ho)).toBe("72,2");
    expect(r.afgeleid.K4).toBe(72);
    expect(K4).toEqual([210.5, 72]);
    expect(rondKarton(Ho - 0.5, "om")).toBe(72);
    expect(rij(h2812, "PN1")).toContain(`De andere platen veranderen niet: K1 = K3 = ${m(...K1)}; K2 = ${m(...K2)}.`);
  });

  it("de 27 is 10 + 5 + 12", () => {
    expect([GRENS.lusjeRand, lus().afstandSneden / 2, AFSTAND_LUS]).toEqual([10, 5, 12]);
    expect(ONDER).toBe(27);
    expect(rij(h2812, "PN1")).toContain("De 27 is: 10 (de onderste snede tot de onderkant van de wand of tot de opening, zoals het lusje in SG5) + 5 (de helft van de afstand van de sneden, S5) + 12 (van het midden van de lus tot de klepkant, zoals O4)");
  });

  it("voorstel: K4 = Ho − 0,5 − 27 = 44,7 → 45; de lus op 15,5; de sneden op 10,5 en 20,5", () => {
    const tekst = rij(h2812, "PN1");
    const k4 = k4Pen();
    expect(k4).toBe(45);
    expect(tekst).toContain(`Ho = ${g(Ho)}; K4 = ${g(Ho)} − 0,5 − ${ONDER} = ${g(Ho - 0.5 - ONDER)} → ${g(k4)} (met magneet: ${g(K4[1])})`);
    const vrij = K2[1] - k4;
    expect(tekst).toContain(`De vrije rand van K4 ligt ${g(K2[1])} − ${g(k4)} = ${g(vrij)} boven de onderkant van de voorwand`);
    const midden = vrij - AFSTAND_LUS;
    expect(tekst).toContain(`Het midden van de lus ligt ${AFSTAND_LUS} lager: op ${g(midden)}`);
    const s = lus();
    expect(tekst).toContain(`De sneden liggen op ${g(midden - s.afstandSneden / 2)} en ${g(midden + s.afstandSneden / 2)} (${s.afstandSneden} uit elkaar, elk ${s.snedeLengte} lang); de lus is ${s.hoogte} hoog (S5)`);
    // de onderste snede ligt ten minste 10 boven de onderkant (SG5)
    expect(midden - s.afstandSneden / 2).toBeGreaterThanOrEqual(GRENS.lusjeRand);
  });

  it("de keuze: magneet (standaard), pen en lus, geen; met pen en lus geen magneten", () => {
    const tekst = rij(h2812, "PN1");
    expect(tekst).toContain('de keuze "Magneet" (standaard), "Pen en lus" en "Geen" (MG1; was "Magneet" en "Geen", V12)');
    expect(tekst).toContain("geen magneten, geen inkepingen en geen regel over veiligheid op het voorblad (MG11)");
    // nu: de Magneetdoos heeft 4 magneten (2 paren) en nog geen sluiting met pen en lus
    expect(r.hulpmiddelen?.find((h) => h.code === "magneet")?.aantal).toBe(4);
    expect(r.magneet!.plaatsen).toHaveLength(2);
  });
});

describe("PN1a: lipje, pen en stuklijst (H13 zonder wijziging)", () => {
  it("12 + 12 = 24 vrij; het lipje is 8 × 49; K4 is ten minste 30 hoog", () => {
    const tekst = rij(h2812, "PN1a");
    const vrij = vrijeLengte(AFSTAND_LUS);
    expect(vrij).toBe(24);
    expect(tekst).toContain(`${AFSTAND_LUS} + 12 = ${vrij} vrij; het lipje is ${m(LIPJE_BREEDTE, vrij + LIJMVLAK)} (${vrij} + ${LIJMVLAK})`);
    expect(tekst).toContain(`K4 is daarom ten minste ${LIJMVLAK + 5} hoog (${LIJMVLAK} + 5)`);
    expect(k4Pen()).toBeGreaterThanOrEqual(LIJMVLAK + 5);
  });

  it("de bestaande bouwsteen geeft op de voorwand 2 sluitingen met pen, lipje en lus", () => {
    const s = bouwSluiting({ penAan: "K4", lusOp: "B2", rand: voorwand[0], afstand: AFSTAND_LUS })!;
    expect(s.posities).toHaveLength(2);
    expect(s.pen).toEqual({ lengte: 30, breedte: 7, dikte: 3 });
    expect(s.lipje).toEqual({ breedte: 8, lengte: 49 });
    expect(s.lus.breedte).toBe(LUS_BREEDTE);
    expect(rij(h2812, "PN1a")).toContain(`2 sluitingen: 2 pennen ${m(PEN.lengte, PEN.breedte, PEN.dikte)}, 2 lipjes ${m(s.lipje.breedte, s.lipje.lengte)}, 2 lussen van band ${LUS_BREEDTE}; 0 magneten, 0 inkepingen, 0 regels over veiligheid`);
  });

  it("de uiteinden van de lus: het bovenste 15, het onderste tot de bodem", () => {
    const onderste = K2[1] - k4Pen() - AFSTAND_LUS - lus().afstandSneden / 2;
    expect(rij(h2812, "PN1a")).toContain(`het bovenste 15 lang, het onderste ${g(onderste)} − ${t} = ${g(onderste - t)} lang (tot de bodem)`);
  });
});

describe("PN2: de plaats van de lus", () => {
  it("S3 over de voorwand (204): 44,88 en 159,12; in K4 3,25 verder", () => {
    const tekst = rij(h2812, "PN2");
    const [a, b] = sluitingen(voorwand[0]) as [number, number];
    expect(voorwand[0]).toBe(204);
    expect(tekst).toContain(`voorwand ${g(voorwand[0])} lang: 2 sluitingen op 0,22 × ${g(voorwand[0])} = ${g(a)} en ${g(b)} van de linkerrand`);
    const over = (K4[0] - voorwand[0]) / 2;
    expect(tekst).toContain(`in K4 (${g(K4[0])} lang): ${g(a)} + ${g(over)} = ${g(a + over)} en ${g(b + over)}`);
    // zoals de magneten (MG2): de plaats in de klep is de plaats op de voorwand + de helft van het verschil
    expect(r.magneet!.inKlep[0]!.x - r.magneet!.plaatsen[0]!.x).toBe(over);
  });

  it("Li = 80: de voorwand is 84: 1 sluiting in het midden (S3)", () => {
    const wand = 80 + 2 * t;
    expect(sluitingen(wand)).toEqual([42]);
    expect(rij(h2812, "PN2")).toContain(`Li = 80 (voorwand ${wand}): 1 sluiting op ${g(wand / 2)}`);
  });

  it("Magneetdoos met lade: de opening tot 29,5: K4 zou 15,5 zijn: lager dan 30: melding", () => {
    const lade = berekenTemplate(voorbeeld("magneetLade", "nl"));
    const opening = lade.magneet!.wandOnder!;
    expect(opening).toBe(29.5);
    const k4 = k4Pen(opening);
    expect(k4).toBe(15.5);
    expect(k4).toBeLessThan(LIJMVLAK + 5);
    const tekst = rij(h2812, "PN2");
    expect(tekst).toContain(`de opening voor loopt van 0 tot ${g(opening)}: K4 = ${g(Ho)} − 0,5 − ${ONDER} − ${g(opening)} = ${g(Ho - 0.5 - ONDER - opening)} → ${g(k4)}; dat is lager dan ${LIJMVLAK + 5}: melding`);
    expect(tekst).toContain('de remedie "Maak de opening lager of kies een magneet"');
  });
});

describe("PN3: moment en recept", () => {
  it("nu: 10 stappen, met de stap magneten na het skelet van de bak", () => {
    const stappen = handleidingStappen(o, r).map((s) => s.id.split(":")[0]);
    expect(stappen).toEqual(["karton", "bak.skelet", "bak.magneet", "bak.buiten", "bak.binnen", "kast.buiten", "kast.binnenScharnier", "kast.binnen", "samen.bakOpKast", "klaar"]);
  });

  it("voorstel: ook 10 stappen; de sluiting na het scharnier binnen en vóór de twee binnenkanten (S6, S10)", () => {
    const tekst = rij(h2812, "PN3");
    expect(tekst).toContain("heeft 10 stappen (met magneet ook 10)");
    const volgorde = ["1 karton", "2 bak: skelet", "3 bak: buiten", "4 kast: buiten", "5 kast: scharnier binnen", "6 sluiting", "7 bak: binnen", "8 kast: binnen", "9 de bak op de kast", "10 klaar"];
    let vorige = -1;
    for (const s of volgorde) {
      const i = tekst.indexOf(s, vorige + 1);
      expect(i, s).toBeGreaterThan(vorige);
      vorige = i;
    }
    // SU2a: vijf handelingen
    expect(tekst).toContain("(a sneden in de voorwand, b de band door de sneden, c de band binnen vastlijmen, d het lipje met de pen op K4, e de proef in de stand dicht)");
    expect(tekst).toContain('De stap "magneten" vervalt.');
  });
});

describe("MF1: paar en strook", () => {
  const omslag = o.instellingen.o!;
  const BREED = 10;
  const DIK = 0.5;
  const lengte = rondKarton(K4[0] - 2 * (omslag + 2), "in");
  const midden = omslag + BREED / 2 + 2;

  it("de lengte is de vrije rand − 2 × (15 + 2) = 176,5; het midden ligt 22 van de vrije rand", () => {
    const tekst = rij(h2813, "MF1");
    expect(omslag).toBe(15);
    expect(lengte).toBe(176.5);
    expect(tekst).toContain(`de vrije rand is ${g(K4[0])}: ${g(K4[0])} − ${2 * (omslag + 2)} = ${g(lengte)}; 2 stroken ${m(lengte, BREED)}`);
    expect(midden).toBe(22);
    expect(tekst).toContain(`het midden van de strook ligt ${omslag} + ${BREED} ÷ 2 + 2 = ${midden} van de vrije rand van K4`);
    expect(tekst).toContain(`Een strook is ${BREED} breed en ${g(DIK)} dik`);
  });

  it("in K4 van 17 tot 193,5; op de voorwand van 13,75 tot 190,25, het midden op 22,5", () => {
    const tekst = rij(h2813, "MF1");
    const begin = omslag + 2;
    expect(tekst).toContain(`In K4: van ${begin} tot ${g(begin + lengte)} van de rand, het midden ${midden} van de vrije rand (van ${midden - BREED / 2} tot ${midden + BREED / 2})`);
    const over = (K4[0] - voorwand[0]) / 2;
    // MG13: de vrije rand van K4 ligt 0,5 boven de onderkant van de voorwand
    const vrij = r.magneet!.grenzen.vrij;
    expect(vrij).toBe(0.5);
    expect(tekst).toContain(`Op de voorwand (${g(voorwand[0])} lang): van ${g(begin - over)} tot ${g(begin - over + lengte)}, het midden op ${g(vrij)} + ${midden} = ${g(vrij + midden)} boven de onderkant`);
  });

  it("de strook ligt buiten de omslag van het linnen (H2.1 en MF2 gaan voor het plan, V254)", () => {
    expect(h2813).toContain("H2.1 en MF2 gaan voor: de strook ligt buiten de omslag (MF1, V254).");
    expect(midden - BREED / 2).toBeGreaterThanOrEqual(omslag + 2);
    expect(rij(h2813, "V254")).toContain(`lengte = de vrije rand − 2 × ${omslag + 2} (${g(lengte)} in plaats van ${g(K4[0] - 20)})`);
  });
});

describe("MF1a: de diepte van de kast", () => {
  it("nu 118,5; met folie van 0,5 aan twee kanten 119,5", () => {
    const tekst = rij(h2813, "MF1a");
    expect(g(Wo)).toBe("114,4");
    expect(rondKarton(Wo + 2 * t, "om")).toBe(K1[1]);
    const metFolie = rondKarton(Wo + 2 * t + 2 * 0.5, "om");
    expect(metFolie).toBe(119.5);
    expect(tekst).toContain(`${g(Wo)} + ${2 * t} + 2 × 0,5 = ${g(Wo + 2 * t + 1)} → ${g(metFolie)}: K1 = K3 = ${m(K1[0], metFolie)} (met magneet: ${g(K1[1])})`);
    expect(tekst).toContain("K2 en K4 veranderen niet");
  });
});

describe("MF2: de tussenlaag", () => {
  it("de lagen van de kern (MG7): papier 0,2, linnen 0,3, binnenvel 0,2, speling 0,1", () => {
    expect(lagen).toEqual({ papier: 0.2, linnen: 0.3, binnenvel: 0.2, speling: 0.1 });
    // de magneten van de Magneetdoos liggen nu onder de omslag: 0,8
    expect(r.magneet!.tussenlaag).toBe(0.8);
  });

  it("buiten de omslag 0,5: geen melding; onder de omslag 0,8; met papier van 0,3 0,7; op het papier 0,1", () => {
    const tekst = rij(h2813, "MF2");
    const buiten = lagen.papier + lagen.binnenvel + lagen.speling;
    const onder = buiten + lagen.linnen;
    expect(tekst).toContain(`${g(lagen.papier)} (papier van de bak) + ${g(lagen.binnenvel)} (binnenvel van de kast) + ${g(lagen.speling)} = ${g(buiten)}: geen melding`);
    expect(buiten).toBeLessThanOrEqual(0.5);
    expect(tekst).toContain(`${g(lagen.papier)} + ${g(lagen.linnen)} + ${g(lagen.binnenvel)} + ${g(lagen.speling)} = ${g(onder)}: melding`);
    expect(onder).toBeGreaterThan(0.5);
    expect(tekst).toContain(`Met papier van 0,3: 0,3 + 0,3 + ${g(lagen.speling)} = ${g(0.3 + 0.3 + lagen.speling)}: melding`);
    expect(tekst).toContain(`Op het papier: ${g(lagen.speling)}.`);
    expect(tekst).toContain('de remedie "Leg de folie op het papier"');
    // de botsing met het plan: een strook langs de vrije rand ligt onder de omslag
    expect(h2813).toContain(`de tussenlaag is daar ${g(lagen.papier)} + ${g(lagen.linnen)} + ${g(lagen.binnenvel)} + ${g(lagen.speling)} = ${g(onder)} (MG7, V9)`);
  });
});

describe("MF3: stuklijst, voorblad en recept", () => {
  it("de regel van de stuklijst, geen regel over veiligheid, vijf handelingen", () => {
    const tekst = rij(h2813, "MF3");
    expect(tekst).toContain('"2 stroken magneetfolie 176,5 × 10"');
    expect(tekst).toContain('"2 stroken zelfklevende magneetfolie 176,5 × 10"');
    expect(tekst).toContain("Het voorblad krijgt geen regel over veiligheid (MG11 geldt alleen voor magneten)");
    for (const a of ["(a)", "(b)", "(c)", "(d)", "(e)"]) expect(tekst, a).toContain(a);
    expect(tekst).toContain("(22 uit de vrije rand, 17 van elk eind)");
    expect(tekst).toContain("2 stroken, 0 magneten, 0 inkepingen, 0 regels over veiligheid; 10 stappen (zoals met magneet); de stap folie heeft 5 beelden (de stap magneten heeft er 7)");
  });

  it("V256 en V257: waar folie te kiezen is en hoe zij in het bestand staat (G21)", () => {
    expect(rij(h2813, "V256")).toContain("Alleen bij de sluiting van de Magneetdoos");
    const v = rij(h2813, "V257");
    for (const s of ["`Magneet.paar`", '"folie"', "`Magneet.opPapier`", "Een bestand van 0.8.8 heeft deze waarden niet en opent gelijk"]) expect(v, s).toContain(s);
    // nu: het paar van de Magneetdoos is magneet + magneet
    expect(r.magneet!.paar).toBe("magneet");
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Stap C: de kern (na het akkoord van STOP 1)
// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

const met = (sluiting: Sluiting, basis: Ontwerp = o): Ontwerp => ({ ...basis, sluiting });
/** De verplichte velden van een sluiting (H13): het aantal automatisch, de pen 30 lang. */
const S0 = { aantal: "auto", penLengte: 30 } as const;
const PEN_LUS: Sluiting = { ...S0, soort: "pen" };
const FOLIE: Sluiting = { ...S0, soort: "magneet", magneet: { vorm: "blok", l: 10, b: 10, d: 0.5, paar: "folie", symmetrisch: true } };
const kartonVan = (x: ReturnType<typeof berekenTemplate>, code: string) => {
  const k = x.karton.find((y) => y.code === code)!;
  return { maat: [k.lengte, k.breedte], inkepingen: k.inkepingen?.length ?? 0 };
};
const ids = (x: Ontwerp) => handleidingStappen(x, berekenTemplate(x)).map((s) => s.id.split(":")[0]);

describe("PN1 (kern): de Magneetdoos met pen en lus", () => {
  const op = met(PEN_LUS);
  const rp = berekenTemplate(op);

  it("K4 is afgeleid 45; de andere platen en de buitenmaat blijven gelijk", () => {
    expect(rp.afgeleid.K4).toBe(45);
    expect(kartonVan(rp, "K4").maat).toEqual([210.5, 45]);
    for (const c of ["A", "B", "C", "K1", "K2", "K3"]) expect(kartonVan(rp, c).maat, c).toEqual(kartonVan(r, c).maat);
    expect(rp.buitenmaat).toEqual(r.buitenmaat);
    expect(rp.meldingen).toEqual([]);
  });

  it("geen magneten, geen inkepingen; wel een sluiting met pen, lipje en lus (H13)", () => {
    expect(rp.magneet).toBeUndefined();
    expect(rp.hulpmiddelen ?? []).toEqual([]);
    expect(kartonVan(rp, "B").inkepingen + kartonVan(rp, "K4").inkepingen).toBe(0);
    expect(rp.sluiting).toMatchObject({ penAan: "K4", lusOp: "B2", rand: 204, vrijeLengte: 24, vastgezet: false, pen: { lengte: 30, breedte: 7, dikte: 3 }, lipje: { breedte: 8, lengte: 49 }, lus: { afstandSneden: 10, snedeLengte: 7, hoogte: 4, breedte: 6 } });
    expect(rp.sluiting!.posities.map(g)).toEqual(["44,88", "159,12"]);
  });

  it("3D: de lus ligt op de buitenkant van de voorwand, 15,5 boven haar onderkant en 12 onder de vrije rand van K4", () => {
    const wand = rp.blokken.find((b) => b.id === "B2")!;
    const klep = rp.blokken.find((b) => b.id === "K4")!;
    const blokken = sluitingBlokken(rp);
    expect(blokken.map((b) => b.id)).toEqual(["pen1", "lipje1", "lus1", "lus1a", "lus1b", "pen2", "lipje2", "lus2", "lus2a", "lus2b"]);
    const midden = (id: string, as: number) => {
      const b = blokken.find((x) => x.id === id)!;
      return (b.min[as]! + b.max[as]!) / 2;
    };
    expect(g(klep.min[1]! - wand.min[1]!)).toBe("27,5");
    for (const n of [1, 2]) {
      expect(g(midden(`lus${n}`, 1) - wand.min[1]!), `lus${n}`).toBe("15,5");
      expect(g(klep.min[1]! - midden(`pen${n}`, 1)), `pen${n}`).toBe("12");
      // de sneden: de pootjes van de lus op 10,5 en 20,5
      expect([`lus${n}a`, `lus${n}b`].map((id) => g(midden(id, 1) - wand.min[1]!))).toEqual(["10,5", "20,5"]);
      // op de buitenkant van de voorwand (z naar voren)
      expect(blokken.find((b) => b.id === `pen${n}`)!.min[2]!).toBeGreaterThanOrEqual(wand.max[2]! - 1e-9);
      // het lipje: van de vrije rand van K4 24 naar beneden
      const lip = blokken.find((b) => b.id === `lipje${n}`)!;
      expect([g(lip.max[1]! - klep.min[1]!), g(lip.max[1]! - lip.min[1]!)]).toEqual(["0", "24"]);
    }
    // PN2 (V252): de voorwand is de bron: de plaats telt vanaf haar linkerrand
    expect(g(midden("lus1", 0) - wand.min[0]!)).toBe("44,88");
    expect(g(midden("lus2", 0) - wand.min[0]!)).toBe("159,12");
    expect(g(midden("lus1", 0) - klep.min[0]!)).toBe("48,13");
  });

  it("de invarianten en de beweging: geen fout", () => {
    expect(invarianten(rp)).toEqual([]);
  });

  it("K4 is vrij te geven (MG15); te hoog voor de lus, of lager dan 30: een melding met de waarden", () => {
    const vast = (K4: number) => berekenTemplate({ ...op, parameters: { ...op.parameters, K4: { waarde: K4, bron: "gebruiker", status: "vastgezet" } } });
    expect(vast(40).meldingen).toEqual([]);
    expect(vast(40).afgeleid.K4).toBe(40);
    expect(vast(72).meldingen).toEqual([{ code: "pen-lus-plaats", waarden: { K4: 72, max: 45, minimum: 30 } }]);
    expect(vast(25).meldingen).toEqual([{ code: "pen-lus-plaats", waarden: { K4: 25, max: 45, minimum: 30 } }]);
  });

  it("het aantal en de versleepte plaatsen van H13 gelden (SG6)", () => {
    expect(berekenTemplate(met({ ...S0, soort: "pen", aantal: 3 })).sluiting!.posities).toHaveLength(3);
    const vast = berekenTemplate(met({ ...S0, soort: "pen", posities: [50, 150] })).sluiting!;
    expect([vast.posities, vast.vastgezet]).toEqual([[50, 150], true]);
    // SP1: 0 sluitingen = geen pen en geen lus; K4 blijft laag (de soort is pen en lus)
    const nul = berekenTemplate(met({ ...S0, soort: "pen", aantal: 0 }));
    expect(nul.sluiting).toBeUndefined();
  });

  it("de soort \"geen\" en de standaard (magneet) veranderen niet (G21)", () => {
    expect(berekenTemplate(met({ ...S0, soort: "geen" })).afgeleid.K4).toBe(72);
    expect(berekenTemplate(met({ ...S0, soort: "geen" })).sluiting).toBeUndefined();
    expect(berekenTemplate(met({ ...S0, soort: "magneet" }))).toEqual(r);
  });
});

describe("PN2 (kern): de plaats van de lus", () => {
  it("Li = 80: één sluiting in het midden van de voorwand", () => {
    const klein = berekenTemplate(met(PEN_LUS, { ...o, parameters: { ...o.parameters, Li: { waarde: 80, bron: "gebruiker", status: "vastgezet" } } }));
    expect(klein.sluiting!.posities).toEqual([42]);
  });

  it("Magneetdoos met lade: K4 zou 15,5 zijn: de melding met de remedie", () => {
    const lade = berekenTemplate(met(PEN_LUS, voorbeeld("magneetLade", "nl")));
    expect(lade.afgeleid.K4).toBe(15.5);
    expect(lade.meldingen.filter((x) => x.code.startsWith("pen-lus"))).toEqual([{ code: "pen-lus-plaats", waarden: { K4: 15.5, max: 15.5, minimum: 30, opening: 29.5 } }]);
  });

  it("een lage opening in de voorwand: de lus ligt erboven, in het stuk van de wand", () => {
    // een lade van 10 hoog onderin: de opening loopt tot 9,5 + de tussenbodem
    const basis = voorbeeld("magneetLade", "nl");
    const inhoud = structuredClone(basis.modulair!.ruimte.inhoud!);
    (inhoud["0.0"]![0] as { hoogte: { waarde: number } }).hoogte.waarde = 12;
    const laag = berekenTemplate(met(PEN_LUS, { ...basis, modulair: { ...basis.modulair!, ruimte: { ...basis.modulair!.ruimte, inhoud } } }));
    const opening = Math.max(...(laag.modulair!.openingen ?? []).filter((x) => x.kant === "voor").map((x) => x.z1));
    expect(laag.afgeleid.K4).toBe(rondKarton(Ho - 0.5 - ONDER - opening, "om"));
    expect(laag.afgeleid.K4).toBeGreaterThanOrEqual(30);
    expect(laag.meldingen.filter((x) => x.code.startsWith("pen-lus"))).toEqual([]);
    const s = laag.sluiting!;
    const wand = laag.blokken.find((b) => b.id === s.lusOp)!;
    expect(wand, s.lusOp).toBeDefined();
    const lus = sluitingBlokken(laag).find((b) => b.id === "lus1a")!;
    // de onderste snede ligt ten minste 10 boven de opening
    const onder = laag.blokken.find((b) => b.id === "K1")!.max[1]!;
    expect((lus.min[1]! + lus.max[1]!) / 2 - onder).toBeGreaterThanOrEqual(opening + 10 - 1e-9);
    expect(invarianten(laag)).toEqual([]);
  });
});

describe("PN3 (kern): de stappen van de handleiding", () => {
  it("10 stappen: de sluiting na het scharnier binnen en vóór de twee binnenkanten", () => {
    const op = met(PEN_LUS);
    expect(ids(op)).toEqual(["karton", "bak.skelet", "bak.buiten", "kast.buiten", "kast.binnenScharnier", "kast.sluiting", "bak.binnen", "kast.binnen", "samen.bakOpKast", "klaar"]);
    const rp = berekenTemplate(op);
    expect(dekking(op, rp)).toEqual([]);
    expect(volgordeFouten(op, rp)).toEqual([]);
  });
});

describe("MF1, MF1a (kern): de Magneetdoos met magneetfolie", () => {
  const of = met(FOLIE);
  const rf = berekenTemplate(of);

  it("één paar stroken van 176,5 × 10 × 0,5, het midden 22 van de vrije rand; geen inkeping", () => {
    expect(rf.magneet).toMatchObject({ paar: "folie", vorm: "blok", l: 176.5, b: 10, d: 0.5, wand: "B2", klep: "K4", plaatsen: [{ x: 102, y: 22.5 }], inKlep: [{ x: 105.25, y: 22 }], vastgezet: false });
    expect(rf.magneet!.inkeping).toBeUndefined();
    expect(kartonVan(rf, "B").inkepingen + kartonVan(rf, "K4").inkepingen).toBe(0);
    expect(rf.meldingen).toEqual([]);
  });

  it("de kast is 2 × 0,5 dieper: K1 = K3 = 210,5 × 119,5; K2 en K4 blijven", () => {
    expect(kartonVan(rf, "K1").maat).toEqual([210.5, 119.5]);
    expect(kartonVan(rf, "K3").maat).toEqual([210.5, 119.5]);
    for (const c of ["A", "B", "C", "K2", "K4"]) expect(kartonVan(rf, c).maat, c).toEqual(kartonVan(r, c).maat);
  });

  it("3D: twee stroken op het bord, tegenover elkaar; geen botsing en geen fout van een invariant", () => {
    const [opWand, opKlep] = magneetBlokken(rf);
    const wand = rf.blokken.find((b) => b.id === "B2")!;
    const klep = rf.blokken.find((b) => b.id === "K4")!;
    expect([opWand!.id, opWand!.code, opKlep!.id, opKlep!.code]).toEqual(["magneet1", "magneetfolie", "magneet1k", "magneetfolie"]);
    const maat = (b: typeof wand) => [0, 1, 2].map((i) => g(b.max[i]! - b.min[i]!));
    expect(maat(opWand!)).toEqual(["176,5", "10", "0,5"]);
    expect(maat(opKlep!)).toEqual(["176,5", "10", "0,5"]);
    // op het bord, niet erin
    expect(opWand!.min[2]!).toBeCloseTo(wand.max[2]!, 6);
    expect(opKlep!.max[2]!).toBeCloseTo(klep.min[2]!, 6);
    expect(opWand!.max[2]!).toBeLessThanOrEqual(opKlep!.min[2]! + 1e-9);
    // recht tegenover elkaar (MG2)
    for (const i of [0, 1]) expect(opWand!.min[i]!).toBeCloseTo(opKlep!.min[i]!, 6);
    expect(g(opKlep!.min[0]! - klep.min[0]!)).toBe("17");
    expect(g(opKlep!.min[1]! - klep.min[1]!)).toBe("17");
    expect(g(opWand!.min[0]! - wand.min[0]!)).toBe("13,75");
    expect(invarianten(rf)).toEqual([]);
  });

  it("de dikte is vrij te geven; de kast volgt", () => {
    const dik = berekenTemplate(met({ ...S0, soort: "magneet", magneet: { ...FOLIE.magneet!, d: 0.8 } }));
    // 114,4 + 4 + 1,6 = 120
    expect(kartonVan(dik, "K1").maat).toEqual([210.5, 120]);
    expect(dik.magneet!.d).toBe(0.8);
  });

  it("boven een opening in de voorwand (MG20): Magneetdoos met lade", () => {
    const lade = berekenTemplate(met(FOLIE, voorbeeld("magneetLade", "nl")));
    // de opening loopt tot 29,5; de rand van de strook ligt 5 erboven: het midden op 29,5 + 10 = 39,5 → 40
    expect(lade.magneet!.plaatsen).toEqual([{ x: 102, y: 40 }]);
    expect(lade.meldingen.filter((x) => /magneet|folie/.test(x.code))).toEqual([]);
  });
});

describe("MF2 (kern): de tussenlaag van folie", () => {
  const invoer = (extra: Partial<Parameters<typeof bouwMagneet>[0]> = {}) =>
    bouwMagneet({ sluiting: FOLIE, wand: { id: "B2", lengte: 204, hoogte: 72 }, klep: { id: "K4", lengte: 210.5, hoogte: 72 }, vrij: 0.5, t: 2, p: 0.2, l: 0.3, speling: 0.1, ...extra });

  it("buiten de omslag: 0,2 + 0,2 + 0,1 = 0,5: geen melding", () => {
    const b = invoer();
    expect(b.magneet.lagen).toEqual({ papier: 0.2, linnen: 0, binnenvel: 0.2, speling: 0.1 });
    expect(b.magneet.tussenlaag).toBe(0.5);
    expect(b.meldingen).toEqual([]);
  });

  it("onder de omslag gesleept (10,5 van de vrije rand): 0,8: de melding met de remedie", () => {
    const b = invoer({ sluiting: { ...FOLIE, magneet: { ...FOLIE.magneet!, plaatsen: [{ x: 102, y: 11 }] } } });
    expect(b.magneet.vastgezet).toBe(true);
    expect(b.magneet.inKlep).toEqual([{ x: 105.25, y: 10.5 }]);
    expect(b.magneet.tussenlaag).toBe(0.8);
    expect(b.meldingen).toEqual([{ code: "folie-tussenlaag", waarden: { tussenlaag: 0.8, max: 0.5 } }]);
  });

  it("papier van 0,3: 0,7: melding", () => {
    const b = invoer({ p: 0.3 });
    expect(b.magneet.tussenlaag).toBe(0.7);
    expect(b.meldingen.map((x) => x.code)).toEqual(["folie-tussenlaag"]);
  });

  it("op het papier (de remedie): alleen de speling; zelfklevende folie", () => {
    const b = invoer({ p: 0.3, sluiting: { ...FOLIE, magneet: { ...FOLIE.magneet!, opPapier: true } } });
    expect(b.magneet.tussenlaag).toBe(0.1);
    expect(b.magneet.opPapier).toBe(true);
    expect(b.meldingen).toEqual([]);
    expect(b.hulpmiddelen).toEqual([{ code: "magneetfolie", lengte: 176.5, breedte: 10, aantal: 2, dikte: 0.5, zelfklevend: true }]);
  });
});

describe("MF3 (kern): stuklijst en stappen", () => {
  it("de regel van de stuklijst, in beide talen", () => {
    const rf = berekenTemplate(met(FOLIE));
    expect(rf.hulpmiddelen).toEqual([{ code: "magneetfolie", lengte: 176.5, breedte: 10, aantal: 2, dikte: 0.5 }]);
    expect(hulpmiddelTekst(rf.hulpmiddelen![0]!, "nl")).toBe("2 stroken magneetfolie 176,5 × 10");
    expect(hulpmiddelTekst(rf.hulpmiddelen![0]!, "en")).toBe("2 strips of magnetic sheet 176.5 × 10");
    const zelf = berekenTemplate(met({ ...FOLIE, magneet: { ...FOLIE.magneet!, opPapier: true } }));
    expect(hulpmiddelTekst(zelf.hulpmiddelen![0]!, "nl")).toBe("2 stroken zelfklevende magneetfolie 176,5 × 10");
    expect(hulpmiddelTekst(zelf.hulpmiddelen![0]!, "en")).toBe("2 strips of self-adhesive magnetic sheet 176.5 × 10");
    expect(hulpmiddelTekst({ code: "magneetfolie", lengte: 100, breedte: 10, aantal: 1, dikte: 0.5 }, "nl")).toBe("1 strook magneetfolie 100 × 10");
  });

  it("onder het papier: 10 stappen zoals met magneten (de stap vóór het bekleden, MG8)", () => {
    const of = met(FOLIE);
    expect(ids(of)).toEqual(ids(o));
    const rf = berekenTemplate(of);
    expect(dekking(of, rf)).toEqual([]);
    expect(volgordeFouten(of, rf)).toEqual([]);
  });

  it("op het papier: de stap komt na het bekleden, vóór \"de bak op de kast\"", () => {
    const op = met({ ...FOLIE, magneet: { ...FOLIE.magneet!, opPapier: true } });
    expect(ids(op)).toEqual(["karton", "bak.skelet", "bak.buiten", "bak.binnen", "kast.buiten", "kast.binnenScharnier", "kast.binnen", "bak.magneet", "samen.bakOpKast", "klaar"]);
    const rp = berekenTemplate(op);
    expect(dekking(op, rp)).toEqual([]);
    expect(volgordeFouten(op, rp)).toEqual([]);
  });
});

describe("V258 (stap D): de dikte van de folie in de bediening", () => {
  it("het regeldocument noemt V258 met de grenzen 0,3 en 1,5 en het voorbeeld 0,8 → 120", () => {
    const r258 = rij(h2813, "V258");
    // stap I: het besluit staat er zonder "voorlopig" (akkoord bij STOP 2)
    expect(r258).toContain("akkoord van de gebruiker bij STOP 2");
    expect(r258).toContain("0,3 tot 1,5");
    expect(r258).toContain("210,5 × 120");
    const dik = berekenTemplate(met({ ...FOLIE, magneet: { ...FOLIE.magneet!, d: 0.8 } }));
    expect(dik.karton.find((k) => k.code === "K1")).toMatchObject({ lengte: 210.5, breedte: 120 });
  });
});

describe("G21, MT51 (kern): het bestand", () => {
  const rond = (x: Ontwerp) => {
    const gelezen = leesOntwerp(schrijfOntwerp(x));
    if (!gelezen.ok) throw new Error(JSON.stringify(gelezen));
    return gelezen.ontwerp;
  };

  it("pen en lus en folie (met opPapier) gaan heen en terug door het bestand", () => {
    expect(rond(met(PEN_LUS)).sluiting).toEqual(PEN_LUS);
    expect(rond(met(FOLIE)).sluiting).toEqual(FOLIE);
    const opPapier: Sluiting = { ...FOLIE, magneet: { ...FOLIE.magneet!, opPapier: true } };
    expect(rond(met(opPapier)).sluiting).toEqual(opPapier);
    expect(berekenTemplate(rond(met(FOLIE)))).toEqual(berekenTemplate(met(FOLIE)));
  });

  it("een bestand van 0.8.8 (zonder de nieuwe waarden) opent met dezelfde uitvoer", () => {
    const oud = rond(o);
    expect(oud.sluiting).toBeUndefined();
    expect(berekenTemplate(oud)).toEqual(r);
    const staal: Sluiting = { ...S0, soort: "magneet", magneet: { vorm: "schijf", l: 10, b: 10, d: 1, paar: "staal", symmetrisch: true } };
    expect(rond(met(staal)).sluiting).toEqual(staal);
  });

  it("de magneet op een module (MG22–MG24) kent geen folie (V256)", () => {
    const tekst = schrijfOntwerp(voorbeeld("sieradendoosVanger", "nl")).replace(/"paar":\s*"magneet"/, '"paar":"folie"');
    expect(tekst).toContain('"paar":"folie"');
    expect(leesOntwerp(tekst).ok).toBe(false);
  });
});

// ───────────────────────────────────────────────────────────────────────────────────────────────────
// Stap E: de handleiding (de recepten van PN3 en MF3)
// ───────────────────────────────────────────────────────────────────────────────────────────────────

const OP_PAPIER: Sluiting = { ...FOLIE, magneet: { ...FOLIE.magneet!, opPapier: true } };
// W1: elk model één keer, zonder camera (0,1 s per ontwerp)
const modellen = new Map<Sluiting, { o: Ontwerp; r: ReturnType<typeof berekenTemplate> } & ReturnType<typeof maakBeeldmodel>>();
const modelVan = (s: Sluiting) => {
  if (!modellen.has(s)) {
    const x = met(s);
    const rx = berekenTemplate(x);
    modellen.set(s, { o: x, r: rx, ...maakBeeldmodel(x, rx, { camera: false }) });
  }
  return modellen.get(s)!;
};
const nl = teksten("nl");
const en = teksten("en");

describe("PN3 (handleiding): het recept van pen en lus op de Magneetdoos", () => {
  const stap = () => modelVan(PEN_LUS).model.stappen.find((s) => s.id === "kast.sluiting")!;

  it("de stap heeft 6 beelden: sneden, band door de sneden, band vast, pen op het lipje (V894), lipje op K4, proef; geen terugval (N45)", () => {
    const { fouten } = modelVan(PEN_LUS);
    expect(fouten).toEqual([]);
    expect(stap().beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.snedenPlaats", "beeld.lusDoor", "beeld.lusVast", "beeld.penOpLipje", "beeld.lipjePen", "beeld.sluitProef"]);
    expect(stap().beelden.map((b) => b.soort)).toEqual(["snijden", "plaatsen", "lijmen", "plaatsen", "plaatsen", "controleren"]);
  });

  it("a–c tonen de bak alleen (de lus zit op B2 en de bak zit nog niet vast); e toont de kast plat met K4", () => {
    const [a, b, c, , d, e] = stap().beelden;
    for (const x of [a!, b!, c!]) {
      expect(x.groep, x.id).toBe("bak");
      expect(x.werkstuk, x.id).toBe("bak");
      const codes = new Set(x.delen.map((z) => z.blok.id));
      for (const id of ["A", "B1", "B2", "C1", "C2"]) expect(codes.has(id), `${x.id} ${id}`).toBe(true);
      expect([...codes].filter((id) => /^K\d$/.test(id)), x.id).toEqual([]);
    }
    expect(d!.werkstuk).toBeUndefined();
    expect(d!.delen.filter((z) => /^K\d$/.test(z.blok.id)).map((z) => z.blok.id).sort()).toEqual(["K1", "K2", "K3", "K4"]);
    expect(d!.delen.some((z) => z.blok.id === "B2")).toBe(false);
    // de kast ligt plat: K4 is zo dik als het bord
    const k4 = d!.delen.find((z) => z.blok.id === "K4")!.blok;
    expect(k4.max[1] - k4.min[1]).toBeCloseTo(t, 6);
    // de proef: de hele doos dicht, de bak los in de kast
    const ids = new Set(e!.delen.map((z) => z.blok.id));
    for (const id of ["A", "B2", "K1", "K4"]) expect(ids.has(id), id).toBe(true);
  });

  // O-096-44 (0.9.7, stap C1; V663): de zin noemde de breedte van het band (6); de snede is de lusbreedte + 1 = 7 (S5)
  it("de zinnen noemen 4 sneden van 7 in B, 10 uit elkaar; het lipje van 24 op K4", () => {
    const [a, , , , d] = stap().beelden;
    expect(zinTekst(nl, a!.zin)).toBe("Snijd 4 sneden (7 mm) in B: midden 45 van elk eind, 10 ertussen.");
    expect(zinTekst(nl, d!.zin)).toBe("Lijm het lipje met de pen 25 mm op K4; 24 mm blijft vrij.");
    for (const b of stap().beelden) for (const tk of [nl, en]) expect(zinTekst(tk, b.zin)).not.toMatch(/\{\w+\}|beeld\./);
  });

  it("V260: in beeld c zijn de uiteinden van één lus het actiedeel, met het symbool × 2", () => {
    const c = stap().beelden[2]!;
    const einden = c.delen.filter((z) => z.blok.id.endsWith("-eind"));
    expect(einden.length).toBe(4);
    expect(einden.filter((z) => z.rol === "actie").length).toBe(2);
    expect(c.symbolen).toContainEqual({ soort: "herhaal", tekst: "× 2" });
    // de lijm ligt onder alle vier de uiteinden
    expect(c.lijm.length).toBe(4);
  });
});

describe("MF3 (handleiding): het recept van de magneetfolie", () => {
  const stap = (s: Sluiting) => modelVan(s).model.stappen.find((x) => x.id === "bak.magneet")!;
  // (V702, 0.9.7: de magneetfolie staat onder Onderdelen)
  const hulp = (s: Sluiting) => [...(stap(s).nodig.onderdelen ?? []), ...stap(s).nodig.hulp].map((h) => zinTekst(nl, h));

  it("onder het papier: 5 beelden (de stap magneten heeft er 7); de kop is 'Bak: magneetfolie'", () => {
    expect(modelVan(FOLIE).fouten).toEqual([]);
    const s = stap(FOLIE);
    expect(s.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.folieAftekenen", "beeld.folieLijmen", "beeld.folieTweede", "beeld.folieKlep", "beeld.folieProef"]);
    expect(s.beelden.map((b) => b.soort)).toEqual(["controleren", "plaatsen", "plaatsen", "plaatsen", "controleren"]);
    const hs = handleidingStappen(modelVan(FOLIE).o, modelVan(FOLIE).r).find((x) => x.id === "bak.magneet")!;
    expect(hs.kop.sleutel).toBe("hkop.magneetfolie");
    expect(hs.uitleg.sleutel).toBe("huitleg.magneetfolie");
    // met magneten: 7 beelden en de oude kop (G21)
    const mag = maakBeeldmodel(o, r, { camera: false }).model.stappen.find((x) => x.id === "bak.magneet")!;
    expect(mag.beelden.length).toBe(7);
    expect(handleidingStappen(o, r).find((x) => x.id === "bak.magneet")!.kop.sleutel).toBe("hkop.magneet");
  });

  it("(a) aftekenen: de omtrek van de strook op B2 en op K4, 22,5 en 22 hoog, op de middenlijn", () => {
    const a = stap(FOLIE).beelden[0]!;
    expect(zinTekst(nl, a.zin)).toBe("Teken op B2 en K4 de strook af: op de middenlijn, 22,5 en 22 hoog.");
    expect(zinTekst(en, a.zin)).toBe("Mark the strip on B2 and K4: on the centre line, 22.5 and 22 up.");
    expect(a.richtlijnen.length).toBe(8);
    expect(a.middenlijnen?.length).toBe(2);
    expect(a.maten.map((x) => [x.naam, x.waarde])).toEqual([["hoog", 22.5], ["hoog", 22]]);
    expect(a.symbolen.map((x) => x.soort)).toEqual(["merk", "meetNa"]);
    // de omtrek op de voorwand: 176,5 × 10
    const xs = a.richtlijnen.slice(0, 4).flatMap((l) => [l.van[0], l.naar[0]]);
    const ys = a.richtlijnen.slice(0, 4).flatMap((l) => [l.van[1], l.naar[1]]);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(176.5, 6);
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(10, 6);
  });

  it("(b) lijm op B2 onder strook 1; (c) strook 2 op strook 1 met een merk; (d) lijm op K4; (e) K4 tegen B2", () => {
    const [, b, c, d, e] = stap(FOLIE).beelden;
    expect(b!.lijm.map((l) => l.blok)).toEqual(["B2"]);
    expect(b!.pijlen.length).toBe(1);
    expect(c!.delen.filter((z) => z.blok.code === "magneetfolie").length).toBe(2);
    expect(c!.delen.filter((z) => z.blok.code === "merk").length).toBe(1);
    expect(c!.symbolen.map((x) => x.soort)).toEqual(["merk"]);
    expect(d!.lijm.map((l) => l.blok)).toEqual(["K4"]);
    expect(zinTekst(nl, d!.zin)).toBe("Lijm de tweede strook op K4, binnen de lijnen, met het merk naar de plaat.");
    expect(zinTekst(nl, e!.zin)).toBe("Houd K4 tegen B2 en controleer vóór het bekleden of de stroken aantrekken.");
    // (e) de voorklep staat rechtop tegen de voorwand, met de twee stroken ertussen
    const k4 = e!.delen.find((z) => z.blok.id === "K4")!.blok;
    const b2 = e!.delen.find((z) => z.blok.id === "B2")!.blok;
    expect(k4.min[2] - b2.max[2]).toBeCloseTo(2 * 0.5, 6);
  });

  it("de regel onder Nodig: '2 stroken magneetfolie 176,5 × 10'; lijm en droogtijd", () => {
    expect(hulp(FOLIE)).toContain("2 stroken magneetfolie 176,5 × 10");
    expect(stap(FOLIE).nodig.hulp.map((h) => h.sleutel)).toContain("hulp.lijm");
    expect(stap(FOLIE).nodig.drogen).toBeDefined();
  });

  it("op het papier (MF2, V259): 6 beelden; zelfklevend: geen lijm, geen gewicht, geen droogtijd", () => {
    expect(modelVan(OP_PAPIER).fouten).toEqual([]);
    const s = stap(OP_PAPIER);
    expect(s.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.folieAftekenenWand", "beeld.folieLijmenPlakken", "beeld.folieTweede", "beeld.folieAftekenenKlep", "beeld.folieKlepPlakken", "beeld.folieProefDicht"]);
    expect(hulp(OP_PAPIER)).toContain("2 stroken zelfklevende magneetfolie 176,5 × 10");
    const sleutels = s.nodig.hulp.map((h) => h.sleutel);
    expect(sleutels).not.toContain("hulp.lijm");
    expect(sleutels).not.toContain("hulp.gewicht");
    expect(s.nodig.drogen).toBeUndefined();
    for (const b of s.beelden) expect(b.lijm, b.id).toEqual([]);
    // d en e tonen de kast plat (haar eigen tafereel); de proef toont de doos dicht
    const [, , , d, e, f] = s.beelden;
    for (const x of [d!, e!]) {
      expect(x.werkstuk, x.id).toBe("kast");
      expect(x.delen.filter((z) => /^K\d$/.test(z.blok.id)).length, x.id).toBe(4);
      expect(x.delen.some((z) => z.blok.id === "B2"), x.id).toBe(false);
    }
    expect(zinTekst(nl, d!.zin)).toBe("Leg de kast plat. Teken op K4 de strook af: midden, 22 uit de rand.");
    expect(f!.delen.some((z) => z.blok.id === "B2") && f!.delen.some((z) => z.blok.id === "K1")).toBe(true);
    const hs = handleidingStappen(modelVan(OP_PAPIER).o, modelVan(OP_PAPIER).r).find((x) => x.id === "bak.magneet")!;
    expect(hs.uitleg.sleutel).toBe("huitleg.magneetfolieOpPapier");
    expect(hs.drogen).toBeUndefined();
  });

  it("elke zin heeft ten hoogste 15 woorden, in het Nederlands en in het Engels (BC22)", () => {
    for (const s of [FOLIE, OP_PAPIER]) for (const b of stap(s).beelden) for (const tk of [nl, en]) {
      const z = zinTekst(tk, b.zin);
      expect(z, b.id).not.toMatch(/\{\w+\}|beeld\./);
      expect(z.split(/\s+/).length, z).toBeLessThanOrEqual(15);
    }
  });

  it("het voorblad: de regel van de stuklijst en geen regel over veiligheid (MG11 geldt alleen voor magneten)", () => {
    const voorblad = (x: Ontwerp) => {
      const rx = berekenTemplate(x);
      return voorbladTemplate(x.naam, rx, { dicht: [], open: [] }, nl, "voet", effectieveStuklijst(x, rx), []);
    };
    const regel = nl.t("magneet.veiligheid");
    expect(voorblad(o).split(regel).length - 1).toBe(1);
    expect(voorblad(met(FOLIE))).not.toContain(regel);
    expect(voorblad(met(FOLIE))).toContain("2 stroken magneetfolie 176,5 × 10");
    expect(voorblad(met(OP_PAPIER))).not.toContain(regel);
    expect(voorblad(met(OP_PAPIER))).toContain("2 stroken zelfklevende magneetfolie 176,5 × 10");
  });
});
