// Bouwplan 0.8.6, stap F (rode tests, AG4 en AG8): de grepen van het dekseltje en de klep (H27, 27.18: GP1, GP2, GP4,
// GP5; MD12, MD16) en de knop van een lade (GP4, V59). De getallen zijn de voorbeelden van het regeldocument (27.18,
// 27.20): de Theedoos (bak met deksel 240 × 90 × 70; 3 vakken, elk met een dekseltje met lipje 15 × 60), de Doos met
// luikjes (hier alleen vak 1, met een klep) en de Sieradendoos (een lade voor). Deze tests lezen alleen de publieke
// uitvoer van de kern (berekenTemplate, onderdelenVan, handleidingStappen, pasToe). Spoor B schrijft (op een andere
// branch) tests/h27-greep.test.ts voor de losse bak en de halve maan; dit bestand heeft alleen de grepen van stap F.
// MT20: elke regel heeft hier een eigen describe met haar code.
//
// Het voorbeeld "theedoos" (MU26) en het veld `knop` van een dek (GP4, MD12) kent het type nog niet: deze test zet ze
// met een cast, zodat `npm run check` bruikbaar blijft. Elk ontwerp wordt pas gemaakt bij het eerste gebruik (`eens`).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import type { Niveau } from "../src/boxbuilder/kern/modulair/boom";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld, type VoorbeeldNaam } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

// ---------------------------------------------------------------------------------------------------------------------
// Hulp (zoals tests/h27-lade.test.ts)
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
/** Extra velden op het dek van niveau 1 in elk van deze vakken (bijv. de greep knop). */
const metDekVeld = (o: Ontwerp, vakken: string[], extra: Los): Ontwerp =>
  vakken.reduce((x, vak) => metNiveaus(x, vak, ([n1, ...rest]) => [{ ...n1!, dek: { ...(n1!.dek as Los), ...extra } }, ...rest]), o);
/** Een gereedschap van 0.8.6 (MD16): het type kent het misschien nog niet. */
const gereedschap = (x: Los) => x as unknown as Gereedschap;
const GREEP = gereedschap({ soort: "greep" });
const greep = (naam: string) => gereedschap({ soort: "greep", greep: naam });
const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const alsOntwerp = (x: Ontwerp | Weigering): Ontwerp => {
  if (isWeigering(x)) throw new Error(`geweigerd: ${x.reden}`);
  return x;
};
const heeft = (s: string) => Object.hasOwn(nl, s) && Object.hasOwn(en, s);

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

const niveausIn = (o: Ontwerp, vak = "0.0") => (o.modulair!.ruimte.inhoud[vak] ?? [{}]) as unknown as Los[];
const dekIn = (o: Ontwerp, vak: string, niveau: number) => niveausIn(o, vak)[niveau]?.dek as Los | undefined;
/** De greep van het dek in vak `vak`, niveau 1; standaard lipje (K8: het veld ontbreekt). */
const dekGreep = (o: Ontwerp, vak = "0.0") => (dekIn(o, vak, 0)?.greep as string | undefined) ?? "lipje";

/** De band (lipje, lusje …) met deze code: [lengte, breedte, aantal]. */
const bandMet = (r: TemplateResultaat, code: string) => (r.band ?? []).filter((b) => b.code === code).map((b) => [b.lengte, b.breedte, b.aantal]);
/** De knoppen in de hulpmiddelen: [lengte (doorsnee), breedte (hoogte), aantal]. */
const knoppen = (r: TemplateResultaat) => (r.hulpmiddelen ?? []).filter((h) => h.code === "knop").map((h) => [h.lengte, h.breedte, h.aantal]);

const indeling = (o: Ontwerp, v: Vakindeling) => alsOntwerp(pasToe(o, { soort: "indeling", vakindeling: v }, ""));
/** De bak 240 × 90 × 70 van de Theedoos en de Doos met luikjes (V34), zonder deksel, met 3 vakken naast elkaar. */
function bak240(): Ontwerp {
  const o = voorbeeld("leeg");
  return indeling({ ...o, parameters: { ...o.parameters, Li: vast(240), Wi: vast(90), Hi: vast(70) } }, gelijkeIndeling("lengte", [3]));
}
const VAKKEN = ["0.0", "0.1", "0.2"];

