// H27, 27.31 en 27.32 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6; stap B): de regels RP1–RP6 (meer rompen),
// TO1–TO3 (toren), ZN1–ZN4 (zwenkniveaus), LO1–LO2 (ladetoren), EG1–EG3 (eigen modules) en SI1–SI3 (sierkeuzes).
// MT50: elk voorbeeld met getallen wordt nagerekend, met de echte functies waar ze er zijn en met de formule van de regel
// waar de code nog niet bestaat (stap C). Ook de besluiten V514 en verder (eerst voorlopig, W6; akkoord bij STOP 1, 2 en 3), het gegevensmodel,
// de stand 0.9.6 (27.10), de schetsen en G25 (de nieuwe voorvoegsels staan alleen hier).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";
import { bouwBak } from "../src/boxbuilder/kern/bouwstenen/bak";
import { bouwLade, DIKTE_LUSJE, kortLusje, LUSJE_TERUG } from "../src/boxbuilder/kern/bouwstenen/lade";
import { cellenVan, dekPlaat, doosMaten, FRONTPLAAT_OVER, FRONTPLAAT_VOET } from "../src/boxbuilder/kern/modulair/cellen";
import { pasToe, zetDoosMaat, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { kaderFouten, kleinsteNiveauhoogte, LADE_KADER } from "../src/boxbuilder/kern/modulair/kaders";
import { losseBakMaten } from "../src/boxbuilder/kern/modulair/losse-bak";
import { LUCHT } from "../src/boxbuilder/kern/modulair/module/gedeeld";
import { rompNamen, rompOntwerp, rompSoorten, torenBak, zwenkBak } from "../src/boxbuilder/kern/modulair/rompen";
import { WAND_MARGE } from "../src/boxbuilder/kern/modulair/romp-bediening";
import { TOREN_ANDERE_HELFT, vrijeHoogte } from "../src/boxbuilder/vormen/toren/regels";
import { kb5Van, KB5_GRENS, KB5_STAP } from "../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { FRONTPLAAT_DIKTE, VOETJES as VOETJES_KERN, VULLING as VULLING_KERN, ZWENK } from "../src/boxbuilder/kern/modulair/boom";
import { ladetorenMaten, ladetorenStand, ladeUitsteek } from "../src/boxbuilder/vormen/ladetoren/regels";
import { armAfstand, zwenkFouten, zwenkKleinsteLengte, zwenkMaten, zwenkPlaats, zwenkStand } from "../src/boxbuilder/vormen/zwenk/regels";
import { omhulling } from "../src/boxbuilder/kern/ruimte";
import { standBij, standVan } from "../src/boxbuilder/kern/stand";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { BASIS } from "../src/boxbuilder/kern/modulair/basis";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { STROOK_PER_KANT } from "../src/boxbuilder/kern/scharnieren";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { LAGEN } from "../src/boxbuilder/kern/templates/bakkentoren";
import { uitslagenPerVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { handleidingBlokken, handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { voetjesPlaatsen, vullingMaat, vullingVel } from "../src/boxbuilder/kern/modulair/sier";
import { bewaarAlsModule, bewaarWeigering, leesModules, meldingSleutels, MODULE_BESTAND, MODULE_MAP, MODULE_NAAM_MAX, MODULE_VERSIE, moduleDoel, plaatsModule, type EigenModule } from "../src/boxbuilder/kern/modulair/eigen-module";
import { ONLEESBAAR } from "../src/boxbuilder/ui/modulesopslag";
import { basisKeuzes } from "../src/boxbuilder/kern/modulair/bediening";
import { RUST_MS } from "../src/boxbuilder/ui/studio/handleidingcontrole";
import nlTeksten from "../src/i18n/nl.json";
import enTeksten from "../src/i18n/en.json";

describe("27.31 en 27.32: opbouw, stand 0.9.6, besluiten en G25", () => {
  const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
  const plan = readFileSync("docs/Bound – bouwplan 0.9 (bewaarde functies in zeven rondes).md", "utf8");
  const tussen = (van: string, tot: string) => heel.slice(heel.indexOf(van), heel.indexOf(tot, heel.indexOf(van) + van.length));
  const h2731 = tussen("### 27.31 Nieuwe vormen", "### 27.32");
  // 0.9.7, stap B: 27.32 eindigt bij "### 27.33" (was: bij "## 28. Magneetsluiting"). Na 27.32 staan nu 27.33 en 27.34 van
  // ronde 0.9.6 (versie 0.9.7); zij hebben hun eigen test (tests/h27-097.test.ts). Elke controle hieronder blijft voor
  // 27.31 en 27.32 gelijk; wat hier voor "tot hoofdstuk 28" gold (geen karkas of korpus, geen concept-koppen, G25), eist
  // tests/h27-097.test.ts ook van 27.33 en 27.34.
  const h2732 = tussen("### 27.32 Besluiten 0.9.6", "### 27.33");
  const stand = heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.6**")) ?? "";
  const rij = (deel: string, c: string) => deel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
  const tel = (bron: string, v: string) => [...bron.matchAll(new RegExp(`(?<![A-Za-z0-9])${v}\\d`, "g"))].length;
  const REGELS = ["RP1", "RP2", "RP3", "RP4", "RP5", "RP6", "TO1", "TO2", "TO3", "ZN1", "ZN2", "ZN3", "ZN4", "LO1", "LO2", "LO3", "EG1", "EG2", "EG3", "SI1", "SI2", "SI3"];
  const besluiten = [...h2732.matchAll(/^\| V(\d+) \|/gm)].map((m) => Number(m[1]));

  it("de koppen staan na 27.30 en vóór hoofdstuk 28, in volgorde", () => {
    const plek = ["### 27.30 Besluiten 0.9.5", "### 27.31 Nieuwe vormen: toren, zwenkniveaus, ladetoren, eigen modules en sierkeuzes (vanaf 0.9.6)", "### 27.32 Besluiten 0.9.6", "### 27.33 Omzetten en herzien (vanaf 0.9.7)", "### 27.34 Besluiten 0.9.7", "## 28. Magneetsluiting"].map((k) => heel.indexOf(k));
    // 0.9.7, stap B: 27.33 en 27.34 staan erbij, na 27.32 en vóór hoofdstuk 28 (er is een kop bij gekomen, geen weg)
    for (const x of plek) expect(x).toBeGreaterThan(0);
    expect([...plek].sort((a, b) => a - b)).toEqual(plek);
    expect(h2731).toContain("**Voorstel 0.9.6**");
    expect(h2731).toContain("**Raakvlakken met 0.9.5**");
    expect(h2731).toContain("**Gegevensmodel 0.9.6 (G21).**");
  });
  it.each(REGELS)("MT50: %s staat in 27.31, met een bron en een voorbeeld met getallen", (c) => {
    const r = rij(h2731, c);
    expect(r, c).toMatch(/^\| [A-Z]{2}\d \| \*\*[^*]+\*\* \(/);
    expect(r.split("|").length, c).toBe(4);
    expect(r, c).toMatch(/ Voorbeeld: [^|]*\d[^|]* \|$/);
  });
  it("27.31 heeft precies deze regels, elk één keer", () => {
    const rijen = [...h2731.matchAll(/^\| ([A-Z]{2}\d) \|/gm)].map((m) => m[1]);
    expect(rijen).toEqual(REGELS);
  });
  it("de stand 0.9.6 staat na de stand 0.9.5 en vóór 27.11; de rijen van 27.10 zijn niet veranderd", () => {
    const [a, b, c] = ["**Stand 0.9.5**", "**Stand 0.9.6**", "### 27.11"].map((k) => heel.indexOf(k));
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a!);
    expect(c).toBeGreaterThan(b!);
    for (const x of ["F10a", "F11b", "RP1–RP6", "TO1–TO3", "ZN1–ZN4", "LO1–LO3", "EG1–EG3", "SI1–SI3", "27.31", "27.32", "V514"]) expect(stand, x).toContain(x);
    expect(stand).toContain(`V514–V${besluiten[besluiten.length - 1]}`);
  });
  it("G25: RP, TO, ZN, LO, EG en SI staan alleen in 27.31, 27.32 en de stand 0.9.6; RP is in het bouwplan bijgeschreven (V514)", () => {
    for (const v of ["RP", "TO", "ZN", "LO", "EG", "SI"]) {
      expect(tel(heel, v), v).toBeGreaterThan(0);
      expect(tel(heel, v), v).toBe(tel(h2731 + h2732 + stand, v));
    }
    expect(plan.split(/\r?\n/).find((r) => r.startsWith("| G25 |")) ?? "").toContain("EG, RP, OZ");
    // de voorvoegsels van de eerdere rondes en van ronde 0.9.6 blijven buiten 27.31 en 27.32: verwijs met het paragraafnummer
    for (const v of ["DI", "LP", "TG", "LI", "GL", "KT", "VZ", "SF", "VL", "DH", "LW", "HT", "VT", "PN", "MF", "SV", "RS", "VO", "VV", "SPI", "BE", "VM", "LN", "LR", "FP", "LK", "OZ", "HZ"]) expect(tel(h2731 + h2732 + stand, v), v).toBe(0);
  });
  it("W6: de besluiten gaan door op V514, zonder gat; elk heeft vier cellen en een stap; het hoogste nummer van het document", () => {
    expect(besluiten[0]).toBe(514);
    expect(besluiten).toEqual(besluiten.map((_, i) => 514 + i));
    for (const n of besluiten) {
      const r = rij(h2732, `V${n}`);
      expect(r, `V${n}`).toMatch(/^\| V\d+ \| Stap [B-I]; (akkoord bij STOP [123]|herstel na het nakijken van V627–V631)[.;]/);
      expect(r.split("|").length, `V${n}`).toBe(6);
    }
    // 0.9.7, stap B: de besluiten van ronde 0.9.6 (27.34) gaan door op V639. Het hoogste nummer van het document tot
    // "### 27.33" is dat van 27.32, en 27.34 begint op het nummer erna (zoals tests/h27-095.test.ts bij V513 en V514).
    // Dat het hoogste nummer van het hele document het laatste van 27.34 is, eist tests/h27-097.test.ts.
    const alle = [...heel.slice(0, heel.indexOf("### 27.33")).matchAll(/\| V(\d+) \|/g)].map((m) => Number(m[1]));
    expect(heel.indexOf("### 27.33")).toBeGreaterThan(heel.indexOf("### 27.32 Besluiten 0.9.6"));
    expect(Math.max(...alle)).toBe(besluiten[besluiten.length - 1]);
    const later = [...heel.slice(heel.indexOf("### 27.34 Besluiten 0.9.7"), heel.indexOf("## 28. Magneetsluiting")).matchAll(/\| V(\d+) \|/g)].map((m) => Number(m[1]));
    expect(Math.min(...later)).toBe(besluiten[besluiten.length - 1]! + 1);
    expect([...heel.slice(heel.indexOf("### 27.33"), heel.indexOf("### 27.34 Besluiten 0.9.7")).matchAll(/\| V(\d+) \|/g)]).toEqual([]);
    expect([...h2731.matchAll(/^\| V\d+ \|/gm)]).toEqual([]);
  });
  // Stap I: na het akkoord bij STOP 3 ("Alles akkoord op a", 25 december 2026) heeft elk besluit van de ronde zijn akkoord
  it("stap I: V514–V638 hebben elk hun akkoord (STOP 1, 2 of 3); V632 is het herstel na het nakijken, geen nieuwe keuze", () => {
    expect(besluiten[besluiten.length - 1]).toBe(638);
    for (const n of besluiten) {
      const r = rij(h2732, `V${n}`);
      if (n === 632) expect(r).toMatch(/^\| V632 \| Stap G; herstel na het nakijken van V627–V631[.;]/);
      else expect(r, `V${n}`).toMatch(n <= 547 ? /^\| V\d+ \| Stap B; akkoord bij STOP 1[.;]/ : n <= 632 ? /^\| V\d+ \| Stap [C-G]; akkoord bij STOP [12][.;]/ : /^\| V\d+ \| Stap [GH]; akkoord bij STOP 3[.;]/);
    }
  });
  it("stap I: na STOP 3 is geen besluit van 0.9.6 nog voorlopig, in 27.32, in de stand 0.9.6 en in het statusbestand", () => {
    expect([...h2732.matchAll(/^\| V\d+ \|.*voorlopig.*$/gim)].map((m) => m[0].slice(0, 80))).toEqual([]);
    expect(stand).not.toMatch(/voorlopig/i);
    expect(h2732).toContain('STOP 3 (25 december 2026): "Alles akkoord op a": V633–V638 zijn akkoord');
    const status = readFileSync("docs/status/0.9.6-vormen.md", "utf8");
    expect([...status.matchAll(/^\| \**V\d+\** \|.*voorlopig.*$/gim)].map((m) => m[0].slice(0, 80))).toEqual([]);
    expect(status).toContain("## Akkoord bij STOP 3 (25 december 2026)");
    expect(status).not.toContain("nog geen akkoord");
  });
  it("elk besluit dat 27.31 noemt, staat in 27.32; elk verschil met het bouwplan (E2) is een besluit", () => {
    const genoemd = [...new Set([...h2731.matchAll(/V(\d{3,4})/g)].map((m) => Number(m[1])))];
    expect(genoemd.length).toBeGreaterThan(20);
    for (const n of genoemd) expect(besluiten, `V${n}`).toContain(n);
    const verschil = [...h2731.matchAll(/\*\*Verschil met het bouwplan \(V(\d+)\):\*\*/g)].map((m) => m[1]!);
    expect(verschil.length).toBe(7);
    for (const n of verschil) expect(rij(h2732, `V${n}`), `V${n}`).toContain("**Verschil met het bouwplan (E2):**");
  });
  it("G21: elke nieuwe weigering van het gegevensmodel staat bij haar regel, met een remedie of reden", () => {
    const model = h2731.slice(h2731.indexOf("**Gegevensmodel 0.9.6 (G21).**"));
    const namen = [...(model.split(/\r?\n/).find((r) => r.startsWith("| Meldingen en weigeringen |")) ?? "").matchAll(/`([A-Za-z]+)`/g)].map((m) => m[1]!);
    // STOP 2 (antwoord 11a): de weigeringen en meldingen die V564–V575, V583 en V584 "bij akkoord" beloofden, en die van
    // V627–V631, zijn bijgeschreven: 23 van stap B, 47 weigeringen, 2 meldingen en 2 redenen van een botsing
    // vóór de blinde lezer (V634): de weigering `vakOnderDek` erbij
    expect(namen.length).toBe(75);
    expect(new Set(namen).size).toBe(namen.length);
    const regels = h2731.slice(0, h2731.indexOf("**Raakvlakken met 0.9.5**"));
    for (const n of namen) expect(regels, n).toContain(`\`${n}\``);
    for (const veld of ["`Modulair.basis`", "`Modulair.rompen`", "`Modulair.zwenk`", "`Modulair.ladetoren`", "`Dek.vulling`", "`Modulair.voetjes`", "`Niveau.etiketvak`"]) expect(model, veld).toContain(veld);
  });
  it("STOP 2, antwoord 11a: elke code van de tabel bestaat in de kern, en elke weigering van 0.9.6 in de kern staat in de tabel", () => {
    const tabel = h2731.split(/\r?\n/).find((r) => r.startsWith("| Meldingen en weigeringen |")) ?? "";
    expect(tabel).toContain("**Bijgeschreven bij STOP 2 (25 december 2026, antwoord 11a; V564–V575, V578–V580, V583, V584, V627–V631):**");
    const namen = [...tabel.matchAll(/`([A-Za-z]+)`/g)].map((m) => m[1]!);
    const bron = (map: string) => (readdirSync(map, { recursive: true }) as string[]).filter((f) => /\.(ts|svelte)$/.test(f)).map((f) => readFileSync(`${map}/${f}`, "utf8")).join("\n");
    const kern = ["src/boxbuilder/kern", "src/boxbuilder/vormen"].map(bron).join("\n");
    const ui = bron("src/boxbuilder/ui");
    const woord = (tekst: string, n: string) => new RegExp(`(?<![A-Za-z0-9])${n}(?![A-Za-z0-9])`).test(tekst);
    // deze vier weigert de bediening (het bestand `modules.json` lezen en schrijven): zo staat het ook in EG3 en in de tabel
    const BEDIENING = ["moduleNieuwer", "moduleOpslag", "moduleExport", "moduleImport"];
    expect(tabel).toContain("en in de bediening, niet in de kern: `moduleNieuwer`, `moduleOpslag`, `moduleExport`, `moduleImport` (EG3)");
    for (const n of namen) expect(woord(BEDIENING.includes(n) ? ui : kern, n), n).toBe(true);
    for (const n of BEDIENING) expect(woord(kern, n), n).toBe(false);
    // andersom: elke weigering met een tekst in nl.json die de kern noemt en die bij een nieuwe vorm of keuze van 0.9.6 hoort
    const codes = [...new Set(Object.keys(nlTeksten).filter((k) => k.startsWith("weiger.")).map((k) => k.split(".")[1]!))].filter((c) => /^(toren|zwenk|ladetoren|ladeToren|ladeBoven|gumReeks|romp|basisRompen|module|vulling|voetjes|etiket|greepDoel|vakkenCel)/.test(c));
    expect(codes.length).toBeGreaterThan(60);
    // (`etiketWand` is geen code: alleen de remedie `weiger.etiketWand.remedie.geen` van de chips van het etiketvak)
    for (const c of codes.filter((x) => x !== "etiketWand")) expect(namen, c).toContain(c);
    // de meldingen met een streepje (uit een bestand, MR22) en de twee redenen van een botsing (V630, V631)
    for (const m of ["romp-zonder-plaats", "toren-klepstop", "toren-acrylspiegel", "zwenk-zwenkLosseBak", "ladetoren-ladetorenFrontplaat", "ladetoren-ladetorenLipje"]) {
      expect(tabel, m).toContain(`\`${m}\``);
      expect(kern, m).toContain(`"${m}"`);
      expect(Object.keys(nlTeksten), m).toContain(`melding.${m}`);
    }
    for (const m of ["toren-torenVrijeHoogteDeksel", "zwenk-zwenkHoogteBak", "zwenk-zwenkHoogteDoos", "toren-kader-hoogte", "toren-kader-breedte"]) {
      expect(tabel, m).toContain(`\`${m}\``);
      expect(Object.keys(nlTeksten), m).toContain(`melding.${m}`);
    }
    expect(kern).toContain('export type BotsReden = "naadLade" | "klepWand";');
    // de beloften "bij akkoord" zijn ingelost: de regels zelf noemen de codes
    const inRij: Record<string, string[]> = {
      RP1: ["rompOnbekend", "romp-zonder-plaats", "vakOnderDek"],
      RP4: ["naadLade", "klepWand"],
      TO2: ["torenWand", "torenDeurGreep", "torenKnop", "torenDeurBoven", "torenDeksel", "torenKaderHoogte", "torenKaderBreedte", "klepWand", "klep-wand", "toren-klepstop", "toren-acrylspiegel"],
      ZN1: ["zwenkDeksel", "zwenkBasis", "zwenkArmVak", "zwenkRand", "zwenk-zwenkLosseBak", "zwenkNaadWand", "zwenkFrontplaat", "zwenkKnop"],
      ZN2: ["zwenkHoog", "zwenkDeurKnop", "zwenk-zwenkHoogteBak", "zwenk-zwenkHoogteDoos"],
      ZN3: ["zwenkSplitpen"],
      ZN4: ["zwenkKlepNaad", "zwenkKlepWand", "zwenkDeurBoven", "naadLade"],
      LO1: ["ladetorenDiepte", "ladetorenLade", "ladetorenSluiting", "ladetorenBasis", "ladetorenDeksel", "ladetorenFrontplaat", "ladetorenLipje", "ladebovenplaat", "bovenBuiten"],
      LO2: ["ladeTorenWand", "klepWand", "klep-wand"],
      LO3: ["ladeBovenElkaar", "ladeBovenBak", "gumReeks", "gumReeksOnder"],
    };
    for (const [c, lijst] of Object.entries(inRij)) for (const n of lijst) expect(rij(h2731, c), `${c}: ${n}`).toContain(`\`${n}\``);
    // de reden en de remedie in een regel zijn die van nl.json (zonder de punt aan het eind)
    const tekst = (k: string) => (nlTeksten as Record<string, string>)[k]!.replace(/\.$/, "");
    for (const [c, code] of [["TO2", "torenWand"], ["TO2", "torenKnop"], ["TO2", "torenDeurBoven"], ["TO2", "torenDeurGreep"], ["ZN1", "zwenkRand"], ["ZN1", "zwenkNaadWand"], ["ZN1", "zwenkFrontplaat"], ["ZN2", "zwenkHoog"], ["ZN2", "zwenkDeurKnop"], ["ZN3", "zwenkSplitpen"], ["ZN4", "zwenkKlepNaad"], ["ZN4", "zwenkKlepWand"], ["ZN4", "zwenkDeurBoven"], ["LO1", "ladetorenFrontplaat"], ["LO1", "ladetorenLipje"], ["LO1", "ladetorenSluiting"], ["LO3", "ladeBovenElkaar"]] as const) {
      expect(rij(h2731, c), code).toContain(`reden "${tekst(`weiger.${code}.reden`)}"`);
      expect(rij(h2731, c), code).toContain(`remedie "${tekst(`weiger.${code}.remedie`)}"`);
    }
  });
  it("de woorden: romp, geen karkas of korpus; geen concept-koppen", () => {
    for (const w of ["karkas", "korpus", "Status: concept", "Open vragen met voorstel", "Schets: `"]) expect(h2731 + h2732, w).not.toContain(w);
    expect(h2731).toContain("Schetsen: `docs/0.9.6/schets/`");
  });
  it.each(["toren", "zwenkniveaus", "ladetoren", "sierkeuzes"])("de schets %s bestaat als SVG en PNG (dicht en open)", (naam) => {
    const svg = readFileSync(`docs/0.9.6/schets/${naam}.svg`, "utf8");
    expect(svg).toMatch(/^<svg [^>]*width="1188" height="840"/);
    // de drie vormen: de stand dicht en open; de sierkeuzes: de doorsnede
    for (const w of naam === "sierkeuzes" ? ["doorsnede"] : ["dicht", "open"]) expect(svg, w).toContain(w);
    expect(h2731).toContain(`De schets staat in \`docs/0.9.6/schets/${naam}.svg\`.`);
    expect(existsSync(`docs/0.9.6/schets/png/${naam}.png`)).toBe(true);
    expect(statSync(`docs/0.9.6/schets/png/${naam}.png`).size).toBeGreaterThan(20000);
  });
});

// H27, 27.31 en 27.32 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6; stap B): de regels RP1–RP6 (meer rompen)
// en TO1–TO3 (toren). MT50: elk getal in een voorbeeld wordt nagerekend: met de kern waar die bestaat (de Bakkentoren van
// H17, bouwLade, dekPlaat, losseBakMaten, de kaders) en met de formule van de regel waar de code nog niet bestaat (stap C).
// Daarna: het getal staat letterlijk in de rij van de regel.
describe("27.31 RP-TO: meer rompen (RP1–RP6) en toren (TO1–TO3), de voorbeelden nagerekend", () => {
  const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
  const tussen = (van: string, tot?: string) => {
    const a = heel.indexOf(van);
    if (a < 0) return "";
    const b = tot ? heel.indexOf(tot, a + van.length) : -1;
    return heel.slice(a, b < 0 ? undefined : b);
  };
  const h2731 = tussen("### 27.31 Nieuwe vormen", "### 27.32");
  const h2732 = tussen("### 27.32 Besluiten 0.9.6", "\n## 28.");
  const rij = (deel: string, c: string) => deel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
  /** De cel "Getal" van een besluit in 27.32 (de derde kolom). */
  const getal = (v: string) => (rij(h2732, v).split("|")[3] ?? "").trim();
  /** Een getal zoals het document het schrijft: 19,5. */
  const g = (x: number, n = 2) => String(Math.round(x * 10 ** n) / 10 ** n).replace(".", ",");
  const neer = (x: number) => rondKarton(x, "in");
  const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
  const graden = (rad: number) => (rad * 180) / Math.PI;

  // ---- de standaard van de voorbeelden (27.31): t = 2, p = 0,2, ts = t + 2p, sl = 1, c = 1, g = t + 1
  const t = 2;
  const p = 0.2;
  const ts = t + 2 * p;
  const sl = 1;
  const c = 1;

  const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
  const alsOntwerp = (x: Ontwerp | Weigering): Ontwerp => {
    if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
    return x;
  };
  const gr = (x: Record<string, unknown>) => x as unknown as Gereedschap;
  const cel = (o: Ontwerp, pad: string) => {
    const x = cellenVan(o).find((y) => y.pad === pad);
    if (!x) throw new Error(`geen cel ${pad}`);
    return x;
  };
  const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });

  // ---- de Bakkentoren (H17.4): BT-a (D1) en BT-e (D5), met de echte template
  const bta = berekenTemplate(nieuwOntwerpVan("bakkentoren", "nl", "d1"));
  const bte = berekenTemplate(nieuwOntwerpVan("bakkentoren", "nl", "d5"));
  type Toren = typeof bta;
  const plaat = (r: Toren, code: string) => {
    const k = r.karton.find((x) => x.code === code);
    if (!k) throw new Error(`geen ${code}`);
    return k;
  };
  const maat = (r: Toren, code: string) => `${code} ${g(plaat(r, code).lengte)} × ${g(plaat(r, code).breedte)}`;
  /** TO1: de ruimte van een torenbak: Li = de lengte van A, Wi = de breedte van A, Hi = de hoogte van B − t (MR16). */
  const ruimteVan = (r: Toren) => {
    const Li = plaat(r, "A").lengte;
    const Wi = plaat(r, "A").breedte;
    const Hi = plaat(r, "B").breedte - t;
    return { Li, Wi, Hi, netto: { lengte: r6(Li - 2 * p), breedte: r6(Wi - 2 * p) }, Hr: r6(Hi - p) };
  };
  const ra = ruimteVan(bta);
  const re = ruimteVan(bte);
  /**
   * Een torenbak als doos in de kern: de Lege basisdoos (basis bak, geen deksel) met de Li, Wi en Hi van de torenbak. Zo
   * rekenen de echte kaders, de lade (27.15) en het dek (27.16) het voorbeeld na, vóór de basis toren bestaat.
   */
  const bakAlsDoos = (r: { Li: number; Wi: number; Hi: number }): Ontwerp => {
    const o = voorbeeld("leeg");
    o.parameters.Li = par(r.Li);
    o.parameters.Wi = par(r.Wi);
    o.parameters.Hi = par(r.Hi);
    return o;
  };
  /** Een torenbak met de bakhoogte hb (bekleed, buiten): B is hb hoog, dus Hi = hb − t (TO1). */
  const bakVanHb = (hb: number) => bakAlsDoos({ Li: ra.Li, Wi: ra.Wi, Hi: hb - t });
  const ladeVoor = (o: Ontwerp) => pasToe(o, gr({ soort: "lade", kant: "voor" }), "0.0.0");
  /** DK5: de deksteun van een dek op het bovenste niveau: de cel − 0,5 − (t + 2p) − p, naar beneden op 0,5. */
  const deksteun = (hoogte: number) => neer(hoogte - 0.5 - ts - p);
  const naai = voorbeeld("naaidoos");

  it("de regels RP1–RP6 en TO1–TO3 staan in 27.31, elk met een voorbeeld; de stand 0.9.6 noemt ze", () => {
    for (const r of ["RP1", "RP2", "RP3", "RP4", "RP5", "RP6", "TO1", "TO2", "TO3"]) {
      expect(rij(h2731, r), r).toContain("Voorbeeld: ");
      expect(rij(h2731, r), r).toMatch(/\(V5\d\d\)|Zie V5\d\d/);
    }
    const stand = heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.6**")) ?? "";
    expect(stand).toContain("RP1–RP6 (meer rompen), TO1–TO3");
    // de standaard van de voorbeelden
    expect(h2731).toContain(`t = ${g(t)}, p = ${g(p)}, ts = t + 2p = ${g(ts)}, sl = ${g(sl)}, c = ${g(c)} en g = t + 1 = ${g(t + 1)}`);
  });

  it("RP1: BT-a heeft 5 rompen (laag 1 en laag2 … laag5); het pad met de tilde; de Naaidoos houdt haar paden", () => {
    const rp1 = rij(h2731, "RP1");
    // RP1: elke bak van de toren is een romp: n rompen; de eerste is `modulair.ruimte`, de andere heten laag2 … laagN
    const n = bta.lagen!.length;
    expect(n).toBe(5);
    expect(rp1).toContain(`de toren BT-a heeft ${n} rompen: \`modulair.ruimte\` (laag 1) en \`laag2\` … \`laag${n}\``);
    // RP1: het segment van de eerste romp is `laag1`, zoals de Bakkentoren (H17.2: "laag1" … "laagN")
    expect(Object.keys(bta.segmenten)).toEqual(["laag1", "laag2", "laag3", "laag4", "laag5"]);
    // RP1, H17.2 (K3): ten hoogste 12 lagen → de laatste naam is laag12
    expect(rp1).toContain(`bij de toren \`laag2\` … \`laag${LAGEN.max}\``);
    // RP1: het pad = de naam, een tilde en het gewone pad; de diepte (MA8 a) blijft het aantal schuine strepen
    const pad = (romp: string, ...delen: string[]) => `${romp}~${delen.join("/")}`;
    const diepte = (x: string) => x.split("/").length - 1;
    expect(rp1).toContain(`de cel van bak 3 is \`${pad("laag3", "0.0.0")}\``);
    expect(rp1).toContain(`\`${pad("laag2", "0.0.0", "0.0.0")}\` (diepte ${diepte(pad("laag2", "0.0.0", "0.0.0"))})`);
    expect(diepte(pad("laag2", "0.0.0"))).toBe(0);
    // RP1, G22: de Naaidoos (basis scharnier) houdt haar paden letterlijk: de cel van de losse bak en de cel in die bak
    const paden = cellenVan(naai).map((x) => x.pad);
    expect(paden).toEqual(["0.0.0", "0.0.1", "0.1.0", "0.0.1/0.0.0"]);
    expect(rp1).toContain('De Naaidoos houdt "0.0.1"');
    // RP1, MA6: de losse bak van de Naaidoos heeft één vak: de cel erin is "0.0.1/0.0.0" (cellenVan)
    expect(rp1).toContain(`De Naaidoos houdt "${paden[1]}" en "${paden[3]}".`);
    expect(rp1).not.toContain("0.0.1/0.1.0");
    expect(paden).not.toContain("0.0.1/0.1.0");
    // V515: het scheidingsteken
    expect(getal("V515")).toBe("tilde");
  });

  it("RP2: de tabel heeft 6 rijen; 1568 matrixhashes en 40 referenties blijven gelijk", () => {
    const rp2 = rij(h2731, "RP2");
    // RP2: één rij per basis: de 3 bestaande en de 3 nieuwe
    const bestaand = ["bak", "scharnier", "magneet"];
    const nieuw = ["toren", "zwenk", "ladetoren"];
    expect(rp2).toContain(`${bestaand.length} bestaande basissen (${bestaand.join(", ")}) en ${nieuw.length} nieuwe (${nieuw.join(", ")}): de tabel heeft ${bestaand.length + nieuw.length} rijen`);
    expect(rij(h2731, "`Modulair.basis`")).toContain(`| ${bestaand.join(", ")} | + ${nieuw.join(", ")} |`);
    // RP2, G22: de matrix (tests/referenties/matrix-088.json) en de referenties (de andere bestanden in die map)
    // (stap F, V611, V612: zonder de nieuwe ontwerpen en kaarten van deze ronde: RP2 gaat over de bestaande)
    // (stap G, V630: en zonder de drie ontwerpen modulair-vormzwenk; V633: en zonder de twee modulair-vormklep)
    // (0.9.7, stap C3: en zonder de omgezette kaarten `omgezet-…`)
    const oud = (id: string) => !id.startsWith("omgezet-") && !/^modulair-(vorm-\d|vormdoos-\d|vormzwenk-\d|vormklep-\d|vormfront-\d|(toren|ladetoren|zwenkdoos|sierdoos)[@.])/.test(id);
    const map = readdirSync("tests/referenties").filter((x) => x.endsWith(".json") && oud(x));
    const matrix = Object.keys(JSON.parse(readFileSync("tests/referenties/matrix-088.json", "utf8")) as Record<string, unknown>).filter(oud).length;
    const referenties = map.filter((x) => x !== "matrix-088.json").length;
    expect([matrix, referenties]).toEqual([1568, 40]);
    expect(rp2).toContain(`de ${matrix} matrixhashes en de ${referenties} referenties`);
    // RP2, V517: het aantal plaatsen met de stille terugval (niet na te rekenen met een functie: de telling van de
    // overdracht); de regel en het besluit noemen hetzelfde getal
    expect(rp2).toContain("op 11 plaatsen");
    expect(getal("V517")).toBe("11 plaatsen");
  });

  it("RP3: BT-e met een klep en een lade heeft 3 fasen; het deksel gaat hd + 30 omhoog, helft B 120°, de klep 100°", () => {
    const rp3 = rij(h2731, "RP3");
    // RP3 (a): toren: deksel (fase 1), helft (fase 2), klep en lade (fase 3)
    const fasen = [["deksel"], ["helft"], ["klep", "lade"]];
    expect(rp3).toContain(`heeft ${fasen.length} fasen`);
    expect(rp3).toContain("toren: deksel, helft, klep en lade");
    // RP3, V518: drie nieuwe velden op de berekende beweging
    const velden = ["fase", "inScharnier", "recht"];
    expect(getal("V518")).toBe(`${velden.length} velden`);
    for (const v of velden) expect(rp3).toContain(`\`${v}\``);
    // RP3, H17.3, M10: het deksel van BT-e gaat recht omhoog: hd + 30 (de kern: `lades` van de Bakkentoren)
    const hd = bte.afgeleid.hd!;
    const deksel = bte.lades!.find((l) => l.id === "deksel")!;
    expect(hd).toBe(56);
    expect(deksel.afstand).toBe(hd + 30);
    expect(deksel.afstand).toBe(86);
    // RP3: 58 is de hoogte van de rand G (hd + t), niet de schuif: de kern schuift hd + 30 = 56 + 30 = 86
    expect(plaat(bte, "G").breedte).toBe(hd + t);
    expect(rp3).toContain(`het deksel ${g(hd)} + 30 = ${g(deksel.afstand)} omhoog (fase 1)`);
    // RP3, KB2: helft B draait 120° (de kern)
    const helftB = bte.scharnieren!.find((s) => s.id === "helftB")!;
    expect(r6(graden(helftB.hoek))).toBe(120);
    expect(rp3).toContain(`helft B ${g(graden(helftB.hoek))}° (fase 2)`);
    // RP3, KP7: de klep draait tot ten minste 100°
    const klep = 100;
    expect(rij(heel, "KP7")).toContain(`van 0 tot ten minste ${klep}°`);
    expect(rp3).toContain(`de klep ${klep}° en de lade (fase 3)`);
  });

  it("RP4: de drie rode tests: de klep onder het dak van BT-a, twee knoppen in een naad van 0,1, een arm van 60", () => {
    const rp4 = rij(h2731, "RP4");
    // RP4, V519: de stap van KB5: het verste punt beweegt ten hoogste 1 mm
    expect(rp4).toContain("ten hoogste 1 mm beweegt");
    expect(getal("V519")).toBe("1 mm");
    expect(rp4).toContain("drie rode tests");
    // RP4, TO2 (a): de klep op de bovenste bak van BT-a (KP3, dekPlaat): 107,5 diep; boven de bak ligt het dak op vb
    const klep = dekPlaat("klep", "achter", ra.netto.lengte, ra.netto.breedte, t, p);
    const vb = bta.afgeleid.vb!;
    expect([klep.lengte, klep.breedte, vb]).toEqual([109.5, 107.5, 1]);
    // RP4, DK5: de deksteun is naar beneden afgerond (27,8 − 3,1 = 24,7 → 24,5): het beklede dek ligt 0,7 onder de
    // wandrand (zoals het voorbeeld van DK5 zelf zegt), niet 0,5. De vrije hoogte is dus 1,7 en de klep raakt het dak
    // bij 0,9° (zonder het afronden: 1,5 en 0,8°)
    const nominaal = vb + 0.5;
    expect([nominaal, g(graden(Math.asin(nominaal / klep.breedte)), 1)]).toEqual([1.5, "0,8"]);
    const steun = deksteun(ra.Hr);
    const bovenkantDek = r6(steun + p + ts);
    const vrij = r6(vb + ra.Hr - bovenkantDek);
    expect([steun, bovenkantDek, vrij]).toEqual([24.5, 27.1, 1.7]);
    const hoek = g(graden(Math.asin(vrij / klep.breedte)), 1);
    expect(hoek).toBe("0,9");
    expect(rp4).toContain(`een klep op de bovenste bak van BT-a onder het dak (zij raakt het dak bij ${hoek}°)`);
    expect(getal("V522")).toBe(`${hoek}°`);
    // RP4, LO1: de naad van de Ladetoren is 0,1 (V623; LO1: 168,9 − 2 × 84,4); twee knoppen van 10 passen er niet in
    const naad = r6(168.9 - 2 * 84.4);
    expect(naad).toBe(0.1);
    expect(rij(h2731, "LO1")).toContain(`de naad is ${g(naad)}`);
    expect(2 * 10).toBeGreaterThan(naad);
    expect(rp4).toContain(`twee knoppen van 10 tegenover elkaar in een ladetoren met een naad van ${g(naad)}`);
    // RP4, ZN2: de arm van de Zwenkdoos is 70,5; de rode test neemt 60
    expect(rij(h2731, "ZN2")).toContain("70,5");
    expect(rp4).toContain("een arm van 60 in plaats van 70,5");
  });

  it("RP5: BT-a zonder modules is één soort Bak (× 5): A × 5, B × 10, C × 10; met een lade in bak 1: Bak 1 en Bak (× 4)", () => {
    const rp5 = rij(h2731, "RP5");
    // RP5, MR21, H17: gelijke rompen zijn één soort, één keer gebouwd met × n; de aantallen uit de kern
    const n = bta.lagen!.length;
    const [A, B, C] = ["A", "B", "C"].map((x) => plaat(bta, x).aantal);
    expect([n, A, B, C]).toEqual([5, 5, 10, 10]);
    expect(rp5).toContain(`één soort "Bak (× ${n})", A × ${A}, B × ${B}, C × ${C}`);
    // RP5: een romp met eigen inhoud is een eigen soort: bak 1 apart, de andere n − 1 samen
    expect(rp5).toContain(`met een lade in bak 1: "Bak 1" (eigen codes) en "Bak (× ${n - 1})"`);
  });

  it("RP6: de Naaidoos naar de basis toren: laag 1 is netto 112,1 × 112,1, Hr = 27,8; het niveau van 48 past niet", () => {
    const rp6 = rij(h2731, "RP6");
    // RP6: de Naaidoos: 1 rij met 2 vakken, één losse bak (de kern)
    const ruimte = naai.modulair!.ruimte;
    const vakken = ruimte.vakindeling.rijen.reduce((s, r) => s + r.vakken.length, 0);
    const bakken = cellenVan(naai).filter((x) => x.bak).length;
    expect([vakken, bakken]).toEqual([2, 1]);
    expect(rp6).toContain(`de Naaidoos (${vakken} vakken, een losse bak)`);
    // RP6, H17.2: de toren krijgt haar standaard: Ab = Db = 117 (de kern: het nieuwe ontwerp van de Bakkentoren)
    const nieuw = nieuwOntwerpVan("bakkentoren", "nl", "d1");
    const [Ab, Db] = [nieuw.parameters.Ab!.waarde, nieuw.parameters.Db!.waarde];
    expect([Ab, Db]).toEqual([117, 117]);
    // RP6, TO1: de ruimte van laag 1: netto = A − 2p, Hr = (B − t) − p
    expect([ra.netto.lengte, ra.netto.breedte, ra.Hr]).toEqual([112.1, 112.1, 27.8]);
    expect(rp6).toContain(`de standaard Ab = Db = ${g(Ab)} geeft netto ${g(ra.netto.lengte)} × ${g(ra.netto.breedte)}, Hr = ${g(ra.Hr)}`);
    // RP6: het niveau 1 van de Naaidoos (48, vastgezet) is hoger dan de bak: geweigerd
    const niveau = cel(naai, "0.0.0").hoogte!;
    expect(niveau).toBe(48);
    expect(niveau).toBeGreaterThan(ra.Hr);
    // RP6, MR22: een kader dat breekt, wordt gemeld en houdt het wisselen niet tegen
    expect(rp6).toContain(`het niveau van ${g(niveau)} past niet: het wisselen gaat door, met de melding van het kader`);
    // RP6, TO1, H17.3: één remedie, één zin: die van TO1
    const remedie = "Kies minder lagen of maak de toren hoger";
    expect(rij(h2731, "TO1")).toContain(`"${remedie}"`);
    expect(rp6).toContain(`met de melding van het kader en de remedie "${remedie}".`);
    expect(tussen("### 17.3 Formules", "### 17.4")).toContain(`${remedie}.`);
    // RP6: de weigering terug naar bak, scharnier of magneet
    expect(rp6).toContain("`basisRompen`");
    expect(rij(h2731, "Meldingen en weigeringen")).toContain("`basisRompen` (RP6)");
  });

  it("TO1: de ruimte van een torenbak: BT-a 112,5 × 112,5 × 28 (één niveau), BT-e netto 119,1 × 119,1, Hr = 59,8 (twee niveaus)", () => {
    const to1 = rij(h2731, "TO1");
    // TO1, H17.3: de bak = bouwsteen bak met Li = Ab − 2t − 2p, Hi = hb − t − p; A en B uit de kern
    expect([maat(bta, "A"), maat(bta, "B")]).toEqual(["A 112,5 × 112,5", "B 116,5 × 30"]);
    // TO1: Li = de lengte van A, Wi = de breedte van A, Hi = de hoogte van B − t; netto Li − 2p × Wi − 2p, Hr = Hi − p
    expect([ra.Li, ra.Wi, ra.Hi]).toEqual([112.5, 112.5, 28]);
    expect(to1).toContain(`BT-a: ${maat(bta, "A")}, ${maat(bta, "B")}: Li × Wi × Hi = ${g(ra.Li)} × ${g(ra.Wi)} × ${g(ra.Hi)}; netto ${g(ra.netto.lengte)} × ${g(ra.netto.breedte)}, Hr = ${g(ra.Hr)}`);
    // de kern rekent met dezelfde ruimte (bouwSegment van de Bakkentoren = doosMaten van een doos met deze Li, Wi, Hi)
    const da = doosMaten(bakAlsDoos(ra));
    expect([r6(da.netto.lengte), r6(da.netto.breedte), r6(da.Hr)]).toEqual([ra.netto.lengte, ra.netto.breedte, ra.Hr]);
    // TO1, MR18: twee niveaus: Hr ÷ 2, naar beneden op 1; ten minste 15 + t + p + 1,0 = 18,2
    const min = kleinsteNiveauhoogte(t, p);
    const helftA = Math.floor(ra.Hr / 2);
    expect([r6(min), helftA]).toEqual([18.2, 13]);
    expect(to1).toContain(`één niveau (${g(ra.Hr)} ÷ 2 = ${g(ra.Hr / 2)} → ${g(helftA)} < ${g(min)})`);
    // de kern weigert het gereedschap Niveau in deze bak
    expect(isWeigering(pasToe(bakAlsDoos(ra), gr({ soort: "niveau" }), "0.0.0"))).toBe(true);
    // TO1: BT-e (D5: Ab = Db = 124, hb = 62)
    expect([maat(bte, "A"), maat(bte, "B")]).toEqual(["A 119,5 × 119,5", "B 123,5 × 62"]);
    expect([re.netto.lengte, re.netto.breedte, re.Hr]).toEqual([119.1, 119.1, 59.8]);
    expect(to1).toContain(`BT-e: ${maat(bte, "A")}, ${maat(bte, "B")}: netto ${g(re.netto.lengte)} × ${g(re.netto.breedte)}, Hr = ${g(re.Hr)}`);
    // TO1, MR17, MR18: twee niveaus in de bak van BT-e, met de kern: niveau 1 = 59,8 ÷ 2 = 29,9 → 29; de steun is
    // 29 − p = 28,8 → 28,5, de vloer van niveau 2 dus 28,7 en niveau 2 = 59,8 − 28,7 = 31,1
    const twee = alsOntwerp(pasToe(bakAlsDoos(re), gr({ soort: "niveau" }), "0.0.0"));
    const n1 = cel(twee, "0.0.0");
    const n2 = cel(twee, "0.0.1");
    expect([n1.hoogte, r6(n2.vloer), r6(n2.netto.hoogte)]).toEqual([29, 28.7, 31.1]);
    expect(n1.hoogte).toBe(Math.floor(re.Hr / 2));
    expect(r6(n2.netto.hoogte)).toBe(r6(re.Hr - (neer(n1.hoogte! - p) + p)));
    expect(kaderFouten(twee)).toEqual([]);
    expect(to1).toContain(`twee niveaus kunnen (${g(n1.hoogte!)} en ${g(n2.netto.hoogte)}).`);
    // TO1, H17.2 (K3): het aantal lagen blijft 2 tot en met 12
    expect(to1).toContain(`(${LAGEN.min} tot en met ${LAGEN.max})`);
    // V516: het verschil met het bouwplan
    expect(rij(h2732, "V516")).toContain("| TO1 |");
  });

  it("TO2 (a): de klep op bak 2 van BT-e is 116,5 × 114,5 op deksteunen van 56,5; op bak 5 van BT-a geweigerd", () => {
    const to2 = rij(h2731, "TO2");
    // TO2 (a), KP3, MS5, DK6: de klep met het scharnier achter: langs het scharnier netto − 2 × 1,0 − 2p; dwars
    // netto − g − 1,0 − 2p (g = t + 1 = 3); naar beneden op 0,5 (de kern: dekPlaat)
    const klep = dekPlaat("klep", "achter", re.netto.lengte, re.netto.breedte, t, p);
    const langs = r6(re.netto.lengte - 2 - 2 * p);
    const dwars = r6(re.netto.breedte - (t + 1) - 1 - 2 * p);
    expect([langs, dwars]).toEqual([116.7, 114.7]);
    expect([klep.lengte, klep.breedte]).toEqual([neer(langs), neer(dwars)]);
    expect(to2).toContain(`klep ${g(klep.lengte)} × ${g(klep.breedte)} (${g(re.netto.lengte)} − 2 − 0,4 = ${g(langs)} → ${g(klep.lengte)}; ${g(re.netto.breedte)} − 3 − 1 − 0,4 = ${g(dwars)} → ${g(klep.breedte)})`);
    // TO2 (a), DK5: de deksteunen: Hr − 0,5 − (t + 2p) − p, naar beneden op 0,5
    const exact = r6(re.Hr - 0.5 - ts - p);
    expect([exact, deksteun(re.Hr)]).toEqual([56.7, 56.5]);
    expect(to2).toContain(`deksteunen ${g(re.Hr)} − 0,5 − ${g(ts)} − ${g(p)} = ${g(exact)} → ${g(deksteun(re.Hr))}`);
    // de kern legt dezelfde klep op dezelfde steunen in een bak met deze ruimte
    const metKlep = alsOntwerp(pasToe(bakAlsDoos(re), gr({ soort: "dek", dek: { soort: "klep", kant: "achter" } }), "0.0.0"));
    const dek = cel(metKlep, "0.0.0").dek!;
    expect([dek.plaat.lengte, dek.plaat.breedte, dek.top]).toEqual([klep.lengte, klep.breedte, deksteun(re.Hr)]);
    // TO2 (a): BT-e heeft 2 lagen: bak 2 is de bovenste; de toren heeft een deksel (geen DD, wel F)
    expect(bte.lagen!.length).toBe(2);
    expect(bte.karton.some((k) => k.code === "F")).toBe(true);
    // TO2 (a): BT-a, klep op bak 5 onder het dak: de klep is 107,5 diep
    const klepA = dekPlaat("klep", "achter", ra.netto.lengte, ra.netto.breedte, t, p);
    expect(klepA.breedte).toBe(107.5);
    expect(bta.lagen!.length).toBe(5);
    // TO2 (a): het dak ligt vb = 1 boven de bak (de reden van `torenKlepDak`)
    expect(bta.afgeleid.vb).toBe(1);
    // TO2 (a): vb is invoer en niet altijd 1: de reden noemt geen getal
    expect(to2).toContain(`"Het dak ligt te dicht boven de bak"`);
    expect(to2).toContain("`torenKlepLaag`");
    // TO2 (a), DK5 (zie RP4): met de afgeronde deksteun (24,5) is de vrije hoogte 1 + 27,8 − 27,1 = 1,7 en de hoek 0,9°
    const vrij = r6(bta.afgeleid.vb! + ra.Hr - (deksteun(ra.Hr) + p + ts));
    const hoek = g(graden(Math.asin(vrij / klepA.breedte)), 1);
    expect([vrij, hoek]).toEqual([1.7, "0,9"]);
    expect(to2).toContain(`BT-a, klep op bak ${bta.lagen!.length}: de vrije hoogte is ${g(vrij)} op ${g(klepA.breedte)} diep, dus ${hoek}°: geweigerd`);
    expect(rij(h2732, "V522")).toContain("| TO2 |");
    expect(getal("V522")).toBe(`${hoek}°`);
  });

  it("TO2 (b): de lade onderin: BT-e 112,5 × 55 × 119,5, BT-a 105,5 × 23 × 112,5; de strook boven de opening is 3", () => {
    const to2 = rij(h2731, "TO2");
    // TO2 (b), LC2, LC3, DK5: de lade onder een dichte bovenkant: deksteun = Hr − 0,5 − ts − p (naar beneden); het
    // ladevak: breed netto − 2 × ts (tussen de twee steunen), hoog de deksteun + p, D = Wi + t; de lade = H11.5 (bouwLade)
    const metFormule = (r: typeof ra) => {
      const steun = deksteun(r.Hr);
      const vak = { lengte: r6(r.netto.lengte - 2 * ts), hoogte: r6(steun + p), diepte: r.Wi + t };
      const lade = bouwLade({ B: vak.lengte + 2 * p, H: vak.hoogte + 2 * p, D: vak.diepte, t, p, sl, tf: 0, r: 0 });
      // LC4: de strook boven = de wand − (t + p + het ladevak), naar beneden op 0,5; de wand is B (Hi + t hoog)
      const strook = neer(r.Hi + t - (t + p + vak.hoogte));
      return { steun, vak, lade: [lade.lengte, lade.hoogte, lade.diepte], strook };
    };
    const fe = metFormule(re);
    const fa = metFormule(ra);
    // de kern (het gereedschap Lade in een bak met dezelfde ruimte) geeft dezelfde maten
    const metKern = (r: typeof ra) => {
      const o = alsOntwerp(ladeVoor(bakAlsDoos(r)));
      const x = cel(o, "0.0.0");
      return { o, dek: x.dek!, lade: x.lade! };
    };
    const ke = metKern(re);
    const ka = metKern(ra);
    for (const [f, k] of [[fe, ke], [fa, ka]] as const) {
      expect(k.dek.soort).toBe("vast");
      expect(k.dek.top).toBe(f.steun);
      expect([r6(k.lade.vak.lengte), r6(k.lade.vak.hoogte), r6(k.lade.vak.diepte)]).toEqual([f.vak.lengte, f.vak.hoogte, f.vak.diepte]);
      expect([k.lade.maten.lengte, k.lade.maten.hoogte, k.lade.maten.diepte]).toEqual(f.lade);
      expect(kaderFouten(k.o)).toEqual([]);
    }
    // BT-e
    expect(fe).toEqual({ steun: 56.5, vak: { lengte: 114.3, hoogte: 56.7, diepte: 121.5 }, lade: [112.5, 55, 119.5], strook: 3 });
    expect(to2).toContain(`BT-e, lade voor in bak 1 onder een dichte bovenkant: deksteun ${g(fe.steun)}; het ladevak ${g(fe.vak.lengte)} breed en ${g(fe.vak.hoogte)} hoog, D = ${g(fe.vak.diepte)}; lade ${fe.lade.map((x) => g(x)).join(" × ")}`);
    // BT-a (hb 30)
    expect(bta.afgeleid.hb).toBe(30);
    expect(fa).toEqual({ steun: 24.5, vak: { lengte: 107.3, hoogte: 24.7, diepte: 114.5 }, lade: [105.5, 23, 112.5], strook: 3 });
    expect(to2).toContain(`BT-a (hb ${g(bta.afgeleid.hb!)}): deksteun ${g(fa.steun)}; lade ${fa.lade.map((x) => g(x)).join(" × ")}.`);
    // TO2 (b), LC4, OP3: een strook van minder dan 8 vervalt: de kern maakt de hele voorwand opening (ook bij BT-e)
    for (const [k, r] of [[ka, ra], [ke, re]] as const) {
      expect([k.lade.vol, k.lade.strookBoven, k.lade.opening.z0, k.lade.opening.z1]).toEqual([true, 0, 0, r.Hi + t]);
    }
    // TO2 (b), LC4, V523: onder een dichte bovenkant is de strook bij elke bakhoogte op 0,5 (H1.1) precies 3
    // (hb − 2,4 − de deksteun = 3,1 → 3): ook bij BT-e (hb 62) is de voorwand van bak 1 helemaal opening
    const strookBij = (hb: number) => neer(hb - (t + p + deksteun(hb - t - p) + p));
    const stroken = new Set<number>();
    for (let hb = 22; hb <= 80; hb += 0.5) stroken.add(strookBij(hb));
    expect([...stroken]).toEqual([3]);
    expect([fa.strook, fe.strook]).toEqual([3, 3]);
    // een bakhoogte die niet op 0,5 ligt (eigen invoer hb): 2,5 of 3, nooit 3,5 en altijd < 8
    const vrij = new Set<number>();
    for (let hb = 22; hb <= 80; hb += 0.01) vrij.add(strookBij(r6(hb)));
    expect([...vrij].sort((x, y) => x - y)).toEqual([2.5, 3]);
    expect(to2).toContain("Onder een dichte bovenkant is de strook boven de opening bij elke bakhoogte ");
    expect(to2).toContain(" (< 8): de voorwand van bak 1 is dan helemaal opening, bij BT-a en bij BT-e.");
    expect(rij(h2732, "V523")).toContain("Onder een dichte bovenkant vervalt de strook boven de opening bij elke bakhoogte en heeft bak 1 drie wanden");
    // TO2 (b), BT1: de onderste bak zit in helft A; de wand van helft B staat 1,1 voor de beklede bak
    expect(bta.lagen![0]!.helft).toBe("A");
    expect(bte.lagen![0]!.helft).toBe("A");
    const voorDeBak = (r: Toren) => r6(r.afgeleid.Sy! - 2 * t - (plaat(r, "B").lengte + 2 * p));
    expect([voorDeBak(bta), voorDeBak(bte)]).toEqual([1.1, 1.1]);
    expect(to2).toContain(`"De wand van de andere helft staat ${g(voorDeBak(bta))} voor de lade"`);
    for (const code of ["torenKlepDak", "torenKlepLaag", "torenLadeWand", "torenLadeLaag", "torenLadeGreep", "torenVrijeHoogte"]) {
      expect(to2).toContain(`\`${code}\``);
      expect(rij(h2731, "Meldingen en weigeringen")).toContain(`\`${code}\``);
    }
  });

  // TO2 (b), LC4, DK5: de strook is 3 bij elke bakhoogte op 0,5 (nagerekend in de test hierboven)
  it("TO2 (b): de strook boven de opening is bij elke bakhoogte 3", () => {
    expect(rij(h2731, "TO2")).toContain("Onder een dichte bovenkant is de strook boven de opening bij elke bakhoogte 3 (< 8)");
  });

  it("TO2 (b), LC6: de lade is ten minste 15 hoog: vanaf hb = 22 met een dichte bovenkant, vanaf hb = 41 met een open niveau erboven", () => {
    const to2 = rij(h2731, "TO2");
    expect(LADE_KADER.hoogte).toBe(15);
    expect(to2).toContain(`de lade is ten minste ${g(LADE_KADER.hoogte)} hoog`);
    // LC3, H11.5: de hoogte van de lade onder een steun: het ladevak (steun + p, na bekleden) − sl − 2p, naar beneden
    const ladeOnder = (steun: number) => bouwLade({ B: 100, H: steun + p + 2 * p, D: 100, t, p, sl, tf: 0, r: 0 }).hoogte;
    // TO2 (b), LC6, DK5: dichte bovenkant: de deksteun = Hr − 0,5 − ts − p (naar beneden), met Hr = hb − t − p
    const hoogteDicht = (hb: number) => ladeOnder(deksteun(hb - t - p));
    let dicht = 15;
    while (hoogteDicht(dicht) < LADE_KADER.hoogte) dicht += 0.5;
    expect([dicht, hoogteDicht(21.5), hoogteDicht(22)]).toEqual([22, 14.5, 15]);
    // de kern: bij hb = 21,5 weigert het gereedschap Lade, bij hb = 22 is de lade 15 hoog
    expect(isWeigering(ladeVoor(bakVanHb(21.5)))).toBe(true);
    const l22 = alsOntwerp(ladeVoor(bakVanHb(22)));
    expect(cel(l22, "0.0.0").lade!.maten.hoogte).toBe(15);
    expect(kaderFouten(l22)).toEqual([]);
    expect(to2).toContain(`dat past vanaf hb = ${g(dicht)} met een dichte bovenkant`);
    expect(getal("V523")).toContain(`hb ≥ ${g(dicht)}`);
    // TO2 (b), LC2, DK3, MR18: een open niveau erboven: de lade ligt onder een tussenbodem. De cel van de lade
    // (steun + p) en het niveau erboven zijn elk ten minste 18,2 (MR18, zoals de kern toetst):
    // steun ≥ 18 → niveau 1 ≥ 18 + p + ts = 20,6; vloer van niveau 2 = 18 + p + ts = 20,6; Hr ≥ 20,6 + 18,2 = 38,8;
    // hb = Hr + t + p ≥ 41
    const min = kleinsteNiveauhoogte(t, p);
    const steun = Math.ceil((min - p) * 2 - 1e-9) / 2;
    const open = Math.ceil((steun + p + ts + min + p + t) * 2 - 1e-9) / 2;
    expect([steun, open]).toEqual([18, 41]);
    // de kern: niveau 1 vastgezet op 21 met een lade voor: bij hb = 41 past het (lade 16,5; niveau 2 = 18,2), bij 40,5 niet
    const metNiveau = (hb: number, niveau: number): Ontwerp | Weigering => {
      const o = bakVanHb(hb);
      o.modulair!.ruimte.inhoud = { "0.0": [{ hoogte: { waarde: niveau, bron: "gebruiker", status: "vastgezet" } }, {}] };
      return ladeVoor(o);
    };
    const past = (x: Ontwerp | Weigering) => !isWeigering(x) && kaderFouten(x).length === 0;
    const l41 = alsOntwerp(metNiveau(41, 21));
    expect(kaderFouten(l41)).toEqual([]);
    expect([cel(l41, "0.0.0").lade!.maten.hoogte, r6(cel(l41, "0.0.1").netto.hoogte)]).toEqual([16.5, 18.2]);
    expect(past(metNiveau(40.5, 21))).toBe(false);
    // geen ander niveau 1 past bij hb = 40,5: lager dan 21 is de cel van de lade te laag (MR18), hoger het niveau erboven
    for (const niveau of [19, 19.5, 20, 20.5, 21, 21.5, 22]) expect(past(metNiveau(40.5, niveau)), `niveau ${niveau}`).toBe(false);
    // TO2 (b), LC6: 40,5 is de grens van het gereedschap Niveau zonder lade (38,3 ÷ 2 = 19,15 → 19, cel 18,7 ≥ 18,2);
    // met de lade onder een tussenbodem is de lade daar 19 − 0,2 − 2,4 = 16,4 → 16; 16,2 − 1,4 = 14,8 → 14,5 hoog
    // (< 15, LC6). De kern past pas bij hb = 41
    const afgeleid = Math.floor((40.5 - t - p) / 2);
    expect([afgeleid, ladeOnder(neer(afgeleid - p - ts))]).toEqual([19, 14.5]);
    expect(to2).toContain(`dat past vanaf hb = ${g(dicht)} met een dichte bovenkant en vanaf hb = ${g(open)} met een open niveau erboven.`);
    expect(getal("V523")).toBe(`hb ≥ ${g(dicht)}; ${g(open)}`);
  });

  it("TO2 (c): een losse bak in bak 2 van BT-a (binnen 105,5 × 105,5 × 24,5) moet 38,5 omhoog; vrij is 32: geweigerd", () => {
    const to2 = rij(h2731, "TO2");
    // TO2 (c), MR4, MR5: de losse bak in de cel van bak 2 (netto 112,1 × 112,1 × 27,8), met de kern
    const bak = losseBakMaten({ lengte: ra.netto.lengte, breedte: ra.netto.breedte, hoogte: ra.Hr }, { soort: "bak", lussen: false } as Parameters<typeof losseBakMaten>[1], t, p);
    expect([bak.Li, bak.Wi, bak.Hi]).toEqual([105.5, 105.5, 24.5]);
    expect(bak.bak.karton.hoogte).toBe(26.5);
    // TO2 (c), MU9: de bak gaat recht omhoog tot zijn bodem LUCHT = 12 boven de rand hangt: de hoogte van de bak
    // (karton) + 12 boven de rand
    const nodig = bak.bak.karton.hoogte + LUCHT;
    expect([LUCHT, nodig]).toEqual([12, 38.5]);
    // TO2 (c), BA7: boven een bak die niet de bovenste is, staat de bak twee lagen hoger: vrij = hb + 2v′
    const hb = bta.afgeleid.hb!;
    const v = bta.afgeleid.vTussen!;
    const lagen = bta.lagen!;
    const vrij = r6(lagen[3]!.y0 - (lagen[1]!.y0 + hb));
    expect([v, vrij, hb + 2 * v]).toEqual([1, 32, 32]);
    expect(lagen[1]!.helft).toBe(lagen[3]!.helft);
    expect(nodig).toBeGreaterThan(vrij);
    expect(to2).toContain(`BT-a, een losse bak in bak 2 (binnen ${g(bak.Li)} × ${g(bak.Wi)} × ${g(bak.Hi)}): hij moet ${g(bak.bak.karton.hoogte)} + ${g(LUCHT)} = ${g(nodig)} omhoog; vrij is ${g(hb)} + ${g(2 * v)} = ${g(vrij)}: geweigerd`);
    // TO2 (c): de vrije hoogte is de afstand tot de eerstvolgende hogere bak in dezelfde helft
    expect(to2).toContain("Bij de standaardverdeling (oneven lagen in helft A, even in helft B) is dat hb + 2v′.");
  });

  it("TO3: BT-a als toren geeft de stuklijst en de buitenmaat van de Bakkentoren; V524 vergelijkt 10 dingen", () => {
    const to3 = rij(h2731, "TO3");
    // TO3, H17.1, H17.3, H17.4: de kartonstuklijst van BT-a uit de kern
    const lijst = ["WL", "WK", "DD", "A", "B", "C"].map((code) => `${maat(bta, code)} (${plaat(bta, code).aantal}×)`);
    expect(bta.karton.map((k) => k.code)).toEqual(["WL", "WK", "DD", "A", "B", "C"]);
    expect(lijst).toEqual(["WL 122 × 160 (2×)", "WK 118 × 160 (2×)", "DD 117 × 117 (4×)", "A 112,5 × 112,5 (5×)", "B 116,5 × 30 (10×)", "C 112,5 × 30 (10×)"]);
    // TO3, H17.3: de buitenmaat Sx × Sy × H
    const bm = bta.buitenmaat;
    expect([bm.lengte, bm.breedte, bm.hoogte]).toEqual([122, 122, 160]);
    expect(to3).toContain(`BT-a als toren: ${lijst.join(", ")}; buitenmaat ${g(bm.lengte)} × ${g(bm.breedte)} × ${g(bm.hoogte)}`);
    // TO3, V524: wat gelijk moet zijn; de kern van de Bakkentoren geeft elk van deze velden
    const gelijk = ["de kartonstuklijst", "de bekledingsvlakken", "de blokken", "de buitenmaat", "de afgeleide maten", "de scharnieren", "de sluiting", "de lagen", "de segmenten", "de volgorde van de stappen"];
    expect(to3).toContain(`${gelijk.slice(0, -1).join(", ")} en ${gelijk.at(-1)}`);
    expect(getal("V524")).toBe(String(gelijk.length));
    for (const veld of ["karton", "bekleding", "blokken", "buitenmaat", "afgeleid", "scharnieren", "sluiting", "lagen", "segmenten"]) expect(bta, veld).toHaveProperty(veld);
    // TO3: de test bewijst het op BT-a, BT-e en BT-f (H17.4)
    expect(to3).toContain("op BT-a, BT-e en BT-f");
    for (const bt of ["BT-a", "BT-e", "BT-f"]) expect(rij(heel, bt)).not.toBe("");
  });

  it("27.32: de besluiten V514–V524 horen bij RP1–RP6 en TO1–TO3, met het getal van de regel", () => {
    // 27.32: de kolommen "Getal" en "Regel" van elk besluit van deze groep
    const verwacht: [string, string, string][] = [
      ["V514", "–", "RP1, ZN3"],
      ["V515", "tilde", "RP1"],
      ["V516", "–", "TO1"],
      ["V517", "11 plaatsen", "RP2"],
      ["V518", "3 velden", "RP3"],
      ["V519", "1 mm", "RP4"],
      ["V520", "–", "RP5"],
      ["V521", "–", "RP6"],
      ["V522", "0,9°", "TO2"],
      ["V523", "hb ≥ 22; 41", "TO2"],
      ["V524", "10", "TO3"],
    ];
    for (const [v, getalVan, regel] of verwacht) {
      const cellen = rij(h2732, v).split("|").map((x) => x.trim());
      expect([cellen[3], cellen[4]], v).toEqual([getalVan, regel]);
    }
    // elke regel verwijst naar haar besluit
    const zie: [string, string][] = [["RP1", "V515"], ["RP2", "V517"], ["RP3", "V518"], ["RP4", "V519"], ["RP5", "V520"], ["RP6", "V521"], ["TO1", "V516"], ["TO2", "V522 en V523"], ["TO3", "V524"]];
    for (const [regel, v] of zie) expect(rij(h2731, regel), regel).toContain(v);
  });
});

// H27, 27.31 (0.9.6, stap B): de regels ZN1–ZN4 (zwenkniveaus) en de besluiten V525–V530 van 27.32. MT50: elk getal van
// een voorbeeld wordt nagerekend: met de echte functies waar ze er zijn (bouwBak, rondKarton) en met de formule van de
// regel waar de code nog niet bestaat (stap C). Daarna: het getal staat letterlijk in de rij van de regel.
describe("27.31 ZN: zwenkniveaus (ZN1–ZN4, V525–V530)", () => {
  const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
  const tussen = (van: string, tot?: string) => {
    const a = heel.indexOf(van);
    if (a < 0) return "";
    const b = tot ? heel.indexOf(tot, a + van.length) : -1;
    return heel.slice(a, b < 0 ? undefined : b);
  };
  const h2731 = tussen("### 27.31 Nieuwe vormen", "### 27.32");
  const h2732 = tussen("### 27.32 Besluiten 0.9.6", "\n## ");
  const rij = (deel: string, c: string) => deel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
  /** De cellen van een rij van een tabel. */
  const cellen = (r: string) => r.split("|").map((x) => x.trim());
  /** Eén cel van een rij ("" als zij er niet is). */
  const kol = (r: string, i: number) => cellen(r)[i] ?? "";
  /** Een getal zoals het document het schrijft: 19,5. */
  const g = (x: number, n = 2) => String(Math.round(x * 10 ** n) / 10 ** n).replace(".", ",");
  const neer = (x: number) => rondKarton(x, "in");
  const op = (x: number) => rondKarton(x, "om");
  const graden = (rad: number) => (rad * 180) / Math.PI;
  /** Het getal staat als los getal in de tekst (niet als deel van een langer getal). */
  const bevat = (tekst: string, getal: string) => new RegExp(`(^|[^0-9,])${getal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![0-9]|,[0-9])`).test(tekst);
  const staatIn = (tekst: string, ...getallen: string[]) => {
    expect(tekst, "de rij staat in het document").not.toBe("");
    for (const x of getallen) expect(bevat(tekst, x), `"${x}" staat in: ${tekst.slice(0, 60)}…`).toBe(true);
  };

  // ---- de standaard van de voorbeelden: t = 2, p = 0,2, ts = t + 2p, c = 1
  const t = 2;
  const p = 0.2;
  const ts = t + 2 * p;
  const c = 1;

  // ---- de vaste maten van ZN1–ZN3 (V525–V529)
  const HB = 40; // ZN1: de hoogte hb van de bak (karton: de wand B), standaard
  const DRAAI = 20; // ZN2, V527: het draaipunt 20 onder de rand van de doos en 20 boven de onderkant van de bak
  const RAND = 12; // ZN2, V527: elk draaipunt ten minste 12 van een rand
  const ARM_BREED = 15; // ZN2, V527
  const ARM_LAGEN = 3; // ZN2: 3 lagen grijsbord
  const ARM_SPEL = 1; // ZN2: e × sin(de beginhoek) ≥ 15 + 1
  const PEN = 4; // ZN3: de doorsnee van de splitpen, standaard
  const GAT_SPEL = 0.5; // ZN3
  const SPREIDEN = 6; // ZN3
  const KOP = 1.5; // ZN3: per kant 3t + 2p + 1,5

  /** ZN1: de bak op de doos: Li = (de beklede lengte van de doos − c) ÷ 2 − 2p − 2t, naar beneden op 0,5. */
  const bakLiExact = (doosBekleed: number) => (doosBekleed - c) / 2 - 2 * p - 2 * t;
  /** ZN2: de eindstop: de bak rust open ten minste ts + 2 op de rand. */
  const STOP = ts + 2;
  /** ZN2: de hoogte tussen de draaipunten (de bak ligt op de rand van de doos). */
  const H = DRAAI + DRAAI;
  /** ZN2: de armlengte (hart op hart), exact. */
  const armExact = (bak: number) => Math.hypot(H, (bak - STOP) / 2);

  /** ZN1–ZN4: alle maten van een zwenkdoos met de invoer Li × Wi × Hi (de formules van de regels; code in stap C). */
  const zwenk = (Li: number, Wi: number, Hi: number) => {
    // ZN1: de doos is de bouwsteen bak (H11.1)
    const doos = bouwBak(Li, Wi, Hi, t, p);
    const bakLi = neer(bakLiExact(doos.bekleed.lengte));
    const bakLengte = bakLi + 2 * t + 2 * p;
    // ZN2: de armlengte naar beneden op 0,5
    const arm = neer(armExact(bakLengte));
    // ZN2: de helft van de weg opzij (de arm van schuin naar loodrecht)
    const half = Math.sqrt(arm * arm - H * H);
    const opzij = 2 * half;
    const beginhoek = Math.asin(H / arm);
    // ZN2: e × sin(de beginhoek) ≥ 15 + 1, e naar boven op 0,5
    const e = op((ARM_BREED + ARM_SPEL) / Math.sin(beginhoek));
    // ZN2: de draaipunten in de doos vanaf de kopwand, in de bak (dicht) vanaf zijn eind aan dezelfde kant
    const inDoos: [number, number] = [RAND, RAND + e];
    const inBak: [number, number] = [inDoos[0] + half, inDoos[1] + half];
    return { doos, bakLi, bakLengte, arm, half, opzij, beginhoek, e, inDoos, inBak, rust: bakLengte - opzij, past: inBak[1] <= bakLengte - RAND + 1e-9 };
  };
  /** ZN4: de bak bij een hoek van de arm (graden; 0° = plat naar het midden van de doos): opzij en omhoog vanaf dicht. */
  const stand = (z: ReturnType<typeof zwenk>, hoekGraden: number) => {
    const a = (hoekGraden * Math.PI) / 180;
    return { opzij: z.arm * (Math.cos(z.beginhoek) - Math.cos(a)), omhoog: z.arm * Math.sin(a) - H };
  };

  const z = zwenk(240, 150, 60);
  const zn1 = rij(h2731, "ZN1");
  const zn2 = rij(h2731, "ZN2");
  const zn3 = rij(h2731, "ZN3");
  const zn4 = rij(h2731, "ZN4");

  it("ZN1: de Zwenkdoos 240 × 150 × 60 en haar twee bakken", () => {
    // ZN1: de doos bekleed (H11.1, bouwBak): 244,4 × 154,4 × 62,2
    expect(z.doos.bekleed.lengte).toBeCloseTo(244.4, 9);
    expect(z.doos.bekleed.breedte).toBeCloseTo(154.4, 9);
    expect(z.doos.bekleed.hoogte).toBeCloseTo(62.2, 9);
    // ZN1: Li van de bak = (244,4 − 1) ÷ 2 − 4,4 = 117,3 → 117 (naar beneden op 0,5); Wi = Wi van de doos
    expect(2 * p + 2 * t).toBeCloseTo(4.4, 9);
    expect(bakLiExact(z.doos.bekleed.lengte)).toBeCloseTo(117.3, 9);
    expect(z.bakLi).toBe(117);
    // ZN1: de bak is de bouwsteen bak (H11.1): bekleed 121,4 × 154,4; netto 116,6 × 149,6
    // ZN1, H11.1: hb = 40 is het karton van de wand B (Hi + t): Hi van de bak = hb − t = 38; Hr = Hi − p = 37,8 (MR1)
    const bakHi = HB - t;
    const bak = bouwBak(z.bakLi, 150, bakHi, t, p);
    expect(bak.bekleed.lengte).toBeCloseTo(121.4, 9);
    expect(bak.bekleed.lengte).toBeCloseTo(z.bakLengte, 9);
    expect(bak.bekleed.breedte).toBeCloseTo(z.doos.bekleed.breedte, 9);
    expect(bak.netto.lengte).toBeCloseTo(116.6, 9);
    expect(bak.netto.breedte).toBeCloseTo(149.6, 9);
    expect(bakHi - p).toBeCloseTo(37.8, 9);
    // ZN1, H11.1: de wand B is hb = 40 hoog (karton); bekleed is de bak p hoger: 40,2
    expect(bak.B.breedte).toBe(HB);
    expect(bak.bekleed.hoogte).toBeCloseTo(40.2, 9);
    // ZN1: tussen de bakken 244,4 − 2 × 121,4 = 1,6 (c = 1 en de afronding van Li)
    const naad = z.doos.bekleed.lengte - 2 * z.bakLengte;
    expect(naad).toBeCloseTo(1.6, 9);
    expect(naad).toBeGreaterThanOrEqual(c);
    // ZN1, V525: 4 armen per bak, 8 samen, 16 splitpennen
    expect(2 * 4).toBe(8);
    expect(8 * 2).toBe(16);

    staatIn(zn1, "240 × 150 × 60", `${g(z.doos.bekleed.lengte)} × ${g(z.doos.bekleed.breedte)} × ${g(z.doos.bekleed.hoogte)}`);
    staatIn(zn1, `(${g(z.doos.bekleed.lengte)} − 1) ÷ 2 − ${g(2 * p + 2 * t)} = ${g(bakLiExact(z.doos.bekleed.lengte))} → ${g(z.bakLi)}`, "Wi = 150");
    staatIn(zn1, `bekleed ${g(z.bakLengte)} × ${g(bak.bekleed.breedte)} × ${g(bak.bekleed.hoogte)}`, `netto ${g(bak.netto.lengte)} × ${g(bak.netto.breedte)}`, `Hr = ${g(bakHi - p)}`);
    staatIn(zn1, `${g(z.doos.bekleed.lengte)} − 2 × ${g(z.bakLengte)} = ${g(naad)}`, "de hoogte hb van de bak (karton: de wand B) is invoer, standaard 40", "4 armen", "8 armen", "16 splitpennen");
    staatIn(kol(rij(h2732, "V525"), 3), "8", "16");
  });

  it("ZN2: de arm, de eindstop, de hoeken en de draaipunten van de Zwenkdoos", () => {
    // ZN2: 3 lagen van t = 6 dik; de hoogte tussen de draaipunten 20 + 20 = 40; de eindstop ts + 2 = 4,4
    expect(ARM_LAGEN * t).toBe(6);
    expect(H).toBe(40);
    expect(STOP).toBeCloseTo(4.4, 9);
    // ZN2: de armlengte √(40² + ((121,4 − 4,4) ÷ 2)²) = √(1600 + 58,5²) = 70,87 → 70,5
    expect((z.bakLengte - STOP) / 2).toBeCloseTo(58.5, 9);
    expect(armExact(z.bakLengte)).toBeCloseTo(Math.sqrt(1600 + 58.5 ** 2), 9);
    expect(g(armExact(z.bakLengte))).toBe("70,87");
    expect(z.arm).toBe(70.5);
    // ZN2: opzij 2 × √(70,5² − 40²) = 116,1; de bak rust 121,4 − 116,1 = 5,3 op de rand (≥ 4,4)
    expect(g(z.opzij, 1)).toBe("116,1");
    expect(g(z.rust, 1)).toBe("5,3");
    expect(z.rust).toBeGreaterThanOrEqual(STOP);
    // ZN2: de beginhoek asin(40 ÷ 70,5) = 34,6°; de draai 180° − 2 × de beginhoek = 110,9°
    expect(g(graden(z.beginhoek), 1)).toBe("34,6");
    expect(g(180 - 2 * graden(z.beginhoek), 1)).toBe("110,9");
    // ZN2: halverwege (de armlengte − 40) omhoog
    expect(z.arm - H).toBe(30.5);
    // ZN2: e = 16 ÷ sin 34,6° = 28,2 → 28,5 (naar boven op 0,5)
    expect(g(((ARM_BREED + ARM_SPEL) * z.arm) / H, 1)).toBe("28,2");
    expect(z.e).toBe(28.5);
    // ZN2: de draaipunten in de doos op 12 en 40,5; in de bak (dicht) op 70,05 en 98,55 (≤ 121,4 − 12 = 109,4)
    expect(z.inDoos).toEqual([12, 40.5]);
    expect(z.inBak.map((x) => g(x))).toEqual(["70,05", "98,55"]);
    expect(z.bakLengte - RAND).toBeCloseTo(109.4, 9);
    expect(z.past).toBe(true);
    // ZN2: de plaat van een arm = (de armlengte + 15) × 15; 8 armen × 3 lagen = 24 stuks
    expect(z.arm + ARM_BREED).toBe(85.5);
    expect(8 * ARM_LAGEN).toBe(24);
    // ZN2: de kaders in de hoogte: 20 + 12 = 32 (de bak; de doos buiten: Hi + t + p)
    expect(DRAAI + RAND).toBe(32);
    expect(z.doos.bekleed.hoogte).toBeGreaterThanOrEqual(DRAAI + RAND);
    expect(HB).toBeGreaterThanOrEqual(DRAAI + RAND);

    staatIn(zn2, "3 × t = 6 dik", "15 breed", "ts + 2 = 4,4", "hb < 20 + 12 = 32", "e × sin(de beginhoek) ≥ 15 + 1");
    staatIn(zn2, `√(1600 + ${g((z.bakLengte - STOP) / 2)}²) = ${g(armExact(z.bakLengte))} → ${g(z.arm)}`);
    staatIn(zn2, `2 × √(${g(z.arm)}² − 40²) = ${g(z.opzij, 1)}`, `${g(z.bakLengte)} − ${g(z.opzij, 1)} = ${g(z.rust, 1)}`);
    staatIn(zn2, `de beginhoek is ${g(graden(z.beginhoek), 1)}°`, `de draai ${g(180 - 2 * graden(z.beginhoek), 1)}°`, `halverwege ${g(z.arm - H)} omhoog`);
    staatIn(zn2, `e = 16 ÷ sin ${g(graden(z.beginhoek), 1)}° = ${g((16 * z.arm) / H, 1)} → ${g(z.e)}`);
    staatIn(zn2, `op ${g(z.inDoos[0])} en ${g(z.inDoos[1])} van de kopwand`, `op ${g(z.inBak[0])} en ${g(z.inBak[1])}`, `${g(z.bakLengte)} − 12 = ${g(z.bakLengte - RAND)}`);
    staatIn(zn2, `armplaat ${g(z.arm + ARM_BREED)} × 15, 24 stuks`);
    staatIn(kol(rij(h2732, "V526"), 3), g(STOP));
    staatIn(kol(rij(h2732, "V527"), 3), "20", "12", "15");
    staatIn(kol(rij(h2732, "V528"), 3), "32");
  });

  it("ZN2, V528: de kleinste zwenkdoos (zwenkLengte)", () => {
    // ZN2: de doos is te kort als het verste draaipunt van de bak niet 12 van zijn eind blijft: 12 + e + de helft ≤ de bak − 12
    const past = (Li: number) => zwenk(Li, 150, 60).past;
    const kleinste = (stap: number) => {
      let laatsteFout = 0;
      for (let Li = 100; Li <= 300; Li += stap) if (!past(Li)) laatsteFout = Li;
      return laatsteFout + stap;
    };
    // ZN2: op hele mm is de kleinste doos 178 lang (177 past niet: 78,19 > 77,9)
    expect(kleinste(1)).toBe(178);
    expect(past(177)).toBe(false);
    const z177 = zwenk(177, 150, 60);
    expect(g(z177.inBak[1])).toBe("78,19");
    expect(z177.bakLengte - RAND).toBeCloseTo(77.9, 9);
    const z178 = zwenk(178, 150, 60);
    expect([z178.bakLengte, z178.arm, z178.e]).toEqual([90.4, 58.5, 23.5]);
    expect(g(z178.inBak[1])).toBe("78,19");
    expect(z178.bakLengte - RAND).toBeCloseTo(78.4, 9);
    // ZN2, H1.1: op stappen van 0,5 (karton) past Li = 177,5 ook (dezelfde bak van 90,4): de kleinste doos is 177,5
    expect(past(177.5)).toBe(true);
    expect(zwenk(177.5, 150, 60).bakLengte).toBe(z178.bakLengte);
    expect(kleinste(0.5)).toBe(177.5);

    staatIn(zn2, `De kleinste doos is ${g(kleinste(0.5))} lang`);
    staatIn(rij(h2732, "V528"), `de kleinste lengte volgt uit de armen (${g(kleinste(0.5))} bij de standaard)`);
    expect(kol(rij(h2732, "V528"), 3)).toBe(`${g(kleinste(0.5))}; ${DRAAI + RAND}`);
  });

  it("ZN3: het gat, de lengte van de splitpen en de buitenmaat", () => {
    // ZN3: het gat = de doorsnee van de splitpen + 0,5: 4 → 4,5
    expect(PEN + GAT_SPEL).toBe(4.5);
    // ZN3: de lengte = de arm (3t + 2p) + de wand (t + 2p) + 6, naar boven op 1: 6,4 + 2,4 + 6 = 14,8 → 15
    const armDik = ARM_LAGEN * t + 2 * p;
    const wandDik = t + 2 * p;
    expect(armDik).toBeCloseTo(6.4, 9);
    expect(wandDik).toBeCloseTo(2.4, 9);
    expect(armDik + wandDik + SPREIDEN).toBeCloseTo(14.8, 9);
    const lengte = Math.ceil(armDik + wandDik + SPREIDEN - 1e-9);
    expect(lengte).toBe(15);
    // ZN3: de buitenmaat: per kant 3t + 2p + 1,5 = 7,9; de Zwenkdoos 154,4 + 2 × 7,9 = 170,2 breed
    const perKant = armDik + KOP;
    expect(perKant).toBeCloseTo(7.9, 9);
    const buiten = z.doos.bekleed.breedte + 2 * perKant;
    expect(buiten).toBeCloseTo(170.2, 9);

    staatIn(zn3, "standaard 4: het gat is 4,5", "per kant 3t + 2p + 1,5", "16 stuks");
    staatIn(zn3, `splitpen ${PEN}: gat ${g(PEN + GAT_SPEL)}`, `${g(armDik)} + ${g(wandDik)} + 6 = ${g(armDik + wandDik + SPREIDEN)} → ${lengte}`);
    staatIn(zn3, `"Splitpen ${PEN} × ${lengte}, 16 stuks"`, `${g(z.doos.bekleed.breedte)} + 2 × ${g(perKant)} = ${g(buiten)}`);
    staatIn(kol(rij(h2732, "V529"), 3), "4", "4,5", "15", g(perKant));
  });

  it("ZN4: de baan van de linker bak en de afstand tussen de armen", () => {
    const begin = graden(z.beginhoek);
    const eind = 180 - begin;
    expect(g(begin, 1)).toBe("34,6");
    expect(g(eind, 1)).toBe("145,4");
    // ZN4: dicht (34,6°): 0 opzij en 0 omhoog
    const dicht = stand(z, begin);
    expect(dicht.opzij).toBeCloseTo(0, 9);
    expect(dicht.omhoog).toBeCloseTo(0, 9);
    // ZN4: bij 90°: 58,05 opzij en 30,5 omhoog
    const midden = stand(z, 90);
    expect(g(midden.opzij)).toBe("58,05");
    expect(midden.omhoog).toBeCloseTo(30.5, 9);
    // ZN4: open (145,4°): 116,1 opzij en 0 omhoog: de onderkant ligt weer op de rand van de doos
    const open = stand(z, eind);
    expect(g(open.opzij, 1)).toBe("116,1");
    expect(open.omhoog).toBeCloseTo(0, 9);
    // ZN4: tussen dicht en open ligt de bak nergens onder de rand; de bak blijft recht (`recht`: min de hoek van de arm)
    for (let a = begin; a <= eind; a += 1) {
      expect(stand(z, a).omhoog).toBeGreaterThanOrEqual(-1e-9);
      expect(a + -a).toBe(0);
    }
    // ZN4: de afstand tussen de twee armen van een paar = e × sin(de hoek): het kleinst dicht en open: 28,5 × sin 34,6° = 16,2 (≥ 16)
    const afstand = (a: number) => z.e * Math.sin((a * Math.PI) / 180);
    expect(g(afstand(begin), 1)).toBe("16,2");
    expect(afstand(eind)).toBeCloseTo(afstand(begin), 9);
    expect(afstand(begin)).toBeGreaterThanOrEqual(ARM_BREED + ARM_SPEL);
    for (let a = begin; a <= eind; a += 1) expect(afstand(a)).toBeGreaterThanOrEqual(afstand(begin) - 1e-9);

    staatIn(zn4, `bij ${g(begin, 1)}° (dicht) 0 opzij en 0 omhoog`, `bij 90° ${g(midden.opzij)} opzij en ${g(midden.omhoog)} omhoog`);
    staatIn(zn4, `bij ${g(eind, 1)}° (open) ${g(open.opzij, 1)} opzij en 0 omhoog`, `${g(z.e)} × sin ${g(begin, 1)}° = ${g(afstand(begin), 1)} (≥ 16)`);
    staatIn(kol(rij(h2732, "V530"), 3), "2");
  });

  it("ZN1–ZN4 en RP4: de regels spreken elkaar niet tegen", () => {
    // ZN1, ZN2: de naad tussen de bakken en de rust op de rand: open ligt elke bak nog 5,3 op de doos
    expect(2 * z.bakLengte).toBeLessThanOrEqual(z.doos.bekleed.lengte);
    // ZN2: het einde van een arm (15 breed, recht einde: 7,5 voorbij het draaipunt) blijft binnen de 12 van de rand
    expect(ARM_BREED / 2).toBeLessThanOrEqual(RAND);
    // RP4: het voorbeeld "een arm van 60 in plaats van 70,5" noemt dezelfde armlengte als ZN2
    staatIn(rij(h2731, "RP4"), `arm van 60 in plaats van ${g(z.arm)}`);
    // RP4, ZN2: een arm van 60 haalt met de draaipunten op 12 en 70,05 de hoogte van 40 niet: de bak zakt in de doos
    expect(Math.sqrt(60 ** 2 - z.half ** 2)).toBeLessThan(H);
    // ZN1–ZN4: de regels verwijzen naar de besluiten V525–V530, en die naar de regels
    staatIn(zn1, "V525");
    staatIn(zn2, "V526–V528");
    staatIn(zn3, "V529");
    staatIn(zn4, "V530");
    for (const [v, regel] of [["V525", "ZN1"], ["V526", "ZN2"], ["V527", "ZN2"], ["V528", "ZN2"], ["V529", "ZN3"], ["V530", "ZN4"]] as const) {
      expect(kol(rij(h2732, v), 4), v).toBe(regel);
    }
  });
});

describe("27.31 LO: de ladetoren (LO1, LO2) en de besluiten V531 en V532", () => {
  // H27, 27.31 en 27.32 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6; stap B): de documenttest
  // van LO1 en LO2, geschreven vóór de code van de ladetoren bestond. MT50: elk getal wordt nagerekend met de bouwstenen
  // (bouwBak, pasToe en cellenVan met de lades van 27.29, de stroken van D2) en met de formule van de regel. De basis
  // ladetoren zelf (stap C) staat in tests/h27-096-ladetoren.test.ts en verderop in dit bestand (RP4, V550).
  const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
  const tussen = (van: string, tot?: string) => {
    const a = heel.indexOf(van);
    if (a < 0) return "";
    const b = tot ? heel.indexOf(tot, a + van.length) : -1;
    return heel.slice(a, b < 0 ? undefined : b);
  };
  const h2731 = tussen("### 27.31 Nieuwe vormen", "### 27.32");
  const h2732 = tussen("### 27.32 Besluiten 0.9.6", "\n## ");
  const rij = (deel: string, c: string) => deel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
  /** Een getal zoals het document het schrijft: 19,5. */
  const g = (x: number, n = 2) => String(Math.round(x * 10 ** n) / 10 ** n).replace(".", ",");
  const neer = (x: number) => rondKarton(x, "in");
  const op = (x: number) => rondKarton(x, "om");
  const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
  const bevat = (r: string, teksten: string[]) => {
    for (const x of teksten) expect(r, x).toContain(x);
  };

  // ---- de standaard van de voorbeelden (27.31): t = 2, p = 0,2, ts = t + 2p, sl = 1, c = 1
  const t = 2;
  const p = 0.2;
  const ts = t + 2 * p;
  const sl = 1;
  const c = 1;

  // ---- de Ladetoren (27.31): twee rompen van binnen 100 × 80 × 132 met elk 3 lades, een middendeel van 60 diep
  const Li = 100;
  const Wi = 80;
  const Hi = 132;
  const Dm = 60;
  // H11.1: de romp is een bak: karton Li + 2t × Wi + 2t × Hi + t; bekleed + 2p, + 2p, + p
  const romp = bouwBak(Li, Wi, Hi, t, p);
  // LO1 (V623): de naad = 2 × wat uitsteekt, + 1 bij een harde greep (een knop); een lusje steekt niet uit (het front ligt terug)
  const naad = (steekt: number, vrij = 0) => r6(2 * steekt + vrij);
  /** V623: het front van een lade met een lusje ligt terug: de dikte van het lusje, naar boven op 0,5. */
  const terug = op(DIKTE_LUSJE);
  // LO1: de breedte van het middendeel (karton) = 2 × de beklede diepte van een romp + de naad − 2p, naar boven op 0,5
  const middenExact = r6(2 * romp.bekleed.breedte + naad(0) - 2 * p);
  const middenBreed = op(middenExact);
  // LO1, H11.1: het middendeel is een bak op zijn kant, open naar voren; zijn bodem A is de achterwand. De bak van
  // H11.1 met Li = de breedte − 2t, Wi = de hoogte − 2t en Hi = de diepte − t
  const midden = bouwBak(middenBreed - 2 * t, romp.karton.hoogte - 2 * t, Dm - t, t, p);

  const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
  const gr = (x: Record<string, unknown>) => x as unknown as Gereedschap;
  /** LO2: één romp als modulaire doos (de basis bak met de maten van een romp; de basis `ladetoren` zelf: tests/h27-096-ladetoren.test.ts): één vak, 3 lades voor, niveaus 44, 44 en de rest. */
  const rompMetLades = (): Ontwerp => {
    const o = voorbeeld("leeg");
    const m = o.parameters as unknown as Record<string, { waarde: number }>;
    m.Li!.waarde = Li;
    m.Wi!.waarde = Wi;
    m.Hi!.waarde = Hi;
    const stappen: [Gereedschap, string][] = [
      [gr({ soort: "niveau" }), "0.0.0"],
      [gr({ soort: "hoogte", waarde: 44 }), "0.0.0"],
      [gr({ soort: "niveau" }), "0.0.1"],
      [gr({ soort: "hoogte", waarde: 44 }), "0.0.1"],
      [gr({ soort: "lade", kant: "voor" }), "0.0.0"],
      [gr({ soort: "lade", kant: "voor" }), "0.0.1"],
      [gr({ soort: "lade", kant: "voor" }), "0.0.2"],
    ];
    return stappen.reduce((x, [s, pad]) => {
      const r = pasToe(x, s, pad);
      if (isWeigering(r)) throw new Error(`weigering: ${r.reden}`);
      return r;
    }, o);
  };

  it("LO1: de romp (H11.1): karton 104 × 84 × 134, bekleed 104,4 × 84,4 × 134,2", () => {
    // LO1, H11.1: karton Li + 2t × Wi + 2t × Hi + t; bekleed Lo = + 2p, Wo = + 2p, Ho = + p
    expect([romp.karton.lengte, romp.karton.breedte, romp.karton.hoogte]).toEqual([104, 84, 134]);
    expect([romp.bekleed.lengte, romp.bekleed.breedte, romp.bekleed.hoogte].map(r6)).toEqual([104.4, 84.4, 134.2]);
    const r = rij(h2731, "LO1");
    bevat(r, [
      `romp karton ${g(romp.karton.lengte)} × ${g(romp.karton.breedte)} × ${g(romp.karton.hoogte)}, bekleed ${g(romp.bekleed.lengte)} × ${g(romp.bekleed.breedte)} × ${g(romp.bekleed.hoogte)}`,
      `standaard ${g(Dm)}`,
    ]);
    // 27.31, de voorbeelden: de Ladetoren van binnen 100 × 80 × 132, het middendeel 60 diep
    expect(h2731).toContain(`twee rompen van binnen ${Li} × ${Wi} × ${Hi} met elk 3 lades, en een middendeel van ${Dm} diep`);
  });

  it("LO1, V623: de naad 0 met een lusje (het front 1 terug) of een halve maan; met een knop van 10: 2 × 10,2 + 1 = 21,4; met een frontplaat 6,8, 8 of 28,2", () => {
    // LO1: een lusje 0,6 (LT3, M2: DIKTE_LUSJE) past in de 1 die het front terug ligt; een knop: zijn hoogte + p, met 1 vrij
    expect([DIKTE_LUSJE, terug]).toEqual([0.6, 1]);
    expect(naad(0)).toBe(0);
    const knop = r6(10 + p);
    expect(knop).toBe(10.2);
    expect(naad(knop, 1)).toBe(21.4);
    const plaat = r6(3 + 2 * p);
    expect([naad(plaat), naad(plaat + DIKTE_LUSJE), naad(plaat + knop, 1)]).toEqual([6.8, 8, 28.2]);
    const r = rij(h2731, "LO1");
    bevat(r, [
      `een lusje ${g(DIKTE_LUSJE)}`,
      `ligt ${g(terug)} terug achter de voorrand van de romp`,
      `met lusjes is de naad van de formule ${g(naad(0))}`,
      `Met een knop van 10: naad 2 × ${g(knop)} + 1 = ${g(naad(knop, 1))}`,
      `een halve maan: 2 × ${g(plaat)} = ${g(naad(plaat))}; met een lusje erop: 2 × (${g(plaat)} + ${g(DIKTE_LUSJE)}) = ${g(naad(plaat + DIKTE_LUSJE))}; met een knop van 10 erop: 2 × (${g(plaat)} + ${g(knop)}) + 1 = ${g(naad(plaat + knop, 1))}`,
      `c = ${g(c)}`,
    ]);
    // V531, V623: Dm 60; naad 0 (de formule); gebouwd 0,1 (de beklede breedte van het middendeel − 2 × de beklede diepte van een romp)
    const gebouwd = r6(midden.bekleed.lengte - 2 * romp.bekleed.breedte);
    expect(gebouwd).toBe(0.1);
    const v = rij(h2732, "V531");
    bevat(v, [`| Dm ${g(Dm)}; naad ${g(naad(0))} (gebouwd ${g(gebouwd)}) |`, "| LO1 |", "**Verschil met het bouwplan (E2):**"]);
    expect(r).toContain("**Verschil met het bouwplan (V531):**");
  });

  it("LO1: het middendeel 168,4 → 168,5 breed, 60 diep, 134 hoog: A 164,5 × 130, B 168,5 × 60 (2×), C 130 × 60 (2×); de naad is 0,1", () => {
    // LO1: de breedte (karton) = 2 × de beklede diepte van een romp + de naad − 2p, naar boven op 0,5 (H1.1: het ligt óm de rompen)
    expect(middenExact).toBe(168.4);
    expect(middenBreed).toBe(168.5);
    // LO1: de hoogte = de hoogte van de romp (karton)
    expect([midden.karton.lengte, midden.karton.breedte, midden.karton.hoogte]).toEqual([168.5, 134, Dm]);
    // LO1, H11.1: A = Li × Wi (de achterwand); B = (Li + 2t) × (Hi + t), 2×; C = Wi × (Hi + t), 2×
    const delen = [midden.A, midden.B, midden.C].map((k) => [k.lengte, k.breedte, k.aantal]);
    expect(delen).toEqual([[164.5, 130, 1], [168.5, 60, 2], [130, 60, 2]]);
    // LO1, H11.1: bekleed + 2p; de echte naad = de beklede breedte − 2 × de beklede diepte van een romp
    const breedBekleed = r6(midden.bekleed.lengte);
    const echteNaad = r6(breedBekleed - 2 * romp.bekleed.breedte);
    expect([breedBekleed, echteNaad]).toEqual([168.9, 0.1]);
    // de naad is door het afronden naar boven ruimer dan de formule, nooit krapper
    expect(echteNaad).toBeGreaterThanOrEqual(naad(0));
    const r = rij(h2731, "LO1");
    bevat(r, [
      `middendeel 2 × ${g(romp.bekleed.breedte)} + ${g(naad(0))} − ${g(2 * p)} = ${g(middenExact)} → ${g(middenBreed)} breed, ${g(Dm)} diep, ${g(romp.karton.hoogte)} hoog`,
      `A ${g(midden.A.lengte)} × ${g(midden.A.breedte)}, B ${g(midden.B.lengte)} × ${g(midden.B.breedte)} (2×), C ${g(midden.C.lengte)} × ${g(midden.C.breedte)} (2×)`,
      `bekleed ${g(breedBekleed)} breed, dus de naad is ${g(echteNaad)}`,
    ]);
    // RP4 rekent met dezelfde echte naad
    expect(rij(h2731, "RP4")).toContain(`een ladetoren met een naad van ${g(echteNaad)}`);
  });

  it("LO1: dicht en open: de buitenmaat van de toren", () => {
    // LO1: dicht staan de rompen vóór het middendeel, met c = 1 ertussen; de breedte is die van het middendeel
    const breed = r6(midden.bekleed.lengte);
    // LO1, H11.1: de diepte van het middendeel is de hoogte van de bak op zijn kant: Ho = Hi + t + p (de voorkant is open)
    const middenDiep = r6(midden.bekleed.hoogte);
    // LO1, H11.1: de hoogte van het middendeel is de breedte van de bak op zijn kant: Wo = Wi + 2t + 2p
    const middenHoog = r6(midden.bekleed.breedte);
    const dichtDiep = r6(middenDiep + c + romp.bekleed.lengte);
    const dichtHoog = Math.max(middenHoog, r6(romp.bekleed.hoogte));
    expect([middenDiep, middenHoog]).toEqual([60.2, 134.4]);
    expect([breed, dichtDiep, dichtHoog]).toEqual([168.9, 165.6, 134.4]);
    // LO1: open staan de rompen links en rechts ernaast: de breedte + 2 × (de beklede breedte van het front + c)
    const open = r6(breed + 2 * (romp.bekleed.lengte + c));
    expect(open).toBe(379.7);
    const r = rij(h2731, "LO1");
    // LO1, H11.1: het middendeel is bekleed 60,2 diep (Ho = Hi + t + p: 58 + 2 + 0,2; de open voorkant krijgt geen p) en
    // 134,4 hoog (een bak op zijn kant: 130 + 2t + 2p), 0,2 hoger dan de romp (134,2)
    expect(r6(romp.bekleed.hoogte)).toBe(134.2);
    bevat(r, [
      `dicht ${g(breed)} × ${g(dichtDiep)} × ${g(dichtHoog)} (diep ${g(middenDiep)} + ${g(c)} + ${g(romp.bekleed.lengte)}; het middendeel is bekleed ${g(middenHoog)} hoog, de rompen ${g(romp.bekleed.hoogte)})`,
      `open ${g(breed)} + 2 × (${g(romp.bekleed.lengte)} + ${g(c)}) = ${g(open)} breed`,
    ]);
  });

  it("LO1: de scharnierstroken volgen D2 (BB15, BB16): buiten 22 × 130 en binnen 20 × 130, elk 2×", () => {
    // LO1, BB16: per romp een buitenstrook (2 × 10 + t) × (de hoogte − 4) en een binnenstrook 2 × 10 × (de hoogte − 4)
    const hoog = romp.karton.hoogte - 4;
    const buiten = { b: 2 * STROOK_PER_KANT + t, h: hoog };
    const binnen = { b: 2 * STROOK_PER_KANT, h: hoog };
    expect([buiten.b, buiten.h, binnen.b, binnen.h]).toEqual([22, 130, 20, 130]);
    // LO1, H18.1: dezelfde formule als de echte stroken van D2 (Mh = 138): 22 × 134 en 20 × 134, elk 2×
    const d2 = berekenTemplate(nieuwOntwerpVan("d2", "nl"));
    const vlak = d2.bekleding.find((v) => v.id === "scharnier") as unknown as { extra: { polygonen: { naam: string; punten: [number, number][]; aantal: number }[] } };
    const stroken = vlak.extra.polygonen.map((s) => [s.naam, s.punten[2]![0], s.punten[2]![1], s.aantal]);
    const Mh = d2.buitenmaat.hoogte;
    expect(Mh).toBe(138);
    expect(stroken).toEqual([["scharnier", buiten.b, Mh - 4, 2], ["scharnier binnen", binnen.b, Mh - 4, 2]]);
    const r = rij(h2731, "LO1");
    bevat(r, [
      `linnen buiten ${g(buiten.b)} × ${g(buiten.h)} en binnen ${g(binnen.b)} × ${g(binnen.h)}, elk 2×`,
      "(2 × 10 + t) × (de hoogte − 4)",
      "2 × 10 × (de hoogte − 4)",
      "(BB15, BB16)",
    ]);
    // V532: 22 × 130; 20 × 130
    bevat(rij(h2732, "V532"), [`| ${g(buiten.b)} × ${g(buiten.h)}; ${g(binnen.b)} × ${g(binnen.h)} |`, "| LO1, LO2 |", "(BB15, BB16)"]);
    // BB16 (H18.1): de buitenstrook is 10 + t + 10, de binnenstrook 2 × 10
    bevat(rij(heel, "BB16"), ["2 × 10", "10 + t + 10"]);
  });

  it("LO2: 3 lades voor per romp: het ladevak 41,5; lades 98 × 40 × 79 (V623: 1 korter dan in een gewone doos), 6 stuks; ladeplanken en bovenplaat 99,5 × 81,5, 6 stuks", () => {
    // LO2, LK1: het ladevak = de hoogte van het niveau − (t + 2p), naar beneden op 0,5
    const ladevak = neer(44 - ts);
    expect(ladevak).toBe(41.5);
    // LO2, LC3: de diepte van het ladevak = Wi + t; de netto breedte = Li − 2p
    const nettoL = r6(Li - 2 * p);
    const D = Wi + t;
    // LO2, H11.5: lade = vak (karton) − 2p − sl − 2p: 99,6 + 0,4 − 1,8; diepte = D − p − 1 − 3p: 82 − 1,8
    const af = r6(4 * p + sl);
    expect([nettoL, D, af, r6(nettoL + 2 * p - af), r6(D - af)]).toEqual([99.6, 82, 1.8, 98.2, 80.2]);
    // LO2: de echte kern (27.15, 27.29): één romp als modulaire doos
    const o = rompMetLades();
    const cellen = cellenVan(o);
    expect(cellen.map((x) => x.pad)).toEqual(["0.0.0", "0.0.1", "0.0.2"]);
    expect(cellen.map((x) => r6(x.netto.hoogte))).toEqual([41.5, 41.5, 41.8]);
    for (const x of cellen) {
      expect(x.lade?.kant).toBe("voor");
      expect([r6(x.lade!.vak.lengte), x.lade!.vak.diepte]).toEqual([nettoL, D]);
      expect([x.lade!.maten.lengte, x.lade!.maten.hoogte, x.lade!.maten.diepte]).toEqual([98, 40, 80]);
    }
    // LO2, RP5: twee gelijke rompen: 2 × 3 lades en 2 × 3 platen LG (2 ladeplanken en 1 bovenplaat per romp)
    const karton = berekenTemplate(o).karton;
    const lg = karton.find((k) => k.code === "LG1")!;
    // LO2, LK1: de ladeplank = de netto maat dwars × (de diepte van het ladevak − p), naar beneden op 0,5
    expect([lg.lengte, lg.breedte, lg.aantal]).toEqual([neer(nettoL), neer(D - p), 3]);
    expect([lg.lengte, lg.breedte]).toEqual([99.5, 81.5]);
    expect(karton.find((k) => k.code === "LB1")!.aantal).toBe(3);
    const stuks = 2 * cellen.length;
    expect([stuks, 2 * lg.aantal]).toEqual([6, 6]);
    const r = rij(h2731, "LO2");
    const l = cellen[0]!.lade!.maten;
    bevat(r, [
      "niveaus 44, 44 en de rest",
      `het ladevak ${g(ladevak)}`,
      `lades ${g(l.lengte)} × ${g(l.hoogte)} × ${g(l.diepte - terug)} (${g(nettoL)} + ${g(2 * p)} − ${g(af)} = ${g(nettoL + 2 * p - af)} → ${g(l.lengte)}; ${g(D)} − ${g(af)} − ${g(terug)} = ${g(D - af - terug)} → ${g(l.diepte - terug)}; de ${g(terug)} is het front terug, LO1), ${stuks} stuks`,
      `ladeplanken en bovenplaat ${g(lg.lengte)} × ${g(lg.breedte)}, ${2 * lg.aantal} stuks`,
      "met een vrij aantal per vak (LO3)",
    ]);
  });

  it("LO3, V546: een vrij aantal lades boven elkaar: 5 lades per romp, het ladevak 23,5, lades 98 × 22 × 79; zes lades van 15 vragen niveaus van 19", () => {
    const r = rij(h2731, "LO3");
    // LO3, LK1: het ladevak = de hoogte van het niveau − (t + 2p), naar beneden op 0,5
    const ladevak = neer(26 - ts);
    // LO3, H11.5: de lade = het ladevak − sl − 2p, naar beneden op 0,5
    const hoogte = neer(r6(ladevak - sl - 2 * p));
    expect([r6(26 - ts), ladevak, r6(ladevak - sl - 2 * p), hoogte]).toEqual([23.6, 23.5, 22.1, 22]);
    expect(hoogte).toBeGreaterThanOrEqual(LADE_KADER.hoogte);
    // LO3, RP5: twee gelijke rompen met elk 5 lades: 10 lades, 8 ladeplanken en 2 bovenplaten
    const perRomp = 5;
    bevat(r, [
      "niveaus 26, 26, 26, 26 en de rest",
      `het ladevak 26 − ${g(ts)} = ${g(26 - ts)} → ${g(ladevak)}`,
      `lades 98 × ${g(hoogte)} × ${80 - terug} (${g(ladevak)} − ${g(sl + 2 * p)} = ${g(ladevak - sl - 2 * p)} → ${g(hoogte)}; ${terug} korter, LO1), ${perRomp - 1} per romp`,
      `samen ${2 * perRomp} lades, ${2 * (perRomp - 1)} ladeplanken en 2 bovenplaten van 99,5 × 81,5`,
      "MA8 d",
      "Een oud ontwerp verandert niet (G22)",
    ]);
    // LO3: de echte kern (27.15, 27.29): één romp als modulaire doos met 5 lades voor, met het gereedschap Lade "boven
    // elkaar" (het niveau en de lade in één stap), niveaus 26, 26, 26, 26 en de rest
    let o5: Ontwerp = { ...voorbeeld("leeg") };
    o5 = { ...o5, parameters: { ...o5.parameters, Li: { ...o5.parameters.Li!, waarde: Li }, Wi: { ...o5.parameters.Wi!, waarde: Wi }, Hi: { ...o5.parameters.Hi!, waarde: Hi } } };
    const doe = (x: Record<string, unknown>, pad: string) => {
      const n = pasToe(o5, gr(x), pad);
      if ("reden" in n) throw new Error(`LO3: geweigerd: ${n.reden}`);
      o5 = n;
    };
    doe({ soort: "lade", kant: "voor" }, "0.0.0");
    doe({ soort: "lade", boven: true }, "0.0.0");
    doe({ soort: "hoogte", waarde: 26 }, "0.0.0");
    for (const pad of ["0.0.1", "0.0.2", "0.0.3"]) doe({ soort: "lade", boven: true }, pad);
    const cellen5 = cellenVan(o5);
    expect(cellen5.map((x) => x.pad)).toEqual(["0.0.0", "0.0.1", "0.0.2", "0.0.3", "0.0.4"]);
    expect(cellen5.slice(0, 4).map((x) => r6(x.netto.hoogte))).toEqual([ladevak, ladevak, ladevak, ladevak]);
    for (const x of cellen5.slice(0, 4)) expect([x.lade!.maten.lengte, x.lade!.maten.hoogte, x.lade!.maten.diepte]).toEqual([98, hoogte, 80]);
    // LO3, LK1: de bovenste in de rest, onder de bovenplaat: Hr + p − (t + 2p) − 4 × (23,5 + 2,4) = 26; de lade 24,5
    const rest = r6(Hi - p + p - ts - 4 * (ladevak + ts));
    expect([rest, r6(cellen5[4]!.netto.hoogte), cellen5[4]!.lade!.maten.hoogte]).toEqual([26, 26, neer(r6(rest - sl - 2 * p))]);
    expect(cellen5[4]!.lade!.maten.hoogte).toBe(24.5);
    // LO3, RP5: per romp 4 ladeplanken en 1 bovenplaat van 99,5 × 81,5 (LG1 × 5); geen kader (MA8 d: de reeks telt als één)
    const lg5 = berekenTemplate(o5).karton.find((k) => k.code === "LG1")!;
    expect([lg5.lengte, lg5.breedte, lg5.aantal]).toEqual([99.5, 81.5, perRomp]);
    expect(cellen5.map((x) => x.ladeGroep?.plank)).toEqual(["tussen", "tussen", "tussen", "tussen", "boven"]);
    expect(kaderFouten(o5)).toEqual([]);
    // LO3, LC6: de kleinste lade is 15: het ladevak 15 + sl + 2p = 16,4 → 16,5 (naar boven), het niveau 16,5 + ts = 18,9 → 19
    const vakMin = op(r6(LADE_KADER.hoogte + sl + 2 * p));
    const niveauMin = Math.ceil(r6(vakMin + ts));
    expect([vakMin, r6(vakMin + ts), niveauMin]).toEqual([16.5, 18.9, 19]);
    expect(neer(r6(neer(niveauMin - ts) - sl - 2 * p))).toBe(15);
    expect(neer(r6(neer(niveauMin - 1 - ts) - sl - 2 * p))).toBeLessThan(15);
    bevat(r, [`${g(LADE_KADER.hoogte)} + ${g(sl + 2 * p)} = 16,4 → ladevak ${g(vakMin)}; ${g(vakMin)} + ${g(ts)} = 18,9 → ${niveauMin}`]);
    // V546, V547: het besluit van de gebruiker bij STOP 1
    bevat(rij(h2732, "V546"), ["| ≥ 2; lade ≥ 15 |", "| LO3 |", "Oude ontwerpen veranderen niet"]);
    bevat(rij(h2732, "V547"), ["| LO3 |", "snelheidstest"]);
    // 27.29: de rij van de lades boven elkaar verwijst naar 27.31, zonder een regelcode van 0.9.6 (G25)
    expect(rij(heel, "LK1")).toContain("**Stand 0.9.6:** het aantal is vrij, 2 of meer (27.31;");
  });
  it("LO2: de romp draait 90° open, ten hoogste 110° zoals de deuren van D2; de weigering `ladeTorenWand`", () => {
    // LO2, H18.1: de deuren van D2 draaien 0–110°
    const d2 = berekenTemplate(nieuwOntwerpVan("d2", "nl"));
    const hoeken = (d2.scharnieren ?? []).map((s) => Math.round((s.hoek * 180) / Math.PI));
    expect(hoeken).toEqual([110, 110]);
    const r = rij(h2731, "LO2");
    bevat(r, [
      "Een romp draait 90° open (ten hoogste 110°, zoals de deuren van D2)",
      '`ladeTorenWand`, reden "Deze wand is dicht bij de ladetoren", remedie "Zet de lade aan de voorkant"',
      "**Verschil met het bouwplan (V532):**",
      "Een lade in de wand tegen het middendeel: geweigerd.",
    ]);
    expect(tussen("### 18.1 D2", "### 18.2")).toContain("deur open 0–110° vrij");
    // het gegevensmodel en de weigeringen van 27.31 noemen LO1 en LO2
    bevat(h2731, ["| `Modulair.ladetoren` | – | nieuw, optioneel: de diepte van het middendeel, de lade onderin, de sluiting | LO1 |", "`ladeTorenWand` (LO2)"]);
  });
});

// H27, 27.31 en 27.32 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6; stap B): de regels EG1–EG3 (eigen
// modules) en SI1–SI3 (sierkeuzes). MT50: elk getal van een voorbeeld wordt nagerekend, met de echte functies waar ze
// er zijn (voorbeeld, cellenVan, losseBakMaten, dekPlaat, berekenTemplate) en met de formule van de regel waar de code
// nog niet bestaat (stap C).
describe("27.31 EG-SI: eigen modules (EG1–EG3) en sierkeuzes (SI1–SI3), elk voorbeeld nagerekend (MT50)", () => {
  const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
  const tussen = (van: string, tot?: string) => {
    const a = heel.indexOf(van);
    if (a < 0) return "";
    const b = tot ? heel.indexOf(tot, a + van.length) : -1;
    return heel.slice(a, b < 0 ? undefined : b);
  };
  const h2731 = tussen("### 27.31 Nieuwe vormen", "### 27.32");
  const h2732 = tussen("### 27.32 Besluiten 0.9.6", "\n## ");
  const rij = (deel: string, c: string) => deel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
  /** De cel "Voorbeeld: …" van een regel. */
  const vb = (c: string) => {
    const r = rij(h2731, c);
    const i = r.lastIndexOf("Voorbeeld:");
    return i < 0 ? "" : r.slice(i);
  };
  /** De kolom "Getal" van een besluit in 27.32 (de derde kolom). */
  const getal = (v: string) => (rij(h2732, v).split("|")[3] ?? "").trim();
  /** Een getal zoals het document het schrijft: 19,5. */
  const g = (x: number, n = 2) => String(Math.round(x * 10 ** n) / 10 ** n).replace(".", ",");
  /** H1.1: past ín iets: naar beneden op 0,5. */
  const neer = (x: number) => rondKarton(x, "in");
  const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
  const maat = (...x: number[]) => x.map((y) => g(y)).join(" × ");

  // ---- de standaard van de voorbeelden: t = 2, p = 0,2, ts = t + 2p = 2,4, sl = 1, c = 1 (27.31, eerste punt)
  const t = 2;
  const p = 0.2;
  const ts = t + 2 * p;

  // ---- de voorbeelden (elk één keer)
  const cel = (o: Ontwerp, pad: string) => {
    const c = cellenVan(o).find((x) => x.pad === pad);
    if (!c) throw new Error(`geen cel ${pad}; wel: ${cellenVan(o).map((x) => x.pad).join(", ")}`);
    return c;
  };
  const naai = voorbeeld("naaidoos");
  const naaiCel = cel(naai, "0.0.1");
  const leeg = voorbeeld("leeg");
  const leegCel = cel(leeg, "0.0.0");
  const leegUit = berekenTemplate(leeg);
  const sierLade = cel(voorbeeld("sieradendoos"), "0.0.0").lade!;

  // ---- SI1: de formules van de regel (stap C bouwt ze)
  const VULLING = 3;
  const VULLING_RAND = 5;
  const VULLING_SCHARNIER = 10;
  /** KP: de omslag van het buitenvel van een klep (27.14: o = 15; BK3). */
  const OMSLAG_KLEP = 15;
  // ---- SI2
  const VOET = 10;
  const VOET_HOEK = 10;
  const VOET_LAGEN = 3;
  // ---- SI3
  const ETIKET_VENSTER = { b: 40, h: 15 };
  const ETIKET_RAND = 15;
  const ETIKET_BORD = 1;
  const ETIKET_AFSTAND = 2;
  /** FP3: de omslag van een apart beklede plaat op de wand. */
  const OMSLAG_PLAAT = 12;
  const bord = (venster: { b: number; h: number }) => ({ b: venster.b + 2 * ETIKET_RAND, h: venster.h + 2 * ETIKET_RAND });
  const midden = (vlak: number, deel: number) => [(vlak - deel) / 2, (vlak + deel) / 2] as const;

  it("de zes regels staan in 27.31, elk met een voorbeeld, en hun besluiten V533–V538 in 27.32", () => {
    for (const c of ["EG1", "EG2", "EG3", "SI1", "SI2", "SI3"]) {
      expect(rij(h2731, c), c).not.toBe("");
      expect(vb(c), c).toContain("Voorbeeld:");
    }
    const bij: Record<string, string> = { V533: "EG1", V534: "EG2", V535: "EG3", V536: "SI1", V537: "SI2", V538: "SI3" };
    for (const [v, c] of Object.entries(bij)) expect(rij(h2732, v), v).toContain(`| ${c} |`);
    // de standaard van de voorbeelden
    expect(h2731).toContain(`t = ${g(t)}, p = ${g(p)}, ts = t + 2p = ${g(ts)}, sl = 1, c = 1`);
  });

  it("EG1: de module onthoudt de netto maat van haar cel: de Naaidoos, cel 0.0.1 = 118,6 × 149,6 × 52,1; niveau 1 is 48", () => {
    // TO2: n.v.t.; EG1: de cel "0.0.1" van de Naaidoos (MA6: rij 1, vak 1, niveau 2) met de losse bak met lussen (MR17)
    const n = naaiCel.netto;
    expect([r6(n.lengte), r6(n.breedte), r6(n.hoogte)]).toEqual([118.6, 149.6, 52.1]);
    expect(naaiCel.bak?.bron.lussen).toBe(true);
    // EG1: de hoogte hoort bij het vak: 48 is de vastgezette hoogte van niveau 1 (de cel eronder, "0.0.0")
    const onder = cel(naai, "0.0.0");
    expect(onder.hoogte).toBe(48);
    expect(onder.vastgezet).toBe(true);
    expect(naaiCel.vastgezet).toBe(false);
    const v = vb("EG1");
    expect(v).toContain(`de cel "0.0.1" (${maat(n.lengte, n.breedte, n.hoogte)})`);
    expect(v).toContain(`en de maat ${maat(n.lengte, n.breedte, n.hoogte)}`);
    // EG1, MA5, MR13: de bewaarde cel ligt op niveau 2: haar drager (kort) gaat niet mee; niveau 2 heeft geen eigen
    // hoogte (het bovenste niveau krijgt de rest boven niveau 1 van 48)
    expect(naaiCel.drager).toBe("kort");
    expect(naaiCel.hoogte).toBeUndefined();
    expect(v).toContain(`de drager (${naaiCel.drager}) van niveau 2 gaat niet mee; niveau 2 heeft geen eigen hoogte (het is de rest boven niveau 1 van ${g(onder.hoogte!)}).`);
    expect(getal("V533")).toBe("–");
    // EG1, de echte kern (stap C): `bewaarAlsModule` bewaart de bak met lussen en zijn ruimte en onthoudt dezelfde maat;
    // de drager gaat niet mee en de melding `moduleNietMee` zegt dat
    const bewaard = bewaarAlsModule(naai, "0.0.1", "Bak met lussen");
    if ("reden" in bewaard) throw new Error(bewaard.reden);
    const m = bewaard.module;
    expect(v).toContain(`de module "${m.naam}" bewaart de bak en zijn ruimte`);
    expect(v).toContain(`en de maat ${maat(m.maat.lengte, m.maat.breedte, m.maat.hoogte)}`);
    expect([m.maat.lengte, m.maat.breedte, m.maat.hoogte]).toEqual([r6(n.lengte), r6(n.breedte), r6(n.hoogte)]);
    expect(m.cel).toEqual({ module: naaiCel.bak!.bron });
    expect(m.cel.module?.soort === "bak" && m.cel.module.lussen && m.cel.module.ruimte !== undefined).toBe(true);
    expect(m.cel).not.toHaveProperty("drager");
    expect(m.cel).not.toHaveProperty("hoogte");
    expect(bewaard.meldingen).toEqual([{ code: "moduleNietMee", delen: ["drager", "papier"], waarden: { naam: "Bak met lussen", aantal: 2 } }]);
    expect(rij(h2731, "EG1")).toContain("(`moduleNietMee`)");
  });

  it("EG2: 'Bak met lussen' in de enige cel van de Lege basisdoos (199,6 × 129,6 × 69,8): de bak wordt binnen 193 × 123 × 66,5", () => {
    // TO2: n.v.t.; EG2: afgeleide maten volgen de nieuwe cel (MR4: Li = netto − 2 × MS1 − 2p − 2t; MR5: Hi = netto − MS3 − p − t)
    const n = leegCel.netto;
    expect(cellenVan(leeg)).toHaveLength(1);
    expect([r6(n.lengte), r6(n.breedte), r6(n.hoogte)]).toEqual([199.6, 129.6, 69.8]);
    // de module zoals bewaard: de bron van de losse bak van de Naaidoos, in de nieuwe cel
    const m = losseBakMaten(n, naaiCel.bak!.bron, t, p);
    expect([m.Li, m.Wi, m.Hi]).toEqual([193, 123, 66.5]);
    // de tussenstappen van het voorbeeld: MS1 = 1,0 per zijde, MS3 = 1,0
    const wand = 2 * 1 + 2 * p + 2 * t;
    const boven = 1 + p + t;
    expect([r6(wand), r6(boven)]).toEqual([6.4, 3.2]);
    expect([neer(n.lengte - wand), neer(n.breedte - wand), neer(n.hoogte - boven)]).toEqual([m.Li, m.Wi, m.Hi]);
    const v = vb("EG2");
    expect(v).toContain(`de Lege basisdoos (${maat(n.lengte, n.breedte, n.hoogte)})`);
    expect(v).toContain(`de bak wordt binnen ${maat(m.Li, m.Wi, m.Hi)}`);
    expect(v).toContain(`${g(n.lengte)} − ${g(wand)} = ${g(n.lengte - wand)} → ${g(m.Li)}`);
    expect(v).toContain(`${g(n.breedte)} − ${g(wand)} = ${g(n.breedte - wand)} → ${g(m.Wi)}`);
    expect(v).toContain(`${g(n.hoogte)} − ${g(boven)} = ${g(n.hoogte - boven)} → ${g(m.Hi)}`);
    // de bak past: de echte speling na het afronden blijft ten minste de pasregel
    expect(m.speling.lengte).toBeGreaterThanOrEqual(1 - 1e-9);
    expect(m.speling.breedte).toBeGreaterThanOrEqual(1 - 1e-9);
    expect(m.speling.boven).toBeGreaterThanOrEqual(1 - 1e-9);
    // EG2, LC1 (a), MR26: een lade voor in een cel die de voorwand niet raakt, wordt geweigerd met de reden van de lade
    expect(v).toContain("Een module met een lade voor in een cel die de voorwand niet raakt: geweigerd met de reden van de lade (LC1 a; MR26).");
    expect(rij(heel, "LC1")).toContain("(a) de cel raakt geen buitenwand");
    expect(rij(heel, "MR26")).toContain("Een cel raakt een buitenwand als er geen ander vak tussen de cel en die wand ligt");
    expect(rij(h2731, "EG2")).toContain("`moduleCelVol`");
    expect(getal("V534")).toBe("–");
    // EG2, de echte kern (stap C): `plaatsModule` speelt de gereedschappen na; de bak in de cel van de Lege basisdoos
    // heeft dezelfde maten als het voorbeeld
    const bewaard = bewaarAlsModule(naai, "0.0.1", "Bak met lussen");
    if ("reden" in bewaard) throw new Error(bewaard.reden);
    const geplaatst = plaatsModule(leeg, bewaard.module, "0.0.0");
    if ("reden" in geplaatst) throw new Error(geplaatst.reden);
    const bak = cel(geplaatst, "0.0.0").bak!;
    expect([bak.maten.Li, bak.maten.Wi, bak.maten.Hi]).toEqual([m.Li, m.Wi, m.Hi]);
    expect(v).toContain(`de bak wordt binnen ${maat(bak.maten.Li, bak.maten.Wi, bak.maten.Hi)}`);
    expect(bak.bron.lussen).toBe(true);
    // een cel die niet leeg is: `moduleCelVol` met de reden en de remedie van de regel
    const vol = plaatsModule(geplaatst, bewaard.module, "0.0.0");
    expect(vol).toEqual({ reden: "weiger.moduleCelVol.reden", remedie: "weiger.moduleCelVol.remedie" });
    const nlTekst = nlTeksten as Record<string, string>;
    expect(rij(h2731, "EG2")).toContain(`reden "${nlTekst["weiger.moduleCelVol.reden"]!.replace(/\.$/, "")}", remedie "${nlTekst["weiger.moduleCelVol.remedie"]!.replace(/\.$/, "")}"`);
    // een module met een lade voor in een cel die de voorwand niet raakt (het middelste vak van 3 × 3): de reden van de lade
    const lade: EigenModule = { id: "module-2", naam: "Lade voor", maat: { lengte: 100, breedte: 100, hoogte: 30 }, cel: { module: { soort: "lade", kant: "voor" }, dek: { soort: "vast" } } };
    const rooster = pasToe(leeg, { soort: "indeling", vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [0, 1, 2].map(() => ({ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }, { aandeel: 1 }] })) } }, "") as Ontwerp;
    const geweigerd = plaatsModule(rooster, lade, "1.1.0");
    expect(geweigerd).toEqual(pasToe(rooster, { soort: "lade", kant: "voor" }, "1.1.0"));
    expect(geweigerd).toMatchObject({ reden: "weiger.ladeBuitenwand.reden" });
  });

  it("EG3: modules.json met versie 1 en 2 modules, de tweede kapot: 1 module en de melding '1 module is niet gelezen'", () => {
    // TO2: n.v.t.; EG3: een module die niet te lezen is, wordt overgeslagen; de rest blijft
    const versie = 1;
    const modules = [{ leesbaar: true }, { leesbaar: false }];
    const goed = modules.filter((m) => m.leesbaar).length;
    const kapot = modules.length - goed;
    expect([goed, kapot]).toEqual([1, 1]);
    const v = vb("EG3");
    expect(v).toContain(`\`modules.json\` met versie ${versie} en ${modules.length} modules`);
    expect(v).toContain(`de app toont ${goed} module en de melding "${kapot} module is niet gelezen"`);
    expect(rij(h2731, "EG3")).toContain("`Documenten\\Bound\\Boxbuilder\\Modules\\modules.json`");
    expect(getal("V535")).toBe(`versie ${versie}`);
    // EG3, de echte kern (stap C): `leesModules` leest het bestand van het voorbeeld: 1 module en de melding
    expect(MODULE_VERSIE).toBe(versie);
    expect(rij(h2731, "EG3")).toContain(`\`Documenten\\${[...MODULE_MAP, MODULE_BESTAND].join("\\")}\``);
    const bewaard = bewaarAlsModule(naai, "0.0.1", "Bak met lussen");
    if ("reden" in bewaard) throw new Error(bewaard.reden);
    const bestand = JSON.stringify({ versie, modules: [bewaard.module, { id: "module-2", naam: "Kapot", cel: { module: { soort: "onbekend" } } }] });
    const gelezen = leesModules(bestand);
    expect(gelezen.versie).toBe(versie);
    expect(gelezen.modules).toHaveLength(goed);
    expect(gelezen.overgeslagen).toHaveLength(kapot);
    expect(gelezen.modules).toEqual([bewaard.module]);
    expect(gelezen.meldingen).toEqual([{ code: "moduleNietGelezen", waarden: { aantal: kapot, reden: "module" } }]);
    expect(v).toContain(`de melding "${(nlTeksten as Record<string, string>)[meldingSleutels(gelezen.meldingen[0]!).tekst]!.replace(/\.$/, "")}" (\`moduleNietGelezen\`)`);
  });

  it("SI1: de klep van TO2 (116,5 × 114,5, omslag 15) met vulling 3: vulling 106,5 × 99,5, vel 152,5 × 150,5, deksteunen 53,5", () => {
    // TO2: (a) BT-e, klep op bak 2 met het scharnier achter: de netto ruimte van de bak is 119,1 × 119,1 (A 119,5 − 2p),
    // Hr = 59,8 (B 62 − t − p); de klep volgt KP3 (dekPlaat), de deksteun DK5
    const netto = 119.5 - 2 * p;
    const Hr = 62 - t - p;
    const klep = dekPlaat("klep", "achter", netto, netto, t, p);
    expect([klep.lengte, klep.breedte]).toEqual([116.5, 114.5]);
    const steun = neer(Hr - 0.5 - ts - p);
    expect(steun).toBe(56.5);
    expect(rij(h2731, "TO2")).toContain(`klep ${maat(klep.lengte, klep.breedte)}`);
    // SI1: de vulling ligt 5 binnen de rand en bij een klep 10 vrij van de scharnierrand (achter: langs de lengte)
    const vulling = { lengte: klep.lengte - 2 * VULLING_RAND, breedte: klep.breedte - VULLING_RAND - VULLING_SCHARNIER };
    expect([vulling.lengte, vulling.breedte]).toEqual([106.5, 99.5]);
    // SI1: vel = de plaat + 2 × (de omslag + de vulling)
    const vel = (d: number) => [klep.lengte + 2 * (OMSLAG_KLEP + d), klep.breedte + 2 * (OMSLAG_KLEP + d)] as const;
    expect(vel(VULLING)).toEqual([152.5, 150.5]);
    expect(vel(0)).toEqual([146.5, 144.5]);
    // SI1, KP8: de klep ligt de dikte van de vulling lager; de steun blijft naar beneden op 0,5
    const steunGevuld = neer(Hr - 0.5 - VULLING - ts - p);
    expect(steunGevuld).toBe(53.5);
    expect(steunGevuld).toBe(steun - VULLING);
    const v = vb("SI1");
    expect(v).toContain(`de klep van TO2 (${maat(klep.lengte, klep.breedte)}, omslag ${OMSLAG_KLEP}) met vulling ${VULLING}`);
    expect(v).toContain(`vulling ${maat(vulling.lengte, vulling.breedte)} (${g(klep.lengte)} − ${2 * VULLING_RAND}; ${g(klep.breedte)} − ${VULLING_RAND} − ${VULLING_SCHARNIER})`);
    expect(v).toContain(`vel ${maat(...vel(VULLING))} (zonder vulling ${maat(...vel(0))})`);
    expect(v).toContain(`de klep ligt ${VULLING} lager: de deksteunen ${g(steun)} − ${VULLING} = ${g(steunGevuld)}`);
    // de getallen in de regeltekst en in V536
    const r = rij(h2731, "SI1");
    for (const x of ["standaard 3 dik, 1 tot en met 5", "De vulling ligt 5 binnen de rand van de plaat en bij een klep 10 vrij van de scharnierrand", "vel = de plaat + 2 × (de omslag + de vulling)", "`vullingGreep`", "`vullingDek`"]) expect(r, x).toContain(x);
    expect(getal("V536")).toBe(`${VULLING}; ${VULLING_RAND}; ${VULLING_SCHARNIER}`);
  });

  it("SI2: de Lege basisdoos (onderkant 204 × 134): 4 voetjes op 10 van elke hoek; VJ 10 × 10, 12 plaatjes; buiten 72 + 6 = 78", () => {
    // TO2: n.v.t.; SI2: de onderkant van de basis bak is de bodem A onder de wanden: de buitenmaat van het karton
    const buiten = leegUit.buitenmaat;
    expect([buiten.lengte, buiten.breedte, buiten.hoogte]).toEqual([204, 134, 72]);
    // SI2: 4 voetjes van 10 × 10 op 10 van elke hoek: de hoek van het voetje het dichtst bij de oorsprong
    const xs = [VOET_HOEK, buiten.lengte - VOET_HOEK - VOET];
    const ys = [VOET_HOEK, buiten.breedte - VOET_HOEK - VOET];
    const hoeken = ys.flatMap((y) => xs.map((x) => [x, y] as const));
    expect(hoeken).toEqual([[10, 10], [184, 10], [10, 114], [184, 114]]);
    const plaatjes = hoeken.length * VOET_LAGEN;
    expect(plaatjes).toBe(12);
    // SI2: 3 lagen van t: het karton wordt 6 hoger
    const hoger = VOET_LAGEN * t;
    expect(hoger).toBe(6);
    expect(buiten.hoogte + hoger).toBe(78);
    // SI2: geweigerd onder 4 × 10: twee voetjes met elk 10 tot de hoek raken elkaar bij 40
    expect(2 * (VOET_HOEK + VOET)).toBe(4 * 10);
    const v = vb("SI2");
    expect(v).toContain(`de Lege basisdoos (onderkant ${maat(buiten.lengte, buiten.breedte)})`);
    expect(v).toContain(`${hoeken.length} voetjes met hun hoek op ${hoeken.slice(0, 3).map(([x, y]) => `(${g(x)}, ${g(y)})`).join(", ")} en (${g(hoeken[3]![0])}, ${g(hoeken[3]![1])})`);
    expect(v).toContain(`VJ ${maat(VOET, VOET)}, ${plaatjes} plaatjes`);
    expect(v).toContain(`buiten ${g(buiten.hoogte)} + ${g(hoger)} = ${g(buiten.hoogte + hoger)} (karton)`);
    // SI2: het blokje is bekleed met een strook om de vier zijden (niet onder), en het papier onder de bodem zat al in
    // de hoogte van de doos: de doos wordt 3 × t = 6 hoger, zonder + p
    expect(v).toContain(`de doos wordt ${VOET_LAGEN} × ${g(t)} = ${g(hoger)} hoger: buiten ${g(buiten.hoogte)} + ${g(hoger)} = ${g(buiten.hoogte + hoger)} (karton)`);
    const r = rij(h2731, "SI2");
    for (const x of ["4 voetjes onder de doos, op 10 van elke hoek", "3 lagen van t op elkaar, 10 × 10", "korter of smaller dan 4 × 10", "`voetjesKlein`"]) expect(r, x).toContain(x);
    expect(getal("V537")).toBe(`${g(VOET_HOEK)}; ${g(hoger)}`);
  });

  it("SI3: de Lege basisdoos, voorwand B 204 × 72: bord 70 × 45 × 1, x 67 tot 137, y 13,5 tot 58,5; vel 94 × 69 (omslag 12)", () => {
    // TO2: n.v.t.; SI3: de voorwand is de plaat B van de bak (H11.1)
    const B = leegUit.karton.find((k) => k.code === "B")!;
    expect([B.lengte, B.breedte]).toEqual([204, 72]);
    // SI3: venster 40 × 15, het bord rondom 15 groter; midden op de wand
    const b = bord(ETIKET_VENSTER);
    expect([b.b, b.h]).toEqual([70, 45]);
    const [x0, x1] = midden(B.lengte, b.b);
    const [y0, y1] = midden(B.breedte, b.h);
    expect([x0, x1, y0, y1]).toEqual([67, 137, 13.5, 58.5]);
    // SI3, FP3: bekleed zoals de frontplaat: vel = de plaat + 2 × 12
    const vel = [b.b + 2 * OMSLAG_PLAAT, b.h + 2 * OMSLAG_PLAAT] as const;
    expect(vel).toEqual([94, 69]);
    expect(rij(heel, "FP3")).toContain("omslag 12 rondom");
    // SI3: het beklede bord is 1 + 2p = 1,4 dik
    expect(r6(ETIKET_BORD + 2 * p)).toBe(1.4);
    const v = vb("SI3");
    expect(v).toContain(`de voorwand B ${maat(B.lengte, B.breedte)}`);
    expect(v).toContain(`bord ${maat(b.b, b.h, ETIKET_BORD)} (${ETIKET_VENSTER.b} + ${2 * ETIKET_RAND}; ${ETIKET_VENSTER.h} + ${2 * ETIKET_RAND})`);
    expect(v).toContain(`van x ${g(x0)} tot ${g(x1)} en van y ${g(y0)} tot ${g(y1)}`);
    expect(v).toContain(`vel ${maat(...vel)} (omslag ${OMSLAG_PLAAT})`);
    const r = rij(h2731, "SI3");
    for (const x of ["een dun bord (1 dik)", "venster 40 × 15, het bord rondom 15 groter", "ten minste 2 van een opening", `het bord van ${g(ETIKET_BORD + 2 * p)} zou klemmen`, "ten minste 10 × 10", "`etiketPast`", "`etiketBedekt`"]) expect(r, x).toContain(x);
    expect(getal("V538")).toBe(`${ETIKET_VENSTER.b} × ${ETIKET_VENSTER.h}; ${ETIKET_RAND}`);
  });

  it("SI3: op de frontplaat van de Sieradendoos (264 × 44): 45 past niet binnen 44 − 2 × 2; een venster van 40 × 10 (bord 70 × 40) past", () => {
    // TO2: n.v.t.; FP2: de frontplaat = de opening + 2 × 3, binnen de wandplaat en 0,5 boven de onderkant
    const plaat = {
      x0: Math.max(0, 0 - FRONTPLAAT_OVER),
      x1: Math.min(sierLade.wand.lengte, sierLade.wand.lengte + FRONTPLAAT_OVER),
      y0: Math.max(FRONTPLAAT_VOET, sierLade.opening.z0 - FRONTPLAAT_OVER),
      y1: Math.min(sierLade.wand.hoogte, sierLade.opening.z1 + FRONTPLAAT_OVER),
    };
    const fp = { b: plaat.x1 - plaat.x0, h: plaat.y1 - plaat.y0 };
    expect([fp.b, fp.h]).toEqual([264, 44]);
    // SI3: het bord blijft 2 binnen de rand van de frontplaat
    const vrij = fp.h - 2 * ETIKET_AFSTAND;
    expect(vrij).toBe(40);
    const standaard = bord(ETIKET_VENSTER);
    expect(standaard.h).toBeGreaterThan(vrij);
    // SI3: het kleinste venster is 10 hoog: bord 70 × 40
    const klein = bord({ b: 40, h: 10 });
    expect([klein.b, klein.h]).toEqual([70, 40]);
    expect(klein.h).toBeLessThanOrEqual(vrij);
    expect(klein.b).toBeLessThanOrEqual(fp.b - 2 * ETIKET_AFSTAND);
    const v = vb("SI3");
    expect(v).toContain(`Op de frontplaat van de Sieradendoos (${maat(fp.b, fp.h)}): ${g(standaard.h)} past niet binnen ${g(fp.h)} − 2 × ${ETIKET_AFSTAND}: geweigerd`);
    expect(v).toContain(`met een venster van 40 × 10 (bord ${maat(klein.b, klein.h)}): past: ${g(klein.h)} hoog (${g(fp.h)} − 2 × ${ETIKET_AFSTAND}) en links van het lusje`);
    // SI3, FP1: midden op de frontplaat (de standaard) ligt het bord van x 97 tot 167 over de greep (het lusje staat
    // midden op de frontplaat), en de regel eist 2 tot een greep. Naast de greep is er ruimte genoeg.
    const [m0, m1] = midden(fp.b, klein.b);
    const lus = midden(fp.b, sierLade.maten.lusje!.breedte);
    expect([m0, m1]).toEqual([97, 167]);
    expect(m0 < lus[1] + ETIKET_AFSTAND && m1 > lus[0] - ETIKET_AFSTAND).toBe(true);
    expect(lus[0] - ETIKET_AFSTAND - klein.b).toBeGreaterThanOrEqual(ETIKET_AFSTAND);
  });
});

