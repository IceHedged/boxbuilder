// Bouwplan 0.9, ronde 0.9.0, stap B (STOP 1; MT50): de voorstel-regels van 28.12 (pen en lus op de Magneetdoos:
// PN1–PN3) en 28.13 (magneetfolie: MF1–MF3) staan in het regeldocument, elk met een voorbeeld met getallen. Deze test
// rekent de getallen na: de stand van nu met de bestaande kern (de Magneetdoos met magneten, H13), het voorstel met de
// formules zoals ze in het document staan. De code van de regels komt in stap C (na het akkoord van STOP 1). Ook: de
// voorlopige besluiten V251–V257 en de stand van 28.6. De schetsen toetst `tests/h25-090.test.ts`.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";
import { bouwSluiting, GRENS, LIJMVLAK, LIPJE_BREEDTE, lus, LUS_BREEDTE, PEN, sluitingen, vrijeLengte } from "../src/boxbuilder/kern/bouwstenen/sluiting";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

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
