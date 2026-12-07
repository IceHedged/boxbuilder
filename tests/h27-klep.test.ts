// Bouwplan 0.8.6, stap F (rode tests, AG4 en AG8): het dekseltje en de klep in de modulaire doos (H27, 27.16: KP1–KP9;
// DK5, DK6 en MS5 voor dekseltje en klep; MR29, MR30; MD9, MD16). De getallen zijn de voorbeelden van het regeldocument
// (27.16, 27.20): de Theedoos (bak met deksel 240 × 90 × 70; 3 vakken van 78,27 × 89,6, elk met een dekseltje met
// lipje) en de Doos met luikjes (bak 240 × 90 × 70; hier alleen vak 1, met een klep). Netto 239,6 × 89,6, Hr = 69,8.
// Deze tests lezen alleen de publieke uitvoer van de kern (berekenTemplate, cellenVan, onderdelenVan, handleidingStappen,
// het beeldmodel, standBij en standVan, pasToe, gumDoel, het bestand). Ook: MT10 / G11 (de voorbeelden van 0.8.5 hebben
// geen dekseltje, klep, lipje of knop), MT14 (elke weigering van KP1 en KP9) en MT16 (bestand). MT20: elke regel heeft
// hier een eigen describe met haar code. De grepen (GP1, GP2, GP4, GP5) staan in tests/h27-greep-f.test.ts.
//
// Het voorbeeld "theedoos" (MU26), het veld `knop` van een dek (GP4, MD12) en de onderdeelsoort "klep" kent het type
// nog niet: deze test zet ze met een cast, zodat `npm run check` bruikbaar blijft. Elk ontwerp wordt pas gemaakt bij het
// eerste gebruik (`eens`): een fout komt dan bij de test die het nodig heeft, niet bij het laden van het bestand.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { handleidingStappen, type HStap } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Niveau } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { gumDoel, pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld, type VoorbeeldNaam } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { onderdelenVan, type Onderdeel, type Samenvoeging } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import type { Blok3D, Scharnier } from "../src/boxbuilder/kern/ruimte";
import { standBij, standVan } from "../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { klepHoek } from "../src/boxbuilder/kern/modulair/modules";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { vul } from "../src/i18n";

// ---------------------------------------------------------------------------------------------------------------------
// Hulp (zoals tests/h27-lade.test.ts en tests/h27-dek.test.ts)
// ---------------------------------------------------------------------------------------------------------------------

type Los = Record<string, unknown>;
const vast = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
/** Eén keer rekenen, bij het eerste gebruik (een fout komt dan bij de test die het nodig heeft). */
function eens<T>(f: () => T): () => T {
  let x: { w: T } | undefined;
  return () => (x ??= { w: f() }).w;
}
/** Een ontwerp met andere niveaus in vak `vak` ("rij.vak"). De velden van 0.8.6 gaan mee met een cast (MD7, MD9). */
function metNiveaus(o: Ontwerp, vak: string, f: (niveaus: Los[]) => Los[]): Ontwerp {
  const m = structuredClone(o.modulair!);
  const oud = (m.ruimte.inhoud[vak] ?? [{}]) as unknown as Los[];
  m.ruimte.inhoud[vak] = f(structuredClone(oud)) as unknown as Niveau[];
  // zoals de app (Studio) en tests/helpers/composities.ts: elk nieuw vlak krijgt zijn papier
  return vulBekleding({ ...o, modulair: m });
}
/** Extra velden op het dek van niveau 1 in elk van deze vakken (bijv. de greep knop, GP4). */
const metDekVeld = (o: Ontwerp, vakken: string[], extra: Los): Ontwerp =>
  vakken.reduce((x, vak) => metNiveaus(x, vak, ([n1, ...rest]) => [{ ...n1!, dek: { ...(n1!.dek as Los), ...extra } }, ...rest]), o);
/** Een gereedschap van 0.8.6 (MD16): het type kent het misschien nog niet. */
const gereedschap = (x: Los) => x as unknown as Gereedschap;
const DEKSELTJE = gereedschap({ soort: "dek", dek: { soort: "los" } });
const KLEP = gereedschap({ soort: "dek", dek: { soort: "klep" } });
const klepKant = (kant: string) => gereedschap({ soort: "dek", dek: { soort: "klep", kant } });
const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const alsOntwerp = (x: Ontwerp | Weigering): Ontwerp => {
  if (isWeigering(x)) throw new Error(`geweigerd: ${x.reden}`);
  return x;
};
const pasToeAlle = (o: Ontwerp, stappen: [Gereedschap, string][]): Ontwerp => stappen.reduce((x, [g, pad]) => alsOntwerp(pasToe(x, g, pad)), o);
const heeft = (s: string) => Object.hasOwn(nl, s) && Object.hasOwn(en, s);
/** Schrijven en weer lezen (G2, MT16). */
const heen = (o: Ontwerp): Ontwerp => {
  const uit = leesOntwerp(schrijfOntwerp(o));
  if (!uit.ok) throw new Error("het bestand is niet te lezen");
  return uit.ontwerp;
};

/**
 * MT14: het gereedschap weigert met de code `code` (sleutels weiger.<code>.reden en .remedie, in beide talen), en het
 * ontwerp is niet veranderd (MR22, AR10).
 */
function weigert(o: Ontwerp, g: Gereedschap, pad: string, code: string): Weigering {
  const voor = structuredClone(o);
  const uit = pasToe(o, g, pad);
  expect(isWeigering(uit), `het gereedschap weigert (${code})`).toBe(true);
  const w = uit as Weigering;
  expect(w.reden).toBe(`weiger.${code}.reden`);
  expect(w.remedie).toBe(`weiger.${code}.remedie`);
  expect(heeft(w.reden), `de reden ${w.reden} staat in nl.json en en.json`).toBe(true);
  expect(heeft(w.remedie), `de remedie ${w.remedie} staat in nl.json en en.json`).toBe(true);
  expect(o, "het ontwerp is niet veranderd").toEqual(voor);
  return w;
}

/** De niveaus van vak `vak` ("rij.vak") van de doos, met de velden van 0.8.6. */
const niveausIn = (o: Ontwerp, vak = "0.0") => (o.modulair!.ruimte.inhoud[vak] ?? [{}]) as unknown as Los[];
const dekIn = (o: Ontwerp, vak: string, niveau: number) => niveausIn(o, vak)[niveau]?.dek as Los | undefined;