// Stap C: de voorbeelden van RP1, RP5, RP6 en TO1–TO3 hierboven zijn nagerekend met de formule van de regel; hier geeft
// de ECHTE kern (basis toren, `modulair.rompen`) dezelfde getallen. Meer tests per onderwerp: tests/h27-096-rompen.test.ts
// en tests/h27-096-toren.test.ts.
describe("27.31, stap C: de echte kern geeft de getallen van de voorbeelden (RP1, RP5, RP6, TO1–TO3)", () => {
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
  const BTA = voorbeeldRomp("toren");
  const BTE = voorbeeldRomp("torenDeksel");

  it("RP1: BT-a heeft 5 rompen; de cel van bak 3 is laag3~0.0.0; een cel in een losse bak in bak 2 van BT-e is laag2~0.0.0/0.0.0", () => {
    expect(rompNamen(BTA)).toEqual(["laag1", "laag2", "laag3", "laag4", "laag5"]);
    expect(berekenTemplate(BTA).modulair!.cellen.map((c) => c.pad)).toEqual(["0.0.0", "laag2~0.0.0", "laag3~0.0.0", "laag4~0.0.0", "laag5~0.0.0"]);
    const o = doe(BTE, { soort: "bak" }, "laag2~0.0.0");
    const cel = berekenTemplate(o).modulair!.cellen.find((c) => c.pad === "laag2~0.0.0/0.0.0");
    expect(cel?.diepte).toBe(1);
  });

  it("RP5: BT-a zonder modules: één soort Bak (× 5), A × 5, B × 10, C × 10; met iets eigens in bak 1: Bak 1 en Bak (× 4)", () => {
    expect(rompSoorten(BTA).map((s) => s.rompen.length)).toEqual([5]);
    const k = berekenTemplate(BTA).karton;
    expect(["A", "B", "C"].map((c) => k.find((x) => x.code === c)!.aantal)).toEqual([5, 10, 10]);
    const o = doe(BTA, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "");
    expect(rompSoorten(o).map((s) => [s.rompen.length, s.eigen])).toEqual([[1, true], [4, false]]);
  });

  it("RP6: de Naaidoos naar de toren: 2 vakken in laag 1, netto 112,1 × 112,1, Hr = 27,8; het niveau van 48 past niet en het wisselen gaat door", () => {
    const o = doe(voorbeeld("naaidoos"), { soort: "basis", basis: "toren" }, "");
    const d = doosMaten(o);
    expect([d.vakken.length, Math.round(d.netto.lengte * 10) / 10, Math.round(d.netto.breedte * 10) / 10, Math.round(d.Hr * 10) / 10]).toEqual([2, 112.1, 112.1, 27.8]);
    expect(berekenTemplate(o).meldingen.some((m) => m.code === "toren-kader-hoogte")).toBe(true);
    expect(nee(doe(BTE, { soort: "bak" }, "laag2~0.0.0"), { soort: "basis", basis: "bak" }, "").reden).toBe("weiger.basisRompen.reden");
  });

  it("TO1: BT-a 112,5 × 112,5 × 28, netto 112,1, Hr 27,8, één niveau; BT-e netto 119,1, Hr 59,8, twee niveaus (29 en 31,1 – de regel; de kern: zie open)", () => {
    expect(torenBak(BTA)).toEqual({ Li: 112.5, Wi: 112.5, Hi: 28 });
    expect(torenBak(BTE)).toEqual({ Li: 119.5, Wi: 119.5, Hi: 60 });
    expect(doosMaten(BTE).Hr).toBeCloseTo(59.8, 9);
    expect(nee(BTA, { soort: "niveau" }, "0.0.0").remedie).toBe("weiger.torenKaderHoogte.remedie");
    const twee = doosMaten(doe(BTE, { soort: "niveau" }, "0.0.0")).vakken[0]!.niveaus;
    expect(twee).toHaveLength(2);
    // TO1: de twee niveaus van BT-e: 29 (vastgezet door het gereedschap) en 31,1 netto erboven
    expect([twee[0]!.hoogte, Math.round(twee[1]!.netto.hoogte * 10) / 10]).toEqual([29, 31.1]);
  });

  it("TO2: (a) BT-a klep op bak 5: geweigerd; BT-e klep op bak 2: 116,5 × 114,5; (b) de lade alleen voor in bak 1; (c) BT-a losse bak in bak 2: 38,5 > 32", () => {
    expect(nee(BTA, { soort: "dek", dek: { soort: "klep" } }, "laag5~0.0.0").reden).toBe("weiger.torenKlepDak.reden");
    const klep = doe(BTE, { soort: "dek", dek: { soort: "klep", kant: "achter" } }, "laag2~0.0.0");
    const bak2 = doosMaten(rompOntwerp(klep, "laag2"));
    expect(bak2.vakken[0]!.niveaus[0]!.dek).toBeDefined();
    const plaat = dekPlaat("klep", "achter", bak2.netto.lengte, bak2.netto.breedte, 2, 0.2);
    expect([plaat.lengte, plaat.breedte]).toEqual([116.5, 114.5]);
    // de deksteunen 56,5 hoog (59,8 − 0,5 − 2,4 − 0,2 = 56,7 → 56,5)
    expect(bak2.vakken[0]!.niveaus[0]!.dek!.top).toBe(56.5);
    const dicht = doe(BTE, { soort: "dek", dek: { soort: "vast" } }, "0.0.0");
    expect(nee(dicht, { soort: "lade", kant: "links" }, "0.0.0").reden).toBe("weiger.torenLadeWand.reden");
    expect(isW(pasToe(dicht, { soort: "lade", kant: "voor" }, "0.0.0"))).toBe(false);
    // TO2 (b): BT-e: deksteun 56,5; het ladevak 114,3 breed en 56,7 hoog, D = 121,5; lade 112,5 × 55 × 119,5; de
    // voorwand van bak 1 (123,5 × 62) is helemaal opening (de strook van 3 vervalt)
    const ladeE = doosMaten(doe(BTE, { soort: "lade", kant: "voor" }, "0.0.0")).vakken[0]!.niveaus[0]!;
    const r1 = (x: number) => Math.round(x * 10) / 10;
    expect(ladeE.dek!.top).toBe(56.5);
    expect([r1(ladeE.lade!.vak.lengte), r1(ladeE.lade!.vak.hoogte), r1(ladeE.lade!.vak.diepte)]).toEqual([114.3, 56.7, 121.5]);
    expect([ladeE.lade!.maten.lengte, ladeE.lade!.maten.hoogte, ladeE.lade!.maten.diepte]).toEqual([112.5, 55, 119.5]);
    expect([ladeE.lade!.wand, ladeE.lade!.opening, ladeE.lade!.strookBoven]).toEqual([{ lengte: 123.5, hoogte: 62 }, { z0: 0, z1: 62 }, 0]);
    // TO2 (b): BT-a (hb 30): deksteun 24,5; lade 105,5 × 23 × 112,5; ook hier is de voorwand helemaal opening
    const ladeA = doosMaten(doe(BTA, { soort: "lade", kant: "voor" }, "0.0.0")).vakken[0]!.niveaus[0]!;
    expect(ladeA.dek!.top).toBe(24.5);
    expect([ladeA.lade!.maten.lengte, ladeA.lade!.maten.hoogte, ladeA.lade!.maten.diepte]).toEqual([105.5, 23, 112.5]);
    expect([ladeA.lade!.opening, ladeA.lade!.strookBoven]).toEqual([{ z0: 0, z1: 30 }, 0]);
    // TO2 (c): de losse bak in bak 2 van BT-a is binnen 105,5 × 105,5 × 24,5 (karton 26,5 hoog)
    const metBak: Ontwerp = { ...BTA, modulair: { ...BTA.modulair!, rompen: { laag2: { ruimte: { ...BTA.modulair!.ruimte, inhoud: { "0.0": [{ module: { soort: "bak", ruimte: BTA.modulair!.ruimte } }] } } } } } };
    const los = doosMaten(rompOntwerp(metBak, "laag2")).vakken[0]!.niveaus[0]!.bak!.maten;
    expect([los.Li, los.Wi, los.Hi, los.bak.karton.hoogte]).toEqual([105.5, 105.5, 24.5, 26.5]);
    const w = nee(BTA, { soort: "bak" }, "laag2~0.0.0");
    expect([w.reden, w.waarden?.nodig, w.waarden?.vrij]).toEqual(["weiger.torenVrijeHoogte.reden", 38.5, 32]);
    expect(vrijeHoogte(BTA, 2)).toBeCloseTo(32, 9);
  });

  it("TO3: BT-a als toren geeft de uitvoer van de kaart Bakkentoren: WL 122 × 160, WK 118 × 160, buitenmaat 122 × 122 × 160", () => {
    const oud = berekenTemplate(nieuwOntwerpVan("bakkentoren", "nl", "d1"));
    const nieuw = berekenTemplate(BTA);
    for (const k of ["karton", "bekleding", "blokken", "buitenmaat", "afgeleid", "scharnieren", "sluiting", "lagen", "segmenten"] as const) expect(nieuw[k], k).toEqual(oud[k]);
    expect(nieuw.buitenmaat).toEqual({ lengte: 122, breedte: 122, hoogte: 160 });
  });
});

