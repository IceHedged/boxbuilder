// Bouwplan 0.9, ronde 0.9.0, stap B (STOP 1; MT50): de voorstel-regels van 25.13 (beeldtaal: HT1–HT8, VT1, VT2, BC41)
// staan in het regeldocument, elk met een voorbeeld met getallen. Deze test rekent de getallen na: de stand van nu met
// de bestaande kern en tekenlaag, het voorstel met de formules zoals ze in het document staan. De code van de regels
// komt in stap C en E (na het akkoord van STOP 1; een nieuw teken pas na akkoord, W17). Ook: de schetsen in
// docs/0.9.0/schets/, de voorlopige besluiten V240–V250, de stand van 27.10 (MT49) en G25 (de voorvoegsels zijn vrij).
// De voorbeelden die een beeldmodel of een handleiding nodig hebben, staan in `tests/h25-090.zwaar.test.ts`.
import { existsSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STIP_LOEP } from "../src/boxbuilder/kern/instructie/camera";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { symboolSvg } from "../src/boxbuilder/teken/symbolen";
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
  it("de paragraaf is een voorstel voor STOP 1 en noemt W17 en G22", () => {
    expect(h2513).toContain("Voorstel voor STOP 1 van het bouwplan 0.9, ronde 0.9.0 (nog geen akkoord)");
    expect(h2513).toMatch(/Een nieuw teken wordt pas gebouwd na het akkoord van de gebruiker \(W17\)/);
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
    const tekens = tussen("**Aanvulling op 25.2.3 (symbolen), BT6 en BT8 (na akkoord, W17):**", "**Voorlopige besluiten 0.9.0, beeldtaal**", h2513);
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
    expect(rij("HT8")).toContain("AS1 is 25 × 56, de flappen zijn 8; 6 rechte pijlen en \"aandrukken\" worden 2 vouwlijnen met elk een kwartboog");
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
    expect(r).toContain('"Vouw: om de streep-punt-lijn, zoals de pijl wijst"');
    expect(r).toContain('De regel van de boogpijl wordt "Klappen" (was "Vouwen, klappen")');
    expect((nl as Record<string, string>)["legenda.pijlBoog"]).toBe("Vouwen, klappen");
    // geteld in de zware test: de proef 8, half klappen 8, dicht klappen 8
    expect(8 + 8 + 8).toBe(24);
    expect(r).toContain("24 beelden met een boogpijl die geen vouw is (klappen en de proef)");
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
    const LATER = ["VO", "DI", "LP", "TG", "LI", "GL", "KT", "VZ", "SF", "VL", "DH", "LW", "VV", "SV", "SPI", "BE", "VM", "LN", "LR", "FP", "LK", "SI", "TO", "ZN", "LO", "EG", "OZ"];
    const tel = (bron: string, v: string) => [...bron.matchAll(new RegExp(`(?<![A-Za-z0-9])${v}\\d`, "g"))].length;
    for (const v of LATER) expect(tel(heel, v), v).toBe(0);
    const stand = heel.split(/\r?\n/).filter((r) => /^\*\*Stand 0\.9\.0:?\*\*/.test(r)).join("\n");
    const nieuw = h2513 + h2812 + h2813 + stand;
    for (const v of ["HT", "VT", "PN", "MF"]) {
      expect(tel(heel, v), v).toBeGreaterThan(0);
      expect(tel(heel, v), v).toBe(tel(nieuw, v));
    }
    // RS is een regel van het bouwplan (RS1–RS5), geen regel van het regeldocument: alleen de verwijzing in 25.13
    expect(tel(heel, "RS")).toBe(tel(h2513, "RS"));
  });
});
