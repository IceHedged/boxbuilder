// Bouwplan 0.8.6, stap E (rode tests, AG4 en AG8): de lade in een cel van de modulaire doos (H27, 27.15: LC1–LC9;
// MR26, MR28, MR30; MS8; GP1 en LT1–LT5 voor de greep; OP2 voor de volle opening; MD8, MD16). De getallen zijn de
// voorbeelden van het regeldocument (27.15, 27.20): de Sieradendoos (scharnierdoos 260 × 160 × 110, netto 259,6 × 159,6,
// Hr = 109,8; niveau 1 van 42 met een lade voor; niveau 2 een losse bak met 3 vakken) en de Lege basisdoos
// (200 × 130 × 70). Deze tests lezen alleen de publieke uitvoer van de kern (berekenTemplate, cellenVan, onderdelenVan,
// handleidingStappen, het beeldmodel, pasToe, het bestand). Ook: MT10 / G11 (de voorbeelden van 0.8.5 hebben geen
// lade), MT11 (gelijkheid met `bouwLade` en `bouwRomp`, LC9), MT14 (elke weigering van LC1 en MR28) en MT16 (bestand).
// MT20: elke regel heeft hier een eigen describe met haar code.
//
// De lade als module (MD8), de gereedschappen `lade` en `greep` (MD16) en het voorbeeld "sieradendoos" (MU26) zet deze
// test met een cast (het type kent ze nog niet), zodat `npm run check` bruikbaar blijft. Elk ontwerp wordt pas gemaakt
// bij het eerste gebruik (`eens`): een fout komt dan bij de test die het nodig heeft, niet bij het laden van het bestand.
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { bouwLade } from "../src/boxbuilder/kern/bouwstenen/lade";
import { bouwRomp } from "../src/boxbuilder/kern/bouwstenen/romp";
import { schotHoogte } from "../src/boxbuilder/kern/bouwstenen/schotten";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { handleidingStappen, type HStap } from "../src/boxbuilder/kern/handleiding";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { celOp, leesPad, type Niveau } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld, type VoorbeeldNaam } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { onderdelenVan, type Onderdeel } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import type { Blok3D, Ladebeweging } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { ladeDelen } from "../src/boxbuilder/kern/templates/gemeen";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

// ---------------------------------------------------------------------------------------------------------------------
// Hulp
// ---------------------------------------------------------------------------------------------------------------------

type Los = Record<string, unknown>;
const vast = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
/** Eén keer rekenen, bij het eerste gebruik (een fout komt dan bij de test die het nodig heeft). */
function eens<T>(f: () => T): () => T {
  let x: { w: T } | undefined;
  return () => (x ??= { w: f() }).w;
}
/** Een ontwerp met andere niveaus in vak `vak` ("rij.vak"). De velden van 0.8.6 gaan mee met een cast (MD7, MD8). */
function metNiveaus(o: Ontwerp, vak: string, f: (niveaus: Los[]) => Los[]): Ontwerp {
  const m = structuredClone(o.modulair!);
  const oud = (m.ruimte.inhoud[vak] ?? [{}]) as unknown as Los[];
  m.ruimte.inhoud[vak] = f(structuredClone(oud)) as unknown as Niveau[];
  // zoals de app (Studio) en tests/helpers/composities.ts: elk nieuw vlak krijgt zijn papier
  return vulBekleding({ ...o, modulair: m });
}
/** Een gereedschap van 0.8.6 (MD16): het type kent het misschien nog niet. */
const gereedschap = (x: Los) => x as unknown as Gereedschap;
const LADE = gereedschap({ soort: "lade" });
const ladeKant = (kant: string) => gereedschap({ soort: "lade", kant });
const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const alsOntwerp = (x: Ontwerp | Weigering): Ontwerp => {
  if (isWeigering(x)) throw new Error(`geweigerd: ${x.reden}`);
  return x;
};
/** Een gereedschap na elkaar op dezelfde cel (of op verschillende cellen). */
const pasToeAlle = (o: Ontwerp, stappen: [Gereedschap, string][]): Ontwerp => stappen.reduce((x, [g, pad]) => alsOntwerp(pasToe(x, g, pad)), o);
const heeft = (s: string) => Object.hasOwn(nl, s) && Object.hasOwn(en, s);
const nlTekst = (s: string) => (nl as Record<string, string>)[s] ?? "";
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
const codeVan = (x: Ontwerp | Weigering): string | null => (isWeigering(x) ? x.reden.replace(/^weiger\./, "").replace(/\.reden$/, "") : null);

/** De niveaus van vak `vak` ("rij.vak") van de doos, met de velden van 0.8.6. */
const niveausIn = (o: Ontwerp, vak = "0.0") => (o.modulair!.ruimte.inhoud[vak] ?? [{}]) as unknown as Los[];
const moduleIn = (o: Ontwerp, vak: string, niveau: number) => niveausIn(o, vak)[niveau]?.module as Los | undefined;
const dekIn = (o: Ontwerp, vak: string, niveau: number) => niveausIn(o, vak)[niveau]?.dek as Los | undefined;
/** Het gereedschap is gelukt: in de cel op `pad` staat een lade. */
const ladeOp = (x: Ontwerp | Weigering, pad: string): boolean => !isWeigering(x) && (celOp(x.modulair!, pad)?.niveau.module as Los | undefined)?.soort === "lade";

const blokVan = (r: TemplateResultaat, id: string): Blok3D => {
  const b = r.blokken.find((x) => x.id === id);
  if (!b) throw new Error(`geen blok ${id}`);
  return b;
};
const maat = (b: Blok3D, as: 0 | 1 | 2) => Math.round((b.max[as] - b.min[as]) * 1e6) / 1e6;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
/** De kartonblokken met deze maat: lengte (x) × dikte (y) × breedte (z). */
const plaatBlokken = (r: TemplateResultaat, l: number, d: number, b: number) => r.blokken.filter((x) => x.materiaal === "karton" && maat(x, 0) === l && maat(x, 1) === d && maat(x, 2) === b);
/** De kartonregels (lengte, breedte, aantal) met deze lengte, gesorteerd: zo vindt de test een wand zonder haar code. */
const kartonMetLengte = (r: TemplateResultaat, l: number) => r.karton.filter((d) => d.lengte === l).map((d) => [d.lengte, d.breedte, d.aantal] as const).sort((a, b) => a[1] - b[1]);
/** De lade-delen (LB, LV, LZ, LF met een nummer, LC8) in de stuklijst: [code, lengte, breedte, aantal]. */
const ladeKarton = (r: TemplateResultaat) => r.karton.filter((d) => /^L[BVZF]\d+$/.test(d.code)).map((d) => [d.code, d.lengte, d.breedte, d.aantal] as const).sort((a, b) => a[0].localeCompare(b[0]));
/** De steunen (SteunPlaats) van vak `vak` (vanaf 1) in de doos: [zijde, lengte, hoogte], gesorteerd. */
const steunenIn = (r: TemplateResultaat, vak: number) =>
  r.modulair!.steunen.filter((s) => s.gastheer === "bak" && s.vak === vak).flatMap((s) => s.exemplaren[0]!).map((x) => [x.zijde, x.lengte, x.hoogte] as [string, number, number]).sort((a, b) => a[0].localeCompare(b[0]));