const maat = (b: Blok3D, as: 0 | 1 | 2) => Math.round((b.max[as] - b.min[as]) * 1e6) / 1e6;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
/** De kartonblokken met deze maat: x × y × z (een plaat: lengte × dikte × breedte; een steun: lengte × hoogte × dikte). */
const blokkenMet = (r: TemplateResultaat, x: number, y: number, z: number) => r.blokken.filter((b) => b.materiaal === "karton" && maat(b, 0) === x && maat(b, 1) === y && maat(b, 2) === z);
function blokMet(r: TemplateResultaat, x: number, y: number, z: number): Blok3D {
  const b = blokkenMet(r, x, y, z);
  if (b.length !== 1) throw new Error(`${b.length} kartonblokken van ${x} × ${y} × ${z}; verwacht: 1`);
  return b[0]!;
}
/** Het aantal kartondelen met deze maat in de stuklijst, over alle codes samen (zoek op maat, niet op code). */
const aantalKarton = (r: TemplateResultaat, l: number, b: number) => r.karton.filter((d) => d.lengte === l && d.breedte === b).reduce((s, d) => s + d.aantal, 0);
/** De kartonblokken van de steunen (SteunPlaats) van vak `vak` (vanaf 1) in de doos. */
const steunBlokken = (r: TemplateResultaat, vak: number) => {
  const ids = new Set(r.modulair!.steunen.filter((s) => s.gastheer === "bak" && s.vak === vak).flatMap((s) => s.exemplaren[0]!).map((x) => x.blok));
  return r.blokken.filter((b) => ids.has(b.id));
};
/** De beklede bodem (y): de onderkant van de deksteunen van vak 1 (zoals `bodem` in h27-dek.test.ts). */
const bodemVan = (r: TemplateResultaat) => {
  const st = steunBlokken(r, 1);
  if (st.length === 0) throw new Error("geen steunen in vak 1");
  return Math.min(...st.map((b) => b.min[1]));
};
const onderdeelVan = (r: TemplateResultaat, blok: string): Onderdeel => {
  const o = onderdelenVan(r).onderdelen.find((x) => x.blokken.includes(blok) || x.exemplaren.some((e) => e.includes(blok)));
  if (!o) throw new Error(`het blok ${blok} hoort bij geen onderdeel`);
  return o;
};
/** De samenvoegingen waarvan de id met `begin` begint. */
const samenMet = (r: TemplateResultaat, begin: string): Samenvoeging[] => onderdelenVan(r).samenvoegingen.filter((s) => s.id.startsWith(begin));
const stappenVan = (o: Ontwerp, r: TemplateResultaat): HStap[] => handleidingStappen(o, r);
/** De plaats van de stap met deze id (zonder het deel na ":"). */
const stapIndex = (stappen: HStap[], id: string) => stappen.findIndex((s) => s.id.split(":")[0] === id);
/** De plaats van de eerste stap van onderdeel `onderdeel` met deze kop. */
const kopIndex = (stappen: HStap[], onderdeel: string, kop: string) => stappen.findIndex((s) => s.onderdeel === onderdeel && s.kop.sleutel === kop);
/** De laatste stap die steunen plaatst (deksteunen; samenvoeging steunenPlaatsen…). */
const laatsteSteunen = (stappen: HStap[]) => Math.max(...stappen.map((s, i) => (s.id.startsWith("samen.steunenPlaatsen") ? i : -1)));
/** Elke sleutel van een stap (kop, uitleg en de sleutels daarin) bestaat in nl.json en en.json (MT18, LS4). */
const ontbrekendeTeksten = (stappen: HStap[]) =>
  stappen.flatMap((s) => [s.kop, s.uitleg].flatMap((t) => [t.sleutel, ...Object.values(t.sleutels ?? {})])).filter((k) => !heeft(k));

// ---- de standaard van de voorbeelden (H11): t = 2, p = 0,2, ts = t + 2p, g = t + 1 (H11.3)
const t = 2;
const p = 0.2;
const ts = t + 2 * p;
const g = t + 1;
const GRADEN_100 = (100 * Math.PI) / 180;
const VAKKEN = ["0.0", "0.1", "0.2"];

// ---------------------------------------------------------------------------------------------------------------------
// De ontwerpen (elk één keer)
// ---------------------------------------------------------------------------------------------------------------------

/** MU26, V34: de Theedoos (bestaat nog niet in 0.8.5: daarom de cast). */
const thee = eens(() => voorbeeld("theedoos" as VoorbeeldNaam));
const rThee = eens(() => berekenTemplate(thee()));

const indeling = (o: Ontwerp, v: Vakindeling) => alsOntwerp(pasToe(o, { soort: "indeling", vakindeling: v }, ""));
/** De bak 240 × 90 × 70 van de Theedoos en de Doos met luikjes (V34), met of zonder deksel, met n vakken naast elkaar. */
function bak240(deksel: boolean, n: number): Ontwerp {
  const o = voorbeeld("leeg");
  let x: Ontwerp = { ...o, parameters: { ...o.parameters, Li: vast(240), Wi: vast(90), Hi: vast(70) } };
  if (deksel) x = alsOntwerp(pasToe(x, { soort: "deksel", aan: true }, ""));
  return indeling(x, gelijkeIndeling("lengte", [n]));
}
/** De Doos met luikjes, alleen vak 1 met een klep (scharnier achter, standaard); vak 2 en 3 open. */
const luik = eens(() => metNiveaus(bak240(false, 3), "0.0", () => [{ dek: { soort: "klep" } }]));
const rLuik = eens(() => berekenTemplate(luik()));
/** KP3, KP5: dezelfde met de scharnierzijde links. */
const luikLinks = eens(() => metNiveaus(bak240(false, 3), "0.0", () => [{ dek: { soort: "klep", kant: "links" } }]));
const rLuikLinks = eens(() => berekenTemplate(luikLinks()));
/** KP8, GP4: de Theedoos met de greep knop (10 × 10, standaard) op elk dekseltje. */
const theeKnop = eens(() => metDekVeld(thee(), VAKKEN, { greep: "knop" }));
const rTheeKnop = eens(() => berekenTemplate(theeKnop()));

// ---- de getallen van de Theedoos en de Doos met luikjes (27.16, 27.20), met de formules van de regels nagerekend
/** 27.16: 3 vakken van (239,6 − 2 × 2,4) / 3 = 78,27 lang en 89,6 breed; Hr = 69,8. */
const VAK = { l: (239.6 - 2 * ts) / 3, b: 89.6, h: 69.8 };
/** DK5: deksteun 69,8 − 0,5 − 2,4 − 0,2 = 66,7 → 66,5 (karton). */
const DEKSTEUN = 66.5;

// =====================================================================================================================
// MD9, MD16: gegevens en gereedschap
// =====================================================================================================================

describe("MD9, MD16: het gereedschap Dek zet een dekseltje ({ soort: 'los' }) of een klep ({ soort: 'klep', kant? }) op het bovenste niveau", () => {
  // H27, MD9 (bouwplan 0.8.6, hoofdstuk 5): Dek = { soort: "vast" | "los" | "klep", drager?, dragerSoort?, kant?, greep?,
  // speling? }; `kant` is de scharnierzijde van een klep (standaard achter). MD16: het gereedschap `dek`.
  it("MD16, DK6: { soort: 'dek', dek: { soort: 'los' } } op cel '0.0.0' van de Lege basisdoos zet een dekseltje van 197 × 127; greep standaard lipje (K8)", () => {
    // DK6, MS5: netto 199,6 × 129,6 − 2,0 − 0,4: 197,2 → 197 en 127,2 → 127 (een vast dek zou 198 × 128 zijn)
    const leeg = voorbeeld("leeg");
    const voor = structuredClone(leeg);
    const uit = alsOntwerp(pasToe(leeg, DEKSELTJE, "0.0.0"));
    const dek = dekIn(uit, "0.0", 0);
    expect(dek).toMatchObject({ soort: "los" });
    expect(dek!.greep ?? "lipje").toBe("lipje");
    expect(leeg).toEqual(voor);
    expect(aantalKarton(berekenTemplate(uit), 197, 127)).toBe(1);
  });
  it("MD9, KP3: een klep zonder kant scharniert achter (standaard); { kant: 'links' } zet de scharnierzijde links", () => {
    const achter = alsOntwerp(pasToe(bak240(false, 3), KLEP, "0.0.0"));
    expect(dekIn(achter, "0.0", 0)).toMatchObject({ soort: "klep" });
    expect(dekIn(achter, "0.0", 0)!.kant ?? "achter").toBe("achter");
    expect(dekIn(alsOntwerp(pasToe(bak240(false, 3), klepKant("links"), "0.0.0")), "0.0", 0)).toMatchObject({ soort: "klep", kant: "links" });
    // KP3: met het gereedschap gezet geeft dezelfde klep als de Doos met luikjes: 75,5 × 85
    expect(aantalKarton(berekenTemplate(achter), 75.5, 85)).toBe(1);
  });
});

