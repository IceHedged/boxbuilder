// Bouwplan 0.8.6, stap J (rode tests eerst): het deurtje in de modulaire doos (H27, 27.17: DT1–DT8; MD10, MD16, MU18;
// MR30 voor het deurtje; GP1 voor de greep van een deurtje; MT13, MT14, MT16, MT18 en MT20). De getallen zijn het
// voorbeeld van het regeldocument (27.17, 27.20): de Doos met luikjes, bak 240 × 90 × 70, 3 vakken van 78,27 × 89,6;
// vak 3: een dichte bovenkant op steunen links en rechts (drager lang, V35) en een deurtje voor, scharnier links (van
// buiten gezien). De voorwand B is 244 × 72.
// Deze tests lezen alleen de publieke uitvoer van de kern (pasToe, gumDoel, berekenTemplate, onderdelenVan,
// handleidingStappen, invarianten, het bestand). Velden die het type nog niet kent, gaan mee met een cast.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { handleidingStappen, type HStap } from "../src/boxbuilder/kern/handleiding";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { gumDoel, pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld, VOORBEELDEN, type VoorbeeldNaam } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import type { Blok3D } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { plaatCode } from "../src/boxbuilder/kern/instructie/scharnier";
import type { Niveau } from "../src/boxbuilder/kern/modulair/boom";
import { celVanBlok, deurGereedschap, deurKeuzes, deurRand, greepCel, greepKeuzes, openDeel } from "../src/boxbuilder/kern/modulair/bediening";
import { opbouwBoom, type OpbouwKnoop } from "../src/boxbuilder/kern/modulair/plaats";
import { GROEPEN } from "../src/boxbuilder/ui/begrippen";
import { papierInsnijden } from "../src/boxbuilder/kern/instructie/opening";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { gatLijnen } from "../src/boxbuilder/kern/bouwstenen/opening";
import { composities, matrix086, modulaireVoorbeelden } from "./helpers/composities";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

// ---------------------------------------------------------------------------------------------------------------------
// Hulp
// ---------------------------------------------------------------------------------------------------------------------

type Los = Record<string, unknown>;
const vast = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
function eens<T>(f: () => T): () => T {
  let x: { w: T } | undefined;
  return () => (x ??= { w: f() }).w;
}
const modelVan = (id: string) =>
  eens(() => {
    const c = [...composities(), ...modulaireVoorbeelden()].find((x) => x.id === id)!;
    const o = c.maak();
    return maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
  });
const modelTwee = modelVan("modulair-twee-deuren@standaard");
const modelDeksel = modelVan("modulair-deur-deksel@standaard");
const modelKlein = modelVan("modulair-luikjes@klein");
const gr = (x: Los) => x as unknown as Gereedschap;
const DEUR = gr({ soort: "deur" });
const deur = (x: Los) => gr({ soort: "deur", ...x });
const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const alsOntwerp = (x: Ontwerp | Weigering): Ontwerp => {
  if (isWeigering(x)) throw new Error(`geweigerd: ${x.reden}`);
  return x;
};
const heeftPrecies = (s: string) => Object.hasOwn(nl, s) && Object.hasOwn(en, s);
/** MH4: zoals `vertaal`: de sleutel zelf, of met "#" op de plaats van elk getal ("onderdeel.dek.bak.3" → "onderdeel.dek.bak.#"). */
const heeft = (s: string) => heeftPrecies(s) || (/\d/.test(s) && heeftPrecies(s.replace(/\d+/g, "#")));
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const heen = (o: Ontwerp): Ontwerp => {
  const uit = leesOntwerp(schrijfOntwerp(o));
  if (!uit.ok) throw new Error("het bestand is niet te lezen");
  return uit.ontwerp;
};
/** MT14: weigert met de code, de sleutels bestaan in beide talen, en het ontwerp is niet veranderd. */
function weigert(o: Ontwerp, g: Gereedschap, pad: string, code: string): Weigering {
  const voor = structuredClone(o);
  const uit = pasToe(o, g, pad);
  expect(isWeigering(uit), `het gereedschap weigert (${code})`).toBe(true);
  const w = uit as Weigering;
  expect(w.reden).toBe(`weiger.${code}.reden`);
  expect(w.remedie).toBe(`weiger.${code}.remedie`);
  expect(heeft(w.reden), w.reden).toBe(true);
  expect(heeft(w.remedie), w.remedie).toBe(true);
  expect(o, "het ontwerp is niet veranderd").toEqual(voor);
  return w;
}
/** Een ontwerp met andere niveaus in vak `vak`. */
function metNiveaus(o: Ontwerp, vak: string, f: (niveaus: Los[]) => Los[]): Ontwerp {
  const m = structuredClone(o.modulair!);
  const oud = (m.ruimte.inhoud[vak] ?? [{}]) as unknown as Los[];
  m.ruimte.inhoud[vak] = f(structuredClone(oud)) as unknown as Niveau[];
  return vulBekleding({ ...o, modulair: m });
}
const niveausIn = (o: Ontwerp, vak: string) => (o.modulair!.ruimte.inhoud[vak] ?? [{}]) as unknown as Los[];
const deurIn = (o: Ontwerp, vak: string, niveau = 0) => niveausIn(o, vak)[niveau]?.deur as Los | undefined;
const indeling = (o: Ontwerp, v: Vakindeling) => alsOntwerp(pasToe(o, { soort: "indeling", vakindeling: v }, ""));
const maat = (b: Blok3D, as: 0 | 1 | 2) => r6(b.max[as] - b.min[as]);
const aantalKarton = (r: TemplateResultaat, l: number, b: number) => r.karton.filter((d) => (d.lengte === l && d.breedte === b) || (d.lengte === b && d.breedte === l)).reduce((s, d) => s + d.aantal, 0);
const graden = (x: number) => r6((x * 180) / Math.PI);

const t = 2;
const p = 0.2;
const g = t + 1;