const steunBlokkenIn = (r: TemplateResultaat, vak: number) => r.modulair!.steunen.filter((s) => s.gastheer === "bak" && s.vak === vak).flatMap((s) => s.exemplaren[0]!);
/** De modulaire lades (LC7): de Ladebeweging met als id het pad van een cel. */
const modulaireLades = (r: TemplateResultaat): Ladebeweging[] => (r.lades ?? []).filter((l) => leesPad(l.id) !== undefined);
function ladeVan(r: TemplateResultaat, pad: string): Ladebeweging {
  const l = (r.lades ?? []).find((x) => x.id === pad);
  if (!l) throw new Error(`geen lade ${pad}; wel: ${(r.lades ?? []).map((x) => x.id).join(", ")}`);
  return l;
}
/** De omvattende doos (lengte × hoogte × diepte) van de kartonblokken van een lade. */
function ladeOmhulling(r: TemplateResultaat, pad: string): [number, number, number] {
  const ids = new Set(ladeVan(r, pad).blokken);
  // de lade zelf: bodem, voor- en achterwand, zijwanden (zonder de schotten van haar vakken, LC5)
  const bl = r.blokken.filter((b) => ids.has(b.id) && b.materiaal === "karton" && /^L[BVZ]/.test(b.code));
  if (bl.length === 0) throw new Error(`geen kartonblokken LB, LV, LZ in de lade ${pad}`);
  const as = (i: 0 | 1 | 2) => r6(Math.max(...bl.map((b) => b.max[i])) - Math.min(...bl.map((b) => b.min[i])));
  return [as(0), as(1), as(2)];
}
const ladeOnderdelen = (r: TemplateResultaat): Onderdeel[] => onderdelenVan(r).onderdelen.filter((x) => x.soort === "lade");
/** LC8: de samenvoeging waarin de lade (het laatste deel, OD3) in haar opening komt. */
function ladeSamen(r: TemplateResultaat) {
  const [lade] = ladeOnderdelen(r);
  if (!lade) throw new Error("geen onderdeel van de soort lade");
  const s = onderdelenVan(r).samenvoegingen.filter((x) => x.delen.at(-1) === lade.id);
  if (s.length !== 1) throw new Error(`${s.length} samenvoegingen met de lade ${lade.id} als nieuw deel; verwacht: 1`);
  return s[0]!;
}
const cel = (o: Ontwerp, pad: string) => {
  const c = cellenVan(o).find((x) => x.pad === pad);
  if (!c) throw new Error(`geen cel ${pad}; wel: ${cellenVan(o).map((x) => x.pad).join(", ")}`);
  return c;
};
const stappenVan = (o: Ontwerp, r: TemplateResultaat = berekenTemplate(o)): HStap[] => handleidingStappen(o, r);
function beeldenVan(o: Ontwerp, r: TemplateResultaat, stap: string): Beeld[] {
  const m = maakBeeldmodel(o, r, { camera: false });
  expect(m.fouten).toEqual([]);
  const s = m.model.stappen.find((x) => x.id === stap);
  if (!s) throw new Error(`geen stap ${stap}; wel: ${m.model.stappen.map((x) => x.id).join(", ")}`);
  return s.beelden;
}

// ---- de standaard van de voorbeelden (H11): t = 2, p = 0,2, ts = t + 2p, sl = 1 (MS8)
const t = 2;
const p = 0.2;
const ts = t + 2 * p;
const sl = 1;
/** LC3, V32: de lade (H11.5) in een ladevak dat al bekleed is: in `bouwLade` het vak + 2p; tf = 0, r = 0. */
const ladeIn = (vak: { b: number; h: number; d: number }) => bouwLade({ B: vak.b + 2 * p, H: vak.h + 2 * p, D: vak.d, t, p, sl, tf: 0, r: 0 });
/** DK3: de steun onder een tussenbodem: de niveaus eronder − p − (t + 2p), naar beneden op 0,5. */
const steunOnderDek = (onder: number) => rondKarton(onder - p - ts, "in");

// ---------------------------------------------------------------------------------------------------------------------
// De ontwerpen (elk één keer)
// ---------------------------------------------------------------------------------------------------------------------

/** MU26, V34: de Sieradendoos (bestaat nog niet in 0.8.5: daarom de cast). */
const sier = eens(() => voorbeeld("sieradendoos" as VoorbeeldNaam));
const rSier = eens(() => berekenTemplate(sier()));
/** LC3, DR2: dezelfde met richels onder niveau 2 (de drager van de tussenbodem). */
const sierRichel = eens(() => alsOntwerp(pasToe(sier(), gereedschap({ soort: "dragerSoort", dragerSoort: "richel" }), "0.0.1")));
const rSierRichel = eens(() => berekenTemplate(sierRichel()));
/** De Sieradendoos zonder lade (wel de tussenbodem), met niveau 1 vastgezet op `h` (LC6). */
const sierZonderLade = (h: number) =>
  metNiveaus(sier(), "0.0", ([n1, ...rest]) => {
    const { module: _m, ...zonder } = n1!;
    void _m;
    return [{ ...zonder, hoogte: vast(h) }, ...rest];
  });

/** De Lege basisdoos van 0.8.5: bak 200 × 130 × 70, één vak, één niveau. */
const leeg = voorbeeld("leeg");
const indeling = (o: Ontwerp, v: Vakindeling) => alsOntwerp(pasToe(o, { soort: "indeling", vakindeling: v }, ""));
/** MR26, LC1 (a): de Lege basisdoos met 3 × 3 vakken. */
const leeg3x3 = eens(() => indeling(leeg, gelijkeIndeling("lengte", [3, 3, 3])));
/** LC4, OP2: de Lege basisdoos met 3 vakken naast elkaar. */
const leeg3 = eens(() => indeling(leeg, gelijkeIndeling("lengte", [3])));
/** LC8: de Lege basisdoos met 2 vakken naast elkaar: een lade links in vak 1 en een lade rechts in vak 2 (gelijk). */
const tweeLades = eens(() => pasToeAlle(indeling(leeg, gelijkeIndeling("lengte", [2])), [[ladeKant("links"), "0.0.0"], [ladeKant("rechts"), "0.1.0"]]));
const rTweeLades = eens(() => berekenTemplate(tweeLades()));
/** LC2: de Lege basisdoos met een lade rechts (één niveau: een dichte bovenkant). */
const leegRechts = eens(() => alsOntwerp(pasToe(leeg, ladeKant("rechts"), "0.0.0")));
/** LC2, OP2: de Lege basisdoos met 2 niveaus en een lade op niveau 2 (voor). */
const leegNiveau2 = eens(() => pasToeAlle(leeg, [[{ soort: "niveau" }, "0.0.0"], [LADE, "0.0.1"]]));
/** LC1 (d), MR28: de Lege basisdoos met deksel en 2 niveaus; niveau 1 vastgezet op `h`. */
const leegDeksel = (h: number) => pasToeAlle(leeg, [[{ soort: "deksel", aan: true }, ""], [{ soort: "niveau" }, "0.0.0"], [{ soort: "hoogte", waarde: h }, "0.0.0"]]);

/** LC5, H12.8: 2 vakken in de lade (één schot dwars op het front). */
const TWEE_VAKKEN: Vakindeling = gelijkeIndeling("lengte", [2]);
const sierVakken = eens(() => alsOntwerp(pasToe(sier(), { soort: "indeling", vakindeling: TWEE_VAKKEN }, "0.0.0")));
const rSierVakken = eens(() => berekenTemplate(sierVakken()));