// =====================================================================================================================
// MU26: de Theedoos
// =====================================================================================================================

describe("MU26, V34: het voorbeeld Theedoos", () => {
  // Bouwplan 0.8.6, MU26 (K9) en V34: bak met Deksel 240 × 90 × 70; 3 vakken naast elkaar, elk met een dekseltje met lipje.
  it("MU26: basis bak met deksel, Li 240, Wi 90, Hi 70; 3 vakken naast elkaar", () => {
    const o = thee();
    expect(o.modulair!.basis).toBe("bak");
    expect(o.modulair!.deksel).toBe(true);
    expect([o.parameters.Li?.waarde, o.parameters.Wi?.waarde, o.parameters.Hi?.waarde]).toEqual([240, 90, 70]);
    expect(o.modulair!.ruimte.vakindeling).toEqual(gelijkeIndeling("lengte", [3]));
  });
  it("MU26: elk vak heeft één niveau met een dekseltje (soort 'los') met de greep lipje (veld weg of 'lipje')", () => {
    for (const vak of VAKKEN) {
      const n = niveausIn(thee(), vak);
      expect(n, vak).toHaveLength(1);
      expect(n[0]!.dek, vak).toMatchObject({ soort: "los" });
      expect((n[0]!.dek as Los).greep ?? "lipje", vak).toBe("lipje");
    }
  });
  it("MU26: met het gereedschap gebouwd (bak met deksel, 3 vakken, 3 × Dek los) geeft dezelfde boom", () => {
    const zelf = pasToeAlle(bak240(true, 3), VAKKEN.map((v) => [DEKSELTJE, `${v}.0`] as [Gereedschap, string]));
    expect(zelf.modulair).toEqual(thee().modulair);
  });
  it("MU26, 27.16, MR1: de vakken zijn 78,27 × 89,6; de cellen 78,27 × (89,6 − 2 × 2,4 = 84,8) × 69,8 (de deksteunen achter en voor)", () => {
    // MR1: cel = de vakmaat min de steunen van de niveaus erboven; de deksteunen (DK5) hangen in de bovenste cel
    for (const pad of ["0.0.0", "0.1.0", "0.2.0"]) {
      const c = cellenVan(thee()).find((x) => x.pad === pad);
      expect(c, pad).toBeDefined();
      expect(c!.netto.lengte).toBeCloseTo(VAK.l, 6);
      expect(c!.netto.breedte).toBeCloseTo(VAK.b - 2 * ts, 6);
      expect(c!.netto.hoogte).toBeCloseTo(VAK.h, 6);
    }
  });
});

// =====================================================================================================================
// KP1–KP9
// =====================================================================================================================

describe("KP1: waar: op het bovenste niveau van een vak, van de doos of van een losse bak; niet in een cel met een lade", () => {
  // H27, KP1: Sieradendoos: niveau 1 heeft een lade en dus een tussenbodem; een klep kan alleen op niveau 2.
  it("KP1, MT14: Naaidoos, vak 1, niveau 1 (niet het bovenste): een dekseltje weigert met 'dekBoven'; een vast dek (tussenbodem, DK1) mag", () => {
    weigert(voorbeeld("naaidoos"), DEKSELTJE, "0.0.0", "dekBoven");
    expect(isWeigering(pasToe(voorbeeld("naaidoos"), gereedschap({ soort: "dek", dek: { soort: "vast" } }), "0.0.0"))).toBe(false);
  });
  it("KP1, MT14: Naaidoos, vak 1, niveau 1: een klep weigert met 'dekBoven'", () => {
    weigert(voorbeeld("naaidoos"), KLEP, "0.0.0", "dekBoven");
  });
  // De weigering 'ladeDek' bestaat sinds stap E (LC2): deze twee tests zijn nu al groen; MT14 vraagt een eigen test.
  it("KP1, MT14: Sieradendoos, de cel met de lade ('0.0.0'): een dekseltje en een klep weigeren met 'ladeDek'", () => {
    const sier = voorbeeld("sieradendoos" as VoorbeeldNaam);
    weigert(sier, DEKSELTJE, "0.0.0", "ladeDek");
    weigert(sier, KLEP, "0.0.0", "ladeDek");
  });
  it("KP1, MT14: Lege basisdoos met een lade (één niveau, het bovenste): een dekseltje weigert met 'ladeDek'", () => {
    const metLade = alsOntwerp(pasToe(voorbeeld("leeg"), gereedschap({ soort: "lade" }), "0.0.0"));
    weigert(metLade, DEKSELTJE, "0.0.0", "ladeDek");
  });
  it("KP1: Sieradendoos, niveau 2 ('0.0.1', het bovenste): een klep mag: 257 × 155 (259,6 − 2,4 = 257,2; 159,6 − 3 − 1 − 0,4 = 155,2)", () => {
    const uit = alsOntwerp(pasToe(voorbeeld("sieradendoos" as VoorbeeldNaam), KLEP, "0.0.1"));
    expect(dekIn(uit, "0.0", 1)).toMatchObject({ soort: "klep" });
    expect(aantalKarton(berekenTemplate(uit), 257, 155)).toBe(1);
  });
  it("KP1, DK6: Naaidoos, vak 2 (één niveau): een dekseltje mag: 116 × 147 (het voorbeeld van DK6)", () => {
    const uit = alsOntwerp(pasToe(voorbeeld("naaidoos"), DEKSELTJE, "0.1.0"));
    expect(dekIn(uit, "0.1", 0)).toMatchObject({ soort: "los" });
    expect(aantalKarton(berekenTemplate(uit), 116, 147)).toBe(1);
  });
  it("KP1: in de losse bak van de Naaidoos ('0.0.1/0.0.0', het bovenste niveau van de bak) mag een dekseltje: 109 × 140", () => {
    // de losse bak is binnen 112 × 143 (27.13): netto 111,6 × 142,6 − 2,0 − 0,4: 109,2 → 109 en 140,2 → 140
    const uit = alsOntwerp(pasToe(voorbeeld("naaidoos"), DEKSELTJE, "0.0.1/0.0.0"));
    expect(aantalKarton(berekenTemplate(uit), 109, 140)).toBe(1);
  });
});