/** De bak 240 × 90 × 70 met 3 vakken (V34). */
function bak240(): Ontwerp {
  const o = voorbeeld("leeg");
  return indeling({ ...o, parameters: { ...o.parameters, Li: vast(240), Wi: vast(90), Hi: vast(70) } }, gelijkeIndeling("lengte", [3]));
}
/** Vak 3 met een dichte bovenkant op steunen links en rechts (drager lang, V35), zonder deurtje. */
const dicht3 = eens(() => metNiveaus(bak240(), "0.2", () => [{ dek: { soort: "vast", drager: "lang" } }]));
/** Hetzelfde met drager kort: een deksteun staat voor de opening (DT1, V35). */
const dicht3kort = eens(() => metNiveaus(bak240(), "0.2", () => [{ dek: { soort: "vast" } }]));
/** De Doos met luikjes (MU26, K9, V90): het voorbeeld, een kaart sinds stap J. */
const luikjes = eens(() => voorbeeld("luikjes" as VoorbeeldNaam));
const rLuikjes = eens(() => berekenTemplate(luikjes()));
const modelLuikjes = eens(() => maakBeeldmodel(luikjes(), rLuikjes(), { camera: false }).model);
/** Alleen het deurtje (vak 3), zonder de klep van vak 1; met papier op de nieuwe vlakken, zoals de Studio (vulBekleding). */
const alleenDeur = eens(() => vulBekleding(alsOntwerp(pasToe(dicht3(), DEUR, "0.2.0"))));
const rDeur = eens(() => berekenTemplate(alleenDeur()));
/** Het deurtje met het scharnier rechts (MU18). */
const deurRechts = eens(() => alsOntwerp(pasToe(alleenDeur(), deur({ scharnier: "rechts" }), "0.2.0")));
const rRechts = eens(() => berekenTemplate(deurRechts()));

/** De wandplaat voor (B2 of haar stukken) en haar omhulling. */
function voorwand(r: TemplateResultaat) {
  const stukken = r.blokken.filter((b) => b.id === "B2" || b.stuk === "B2");
  if (stukken.length === 0) throw new Error("geen voorwand");
  const min = [0, 1, 2].map((i) => Math.min(...stukken.map((b) => b.min[i]!)));
  const max = [0, 1, 2].map((i) => Math.max(...stukken.map((b) => b.max[i]!)));
  return { stukken, min, max };
}
/** Het karton van het deurtje: het blok van 65 × 53 (x × y), t dik (z). */
function deurBlok(r: TemplateResultaat): Blok3D {
  const b = r.blokken.filter((z) => z.materiaal === "karton" && maat(z, 0) === 65 && maat(z, 1) === 53 && maat(z, 2) === t);
  if (b.length !== 1) throw new Error(`${b.length} blokken van 65 × 53 × 2`);
  return b[0]!;
}

// =====================================================================================================================
// MD10, MD16, MU18: gegevens en gereedschap
// =====================================================================================================================

describe("MD10, MD16, MU18: het gereedschap Deurtje (U)", () => {
  it("MD10, MU18: een klik op vak 3 zet een deurtje voor (de eerste buitenwand), scharnier links; het origineel blijft gelijk", () => {
    const voor = structuredClone(dicht3());
    expect(deurIn(alleenDeur(), "0.2")).toEqual({ kant: "voor", scharnier: "links" });
    expect(dicht3()).toEqual(voor);
  });
  it("MU18, DT1: nog een klik op de cel: de volgende wand die kan (achter: rechts staat een deksteun, drager lang); daarna weer voor", () => {
    const tweede = alsOntwerp(pasToe(alleenDeur(), DEUR, "0.2.0"));
    expect(deurIn(tweede, "0.2")).toMatchObject({ kant: "achter" });
    expect(deurIn(alsOntwerp(pasToe(tweede, DEUR, "0.2.0")), "0.2")).toMatchObject({ kant: "voor" });
  });
  it("MU18: een klik op een verticale rand van het deurtje: het scharnier links of rechts; de kant blijft", () => {
    expect(deurIn(deurRechts(), "0.2")).toEqual({ kant: "voor", scharnier: "rechts" });
  });
  it("MD16: { soort: 'deur', kant: 'achter' } zet de kant direct", () => {
    expect(deurIn(alsOntwerp(pasToe(dicht3(), deur({ kant: "achter" }), "0.2.0")), "0.2")).toMatchObject({ kant: "achter", scharnier: "links" });
  });
  it("DT1, MU18: met drager kort kiest een klik de eerste wand zonder deksteun ervoor (rechts)", () => {
    expect(deurIn(alsOntwerp(pasToe(dicht3kort(), DEUR, "0.2.0")), "0.2")).toMatchObject({ kant: "rechts" });
  });
});

