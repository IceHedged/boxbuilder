// Bouwplan 0.8.5, stap K (MH5, MH6, STOP 2): de PDF van de voorbeelden van de modulaire doos naar docs/0.8.5/pdf/, en
// elke pagina als SVG naar docs/0.8.5/svg/<naam>/ (PNG: node scripts/svg-naar-png.cjs docs/0.8.5/svg/<naam>
// docs/0.8.5/png/<naam>). Ook de Magneetdoos (H28) en twee ontwerpen uit de matrix met de recepten die de voorbeelden
// niet hebben (drie niveaus: steun tegen steun; rondom en schuifbak). Bij elke export: de verwachte zin per beeld naar
// docs/0.8.5/svg/<naam>/zinnen.json (voor de blinde lezer, MH5: scripts/blind-085.cjs).
// Alleen met EXPORT085=1; één voorbeeld: KAART=naaidoos.
import { DRIE_UITSNEDES } from "./helpers/inzet-voorbeelden";
import { mkdirSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { VOORBEELDEN } from "../src/boxbuilder/kern/modulair/voorbeeld-bomen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { maakHandleidingVan, teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { gereedschapReeksen086, matrix090Magneetdoos, matrix090Sluiting, matrix092Materiaal, matrix093DekDeurWand, matrix093Duim, matrix094Kaart, matrix094VrijeVorm, matrix095Lades, matrix095Vierkant, modulaireVoorbeelden, sluiting090 } from "./helpers/composities";

const metGereedschap = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const n = pasToe(o, g, pad);
  if ("reden" in n) throw new Error(`geweigerd: ${n.reden}`);
  return n;
};
import { nieuweOntwerpen095 } from "./helpers/ontwerpen-095";
import { matrix096Vormen } from "./helpers/matrix-096";
import { TORENS } from "./helpers/torens";
import { LADETORENS } from "./helpers/ladetorens";
import { ZWENKDOZEN } from "./helpers/zwenkdozen";
import { SIERDOZEN } from "./helpers/sierdozen";
const uit096 = (id: string) => () => matrix096Vormen().find((c) => c.id === id)!.maak();
import { maakPdf } from "../src/boxbuilder/pdf/pdf";
import { testLetters } from "./helpers/letters";
import { getBBoxLibron } from "./helpers/dom";
import { vertaal, type Sleutel } from "../src/i18n";