describe("KP2: dekseltje: een los dek met een greep, op de deksteunen; samenvoeging schuif ('dekseltje past')", () => {
  // H27, KP2: Theedoos, elk vak: 2 deksteunen van 78 × 66,5; dekseltje 75,5 × 87 (DK5, DK6).
  it("KP2, DK5: Theedoos: 2 deksteunen van 78 × 66,5 per vak, samen 6", () => {
    expect(aantalKarton(rThee(), 78, DEKSTEUN)).toBe(6);
    for (const vak of [1, 2, 3]) expect(steunBlokken(rThee(), vak).map((b) => [maat(b, 0), maat(b, 1)]), `vak ${vak}`).toEqual([[78, DEKSTEUN], [78, DEKSTEUN]]);
  });
  it("KP2: het dekseltje rust op de deksteunen: karton van 66,9 tot 68,9 boven de beklede bodem (66,5 + 2p)", () => {
    const bodem = bodemVan(rThee());
    const d = blokkenMet(rThee(), 75.5, t, 87);
    expect(d).toHaveLength(3);
    for (const b of d) {
      expect(b.min[1] - bodem).toBeCloseTo(DEKSTEUN + 2 * p, 6);
      expect(b.max[1] - bodem).toBeCloseTo(DEKSTEUN + 2 * p + t, 6);
    }
  });
  it("KP2: een dekseltje is een onderdeel van de soort plaat; de 3 gelijke dekseltjes zijn één onderdeel (× 3, zoals MR21 en LC8)", () => {
    const ids = new Set(blokkenMet(rThee(), 75.5, t, 87).map((b) => onderdeelVan(rThee(), b.id).id));
    expect(ids.size).toBe(1);
    const o = onderdeelVan(rThee(), blokkenMet(rThee(), 75.5, t, 87)[0]!.id);
    expect(o.soort).toBe("plaat");
    expect(o.herhaling).toBe(3);
  });
  it("KP2: samenvoeging 'dekseltjePassen…': verbinding schuif, het dekseltje is het nieuwe deel; ná het plaatsen van de deksteunen", () => {
    const dek = onderdeelVan(rThee(), blokkenMet(rThee(), 75.5, t, 87)[0]!.id).id;
    const s = samenMet(rThee(), "dekseltjePassen");
    expect(s.length, "een samenvoeging dekseltjePassen").toBeGreaterThan(0);
    expect(s.map((x) => [x.verbinding, x.delen.at(-1)])).toEqual(s.map(() => ["schuif", dek]));
    const stappen = stappenVan(thee(), rThee());
    for (const x of s) {
      const i = stapIndex(stappen, `samen.${x.id}`);
      expect(i, x.id).toBeGreaterThan(-1);
      expect(i, `${x.id} ná de deksteunen`).toBeGreaterThan(laatsteSteunen(stappen));
    }
  });
  it("KP2, MR24: 'dekseltje past' vraagt geen lijm: bij Nodig staat geen 'hulp.lijm'; het beeldmodel geeft geen fouten", () => {
    const m = maakBeeldmodel(thee(), rThee(), { camera: false });
    expect(m.fouten).toEqual([]);
    const s = samenMet(rThee(), "dekseltjePassen")[0];
    expect(s, "een samenvoeging dekseltjePassen").toBeDefined();
    const stap = m.model.stappen.find((x) => x.id === `samen.${s!.id}`);
    expect(stap, "de stap van de samenvoeging").toBeDefined();
    expect(stap!.nodig.hulp.map((h) => h.sleutel)).not.toContain("hulp.lijm");
  });
  it("KP2, MR29: het dekseltje beweegt recht omhoog (Ladebeweging [0, 1, 0]); open ligt zijn onderkant boven de bovenrand van de wand", () => {
    const r = rThee();
    const wandrand = bodemVan(r) + VAK.h;
    for (const b of blokkenMet(r, 75.5, t, 87)) {
      const l = (r.lades ?? []).filter((x) => x.blokken.includes(b.id));
      expect(l.map((x) => x.richting), b.id).toEqual([[0, 1, 0]]);
      // de onderkant van het beklede dekseltje na de beweging
      expect(b.min[1] - p + l[0]!.afstand, b.id).toBeGreaterThan(wandrand);
    }
  });
});

describe("KP3: klep: linnen scharnier aan de zijde `kant` (standaard achter); spleet g = t + 1 aan die zijde; MS5 aan de drie andere", () => {
  // H27, KP3: Doos met luikjes, vak 1, scharnier achter: 89,6 − 3 − 1,0 = 85,6 en 78,27 − 2,0 = 76,27, min 2p, naar
  // beneden: klep 75,5 × 85; spleet 3.
  it("KP3: Doos met luikjes: één klep 75,5 × 85 in de stuklijst en één blok 75,5 × 2 × 85", () => {
    expect(aantalKarton(rLuik(), 75.5, 85)).toBe(1);
    expect(blokkenMet(rLuik(), 75.5, t, 85)).toHaveLength(1);
  });
  it("KP3: de spleet tussen de beklede klep en de beklede achterwand is g = 3 (de scharniersteun staat tegen de wand)", () => {
    const klep = blokMet(rLuik(), 75.5, t, 85);
    const steun = blokMet(rLuik(), 73, DEKSTEUN, t);
    // de beklede achterwand = de achterkant van het papier van de scharniersteun = zijn karton − p
    expect(klep.min[2] - p - (steun.min[2] - p)).toBeCloseTo(g, 6);
  });
  it("KP3: kant links: klep (78,27 − 3 − 1,0 − 0,4 = 73,87 → 73,5) × (89,6 − 2,0 − 0,4 = 87,2 → 87)", () => {
    expect(aantalKarton(rLuikLinks(), 73.5, 87)).toBe(1);
    expect(blokkenMet(rLuikLinks(), 73.5, t, 87)).toHaveLength(1);
  });
  it("KP3: een klep is een onderdeel van de soort klep", () => {
    expect(onderdeelVan(rLuik(), blokMet(rLuik(), 75.5, t, 85).id).soort as string).toBe("klep");
  });
});

describe("KP4: scharnier: één strook linnen aan de onderkant, 10 op de klep, 10 op de scharniersteun, spleet 0,6; lengte klep − 4", () => {
  // H27, KP4 (V20, BB8): breedte = (g − ts) + 2 × 10 = 20,6; lengte = 75,5 − 4 = 71,5. Doos met luikjes, vak 1: linnen
  // 20,6 × 71,5.
  const strook = (r: TemplateResultaat) => (r.linnenScharnieren ?? []).filter((s) => r6(s.breedte) === 20.6);
  it("KP4: Doos met luikjes: één linnen scharnier 20,6 × 71,5, een losse strook in de stuklijst (apart)", () => {
    expect(strook(rLuik()).map((s) => [r6(s.breedte), r6(s.lengte), s.apart])).toEqual([[20.6, 71.5, true]]);
  });
  it("KP4: de strook verbindt de klep en de scharniersteun", () => {
    const klep = blokMet(rLuik(), 75.5, t, 85).id;
    const steun = blokMet(rLuik(), 73, DEKSTEUN, t).id;
    expect([...strook(rLuik())[0]!.platen].sort()).toEqual([klep, steun].sort());
  });
  it("KP4: de spleet tussen de beklede klep en de beklede scharniersteun is g − ts = 0,6", () => {
    const klep = blokMet(rLuik(), 75.5, t, 85);
    const steun = blokMet(rLuik(), 73, DEKSTEUN, t);
    expect(klep.min[2] - p - (steun.max[2] + p)).toBeCloseTo(g - ts, 6);
  });
  it("KP4: kant links: linnen 20,6 × (87 − 4 = 83)", () => {
    expect(strook(rLuikLinks()).map((s) => [r6(s.breedte), r6(s.lengte)])).toEqual([[20.6, 83]]);
  });
});

describe("KP5: de klep rust op de deksteunen haaks op het scharnier, plus de scharniersteun; de zijden zijn afgeleid (V31)", () => {
  // H27, KP5 (V31): Doos met luikjes, vak 1: 2 deksteunen van 89,5 × 66,5 en een scharniersteun van 73 × 66,5
  // (78,27 − 2 × 2,4 = 73,47 → 73). Met de drager rondom ook een steun aan de vrije rand.
  it("KP5: Doos met luikjes: 2 deksteunen van 89,5 × 66,5 (links en rechts) en één scharniersteun van 73 × 66,5", () => {
    expect([aantalKarton(rLuik(), 89.5, DEKSTEUN), aantalKarton(rLuik(), 73, DEKSTEUN)]).toEqual([2, 1]);
    expect(blokkenMet(rLuik(), t, DEKSTEUN, 89.5)).toHaveLength(2);
    expect(blokkenMet(rLuik(), 73, DEKSTEUN, t)).toHaveLength(1);
    // de standaard (kort: achter en voor, 78 × 66,5) geldt niet bij een klep
    expect(aantalKarton(rLuik(), 78, DEKSTEUN)).toBe(0);
  });
  it("KP5: met de drager rondom: ook een steun van 73 × 66,5 aan de vrije rand (voor)", () => {
    const r = berekenTemplate(metNiveaus(bak240(false, 3), "0.0", () => [{ dek: { soort: "klep", drager: "rondom" } }]));
    expect([aantalKarton(r, 89.5, DEKSTEUN), aantalKarton(r, 73, DEKSTEUN)]).toEqual([2, 2]);
  });
  it("KP5: kant links: 2 deksteunen van 78 × 66,5 (achter en voor) en een scharniersteun van 84,5 × 66,5 (89,6 − 4,8 = 84,8)", () => {
    expect([aantalKarton(rLuikLinks(), 78, DEKSTEUN), aantalKarton(rLuikLinks(), 84.5, DEKSTEUN)]).toEqual([2, 1]);
    expect(blokkenMet(rLuikLinks(), t, DEKSTEUN, 84.5)).toHaveLength(1);
  });
});