// ---------------------------------------------------------------------------------------------------------------------
// De ontwerpen (elk één keer)
// ---------------------------------------------------------------------------------------------------------------------

/** MU26, V34: de Theedoos (bestaat nog niet in 0.8.5: daarom de cast). */
const thee = eens(() => voorbeeld("theedoos" as VoorbeeldNaam));
const rThee = eens(() => berekenTemplate(thee()));
/** De Theedoos met een knop (10 × 10, standaard) op elk dekseltje. */
const theeKnop = eens(() => metDekVeld(thee(), VAKKEN, { greep: "knop" }));
const rTheeKnop = eens(() => berekenTemplate(theeKnop()));
/** De Doos met luikjes, alleen vak 1 met een klep (scharnier achter). */
const luik = eens(() => metNiveaus(bak240(), "0.0", () => [{ dek: { soort: "klep" } }]));
const rLuik = eens(() => berekenTemplate(luik()));
/** De Sieradendoos (stap E): een lade voor met het lusje. */
const sier = eens(() => voorbeeld("sieradendoos" as VoorbeeldNaam));

// =====================================================================================================================
// GP1: gesloten lijst per module
// =====================================================================================================================

describe("GP1: klep en dekseltje: lipje · knop (gesloten lijst); standaard lipje (K8)", () => {
  // H27, GP1 (MD12): klep, dekseltje, deurtje: lipje · knop. Standaard (K8): lipje. Voorbeeld: Theedoos, dekseltje:
  // lipje 15 × 60.
  it("GP1, K8: een nieuw dekseltje en een nieuwe klep hebben het lipje (veld weg of 'lipje'); het lipje staat in de stuklijst", () => {
    const los = alsOntwerp(pasToe(bak240(), gereedschap({ soort: "dek", dek: { soort: "los" } }), "0.0.0"));
    const klep = alsOntwerp(pasToe(bak240(), gereedschap({ soort: "dek", dek: { soort: "klep" } }), "0.0.0"));
    expect(dekIn(los, "0.0", 0)).toMatchObject({ soort: "los" });
    expect(dekIn(klep, "0.0", 0)).toMatchObject({ soort: "klep" });
    expect([dekGreep(los), dekGreep(klep)]).toEqual(["lipje", "lipje"]);
    expect([bandMet(berekenTemplate(los), "lipje"), bandMet(berekenTemplate(klep), "lipje")]).toEqual([[[60, 15, 1]], [[60, 15, 1]]]);
  });
  it("GP1, MD16: dekseltje (Theedoos, '0.0.0'): 'knop' en 'lipje' zetten de greep; 'halveMaan', 'lusje' en 'lussen' weigeren ('greep')", () => {
    const knop = alsOntwerp(pasToe(thee(), greep("knop"), "0.0.0"));
    expect(dekGreep(knop)).toBe("knop");
    expect(dekGreep(alsOntwerp(pasToe(knop, greep("lipje"), "0.0.0")))).toBe("lipje");
    // de andere vakken blijven gelijk
    expect([dekGreep(knop, "0.1"), dekGreep(knop, "0.2")]).toEqual(["lipje", "lipje"]);
    for (const naam of ["halveMaan", "lusje", "lussen"]) weigert(thee(), greep(naam), "0.0.0", "greep");
  });
  it("GP1, MD16: klep (Doos met luikjes, '0.0.0'): 'knop' en 'lipje' zetten de greep; 'halveMaan' en 'duim' weigeren ('greep')", () => {
    const knop = alsOntwerp(pasToe(luik(), greep("knop"), "0.0.0"));
    expect(dekGreep(knop)).toBe("knop");
    expect(dekIn(knop, "0.0", 0)).toMatchObject({ soort: "klep" });
    expect(dekGreep(alsOntwerp(pasToe(knop, greep("lipje"), "0.0.0")))).toBe("lipje");
    for (const naam of ["halveMaan", "duim"]) weigert(luik(), greep(naam), "0.0.0", "greep");
  });
});