// ---- de getallen van de Sieradendoos (27.15, 27.20), met de formules van de regels nagerekend
// netto 259,6 × 159,6 (H11.1: Li − 2p); niveau 1 van 42 met een tussenbodem: steun 42 − 0,2 − 2,4 = 39,4 → 39 (DK3)
const NETTO = { l: 259.6, b: 159.6 };
const STEUN = steunOnderDek(42);
/** LC3: met steunen: ladevak 254,8 × 39,2, diepte D = Wi + t = 162. */
const VAK_STEUN = { b: NETTO.l - 2 * ts, h: STEUN + p, d: 160 + t };
/** LC3: met richels: ladevak 259,6 × 27 (de onderkant van de richel: 39 − 12). */
const VAK_RICHEL = { b: NETTO.l, h: STEUN - 12, d: 160 + t };

// =====================================================================================================================
// MD8, MD16: gegevens en gereedschap
// =====================================================================================================================

describe("MD8: Niveau.module kan een lade zijn: { soort: 'lade', kant, vakindeling?, greep? }; geen ruimte, geen niveaus, geen bakken", () => {
  // H27, MD8 (bouwplan 0.8.6, hoofdstuk 5): een lade heeft een vakindeling (H12.8), geen niveaus en geen bakken.
  it("MD8, MD16: pasToe { soort: 'lade' } op de Lege basisdoos (cel '0.0.0') zet een lade voor; het origineel blijft gelijk", () => {
    const voor = structuredClone(leeg);
    const uit = alsOntwerp(pasToe(leeg, LADE, "0.0.0"));
    const m = moduleIn(uit, "0.0", 0);
    expect(m).toMatchObject({ soort: "lade", kant: "voor" });
    // MD8: geen ruimte (niveaus, bakken) en geen lussen: dat is een losse bak
    expect(m).not.toHaveProperty("ruimte");
    expect(m).not.toHaveProperty("lussen");
    expect(leeg).toEqual(voor);
  });
  it("MD8, GP1 (K8): de greep van een lade is standaard het lusje (veld weg of 'lusje')", () => {
    const m = moduleIn(alsOntwerp(pasToe(leeg, LADE, "0.0.0")), "0.0", 0)!;
    expect(m.greep ?? "lusje").toBe("lusje");
  });
});

describe("MD16: de gereedschappen lade en greep (MU15, GP5)", () => {
  // H27, MD16: `pasToe` krijgt de gereedschappen `lade` en `greep`; elke weigering heeft een reden en een remedie (MR22).
  it("MD16: { soort: 'lade', kant: 'links' } zet de lade aan die kant", () => {
    expect(moduleIn(alsOntwerp(pasToe(leeg, ladeKant("links"), "0.0.0")), "0.0", 0)?.kant).toBe("links");
  });
  it("MD16, GP1: { soort: 'greep', greep: 'halveMaan' } en 'knop' op de cel met de lade zetten de greep", () => {
    for (const greep of ["halveMaan", "knop", "lusje"]) {
      const uit = alsOntwerp(pasToe(sier(), gereedschap({ soort: "greep", greep }), "0.0.0"));
      expect(moduleIn(uit, "0.0", 0)?.greep ?? "lusje", greep).toBe(greep);
    }
  });
  it("MD16, GP1, MT14: een greep buiten de lijst van de lade (lipje, lussen) weigert met de code 'greep'", () => {
    // H27, GP1: lade: lusje · halve maan · knop (gesloten lijst)
    weigert(sier(), gereedschap({ soort: "greep", greep: "lipje" }), "0.0.0", "greep");
    weigert(sier(), gereedschap({ soort: "greep", greep: "lussen" }), "0.0.0", "greep");
  });
});

// =====================================================================================================================
// MR26: buitenwand; de volgorde van de wanden (MU15)
// =====================================================================================================================

describe("MR26: een cel raakt een buitenwand als er geen ander vak tussen de cel en die wand ligt", () => {
  // H27, MR26: Lege basisdoos met 3 × 3 vakken: 8 van de 9 cellen raken een buitenwand; de middelste niet (LC1 a).
  it("MR26: 3 × 3 vakken: de middelste cel ('1.1.0') weigert de lade met 'ladeBuitenwand'", () => {
    weigert(leeg3x3(), LADE, "1.1.0", "ladeBuitenwand");
  });
  it("MR26: 3 × 3 vakken: de 8 andere cellen raken een buitenwand (geen weigering 'ladeBuitenwand')", () => {
    // stap I: hun openingen zijn gedeeltelijk (OP2); elk van de 8 krijgt de lade
    const buiten = ["0.0.0", "0.1.0", "0.2.0", "1.0.0", "1.2.0", "2.0.0", "2.1.0", "2.2.0"];
    const uit = buiten.map((pad) => [pad, pasToe(leeg3x3(), LADE, pad)] as const);
    expect(uit.filter(([pad, x]) => !ladeOp(x, pad)).map(([pad, x]) => [pad, codeVan(x)])).toEqual([]);
  });
  it("MR26, MU15: de eerste wand in de volgorde voor, rechts, achter, links; nog een klik: de volgende wand (Lege basisdoos)", () => {
    let o = leeg;
    const kanten: unknown[] = [];
    for (let i = 0; i < 4; i++) {
      o = alsOntwerp(pasToe(o, LADE, "0.0.0"));
      kanten.push(moduleIn(o, "0.0", 0)?.kant);
    }
    expect(kanten).toEqual(["voor", "rechts", "achter", "links"]);
  });
  it("MR26, LC1 (b): de volgende wand die mag: in de Sieradendoos (scharnier) slaat de klik de achterwand over", () => {
    const een = alsOntwerp(pasToe(sier(), LADE, "0.0.0"));
    expect(moduleIn(een, "0.0", 0)?.kant).toBe("rechts");
    const twee = alsOntwerp(pasToe(een, LADE, "0.0.0"));
    expect(moduleIn(twee, "0.0", 0)?.kant).toBe("links");
  });
});

// =====================================================================================================================
// LC1–LC9
// =====================================================================================================================