describe("KP6: volgorde van bekleden: bovenzijde → scharnier en lipje op de onderzijde → onderzijde", () => {
  // H27, KP6: klep 75,5 × 85: 1. bovenzijde; 2. linnen 20,6 × 71,5 en lipje 15 × 60; 3. onderzijde. Dekseltje:
  // bovenzijde → lipje → onderzijde. Bouwplan 0.8.6, hoofdstuk 7: "Klep en scharniersteun op het linnen".
  const theeStappen = eens(() => stappenVan(thee(), rThee()));
  const luikStappen = eens(() => stappenVan(luik(), rLuik()));
  it("KP6: dekseltje: 'hkop.dekBoven' → 'hkop.lipje' → 'hkop.dekOnder'", () => {
    const dek = onderdeelVan(rThee(), blokkenMet(rThee(), 75.5, t, 87)[0]!.id).id;
    const i = ["hkop.dekBoven", "hkop.lipje", "hkop.dekOnder"].map((k) => kopIndex(theeStappen(), dek, k));
    expect(i.every((x) => x > -1), `stappen ${i.join(", ")}`).toBe(true);
    expect([...i].sort((a, b) => a - b)).toEqual(i);
  });
  it("KP6, GP4: dekseltje met een knop: na de onderzijde een stap 'hkop.knop'; geen lipje", () => {
    const r = rTheeKnop();
    const dek = onderdeelVan(r, blokkenMet(r, 75.5, t, 87)[0]!.id).id;
    const stappen = stappenVan(theeKnop(), r);
    const onder = kopIndex(stappen, dek, "hkop.dekOnder");
    const knop = kopIndex(stappen, dek, "hkop.knop");
    expect([onder > -1, knop > -1]).toEqual([true, true]);
    expect(knop).toBeGreaterThan(onder);
    expect(kopIndex(stappen, dek, "hkop.lipje")).toBe(-1);
  });
  it("KP6, KP4: klep: 'hkop.dekBoven' → 'hkop.klepLinnen' (met de linnen strook) → 'hkop.dekOnder'", () => {
    const klep = onderdeelVan(rLuik(), blokMet(rLuik(), 75.5, t, 85).id).id;
    const stappen = luikStappen();
    const boven = kopIndex(stappen, klep, "hkop.dekBoven");
    const linnen = stappen.findIndex((s) => s.kop.sleutel === "hkop.klepLinnen");
    const onder = kopIndex(stappen, klep, "hkop.dekOnder");
    expect([boven > -1, linnen > -1, onder > -1]).toEqual([true, true, true]);
    expect(boven).toBeLessThan(linnen);
    expect(linnen).toBeLessThan(onder);
    // HL6: de strook 20,6 × 71,5 wordt in deze stap gemaakt
    const strook = (rLuik().linnenScharnieren ?? []).find((s) => r6(s.breedte) === 20.6);
    expect(strook, "de strook van de klep").toBeDefined();
    expect(stappen[linnen]!.scharnieren).toContain(strook!.id);
  });
  it("KP6, GP2: het lipje van de klep komt vóór de onderzijde (in de linnenstap of in een eigen stap 'hkop.lipje')", () => {
    const klep = onderdeelVan(rLuik(), blokMet(rLuik(), 75.5, t, 85).id).id;
    const stappen = luikStappen();
    const lipje = kopIndex(stappen, klep, "hkop.lipje");
    const onder = kopIndex(stappen, klep, "hkop.dekOnder");
    expect(onder).toBeGreaterThan(-1);
    if (lipje > -1) expect(lipje).toBeLessThan(onder);
    else expect(stappen.findIndex((s) => s.kop.sleutel === "hkop.klepLinnen")).toBeLessThan(onder);
  });
  it("KP4, KP6: de scharniersteun is bekleed vóór hij op het linnen komt", () => {
    const steun = blokMet(rLuik(), 73, DEKSTEUN, t).id;
    const vlakken = new Set(rLuik().bekleding.filter((v) => v.blokken.some((z) => z.id === steun)).map((v) => v.id));
    expect(vlakken.size, "de vlakken van de scharniersteun").toBeGreaterThan(0);
    const stappen = luikStappen();
    const bekleed = stappen.map((s, i) => (s.vlak && vlakken.has(s.vlak) ? i : -1)).filter((i) => i > -1);
    expect(bekleed.length, "bekleedstappen van de scharniersteun").toBeGreaterThan(0);
    expect(Math.max(...bekleed)).toBeLessThan(stappen.findIndex((s) => s.kop.sleutel === "hkop.klepLinnen"));
  });
  it("KP4: samenvoeging 'klepPlaatsen…' ('klep in de cel'): lijm (de scharniersteun tegen de wand), ná de deksteunen en na de klep", () => {
    const klep = onderdeelVan(rLuik(), blokMet(rLuik(), 75.5, t, 85).id).id;
    const s = samenMet(rLuik(), "klepPlaatsen");
    expect(s.map((x) => [x.verbinding, x.delen.at(-1)])).toEqual([["lijm", klep]]);
    const stappen = luikStappen();
    const i = stapIndex(stappen, `samen.${s[0]!.id}`);
    expect(i).toBeGreaterThan(laatsteSteunen(stappen));
    expect(i).toBeGreaterThan(kopIndex(stappen, klep, "hkop.dekOnder"));
  });
});

describe("KP7: beweging: de klep draait van 0 tot ten minste 100°, om de as boven de scharniersteun", () => {
  // H27, KP7 (INV5): Doos met luikjes, vak 1: 0 tot 100°, om de as boven de scharniersteun.
  const scharnierVan = (r: TemplateResultaat, blok: string): Scharnier => {
    const s = (r.scharnieren ?? []).filter((x) => x.blokken.includes(blok));
    if (s.length !== 1) throw new Error(`${s.length} scharnieren met de klep ${blok}; verwacht: 1`);
    return s[0]!;
  };
  it("KP7: één scharnier met de klep; hoek ≥ 100°; as evenwijdig aan de achterwand (langs x)", () => {
    const s = scharnierVan(rLuik(), blokMet(rLuik(), 75.5, t, 85).id);
    expect(Math.abs(s.hoek)).toBeGreaterThanOrEqual(GRADEN_100 - 1e-9);
    expect(s.as.map((x) => Math.abs(r6(x)))).toEqual([1, 0, 0]);
  });
  it("KP7: de as ligt boven de scharniersteun, tussen de scharniersteun en de klep", () => {
    const klep = blokMet(rLuik(), 75.5, t, 85);
    const steun = blokMet(rLuik(), 73, DEKSTEUN, t);
    const s = scharnierVan(rLuik(), klep.id);
    expect(s.punt[1]).toBeGreaterThanOrEqual(steun.max[1] - 1e-6);
    expect(s.punt[2]).toBeGreaterThanOrEqual(steun.min[2] - 1e-6);
    expect(s.punt[2]).toBeLessThanOrEqual(klep.min[2] + 1e-6);
  });
  it("KP7: kant links: de as loopt langs z", () => {
    const s = scharnierVan(rLuikLinks(), blokMet(rLuikLinks(), 73.5, t, 87).id);
    expect(s.as.map((x) => Math.abs(r6(x)))).toEqual([0, 0, 1]);
  });
  it("KP7: open (t = 1) staat de klep omhoog: zijn bovenkant ligt hoger dan dicht", () => {
    const klep = blokMet(rLuik(), 75.5, t, 85);
    const open = standVan(rLuik(), 1).find((b) => b.id === klep.id)!;
    expect(open.max[1]).toBeGreaterThan(klep.max[1] + 10);
  });
});