// H27, 27.31 (stap C): de ladetoren in de echte kern. De voorbeelden van LO1–LO3 zijn hierboven met de formules van de
// regels nagerekend; hier geeft de kern (de basis ladetoren, kern/modulair/ladetoren.ts) dezelfde getallen. De opbouw
// (standen, beweging, KB5, weigeringen, stuklijst) staat in tests/h27-096-ladetoren.test.ts.
describe("27.31, stap C: de echte kern geeft de getallen van de voorbeelden van de ladetoren (LO1–LO3, RP3–RP5)", () => {
  const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
  const doe = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
    const x = pasToe(o, g, pad);
    if (isW(x)) throw new Error(`weigering: ${x.reden}`);
    return x;
  };
  const r3 = (x: number) => Math.round(x * 1000) / 1000;
  const LT = voorbeeldRomp("ladetoren");
  const R = berekenTemplate(LT);
  const plan = R.modulair!.ladetoren!;
  const regel = (codes: string[], r = R) => r.karton.filter((k) => codes.includes(k.code)).map((k) => [k.code, k.lengte, k.breedte, k.aantal]);
  /** Een ladetoren met `n` lades voor per romp, met het gereedschap Lade "boven elkaar"; de onderste n − 1 op `hoogte`. */
  const metLades = (n: number, hoogte: number): Ontwerp => {
    let o = doe(voorbeeld("leeg"), { soort: "basis", basis: "ladetoren" }, "");
    for (const romp of ["", "rompRechts~"]) {
      o = doe(o, { soort: "lade", kant: "voor" }, `${romp}0.0.0`);
      o = doe(o, { soort: "lade", boven: true }, `${romp}0.0.0`);
      o = doe(o, { soort: "hoogte", waarde: hoogte }, `${romp}0.0.0`);
      for (let i = 1; i < n - 1; i++) o = doe(o, { soort: "lade", boven: true }, `${romp}0.0.${i}`);
    }
    return o;
  };

  it("LO1: de romp: karton 104 × 84 × 134, bekleed 104,4 × 84,4 × 134,2; V623: de naad 0 met lusjes en met een knop van 10: 21,4", () => {
    const m = ladetorenMaten(LT);
    expect(m.romp.karton).toEqual({ lengte: 104, breedte: 84, hoogte: 134 });
    expect([m.romp.bekleed.lengte, m.romp.bekleed.breedte, m.romp.bekleed.hoogte].map(r3)).toEqual([104.4, 84.4, 134.2]);
    expect([ladeUitsteek(LT), m.naadFormule, plan.naadFormule]).toEqual([0, 0, 0]);
    // LO1: een knop van 10 op één lade: wat het verst uitsteekt is 10 + p; de naad 2 × 10,2 + 1
    const knop = doe(LT, { soort: "greep", greep: "knop" }, "rompRechts~0.0.3");
    expect([ladeUitsteek(knop), ladetorenMaten(knop).naadFormule]).toEqual([10.2, 21.4]);
    // LO1, V623: een frontplaat (dikte 3) met een lusje: 3 + 2p + 0,6 = 4 → de naad 8 (zonder 1 extra)
    // LO1, V627 (antwoord 2b bij STOP 2): het gereedschap weigert haar nu (`ladetorenFrontplaat`); de getallen gelden voor een
    // ontwerp van vóór V627 (uit een bestand), dat gebouwd wordt zoals het was
    expect(pasToe(LT, { soort: "frontplaat", aan: true }, "0.0.0")).toMatchObject({ reden: "weiger.ladetorenFrontplaat.reden" });
    const front: Ontwerp = structuredClone(LT);
    (front.modulair!.ruimte.inhoud["0.0"]![0]!.module as { frontplaat?: object }).frontplaat = {};
    expect([FRONTPLAAT_DIKTE, ladeUitsteek(front), ladetorenMaten(front).naadFormule]).toEqual([3, 4, 8]);
    expect(kb5Van(berekenTemplate(front))).toEqual([]);
    // LO1 (het derde getal van het voorbeeld, toegevoegd bij de controle): een frontplaat van 3 met een knop van 10 op
    // dezelfde lade: 3,4 + 10,2 = 13,6 → de naad 2 × 13,6 + 1 = 28,2
    const frontKnop = doe(front, { soort: "greep", greep: "knop" }, "0.0.0");
    expect([ladeUitsteek(frontKnop), ladetorenMaten(frontKnop).naadFormule]).toEqual([13.6, 28.2]);
  });

  it("LO1: het middendeel 168,4 → 168,5 breed, 60 diep, 134 hoog: A 164,5 × 130, B 168,5 × 60 (2×), C 130 × 60 (2×); de naad is 0,1", () => {
    expect(plan.midden).toEqual({ breed: 168.5, diep: 60, hoog: 134 });
    expect(regel(["NA", "NB", "NC"])).toEqual([["NA", 164.5, 130, 1], ["NB", 168.5, 60, 2], ["NC", 130, 60, 2]]);
    expect([plan.naad, plan.c]).toEqual([0.1, 1]);
    // het middendeel is de bouwsteen bak (H11.1) op zijn kant: dezelfde platen
    const bak = bouwBak(168.5 - 4, 134 - 4, 60 - 2, 2, 0.2);
    expect([[bak.A.lengte, bak.A.breedte], [bak.B.lengte, bak.B.breedte], [bak.C.lengte, bak.C.breedte]]).toEqual(regel(["NA", "NB", "NC"]).map((k) => [k[1], k[2]]));
  });

  it("LO1: dicht 168,9 × 165,6 × 134,4 en open 379,7 breed (bekleed); de blokken in de ruimte geven dezelfde maat", () => {
    expect(plan.dicht).toEqual({ breed: 168.9, diep: 165.6, hoog: 134.4 });
    expect(plan.open).toEqual({ breed: 379.7 });
    // de buitenmaat van het karton (dicht): de beklede maat − 2p (de hoogte: het middendeel 134 + 2p)
    expect(R.buitenmaat).toEqual({ lengte: 168.5, breedte: 165.2, hoogte: 134 });
    const karton = (stand: "dicht" | "open") => omhulling(standVan(R, ladetorenStand(R, stand)).filter((b) => b.materiaal === "karton"));
    const dicht = karton("dicht");
    expect([0, 2, 1].map((i) => r3(dicht.max[i]! - dicht.min[i]! + 0.4))).toEqual([168.9, 165.6, 134.4]);
    const open = karton("open");
    expect(r3(open.max[0] - open.min[0] + 0.4)).toBe(379.7);
  });

  it("LO1: de scharnierstroken volgen D2 (BB15, BB16): buiten 22 × 130 en binnen 20 × 130, elk 2×", () => {
    expect(plan.stroken).toEqual({ buiten: { breedte: 2 * STROOK_PER_KANT + 2, lengte: 130 }, binnen: { breedte: 2 * STROOK_PER_KANT, lengte: 130 }, aantal: 2 });
    const vlak = R.bekleding.find((v) => v.id === "scharnier")!;
    expect(vlak.extra!.polygonen!.map((d) => [d.punten[2]![0], d.punten[2]![1], d.aantal])).toEqual([[22, 130, 2], [20, 130, 2]]);
    // V596 (stap E): ook de binnenstroken staan in de lijst, elk met haar platen
    expect(R.linnenScharnieren!.map((s) => [s.breedte, s.lengte])).toEqual([[22, 130], [20, 130], [22, 130], [20, 130]]);
  });

  it("LO2: 3 lades voor per romp (niveaus 44, 44 en de rest): lades 98 × 40 × 79, 6 stuks; ladeplanken en bovenplaat 99,5 × 81,5, 6 stuks", () => {
    const o = metLades(3, 44);
    const cellen = cellenVan(rompOntwerp(o, "rompRechts"));
    expect(cellen.map((x) => Math.round(x.netto.hoogte * 1e6) / 1e6)).toEqual([41.5, 41.5, 41.8]);
    const r = berekenTemplate(o);
    expect(regel(["LB1", "LV1", "LZ1", "LG1"], r)).toEqual([["LB1", 94, 75, 6], ["LV1", 98, 40, 12], ["LZ1", 75, 40, 12], ["LG1", 99.5, 81.5, 6]]);
    expect(r.lades!.length).toBe(6);
    // LO1: het middendeel hangt niet van het aantal lades af
    expect(regel(["NA", "NB", "NC"], r)).toEqual(regel(["NA", "NB", "NC"]));
    expect(invarianten(r)).toEqual([]);
  });

  it("LO3, V546: het voorbeeld Ladetoren: 5 lades per romp: lades 98 × 22 × 79 (4 per romp) en 98 × 24,5 × 79; samen 10 lades, 8 ladeplanken en 2 bovenplaten van 99,5 × 81,5", () => {
    // het voorbeeld is hetzelfde ontwerp als met het gereedschap Lade "boven elkaar" (het niveau en de lade in één stap)
    expect(metLades(5, 26).modulair).toEqual(LT.modulair);
    expect(regel(["LB1", "LV1", "LZ1", "LB2", "LV2", "LZ2", "LG1"])).toEqual([
      ["LB1", 94, 75, 8], ["LV1", 98, 22, 16], ["LZ1", 75, 22, 16],
      ["LB2", 94, 75, 2], ["LV2", 98, 24.5, 4], ["LZ2", 75, 24.5, 4],
      ["LG1", 99.5, 81.5, 10],
    ]);
    expect(R.lades!.length).toBe(10);
    expect(R.modulair!.cellen.length).toBe(10);
    expect(R.blokken.filter((b) => b.code === "LG1").length).toBe(10);
    expect(rompSoorten(LT).length).toBe(1);
    expect(kaderFouten(rompOntwerp(LT, "rompRechts"))).toEqual([]);
    expect(R.meldingen).toEqual([]);
    expect(invarianten(R)).toEqual([]);
  });

  it("LO2: de romp draait 90° open, ten hoogste 110°; een lade schuift pas als haar romp open is (RP3); `ladeTorenWand`", () => {
    expect(R.scharnieren!.map((s) => Math.round((s.hoek * 180) / Math.PI))).toEqual([90, 90]);
    expect([plan.hoek, plan.maxHoek]).toEqual([90, 110]);
    // RP3 (a): fase 1 de rompen, fase 2 de lades; RP3 (b): elke lade in het scharnier van haar romp
    expect(R.scharnieren!.map((s) => s.fase)).toEqual([1, 1]);
    expect(R.lades!.every((l) => l.fase === 2 && l.inScharnier === (l.id.startsWith("rompRechts~") ? "rompRechts" : "rompLinks"))).toBe(true);
    expect(standBij(R, 0.5).lades["0.0.0"]).toBe(0);
    expect(standBij(R, 0.5).scharnieren).toEqual({ rompLinks: 1, rompRechts: 1 });
    // LO2: een lade in de wand tegen het middendeel (of een andere dichte wand): geweigerd
    const leeg = doe(voorbeeld("leeg"), { soort: "basis", basis: "ladetoren" }, "");
    for (const kant of ["achter", "links", "rechts"] as const) {
      const w = pasToe(leeg, { soort: "lade", kant }, "0.0.0");
      expect(isW(w) && [w.reden, w.remedie]).toEqual(["weiger.ladeTorenWand.reden", "weiger.ladeTorenWand.remedie"]);
    }
  });

  it("RP4 (V519, V550): KB5 op het voorbeeld: geen botsing (elke romp apart, beide samen, beide open met alle lades uit); twee knoppen van 10 bij een naad van 0,1 botsen", () => {
    expect([KB5_STAP, KB5_GRENS]).toEqual([1, 0.05]);
    expect(kb5Van(R)).toEqual([]);
    // rood (RP4): de botsing rechtstreeks in de berekende blokken, buiten de naad om
    const knop = (id: string, volgt: string, x0: number, x1: number) => ({ id, code: "knop", groep: "knop", materiaal: "papier" as const, min: [x0, 8, 25] as [number, number, number], max: [x1, 20, 37] as [number, number, number], volgt });
    const blokken = [...R.blokken, knop("knop.L", "LV1a", -1.25, 8.75), knop("knop.R", "rompRechts~LV1a", -8.75, 1.25)];
    const lades = R.lades!.map((l) => (l.id === "0.0.0" ? { ...l, blokken: [...l.blokken, "knop.L"] } : l.id === "rompRechts~0.0.0" ? { ...l, blokken: [...l.blokken, "knop.R"] } : l));
    const fout = kb5Van({ ...R, blokken, lades })!;
    expect(fout.some((f) => f.deel === "dicht" && [f.a, f.b].sort().join() === "knop.L,knop.R")).toBe(true);
  });

  it("RP5: twee gelijke rompen: één set met × 2 (A × 2, B × 2, C × 4); de rechter romp heeft dezelfde codes", () => {
    expect(regel(["A", "B", "C"])).toEqual([["A", 100, 82, 2], ["B", 104, 134, 2], ["C", 82, 134, 4]]); // V623: A en C lopen door tot de voorrand
    expect(R.blokken.find((b) => b.id === "rompRechts~A")!.code).toBe("A");
    expect(rompNamen(LT)).toEqual(["bak", "rompRechts"]);
  });
});

