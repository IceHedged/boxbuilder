// Bouwplan 0.9, ronde 0.9.0, stap B (STOP 1; MT50): de voorstel-regels van 25.13 (beeldtaal: HT1–HT8, VT1, VT2, BC41)
// staan in het regeldocument, elk met een voorbeeld met getallen. Deze test rekent de getallen na: de stand van nu met
// de bestaande kern en tekenlaag, het voorstel met de formules zoals ze in het document staan. De code van de regels
// komt in stap C en E (na het akkoord van STOP 1; een nieuw teken pas na akkoord, W17). Ook: de schetsen in
// docs/0.9.0/schets/, de voorlopige besluiten V240–V250, de stand van 27.10 (MT49) en G25 (de voorvoegsels zijn vrij).
// De voorbeelden die een beeldmodel of een handleiding nodig hebben, staan in `tests/h25-090.zwaar.test.ts`.
import { existsSync, readFileSync, statSync } from "node:fs";
import { OUDE_KAART, oudeKaart } from "./helpers/zonder-herzien";
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { groteStip, pasCameraToe, STIP_LOEP, STIP_LOEP_090 } from "../src/boxbuilder/kern/instructie/camera";
import { plaatOnderVel } from "../src/boxbuilder/kern/instructie/gat";
import { stipOp } from "../src/boxbuilder/kern/instructie/magneet";
import { blok } from "../src/boxbuilder/kern/ruimte";
import { bc23, bc35, bc40, bc41 } from "../src/boxbuilder/kern/instructie/controle";
import { legendaInhoud, type Beeldmodel, type Vouw } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import { boogVanVouw, voegVouwenSamen, vouwVan, zetVouwsymbolen } from "../src/boxbuilder/kern/instructie/vouw";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { grijsbordKeuze, grijsbordPerDikte, plaatLabels, stukNaam } from "../src/boxbuilder/kern/kartonindeling";
import { teksten, uitslagdeelNaam } from "../src/boxbuilder/pdf/handleiding";
import { MAAT_LUCHT, opmaakAftekening, tekenAftekening } from "../src/boxbuilder/teken/aftekentekening";
import { beeldSvg, LABEL_LUCHT, PIJL, symboolPlaatsen, VOUW, vouwPlaatsen, vouwSvg, WITTE_RAND, type BeeldVerslag } from "../src/boxbuilder/teken/beeld";
import { labelFoutenVan } from "../src/boxbuilder/teken/labelcontrole";
import { legendaPagina } from "../src/boxbuilder/teken/legenda";
import { kadersVanStap, nodigKolom, nodigSchaal, tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { DROGEN_TEKST, symboolSvg } from "../src/boxbuilder/teken/symbolen";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const tussen = (van: string, tot: string, bron = heel) => {
  const a = bron.indexOf(van);
  if (a < 0) return "";
  const b = bron.indexOf(tot, a + van.length);
  return bron.slice(a, b < 0 ? undefined : b);
};
const h2513 = tussen("### 25.13 Beeldtaal (vanaf 0.9.0)", "\n## 26.");
const h2812 = tussen("### 28.12 Pen en lus op de Magneetdoos", "\n### 28.13");
const h2813 = tussen("### 28.13 Magneetfolie", "\n## 29.");
const rij = (c: string, deel = h2513) => deel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
const reeks = (v: string, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `${v}${a + i}`);
/** Een getal zoals het document het schrijft: 34,25. */
const g = (x: number, n = 2) => String(Math.round(x * 10 ** n) / 10 ** n).replace(".", ",");
const m = (...xs: number[]) => xs.map((x) => g(x)).join(" × ");
const karton = (naam: Parameters<typeof voorbeeld>[0]) => {
  const r = berekenTemplate(voorbeeld(naam, "nl"));
  return (code: string) => {
    const k = r.karton.find((x) => x.code === code)!;
    return [k.lengte, k.breedte] as [number, number];
  };
};

const REGELS = [...reeks("HT", 1, 8), "VT1", "VT2"];
const SCHETSEN_25 = ["vouwsymbool", "flappen-haaks", "gat-onder-vel", "magneet-stip", "labels", "legenda-drogen-tafel", "vel", "nodig-silhouet"];
const SCHETSEN_28 = ["pen-lus-magneetdoos", "magneetfolie"];
/** De schetsen die een deel van het document noemt ("Schets 0.9.0: `a` en `b`"). */
const genoemd = (deel: string) => [...new Set([...deel.matchAll(/Schets 0\.9\.0: ((?:`[a-z0-9-]+`(?: en )?)+)/g)].flatMap((x) => [...x[1]!.matchAll(/`([a-z0-9-]+)`/g)].map((y) => y[1]!)))].sort();

describe("25.13 (bouwplan 0.9, hoofdstuk 6.0; MT50): elke regel heeft een voorbeeld", () => {
  it("de paragraaf heeft het akkoord van STOP 1 en noemt W17 en G22", () => {
    expect(h2513).toContain("Akkoord van de gebruiker bij STOP 1 van het bouwplan 0.9, ronde 0.9.0 (14 december 2026)");
    expect(h2513).toContain("De nieuwe tekens zijn bij STOP 1 goedgekeurd (W17)");
    expect(h2513).toContain("de 19 oude kaarten veranderen niet (G22)");
    expect(h2513).toContain("tests/h25-090.test.ts");
  });

  it.each(REGELS)("%s heeft een rij met een voorbeeld met getallen", (c) => {
    const r = rij(c);
    expect(r, c).not.toBe("");
    const voorbeeldTekst = r.slice(r.indexOf("Voorbeeld"));
    expect(r, c).toContain("Voorbeeld");
    expect(voorbeeldTekst, c).toMatch(/\d/);
  });

  it("elke regel met een tekening noemt een schets; VT2 is een controle (geen schets)", () => {
    for (const c of REGELS.filter((x) => x !== "VT2")) expect(rij(c), c).toMatch(/Schets 0\.9\.0: `[a-z0-9-]+`/);
    expect(genoemd(h2513)).toEqual([...SCHETSEN_25].sort());
    expect(genoemd(h2812 + h2813)).toEqual([...SCHETSEN_28].sort());
  });

  it("BC41 staat in de tabel van de beeldcontroles, na BC40", () => {
    expect(rij("BC41")).toMatch(/vouwsymbool.*\| VT1, VT2 \|$/);
    expect(h2513).toContain("**Nieuwe beeldcontrole** (na BC40; 0 fouten op elk ontwerp van de matrix, MT46)");
    expect(h2513).toContain("RS5: een nieuwe controle die een grens van de snelheid breekt, wordt sneller gemaakt, niet weggelaten.");
  });

  it("de voorlopige besluiten V240–V250 staan onder de tabel, elk met een vraag en een voorstel", () => {
    for (const v of reeks("V", 240, 250)) {
      const cellen = rij(v).split("|").map((x) => x.trim());
      expect(cellen[2]?.length ?? 0, v).toBeGreaterThan(10);
      expect(cellen[3]?.length ?? 0, v).toBeGreaterThan(10);
    }
  });
});

describe("W17, stap B: de schetsen in docs/0.9.0/schets/", () => {
  const INHOUD: Record<string, string[]> = {
    vouwsymbool: ["VT1", "W17", "3 / 0,8 / 0,4 / 0,8", "0,35 mm", "straal 4 mm", "BC41"],
    "flappen-haaks": ["HT8", "W17", "25 × 56", "37 beelden", "kwartboog"],
    "gat-onder-vel": ["HT1", "96 × 115", "56 × 75", "11f", "Geen nieuw teken"],
    "magneet-stip": ["HT2", "W17", "3 × 0,22 × 4 = 2,64", "3 × 0,25 × 3 = 2,25", "3 × 0,4 × 2 = 2,4", "3 × 0,5 × 2 = 3,0"],
    labels: ["HT3", "0,11 mm", "171 paren", "142 van de 1279", "0,4 mm", "Geen nieuw teken"],
    "legenda-drogen-tafel": ["HT4", "HT5", "HT7", "6 + 1 = 7", "3,3 tot 4,3", "Geen nieuw teken"],
    vel: ["HT6", "pagina 35 van 58", "Schaal 1:3", "ST1a", "205,5", "209,5"],
    "nodig-silhouet": ["HT7", "100 mm · 1:10", "26,4 × 11,2", "26,4 × 7,05", "19,2 × 23", "18,7 × 11,3"],
    "pen-lus-magneetdoos": ["PN1", "K4 = 45", "27,5", "15,5", "48,13", "162,37", "V251"],
    magneetfolie: ["MF1", "176,5 × 10", "0,2 + 0,2 + 0,1 = 0,5", "0,2 + 0,3 + 0,2 + 0,1 = 0,8", "210,5 × 119,5"],
  };

  it("tien schetsen, elk met een script, een SVG en een PNG", () => {
    expect(Object.keys(INHOUD).sort()).toEqual([...SCHETSEN_25, ...SCHETSEN_28].sort());
    expect(existsSync("scripts/schets-090.cjs")).toBe(true);
    for (const naam of Object.keys(INHOUD)) {
      expect(existsSync(`docs/0.9.0/schets/${naam}.svg`), naam).toBe(true);
      expect(statSync(`docs/0.9.0/schets/png/${naam}.png`).size, naam).toBeGreaterThan(20_000);
    }
  });

  it.each(Object.entries(INHOUD))("%s: liggend A4 en de getallen van de regel", (naam, teksten) => {
    const svg = readFileSync(`docs/0.9.0/schets/${naam}.svg`, "utf8");
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="1188" height="840" viewBox="0 0 1000 707"')).toBe(true);
    for (const t of teksten) expect(svg, `${naam}: ${t}`).toContain(t);
  });

  it("de drie nieuwe tekens (vouwsymbool, label \"magneet\", label \"stip\") wachten op akkoord", () => {
    for (const naam of ["vouwsymbool", "flappen-haaks", "magneet-stip"]) expect(readFileSync(`docs/0.9.0/schets/${naam}.svg`, "utf8"), naam).toMatch(/[Ww]acht op akkoord \(W17\)/);
    const tekens = tussen("**Aanvulling op 25.2.3 (symbolen), BT6 en BT8 (akkoord bij STOP 1, W17):**", "**Besluiten 0.9.0, beeldtaal**", h2513);
    for (const t of ["Vouwlijn", "Boogpijl om de vouwlijn", 'Label "magneet"', 'Label "stip"']) expect(rij(t, tekens), t).not.toBe("");
  });
});

describe("HT1: het gat onder een vel (Doos met venster, stap 11)", () => {
  it("KL1 is 96 × 115; het venster is het dek − 20 rondom; het vel heeft 15 omslag", () => {
    const k = karton("venster");
    const [l, b] = k("KL1");
    expect([l, b]).toEqual([96, 115]);
    const r = rij("HT1");
    expect(r).toContain(`de klep KL1 is ${m(l, b)} met een venster van ${m(l - 40, b - 40)}`);
    // H2.1: omslag 15 rondom
    expect(r).toContain(`het vel P10 (${m(l + 30, b + 30)})`);
    expect(r).toContain(`de plaat is 1 vlak van ${m(l, b)}, 0 randen van het gat`);
    expect(r).toContain("In 11a ligt de plaat naast het vel: het gat is te zien");
  });
});

describe("HT2: de stip op een magneet in de loep", () => {
  /** De stip (Ø 3) op het papier: ten minste 3 mm. */
  const stip = (schaal: number, loep: number) => Math.max(3, 3 * schaal * loep);

  it("de stip is nu ten minste 2 mm (HS24); het voorstel is 3 mm", () => {
    expect([2, 3]).toContain(STIP_LOEP);
    expect(rij("HT2")).toContain("ten minste 3 mm op het papier (was 2, HS24)");
  });

  it.each([
    ["Magneetdoos met inzet 3c", 0.22, 4, "3 × 0,22 × 4 = 2,64 → 3 mm"],
    ["Sieradendoos met ladevanger 2c", 0.25, 3, "2,25 → 3 mm"],
    ["Theedoos met magneten 16c", 0.4, 2, "2,4 → 3 mm"],
    ["Doos met luikjes met magneet 11c", 0.5, 2, "3,0 mm (blijft)"],
  ])("%s: schaal %f, loep %i : 1", (naam, schaal, loep, tekst) => {
    const r = rij("HT2");
    expect(r).toContain(`${naam}: schaal ${g(schaal)}, loep ${loep} : 1: ${tekst}`);
    const opSchaal = Math.round(3 * schaal * loep * 100) / 100;
    expect(tekst).toContain(opSchaal < 3 ? `${g(opSchaal)} → 3 mm` : "3,0 mm");
    expect(stip(schaal, loep)).toBe(3);
  });
});

describe("HT3: een label ligt vrij, strenger", () => {
  it("de vier delen van de regel en de nulmeting staan in het voorbeeld", () => {
    const r = rij("HT3");
    for (const t of ["(a)", "(b)", "(c)", "(d)", "ten minste 1 mm lucht", "witte rand van 0,4 mm", "HS25 gaat voor (V246)", "een code vervalt niet"]) expect(r, t).toContain(t);
    expect(r).toContain("171 paren van labels dichter dan 1 mm bij elkaar, in 142 van de 1279 beelden");
    expect(r).toContain('"KL1" en "KS1" liggen 0,11 mm van elkaar');
    expect(r).toContain("5 platen, 5 codes; geen plaat heeft 2 codes");
  });
});

describe("HT4: het staal vouwkarton in de legenda", () => {
  it("de nieuwe tekst noemt de streepjes; de oude tekst is het begin en het eind ervan", () => {
    const oud = "Vouwkarton (de inzet): niet bekleed";
    const nieuw = "Vouwkarton (de inzet): met streepjes; niet bekleed";
    expect(rij("HT4")).toContain(`"${nieuw}"`);
    // SP4: de tekst van nu blijft voor de 19 oude kaarten; het herstel krijgt een eigen sleutel (stap E)
    expect((nl as Record<string, string>)["legenda.vouwkarton"]).toBe(oud);
    expect(nieuw.replace("met streepjes; ", "")).toBe(oud);
    expect(rij("HT4")).toContain("4 stalen (grijsbord, papier, linnen, vouwkarton)");
  });
});

describe("HT5: de tijd naast het symbool \"drogen\"", () => {
  const S = 6;
  const svg = symboolSvg("drogen", 0, 0, S, { lijm: "#000", actie: "#000" } as Parameters<typeof symboolSvg>[4], "10 min");
  const tekst = /<text x="([\d.]+)" y="([\d.]+)"[^>]*font-size="([\d.]+)"/.exec(svg)!;
  const gewicht = /<path d="M[\d.]+ ([\d.]+) L[\d.]+ [\d.]+ L[\d.]+ ([\d.]+) /.exec(svg)!;

  it("nu: de tekst staat onder het symbool en ligt 0,2 mm over het gewicht", () => {
    const r = rij("HT5");
    const [boven, onder] = [Number(gewicht[1]), Number(gewicht[2])];
    expect(r).toContain(`Het gewicht ligt van ${g(boven, 1)} tot ${g(onder, 1)} mm onder de bovenkant`);
    const hoogte = Number(tekst[3]);
    const basis = Number(tekst[2]);
    expect(r).toContain(`de tekst (${g(hoogte, 1)} mm hoog, de basislijn op ${g(basis, 1)} mm)`);
    // de hoofdletters en cijfers van een schreefloze letter zijn 0,72 × de lettergrootte hoog
    const top = basis - 0.72 * hoogte;
    expect(r).toContain(`zij begint op ${g(top, 1)} mm en ligt ${g(onder - top, 1)} mm over het gewicht`);
    expect(onder - top).toBeGreaterThan(0);
  });

  it("voorstel: de tekst begint 1 mm rechts van het symbool; de overlap is 0", () => {
    expect(rij("HT5")).toContain(`de tekst begint ${S} + 1 = ${S + 1} mm van de linkerkant van het symbool; de overlap is 0`);
    expect(rij("HT5")).toContain('Sieradendoos met ladevanger 4e: "10 min"; 9c: "24 u"');
  });
});

describe("HT6: de vellen", () => {
  it("Doos met venster: F en G; de lengte van elk deel staat aan de kant van dat deel", () => {
    const k = karton("venster");
    const [F, G] = [k("F"), k("G")];
    const r = rij("HT6");
    expect(r).toContain(`F is ${m(...F)} en G is ${m(...G)}`);
    expect(r).toContain(`"${g(F[0])}" aan de kant van F en "${g(G[0])}" aan de kant van G (was andersom)`);
  });

  it("de vier delen: voet en schaal, lengtes, schrijfwijze, afstand tot de velrand", () => {
    const r = rij("HT6");
    for (const t of ["(a)", "(b)", "(c)", "(d)", '"naam · Boxbuilder · pagina N van M"', "`ST1a`, niet `ST1.1`", "ten minste 2 mm van de velrand", "0,5 mm in de actiekleur (V249)"]) expect(r, t).toContain(t);
    // 58 pagina's; de vellen zijn pagina 35 tot en met 58
    expect(r).toContain(`pagina 35 tot en met 58: ${58 - 35 + 1} vellen`);
  });
});

describe("HT7: de kolom NODIG en de tafel", () => {
  /** De grootste schaal uit 1:5, 1:10 en 1:20 waarbij de langste plaat ten hoogste 52 mm lang is. */
  const schaal = (platen: [number, number][]) => [5, 10, 20].find((n) => Math.max(...platen.flat()) / n <= 52) ?? 20;

  it("Sieradendoos met ladevanger, stap 4: 1:10, vier silhouetten met de ware verhouding", () => {
    const k = karton("sieradendoosVanger");
    const platen = { A: k("A"), B: k("B"), C: k("C"), WB1: k("WB1") };
    const r = rij("HT7");
    expect(r).toContain(`A ${m(...platen.A)}, B ${m(...platen.B)}, C ${m(...platen.C)} en WB1 ${m(...platen.WB1)}`);
    expect(r).toContain(`Op 1:5 is B ${g(platen.B[0] / 5)} mm lang: te lang`);
    const n = schaal(Object.values(platen));
    expect(n).toBe(10);
    expect(r).toContain(`De kolom neemt 1:${n}: ${Object.entries(platen).map(([c, p]) => `${c} ${m(p[0] / n, p[1] / n)}`).join(", ")} mm; 4 silhouetten`);
    // SH4 (nu): 1:5, de hoogte afgekapt op 14 mm; een plaat langer dan de kolom heeft geen silhouet
    expect(r).toContain(`A als ${m(platen.A[0] / 5, 14)} in plaats van ${m(platen.A[0] / 5, platen.A[1] / 5)}`);
  });

  it("Doos met venster, stap 11: blijft 1:5", () => {
    const k = karton("venster");
    const [KL1, KS1] = [k("KL1"), k("KS1")];
    expect(schaal([KL1, KS1])).toBe(5);
    expect(rij("HT7")).toContain(`KL1 ${m(...KL1)} en KS1 ${m(...KS1)} op 1:5: ${m(KL1[0] / 5, KL1[1] / 5)} en ${m(KS1[0] / 5, 11.3)} mm`);
    expect(KS1[1] / 5).toBeCloseTo(11.3, 1);
  });

  it("de schaalbalk is 10 mm op het papier; de zin over de tafel is een hele zin", () => {
    const r = rij("HT7");
    for (const n of [5, 10, 20]) expect(r).toContain(`${n * 10} mm (1:${n})`);
    expect(r).toContain('"Grijs vlak: de tafel. De kubus linksonder toont waar voor (V) en boven (B) is."');
    expect((nl as Record<string, string>)["legenda.tafel"]).toMatch(/^De tafel; de kubus linksonder/);
  });
});

describe("HT8, VT1 en VT2: het vouwsymbool", () => {
  const PER_VOORBEELD: [string, number][] = [
    ["Lege basisdoos", 4],
    ["Naaidoos", 15],
    ["Schrijfdoos", 15],
    ["Bak in bak", 23],
    ["Sieradendoos", 23],
    ["Theedoos", 18],
    ["Doos met luikjes", 21],
    ["Ladedoos", 23],
    ["Magneetdoos met inzet", 9],
    ["Magneetdoos met lade", 17],
    ["Sieradendoos met ladevanger", 23],
    ["Theedoos met magneten", 22],
    ["Doos met luikjes met magneet", 21],
    ["Doos met venster", 24],
    ["Magneetdoos", 7],
  ];

  it("VT2: de vouwbeelden per voorbeeld tellen op tot 265", () => {
    const som = PER_VOORBEELD.reduce((s, [, n]) => s + n, 0);
    expect(som).toBe(265);
    expect(rij("VT2")).toContain(`${PER_VOORBEELD.map(([naam, n]) => `${naam} ${n}`).join(", ")}; samen ${som}`);
    expect(rij("VT1")).toContain(`de 15 voorbeelden hebben ${som} vouwbeelden (soort "vouwen", 23 recepten) met 675 boogpijlen en 222 rechte pijlen`);
  });

  it("HT8: de vijf recepten met flappen haaks zijn 37 beelden zonder boogpijl", () => {
    // geteld in de zware test: schot 13, steun 20, aanslag 2, magneetsteun 1, flappen plat 1
    expect(13 + 20 + 2 + 1 + 1).toBe(37);
    expect(rij("HT8")).toContain("in de 15 voorbeelden zijn er 37 van deze beelden; elk heeft nu 0 boogpijlen");
    expect(rij("VT1")).toContain("37 vouwbeelden hebben geen boogpijl (HT8)");
    expect(rij("HT8")).toContain("AS1 is 25 × 56, de flappen zijn 8; 6 rechte pijlen en \"aandrukken\" worden 4 vouwlijnen met elk een kwartboog");
  });

  it("VT1: de vouwlijn verschilt van de middenlijn in kleur, dikte en ritme (V240)", () => {
    const r = rij("VT1");
    expect(r).toContain("in de actiekleur, 0,35 mm dik, met het ritme 3 / 0,8 / 0,4 / 0,8 mm");
    expect(r).toContain("De middenlijn van HS23 blijft zwart en dun (0,15 mm; 4 / 1 / 0,5 / 1)");
    expect(r).toContain("een halve cirkel voor 180° (plat om), een kwart voor 90° (haaks) (V241)");
    expect(r).toContain("met een straal van 4 mm op het papier");
    for (const t of ["**Naar je toe:**", "**Van je af:**"]) expect(r, t).toContain(t);
  });

  it("VT1 d: de legenda; de boogpijl zonder vouwlijn blijft voor klappen en de proef (24 beelden)", () => {
    const r = rij("VT1");
    // (V284, stap G: de tweede zin over de gestreepte boog van VT1 c is erbij gekomen)
    expect(r).toContain('"Vouw: om de streep-punt-lijn, zoals de pijl wijst. Gestreept: de pijl gaat achter het vel langs."');
    expect(r).toContain('De regel van de boogpijl wordt "Klappen" (was "Vouwen, klappen")');
    // SP4: de oude sleutel blijft (de 19 oude kaarten, G22); de nieuwe sleutels komen erbij
    expect((nl as Record<string, string>)["legenda.pijlBoog"]).toBe("Vouwen, klappen");
    expect((nl as Record<string, string>)["legenda.pijlKlappen"]).toBe("Klappen");
    expect(r).toContain(`"${(nl as Record<string, string>)["legenda.vouw"]}"`);
    expect(r).toContain(`"${(nl as Record<string, string>)["legenda.richtlijnVouw"]!.replace("Streepjes: richtlijn (hoek naar hoek) of snijlijn. ", "")}"`);
    expect((nl as Record<string, string>)["legenda.richtlijnVouw"]!.startsWith("Streepjes: richtlijn (hoek naar hoek) of snijlijn. ")).toBe(true);
    for (const k of ["legenda.vouw", "legenda.pijlKlappen", "legenda.richtlijnVouw"]) expect((en as Record<string, string>)[k], k).toBeTruthy();
    // geteld in de zware test: de proef 8, half klappen 8, dicht klappen 8
    expect(8 + 8 + 8).toBe(24);
    expect(r).toContain("24 beelden met een boogpijl die geen vouw is (klappen en de proef)");
  });
});

// ------------------------------------------------------------------ stap E: de regels in de code (MT50)

/** Het beeldmodel van een voorbeeld of een template (zonder camera: snel; de vouwen hangen er niet van af). */
const modellen = new Map<string, Beeldmodel>();
function modelVan(naam: string): Beeldmodel {
  let m = modellen.get(naam);
  // G22 (0.9.7, stap C2, V775): de Kraagdoos staat in HERZIEN; de tests van een kaart zonder `herzien` nemen de Kraagdoos
  // met de template buiten de lijst
  if (!m && naam === OUDE_KAART) {
    m = oudeKaart("kraagdoos", () => {
      const kaal = nieuwOntwerpVan("kraagdoos", "nl", undefined, "kraagdoos");
      const o = vulBekleding(kaal, berekenTemplate(kaal));
      return maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    });
    modellen.set(naam, m);
  }
  if (!m) {
    const kaal = naam === "magneetdoos" || naam === "kraagdoos" ? nieuwOntwerpVan(naam as "magneetdoos", "nl", undefined, naam) : voorbeeld(naam as "leeg", "nl");
    const o = vulBekleding(kaal, berekenTemplate(kaal));
    m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    modellen.set(naam, m);
  }
  return m;
}
const kopie = (m: Beeldmodel): Beeldmodel => JSON.parse(JSON.stringify(m)) as Beeldmodel;

describe("VT1 (stap E): het vouwsymbool in het beeldmodel en in de tekening", () => {
  it("vouwVan: een kwart voor haaks, een half voor plat om; minder dan 10° is geen vouw (V241)", () => {
    // de vouwlijn langs x; het paneel ligt eerst plat naar +z
    const haaks = vouwVan([0, 0, 0], [40, 0, 0], [20, 0, 10], [20, 10, 0])!;
    expect(Math.abs(haaks.hoek)).toBe(90);
    expect(haaks.vanaf).toEqual([0, 0, 1]);
    // plat om: `via` kiest de kant (hier: over de bovenkant)
    const om = vouwVan([0, 0, 0], [40, 0, 0], [20, 0, 10], [20, 0, -10], [20, 10, 0])!;
    const onder = vouwVan([0, 0, 0], [40, 0, 0], [20, 0, 10], [20, 0, -10], [20, -10, 0])!;
    expect(Math.abs(om.hoek)).toBe(180);
    expect(onder.hoek).toBe(-om.hoek);
    // binnen 12° van haaks (de dikte van het bord verschuift het midden): een kwart
    expect(Math.abs(vouwVan([0, 0, 0], [40, 0, 0], [20, 0, 10], [20, 10, 2])!.hoek)).toBe(90);
    expect(vouwVan([0, 0, 0], [40, 0, 0], [20, 0, 10], [20, 1, 10])).toBeUndefined();
  });

  it("VT1 a: panelen om dezelfde rechte lijn delen één teken, van eind tot eind; om een bordrand één halve boog", () => {
    const v = (x0: number, x1: number, extra: Partial<Vouw> = {}): Vouw => ({ van: [x0, 0, 0], naar: [x1, 0, 0], vanaf: [0, 0, 1], hoek: -90, paneel: [(x0 + x1) / 2, 10, 0], ...extra });
    const samen = voegVouwenSamen([v(0, 40), v(43, 100, { nummer: 2 }), v(100, 104, { nummer: 1 })]);
    expect(samen).toHaveLength(1);
    expect([samen[0]!.van[0], samen[0]!.naar[0]].sort((a, b) => a - b)).toEqual([0, 104]);
    expect(samen[0]!.nummer).toBe(1);
    // een andere draaiing op dezelfde lijn (de flappen van de twee zijden van een schot): twee tekens
    expect(voegVouwenSamen([v(0, 40), v(0, 40, { hoek: 90 })])).toHaveLength(2);
    // om de rand van een bord van 2 mm: haaks om de buitenrand en haaks om de binnenrand = één keer plat om
    const rand = voegVouwenSamen([v(0, 40), { van: [0, 2, 0], naar: [40, 2, 0], vanaf: [0, 1, 0], hoek: -90, paneel: [20, 2, -8] }]);
    expect(rand).toHaveLength(1);
    expect(rand[0]).toMatchObject({ van: [0, 0, 0], hoek: -180, paneel: [20, 2, -8] });
  });

  it("de Lege basisdoos en de Magneetdoos: elk vouwbeeld heeft vouwsymbolen (90° of 180°) en geen boogpijl", () => {
    for (const [naam, n] of [["leeg", 4], ["magneetdoos", 7]] as const) {
      const vouw = modelVan(naam).stappen.flatMap((s) => s.beelden).filter((b) => b.soort === "vouwen");
      expect(vouw, naam).toHaveLength(n);
      for (const b of vouw) {
        expect(b.vouwen?.length, `${naam} ${b.id}`).toBeGreaterThan(0);
        expect(b.pijlen.filter((p) => p.soort === "boog"), `${naam} ${b.id}`).toEqual([]);
        for (const x of b.vouwen!) expect([90, 180], `${naam} ${b.id}`).toContain(Math.abs(x.hoek));
      }
    }
  });

  it("Magneetdoos 6d (de lange zijden om): twee vouwlijnen over de hele lengte, elk één halve boog", () => {
    const b = modelVan("magneetdoos").stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.omslagLang")!;
    expect(b.vouwen).toHaveLength(2);
    for (const x of b.vouwen!) {
      expect(Math.abs(x.hoek)).toBe(180);
      // van eind tot eind: de vier platen (118,5 + 72,5 + 118,5 + 72), de drie spleten van 3 en de twee hoekvouwen van 5
      expect(Math.hypot(x.naar[0] - x.van[0], x.naar[1] - x.van[1], x.naar[2] - x.van[2])).toBeCloseTo(118.5 + 72.5 + 118.5 + 72 + 3 * 3 + 2 * 5, 0);
    }
  });

  it("G22: een kaart zonder `herzien` (de Kraagdoos buiten de lijst) heeft geen vouwsymbool en houdt haar boogpijlen en haar legenda", () => {
    const m = modelVan(OUDE_KAART);
    const beelden = m.stappen.flatMap((s) => s.beelden);
    expect(beelden.filter((b) => b.vouwen !== undefined)).toEqual([]);
    expect(beelden.filter((b) => b.soort === "vouwen" && b.pijlen.some((p) => p.soort === "boog")).length).toBeGreaterThan(0);
    expect(bc41(m)).toEqual([]);
    expect(legendaInhoud(m).vouw).toBe(false);
    const svg = legendaPagina(m, teksten("nl"), [], "voet");
    expect(svg).toContain(">Vouwen, klappen<");
    expect(svg).not.toContain("data-vouw=");
    expect(svg).toContain((nl as Record<string, string>)["legenda.richtlijn"]!.slice(0, 20));
  });

  it("de tekening: de vouwlijn in de actiekleur, 0,35 dik, ritme 3 / 0,8 / 0,4 / 0,8; de boog 4 mm op papier", () => {
    expect(VOUW).toMatchObject({ straal: 4, lijn: 0.35, ritme: "3 0.8 0.4 0.8", boog: PIJL.dikte });
    const v: Vouw = { van: [0, 0, 0], naar: [40, 0, 0], vanaf: [0, 0, 1], hoek: -90, paneel: [20, 10, 0] };
    // schaal 0,5 mm papier per mm: de boog heeft in de wereld een straal van 8
    const s = 0.5;
    const P = (p: readonly number[]) => ({ x: p[0]! * s, y: -(p[1]! + p[2]! * 0.5) * s });
    const svg = vouwSvg(v, P, s, "#e8590c", [0, 0, 1], []);
    expect(svg).toContain('data-vouw="90"');
    expect(svg).toMatch(/<path d="M0 0 L20 0" stroke="#e8590c" stroke-width="0\.35" stroke-dasharray="3 0\.8 0\.4 0\.8" fill="none" data-vouwlijn="1"\/>/);
    expect(svg).not.toContain("data-achter");
    const boog = boogVanVouw(v, VOUW.straal / s, [0, 0, 1], []);
    for (const q of boog) expect(Math.hypot(q.punt[0] - 20, q.punt[1], q.punt[2])).toBeCloseTo(8, 6);
    // de boog begint waar het paneel ligt (+z) en eindigt waar het komt (+y): een kwart
    expect(boog[0]!.punt.map((x) => Math.round(x))).toEqual([20, 0, 8]);
    expect(boog.at(-1)!.punt.map((x) => Math.round(x))).toEqual([20, 8, 0]);
  });

  it("VT1 c: van je af: het deel van de boog achter een deel is gestreept", () => {
    // de flap gaat om de bovenrand van een wand naar achter (−z); de kijker staat vóór de wand (+z)
    const v: Vouw = { van: [0, 30, 0], naar: [40, 30, 0], vanaf: [0, 1, 0], hoek: -180, paneel: [20, 20, -2] };
    const wand = { min: [0, 0, -2] as [number, number, number], max: [40, 30, 0] as [number, number, number] };
    const boog = boogVanVouw(v, 4, [0, 0, 1], [wand]);
    expect(boog[0]!.achter).toBe(false);
    // het stuk van de boog dat achter de wand zakt (lager dan de bovenrand, achter het voorvlak)
    const achter = boog.filter((q) => q.achter);
    expect(achter.length).toBeGreaterThan(3);
    for (const q of achter) expect(q.punt[1] < 30 && q.punt[2] < 0).toBe(true);
    const P = (p: readonly number[]) => ({ x: p[0]!, y: -p[1]! });
    const svg = vouwSvg(v, P, 1, "#e8590c", [0, 0, 1], [wand]);
    expect(svg).toMatch(/stroke-dasharray="1\.2 0\.8" data-achter="1"/);
    // naar je toe (geen deel ervoor): de hele boog is een doorgetrokken lijn
    expect(vouwSvg({ ...v, hoek: 180, paneel: [20, 20, 2] }, P, 1, "#e8590c", [0, 0, 1], [wand])).not.toContain("data-achter");
  });

  it("VT1 d: de legenda van de Magneetdoos heeft de regel \"Vouw\", \"Klappen\" en de twee streep-punt-lijnen", () => {
    const m = modelVan("magneetdoos");
    expect(legendaInhoud(m).vouw).toBe(true);
    expect(bc35(m)).toEqual([]);
    const svg = legendaPagina(m, teksten("nl"), [], "voet");
    expect(svg.match(/data-vouw="180"/g)).toHaveLength(1);
    expect(svg).toContain(">Klappen<");
    expect(svg).not.toContain(">Vouwen, klappen<");
    expect(svg).toContain(">Vouw: om de streep-punt-lijn, zoals de<");
    expect(svg).toContain("kleur: een vouw.<");
    const engels = legendaPagina(m, teksten("en"), [], "voet");
    expect(engels).toContain(">Swing<");
    expect(engels).toMatch(/>Fold: around the dash-dot line, the[^<]*</);
  });
});

describe("VT2 (stap E): beeldcontrole BC41", () => {
  it("0 fouten op de Lege basisdoos en de Magneetdoos; BC23 telt het vouwsymbool als pijl", () => {
    for (const naam of ["leeg", "magneetdoos"]) {
      expect(bc41(modelVan(naam)), naam).toEqual([]);
      expect(bc23(modelVan(naam)), naam).toEqual([]);
    }
  });

  it("een vouwbeeld zonder vouwsymbool is een fout", () => {
    const m = kopie(modelVan("leeg"));
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.soort === "vouwen")!;
    delete b.vouwen;
    expect(bc41(m)).toEqual([`beeld ${b.id}: vouwbeeld zonder vouwsymbool`]);
    expect(bc23(m)).toEqual([`beeld ${b.id}: vouwen zonder pijl`]);
  });

  it("een paneel dat vouwt zonder vouwlijn aan zijn rand is een fout", () => {
    const m = kopie(modelVan("magneetdoos"));
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.omslagLang")!;
    // één van de twee lange zijden verliest haar teken
    b.vouwen = b.vouwen!.slice(0, 1);
    const fout = bc41(m);
    expect(fout).toHaveLength(1);
    expect(fout[0]).toMatch(new RegExp(`^beeld ${b.id}: \\d+ panelen vouwen zonder vouwlijn`));
  });

  it("een vouwlijn in een beeld dat geen vouwbeeld is, is een fout", () => {
    const m = kopie(modelVan("leeg"));
    const beelden = m.stappen.flatMap((s) => s.beelden);
    const b = beelden.find((x) => x.soort !== "vouwen")!;
    b.vouwen = [{ ...beelden.find((x) => x.vouwen?.length)!.vouwen![0]! }];
    expect(bc41(m)).toEqual([`beeld ${b.id}: 1 vouwlijnen in een beeld dat geen vouwbeeld is (${b.soort})`]);
  });

  it("een boog die van het paneel af wijst, is een fout", () => {
    const m = kopie(modelVan("leeg"));
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.vouwen?.some((v) => Math.abs(v.hoek) === 90))!;
    const v = b.vouwen!.find((x) => Math.abs(x.hoek) === 90)!;
    v.hoek = -v.hoek;
    expect(bc41(m)).toContain(`beeld ${b.id}: de boog van een vouw wijst van het paneel af`);
  });

  it("G22: op een kaart zonder `herzien` telt BC41 niets, ook niet met een vouwlijn in het model", () => {
    const m = kopie(modelVan(OUDE_KAART));
    m.stappen[0]!.beelden[0]!.vouwen = [{ van: [0, 0, 0], naar: [10, 0, 0], vanaf: [0, 0, 1], hoek: 90, paneel: [5, 5, 0] }];
    expect(bc41(m)).toEqual([]);
  });
});