describe("MR29: volgorde van openen: eerst het deksel of de kast, daarna kleppen en dekseltjes (standBij is de enige bron)", () => {
  // Bouwplan 0.8.6, MR29 (L5); H27, KP7: de klep opent na het deksel of de kast van de basisdoos.
  const gelijk = (a: Blok3D, b: Blok3D) => [...a.min, ...a.max].map(r6).join() === [...b.min, ...b.max].map(r6).join();
  it("MR29: Theedoos, t = 0,25: het deksel van de basisdoos beweegt al, de dekseltjes zijn nog dicht", () => {
    const r = rThee();
    const st = standBij(r, 0.25);
    expect(st.deksel).toBeGreaterThan(0);
    const na = new Map(standVan(r, st).map((b) => [b.id, b]));
    const dekseltjes = blokkenMet(r, 75.5, t, 87);
    expect(dekseltjes).toHaveLength(3);
    for (const b of dekseltjes) expect(gelijk(na.get(b.id)!, b), `${b.id} is nog dicht`).toBe(true);
    expect(r.blokken.some((b) => !gelijk(na.get(b.id)!, b)), "het deksel beweegt").toBe(true);
  });
  it("MR29: Theedoos, t = 1: de dekseltjes zijn omhoog", () => {
    const na = new Map(standVan(rThee(), standBij(rThee(), 1)).map((b) => [b.id, b]));
    for (const b of blokkenMet(rThee(), 75.5, t, 87)) expect(na.get(b.id)!.min[1], b.id).toBeGreaterThan(b.min[1]);
  });
  it("MR29: Naaidoos met een klep op vak 2: bij t = 0,25 gaat de kast open en is de klep nog dicht; bij t = 1 is de klep open", () => {
    const o = alsOntwerp(pasToe(voorbeeld("naaidoos"), KLEP, "0.1.0"));
    const r = berekenTemplate(o);
    // de klep van vak 2: 118,6 − 2 − 0,4 = 116,2 → 116; 149,6 − 3 − 1 − 0,4 = 145,2 → 145
    const klep = blokMet(r, 116, t, 145);
    const kwart = new Map(standVan(r, standBij(r, 0.25)).map((b) => [b.id, b]));
    expect(gelijk(kwart.get(klep.id)!, klep), "de klep is nog dicht").toBe(true);
    expect(r.blokken.some((b) => !gelijk(kwart.get(b.id)!, b)), "de kast beweegt").toBe(true);
    const open = standVan(r, standBij(r, 1)).find((b) => b.id === klep.id)!;
    expect(gelijk(open, klep), "de klep is open").toBe(false);
  });
});

describe("KP8: een klep of dekseltje met een knop onder een deksel of kast ligt (knophoogte + 1) lager", () => {
  // H27, KP8 (zoals LT3), GP4 (V26): Theedoos met een knop van 10 hoog: 69,8 − 0,5 − 11 − 2,4 − 0,2 = 55,7 → 55,5
  // (deksteun). Zonder deksel ligt er niets boven: de deksteun blijft 66,5.
  it("KP8: Theedoos met de greep knop (10 × 10): 6 deksteunen van 78 × 55,5; geen van 78 × 66,5", () => {
    expect([aantalKarton(rTheeKnop(), 78, 55.5), aantalKarton(rTheeKnop(), 78, DEKSTEUN)]).toEqual([6, 0]);
  });
  it("KP8: het dekseltje met knop ligt op de lagere deksteun: karton vanaf 55,9 boven de beklede bodem", () => {
    const bodem = bodemVan(rTheeKnop());
    for (const b of blokkenMet(rTheeKnop(), 75.5, t, 87)) expect(b.min[1] - bodem).toBeCloseTo(55.5 + 2 * p, 6);
  });
  it("KP8, GP4: een knop van 8 hoog (doorsnee 12): 69,8 − 0,5 − 9 − 2,4 − 0,2 = 57,7 → 57,5", () => {
    const o = metDekVeld(thee(), VAKKEN, { greep: "knop", knop: { doorsnee: vast(12), hoogte: vast(8) } });
    expect(aantalKarton(berekenTemplate(o), 78, 57.5)).toBe(6);
  });
  it("KP8: zonder deksel (basis bak, deksel uit) en met een knop: de deksteun blijft 66,5", () => {
    const o = alsOntwerp(pasToe(theeKnop(), { soort: "deksel", aan: false }, ""));
    expect(o.modulair!.deksel ?? false).toBe(false);
    const r = berekenTemplate(o);
    expect([aantalKarton(r, 78, DEKSTEUN), aantalKarton(r, 78, 55.5)]).toEqual([6, 0]);
  });
});

describe("KP9: kaders: de kleinste zijde (karton) van een klep of dekseltje is ten minste 30; het gereedschap weigert", () => {
  // H27, KP9 (V21): Theedoos met 7 vakken: dekseltje 29,5 breed: geweigerd (met 6 vakken: 35,5).
  const zeven = eens(() => bak240(true, 7));
  it("KP9, MT14: 7 vakken: een dekseltje weigert met 'klep'", () => {
    weigert(zeven(), DEKSELTJE, "0.0.0", "klep");
  });
  it("KP9, MT14: 7 vakken: een klep (scharnier achter: dezelfde breedte 29,5) weigert met 'klep'", () => {
    weigert(zeven(), KLEP, "0.0.0", "klep");
  });
  it("KP9: 6 vakken: het dekseltje mag; het is 35,5 × 87", () => {
    const o = alsOntwerp(pasToe(bak240(true, 6), DEKSELTJE, "0.0.0"));
    expect(aantalKarton(berekenTemplate(o), 35.5, 87)).toBe(1);
  });
  it("KP9, MR22: een maat die het kader breekt (7 vakken met een dekseltje, uit een bestand) geeft de melding 'kader-klep'", () => {
    const o = metNiveaus(zeven(), "0.0", () => [{ dek: { soort: "los" } }]);
    expect(berekenTemplate(o).meldingen.map((m) => m.code)).toContain("kader-klep");
    expect(heeft("melding.kader-klep")).toBe(true);
  });
});

// =====================================================================================================================
// DK5, DK6, MS5 voor dekseltje en klep
// =====================================================================================================================

describe("DK6, MS5: dekseltje en klep: de netto maat van het vak min 1,0 per zijde; karton − 2p, naar beneden op 0,5", () => {
  // H27, DK6 (besluit B4, V16): Theedoos: dekseltje (78,27 − 2,0 − 0,4 = 75,87 → 75,5) × (89,6 − 2,0 − 0,4 = 87,2 → 87).
  it("DK6: Theedoos: dekseltje 75,5 × 87, samen 3 in de stuklijst; 3 blokken van 75,5 × 2 × 87", () => {
    expect(aantalKarton(rThee(), 75.5, 87)).toBe(3);
    expect(blokkenMet(rThee(), 75.5, t, 87)).toHaveLength(3);
  });
  it("DK6, MS5: het dekseltje ligt midden in zijn vak: 1,0 + de afronding per zijde tot de beklede deksteun", () => {
    const r = rThee();
    const d = blokkenMet(r, 75.5, t, 87).sort((a, b) => a.min[0] - b.min[0])[0]!;
    const st = steunBlokken(r, 1);
    // de deksteunen staan achter en voor tegen de wanden: van de beklede achterwand tot de beklede voorwand is 89,6
    const achter = Math.min(...st.map((b) => b.min[2])) - p;
    const voor = Math.max(...st.map((b) => b.max[2])) + p;
    expect(voor - achter).toBeCloseTo(VAK.b, 6);
    expect(d.min[2] - p - achter).toBeCloseTo((VAK.b - (87 + 2 * p)) / 2, 6);
  });
});