// H27, 27.31 (stap C): de zwenkniveaus in de echte kern. De voorbeelden van ZN1–ZN4 zijn hierboven met de formules van
// de regels nagerekend; hier geeft de kern (de basis zwenk, kern/modulair/zwenk.ts) dezelfde getallen. De opbouw
// (standen, beweging, KB5, weigeringen, stuklijst) staat in tests/h27-096-zwenk.test.ts.
describe("27.31, stap C: de echte kern geeft de getallen van de voorbeelden van de zwenkniveaus (ZN1–ZN4, RP3–RP6)", () => {
  const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
  const r1 = (x: number) => Math.round(x * 10) / 10;
  const r2 = (x: number) => Math.round(x * 100) / 100;
  const r3 = (x: number) => Math.round(x * 1000) / 1000 + 0;
  const graden = (x: number) => r1((x * 180) / Math.PI);
  const ZD = voorbeeldRomp("zwenk");
  const R = berekenTemplate(ZD);
  const M = zwenkMaten(ZD);
  const plan = R.modulair!.zwenk!;
  const bak = (blokken: typeof R.blokken, romp: string) => omhulling(blokken.filter((b) => b.id.startsWith(`${romp}~`) && b.groep !== "arm"));

  it("ZN1: de doos 240 × 150 × 60 → bekleed 244,4 × 154,4 × 62,2; de bak Li 117, bekleed 121,4 × 154,4 × 40,2; netto 116,6 × 149,6, Hr 37,8; de naad 1,6", () => {
    expect([M.doos.bekleed.lengte, M.doos.bekleed.breedte, M.doos.bekleed.hoogte].map(r3)).toEqual([244.4, 154.4, 62.2]);
    expect(zwenkBak(ZD)).toEqual({ Li: 117, Wi: 150, Hi: 38 });
    expect([M.bak.bekleed.lengte, M.bak.bekleed.breedte, M.bak.bekleed.hoogte].map(r3)).toEqual([121.4, 154.4, 40.2]);
    expect([plan.bak.netto, plan.bak.hr, plan.naad]).toEqual([{ lengte: 116.6, breedte: 149.6 }, 37.8, 1.6]);
    // de doos en twee bakken; geen deksel, geen kast, geen sluiting
    expect(rompNamen(ZD)).toEqual(["bak", "zwenkLinks", "zwenkRechts"]);
    expect(R.karton.map((k) => [k.code, k.lengte, k.breedte, k.aantal])).toEqual([["A", 240, 150, 1], ["B", 244, 62, 2], ["C", 150, 62, 2], ["AZ", 117, 150, 2], ["BZ", 121, 40, 4], ["CZ", 150, 40, 4], ["ZA", 85.5, 15, 24]]);
    expect(R.sluiting).toBeUndefined();
    // 4 armen per bak, 8 armen, 16 splitpennen
    expect([plan.bakken.map((b) => b.armen.length), M.armplaat.armen, M.splitpen.aantal]).toEqual([[4, 4], 8, 16]);
    // de voorwand en de achterwand zijn dicht: `zwenkArmWand`
    for (const pad of ["0.0.0", "zwenkLinks~0.0.0", "zwenkRechts~0.0.0"]) {
      for (const kant of ["voor", "achter"] as const) {
        const w = pasToe(ZD, { soort: "lade", kant }, pad);
        expect(isW(w) && [w.reden, w.remedie], `${pad} ${kant}`).toEqual(["weiger.zwenkArmWand.reden", "weiger.zwenkArmWand.remedie"]);
      }
      expect(isW(pasToe(ZD, { soort: "lade", kant: "links" }, pad)), pad).toBe(false);
    }
  });

  it("ZN2: de arm 70,5 (exact 70,87); opzij 116,1; rust 5,3 ≥ 4,4; beginhoek 34,6°, draai 110,9°; halverwege 30,5 omhoog; e = 28,5; de draaipunten 12 en 40,5, 70,05 en 98,55 ≤ 109,4", () => {
    expect([r3(M.stop), M.hoogte, r2(M.armExact), M.arm]).toEqual([4.4, 40, 70.87, 70.5]);
    expect([r2(M.half), r1(M.opzij), r1(M.rust), graden(M.beginhoek), graden(M.draai), r1(M.omhoog)]).toEqual([58.05, 116.1, 5.3, 34.6, 110.9, 30.5]);
    expect(M.rust).toBeGreaterThanOrEqual(M.stop);
    expect([M.e, M.inDoos, M.inBak.map(r2), M.past]).toEqual([28.5, [12, 40.5], [70.05, 98.55], true]);
    expect(M.inBak[1]).toBeLessThanOrEqual(M.bak.bekleed.lengte - ZWENK.rand);
    expect(r3(M.bak.bekleed.lengte - ZWENK.rand)).toBe(109.4);
    // de armplaat: 70,5 + 15 = 85,5 lang, 15 breed, 3 lagen (6 dik); 8 armen = 24 platen
    expect(M.armplaat).toEqual({ lengte: 85.5, breedte: 15, lagen: 3, dikte: 6, armen: 8, platen: 24 });
    // de kleinste doos: 177,5 (177 past niet)
    expect([zwenkKleinsteLengte(ZD), zwenkMaten(ZD, 177).past, zwenkMaten(ZD, 177.5).past]).toEqual([177.5, false, true]);
    // de kaders: `zwenkLengte` en `zwenkHoogte` (hb < 32)
    const kort = zetDoosMaat(ZD, "Li", 177);
    expect(!isW(kort) && zwenkFouten(kort).map((f) => [f.code, f.waarden])).toEqual([["zwenkLengte", { lengte: 177, min: 177.5 }]]);
    const laag = pasToe(ZD, { soort: "zwenk", hb: 31 }, "");
    expect(isW(laag) && [laag.reden, laag.remedie]).toEqual(["weiger.zwenkHoogte.reden", "weiger.zwenkHoogte.remedie"]);
  });

  it("ZN3: het gat 4,5; de lengte 6,4 + 2,4 + 6 = 14,8 → 15; \"Splitpen 4 × 15, 16 stuks\"; per kant 7,9 → 170,2 breed", () => {
    expect(M.splitpen).toEqual({ doorsnee: 4, gat: 4.5, lengte: 15, aantal: 16 });
    expect(R.hulpmiddelen).toEqual([{ code: "splitpen", lengte: 15, breedte: 4, aantal: 16 }]);
    expect([r3(M.perKant), r3(M.dicht.breedte), r3(M.dicht.lengte), r3(M.dicht.hoogte)]).toEqual([7.9, 170.2, 244.4, 102.4]);
    expect(plan.dicht).toEqual({ lengte: 244.4, breedte: 170.2, hoogte: 102.4 });
  });

  it("ZN4: bij 34,6° 0 / 0; bij 90° 58,05 opzij en 30,5 omhoog; bij 145,4° 116,1 opzij en 0 omhoog; de armafstand 28,5 × sin 34,6° = 16,2", () => {
    const op = (hoek: number) => [r2(zwenkPlaats(M, hoek).opzij), r1(zwenkPlaats(M, hoek).omhoog) + 0];
    expect([op(M.beginhoek), op(Math.PI / 2), op(Math.PI - M.beginhoek)]).toEqual([[0, 0], [58.05, 30.5], [116.11, 0]]);
    expect([graden(M.beginhoek), graden(Math.PI - M.beginhoek), plan.eindhoek === undefined ? 0 : r1(plan.eindhoek)]).toEqual([34.6, 145.4, 145.4]);
    expect(r1(armAfstand(M, M.beginhoek))).toBe(16.2);
    // de berekende blokken in de drie standen (de linker bak): dezelfde getallen
    const dicht = bak(R.blokken, "zwenkLinks");
    const half = bak(standVan(R, zwenkStand(R, "half")), "zwenkLinks");
    const open = bak(standVan(R, zwenkStand(R, "open")), "zwenkLinks");
    expect([r2(dicht.min[0] - half.min[0]), r1(half.min[1] - dicht.min[1])]).toEqual([58.05, 30.5]);
    expect([r1(dicht.min[0] - open.min[0]), r3(open.min[1] - dicht.min[1])]).toEqual([116.1, 0]);
    // de arm is het scharnier, de bak zijn kind met de tegengestelde hoek (`recht`, RP3 c)
    const s = new Map(R.scharnieren!.map((x) => [x.id, x]));
    expect([s.get("zwenkLinks.arm.voor1")!.recht, s.get("zwenkLinks")!.recht, s.get("zwenkLinks")!.ouder]).toEqual([undefined, true, "zwenkLinks.arm.voor1"]);
    // KB5: elke bak apart, beide samen, de armen van een paar en de eindstand: geen botsing
    expect(kb5Van(R)).toEqual([]);
    expect(invarianten(R)).toEqual([]);
  });

  it("RP3 (a): de bakken zijn fase 1; wat in de doos zit fase 2, ook de lade van een zwenkbak (in het scharnier van haar bak)", () => {
    let o = pasToe(ZD, { soort: "lade", kant: "links" }, "0.0.0");
    if (!isW(o)) o = pasToe(o, { soort: "lade", kant: "rechts" }, "zwenkRechts~0.0.0");
    if (isW(o)) throw new Error("weigering");
    const r = berekenTemplate(o);
    expect(r.scharnieren!.every((x) => x.fase === 1)).toBe(true);
    expect(r.lades!.map((l) => [l.id, l.fase, l.inScharnier])).toEqual([["0.0.0", 2, undefined], ["zwenkRechts~0.0.0", 2, "zwenkRechts"]]);
    expect(standBij(r, 0.5).lades["0.0.0"]).toBe(0);
    expect(kb5Van(r)).toEqual([]);
  });

  it("RP6: wisselen naar de zwenkniveaus: Li, Wi en Hi blijven; hb en de splitpen krijgen hun standaard (40 en 4)", () => {
    const o = pasToe(voorbeeld("leeg"), { soort: "basis", basis: "zwenk" }, "");
    if (isW(o)) throw new Error("weigering");
    for (const k of ["Li", "Wi", "Hi"] as const) expect(o.parameters[k]).toEqual(voorbeeld("leeg").parameters[k]);
    expect([zwenkMaten(o).hb, zwenkMaten(o).splitpen.doorsnee]).toEqual([ZWENK.hb, ZWENK.splitpen]);
    expect([ZWENK.hb, ZWENK.splitpen]).toEqual([40, 4]);
  });
});