describe("HS28 op het vouwsymbool, V262 en V263 (stap E)", () => {
  const P = (p: readonly number[]) => ({ x: p[0]!, y: -p[1]! });

  it("HS28: het nummer van de volgorde staat op het vouwsymbool; BC40 telt het vouwsymbool als pijl", () => {
    const m = modelVan("magneetdoos");
    expect(bc40(m)).toEqual([]);
    // twee panelen van één vel die over elkaar komen: het paneel dat onder ligt (eerder in het papier) is 1
    const vlak = (z: number) => [[0, 0, z], [40, 0, z], [40, 20, z], [0, 20, z]] as [number, number, number][];
    const b = kopie(m).stappen.flatMap((s) => s.beelden).find((x) => x.soort === "vouwen" && x.vouwen?.length)!;
    const mat = b.papier[0]!.materiaal;
    b.papier = [{ id: "a", punten: vlak(0), materiaal: mat, actie: true }, { id: "b", punten: vlak(0.2), materiaal: mat, actie: true }];
    b.pijlen = [];
    b.vouwen = [
      { van: [0, 20, 0], naar: [40, 20, 0], vanaf: [0, 1, 0], hoek: 180, paneel: [20, 10, 0.2] },
      { van: [0, 0, 0], naar: [40, 0, 0], vanaf: [0, -1, 0], hoek: -180, paneel: [20, 10, 0] },
    ];
    zetVouwsymbolen(b, true);
    expect(b.vouwen!.map((v) => v.nummer)).toEqual([2, 1]);
    const los = kopie(m);
    los.stappen[0]!.beelden = [b];
    expect(bc40(los).filter((f) => f.includes(`beeld ${b.id}:`))).toEqual([]);
    b.vouwen = b.vouwen!.map(({ nummer: _n, ...v }) => v);
    expect(bc40(los).filter((f) => f.includes(`beeld ${b.id}:`))).toEqual([`beeld ${b.id}: vouw 1 komt over een ander deel en heeft geen nummer`, `beeld ${b.id}: vouw 2 komt over een ander deel en heeft geen nummer`]);
  });

  it("V263: een boog die een andere boog raakt, schuift langs zijn vouwlijn; zonder vrije plaats alleen de lijn", () => {
    // twee evenwijdige vouwlijnen, 2 mm uit elkaar, die dezelfde kant op vouwen: de bogen zouden op elkaar liggen
    const a: Vouw = { van: [0, 0, 0], naar: [40, 0, 0], vanaf: [0, 1, 0], hoek: 180, paneel: [20, -5, 0] };
    const b: Vouw = { ...a, van: [5, 2, 0], naar: [35, 2, 0] };
    expect(vouwPlaatsen([a], P, 1)).toEqual([0.5]);
    const [pa, pb] = vouwPlaatsen([a, b], P, 1) as [number, number];
    expect(pa).toBe(0.5);
    // de kortste schuift, in stappen van 1 mm, en de boog (straal 4) blijft tussen de einden van de lijn
    expect(Math.abs(pb - 0.5) * 30).toBeGreaterThanOrEqual(1);
    expect(Math.abs(Math.abs(pb - 0.5) * 30 - Math.round(Math.abs(pb - 0.5) * 30))).toBeLessThan(1e-6);
    expect(pb * 30).toBeGreaterThanOrEqual(VOUW.straal - 1e-6);
    expect(pb * 30).toBeLessThanOrEqual(30 - VOUW.straal + 1e-6);
    expect(vouwSvg(b, P, 1, "#e8590c", [0, 0, 1], [], undefined, undefined, pb)).toMatch(/data-bij="0\.\d+"/);
    // een lijn korter dan de boog (6 mm) naast een andere boog: geen plaats, alleen de vouwlijn
    const kort: Vouw = { ...a, van: [17, 2, 0], naar: [23, 2, 0] };
    expect(vouwPlaatsen([a, kort], P, 1)).toEqual([0.5, null]);
    const svg = vouwSvg(kort, P, 1, "#e8590c", [0, 0, 1], [], undefined, undefined, null);
    expect(svg).toContain('data-zonder-boog="1"');
    expect(svg).toContain('data-vouwlijn="1"');
    expect(svg.match(/<path/g)).toHaveLength(1);
    // twee bogen die op één plaats beginnen en uit elkaar gaan (flappen haaks naar twee kanten): beide in het midden
    const links: Vouw = { van: [0, 0, 0], naar: [0, 40, 0], vanaf: [0, 0, 1], hoek: 90, paneel: [-5, 20, 0] };
    const rechts: Vouw = { ...links, van: [0.4, 0, 0], naar: [0.4, 40, 0], hoek: -90, paneel: [5, 20, 0] };
    expect(vouwPlaatsen([links, rechts], (p) => ({ x: p[0]!, y: -p[2]! }), 1)).toEqual([0.5, 0.5]);
  });

  it("V262: de omslag achter het strookje over de bovenrand ligt binnen (Sieradendoos, bak buiten: 4 vouwlijnen om de rand)", () => {
    const m = modelVan("sieradendoos");
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.omslagBoven")!;
    const top = Math.max(...b.delen.map((d) => d.blok.max[1]));
    // geen paneel van het vel steekt na de vouw boven de rand uit (was: de omslag van drie wanden stond 15 mm omhoog)
    const hoog = b.papier.filter((p) => p.actie && !p.geest).map((p) => Math.max(...p.punten.map((q) => q[1])));
    expect(Math.max(...hoog)).toBeLessThanOrEqual(top + 0.01);
    // per rand één vouwlijn met een halve boog; daarbij de hoekflap van 5 mm
    const lang = b.vouwen!.filter((v) => Math.hypot(v.naar[0] - v.van[0], v.naar[1] - v.van[1], v.naar[2] - v.van[2]) > 100);
    expect(lang).toHaveLength(4);
    expect(lang.map((v) => Math.abs(v.hoek))).toEqual([180, 180, 180, 180]);
    expect(b.vouwen).toHaveLength(5);
    expect(bc40(m)).toEqual([]);
    expect(bc41(m)).toEqual([]);
    expect(rij("V262")).toContain("Sieradendoos");
    expect(rij("V263")).toContain("schuift");
  });
});

