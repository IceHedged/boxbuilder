// Bouwplan 0.8.6, stap D1 en D2 (rode tests, AG4 en AG8): de drager van een niveau heeft een soort (steun, richel of
// vakken) en zijden (H27, 27.3: DR1–DR11; MD13, MD17; MR27). De getallen zijn de voorbeelden van het regeldocument
// (27.3, 27.20): de Naaidoos, vak 1 (118,6 × 149,6), niveau 1 van 48. Deze tests lezen alleen de publieke uitvoer van
// de kern (berekenTemplate, cellenVan, onderdelenVan, handleidingStappen, het beeldmodel, pasToe, het bestand).
// Ook: MT10 / G11 (zonder de nieuwe velden de uitvoer van 0.8.5), MT14 (weigeringen DR2 en DR6), MT16 (bestand),
// MT21 (richel) en MT22 (vakken als steun). MT20: elke regel heeft hier een eigen describe met haar code.
//
// De velden en gereedschappen van 0.8.6 zet deze test met een cast (het type kent ze misschien nog niet), zodat
// `npm run check` bruikbaar blijft. Een nieuwe functie (greepEigenaar) wordt via de module gelezen; bestaat zij niet,
// dan faalt de test met "nog niet gebouwd".
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { bewerk, gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { handleidingStappen, type HStap } from "../src/boxbuilder/kern/handleiding";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { celOp, legeRuimte, type Niveau } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import * as plaatsModule from "../src/boxbuilder/kern/modulair/plaats";
import { zetVakindeling } from "../src/boxbuilder/kern/modulair/plaats";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import type { Blok3D } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { vertaal, vul, type Sleutel } from "../src/i18n";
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
/** Een ontwerp met andere niveaus in vak `vak` ("rij.vak"). De velden van 0.8.6 gaan mee met een cast (MD13, MD17). */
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
/** De tekst van een kop of uitleg (zoals tests/h27-modules.test.ts). */
const tekst = (z: { sleutel: string; waarden?: Record<string, string | number>; sleutels?: Record<string, string> }) =>
  vul(vertaal("nl", z.sleutel as Sleutel), { ...Object.fromEntries(Object.entries(z.sleutels ?? {}).map(([k, x]) => [k, vertaal("nl", x as Sleutel)])), ...Object.fromEntries(Object.entries(z.waarden ?? {}).map(([k, w]) => [k, String(w)])) });

/**
 * MT14: het gereedschap weigert, met een reden en een remedie die in beide talen bestaan, en het ontwerp is niet
 * veranderd (MR22, AR10).
 */
function weigert(o: Ontwerp, g: Gereedschap, pad: string): Weigering {
  const voor = structuredClone(o);
  const uit = pasToe(o, g, pad);
  expect(isWeigering(uit), "het gereedschap weigert").toBe(true);
  const w = uit as Weigering;
  expect(heeft(w.reden), `de reden ${w.reden} staat in nl.json en en.json`).toBe(true);
  expect(heeft(w.remedie), `de remedie ${w.remedie} staat in nl.json en en.json`).toBe(true);
  expect(o, "het ontwerp is niet veranderd").toEqual(voor);
  return w;
}

/** DR8: de nieuwe functie `greepEigenaar` in kern/modulair/plaats.ts (zie het API-contract in het verslag). */
type GreepEigenaar = (r: Pick<TemplateResultaat, "modulair" | "blokken">, blok: string) => string | null;
const greepEigenaar: GreepEigenaar = (r, blok) => {
  const f = (plaatsModule as unknown as Record<string, unknown>).greepEigenaar;
  if (typeof f !== "function") throw new Error("nog niet gebouwd: greepEigenaar(r, blok) in src/boxbuilder/kern/modulair/plaats.ts (DR8, ME1)");
  return (f as GreepEigenaar)(r, blok);
};

const blokVan = (r: TemplateResultaat, id: string): Blok3D => {
  const b = r.blokken.find((x) => x.id === id);
  if (!b) throw new Error(`geen blok ${id}`);
  return b;
};
/** De blokken van een onderdeel (OD1), van achter naar voor en van links naar rechts. */
function blokkenVan(r: TemplateResultaat, onderdeel: string): Blok3D[] {
  const o = onderdelenVan(r).onderdelen.find((x) => x.id === onderdeel);
  if (!o) throw new Error(`geen onderdeel ${onderdeel}; wel: ${onderdelenVan(r).onderdelen.map((x) => x.id).join(", ")}`);
  return (o.exemplaren[0] ?? o.blokken).map((id) => blokVan(r, id)).sort((a, b) => a.min[2] - b.min[2] || a.min[0] - b.min[0]);
}
/** De kartonregels (lengte, breedte, aantal) van de codes van deze blokken. */
const kartonVan = (r: TemplateResultaat, blokken: Blok3D[]) => {
  const codes = new Set(blokken.map((b) => b.code));
  return r.karton.filter((d) => codes.has(d.code)).map((d) => [d.lengte, d.breedte, d.aantal]);
};
const hoogteVan = (b: Blok3D) => b.max[1] - b.min[1];
const cel = (o: Ontwerp, pad: string) => {
  const c = cellenVan(o).find((x) => x.pad === pad);
  if (!c) throw new Error(`geen cel ${pad}; wel: ${cellenVan(o).map((x) => x.pad).join(", ")}`);
  return c;
};
const stappenVan = (o: Ontwerp, r: TemplateResultaat = berekenTemplate(o)): HStap[] => handleidingStappen(o, r);
/** De beelden van één stap (H25), zonder camera. */
function beeldenVan(o: Ontwerp, r: TemplateResultaat, stap: string): Beeld[] {
  const m = maakBeeldmodel(o, r, { camera: false });
  expect(m.fouten).toEqual([]);
  const s = m.model.stappen.find((x) => x.id === stap);
  if (!s) throw new Error(`geen stap ${stap}; wel: ${m.model.stappen.map((x) => x.id).join(", ")}`);
  return s.beelden;
}

// ---------------------------------------------------------------------------------------------------------------------
// De ontwerpen (elk één keer)
// ---------------------------------------------------------------------------------------------------------------------

/** De Naaidoos van 0.8.5: vak 1, niveau 1 van 48, niveau 2 met een losse bak op steunen aan de korte zijden. */
const naaidoos = voorbeeld("naaidoos");
const rNaai = eens(() => berekenTemplate(naaidoos));
/** De beklede bodem van de doos (y): de onderkant van de steun ST1a van de Naaidoos. */
const bodem = () => blokVan(rNaai(), "ST1a").min[1];

/** DR2, MS9: de Naaidoos met richels onder niveau 2 van vak 1 (MD17: `dragerSoort: "richel"`). */
const metRichel = metNiveaus(naaidoos, "0.0", ([n1, n2]) => [n1!, { ...n2!, dragerSoort: "richel" }]);
const rRichel = eens(() => berekenTemplate(metRichel));
/** DR3: dezelfde, met een losse bak op niveau 1 (onder de richels). */
const metRichelBak = metNiveaus(metRichel, "0.0", ([n1, n2]) => [{ ...n1!, module: { soort: "bak", lussen: false, ruimte: legeRuimte() } }, n2!]);

/** DR6: de cel onder niveau 2 met 2 rijen: H12 "rij erbij" op één vak. */
const EEN: Vakindeling = legeRuimte().vakindeling;
const TWEE_RIJEN = bewerk(EEN, { soort: "rij-erbij" });
const DRIE_RIJEN = bewerk(TWEE_RIJEN, { soort: "rij-erbij" });
/** DR6, MD13: vakken als steun: de cel "0.0.0" heeft een eigen ruimte met 2 rijen; niveau 2 rust op de vakken (drager kort blijft, DR7). */
const metVakken = metNiveaus(naaidoos, "0.0", ([n1, n2]) => [{ ...n1!, ruimte: { vakindeling: TWEE_RIJEN, inhoud: {} } }, { ...n2!, dragerSoort: "vakken" }]);
const rVakken = eens(() => berekenTemplate(metVakken));
/** DR7: zijden "geen", 3 rijen (2 schotten evenwijdig aan de voorwand). */
const vakkenGeen3 = metNiveaus(naaidoos, "0.0", ([n1, n2]) => [{ ...n1!, ruimte: { vakindeling: DRIE_RIJEN, inhoud: {} } }, { ...n2!, drager: "geen", dragerSoort: "vakken" }]);
const rVakkenGeen3 = eens(() => berekenTemplate(vakkenGeen3));
/** DR7: zijden "geen", een kruis van 2 × 2 vakken. */
const KRUIS: Vakindeling = { ...gelijkeIndeling("breedte", [2, 2]), methode: "kruis" };
const vakkenGeenKruis = metNiveaus(naaidoos, "0.0", ([n1, n2]) => [{ ...n1!, ruimte: { vakindeling: KRUIS, inhoud: {} } }, { ...n2!, drager: "geen", dragerSoort: "vakken" }]);

// De lijsten van 0.8.5 (tests/h27-modules.test.ts, MR21 en MR23; de stuklijst van 27.13): de Naaidoos zonder de velden
// van 0.8.6 geeft precies dit (MT10, G11).
const STUKLIJST_085 = "A 240×150 | B 244×102 2× | C 150×102 2× | K1 250.5×159.5 | K2 250.5×102.5 | K3 250.5×159.5 | SK 149.5×98.5 | ST1 118.5×47.5 2× | MA1 112×143 | MB1 116×50.5 2× | MC1 143×50.5 2×";
const ONDERDELEN_085 = ["bak:bak", "schotten.bak:schotten", "steunen.bak.1:steun", "losseBak:bak", "kast:kast"];
const STAPPEN_085 = [
  "karton", "bak.skelet", "bak.buiten", "bak.binnen", "schotten.bak.buiten", "samen.schottenPlaatsen.bak", "steunen.bak.1.buiten", "samen.steunenPlaatsen.bak.1",
  "losseBak.skelet", "losseBak.buiten", "losseBak.lussen", "losseBak.binnen", "kast.buiten", "kast.binnenScharnier", "kast.binnen", "samen.bakOpKast", "samen.bakPassen.losseBak", "klaar",
];
const stuklijst = (r: TemplateResultaat) => r.karton.map((d) => `${d.code} ${d.lengte}×${d.breedte}${d.aantal > 1 ? ` ${d.aantal}×` : ""}`).join(" | ");

// =====================================================================================================================
// MT10 / G11: de steun van 0.8.5 verandert niet
// =====================================================================================================================

describe("MT10 / G11: een ontwerp zonder de nieuwe velden geeft de uitvoer van 0.8.5", () => {
  // H27, G11 (bouwplan 0.8.6, hoofdstuk 9): een ontwerp zonder `dragerSoort` geeft de uitvoer van 0.8.5.
  it("MT10: de Naaidoos: dezelfde stuklijst, dezelfde onderdelen en dezelfde stappen als in 0.8.5", () => {
    const r = rNaai();
    expect(stuklijst(r)).toBe(STUKLIJST_085);
    expect(onderdelenVan(r).onderdelen.map((x) => `${x.id}:${x.soort}`)).toEqual(ONDERDELEN_085);
    expect(stappenVan(naaidoos, r).map((x) => x.id.split(":")[0])).toEqual(STAPPEN_085);
    expect(r.hulpmiddelen ?? []).toEqual([]);
    expect(r.meldingen).toEqual([]);
  });
  it("G11, MD17: de standaard uitgeschreven (dragerSoort steun, zijden kort) geeft dezelfde onderdelen, stuklijst en stappen", () => {
    // H27, DR1: standaard steun, kort (B3, B10)
    const uitgeschreven = metNiveaus(naaidoos, "0.0", ([n1, n2]) => [n1!, { ...n2!, drager: "kort", dragerSoort: "steun" }]);
    const a = berekenTemplate(uitgeschreven);
    const b = rNaai();
    expect(a.karton).toEqual(b.karton);
    expect(a.blokken).toEqual(b.blokken);
    expect(onderdelenVan(a).onderdelen).toEqual(onderdelenVan(b).onderdelen);
    expect(stappenVan(uitgeschreven, a)).toEqual(stappenVan(naaidoos, b));
  });
});

// =====================================================================================================================
// D1: richel
// =====================================================================================================================

describe("MD17: Niveau.dragerSoort (steun · richel · vakken) en de zijde 'geen'", () => {
  // H27, MD17 (bouwplan 0.8.6, hoofdstuk 5): het gereedschap Drager zet de soort van de drager van het niveau van de cel.
  it("MD17: het gereedschap { soort: 'dragerSoort', dragerSoort: 'richel' } op de cel van niveau 2 zet Niveau.dragerSoort; het origineel blijft gelijk", () => {
    const voor = structuredClone(naaidoos);
    const uit = alsOntwerp(pasToe(naaidoos, gereedschap({ soort: "dragerSoort", dragerSoort: "richel" }), "0.0.1"));
    expect(uit.modulair).toEqual(metRichel.modulair);
    expect(naaidoos).toEqual(voor);
  });
  it("MD17: terug naar 'steun' geeft de uitvoer van de Naaidoos van 0.8.5", () => {
    const terug = alsOntwerp(pasToe(metRichel, gereedschap({ soort: "dragerSoort", dragerSoort: "steun" }), "0.0.1"));
    expect(stuklijst(berekenTemplate(terug))).toBe(STUKLIJST_085);
  });
  it("MD17, MT14: de zijden 'geen' gelden alleen bij de soort vakken; bij een steun weigert het gereedschap", () => {
    // H27, MD17: "geen" is alleen geldig bij de soort "vakken"
    weigert(naaidoos, gereedschap({ soort: "drager", drager: "geen" }), "0.0.1");
  });
});

describe("DR1: de bovenkant van elke drager ligt op de hoogte van de steun; de vloer hangt niet af van de soort", () => {
  // H27, DR1: steun, richel en dragend schot hebben hun bovenkant (karton) op 47,5; de vloer van niveau 2 ligt op 47,7.
  it("DR1: steun: bovenkant 47,5 boven de beklede bodem; vloer van niveau 2 = 47,7", () => {
    const st = blokVan(rNaai(), "ST1a");
    expect(st.max[1] - bodem()).toBeCloseTo(47.5, 6);
    expect(cel(naaidoos, "0.0.1").vloer).toBeCloseTo(47.7, 6);
  });
  it("DR1: richel: bovenkant 47,5; vloer van niveau 2 = 47,7", () => {
    const richels = blokkenVan(rRichel(), "richels.bak.1");
    expect(richels.map((b) => b.max[1] - bodem()).map((x) => Math.round(x * 1e6) / 1e6)).toEqual([47.5, 47.5]);
    expect(cel(metRichel, "0.0.1").vloer).toBeCloseTo(47.7, 6);
  });
  it("DR1: dragend schot: bovenkant 47,5; vloer van niveau 2 = 47,7", () => {
    const [schot] = blokkenVan(rVakken(), "schotten.0.0.0");
    expect(schot!.max[1] - bodem()).toBeCloseTo(47.5, 6);
    expect(cel(metVakken, "0.0.1").vloer).toBeCloseTo(47.7, 6);
  });
  it("DR1: de hoogte van het niveau (de eigenaar van de niveaulijn) is voor de drie soorten 48, vastgezet", () => {
    for (const o of [naaidoos, metRichel, metVakken]) expect([cel(o, "0.0.0").hoogte, cel(o, "0.0.0").vastgezet]).toEqual([48, true]);
  });
});

describe("DR2, MS9: richel: strook van 118,5 × 12, tegen de wand, van 35,5 tot 47,5", () => {
  // H27, DR2: 2 richels van 118,5 × 12, bovenkant op 47,5, onderkant op 35,5. MS9: hoogte van een richel 12.
  it("DR2: 2 richels van 118,5 × 12 in de stuklijst (karton), één code", () => {
    expect(kartonVan(rRichel(), blokkenVan(rRichel(), "richels.bak.1"))).toEqual([[118.5, 12, 2]]);
  });
  it("DR2, MS9: elke richel is 12 hoog en hangt van 35,5 tot 47,5 boven de beklede bodem (niet op de vloer)", () => {
    const richels = blokkenVan(rRichel(), "richels.bak.1");
    expect(richels).toHaveLength(2);
    for (const b of richels) {
      expect(hoogteVan(b)).toBeCloseTo(12, 6);
      expect(b.min[1] - bodem()).toBeCloseTo(35.5, 6);
      expect(b.max[1] - bodem()).toBeCloseTo(47.5, 6);
    }
  });
  it("DR2: de richels zitten tegen de achterwand en de voorwand, met de lengte van de steun (zelfde plaats in x en z als ST1a en ST1b)", () => {
    const richels = blokkenVan(rRichel(), "richels.bak.1");
    const steunen = ["ST1a", "ST1b"].map((id) => blokVan(rNaai(), id)).sort((a, b) => a.min[2] - b.min[2]);
    for (const [i, b] of richels.entries()) {
      for (const as of [0, 2] as const) {
        expect(b.min[as]).toBeCloseTo(steunen[i]!.min[as], 6);
        expect(b.max[as]).toBeCloseTo(steunen[i]!.max[as], 6);
      }
    }
  });
  it("DR2: een richel hangt alleen in de cel direct onder wat hij draagt: 3 niveaus (30, 30), richel onder niveau 3 → cellen 144,8 / 149,6 / 149,6 breed (met steunen: 140 / 144,8 / 149,6, MR12)", () => {
    const drie = metNiveaus(naaidoos, "0.0", () => [{ hoogte: vast(30) }, { hoogte: vast(30), drager: "kort" }, { drager: "kort", dragerSoort: "richel" }]);
    expect(["0.0.0", "0.0.1", "0.0.2"].map((p) => Math.round(cel(drie, p).netto.breedte * 10) / 10)).toEqual([144.8, 149.6, 149.6]);
    // H27, DR4 en DK4: de richel van niveau 3 (steunhoogte 59,5) heeft een mal van 59,5 − 12 = 47,5 … op de vloer van de doos
    expect(berekenTemplate(drie).hulpmiddelen?.filter((h) => h.code === "mal").map((h) => [h.lengte, h.breedte])).toEqual([[118.5, 47.5]]);
  });
});

describe("DR3: de cel onder een richel houdt de volle maat; een module blijft onder de richel", () => {
  // H27, DR3: cel niveau 1: 118,6 × 149,6 × 47,7 (met steunen: 118,6 × 144,8); losse bak in die cel: binnen 112 × 138 × 32
  // (besluit V38: een losse bak staat tussen de richels, de volle maat geldt voor een lade).
  it("DR3: cel niveau 1 onder de richels: 118,6 × 149,6 × 47,7; geen steunen in vak 1", () => {
    const c = cel(metRichel, "0.0.0");
    expect(c.netto.lengte).toBeCloseTo(118.6, 6);
    expect(c.netto.breedte).toBeCloseTo(149.6, 6);
    expect(c.netto.hoogte).toBeCloseTo(47.7, 6);
    expect(rRichel().modulair!.steunen.filter((s) => s.id.startsWith("steunen."))).toEqual([]);
  });
  it("DR3, V38, MR4, MR5: een losse bak in die cel is binnen 112 × 138 × 32 (tussen de richels; celhoogte = de onderkant van de richel, 35,5)", () => {
    const b = cel(metRichelBak, "0.0.0").bak;
    expect(b, "een losse bak in de cel").toBeDefined();
    expect([b!.maten.Li, b!.maten.Wi, b!.maten.Hi]).toEqual([112, 138, 32]);
  });
});

describe("DR4: de mal: een strook uit de rest, steunhoogte − 12, in de stuklijst onder Hulpmiddelen", () => {
  // H27, DR4 (V28): mal = de hoogte van de steun (karton) − 12 = 47,5 − 12 = 35,5; lengte = de richel: mal 118,5 × 35,5.
  it("DR4: Naaidoos met richels: één hulpmiddel, de mal 118,5 × 35,5", () => {
    expect(rRichel().hulpmiddelen).toEqual([{ code: "mal", lengte: 118.5, breedte: 35.5, aantal: 1 }]);
  });
  it("DR4: elke richelhoogte heeft één mal: richels van dezelfde hoogte in vak 1 en vak 2 → nog steeds één mal 118,5 × 35,5", () => {
    const twee = metNiveaus(metRichel, "0.1", () => [{ hoogte: vast(48) }, { drager: "kort", dragerSoort: "richel" }]);
    expect(berekenTemplate(twee).hulpmiddelen).toEqual([{ code: "mal", lengte: 118.5, breedte: 35.5, aantal: 1 }]);
  });
  it("DR4, DK3, DK4: met een tussenbodem op niveau 1 staat de richel op de steunhoogte 45 (DK3): mal 45 − 12 = 33", () => {
    // H27, DR4: "mal = de hoogte van de steun (karton, MR2 of DK3) − 12"; DK3: 48 − 0,2 − 2,4 = 45,4 → 45
    const o = metNiveaus(metRichel, "0.0", ([n1, n2]) => [{ ...n1!, dek: { soort: "vast" } }, n2!]);
    expect(berekenTemplate(o).hulpmiddelen).toEqual([{ code: "mal", lengte: 118.5, breedte: 33, aantal: 1 }]);
  });
});

describe("DR5: richels plaatsen (samenvoeging, lijm), na steunen plaatsen; recept 'richel op de mal'", () => {
  // H27, DR5 en 27.9: "Richels in vak 1 plaatsen": mal 35,5 tegen de achterwand, richel 118,5 × 12 erop; daarna de voorwand.
  it("DR5: de volgorde in de gastheer: schotten plaatsen → richels bekleden → richels plaatsen → … → bak passen", () => {
    const ids = stappenVan(metRichel, rRichel()).map((x) => x.id.split(":")[0]);
    expect(ids).toEqual([
      "karton", "bak.skelet", "bak.buiten", "bak.binnen", "schotten.bak.buiten", "samen.schottenPlaatsen.bak", "richels.bak.1.buiten", "samen.richelsPlaatsen.bak.1",
      "losseBak.skelet", "losseBak.buiten", "losseBak.lussen", "losseBak.binnen", "kast.buiten", "kast.binnenScharnier", "kast.binnen", "samen.bakOpKast", "samen.bakPassen.losseBak", "klaar",
    ]);
  });
  it("DR5: de samenvoeging is lijm op de bak en noemt per richel de wand, de richting (naar de wand) en de mal", () => {
    const s = onderdelenVan(rRichel()).samenvoegingen.find((x) => x.id === "richelsPlaatsen.bak.1");
    expect(s, "samenvoeging richelsPlaatsen.bak.1").toBeDefined();
    expect(s!.verbinding).toBe("lijm");
    expect(s!.delen).toEqual(["bak", "richels.bak.1"]);
    const richels = (s as unknown as { richels?: { zijde: string; richting: number[]; lengte: number; hoogte: number; mal: number }[] }).richels;
    expect(richels?.map((x) => [x.zijde, x.richting, x.lengte, x.hoogte, x.mal])).toEqual([
      ["achter", [0, 0, -1], 118.5, 12, 35.5],
      ["voor", [0, 0, 1], 118.5, 12, 35.5],
    ]);
  });
  it("DR5, MT21: de stap heet 'Richels in vak 1 plaatsen' en de uitleg noemt de mal (35,5)", () => {
    const stap = stappenVan(metRichel, rRichel()).find((x) => x.samenvoeging === "richelsPlaatsen.bak.1");
    expect(stap, "de stap richels plaatsen").toBeDefined();
    expect(tekst(stap!.kop)).toBe("Richels in vak 1 plaatsen");
    expect(tekst(stap!.uitleg)).toContain("35,5");
  });
  it("DR5: richels bekleden gebruikt het recept van het schot (vlak schotpapier); de tekst noemt de richel", () => {
    expect(rRichel().bekleding.find((v) => v.id === "richels.bak.1")?.type).toBe("schotpapier");
    const stap = stappenVan(metRichel, rRichel()).find((x) => x.id.split(":")[0] === "richels.bak.1.buiten");
    expect(stap, "de stap richels bekleden").toBeDefined();
    expect(tekst(stap!.uitleg)).toMatch(/^Bekleed elke richel/);
  });
  it("DR5, MT21: recept 'richel op de mal': per wand 'mal op de vloer' en 'richel op de mal' (lijm, richtlijnen, de maat 35,5), daarna 'haal de mal weg'", () => {
    const beelden = beeldenVan(metRichel, rRichel(), "samen.richelsPlaatsen.bak.1");
    // H27, 27.9: 2 beelden voor de richel aan de achterwand en 1 beeld "haal de mal weg"; daarna de voorwand. Er is één
    // mal per richelhoogte (DR4): de mal komt weg vóór hij aan de volgende wand staat.
    expect(beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.malPlaats", "beeld.richelOpMal", "beeld.malWeg", "beeld.malPlaats", "beeld.richelOpMal", "beeld.malWeg"]);
    for (const s of ["beeld.malPlaats", "beeld.richelOpMal", "beeld.malWeg"]) expect(heeft(s), s).toBe(true);
    const op = beelden.filter((b) => b.zin.sleutel === "beeld.richelOpMal");
    for (const b of op) {
      expect(b.lijm, "lijmvlak").not.toEqual([]);
      expect(b.richtlijnen, "richtlijnen").not.toEqual([]);
      expect(b.maten.filter((m) => m.hoofd).map((m) => m.waarde)).toEqual([35.5]);
    }
  });
});

describe("DR8: de bovenkant van een richel en van een dragend schot is een greep met dezelfde eigenaar als de steun", () => {
  // H27, DR8 (ME1, ME3): van 48 naar 52 → steun 51,5, richel van 39,5 tot 51,5, mal 39,5, dragend schot 51,5.
  it("DR8: de greep op de steun, op een richel en op een dragend schot schrijft in dezelfde cel: '0.0.0' (de hoogte van niveau 1)", () => {
    expect(greepEigenaar(rNaai(), "ST1a")).toBe("0.0.0");
    for (const b of blokkenVan(rRichel(), "richels.bak.1")) expect(greepEigenaar(rRichel(), b.id)).toBe("0.0.0");
    for (const b of blokkenVan(rVakken(), "schotten.0.0.0")) expect(greepEigenaar(rVakken(), b.id)).toBe("0.0.0");
  });
  it("DR8: slepen van 48 naar 52 (sleepNiveau op '0.0.0'): richel van 39,5 tot 51,5, mal 118,5 × 39,5; de hoogte is vastgezet", () => {
    const o = alsOntwerp(plaatsModule.sleepNiveau(metRichel, "0.0.0", 48, 4, false));
    expect(o.modulair!.ruimte.inhoud["0.0"]![0]!.hoogte).toEqual(vast(52));
    const r = berekenTemplate(o);
    for (const b of blokkenVan(r, "richels.bak.1")) {
      expect(b.min[1] - bodem()).toBeCloseTo(39.5, 6);
      expect(b.max[1] - bodem()).toBeCloseTo(51.5, 6);
    }
    expect(r.hulpmiddelen).toEqual([{ code: "mal", lengte: 118.5, breedte: 39.5, aantal: 1 }]);
  });
  it("DR8: slepen van 48 naar 52: dragend schot 51,5 hoog (zoals de steun)", () => {
    const o = alsOntwerp(plaatsModule.sleepNiveau(metVakken, "0.0.0", 48, 4, false));
    const r = berekenTemplate(o);
    const schotten = blokkenVan(r, "schotten.0.0.0");
    expect(schotten.map((b) => Math.round(hoogteVan(b) * 1e6) / 1e6)).toEqual([51.5]);
    expect(r.segmenten["0.0.0"]?.hs).toBe(51.5);
  });
});

describe("DR11: richels van één cel zijn één onderdeel van de soort steun; dragende schotten zijn schotten", () => {
  // H27, DR11 (G7): de Naaidoos met richels heeft 5 onderdelen, zoals in 0.8.5: bak, schotten in de bak, richels in vak 1
  // (2 richels), losse bak, kast; en 1 hulpmiddel: de mal 118,5 × 35,5.
  it("DR11: Naaidoos met richels: bak, schotten in de bak, richels in vak 1 (soort steun, 2 blokken), losse bak, kast", () => {
    const { onderdelen } = onderdelenVan(rRichel());
    expect(onderdelen.map((x) => `${x.id}:${x.soort}`)).toEqual(["bak:bak", "schotten.bak:schotten", "richels.bak.1:steun", "losseBak:bak", "kast:kast"]);
    expect(onderdelen.find((x) => x.id === "richels.bak.1")!.blokken).toHaveLength(2);
    expect(vertaal("nl", "onderdeel.richels.bak.1" as Sleutel)).toBe("Richels in vak 1");
    expect(heeft("onderdeel.richels.bak.#")).toBe(true);
  });
  it("DR11, SC1, SC2: de dragende schotten zijn het onderdeel schotten.0.0.0 (soort schotten); gastheer de bak", () => {
    const o = onderdelenVan(rVakken()).onderdelen.find((x) => x.id === "schotten.0.0.0");
    expect(o?.soort).toBe("schotten");
    expect(o?.gastheer?.id).toBe("bak");
    // geen nieuwe soort onderdeel: de soorten van de Naaidoos met vakken als steun
    expect([...new Set(onderdelenVan(rVakken()).onderdelen.map((x) => x.soort))].sort()).toEqual(["bak", "kast", "schotten", "steun"]);
  });
});

describe("MS9: hoogte van een richel 12", () => {
  // H27, MS9 (plan 5.4, besluit B4): Naaidoos: richel 12 hoog, van 35,5 tot 47,5 (DR2).
  it("MS9: elke richel van de Naaidoos is 12 hoog (karton)", () => {
    for (const r of kartonVan(rRichel(), blokkenVan(rRichel(), "richels.bak.1"))) expect(r[1]).toBe(12);
  });
});

describe("MT21: richel (DR1, DR3, DR4, de stap noemt de mal)", () => {
  // Bouwplan 0.8.6, MT21: de bovenkant van een richel ligt op de hoogte van een steun met dezelfde invoer (DR1). De cel
  // eronder houdt de volle maat (DR3). Elke richelhoogte heeft één mal in de stuklijst, met de goede maat (DR4). De stap
  // "richels plaatsen" noemt de mal.
  it("MT21: richel en steun met dezelfde invoer hebben dezelfde bovenkant; cel 149,6 breed tegen 144,8; één mal 118,5 × 35,5; de stap noemt 35,5", () => {
    const richelBoven = blokkenVan(rRichel(), "richels.bak.1").map((b) => b.max[1]);
    const steunBoven = ["ST1a", "ST1b"].map((id) => blokVan(rNaai(), id).max[1]);
    expect(richelBoven).toEqual(steunBoven);
    expect(Math.round(cel(metRichel, "0.0.0").netto.breedte * 10) / 10).toBe(149.6);
    expect(Math.round(cel(naaidoos, "0.0.0").netto.breedte * 10) / 10).toBe(144.8);
    expect(rRichel().hulpmiddelen?.filter((h) => h.code === "mal")).toEqual([{ code: "mal", lengte: 118.5, breedte: 35.5, aantal: 1 }]);
    const stap = stappenVan(metRichel, rRichel()).find((x) => x.samenvoeging === "richelsPlaatsen.bak.1");
    expect(stap && tekst(stap.uitleg)).toContain("35,5");
  });
});

// =====================================================================================================================
// D2: vakken als steun, cel met een eigen ruimte
// =====================================================================================================================

describe("MD13: Niveau.ruimte: een cel met een eigen ruimte (pad, segment)", () => {
  // H27, MD13: het pad van een cel daarin: het pad van de cel, een schuine streep, en het pad in de ruimte (zoals MA6).
  // Het segment-id is het pad van de cel (MA7).
  it("MD13: het pad '0.0.0/1.0.0' is een cel in de eigen ruimte van de cel '0.0.0'", () => {
    const c = celOp(metVakken.modulair!, "0.0.0/1.0.0");
    expect(c, "de cel 0.0.0/1.0.0").toBeDefined();
    expect(c!.ruimtePad).toBe("0.0.0");
    expect(c!.stap).toEqual({ rij: 1, vak: 0, niveau: 0 });
  });
  it("MD13, MA7: het segment van de eigen ruimte heet '0.0.0'; zijn netto maat is de cel: 118,6 × 144,8", () => {
    const s = rVakken().segmenten["0.0.0"];
    expect(s, "segment 0.0.0").toBeDefined();
    expect(s!.netto.lengte).toBeCloseTo(118.6, 6);
    expect(s!.netto.breedte).toBeCloseTo(144.8, 6);
  });
});

describe("DR6: vakken als steun: de schotten in de cel hebben de hoogte van de steun (47,5, niet 46,5)", () => {
  // H27, DR6: dragende schotten 47,5 hoog in plaats van 46,5 (H11.2: 47,7 − 1 = 46,7 → 46,5). Met drager kort en 2 rijen
  // in de cel (118,6 × 144,8): schot 118,5 × 47,5; papier 134,5 × 97; 2 vakken van 118,6 × 71,2.
  it("DR6: het dragende schot is 118,5 × 47,5 (karton, 1×) en 47,5 hoog in 3D; hs van het segment = 47,5", () => {
    const schotten = blokkenVan(rVakken(), "schotten.0.0.0");
    expect(kartonVan(rVakken(), schotten)).toEqual([[118.5, 47.5, 1]]);
    expect(schotten.map((b) => Math.round(hoogteVan(b) * 1e6) / 1e6)).toEqual([47.5]);
    expect(schotten[0]!.min[1]).toBeCloseTo(bodem(), 6);
    expect(rVakken().segmenten["0.0.0"]?.hs).toBe(47.5);
  });
  it("DR6, DR7: de steunen aan de korte zijden blijven staan (2 × 118,5 × 47,5); de schotten dragen mee", () => {
    const st = rVakken().modulair!.steunen.find((s) => s.id === "steunen.bak.1");
    expect(st?.exemplaren[0]!.map((x) => [x.zijde, x.lengte, x.hoogte])).toEqual([["achter", 118.5, 47.5], ["voor", 118.5, 47.5]]);
  });
  it("DR6: 2 vakken van 118,6 × 71,2 × 47,7 in de cel", () => {
    const vakken = ["0.0.0/0.0.0", "0.0.0/1.0.0"].map((p) => cel(metVakken, p).netto);
    for (const v of vakken) {
      expect(v.lengte).toBeCloseTo(118.6, 6);
      expect(v.breedte).toBeCloseTo(71.2, 6);
      expect(v.hoogte).toBeCloseTo(47.7, 6);
    }
  });
  it("DR6: de schotten in de cel komen na de schotten van de bak en vóór de bak die erop rust", () => {
    const ids = stappenVan(metVakken, rVakken()).map((x) => x.id.split(":")[0]);
    const i = (id: string) => ids.indexOf(id);
    expect(i("samen.schottenPlaatsen.0.0.0"), "de stap schotten plaatsen in de cel").toBeGreaterThan(i("samen.schottenPlaatsen.bak"));
    expect(i("samen.schottenPlaatsen.0.0.0")).toBeLessThan(i("samen.bakPassen.losseBak"));
  });
  it("DR6: het beeld 'schotten aandrukken' toont de hoogte 47,5", () => {
    const beelden = beeldenVan(metVakken, rVakken(), "samen.schottenPlaatsen.0.0.0");
    expect(beelden.flatMap((b) => b.maten).map((m) => m.waarde)).toContain(47.5);
  });
  it("DR6, MT14: een cel zonder vloer (rust op steunen, zonder tussenbodem) weigert Vakken, met de remedie 'Maak eerst een tussenbodem'", () => {
    // Lege basisdoos met 3 niveaus: de middelste cel rust op steunen en heeft een niveau erboven
    let o = alsOntwerp(pasToe(voorbeeld("leeg"), { soort: "niveau" }, "0.0.0"));
    o = alsOntwerp(pasToe(o, { soort: "niveau" }, "0.0.0"));
    const w = weigert(o, { soort: "vakken", bewerking: { soort: "rij-erbij" } }, "0.0.1");
    expect(nlTekst(w.remedie)).toContain("Maak eerst een tussenbodem");
  });
});

describe("DR7: steunen aan de wand bij vakken als steun; zijden 'geen'; de melding 'De bak kan kantelen'", () => {
  // H27, DR7 (V29): zijden "geen", 3 rijen in de cel van 149,6: de schotten dragen van 48,27 tot 101,33; de middelste helft
  // van de bak loopt van 37,95 tot 111,65: melding. Een kruis (2 × 2 vakken): geen melding. De app weigert niet (AR10).
  it("DR7: met de zijden 'geen' staan er geen steunen in vak 1; de cel is 118,6 × 149,6 en de 3 vakken zijn 48,27 breed", () => {
    expect(rVakkenGeen3().modulair!.steunen.filter((s) => s.vak === 1 && s.gastheer === "bak")).toEqual([]);
    const s = rVakkenGeen3().segmenten["0.0.0"];
    expect(s?.netto.lengte).toBeCloseTo(118.6, 6);
    expect(s?.netto.breedte).toBeCloseTo(149.6, 6);
    for (const p of ["0.0.0/0.0.0", "0.0.0/1.0.0", "0.0.0/2.0.0"]) expect(cel(vakkenGeen3, p).netto.breedte).toBeCloseTo((149.6 - 2 * 2.4) / 3, 6);
  });
  it("DR7: 2 dwarsschotten zonder steunen: de melding 'kantelen' (geen weigering); de tekst 'De bak kan kantelen' in beide talen", () => {
    expect(rVakkenGeen3().meldingen.map((m) => m.code)).toEqual(["kantelen"]);
    expect(heeft("melding.kantelen")).toBe(true);
    expect(nlTekst("melding.kantelen")).toContain("De bak kan kantelen");
  });
  it("DR7: een kruis van 2 × 2 vakken zonder steunen: geen melding", () => {
    expect(berekenTemplate(vakkenGeenKruis).meldingen).toEqual([]);
  });
  it("DR7: de zijden op 'geen' zetten kan bij de soort vakken (geen weigering)", () => {
    const o = alsOntwerp(pasToe(metVakken, gereedschap({ soort: "drager", drager: "geen" }), "0.0.1"));
    expect((o.modulair!.ruimte.inhoud["0.0"]![1] as unknown as Los).drager).toBe("geen");
  });
  it("DR6, DR7: de bak rust alleen op de schotten: beeld 'bak op de schotten'", () => {
    const beelden = beeldenVan(vakkenGeen3, rVakkenGeen3(), "samen.bakPassen.losseBak");
    expect(beelden.map((b) => b.zin.sleutel)).toContain("beeld.bakOpSchotten");
    expect(heeft("beeld.bakOpSchotten")).toBe(true);
  });
});

describe("DR9: terug naar steun: één vak → de soort is weer steun, de eigen ruimte vervalt, de zijden 'geen' worden 'kort'", () => {
  // H27, DR9: de cel met 2 vakken van 118,6 × 71,2: het schot weg → 1 vak → 2 steunen van 118,5 × 47,5, zoals de Naaidoos van 0.8.5.
  it("DR9: Vakken terug naar één vak (weg 1, het paneel Vakken op segment 0.0.0): de Naaidoos van 0.8.5", () => {
    const o = alsOntwerp(zetVakindeling(metVakken, "0.0.0", EEN));
    const [n1, n2] = o.modulair!.ruimte.inhoud["0.0"]! as unknown as Los[];
    expect(n1!.ruimte).toBeUndefined();
    expect(n2!.dragerSoort ?? "steun").toBe("steun");
    expect(stuklijst(berekenTemplate(o))).toBe(STUKLIJST_085);
  });
  it("DR9: met de zijden 'geen': terug naar één vak (weg 2, 'rij-weg') geeft de zijden 'kort' en weer 2 steunen van 118,5 × 47,5", () => {
    let o = alsOntwerp(pasToe(vakkenGeen3, { soort: "vakken", bewerking: { soort: "rij-weg", rij: 2 } }, "0.0.0"));
    o = alsOntwerp(pasToe(o, { soort: "vakken", bewerking: { soort: "rij-weg", rij: 1 } }, "0.0.0"));
    const [n1, n2] = o.modulair!.ruimte.inhoud["0.0"]! as unknown as Los[];
    expect(n1!.ruimte).toBeUndefined();
    expect(n2!.drager ?? "kort").toBe("kort");
    expect(n2!.dragerSoort ?? "steun").toBe("steun");
    expect(stuklijst(berekenTemplate(o))).toBe(STUKLIJST_085);
  });
});

describe("DR10: een cel met een eigen ruimte heeft zelf geen module; de modules staan in haar vakken", () => {
  // H27, DR10: de cel "0.0.0" met 2 vakken: een losse bak kan in "0.0.0/0.0.0" of "0.0.0/1.0.0" staan, niet in "0.0.0".
  it("DR10, MT14: een bak in de cel '0.0.0' zelf: geweigerd, met reden en remedie; het ontwerp is niet veranderd", () => {
    weigert(metVakken, { soort: "bak" }, "0.0.0");
  });
  it("DR10: een bak in het vak '0.0.0/1.0.0' van de eigen ruimte: wel; hij staat in de inhoud van die ruimte", () => {
    const o = alsOntwerp(pasToe(metVakken, { soort: "bak" }, "0.0.0/1.0.0"));
    const ruimte = (o.modulair!.ruimte.inhoud["0.0"]![0] as unknown as { ruimte?: { inhoud: Record<string, Niveau[]> } }).ruimte;
    expect(ruimte?.inhoud["1.0"]?.[0]?.module?.soort).toBe("bak");
  });
});

describe("MR27: een cel met een eigen ruimte; schotten die niets dragen hebben de gewone schothoogte", () => {
  // H27, MR27: Lege basisdoos, niveau 1 van 34 met een tussenbodem (vloer 33,6); niveau 2 met 2 vakken: cel 36,2 hoog → schot 35.
  const o = metNiveaus(voorbeeld("leeg"), "0.0", () => [{ hoogte: vast(34), dek: { soort: "vast" } }, { drager: "kort", ruimte: legeRuimte(gelijkeIndeling("lengte", [2])) }]);
  it("MR27: vloer 33,6; cel niveau 2 36,2 hoog; het schot in de eigen ruimte is 35 hoog (H11.2: 36,2 − 1 → 35), niet de steunhoogte", () => {
    expect(cel(o, "0.0.1").vloer).toBeCloseTo(33.6, 6);
    expect(cel(o, "0.0.1").netto.hoogte).toBeCloseTo(36.2, 6);
    const r = berekenTemplate(o);
    expect(r.segmenten["0.0.1"]?.hs).toBe(35);
    expect(blokkenVan(r, "schotten.0.0.1").map((b) => Math.round(hoogteVan(b) * 1e6) / 1e6)).toEqual([35]);
  });
});

describe("MT22: vakken als steun (DR6, beide wegen MU30 en MU31, DR8, DR9, DR7)", () => {
  // Bouwplan 0.8.6, MT22. De hoogte (DR6), DR8, DR9 en DR7 staan hierboven; hier: beide wegen geven hetzelfde ontwerp.
  it("MT22, MU31 (weg 2): Vakken (W) 'rij erbij' op de cel '0.0.0' onder niveau 2 → de eigen ruimte in die cel, soort vakken", () => {
    const o = alsOntwerp(pasToe(naaidoos, { soort: "vakken", bewerking: { soort: "rij-erbij" } }, "0.0.0"));
    expect(o.modulair).toEqual(metVakken.modulair);
  });
  it("MT22, MU30 (weg 1): het paneel Vakken op het segment '0.0.0' (zetVakindeling) geeft hetzelfde ontwerp als weg 2", () => {
    const weg1 = alsOntwerp(zetVakindeling(naaidoos, "0.0.0", TWEE_RIJEN));
    const weg2 = alsOntwerp(pasToe(naaidoos, { soort: "vakken", bewerking: { soort: "rij-erbij" } }, "0.0.0"));
    expect(weg1.modulair).toEqual(weg2.modulair);
  });
  it("MT22, DR8: slepen aan een dragend schot en slepen aan de steun schrijven dezelfde parameter (de hoogte van niveau 1)", () => {
    const [schot] = blokkenVan(rVakken(), "schotten.0.0.0");
    expect(greepEigenaar(rVakken(), schot!.id)).toBe(greepEigenaar(rVakken(), "ST1a"));
  });
});

// =====================================================================================================================
// MT16: bestand
// =====================================================================================================================

describe("MT16: elk nieuw veld van de drager bewaren en openen geeft hetzelfde ontwerp (G2)", () => {
  // Bouwplan 0.8.6, MT16 en G2: de velden van hoofdstuk 5 zijn optioneel; een bestand van 0.8.5 opent zonder verschil.
  it("MT16: een bestand van 0.8.5 (de Naaidoos) opent zonder verschil", () => {
    expect(heen(naaidoos).modulair).toEqual(naaidoos.modulair);
  });
  it("MT16, MD17: dragerSoort 'richel' blijft bewaard", () => {
    expect(heen(metRichel).modulair).toEqual(metRichel.modulair);
  });
  it("MT16, MD13, MD17: de eigen ruimte, dragerSoort 'vakken' en de zijden 'geen' blijven bewaard", () => {
    expect(heen(metVakken).modulair).toEqual(metVakken.modulair);
    expect(heen(vakkenGeen3).modulair).toEqual(vakkenGeen3.modulair);
  });
  it("MT16, MD13: een eigen ruimte met een bak in een vak blijft bewaard", () => {
    const o = metNiveaus(metVakken, "0.0", ([n1, n2]) => [{ ...n1!, ruimte: { vakindeling: TWEE_RIJEN, inhoud: { "1.0": [{ module: { soort: "bak", lussen: false, ruimte: legeRuimte() } }] } } }, n2!]);
    expect(heen(o).modulair).toEqual(o.modulair);
  });
});

// =====================================================================================================================
// MT14: de weigeringen van stap D (27.8: richel DR2, vakken als steun DR6)
// =====================================================================================================================

describe("MT14: weigeringen van stap D: reden, remedie, en het ontwerp is niet veranderd", () => {
  // H27, 27.8 "Meldingen en weigeringen van 0.8.6": richel (DR2) en vakken als steun (DR6). DR6 staat hierboven.
  it("MT14, DR2: niveau 1 van 26: de cel onder de richel is 25,7 hoog, lager dan 12 + 15 = 27: de soort richel geweigerd, remedie 'Kies steunen'", () => {
    const laag = alsOntwerp(pasToe(naaidoos, { soort: "hoogte", waarde: 26 }, "0.0.0"));
    expect(cel(laag, "0.0.0").netto.hoogte).toBeCloseTo(25.7, 6);
    const w = weigert(laag, gereedschap({ soort: "dragerSoort", dragerSoort: "richel" }), "0.0.1");
    expect(nlTekst(w.remedie)).toContain("Kies steunen");
  });
});