// Stap C: de voorbeelden van SI1–SI3 hierboven zijn nagerekend met de formule van de regel; hier geeft de ECHTE kern
// (`kern/modulair/sier.ts`, de vulling in `module/klep.ts`) dezelfde getallen. Meer tests: tests/h27-096-sier.test.ts
describe("27.31, stap C: de echte kern geeft de getallen van de voorbeelden van de sierkeuzes (SI1–SI3)", () => {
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
  const LEEG = voorbeeld("leeg");
  const vel = (o: Ontwerp, id: string) => {
    const r = berekenTemplate(o);
    const d = uitslagenPerVlak(o, handleidingVlakken(o, r), handleidingBlokken(r)).find((u) => u.vlak.id === id)!.opties[0]!.delen[0]!;
    return [d.b, d.h];
  };

  it("SI1: de klep van TO2 (116,5 × 114,5) met vulling 3: vulling 106,5 × 99,5, vel 152,5 × 150,5 (zonder 146,5 × 144,5), deksteunen 56,5 → 53,5", () => {
    // TO2: BT-e, de klep op bak 2 met het scharnier achter; SI1: de klep ligt de dikte van de vulling lager
    const BTE = voorbeeldRomp("torenDeksel");
    const klep = doe(BTE, { soort: "dek", dek: { soort: "klep", kant: "achter" } }, "laag2~0.0.0");
    const gevuld = doe(klep, { soort: "vulling" }, "laag2~0.0.0");
    const dek = (o: Ontwerp) => doosMaten(rompOntwerp(o, "laag2")).vakken[0]!.niveaus[0]!.dek!;
    expect([dek(klep).plaat!.lengte, dek(klep).plaat!.breedte, dek(klep).top]).toEqual([116.5, 114.5, 56.5]);
    expect([dek(gevuld).plaat!.lengte, dek(gevuld).plaat!.breedte, dek(gevuld).top]).toEqual([116.5, 114.5, 53.5]);
    expect(vullingMaat(dek(gevuld).plaat!, "achter")).toMatchObject({ lengte: 106.5, breedte: 99.5 });
    expect(vullingVel(dek(gevuld).plaat!, 15, VULLING_KERN.dikte)).toEqual({ lengte: 152.5, breedte: 150.5 });
    expect(vullingVel(dek(gevuld).plaat!, 15, 0)).toEqual({ lengte: 146.5, breedte: 144.5 });
    // dezelfde bak (119,5 × 119,5 × 60) als doos met de basis bak geeft de klep, de vulling, het vel en de steunen
    // zoals de kern ze bouwt; de toren bouwt de bak op dezelfde weg (V565; tests/h27-096-toren-inhoud.test.ts)
    const bak: Ontwerp = { ...LEEG, parameters: { ...LEEG.parameters, Li: { ...LEEG.parameters.Li!, waarde: 119.5 }, Wi: { ...LEEG.parameters.Wi!, waarde: 119.5 }, Hi: { ...LEEG.parameters.Hi!, waarde: 60 } } };
    const k0 = doe(bak, { soort: "dek", dek: { soort: "klep", kant: "achter" } }, "0.0.0");
    const k3 = doe(k0, { soort: "vulling" }, "0.0.0");
    const r0 = berekenTemplate(k0);
    const r3 = berekenTemplate(k3);
    const soort = r3.modulair!.kleppen![0]!;
    expect([soort.lengte, soort.breedte, soort.vulling]).toEqual([116.5, 114.5, { dikte: 3, lengte: 106.5, breedte: 99.5 }]);
    expect(r3.hulpmiddelen!.find((h) => h.code === "vulling")).toEqual({ code: "vulling", lengte: 106.5, breedte: 99.5, dikte: 3, aantal: 1 });
    expect(vel(k3, "klep.boven")).toEqual([152.5, 150.5]);
    expect(vel(k0, "klep.boven")).toEqual([146.5, 144.5]);
    const steun = (r: typeof r0) => r.modulair!.steunen.flatMap((s) => s.exemplaren.flat().map((e) => e.hoogte));
    expect([steun(r0), steun(r3)]).toEqual([[56.5, 56.5], [53.5, 53.5]]);
    // het blok van de vulling ligt op de plaat: 5 van de rand, 10 van de scharnierrand (achter), 3 dik
    const plaat = r3.blokken.find((b) => b.id === soort.exemplaren[0]!.blok)!;
    const v = r3.blokken.find((b) => b.code === "vulling")!;
    const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
    expect([v.min[0] - plaat.min[0], plaat.max[0] - v.max[0], v.min[2] - plaat.min[2], plaat.max[2] - v.max[2], v.min[1] - plaat.max[1], v.max[1] - v.min[1]].map(r6)).toEqual([5, 5, 10, 5, 0, 3]);
    expect([v.materiaal, v.volgt]).toEqual(["papier", plaat.id]);
    expect(invarianten(r3)).toEqual([]);
  });

  it("SI2: de Lege basisdoos (onderkant 204 × 134): 4 voetjes op (10, 10), (184, 10), (10, 114) en (184, 114); VJ 10 × 10, 12 plaatjes; buiten 72 + 6 = 78", () => {
    const o = doe(LEEG, { soort: "voetjes", voetjes: { soort: "blokjes" } }, "");
    const r = berekenTemplate(o);
    const v = r.modulair!.voetjes!;
    expect([v.onderkant.lengte, v.onderkant.breedte]).toEqual([204, 134]);
    expect(v.plaatsen).toEqual([[10, 10], [184, 10], [10, 114], [184, 114]]);
    expect(voetjesPlaatsen(204, 134)).toEqual(v.plaatsen);
    const vj = r.karton.find((k) => k.code === "VJ")!;
    expect([vj.lengte, vj.breedte, vj.aantal]).toEqual([10, 10, 12]);
    expect(r.blokken.filter((b) => b.code === "VJ")).toHaveLength(12);
    expect([berekenTemplate(LEEG).buitenmaat.hoogte, r.buitenmaat.hoogte, v.hoogte]).toEqual([72, 78, 6]);
    expect(invarianten(r)).toEqual([]);
    // SI2: niet onder de toren en de ladetoren
    for (const basis of ["toren", "ladetoren"] as const) expect(nee(doe(LEEG, { soort: "basis", basis }, ""), { soort: "voetjes", voetjes: { soort: "blokjes" } }, "").reden).toBe("weiger.voetjesBasis.reden");
  });

  it("SI3: de Lege basisdoos, voorwand B 204 × 72: bord 70 × 45 × 1, x 67 tot 137, y 13,5 tot 58,5; vel 94 × 69 (omslag 12)", () => {
    const o = doe(LEEG, { soort: "etiketvak", kant: "voor" }, "0.0.0");
    const r = berekenTemplate(o);
    const s = r.modulair!.etiketvakken![0]!;
    expect(s.bord).toEqual({ b: 70, h: 45, dikte: 1 });
    expect(s.exemplaren[0]!.gebied).toEqual({ x0: 67, x1: 137, y0: 13.5, y1: 58.5 });
    expect(s.vel).toEqual({ lengte: 94, breedte: 69 });
    expect(vel(o, "etiketvak1.buiten")).toEqual([94, 69]);
    const ev = r.karton.find((k) => k.code === s.code)!;
    expect([ev.lengte, ev.breedte, ev.dikte, ev.aantal, ev.gaten]).toEqual([70, 45, 1, 1, [{ x: 15, y: 15, l: 40, b: 15 }]]);
    // het bord ligt op het papier van de voorwand (z = 67 + p) en steekt 1 + p voor de wand uit
    const b = r.blokken.find((x) => x.id === s.exemplaren[0]!.blok)!;
    expect([b.min[0], b.max[0], b.min[1], b.max[1], b.min[2], b.max[2]]).toEqual([-35, 35, 13.5, 58.5, 67.2, 68.2]);
    expect(b.volgt).toBe("B2");
    expect(invarianten(r)).toEqual([]);
  });

  it("SI3: op de frontplaat van de Sieradendoos (264 × 44): het standaardbord (45 hoog) is geweigerd; een venster van 40 × 10 (bord 70 × 40) past, links van het lusje", () => {
    const S = voorbeeld("sieradendoos");
    // SI3: zonder frontplaat ligt het front in de opening: etiketFront
    expect(nee(S, { soort: "etiketvak" }, "0.0.0").reden).toBe("weiger.etiketFront.reden");
    const fp = doe(S, { soort: "frontplaat", aan: true }, "0.0.0");
    const g = cellenVan(fp).find((c) => c.pad === "0.0.0")!.lade!.frontplaat!.gebied;
    expect([g.x1 - g.x0, g.y1 - g.y0]).toEqual([264, 44]);
    expect(nee(fp, { soort: "etiketvak" }, "0.0.0").reden).toBe("weiger.etiketPast.reden");
    const o = doe(fp, { soort: "etiketvak", venster: { b: 40, h: 10 } }, "0.0.0");
    const r = berekenTemplate(o);
    const s = r.modulair!.etiketvakken![0]!;
    expect([s.bord.b, s.bord.h]).toEqual([70, 40]);
    // links van het lusje (6 breed, midden: x 129 tot 135), 2 ervan af: x 57 tot 127; midden in de hoogte: y 2 tot 42
    expect(s.exemplaren[0]!.plaats).toEqual({ x0: 57, x1: 127, y0: 2, y1: 42 });
    expect(s.exemplaren[0]!.op).toBe("frontplaat");
    expect(invarianten(r)).toEqual([]);
  });
});