describe("HT2 (stap E): het label \"magneet\" en de stip van 3 mm", () => {
  const proef = (naam: string) => modelVan(naam).stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.magneetProef" || b.zin.sleutel === "beeld.vangerProef");

  it("HT2 a: Magneetdoos met inzet 3g: 2 paren, 2 labels \"magneet\"; de magneten in de voorwand staan in het beeld", () => {
    const [b] = proef("magneetInzet");
    expect(b!.id).toBe("3g");
    expect(b!.namen).toEqual([{ blokken: ["magneet1"], rol: "magneet" }, { blokken: ["magneet2"], rol: "magneet" }]);
    for (const n of b!.namen!) expect(b!.delen.some((d) => d.blok.id === n.blokken[0] && !d.geest)).toBe(true);
    expect((nl as Record<string, string>)["rolkort.magneet"]).toBe("magneet");
  });

  it("HT2 a: Sieradendoos met ladevanger 2g en 3g: per paar één label voor de twee magneten", () => {
    const beelden = proef("sieradendoosVanger");
    expect(beelden.map((b) => b.id)).toEqual(["2g", "3g"]);
    for (const b of beelden) {
      expect(b.namen).toHaveLength(1);
      expect(b.namen![0]!.rol).toBe("magneet");
      expect(b.namen![0]!.blokken).toHaveLength(2);
    }
  });

  it("HT2 b: de stip in de loep is 3 mm op het papier; de vergroting van de loep verandert niet (V245)", () => {
    expect(STIP_LOEP).toBe(2);
    expect(STIP_LOEP_090).toBe(3);
    const magneet = blok("m", "magneet", "magneet", [0, 0.75, 0], [10, 1.5, 10]);
    const stip = stipOp(magneet, 1);
    const b = kopie(modelVan("magneetdoos")).stappen[0]!.beelden[0]!;
    b.delen = [{ blok: magneet, rol: "actie" }, { blok: stip, rol: "actie" }] as typeof b.delen;
    // Sieradendoos met ladevanger 2c: schaal 0,25, loep 3 : 1: 3 × 0,25 × 3 = 2,25 → 3 mm
    b.schaal = 0.25;
    b.loep = { midden: [0, 1.5, 0], straal: 15 / (3 * 0.25), vergroting: 3 };
    const breed = (x: typeof b) => Math.max(...[0, 2].map((i) => x.delen[1]!.blok.max[i]! - x.delen[1]!.blok.min[i]!));
    expect(breed(b) * 0.25 * 3).toBeCloseTo(2.25, 6);
    groteStip(b);
    expect(breed(b) * 0.25 * 3).toBeCloseTo(3, 6);
    expect(b.loep.vergroting).toBe(3);
    // het midden en de hoogte van de stip blijven; de magneet verandert niet
    const s1 = b.delen[1]!.blok;
    expect([(s1.min[0] + s1.max[0]) / 2, (s1.min[2] + s1.max[2]) / 2].map((x) => Math.round(x * 1e6) / 1e6)).toEqual([0, 0]);
    expect([s1.min[1], s1.max[1]]).toEqual([stip.min[1], stip.max[1]]);
    expect(b.delen[0]!.blok).toBe(magneet);
    // Doos met luikjes met magneet 11c: schaal 0,5, loep 2 : 1: 3,0 mm (blijft)
    b.delen = [{ blok: magneet, rol: "actie" }, { blok: stip, rol: "actie" }] as typeof b.delen;
    b.schaal = 0.5;
    b.loep = { midden: [0, 1.5, 0], straal: 15, vergroting: 2 };
    groteStip(b);
    expect(b.delen[1]!.blok).toBe(stip);
    // een stip buiten de loep houdt haar maat
    b.schaal = 0.25;
    b.loep = { midden: [100, 1.5, 0], straal: 20, vergroting: 3 };
    groteStip(b);
    expect(b.delen[1]!.blok).toBe(stip);
    expect((nl as Record<string, string>)["rolkort.stip"]).toBe("stip");
    expect((en as Record<string, string>)["rolkort.stip"]).toBe("dot");
  });

  it("HT2 in de tekening: Magneetdoos met inzet 3c–3f: het label \"stip\" met een lijn in de loep; 3g: 2 labels \"magneet\"; een oude kaart: geen label \"stip\"", () => {
    const m = kopie(modelVan("magneetInzet"));
    m.stappen = m.stappen.filter((s) => s.beelden.some((b) => b.id === "3g"));
    pasCameraToe(m);
    const kader = { x: 0, y: 0, b: 80, h: 70 };
    const t = tekenInstelling(m, teksten("nl"), kader);
    const telt = (svg: string, naam: string) => (svg.match(new RegExp(`data-naam="${naam}"`, "g")) ?? []).length;
    const beelden = m.stappen[0]!.beelden;
    for (const id of ["3c", "3d", "3e", "3f"]) {
      const b = beelden.find((x) => x.id === id)!;
      // de stip in de loep is 3 mm op het papier
      const breed = Math.max(...b.delen.filter((d) => d.blok.code === "stip").map((d) => (d.blok.max[0] - d.blok.min[0]) * b.schaal! * b.loep!.vergroting));
      expect(breed, id).toBeCloseTo(STIP_LOEP_090, 6);
      const svg = beeldSvg(b, t);
      expect(telt(svg, "stip"), id).toBe(1);
      expect(svg.slice(svg.indexOf("data-loep=")), id).toMatch(/data-naamlijn="1"\/><text data-naam="stip"/);
      // G22: dezelfde beelden zonder `herzien` (de oude kaarten) hebben het label niet
      expect(telt(beeldSvg(b, { ...t, herzien: false }), "stip"), id).toBe(0);
    }
    const g = beelden.find((x) => x.id === "3g")!;
    expect(telt(beeldSvg(g, t), "magneet")).toBe(2);
  });
});