describe("MU18, MU19, MU20, MU23: wat de Studio van de kern vraagt voor het deurtje", () => {
  it("MU18: de rand onder de muis, van buiten gezien: een vijfde van de breedte links of rechts; in het midden geen", () => {
    const b = deurBlok(rDeur());
    const z = (b.min[2] + b.max[2]) / 2;
    expect(deurRand(rDeur(), "0.2.0", b.min[0] + 3, z)).toBe("links");
    expect(deurRand(rDeur(), "0.2.0", b.max[0] - 3, z)).toBe("rechts");
    expect(deurRand(rDeur(), "0.2.0", (b.min[0] + b.max[0]) / 2, z)).toBeUndefined();
    // een cel zonder deurtje: geen rand
    expect(deurRand(rDeur(), "0.0.0", b.min[0] + 3, z)).toBeUndefined();
  });
  it("MU18, MD15: achter is van buiten gezien gespiegeld: de kleinste x is rechts", () => {
    const r = berekenTemplate(alsOntwerp(pasToe(dicht3(), deur({ kant: "achter" }), "0.2.0")));
    const e = r.modulair!.deuren![0]!.exemplaren[0]!;
    const b = r.blokken.find((x) => x.id === e.blok)!;
    expect(deurRand(r, "0.2.0", b.min[0] + 3, b.min[2])).toBe("rechts");
    expect(deurRand(r, "0.2.0", b.max[0] - 3, b.min[2])).toBe("links");
  });
  it("MU18: een klik op de rand van het deurtje kiest het scharnier; elke andere klik de volgende wand", () => {
    expect(deurGereedschap(dicht3(), "0.2.0", "rechts")).toEqual({ soort: "deur" });
    expect(deurGereedschap(alleenDeur(), "0.2.0", "rechts")).toEqual({ soort: "deur", scharnier: "rechts" });
    expect(deurGereedschap(alleenDeur(), "0.2.0")).toEqual({ soort: "deur" });
  });
  it("MU18, MB2: de chips van de wand, grijs met de reden; de chips van het scharnier alleen met een deurtje", () => {
    const k = deurKeuzes(alleenDeur(), "0.2.0");
    expect(k.kanten.map((x) => [x.waarde, x.aan])).toEqual([["voor", true], ["rechts", false], ["achter", false], ["links", false]]);
    expect(k.kanten.find((x) => x.waarde === "rechts")?.weigering?.reden).toBe("weiger.deurSteun.reden");
    expect(k.kanten.find((x) => x.waarde === "links")?.weigering?.reden).toBe("weiger.deurBuitenwand.reden");
    expect(k.kanten.find((x) => x.waarde === "achter")).toMatchObject({ gereedschap: { soort: "deur", kant: "achter" } });
    expect(k.kanten.find((x) => x.waarde === "achter")?.weigering).toBeUndefined();
    // H27.25, VL1 (bouwplan 0.9, 0.9.3): + onder (de valklep) en boven
    expect(k.scharnieren.map((x) => [x.waarde, x.aan])).toEqual([["links", true], ["rechts", false], ["onder", false], ["boven", false]]);
    expect(k.scharnieren[1]!.gereedschap).toEqual({ soort: "deur", scharnier: "rechts" });
    expect(deurKeuzes(dicht3(), "0.2.0").scharnieren).toEqual([]);
  });
  it("MU19, GP1: de cel met het deurtje heeft een greep: lipje (aan) · knop", () => {
    expect(greepCel(alleenDeur(), ["0.0.0", "0.2.0"])).toBe("0.2.0");
    expect(greepKeuzes(alleenDeur(), "0.2.0").map((x) => [x.waarde, x.aan])).toEqual([["lipje", true], ["knop", false]]);
  });
  it("MU20: het deurtje, zijn lipje en zijn aanslag horen bij de cel (de gum en de greep vinden haar)", () => {
    const e = rDeur().modulair!.deuren![0]!.exemplaren[0]!;
    for (const id of [...e.blokken, e.aanslag]) expect(celVanBlok(rDeur(), id), id).toBe("0.2.0");
  });
  it("MU23: met een deurtje opent de helft van de schuif Uit elkaar de doos (de andere helft het deurtje)", () => {
    expect(openDeel(rDeur())).toBe(0.5);
  });
  it("MU24: Opbouw toont het deurtje met zijn wand, scharnierzijde en greep, vóór het dek (MR30)", () => {
    const alle = (k: OpbouwKnoop): OpbouwKnoop[] => [k, ...k.kinderen.flatMap(alle)];
    const niveau = alle(opbouwBoom(luikjes())).find((k) => k.soort === "niveau" && k.pad === "0.2.0")!;
    expect(niveau.kinderen.map((k) => k.soort)).toEqual(["deur", "dek"]);
    expect(niveau.kinderen[0]).toMatchObject({ kant: "voor", scharnier: "links", greep: "lipje" });
    expect(heeft("box.opbouw.deur")).toBe(true);
  });
  it("MU21: Eigenschappen heeft de groep Deurtje (na Dek, vóór Greep), met de tekst in beide talen", () => {
    const ids = GROEPEN.map((g) => g.id);
    expect(ids.indexOf("deurtje")).toBe(ids.indexOf("dek") + 1);
    expect(ids.indexOf("greep")).toBe(ids.indexOf("deurtje") + 1);
    for (const s of ["bb.groep.deurtje", "box.gr.deur", "box.hulp.deur", "box.gum.deur", "box.deur.scharnier", "box.deur.scharnier.links", "box.deur.scharnier.rechts"]) expect(heeft(s), s).toBe(true);
  });
});

// =====================================================================================================================
// DT1: waar (en MT14: elke weigering)
// =====================================================================================================================

describe("DT1, MT14: waar een deurtje kan; elke weigering met reden en remedie", () => {
  it("DT1, V35: drager kort: de deksteun van 78 × 66,5 staat voor de opening: geweigerd, remedie: kies een andere drager", () => {
    weigert(dicht3kort(), deur({ kant: "voor" }), "0.2.0", "deurSteun");
    weigert(dicht3(), deur({ kant: "rechts" }), "0.2.0", "deurSteun");
  });
  it("DT1 (a): de middelste cel van 3 × 3 vakken raakt geen buitenwand", () => {
    const o = indeling(voorbeeld("leeg"), gelijkeIndeling("lengte", [3, 3, 3]));
    weigert(o, DEUR, "1.1.0", "deurBuitenwand");
  });
  it("DT1 (b): de achterwand van een scharnierdoos: de rug van de kast ligt ervoor", () => {
    const o = voorbeeld("naaidoos");
    weigert(o, deur({ kant: "achter" }), "0.0.0", "deurKast");
  });
  it("DT1 (c): een cel in een losse bak", () => {
    weigert(voorbeeld("naaidoos"), DEUR, "0.0.1/0.0.0", "deurInBak");
  });
  it("DT1: een cel met een lade", () => {
    const o = alsOntwerp(pasToe(bak240(), gr({ soort: "lade", kant: "voor" }), "0.2.0"));
    weigert(o, DEUR, "0.2.0", "deurLade");
  });
  it("DT1: een lade in een cel met een deurtje", () => {
    weigert(alleenDeur(), gr({ soort: "lade" }), "0.2.0", "celDeur");
  });
});