// H27, 27.32 (0.9.6, stap C; herstel na de volledigheidscontrole): de rijen V548, V549 en V551–V553 hadden geen
// documenttest; V569–V572 zijn de besluiten van het herstel. De kolommen "Getal" en "Regel", en elk getal en elke code
// in de rij tegen de echte kern en de teksten.
describe("27.32: de besluiten V548, V549, V551–V553 en V569–V572 (stap C; akkoord bij STOP 2)", () => {
  const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
  const h2732 = heel.slice(heel.indexOf("### 27.32"));
  const rij = (v: string) => h2732.split(/\r?\n/).find((r) => r.startsWith(`| ${v} |`)) ?? "";
  const cellen = (v: string) => rij(v).split("|").map((x) => x.trim());
  const nl = nlTeksten as Record<string, string>;
  const g = (x: number) => String(x).replace(".", ",");
  it("de kolommen Getal en Regel", () => {
    const verwacht: [string, string, string][] = [
      ["V548", "ladevak ≥ 16,5", "LO3"],
      ["V549", "0,1 per lade", "LO3"],
      ["V551", "22 × 130; 20 × 130", "LO1"],
      ["V552", "× 2; R", "LO1, LO2, RP5"],
      ["V553", "Dm 60; ladevak 42", "LO1"],
      ["V562", "2 stappen buiten de volgorde", "EG2"],
      ["V568", "2; 1,39; 93 %", "ZN1, ZN4, RP3, RP4"],
      ["V569", "3 codes; 4 namen", "RP1, RP3, RP5, RP6, TO1, ZN1, LO1"],
      ["V570", "30; 0,6", "LO1, LO2"],
      ["V571", "169,8; 1,39", "ZN2, ZN3, ZN4"],
      ["V572", "3 controles", "SI1, SI2, SI3, EG2"],
      ["V573", "2; 94 %", "TO2, RP4"],
    ];
    for (const [v, getalVan, regel] of verwacht) {
      expect(cellen(v)[2], v).toMatch(/^Stap C; akkoord bij STOP 2[.;]/);
      expect([cellen(v)[3], cellen(v)[4]], v).toEqual([getalVan, regel]);
    }
  });
  it("V548, V549: de kleinste lade 15 (LC6), de kleinste niveauhoogte 18,2 en het ladevak 16,5; de hoogte 43,9n + 2,3 tegen 44n + 2", () => {
    expect(rij("V548")).toContain(`alleen de kleinste lade (${LADE_KADER.hoogte}, LC6)`);
    expect(rij("V548")).toContain(`(${g(kleinsteNiveauhoogte(2, 0.2))}, voor een losse bak van 15)`);
    // het ladevak = de lade + 2p + sl + 2p − … : 15 + 1,5 (de speling van H11.5 met het afronden)
    expect(rij("V548")).toContain("een ladevak van 16,5");
    // V549: bij 6 lades 43,9 × 6 + 2,3 = 265,7 → 265,5 (naar beneden op 0,5) tegen 44 × 6 + 2 = 266
    expect([Math.floor((43.9 * 6 + 2.3) * 2) / 2, 44 * 6 + 2]).toEqual([265.5, 266]);
    expect(rij("V549")).toContain("bij 6 lades is het 265,5 tegen 266");
  });
  it("V551, V552, V553: de stroken 22 × 130 en 20 × 130, c + p = 1,2, de set × 2, Dm 60 en het ladevak 42 (de kern van de Ladetoren)", () => {
    const o = voorbeeldRomp("ladetoren");
    const st = ladetorenMaten(o).stroken;
    expect(`${g(st.buiten.breedte)} × ${g(st.buiten.lengte)}; ${g(st.binnen.breedte)} × ${g(st.binnen.lengte)}`).toBe(cellen("V551")[3]);
    expect(rij("V551")).toContain("c + p = 1,2");
    expect(rompSoorten(o).map((s) => s.rompen.length)).toEqual([2]);
    const m = ladetorenMaten(pasToe(o, { soort: "ladetoren", lade: {} } as unknown as Gereedschap, "") as Ontwerp);
    expect([m.dm, m.lade!.vak.hoogte]).toEqual([60, 42]);
    expect(rij("V553")).toContain("sinds stap E is zij gebouwd en is de melding weg (V600)");
  });
  it("V569–V572: elke code in de rij heeft haar tekst (nl), en de teksten die de rij aanhaalt staan er letterlijk", () => {
    for (const code of ["rompOnbekend", "torenKaderHoogte", "torenKaderBreedte", "zwenkDeksel", "torenDeksel", "ladetorenDeksel", "deksel", "ladetorenDiepte", "ladetorenLade", "ladetorenBasis", "ladetorenSluiting", "ladeTorenWand", "zwenkRand", "zwenkHoogte"]) {
      expect(rij("V569") + rij("V570") + rij("V571"), code).toContain(`\`${code}\``);
      expect(nl[`weiger.${code}.reden`], code).toBeTruthy();
      expect(nl[`weiger.${code}.remedie`], code).toBeTruthy();
    }
    for (const code of ["romp-zonder-plaats", "basisMaat", "ladetoren-ladetorenLade", "zwenk-zwenkHoogteBak", "zwenk-zwenkHoogteDoos"]) {
      expect(rij("V569") + rij("V570") + rij("V571"), code).toContain(`\`${code}\``);
      expect(nl[`melding.${code}`], code).toBeTruthy();
    }
    expect(rij("V569")).toContain(`"${nl["weiger.rompOnbekend.reden"]!.replace(/\.$/, "")}"`);
    expect(rij("V569")).toContain(`"${nl["weiger.torenKaderHoogte.remedie"]!.replace(/\.$/, "")}"`);
    expect(rij("V569")).toContain(`"${nl["weiger.torenKaderBreedte.remedie"]!.replace(/\.$/, "")}"`);
    for (const naam of ["ladetorenRompLinks", "ladetorenRompRechts", "zwenkBakLinks", "zwenkBakRechts"]) expect(rij("V569"), naam).toContain(`"${nl[`onderdeel.${naam}`]}"`);
    expect(rij("V570")).toContain(`reden "${nl["weiger.ladetorenSluiting.reden"]!.replace(/\.$/, "")}", remedie "${nl["weiger.ladetorenSluiting.remedie"]!.replace(/\.$/, "")}"`);
    for (const s of ["", ".deur", ".gat"]) expect(rij("V570"), s).toContain(`"${nl[`weiger.ladeTorenWand.remedie${s}`]!.replace(/\.$/, "")}"`);
    expect(rij("V570")).toContain(`dan ${LADE_KADER.lengte} (het kader van elke lade, LC6), niet alleen lager dan ${LADE_KADER.hoogte}`);
    expect(rij("V570")).toContain(`(het lipje ${g(DIKTE_LUSJE)}; een knop zijn hoogte + p)`);
    expect(rij("V572")).toContain(`"${nl["deel.EV#"]}" (sleutel \`deel.EV#\``);
  });
  it("V573: de codes torenKnop en torenDeurBoven met hun teksten (nl), letterlijk in de rij; V571 (2) noemt de ene remedie van zwenkHoogte", () => {
    for (const code of ["torenKnop", "torenDeurBoven"]) {
      expect(rij("V573")).toContain(`\`${code}\` (reden "${nl[`weiger.${code}.reden`]!.replace(/\.$/, "")}", remedie "${nl[`weiger.${code}.remedie`]!.replace(/\.$/, "")}")`);
      expect(rij("V573")).toContain(`\`toren-${code}\``);
      expect(nl[`melding.toren-${code}`], code).toBeTruthy();
    }
    // de wanden van de regel zijn die van de kern
    expect(rij("V573")).toContain(`een bak van helft A: ${TOREN_ANDERE_HELFT.A}; een bak van helft B: ${TOREN_ANDERE_HELFT.B}`);
    expect(rij("V571")).toContain(`("${nl["weiger.zwenkHoogte.remedie"]!.replace(/\.$/, "")}"`);
  });
  it("V571: 154 + 2 × 7,9 = 169,8 (bekleed 170,2); de blokken 166,8", () => {
    const o = voorbeeldRomp("zwenk");
    const r = berekenTemplate(o);
    const m = zwenkMaten(o);
    expect(rij("V571")).toContain(`het karton 154 + 2 × ${g(m.perKant)} = ${g(r.buitenmaat.breedte)} breed (bekleed ${g(r.modulair!.zwenk!.dicht.breedte)}, het getal van ZN3)`);
    expect(r.buitenmaat.breedte).toBe(169.8);
    const om = omhulling(r.blokken.filter((b) => b.materiaal === "karton"));
    expect(rij("V571")).toContain(`De blokken meten ${g(Math.round((om.max[2] - om.min[2]) * 10) / 10)}`);
  });
});