describe("LC1: waar: in elke cel van de doos die een buitenwand raakt; anders geweigerd met reden en remedie", () => {
  // H27, LC1 (MR7): (a) geen buitenwand; (b) achter met de rug van een kast ervoor; (c) in een losse bak; (d) MR28.
  it("LC1 (a), MT14: de middelste cel van 3 × 3 vakken: 'ladeBuitenwand'", () => {
    weigert(leeg3x3(), LADE, "1.1.0", "ladeBuitenwand");
  });
  it("LC1 (a), MT14: een kant die de cel niet raakt (3 vakken, vak 1, kant rechts): 'ladeBuitenwand'", () => {
    weigert(leeg3(), ladeKant("rechts"), "0.0.0", "ladeBuitenwand");
  });
  it("LC1 (b), MT14: de Sieradendoos met de kant achter (rug K2): 'ladeKast'", () => {
    weigert(sier(), ladeKant("achter"), "0.0.0", "ladeKast");
  });
  it("LC1 (b), MT14: de Naaidoos (scharnier), vak 1, kant achter: 'ladeKast'", () => {
    weigert(voorbeeld("naaidoos"), ladeKant("achter"), "0.0.0", "ladeKast");
  });
  it("LC1 (b): bij de basis bak mag de kant achter wel (Lege basisdoos)", () => {
    expect(moduleIn(alsOntwerp(pasToe(leeg, ladeKant("achter"), "0.0.0")), "0.0", 0)?.kant).toBe("achter");
  });
  // 0.9.5, LN1, LN3 (V454): ladeInBak vervalt; de cel van de Naaidoos (één niveau, lussen) blijft geweigerd: het dek van
  // de lade ligt minder dan 15 onder de rand van de bak (ladeBakDek)
  it("LC1 (c), LN3, MT14: een cel in de losse bak van de Naaidoos ('0.0.1/0.0.0'): 'ladeBakDek'", () => {
    weigert(voorbeeld("naaidoos"), LADE, "0.0.1/0.0.0", "ladeBakDek");
  });
  it("LC1 (d), MR28, MT14: Lege basisdoos met deksel, niveau 1 van 48: opening tot 47,5 > 47: 'ladeDeksel'", () => {
    const w = weigert(leegDeksel(48), ladeKant("voor"), "0.0.0", "ladeDeksel");
    // H27, MR28: de remedie "Maak de rand van het deksel lager of het niveau lager"
    expect(nlTekst(w.remedie)).toContain("rand van het deksel lager");
  });
  it("LC1 (d), MR28: niveau 1 van 46: opening tot 45,5 ≤ 47: geen weigering", () => {
    expect(ladeOp(pasToe(leegDeksel(46), ladeKant("voor"), "0.0.0"), "0.0.0")).toBe(true);
  });
  // Stap M (MT12): LC1 geldt ook na de lade (MR22: het gereedschap dat een regel breekt, wordt geweigerd)
  it("LC1 (a), MR22 (stap M): een rij vakken erbij haalt de cel met de lade voor van de voorwand: 'ladeBuitenwand'", () => {
    const o = alsOntwerp(pasToe(leeg, ladeKant("voor"), "0.0.0"));
    weigert(o, { soort: "vakken", bewerking: { soort: "rij-erbij" } } as Gereedschap, "", "ladeBuitenwand");
  });
  it("OP2, V118 (stap M, voorstel): een wand met een volle opening krijgt geen tweede opening: 'openingVol'", () => {
    // Lege basisdoos, één vak, twee niveaus: de lade voor op niveau 2 is vol (OP2); een lade of deurtje voor op niveau 1
    const twee = alsOntwerp(pasToe(leeg, { soort: "niveau" } as Gereedschap, "0.0.0"));
    const boven = alsOntwerp(pasToe(twee, ladeKant("voor"), "0.0.1"));
    // HS3 (bouwplan 0.8.7, V115, K3): twee volle openingen boven elkaar hebben een eigen weigering
    // 0.9.5, stap C deel 5, LK1 (V452, B9): direct onder de eerste lade is het nu een groep lades boven elkaar (mag);
    // openingBoven blijft met iets ertussen (een niveau zonder lade)
    expect(ladeOp(pasToe(boven, ladeKant("voor"), "0.0.0"), "0.0.0")).toBe(true);
    const drie = alsOntwerp(pasToe(twee, { soort: "niveau" } as Gereedschap, "0.0.1"));
    weigert(alsOntwerp(pasToe(drie, ladeKant("voor"), "0.0.2")), ladeKant("voor"), "0.0.0", "openingBoven");
    weigert(boven, { soort: "deur", kant: "voor" } as Gereedschap, "0.0.0", "openingVol");
    // een andere wand mag
    expect(ladeOp(pasToe(boven, ladeKant("links"), "0.0.0"), "0.0.0")).toBe(true);
  });
  it("LC1 (b), MR22 (stap M): een lade achter, daarna de basis scharnier: 'ladeKast'", () => {
    const o = alsOntwerp(pasToe(leeg, ladeKant("achter"), "0.0.0"));
    weigert(o, { soort: "basis", basis: "scharnier" } as Gereedschap, "", "ladeKast");
  });
});

describe("MR28: de opening ligt geheel onder de rand van het deksel, met 1 ertussen", () => {
  // H27, MR28 (V30): (Hi + t) − (hd − t) − 1 = 72 − 24 − 1 = 47; de bovenkant van de opening (t + p + ladevak, naar
  // boven op 0,5) bij niveau 1 van 48: 2 + 0,2 + 45,2 = 47,4 → 47,5 (geweigerd); van 46: 45,5.
  it("MR28: de grens 47 zit tussen niveau 1 van 46 (wel) en 48 (geweigerd)", () => {
    const top = (n: number) => Math.ceil((t + p + steunOnderDek(n) + p) * 2) / 2;
    expect([top(46), top(48)]).toEqual([45.5, 47.5]);
    expect(ladeOp(pasToe(leegDeksel(46), ladeKant("voor"), "0.0.0"), "0.0.0")).toBe(true);
    expect(codeVan(pasToe(leegDeksel(48), ladeKant("voor"), "0.0.0"))).toBe("ladeDeksel");
  });
  it("MR28: zonder deksel is niveau 1 van 48 geen bezwaar", () => {
    const o = pasToeAlle(leeg, [[{ soort: "niveau" }, "0.0.0"], [{ soort: "hoogte", waarde: 48 }, "0.0.0"]]);
    expect(ladeOp(pasToe(o, ladeKant("voor"), "0.0.0"), "0.0.0")).toBe(true);
  });
});

describe("LC2: boven een lade ligt altijd een vast dek; op niveau ≥ 2 een tussenbodem eronder; de zijden van de drager zijn afgeleid", () => {
  // H27, LC2: Sieradendoos, niveau 1 van 42: 2 steunen van 159,5 × 39 (links en rechts) en een tussenbodem van 258 × 158.
  it("LC2: het gereedschap Lade op een lege cel zet een vast dek op die cel (één niveau: een dichte bovenkant)", () => {
    const uit = alsOntwerp(pasToe(leeg, LADE, "0.0.0"));
    expect(dekIn(uit, "0.0", 0)).toMatchObject({ soort: "vast" });
  });
  it("LC2: op niveau 2: een vast dek op de cel van de lade én een tussenbodem op de cel eronder", () => {
    expect(moduleIn(leegNiveau2(), "0.0", 1)?.soort).toBe("lade");
    expect(dekIn(leegNiveau2(), "0.0", 1)).toMatchObject({ soort: "vast" });
    expect(dekIn(leegNiveau2(), "0.0", 0)).toMatchObject({ soort: "vast" });
  });
  it("LC2: Sieradendoos: 2 steunen van 159,5 × 39, links en rechts (langs de schuifrichting)", () => {
    expect(steunenIn(rSier(), 1)).toEqual([["links", 159.5, STEUN], ["rechts", 159.5, STEUN]]);
    expect(STEUN).toBe(39);
  });
  it("LC2, DK6: Sieradendoos: de tussenbodem is één plaat 258 × 158 (karton), één blok 258 × 2 × 158", () => {
    expect(rSier().karton.filter((d) => d.lengte === 258 && d.breedte === 158).map((d) => d.aantal)).toEqual([1]);
    expect(plaatBlokken(rSier(), 258, 2, 158)).toHaveLength(1);
  });
  it("LC2, K3: een lade rechts (Lege basisdoos): de deksteunen staan achter en voor, ook al is de standaard 'kort' (links en rechts)", () => {
    expect(steunenIn(berekenTemplate(leegRechts()), 1).map(([z]) => z)).toEqual(["achter", "voor"]);
  });
  it("LC2, MT14: de zijden van de drager boven een lade kiezen weigert ('ladeDrager')", () => {
    weigert(sier(), gereedschap({ soort: "drager", drager: "lang" }), "0.0.1", "ladeDrager");
  });
  it("LC2, DR10, MT14: de soort 'vakken' onder een lade weigert ('ladeVakken'); 'richel' mag", () => {
    weigert(sier(), gereedschap({ soort: "dragerSoort", dragerSoort: "vakken" }), "0.0.1", "ladeVakken");
    expect(ladeOp(pasToe(sier(), gereedschap({ soort: "dragerSoort", dragerSoort: "richel" }), "0.0.1"), "0.0.0")).toBe(true);
  });
});

