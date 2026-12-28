// H27, 27.33 en 27.34 (bouwplan 0.9, ronde 0.9.6 "omzetten en herzien", versie 0.9.7; het plan 0.9.7, hoofdstuk 7, stap B):
// de regels OZ1–OZ3 (omzetten), HZ1–HZ4 en HZ5n (herzien), de besluiten V639 en verder (W6), het
// gegevensmodel, de stand 0.9.7 (27.10) en G25 (de voorvoegsels OZ en HZ staan alleen hier).
// Stap C1 (de antwoorden van STOP 1: 1a 2a 3a 4a 5b 6b 7b 8a 9a 10a 11a 12a 13a): V639–V666 hebben elk hun akkoord of
// wat het antwoord verandert (5b: V645; 6b: V649 en V650; 7b: V652); een besluit van stap C1 (V667 en verder) begint met
// "Stap C1; voorlopig." en wacht op STOP 2. Er komt geen veld `kaart` en geen melding bij het openen (6b).
// MT50: elk voorbeeld met getallen wordt nagerekend op de code van nu. Gedrag dat stap C bouwt (zetOm, de lijst HERZIEN,
// lusPlat in de kern, de lege lijsten), staat hier als it.todo met de naam van de regel: die test komt in stap C, eerst rood.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { referentieLicht } from "../scripts/referenties";
import { LUS_PLAT_DIKTE, lusPlat } from "../src/boxbuilder/kern/modulair/lus";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import { lus, LUS_BREEDTE } from "../src/boxbuilder/kern/bouwstenen/sluiting";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { HERZIEN } from "../src/boxbuilder/kern/herzien";
import { inv1, inv3 } from "../src/boxbuilder/kern/invarianten";
import { basisOntwerp } from "../src/boxbuilder/kern/modulair/bouw";
import { zetOm } from "../src/boxbuilder/kern/modulair/zet-om";
import { maakBeeldmodel } from "./helpers/eens";
import { pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { GROEP_LUS, LUS } from "../src/boxbuilder/kern/modulair/module/gedeeld";
import { doosDicht } from "../src/boxbuilder/kern/modulair/romp-los";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { standVan } from "../src/boxbuilder/kern/stand";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Blok3D } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { berekenMaten } from "../src/boxbuilder/kern/templates/kraagdoos";
import { BEKEND_090, BEKEND_091, BEKEND_092, BEKEND_094, composities } from "./helpers/composities";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const tussen = (van: string, tot: string) => heel.slice(heel.indexOf(van), heel.indexOf(tot, heel.indexOf(van) + van.length));
const h2733 = tussen("### 27.33 Omzetten en herzien (vanaf 0.9.7)", "### 27.34");
const h2734 = tussen("### 27.34 Besluiten 0.9.7", "## 28. Magneetsluiting");
const stand = heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.7**")) ?? "";
const rij = (deel: string, c: string) => deel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
const tel = (bron: string, v: string) => [...bron.matchAll(new RegExp(`(?<![A-Za-z0-9])${v}\\d`, "g"))].length;
const json = <T>(pad: string) => JSON.parse(readFileSync(pad, "utf8")) as T;
const som = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const REGELS = ["OZ1", "OZ2", "OZ3", "HZ1", "HZ2", "HZ3", "HZ4", "HZ5n"];
const besluiten = [...h2734.matchAll(/^\| V(\d+) \|/gm)].map((m) => Number(m[1]));
// de antwoorden van de gebruiker bij STOP 1 (docs/status/0.9.7-omzetten.md, "Antwoorden STOP 1")
const ANTWOORDEN = "1a 2a 3a 4a 5b 6b 7b 8a 9a 10a 11a 12a 13a";
// het laatste besluit van stap B; V667–V747 zijn van stap C1; V748 en verder van stap C2
const LAATSTE_B = 666;
const LAATSTE_C1 = 747;
// V748–V823: stap C2; V824–V829 en V844 (het nakijken): stap C3; de rest: stap D
const LAATSTE_C2 = 823;
const LAATSTE_C3 = 829;
const LEZER_C3 = 844;
// V847 en V848: het slot van stap C2 (de twee rode ontwerpen van de matrix)
const SLOT_C2 = [847, 848];
// V849–V863: stap D; V864 en verder: stap E
const EERSTE_E = 864;
/** Stap E eindigt met V879; V880 en verder zijn van stap F (de snelheid). */
const LAATSTE_E = 879;
/** V667–V882 hebben het antwoord van STOP 2 ("Alles a"); V883–V987 volgen eruit en hebben het akkoord van STOP 3 (antwoord 20a). */
const LAATSTE_STOP2 = 882;
/** V883–V912: stap F; V913–V949: stap G (het herstel na de blinde lezingen g1 en g2). */
const LAATSTE_F = 912;
const LAATSTE_G = 949;
/** V950–V987: stap H (de paginacontrole; V976 en verder na de nakijkers). */
const LAATSTE_H = 987;
/** V988 en verder bouwen de antwoorden van STOP 3 ("alles a, 3b 12b 18b"); elke rij noemt haar antwoord. */
const LAATSTE = 1007;
/** Per antwoord met een bouw: zijn besluiten. 3b, 12b en 18b hebben er geen; 19a, 20a en 21a bouwen niets. */
const STOP3: Readonly<Record<string, number[]>> = { "1a": [989, 992], "2a": [988], "4a": [990], "5a": [993], "6a": [994], "7a": [996], "8a": [995], "9a": [999, 1005], "10a": [1000, 1001, 1006, 1007], "11a": [997], "13a": [1002], "14a": [1003], "15a": [998], "16a": [1004], "17a": [991] };

// de 19 oude kaarten: KAARTEN buiten de groep Modulair en zonder de Magneetdoos (27.33, "Namen")
const OUD = KAARTEN.filter((k) => k.template !== "modulair" && k.template !== "magneetdoos");
const OUDE_TEMPLATES = [...new Set(OUD.map((k) => k.template))];
const OMGEZET = ["o1", "o2", "bakkentoren"];

interface Nullijn {
  ontwerpen: number;
  totaal: Record<string, number>;
  perOntwerp: Record<string, Record<string, number>>;
}
// de nullijn zoals zij bij het begin van stap C2 was (920 meldingen); stap C2 verlaagt tests/fixtures/0.8.5/nullijn.json per template
const nullijn = json<Nullijn>("tests/fixtures/0.9.7/nullijn-voor-c2.json");
type Uitvoer = { template: string; buitenmaat: { lengte: number; breedte: number; hoogte: number }; afgeleid: Record<string, number>; stuklijst: Record<string, unknown> };
const voor = json<Record<string, Uitvoer>>("tests/fixtures/0.9.7/uitvoer-096.json");
// de meting van stap B met herzien aan (docs/0.9.7/stap-b/meting-herzien.md, hoofdstuk 1 tot en met 5; de ruwe getallen)
type Telling = { telt: number; bekend: number };
interface Meting {
  totaal: Record<string, Telling & { ontwerpen: number; bc2cTelt: number; bc2cBekend: number }>;
  controleM0: { nullijnSom: number; afwijkingenVanNullijn: unknown[] };
  bovenDeNullijn: Record<string, Record<string, string[]>>;
  perKaart: Record<string, { template: string; plan32: number } & Record<"M0" | "M1" | "M2", Telling & { perCode: Record<string, Telling> }>>;
  laag1: { verschilMetBestand: Record<string, Record<string, unknown[]>>; fixtures: Record<string, Record<string, unknown[]>>; hashAndersDanM0: unknown[] };
  snijvel: Record<string, { M0: string[]; M1: string[] }>;
}
const meting = json<Meting>("docs/0.9.7/stap-b/meting-herzien.json");
const metingTekst = readFileSync("docs/0.9.7/stap-b/meting-herzien.md", "utf8");

function bestanden(map: string): string[] {
  return readdirSync(map)
    .sort()
    .flatMap((n) => {
      const p = join(map, n).replaceAll("\\", "/");
      return statSync(p).isDirectory() ? bestanden(p) : p.endsWith(".boxbuilder") ? [p] : [];
    });
}
/** Elk bestand in tests/fixtures/ met zijn template (uit de tekst, vóór het schema). */
const FIXTURES = bestanden("tests/fixtures").flatMap((pad) => {
  try {
    const o = JSON.parse(readFileSync(pad, "utf8")) as { template?: string; modus?: string; wijzigingslog?: unknown[]; onderdelen?: Record<string, unknown> };
    return typeof o.template === "string" ? [{ pad, o, template: o.template }] : [];
  } catch {
    return [];
  }
});