describe("DK5: hoogte op het bovenste niveau, ook onder een dekseltje of klep: deksteun 66,5", () => {
  // H27, DK5: 69,8 − 0,5 − 2,4 − 0,2 = 66,7 → 66,5; de bovenkant van het beklede dek ligt op 69,1, 0,7 onder de wandrand.
  it("DK5: Theedoos: de bovenkant van het beklede dekseltje ligt 0,7 onder de wandrand", () => {
    const bodem = bodemVan(rThee());
    for (const b of blokkenMet(rThee(), 75.5, t, 87)) expect(VAK.h - (b.max[1] - bodem + p)).toBeCloseTo(0.7, 6);
  });
  it("DK5: Doos met luikjes: de klep ligt op dezelfde hoogte (karton van 66,9 tot 68,9)", () => {
    const klep = blokMet(rLuik(), 75.5, t, 85);
    expect(klep.min[1] - bodemVan(rLuik())).toBeCloseTo(DEKSTEUN + 2 * p, 6);
  });
});

// =====================================================================================================================
// DK7 en MR30
// =====================================================================================================================

describe("DK7: een dekseltje of klep maakt geen cel onbereikbaar", () => {
  // H27, DK7: de melding geldt alleen onder een vast dek zonder lade en zonder deurtje.
  it("DK7: de Theedoos en de Doos met luikjes geven geen melding 'niet-bereikbaar'", () => {
    expect(rThee().meldingen.map((m) => m.code)).not.toContain("niet-bereikbaar");
    expect(rLuik().meldingen.map((m) => m.code)).not.toContain("niet-bereikbaar");
  });
});

describe("MR30 (dekseltje): de gum haalt weg: module → deurtje → dek → niveau", () => {
  // Bouwplan 0.8.6, MR30: op de cel met een dekseltje (zonder module) haalt de gum het dekseltje weg.
  it("MR30: Theedoos, cel '0.0.0': gumDoel noemt 'dek'; na de gum is het dekseltje weg en blijft het niveau", () => {
    expect(gumDoel(thee(), "0.0.0") as string | null).toBe("dek");
    const uit = alsOntwerp(pasToe(thee(), { soort: "gum" }, "0.0.0"));
    expect(dekIn(uit, "0.0", 0)).toBeUndefined();
    expect(aantalKarton(berekenTemplate(uit), 75.5, 87)).toBe(2);
  });
  it("MR30: Doos met luikjes, cel '0.0.0': de gum haalt de klep weg (gumDoel 'dek'), met haar scharnier en linnen", () => {
    expect(blokkenMet(rLuik(), 75.5, t, 85), "eerst is er een klep").toHaveLength(1);
    expect(gumDoel(luik(), "0.0.0") as string | null).toBe("dek");
    const uit = alsOntwerp(pasToe(luik(), { soort: "gum" }, "0.0.0"));
    expect(dekIn(uit, "0.0", 0)).toBeUndefined();
    const r = berekenTemplate(uit);
    expect(blokkenMet(r, 75.5, t, 85)).toEqual([]);
    expect((r.linnenScharnieren ?? []).filter((s) => r6(s.breedte) === 20.6)).toEqual([]);
  });
});

// =====================================================================================================================
// i18n (MT18, LS4)
// =====================================================================================================================

describe("MT18: elke nieuwe tekst van dekseltje en klep staat in nl.json en en.json", () => {
  // Bouwplan 0.8.6, MT18 (LS4), hoofdstuk 7: de koppen 'hkop.lipje', 'hkop.knop', 'hkop.klepLinnen'; samen.<id>.kop en
  // .uitleg van dekseltjePassen en klepPlaatsen; de namen van de onderdelen.
  it("MT18: de koppen van de nieuwe stappen", () => {
    for (const k of ["hkop.lipje", "hkop.knop", "hkop.klepLinnen", "hkop.dekBoven", "hkop.dekOnder"]) expect(heeft(k), k).toBe(true);
  });
  it("MT18: Theedoos (ook met knop): elke sleutel van de stappen van het dekseltje en van 'dekseltje past' bestaat", () => {
    for (const [o, r] of [[thee(), rThee()], [theeKnop(), rTheeKnop()]] as const) {
      const dek = onderdeelVan(r, blokkenMet(r, 75.5, t, 87)[0]!.id);
      expect(heeft(dek.naam ?? `onderdeel.${dek.id}`), "de naam van het onderdeel").toBe(true);
      const samen = new Set(samenMet(r, "dekseltjePassen").map((s) => `samen.${s.id}`));
      const stappen = stappenVan(o, r).filter((s) => s.onderdeel === dek.id || samen.has(s.id.split(":")[0]!));
      expect(stappen.length).toBeGreaterThan(samen.size);
      expect(ontbrekendeTeksten(stappen)).toEqual([]);
    }
  });
  it("MT18: Doos met luikjes: elke sleutel van de stappen van de klep, 'klep en scharniersteun op het linnen' en 'klep in de cel' bestaat", () => {
    const klep = onderdeelVan(rLuik(), blokMet(rLuik(), 75.5, t, 85).id);
    expect(heeft(klep.naam ?? `onderdeel.${klep.id}`), "de naam van het onderdeel").toBe(true);
    const samen = new Set(samenMet(rLuik(), "klepPlaatsen").map((s) => `samen.${s.id}`));
    const stappen = stappenVan(luik(), rLuik()).filter((s) => s.onderdeel === klep.id || s.kop.sleutel === "hkop.klepLinnen" || samen.has(s.id.split(":")[0]!));
    expect(stappen.length).toBeGreaterThan(samen.size);
    expect(ontbrekendeTeksten(stappen)).toEqual([]);
  });
});

// =====================================================================================================================
// MT10 / G11 en MT16
// =====================================================================================================================

describe("MT10 / G11: de voorbeelden van 0.8.5 hebben geen dekseltje, klep, lipje of knop", () => {
  // Bouwplan 0.8.6, MT10, G11: een ontwerp zonder de velden van hoofdstuk 5 geeft de uitvoer van 0.8.5. Deze tests zijn
  // nu al groen: zij leggen het gedrag van 0.8.5 vast (geen lipje, geen knop, geen linnen scharnier van een klep).
  it.each(["leeg", "naaidoos", "schrijfdoos"] as const)("MT10: %s: geen band 'lipje', geen hulpmiddel 'knop', geen linnen scharnier van 20,6 breed", (naam) => {
    const r = berekenTemplate(voorbeeld(naam));
    expect((r.band ?? []).filter((b) => b.code === "lipje")).toEqual([]);
    expect((r.hulpmiddelen ?? []).filter((h) => h.code === "knop")).toEqual([]);
    expect((r.linnenScharnieren ?? []).filter((s) => r6(s.breedte) === 20.6)).toEqual([]);
  });
});