// Stap M (MT12): DT1 geldt ook na het deurtje. Een gereedschap dat een steun voor de opening zet, of iets in de cel van
// het deurtje, wordt geweigerd (MR22: het gereedschap dat een regel breekt). Zonder deze controle botste de aanslag (DT5)
// met de steun, de scharniersteun van een klep of de losse bak.
describe("DT1, MR22, V116 (stap M): een gereedschap ná het deurtje breekt DT1 niet", () => {
  it("DT1, V35: het dek boven het deurtje op drager kort: de deksteun staat voor de opening", () => {
    weigert(alleenDeur(), gr({ soort: "dek", dek: { soort: "vast", drager: "kort" } }), "0.2.0", "deurSteun");
  });
  it("DT1, V35: een klep met het scharnier aan de kant van het deurtje", () => {
    weigert(alleenDeur(), gr({ soort: "dek", dek: { soort: "klep", kant: "voor" } }), "0.2.0", "deurSteun");
  });
  it("DT1, V35: een niveau erop: de steunen aan de korte zijden staan voor de opening", () => {
    weigert(alleenDeur(), gr({ soort: "niveau" }), "0.2.0", "deurSteun");
  });
  it("V116: een losse bak of een schuifbak in de cel met het deurtje (de aanslag steekt in de cel)", () => {
    weigert(alleenDeur(), gr({ soort: "bak" }), "0.2.0", "celDeur");
    weigert(alleenDeur(), gr({ soort: "bak", schuif: true }), "0.2.0", "celDeur");
  });
  it("DT1: vakken in de cel met het deurtje", () => {
    weigert(alleenDeur(), gr({ soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }), "0.2.0", "celDeur");
  });
  it("V117 (stap M, MT12): het scharnier rechts, de opening tot 0,3 van het schot: de aanslag ligt tegen het schot", () => {
    const twee = indeling(voorbeeld("leeg"), gelijkeIndeling("lengte", [2]));
    const o = alsOntwerp(pasToe(alsOntwerp(pasToe(twee, deur({ kant: "voor" }), "0.1.0")), deur({ scharnier: "rechts" }), "0.1.0"));
    const r = berekenTemplate(o);
    // de wand voor in plaatmaten: x vanaf de linkerrand van buiten gezien (MD15)
    const links = Math.min(...r.blokken.filter((b) => b.id === "B2" || b.stuk === "B2").map((b) => b.min[0]));
    const schot = r.blokken.find((b) => b.groep === "schot" && b.max[0] - b.min[0] < 5 && b.max[2] > 0)!;
    const gat = r.modulair!.openingen!.find((x) => x.kant === "voor")!.gebied!;
    const aanslag = r.blokken.find((b) => b.groep === "aanslag")!;
    // het schot (karton) en zijn papier (p): de aanslag raakt het beklede schot; zij is 5 breed, 4,7 voor de opening
    expect(r6(aanslag.min[0] - schot.max[0])).toBe(p);
    expect(r6(aanslag.max[0] - aanslag.min[0])).toBe(5);
    expect(aanslag.max[0] - links).toBeGreaterThan(gat.x0);
  });
  it("V117: de Doos met luikjes blijft gelijk: het gat 166 tot 236, met het scharnier links en rechts", () => {
    expect(rRechts().modulair!.openingen!.find((o) => o.kant === "voor")!.gebied).toMatchObject({ x0: 166, x1: 236 });
    expect(rDeur().modulair!.openingen!.find((o) => o.kant === "voor")!.gebied).toMatchObject({ x0: 166, x1: 236 });
  });
  it("DT1 (b), MR22: een deurtje achter, daarna de basis scharnier: 'deurKast'", () => {
    const o = alsOntwerp(pasToe(bak240(), deur({ kant: "achter" }), "0.2.0"));
    weigert(o, gr({ soort: "basis", basis: "scharnier" }), "", "deurKast");
  });
  it("BC11 (stap M, MT12): twee deurtjes in verschillende wanden: de zinnen van het insnijden noemen de wand", () => {
    const o = vulBekleding(alsOntwerp(pasToe(alleenDeur(), deur({ kant: "achter" }), "0.1.0")));
    const { model } = maakBeeldmodel(o, berekenTemplate(o), { camera: false });
    const zinnen = model.stappen.flatMap((s) => s.beelden).filter((b) => /^beeld\.papier(Insnijden|Omvouwen)/.test(b.zin.sleutel)).map((b) => JSON.stringify(b.zin));
    expect(zinnen.length).toBe(4);
    expect(new Set(zinnen).size).toBe(4);
    for (const s of ["beeld.papierInsnijdenScharnierIn", "beeld.papierInsnijdenScharnierMatenIn"]) expect(heeftPrecies(s), s).toBe(true);
  });
  it("V116: een deurtje in een cel met een losse bak", () => {
    const o = alsOntwerp(pasToe(dicht3(), gr({ soort: "bak" }), "0.2.0"));
    weigert(o, DEUR, "0.2.0", "celVol");
  });
  it("DT1: wat het deurtje niet raakt, mag: drager lang blijft, het dek wordt een klep met het scharnier achter", () => {
    expect(isWeigering(pasToe(alleenDeur(), gr({ soort: "dek", dek: { soort: "klep", kant: "achter", drager: "lang" } }), "0.2.0"))).toBe(false);
  });
});

// =====================================================================================================================
// DT2: de opening (OP2–OP5)
// =====================================================================================================================

describe("DT2, OP2, OP4, OP5: de opening in de voorwand", () => {
  it("DT2: B voor 244 × 72 met gat 70 × 56, 166 van de linkerrand en 8 van de onderrand (naar binnen op 0,5)", () => {
    const wand = rDeur().karton.find((d) => d.gaten?.length);
    expect(wand).toMatchObject({ lengte: 244, breedte: 72 });
    expect(wand!.gaten).toEqual([{ x: 166, y: 8, l: 70, b: 56, zonderFlap: "links" }]);
    expect(rDeur().modulair!.openingen!.find((o) => o.kant === "voor")).toMatchObject({ soort: "gat", gebied: { x0: 166, x1: 236, y0: 8, y1: 64 } });
  });
  it("DT2: onder het deurtje blijft een drempel: 8 − 2,2 = 5,8 boven de vloer", () => {
    const w = voorwand(rDeur());
    const vloer = w.min[1]! + t + p;
    const op = rDeur().modulair!.openingen!.find((o) => o.kant === "voor")!;
    expect(r6(w.min[1]! + op.gebied!.y0 - vloer)).toBe(5.8);
  });
});

// =====================================================================================================================
// DT3: het deurtje
// =====================================================================================================================

describe("DT3: het deurtje in de opening", () => {
  it("DT3: één deurtje 65 × 53 in de stuklijst (70 − 0,4 − 1,0 − 3 − 0,4 en 56 − 0,4 − 2,0 − 0,4, naar beneden)", () => {
    expect(aantalKarton(rDeur(), 65, 53)).toBe(1);
  });
  it("DT3, K4: vlak met de buitenkant van de wand: het karton van het deurtje ligt in de dikte van de wand", () => {
    const d = deurBlok(rDeur());
    const w = voorwand(rDeur());
    expect(r6(d.max[2])).toBe(r6(w.max[2]!));
    expect(r6(d.min[2])).toBe(r6(w.min[2]!));
  });
  it("DT3: aan de scharnierzijde (links) de spleet g = 3 tussen de beklede opening en het beklede deurtje", () => {
    const d = deurBlok(rDeur());
    const w = voorwand(rDeur());
    expect(r6(d.min[0] - p - (w.min[0]! + 166 + p))).toBe(g);
  });
  it("DT3: met het scharnier rechts ligt de spleet rechts", () => {
    const d = deurBlok(rRechts());
    const w = voorwand(rRechts());
    expect(r6(w.min[0]! + 236 - p - (d.max[0] + p))).toBe(g);
  });
  it("DT3: in de hoogte midden in de opening", () => {
    const d = deurBlok(rDeur());
    const w = voorwand(rDeur());
    expect(r6(d.min[1] - (w.min[1]! + 8))).toBe(r6(w.min[1]! + 64 - d.max[1]));
  });
});

