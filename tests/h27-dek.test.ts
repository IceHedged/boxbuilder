// Bouwplan 0.8.6, stap D3 (rode tests, AG4 en AG8): het dek (H27, 27.14: DK1–DK10; MD7, MD9; MS6, MS7): tussenbodem en
// dichte bovenkant, deksteunen, de melding "niet bereikbaar", `pasToe` en het recept "plaat op de steunen". De getallen
// zijn de voorbeelden van het regeldocument (27.14, 27.20): de Naaidoos, vak 1 (118,6 × 149,6), niveau 1 van 48, en
// vak 2 (cel 99,8 hoog). Deze tests lezen alleen de publieke uitvoer van de kern. Ook: MT10 / G11 (een ontwerp zonder
// dek geeft de uitvoer van 0.8.5) en MT16 (bestand). MT20: elke regel heeft hier een eigen describe met haar code.
//
// Het veld `dek` (MD7, MD9) en het gereedschap `dek` (MD16) zet deze test met een cast (het type kent ze misschien nog
// niet), zodat `npm run check` bruikbaar blijft.
import { describe, expect, it } from "vitest";
import { rolId } from "../src/boxbuilder/kern/bekleding/palet";
import { pasSjabloonToe, vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { handleidingStappen, type HStap } from "../src/boxbuilder/kern/handleiding";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { bakIn, legeRuimte, type Niveau } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { gumDoel, pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { onderdelenVan, type Onderdeel } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Blok3D } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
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
/** Een ontwerp met andere niveaus in vak `vak` ("rij.vak"). Het veld `dek` (MD7) gaat mee met een cast. */
function metNiveaus(o: Ontwerp, vak: string, f: (niveaus: Los[]) => Los[]): Ontwerp {
  const m = structuredClone(o.modulair!);
  const oud = (m.ruimte.inhoud[vak] ?? [{}]) as unknown as Los[];
  m.ruimte.inhoud[vak] = f(structuredClone(oud)) as unknown as Niveau[];
  // zoals de app (Studio) en tests/helpers/composities.ts: elk nieuw vlak krijgt zijn papier
  return vulBekleding({ ...o, modulair: m });
}
/** Een gereedschap van 0.8.6 (MD16): het type kent het misschien nog niet. */
const gereedschap = (x: Los) => x as unknown as Gereedschap;
const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const alsOntwerp = (x: Ontwerp | Weigering): Ontwerp => {
  if (isWeigering(x)) throw new Error(`geweigerd: ${x.reden}`);
  return x;
};
const heeft = (s: string) => Object.hasOwn(nl, s) && Object.hasOwn(en, s);
const nlTekst = (s: string) => (nl as Record<string, string>)[s] ?? "";
/** Schrijven en weer lezen (G2, MT16). */
const heen = (o: Ontwerp): Ontwerp => {
  const uit = leesOntwerp(schrijfOntwerp(o));
  if (!uit.ok) throw new Error("het bestand is niet te lezen");
  return uit.ontwerp;
};
const blokVan = (r: TemplateResultaat, id: string): Blok3D => {
  const b = r.blokken.find((x) => x.id === id);
  if (!b) throw new Error(`geen blok ${id}`);
  return b;
};
const maat = (b: Blok3D, as: 0 | 1 | 2) => Math.round((b.max[as] - b.min[as]) * 1e6) / 1e6;
const r1 = (x: number) => Math.round(x * 10) / 10;
/** De kartonblokken met deze maat: lengte (x) × dikte (y) × breedte (z). Zo vindt de test een dek zonder zijn code te kennen. */
const plaatBlokken = (r: TemplateResultaat, l: number, d: number, b: number) => r.blokken.filter((x) => x.materiaal === "karton" && maat(x, 0) === l && maat(x, 1) === d && maat(x, 2) === b);
/** Het enige dek (karton l × t × b) van een ontwerp. */
function dekBlok(r: TemplateResultaat, l: number, b: number): Blok3D {
  const x = plaatBlokken(r, l, 2, b);
  if (x.length !== 1) throw new Error(`${x.length} blokken van ${l} × 2 × ${b}; verwacht: 1 dek`);
  return x[0]!;
}
const onderdeelVan = (r: TemplateResultaat, blok: string): Onderdeel => {
  const o = onderdelenVan(r).onderdelen.find((x) => x.blokken.includes(blok));
  if (!o) throw new Error(`het blok ${blok} hoort bij geen onderdeel`);
  return o;
};
/** De steunen (SteunPlaats) van vak `vak` (vanaf 1) in de doos: [zijde, lengte, hoogte, niveau]. */
const steunenIn = (r: TemplateResultaat, vak: number) =>
  r.modulair!.steunen.filter((s) => s.gastheer === "bak" && s.vak === vak).flatMap((s) => s.exemplaren[0]!).map((x) => [x.zijde, x.lengte, x.hoogte, x.niveau] as const);
const cel = (o: Ontwerp, pad: string) => {
  const c = cellenVan(o).find((x) => x.pad === pad);
  if (!c) throw new Error(`geen cel ${pad}`);
  return c;
};
const stappenVan = (o: Ontwerp, r: TemplateResultaat = berekenTemplate(o)): HStap[] => handleidingStappen(o, r);
/** De samenvoeging waarin het dek (onderdeel `dek`) op zijn plaats komt: het laatste deel is het dek (OD3). */
const dekSamen = (r: TemplateResultaat, dek: string) => {
  const s = onderdelenVan(r).samenvoegingen.filter((x) => x.delen.at(-1) === dek);
  if (s.length !== 1) throw new Error(`${s.length} samenvoegingen met het dek ${dek} als nieuw deel; verwacht: 1`);
  return s[0]!;
};
function beeldenVan(o: Ontwerp, r: TemplateResultaat, stap: string): Beeld[] {
  const m = maakBeeldmodel(o, r, { camera: false });
  expect(m.fouten).toEqual([]);
  const s = m.model.stappen.find((x) => x.id === stap);
  if (!s) throw new Error(`geen stap ${stap}`);
  return s.beelden;
}

// ---------------------------------------------------------------------------------------------------------------------
// De ontwerpen (elk één keer)
// ---------------------------------------------------------------------------------------------------------------------

/** De Naaidoos van 0.8.5: vak 1, niveau 1 van 48, niveau 2 met een losse bak; vak 2 één niveau (cel 99,8 hoog). */
const naaidoos = voorbeeld("naaidoos");
const rNaai = eens(() => berekenTemplate(naaidoos));
/** De beklede bodem van de doos (y): de onderkant van de steun ST1a van de Naaidoos. */
const bodem = () => blokVan(rNaai(), "ST1a").min[1];

/** DK1, DK3: een tussenbodem in vak 1, tussen niveau 1 en 2 (MD7: `Niveau.dek` op de cel eronder; MD9: soort "vast"). */
const tussen = metNiveaus(naaidoos, "0.0", ([n1, n2]) => [{ ...n1!, dek: { soort: "vast" } }, n2!]);
const rTussen = eens(() => berekenTemplate(tussen));
/** DK2, DK5: een dichte bovenkant op vak 2 (het bovenste niveau; deksteunen standaard: steun, kort). */
const dicht = metNiveaus(naaidoos, "0.1", ([n1]) => [{ ...n1!, dek: { soort: "vast" } }]);
const rDicht = eens(() => berekenTemplate(dicht));
/** DK8: vak 2 met een losse bak onder de dichte bovenkant, op deksteunen (steun) of op richels. */
const LOSSE_BAK = { soort: "bak", lussen: false, ruimte: legeRuimte() };
const dichtBak = metNiveaus(naaidoos, "0.1", () => [{ module: LOSSE_BAK, dek: { soort: "vast" } }]);
const dichtBakRichel = metNiveaus(naaidoos, "0.1", () => [{ module: LOSSE_BAK, dek: { soort: "vast", dragerSoort: "richel" } }]);
/** DK4: vak 1 met 3 niveaus: niveau 1 van 48 met een tussenbodem, niveau 2 van 30. */
const drie = metNiveaus(naaidoos, "0.0", () => [{ hoogte: vast(48), dek: { soort: "vast" } }, { hoogte: vast(30), drager: "kort" }, { drager: "kort" }]);

// =====================================================================================================================
// MD7, MD9: gegevens en pasToe
// =====================================================================================================================

describe("MD7: Niveau.dek (optioneel); een bestand van 0.8.5 opent zonder verschil", () => {
  // H27, MD7 (bouwplan 0.8.6, hoofdstuk 5): `Niveau` krijgt de optionele velden `module`, `dek` en `deur` (G2).
  it("MD7, MD16: pasToe { soort: 'dek', dek: { soort: 'vast' } } op cel '0.0.0' maakt de tussenbodem; het origineel blijft gelijk", () => {
    const voor = structuredClone(naaidoos);
    const uit = alsOntwerp(pasToe(naaidoos, gereedschap({ soort: "dek", dek: { soort: "vast" } }), "0.0.0"));
    expect(uit.modulair).toEqual(tussen.modulair);
    expect(naaidoos).toEqual(voor);
  });
  it("MD7, MD16: hetzelfde gereedschap op de cel van het bovenste niveau ('0.1.0') maakt een dichte bovenkant", () => {
    expect(alsOntwerp(pasToe(naaidoos, gereedschap({ soort: "dek", dek: { soort: "vast" } }), "0.1.0")).modulair).toEqual(dicht.modulair);
  });
  it("MD7, MD16: { soort: 'dek', dek: null } haalt het dek weg: weer de Naaidoos", () => {
    expect(alsOntwerp(pasToe(tussen, gereedschap({ soort: "dek", dek: null }), "0.0.0")).modulair).toEqual(naaidoos.modulair);
  });
});

describe("MD9: Dek = { soort, drager?, dragerSoort?, kant?, greep?, speling? }", () => {
  // H27, MD9: `drager` en `dragerSoort` (MD17) gelden voor het bovenste niveau (deksteunen); bij een tussenbodem is de
  // drager die van het niveau erboven.
  it("MD9: deksteunen met de zijden 'lang': 2 steunen tegen de linker- en rechterwand van vak 2 (149,5 × 96,5)", () => {
    const o = metNiveaus(naaidoos, "0.1", ([n1]) => [{ ...n1!, dek: { soort: "vast", drager: "lang" } }]);
    expect(steunenIn(berekenTemplate(o), 2).map(([z, l, h]) => [z, l, h]).sort()).toEqual([["links", 149.5, 96.5], ["rechts", 149.5, 96.5]]);
  });
  it("MD9, G11: de standaard uitgeschreven (drager kort, dragerSoort steun) geeft dezelfde uitvoer als zonder", () => {
    const uitgeschreven = metNiveaus(naaidoos, "0.1", ([n1]) => [{ ...n1!, dek: { soort: "vast", drager: "kort", dragerSoort: "steun" } }]);
    const a = berekenTemplate(uitgeschreven);
    expect(a.karton).toEqual(rDicht().karton);
    expect(a.blokken).toEqual(rDicht().blokken);
  });
});

// =====================================================================================================================
// DK1–DK10
// =====================================================================================================================

describe("DK1: een dek is een plaat van grijsbord, dikte t, op een cel", () => {
  // H27, DK1: Naaidoos, vak 1, tussen niveau 1 en 2: tussenbodem 117 × 148, dikte 2 (DK6).
  it("DK1: de tussenbodem is één plaat 117 × 148 in de stuklijst en één blok van 117 × 2 × 148", () => {
    expect(rTussen().karton.filter((d) => d.lengte === 117 && d.breedte === 148).map((d) => d.aantal)).toEqual([1]);
    expect(plaatBlokken(rTussen(), 117, 2, 148)).toHaveLength(1);
    expect(plaatBlokken(rNaai(), 117, 2, 148)).toHaveLength(0);
  });
  it("DK1, DK9: het dek is een eigen onderdeel van de soort plaat", () => {
    expect(onderdeelVan(rTussen(), dekBlok(rTussen(), 117, 148).id).soort).toBe("plaat");
  });
});

describe("DK2: een dek rust op een drager; tussenbodem: de drager van het niveau erboven; bovenste niveau: deksteunen", () => {
  // H27, DK2: Naaidoos, vak 2 met een dichte bovenkant: 2 deksteunen van 118,5 × 96,5 tegen de achterwand en de voorwand.
  it("DK2: dichte bovenkant op vak 2: 2 deksteunen van 118,5 × 96,5, achter en voor (standaard steun, kort)", () => {
    expect(steunenIn(rDicht(), 2).map(([z, l, h]) => [z, l, h])).toEqual([["achter", 118.5, 96.5], ["voor", 118.5, 96.5]]);
    expect(rDicht().karton.filter((d) => d.code.startsWith("ST")).map((d) => [d.lengte, d.breedte, d.aantal]).sort()).toEqual([[118.5, 47.5, 2], [118.5, 96.5, 2]]);
  });
  it("DK2: de tussenbodem rust op de drager van niveau 2: met de zijden 'lang' 2 steunen van 149,5 × 45 links en rechts", () => {
    const o = metNiveaus(tussen, "0.0", ([n1, n2]) => [n1!, { ...n2!, drager: "lang" }]);
    expect(steunenIn(berekenTemplate(o), 1).map(([z, l, h]) => [z, l, h]).sort()).toEqual([["links", 149.5, 45], ["rechts", 149.5, 45]]);
  });
});

describe("DK3: vloer met een tussenbodem; de steun is (t + 2p) lager", () => {
  // H27, DK3 (V36): niveau 1 van 48 met een tussenbodem: 48 − 0,2 − 2,4 = 45,4 → 45; vloer 45 + 0,2 + 2,4 = 47,6 (zonder
  // tussenbodem 47,7); de losse bak erboven: binnen 112 × 143 × 49.
  it("DK3: 2 steunen van 118,5 × 45 (achter en voor)", () => {
    expect(steunenIn(rTussen(), 1).map(([z, l, h]) => [z, l, h])).toEqual([["achter", 118.5, 45], ["voor", 118.5, 45]]);
  });
  it("DK3: de vloer van niveau 2 is de bovenkant van de beklede tussenbodem: 47,6 (zonder tussenbodem 47,7)", () => {
    expect(cel(tussen, "0.0.1").vloer).toBeCloseTo(47.6, 6);
    expect(cel(naaidoos, "0.0.1").vloer).toBeCloseTo(47.7, 6);
    // de tussenbodem (karton) ligt op de beklede steun: van 45,4 tot 47,4 boven de beklede bodem
    const tb = dekBlok(rTussen(), 117, 148);
    expect(tb.min[1] - bodem()).toBeCloseTo(45.4, 6);
    expect(tb.max[1] - bodem()).toBeCloseTo(47.4, 6);
  });
  it("DK3: de losse bak erboven is binnen 112 × 143 × 49", () => {
    const b = cel(tussen, "0.0.1").bak!;
    expect([b.maten.Li, b.maten.Wi, b.maten.Hi]).toEqual([112, 143, 49]);
  });
  it("DK3, ME1: de eigenaar van de niveaulijn verandert niet: niveau 1 blijft 48, vastgezet", () => {
    expect([cel(tussen, "0.0.0").hoogte, cel(tussen, "0.0.0").vastgezet]).toEqual([48, true]);
  });
});

describe("DK4: steunen boven een tussenbodem staan op de tussenbodem", () => {
  // H27, DK4: vak 1 met 3 niveaus: niveau 1 van 48 met een tussenbodem, niveau 2 van 30: steun van niveau 3: 30 − 0,2 =
  // 29,8 → 29,5, op de tussenbodem; vloer van niveau 3 = 47,6 + 29,5 + 0,2 = 77,3.
  const r = eens(() => berekenTemplate(drie));
  it("DK4: de steun van niveau 3 is 29,5 hoog (alleen niveau 2 eronder telt); de steun van niveau 2 is 45", () => {
    const st = steunenIn(r(), 1);
    expect(st.filter(([, , , n]) => n === 2).map(([z, l, h]) => [z, l, h])).toEqual([["achter", 118.5, 29.5], ["voor", 118.5, 29.5]]);
    expect(st.filter(([, , , n]) => n === 1).map(([z, l, h]) => [z, l, h])).toEqual([["achter", 118.5, 45], ["voor", 118.5, 45]]);
  });
  it("DK4: de steunen van niveau 3 staan op de tussenbodem (onderkant 47,6 boven de beklede bodem); vloeren 0 / 47,6 / 77,3", () => {
    const plaatsen = r().modulair!.steunen.flatMap((s) => s.exemplaren[0]!).filter((x) => x.niveau === 2);
    expect(plaatsen).toHaveLength(2);
    for (const x of plaatsen) expect(blokVan(r(), x.blok).min[1] - bodem()).toBeCloseTo(47.6, 6);
    expect(["0.0.0", "0.0.1", "0.0.2"].map((p) => r1(cel(drie, p).vloer))).toEqual([0, 47.6, 77.3]);
  });
  it("DK4: de steunen op de tussenbodem staan niet in de cel eronder: cellen 144,8 / 144,8 / 149,6 breed (zonder tussenbodem 140 / 144,8 / 149,6, MR12)", () => {
    expect(["0.0.0", "0.0.1", "0.0.2"].map((p) => r1(cel(drie, p).netto.breedte))).toEqual([144.8, 144.8, 149.6]);
  });
  // DK4, DK10 (stap G: gevonden door de rooktest MT19): een steun op de tussenbodem kan pas geplaatst worden als die
  // tussenbodem ligt; daarom is hij een eigen onderdeel, met een eigen stap "steunen plaatsen" ná "dek plaatsen"
  it("DK4, DK10: de steunen op de tussenbodem zijn een eigen onderdeel: steunen.bak.1.1 (op de tussenbodem boven niveau 1)", () => {
    const groepen = r().modulair!.steunen.filter((s) => s.vak === 1 && !s.richel);
    expect(groepen.map((s) => [s.id, s.op, s.exemplaren[0]!.map((x) => x.niveau)])).toEqual([
      ["steunen.bak.1", undefined, [1, 1]],
      ["steunen.bak.1.1", 1, [2, 2]],
    ]);
    expect(nlTekst("onderdeel.steunen.bak.#.#")).toContain("op de tussenbodem");
    expect(heeft("onderdeel.steunen.losseBak#.#.#") && heeft("onderdeel.richels.bak.#.#")).toBe(true);
  });
  it("DK10: volgorde: steunen plaatsen → tussenbodem plaatsen → de steunen op de tussenbodem plaatsen", () => {
    const ids = handleidingStappen(drie, r()).map((s) => s.id);
    const i = (id: string) => ids.indexOf(id);
    expect(i("samen.steunenPlaatsen.bak.1")).toBeGreaterThan(-1);
    expect(i("samen.steunenPlaatsen.bak.1")).toBeLessThan(i("samen.dekPlaatsen.tussenbodem.bak.1.1"));
    expect(i("samen.dekPlaatsen.tussenbodem.bak.1.1")).toBeLessThan(i("samen.steunenPlaatsen.bak.1.1"));
  });
  it("DK10, HM2, N45: de recepten vinden voor elk deel een vrije baan (eerder: 'TB1 raakt ST1a', geen PDF)", () => {
    expect(maakBeeldmodel(drie, r(), { camera: false }).fouten).toEqual([]);
  });
});

describe("DK5, MS6: hoogte op het bovenste niveau: de bovenkant van het beklede dek ligt 0,5 onder de wandrand", () => {
  // H27, DK5: Naaidoos, vak 2 (cel 99,8 hoog): 99,8 − 0,5 − 2,4 − 0,2 = 96,7 → 96,5; het dek ligt van 96,7 tot 99,1, 0,7
  // onder de wandrand. MS6 (V14): 0,5.
  it("DK5: deksteun 96,5 (karton)", () => {
    expect(steunenIn(rDicht(), 2).map(([, , h]) => h)).toEqual([96.5, 96.5]);
  });
  it("DK5: het dek (karton) ligt van 96,9 tot 98,9; bekleed van 96,7 tot 99,1: 0,7 onder de wandrand (99,8)", () => {
    const d = dekBlok(rDicht(), 117, 148);
    expect(d.min[1] - bodem()).toBeCloseTo(96.9, 6);
    expect(d.max[1] - bodem()).toBeCloseTo(98.9, 6);
    expect(99.8 - (d.max[1] - bodem() + 0.2)).toBeCloseTo(0.7, 6);
  });
});

describe("MS6: bovenkant van een dek onder de bovenrand van de wand: 0,5", () => {
  // H27, MS6 (V14): Naaidoos, Hr = 99,8: de bovenkant van het dek ligt ten hoogste op 99,3; na het afronden op 99,1.
  it("MS6: de bovenkant van het beklede dek ligt op 99,1 (≤ 99,8 − 0,5)", () => {
    expect(dekBlok(rDicht(), 117, 148).max[1] - bodem() + 0.2).toBeCloseTo(99.1, 6);
  });
});

describe("DK6, MS7: maat van een vast dek: de netto maat van het vak min 0,5 per zijde, karton naar beneden op 0,5", () => {
  // H27, DK6: Naaidoos, vak 118,6 × 149,6: vast dek 117 × 148 (speling 0,6). MS7 (V15): 0,5.
  it("DK6: dichte bovenkant van vak 2: 117 × 148 (karton)", () => {
    expect(rDicht().karton.filter((d) => d.lengte === 117 && d.breedte === 148).map((d) => d.aantal)).toEqual([1]);
    expect(plaatBlokken(rDicht(), 117, 2, 148)).toHaveLength(1);
  });
  it("DK6: het dek ligt midden in het vak: (149,6 − 148,4) / 2 = 0,6 speling aan de achterwand, plus 0,2 papier tot het karton", () => {
    const d = dekBlok(rDicht(), 117, 148);
    // de deksteun achter staat tegen de beklede achterwand: zijn achterkant is de achtergrens van het vak
    const achter = rDicht().modulair!.steunen.filter((s) => s.vak === 2).flatMap((s) => s.exemplaren[0]!).find((x) => x.zijde === "achter");
    expect(achter, "de deksteun achter in vak 2").toBeDefined();
    // (het karton van de steun ligt p = 0,2 binnen zijn papier: de beklede achterwand ligt op zijn min − 0,2)
    expect(d.min[2] - (blokVan(rDicht(), achter!.blok).min[2] - 0.2)).toBeCloseTo(0.8, 6);
  });
});

describe("MS7: vast dek, per zijde 0,5", () => {
  // H27, MS7 (V15): vak 118,6 → vast dek bekleed ten hoogste 117,6; karton 117 (bekleed 117,4; speling 0,6).
  it("MS7: tussenbodem en dichte bovenkant zijn allebei 117 × 148", () => {
    expect(plaatBlokken(rTussen(), 117, 2, 148)).toHaveLength(1);
    expect(plaatBlokken(rDicht(), 117, 2, 148)).toHaveLength(1);
  });
});

describe("DK7: bereikbaar: een cel onder een vast dek zonder lade en zonder deurtje geeft een melding; de app weigert niet", () => {
  // H27, DK7: Naaidoos, vak 2 met een dichte bovenkant: de melding voor de cel onder het dek; met een deurtje of een klep:
  // geen melding. De app weigert niet (AR10).
  it("DK7: dichte bovenkant op vak 2: één melding 'niet-bereikbaar'; de tekst 'Deze cel is niet bereikbaar' en een remedie in beide talen", () => {
    expect(rDicht().meldingen.map((m) => m.code)).toEqual(["niet-bereikbaar"]);
    expect(heeft("melding.niet-bereikbaar")).toBe(true);
    expect(nlTekst("melding.niet-bereikbaar")).toContain("Deze cel is niet bereikbaar");
    expect(heeft("melding.niet-bereikbaar.remedie")).toBe(true);
    const remedie = nlTekst("melding.niet-bereikbaar.remedie");
    for (const w of ["lade", "deurtje", "dekseltje", "klep"]) expect(remedie, w).toContain(w);
  });
  it("DK7: de tussenbodem in vak 1 maakt de cel eronder (vak 1, niveau 1) ook onbereikbaar: één melding", () => {
    expect(rTussen().meldingen.map((m) => m.code)).toEqual(["niet-bereikbaar"]);
  });
  it("DK7, AR10: het gereedschap Dek weigert niet: de dichte bovenkant komt er wel", () => {
    const uit = pasToe(naaidoos, gereedschap({ soort: "dek", dek: { soort: "vast" } }), "0.1.0");
    expect(isWeigering(uit)).toBe(false);
    expect((uit as Ontwerp | undefined)?.modulair).toEqual(dicht.modulair);
  });
  it("DK7: zonder vast dek (de Naaidoos) geen melding", () => {
    expect(rNaai().meldingen).toEqual([]);
  });
});

describe("DK8: een module onder een dek blijft onder de drager van het dek", () => {
  // H27, DK8: Naaidoos, vak 2 (deksteun 96,5; de onderkant van een richel op 84,5): met steunen: losse bak binnen
  // 112 × 138 × 93,5; met richels: losse bak binnen 112 × 138 × 81 (besluit V38: tussen de richels). Het document rekent met een dekseltje; de deksteun
  // en dus de getallen zijn voor elk dek op het bovenste niveau gelijk (DK5). Hier: de dichte bovenkant (stap D3).
  it("DK8: met deksteunen (steun): de bak staat tussen de deksteunen: binnen 112 × 138 × 93,5", () => {
    const b = cel(dichtBak, "0.1.0").bak!;
    expect([b.maten.Li, b.maten.Wi, b.maten.Hi]).toEqual([112, 138, 93.5]);
  });
  it("DK8, V38: met richels onder het dek: de bak staat tussen de richels en blijft eronder: binnen 112 × 138 × 81", () => {
    const b = cel(dichtBakRichel, "0.1.0").bak!;
    expect([b.maten.Li, b.maten.Wi, b.maten.Hi]).toEqual([112, 138, 81]);
  });
});

describe("DK9: elk dek is aan beide zijden bekleed (vrij-plaat, BK3); een vast dek is bekleed vóór het op de steunen komt", () => {
  // H27, DK9: dikte van een bekleed dek: 2 + 2 × 0,2 = 2,4. BK3: vrij-plaat = één zijde per vlak.
  it("DK9: de tussenbodem heeft 2 bekledingsvlakken van het type vrij-plaat (boven en onder)", () => {
    const id = dekBlok(rTussen(), 117, 148).id;
    const vlakken = rTussen().bekleding.filter((v) => v.blokken.some((z) => z.id === id));
    expect(vlakken.map((v) => v.type)).toEqual(["vrij-plaat", "vrij-plaat"]);
  });
  it("DK9: de stap 'dek bekleden' komt vóór de stap waarin het dek op de steunen komt", () => {
    const dek = onderdeelVan(rTussen(), dekBlok(rTussen(), 117, 148).id).id;
    const stappen = stappenVan(tussen, rTussen());
    const bekleed = stappen.findIndex((s) => s.onderdeel === dek && s.soort === "bekleed");
    const plaatsen = stappen.findIndex((s) => s.samenvoeging === dekSamen(rTussen(), dek).id);
    expect(bekleed, "een bekleedstap van het dek").toBeGreaterThan(-1);
    expect(bekleed).toBeLessThan(plaatsen);
  });
});

describe("DK10: volgorde: steunen plaatsen → wat in de cel hoort → dek plaatsen → de modules erboven; lijm; recept 'plaat op de steunen'", () => {
  // H27, DK10: Naaidoos met een tussenbodem in vak 1: 2 steunen van 118,5 × 45 → tussenbodem 117 × 148 → bak passen.
  it("DK10: 'dek plaatsen' is lijm, met de bak als gastheer; tussen 'steunen plaatsen' en 'bak passen'", () => {
    const dek = onderdeelVan(rTussen(), dekBlok(rTussen(), 117, 148).id).id;
    const s = dekSamen(rTussen(), dek);
    expect(s.verbinding).toBe("lijm");
    expect(s.delen).toEqual(["bak", dek]);
    const ids = stappenVan(tussen, rTussen()).map((x) => x.id.split(":")[0]);
    const i = (id: string) => ids.indexOf(id);
    expect(i("samen.steunenPlaatsen.bak.1")).toBeGreaterThan(-1);
    expect(i(`samen.${s.id}`)).toBeGreaterThan(i("samen.steunenPlaatsen.bak.1"));
    expect(i(`samen.${s.id}`)).toBeLessThan(i("samen.bakPassen.losseBak"));
  });
  it("DK10: een bak in de cel onder de tussenbodem gaat erin vóór de tussenbodem; de bak erboven erna", () => {
    const o = metNiveaus(tussen, "0.0", ([n1, n2]) => [{ ...n1!, module: LOSSE_BAK }, n2!]);
    const r = berekenTemplate(o);
    const dek = onderdeelVan(r, dekBlok(r, 117, 148).id).id;
    const ids = stappenVan(o, r).map((x) => x.id.split(":")[0]);
    const bakIn = (pad: string) => r.modulair!.bakken.find((b) => b.exemplaren.some((e) => e.pad === pad))!.id;
    const onder = ids.indexOf(`samen.bakPassen.${bakIn("0.0.0")}`);
    const plaats = ids.indexOf(`samen.${dekSamen(r, dek).id}`);
    const boven = ids.indexOf(`samen.bakPassen.${bakIn("0.0.1")}`);
    expect([onder > -1, plaats > -1, boven > -1]).toEqual([true, true, true]);
    expect(onder).toBeLessThan(plaats);
    expect(plaats).toBeLessThan(boven);
  });
  it("DK10: recept 'plaat op de steunen': eerst lijm op de steunen, dan de plaat van boven met richtlijnen", () => {
    const dek = onderdeelVan(rTussen(), dekBlok(rTussen(), 117, 148).id).id;
    const beelden = beeldenVan(tussen, rTussen(), `samen.${dekSamen(rTussen(), dek).id}`);
    expect(beelden[0]!.soort).toBe("lijmen");
    expect(beelden[0]!.lijm, "lijm op de steunen").not.toEqual([]);
    const op = beelden.filter((b) => b.zin.sleutel === "beeld.plaatOpSteunen");
    expect(op).toHaveLength(1);
    expect(op[0]!.soort).toBe("plaatsen");
    expect(op[0]!.richtlijnen, "richtlijnen").not.toEqual([]);
    expect(heeft("beeld.plaatOpSteunen")).toBe(true);
  });
});

describe("MR30 (dek): de gum haalt weg: module → deurtje → dek → niveau", () => {
  // H27, MR30: de gum haalt weg in deze volgorde: module (bak of lade) → deurtje → dek → niveau.
  it("MR30: de gum op vak 2 met een dichte bovenkant (zonder module) haalt het dek weg; gumDoel noemt 'dek'", () => {
    expect(gumDoel(dicht, "0.1.0") as string | null).toBe("dek");
    expect(alsOntwerp(pasToe(dicht, { soort: "gum" }, "0.1.0")).modulair).toEqual(naaidoos.modulair);
  });
  it("MR30: de gum op de cel onder de tussenbodem (zonder module) haalt de tussenbodem weg, niet het niveau", () => {
    expect(gumDoel(tussen, "0.0.0") as string | null).toBe("dek");
    expect(alsOntwerp(pasToe(tussen, { soort: "gum" }, "0.0.0")).modulair).toEqual(naaidoos.modulair);
  });
  it("MR30: met een bak onder de dichte bovenkant haalt de gum eerst de bak weg; het dek blijft", () => {
    const o = alsOntwerp(pasToe(dichtBak, { soort: "gum" }, "0.1.0"));
    expect(o.modulair).toEqual(dicht.modulair);
  });
});

// =====================================================================================================================
// MT10 / G11 en MT16
// =====================================================================================================================

describe("MT10 / G11: een ontwerp zonder dek geeft de uitvoer van 0.8.5", () => {
  // Bouwplan 0.8.6, MT10, G11. De lijsten van 0.8.5 (tests/h27-modules.test.ts, MR21 en MR23).
  it("MT10: de Naaidoos zonder dek: geen plaat van 117 × 148, dezelfde onderdelen en stappen als in 0.8.5", () => {
    expect(plaatBlokken(rNaai(), 117, 2, 148)).toEqual([]);
    expect(onderdelenVan(rNaai()).onderdelen.map((x) => `${x.id}:${x.soort}`)).toEqual(["bak:bak", "schotten.bak:schotten", "steunen.bak.1:steun", "losseBak:bak", "kast:kast"]);
    expect(stappenVan(naaidoos, rNaai()).map((x) => x.id.split(":")[0])).toEqual([
      "karton", "bak.skelet", "bak.buiten", "bak.binnen", "schotten.bak.buiten", "samen.schottenPlaatsen.bak", "steunen.bak.1.buiten", "samen.steunenPlaatsen.bak.1",
      "losseBak.skelet", "losseBak.buiten", "losseBak.lussen", "losseBak.binnen", "kast.buiten", "kast.binnenScharnier", "kast.binnen", "samen.bakOpKast", "samen.bakPassen.losseBak", "klaar",
    ]);
  });
});

describe("MT16: elk nieuw veld van het dek bewaren en openen geeft hetzelfde ontwerp (G2)", () => {
  // Bouwplan 0.8.6, MT16 en G2.
  it("MT16, MD7: een tussenbodem en een dichte bovenkant blijven bewaard", () => {
    expect(heen(tussen).modulair).toEqual(tussen.modulair);
    expect(heen(dicht).modulair).toEqual(dicht.modulair);
  });
  it("MT16, MD9: elk veld van Dek (soort, drager, dragerSoort, kant, greep, speling) blijft bewaard", () => {
    const vol = metNiveaus(naaidoos, "0.1", () => [{ dek: { soort: "klep", drager: "rondom", dragerSoort: "richel", kant: "achter", greep: "lipje", speling: vast(1.5) } }]);
    const los = metNiveaus(naaidoos, "0.1", () => [{ dek: { soort: "los", drager: "lang", dragerSoort: "steun", greep: "knop" } }]);
    expect(heen(vol).modulair).toEqual(vol.modulair);
    expect(heen(los).modulair).toEqual(los.modulair);
  });
});

// =====================================================================================================================
// Besluiten na stap D (27.19, V38–V42)
// =====================================================================================================================

describe("V38: een losse bak onder richels staat tussen de richels en kan er recht uit", () => {
  // H27, DR3, DK8, V38: de bak gaat recht omhoog uit zijn cel; de volle maat onder een richel geldt alleen voor een lade
  it("V38, DK8: de bak onder de richels van een dichte bovenkant ligt binnen de richels (geen overlap in de breedte)", () => {
    const r = berekenTemplate(dichtBakRichel);
    const ri = r.blokken.filter((b) => b.groep === "steun" && b.code.startsWith("RI"));
    expect(ri.length, "2 richels").toBe(2);
    // de bak in vak 2: de blokken van een losse bak in de lengte van de richels
    const bak = r.blokken.filter((b) => b.groep === "losseBak" && b.min[0] >= ri[0]!.min[0] - 2 && b.max[0] <= ri[0]!.max[0] + 2);
    expect(bak.length, "de bak in vak 2").toBeGreaterThan(0);
    const [zMin, zMax] = [Math.min(...bak.map((b) => b.min[2])), Math.max(...bak.map((b) => b.max[2]))];
    const voor = ri.reduce((a, b) => (a.min[2] > b.min[2] ? a : b));
    const achter = ri.reduce((a, b) => (a.min[2] < b.min[2] ? a : b));
    expect(zMin).toBeGreaterThanOrEqual(achter.max[2] - 1e-6);
    expect(zMax).toBeLessThanOrEqual(voor.min[2] + 1e-6);
  });
  it("V38, MR25: richel onder een dek: elke stap heeft een recept en de bak passeert de richels (geen HM2)", () => {
    const o = vulBekleding(dichtBakRichel);
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false });
    expect(m.fouten).toEqual([]);
  });
});

