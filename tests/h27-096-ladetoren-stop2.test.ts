// H27.31, LO1–LO3 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6; de antwoorden bij STOP 2 van 25 december 2026):
// V627 (antwoord 2b): geen losse frontplaat op een lade in de ladetoren (`ladetorenFrontplaat`);
// V628 (antwoord 3a): buitenpapier op de bovenkant van de bovenplaat van elke romp, en "Lade passen" noemt de 9,5 van een
//   lade onderin met een knop;
// V629 (antwoord 4a): een klep, een los dekseltje of een schuifdeksel boven de lades loopt door tot de voorrand.
import { describe, expect, it } from "vitest";
import { rolId } from "../src/boxbuilder/kern/bekleding/palet";
import { alleVlakken, laagVoor, vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { uitslagenPerVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { blokzijden, type Zijde6 } from "../src/boxbuilder/kern/bekleding/vlakken";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { kb5Van } from "../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { handleidingBlokken, handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { ladetorenFouten, ladetorenMaten } from "../src/boxbuilder/kern/modulair/ladetoren";
import * as rb from "../src/boxbuilder/kern/modulair/romp-bediening";
import { ROMP_RECHTS } from "../src/boxbuilder/kern/modulair/rompen";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { ladetoren, LEEG, reeks } from "./helpers/ladetorens";
import { matrix096Rompen, verbodenRomp096 } from "./helpers/matrix-096";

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
const teksten = [nl, en] as Record<string, string>[];
/** Het papier op elke zijde van elk blok, zoals 3D en "Klaar" het kleuren (`blokzijden` met de toewijzing). */
const kleurenVan = (o: Ontwerp, r: TemplateResultaat): Map<string, Partial<Record<Zijde6, string | null>>> => {
  const uit = new Map<string, Partial<Record<Zijde6, string | null>>>();
  for (const v of alleVlakken(o, r)) {
    const papier = laagVoor(o, v.id)?.papier ?? null;
    for (const z of blokzijden(v, r.blokken)) if (z.zijde === "buiten") for (const zijde of z.zijden) uit.set(z.id, { ...(uit.get(z.id) ?? {}), [zijde]: papier });
  }
  return uit;
};
const LT = voorbeeldRomp("ladetoren");

describe("LO1, V627 (antwoord 2b bij STOP 2): geen losse frontplaat op een lade in de ladetoren", () => {
  /** Een ontwerp van 0.9.6 van vóór V627: de bovenste lade van de rechter romp heeft een frontplaat van 3. */
  const oud = () => ladetoren(reeks(3, 40), reeks(3, 40, {}, { frontplaat: { dikte: 3 } }));

  it("het gereedschap weigert de frontplaat in elke romp met `ladetorenFrontplaat`, met reden en remedie in beide talen", () => {
    for (const pad of ["0.0.0", "0.0.4", `${ROMP_RECHTS}~0.0.2`]) {
      const w = nee(LT, { soort: "frontplaat", aan: true }, pad);
      expect([w.reden, w.remedie], pad).toEqual(["weiger.ladetorenFrontplaat.reden", "weiger.ladetorenFrontplaat.remedie"]);
      // ook met een dikte erbij (het veld in Eigenschappen › Lade)
      expect(nee(LT, { soort: "frontplaat", aan: true, dikte: 2 }, pad).reden, pad).toBe("weiger.ladetorenFrontplaat.reden");
    }
    for (const t of teksten) for (const k of ["weiger.ladetorenFrontplaat.reden", "weiger.ladetorenFrontplaat.remedie", "melding.ladetoren-ladetorenFrontplaat"]) expect(t[k], k).toBeTruthy();
    expect(nl["weiger.ladetorenFrontplaat.reden"]).toBe("Met een frontplaat sluiten de rompen van de ladetoren niet: er blijft een naad.");
    expect(nl["weiger.ladetorenFrontplaat.remedie"]).toBe("Kies een lade zonder frontplaat.");
  });

  it("de chip Frontplaat is grijs met de reden; het etiketvak op de lade zegt dat een frontplaat hier niet kan", () => {
    const k = rb.frontplaatKeuzes(LT, `${ROMP_RECHTS}~0.0.2`)!;
    expect([k.aan.aan, k.aan.weigering?.reden, k.aan.weigering?.remedie]).toEqual([false, "weiger.ladetorenFrontplaat.reden", "weiger.ladetorenFrontplaat.remedie"]);
    const e = rb.etiketKeuzes(LT, `${ROMP_RECHTS}~0.0.2`)!;
    expect([e.front?.weigering?.reden, e.front?.weigering?.remedie]).toEqual(["weiger.etiketFront.reden", "weiger.etiketFront.remedie.geen"]);
  });

  it("een lade zonder frontplaat, en elke greep, blijft toegestaan; `ladetorenFouten` is leeg bij het voorbeeld", () => {
    expect(ladetorenFouten(LT)).toEqual([]);
    for (const greep of ["knop", "halveMaan", "lusje"] as const) expect(isW(pasToe(LT, { soort: "greep", greep }, "0.0.1")), greep).toBe(false);
  });

  it("een bestaand ontwerp van 0.9.6 met een frontplaat opent, wordt gebouwd zoals het was en meldt het per romp (geen weigering bij het lezen)", () => {
    const o = oud();
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok && terug.ontwerp.modulair).toEqual(o.modulair);
    expect(ladetorenFouten(o)).toEqual([{ code: "ladetorenFrontplaat", pad: `${ROMP_RECHTS}~0.0.2`, romp: ROMP_RECHTS, waarden: { kant: "voor" } }]);
    const r = berekenTemplate(o);
    expect(r.meldingen.filter((m) => m.code.startsWith("ladetoren-"))).toEqual([{ code: "ladetoren-ladetorenFrontplaat", waarden: { aantal: 1 }, rompen: [ROMP_RECHTS] }]);
    expect(rb.kernMeldingenVan(o, r.meldingen).map((m) => m.code)).toContain("ladetoren-ladetorenFrontplaat");
    // gebouwd zoals het was: de plaat LF staat er en de naad is die van V623 (4): 2 × (3 + 2p + 0,6) = 8
    expect(r.blokken.some((b) => b.code.startsWith("LF"))).toBe(true);
    expect(ladetorenMaten(o).naadFormule).toBe(8);
    // twee platen in één romp: één melding met het aantal
    const twee = ladetoren(reeks(3, 40, { frontplaat: {} }, { frontplaat: undefined }), reeks(3, 40));
    expect(berekenTemplate(twee).meldingen.filter((m) => m.code === "ladetoren-ladetorenFrontplaat")).toEqual([{ code: "ladetoren-ladetorenFrontplaat", waarden: { aantal: 2 }, rompen: ["bak"] }]);
  });

  it("MR22: wat er al in zat, houdt een andere wijziging niet tegen; de plaat weghalen kan, een tweede erbij niet", () => {
    const o = oud();
    expect(isW(pasToe(o, { soort: "ladetoren", dm: 80 }, ""))).toBe(false);
    expect(isW(pasToe(o, { soort: "greep", greep: "knop" }, "0.0.0"))).toBe(false);
    expect(nee(o, { soort: "frontplaat", aan: true }, "0.0.0").reden).toBe("weiger.ladetorenFrontplaat.reden");
    const zonder = doe(o, { soort: "frontplaat", aan: false }, `${ROMP_RECHTS}~0.0.2`);
    expect(ladetorenFouten(zonder)).toEqual([]);
    expect(ladetorenMaten(zonder).naadFormule).toBe(0);
    expect(berekenTemplate(zonder).meldingen.filter((m) => m.code.startsWith("ladetoren-"))).toEqual([]);
  });

  it("de matrix van 0.9.6: geen ladetoren met een frontplaat meer; de regel staat bij de verboden keuzes en geen stap wordt geweigerd", () => {
    expect(verbodenRomp096({ maat: "standaard", basis: "ladetoren", eerste: "lade", tweede: "leeg", vulling: "geen", voetjes: "geen", etiketvak: "frontplaat" })).toMatch(/^LO1, V627/);
    const torens = matrix096Rompen().filter((c) => c.combinatie.basis === "ladetoren");
    expect(torens).toHaveLength(34);
    expect(torens.filter((c) => c.combinatie.etiketvak === "frontplaat")).toEqual([]);
  });
});

describe("LO1, V628 (antwoord 3a bij STOP 2; O-096-40): buitenpapier op de bovenkant van elke romp van de ladetoren", () => {
  const papierVan = (o: Ontwerp, vlak: string) => laagVoor(o, vlak)?.papier;
  const sier = (o: Ontwerp) => rolId(o, "sier1");
  const binnen = (o: Ontwerp) => rolId(o, "binnen");
  const VB = vulBekleding(LT);
  const R = berekenTemplate(VB);

  it("de bovenplaat LG van lades boven elkaar is een eigen vlak met het buitenpapier, per romp; de ladeplanken houden hun vel", () => {
    for (const voor of ["", `${ROMP_RECHTS}~`]) {
      const boven = R.bekleding.find((v) => v.id === `${voor}ladebovenplaat`)!;
      const planken = R.bekleding.find((v) => v.id === `${voor}legplank`)!;
      // (de groep binnen: het recept van de ladeplank; `buitenpapier` kiest het papier)
      expect([boven.groep, boven.extra?.buitenpapier, boven.type, boven.stap, boven.zichtbaar], voor).toEqual(["binnen", true, "legplank", "legplankBekleden", "dicht"]);
      expect(boven.blokken.map((z) => z.id), voor).toEqual([`${voor}LG1.5`]);
      // één vel om de plaat: boven, om de voorrand (in de toren de kant van de naad) en onder; de koppen tegen de wanden niet
      expect([...boven.blokken[0]!.alleen!].sort(), voor).toEqual(["boven", "onder", voor ? "links" : "rechts"].sort());
      expect(boven.extra?.legplank, voor).toEqual({ lengte: 99.5, diepte: 81.5, t: 2, aantal: 1, lade: true, boven: true });
      expect([planken.groep, planken.extra?.buitenpapier, planken.blokken.length, planken.extra?.legplank?.aantal], voor).toEqual(["binnen", undefined, 4, 4]);
      expect([papierVan(VB, `${voor}ladebovenplaat`), papierVan(VB, `${voor}legplank`)], voor).toEqual([sier(VB), binnen(VB)]);
    }
    // de stuklijst van het karton verandert niet: LG1 × 10 (vijf per romp)
    expect(R.karton.filter((k) => k.code === "LG1").map((k) => k.aantal)).toEqual([10]);
  });

  it("de uitslag: het vel van de bovenplaat heet zo en is (de lengte − 2) × (2 × de diepte + t): 97,5 × 165", () => {
    const u = uitslagenPerVlak(VB, alleVlakken(VB, R), handleidingBlokken(R)).find((x) => x.vlak.id === "ladebovenplaat")!;
    const delen = u.opties[0]!.delen;
    expect(delen.map((d) => [d.naam, d.b, d.h])).toEqual([["bovenplaat", 97.5, 165]]);
    expect(nl["uitslag.deel.bovenplaat"]).toBe("Papier bovenplaat");
    expect(en["uitslag.deel.bovenplaat"]).toBeTruthy();
    const planken = uitslagenPerVlak(VB, alleVlakken(VB, R), handleidingBlokken(R)).find((x) => x.vlak.id === "legplank")!;
    expect(planken.opties[0]!.delen).toHaveLength(4);
  });

  it("geen kaal karton: van elke bovenplaat zijn de bovenkant, de voorrand en de onderkant bekleed; de andere randen liggen tegen een beklede wand", () => {
    for (const voor of ["", `${ROMP_RECHTS}~`]) {
      const plaat = R.blokken.find((b) => b.id === `${voor}LG1.5`)!;
      const wanden = R.blokken.filter((b) => b.groep === "bak" && b.id.startsWith(voor) && (voor !== "" || !b.id.includes("~")));
      const naad = voor ? plaat.min[0]! : plaat.max[0]!;
      // de bovenkant ligt gelijk met de rand van de wanden (LK1, B10)
      expect(Math.max(...wanden.map((b) => b.max[1]!)) - plaat.max[1]!, voor).toBeCloseTo(0, 6);
      // de drie koppen liggen binnen 0,5 van een wand (het papier van de wand en de speling); de vierde is de voorrand, bij de naad
      const tegen = (as: 0 | 2, w: number, naar: -1 | 1) => wanden.some((b) => Math.abs((naar > 0 ? b.min[as]! : b.max[as]!) - w) <= 0.5 + 1e-9);
      expect([tegen(2, plaat.min[2]!, -1), tegen(2, plaat.max[2]!, 1), tegen(0, voor ? plaat.max[0]! : plaat.min[0]!, voor ? 1 : -1)], voor).toEqual([true, true, true]);
      expect(Math.abs(naad), voor).toBeLessThan(1);
    }
  });

  it("een vast dek, een klep, een los dekseltje en een schuifdeksel op het bovenste niveau: de bovenkant buiten, de onderkant binnen", () => {
    for (const soort of ["vast", "klep", "los", "schuif"] as const) {
      // (een vast dek boven een lade: V623 (10); de andere op een lege cel)
      const o = ladetoren(soort === "vast" ? reeks(1, 0) : ({ ...LEEG(), inhoud: { "0.0": [{ dek: { soort } }] } } as unknown as Ruimte), LEEG());
      const r = berekenTemplate(o);
      const boven = r.bekleding.find((v) => /^(dek\..*|klep|dekseltje|schuifdeksel)\.boven$/.test(v.id))!;
      const onder = r.bekleding.find((v) => /^(dek\..*\.onder|(klep|dekseltje|schuifdeksel)\.onderzijde)$/.test(v.id))!;
      expect([boven.extra?.buitenpapier, onder.extra?.buitenpapier], soort).toEqual([true, undefined]);
      expect([papierVan(o, boven.id), papierVan(o, onder.id)], soort).toEqual([sier(o), binnen(o)]);
    }
    // een tussenbodem in een romp ligt binnen: zoals het was
    const tussen = ladetoren({ ...LEEG(), inhoud: { "0.0": [{ dek: { soort: "vast" }, hoogte: { waarde: 40, bron: "gebruiker", status: "vastgezet" } }, {}] } } as unknown as Ruimte, LEEG());
    expect(berekenTemplate(tussen).bekleding.filter((v) => v.id.startsWith("tussenbodem.")).map((v) => v.extra?.buitenpapier)).toEqual([undefined, undefined]);
  });

  it("G22: een gewone doos met lades boven elkaar, de toren en de zwenkdoos houden hun vellen (de bovenplaat bij de ladeplanken, binnen)", () => {
    const gewoon = voorbeeld("ladekastje");
    const r = berekenTemplate(gewoon);
    expect(r.bekleding.some((v) => v.id.endsWith("bovenplaat") || v.extra?.buitenpapier)).toBe(false);
    const planken = r.bekleding.filter((v) => v.type === "legplank");
    expect(planken.length).toBeGreaterThan(0);
    expect(r.modulair!.ladeplanken!.filter((x) => x.soort === "boven").every((x) => planken.some((v) => v.blokken.some((z) => z.id === x.blok)))).toBe(true);
    for (const naam of ["toren", "zwenk"] as const) expect(berekenTemplate(voorbeeldRomp(naam)).bekleding.some((v) => v.id.endsWith("bovenplaat") || v.extra?.buitenpapier), naam).toBe(false);
  });

  it("de handleiding: een eigen stap bekleedt de bovenplaat met het buitenpapier; `Klaar` en 3D kleuren haar bovenkant, voorrand en onderkant met dat papier", () => {
    const stappen = handleidingStappen(VB, R);
    const stap = stappen.filter((s) => s.vlak === "ladebovenplaat");
    expect(stap).toHaveLength(1);
    expect(stappen.filter((s) => s.vlak === "legplank")).toHaveLength(1);
    const kleur = kleurenVan(VB, R);
    for (const voor of ["", `${ROMP_RECHTS}~`]) {
      const boven = kleur.get(`${voor}LG1.5`)!;
      const plank = kleur.get(`${voor}LG1.4`)!;
      expect([boven.boven, boven.onder, boven[voor ? "links" : "rechts"]], voor).toEqual([sier(VB), sier(VB), sier(VB)]);
      expect([plank.boven, plank.onder], voor).toEqual([binnen(VB), binnen(VB)]);
    }
  });
});

describe("LO1, GP4, V628 (antwoord 3a bij STOP 2; O-096-47): `Lade passen` noemt de 9,5 mm van de lade onderin met een knop", () => {
  const passen = (o: Ontwerp) => {
    const r = berekenTemplate(o);
    const { model } = maakBeeldmodel(o, r);
    return { r, stap: model.stappen.find((s) => s.id === "samen.middenladePassen")!, h: handleidingStappen(o, r).find((s) => s.id === "samen.middenladePassen")! };
  };

  it("met een knop: de zin en de maat in het beeld zeggen 9,5 mm achter de voorrand; de uitleg zegt waarom", () => {
    const o = ladetoren(LEEG(), LEEG(), { lade: { greep: "knop" } });
    const { r, stap, h } = passen(o);
    expect([ladetorenMaten(o).lade!.terug, r.modulair!.ladetoren!.ladeTerug]).toEqual([9.5, 9.5]);
    const in_ = stap.beelden.find((b) => b.zin.sleutel === "beeld.schuifTerugMidden")!;
    expect(in_.zin.waarden).toEqual({ r: "9,5" });
    expect(in_.maten.filter((m) => m.naam === "r").map((m) => [m.waarde, Math.round(Math.hypot(...m.naar.map((x, i) => x - m.van[i]!)) * 100) / 100])).toEqual([[9.5, 9.5]]);
    expect(stap.beelden.some((b) => b.zin.sleutel === "beeld.schuifMidden")).toBe(false);
    expect(h.uitleg).toEqual({ sleutel: "samen.middenladePassen.uitlegTerug", waarden: { r: "9,5" } });
    expect(nl["beeld.schuifTerugMidden"]).toBe("Schuif {actie} in het middendeel: het front {r} mm achter de voorrand.");
    expect(nl["samen.middenladePassen.uitlegTerug"]).toContain("{r} mm achter de voorrand van het middendeel");
    for (const k of ["beeld.schuifTerugMidden", "samen.middenladePassen.uitlegTerug"]) expect((en as Record<string, string>)[k], k).toContain("{r}");
  });

  it("met een lusje: zoals het was (het front gelijk met de voorrand, geen maat)", () => {
    const o = ladetoren(LEEG(), LEEG(), { lade: {} });
    const { r, stap, h } = passen(o);
    expect(r.modulair!.ladetoren!.ladeTerug).toBeUndefined();
    expect(stap.beelden.map((b) => b.zin.sleutel)).toContain("beeld.schuifMidden");
    expect(stap.beelden.flatMap((b) => b.maten.filter((m) => m.naam === "r"))).toEqual([]);
    expect(h.uitleg.sleutel).toBe("samen.middenladePassen.uitleg");
  });
});

describe("LO1, V629 (antwoord 4a bij STOP 2; O-096-54): een klep of een los dekseltje boven een lade als hele voorkant loopt door tot de voorrand", () => {
  // LC2: het gereedschap legt boven een lade altijd een vast dek; een klep of een dekseltje recht boven een lade staat
  // alleen in een bestand (zo is O-096-54 gemeten)
  const met = (soort: "klep" | "los" | "schuif" | "vast", extra: object = {}): Ruimte => ({ ...LEEG(), inhoud: { "0.0": [{ dek: { soort, ...extra }, module: { soort: "lade", kant: "voor" } }] } }) as unknown as Ruimte;
  const toren = (soort: "klep" | "los" | "schuif" | "vast", extra: object = {}) => ladetoren(met(soort, extra), met(soort, extra));
  const blok = (r: TemplateResultaat, code: string, rechts = false) => r.blokken.find((b) => b.code === code && b.id.startsWith(ROMP_RECHTS) === rechts)!;
  /** De voorrand van de wanden C van de romp links (de kant van de naad) en van rechts. */
  const rand = (r: TemplateResultaat) => [Math.max(...r.blokken.filter((b) => b.code === "C" && !b.id.startsWith(ROMP_RECHTS)).map((b) => b.max[0])), Math.min(...r.blokken.filter((b) => b.code === "C" && b.id.startsWith(ROMP_RECHTS)).map((b) => b.min[0]))];
  const r2 = (x: number) => Math.round(x * 100) / 100;

  it("los dekseltje met een knop: het karton ligt p achter de voorrand (was 3,5); dicht 0,9 karton tot karton, zoals het vaste dek", () => {
    const r = berekenTemplate(toren("los", { greep: "knop" }));
    const [links, rechts] = rand(r);
    expect(r2(links! - blok(r, "DS1").max[0])).toBe(0.2);
    expect(r2(blok(r, "DS1", true).min[0] - blok(r, "DS1").max[0])).toBe(0.9);
    const v = berekenTemplate(toren("vast"));
    expect(r2(blok(v, "DK1", true).min[0] - blok(v, "DK1").max[0])).toBe(0.9);
    // achter houdt het dekseltje zijn speling van 1,0 (MS5) plus de rest van het afronden (H1.1); links en rechts als vóór V629
    const wandB = r.blokken.find((b) => b.code === "B" && !b.id.startsWith(ROMP_RECHTS))!;
    expect(r2(blok(r, "DS1").min[0] - wandB.max[0])).toBe(1.8);
    expect(r2(blok(berekenTemplate(toren("los")), "DS1").min[0] - wandB.max[0])).toBe(1.5);
    const oud = berekenTemplate(toren("los"));
    expect([blok(r, "DS1").min[2], blok(r, "DS1").max[2]]).toEqual([blok(oud, "DS1").min[2], blok(oud, "DS1").max[2]]);
    expect(r.karton.find((k) => k.code === "DS1")).toMatchObject({ lengte: 97, breedte: 80, aantal: 2 });
    expect(oud.karton.find((k) => k.code === "DS1")).toMatchObject({ lengte: 97, breedte: 77 });
    expect(invarianten(r)).toEqual([]);
    expect(kb5Van(r)).toEqual([]);
  });

  it("klep met een knop: door tot de voorrand (de spleet g = t + 1 aan het scharnier blijft, H11.3); zij draait vrij en de knop botst nergens (KB5)", () => {
    const r = berekenTemplate(toren("klep", { greep: "knop" }));
    const oud = berekenTemplate(toren("klep"));
    const [links] = rand(r);
    // het karton: 75 → 78 (exact 78,4, naar beneden op 0,5: H1.1); de rest van het afronden (0,4) ligt aan de voorrand
    expect(r.karton.find((k) => k.code === "KL1")).toMatchObject({ lengte: 97, breedte: 78, aantal: 2 });
    expect(r.karton.find((k) => k.code === "KL1")!.exact!.breedte).toBeCloseTo(78.4, 6);
    expect(oud.karton.find((k) => k.code === "KL1")).toMatchObject({ breedte: 75 });
    expect(r2(blok(r, "KL1").min[0])).toBe(r2(blok(oud, "KL1").min[0]));
    expect(r2(links! - blok(r, "KL1").max[0])).toBe(0.6);
    expect(r2(links! - blok(oud, "KL1").max[0])).toBe(3.6);
    expect(r2(blok(r, "KL1", true).min[0] - blok(r, "KL1").max[0])).toBe(1.7);
    expect(r2(blok(oud, "KL1", true).min[0] - blok(oud, "KL1").max[0])).toBe(7.7);
    expect(r.blokken.filter((b) => b.code === "knop").length).toBe(2);
    expect(r.blokken.some((b) => b.code === "lipje")).toBe(false);
    expect(invarianten(r)).toEqual([]);
    expect(kb5Van(r)).toEqual([]);
  });

  it("met het lipje (ook een bestand zonder greep): het dek blijft zoals het was, met een melding per romp; het gereedschap weigert het lipje (`ladetorenLipje`)", () => {
    for (const soort of ["klep", "los"] as const) {
      const o = toren(soort);
      expect(ladetorenFouten(o).map((f) => [f.code, f.pad])).toEqual([["ladetorenLipje", "0.0.0"], ["ladetorenLipje", `${ROMP_RECHTS}~0.0.0`]]);
      const r = berekenTemplate(o);
      expect(r.meldingen.map((m) => [m.code, m.rompen])).toEqual([["ladetoren-ladetorenLipje", ["bak"]], ["ladetoren-ladetorenLipje", [ROMP_RECHTS]]]);
      expect(r.blokken.filter((b) => b.code === "lipje").length).toBe(6);
      expect(invarianten(r)).toEqual([]);
      // de knop kiezen mag (de fout gaat weg); terug naar het lipje niet
      const knop = doe(o, { soort: "greep", greep: "knop", doel: "dek" }, "0.0.0");
      expect(ladetorenFouten(knop).map((f) => f.pad)).toEqual([`${ROMP_RECHTS}~0.0.0`]);
      const w = nee(knop, { soort: "greep", greep: "lipje", doel: "dek" }, "0.0.0");
      expect([w.reden, w.remedie]).toEqual(["weiger.ladetorenLipje.reden", "weiger.ladetorenLipje.remedie"]);
      // de cyclus zonder keuze (de chip): na de knop komt het lipje → ook geweigerd
      expect(nee(knop, { soort: "greep", doel: "dek" }, "0.0.0").reden).toBe("weiger.ladetorenLipje.reden");
    }
    for (const t of teksten) for (const k of ["weiger.ladetorenLipje.reden", "weiger.ladetorenLipje.remedie", "melding.ladetoren-ladetorenLipje"]) expect(t[k], k).toBeTruthy();
  });

  it("niet voor een schuifdeksel (vóór de plaat staat de strook WB van de voorwand) en niet buiten de ladetoren of zonder lade eronder", () => {
    const s = berekenTemplate(toren("schuif"));
    expect(ladetorenFouten(toren("schuif"))).toEqual([]);
    const wb = blok(s, "WB1");
    const sh = blok(s, "SH1");
    // de strook staat aan de voorrand, 8,5 hoog, vóór de plaat; ertussen 1,5 (de speling van MS5)
    expect([r2(wb.max[0] - wb.min[0]), r2(wb.min[0] - sh.max[0])]).toEqual([2, 1.5]);
    expect(sh.max[1]).toBeGreaterThan(wb.min[1]);
    // een klep op een leeg vak van een romp (de matrix): geen fout, en het lipje blijft
    const leeg = doe(ladetoren(LEEG(), LEEG()), { soort: "dek", dek: { soort: "klep" } }, "0.0.0");
    expect(ladetorenFouten(leeg)).toEqual([]);
    expect(berekenTemplate(leeg).blokken.some((b) => b.code === "lipje")).toBe(true);
    const knop = berekenTemplate(doe(leeg, { soort: "greep", greep: "knop" }, "0.0.0"));
    expect(knop.karton.find((k) => k.code === "KL1")).toMatchObject({ breedte: 75 });
  });
});

describe("LO1, V628: de stap `Bovenplaat bekleden` toont de bovenplaat zelf, kaal, met het recept van de ladeplank", () => {
  it("de stap wijst het exemplaar van de bovenplaat aan (niet de eerste ladeplank) en de zin noemt de bovenplaat", () => {
    const o = vulBekleding(voorbeeldRomp("ladetoren"));
    const r = berekenTemplate(o);
    const h = handleidingStappen(o, r).find((s) => s.kop.sleutel === "hkop.ladebovenplaat")!;
    const boven = { blok: r.bekleding.find((v) => v.id === "ladebovenplaat")!.blokken[0]!.id };
    expect(boven.blok).not.toBe("LG1");
    expect(h.aantalVlak).toBe(2);
    expect(h.zichtbaar).toContain(boven.blok);
    expect(h.zichtbaar).not.toContain("LG1");
    const { model } = maakBeeldmodel(o, r);
    const stap = model.stappen.find((s) => s.id === h.id)!;
    expect(stap.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.velNaast", "beeld.plankOpVel", "beeld.vouwOmVoorrand"]);
    expect(JSON.stringify(stap.beelden[0]!.zin)).toContain("lid.ladebovenplaat");
    // het karton in het beeld is kaal: geen papier van de ladeplanken eronder
    expect(stap.beelden[0]!.delen.map((d) => d.blok.id)).toEqual([boven.blok]);
    for (const t of teksten) expect(t["lid.ladebovenplaat"]).toBeTruthy();
  });
});