// =====================================================================================================================
// DT4: het scharnier onder het papier
// =====================================================================================================================

describe("DT4: twee stroken linnen van 23 × 49, buiten onder het papier en binnen", () => {
  const stroken = () => (rDeur().linnenScharnieren ?? []).filter((s) => r6(s.breedte) === 23 && r6(s.lengte) === 49);
  it("DT4: breedte g + 2 × 10 = 23, lengte 53 − 4 = 49; een buitenstrook (onder het papier) en een binnenstrook", () => {
    const s = stroken();
    expect(s.map((x) => x.zijde).sort()).toEqual(["binnen", "buiten"]);
    expect(s.find((x) => x.zijde === "buiten")!.onderPapier).toBe(true);
    expect(s.every((x) => x.apart)).toBe(true);
  });
  it("DT4, N49: de buitenstrook komt vóór het buiten bekleden van de bak en van het deurtje; de binnenstrook ná het buiten bekleden en vóór het binnen bekleden", () => {
    const st = handleidingStappen(alleenDeur(), rDeur());
    const [buiten, binnen] = (["buiten", "binnen"] as const).map((z) => st.findIndex((s) => s.soort === "samenvoegen" && s.scharnieren.some((id) => stroken().find((x) => x.zijde === z)!.id === id))) as [number, number];
    expect(buiten).toBeGreaterThan(0);
    expect(binnen).toBeGreaterThan(buiten);
    const deel = onderdelenVan(rDeur()).onderdelen.find((o) => o.blokken.includes(deurBlok(rDeur()).id))!;
    const fase = (o: string, f: number) => st.findIndex((s) => s.onderdeel === o && s.fase === f);
    for (const o of ["bak", deel.id]) {
      expect(fase(o, 3), `${o}: buiten bekleden`).toBeGreaterThan(buiten);
      expect(fase(o, 3), `${o}: buiten bekleden`).toBeLessThan(binnen);
      expect(fase(o, 6), `${o}: binnen bekleden`).toBeGreaterThan(binnen);
    }
  });
});

// =====================================================================================================================
// DT5: de aanslag
// =====================================================================================================================

describe("DT5: de aanslag aan de binnenkant van de wand, langs de vrije rand", () => {
  it("DT5, V23: vrije rand rechts op 236, de steun begint op 239,4: aanslag 8 × 56 (5 voor de opening, 3 op de wand)", () => {
    expect(aantalKarton(rDeur(), 8, 56)).toBe(1);
    const w = voorwand(rDeur());
    // (het stuk van de wand rechts van het gat is ook 8 × 56: de aanslag is geen stuk van een wand)
    const a = rDeur().blokken.filter((b) => b.materiaal === "karton" && !b.stuk && maat(b, 0) === 8 && maat(b, 1) === 56);
    expect(a).toHaveLength(1);
    expect(r6(a[0]!.min[0] - w.min[0]!)).toBe(231);
    expect(r6(a[0]!.min[1] - w.min[1]!)).toBe(8);
    // aan de binnenkant van de wand: achter de wand (kleinere z), op haar binnenpapier
    expect(a[0]!.max[2]).toBeLessThan(w.min[2]!);
    expect(r6(w.min[2]! - a[0]!.max[2])).toBeLessThan(1);
  });
  it("DT5: met het scharnier rechts ligt de aanslag links: tot 166 + 5; aan de andere kant stopt zij tegen de steun", () => {
    const w = voorwand(rRechts());
    const a = rRechts().blokken.filter((b) => b.materiaal === "karton" && maat(b, 1) === 56 && maat(b, 0) <= 10 && b.max[2] < w.min[2]!);
    expect(a).toHaveLength(1);
    expect(r6(a[0]!.max[0] - w.min[0]!)).toBe(171);
  });
  // V101 (stap J): de aanslag ligt 2p (het papier) van de wand; de lijm komt op het contact op 1 mm, nooit op het deurtje
  it("DT5, V101: de lijm voor de aanslag op de voorwand, niet op het deurtje; binnen in de bak (KH5a)", () => {
    const st = modelLuikjes().stappen.find((s) => s.id.startsWith("samen.aanslagPlaatsen"))!;
    const a = st.beelden.find((b) => b.soort === "lijmen")!;
    expect(a.lijm?.length).toBeGreaterThan(0);
    expect(a.lijm!.every((l) => l.blok.startsWith("B2"))).toBe(true);
    expect(a.inBak).toBe(true);
  });
  it("DT5, V101: twee deurtjes naast elkaar: de aanslag van het eerste ligt op het binnenlinnen van het tweede; daar de lijm", () => {
    const st = modelTwee().stappen.find((s) => s.id === "samen.aanslagPlaatsen.deurtje1")!;
    const a = st.beelden.find((b) => b.soort === "lijmen")!;
    expect(a.lijm!.map((l) => l.blok)).toEqual(["deurtje2.scharnier.binnen:a"]);
  });
  // V102 (stap J, BC31): een korte aanslag (een laag deurtje) kan niet op zijn onderrand van 2 mm staan
  it("SC6 c, V102: de aanslag staat bij het omvouwen van de flappen op zijn onderrand (56 × 2); een korte aanslag (23,5 × 2) ligt, opgetild", () => {
    const flappen = (m: ReturnType<typeof modelLuikjes>) => {
      const st = m.stappen.find((s) => s.id.startsWith("aanslag."))!;
      const b = st.beelden.find((x) => x.zin.sleutel.startsWith("beeld.aanslagFlappen"))!;
      return b.delen.find((d) => d.blok.code === "AS1")!.blok;
    };
    const staand = flappen(modelLuikjes());
    expect(staand.max[1] - staand.min[1]).toBeCloseTo(8, 3);
    expect(staand.min[1]).toBeCloseTo(0, 3);
    const liggend = flappen(modelDeksel());
    expect(liggend.max[1] - liggend.min[1]).toBeCloseTo(2, 3);
    expect(liggend.min[1]).toBeCloseTo(8, 3);
  });
  it("V102, blinde lezer J: de zin zegt rechtop of boven de tafel, en noemt de aanslag", () => {
    const zin = (m: ReturnType<typeof modelLuikjes>) => m.stappen.find((s) => s.id.startsWith("aanslag."))!.beelden.at(-1)!.zin.sleutel;
    expect(zin(modelLuikjes())).toBe("beeld.aanslagFlappen");
    expect(zin(modelDeksel())).toBe("beeld.aanslagFlappenPlat");
  });
  it("DT5, V23, blinde lezer J: plaatsen: de zin noemt aanslag AS1 en de 5 mm voor de opening (maat langs de wand)", () => {
    const st = modelLuikjes().stappen.find((s) => s.id.startsWith("samen.aanslagPlaatsen"))!;
    const b = st.beelden.find((x) => x.soort === "plaatsen")!;
    expect(b.zin).toMatchObject({ sleutel: "beeld.aanslagPlaats", waarden: { m: "5", code: "AS1" } });
    expect(b.maten.map((m) => m.waarde)).toEqual([5]);
    expect(Math.abs(b.maten[0]!.naar[0] - b.maten[0]!.van[0])).toBeCloseTo(5, 3);
    // de andere zinnen noemen de aanslag en het deurtje, niet "de steunen" en "de deur"
    const lid = modelLuikjes().stappen.flatMap((s) => s.beelden).flatMap((x) => Object.values(x.zin.sleutels ?? {}));
    expect(lid).toContain("lid.aanslag");
    expect(lid).toContain("lid.deurtje");
    expect(nl["lid.aanslag"]).toBe("de aanslag");
    expect(en["lid.deurtje"]).toBe("the small door");
  });
});