describe("27.33 en 27.34: opbouw, stand 0.9.7, besluiten en G25", () => {
  const plan = readFileSync("docs/Bound – bouwplan 0.9 (bewaarde functies in zeven rondes).md", "utf8");

  it("de koppen staan na 27.32 en vóór hoofdstuk 28, in volgorde", () => {
    const plek = ["### 27.32 Besluiten 0.9.6", "### 27.33 Omzetten en herzien (vanaf 0.9.7)", "### 27.34 Besluiten 0.9.7", "## 28. Magneetsluiting"].map((k) => heel.indexOf(k));
    for (const x of plek) expect(x).toBeGreaterThan(0);
    expect([...plek].sort((a, b) => a - b)).toEqual(plek);
    // elke kop staat er één keer
    for (const k of ["### 27.33 ", "### 27.34 "]) expect(heel.split(k).length, k).toBe(2);
    expect(h2733).toContain("**Voorstel 0.9.7**");
    expect(h2733).toContain("**Gegevensmodel 0.9.7 (G21).**");
    expect(h2733).toContain("**Invoer van O1, O2 en de Bakkentoren → plaats in de modulaire doos**");
    expect(h2733).toContain("**De groepen M, T en L**");
    expect(h2734).toContain("**Besluiten 0.9.7**");
    expect(h2734).toContain("| # | Besluit 0.9.7 | Getal | Regel |");
  });
  it("de inleiding noemt de bronnen, de drie lagen en de namen; elk bestand dat zij noemt, bestaat", () => {
    const inleiding = h2733.split(/\r?\n/).find((r) => r.startsWith("**Voorstel 0.9.7**")) ?? "";
    for (const x of ["6.6", "K18", "EK1–EK6", "voorstel (a)", "F10b", "F9", "27.2, MA3", "27.31", "MR20", "V37 (27.19)", "B-5", "MT50", "W6"]) expect(inleiding, x).toContain(x);
    for (const pad of ["docs/Bound – plan 0.9.7 laatste ronde, samenvoegen en release.md", "docs/0.8.6/blinde-lezer.md", "docs/status/0.9.7-overdracht.md", "docs/0.9.7/stap-b/omzetten-invoertabel.md", "docs/status/0.9.7-omzetten.md", "docs/0.9.7/schets", "tests/h27-097-bestanden.test.ts", "tests/fixtures/0.9.7/uitvoer-096.json"]) {
      expect(h2733, pad).toContain(pad);
      expect(existsSync(pad), pad).toBe(true);
    }
    expect(h2733).toContain("Schetsen: `docs/0.9.7/schets/`");
    const lagen = h2733.split(/\r?\n/).find((r) => r.startsWith("- **Drie lagen")) ?? "";
    for (const x of ["(1) **De rekenuitkomst**", "blijft gelijk", "(2) **De beelden van de 19 oude kaarten**", "gaan bewust om", "(3) **De modulaire referenties en de matrix**", "vooraf is genoemd en geteld"]) expect(lagen, x).toContain(x);
    const namen = h2733.split(/\r?\n/).find((r) => r.startsWith("- **Namen.**")) ?? "";
    for (const x of ["**Omzetten**", "**Herzien**", "**De lijst `HERZIEN`**", '**"Telt"**', '**"Bekend"**', "BC2b of BC3x in een beeld van een bekleedstap", "mogen alleen dalen"]) expect(namen, x).toContain(x);
  });
  it("de drie lagen in getallen: 44 referenties (21 oud, 23 modulair of Magneetdoos) en 1685 matrixregels", () => {
    // (V863: en zonder `modulair-vormfront-001`, die in deze ronde bij de matrix komt)
    // (stap C3: zonder de omgezette kaarten, die er in deze ronde bij komen: 5 referenties en 15 matrixregels `omgezet-…`)
    const omgezet = (x: string) => x.startsWith("omgezet-");
    const map = readdirSync("tests/referenties").filter((x) => x.endsWith(".json") && !omgezet(x));
    const kaarten = map.filter((x) => x !== "matrix-088.json");
    const modulair = kaarten.filter((x) => /^(modulair-|magneetdoos)/.test(x));
    expect([kaarten.length, kaarten.length - modulair.length, modulair.length]).toEqual([44, 21, 23]);
    expect(Object.keys(json<Record<string, unknown>>("tests/referenties/matrix-088.json")).filter((x) => !omgezet(x) && !x.startsWith("modulair-vormfront-"))).toHaveLength(1685);
    const lagen = h2733.split(/\r?\n/).find((r) => r.startsWith("- **Drie lagen")) ?? "";
    for (const x of ["44 bestanden", "21 bestanden", "23 bestanden", "1685 regels"]) expect(lagen, x).toContain(x);
    expect(rij(h2734, "V641").split("|")[3]!.trim()).toBe("44 referenties: 21 oud en 23 modulair; 1685 matrixregels");
  });
  it.each(REGELS)("MT50: %s staat in 27.33, met een bron en een voorbeeld met getallen", (c) => {
    const r = rij(h2733, c);
    expect(r, c).toMatch(/^\| (OZ\d|HZ\dn?) \| \*\*[^*]+\*\* \(/);
    expect(r.split("|").length, c).toBe(4);
    expect(r, c).toMatch(/ Voorbeeld: [^|]*\d[^|]* \|$/);
  });
  it("27.33 heeft precies deze regels, elk één keer; HZ5 zelf is geen regel meer (HZ5n vervangt haar, EK2)", () => {
    const rijen = [...h2733.matchAll(/^\| ((?:OZ|HZ)\d+n?) \|/gm)].map((m) => m[1]);
    expect(rijen).toEqual(REGELS);
    expect(rij(h2733, "HZ5")).toBe("");
    expect(rij(h2733, "HZ5n")).toContain("HZ5 van het bouwplan");
    expect(rij(h2733, "HZ5n")).toContain("vervalt");
  });
  it("de stand 0.9.7 staat na de stand 0.9.6 en vóór 27.11", () => {
    const [a, b, c] = ["**Stand 0.9.6**", "**Stand 0.9.7**", "### 27.11"].map((k) => heel.indexOf(k));
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a!);
    expect(c).toBeGreaterThan(b!);
    // stap C1: "voorlopig tot het akkoord van STOP 1" is nu het antwoord van STOP 1 zelf; wat 5b, 6b en 7b veranderen,
    // staat er met het besluit; de besluiten van stap C1 zijn voorlopig tot STOP 2
    for (const x of ["F10b", "OZ1–OZ3", "F9", "HZ1–HZ4", "HZ5n", "27.33", "27.34", `hebben het antwoord van STOP 1: ${ANTWOORDEN}`, "de rijen hierboven blijven staan"]) expect(stand, x).toContain(x);
    for (const x of ["vervalt bij het omzetten (V645)", "geen veld `kaart` en geen melding", 'heet meteen "Modulaire doos" (V649, V650)', 'Deellijn en "Naar alle lagen" worden voor de modulaire toren nagebouwd (V652)']) expect(stand, x).toContain(x);
    expect(stand).toMatch(new RegExp(`V639–V${besluiten[besluiten.length - 1]}\\b`));
    expect(stand).toContain(`V639–V${LAATSTE_B} komen uit stap B`);
    expect(stand).toContain(`V${LAATSTE_B + 1}–V${LAATSTE_C1} komen uit stap C1 en V${LAATSTE_C1 + 1}–V${LAATSTE_C2} uit stap C2; V${LAATSTE_C2 + 1}–V${LAATSTE_C3} en V${LEZER_C3} uit stap C3`);
    expect(stand).toContain(`V${LAATSTE_C3 + 1}–V843, V845 en V846 uit stap D`);
    expect(stand).toContain(`V${SLOT_C2[0]} en V${SLOT_C2[1]} uit het slot van stap C2`);
    expect(stand).toContain("V849–V863 uit stap D");
    expect(stand).toContain(`V${EERSTE_E}–V${LAATSTE_E} uit stap E`);
    expect(stand).toContain(`V${LAATSTE_E + 1}–V${LAATSTE_STOP2} uit stap F`);
    expect(stand).toContain("antwoordde bij STOP 2 op alle 17 vragen met (a)");
    expect(stand).toContain(`(V${LAATSTE_STOP2 + 1}–V${LAATSTE_H}) heeft het akkoord van STOP 3 (antwoord 20a)`);
    expect(stand).toContain("antwoordde bij STOP 3: alles a, behalve 3b, 12b en 18b");
    expect(stand).toContain(`V${LAATSTE_H + 1}–V${LAATSTE} bouwen die antwoorden`);
    expect(stand).toContain("Niet gebouwd (3b, 12b, 18b)");
    expect(stand).not.toContain("voorlopig tot STOP 3");
    expect(stand).toContain(`V${LAATSTE_STOP2 + 1}–V${LAATSTE_F} uit stap F`);
    expect(stand).toContain(`V${LAATSTE_F + 1}–V${LAATSTE_G} uit stap G`);
    expect(stand).toContain(`V${LAATSTE_G + 1}–V${LAATSTE_H} uit stap H`);
    expect(besluiten[besluiten.length - 1]).toBe(LAATSTE);
    expect(heel.split("**Stand 0.9.7**").length).toBe(2);
  });
  it("G25: OZ en HZ staan alleen in 27.33, 27.34 en de stand 0.9.7; de voorvoegsels van de andere rondes staan daar niet", () => {
    for (const v of ["OZ", "HZ"]) {
      expect(tel(heel, v), v).toBeGreaterThan(0);
      expect(tel(heel, v), v).toBe(tel(h2733 + h2734 + stand, v));
    }
    // het bouwplan houdt beide voorvoegsels in de rij G25
    const g25 = plan.split(/\r?\n/).find((r) => r.startsWith("| G25 |")) ?? "";
    expect(g25).toContain("OZ, HZ");
    // verwijs naar een regel van een oudere ronde met haar paragraaf en een omschrijving (tests/h25-090, h27-092 … h27-096)
    for (const v of ["VO", "RS", "HT", "VT", "PN", "MF", "SV", "DI", "LP", "TG", "LI", "GL", "KT", "VZ", "SF", "VL", "DH", "LW", "VV", "SPI", "BE", "VM", "LN", "LR", "FP", "LK", "LG", "RP", "TO", "ZN", "LO", "EG", "SI"]) expect(tel(h2733 + h2734 + stand, v), v).toBe(0);
    expect(h2733 + h2734).not.toMatch(/code LG\b|\(LG\)|\(ook LG\)/);
  });
  it("de woorden: geen karkas of korpus, geen concept-koppen, geen 'Schets: `naam`' (zoals 27.31 en 27.32)", () => {
    for (const w of ["karkas", "korpus", "Status: concept", "Open vragen met voorstel", "Schets: `"]) expect(h2733 + h2734, w).not.toContain(w);
  });
  it("W6: de besluiten gaan door op V639, zonder gat; elk heeft vier cellen en de stap; het hoogste nummer van het document", () => {
    expect(besluiten[0]).toBe(639);
    expect(besluiten.length).toBeGreaterThanOrEqual(20);
    expect(besluiten).toEqual(besluiten.map((_, i) => 639 + i));
    for (const n of besluiten) {
      const r = rij(h2734, `V${n}`);
      // een besluit van stap B begint met "Stap B; voorlopig" (waar het vandaan komt) en eindigt met het antwoord van
      // STOP 1; een besluit van stap C1, C2, C3, D, E, F, G of H begint met "Stap <stap>; voorlopig." (W6); het einde van de rij is
      // het antwoord van STOP 2 of van STOP 3
      if (n <= LAATSTE_B) {
        expect(r, `V${n}`).toMatch(/^\| V\d+ \| Stap B; voorlopig[.;]/);
        expect(r.split("|")[2]!, `V${n}: het antwoord`).toMatch(/ (Akkoord|Besloten) bij STOP 1 \((antwoord \d+[ab]|geen eigen vraag)[^()]*\)\. $/);
      } else if (n > LAATSTE_H) {
        // na STOP 3: de bouw van een antwoord; de rij noemt het
        const a = Object.keys(STOP3).find((x) => STOP3[x]!.includes(n));
        expect(a, `V${n}: geen antwoord`).toBeDefined();
        expect(r, `V${n}: antwoord ${a}`).toMatch(new RegExp(`^\\| V${n} \\| Na STOP 3; (hoort bij )?antwoord ${a}[. ;(]`));
        expect(r.split("|")[2]!, `V${n}`).not.toContain("voorlopig");
      } else {
        const stap = n <= LAATSTE_C1 ? "C1" : n <= LAATSTE_C2 || SLOT_C2.includes(n) ? "C2" : n <= LAATSTE_C3 || n === LEZER_C3 ? "C3" : n < EERSTE_E ? "D" : n <= LAATSTE_E ? "E" : n <= LAATSTE_F ? "F" : n <= LAATSTE_G ? "G" : "H";
        expect(r.startsWith(`| V${n} | Stap ${stap}; voorlopig. `), `V${n}: stap ${stap}`).toBe(true);
        // "Alles a" bij STOP 2; wat daarna komt, heeft het akkoord van STOP 3
        if (n <= LAATSTE_STOP2) expect(r.split("|")[2]!, `V${n}: het antwoord`).toMatch(/ (Akkoord|Besloten) bij STOP 2 \((antwoord \d+[ab]|geen eigen vraag)/);
        else expect(r.split("|")[2]!, `V${n}: het antwoord`).toMatch(/ Akkoord bij STOP 3 \(antwoord 20a\)(; [^|]*V\d+[^|]*)?\. $/);
      }
      expect(r.split("|").length, `V${n}`).toBe(6);
      expect(r.split("|")[3]!.trim(), `V${n}: getal`).not.toBe("");
      expect(r.split("|")[4]!.trim(), `V${n}: regel`).not.toBe("");
    }
    // geen cel die alleen een V-nummer is buiten de eerste kolom van 27.34 (tests/h27-094.test.ts telt ze tot hoofdstuk 28)
    const cellen = [...(h2733 + h2734).matchAll(/\| V(\d+) \|/g)].map((m) => Number(m[1]));
    expect(cellen).toEqual(besluiten);
    const alle = [...heel.matchAll(/\| V(\d+) \|/g)].map((m) => Number(m[1]));
    expect(Math.max(...alle)).toBe(besluiten[besluiten.length - 1]);
    // V638 is het laatste van 27.32: geen gat over de grens
    expect(Math.max(...alle.filter((n) => n < 639))).toBe(638);
    expect(h2734).toContain("wacht op het akkoord van STOP 1");
    // stap C1: de inleiding van 27.34 noemt de antwoorden en wat een rij van stap C1 is
    const inleiding = h2734.split(/\r?\n/).find((x) => x.startsWith("**Besluiten 0.9.7**")) ?? "";
    for (const x of [`De gebruiker antwoordde bij STOP 1: ${ANTWOORDEN}.`, "antwoord 5b: V645; antwoord 6b: V649 en V650; antwoord 7b: V652", "het einde van de rij geldt", 'Een besluit van stap C1 begint met "Stap C1; voorlopig." en wacht op het akkoord van STOP 2.', 'Een besluit van stap C2 (V748 en verder) begint met "Stap C2; voorlopig." en wacht ook op STOP 2.', "De antwoorden 11a (O-097-4", "12a (de grens van `npm test` blijft 100 s", 'Een besluit van stap G (V913 en verder) begint met "Stap G; voorlopig."']) expect(inleiding, x).toContain(x);
    expect(besluiten[besluiten.length - 1]).toBeGreaterThanOrEqual(669);
  });
  it("STOP 3: elk antwoord met een bouw heeft zijn besluit en geen besluit staat dubbel; 3b, 12b en 18b hebben er geen", () => {
    expect(Object.values(STOP3).flat().sort((a, b) => a - b)).toEqual(Array.from({ length: LAATSTE - LAATSTE_H }, (_, i) => LAATSTE_H + 1 + i));
    const inleiding = h2734.split(/\r?\n/).find((x) => x.startsWith("**Besluiten 0.9.7**")) ?? "";
    for (const x of ["De gebruiker antwoordde bij STOP 3: alles a, behalve 3b, 12b en 18b.", "3b (de legplanken, de tussenbodem van de Ladetoren en de mal van 42 blijven)", "12b (de sluiting met lipje en pen blijft, zonder extra zin)", "18b (twee oude controles blijven buiten de opdrachten)", 'begint met "Na STOP 3;" en noemt zijn antwoord']) expect(inleiding, x).toContain(x);
    // een rij die een antwoord verandert, wijst naar een besluit van na STOP 3
    for (const [oud, nieuw] of [[884, 995], [885, 999], [888, 998], [896, 996], [941, 991], [955, 988], [965, 994], [975, 1004], [976, 1000], [983, 1001]]) expect(rij(h2734, `V${oud}`).split("|")[2]!, `V${oud}`).toMatch(new RegExp(`Akkoord bij STOP 3 .*V${nieuw}\\b`));
  });
  it("STOP 1: elk antwoord staat bij zijn besluit; 5b, 6b en 7b veranderen V645, V649, V650 en V652; V648 blijft", () => {
    const cel = (n: number) => rij(h2734, `V${n}`).split("|")[2]!;
    const antwoord: [number, string][] = [[645, "5b"], [647, "4a"], [648, "7b"], [649, "6b"], [650, "6b"], [652, "7b"], [653, "4a"], [656, "3a"], [657, "2a"], [659, "8a"], [660, "8a"], [661, "10a"], [662, "1a"], [663, "10a"], [664, "9a"], [666, "13a"]];
    for (const [n, a] of antwoord) expect(cel(n), `V${n}`).toMatch(new RegExp(` (Akkoord|Besloten) bij STOP 1 \\(antwoord ${a}[^()]*\\)\\. $`));
    // de rijen zonder eigen vraag zeggen dat
    const zonder = besluiten.filter((n) => n <= LAATSTE_B && !antwoord.some(([m]) => m === n));
    expect(zonder).toEqual([639, 640, 641, 642, 643, 644, 646, 651, 654, 655, 658, 665]);
    for (const n of zonder) expect(cel(n), `V${n}`).toContain("Akkoord bij STOP 1 (geen eigen vraag; de gebruiker antwoordde op de 13 vragen en maakte geen bezwaar).");
    // 5b: de laag boven n vervalt
    for (const x of ["Antwoord 5b van STOP 1: zij vervalt bij het omzetten", "gaat niet naar `modulair.rompen` en blijft niet in `segmenten`", "dan komt zij niet terug"]) expect(cel(645), x).toContain(x);
    expect(rij(h2733, "OZ2")).toContain("de vakindeling van een laag boven n, bijvoorbeeld laag 7 in een toren met n = 5, vervalt: antwoord 5b van STOP 1");
    // 6b: geen veld en geen melding
    for (const x of ["Antwoord 6b van STOP 1: er komt geen veld `kaart`", 'een omgezet bestand heet meteen "Modulaire doos"']) expect(cel(649), x).toContain(x);
    expect(rij(h2734, "V649").split("|")[3]!.trim()).toBe("0 velden");
    for (const x of ["Dit besluit vervalt door antwoord 6b van STOP 1: er komt geen melding", "De rij blijft staan als geschiedenis"]) expect(cel(650), x).toContain(x);
    expect(rij(h2734, "V650").split("|")[3]!.trim()).toBe("0 regels");
    expect(rij(h2733, "OZ1")).toContain('er komt geen veld `kaart` (antwoord 6b van STOP 1; V649). De app noemt een omgezet ontwerp meteen "Modulaire doos"');
    expect(rij(h2733, "OZ2")).toContain("Een omgezet bestand opent zonder melding (antwoord 6b van STOP 1; V650 vervalt).");
    for (const x of ["onthoudt zijn kaart in het optionele veld", "opent met één melding", "De Bakkentoren verliest het gereedschap Deellijn en de knop"]) expect(h2733, x).not.toContain(x);
    // 7b: Deellijn en "Naar alle lagen" voor de modulaire toren, in stap D; het menu blijft weigeren (V648)
    for (const x of ['Antwoord 7b van STOP 1: Deellijn en "Naar alle lagen" worden voor de modulaire toren nagebouwd, in stap D', "de omgezette Bakkentoren verliest ze dus niet", "blijft een modulaire doos weigeren (V648)"]) expect(cel(652), x).toContain(x);
    expect(cel(648)).toContain("De hoofdsessie leest antwoord 7b zo dat dit besluit blijft");
    const bediening = h2733.split(/\r?\n/).find((x) => x.startsWith("**De bediening na het omzetten**")) ?? "";
    for (const x of ['Antwoord 7b van STOP 1: het gereedschap Deellijn en de knop "Naar alle lagen" worden voor de modulaire toren nagebouwd (stap D)', "de omgezette Bakkentoren verliest ze dus niet", "gaat dat ook doen (V648; dat blijft bij antwoord 7b)"]) expect(bediening, x).toContain(x);
    // 3a, 4a, 8a, 13a: wat het antwoord vastlegt
    for (const x of ["Het vangnet van de camera geldt ook voor de oude kaarten in de lijst", "de ene BC2c van de Bakkentoren wordt hersteld"]) expect(cel(656), x).toContain(x);
    expect(rij(h2733, "HZ2")).toContain("Het vangnet van de camera (V614 in 27.32) geldt ook voor de templates in de lijst (antwoord 3a van STOP 1)");
    expect(cel(653)).toContain("krijgt de herziene beelden; alle 15 templates in de lijst");
    expect(rij(h2733, "HZ1")).toContain("zulke bestanden krijgen de herziene beelden (antwoord 4a van STOP 1)");
    expect(cel(659)).toContain("De lus is plat 0,6 dik, ook bij de basis toren; de grens in `tests/h27-achterstand-086.test.ts` volgt van 0,3 naar 0,6");
    expect(cel(660)).toContain("Het lijmbeeld toont de lus opgetild");
    expect(rij(h2733, "HZ4")).toContain("van 0,3 naar 0,6: akkoord bij STOP 1 (antwoord 8a; V659). Ook de lussen van de basis toren liggen plat");
    expect(cel(666)).toContain("het bouwplan 0.9 en het plan 0.9.7 worden niet rechtgezet");
  });
  it("V667–V669 (stap C1, voorlopig): drie keuzes die de gebruiker niet kreeg: twee weigeringen en N10 voor het vel van een arm", () => {
    const cellen = (n: number) => rij(h2734, `V${n}`).split("|").map((x) => x.trim());
    const drie: [number, string, string, string][] = [
      [667, "O-096-4", "1 weigering; 0 maten", "27.33, de groepen"],
      [668, "O-096-71", "1 weigering; 0 maten", "27.33, de groepen"],
      [669, "O-096-72", "1,5 × 6 + 0,5 = 9,5 tegenover 8,5", "N10; 27.33, de groepen"],
    ];
    for (const [n, punt, getal, regel] of drie) {
      const c = cellen(n);
      expect(c[2], `V${n}`).toMatch(new RegExp(`^Stap C1; voorlopig\\. ${punt}\\. \\*\\*`));
      expect([c[3], c[4]], `V${n}`).toEqual([getal, regel]);
      expect(c[2], `V${n}`).toContain("de gebruiker kreeg die keuze bij STOP 1 niet als vraag");
      expect(c[2], `V${n}`).toContain("De hoofdsessie koos");
    }
    for (const x of ["het gereedschap weigert", "De bouw verandert niet: geen maat, geen vel en geen stuklijst", "wordt gebouwd zoals het was"]) expect(cellen(667)[2], x).toContain(x);
    for (const x of ["Twee dekken op dezelfde hoogte: het gereedschap weigert", "V634 in 27.32", "De bouw verandert niet"]) expect(cellen(668)[2], x).toContain(x);
    expect(rij(tussen("### 27.32 Besluiten 0.9.6", "### 27.33"), "V634")).toContain("Onder het dek van een cel met vakken blijft het bovenste niveau van elk vak leeg");
    // N10: hm = 1,5 × t + 0,5; een arm is 3 × t = 6 dik: 9,5. Nu t × √2 = 8,5 bij 6 dik.
    const n10 = heel.split(/\r?\n/).find((x) => x.startsWith("| N10 |")) ?? "";
    expect(n10).toContain("hm = 1,5 × t + 0,5");
    expect(1.5 * 6 + 0.5).toBe(9.5);
    expect(Math.round(6 * Math.SQRT2 * 10) / 10).toBe(8.5);
    expect(tussen("### 27.31 Nieuwe vormen", "### 27.32")).toContain("Een arm is 3 lagen grijsbord op elkaar gelijmd (3 × t = 6 dik");
    for (const x of ["volgt N10", "9,5", "8,5 van de hoek van de plaat (6 × √2)", "de maat van het vel (111,5 × 41) blijft", "Er is geen bestand van vóór 0.9.6", "vooraf tellen (V641)"]) expect(cellen(669)[2], x).toContain(x);
    // de maat van het vel staat zo in de referentie van de zwenkdoos (8 vellen)
    expect(readFileSync("tests/referenties/modulair-zwenkdoos.json", "utf8")).toContain("111.5");
    // de punten staan met hun besluit in de tabel "Open" van het statusbestand
    const status = readFileSync("docs/status/0.9.7-omzetten.md", "utf8");
    for (const [n, punt] of drie) expect(status.split(/\r?\n/).find((x) => x.startsWith(`| ${punt} |`)) ?? "", punt).toContain(`V${n}`);
  });
  it("elk besluit dat 27.33 noemt, staat in 27.34 of is een ouder besluit dat bestaat", () => {
    const genoemd = [...new Set([...h2733.matchAll(/V(\d{2,4})(?!\d)/g)].map((m) => Number(m[1])))];
    expect(genoemd.filter((n) => n >= 639).length).toBeGreaterThanOrEqual(20);
    for (const n of genoemd) expect(heel, `V${n}`).toMatch(new RegExp(`^\\| V${n} \\|`, "m"));
    // elk verschil met het bouwplan (E2) in 27.33 noemt zijn besluit
    for (const m of h2733.matchAll(/\*\*Verschil met het bouwplan \((V\d+)\):\*\*/g)) expect(rij(h2734, m[1]!), m[1]).toMatch(/Verschil met het bouwplan/);
  });
  it("V664: de drie besluiten die worden omgedraaid, bestaan en zeggen wat 27.34 aanhaalt", () => {
    const r = rij(h2734, "V664");
    const waar: [string, string, string, string][] = [
      ["V486", "### 27.30 Besluiten 0.9.5", "### 27.31", "blijft in oude ontwerpen"],
      ["V605", "### 27.32 Besluiten 0.9.6", "### 27.33", "Dozen met één romp houden hun oude vel"],
      ["V406", "### 27.28 Besluiten 0.9.4", "### 27.29", "geen algemene regel"],
    ];
    for (const [v, van, tot, zin] of waar) {
      expect(r, v).toContain(v);
      expect(rij(tussen(van, tot), v), v).toContain(zin);
      expect(r.toLowerCase(), v).toContain(zin.toLowerCase());
    }
    expect(rij(tussen("### 27.28 Besluiten 0.9.4", "### 27.29"), "V406")).toContain("1144 van de 1476 matrixhashes");
    expect(r).toContain("1144 van de 1476");
    for (const p of ["O-095-7", "O-092-4", "V276 met O-096-35", "O-097-1"]) expect(r, p).toContain(p);
  });
  it("V661, V662: de groepen M, T en L in getallen (docs/0.9.7/stap-b/open-tabel.md) en de negen punten met het akkoord van STOP 1 (1a, 2a)", () => {
    const open = readFileSync("docs/0.9.7/stap-b/open-tabel.md", "utf8");
    const n = (g: string) => Number(/\| (\d+) \|/.exec(open.split(/\r?\n/).find((r) => r.startsWith(`| ${g} |`)) ?? "")?.[1]);
    expect([n("M"), n("T"), n("L")]).toEqual([35, 121, 21]);
    expect(n("M") + n("T") + n("L")).toBe(177);
    const groepen = h2733.split(/\r?\n/).find((r) => r.startsWith("**De groepen M, T en L**")) ?? "";
    for (const x of ["35 rijen", "121 rijen", "21 rijen", "samen 177", "drie pogingen per mechanisme (W10)", 'de tabel "Open" van `docs/status/0.9.7-omzetten.md`']) expect(groepen, x).toContain(x);
    expect(rij(h2734, "V661").split("|")[3]!.trim()).toBe("35 + 121 + 21 = 177");
    const r = rij(h2734, "V662");
    const punten = ["O-096-50", "O-096-55", "PH-095-4", "V276 met O-096-35", "O-096-52", "PH-095-3", "PH-095-6", "O-096-31", "de binnenbodem van de Kraagdoos"];
    for (const p of punten) expect(r, p).toContain(p);
    expect(r.split("|")[3]!.trim()).toBe(`${punten.length} punten`);
    // stap C1: het akkoord (1a: de acht papierpunten; 2a: de binnenbodem) en het sluiten (10a)
    expect(r).toContain("Alle acht papierpunten worden hersteld, precies zoals deze rij ze noemt");
    expect(punten.length - 1).toBe(8);
    expect(groepen).toContain("heeft het akkoord van STOP 1 (antwoord 1a: alle acht papierpunten; antwoord 2a: de binnenbodem van de Kraagdoos; V662)");
    expect(groepen).toContain('de 9 punten met het voorstel "sluiten" zijn gesloten (antwoord 10a; V661)');
    expect(rij(h2734, "V661")).toContain("De groepen gelden; de 9 punten zijn gesloten.");
    // de maten van die punten staan zo in het rapport van stap B
    for (const x of ["294 × 184", "294 × 195", "676 × 94", "803 × 94"]) {
      expect(r, x).toContain(x);
      expect(open, x).toContain(x);
    }
  });
  it("V663 (O-096-44, antwoord 9a): de snede is de lusbreedte + 1 = 7 (S5); het band blijft 6 breed", () => {
    expect(LUS_BREEDTE).toBe(6);
    expect(lus().snedeLengte).toBe(7);
    expect(LUS.breedte).toBe(6);
    const r = rij(h2734, "V663");
    expect(r.split("|")[3]!.trim()).toBe("6 + 1 = 7");
    expect(r).toContain("Het band blijft 6 breed; geen stuklijst verandert");
    expect(heel.split(/\r?\n/).find((x) => x.startsWith("| S5 |")) ?? "").toContain("snedelengte = lusbreedte + 1");
  });
});

describe("27.33: de voorbeelden van OZ1–OZ3, nagerekend op de code van nu (MT50)", () => {
  it("OZ1: KAARTEN heeft 19 oude kaarten met 15 templates; 5 kaarten met 3 templates worden omgezet, 14 met 12 niet; de plaats in de lijst", () => {
    expect(OUD).toHaveLength(19);
    expect(OUDE_TEMPLATES).toHaveLength(15);
    const om = OUD.filter((k) => OMGEZET.includes(k.template));
    expect(om.map((k) => `${k.template}${k.preset ? `-${k.preset}` : ""}`)).toEqual(["o1", "o1-pennenbak", "o2", "bakkentoren", "bakkentoren-d5"]);
    expect([om.length, OMGEZET.length, OUD.length - om.length, OUDE_TEMPLATES.length - OMGEZET.length]).toEqual([5, 3, 14, 12]);
    expect(KAARTEN.findIndex((k) => k.template === "o1") + 1).toBe(2);
    expect(KAARTEN.findIndex((k) => k.template === "bakkentoren") + 1).toBe(13);
    // de twee losse fixtures bestaan, als bestand en als referentie
    for (const f of ["scharnierdoos-li150", "bakkentoren-3-lagen-bak1-sier2"]) {
      expect(existsSync(`tests/fixtures/0.8/${f}.boxbuilder`), f).toBe(true);
      expect(existsSync(`tests/referenties/${f}.json`), f).toBe(true);
      expect(rij(h2733, "OZ1"), f).toContain(`\`${f}\``);
    }
    const r = rij(h2733, "OZ1");
    for (const x of ["19 oude kaarten met 15 templates", "5 kaarten met 3 templates", "14 kaarten met 12 templates", "plaats 2", "plaats 13"]) expect(r, x).toContain(x);
  });
  it("OZ1 (EK3): de Ladekast wordt niet omgezet: haar platen P zijn 160 × 125 (4×); de getallen van het plan 0.9.7 (3.3)", () => {
    const o5 = berekenTemplate(nieuwOntwerpVan("o5", "nl"));
    expect(o5.karton.filter((d) => d.code === "P").map((d) => [d.lengte, d.breedte, d.aantal])).toEqual([[160, 125, 4]]);
    expect(o5.buitenmaat).toEqual({ lengte: 164, breedte: 127, hoogte: 134 });
    const plan097 = readFileSync("docs/Bound – plan 0.9.7 laatste ronde, samenvoegen en release.md", "utf8");
    for (const x of ["160 × 125", "159,5 × 124,5", "Vanaf 6 lades is de doos 0,5 lager"]) expect(plan097, x).toContain(x);
    const r = rij(h2733, "OZ1");
    for (const x of ["160 × 125", "159,5 × 124,5", "vanaf 6 lades", "0,5 lager", "P 160 × 125 (4×)"]) expect(r, x).toContain(x);
    expect(rij(h2734, "V644").split("|")[3]!.trim()).toBe("160 × 125 tegenover 159,5 × 124,5; 0,5");
  });
  it("OZ2: tests/fixtures/ heeft 11 bestanden van de drie templates (O1 2, O2 5, Bakkentoren 4); geen houdt de oude template; met O5 zijn het er 13", () => {
    const per = (t: string) => FIXTURES.filter((f) => f.template === t);
    expect([per("o1").length, per("o2").length, per("bakkentoren").length, per("o5").length]).toEqual([2, 5, 4, 2]);
    const elf = FIXTURES.filter((f) => OMGEZET.includes(f.template));
    expect(elf).toHaveLength(11);
    // EK4 (V647): vrije modus, een wijzigingslog dat niet leeg is, of ten minste één eigen onderdeel
    const houdtOud = (o: (typeof FIXTURES)[number]["o"]) => o.modus === "vrij" || (o.wijzigingslog?.length ?? 0) > 0 || Object.keys(o.onderdelen ?? {}).length > 0;
    expect(elf.filter((f) => houdtOud(f.o)).map((f) => f.pad)).toEqual([]);
    // de voorwaarde is niet leeg: één ander bestand in tests/fixtures/ staat in de vrije modus
    expect(FIXTURES.filter((f) => houdtOud(f.o)).map((f) => f.template)).toEqual(["o3"]);
    expect(Object.keys(voor).filter((k) => !k.startsWith("kaart:"))).toHaveLength(11 + 2);
    const r = rij(h2733, "OZ2");
    for (const x of ["11 bestanden", "O1 2, O2 5, Bakkentoren 4", "alle 11 worden omgezet", "2 bestanden van O5", "13 bestanden"]) expect(r, x).toContain(x);
    expect(rij(h2734, "V647").split("|")[3]!.trim()).toBe("3 voorwaarden; 0 van de 11 bestanden");
  });
  it("OZ2: wat verhuist: de standaard-vakindeling van O1 (3 + 3) en O2 (2 vakken), de schakelaar Deksel en de vakindeling; het schema blijft 2", () => {
    const vakken = (o: Ontwerp, segment: string) => o.segmenten?.[segment]?.vakindeling?.rijen.map((x) => x.vakken.length);
    expect(vakken(nieuwOntwerpVan("o1", "nl"), "bak")).toEqual([3, 3]);
    expect(vakken(nieuwOntwerpVan("o2", "nl"), "bak")).toEqual([2]);
    // de weg terug bestaat al (27.2): de basis bak met de schakelaar Deksel rekent als O1 met parameters.deksel = 1 en de
    // vakindeling van de ruimte in het segment "bak"; omzetten is het omgekeerde
    const basis = nieuwOntwerpVan("modulair", "nl");
    const indeling = gelijkeIndeling("lengte", [3, 3]);
    const terug = basisOntwerp({ ...basis, modulair: { basis: "bak", deksel: true, ruimte: { vakindeling: indeling, inhoud: {} } } });
    expect(terug.template).toBe("o1");
    expect(terug.parameters.deksel?.waarde).toBe(1);
    expect(terug.segmenten?.bak?.vakindeling).toEqual(indeling);
    expect(basisOntwerp({ ...basis, modulair: { basis: "scharnier", ruimte: { vakindeling: indeling, inhoud: {} } } }).template).toBe("o2");
    expect(nieuwOntwerpVan("o1", "nl").schema).toBe(2);
    expect(basis.schema).toBe(2);
    // de toren leest dezelfde parameters als de Bakkentoren: elke naam van de invoertabel die de kaart heeft
    const toren = Object.keys(nieuwOntwerpVan("bakkentoren", "nl").parameters);
    const tabel = h2733.split(/\r?\n/).find((x) => x.startsWith("| Bakkentoren: `Ab`")) ?? "";
    for (const p of toren.filter((x) => !/^helft\d+$/.test(x))) expect(tabel, p).toContain(`\`${p}\``);
    const r = rij(h2733, "OZ2");
    for (const x of ["O1: 3 + 3 vakken; O2: 2 vakken", "`parameters.deksel` = 1 wordt `modulair.deksel`", "geen nieuwe schemaversie", "na het schema"]) expect(r, x).toContain(x);
  });
  it("OZ3: uitvoer-096.json heeft 13 bestanden en 6 kaarten; de buitenmaten van de kaarten; de stuklijst heeft de acht delen", () => {
    const namen = Object.keys(voor);
    expect([namen.filter((k) => !k.startsWith("kaart:")).length, namen.filter((k) => k.startsWith("kaart:")).length, namen.length]).toEqual([13, 6, 19]);
    const maat = (k: string) => [voor[k]!.buitenmaat.lengte, voor[k]!.buitenmaat.breedte, voor[k]!.buitenmaat.hoogte];
    expect(maat("kaart:o1")).toEqual([229, 154, 37]);
    expect(voor["kaart:o1"]!.afgeleid.hs).toBe(33.5);
    expect(maat("kaart:o1:pennenbak")).toEqual([124, 50, 74]);
    expect(maat("kaart:o2")).toEqual([145.5, 102, 30.5]);
    expect(maat("kaart:bakkentoren")).toEqual([122, 122, 160]);
    expect(maat("kaart:bakkentoren:d5")).toEqual([134.5, 134.5, 127]);
    expect(maat("kaart:o5")).toEqual([164, 127, 134]);
    expect(maat("tests/fixtures/0.4/o1.boxbuilder")).toEqual([229, 154, 37]);
    for (const k of namen) expect(Object.keys(voor[k]!.stuklijst), k).toEqual(["karton", "vrij", "papier", "linnen", "scharnieren", "band", "hulpmiddelen", "sluiting"]);
    const r = rij(h2733, "OZ3");
    for (const x of ["13 bestanden en 6 kaarten, samen 19", "229 × 154 × 37", "hs = 33,5", "145,5 × 102 × 30,5", "122 × 122 × 160", "134,5 × 134,5 × 127", "karton, papier met vellen en delen, linnen, scharnieren, band, hulpmiddelen en sluiting"]) expect(r, x).toContain(x);
    // de voorbeelden van de inleiding
    const vb = h2733.split(/\r?\n/).find((x) => x.startsWith("- De voorbeelden rekenen")) ?? "";
    for (const x of ["229 × 154 × 37", "124 × 50 × 74", "145,5 × 102 × 30,5", "122 × 122 × 160", "134,5 × 134,5 × 127", "164 × 127 × 134"]) expect(vb, x).toContain(x);
    expect(rij(h2734, "V651").split("|")[3]!.trim()).toBe("13 bestanden en 6 kaarten");
  });
  it("OZ3: de gelijkheid van de basis (27.2): de Vakkenbak als kaart, als bestand en als basis bak 225 × 150 × 35 met 3 + 3 vakken geeft dezelfde maten en stuklijst", () => {
    const kaart = nieuwOntwerpVan("o1", "nl");
    const basis = nieuwOntwerpVan("modulair", "nl");
    const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
    const mod: Ontwerp = { ...basis, naam: kaart.naam, parameters: { ...basis.parameters, Li: par(225), Wi: par(150), Hi: par(35) }, modulair: { basis: "bak", ruimte: { vakindeling: gelijkeIndeling("lengte", [3, 3]), inhoud: {} } }, bekleding: kaart.bekleding };
    const a = referentieLicht(mod);
    const b = referentieLicht(kaart);
    expect(a.template).toBe("modulair");
    expect(b.template).toBe("o1");
    expect(a.buitenmaat).toEqual(b.buitenmaat);
    expect(a.afgeleid).toEqual(b.afgeleid);
    expect(a.stuklijst).toEqual(b.stuklijst);
    // en gelijk aan de "voor"-stand van 0.9.6, van de kaart en van het bestand
    const json2 = (x: unknown) => JSON.parse(JSON.stringify(x)) as unknown;
    for (const k of ["kaart:o1", "tests/fixtures/0.4/o1.boxbuilder"]) {
      expect(json2(a.buitenmaat), k).toEqual(voor[k]!.buitenmaat);
      expect(json2(a.afgeleid), k).toEqual(voor[k]!.afgeleid);
    }
    expect(json2(a.stuklijst)).toEqual(voor["kaart:o1"]!.stuklijst);
    const lees = leesOntwerp(readFileSync("tests/fixtures/0.4/o1.boxbuilder", "utf8"));
    // (stap C3) het bestand opent omgezet, met dezelfde uitvoer
    expect(lees.ok && lees.ontwerp.template).toBe("modulair");
    if (lees.ok) expect(json2(referentieLicht(lees.ontwerp).stuklijst)).toEqual(voor["tests/fixtures/0.4/o1.boxbuilder"]!.stuklijst);
    // de regel verwijst met het paragraafnummer (G25): 27.2 voor de basis, 27.31 voor de toren
    const r = rij(h2733, "OZ3");
    expect(r).toContain("de gelijkheid van de basis (27.2, MA3)");
    expect(r).toContain("de gelijkheid van de toren (27.31)");
    expect(heel.split(/\r?\n/).find((x) => x.startsWith("| MA3 |")) ?? "").toContain("**Gelijkheid.**");
    expect(tussen("### 27.31 Nieuwe vormen", "### 27.32")).toMatch(/^\| [A-Z]{2}\d \| \*\*Gelijkheid\*\* \(F10a, MA3, MT11\)\. Een toren zonder modules geeft dezelfde uitvoer als de Bakkentoren/m);
  });
  // (OZ1, OZ2 en OZ3, V643–V651: gebouwd in stap C3; de tests staan in tests/h27-097-bestanden.test.ts)
  // (V648 en V652: gebouwd in stap D; de tests staan in tests/h27-097-deellijn-toren.test.ts en tests/ui/deellijn-toren-097.spec.ts)
  // (V667 met V692, O-096-4, en V668, O-096-71: gebouwd in stap C1, pakket P6; de tests staan in tests/h27-097-bouw-kern.test.ts)
  it("V689–V692 (stap C1, pakket P6): de Chitsu-blokken exact, de code BB, de polygoon aan de velrand, de smalle weigering van de reeks", () => {
    const cellen = (n: number) => rij(h2734, `V${n}`).split("|").map((x) => x.trim());
    const vier: [number, string, string, string][] = [
      [689, "O-097-3 (HZ3; V658)", "0,1 in S2; INV1 12 → 0; BC3 24 → 0", "HZ3, H11.7, H1.1; V658"],
      [690, "O-097-2 (antwoord 2a; V657)", "BB 111 × 71, 1 ×; 9 regels; vellen A5 4, 2 en 7 (was 4, 2 en 6)", "HZ3, H4, H14, TS3, LY2; V657"],
      [691, "O-097-4 (antwoord 11a)", "KU 147,5 × 152,5 op A5 148 × 210; 0,5 afval; D7 groot 8 × A5 en 2 × A4", "GB1, GB6, GB7, GB10"],
      [692, "O-096-4 (V667)", "108 stapelingen: 34 botsen, 14 niet; 1742 ontwerpen: 0 weigeringen", "27.31 (lades boven elkaar), MA8, MR22, INV7; V667, V668"],
    ];
    for (const [n, punt, getal, regel] of vier) {
      const c = cellen(n);
      expect(c[2]!.startsWith(`Stap C1; voorlopig. ${punt}. **`), `V${n}`).toBe(true);
      expect([c[3], c[4]], `V${n}`).toEqual([getal, regel]);
    }
    // de teksten van de weigering staan letterlijk in V692; de drie vragen voor STOP 2 staan bij hun besluit
    const nlT = json<Record<string, string>>("src/i18n/nl.json");
    expect(cellen(692)[2]).toContain(`Reden: "${nlT["weiger.ladeReeksOnder.reden"]}" Remedie: "${nlT["weiger.ladeReeksOnder.remedie"]}"`);
    for (const n of [690, 691, 692]) expect(cellen(n)[2], `V${n}`).toContain("Vraag voor STOP 2: (a) ");
    expect(rij(h2734, "V667")).toContain("zie V692 (alleen de reeks die tot het bovenste niveau reikt, botst en wordt geweigerd)");
    const stand = heel.split(/\r?\n/).find((x) => x.startsWith("**Stand 0.9.7**")) ?? "";
    for (const x of [`De besluiten staan in 27.34 (V639–V${besluiten[besluiten.length - 1]})`, "V667–V747 komen uit stap C1 en V748–V"]) expect(stand, x).toContain(x);
    expect(besluiten[besluiten.length - 1]).toBeGreaterThanOrEqual(692);
  });
  // (V669, O-096-72: gebouwd in stap C1, pakket P5; de test staat in tests/h27-097-losse-punten.test.ts)
});

describe("27.33: de voorbeelden van HZ1–HZ4 en HZ5n, nagerekend op de code van nu (MT50)", () => {
  it("HZ1: de lijst heeft nu 2 namen en na de ronde ten hoogste 2 + 15 = 17; de schakelaar kent alleen de template", () => {
    // (stap C2: de lijst groeit per template; geen naam dubbel, geen andere naam)
    expect(HERZIEN.slice(0, 2)).toEqual(["modulair", "magneetdoos"]);
    expect(new Set(HERZIEN).size).toBe(HERZIEN.length);
    for (const t of HERZIEN.slice(2)) expect(OUDE_TEMPLATES, t).toContain(t);
    expect(2 + OUDE_TEMPLATES.length).toBe(17);
    expect([...OUDE_TEMPLATES].sort()).toEqual(["bakkentoren", "chitsu", "d2", "d3", "d4", "d6", "d7", "kraagdoos", "o1", "o2", "o3", "o3a", "o4", "o5", "veelhoek"]);
    // Chitsu A, B en C delen één template; de Pennenbak hoort bij o1 en D5 bij bakkentoren
    expect(OUD.filter((k) => k.template === "chitsu").map((k) => k.preset)).toEqual(["A", "B", "C"]);
    expect(OUD.filter((k) => k.template === "o1").map((k) => k.preset)).toEqual([undefined, "pennenbak"]);
    expect(OUD.filter((k) => k.template === "bakkentoren").map((k) => k.preset)).toEqual([undefined, "d5"]);
    const r = rij(h2733, "HZ1");
    for (const x of ["2 + 15 = 17", "de naam `HERZIEN_085` vervalt", "Alle 15 oude templates", "Eén commit per template", "B1a en B1b in plaats van B11 en B12", "looprichting en tegenkasjeren"]) expect(r, x).toContain(x);
  });
  it("HZ1: de nullijn heeft 57 ontwerpen (19 kaarten × 3 maten) en 920 meldingen: BC2b 697, BC3x 141 en 82 andere", () => {
    expect(nullijn.ontwerpen).toBe(57);
    expect(Object.keys(nullijn.perOntwerp)).toHaveLength(OUD.length * 3);
    const t = nullijn.totaal;
    expect(som(Object.values(t))).toBe(920);
    expect([t.BC2b, t.BC3x]).toEqual([697, 141]);
    expect(920 - 697 - 141).toBe(82);
    const andere = Object.entries(t).filter(([c, n]) => n > 0 && c !== "BC2b" && c !== "BC3x").sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "en", { numeric: true }));
    expect(som(andere.map(([, n]) => n))).toBe(82);
    const r = rij(h2733, "HZ1");
    for (const [c, n] of andere) expect(r, c).toContain(`${c} ${n}`);
    expect(andere.map(([c]) => c).sort()).toEqual(["BC15", "BC18", "BC19", "BC2", "BC22", "BC23", "BC3", "INV1", "INV3"]);
    for (const x of ["57 ontwerpen (19 kaarten × 3 maten)", "920 meldingen", "BC2b 697", "BC3x 141", "82 andere", '"telt" = 0', "mogen alleen dalen", "De kaart blijft in dat bestand"]) expect(r, x).toContain(x);
    // de som per ontwerp is het totaal: het bestand klopt met zichzelf
    expect(som(Object.values(nullijn.perOntwerp).flatMap((x) => Object.values(x)))).toBe(920);
    expect(rij(h2734, "V654").split("|")[3]!.trim()).toBe("57 ontwerpen; 920 = 697 + 141 + 82");
  });
  it("HZ1: de meting van stap B: herzien uit 147 telt en 773 bekend (samen 920); de lijst aan 146 en 770; 5 ontwerpen boven de nullijn; laag 1 gelijk; het snijvel alleen bij o3a", () => {
    const { M0, M1 } = meting.totaal;
    // "bekend" in het meetbestand is met BC2c; de regel noemt BC2b en BC3x in een bekleedstap
    expect([M0!.ontwerpen, M0!.telt, M0!.bekend - M0!.bc2cBekend]).toEqual([57, 147, 773]);
    expect([M1!.ontwerpen, M1!.telt, M1!.bekend - M1!.bc2cBekend]).toEqual([57, 146, 770]);
    expect(147 + 773).toBe(som(Object.values(nullijn.totaal)));
    // nakijken stap B: de 147 zijn de 82 andere van de nullijn en 65 × BC2b buiten een bekleedstap (BC3x telt nergens)
    const teltM0 = (code: (c: string) => boolean) => som(Object.values(meting.perKaart).flatMap((k) => Object.entries(k.M0.perCode).filter(([c]) => code(c)).map(([, x]) => x.telt)));
    expect([teltM0((c) => c === "BC2b"), teltM0((c) => c === "BC3x"), teltM0((c) => c !== "BC2b" && c !== "BC3x")]).toEqual([65, 0, 82]);
    expect(rij(h2733, "HZ1")).toContain("Die 147 zijn de 82 andere en 65 × BC2b in een stap die geen bekleedstap is");
    expect(meting.controleM0).toEqual({ nullijnSom: 920, afwijkingenVanNullijn: [] });
    // boven de nullijn: de Pennenbak (BC12 0 → 1, 3 maten) en D4 klein en groot (BC22 2 → 4)
    expect(meting.bovenDeNullijn.M0).toEqual({});
    expect(meting.bovenDeNullijn.M1).toEqual({ "o1-pennenbak@standaard": ["BC12: 1 > 0"], "o1-pennenbak@klein": ["BC12: 1 > 0"], "o1-pennenbak@groot": ["BC12: 1 > 0"], "d4@klein": ["BC22: 4 > 2"], "d4@groot": ["BC22: 4 > 2"] });
    for (const m of ["standaard", "klein", "groot"]) expect(nullijn.perOntwerp[`o1-pennenbak@${m}`]!.BC12 ?? 0, m).toBe(0);
    for (const m of ["klein", "groot"]) expect(nullijn.perOntwerp[`d4@${m}`]!.BC22, m).toBe(2);
    // laag 1 (kaart, buitenmaat, afgeleid, stuklijst, meldingen, stappen): 0 verschillen, met herzien uit en aan
    for (const m of ["M0", "M1"]) {
      const v = [...Object.values(meting.laag1.verschilMetBestand[m]!), ...Object.values(meting.laag1.fixtures[m]!)];
      expect(v, m).toHaveLength(19 + 2);
      expect(v.filter((x) => x.length > 0), m).toEqual([]);
    }
    // klein en groot hebben geen bestand: daar is de hash per deel vergeleken met die van herzien uit
    expect(meting.laag1.hashAndersDanM0).toEqual([]);
    expect(metingTekst).toContain("0 van 57 ontwerpen verschillen (alle 6 delen)");
    // het snijvel: alleen o3a, 4 van de 11 namen, in elk van de 3 maten
    expect(Object.keys(meting.snijvel).sort()).toEqual(["o3a@groot", "o3a@klein", "o3a@standaard"]);
    for (const s of Object.values(meting.snijvel)) {
      expect(s.M0).toHaveLength(11);
      const anders = s.M0.map((n, i) => [n, s.M1[i]!]).filter(([a, b]) => a !== b).sort();
      expect(anders).toEqual([["C11", "C1a"], ["C12", "C1b"], ["C21", "C2a"], ["C22", "C2b"]]);
    }
    const r = rij(h2733, "HZ1");
    expect(r).toContain("docs/0.9.7/stap-b/meting-herzien.md");
    for (const x of ["tellen 147 van de 920 en zijn 773 bekend", "tellen er 146 en zijn er 770 bekend", "gaat wat telt naar 0", "komen 5 ontwerpen boven de nullijn", "de Pennenbak in haar 3 maten (BC12 van 0 naar 1)", "D4 klein en groot (BC22 van 2 naar 4)", "hersteld vóór de template in de lijst komt", "veranderen in 0 van de 57 ontwerpen", "alleen bij `o3a` namen: 4 van de 11 (C11, C12, C21 en C22 worden C1a, C1b, C2a en C2b)"]) expect(r, x).toContain(x);
    for (const x of ["146 tellende en 770 bekende fouten", "147 en 773 (147 + 773 = 920)", "5 ontwerpen boven de nullijn", "eerst herstellen, dan pas in de lijst (G23)"]) expect(rij(h2734, "V654"), x).toContain(x);
    for (const x of ["in de 57 ontwerpen en de 2 fixtures geen maat, geen stuklijst, geen melding en geen stap", "alleen bij `o3a` namen (4 van de 11, in elk van de 3 maten)"]) expect(rij(h2734, "V655"), x).toContain(x);
  });
  // 0.9.7, stap B, bijgewerkt met de meting van stap B (docs/0.9.7/stap-b/meting-herzien.md): het voorbeeld noemt per
  // template het getal met de lijst aan (samen 146, zoals het plan) en, waar het verschilt, het getal met ook het vangnet
  // (samen 121). "Van klein naar groot" is de volgorde van hoofdstuk 3 van de meting: oplopend op het laatste getal (was:
  // op het ene getal dat er stond). De som 146, de 15 templates en de groep groot 106 worden nog net zo geëist.
  it("HZ2: de 15 templates van het voorbeeld zijn de 15 oude templates; samen 146 tellende fouten en 121 met het vangnet; van klein naar groot; de groep groot 106 en 89", () => {
    const vb = rij(h2733, "HZ2").split(" Voorbeeld: ")[1]!;
    const per = [...vb.matchAll(/`([a-z0-9]+)` (\d+)(?: → (\d+))?/g)].map((m) => ({ t: m[1]!, aan: Number(m[2]), vangnet: Number(m[3] ?? m[2]), pijl: m[3] !== undefined }));
    expect(per.map((x) => x.t).sort()).toEqual([...OUDE_TEMPLATES].sort());
    expect(som(per.map((x) => x.aan))).toBe(146);
    expect(som(per.map((x) => x.vangnet))).toBe(121);
    // van klein naar groot (met het vangnet), en precies de volgorde van de tabel van hoofdstuk 3 van de meting
    expect(per.map((x) => x.vangnet)).toEqual([...per.map((x) => x.vangnet)].sort((p, q) => p - q));
    const h3 = metingTekst.slice(metingTekst.indexOf("## 3. De volgorde van klein naar groot"), metingTekst.indexOf("## 4. "));
    const volgorde = h3.split(/\r?\n/).filter((x) => /^\| [a-z0-9]+ \|/.test(x)).map((x) => x.split("|")[1]!.trim());
    expect(volgorde).toHaveLength(15);
    expect(per.map((x) => x.t)).toEqual(volgorde);
    // elk getal is de som over de kaarten van de template in het meetbestand (3 maten per kaart)
    const kaarten = Object.values(meting.perKaart);
    expect(kaarten).toHaveLength(OUD.length);
    for (const x of per) {
      const k = kaarten.filter((y) => y.template === x.t);
      expect([som(k.map((y) => y.M1.telt)), som(k.map((y) => y.M2.telt))], x.t).toEqual([x.aan, x.vangnet]);
      // een tweede getal staat er alleen waar het vangnet het getal verandert
      expect(x.pijl, x.t).toBe(x.aan !== x.vangnet);
      // het getal met de lijst aan is dat van het plan 0.9.7 (3.2)
      expect(som(k.map((y) => y.plan32)), x.t).toBe(x.aan);
    }
    expect([meting.totaal.M1!.telt, meting.totaal.M2!.telt, meting.totaal.M2!.bc2cTelt]).toEqual([146, 121, 1]);
    const n = Object.fromEntries(per.map((x) => [x.t, x]));
    expect(n.chitsu!.aan).toBe(15 + 24 + 24);
    expect(["chitsu-A", "chitsu-B", "chitsu-C"].map((k) => meting.perKaart[k]!.M1.telt)).toEqual([15, 24, 24]);
    expect(n.d4!.aan + n.d2!.aan + n.chitsu!.aan).toBe(106);
    expect(n.d4!.vangnet + n.d2!.vangnet + n.chitsu!.vangnet).toBe(89);
    const r = rij(h2733, "HZ2");
    // nakijken stap B: de rij staat op getal; de regel zet de Kraagdoos en de Chitsu als laatste (het plan 0.9.7, stap C2)
    expect(r).toContain("de Kraagdoos en de Chitsu als laatste");
    expect(r).toContain("Dit is de rij op getal; in het werk komt de Kraagdoos pas na D2, vlak vóór de Chitsu");
    for (const x of ["docs/0.9.7/stap-b/meting-herzien.md", "146 tellende fouten in de 57 ontwerpen", "dan zijn het er 121", "gemeten met een proef, niet in de code", "`bakkentoren` 3 → 4", "`kraagdoos` 12 → 6", "`o5` 10 → 7", "`d4` 21 → 12", "`d2` 22 → 14", "63 (15 + 24 + 24)", "21 + 22 + 63 = 106 van de 146", "12 + 14 + 63 = 89 van de 121", "drie pogingen per kaart (W10)"]) expect(r, x).toContain(x);
    // V656: dezelfde getallen; het vangnet is een vraag bij STOP 1, geen besluit
    const v = rij(h2734, "V656");
    for (const x of ["146 met de lijst aan; 121", "de Kraagdoos van 12 naar 6, O5 van 10 naar 7, D4 van 21 naar 12 en D2 van 22 naar 14", "Bij de Bakkentoren van 3 naar 4", "staat niet in de code", "een vraag bij STOP 1"]) expect(v, x).toContain(x);
    expect(v.split("|")[3]!.trim()).toBe("3 pogingen; 146 en 121");
    expect(rij(tussen("### 27.32 Besluiten 0.9.6", "### 27.33"), "V614")).toContain("Alleen waar een beeldcontrole anders rood is");
    // het getal 146 en de groepen staan zo in het plan 0.9.7 (3.2)
    const plan097 = readFileSync("docs/Bound – plan 0.9.7 laatste ronde, samenvoegen en release.md", "utf8");
    for (const x of ["Totaal: 146 telt, 770 bekend", "Chitsu A (15), D4 (21), D2 (22), Chitsu B (24), Chitsu C (24)", "O5 Ladekast (10), Kraagdoos (12)"]) expect(plan097, x).toContain(x);
  });
  // (stap C1, V690: O-097-2 is hersteld. Deze test eiste de fout "blok binnenbodem (binnenbodem, 111 × 71 × 2,4) heeft geen
  // regel in de stuklijst"; de regel BB staat nu in de stuklijst en INV3 meldt 0. De nullijn houdt haar 3: stap C2 verlaagt haar)
  it("HZ3: de Kraagdoos: de plaat van de binnenbodem is 111 × 71 en t dik (2), het blok db = 2,4 dik; INV3 meldde 1 fout per maat, 3 in de nullijn; sinds stap C1 (V690) 0", () => {
    const res = berekenTemplate(nieuwOntwerpVan("kraagdoos", "nl"));
    expect(inv3(res)).toEqual([]);
    expect(res.karton.filter((k) => k.code === "BB").map((k) => [k.lengte, k.breedte, k.aantal, k.dikte])).toEqual([[111, 71, 1, undefined]]);
    for (const x of ["Stap C1 (V689, V690): beide zijn hersteld", "de regel BB 111 × 71 in de stuklijst en INV3 meldt 0 in de 3 maten", "niet verlaagd: dat doet stap C2"]) expect(rij(h2733, "HZ3"), x).toContain(x);
    expect(2 + 2 * 0.2).toBeCloseTo(2.4, 9);
    expect(nullijn.totaal.INV3).toBe(3);
    expect(["standaard", "klein", "groot"].map((m) => nullijn.perOntwerp[`kraagdoos@${m}`]!.INV3)).toEqual([1, 1, 1]);
    const r = rij(h2733, "HZ3");
    // stap C1: "wacht op het akkoord van STOP 1" is nu het akkoord zelf (antwoord 2a), met de dikte
    for (const x of ["111 × 71", "111 × 71 × 2,4 (t + 2p)", "1 fout per maat, 3 in de nullijn", "akkoord bij STOP 1 (antwoord 2a; groep M, O-097-2; V657)", "O-097-2"]) expect(r, x).toContain(x);
    expect(rij(h2734, "V657").split("|")[3]!.trim()).toBe("111 × 71 bij de standaardmaat");
    // V657, de dikte (antwoord 2a): de plaat is karton van t = 2; db = t + 2p = 2,4 is de plaat met haar papier (H1, H4)
    const o = nieuwOntwerpVan("kraagdoos", "nl");
    const m = berekenMaten(o);
    expect([o.instellingen.t, o.instellingen.binnenbodem]).toEqual([2, "karton"]);
    expect(m.db).toBeCloseTo(2.4, 9);
    expect([m.binnenbodem.soort, m.binnenbodem.plaat?.lengte, m.binnenbodem.plaat?.breedte]).toEqual(["karton", 111, 71]);
    const blokBb = berekenTemplate(o).blokken.find((b) => b.id === "binnenbodem")!;
    expect(blokBb.materiaal).toBe("karton");
    expect(blokBb.max[1] - blokBb.min[1]).toBeCloseTo(m.db, 9);
    expect(heel.split(/\r?\n/).find((x) => x.startsWith("| db |") && x.includes("karton"))).toBe("| db | dikte binnenbodem: karton = t + 2p, papier = p | 2,4 / 0,2 |");
    expect(heel).toContain("| Karton | beklede kartonplaat, los ingelegd en gelijmd | plaat Li − 1 × Wi − 1; papier plaat + 2 × (t + 8), hoeken in verstek, omslag onder de plaat | t + 2p |");
    for (const x of ["De plaat in de stuklijst is t dik (2)", "het blok in 3D blijft db = t + 2p (2,4) dik"]) expect(r, x).toContain(x);
    for (const x of ["de regel in de stuklijst is de kartonplaat, t dik (2 bij de standaard", "het blok in 3D blijft db = t + 2p = 2,4 dik", "De kraaghoogte Hi + u − db verandert niet", "INV3 vergelijkt de lengte en de breedte van blok en regel, niet de dikte"]) expect(rij(h2734, "V657"), x).toContain(x);
  });
  // (stap C1, V689: O-097-3 is hersteld. Deze test eiste dat het blok P1 0,1 in S2 stak en dat INV1 twee fouten gaf; het
  // blok heeft nu de exacte maat 120,4 en INV1 meldt 0. De plaat in de stuklijst blijft 120,5; de nullijn houdt haar 12)
  it("HZ3: de Chitsu in de maat klein: W = 148 × 0,8 = 118,4; de ruimte 120,4; P1 afgerond 120,5 in de stuklijst; het blok 120,4 (was 0,1 in S2); INV1 12 keer in de nullijn; sinds stap C1 (V689) 0", () => {
    const W = nieuwOntwerpVan("chitsu", "nl", "A").parameters.W!.waarde;
    expect(W).toBe(148);
    const klein = Math.round(W * 0.8 * 10) / 10;
    expect(klein).toBe(118.4);
    const ruimte = klein + 2;
    const p1 = Math.round(ruimte * 2) / 2;
    expect([ruimte, p1]).toEqual([120.4, 120.5]);
    expect(p1 - ruimte).toBeCloseTo(0.1, 9);
    // nakijken stap B: dezelfde getallen uit de kern zelf (de Chitsu A in de maat klein van de nullijn, factor 0,8)
    const kleinA = composities().find((c) => c.id === "chitsu-A@klein")!.maak();
    expect(kleinA.parameters.W!.waarde).toBe(118.4);
    const res = berekenTemplate(kleinA);
    const blok = (id: string) => res.blokken.find((b) => b.id === id)!;
    expect(blok("S2").min[0] - blok("S1").max[0]).toBeCloseTo(120.4, 9);
    expect(res.karton.find((d) => d.code === "P1")!.lengte).toBe(120.5);
    expect(blok("P1").max[0] - blok("S2").min[0]).toBeCloseTo(0, 9);
    expect(blok("P1").max[0] - blok("P1").min[0]).toBeCloseTo(120.4, 9);
    expect(blok("P3").max[0] - blok("P3").min[0]).toBeCloseTo(122.4, 9);
    expect(inv1(res)).toEqual([]);
    expect(rij(h2733, "HZ3")).toContain("het blok P1 van de Chitsu in de maat klein is 120,4 breed (de plaat in de stuklijst blijft 120,5) en INV1 meldt 0 in de 9 ontwerpen");
    // bij de standaardmaat (148, op 0,5) is er geen overlap: 2 bij klein en 2 bij groot is 4 per variant
    expect(inv1(berekenTemplate(nieuwOntwerpVan("chitsu", "nl", "A")))).toEqual([]);
    expect(nullijn.totaal.INV1).toBe(12);
    for (const v of ["A", "B", "C"]) expect(som(["standaard", "klein", "groot"].map((m) => nullijn.perOntwerp[`chitsu-${v}@${m}`]!.INV1 ?? 0)), v).toBe(4);
    const r = rij(h2733, "HZ3");
    for (const x of ["148 × 0,8 = 118,4", "120,4", "120,5", "0,1 in S2", "INV1 staat 12 keer in de nullijn (4 per variant)", "O-097-3"]) expect(r, x).toContain(x);
  });
  // (stap C1, V659; antwoord 8a: de platte lus is 0,6 dik zoals MR20 zegt; deze test eiste de 0,3 van de code van stap B)
  it("HZ4: een lus steekt 25 boven de rand en heeft 15 lijm (MR20); plat ligt het vrije deel 25 naar binnen, 0,6 hoog (was 0,3 in 3D; MR20 zegt 0,6)", () => {
    expect([LUS.vrij, LUS.lijm]).toEqual([25, 15]);
    // een wand van 2 dik en 50 hoog, de lus aan de binnenkant: van 15 onder de rand tot 25 erboven
    const wand: Blok3D = { id: "wand", code: "B", groep: "bak", min: [0, 0, 0], max: [2, 50, 100], materiaal: "karton" };
    const staand: Blok3D = { id: "lus.wand", code: "lus", groep: "lus", min: [2, 50 - LUS.lijm, 47], max: [2.3, 50 + LUS.vrij, 53], materiaal: "papier" };
    const [vast, plat] = lusPlat(staand, wand);
    expect([vast!.min[1], vast!.max[1]]).toEqual([35, 50]);
    expect(plat!.max[0] - plat!.min[0]).toBeCloseTo(25, 9);
    expect(plat!.min[1]).toBe(50);
    // was 0,3; HZ4 (V659) maakt er 0,6 van, na het akkoord van STOP 1 (antwoord 8a): MR20, dubbel band
    expect(plat!.max[1] - plat!.min[1]).toBeCloseTo(0.6, 9);
    expect(LUS_PLAT_DIKTE).toBe(0.6);
    const mr20 = heel.split(/\r?\n/).find((x) => x.startsWith("| MR20 |")) ?? "";
    for (const x of ["de lus steekt 25 boven de rand uit en ligt plat naar binnen als de doos dicht is", "dikte 0,6, binnen MS3", "de twee uiteinden liggen 15 op de wand"]) expect(mr20, x).toContain(x);
    expect(heel.split(/\r?\n/).find((x) => x.startsWith("| MS3 |")) ?? "").toContain("1,0");
    expect(rij(tussen("### 27.19", "### 27.20"), "V37")).toContain("liggen nog niet plat");
    expect(heel.split(/\r?\n/).find((x) => x.startsWith("| N40 |")) ?? "").toContain("**Arcering = lijm.**");
    const r = rij(h2733, "HZ4");
    for (const x of ["25 boven de rand", "15 lijm op de wand", "0,6 (dubbel band)", "binnen de 1,0 van MS3", "nu 0,3", "van 0,3 naar 0,6", "Geen loep en geen nieuw teken (W17)", "D-5", "groep T"]) expect(r, x).toContain(x);
    expect(rij(h2734, "V659").split("|")[3]!.trim()).toBe("0,6 tegenover 0,3");
    // B-5 staat zo in het verslag van de blinde lezer van 0.8.6
    expect(readFileSync("docs/0.8.6/blinde-lezer.md", "utf8")).toMatch(/Lijmsymbool, maar de lijm op de wand is in het beeld niet als arcering te zien/i);
  });
  // (stap C1, V670: BEKEND_090 had 9 ontwerpen, elk 1 × BC41; V276 met O-096-35 is hersteld en de lijst is leeg. De rij HZ5n
  // houdt de stand van stap B: 9, 2, 2 en 14, samen 27)
  // (stap C1, V680: BEKEND_092 had ook mat-007@klein met 12 × BC3; O-092-4 (a) is hersteld en die rij is uit de lijst)
  // (stap C1, V664 (pakket P4): ook mat-034@groot met 1 × BC3 is hersteld (O-092-4 (b) met O-095-7); BEKEND_092 is leeg)
  // (stap C1, V687 (pakket P5): BEKEND_091 had twee ontwerpen met 4 + 3 × BC39; O-091-1 is hersteld en de lijst is leeg)
  // (stap C1, V693 (pakket P7): BEKEND_094 had 14 ontwerpen met 38 × BC2c; O-097-1 is deels hersteld: 12 ontwerpen met 19. Deze
  // test eiste 14 en 38; de rij HZ5n houdt de stand van stap B en noemt de stand van stap C1 erachter)
  // (stap C2, V772 en V773: de Bakkentoren is herzien en haar rij (2 × BC2c) is uit de lijst: 11 ontwerpen met 17)
  it("HZ5n: de vier lijsten: 0 ontwerpen (was 9 × BC41, hersteld in stap C1), 0 (was 2 met BC39 4 + 3 = 7; hersteld in stap C1), 0 (was 2 met BC3 1 + 12 = 13; mat-007 en mat-034 hersteld in stap C1) en 11 (17 × BC2c, alle modulair; was 14 met 38, na stap C1 12 met 19)", () => {
    expect(BEKEND_090).toEqual({});
    expect(BEKEND_091).toEqual({});
    expect(BEKEND_092).toEqual({});
    const b094 = Object.entries(BEKEND_094);
    expect(b094).toHaveLength(11);
    for (const [, b] of b094) expect(b.code).toBe("BC2c");
    for (const [id, b] of b094) expect(b.beelden.length, id).toBe(b.aantal);
    expect(som(b094.map(([, b]) => b.aantal))).toBe(17);
    const oudeKaart = b094.filter(([id]) => !id.startsWith("modulair-"));
    expect(oudeKaart.map(([id, b]) => [id, b.aantal])).toEqual([]);
    // geen ontwerp heeft meer dan bij stap B (de lijst mag alleen korter worden of dalen): 2 per ontwerp, 5 in de reeksen van 0.8.6
    for (const [id, b] of b094) expect(b.aantal, id).toBeLessThanOrEqual(id.startsWith("modulair-reeks086-") ? 4 : id.startsWith("modulair-") ? 1 : 2);
    expect(Object.keys(BEKEND_090).length + Object.keys(BEKEND_091).length + Object.keys(BEKEND_092).length + b094.length).toBe(27 - 9 - 1 - 1 - 2 - 2 - 1);
    const r = rij(h2733, "HZ5n");
    for (const x of ["9 ontwerpen, elk 1 × BC41", "BC39 4 + 3 = 7", "BC3 1 + 12 = 13", "14 ontwerpen, 38 × BC2c", "13 modulaire ontwerpen met 36", "`bakkentoren@standaard` met 2", "Samen 27 regels", "stap C3", "mogen alleen dalen"]) expect(r, x).toContain(x);
    for (const x of ["Stap C1 (V670, V680, V664, V687, V693)", "`BEKEND_094` heeft nog 12 ontwerpen met 19 × BC2c (11 modulaire ontwerpen met 17 en `bakkentoren@standaard` met 2)", "de vraag staat bij V693"]) expect(r, x).toContain(x);
    expect(rij(h2734, "V642").split("|")[3]!.trim()).toBe("9, 2, 2 en 14 ontwerpen; 8130");
  });
  it("HZ5n: de twee nullijnen blijven bestaan: nullijn-modulair.json heeft 492 ontwerpen met BC2b 7764 + BC3x 366 = 8130", () => {
    const m = json<Nullijn>("tests/fixtures/0.8.5/nullijn-modulair.json");
    expect(m.ontwerpen).toBe(492);
    expect([m.totaal.BC2b, m.totaal.BC3x]).toEqual([7764, 366]);
    expect(m.totaal.BC2b! + m.totaal.BC3x!).toBe(8130);
    expect(rij(h2733, "HZ5n")).toContain("492 ontwerpen met BC2b 7764 + BC3x 366 = 8130");
    expect(existsSync("tests/fixtures/0.8.5/nullijn.json")).toBe(true);
    // de getallen van V642 staan zo in het plan 0.9.7 (3.1)
    const plan097 = readFileSync("docs/Bound – plan 0.9.7 laatste ronde, samenvoegen en release.md", "utf8");
    for (const x of ["8130 bekende meldingen", "in 492 modulaire ontwerpen", "82 ontwerpen", "1353 meldingen"]) expect(plan097, x).toContain(x);
    for (const x of ["8130", "492", "82 ontwerpen", "1353"]) expect(rij(h2734, "V642"), x).toContain(x);
  });
  // stap C1 (antwoord 6b van STOP 1): er komt geen veld `kaart` en geen melding. Deze test eiste "één nieuw veld (kaart)";
  // hij eist nu dat er geen is, in het document en in de code. Antwoord 5b gaf één rij erbij (de laag boven n): 1 + 9.
  it("het gegevensmodel: geen nieuw veld (antwoord 6b) en geen nieuwe schemaversie; de tabellen hebben hun rijen", () => {
    const model = h2733.slice(h2733.indexOf("**Gegevensmodel 0.9.7 (G21).**"), h2733.indexOf("**De bediening na het omzetten**"));
    expect(model).toContain("| Veld | Nu (0.9.6) | 0.9.7 | Regel |");
    expect(model).toContain("| Invoer in het bestand | Plaats in de modulaire doos | Eén op één? |");
    for (const x of ["Er komt geen nieuw veld (antwoord 6b van STOP 1: geen veld `kaart`) en geen nieuwe schemaversie: het schema blijft 2", "Een omgezet bestand gebruikt alleen wat 0.9.6 al kent"]) expect(model, x).toContain(x);
    for (const x of ["Er komt één nieuw veld", "nieuw, optioneel", "de kaart in `kaart`"]) expect(model, x).not.toContain(x);
    const cellenVan = (kop: string) => (model.split(/\r?\n/).find((x) => x.startsWith(`| ${kop} |`)) ?? "").split("|").map((x) => x.trim()).slice(1, 5);
    expect(model.split(/\r?\n/).find((x) => x.startsWith("| `kaart` |"))).toBeUndefined();
    expect(cellenVan("Een veld voor de kaart")).toEqual(["Een veld voor de kaart", "–", 'geen: er komt geen veld `kaart` (antwoord 6b van STOP 1); een omgezet ontwerp heet "Modulaire doos"', "OZ1"]);
    expect(cellenVan("De melding bij het openen")).toEqual(["De melding bij het openen", "–", "geen (antwoord 6b van STOP 1)", "OZ2"]);
    expect(cellenVan("De vakindeling van een torenlaag boven n")).toEqual(["De vakindeling van een torenlaag boven n", "blijft in `segmenten` en doet niets", "vervalt bij het omzetten (antwoord 5b van STOP 1)", "OZ2"]);
    expect(cellenVan("De stuklijst van de Kraagdoos")[2]).toBe("daarbij één regel, t dik (antwoord 2a van STOP 1)");
    // elke rij van de twee tabellen verwijst naar een regel van 27.33 of zegt of de invoer één op één overgaat
    const rijen = model.split(/\r?\n/).filter((x) => x.startsWith("| ") && !x.startsWith("| ---"));
    expect(rijen.filter((x) => x.split("|").length === 6)).toHaveLength(1 + 9);
    expect(rijen.filter((x) => x.split("|").length === 5)).toHaveLength(1 + 11);
    for (const x of rijen.filter((y) => y.split("|").length === 6).slice(1)) expect(x.split("|")[4]!.trim(), x.slice(0, 40)).toMatch(/^(OZ[123]|HZ[1-4]|HZ5n)(, (OZ[123]|HZ[1-4]|HZ5n))*$/);
    for (const x of rijen.filter((y) => y.split("|").length === 5).slice(1)) expect(x.split("|")[3]!.trim(), x.slice(0, 40)).toMatch(/^(ja|verhuist|nee: wordt twee velden|niet omgezet: het bestand houdt de oude template)$/);
    expect(model).toContain("de template `modulair` en `modulair.basis` (bak, scharnier, toren); de kaart wordt niet bewaard | nee: wordt twee velden |");
    expect(model).toContain("een laag met één vak in de standaard krijgt geen regel (V844); K boven n: vervalt (antwoord 5b van STOP 1) | verhuist |");
    // het veld bestaat niet in de code en komt er niet: geen ontwerp heeft het, en het schema bewaart het niet
    for (const k of KAARTEN) expect("kaart" in nieuwOntwerpVan(k.template, "nl", k.preset), k.template).toBe(false);
    const metVeld = leesOntwerp(JSON.stringify({ ...nieuwOntwerpVan("modulair", "nl"), kaart: "o1" }));
    expect(metVeld.ok && "kaart" in metVeld.ontwerp).toBe(false);
    // wat een omgezet ontwerp gebruikt, kent 0.9.6 al: de basis, de ruimte en het deksel (hierboven, OZ2) en de rompen
    const toren = nieuwOntwerpVan("modulair", "nl", "toren");
    expect(toren.modulair?.basis).toBe("toren");
    expect(Object.keys(toren.modulair?.rompen ?? {}).length).toBeGreaterThan(0);
  });
  it.todo("HZ1 (stap C2): de lijst HERZIEN in kern/herzien.ts bevat elke oude template die op 0 staat; een template buiten de lijst heeft een reden in de tabel Open");
  it("HZ1 (stap C2): in nullijn.json houdt een kaart in de lijst alleen BC2b en BC3x; geen enkele teller is gestegen en geen ontwerp valt weg (EK2, G23)", () => {
    // dat "telt" 0 is, meet tests/composities.zwaar.test.ts met `proefNieuw`; de steekproef in tests/composities.test.ts ook
    const nu = json<Nullijn>("tests/fixtures/0.8.5/nullijn.json");
    expect(Object.keys(nu.perOntwerp).sort()).toEqual(Object.keys(nullijn.perOntwerp).sort());
    expect(nu.ontwerpen).toBe(57);
    for (const [id, t] of Object.entries(nu.perOntwerp)) {
      const kaart = OUD.find((k) => (k.preset ? [`${k.template}-${k.preset}`] : [k.template]).includes(id.split("@")[0]!));
      expect(kaart, id).toBeDefined();
      for (const [code, n] of Object.entries(t)) {
        expect(n, `${id} ${code}`).toBeLessThanOrEqual(nullijn.perOntwerp[id]![code] ?? 0);
        if (HERZIEN.includes(kaart!.template) && code !== "BC2b" && code !== "BC3x") expect(n, `${id} ${code}`).toBe(0);
      }
    }
  });
  it.todo("HZ2 (stap C2): één commit per template, in de volgorde van klein naar groot; het getal per kaart is vooraf gemeten en vastgelegd");
  it.todo("HZ3 (stap C1, antwoord 2a): de binnenbodem van de Kraagdoos staat in de kartonstuklijst (111 × 71, t dik); INV3 geeft []");
  it.todo("HZ3 (stap C2): de blokken P1 en P3 van de Chitsu hebben de exacte maat; INV1 geeft [] bij klein en groot");
  // (stap C1, pakket P4: de twee it.todo's van HZ4 zijn echte tests; per beeld nagerekend in tests/h27-097-lussen.test.ts)
  it("HZ4 (stap C1; V683): lusPlat staat in de kern; elk beeld dat de doos dicht toont, heeft de lussen plat, 0,6 dik, ook bij de toren (MR20; antwoord 8a)", () => {
    expect(existsSync("src/boxbuilder/kern/modulair/lus.ts")).toBe(true);
    expect(existsSync("src/boxbuilder/drie-d/lus.ts")).toBe(false);
    const toren = pasToe(voorbeeldRomp("torenDeksel"), { soort: "bak" }, "laag2~0.0.0") as Ontwerp;
    for (const o of [voorbeeld("naaidoos"), toren]) {
      const r = berekenTemplate(o);
      const staand = standVan(r, 0).filter((b) => b.groep === GROEP_LUS);
      expect(staand).toHaveLength(2);
      const dicht = doosDicht(o, r, standVan(r, 0));
      const lussen = dicht.filter((b) => b.groep === GROEP_LUS);
      expect(lussen.map((b) => b.id)).toEqual(staand.flatMap((b) => [`${b.id}:vast`, `${b.id}:plat`]));
      for (const l of lussen.filter((b) => b.id.endsWith(":plat"))) {
        const wand = dicht.find((b) => b.id === l.volgt)!;
        expect([l.min[1] - wand.max[1], l.max[1] - wand.max[1]].map((x) => Math.round(x * 10) / 10)).toEqual([0, 0.6]);
        // niets van de platte lus zit in karton (zij stak door de klep of het deksel)
        expect(dicht.filter((b) => b.materiaal === "karton" && b.min.every((v, i) => v < l.max[i]! - 1e-6 && b.max[i]! > l.min[i]! + 1e-6)).map((b) => b.id)).toEqual([]);
      }
    }
    // de vier plaatsen van V659 roepen dezelfde functie aan
    for (const [pad, tekst] of [["src/boxbuilder/kern/instructie/overig.ts", "doosDicht(c.o, c.r, standVan(c.r, 0, [...w, ...ook]))"], ["src/boxbuilder/kern/instructie/samenvoegen.ts", 'if (s.id === "dekselPassen") [dicht, rest] = [doosDicht('], ["src/boxbuilder/pdf/handleiding.ts", "const dicht = doosDicht(ontwerp, r, standVan(r, 0, werkstuk));"], ["src/boxbuilder/pdf/handleiding08.ts", "const blokken = doosDicht(o, r, standVan(r, 0, werkstukBlokken(r)));"]] as const) expect(readFileSync(pad, "utf8"), pad).toContain(tekst);
    const c = rij(h2734, "V683").split("|").map((x) => x.trim());
    expect(c[2]).toMatch(/^Stap C1; voorlopig\. O-096-38 met PH-095-18 en V37 \(antwoord 8a; V659\)\. \*\*/);
    for (const x of ["`kern/modulair/lus.ts`", "25 naar binnen en 0,6 hoog op de rand (MR20)", '"Klaar: de doos dicht"', '"Deksel passen"', "het voorblad", "op elk stapblad", "alleen plat als iets de doos sluit", "De basis toren", "omgevouwen op de rand", "de controle is niet ruimer"]) expect(c[2], x).toContain(x);
    expect([c[3], c[4]]).toEqual(["0,6 hoog, 25 naar binnen; 2 blokken per lus; 3 referenties (Naaidoos, Sieradendoos, Bak in bak)", "MR20, MS3; V37, V595, V659"]);
  });
  it("HZ4 (stap C1; V684): B-5: in het lijmbeeld van de lus is de lijm op de wand als arcering te zien (de lus opgetild)", () => {
    const o = voorbeeld("naaidoos");
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const lijm = model.stappen.find((s) => s.id.endsWith(".lussen"))!.beelden.filter((b) => b.soort === "lijmen");
    expect(lijm).toHaveLength(2);
    for (const b of lijm) {
      const lusDeel = b.delen.find((d) => d.rol === "actie")!.blok;
      const wand = b.delen.find((d) => d.rol === "gastheer")!.blok;
      // de lijm: 15 hoog onder de rand, op de wand; de lus hangt er 5 boven (20 opgetild)
      const ys = b.lijm!.flatMap((l) => l.punten!.map((q) => q[1]));
      expect([Math.min(...ys) - wand.max[1], Math.max(...ys) - wand.max[1]]).toEqual([-LUS.lijm, 0]);
      expect(lusDeel.min[1] - wand.max[1]).toBeCloseTo(5, 9);
      expect(b.symbolen.some((s) => s.soort === "lijm")).toBe(true);
      // geen loep erbij en geen nieuw teken (W17): geen eigen loeppunten, de pijl is een gewone rechte pijl
      expect(b.loepPunten).toBeUndefined();
      expect(b.pijlen.map((q) => q.soort)).toEqual(["recht"]);
    }
    const c = rij(h2734, "V684").split("|").map((x) => x.trim());
    expect(c[2]).toMatch(/^Stap C1; voorlopig\. B-5 \(antwoord 8a; V660\)\. \*\*/);
    for (const x of ["20 opgetild", "5 boven de rand", "als arcering te zien (N40)", "wijst recht omlaag", "Er komt geen loep bij en geen nieuw teken"]) expect(c[2], x).toContain(x);
    expect([c[3], c[4]]).toEqual(["20 opgetild; 5 boven de rand; 15 lijm; 2 lijmbeelden per losse bak met lussen", "N40, MR20; V660"]);
  });
  it.todo("HZ2 (stap C1, antwoord 3a): het vangnet van de camera geldt voor elke template in de lijst HERZIEN; de ene BC2c van de Bakkentoren is hersteld");
  it("V693 (stap C1, pakket P7): de camera met zicht waar BC2c afgaat; wat uit geen camera te zien is, blijft in BEKEND_094", () => {
    const c = rij(h2734, "V693").split("|").map((x) => x.trim());
    expect(c[2]).toMatch(/^Stap C1; voorlopig\. O-097-1 \(antwoord 9a; V664\)\. \*\*De camera met zicht is een algemene regel voor de modulaire doos, alleen waar BC2c afgaat\.\*\* /);
    for (const x of ['V406 ("geen algemene regel") is omgedraaid', "er komt geen beeld bij en geen wand wordt afgesneden", "het eigen beeld van achter erbij met de panelen die het beeld zelf niet laat zien (V620)", "In een helft van een toren verandert niets", "Een nullijn mag alleen dalen", "11 krijgen een ander beeldmodel", "van 14 ontwerpen met 38 × BC2c naar 12 met 19", "17 in 11 modulaire ontwerpen, 2 in `bakkentoren@standaard`", "HZ5n is voor `BEKEND_094` dus niet gehaald", "Vraag voor STOP 2: (a)"]) expect(c[2], x).toContain(x);
    expect([c[3], c[4]]).toEqual(["38 → 19 × BC2c; 14 → 12 ontwerpen; 11 beeldmodellen van 1742", "HZ5n, KH4, BC2c; V312, V390, V406, V614, V620, V664"]);
    // de code: het vangnet kijkt in elke stap van een modulaire doos, niet alleen in een helft
    const camera = readFileSync("src/boxbuilder/kern/instructie/camera.ts", "utf8");
    expect(camera).toContain("O-097-1 (0.9.7, stap C1; V693");
    expect(camera).not.toContain('if (!samen && !/^helft[A-Z]?\\./.test(stap)) return beelden;');
  });
  // (stap C1, V693: drie van de vier lijsten zijn leeg; BEKEND_094 heeft nog 12 ontwerpen met 19 × BC2c, zie de test van HZ5n
  // hierboven en tests/h27-097-camera-zicht.test.ts. De todo blijft tot die lijst leeg is: de vraag van V693 bij STOP 2)
  it.todo("HZ5n (stap C1 en C3): BEKEND_090, BEKEND_091, BEKEND_092 en BEKEND_094 zijn leeg; de twee nullijnen zijn niet gestegen");
});