// =====================================================================================================================
// GP2: het lipje
// =====================================================================================================================

describe("GP2: lipje: een strook linnen, dubbel gevouwen, 15 breed, lengte 60; het lipje staat in de stuklijst", () => {
  // H27, GP2 (V24): lipje 15 × 60, gevouwen 15 × 30, steekt 15 uit. 27.20: Theedoos lipje 15 × 60 (3×).
  it("GP2: Theedoos: één regel band 'lipje' 60 × 15, aantal 3", () => {
    expect(bandMet(rThee(), "lipje")).toEqual([[60, 15, 3]]);
  });
  it("GP2: Doos met luikjes (klep in vak 1): één lipje 60 × 15", () => {
    expect(bandMet(rLuik(), "lipje")).toEqual([[60, 15, 1]]);
  });
  it("GP2: Theedoos met een knop in vak 1: 2 lipjes en 1 knop", () => {
    const r = berekenTemplate(metDekVeld(thee(), ["0.0"], { greep: "knop" }));
    expect(bandMet(r, "lipje")).toEqual([[60, 15, 2]]);
    expect(knoppen(r)).toEqual([[10, 10, 1]]);
  });
  it("GP2: Doos met luikjes: het lipje ligt midden op de vrije rand (voor) van de klep: 37,75 van de linkerrand, 15 breed", () => {
    const r = rLuik();
    const lipje = r.blokken.filter((b) => b.groep === "lipje");
    expect(lipje.length).toBeGreaterThan(0);
    const klep = r.blokken.find((b) => b.id === lipje[0]!.volgt)!;
    expect(klep.max[0] - klep.min[0]).toBeCloseTo(75.5, 6);
    for (const b of lipje) {
      expect((b.min[0] + b.max[0]) / 2 - klep.min[0]).toBeCloseTo(37.75, 6);
      expect(b.max[0] - b.min[0]).toBeCloseTo(15, 6);
      // aan de vrije rand: de voorkant van de klep (tegenover het scharnier achter)
      expect(b.max[2]).toBeGreaterThan(klep.max[2] - 15 - 1e-6);
    }
  });
  it("GP2: de stuklijst noemt het lipje: 'band.lipje' in nl.json en en.json", () => {
    expect(heeft("band.lipje")).toBe(true);
  });
  it("GP2: het dekseltje met het lipje heeft een lipjesstap ('hkop.lipje') in de handleiding", () => {
    const stappen = handleidingStappen(thee(), rThee()).filter((s) => s.kop.sleutel === "hkop.lipje");
    expect(stappen).toHaveLength(1);
    // de 3 gelijke dekseltjes doen hun stappen samen (× 3)
    expect(onderdelenVan(rThee()).onderdelen.find((o) => o.id === stappen[0]!.onderdeel)?.herhaling).toBe(3);
  });
});

// =====================================================================================================================
// GP4: de knop
// =====================================================================================================================