describe("MT16: elk nieuw veld van dekseltje en klep bewaren en openen geeft hetzelfde ontwerp (G2)", () => {
  // Bouwplan 0.8.6, MT16 en G2.
  it("MT16: de Theedoos blijft bewaard", () => {
    expect(heen(thee()).modulair).toEqual(thee().modulair);
  });
  it("MT16, MD9, MD12: een dekseltje met greep knop en knopmaat, en een klep met kant links, blijven bewaard", () => {
    const o = metNiveaus(metNiveaus(thee(), "0.1", () => [{ dek: { soort: "los", greep: "knop", knop: { doorsnee: vast(12), hoogte: vast(8) } } }]), "0.0", () => [{ dek: { soort: "klep", kant: "links" } }]);
    // eerst rekenen: het ontwerp is geldig (geen weigering of fout), dan bewaren
    expect(aantalKarton(berekenTemplate(o), 73.5, 87)).toBe(1);
    expect(heen(o).modulair).toEqual(o.modulair);
  });
  it("MT16, G2: een bestand van 0.8.5 (de Naaidoos) opent zonder verschil", () => {
    // gedrag van 0.8.5: nu al groen
    const naai = voorbeeld("naaidoos");
    expect(heen(naai).modulair).toEqual(naai.modulair);
  });
});

// =====================================================================================================================
// Voorstellen na stap F (open vragen in docs/status/0.8.6-modulair.md): de hoek van een verlaagde klep en de
// scharniersteun als richel
// =====================================================================================================================

describe("KP7, KP8 (voorstel): een klep die lager ligt voor haar knop, draait tot zij tegen de bovenrand van de wand rust", () => {
  // KP8: met een knop onder een deksel ligt de klep 11 lager; dan raakt zij de wand aan de scharnierzijde vóór 100°.
  // g·cos δ − T = H·sin δ (g = 3, T = 2,4): H = 3,1 geeft δ > 10° (100°); H = 14,1 geeft δ ≈ 2,4° (91,4° met 1° marge).
  it("KP7: zonder verlaging blijft de hoek 100° (de Doos met luikjes)", () => {
    expect(scharnierGraden(rLuik())).toEqual([100]);
  });
  it("KP8: klepHoek: H = 14,1 (11 lager) geeft 90 + 2,4 − 1 ≈ 91,4°; nooit onder 90° of boven 100°", () => {
    expect((klepHoek(14.1, g, ts) * 180) / Math.PI).toBeCloseTo(91.43, 1);
    expect((klepHoek(60, g, ts) * 180) / Math.PI).toBe(90);
    expect((klepHoek(0, g, ts) * 180) / Math.PI).toBeCloseTo(100, 6);
  });
  it("KP8: bak met deksel, klep met knop: tussen 90° en 100° en de botscontrole (INV5) vindt niets", () => {
    const o = alsOntwerp(pasToe(alsOntwerp(pasToe(bak240(true, 3), KLEP, "0.0.0")), gereedschap({ soort: "greep", greep: "knop" }), "0.0.0"));
    const r = berekenTemplate(o);
    const [h] = scharnierGraden(r);
    expect(h).toBeGreaterThanOrEqual(90);
    expect(h).toBeLessThan(100);
    expect(invarianten(r, ["INV5"])).toEqual([]);
  });
});

describe("KP5, DR2 (voorstel): een scharniersteun als richel ligt tussen de twee richels haaks op het scharnier", () => {
  // Zoals bij steunen (MR13): de richels links en rechts lopen door, de scharniersteun ertussen: 78,27 − 2 × 2,4 = 73,47 → 73.
  const r = eens(() => berekenTemplate(metNiveaus(bak240(false, 3), "0.0", () => [{ dek: { soort: "klep", dragerSoort: "richel" } }])));
  it("DR2: 2 richels van 89,5 × 12 en een scharniersteun van 73 × 12; geen overlap (INV1)", () => {
    expect([aantalKarton(r(), 89.5, 12), aantalKarton(r(), 73, 12)]).toEqual([2, 1]);
    expect(invarianten(r(), ["INV1"])).toEqual([]);
  });
});

/** De hoeken (graden, op 0,01) van de scharnieren van de modules. */
function scharnierGraden(r: TemplateResultaat): number[] {
  return (r.scharnieren ?? []).filter((s) => s.module).map((s) => Math.round(((s.hoek * 180) / Math.PI) * 100) / 100);
}

describe("KP4, HM3, MT12 (stap M): een klep in een losse bak gaat mee als de bak in zijn vak komt", () => {
  // Eerder: "HM2: geen vrije baan (ST1a raakt KL1a) voor bakPassen.losseBak": de klep bleef op zijn plaats in de doos
  // staan en de bak (met zijn deksteunen) zakte erdoorheen. De klep zit al in de bak (KP4: klepPlaatsen vóór bakPassen).
  it.each(["voor", "links"] as const)("KP4: losse bak in de lege basisdoos, klep %s in de bak: het beeldmodel geeft geen fouten", (kant) => {
    const bak = alsOntwerp(pasToe(voorbeeld("leeg"), { soort: "bak" } as Gereedschap, "0.0.0"));
    const o = alsOntwerp(pasToe(bak, { soort: "dek", dek: { soort: "klep", kant } } as Gereedschap, "0.0.0/0.0.0"));
    const r = berekenTemplate(o);
    const m = maakBeeldmodel(o, r, { camera: false });
    expect(m.fouten).toEqual([]);
    const ids = m.model.stappen.map((s) => s.id);
    expect(ids.findIndex((id) => id.startsWith("samen.klepPlaatsen"))).toBeLessThan(ids.findIndex((id) => id.startsWith("samen.bakPassen")));
  });
});

describe("KP1, V121 (stap M, MT12, voorstel): geen niveau erbij boven een dekseltje of klep", () => {
  // Eerder: reeks 066 (klep, dan een niveau erbij): de klep bleef op het onderste niveau liggen, onder de steunen van het
  // nieuwe niveau (INV5 "KL1a raakt ST2a"). KP1: een dekseltje of klep ligt alleen op het bovenste niveau.
  it.each(["los", "klep"] as const)("V121: lege basisdoos, %s op vak 1, dan een niveau erbij: het gereedschap weigert", (soort) => {
    const o = alsOntwerp(pasToe(voorbeeld("leeg"), { soort: "dek", dek: { soort } } as Gereedschap, "0.0.0"));
    weigert(o, { soort: "niveau" } as Gereedschap, "0.0.0", "niveauOnderDek");
  });
  it("V121: een vaste bovenkant mag: zij wordt een tussenbodem (DK4)", () => {
    const o = alsOntwerp(pasToe(voorbeeld("leeg"), { soort: "dek", dek: { soort: "vast" } } as Gereedschap, "0.0.0"));
    expect(isWeigering(pasToe(o, { soort: "niveau" } as Gereedschap, "0.0.0"))).toBe(false);
  });
});

describe("KP4 (stap M, blinde lezer M, 014): de zin noemt de wand van de scharniersteun", () => {
  it("luikjes: de scharniersteun KS1 staat tegen de achterwand; 'Zet … tegen de achterwand' en 'Druk … tegen de achterwand'", () => {
    const o = vulBekleding(voorbeeld("luikjes"));
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const stap = m.stappen.find((s) => s.id.startsWith("samen.klepPlaatsen"))!;
    const zinnen = stap.beelden.map((b) => vul(nl[b.zin.sleutel as keyof typeof nl], { ...(b.zin.waarden as Record<string, string>), ...Object.fromEntries(Object.entries(b.zin.sleutels ?? {}).map(([k, v]) => [k, nl[v as keyof typeof nl]])) }));
    expect(zinnen.some((z) => /^Zet .* in het vak, de scharniersteun tegen de achterwand\.$/.test(z)), zinnen.join(" | ")).toBe(true);
    expect(zinnen).toContain("Druk de scharniersteun KS1 tegen de achterwand; laat drogen onder gewicht.");
  });
});