describe("V39: lussen onder een vast dek (MR20, GP1, DK7)", () => {
  // H27, GP1, MR20, V39: onder een vast dek standaard geen lussen; een lus telt mee in de controle op botsingen
  const tweeNiveaus = metNiveaus(naaidoos, "0.1", () => [{ hoogte: vast(48) }, { drager: "kort" }]);
  it("V39: het gereedschap Bak onder een vast dek geeft een bak zonder lussen", () => {
    const metDek = alsOntwerp(pasToe(tweeNiveaus, gereedschap({ soort: "dek", dek: { soort: "vast" } }), "0.1.0"));
    const uit = alsOntwerp(pasToe(metDek, gereedschap({ soort: "bak" }), "0.1.0"));
    expect(bakIn(uit.modulair!.ruimte.inhoud["0.1"]![0])!.lussen).toBe(false);
  });
  it("V39: zonder dek geeft het gereedschap Bak nog steeds lussen (MR20, G11)", () => {
    const uit = alsOntwerp(pasToe(tweeNiveaus, gereedschap({ soort: "bak" }), "0.1.0"));
    expect(bakIn(uit.modulair!.ruimte.inhoud["0.1"]![0])!.lussen).toBe(true);
  });
  it("V39: een vast dek op een cel met een bak met lussen zet de lussen uit", () => {
    const metBak = alsOntwerp(pasToe(tweeNiveaus, gereedschap({ soort: "bak" }), "0.1.0"));
    const uit = alsOntwerp(pasToe(metBak, gereedschap({ soort: "dek", dek: { soort: "vast" } }), "0.1.0"));
    expect(bakIn(uit.modulair!.ruimte.inhoud["0.1"]![0])!.lussen).toBe(false);
    // de band: alleen de lussen van de bak in vak 1 (zonder dek)
    expect(berekenTemplate(uit).band).toEqual(berekenTemplate(tweeNiveaus).band);
  });
  it("V39: lussen aanzetten onder een vast dek weigert (kader-lussen): de lussen raken het dek", () => {
    const metDek = alsOntwerp(pasToe(tweeNiveaus, gereedschap({ soort: "dek", dek: { soort: "vast" } }), "0.1.0"));
    const metBak = alsOntwerp(pasToe(metDek, gereedschap({ soort: "bak" }), "0.1.0"));
    const w = pasToe(metBak, gereedschap({ soort: "lussen", aan: true }), "0.1.0");
    expect(isWeigering(w), "een weigering").toBe(true);
    expect(nlTekst((w as Weigering).remedie)).toContain("lussen uit");
    expect(heeft("melding.kader-lussen") && heeft("melding.kader-lussen.remedie")).toBe(true);
  });
  it("V39: een bak met lussen onder een vast dek (uit een bestand) geeft de melding kader-lussen", () => {
    const o = metNiveaus(naaidoos, "0.1", () => [{ module: { ...LOSSE_BAK, lussen: true }, dek: { soort: "vast" } }]);
    expect(berekenTemplate(o).meldingen.map((m) => m.code)).toContain("kader-lussen");
  });
});