describe("LC3: het ladevak; de lade is de bouwsteen lade (H11.5) met dit vak, sl uit het ontwerp, tf = 0, r = 0", () => {
  // H27, LC3: met steunen: ladevak 254,8 × 39,2, diepte 162; lade 253 × 37,5 × 160; bodem 249 × 156. Met richels:
  // ladevak 259,6 × 27; lade 258 × 25,5 × 160; mal 27 (39 − 12).
  it("LC3: de getallen van het document volgen uit de regel (ladevak + 2p in bouwLade, V32)", () => {
    const l = ladeIn(VAK_STEUN);
    expect([r6(VAK_STEUN.b), r6(VAK_STEUN.h), VAK_STEUN.d]).toEqual([254.8, 39.2, 162]);
    expect([l.lengte, l.hoogte, l.diepte, l.bodem.lengte, l.bodem.breedte]).toEqual([253, 37.5, 160, 249, 156]);
    const r = ladeIn(VAK_RICHEL);
    expect([VAK_RICHEL.b, VAK_RICHEL.h, r.lengte, r.hoogte, r.diepte]).toEqual([259.6, 27, 258, 25.5, 160]);
  });
  it("LC3: met steunen: de lade (karton) is 253 × 37,5 × 160 in 3D; de bodem 249 × 156 in de stuklijst", () => {
    expect(ladeOmhulling(rSier(), "0.0.0")).toEqual([253, 37.5, 160]);
    expect(ladeKarton(rSier()).find(([c]) => c.startsWith("LB"))?.slice(1)).toEqual([249, 156, 1]);
  });
  it("LC3: het ladevak tussen de beklede steunen is 254,8 breed en tussen de vloer en de beklede tussenbodem 39,2 hoog", () => {
    const r = rSier();
    const st = steunBlokkenIn(r, 1).map((x) => blokVan(r, x.blok)).sort((a, b) => a.min[0] - b.min[0]);
    expect(st).toHaveLength(2);
    expect(st[1]!.min[0] - p - (st[0]!.max[0] + p)).toBeCloseTo(254.8, 6);
    const tb = plaatBlokken(r, 258, 2, 158)[0]!;
    // de steun (karton) staat op de beklede bodem; de tussenbodem (karton) ligt p boven zijn eigen papier
    expect(tb.min[1] - p - st[0]!.min[1]).toBeCloseTo(39.2, 6);
  });
  it("LC3, DR3: met richels: de lade is 258 × 25,5 × 160 (de volle breedte tussen de wanden)", () => {
    expect(ladeOmhulling(rSierRichel(), "0.0.0")).toEqual([258, 25.5, 160]);
  });
  it("LC3, DR4: met richels: één mal 159,5 × 27 (lengte = de richel; 39 − 12)", () => {
    expect(rSierRichel().hulpmiddelen?.filter((h) => h.code === "mal")).toEqual([{ code: "mal", lengte: 159.5, breedte: 27, aantal: 1 }]);
  });
});

describe("MS8: lade: sl, de bestaande regel van H11.5 (standaard 1)", () => {
  // H27, MS8: Sieradendoos, ladevak 254,8 breed: lade 253 (sl = 1); bekleed 253,4.
  it("MS8: de voorwand van de lade is 253 lang (254,8 + 0,4 − 0,4 − 1 − 0,4 = 253,4 → 253)", () => {
    expect(ladeKarton(rSier()).find(([c]) => c.startsWith("LV"))?.slice(1)).toEqual([253, 37.5, 2]);
  });
});

describe("LC4, OP2: een volle opening: de wandplaat aan de kant van de lade wordt een strook boven (en op niveau ≥ 2 ook onder)", () => {
  // H27, LC4: Sieradendoos, voorwand 264 × 112: strook boven 264 × 70,5; opening 264 × 41,5; met richels: strook boven
  // 264 × 82,5. Op niveau 1 geen strook onder (V18). OP2: een strook met hoogte 0 vervalt.
  it("LC4: de strook boven = de wand − (t + p + het ladevak), naar beneden: 112 − 41,4 = 70,6 → 70,5; met richels 82,5", () => {
    expect(rondKarton(112 - (t + p + VAK_STEUN.h), "in")).toBe(70.5);
    expect(rondKarton(112 - (t + p + VAK_RICHEL.h), "in")).toBe(82.5);
  });
  it("LC4: Sieradendoos: van de platen van 264 lang blijven de achterwand 264 × 112 (1×) en de strook boven 264 × 70,5; geen strook onder", () => {
    expect(kartonMetLengte(rSier(), 264)).toEqual([[264, 70.5, 1], [264, 112, 1]]);
  });
  it("LC4, DR3: met richels: de achterwand 264 × 112 en de strook boven 264 × 82,5", () => {
    expect(kartonMetLengte(rSierRichel(), 264)).toEqual([[264, 82.5, 1], [264, 112, 1]]);
  });
  it("LC4, OP2, HS4 (bouwplan 0.8.7): een lade op niveau 2 (Lege basisdoos): de voorwand wordt een strook onder; de strook boven is lager dan 8 en vervalt", () => {
    const r = berekenTemplate(leegNiveau2());
    const wanden = kartonMetLengte(r, 204);
    // de achterwand blijft heel (204 × 72, 1×); de voorwand: 1 strook onder (de opening loopt tot de bovenrand, HS4)
    expect(wanden.filter(([, b]) => b === 72).map(([, , n]) => n)).toEqual([1]);
    const stroken = wanden.filter(([, b]) => b < 72);
    expect(stroken.reduce((s, [, , n]) => s + n, 0)).toBe(1);
    expect(stroken.reduce((s, [, b, n]) => s + b * n, 0)).toBeLessThan(72);
    const op = r.modulair!.openingen!.find((x) => x.kant === "voor")!;
    expect(op.strookBoven).toBe(0);
    expect(op.z1).toBeCloseTo(op.wand.hoogte, 6);
  });
  it("OP2: een gedeeltelijke opening (3 vakken, lade voor in vak 2): stap I bouwt haar (LC4: uitsparing 61 × 29,5)", () => {
    // bouwplan 0.8.6, stap I: zie tests/h27-lade-i.test.ts
    expect(ladeOp(pasToe(leeg3(), ladeKant("voor"), "0.1.0"), "0.1.0")).toBe(true);
  });
});