// =====================================================================================================================
// DT6: bekleden
// =====================================================================================================================

describe("DT6: het deurtje heeft een eigen vel buiten (omslag aan drie randen) en een spiegel binnen", () => {
  it("DT6, N54: buiten 65 × 53 met omslag 15 aan de drie vrije randen, geen omslag aan de scharnierrand", () => {
    const d = deurBlok(rDeur());
    const vlakken = rDeur().bekleding.filter((v) => v.blokken.some((b) => b.id === d.id));
    const buiten = vlakken.find((v) => /buiten$/.test(v.id));
    expect(buiten, "een vel buiten").toBeDefined();
    expect(buiten!.extra?.plaat).toMatchObject({ lengte: 65, breedte: 53, omslag: 15, zonderOmslag: "links" });
  });
  it("DT6: de spiegel binnen 61 × 49 (2 van de rand)", () => {
    const d = deurBlok(rDeur());
    const binnen = rDeur().bekleding.find((v) => v.blokken.some((b) => b.id === d.id) && /binnen$/.test(v.id));
    expect(binnen!.extra?.plaat).toMatchObject({ lengte: 61, breedte: 49, omslag: 0 });
  });
});

describe("DT4, N54, OP6: papier insnijden in het gat van het deurtje: aan de scharnierzijde geen flap", () => {
  const wand = () => rLuikjes().karton.find((k) => (k.gaten?.length ?? 0) > 0)!;
  it("N54: het gat in de voorwand (70 × 56) kent zijn scharnierzijde; links (van buiten gezien) geen flap", () => {
    expect(wand().gaten).toEqual([{ x: 166, y: 8, l: 70, b: 56, zonderFlap: "links" }]);
  });
  it("OP6, N54: de snede loopt langs de scharnierrand; daar geen vouwlijn", () => {
    const gat = wand().gaten![0]!;
    const { vouwlijnen, sneden } = gatLijnen(gat, { onder: 9, boven: 9, links: 0, rechts: 9 });
    expect(vouwlijnen).toHaveLength(3);
    expect(sneden.some(([a, c]) => a[0] === 166 && c[0] === 166 && Math.abs(a[1] - c[1]) === 56)).toBe(true);
  });
  it("OP6, N54, V44: (a) de zin noemt de scharnierzijde en de flappen 9 (8 van de plaatrand); geen maat 0; (b) drie flappen omvouwen", () => {
    const [a, b] = papierInsnijden({ plaat: wand(), stap: 5, groep: "proef", t, o: 15, kleur: "#7a9cc6" });
    expect(a!.zin).toMatchObject({ sleutel: "beeld.papierInsnijdenScharnier", waarden: { f: "9" } });
    expect(heeft(a!.zin.sleutel)).toBe(true);
    expect(a!.maten.map((m) => m.waarde)).toEqual([9]);
    // elke flap een deel tegen de rand en een deel op de binnenkant
    expect(b!.papier.filter((q) => q.actie)).toHaveLength(6);
  });
  it("OP6: in de handleiding van de Doos met luikjes: opening snijden, papier insnijden (scharnier) en omvouwen", () => {
    const z = modelLuikjes().stappen.flatMap((s) => s.beelden.map((b) => b.zin.sleutel));
    expect(z).toContain("beeld.openingSnijden");
    expect(z.filter((x) => x.startsWith("beeld.papierInsnijdenScharnier"))).toHaveLength(1);
    expect(z).toContain("beeld.papierOmvouwen");
  });
  // V103 (stap J, BC31; zoals N55: de wanden met de deuren open bekleed): de bak ligt niet op de wand met het deurtje
  it("V103: papier insnijden en omvouwen bij een deurtje: de bak op zijn bodem, het deurtje open voor de wand, van binnen", () => {
    const st = modelLuikjes().stappen.find((s) => s.id === "bak.buiten:bak.buiten")!;
    const gat = st.beelden.filter((b) => b.zin.sleutel.startsWith("beeld.papierInsnijdenScharnier") || b.zin.sleutel === "beeld.papierOmvouwen");
    expect(gat).toHaveLength(2);
    const w = voorwand(rLuikjes());
    for (const b of gat) {
      expect(b.omgedraaid).toBeUndefined();
      expect(b.vanBinnen).toBe(true);
      const karton = b.delen.filter((d) => d.blok.materiaal === "karton").map((d) => d.blok);
      // niets onder de tafel; de voorwand staat waar hij in de doos staat
      expect(Math.min(...karton.map((k) => k.min[1]))).toBeGreaterThanOrEqual(-1e-6);
      const deur = karton.find((k) => k.id === "DE1a")!;
      expect(deur.min[2]).toBeGreaterThan(w.max[2]! - 1e-6);
      expect(deur.min[1]).toBeGreaterThan(0);
    }
  });
});