describe("V40: het papier van een dek (DK9)", () => {
  // H27, DK9, V40: de onderkant van een dek krijgt het binnenpapier; een tussenbodem ligt helemaal binnen
  const papierVan = (o: Ontwerp, vlak: string) => o.bekleding?.find((b) => b.vlakken === vlak)?.papier;
  it("V40: dichte bovenkant: de onderkant binnenpapier, de bovenkant sierpapier (sjabloon buiten/binnen)", () => {
    const o = pasSjabloonToe(dicht, "buitenBinnen", rDicht());
    const id = onderdeelVan(rDicht(), dekBlok(rDicht(), 117, 148).id).id;
    expect(papierVan(o, `${id}.onder`)).toBe(rolId(o, "binnen"));
    expect(papierVan(o, `${id}.boven`)).toBe(rolId(o, "sier1"));
  });
  it("V40: tussenbodem: beide kanten binnenpapier (zij ligt in de doos)", () => {
    const o = pasSjabloonToe(tussen, "buitenBinnen", rTussen());
    const id = onderdeelVan(rTussen(), dekBlok(rTussen(), 117, 148).id).id;
    expect(papierVan(o, `${id}.onder`)).toBe(rolId(o, "binnen"));
    expect(papierVan(o, `${id}.boven`)).toBe(rolId(o, "binnen"));
  });
});