describe("LC5: een lade is een segment; het segment-id is het pad van de cel", () => {
  // H27, LC5 (LD1–LD5, MA7): de lade van de Sieradendoos is het segment "0.0.0". LD4: netto = lade binnen (karton) − 2p
  // = 248,6 × 155,6; schothoogte = lade binnenhoogte − p − 1 = 35,5 − 0,2 − 1 = 34,3 → 34.
  it("LC5, LD4: het segment '0.0.0' bestaat, netto 248,6 × 155,6", () => {
    const s = rSier().segmenten["0.0.0"];
    expect(s, "segment 0.0.0").toBeDefined();
    expect(s!.netto.lengte).toBeCloseTo(249 - 2 * p, 6);
    expect(s!.netto.breedte).toBeCloseTo(156 - 2 * p, 6);
  });
  it("LC5, MD8: pasToe { soort: 'indeling' } op de cel met de lade zet module.vakindeling (geen eigen ruimte, DR10)", () => {
    expect(moduleIn(sierVakken(), "0.0", 0)?.vakindeling).toEqual(TWEE_VAKKEN);
    expect(niveausIn(sierVakken())[0]).not.toHaveProperty("ruimte");
  });
  it("LC5, LD4: 2 vakken: één schot van 155,5 × 34 in de stuklijst; hs van het segment = 34", () => {
    const hs = schotHoogte(37.5 - t, p);
    expect(hs).toBe(34);
    expect(rSierVakken().segmenten["0.0.0"]?.hs).toBe(hs);
    const nieuw = rSierVakken().karton.filter((d) => !rSier().karton.some((x) => x.code === d.code && x.lengte === d.lengte && x.breedte === d.breedte && x.aantal === d.aantal));
    expect(nieuw.map((d) => [d.lengte, d.breedte, d.aantal])).toEqual([[rondKarton(156 - 2 * p, "in"), hs, 1]]);
  });
  it("LC5: de schotten schuiven mee: hun blokken staan in r.lades[0].blokken", () => {
    const oud = new Set(rSier().blokken.map((b) => b.id));
    const schotten = rSierVakken().blokken.filter((b) => !oud.has(b.id) && b.materiaal === "karton");
    expect(schotten.length, "nieuwe kartonblokken (het schot)").toBeGreaterThan(0);
    const lade = ladeVan(rSierVakken(), "0.0.0");
    expect(schotten.filter((b) => !lade.blokken.includes(b.id)).map((b) => b.id)).toEqual([]);
  });
});

describe("LC6: kaders: de lade is buiten (karton) ten minste 15 hoog en 30 breed; het gereedschap weigert", () => {
  // H27, LC6 (V19): Sieradendoos, niveau 1 van 19: lade 14,5 hoog: geweigerd (van 20: 15,5). Lege basisdoos met 6 vakken:
  // lade 25 breed: geweigerd.
  it("LC6: de getallen van het document: niveau 1 van 19 → lade 14,5 hoog; van 20 → 15,5", () => {
    expect(ladeIn({ b: VAK_STEUN.b, h: steunOnderDek(19) + p, d: 162 }).hoogte).toBe(14.5);
    expect(ladeIn({ b: VAK_STEUN.b, h: steunOnderDek(20) + p, d: 162 }).hoogte).toBe(15.5);
  });
  it("LC6, MT14: Sieradendoos, niveau 1 van 19: het gereedschap Lade weigert ('lade')", () => {
    weigert(sierZonderLade(19), ladeKant("voor"), "0.0.0", "lade");
  });
  it("LC6: niveau 1 van 20: geen weigering; de lade is 15,5 hoog", () => {
    const o = alsOntwerp(pasToe(sierZonderLade(20), ladeKant("voor"), "0.0.0"));
    expect(ladeKarton(berekenTemplate(o)).find(([c]) => c.startsWith("LV"))?.[2]).toBe(15.5);
  });
  it("LC6, MR22: een maat die het kader breekt (lade op niveau 1 van 19, uit een bestand) geeft de melding 'kader-lade'", () => {
    const o = metNiveaus(sier(), "0.0", ([n1, ...rest]) => [{ ...n1!, hoogte: vast(19) }, ...rest]);
    expect(berekenTemplate(o).meldingen.map((m) => m.code)).toContain("kader-lade");
    expect(heeft("melding.kader-lade")).toBe(true);
  });
  it("LC6, MT14: Lege basisdoos met 6 vakken, niveau 1 van 30, lade voor: 25 breed: geweigerd", () => {
    // H27, LC6: (199,6 − 5 × 2,4) / 6 = 31,27; ladevak 31,27 − 4,8 = 26,47; lade 26,87 − 1,8 = 25,07 → 25 < 30
    const v6 = (199.6 - 5 * ts) / 6;
    expect(ladeIn({ b: v6 - 2 * ts, h: steunOnderDek(30) + p, d: 132 }).lengte).toBe(25);
    const o = pasToeAlle(indeling(leeg, gelijkeIndeling("lengte", [6])), [[{ soort: "niveau" }, "0.0.0"], [{ soort: "hoogte", waarde: 30 }, "0.0.0"]]);
    const voor = structuredClone(o);
    const uit = pasToe(o, ladeKant("voor"), "0.0.0");
    // Deze opening is gedeeltelijk (OP2); vanaf stap I is de code 'lade' (LC6)
    expect(codeVan(uit)).toBe("lade");
    expect(o).toEqual(voor);
  });
});

describe("LC7: de lade schuift langs haar kant, over haar hele diepte", () => {
  // H27, LC7: Sieradendoos: schuifweg 160 naar voor.
  it("LC7: Sieradendoos: één Ladebeweging, id '0.0.0', richting [0, 0, 1] (voor), afstand 160", () => {
    expect(modulaireLades(rSier()).map((l) => [l.id, l.richting, l.afstand])).toEqual([["0.0.0", [0, 0, 1], 160]]);
  });
  it("LC7: met richels: afstand 160", () => {
    expect(ladeVan(rSierRichel(), "0.0.0").afstand).toBe(160);
  });
  it.each([
    ["voor", [0, 0, 1]],
    ["achter", [0, 0, -1]],
    ["rechts", [1, 0, 0]],
    ["links", [-1, 0, 0]],
  ] as const)("LC7: Lege basisdoos, lade %s: richting %j; de afstand is de diepte van de lade (zijwand + 2t)", (kant, richting) => {
    const r = berekenTemplate(alsOntwerp(pasToe(leeg, ladeKant(kant), "0.0.0")));
    const l = ladeVan(r, "0.0.0");
    expect(l.richting).toEqual(richting);
    // H11.5: zijwand (D − 2t) × H
    expect(l.afstand).toBe(ladeKarton(r).find(([c]) => c.startsWith("LZ"))![1] + 2 * t);
  });
});