// =====================================================================================================================
// DT7: beweging; INV5, INV7
// =====================================================================================================================

// DT6, N54 (blinde lezer J, 006/007): het buitenvel van het deurtje heeft drie omslagen; de rondes volgen de plaat, niet
// het vel (65 × 53 geeft een vel van 80 × 83): eerst boven en onder (de lange zijden), dan de vrije rand met de hoekvouw
describe("DT6, H23.3: de omslagen van het deurtje: lange zijden eerst, dan de vrije rand", () => {
  const rondesVan = (m: ReturnType<typeof modelLuikjes>, id: RegExp) =>
    m.stappen.filter((s) => id.test(s.id)).flatMap((s) => s.beelden.filter((b) => b.soort === "vouwen").map((b) => [b.zin.sleutel, b.papier.filter((q) => q.actie).length] as const));
  it("Doos met luikjes, twee deurtjes, deurtje onder een deksel: boven en onder (2 panelen), dan de vrije rand (1 paneel)", () => {
    for (const m of [modelLuikjes(), modelTwee(), modelDeksel(), modelKlein()]) {
      const r = rondesVan(m, /^deurtje1?\.buiten/);
      expect(r.map((x) => x[0])).toEqual(["beeld.omslagLang", "beeld.omslagVrijeRandHoek"]);
      expect(r[0]![1]).toBeGreaterThan(r[1]![1]);
    }
    expect(heeft("beeld.omslagVrijeRandHoek")).toBe(true);
    expect(heeft("beeld.omslagVrijeRand")).toBe(true);
  });
});

describe("DT1, BC31: deurtje bouwen: één plaat", () => {
  const eerste = (m: ReturnType<typeof modelLuikjes>) => m.stappen.find((s) => s.id === "deurtje.skelet")!.beelden[0]!;
  it("DT1: het deurtje van de Doos met luikjes (65 × 53) staat rechtop op zijn rand (65 × 2 = 130 mm²)", () => {
    expect(eerste(modelLuikjes()).zin.sleutel).toBe("beeld.wandOpTafel");
  });
  it("BC31 (stap J): een klein deurtje (rand onder 100 mm²) ligt plat op de tafel", () => {
    const b = eerste(modelKlein());
    expect(b.zin.sleutel).toBe("beeld.bodemOpTafel");
    const d = b.delen.find((x) => x.blok.id === "DE1a")!.blok;
    expect(d.max[1] - d.min[1]).toBeCloseTo(2, 6);
  });
});

describe("DT7, INV5, INV7: het deurtje draait naar buiten van 0 tot 110°", () => {
  it("DT7: een scharnier van 110°, om een verticale as op de buitenkant van de wand bij 166", () => {
    const d = deurBlok(rDeur());
    const s = (rDeur().scharnieren ?? []).filter((x) => x.blokken.includes(d.id));
    expect(s).toHaveLength(1);
    expect(graden(s[0]!.hoek)).toBe(110);
    expect(s[0]!.as.map(Math.abs)).toEqual([0, 1, 0]);
    const w = voorwand(rDeur());
    expect(Math.abs(s[0]!.punt[0] - (w.min[0]! + 166))).toBeLessThan(0.5);
    expect(Math.abs(s[0]!.punt[2] - w.max[2]!)).toBeLessThan(0.5);
  });
  it("DT7: het deurtje gaat naar buiten open (de vrije rand komt voor de wand)", () => {
    const d = deurBlok(rDeur());
    const s = (rDeur().scharnieren ?? []).find((x) => x.blokken.includes(d.id))!;
    // rechterhand-regel: de vrije rand (rechts, +x) draait naar +z (voor)
    const r: [number, number, number] = [d.max[0] - s.punt[0], 0, d.max[2] - s.punt[2]];
    const kruis = [s.as[1] * r[2] - s.as[2] * r[1], s.as[2] * r[0] - s.as[0] * r[2], s.as[0] * r[1] - s.as[1] * r[0]];
    expect(kruis[2]! * Math.sign(s.hoek)).toBeGreaterThan(0);
  });
  it("INV1–INV7: de Doos met luikjes en het deurtje met het scharnier rechts zijn zonder fouten", () => {
    expect(invarianten(rLuikjes())).toEqual([]);
    expect(invarianten(rRechts())).toEqual([]);
  });
  it("OP9, INV7: de opening heeft precies één deel: het deurtje", () => {
    expect(invarianten(rDeur(), ["INV7"])).toEqual([]);
  });
});

// =====================================================================================================================
// DT8, MR30
// =====================================================================================================================

describe("DT8: een deurtje maakt zijn cel bereikbaar (DK7)", () => {
  it("DT8: dichte bovenkant zonder deurtje: 'niet bereikbaar'; met deurtje: geen melding", () => {
    expect(berekenTemplate(dicht3()).meldingen.map((m) => m.code)).toContain("niet-bereikbaar");
    expect(rDeur().meldingen.map((m) => m.code)).not.toContain("niet-bereikbaar");
    expect(rLuikjes().meldingen.map((m) => m.code)).not.toContain("niet-bereikbaar");
  });
});

describe("MR30: de gum haalt weg: module → deurtje → dek → niveau", () => {
  it("MR30: op vak 3: eerst het deurtje (gumDoel 'deur'), dan het dek", () => {
    expect(gumDoel(alleenDeur(), "0.2.0") as string | null).toBe("deur");
    const uit = alsOntwerp(pasToe(alleenDeur(), { soort: "gum" }, "0.2.0"));
    expect(deurIn(uit, "0.2")).toBeUndefined();
    expect(niveausIn(uit, "0.2")[0]!.dek).toBeDefined();
    expect(gumDoel(uit, "0.2.0")).toBe("dek");
    const r = berekenTemplate(uit);
    expect(aantalKarton(r, 65, 53)).toBe(0);
    expect(r.karton.some((d) => d.gaten?.length)).toBe(false);
  });
});

// =====================================================================================================================
// GP1: de greep van een deurtje
// =====================================================================================================================