// bouwplan 0.8.6 (SP1–SP10): MAP=docs/0.8.6 schrijft naar de map van 0.8.6
const MAP = process.env.MAP ?? "docs/0.8.5";
// bouwplan 0.8.6, stap M: TAAL=en maakt de Engelse PDF (een voorbeeld: `<naam>-en.pdf`, svg in `<naam>-en/`)
const TAAL: "nl" | "en" = process.env.TAAL === "en" ? "en" : "nl";
const ACHTER = TAAL === "en" ? "-en" : "";
const uitMatrix = (id: string) => () => modulaireVoorbeelden().find((c) => c.id === id)!.maak();
const ontwerpen: [string, () => Ontwerp][] = [
  ...(Object.keys(VOORBEELDEN) as (keyof typeof VOORBEELDEN)[]).map((n): [string, () => Ontwerp] => [n, () => voorbeeld(n, TAAL)]),
  ["magneetdoos", () => nieuwOntwerpVan("magneetdoos", "nl", undefined, "Magneetdoos")],
  ["drie-niveaus", uitMatrix("modulair-drie-niveaus@standaard")],
  ["rondom-en-schuifbak", uitMatrix("modulair-rondom-en-schuifbak@standaard")],
  // bouwplan 0.8.6, stap D: de Naaidoos met richels (DR2–DR5), met vakken als steun (DR6), en een proefdoos met een
  // tussenbodem (DK1–DK10)
  ["naaidoos-richels", () => metGereedschap(voorbeeld("naaidoos"), { soort: "dragerSoort", dragerSoort: "richel" }, "0.0.1")],
  ["naaidoos-vakken", () => metGereedschap(voorbeeld("naaidoos"), { soort: "vakken", bewerking: { soort: "rij-erbij" } }, "0.0.0")],
  ["tussenbodem", uitMatrix("modulair-tussenbodem@standaard")],
  // bouwplan 0.8.6, stap F: een klep (KP3–KP7, lipje), een klep met een knop onder het deksel (KP8, GP4) en een lade
  // met een knop (GP4, V59); de Theedoos (dekseltjes met lipje) staat bij de voorbeelden
  ["klep", uitMatrix("modulair-klep-achter@standaard")],
  ["klep-knop", uitMatrix("modulair-klep-knop-deksel@standaard")],
  ["lade-knop", uitMatrix("modulair-lade-knop@standaard")],
  // bouwplan 0.8.6, stap I: een lade links en een lade achter (gedeeltelijke openingen: LC4, OP2, OP6), en een lade met
  // een uitsparing en een lade met een gat in één wand (OP3)
  ["lades-links-achter", uitMatrix("modulair-lades-links-achter@groot")],
  ["lade-uitsparing", uitMatrix("modulair-lade-uitsparing@standaard")],
  ["twee-openingen", uitMatrix("modulair-twee-openingen@standaard")],
  // bouwplan 0.8.6, stap J: de Doos met luikjes staat bij de voorbeelden; twee deurtjes naast elkaar (DT5: de aanslag
  // van het eerste op het binnenlinnen van het tweede) en een laag deurtje onder een deksel (V102)
  ["twee-deuren", uitMatrix("modulair-twee-deuren@standaard")],
  ["deur-deksel", uitMatrix("modulair-deur-deksel@standaard")],
  // bouwplan 0.8.6, stap K: de Sieradendoos met een halve maan in het front van de lade (GP3) en de Naaidoos met de
  // duimuitsparing in de korte wanden van de losse bak
  ["sieradendoos-halve-maan", () => metGereedschap(voorbeeld("sieradendoos"), { soort: "greep", greep: "halveMaan" }, "0.0.0")],
  ["naaidoos-duim", () => metGereedschap(voorbeeld("naaidoos"), { soort: "greep", greep: "duim" }, "0.0.1")],
  // bouwplan 0.8.7, stap B (blinde lezer op de gewijzigde beelden): het dek op steunen met de lijm eronder (HS1) en de
  // ladekast O4 ("lade passen", HS8)
  ["dek-op-steunen", () => gereedschapReeksen086().find((c) => c.id === "modulair-reeks086-127@standaard")!.maak()],
  ["o4", () => nieuwOntwerpVan("o4", "nl")],
  // bouwplan 0.8.7, stap D: de Lege basisdoos met een inzet zonder uitsnede (IZ4: "Bak met inzet") en met één open
  // rechthoek van 122 × 42 in het midden (IZ5, IZ9)
  ["bak-met-inzet", () => metGereedschap({ ...voorbeeld("leeg", TAAL), naam: "Bak met inzet" }, { soort: "inzet" }, "0.0.0")],
  // stap E: "Inzet met drie uitsnedes" (IZ4): een cirkel en een afgeronde rechthoek met lippen, een ovaal open
  ["inzet-drie", () => metGereedschap(metGereedschap({ ...voorbeeld("leeg", TAAL), naam: "Inzet met drie uitsnedes" }, { soort: "inzet" }, "0.0.0"), { soort: "uitsnedes", uitsnedes: DRIE_UITSNEDES }, "0.0.0")],
  ["inzet-open", () => metGereedschap(metGereedschap({ ...voorbeeld("leeg", TAAL), naam: "Inzet met open uitsnede" }, { soort: "inzet" }, "0.0.0"), { soort: "uitsnedes", uitsnedes: [{ vorm: "rechthoek", x: 99, y: 64, l: 122, b: 42, soort: "open" }] }, "0.0.0")],
  // bouwplan 0.9, ronde 0.9.0, stap G en H (blinde lezer, PDF's): de template Magneetdoos met pen en lus (PN1–PN3)
  // en met magneetfolie (MF1–MF3), de kaart Magneetdoos met magneetfolie met de folie op het papier (MF2), en het
  // ontwerp van de matrix waar "klep aandrukken" een andere camera kiest (V274)
  ["magneetdoos-pen", () => matrix090Magneetdoos().find((c) => c.id === "magneetdoos-sl-pen@standaard")!.maak()],
  ["magneetdoos-folie", () => matrix090Magneetdoos().find((c) => c.id === "magneetdoos-sl-folie@standaard")!.maak()],
  ["folie-op-papier", () => ({ ...voorbeeld("magneetFolie", TAAL), sluiting: sluiting090("folie-papier") })],
  ["klep-andere-camera", () => matrix090Sluiting().find((c) => c.id === "modulair-sl-012@standaard")!.maak()],
  // bouwplan 0.9, ronde 0.9.1 (versie 0.9.2), stap G (blinde lezer): de nieuwe kaart staat bij de voorbeelden
  // ("materiaal"); drie ontwerpen van de matrix met een gewijzigd beeld: een klep van 2,5 die tot 97,5° opent (V311 a),
  // een lade van 4 met haar front als actiedeel (V311 b) en "bak passen" met een andere camera (V312)
  ["klep-dik", () => matrix092Materiaal().find((c) => c.id === "modulair-mat-032@standaard")!.maak()],
  ["lade-dik", () => matrix092Materiaal().find((c) => c.id === "modulair-mat-037@groot")!.maak()],
  ["bak-camera", () => matrix092Materiaal().find((c) => c.id === "modulair-mat-025@klein")!.maak()],
  // bouwplan 0.9, ronde 0.9.2 (versie 0.9.3), stappen G en H: vijf ontwerpen van de matrix "dek, deur en wand" naast de
  // kaart dekDeurWand: het schuifdeksel met een valklep onder en de klepstop van de basis (V349), de valklep boven, het
  // deurtje in een schot (met een klep met klepstop), het deurtje in een schot met een knop (V346) en de losse wanden
  ["ddw-schuif-onder", () => matrix093DekDeurWand().find((c) => c.id === "modulair-ddw-003@klein")!.maak()],
  ["ddw-boven", () => matrix093DekDeurWand().find((c) => c.id === "modulair-ddw-021@klein")!.maak()],
  ["ddw-schot", () => matrix093DekDeurWand().find((c) => c.id === "modulair-ddw-005@standaard")!.maak()],
  ["ddw-schot-knop", () => matrix093DekDeurWand().find((c) => c.id === "modulair-ddw-006@klein")!.maak()],
  ["ddw-wand", () => matrix093DekDeurWand().find((c) => c.id === "modulair-wand-012@standaard")!.maak()],
  // herstel na stap I (V360, V361): de duimuitsparing van een schuifdeksel
  ["ddw-duim", () => matrix093Duim()[0]!.maak()],
  // bouwplan 0.9, ronde 0.9.3 (versie 0.9.4), stappen G en H: vier ontwerpen van de matrix "vrije vorm" naast de kaart
  // vrijeVorm: een afgerond gat met een rond venster en een door-plateau (vv-001), een gat in een schot met een
  // acrylspiegel op het dek en op de basis en een bed van drie lagen (vv-022), een ovaal gat met een ovaal venster en een
  // bed (vv-008), een ovaal gat met een door van drie lagen in de maat groot (vv-028); en de kaart met een door (V428, V429)
  ["vv-afgerond-door", () => matrix094VrijeVorm().find((c) => c.id === "modulair-vv-001@standaard")!.maak()],
  ["vv-schot-acryl", () => matrix094VrijeVorm().find((c) => c.id === "modulair-vv-022@standaard")!.maak()],
  ["vv-ovaal-bed", () => matrix094VrijeVorm().find((c) => c.id === "modulair-vv-008@standaard")!.maak()],
  ["vv-ovaal-groot", () => matrix094VrijeVorm().find((c) => c.id === "modulair-vv-028@groot")!.maak()],
  ["vv-kaart-door", () => matrix094Kaart().find((c) => c.id === "modulair-vv-kaart-door-rechthoek")!.maak()],
  // bouwplan 0.9, ronde 0.9.4 (versie 0.9.5), stap G (MT57): zes ontwerpen van "lades" naast de kaart ladekastje (LK-groep
  // van 2 met ladeplank en bovenplaat, frontplaten met een knop, twee vakken en een bakje): een lade rechts met een
  // niveau en een bakje erop, een frontplaat met een lusje en een los deksel ("klaar, open", V486; lade-012); een lade in
  // een losse bak met een bakje in de lade (LN1–LN3, V473); een LK-groep van 2 met een niveau erboven (geen bovenplaat),
  // frontplaten van 4 en een deksel (lade-008); een LK-groep van 3 bij een scharnier (V488; lade-031) en bij de
  // Magneetdoos (lade-016); en een vierkante bodem (V490)
  ["lade-niveau-lusje", () => matrix095Lades().find((c) => c.id === "modulair-lade-012@klein")!.maak()],
  ["lade-in-bak", () => nieuweOntwerpen095().find(([n]) => n === "lade in een bak met een ruimte")![1]],
  ["lk-niveau-boven", () => matrix095Lades().find((c) => c.id === "modulair-lade-008@klein")!.maak()],
  ["lk-scharnier", () => matrix095Lades().find((c) => c.id === "modulair-lade-031@klein")!.maak()],
  ["lk-magneet", () => matrix095Lades().find((c) => c.id === "modulair-lade-016@klein")!.maak()],
  ["lk-vierkant", () => matrix095Vierkant().find((c) => c.id === "modulair-lade-vierkant-2-voor")!.maak()],
  // (de derde lezing, blind-g3: een lade achter en links in een losse bak, en een frontplaat naast een andere, links en rechts)
  ["bak-achter", () => matrix095Lades().find((c) => c.id.startsWith("modulair-lade-001@"))!.maak()],
  ["bak-links", () => matrix095Lades().find((c) => c.id.startsWith("modulair-lade-029@"))!.maak()],
  ["fp-naast-links", () => matrix095Lades().find((c) => c.id.startsWith("modulair-lade-022@"))!.maak()],
  ["fp-naast-rechts", () => matrix095Lades().find((c) => c.id.startsWith("modulair-lade-017@"))!.maak()],
  // bouwplan 0.9, ronde 0.9.5 "nieuwe vormen" (versie 0.9.6), stap G (MT57): de vier kaarten van de ronde (TO1–TO3,
  // LO1–LO3, ZN1–ZN4, SI1–SI3) en achttien ontwerpen voor wat de kaarten niet hebben: een toren met een dak, torens met
  // inhoud in de bakken, ladetorens met halve manen, met een lade met een lusje onderin, met een klep en een dekseltje
  // bovenop, de zwenkdoos met een splitpen van 2 en van 8, met een lade aan de naad (V630) en met een klep op een
  // zwenkbak, de sierkeuzes op andere basissen, een reeks lades in een gewone doos (LO3), een eigen module (EG2) en de
  // klep onder de rand die vóór de wand stopt (V633)
  ["kaart-toren", () => nieuwOntwerpVan("modulair", TAAL, "toren", TAAL === "en" ? "Tower with drawer and flap" : "Toren met lade en klep")],
  ["kaart-ladetoren", () => nieuwOntwerpVan("modulair", TAAL, "ladetoren", TAAL === "en" ? "Drawer tower" : "Ladetoren")],
  ["kaart-zwenkdoos", () => nieuwOntwerpVan("modulair", TAAL, "zwenkdoos", TAAL === "en" ? "Cantilever box" : "Zwenkdoos")],
  ["kaart-sierdoos", () => nieuwOntwerpVan("modulair", TAAL, "sierdoos", TAAL === "en" ? "Box with padded lid, feet and label holder" : "Doos met gevuld deksel, voetjes en etiketvak")],
  ["toren-dak", () => TORENS.find(([n]) => n === "toren (dak)")![1]()],
  ["toren-inzet", () => TORENS.find(([n]) => n === "inzet in de middelste bak")![1]()],
  ["toren-bakken", uit096("modulair-vorm-019@klein")],
  ["toren-klep-wand", uit096("modulair-vormklep-001@standaard")],
  ["ladetoren-manen", () => LADETORENS["5 halve manen links, 3 rechts"]!()],
  ["ladetoren-lusje-onderin", () => LADETORENS["de foto (5 lades met knoppen, een lade onderin)"]!()],
  ["ladetoren-klep", uit096("modulair-vorm-060@standaard")],
  ["ladetoren-dekseltje", uit096("modulair-vorm-030@standaard")],
  ["ladetoren-klep-wand", uit096("modulair-vormklep-002@standaard")],
  ["zwenk-pen-2", () => ZWENKDOZEN["splitpen 2"]!()],
  ["zwenk-pen-8", () => ZWENKDOZEN["splitpen 8"]!()],
  ["zwenk-naad-lusje", uit096("modulair-vormzwenk-001@standaard")],
  ["zwenk-naad-maan", uit096("modulair-vormzwenk-002@klein")],
  ["zwenk-klep", uit096("modulair-vorm-002@standaard")],
  ["sier-scharnier", () => SIERDOZEN["scharnier met blokjes, een gevulde klep en een etiketvak"]!()],
  ["sier-gekocht", () => SIERDOZEN["magneet met gekochte voetjes"]!()],
  ["sier-frontplaat", () => SIERDOZEN["Sieradendoos met een etiketvak op de frontplaat"]!()],
  ["reeks-doos", () => SIERDOZEN["8 lades boven elkaar"]!()],
  ["eigen-module", () => SIERDOZEN["eigen module"]!()],
  // plan 0.9.7, ronde 0.9.6 "omzetten en herzien", stap G (MT57) en H: elke oude kaart ("oud-kraagdoos", "oud-o1-pennenbak" …)
  ...KAARTEN.filter((k) => k.template !== "modulair").map((k): [string, () => Ontwerp] => [k.preset ? `oud-${k.template}-${k.preset}` : `oud-${k.template}`, () => nieuwOntwerpVan(k.template, TAAL, k.preset, vertaal(TAAL, k.naam as Sleutel))]),
];
const namen = ontwerpen.filter(([n]) => !process.env.KAART || process.env.KAART.split(",").includes(n));