describe("V42: de lijmzin van 'plaat op de steunen' noemt de soort drager (DK10)", () => {
  // H27, DK10, V42: steunen, richels of schotten
  const lijmZin = (o: Ontwerp, r: TemplateResultaat, dek: string) => beeldenVan(o, r, `samen.${dekSamen(r, dek).id}`)[0]!.zin.sleutel;
  it("V42: op steunen: 'beeld.dekLijm' (de steunen)", () => {
    const r = rTussen();
    expect(lijmZin(tussen, r, onderdeelVan(r, dekBlok(r, 117, 148).id).id)).toBe("beeld.dekLijm");
  });
  it("V42: op richels: 'beeld.dekLijmRichels'", () => {
    const o = vulBekleding(dichtBakRichel);
    const r = berekenTemplate(o);
    expect(lijmZin(o, r, onderdeelVan(r, dekBlok(r, 117, 148).id).id)).toBe("beeld.dekLijmRichels");
    expect(nlTekst("beeld.dekLijmRichels")).toContain("richels");
    expect(heeft("beeld.dekLijmSchotten") && nlTekst("beeld.dekLijmSchotten").includes("schotten")).toBe(true);
  });
});

describe("DK10, MT12 (stap M): de dichte bovenkant van een losse bak komt vóór 'bak passen'", () => {
  // Eerder kwam het dek van de losse bak ná "bak passen" (en zelfs ná het dek van de doos erboven): de losse bak zat
  // dan al in de doos (BC10: de doos ontbrak in het beeld). De losse bak is eerst af, dan gaat hij in zijn vak.
  it.each([
    ["Naaidoos, vak 1", naaidoos, "0.0.1/0.0.0"],
    ["Lege basisdoos met een losse bak", alsOntwerp(pasToe(voorbeeld("leeg"), gereedschap({ soort: "bak" }), "0.0.0")), "0.0.0/0.0.0"],
  ] as const)("DK10: %s, een dichte bovenkant op de cel van de losse bak: dek plaatsen, daarna bak passen", (_naam, basis, pad) => {
    const o = alsOntwerp(pasToe(basis, gereedschap({ soort: "dek", dek: { soort: "vast" } }), pad));
    const ids = stappenVan(o).map((s) => s.id);
    const dek = ids.findIndex((id) => id.startsWith("samen.dekPlaatsen.dek.losseBak"));
    const passen = ids.findIndex((id) => id.startsWith("samen.bakPassen.losseBak"));
    expect(dek).toBeGreaterThan(-1);
    expect(passen).toBeGreaterThan(-1);
    expect(dek).toBeLessThan(passen);
  });
});