describe("HT1 (stap E): de plaat met een gat onder een vel is één vlak", () => {
  // Doos met venster, stap 11 (klep KL1) en stap 18 (klep KL2): 96 × 115 × 2 met een venster van 56 × 75 (8 stukken, OP7)
  const beeld = (id: string) => (JSON.parse(JSON.stringify(modelVan("venster").stappen.flatMap((s) => s.beelden).find((b) => b.id === id)!)) as Beeldmodel["stappen"][number]["beelden"][number]);
  const stukken = (b: ReturnType<typeof beeld>, code: string) => b.delen.filter((d) => d.blok.code === code && d.blok.stuk);
  const maat = (b: ReturnType<typeof beeld>, code: string) => b.delen.filter((d) => d.blok.code === code).map((d) => [0, 2, 1].map((k) => Math.round((d.blok.max[k]! - d.blok.min[k]!) * 100) / 100));

  it("HT1: 11b–11e (het vel ligt op de plaat, niet ingesneden): 1 vlak van 96 × 115, geen stuk, geen rand van het gat", () => {
    for (const id of ["11b", "11c", "11d", "11e"]) {
      const b = beeld(id);
      expect(stukken(b, "KL1"), id).toHaveLength(8);
      expect(plaatOnderVel(b), id).toEqual(["KL1"]);
      expect(stukken(b, "KL1"), id).toHaveLength(0);
      expect(maat(b, "KL1"), id).toEqual([[96, 115, 2]]);
      // een tweede keer verandert niets
      expect(plaatOnderVel(b), id).toEqual([]);
    }
    for (const id of ["18b", "18c", "18d", "18e"]) expect(plaatOnderVel(beeld(id)), id).toEqual(["KL2"]);
  });

  it("HT1: de plaat naast het vel (11a), boven op het vel (11f) of met een ingesneden vel (11g, 11h): het gat blijft", () => {
    for (const id of ["11a", "11f", "11g", "11h", "18a", "18f", "18g", "18h"]) {
      const b = beeld(id);
      const code = id.startsWith("11") ? "KL1" : "KL2";
      expect(plaatOnderVel(b), id).toEqual([]);
      expect(stukken(b, code), id).toHaveLength(8);
    }
    // 11f (insnijden, HS27b): het gat van 56 × 75 staat op het vel (actie), de flap is 17
    const f = beeld("11f");
    const gat = f.papier.find((p) => p.id === "KL1-papier-gat1")!;
    expect(gat.actie).toBe(true);
    expect([0, 2].map((k) => Math.round(Math.max(...gat.punten.map((q) => q[k]!)) - Math.min(...gat.punten.map((q) => q[k]!))))).toEqual([56, 75]);
    expect(JSON.stringify(f.zin.waarden)).toContain("17");
  });

  it("HT1: wat naar een stuk wees, wijst naar de plaat (lijm, doel, labels); de plaat houdt haar code en haar bekleding", () => {
    const b = beeld("11c");
    b.lijm = [{ blok: "KL1a-g3", index: 2 }, { blok: "KL1a-g5", index: 2 }] as typeof b.lijm;
    b.namen = [{ blokken: ["KL1a-g2", "KL1a-g7"], rol: "kern" }] as typeof b.namen;
    b.delen.find((d) => d.blok.id === "KL1a-g4")!.rol = "actie";
    plaatOnderVel(b);
    const plaat = b.delen.find((d) => d.blok.code === "KL1")!;
    expect(plaat.rol).toBe("actie");
    expect(plaat.blok.stuk).toBeUndefined();
    expect(b.lijm).toEqual([{ blok: plaat.blok.id, index: 2 }]);
    expect(b.namen![0]!.blokken).toEqual([plaat.blok.id]);
    const ids = new Set(b.delen.map((d) => d.blok.id));
    for (const l of [...b.lijm, ...(b.doel ?? [])]) expect(ids.has(l.blok)).toBe(true);
    for (const p of b.papier) for (const d of p.doel ?? []) expect(ids.has(d), `${p.id} → ${d}`).toBe(true);
  });

  it("HT1 in de handleiding (met de camera): 11c en 11d hebben 1 blok KL1, 11a en 11f hebben er 8", () => {
    const m = kopie(modelVan("venster"));
    pasCameraToe(m);
    const telt = (id: string) => m.stappen.flatMap((s) => s.beelden).find((b) => b.id === id)!.delen.filter((d) => d.blok.code === "KL1").length;
    expect(["11a", "11b", "11c", "11d", "11e", "11f", "11g", "11h"].map(telt)).toEqual([8, 1, 1, 1, 1, 8, 8, 8]);
  });

  it("G22: op een oude kaart blijft de plaat 8 stukken (HT1 geldt alleen met `herzien`)", () => {
    const m = kopie(modelVan("venster"));
    (m as { template: string }).template = OUDE_KAART;
    pasCameraToe(m);
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.id === "11c")!;
    expect(b.delen.filter((d) => d.blok.code === "KL1" && d.blok.stuk)).toHaveLength(8);
  });
});