describe("GP4: knop: een onderdeel dat de gebruiker koopt; doorsnee × hoogte (standaard 10 × 10); in de stuklijst onder Hulpmiddelen", () => {
  // H27, GP4 (V26): knop 10 × 10 (doorsnee × hoogte). Recept: één beeld, "prik een gat en zet de knop vast".
  it("GP4: Theedoos met een knop op elk dekseltje: hulpmiddel 'knop' 10 × 10, aantal 3; geen lipje in de band", () => {
    expect(knoppen(rTheeKnop())).toEqual([[10, 10, 3]]);
    expect(bandMet(rTheeKnop(), "lipje")).toEqual([]);
  });
  it("GP4, MD12: de knopmaat is een Parameter: doorsnee 12, hoogte 8 geeft hulpmiddel 12 × 8 (lengte = doorsnee, breedte = hoogte)", () => {
    const o = metDekVeld(thee(), VAKKEN, { greep: "knop", knop: { doorsnee: vast(12), hoogte: vast(8) } });
    expect(knoppen(berekenTemplate(o))).toEqual([[12, 8, 3]]);
  });
  it("GP4: de klep met een knop (Doos met luikjes): één knop 10 × 10; geen lipje", () => {
    const r = berekenTemplate(metDekVeld(luik(), ["0.0"], { greep: "knop" }));
    expect(knoppen(r)).toEqual([[10, 10, 1]]);
    expect(bandMet(r, "lipje")).toEqual([]);
  });
  it("GP4, V59: de knop van een lade (Sieradendoos, greep knop): één knop 10 × 10 in de hulpmiddelen; geen lusje in de band", () => {
    const r = berekenTemplate(alsOntwerp(pasToe(sier(), greep("knop"), "0.0.0")));
    expect(knoppen(r)).toEqual([[10, 10, 1]]);
    expect(bandMet(r, "lusje")).toEqual([]);
  });
  it("GP4, V59: de lade met een knop heeft een knopstap ('hkop.knop') en geen lusjesstap", () => {
    const o = alsOntwerp(pasToe(sier(), greep("knop"), "0.0.0"));
    const r = berekenTemplate(o);
    const lade = onderdelenVan(r).onderdelen.find((x) => x.soort === "lade");
    expect(lade, "een onderdeel van de soort lade").toBeDefined();
    const stappen = handleidingStappen(o, r).filter((s) => s.onderdeel === lade!.id);
    expect(stappen.filter((s) => s.kop.sleutel === "hkop.knop")).toHaveLength(1);
    expect(stappen.filter((s) => s.soort === "lusje")).toEqual([]);
  });
  it("GP4: de stuklijst en de handleiding noemen de knop: 'hulpmiddel.knop' en 'hkop.knop' in nl.json en en.json", () => {
    expect([heeft("hulpmiddel.knop"), heeft("hkop.knop")]).toEqual([true, true]);
  });
});

// =====================================================================================================================
// GP5: het gereedschap Greep wisselt
// =====================================================================================================================

describe("GP5: het gereedschap Greep (G) wisselt de greep van de module onder de muis, in de volgorde van GP1", () => {
  // H27, GP5: klep en dekseltje: lipje → knop → lipje (zoals de lade: lusje → halve maan → knop → lusje).
  it("GP5: dekseltje (Theedoos, '0.1.0'): 2 klikken: lipje → knop → lipje; het origineel blijft gelijk", () => {
    const voor = structuredClone(thee());
    const een = alsOntwerp(pasToe(thee(), GREEP, "0.1.0"));
    const twee = alsOntwerp(pasToe(een, GREEP, "0.1.0"));
    expect([dekGreep(thee(), "0.1"), dekGreep(een, "0.1"), dekGreep(twee, "0.1")]).toEqual(["lipje", "knop", "lipje"]);
    expect(thee()).toEqual(voor);
  });
  it("GP5: klep (Doos met luikjes, '0.0.0'): lipje → knop → lipje", () => {
    const een = alsOntwerp(pasToe(luik(), GREEP, "0.0.0"));
    const twee = alsOntwerp(pasToe(een, GREEP, "0.0.0"));
    expect([dekGreep(een), dekGreep(twee)]).toEqual(["knop", "lipje"]);
  });
  it("GP5, GP4: na de klik staat de knop in de stuklijst en het lipje niet meer (Theedoos, 3 klikken op 3 vakken)", () => {
    const o = VAKKEN.reduce((x, vak) => alsOntwerp(pasToe(x, GREEP, `${vak}.0`)), thee());
    const r = berekenTemplate(o);
    expect([knoppen(r), bandMet(r, "lipje")]).toEqual([[[10, 10, 3]], []]);
  });
});