describe("MH4, BC12 (stap M, MT12): de namen van een dek of tussenbodem in een schuifbak", () => {
  it("de kop noemt geen interne naam: 'onderdeel.dek.schuifbak.#' en de tussenbodem bestaan, in beide talen", () => {
    for (const s of ["onderdeel.dek.schuifbak.#", "onderdeel.dek.schuifbak#.#", "onderdeel.tussenbodem.schuifbak.#.#", "onderdeel.tussenbodem.schuifbak#.#.#"]) expect(heeft(s), s).toBe(true);
  });
});

describe("V120 (stap M, MT12, voorstel): een dekseltje of klep op een losse bak onder een vast dek kan niet open", () => {
  // Eerder: INV5 "DS1a raakt DK1 na 2,86 mm". Zoals de lussen onder een vast dek (V39): het gereedschap weigert.
  const isW = (x: Ontwerp | Weigering, code: string) => isWeigering(x) && x.reden === `weiger.${code}.reden` && heeft(x.reden) && heeft(x.remedie);
  const leegBak = (schuif: boolean) => alsOntwerp(pasToe(voorbeeld("leeg"), gereedschap({ soort: "bak", schuif }), "0.0.0"));
  it.each([false, true])("V120: eerst het vaste dek, dan het dekseltje op de bak (schuifbak: %s)", (schuif) => {
    const o = alsOntwerp(pasToe(leegBak(schuif), gereedschap({ soort: "dek", dek: { soort: "vast" } }), "0.0.0"));
    expect(isW(pasToe(o, gereedschap({ soort: "dek", dek: { soort: "los" } }), "0.0.0/0.0.0"), "dekOnderDek")).toBe(true);
    expect(isW(pasToe(o, gereedschap({ soort: "dek", dek: { soort: "klep" } }), "0.0.0/0.0.0"), "dekOnderDek")).toBe(true);
  });
  it("V120: eerst het dekseltje, dan het vaste dek erboven", () => {
    const o = alsOntwerp(pasToe(leegBak(false), gereedschap({ soort: "dek", dek: { soort: "los" } }), "0.0.0/0.0.0"));
    expect(isW(pasToe(o, gereedschap({ soort: "dek", dek: { soort: "vast" } }), "0.0.0"), "dekOnderDek")).toBe(true);
  });
  it("V120: een vaste bovenkant op de bak zelf onder het vaste dek mag (er gaat niets open)", () => {
    const o = alsOntwerp(pasToe(leegBak(false), gereedschap({ soort: "dek", dek: { soort: "vast" } }), "0.0.0"));
    expect(isWeigering(pasToe(o, gereedschap({ soort: "dek", dek: { soort: "vast" } }), "0.0.0/0.0.0"))).toBe(false);
  });
});