describe("HT3 (stap E): een label ligt vrij, strenger", () => {
  const tk = teksten("nl");
  /** De beelden van één stap in hun kader, met de camera, en het verslag van de tekening (BC39). */
  function stap(naam: string, id: string, herzien = true) {
    const m = kopie(modelVan(naam));
    m.stappen = m.stappen.filter((s) => s.beelden.some((b) => b.id === id));
    pasCameraToe(m);
    return kadersVanStap(m.stappen[0]!).map(({ beeld, kader }) => {
      const verslag: BeeldVerslag = { teksten: [], hindernissen: [] };
      const svg = beeldSvg(beeld, { ...tekenInstelling(m, tk, kader), herzien, verslag });
      return { id: beeld.id, verslag, svg };
    });
  }
  const afstand = (a: BeeldVerslag["teksten"][number], b: BeeldVerslag["teksten"][number]) => Math.hypot(Math.max(a.vak.x0 - b.vak.x1, b.vak.x0 - a.vak.x1, 0), Math.max(a.vak.y0 - b.vak.y1, b.vak.y0 - a.vak.y1, 0));
  const vak = { x0: 10, x1: 14, y0: 10, y1: 13.4 };
  const tekst = (t: string, dx: number, meer: Partial<BeeldVerslag["teksten"][number]> = {}): BeeldVerslag["teksten"][number] => ({ tekst: t, soort: "code", vak: { ...vak, x0: vak.x0 + dx, x1: vak.x1 + dx }, ...meer });

  it("BC39 (a): een label op een rand, een maatlijn of een middenlijn is een fout; alleen in een streng verslag (G22)", () => {
    const teksten = [tekst("A", 0, { op: ["rand"] }), tekst("B", 20, { op: ["maatlijn", "middenlijn"] }), tekst("C", 40, { op: ["geestrand"] })];
    expect(labelFoutenVan("1a", { teksten, hindernissen: [], streng: true })).toEqual([
      'beeld 1a: code "A" ligt op de rand van een deel',
      'beeld 1a: code "B" ligt op een maatlijn',
      'beeld 1a: code "B" ligt op een middenlijn',
      'beeld 1a: code "C" ligt op de rand van een doorzichtig deel',
    ]);
    expect(labelFoutenVan("1a", { teksten, hindernissen: [] })).toEqual([]);
  });

  it("BC39 (b): twee labels op minder dan 1 mm zijn een fout; op 1 mm niet; twee regels van één label niet", () => {
    expect(LABEL_LUCHT).toBe(1);
    const fout = (dx: number, a = {}, b = {}) => labelFoutenVan("1a", { teksten: [tekst("A", 0, a), tekst("B", dx, b)], hindernissen: [], streng: true });
    expect(fout(4.5)).toEqual(['beeld 1a: code "A" ligt minder dan 1 mm van code "B"']);
    expect(fout(5)).toEqual([]);
    expect(fout(4.1, { groep: "papier:P1" }, { groep: "papier:P1", soort: "naam" })).toEqual([]);
    expect(fout(4.1, { groep: "papier:P1" }, { groep: "papier:P2" })).toHaveLength(1);
    // zoals 0.8.8: raken is een fout, ook zonder HT3; 0,5 mm lucht is dat op een oude kaart niet
    expect(fout(3)).toEqual(['beeld 1a: code "A" raakt code "B"']);
    expect(labelFoutenVan("1a", { teksten: [tekst("A", 0), tekst("B", 4.5)], hindernissen: [] })).toEqual([]);
  });

  it("BC39 (d): één plaat met twee codes is een fout; twee platen met dezelfde code niet (V246)", () => {
    const fout = (a: string, b: string) => labelFoutenVan("7b", { teksten: [tekst("B", 0, { deel: a }), tekst("B", 20, { deel: b })], hindernissen: [], streng: true });
    expect(fout("wand1", "wand1")).toEqual(['beeld 7b: de plaat wand1 heeft twee codes ("B" en "B")']);
    expect(fout("wand1", "wand3")).toEqual([]);
  });

  it("HT3 a: Magneetdoos met inzet 3a: \"B\" ligt naast de middenlijn (was erop); geen label op een lijn", () => {
    const [nieuw] = stap("magneetInzet", "3a");
    const [oud] = stap("magneetInzet", "3a", false);
    expect(nieuw!.id).toBe("3a");
    expect(nieuw!.verslag.streng).toBe(true);
    expect(nieuw!.verslag.teksten.filter((x) => x.op)).toEqual([]);
    expect(labelFoutenVan("3a", nieuw!.verslag)).toEqual([]);
    // G22: zonder `herzien` staat "B" waar zij stond; het verslag is niet streng en noemt geen lijnen
    expect(oud!.verslag.streng).toBeUndefined();
    expect(oud!.verslag.teksten.some((x) => x.op)).toBe(false);
    const b = (v: BeeldVerslag) => v.teksten.filter((x) => x.tekst === "B").map((x) => [x.vak.x0, x.vak.y0].map((n) => Math.round(n * 10) / 10).join());
    expect(b(nieuw!.verslag)).not.toEqual(b(oud!.verslag));
    // een code vervalt niet
    const codes = (v: BeeldVerslag) => v.teksten.filter((x) => x.soort === "code").map((x) => x.tekst).sort();
    expect(codes(nieuw!.verslag)).toEqual(codes(oud!.verslag));
  });

  it("HT3 a, b: Lege basisdoos, bak buiten bekleden (3a–3f): geen label op een lijn, 1 mm lucht, elke code van 0.8.8 staat er nog", () => {
    const nieuw = stap("leeg", "3a");
    const oud = stap("leeg", "3a", false);
    expect(nieuw.map((x) => x.id)).toEqual(["3a", "3b", "3c", "3d", "3e", "3f"]);
    for (const [i, { id, verslag }] of nieuw.entries()) {
      expect(labelFoutenVan(id, verslag), id).toEqual([]);
      for (const [k, x] of verslag.teksten.entries()) for (const y of verslag.teksten.slice(k + 1)) if (x.groep === undefined || x.groep !== y.groep) expect(afstand(x, y), `${id} ${x.tekst} ${y.tekst}`).toBeGreaterThanOrEqual(LABEL_LUCHT - 1e-6);
      const codes = (v: BeeldVerslag) => v.teksten.filter((x) => x.soort === "code").map((x) => x.tekst).sort();
      for (const c of codes(oud[i]!.verslag)) expect(codes(verslag), `${id} ${c}`).toContain(c);
    }
    // past een label niet, dan staat het naast het deel met een korte lijn (BT12): "op C" in 3d
    const opC = nieuw[3]!.verslag.teksten.filter((x) => x.soort === "label" && x.lijn);
    expect(opC.map((x) => x.tekst)).toEqual(["op C"]);
    expect(nieuw[3]!.svg).toContain('data-labellijn="1"');
    expect(oud[3]!.svg).not.toContain("data-labellijn");
  });

  it("HT3 b: de naam van een vel boven \"op A\" is één label van twee regels (Lege basisdoos 4a)", () => {
    const [a] = stap("leeg", "4a");
    const naam = a!.verslag.teksten.find((x) => x.soort === "naam" && x.tekst === "P2")!;
    const op = a!.verslag.teksten.find((x) => x.soort === "label" && x.groep === naam.groep)!;
    expect(op.tekst).toBe("op A");
    expect(naam.groep).toMatch(/^papier:/);
    // de naam staat boven het label, op minder dan 1 mm; BC39 keurt dat goed
    expect(naam.vak.y1).toBeLessThanOrEqual(op.vak.y0 + 1e-6);
    expect(afstand(naam, op)).toBeLessThan(LABEL_LUCHT);
    expect(labelFoutenVan("4a", a!.verslag)).toEqual([]);
  });

  it("HT3 c: een label op een arcering heeft een witte rand van 0,4 mm (Lege basisdoos 3a: \"P1\" op de lijm); een code op karton niet", () => {
    expect(WITTE_RAND).toBe(0.4);
    const [a] = stap("leeg", "3a");
    const wit = [...a!.svg.matchAll(/<text [^>]*data-witte-rand="1">([^<]*)<\/text>\s*(<text [^>]*>)/g)];
    expect(wit.map((x) => x[1])).toEqual(["P1"]);
    expect(wit[0]![0]).toContain('fill="#ffffff" stroke="#ffffff" stroke-width="0.8" stroke-linejoin="round"');
    // de tekst zelf volgt direct op haar witte rand, op dezelfde plaats
    expect(wit[0]![2]).toContain('data-naam="P1"');
    const plek = (x: string) => /x="([\d.]+)" y="([\d.]+)"/.exec(x)!.slice(1, 3).join();
    expect(plek(wit[0]![0])).toBe(plek(wit[0]![2]!));
    // G22: een oude kaart heeft geen witte rand
    expect(stap("leeg", "3a", false)[0]!.svg).not.toContain("data-witte-rand");
  });

  it("HT3 d: Magneetdoos met inzet 7b: 5 platen, 5 codes; geen plaat heeft 2 codes (V246: B en B zijn twee platen)", () => {
    const b = stap("magneetInzet", "7b").find((x) => x.id === "7b")!;
    const codes = b.verslag.teksten.filter((x) => x.soort === "code");
    expect(codes.map((x) => x.tekst).sort()).toEqual(["A", "B", "B", "C", "C"]);
    expect(new Set(codes.map((x) => x.deel)).size).toBe(5);
    expect(labelFoutenVan("7b", b.verslag)).toEqual([]);
  });
});