describe("LC8: onderdeel van de soort lade; samenvoeging ladePassen (schuif, meet na); gelijke lades samen (× n)", () => {
  // H27, LC8: recept "lade in de opening" met de dubbele pijl (heen en terug, MH9).
  it("LC8: Sieradendoos: één onderdeel van de soort lade, met alle kartonblokken van de lade", () => {
    const [lade, ...rest] = ladeOnderdelen(rSier());
    expect(rest).toEqual([]);
    expect(lade, "een onderdeel van de soort lade").toBeDefined();
    const karton = ladeVan(rSier(), "0.0.0").blokken.filter((id) => blokVan(rSier(), id).materiaal === "karton");
    expect(karton.filter((id) => !lade!.blokken.includes(id))).toEqual([]);
  });
  it("LC8: de lade komt in haar opening met een samenvoeging ladePassen: verbinding schuif, meetNa", () => {
    const s = ladeSamen(rSier());
    expect(s.id).toMatch(/^ladePassen/);
    expect(s.verbinding).toBe("schuif");
    expect(s.meetNa).toBe(true);
  });
  it("LC8: 2 gelijke lades (Lege basisdoos, 2 vakken, links en rechts): één code per deel, aantal × 2", () => {
    const k = ladeKarton(rTweeLades());
    expect(k.map(([c, , , n]) => [c, n])).toEqual([["LB1", 2], ["LV1", 4], ["LZ1", 4]]);
  });
  it("LC8: 2 gelijke lades doen hun stappen samen: één onderdeel van de soort lade, herhaling 2", () => {
    const lades = ladeOnderdelen(rTweeLades());
    expect(lades.map((x) => x.herhaling ?? 1)).toEqual([2]);
  });
  it("LC7, LC8: 2 lades: twee Ladebewegingen, '0.0.0' naar links en '0.1.0' naar rechts", () => {
    expect(modulaireLades(rTweeLades()).map((l) => [l.id, l.richting]).sort()).toEqual([["0.0.0", [-1, 0, 0]], ["0.1.0", [1, 0, 0]]]);
  });
});

describe("LC9, MT11: gelijkheid met de bouwstenen: lade = bouwLade; wand met volle opening = de romp van H11.4", () => {
  // H27, LC9: romp Li 260, Hk 39,5, Hb 68,5: voorwand boven 264 × 70,5, gelijk aan de strook boven van de Sieradendoos.
  it("LC9, MT11: de lade-delen in de stuklijst zijn ladeDelen(bouwLade(ladevak)), met n = 1 (LB1, LV1, LZ1)", () => {
    const verwacht = ladeDelen(ladeIn(VAK_STEUN)).map((d) => [`${d.code}1`, d.lengte, d.breedte, d.aantal] as const).sort((a, b) => a[0].localeCompare(b[0]));
    expect(ladeKarton(rSier())).toEqual(verwacht);
  });
  it("LC9, MT11: met richels: ladeDelen(bouwLade(259,6 × 27))", () => {
    const verwacht = ladeDelen(ladeIn(VAK_RICHEL)).map((d) => [`${d.code}1`, d.lengte, d.breedte, d.aantal] as const).sort((a, b) => a[0].localeCompare(b[0]));
    expect(ladeKarton(rSierRichel())).toEqual(verwacht);
  });
  it("LC9, MT11: de strook boven is de voorwand boven van bouwRomp(260, 160, 39,5, 68,5)", () => {
    const strook = rondKarton(112 - (t + p + VAK_STEUN.h), "in");
    const Hb = strook - t;
    const Hk = 112 - 2 * t - Hb;
    expect([Hk, Hb]).toEqual([39.5, 68.5]);
    const romp = bouwRomp(260, 160, Hk, Hb, t, p);
    expect(rSier().karton.filter((d) => d.lengte === romp.voorBoven.lengte && d.breedte === romp.voorBoven.breedte).map((d) => d.aantal)).toEqual([1]);
  });
});

// =====================================================================================================================
// GP1, LT5: de greep van de lade
// =====================================================================================================================

describe("GP1, LT5: het lusje van de lade (standaard, K8) staat in de stuklijst: band 6 × 80", () => {
  // H27, GP1: Sieradendoos, lade: lusje 6 × 80. LT5: lengte = 2 × 25 + 2 × 15 = 80.
  it("LT5: Sieradendoos: één lusje 80 × 6 in de band", () => {
    expect(rSier().band?.filter((b) => b.code === "lusje").map((b) => [b.lengte, b.breedte, b.aantal])).toEqual([[80, 6, 1]]);
  });
  it("LT5, LC8: 2 lades: 2 lusjes", () => {
    expect(rTweeLades().band?.filter((b) => b.code === "lusje").map((b) => [b.lengte, b.breedte, b.aantal])).toEqual([[80, 6, 2]]);
  });
});

// =====================================================================================================================
// DK7 en MR30: bereikbaar en de gum
// =====================================================================================================================

describe("DK7 (lade): een cel met een lade onder een vast dek is bereikbaar", () => {
  // H27, DK7: een cel onder een vast dek zonder lade en zonder deurtje geeft de melding; met een lade niet.
  it("DK7: de Sieradendoos geeft geen melding 'niet-bereikbaar'", () => {
    expect(rSier().meldingen.map((m) => m.code)).not.toContain("niet-bereikbaar");
  });
  it("DK7: de Lege basisdoos met een lade onder de dichte bovenkant: geen melding 'niet-bereikbaar'", () => {
    const r = berekenTemplate(leegRechts());
    expect(modulaireLades(r).map((l) => l.id)).toEqual(["0.0.0"]);
    expect(r.meldingen.map((m) => m.code)).not.toContain("niet-bereikbaar");
  });
});

describe("MR30 (lade): de gum haalt weg: module (lade) → dek → niveau", () => {
  // H27, MR30 (besluit V54): Sieradendoos, de cel met de lade: klik 1 haalt de lade weg (de melding "niet bereikbaar"
  // volgt), klik 2 de tussenbodem van 258 × 158, klik 3 weigert (boven niveau 1 ligt de losse bak op niveau 2). Daarna op
  // niveau 2: klik 4 haalt de losse bak weg, klik 5 het niveau; vak 1 heeft dan nog één niveau.
  const gum1 = eens(() => alsOntwerp(pasToe(sier(), { soort: "gum" }, "0.0.0")));
  const gum2 = eens(() => alsOntwerp(pasToe(gum1(), { soort: "gum" }, "0.0.0")));
  it("MR30: klik 1: de lade is weg, het dek blijft liggen; de melding 'niet-bereikbaar' volgt", () => {
    expect(moduleIn(gum1(), "0.0", 0)).toBeUndefined();
    expect(dekIn(gum1(), "0.0", 0)).toMatchObject({ soort: "vast" });
    const r = berekenTemplate(gum1());
    expect(r.meldingen.map((m) => m.code)).toContain("niet-bereikbaar");
    expect(ladeKarton(r)).toEqual([]);
    expect(modulaireLades(r)).toEqual([]);
  });
  it("MR30: klik 1 geeft de wand weer heel: geen strook 264 × 70,5, de voorwand 264 × 112 (2×)", () => {
    expect(kartonMetLengte(berekenTemplate(gum1()), 264)).toEqual([[264, 112, 2]]);
  });
  it("MR30: klik 2: de tussenbodem van 258 × 158 is weg", () => {
    expect(dekIn(gum2(), "0.0", 0)).toBeUndefined();
    expect(berekenTemplate(gum2()).karton.filter((d) => d.lengte === 258 && d.breedte === 158)).toEqual([]);
  });
  it("MR30, V54: klik 3 op niveau 1 weigert: boven dit niveau ligt nog een niveau ('gumNiveau')", () => {
    weigert(gum2(), { soort: "gum" }, "0.0.0", "gumNiveau");
  });
  it("MR30, V54: klik 4 op niveau 2 haalt de losse bak weg, klik 5 het niveau (vak 1 heeft nog één niveau)", () => {
    const gum4 = alsOntwerp(pasToe(gum2(), { soort: "gum" }, "0.0.1"));
    expect(moduleIn(gum4, "0.0", 1)).toBeUndefined();
    expect(niveausIn(gum4)).toHaveLength(2);
    const gum5 = alsOntwerp(pasToe(gum4, { soort: "gum" }, "0.0.1"));
    expect(niveausIn(gum5)).toHaveLength(1);
  });
});