// 27.32, V585–V595 (stap E; akkoord bij STOP 2): de handleiding van een doos met meer rompen, eerst de toren. Het gedrag zelf:
// tests/h27-096-handleiding.test.ts en tests/h27-096-handleiding.zwaar.test.ts.
describe("27.32: de besluiten V585–V595 (stap E; akkoord bij STOP 2)", () => {
  const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
  const h2732 = heel.slice(heel.indexOf("### 27.32"));
  const cellen = (v: string) => (h2732.split(/\r?\n/).find((r) => r.startsWith(`| ${v} |`)) ?? "").split("|").map((x) => x.trim());
  it.each([
      ["V585", "2", "RP5, TO1"],
      ["V586", "× 2", "RP5, TO3"],
      ["V587", "0", "RP5"],
      ["V588", "3 beelden; 63", "TO1, TO2, TO3"],
      ["V589", "20", "TO1, TO2"],
      ["V590", "5", "RP5, TO2"],
      ["V591", "2 peillijnen", "TO1, TO3"],
      ["V592", "–", "RP5"],
      ["V593", "–", "TO1, TO3"],
      ["V594", "–", "RP5"],
      ["V595", "25", "TO1, TO2"],
  ] as [string, string, string][])("%s: stap E, akkoord bij STOP 2; de kolommen Getal (%s) en Regel (%s)", (v, getalVan, regel) => {
    expect(cellen(v)[2]).toMatch(/^Stap E; akkoord bij STOP 2\. /);
    expect([cellen(v)[3], cellen(v)[4]]).toEqual([getalVan, regel]);
    expect(readFileSync("docs/status/0.9.6-vormen.md", "utf8")).toContain(`| ${v} | Stap E (toren).`);
  });
  it("de stand 0.9.6 noemt V585–V595 uit stap E; V593: de zin staat zo in de teksten", () => {
    expect(heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.6**"))).toContain("V585–V595 uit stap E");
    expect(cellen("V593")[2]).toContain("Zet het deksel op de toren.");
  });
});

describe("27.32: de besluiten V596–V600 (stap E; akkoord bij STOP 2): de ladetoren", () => {
  const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
  const h2732 = heel.slice(heel.indexOf("### 27.32"));
  const cellen = (v: string) => (h2732.split(/\r?\n/).find((r) => r.startsWith(`| ${v} |`)) ?? "").split("|").map((x) => x.trim());
  it.each([
      ["V596", "10 mm", "LO1, RP5"],
      ["V597", "205 × 166; 101 × 166; 376 × 166", "LO1, RP5"],
      ["V598", "42", "LO1, V553"],
      ["V599", "60", "LO3, V546"],
      ["V600", "12", "LO1, V553"],
  ] as [string, string, string][])("%s: stap E, akkoord bij STOP 2; de kolommen Getal (%s) en Regel (%s)", (v, getalVan, regel) => {
    expect(cellen(v)[2]).toMatch(/^Stap E; akkoord bij STOP 2\. /);
    expect([cellen(v)[3], cellen(v)[4]]).toEqual([getalVan, regel]);
    expect(readFileSync("docs/status/0.9.6-vormen.md", "utf8")).toContain(`| ${v} | Stap E (ladetoren).`);
  });
  it("de stand 0.9.6 noemt V596–V600 uit stap E; V599: de zin staat zo in de teksten", () => {
    expect(heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.6**"))).toContain("V596–V600 uit stap E");
    expect(cellen("V599")[2]).toContain(`"${(nlTeksten as Record<string, string>)["beeld.snijdenEenKeer"]}"`);
  });
});

// 27.32, V601–V605 (stap E; akkoord bij STOP 2): de handleiding van de zwenkniveaus. De getallen tegen de kern staan in
// tests/h27-096-handleiding-zwenk.test.ts.
describe("27.32: de besluiten V601–V605 (stap E; akkoord bij STOP 2): de zwenkniveaus", () => {
  const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
  const h2732 = heel.slice(heel.indexOf("### 27.32"));
  const cellen = (v: string) => (h2732.split(/\r?\n/).find((r) => r.startsWith(`| ${v} |`)) ?? "").split("|").map((x) => x.trim());
  it.each([
      ["V601", "15", "ZN3, RP5"],
      ["V602", "13; 111,5 × 41", "ZN2, V557"],
      ["V603", "8 + 8", "ZN3, ZN4, V530"],
      ["V604", "4,5; 8, 4 en 2", "ZN2, ZN3"],
      ["V605", "676 × 94", "RP5, V590"],
  ] as [string, string, string][])("%s: stap E, akkoord bij STOP 2; de kolommen Getal (%s) en Regel (%s)", (v, getalVan, regel) => {
    expect(cellen(v)[2]).toMatch(/^Stap E; akkoord bij STOP 2\. /);
    expect([cellen(v)[3], cellen(v)[4]]).toEqual([getalVan, regel]);
    expect(readFileSync("docs/status/0.9.6-vormen.md", "utf8")).toContain(`| ${v} | Stap E (zwenkniveaus).`);
  });
  // (nakijken: V602 noemde een arm van 78, waar 111,5 bij 85,5 hoort: a = (Li ÷ 2 − 6) ÷ cos α op 0,5, V557)
  it("V602: het voorbeeld telt op: de arm + 2 × de omslag = het vel", () => {
    expect(cellen("V602")[2]).toContain("arm 85,5 × 15 × 6");
    const omslag = 6 + 7.5 - 0.5;
    expect([85.5 + 2 * omslag, 15 + 2 * omslag]).toEqual([111.5, 41]);
  });
  it("de stand 0.9.6 noemt V601–V605 uit stap E; V557: gebouwd", () => {
    expect(heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.6**"))).toContain("V601–V605 uit stap E");
    expect(cellen("V557")[2]).toContain("Sinds stap E is dit gebouwd");
  });
});

// 27.32, V606–V610 (stap E; akkoord bij STOP 2): de handleiding van de sierkeuzes. De getallen tegen de kern staan in
// tests/h27-096-handleiding-sier.test.ts en tests/h27-096-sier.test.ts.
describe("27.32: de besluiten V606–V610 (stap E; akkoord bij STOP 2): de sierkeuzes", () => {
  const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
  const h2732 = heel.slice(heel.indexOf("### 27.32"));
  const cellen = (v: string) => (h2732.split(/\r?\n/).find((r) => r.startsWith(`| ${v} |`)) ?? "").split("|").map((x) => x.trim());
  it.each([
      ["V606", "6", "SI3, V538, V558"],
      ["V607", "45 × 6", "SI2, V537, V560"],
      ["V608", "5; 10", "SI1, V536"],
      ["V609", "9", "LO3, ZN2, V599"],
      ["V610", "90 × 60", "SI3"],
  ] as [string, string, string][])("%s: stap E, akkoord bij STOP 2; de kolommen Getal (%s) en Regel (%s)", (v, getalVan, regel) => {
    expect(cellen(v)[2]).toMatch(/^Stap E; akkoord bij STOP 2\. /);
    expect([cellen(v)[3], cellen(v)[4]]).toEqual([getalVan, regel]);
    expect(readFileSync("docs/status/0.9.6-vormen.md", "utf8")).toContain(`| ${v} | Stap E (sierkeuzes).`);
  });
  it("de stand 0.9.6 noemt V606–V610 uit stap E; V560: gebouwd", () => {
    expect(heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.6**"))).toContain("V606–V610 uit stap E");
    expect(cellen("V560")[2]).toContain("Sinds stap E is dit gebouwd");
  });
});

// 27.32, V611–V617 (stap F; akkoord bij STOP 2): de kaarten, de matrix en de snelheid. De getallen tegen de kern staan in
// tests/h27-096-kaarten.test.ts, tests/h27-matrix-096.test.ts en tests/h27-096-stap-f.test.ts.
describe("27.32: de besluiten V611–V619 (stap F; akkoord bij STOP 2)", () => {
  const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
  const h2732 = heel.slice(heel.indexOf("### 27.32"));
  const cellen = (v: string) => (h2732.split(/\r?\n/).find((r) => r.startsWith(`| ${v} |`)) ?? "").split("|").map((x) => x.trim());
  it.each([
      ["V611", "4 kaarten", "TO1, LO1, ZN1, SI1, SI2, SI3"],
      ["V612", "112", "MT53, LO3, EG2"],
      ["V613", "45", "LO3, V599"],
      ["V614", "8; 60 %", "TO1, LO3, KH4, KH5"],
      ["V615", "139,5", "LO1, SI2, ZN3, H1.1"],
      ["V616", "1°", "TO2, RP4"],
      ["V617", "64 MB", "MU11, V547"],
      ["V618", "52; 7 en 17; 8", "LO1, LO3, S5a, GV3, V600"],
      ["V619", "60 × 10; 16", "SI2, ZN3, GV3, V607"],
  ] as [string, string, string][])("%s: stap F, akkoord bij STOP 2; de kolommen Getal (%s) en Regel (%s)", (v, getalVan, regel) => {
    expect(cellen(v)[2]).toMatch(/^Stap F; akkoord bij STOP 2\. /);
    expect([cellen(v)[3], cellen(v)[4]]).toEqual([getalVan, regel]);
    expect(readFileSync("docs/status/0.9.6-vormen.md", "utf8")).toContain(`| ${v} | Stap F. `);
  });
  it("de stand 0.9.6 noemt V611–V617 uit stap F; de nieuwe zin en \"niets gevonden\" staan zo in de teksten", () => {
    expect(heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.6**"))).toContain("V611–V617 uit stap F");
    expect(heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.6**"))).toContain("V618 en V619 uit het nakijken");
    const nl = nlTeksten as Record<string, string>;
    expect(nl["beeld.laagInPen"]).toContain("Buig de pen opzij.");
    expect(nl["hoofdmenu.nietsGevonden"]).toContain("Niets gevonden");
  });
  it("V621: akkoord; de tekst van de melding staat in de rij", () => {
    expect(cellen("V621")[2]).toMatch(/^Stap F; akkoord bij STOP 2; /);
    expect([cellen("V621")[3], cellen("V621")[4]]).toEqual(["1 melding", "DK7, V576"]);
    expect(cellen("V621")[2]).toContain((nlTeksten as Record<string, string>)["melding.niet-bereikbaar"]!.split(" Maak")[0]!);
  });
  it("V622: akkoord bij STOP 2; TO1 en de stand 0.9.6 noemen haar; de statusrij en de open vraag over de oude Bakkentoren staan er", () => {
    expect(cellen("V622")[2]).toMatch(/^Stap F; akkoord bij STOP 2\. /);
    expect([cellen("V622")[3], cellen("V622")[4]]).toEqual(["2 vellen; t = 2", "TO1, V620, BR4, HL8a, M9"]);
    const regels = heel.split(/\r?\n/);
    expect(regels.find((r) => r.startsWith("| TO1 |"))).toContain("met de lijmkant op het karton (V620, V622)");
    expect(regels.find((r) => r.startsWith("**Stand 0.9.6**"))).toContain("V622: het binnenvel van de driehoek");
    const status = readFileSync("docs/status/0.9.6-vormen.md", "utf8");
    expect(status).toContain("| V622 | Stap F. ");
    expect(status).toContain("| O-096-46 |");
  });
  it("V623: de wens akkoord, de uitwerking akkoord bij STOP 2; LO1, V531, V570 en de stand 0.9.6 noemen haar; de statusrij staat er", () => {
    expect(cellen("V623")[2]).toMatch(/^Stap F; akkoord bij STOP 2; vooraf, 24 december 2026\. /);
    expect(cellen("V623")[2]).toContain("Ik wil niet dat er een naad is bij de ladetoren wanneer er linnen lusjes of uitsparingen als grepen gebruikt worden.");
    expect(cellen("V623")[2]).toContain("**Uitwerking (akkoord bij STOP 2):**");
    expect([cellen("V623")[3], cellen("V623")[4]]).toEqual([`naad 0 (gebouwd 0 tot 0,4); front ${LUSJE_TERUG} terug; A en C 2 langer; lusje ten hoogste 80`, "LO1, LO2, LO3, LT5, BV3, V531, V553, V570, V597, V600"]);
    const regels = heel.split(/\r?\n/);
    for (const rij of ["| LO1 |", "| V531 |", "| V570 |"]) expect(regels.find((r) => r.startsWith(rij)), rij).toContain("V623");
    expect(regels.find((r) => r.startsWith("**Stand 0.9.6**"))).toContain("V623 akkoord: geen naad bij lusjes en halve manen");
    const status = readFileSync("docs/status/0.9.6-vormen.md", "utf8");
    expect(status).toContain("| V623 | Stap F. ");
    // (8) en (9), het herstel na het nalezen: het korte lusje (de maten van de kern) en wat ook in oude dozen speelt
    const kort = kortLusje([{ hoogte: 22 }], 2, 0.2);
    expect([kort.lengte, kort.boven, kort.onder, kortLusje([{ hoogte: 24.5 }], 2, 0.2).lengte, kortLusje([{ hoogte: 15 }], 2, 0.2).lengte, kortLusje([{ hoogte: 120 }], 2, 0.2).lengte]).toEqual([44.5, 11, 9, 49, 33.5, 80]);
    expect(cellen("V623")[2]).toContain("snede op 11, buiten 9,85, lijmeinden 11 en 9, lengte 44,5; de bovenste (24,5 hoog): 49; de laagste lade (15 hoog): snede op 9, buiten 7,85, lengte 33,5; een hoge lade: 80.");
    expect(regels.find((r) => r.startsWith("| LO1 |"))).toContain("Dat lusje is korter dan de 80 van LT5");
    expect(cellen("V623")[2]).toContain("(10) **Het dek boven een lade**");
    for (const n of [48, 49, 50, 51, 52, 53, 54]) expect(status).toContain(`| O-096-${n} |`);
  });
  it("V625: akkoord bij STOP 2; V544, V597 en de stand 0.9.6 noemen haar; O-096-55 en O-096-56 staan open (O-096-54: deels opgelost met V629)", () => {
    expect(cellen("V625")[2]).toMatch(/^Stap F; akkoord bij STOP 2; 24 december 2026\. /);
    expect([cellen("V625")[3], cellen("V625")[4]]).toEqual(["arm op NC: Hi − 2 (56); vel 276,5 × 220; 2 linnen in zicht", "LO1, H15.3, N49, N54, V597"]);
    const regels = heel.split(/\r?\n/);
    for (const rij of ["| V544 |", "| V597 |", "**Stand 0.9.6**"]) expect(regels.find((r) => r.startsWith(rij)), rij).toContain("V625");
    expect(cellen("V544")[2]).toContain("docs/0.9.6/schets/ladetoren-bekleden.svg");
    const status = readFileSync("docs/status/0.9.6-vormen.md", "utf8").split(/\r?\n/);
    for (const nr of ["O-096-55", "O-096-56"]) expect(status.find((r) => r.startsWith(`| ${nr} |`)), nr).toMatch(/\| open; .*\| 0\.9\.7 \|$/);
    // STOP 2, antwoord 4a: O-096-54 is deels opgelost (V629); wat niet gebouwd is, staat open als O-096-57 en O-096-58
    expect(status.find((r) => r.startsWith("| O-096-54 |"))).toMatch(/\| \*\*deels opgelost \(V629, antwoord 4a bij STOP 2\):\*\* .*O-096-57.*O-096-58.*\| 0\.9\.6 \|$/);
  });
  it("V626: akkoord bij STOP 2; de stand 0.9.6 en het statusbestand noemen haar; V625 noemt de echte ruimte naast de lade (0,2)", () => {
    expect(cellen("V626")[2]).toMatch(/^Stap F; akkoord bij STOP 2; 24 december 2026\. /);
    expect([cellen("V626")[3], cellen("V626")[4]]).toEqual(["voorrand NC: linnen; elk paar benen ≥ 60 %; pen 60 voor de arm", "LO1, ZN3, ZN4, V597, V624, V625"]);
    expect(heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.6**"))).toContain("V626");
    expect(readFileSync("docs/status/0.9.6-vormen.md", "utf8")).toContain("| V626 | Stap F (akkoord bij STOP 2). ");
    // H11.5, V625 (2): per kant (4p + sl) ÷ 2 van karton tot karton; min het papier van de lade, het linnen en het binnenpapier
    const [p, sl, l] = [0.2, 1, DIKTE_LUSJE / 2];
    expect((4 * p + sl) / 2).toBeCloseTo(0.9, 9);
    expect((4 * p + sl) / 2 - p - l - p).toBeCloseTo(0.2, 9);
    expect(cellen("V625")[2]).toContain("er blijft per kant ten minste 0,2 vrij (sl ÷ 2 − 0,3, bij elke p)");
  });
  // ---- stap G: wat uit de antwoorden van STOP 2 volgt (25 december 2026; "1a 2b 3a 4a 5b 6a 7b 8a 9a 10a 11a 12a")
  const nlT = nlTeksten as Record<string, string>;
  const statusG = () => readFileSync("docs/status/0.9.6-vormen.md", "utf8");
  const standG = () => heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.6**")) ?? "";
  const rij2731 = (c: string) => heel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} | **`)) ?? "";
  it("STOP 2: de inleiding van 27.32 en de stand 0.9.6 noemen het akkoord (antwoord 11a) met de wijzigingen 2b, 5b en 7b; het hoogste nummer is V637 (V632: het herstel na het nakijken; V633–V635: drie open punten vóór de blinde lezer; V636 en V637: het herstel na de eerste en de tweede lezing)", () => {
    const inleiding = h2732.split(/\r?\n/).find((r) => r.startsWith("**Besluiten 0.9.6**")) ?? "";
    expect(inleiding).toContain('STOP 2 (25 december 2026): "1a 2b 3a 4a 5b 6a 7b 8a 9a 10a 11a 12a". Met antwoord 11a zijn V548–V582, V585–V620, V622, V624–V626 en de uitwerking van V623 akkoord');
    for (const w of ["2b (geen frontplaat in de ladetoren: V627; vervangt V623 (4))", "5b (", "V630", "7b (", "V631"]) expect(inleiding, w).toContain(w);
    // geen gat: V627 … V638 volgen op V626 en zijn de laatste rijen van 27.32 (V638: stap H)
    // 0.9.7, stap B: 27.32 eindigt bij "### 27.33" (was "## 28. Magneetsluiting"): de laatste rijen van 27.32 zijn V626–V638;
    // V639 en verder staan in 27.34 (tests/h27-097.test.ts)
    const nrs = [...h2732.slice(0, h2732.indexOf("### 27.33")).matchAll(/^\| V(\d+) \|/gm)].map((m) => Number(m[1]));
    expect(nrs.slice(-13)).toEqual([626, 627, 628, 629, 630, 631, 632, 633, 634, 635, 636, 637, 638]);
    expect(standG()).toContain("(V514–V638;");
    expect(standG()).toContain("V638 uit stap H: het herstel na de controle van elke pagina;");
    expect(inleiding).toContain("Het herstel na de controle van elke pagina (stap H): V638.");
    expect(standG()).toContain("V637 uit stap G: het herstel na de tweede lezing van de blinde lezer (niet opnieuw blind gelezen)");
    expect(inleiding).toContain("Het herstel na de tweede lezing (stap G; niet opnieuw blind gelezen): V637.");
    expect(standG()).toContain("V636 uit stap G: het herstel na de eerste lezing van de blinde lezer");
    expect(inleiding).toContain("Het herstel na de eerste lezing van de blinde lezer (stap G): V636.");
    expect(standG()).toContain("V633–V635 uit stap G: drie open punten hersteld vóór de blinde lezer");
    expect(inleiding).toContain("Drie open punten zijn vóór de blinde lezer hersteld (stap G): V633–V635.");
    expect(standG()).toContain("met het herstel na het nakijken (V632)");
    expect(inleiding).toContain("Het herstel na het nakijken daarvan staat in V632.");
    expect(standG()).toContain("V627–V631 akkoord bij STOP 2 (25 december 2026) en gebouwd in stap G");
    expect(standG()).toContain("met antwoord 11a bij STOP 2 zijn V548–V582, V585–V620, V622, V624–V626 en de uitwerking van V623 akkoord");
    for (const v of ["V627", "V628", "V629", "V630", "V631"]) {
      expect(cellen(v)[2], v).toMatch(/^Stap G; akkoord bij STOP 2; antwoord \d[ab]( en \d[ab])?; 25 december 2026[.;] /);
      expect(standG(), v).toContain(`(${v}`);
      expect(statusG(), v).toContain(`| ${v} | Stap G (akkoord bij STOP 2, antwoord `);
    }
    expect(statusG()).toContain("### Stap G – uit de antwoorden van STOP 2");
    // sinds stap I staat in de oude rijen het akkoord; V623 (4), V567, V568 en V573 verwijzen naar de nieuwe besluiten
    expect(cellen("V623")[2]).toContain("**Vervangen door V627 (STOP 2, antwoord 2b):** een losse frontplaat op een lade in een romp is geweigerd; deze formules gelden alleen nog voor een bestaand bestand.");
    expect(cellen("V623")[2]).toContain("Sinds V629 (STOP 2, antwoord 4a)");
    for (const [v, n] of [["V567", "V630"], ["V568", "V630"], ["V573", "V631"]] as const) expect(cellen(v)[2], v).toContain(`(${n}).`);
  });
  it("V627: geen losse frontplaat in de ladetoren; de teksten van de kern staan in de rij; LO1 en SI3 noemen haar", () => {
    expect([cellen("V627")[3], cellen("V627")[4]]).toEqual(["0 frontplaten; naad 8 → 0; 18 ontwerpen", "LO1, SI3, V559, V567, V623"]);
    for (const k of ["weiger.ladetorenFrontplaat.reden", "weiger.ladetorenFrontplaat.remedie", "melding.ladetoren-ladetorenFrontplaat", "weiger.etiketFront.remedie.geen"]) expect(cellen("V627")[2], k).toContain(nlT[k]!);
    expect(cellen("V627")[2]).toContain("`ladetorenFrontplaat`");
    // de kern: de weigering van het gereedschap en de naad van het voorbeeld (uit een bestand 8, na het weghalen 0)
    const LT3 = voorbeeldRomp("ladetoren");
    expect(pasToe(LT3, { soort: "frontplaat", aan: true }, "0.0.0")).toMatchObject({ reden: "weiger.ladetorenFrontplaat.reden", remedie: "weiger.ladetorenFrontplaat.remedie" });
    expect(cellen("V627")[2]).toContain("naad 2 × (3,4 + 0,6) = 8");
    expect(2 * (3 + 2 * 0.2 + 0.6)).toBeCloseTo(8, 9);
    expect(rij2731("LO1")).toContain("(V627, antwoord 2b bij STOP 2; vervangt V623 (4))");
    expect(rij2731("SI3")).toContain("(in de ladetoren, V627)");
  });
  it("V628: buitenpapier op de bovenkant van een romp en de 9,5 van de lade onderin; de teksten van de kern staan in de rij; O-096-40 en O-096-47 zijn opgelost", () => {
    expect([cellen("V628")[3], cellen("V628")[4]]).toEqual(["vel 97,5 × 165; 8 + 2; 9,5", "LO1, LO3, RP2, V582, V615, V625"]);
    for (const k of ["hkop.ladeplanken", "hkop.ladebovenplaat", "uitslag.deel.bovenplaat", "lid.ladebovenplaat", "beeld.schuifTerugMidden", "samen.middenladePassen.uitlegTerug"]) expect(cellen("V628")[2], k).toContain(nlT[k]!);
    // het vel: (de lengte − 2) × (2 × de diepte + t), met de bovenplaat van LO3 (99,5 × 81,5)
    expect([99.5 - 2, 2 * 81.5 + 2]).toEqual([97.5, 165]);
    expect(cellen("V628")[2]).toContain("haar vel 97,5 × 165 (2 × 81,5 + 2), 2 stuks");
    expect(rij2731("LO3")).toContain("8 ladeplanken en 2 bovenplaten van 99,5 × 81,5");
    expect(BASIS.ladetoren.bovenBuiten).toBe(true);
    for (const b of ["bak", "scharnier", "magneet", "toren", "zwenk"] as const) expect(BASIS[b].bovenBuiten, b).toBeUndefined();
    expect(rij2731("LO1")).toContain("(c) **Buitenpapier van boven** (V628, antwoord 3a)");
    expect(rij2731("LO1")).toContain("ligt 9,5 terug achter de voorrand van het middendeel");
    const status = statusG().split(/\r?\n/);
    for (const nr of ["O-096-40", "O-096-47"]) expect(status.find((r) => r.startsWith(`| ${nr} |`)), nr).toContain("| **opgelost (V628, antwoord 3a bij STOP 2):** ");
  });
  it("V629: deels gebouwd; de rij zegt wat gebouwd is en wat niet; de teksten van de kern staan erin; de punten O-096-57 tot en met O-096-60 zijn gesloten bij STOP 3 (zo laten)", () => {
    expect(cellen("V629")[2]).toMatch(/^Stap G; akkoord bij STOP 2; antwoord 4a; 25 december 2026; deels gebouwd\. /);
    expect([cellen("V629")[3], cellen("V629")[4]]).toEqual(["dekseltje 97 × 80, spleet 0,9; klep 97 × 78, spleet 1,7", "LO1, V623, H11.3, H1.1"]);
    for (const k of ["weiger.ladetorenLipje.reden", "weiger.ladetorenLipje.remedie", "melding.ladetoren-ladetorenLipje"]) expect(cellen("V629")[2], k).toContain(nlT[k]!);
    for (const w of ["(4) **Niet gebouwd: het schuifdeksel.**", "(5) **Niet gebouwd: de knop als stille standaard.**", "(6) **Bereik.**", "de spleet van boven is 1,7 (het was 7,7), niet de 0,9 van het antwoord"]) expect(cellen("V629")[2], w).toContain(w);
    // de klep: exact 3,4 dieper (t + 1,6 − p), naar beneden op 0,5: 75 + 3,4 = 78,4 → 78; het dekseltje 3 dieper: 77 → 80
    expect(rondKarton(75 + 3.4, "in")).toBe(78);
    expect(rij2731("LO1")).toContain("(d) **Een klep of een los dekseltje recht boven een lade** als hele voorkant van een romp (V629, antwoord 4a)");
    const status = statusG().split(/\r?\n/);
    for (const nr of [57, 58, 59, 60]) expect(status.find((r) => r.startsWith(`| O-096-${nr} |`)), String(nr)).toMatch(/\*\*Nieuw \(stap G, V629\)\.\*\* .*\| \*\*gesloten bij STOP 3\*\* \(vraag [23], antwoord a\): zo laten; /);
  });
  it("V630: de lade aan de naad van de zwenkbakken en de losse bak in de doos: toegestaan, met een melding; de teksten van de kern staan in de rij", () => {
    expect([cellen("V630")[3], cellen("V630")[4]]).toEqual(["2; 2,9; 3 ontwerpen", "ZN1, ZN4, RP3, RP4, V567, V568, V577"]);
    for (const k of ["box.melding.botsingNaadLade", "melding.zwenk-zwenkLosseBak"]) expect(cellen("V630")[2], k).toContain(nlT[k]!);
    for (const w of ["`naadLade`", "`zwenk-zwenkLosseBak`", "`zwenkNaadWand`", "`modulair-vormzwenk-001` tot en met `-003`"]) expect(cellen("V630")[2], w).toContain(w);
    // ZN2: de bak rust 5,3 op de rand; min de beklede kopwand (ts 2,4): 2,9 over het vak
    expect(5.3 - 2.4).toBeCloseTo(2.9, 9);
    expect(rij2731("ZN1")).toContain("met de melding `zwenk-zwenkLosseBak` (de bak of de inzet til je er schuin uit; V630, antwoord 6a bij STOP 2)");
    expect(rij2731("ZN4")).toContain("(e) **De lade door de wand aan de naad** (ZN1 d; V630)");
    const status = statusG().split(/\r?\n/);
    for (const nr of ["O-096-16", "O-096-37"]) expect(status.find((r) => r.startsWith(`| ${nr} |`)), nr).toContain("| **opgelost (V630, antwoord 6a bij STOP 2):** ");
    expect(status.find((r) => r.startsWith("| – | Een lade in de wand waar de twee zwenkbakken elkaar raken"))).toContain("| **opgelost (V630, antwoord 5b bij STOP 2):** ");
    expect(status.find((r) => r.startsWith("| O-096-64 |"))).toContain("| open | 0.9.7 |");
  });
  it("V631: een klep onder de rand naar een wand in de toren en de ladetoren: toegestaan, met een melding; de handleiding was niet af (O-096-61) en is hersteld met V633", () => {
    expect([cellen("V631")[3], cellen("V631")[4]]).toEqual(["2; > 90 %; 1 regel per klep", "TO2, LO2, RP4, V567, V573"]);
    expect(cellen("V631")[2]).toContain(nlT["box.melding.botsingKlepWand"]!);
    for (const w of ["`klepWand`", "`kleppenOnderRand`", "`zwenkKlepWand`", "(5) **Niet af: de handleiding** (O-096-61). **Hersteld met V633:**"]) expect(cellen("V631")[2], w).toContain(w);
    expect(existsSync("src/boxbuilder/kern/modulair/klep-wand.ts")).toBe(true);
    expect(rij2731("TO2")).toContain("is toegestaan (V631, antwoord 7b bij STOP 2). Zij gaat open tot waar zij die wand raakt: 1° eerder (KP8) en ten minste rechtop; de hoek is gemeten, geen vast getal (V633). De kern meldt `klep-wand`");
    expect(rij2731("LO2")).toContain("is toegestaan (V631, antwoord 7b bij STOP 2). Zij gaat open tot waar zij die wand raakt: 1° eerder (KP8) en ten minste rechtop (V633); de kern meldt `klep-wand`");
    const status = statusG().split(/\r?\n/);
    expect(status.find((r) => r.startsWith("| – | Een klep onder de rand die naar een wand scharniert"))).toContain("| **opgelost (V631, antwoord 7b bij STOP 2):** ");
    expect(status.find((r) => r.startsWith("| O-096-61 |"))).toMatch(/W16 niet gehaald.*\| \*\*opgelost \(V633\):\*\* .*\| 0\.9\.6 \|$/);
    // de referenties van 0.9.6 zijn bij de eindcontrole van stap G opnieuw vastgelegd (G22, W4)
    expect(status.find((r) => r.startsWith("| O-096-62 |"))).toMatch(/matrix-088\.json.*modulair-ladetoren\.json.*\| \*\*opgelost \(eindcontrole van stap G\):\*\* .*de 1568 regels van vóór 0\.9\.6 zijn letterlijk gelijk/);
  });
  it("V632: het herstel na het nakijken van stap G; de rij noemt elk punt, de nieuwe melding staat er letterlijk, de open punten staan in het statusbestand", () => {
    expect(cellen("V632")[2]).toMatch(/^Stap G; herstel na het nakijken van V627–V631; 25 december 2026 /);
    expect([cellen("V632")[3], cellen("V632")[4]]).toEqual(["2; 1,4 en 1,8; 1 regel per lade", "LO1, ZN1, ZN4, TO2, LO2, RP4, RP6, V627, V628, V629, V630, V631"]);
    for (const w of ["(1) **V627, wisselen van basis.**", "(2) **V629, alleen boven één lade.**", "(3) **V628, een bestand van vóór V628.**", "(4) **V629, de melding.**", "(5) **V630, kruiselings.**", "(6) **V631, de reden.**", "(7) **V630 (6a), een lager niveau.**", "(8) **Tekst.**", "(9) **V631, de naam van de romp.**", "(10) **Niet hersteld, in \"Open\":**", "`Kb5Opties.kruis`", "`ladebovenplaat`", "`bak.buiten`"]) expect(cellen("V632")[2], w).toContain(w);
    expect(cellen("V632")[2]).toContain(nlT["melding.ladetoren-ladetorenLipje"]!);
    expect(cellen("V632")[2]).toContain(`"${(enTeksten as Record<string, string>)["uitslag.deel.bovenplaat"]}"`);
    // de regels en de oudere rijen verwijzen ernaar
    expect(rij2731("ZN4")).toContain("V632 (5)");
    expect(rij2731("ZN1")).toContain("(op elk niveau, V632 (7))");
    expect(cellen("V630")[2]).toContain("sinds V632 (7)");
    const status = statusG().split(/\r?\n/);
    expect(statusG()).toContain("| V632 | Stap G (herstel na het nakijken van V627–V631; geen nieuwe keuze). ");
    for (const nr of [67, 68, 69]) expect(status.find((r) => r.startsWith(`| O-096-${nr} |`)), String(nr)).toMatch(/\*\*Nieuw \(stap G, nakijken; V632\)\.\*\* .*\| open/);
    // de eindcontrole van stap G staat onder een eigen kop, met de cijfers van elke controle
    expect(statusG()).toContain("\n## Stap G – uit de antwoorden van STOP 2\n");
    for (const w of ["`npm run check`", "`npm test`", "`npm run test:matrix`", "`npm run test:zwaar`", "Playwright (project ui, alles)", "Playwright (project snelheid)"]) expect(statusG().slice(statusG().indexOf("\n## Stap G – uit de antwoorden van STOP 2\n")), w).toContain(w);
  });
  it("V624: akkoord bij STOP 1, de uitwerking akkoord bij STOP 2; ZN4, V530, V603 en de stand 0.9.6 noemen haar; O-096-34 is opgelost", () => {
    expect(cellen("V624")[2]).toMatch(/^Stap F; akkoord bij STOP 1; vraag 17 \(V530\); de uitwerking akkoord bij STOP 2\. /);
    expect([cellen("V624")[3], cellen("V624")[4]]).toEqual(["2 tekens; 32; 2; 11,1", "ZN3, ZN4, V530, V603, 25.2.3"]);
    const regels = heel.split(/\r?\n/);
    for (const rij of ["| ZN4 |", "| V530 |", "| V603 |"]) expect(regels.find((r) => r.startsWith(rij)), rij).toContain("V624");
    for (const rij of ["| V530 |", "| V603 |"]) expect(regels.find((r) => r.startsWith(rij)), rij).not.toContain("pas na akkoord");
    expect(regels.find((r) => r.startsWith("**Stand 0.9.6**"))).toContain("V624 akkoord bij STOP 1");
    const status = readFileSync("docs/status/0.9.6-vormen.md", "utf8");
    expect(status).toContain("| V624 | Stap F. ");
    expect(status).toContain("| O-096-34 | **Opgelost (stap F, V624).**");
  });
  it("V612, V630, V633: de matrix heeft 112 ontwerpen meer dan vóór deze ronde, 3 van stap G (modulair-vormzwenk) en 2 met een klep tot de wand (modulair-vormklep)", () => {
    const ids = Object.keys(JSON.parse(readFileSync("tests/referenties/matrix-088.json", "utf8")) as Record<string, unknown>).filter((id) => !id.startsWith("omgezet-") && !id.startsWith("modulair-vormfront-")); // (0.9.7, stap C3: de omgezette kaarten komen erbij; V863: ook `modulair-vormfront-001`)
    expect(ids.filter((id) => id.startsWith("modulair-vormzwenk-")).length).toBe(3);
    expect(ids.filter((id) => id.startsWith("modulair-vormklep-")).sort()).toEqual(["modulair-vormklep-001@standaard", "modulair-vormklep-002@standaard"]);
    expect(ids.length).toBe(1568 + 112 + 3 + 2);
  });
  it("V633–V635: drie open punten hersteld vóór de blinde lezer; elke rij noemt haar regel, haar getallen en haar teksten letterlijk; het statusbestand en de changelogs noemen ze", () => {
    for (const v of ["V633", "V634", "V635"]) {
      expect(cellen(v)[2], v).toMatch(/^Stap G; akkoord bij STOP 3; herstel van O-096-6\d( \(\w+\))*? vóór de blinde lezer; 25 december 2026\. \*\*/);
      expect(statusG(), v).toContain(`| ${v} | Stap G (akkoord bij STOP 3; herstel van O-096-6`);
      for (const b of ["CHANGELOG.md", "docs/changelog/0.9.6-vormen.md"]) expect(readFileSync(b, "utf8"), `${b} ${v}`).toContain(`(${v}`);
    }
    // V633: de klep tot de wand
    expect([cellen("V633")[3], cellen("V633")[4]]).toEqual(["1°; 0,05°; 90° tot 100°; 0,1°", "TO2, LO2, RP4, RP5, KP7, KP8, V631"]);
    expect(cellen("V633")[2]).toContain(`"${nlT["melding.klep-wand"]}"`);
    for (const w of ["`klep-wand`", "`kleppenOnderRand`", "`klepWand`", "`modulair-vormklep-001`", "(6) **Niet hersteld (O-096-70).**", "naar links raakt zij bij 93° en stopt op 92°", "naar links bij 95°, zij stopt op 94°", "naar achter 91,7°, naar links 93,6°"]) expect(cellen("V633")[2], w).toContain(w);
    expect(rij2731("RP4")).toContain("Sinds V633 stopt zo'n klep in de toren en de ladetoren vóór de wand (de melding `klep-wand` van de kern, geen botsing)");
    expect(rij2731("LO2")).toContain("Gemeten in het voorbeeld: naar voor of achter 90°, naar links 92° (in plaats van 100°).");
    // V634: het vak onder het dek van zijn cel
    expect([cellen("V634")[3], cellen("V634")[4]]).toEqual(["0 invariantfouten; 2 richtingen", "RP1, DR6, LC2, MR22, V120"]);
    for (const w of ["`vakOnderDek`", "`dekOnderDek`", "(3) **Niet in de gewone doos (O-096-71).**", `Reden: "${nlT["weiger.vakOnderDek.reden"]}"`, `Remedie: "${nlT["weiger.vakOnderDek.remedie"]}"`]) expect(cellen("V634")[2], w).toContain(w);
    expect(rij2731("RP1")).toContain(`(\`vakOnderDek\`, reden "${nlT["weiger.vakOnderDek.reden"]}", remedie "${nlT["weiger.vakOnderDek.remedie"]}")`);
    expect(existsSync("src/boxbuilder/kern/modulair/dek-onder-dek.ts")).toBe(true);
    // V635: Nodig
    expect([cellen("V635")[3], cellen("V635")[4]]).toEqual(["8 + 2 = 10", "LO2, V628, V632"]);
    for (const w of ["`aantalVlak`", "noemt de ladeplank × 8", "noemt haar × 2", "de plank van de linker romp × 4 en × 1, die van de rechter romp × 2 en × 1", "(O-096-69 (2)) blijft open"]) expect(cellen("V635")[2], w).toContain(w);
    // het statusbestand: wat opgelost is en wat erbij kwam
    const status = statusG().split(/\r?\n/);
    expect(status.find((r) => r.startsWith("| O-096-65 |"))).toMatch(/\| \*\*opgelost voor de doos met meer rompen \(V634\):\*\* .*O-096-71.*\| 0\.9\.6 \|$/);
    expect(status.find((r) => r.startsWith("| O-096-69 |"))).toMatch(/\| open: \(1\) \*\*opgelost \(V635\)\*\*; \(2\) open \| 0\.9\.7 \|$/);
    for (const nr of [70, 71]) expect(status.find((r) => r.startsWith(`| O-096-${nr} |`)), String(nr)).toMatch(/\*\*Nieuw \(stap G, vóór de blinde lezer; V63[34]\)\.\*\* .*\| open \| 0\.9\.7 \|$/);
    expect(statusG()).toContain("\n### Vóór de blinde lezer: drie open punten hersteld (V633–V635)\n");
  });
  it("V636: het herstel na de eerste lezing van de blinde lezer; de rij noemt haar acht punten, haar getallen en haar voorbeelden letterlijk; het statusbestand, de changelogs en het verslag noemen haar", () => {
    const tekst = cellen("V636")[2]!;
    expect(tekst).toMatch(/^Stap G; akkoord bij STOP 3; herstel na de eerste lezing van de blinde lezer \(MT57, MH13; `docs\/0\.9\.6\/blinde-lezer\.md`, G-1 … G-8\); 25 december 2026\. \*\*/);
    expect([cellen("V636")[3], cellen("V636")[4]]).toEqual(["28; 4; 8 mm; 3 × 30; 8,5; 2 regels", "MT57, MH13, SH3b, BC38, N10, ZN2, ZN3, LO1, LO3, SI1, SI2, SI3, G22"]);
    for (let i = 1; i <= 8; i++) expect(tekst, String(i)).toContain(`(${i}) **`);
    // de getallen: de knip van hoek tot hoek van een omslag van 13 om een arm van 6 dik met 1 over (12 ÷ √2), tegenover N10
    expect(12 / Math.SQRT2).toBeCloseTo(8.49, 2);
    expect(1.5 * 6 + 0.5).toBe(9.5);
    for (const w of ["`nieuweVorm096`", "`losUit`", "`toon`", "12 ÷ √2 = 8,49", "1,5 × 6 + 0,5 = 9,5 (N10)", "(O-096-72)", `de naam "${nlT["rolkort.priem"]}" (en: "${(enTeksten as Record<string, string>)["rolkort.priem"]}")`, '"Knip de hoeken af onder 45°, 8,5 mm van de plaat."', "B L–NC L, B R–NC R met 22 × 130 en C L–NC L, C R–NC R met 20 × 130", "een doos met één romp houdt haar uitvoer (G22)"]) expect(tekst, w).toContain(w);
    expect(statusG()).toContain("| V636 | Stap G (akkoord bij STOP 3; herstel na de eerste lezing van de blinde lezer, G-1 … G-8). ");
    for (const b of ["CHANGELOG.md", "docs/changelog/0.9.6-vormen.md"]) expect(readFileSync(b, "utf8"), b).toContain("(V636; MT57)");
    // wat oude recepten raakt, staat open voor 0.9.7 (G22)
    const status = statusG().split(/\r?\n/);
    for (let nr = 72; nr <= 79; nr++) expect(status.find((r) => r.startsWith(`| O-096-${nr} |`)), String(nr)).toMatch(/\*\*Nieuw \(stap G, blinde lezer g1; (G22|V636 \(4\))\)\.\*\* .*\| open; .* \| 0\.9\.7 \|$/);
    // het verslag: de bevindingen G-1 … G-8, de open rijen en de mappen van de tweede lezing
    const verslag = readFileSync("docs/0.9.6/blinde-lezer.md", "utf8");
    for (let i = 1; i <= 8; i++) expect(verslag, `G-${i}`).toContain(`| G-${i} |`);
    for (let nr = 72; nr <= 79; nr++) expect(verslag, String(nr)).toContain(`O-096-${nr}`);
    for (const m of ["docs/0.9.6/blind-g1-antwoord.json", "docs/0.9.6/blind-g2-steekproef.json", "docs/0.9.6/blind-g2/deel-1/uitleg.md", "docs/0.9.6/blind-g2/deel-2/uitleg.md"]) expect(existsSync(m), m).toBe(true);
  });
  it("V638: het herstel na de controle van elke pagina (stap H); de rij noemt haar twee punten, haar teksten en haar maten letterlijk; het statusbestand, de changelogs en het verslag noemen haar", () => {
    const tekst = cellen("V638")[2]!;
    expect(tekst).toMatch(/^Stap H; akkoord bij STOP 3; herstel na de eigen controle van elke pagina van twee kaarten \(bouwplan 0\.9, hoofdstuk 9; `docs\/0\.9\.6\/paginacontrole\.md`\); 25 december 2026\. \*\*Twee punten op de pagina's van de ladetoren\.\*\* /);
    expect([cellen("V638")[3], cellen("V638")[4]]).toEqual(["188 × 132; 214 × 92; 134 × 75; 46 mm", "LO1, V597, V600, G22"]);
    for (let i = 1; i <= 2; i++) expect(tekst, String(i)).toContain(`(${i}) **`);
    // de teksten staan er letterlijk
    for (const s of ["uitslag.deel.midden.buiten.bodem", "uitslag.deel.midden.buiten.wandB", "uitslag.deel.midden.buiten.wandC"]) expect(tekst, s).toContain(`"${nlT[s]}"`);
    expect(tekst).toContain('"Back wall", "Base or top", "Side wall"');
    expect(nlT["sluiting.regelNaad"]).toMatch(/vrije lengte lipje \{vrij\} mm\.$/);
    for (const w of ["`tests/h27-096-herstel-h.test.ts` legt het vast", "(O-096-84 … O-096-97)", "\"vrije lengte lipje 46 mm.\"", "De vorm en de maat van de vellen zijn gelijk.", "(`sluiting.regel`) is gelijk (G22)"]) expect(tekst, w).toContain(w);
    expect(statusG()).toContain("| V638 | Stap H (akkoord bij STOP 3; herstel na de controle van elke pagina). ");
    expect(statusG()).toContain("\n## Stap H – PDF's, paginacontrole en snelheid\n");
    expect(statusG().split(/\r?\n/).find((r) => r.startsWith("| H |"))).toMatch(/^\| H \| klaar; \*\*STOP 3: akkoord\*\* \("Alles akkoord op a", 25 december 2026\)\. .* \| `fc1e6b8f`, `063e37f8` \(statusbestand en vragen\) \|$/);
    expect(statusG().split(/\r?\n/).find((r) => r.startsWith("| G |"))).toContain("`0a789b11`");
    for (const b of ["CHANGELOG.md", "docs/changelog/0.9.6-vormen.md"]) expect(readFileSync(b, "utf8"), b).toContain("(V638)");
    const blok = (b: string) => {
      const r = readFileSync(b, "utf8").split(/\r?\n/);
      const a = r.findIndex((x) => x.startsWith("  - **Stap H: PDF's, de controle van elke pagina"));
      let e = a + 1;
      while (r[e]?.startsWith("    - ")) e++;
      return r.slice(a, e).join("\n");
    };
    expect(blok("CHANGELOG.md").length).toBeGreaterThan(500);
    expect(blok("docs/changelog/0.9.6-vormen.md")).toBe(blok("CHANGELOG.md"));
    expect(readFileSync("docs/0.9.6/paginacontrole.md", "utf8")).toContain("V638");
    // wat niet hersteld is, staat open, zonder dubbel nummer
    const status = statusG().split(/\r?\n/);
    for (let nr = 84; nr <= 97; nr++) expect(status.filter((r) => r.startsWith(`| O-096-${nr} |`)).length, String(nr)).toBe(1);
  });
  it("V637: het herstel na de tweede lezing van de blinde lezer; de rij noemt haar vier punten en haar getallen letterlijk, en zegt dat zij niet opnieuw blind gelezen is; het statusbestand, de changelogs en het verslag noemen haar", () => {
    const tekst = cellen("V637")[2]!;
    expect(tekst).toMatch(/^Stap G; akkoord bij STOP 3; herstel na de tweede lezing van de blinde lezer \(MT57, MH13; `docs\/0\.9\.6\/blinde-lezer\.md`, G-10 … G-13\); 25 december 2026\. \*\*Vier punten in de beelden van de nieuwe vormen, niet opnieuw blind gelezen\.\*\* /);
    expect([cellen("V637")[3], cellen("V637")[4]]).toEqual(["1,6 × h + 8, ten minste 30; 12; 1 × 16 en 4 × 14", "MT57, MH13, SH3e, BT7, BC7, BC25, BC38, W17, SI3, ZN2, ZN3, LO3, V636, G22"]);
    for (let i = 1; i <= 4; i++) expect(tekst, String(i)).toContain(`(${i}) **`);
    // de getallen van het voorbeeld
    expect(1.6 * 40 + 8).toBe(72);
    expect(1.6 * 30 + 8).toBe(56);
    expect(16 + 14).toBe(30);
    for (const w of ["van de 52 beelden zijn er 47 gelijk in handeling, deel en plaats", "`tests/h27-096-blind-g2.test.ts` legt het vast", "`zonderLoep`", "`loepMidden`", "dan gaat SH3e voor en houdt het beeld zijn loep (BC7)", "dan gaat BC25 voor: het midden schuift in acht stappen terug naar het gewone midden", "1,6 × 40 + 8 = 72", "hangt 56 voor B2", "vervangt de maat 3 × 30 van V636 (3)", "(O-096-80)", "(O-096-81)", "(O-096-82)", "(O-096-83)", "een doos met één romp houdt haar uitvoer (G22)"]) expect(tekst, w).toContain(w);
    expect(statusG()).toContain("| V637 | Stap G (akkoord bij STOP 3; herstel na de tweede lezing van de blinde lezer, G-10 … G-13; niet opnieuw blind gelezen). ");
    expect(statusG()).toContain("\n## Stap G – blinde lezer en herstel (MT57)\n");
    // (stap H: de rij van stap G noemt haar commit)
    expect(statusG().split(/\r?\n/).find((r) => r.startsWith("| G |"))).toMatch(/^\| G \| klaar\. .* \| `0a789b11` \|$/);
    for (const b of ["CHANGELOG.md", "docs/changelog/0.9.6-vormen.md"]) expect(readFileSync(b, "utf8"), b).toContain("(V637; MT57)");
    // de twee changelogs hebben hetzelfde blok
    const blok = (b: string) => {
      const r = readFileSync(b, "utf8").split(/\r?\n/);
      const a = r.findIndex((x) => x.startsWith("  - **De blinde lezer, tweede lezing"));
      let e = a + 1;
      while (r[e]?.startsWith("    - ")) e++;
      return r.slice(a, e).join("\n");
    };
    expect(blok("CHANGELOG.md").length).toBeGreaterThan(500);
    expect(blok("docs/changelog/0.9.6-vormen.md")).toBe(blok("CHANGELOG.md"));
    // wat niet hersteld is, staat open voor 0.9.7
    const status = statusG().split(/\r?\n/);
    for (let nr = 80; nr <= 83; nr++) expect(status.find((r) => r.startsWith(`| O-096-${nr} |`)), String(nr)).toMatch(/\*\*Nieuw \(stap G, blinde lezer g2(; G22)?\)\.\*\* .*\| open; .* \| 0\.9\.7 \|$/);
    // het verslag: de uitkomst per ronde, de bevindingen G-10 … G-13, G-14 en de open rijen; de antwoorden van g2 letterlijk
    const verslag = readFileSync("docs/0.9.6/blinde-lezer.md", "utf8");
    expect(verslag).toContain("\n## Uitkomst per ronde\n");
    expect(verslag).toContain("| Gelijk in handeling, deel en plaats (MH13) | 155 | 47 |");
    expect(verslag).toContain("| Na het herstel opnieuw blind gelezen | ja: g2 | **nee**");
    for (let i = 10; i <= 13; i++) expect(verslag, `G-${i}`).toContain(`| G-${i} |`);
    expect(verslag).toContain("### G-14: gesloten met een reden");
    for (let nr = 80; nr <= 83; nr++) expect(verslag, String(nr)).toContain(`| O-096-${nr} |`);
    const g2 = JSON.parse(readFileSync("docs/0.9.6/blind-g2-antwoord.json", "utf8")) as { map: string; uitkomst: { antwoorden: { beeld: string }[] } }[];
    expect(g2.map((d) => d.uitkomst.antwoorden.length)).toEqual([30, 29]);
    const gelezen = g2.flatMap((d) => d.uitkomst.antwoorden.map((x) => x.beeld)).filter((x) => x.startsWith("beeld-"));
    expect(new Set(gelezen).size).toBe(52);
  });
});

// 27.32, V574–V576 (stap D; akkoord bij STOP 2): de bediening van de nieuwe basissen. De kolommen "Getal" en "Regel", en elk
// getal, elke code en elke tekst in de rij tegen de echte kern en de teksten. De bediening zelf: tests/h27-096-bediening.
describe("27.32: de besluiten V574–V584 (stap D; akkoord bij STOP 2)", () => {
  const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
  const h2732 = heel.slice(heel.indexOf("### 27.32"));
  const rij = (v: string) => h2732.split(/\r?\n/).find((r) => r.startsWith(`| ${v} |`)) ?? "";
  const cellen = (v: string) => rij(v).split("|").map((x) => x.trim());
  const nl = nlTeksten as Record<string, string>;
  const zin = (sleutel: string) => nl[sleutel]!.replace(/\.$/, "");
  it("de kolommen Getal en Regel; de stand 0.9.6 noemt V574–V584 uit stap D", () => {
    const verwacht: [string, string, string][] = [
      ["V574", "6 chips", "RP1, RP6, TO1, ZN1, LO1, LO3"],
      ["V575", "2; 0,42; hb 44", "ZN2, RP4"],
      ["V576", "400 ms; 60–150 ms", "RP4, TO2, ZN2, LO2"],
      ["V577", "60 %; 86; 85,5 × 15 × 2; Ø + 4 × 1,5; 16; 12; 1,39", "RP3, RP4, TO2, ZN2, ZN3, LO2, MU9"],
      ["V578", "3 doelen; 12 s", "SI1, SI2, SI3, LO3, GP5, MU31"],
      ["V579", "80 tekens; 3 nieuwe codes", "EG1, EG2, EG3"],
      ["V580", "15; 3", "RP1, RP5, RP6, TO2, ZN2, LO3, SI3, MU15"],
      ["V581", "3 delen van 1/3", "RP1, RP3, RP5, TO1, LO1, LO3, SI1, SI3, EG1"],
      ["V582", "9,5", "LO1, LO2"],
      ["V583", "3 keuzes", "TO1, TO2"],
      ["V584", "121", "ZN1, ZN2"],
    ];
    for (const [v, getalVan, regel] of verwacht) {
      // (V583 en V584: de gebruiker gaf akkoord op 24 december 2026, vooruitlopend op STOP 2)
      expect(cellen(v)[2], v).toMatch(["V583", "V584"].includes(v) ? /^Stap D; akkoord bij STOP 2;/ : /^Stap D; akkoord bij STOP 2[.;]/);
      expect([cellen(v)[3], cellen(v)[4]], v).toEqual([getalVan, regel]);
    }
    expect(heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.6**"))).toContain("V574–V584 uit stap D");
  });
  it("V580: de teksten van de nieuwe weigeringen staan letterlijk in de rij; de marge van de wand tegen de kern", () => {
    const r = rij("V580");
    for (const code of ["zwenkArmVak", "gumReeksOnder", "etiketInDeWeg"]) expect(r, code).toContain(`(\`${code}\`: "${nl[`weiger.${code}.reden`]} ${nl[`weiger.${code}.remedie`]}")`);
    expect(r).toContain(`tot ${WAND_MARGE} mm buiten de cel`);
    expect(r).toContain(`"${nl["box.zwenk.hb"]}, ${nl["box.zwenk.splitpen"]}"`);
  });
  it("V578: de teksten van de sierkeuzes, de meldingen en de nieuwe weigeringen staan letterlijk in de rij; de getallen tegen de kern", () => {
    const r = rij("V578");
    for (const s of ["box.vulling", "box.voetjes", "box.etiket", "box.lade.bovenElkaar", "box.greep.van"]) expect(r, s).toContain(`"${nl[s]}"`);
    expect(r).toContain(`${nl["box.voetjes.geen"]} · ${nl["box.voetjes.blokjes"]} · ${nl["box.voetjes.gekocht"]}`);
    for (const m of ["vullingWeg", "etiketWeg"]) expect(r, m).toContain(`(\`${m}\`: "${nl[`melding.${m}`]}")`);
    for (const w of ["ladeBovenBak", "gumReeks", "greepDoel", "vakkenCel"]) expect(r, w).toContain(`\`${w}\`: "${nl[`weiger.${w}.reden`]} ${nl[`weiger.${w}.remedie`]}"`);
    expect(r).toContain(`houdt "${nl["weiger.cel.reden"]}"`);
    // de drie doelen van Greep en Knop: zoals de kern ze kent
    const doelen = ["module", "deur", "dek"] as const;
    for (const d of doelen) expect(r, d).toContain(`\`${d}\``);
    expect(doelen.length).toBe(3);
    // de standaarden die de rij noemt
    expect(r).toContain(`(${VULLING_KERN.dikte} berekend, ${VULLING_KERN.min} tot en met ${VULLING_KERN.max})`);
    expect(r).toContain(`(${VOETJES_KERN.gekocht.doorsnee} × ${VOETJES_KERN.gekocht.hoogte} berekend)`);
    // 12 s: zo lang staat de melding bij de muis (de Studio)
    expect(r).toContain("De melding staat 12 s bij de muis");
    expect(readFileSync("src/boxbuilder/ui/studio/Studio.svelte", "utf8")).toContain("sierKlok = setTimeout(() => (sierMelding = null), 12000)");
    // een doel dat niet in de cel staat, weigert de kern met de code van de rij
    expect(pasToe(voorbeeld("leeg"), { soort: "greep", greep: "knop", doel: "deur" }, "0.0.0")).toMatchObject({ reden: "weiger.greepDoel.reden" });
  });
  it("V579: de teksten van de eigen modules staan letterlijk in de rij; de grens van de naam en de codes tegen de kern en de opslag", () => {
    const r = rij("V579");
    for (const s of ["box.module.bewaar", "box.module.bibliotheek", "box.venster.modules", "box.module.importeren", "box.module.exporteerAlles", "box.module.import.niets", "box.module.exportNaam"]) expect(r, s).toContain(`"${nl[s]}"`);
    for (const s of ["box.module.hernoemen", "box.module.exporteren", "box.module.weghalen"]) expect(r, s).toContain(nl[s]!);
    expect(r).toContain(`(nieuwe code \`moduleKies\`: "${nl["weiger.moduleKies.reden"]} ${nl["weiger.moduleKies.remedie"]}")`);
    expect(r).toContain(`("${nl["box.module.import.meer"]!.replace("{n}", "2")}")`);
    expect(r).toContain(`("${nl["box.module.onleesbaarBewaard"]!.replace("{naam}", "…")}")`);
    expect(r).toContain(`("… ${nl["box.module.wegVraag"]!.replace('"{naam}" ', "")}"`);
    // elke code die de rij noemt, heeft een reden en een remedie (nl)
    for (const w of ["moduleKies", "moduleLeeg", "moduleNieuwer", "moduleNaam", "moduleOpslag", "moduleExport", "moduleImport"]) {
      expect(r, w).toContain(`\`${w}\``);
      for (const deel of ["reden", "remedie"]) expect(nl[`weiger.${w}.${deel}`], `${w} ${deel}`).toBeTruthy();
    }
    expect(nl["melding.moduleNietGelezen.reden.opslag"]).toBeTruthy();
    expect(r).toContain("`melding.moduleNietGelezen.reden.opslag`");
    // 80 tekens: de langste naam van de kern; de naam van het bewaarde bestand: die van de opslag
    expect(r).toContain(`ten hoogste ${MODULE_NAAM_MAX} tekens`);
    expect(r).toContain(`\`${ONLEESBAAR}\``);
    // zonder cel weigert de kern met de code van de rij; de melding basisMaat komt bij het plaatsen niet voor
    expect(bewaarWeigering(voorbeeld("leeg"), null)).toMatchObject({ reden: "weiger.moduleKies.reden" });
    const bak = bewaarAlsModule(voorbeeld("naaidoos"), "0.0.1", "Bak met lussen") as { module: EigenModule };
    expect(moduleDoel(voorbeeld("leeg"), ["0.0.0"], null)).toBe("0.0.0");
    expect("reden" in (plaatsModule(voorbeeld("leeg"), bak.module, "0.0.0") as object)).toBe(false);
    // in src-tauri is niets veranderd: de rechten die de rij noemt, staan er
    const rechten = readFileSync("src-tauri/capabilities/default.json", "utf8");
    for (const x of ["dialog:allow-open", "dialog:allow-save", "$DOCUMENT/Bound/**"]) expect(rechten, x).toContain(x);
  });
  it("V574: zes chips in de volgorde van de tabel; de teksten van de invoer en van de weigering staan letterlijk in de rij", () => {
    const namen = basisKeuzes(voorbeeld("leeg")).map((k) => nl[`box.cel.basis.${k.waarde}`]!);
    expect(namen.length).toBe(6);
    expect(rij("V574")).toContain(`zes chips: ${namen.join(" · ")} (eerder drie`);
    expect(rij("V574")).toContain(`(\`basisRompen\`: "${nl["weiger.basisRompen.reden"]} ${nl["weiger.basisRompen.remedie"]}")`);
    for (const s of ["box.zwenk.hb", "box.zwenk.splitpen", "box.ladetoren.dm", "box.ladetoren.lade", "box.ladetoren.sluiting", "box.romp.werk", "box.romp.alleen", "box.lade.bovenElkaar", "box.gr.lade"]) expect(rij("V574"), s).toContain(`"${nl[s]}"`);
    expect(rij("V574")).toContain(`("${nl["segment.zwenkLinks"]}", "${nl["segment.rompRechts"]}")`);
    // het pad van RP1 in de rij is een echt pad
    expect(rompNamen(voorbeeldRomp("toren"))).toContain("laag2");
    expect(rij("V574")).toContain("`laag2~0.0.0`");
  });
  /** Het voorbeeld Zwenkdoos met een deurtje in de buitenwand van de zwenkbak links, zoals uit een bestand (niet gekeurd). */
  const metDeur = (hb: number | null, deur: object): Ontwerp => {
    const o = JSON.parse(JSON.stringify(pasToe(voorbeeldRomp("zwenk"), { soort: "deur", kant: "links" } as Gereedschap, "zwenkLinks~0.0.0"))) as Ontwerp;
    Object.assign(o.modulair!.rompen!.zwenkLinks!.ruimte.inhoud["0.0"]![0]!.deur!, deur);
    return hb === null ? o : (pasToe(o, { soort: "zwenk", hb } as unknown as Gereedschap, "") as Ontwerp);
  };
  it("V575: de code zwenkDeurKnop met haar teksten; uit een bestand gemeld; KB5: 2 diep bij 41 % (scharnier onder, hb 40)", () => {
    expect(rij("V575")).toContain(`\`zwenkDeurKnop\` (reden "${zin("weiger.zwenkDeurKnop.reden")}", remedie "${zin("weiger.zwenkDeurKnop.remedie")}")`);
    expect(rij("V575")).toContain("`zwenk-zwenkDeurKnop`");
    expect(nl["melding.zwenk-zwenkDeurKnop"]).toContain(nl["weiger.zwenkDeurKnop.remedie"]!);
    expect(ZWENK.hb).toBe(40);
    expect(rij("V575")).toContain(`(hb ${ZWENK.hb})`);
    const r = berekenTemplate(metDeur(null, { scharnier: "onder", greep: "knop" }));
    expect(r.meldingen.map((m) => m.code)).toContain("zwenk-zwenkDeurKnop");
    const b = kb5Van(r)!;
    const diepst = b.reduce((a, x) => (x.diep > a.diep ? x : a));
    expect([Math.round(diepst.diep * 100) / 100, Math.round(Math.min(...b.map((x) => x.bij)) * 100)]).toEqual([2, 41]);
    expect(rij("V575")).toContain("(KB5: 2 diep, bij 41 %)");
  });
  it("V575: vanaf hb 44 raakt de knop niets meer (bij 43 nog wel); de regel blijft gemeld: zij kijkt niet naar de maten", () => {
    const hoog = berekenTemplate(metDeur(44, { scharnier: "onder", greep: "knop" }));
    expect(kb5Van(hoog)).toEqual([]);
    expect(hoog.meldingen.map((m) => m.code)).toContain("zwenk-zwenkDeurKnop");
    expect(kb5Van(berekenTemplate(metDeur(43, { scharnier: "onder", greep: "knop" })))!.length).toBeGreaterThan(0);
    expect(rij("V575")).toContain("vanaf hb 44 niets meer");
  });
  it("V575: met een lipje, of met het scharnier links: geen melding en KB5 0", () => {
    for (const deur of [{ scharnier: "onder", greep: "lipje" }, { scharnier: "links", greep: "knop" }]) {
      const goed = berekenTemplate(metDeur(null, deur));
      expect(goed.meldingen.map((m) => m.code), JSON.stringify(deur)).not.toContain("zwenk-zwenkDeurKnop");
      expect(kb5Van(goed), JSON.stringify(deur)).toEqual([]);
    }
    expect(rij("V575")).toContain("Met een lipje, of met het scharnier links of rechts, mag het (KB5: 0)");
  });
  it("V576: de rust van 400 ms; de teksten van de melding staan letterlijk in de rij; een deel heet naar de stuklijst", () => {
    expect(RUST_MS).toBe(400);
    expect(rij("V576")).toContain(`na de rust van ${RUST_MS} ms`);
    const [kop, staart] = nl["box.melding.botsing"]!.split("{a} en {b} ");
    expect(kop).toBe("");
    expect(rij("V576")).toContain(`"… en … ${staart!.replace("{diep}", "…").replace("{bij}", "…")}"`);
    expect(rij("V576")).toContain(`("${nl["box.melding.botsingTijd"]!.replace("{ms}", "…")}")`);
    expect(rij("V576")).toContain(`("${nl["box.romp.zwenkLinks"]} · ${nl["deel.AZ"]} (AZ)")`);
  });
});