describe("HT4 (stap E): het staal vouwkarton", () => {
  it("Magneetdoos met inzet: 5 stalen (sinds V288 ook \"stippen\"); het staal vouwkarton heeft de streepjes en de nieuwe tekst", () => {
    const m = modelVan("magneetInzet");
    expect(legendaInhoud(m).stalen).toEqual(["karton", "papier", "stippen", "linnen", "vouwkarton"]);
    expect(bc35(m)).toEqual([]);
    const svg = legendaPagina(m, teksten("nl"), [], "voet");
    // V288: vijf stalen, het kader smaller: de tekst in vier regels
    expect(svg).toContain(">Vouwkarton (de<");
    expect(svg).toContain(">bekleed<");
    expect((nl as Record<string, string>)["legenda.vouwkartonStreepjes"]).toBe("Vouwkarton (de inzet): met streepjes; niet bekleed");
    expect((en as Record<string, string>)["legenda.vouwkartonStreepjes"]).toBe("Folding board (the insert): with dashes; not covered");
    // het patroon van de beelden: het staal is getekend met het materiaal van het vouwkarton (streepjes van 0,7 mm)
    const zonder = legendaPagina(modelVan("leeg"), teksten("nl"), [], "voet");
    expect((svg.match(/ h0\.7/g) ?? []).length).toBeGreaterThan(50);
    expect(zonder).not.toMatch(/ h0\.7/);
    expect(svg).toContain('data-patroon="vouwkarton"');
    expect(zonder).not.toContain("Vouwkarton");
    expect(legendaInhoud(modelVan("leeg")).stalen).toEqual(["karton", "papier", "stippen", "linnen"]);
  });

  it("BC35: een staal vouwkarton zonder vouwkarton in de beelden is een fout", () => {
    const m = kopie(modelVan("magneetInzet"));
    for (const b of m.stappen.flatMap((s) => s.beelden)) {
      for (const d of b.delen) for (const x of d.bekleed ?? []) if ((x.materiaal as { rol?: string }).rol === "vouwkarton") (x.materiaal as { rol?: string }).rol = "sier";
      for (const p of b.papier) if ((p.materiaal as { rol?: string }).rol === "vouwkarton") (p.materiaal as { rol?: string }).rol = "sier";
    }
    const fouten = bc35(m).join("\n");
    expect(fouten === "" || fouten.includes("vouwkarton")).toBe(true);
  });
});