describe.skipIf(!process.env.EXPORT085)("0.8.5: PDF van de voorbeelden van de modulaire doos", () => {
  beforeAll(() => {
    const { window } = new JSDOM("<!doctype html><html><body></body></html>");
    const g = globalThis as Record<string, unknown>;
    for (const naam of ["window", "document", "DOMParser", "Node", "Element", "SVGElement", "getComputedStyle", "navigator"]) {
      if (g[naam] === undefined) g[naam] = naam === "window" ? window : (window as unknown as Record<string, unknown>)[naam];
    }
    const proto = (window as unknown as { SVGElement: { prototype: Record<string, unknown> } }).SVGElement.prototype;
    proto.getBBox = getBBoxLibron;
    mkdirSync(`${MAP}/pdf`, { recursive: true });
  });
  for (const [naam, maak] of namen) {
    it(naam, async () => {
      const kaal = maak();
      // zoals de app: elk vlak heeft papier (BA5)
      const o = vulBekleding(kaal, berekenTemplate(kaal));
      const r = berekenTemplate(o);
    // hotfix 0.9.1 (SV9): PRINT=1 neemt de print 1:1 mee (de mal van een eigen vorm)
    const h = maakHandleidingVan(o, r, TAAL, { aftekening: true, print: process.env.PRINT === "1" });
      const tk = teksten(TAAL);
      const { model } = maakBeeldmodel(o, r);
      const zinnen = model.stappen.flatMap((s) => s.beelden.map((b) => ({ stap: s.id, kop: zinTekst(tk, s.kop), beeld: b.id, soort: b.soort, vanAchter: !!b.vanAchter, zin: zinTekst(tk, b.zin) })));
      const map = `${MAP}/svg/${naam}${ACHTER}`;
      mkdirSync(map, { recursive: true });
      h.paginas.forEach((p, i) => writeFileSync(`${map}/${String(i + 1).padStart(2, "0")}.svg`, p.svg));
      writeFileSync(`${map}/titels.json`, JSON.stringify(h.paginas.map((p) => p.titel), null, 1));
      writeFileSync(`${map}/zinnen.json`, JSON.stringify(zinnen, null, 1));
      const pdf = await maakPdf(h.paginas, o.naam, testLetters);
      writeFileSync(`${MAP}/pdf/${naam}${ACHTER}.pdf`, pdf);
      expect(Buffer.from(pdf).toString("latin1").startsWith("%PDF-")).toBe(true);
    }, 600000);
  }
});