describe("GP1, GP5: de greep van een deurtje: lipje (standaard) · knop", () => {
  it("GP1: standaard het lipje: band 15 × 60 in de stuklijst", () => {
    expect((rDeur().band ?? []).filter((b) => b.code === "lipje").reduce((s, b) => s + b.aantal, 0)).toBe(1);
  });
  it("GP5: het gereedschap Greep wisselt lipje → knop → lipje", () => {
    const knop = alsOntwerp(pasToe(alleenDeur(), gr({ soort: "greep" }), "0.2.0"));
    expect(deurIn(knop, "0.2")).toMatchObject({ greep: "knop" });
    const r = berekenTemplate(knop);
    expect((r.hulpmiddelen ?? []).filter((h) => h.code === "knop")).toHaveLength(1);
    expect((r.band ?? []).filter((b) => b.code === "lipje")).toEqual([]);
    expect(invarianten(r, ["INV5"])).toEqual([]);
    expect(deurIn(alsOntwerp(pasToe(knop, gr({ soort: "greep" }), "0.2.0")), "0.2")!.greep).toBeUndefined();
  });
});

// =====================================================================================================================
// MU26: de kaart Doos met luikjes (V90); MT16; MT18
// =====================================================================================================================

describe("MU26, K9, V90: de kaart Doos met luikjes", () => {
  it("MU26: bak 240 × 90 × 70, 3 vakken: vak 1 een klep, vak 2 open, vak 3 een deurtje voor met een dichte bovenkant (drager lang)", () => {
    const v = (VOORBEELDEN as Record<string, { kaart: boolean; invoer: Los }>)["luikjes"];
    expect(v?.kaart).toBe(true);
    expect(v?.invoer).toEqual({ Li: 240, Wi: 90, Hi: 70 });
    expect(niveausIn(luikjes(), "0.0")[0]!.dek).toMatchObject({ soort: "klep" });
    expect(niveausIn(luikjes(), "0.1")[0]?.dek).toBeUndefined();
    expect(niveausIn(luikjes(), "0.2")[0]).toMatchObject({ dek: { soort: "vast", drager: "lang" }, deur: { kant: "voor", scharnier: "links" } });
  });
  it("27.20: klep 75,5 × 85; vak 3: opening 70 × 56, deurtje 65 × 53, linnen 23 × 49 (2×), aanslag 8 × 56", () => {
    const r = rLuikjes();
    expect(aantalKarton(r, 75.5, 85)).toBe(1);
    expect(aantalKarton(r, 65, 53)).toBe(1);
    expect(aantalKarton(r, 8, 56)).toBe(1);
    expect((r.linnenScharnieren ?? []).filter((s) => r6(s.breedte) === 23 && r6(s.lengte) === 49)).toHaveLength(2);
  });
});

describe("MT16: het deurtje blijft bewaard (G2)", () => {
  it("MT16, MD10: kant, scharnier en greep", () => {
    const o = alsOntwerp(pasToe(deurRechts(), gr({ soort: "greep" }), "0.2.0"));
    expect(heen(o).modulair).toEqual(o.modulair);
  });
});

describe("MT18: elke sleutel van de stappen van de Doos met luikjes bestaat in nl.json en en.json", () => {
  const ontbreekt = (stappen: HStap[]) => stappen.flatMap((s) => [s.kop, s.uitleg].flatMap((x) => [x.sleutel, ...Object.values(x.sleutels ?? {})])).filter((k) => !heeft(k));
  it("MT18: de stappen en de namen van de onderdelen", () => {
    expect(ontbreekt(handleidingStappen(luikjes(), rLuikjes()))).toEqual([]);
    for (const o of onderdelenVan(rLuikjes()).onderdelen) expect(heeft(o.naam ?? `onderdeel.${o.id}`), o.id).toBe(true);
  });
});

describe("MR29, V119 (stap M, MT12, voorstel): een lade naast een deurtje schuift uit met het deurtje dicht", () => {
  // Eerder (MT12 002, 051): INV5 zette voor de lade alle scharnieren open, ook het deurtje van een andere cel, dat dan
  // in de baan van de lade hing ("LV1a raakt DE1a"); in "Klaar, open" overlapten lade en deurtje (BC3). MR29: lades en
  // deurtjes zijn onafhankelijk.
  it.each(["modulair-mt12-002", "modulair-mt12-051"])("V119: %s: INV5 vindt geen botsing van de lade met het deurtje", (id) => {
    const c = matrix086().find((x) => x.id.startsWith(id))!;
    const r = berekenTemplate(c.maak());
    expect(invarianten(r, ["INV5"]).map((x) => x.fout).filter((f) => f.startsWith("lade"))).toEqual([]);
  });
  it("V119: 'Klaar, open' (051): de lade staat uit en raakt het deurtje niet; het deurtje blijft dicht", () => {
    const c = matrix086().find((x) => x.id.startsWith("modulair-mt12-051"))!;
    const o = c.maak();
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const open = m.stappen.find((s) => s.id === "klaar")!.beelden.at(-1)!;
    const per = new Map(open.delen.map((d) => [d.blok.id, d.blok]));
    const overlap = (a: Blok3D, b: Blok3D) => [0, 1, 2].every((i) => Math.min(a.max[i]!, b.max[i]!) - Math.max(a.min[i]!, b.min[i]!) > 0.01);
    const deur = [...per.values()].filter((b) => b.code === "DE1");
    const lade = [...per.values()].filter((b) => /^L[VZB]\d/.test(b.code ?? ""));
    expect(deur.length).toBeGreaterThan(0);
    expect(lade.length).toBeGreaterThan(0);
    for (const d of deur) for (const l of lade) expect(overlap(d, l), `${d.id} en ${l.id}`).toBe(false);
  });
});

describe("TS3, TS3a (stap M, paginacontrole): de strook buiten en binnen van één deurtje heet naar de codes van de platen", () => {
  it("TS3: luikjes: de wand met het gat heet WG1 (niet het blok-id van het stuk naast het gat), het deurtje DE1", () => {
    const o = vulBekleding(voorbeeld("luikjes"));
    const r = berekenTemplate(o) as TemplateResultaat & { linnenScharnieren?: { id: string; platen: string[] }[] };
    const stroken = (r.linnenScharnieren ?? []).filter((s) => s.id.startsWith("deurtje."));
    expect(stroken.length).toBe(2);
    for (const s of stroken) expect(s.platen.map((id) => plaatCode(r, r.blokken, id)), s.id).toEqual(["WG1", "DE1"]);
  });
});