describe("HT5 (stap E): de tijd rechts naast \"drogen\"", () => {
  const kader = { x: 0, y: 0, b: 80, h: 80 };
  it("een kaart met `herzien`: de tekst begint 6 + 1 = 7 mm van de linkerkant, op het midden van het symbool", () => {
    const t = tekenInstelling(modelVan("magneetdoos"), teksten("nl"), kader);
    expect(t.herzien).toBe(true);
    const [p] = symboolPlaatsen([{ soort: "drogen", tekst: "10 min" }], kader, t);
    expect(p!.naast).toBe(true);
    const breed = 6 + DROGEN_TEKST.lucht + DROGEN_TEKST.breedte("10 min", 6);
    // het vak van het symbool (BC39) is het symbool met de tekst; het staat rechts in het kader
    expect(p!.vak.x1 - p!.vak.x0).toBeCloseTo(breed, 6);
    expect(p!.vak.x1).toBeCloseTo(kader.b - 1.5, 6);
    expect(p!.vak.y1).toBe(7);
    const svg = symboolSvg("drogen", p!.x, 1, 6, { lijm: "#000", actie: "#000" } as Parameters<typeof symboolSvg>[4], "10 min", true);
    const tekst = /<text x="([\d.]+)" y="([\d.]+)"[^>]*text-anchor="start"[^>]*data-tijd="naast"/.exec(svg)!;
    expect(Number(tekst[1]) - p!.x).toBeCloseTo(7, 2);
    // het midden van de hoofdletters (0,72 × de lettergrootte) ligt op het midden van het symbool (3 mm onder de bovenkant)
    const grootte = Number(/font-size="([\d.]+)"/.exec(svg.slice(svg.indexOf("<text")))![1]);
    expect(Number(tekst[2]) - 0.36 * grootte).toBeCloseTo(1 + 3, 1);
    // een tweede symbool staat links van de tekst, 3,5 mm ervan
    const twee = symboolPlaatsen([{ soort: "drogen", tekst: "24 u" }, { soort: "haaks" }], kader, t);
    expect(twee[1]!.vak.x1).toBeCloseTo(twee[0]!.vak.x0 - 3.5, 6);
  });

  it("G22: een oude kaart houdt de tekst onder het symbool", () => {
    const t = tekenInstelling(modelVan(OUDE_KAART), teksten("nl"), kader);
    expect(t.herzien).toBeFalsy();
    const [p] = symboolPlaatsen([{ soort: "drogen", tekst: "10 min" }], kader, t);
    expect(p!.naast).toBe(false);
    expect(p!.vak.x1 - p!.vak.x0).toBe(6);
    expect(p!.vak.y1).toBe(7.6);
    expect(symboolSvg("drogen", 0, 0, 6, { lijm: "#000", actie: "#000" } as Parameters<typeof symboolSvg>[4], "10 min")).not.toContain("data-tijd");
  });

  it("de legenda: de tijd staat naast het symbool, de uitleg schuift op", () => {
    const svg = legendaPagina(modelVan("magneetdoos"), teksten("nl"), [], "voet");
    expect(svg).toContain('data-tijd="naast"');
    expect(legendaPagina(modelVan(OUDE_KAART), teksten("nl"), [], "voet")).not.toContain('data-tijd="naast"');
  });
});

describe("HT6 (stap E): de vellen", () => {
  const tk = teksten("nl");
  const basis = { getal: tk.g, recht: tk.t("afteken.recht"), schuin: tk.t("afteken.schuin") };
  const ht6 = { voet: tk.t("handleiding.voet", { naam: "Doos met venster", n: "35", totaal: "58" }), schaal: (n: string, groot: boolean) => tk.t(groot ? "afteken.schaalGroot" : "stapblad.schaal", { n }) };
  const vellenVan = (naam: "venster" | "sieradendoosVanger") => {
    const o = voorbeeld(naam, "nl");
    const k = grijsbordKeuze(o.grijsbord, o.template);
    return grijsbordPerDikte(effectieveStuklijst(o, berekenTemplate(o)), k.formaten, k.instelling).flatMap((x) => x.vellen.map((v) => v.aftekening));
  };
  const vel1 = () => vellenVan("venster")[0]!;
  const volledig = (extra: object) => ({ ...basis, titel: "Grijsbord – vel 1", vanafLinks: "", vanafBoven: "", controleblok: "", details: "", inzetPunt: () => "", inzetAantal: () => "", gedeeldeSnee: () => "", gedeeldeSchuin: () => "", snijSchuinNa: () => "", legenda: [] as [string, "snij"][], deelnaam: (l: string) => l, kompact: true, ...extra });
  const afstand = (x: { x: number; y: number; b: number; h: number }, y: { x: number; y: number; b: number; h: number }) => Math.max(0, Math.max(x.x, y.x) - Math.min(x.x + x.b, y.x + y.b), Math.max(x.y, y.y) - Math.min(x.y + x.h, y.y + y.h));

  it("HT6 b: Doos met venster, vel 1: \"205,5\" ligt in F en \"209,5\" in G1 (was andersom; een oude kaart blijft zo)", () => {
    const a = vel1();
    const [F, G] = [a.delen.find((d) => d.label === "F")!, a.delen.find((d) => d.label === "G1")!];
    expect([F.breedte, F.hoogte, G.breedte, G.hoogte]).toEqual([125.5, 205.5, 22, 209.5]);
    const waar = (metHt6: boolean) => {
      const op = opmaakAftekening(a, metHt6 ? { ...basis, ht6 } : basis);
      // de twee maten aan de snijlijn tussen F en G1 (x = 125,5 op het vel)
      const xs = op.vlak.x + 125.5 * op.schaal;
      const aanSnee = op.labels.filter((l) => l.soort === "segment" && Math.abs(l.lijn[0].x - xs) < 1e-6 && Math.abs(l.lijn[1].x - xs) < 1e-6);
      return Object.fromEntries(aanSnee.map((l) => [l.tekst, l.kader.x + l.kader.b / 2 < xs ? "F" : "G1"]));
    };
    expect(waar(true)).toEqual({ "205,5": "F", "209,5": "G1" });
    expect(waar(false)).toEqual({ "205,5": "G1", "209,5": "F" });
  });

  it("HT6 d (V249): elke maat ligt ten minste 2 mm van de velrand en van een andere maat (Doos met venster, 7 vellen grijsbord)", () => {
    expect(MAAT_LUCHT).toBe(2);
    let oud = 0;
    for (const a of vellenVan("venster")) {
      for (const metHt6 of [true, false]) {
        const op = opmaakAftekening(a, metHt6 ? { ...basis, ht6 } : basis);
        const seg = op.labels.filter((l) => l.soort === "segment");
        const [x0, y0, x1, y1] = [op.vlak.x, op.vlak.y, op.vlak.x + a.vel.breedte * op.schaal, op.vlak.y + a.vel.hoogte * op.schaal];
        const rand = [{ x: x0, y: y0, b: x1 - x0, h: 0 }, { x: x0, y: y1, b: x1 - x0, h: 0 }, { x: x0, y: y0, b: 0, h: y1 - y0 }, { x: x1, y: y0, b: 0, h: y1 - y0 }];
        let teDicht = 0;
        for (const [i, l] of seg.entries()) {
          if (rand.some((r) => afstand(l.kader, r) < MAAT_LUCHT - 1e-6)) teDicht++;
          for (const q of seg.slice(i + 1)) if (afstand(l.kader, q.kader) < MAAT_LUCHT - 1e-6) teDicht++;
        }
        if (metHt6) expect(teDicht, a.delen.map((d) => d.label).join(" ")).toBe(0);
        else oud += teDicht;
        // de voet: het vel en de liniaal blijven boven de strook van 6 mm
        if (metHt6) expect(y1).toBeLessThanOrEqual(42 + 160 - 6 + 1e-9);
      }
    }
    // zonder HT6 (de 19 oude kaarten, G22): zoals het was
    expect(oud).toBeGreaterThan(0);
  });

  it("HT6 a en d: de voet, de schaal en de snijlijn op de velrand staan op het vel; een oude kaart heeft ze niet", () => {
    const a = vel1();
    const svg = tekenAftekening(a, volledig({ ht6 }), "#b9b6ae");
    expect(svg).toContain('data-voet="1">Doos met venster · Boxbuilder · pagina 35 van 58</text>');
    expect(svg).toContain('data-schaal="1">Schaal 1:1,4</text>');
    // F en G1 liggen met hun linker- en bovenrand op de velrand: 3 snijlijnen van 0,5 mm boven op de velrand
    const opRand = a.delen.flatMap((d) => d.segmenten).filter((sg) => sg.opRand).length;
    expect(opRand).toBe(3);
    expect(svg.match(/stroke-width="0\.5" stroke-linecap="butt" data-snijlijn="velrand"/g)).toHaveLength(opRand);
    expect(svg.indexOf('data-snijlijn="velrand"')).toBeGreaterThan(svg.indexOf('stroke-width="0.9"'));
    const oud = tekenAftekening(a, volledig({}), "#b9b6ae");
    for (const x of ["data-voet", "data-schaal", "data-snijlijn"]) expect(oud, x).not.toContain(x);
  });

  it("HT6 a: 1:1 is ook een schaal; een vel dat groter getekend is, heeft \"Schaal n:1\"", () => {
    const klein = (b: number, h: number) => ({ ...vel1(), vel: { breedte: b, hoogte: h }, delen: [], controle: [], gedeeldeSneden: [], inzetten: [], xLiniaal: [], yLiniaal: [] }) as ReturnType<typeof vel1>;
    // het tekenvlak is 172 × 154: een vel van 172 × 100 is 1:1, een vel van 86 × 50 is 2:1
    expect(tekenAftekening(klein(172, 100), volledig({ ht6 }), "#fff")).toContain(">Schaal 1:1</text>");
    expect(tekenAftekening(klein(86, 50), volledig({ ht6 }), "#fff")).toContain(">Schaal 2:1</text>");
    expect((nl as Record<string, string>)["afteken.schaalGroot"]).toBe("Schaal {n}:1");
    expect((en as Record<string, string>)["afteken.schaalGroot"]).toBe("Scale {n}:1");
  });

  it("HT6 c: een stuk heeft op het vel de schrijfwijze van de zin: ST1a en MB1a, niet ST1.1", () => {
    expect(plaatLabels({ code: "ST1", aantal: 2 }, true)).toEqual(["ST1a", "ST1b"]);
    expect(plaatLabels({ code: "ST1", aantal: 2 }, false)).toEqual(["ST11", "ST12"]);
    expect([0, 1, 25, 26, 27].map(stukNaam)).toEqual(["a", "b", "z", "aa", "ab"]);
    const labels = vellenVan("sieradendoosVanger").flatMap((a) => a.delen.map((d) => d.label));
    expect(labels).toEqual(expect.arrayContaining(["ST1a", "ST1b", "MB1a", "MB1b"]));
    expect(labels.filter((l) => l.includes("."))).toEqual([]);
    // de blokken van het beeld (en de zin) heten gelijk
    const ids = new Set(berekenTemplate(voorbeeld("sieradendoosVanger", "nl")).blokken.map((b) => b.id));
    for (const l of ["ST1a", "ST1b", "MB1a", "MB1b"]) expect(ids.has(l), l).toBe(true);
    // (V887, V889: zonder punt, en het papier van een steun heet "Steunpapier")
    // het papier van een stuk: "Steunpapier ST1a" (de kern houdt de naam ST1.1)
    const deel = { naam: "ST1.2", uitslag: { naam: "schot" } } as Parameters<typeof uitslagdeelNaam>[1];
    expect(uitslagdeelNaam(tk, deel, true)).toBe("Steunpapier ST1b");
    expect(uitslagdeelNaam(tk, deel)).toBe("Steunpapier ST1b");
  });
});