// =====================================================================================================================
// MU26: de Sieradendoos
// =====================================================================================================================

describe("MU26, V34: het voorbeeld Sieradendoos", () => {
  // Bouwplan 0.8.6, MU26 (K9) en V34: basis scharnier, 260 × 160 × 110, één vak; niveau 1 vastgezet op 42 met een lade
  // voor (greep lusje); niveau 2 een losse bak met 3 vakken naast elkaar. 27.20: vloer 41,6.
  it("MU26: basis scharnier, Li 260, Wi 160, Hi 110, één vak met 2 niveaus", () => {
    const o = sier();
    expect(o.modulair!.basis).toBe("scharnier");
    expect([o.parameters.Li?.waarde, o.parameters.Wi?.waarde, o.parameters.Hi?.waarde]).toEqual([260, 160, 110]);
    expect(o.modulair!.ruimte.vakindeling.rijen.flatMap((r) => r.vakken)).toHaveLength(1);
    expect(niveausIn(o)).toHaveLength(2);
  });
  it("MU26: niveau 1 vastgezet op 42 met een lade voor (greep lusje) en een vast dek", () => {
    const [n1] = niveausIn(sier());
    expect(n1!.hoogte).toMatchObject({ waarde: 42, status: "vastgezet" });
    expect(n1!.module).toMatchObject({ soort: "lade", kant: "voor" });
    expect((n1!.module as Los).greep ?? "lusje").toBe("lusje");
    expect(n1!.dek).toMatchObject({ soort: "vast" });
  });
  it("MU26: niveau 2 een losse bak met 3 vakken naast elkaar", () => {
    const bak = moduleIn(sier(), "0.0", 1) as { soort?: string; ruimte?: { vakindeling: Vakindeling } } | undefined;
    expect(bak?.soort).toBe("bak");
    expect(bak?.ruimte?.vakindeling.rijen.map((r) => r.vakken.length)).toEqual([3]);
  });
  it("MU26, 27.20: netto 259,6 × 159,6; vloer van niveau 2 41,6; de cel van niveau 2 is 109,8 − 41,6 = 68,2 hoog", () => {
    const c = cel(sier(), "0.0.1");
    expect(c.netto.lengte).toBeCloseTo(NETTO.l, 6);
    expect(c.netto.breedte).toBeCloseTo(NETTO.b, 6);
    expect(c.vloer).toBeCloseTo(41.6, 6);
    expect(c.netto.hoogte).toBeCloseTo(68.2, 6);
  });
});

// =====================================================================================================================
// Handleiding (MR25, LC8, LT4, MH9)
// =====================================================================================================================

describe("MR25, LC8: de handleiding van de Sieradendoos", () => {
  // H27, MR25 en de recepten van 0.8.6: elke stap heeft een recept, geen opvulbeeld; "lade in de opening" met de
  // dubbele pijl (heen en terug, MH9); het lusje (LT4, BV3).
  const o = eens(() => vulBekleding(sier()));
  const r = eens(() => berekenTemplate(o()));
  it("MR25: maakBeeldmodel geeft geen fouten", () => {
    expect(maakBeeldmodel(o(), r(), { camera: false }).fouten).toEqual([]);
  });
  it("LC8: er is een stap met de samenvoeging van de lade (ladePassen, schuif)", () => {
    const s = ladeSamen(r());
    expect(stappenVan(o(), r()).filter((x) => x.samenvoeging === s.id)).toHaveLength(1);
  });
  it("LT4: er is een lusjestap voor de lade", () => {
    const [lade] = ladeOnderdelen(r());
    const lusje = stappenVan(o(), r()).filter((x) => x.soort === "lusje" && x.onderdeel === lade?.id);
    expect(lusje).toHaveLength(1);
  });
  it("LC8, MH9: het beeld 'lade in de opening' heeft de dubbele pijl (heenEnTerug)", () => {
    const beelden = beeldenVan(o(), r(), `samen.${ladeSamen(r()).id}`);
    expect(beelden.flatMap((b) => b.pijlen.map((x) => x.soort))).toContain("heenEnTerug");
  });
  it("LC8, MR24: lade passen vraagt geen lijm (zoals een losse bak passen): geen 'Lijm en kwast' bij Nodig", () => {
    const m = maakBeeldmodel(o(), r(), { camera: false });
    const s = m.model.stappen.find((x) => x.id === `samen.${ladeSamen(r()).id}`);
    expect(s?.nodig.hulp.map((h) => h.sleutel)).not.toContain("hulp.lijm");
  });
  it("KH5, LC8: het papier op de lade (het actiedeel) is nooit doorzichtig: de bekleding van het front blijft te zien (blinde lezer E-7)", () => {
    const m = maakBeeldmodel(o(), r());
    const s = m.model.stappen.find((x) => x.id === `samen.${ladeSamen(r()).id}`)!;
    for (const b of s.beelden) {
      const actie = new Set(b.delen.filter((d) => d.rol === "actie").map((d) => d.blok.id));
      const geest = b.papier.filter((p) => p.geest && p.vastOp && actie.has(p.vastOp.split("#")[0]!)).map((p) => p.id);
      expect(geest, b.zin.sleutel).toEqual([]);
    }
  });
});

// =====================================================================================================================
// MT10 / G11 en MT16
// =====================================================================================================================

describe("MT10 / G11: de vier voorbeelden van 0.8.5 hebben geen lade", () => {
  // Bouwplan 0.8.6, MT10, G11: een ontwerp zonder de velden van hoofdstuk 5 geeft de uitvoer van 0.8.5.
  it.each(["leeg", "naaidoos", "schrijfdoos", "bakInBak"] as const)("MT10: %s: geen modulaire lade, geen onderdeel van de soort lade", (naam) => {
    const r = berekenTemplate(voorbeeld(naam));
    expect(modulaireLades(r)).toEqual([]);
    expect(ladeOnderdelen(r)).toEqual([]);
    expect(ladeKarton(r)).toEqual([]);
  });
});

describe("MT16: elk nieuw veld van de lade bewaren en openen geeft hetzelfde ontwerp (G2)", () => {
  // Bouwplan 0.8.6, MT16 en G2.
  it("MT16, MD8: de Sieradendoos blijft bewaard", () => {
    expect(heen(sier()).modulair).toEqual(sier().modulair);
  });
  it("MT16, MD8: een lade met kant, vakindeling en greep blijft bewaard", () => {
    const o = alsOntwerp(pasToe(sierVakken(), gereedschap({ soort: "greep", greep: "halveMaan" }), "0.0.0"));
    expect(heen(o).modulair).toEqual(o.modulair);
  });
  it("MT16: 2 lades links en rechts, en een lade op niveau 2, blijven bewaard", () => {
    expect(heen(tweeLades()).modulair).toEqual(tweeLades().modulair);
    expect(heen(leegNiveau2()).modulair).toEqual(leegNiveau2().modulair);
  });
});