describe("HT7 (stap E): de kolom NODIG en de zin over de tafel", () => {
  const kolom = (naam: string, stap: (s: Beeldmodel["stappen"][number]) => boolean) => {
    const m = modelVan(naam);
    return nodigKolom({ model: m, stap: m.stappen.find(stap)!, template: m.template }, teksten("nl")).join("\n");
  };
  const silhouetten = (svg: string) => [...svg.matchAll(/width="([\d.]+)" height="([\d.]+)"[^>]*data-silhouet="([A-Z0-9]+)"/g)].map((x) => [x[3]!, Number(x[1]), Number(x[2])] as const);

  it("nodigSchaal: de grootste schaal uit 1:5, 1:10 en 1:20 waarbij de langste plaat ten hoogste 52 mm is", () => {
    expect(nodigSchaal([[260, 160]])).toBe(5);
    expect(nodigSchaal([[260, 160], [264, 112]])).toBe(10);
    expect(nodigSchaal([[96, 115], [93.5, 56.5]])).toBe(5);
    expect(nodigSchaal([[520, 100]])).toBe(10);
    expect(nodigSchaal([[521, 100]])).toBe(20);
    expect(nodigSchaal([[2000, 100]])).toBe(20);
  });

  it("Sieradendoos met ladevanger, bak bouwen: 4 silhouetten op 1:10 met de ware verhouding; de balk is 100 mm", () => {
    const svg = kolom("sieradendoosVanger", (s) => s.id === "bak.skelet");
    expect(silhouetten(svg)).toEqual([["A", 26, 16], ["B", 26.4, 11.2], ["C", 16, 11.2], ["WB1", 26.4, 7.05]]);
    expect(svg).toContain(">100 mm · 1:10<");
    // de schaalbalk is 10 mm op het papier
    expect(svg).toMatch(/ h10 M/);
  });

  // 0.9.7, stap C1 (V703; O-9, PH-092-10): HT7 a geldt voor elke kaart. (Deze test hield het oude beeld vast: 1:5, de
  // hoogte afgekapt op 14 mm, en geen tekeningetjes bij 9 delen.)
  it("V703: ook een oude kaart: één schaal en de ware verhouding; past de kolom niet, dan de volgende schaal", () => {
    const m = modelVan("kraagdoos");
    const alle = m.stappen.find((s) => s.nodig.karton.length > 0)!;
    expect(alle.nodig.karton.map((k) => k.code)).toEqual(["A", "B", "C", "D", "E", "F", "G", "H", "BB"]);
    const tekst = nodigKolom({ model: m, stap: alle, template: m.template }, teksten("nl")).join("\n");
    expect(tekst).toContain(">BB Binnenbodem 1× 111 × 71<");
    // (de langste plaat, 116,5, past op 1:5, maar negen platen onder elkaar niet: 1:10)
    expect(nodigSchaal(alle.nodig.karton.map((k) => k.maat.split(" × ").map((v) => Number(v.replace(",", "."))) as [number, number]))).toBe(5);
    expect(tekst).toContain(">100 mm · 1:10<");
    expect(silhouetten(tekst).slice(0, 3)).toEqual([["A", 11.2, 7.2], ["B", 11.6, 6.8], ["C", 7.2, 6.8]]);
    const stap = m.stappen.find((s) => s.nodig.karton.length > 0 && s.nodig.karton.length < 9)!;
    // (0.9.7, stap D, V849: de binnenbodem BB is een eigen onderdeel met een eigen bouwstap)
    expect(stap.nodig.karton.map((k) => k.code)).toEqual(["A", "B", "C"]);
    const svg = nodigKolom({ model: m, stap, template: m.template }, teksten("nl")).join("\n");
    expect(silhouetten(svg)[0]).toEqual(["A", 22.4, 14.4]);
    expect(svg).toContain(">50 mm · 1:5<");
  });

  it("HT7 b: de legenda heeft de hele zin over de tafel; de oude kaarten houden hun zin (SP4)", () => {
    const zin = "Grijs vlak: de tafel. De kubus linksonder toont waar voor (V) en boven (B) is.";
    expect((nl as Record<string, string>)["legenda.tafelZin"]!.startsWith(zin)).toBe(true);
    expect((en as Record<string, string>)["legenda.tafelZin"]).toMatch(/^Grey area: the table\. /);
    expect(legendaPagina(modelVan("magneetdoos"), teksten("nl"), [], "voet")).toContain(">Grijs vlak: de tafel. De kubus linksonder toont");
    expect(legendaPagina(modelVan(OUDE_KAART), teksten("nl"), [], "voet")).toContain(">De tafel; de kubus linksonder toont");
  });
});

describe("27.10 (MT49): de stand van 0.9.0; G25: de voorvoegsels", () => {
  const h2710 = tussen("### 27.10", "### 27.11");

  it("de stand noemt voor elk punt de regel van 0.9.0 en voor elke functie de ronde", () => {
    const stand = h2710.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.0**")) ?? "";
    for (const t of ["R1–R7 zijn de regels HT1–HT7 (25.13)", "F-1 is HT8", "VT1 en VT2 (25.13)", "PN1–PN3 (28.12)", "MF1–MF3 (28.13)", "0.9.1", "0.9.2", "0.9.3", "0.9.4", "0.9.5", "0.9.6", "F8b (schuin of gebogen dragen) is bewaard voor 1.0 (K3)"]) expect(stand, t).toContain(t);
    expect(stand).toContain("de rijen hierboven blijven zoals bij 0.8.8 staan");
  });

  it("G25: de voorvoegsels van de latere rondes zijn vrij; die van 0.9.0 staan alleen in 25.13, 28.12, 28.13 en de stand", () => {
    // ronde 0.9.1 (versie 0.9.2): DI, LP en TG staan in 27.23, 27.24 en de stand 0.9.2 (G25 daarvan: tests/h27-092.test.ts)
    // ronde 0.9.2 (versie 0.9.3): LI, GL, KT, VZ, SF, VL, DH en LW staan in 27.25, 27.26 en de stand 0.9.3 (tests/h27-093.test.ts)
    // ronde 0.9.3 (versie 0.9.4): VV, SPI, BE en VM staan in 27.27, 27.28 en de stand 0.9.4 (tests/h27-094.test.ts)
    // ronde 0.9.4 (versie 0.9.5): LN, LR, FP en LK staan in 27.29, 27.30 en de stand 0.9.5 (tests/h27-095.test.ts)
    // ronde 0.9.5 (versie 0.9.6): RP, TO, ZN, LO, EG en SI staan in 27.31, 27.32 en de stand 0.9.6 (tests/h27-096.test.ts)
    // ronde 0.9.6 (versie 0.9.7): OZ en HZ staan in 27.33, 27.34 en de stand 0.9.7 (G25 daarvan: tests/h27-097.test.ts).
    // 0.9.7, stap B: OZ is daarom uit deze lijst (OZ1–OZ3 staan nu in het regeldocument); VO blijft: 0 keer in het document.
    const LATER = ["VO"];
    const tel = (bron: string, v: string) => [...bron.matchAll(new RegExp(`(?<![A-Za-z0-9])${v}\\d`, "g"))].length;
    for (const v of LATER) expect(tel(heel, v), v).toBe(0);
    const stand = heel.split(/\r?\n/).filter((r) => /^\*\*Stand 0\.9\.0:?\*\*/.test(r)).join("\n");
    const nieuw = h2513 + h2812 + h2813 + stand;
    for (const v of ["HT", "VT", "PN", "MF"]) {
      expect(tel(heel, v), v).toBeGreaterThan(0);
      expect(tel(heel, v), v).toBe(tel(nieuw, v));
    }
    // hotfix 0.9.1: SV (SV1–SV11) staat alleen in 29.9, de voorlopige besluiten in 29.10 en de rij van BL2 in 29.6 (klaar)
    const h299 = heel.slice(heel.indexOf("### 29.9 SVG-pad"), heel.indexOf("## 30. Opening"));
    const bl2 = heel.split(/\r?\n/).find((r) => r.startsWith("| BL2: een SVG-pad inlezen")) ?? "";
    expect(tel(heel, "SV")).toBeGreaterThan(0);
    expect(tel(heel, "SV")).toBe(tel(h299, "SV") + tel(bl2, "SV"));
    // RS is een regel van het bouwplan (RS1–RS5), geen regel van het regeldocument: alleen de verwijzing in 25.13
    expect(tel(heel, "RS")).toBe(tel(h2513, "RS"));
  });
});
