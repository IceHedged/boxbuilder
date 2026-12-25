// H27, 27.31 en 27.32 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): herstel na de volledigheidscontrole van stap
// C. Elk punt is eerst rood gemaakt met de echte kern (geen eigen telling in de test) en daarna hersteld. De punten van
// de zwenkniveaus staan in tests/h27-096-volledig-zwenk.test.ts, de documenttests in tests/h27-096.test.ts.
import { describe, expect, it } from "vitest";
import { alleBakken, laagVoor, perBak } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { blokkenInTweeScharnieren, kb5Van } from "../src/boxbuilder/kern/botsing-baan";
import { uitslagenPerVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { handleidingBlokken, handleidingStappen, handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { alleBeelden, bc31 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { legeRuimte } from "../src/boxbuilder/kern/modulair/boom";
import { bewaarAlsModule, plaatsModule, type EigenModule } from "../src/boxbuilder/kern/modulair/eigen-module";
import { pasToe, pasToeMeldingen, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { HELFT_B } from "../src/boxbuilder/kern/modulair/toren";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { vertaal } from "../src/i18n";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const doe = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isW(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};

/** Een lege doos van een basis met meer rompen (het voorbeeld zonder inhoud). */
const nieuw = (naam: "ladetoren" | "zwenk" | "toren" | "torenDeksel"): Ontwerp => {
  const o = voorbeeldRomp(naam);
  return { ...o, modulair: { basis: o.modulair!.basis, ruimte: legeRuimte() } };
};

describe("TO1 (N35) met RP5: \"Bekleed alle bakken\" uit in een toren met een bak die de basis toren zelf bouwt", () => {
  const metPapier = (o: Ontwerp, vlak: string): Ontwerp => ({ ...o, bekleding: (o.bekleding ?? []).map((b) => (b.vlakken === vlak ? { ...b, papier: "p2" } : b)) });
  const blokkenVan = (o: Ontwerp, vlak: string) => {
    const r = berekenTemplate(o);
    return [...new Set((handleidingVlakken(o, r).find((v) => v.id === vlak)?.blokken ?? []).map((z) => /^L(\d+)/.exec(z.id)?.[1]))];
  };
  it("zonder gebouwde bak (BT-a leeg): bak 4 met een eigen papier is het onderdeel Bak 4 met de blokken van laag 4 (ongewijzigd)", () => {
    const o = metPapier(perBak(voorbeeldRomp("toren")), "bak4.buiten");
    const r = berekenTemplate(o);
    expect(blokkenVan(o, "bak4.buiten")).toEqual(["4"]);
    expect(onderdelenVan(r, handleidingVlakken(o, r)).fouten).toEqual([]);
  });
  it("met een lade in bak 1: de vlakken van de overgebleven bakken houden het nummer van hun bak (bak2 … bak5), niet hun volgorde", () => {
    const basis = doe(voorbeeldRomp("toren"), { soort: "lade", kant: "voor" }, "0.0.0");
    const pb = perBak(basis);
    // N35: per overgebleven bak een toewijzing, op zijn eigen nummer; bak 1 bouwt de basis toren zelf (RP5)
    expect((pb.bekleding ?? []).map((b) => b.vlakken).filter((v) => /^bak\d+\.buiten$/.test(v))).toEqual(["bak2.buiten", "bak3.buiten", "bak4.buiten", "bak5.buiten"]);
    const o = metPapier(pb, "bak4.buiten");
    expect(blokkenVan(o, "bak4.buiten")).toEqual(["4"]);
    expect(blokkenVan(o, "bak2.buiten")).toEqual(["2", "3", "5"]);
    const r = berekenTemplate(o);
    const od = onderdelenVan(r, handleidingVlakken(o, r));
    expect(od.fouten).toEqual([]);
    const bak4 = od.onderdelen.find((d) => d.id === "bak4")!;
    expect(bak4.naam).toBe("onderdeel.bakNr.4");
    expect(bak4.blokken.length).toBe(5);
    expect(bak4.blokken.every((id) => id.startsWith("L4"))).toBe(true);
  });
  it("met een lade in bak 1: de schakelaar weer aan neemt het papier van de eerste overgebleven bak (bak 2)", () => {
    const basis = doe(voorbeeldRomp("toren"), { soort: "lade", kant: "voor" }, "0.0.0");
    const terug = alleBakken(metPapier(perBak(basis), "bak2.buiten"));
    expect(terug.bakkenApart).toBeFalsy();
    expect(laagVoor(terug, "bak.buiten")?.papier).toBe("p2");
    expect((terug.bekleding ?? []).some((b) => /^bak\d+\./.test(b.vlakken))).toBe(false);
  });
});

const nee = (o: Ontwerp, g: Gereedschap, pad: string): Weigering => {
  const x = pasToe(o, g, pad);
  if (!isW(x)) throw new Error("geen weigering");
  return x;
};
const tekst = (taal: Record<string, string>, sleutel: string) => {
  expect(taal[sleutel], sleutel).toBeTypeOf("string");
  return taal[sleutel]!;
};
const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;

describe("LO3 (LC6, MA8) in een romp van de ladetoren en in een zwenkbak: een kader houdt zijn eigen remedie (TO1 geldt alleen in de toren)", () => {
  it("ladetoren: een te lage lade in een reeks: de remedie van de lade, niet \"Kies minder lagen of maak de toren hoger\"", () => {
    let o = doe(nieuw("ladetoren"), { soort: "lade", kant: "voor" }, "0.0.0");
    o = doe(o, { soort: "lade", boven: true }, "0.0.0");
    const w = nee(o, { soort: "hoogte", waarde: 18.5 }, "0.0.0");
    expect(w.reden).toBe("weiger.lade.reden");
    expect(w.remedie).toBe("weiger.lade.remedie");
  });
  it("ladetoren: een niveau dat niet past: de remedie van het niveau, zoals in de basis bak", () => {
    const w = nee(voorbeeldRomp("ladetoren"), { soort: "niveau" }, "0.0.0");
    expect(w.reden).toBe("weiger.niveauhoogte.reden");
    expect(w.remedie).toBe("weiger.niveauhoogte.remedie");
  });
  it("zwenkniveaus: een niveau in een zwenkbak dat niet past: ook de eigen remedie", () => {
    // ZN1: de ruimte van een zwenkbak is 37,8 hoog: twee niveaus van 18,2 passen niet
    const w = nee(voorbeeldRomp("zwenk"), { soort: "niveau" }, "zwenkLinks~0.0.0");
    expect(w.reden).toBe("weiger.niveauhoogte.reden");
    expect(w.remedie).toBe("weiger.niveauhoogte.remedie");
    // TO1: in de toren blijft de remedie van de toren
    expect(nee(voorbeeldRomp("toren"), { soort: "niveau" }, "0.0.0").remedie).toBe("weiger.torenKaderHoogte.remedie");
  });
});

describe("LO1 (V553): het gereedschap Ladetoren weigert wat geen getal en geen bekende sluiting is", () => {
  const LT = voorbeeldRomp("ladetoren");
  it.each([NaN, Infinity, -Infinity, "60" as unknown as number])("de diepte %s: weigering ladetorenDiepte; het ontwerp verandert niet", (dm) => {
    const w = nee(LT, { soort: "ladetoren", dm }, "");
    expect(w.reden).toBe("weiger.ladetorenDiepte.reden");
    expect(w.remedie).toBe("weiger.ladetorenDiepte.remedie");
    expect(w.waarden).toMatchObject({ min: 30, max: 300 });
  });
  it.each([NaN, Infinity, 0, -5, "42" as unknown as number])("de hoogte van het ladevak %s: weigering ladetorenLade", (hoogte) => {
    const w = nee(LT, { soort: "ladetoren", lade: { hoogte } }, "");
    expect(w.reden).toBe("weiger.ladetorenLade.reden");
  });
  it("een onbekende sluiting: weigering ladetorenSluiting, met reden en remedie (nl en en)", () => {
    const w = nee(LT, { soort: "ladetoren", sluiting: "slot" as unknown as "penLus" }, "");
    expect(w.reden).toBe("weiger.ladetorenSluiting.reden");
    expect(tekst(NL, w.reden)).toBe("Deze sluiting bestaat niet bij de ladetoren.");
    expect(tekst(NL, w.remedie)).toBe("Kies geen sluiting of pen en lus.");
    tekst(EN, w.reden);
    tekst(EN, w.remedie);
  });
  it("wat het gereedschap aanvaardt, is te bewaren en weer te lezen", () => {
    for (const g of [{ dm: 80 }, { lade: {} }, { lade: { hoogte: 30 } }, { sluiting: "penLus" as const }, { dm: null, lade: null, sluiting: null }]) {
      const o = doe(LT, { soort: "ladetoren", ...g }, "");
      const terug = leesOntwerp(schrijfOntwerp(o));
      expect(terug.ok, JSON.stringify(g)).toBe(true);
    }
  });
});

describe("RP6: de melding basisMaat via de ene motor (MK4)", () => {
  it("het gereedschap Basis geeft het ontwerp; `pasToeMeldingen` geeft wat de app erbij meldt (welke maat veranderde)", () => {
    const naaidoos = voorbeeld("naaidoos");
    const g: Gereedschap = { soort: "basis", basis: "toren" };
    expect(isW(pasToe(naaidoos, g, ""))).toBe(false);
    expect(pasToeMeldingen(naaidoos, g, "")).toEqual([{ code: "basisMaat", waarden: { maten: "Ab, Db, n, H" } }]);
    expect(pasToeMeldingen(naaidoos, { soort: "basis", basis: "ladetoren" }, "")).toEqual([{ code: "basisMaat", waarden: { maten: "Li, Wi, Hi" } }]);
    expect(pasToeMeldingen(naaidoos, { soort: "basis", basis: "zwenk" }, "")).toEqual([{ code: "basisMaat", waarden: { maten: "hb, splitpen" } }]);
    expect(tekst(NL, "melding.basisMaat")).toContain("{maten}");
    expect(tekst(EN, "melding.basisMaat")).toContain("{maten}");
  });
  it("geen melding zonder wissel naar een basis met eigen maten, bij een ander gereedschap en bij een weigering", () => {
    const leeg = voorbeeld("leeg");
    expect(pasToeMeldingen(leeg, { soort: "basis", basis: "scharnier" }, "")).toEqual([]);
    expect(pasToeMeldingen(leeg, { soort: "niveau" }, "0.0.0")).toEqual([]);
    // RP6: terug met inhoud in een andere romp: geweigerd (`basisRompen`), dus geen melding
    const toren = doe(voorbeeldRomp("torenDeksel"), { soort: "bak" }, "laag2~0.0.0");
    expect(nee(toren, { soort: "basis", basis: "bak" }, "").reden).toBe("weiger.basisRompen.reden");
    expect(pasToeMeldingen(toren, { soort: "basis", basis: "bak" }, "")).toEqual([]);
  });
});

describe("ZN1, TO1, LO1 (MR15): het deksel van de basis bak op een nieuwe basis: een eigen reden en remedie per basis", () => {
  it.each([
    ["zwenk", "zwenkDeksel", "De zwenkbakken liggen op de doos: er is geen plaats voor een los deksel.", "Kies een klep of een dekseltje op een zwenkbak, of de basisdoos Bak."],
    ["toren", "torenDeksel", "De toren heeft zijn eigen dak of deksel.", "Kies dak of deksel bij de maten van de toren."],
    ["ladetoren", "ladetorenDeksel", "Een ladetoren heeft geen deksel.", "Kies de basisdoos Bak voor een los deksel."],
  ] as const)("%s: weigering %s", (naam, code, reden, remedie) => {
    const w = nee(voorbeeldRomp(naam), { soort: "deksel", aan: true }, "");
    expect(w.reden).toBe(`weiger.${code}.reden`);
    expect(tekst(NL, w.reden)).toBe(reden);
    expect(tekst(NL, w.remedie)).toBe(remedie);
    expect(tekst(EN, w.reden)).not.toMatch(/hinged/i);
    tekst(EN, w.remedie);
  });
  it("scharnier en magneet houden de tekst van de kast", () => {
    for (const basis of ["scharnier", "magneet"] as const) expect(nee(doe(voorbeeld("leeg"), { soort: "basis", basis }, ""), { soort: "deksel", aan: true }, "").reden).toBe("weiger.deksel.reden");
  });
});

describe("LO2: de remedie van ladeTorenWand noemt wat er in de dichte wand staat", () => {
  const LEEG = nieuw("ladetoren");
  it("een lade: \"Zet de lade aan de voorkant.\" (de tekst van LO2)", () => {
    const w = nee(LEEG, { soort: "lade", kant: "achter" }, "0.0.0");
    expect(w.reden).toBe("weiger.ladeTorenWand.reden");
    expect(tekst(NL, w.remedie)).toBe("Zet de lade aan de voorkant.");
  });
  it("een deurtje en een vrij gat: een eigen remedie zonder het woord lade", () => {
    const d = nee(LEEG, { soort: "deur", kant: "achter" }, "0.0.0");
    expect(d.reden).toBe("weiger.ladeTorenWand.reden");
    expect(d.remedie).toBe("weiger.ladeTorenWand.remedie.deur");
    expect(tekst(NL, d.remedie)).toBe("Zet het deurtje aan de voorkant.");
    expect(tekst(EN, d.remedie)).not.toMatch(/drawer/i);
    const gat = nee(LEEG, { soort: "gat", gat: { kant: "links", vorm: { vorm: "cirkel", x: 40, y: 60, l: 20, b: 20 } } }, "0.0.0");
    expect(gat.remedie).toBe("weiger.ladeTorenWand.remedie.gat");
    expect(tekst(NL, gat.remedie)).toBe("Zet het gat aan de voorkant.");
    expect(tekst(EN, gat.remedie)).not.toMatch(/drawer/i);
  });
  it("de melding uit een bestand noemt alle drie en zegt niet alleen \"de lade\"", () => {
    expect(tekst(NL, "melding.ladetoren-ladeTorenWand")).toContain("Zet het aan de voorkant van de romp.");
    expect(tekst(EN, "melding.ladetoren-ladeTorenWand")).not.toMatch(/Put the drawer/);
  });
});

describe("RP3 (KB1): een blok in twee scharnieren weigert de kern zelf (INV5), niet alleen de test", () => {
  it("de voorbeelden met fasen: geen blok in twee scharnieren; een blok dat er een tweede keer in staat: INV5 meldt het met de twee scharnieren", () => {
    const o = doe(doe(voorbeeldRomp("torenDeksel"), { soort: "dek", dek: { soort: "klep", kant: "achter" } }, "laag2~0.0.0"), { soort: "lade", kant: "voor" }, "0.0.0");
    const r = berekenTemplate(o);
    expect(blokkenInTweeScharnieren(r)).toEqual([]);
    expect(invarianten(r, ["INV5"])).toEqual([]);
    const dubbel = { ...r, scharnieren: r.scharnieren!.map((s) => (s.id === HELFT_B ? { ...s, blokken: [...s.blokken, "laag2~KL1a"] } : s)) };
    expect(blokkenInTweeScharnieren(dubbel)).toEqual([{ blok: "laag2~KL1a", scharnieren: [HELFT_B, "laag2~klep.0.0.0"] }]);
    expect(invarianten(dubbel, ["INV5"]).map((x) => x.fout)).toContain(`KB1: blok laag2~KL1a staat in twee scharnieren (${HELFT_B} en laag2~klep.0.0.0)`);
    for (const naam of ["ladetoren", "zwenk", "toren"] as const) expect(blokkenInTweeScharnieren(berekenTemplate(voorbeeldRomp(naam))), naam).toEqual([]);
  });
});

describe("SI1 (V560): de controles op botsing en buitenmaat rekenen met plaat plus vulling, bij elke basis", () => {
  const KLEP = doe(doe(voorbeeld("leeg"), { soort: "dek", dek: { soort: "klep", kant: "achter" } }, "0.0.0"), { soort: "vulling", dikte: 5 }, "0.0.0");
  it("basis bak (geen KB5): INV1 ziet een vulling die in haar plaat zit, INV6 een vulling die boven de buitenmaat uitkomt", () => {
    const r = berekenTemplate(KLEP);
    expect(kb5Van(r)).toBeNull();
    expect(invarianten(r)).toEqual([]);
    const v = r.blokken.find((b) => b.code === "vulling")!;
    // rechtstreeks in de berekende blokken (RP4: buiten de afgeleide maten om): de vulling 1 in haar plaat
    const inPlaat = { ...r, blokken: r.blokken.map((b) => (b.id === v.id ? { ...b, min: [b.min[0], b.min[1] - 1, b.min[2]] as typeof b.min } : b)) };
    expect(invarianten(inPlaat, ["INV1"]).some((x) => x.fout.includes(v.id))).toBe(true);
    // de vulling 20 dik: zij steekt boven de doos uit
    const hoog = { ...r, blokken: r.blokken.map((b) => (b.id === v.id ? { ...b, max: [b.max[0], b.max[1] + 20, b.max[2]] as typeof b.max } : b)) };
    expect(invarianten(hoog, ["INV6"]).map((x) => x.fout.split(":")[0])).toEqual(["hoogte"]);
  });
  it("basis bak met een los deksel: INV5 ziet een vulling die onder het deksel in de weg zit", () => {
    const o = doe(doe(doe(voorbeeld("leeg"), { soort: "deksel", aan: true }, ""), { soort: "dek", dek: { soort: "klep", kant: "achter" } }, "0.0.0"), { soort: "vulling" }, "0.0.0");
    const r = berekenTemplate(o);
    expect(invarianten(r)).toEqual([]);
    const v = r.blokken.find((b) => b.code === "vulling")!;
    // de vulling 60 breder dan de doos: het deksel (de rand) kan er niet langs omhoog
    const breed = { ...r, blokken: r.blokken.map((b) => (b.id === v.id ? { ...b, max: [b.max[0] + 60, b.max[1], b.max[2]] as typeof b.max } : b)) };
    // INV5 zelf (niet INV1: de vulling ligt boven de wanden en overlapt er dicht geen): de klep draait met haar vulling
    // tegen de wand (zonder de vulling in de beweging blijft de vulling liggen en ziet INV5 niets)
    expect(invarianten(breed, ["INV1"])).toEqual([]);
    expect(invarianten(breed, ["INV5"]).map((x) => x.fout)).toContain("scharnier klep.0.0.0: C2 en vulling.KL1a botsen bij 1°");
  });
  it("KB5 telt de vulling mee: twee gevulde kleppen op de zwenkbakken die naar elkaar open draaien (uit een bestand) botsen met hun vulling", () => {
    const Z = voorbeeldRomp("zwenk");
    const bak = (kant: "links" | "rechts", vulling?: number) => ({ ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ dek: { soort: "klep" as const, kant, ...(vulling ? { vulling } : {}) } }] } } });
    const met = (vulling?: number): Ontwerp => ({ ...Z, modulair: { ...Z.modulair!, rompen: { zwenkLinks: bak("rechts", vulling), zwenkRechts: bak("links", vulling) } } });
    const gevuld = (kb5Van(berekenTemplate(met(5))) ?? []).filter((x) => /vulling/.test(x.a + x.b));
    expect(gevuld.map((x) => [x.a, x.b].sort().join(" en "))).toContain("zwenkLinks~vulling.KL1a en zwenkRechts~vulling.KL1a");
    const paar = gevuld.find((x) => /zwenkLinks~vulling/.test(x.a + x.b) && /zwenkRechts~vulling/.test(x.a + x.b))!;
    expect(paar.diep).toBeGreaterThan(1.9);
    expect(paar.deel).toContain("fase 2");
    // zonder vulling bestaat dat paar niet: het is de vulling die geteld wordt
    expect((kb5Van(berekenTemplate(met())) ?? []).filter((x) => /vulling/.test(x.a + x.b))).toEqual([]);
  });
});

describe("SI3 (V558): het bord van het etiketvak heeft een naam in de stuklijst", () => {
  /** De naam zoals de stuklijst en de handleiding hem zoeken (`deelNaamVan`): de eigen sleutel, deel.<template>.<code>, deel.<code>. */
  const naamVan = (taal: "nl" | "en", template: string, p: { code: string; naam?: string }) => {
    for (const s of [p.naam, `deel.${template}.${p.code}`, `deel.${p.code}`]) if (s && vertaal(taal, s as never) !== s) return vertaal(taal, s as never);
    return undefined;
  };
  it("de Lege basisdoos met een etiketvak voor en voetjes: EV1 heet \"Bord etiketvak\", VJ \"Voetje (3 lagen per voetje)\"; elke plaat heeft een naam (nl en en)", () => {
    const o = doe(doe(voorbeeld("leeg"), { soort: "etiketvak", kant: "voor" }, "0.0.0"), { soort: "voetjes", voetjes: { soort: "blokjes" } }, "");
    const r = berekenTemplate(o);
    const ev = r.karton.find((p) => p.code === "EV1")!;
    expect(ev).toBeDefined();
    expect(naamVan("nl", "modulair", ev)).toBe("Bord etiketvak");
    expect(naamVan("en", "modulair", ev)).toBe("Label holder board");
    expect(naamVan("nl", "modulair", r.karton.find((p) => p.code === "VJ")!)).toBe("Voetje (3 lagen per voetje)");
    for (const p of r.karton) for (const taal of ["nl", "en"] as const) expect(naamVan(taal, "modulair", p), `${p.code} ${taal}`).toBeTruthy();
  });
  it("twee soorten etiketvak (EV1 en EV2) hebben beide een naam", () => {
    let o = doe(voorbeeld("leeg"), { soort: "etiketvak", kant: "voor" }, "0.0.0");
    o = doe(o, { soort: "niveau" }, "0.0.0");
    const r = berekenTemplate(o);
    for (const p of r.karton.filter((x) => /^EV\d/.test(x.code))) expect(naamVan("nl", "modulair", p)).toBe("Bord etiketvak");
  });
});

describe("SI2 (V537): BC31 telt de voetjes mee, ook gekochte en onder de kastplaat K1; haar grens wordt niet ruimer", () => {
  /** Rechtstreeks in de beelden: alle voetjes weg op één na, en dat ene 5 × 5 (25 mm², onder de grens van 100 mm²). */
  const opEenPunt = (m: Beeldmodel): Beeldmodel => ({
    ...m,
    stappen: m.stappen.map((s) => ({
      ...s,
      beelden: s.beelden.map((b) => {
        const voet = b.delen.filter((d) => d.blok.groep === "voetje");
        if (!voet.length) return b;
        const laag = Math.min(...voet.map((d) => d.blok.min[1]));
        const een = voet.find((d) => d.blok.min[1] === laag)!;
        const { vol: _vol, ...rest } = een;
        void _vol;
        const klein = { ...rest, blok: { ...een.blok, max: [een.blok.min[0] + 5, een.blok.max[1], een.blok.min[2] + 5] as Vec3 } };
        return { ...b, delen: [...b.delen.filter((d) => d.blok.groep !== "voetje"), klein] };
      }),
    })),
  });
  it.each([
    ["blokjes onder de basis bak", "bak", { soort: "blokjes" }],
    ["gekochte voetjes onder de basis bak", "bak", { soort: "gekocht" }],
    ["gekochte voetjes onder de kastplaat K1 (basis scharnier)", "scharnier", { soort: "gekocht" }],
    ["blokjes onder de kastplaat K1 (basis magneet)", "magneet", { soort: "blokjes" }],
  ] as const)("%s: de beelden rusten op een vlak; staat de doos op één voetje van 5 × 5, dan meldt BC31 het", (_naam, basis, voetjes) => {
    const kaal = basis === "bak" ? voorbeeld("leeg") : doe(voorbeeld("leeg"), { soort: "basis", basis }, "");
    const o = doe(kaal, { soort: "voetjes", voetjes }, "");
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    expect(alleBeelden(m).some((b) => b.delen.some((d) => d.blok.groep === "voetje"))).toBe(true);
    expect(bc31(m)).toEqual([]);
    // de voetjes tellen: met één voetje van 25 mm² staat de doos op een punt (zonder de voetjes te tellen zou zij op haar bodem rusten)
    const fout = bc31(opEenPunt(m));
    expect(fout.length).toBeGreaterThan(0);
    // en zonder voetjes in de beelden is er niets te melden: het is het voetje dat geteld wordt
    const zonder: Beeldmodel = { ...m, stappen: m.stappen.map((s) => ({ ...s, beelden: s.beelden.map((b) => ({ ...b, delen: b.delen.filter((d) => d.blok.groep !== "voetje") })) })) };
    expect(bc31(zonder)).toEqual([]);
  });
});

describe("EG2 (V562): een lade-module zet, zoals het gereedschap Lade, een vast dek op de cel eronder (LC2); verder verandert er buiten de cel niets", () => {
  const TWEE = doe(voorbeeld("leeg"), { soort: "niveau" }, "0.0.0");
  const MET_LADE = doe(TWEE, { soort: "lade", kant: "voor" }, "0.0.1");
  const bewaar = (o: Ontwerp, pad: string, naam: string): EigenModule => {
    const uit = bewaarAlsModule(o, pad, naam);
    if (isW(uit)) throw new Error(`weigering: ${uit.reden}`);
    return uit.module;
  };
  it("een lade-module boven een cel ZONDER dek: niveau 1 krijgt het vaste dek; het ontwerp is gelijk aan dat van het gereedschap Lade", () => {
    const niveaus = (o: Ontwerp) => o.modulair!.ruimte.inhoud["0.0"]!;
    expect(niveaus(TWEE)[0]!.dek).toBeUndefined();
    const lade = bewaar(MET_LADE, "0.0.1", "Lade");
    const uit = plaatsModule(TWEE, lade, "0.0.1");
    if (isW(uit)) throw new Error(`weigering: ${uit.reden}`);
    expect(niveaus(uit)[0]!.dek).toEqual({ soort: "vast" });
    expect(niveaus(uit)[1]!.module).toMatchObject({ soort: "lade", kant: "voor" });
    expect(JSON.stringify(uit)).toBe(JSON.stringify(MET_LADE));
  });
  it("een module zonder lade (\"Bak met lussen\" in de Lege basisdoos): alles buiten `modulair.ruimte` van de cel blijft gelijk", () => {
    const bak = bewaar(voorbeeld("naaidoos"), "0.0.1", "Bak met lussen");
    const leeg = voorbeeld("leeg");
    const uit = plaatsModule(leeg, bak, "0.0.0");
    if (isW(uit)) throw new Error(`weigering: ${uit.reden}`);
    const { modulair: m1, ...rest1 } = uit;
    const { modulair: m0, ...rest0 } = leeg;
    expect(rest1).toEqual(rest0);
    const { ruimte: r1, ...basis1 } = m1!;
    const { ruimte: r0, ...basis0 } = m0!;
    expect(basis1).toEqual(basis0);
    expect(r1.vakindeling).toEqual(r0.vakindeling);
    expect(Object.keys(r1.inhoud)).toEqual(["0.0"]);
    expect(r1.inhoud["0.0"]!.length).toBe(1);
  });
});

describe("RP5 (V520): een romp met een eigen inhoud is een eigen soort, ook in de onderdelen van de ladetoren en de zwenkniveaus", () => {
  const delenVan = (o: Ontwerp) => {
    const r = berekenTemplate(o);
    const od = onderdelenVan(r, handleidingVlakken(o, r));
    return { r, od, lijst: od.onderdelen.filter((d) => d.soort === "bak").map((d) => `${d.id}:${NL[d.naam ?? ""] ?? d.naam}×${d.exemplaren.length || 1}`) };
  };
  it("ladetoren: gelijke rompen: \"Romp\" × 2; een rechter romp met een andere inhoud: \"Romp links\" en \"Romp rechts\", elk één keer", () => {
    const LT = voorbeeldRomp("ladetoren");
    expect(delenVan(LT).lijst).toEqual(["midden:Middendeel×1", "bak:Romp×2"]);
    // de bovenste lade van de rechter romp weg: twee soorten (V552: de codes van rechts krijgen R)
    const anders = doe(LT, { soort: "gum" }, "rompRechts~0.0.4");
    const { r, od, lijst } = delenVan(anders);
    expect(r.modulair!.ladetoren!.soorten.length).toBe(2);
    expect(lijst).toEqual(["midden:Middendeel×1", "bak:Romp links×1", "rompRechts:Romp rechts×1"]);
    expect(od.fouten).toEqual([]);
    // elk blok van de rechter romp (buiten haar lades en ladeplanken) hoort bij "Romp rechts"
    const rechts = new Set(od.onderdelen.find((d) => d.id === "rompRechts")!.blokken);
    expect([...rechts].every((id) => id.startsWith("rompRechts~"))).toBe(true);
    expect(od.onderdelen.find((d) => d.id === "bak")!.blokken.some((id) => id.startsWith("rompRechts~"))).toBe(false);
    expect(invarianten(r)).toEqual([]);
    expect(() => handleidingStappen(anders, r)).not.toThrow();
    for (const s of ["onderdeel.ladetorenRompLinks", "onderdeel.ladetorenRompRechts", "lid.ladetorenRompLinks", "lid.ladetorenRompRechts"]) expect(tekst(EN, s).length).toBeGreaterThan(3);
    expect(tekst(NL, "onderdeel.ladetorenRompLinks")).toBe("Romp links");
    expect(tekst(NL, "onderdeel.ladetorenRompRechts")).toBe("Romp rechts");
  });
  it("zwenkniveaus: gelijke bakken: \"Zwenkbak\" × 2; een rechter bak met een andere inhoud: \"Zwenkbak links\" en \"Zwenkbak rechts\"", () => {
    const ZD = voorbeeldRomp("zwenk");
    expect(delenVan(ZD).lijst).toEqual(["bak:Doos×1", "zwenkbak:Zwenkbak×2"]);
    const anders = doe(ZD, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "zwenkRechts~");
    const { r, od, lijst } = delenVan(anders);
    expect(r.modulair!.zwenk!.soorten.length).toBe(3);
    expect(lijst).toEqual(["bak:Doos×1", "zwenkbak:Zwenkbak links×1", "zwenkRechts:Zwenkbak rechts×1"]);
    expect(od.fouten).toEqual([]);
    expect(od.onderdelen.find((d) => d.id === "zwenkRechts")!.blokken.every((id) => id.startsWith("zwenkRechts~"))).toBe(true);
    expect(od.onderdelen.find((d) => d.id === "zwenkbak")!.blokken.every((id) => id.startsWith("zwenkLinks~"))).toBe(true);
    expect(invarianten(r)).toEqual([]);
    expect(() => handleidingStappen(anders, r)).not.toThrow();
    expect(tekst(NL, "onderdeel.zwenkBakLinks")).toBe("Zwenkbak links");
    expect(tekst(NL, "onderdeel.zwenkBakRechts")).toBe("Zwenkbak rechts");
    for (const s of ["onderdeel.zwenkBakLinks", "onderdeel.zwenkBakRechts", "lid.zwenkBakLinks", "lid.zwenkBakRechts"]) expect(tekst(EN, s).length).toBeGreaterThan(3);
  });
});

describe("LO1 (H11.4, GV1): de tussenbodem boven de lade onderin het middendeel is bekleed", () => {
  const MET = doe(voorbeeldRomp("ladetoren"), { soort: "ladetoren", lade: {} }, "");
  it("NT heeft een eigen vlak (zoals de ladeplank: boven, onder en de voorrand in het zicht), met een uitslag en papier", () => {
    const r = berekenTemplate(MET);
    const nt = r.blokken.find((b) => b.id === "NT")!;
    expect(nt).toBeDefined();
    const vlakken = r.bekleding.filter((v) => v.blokken.some((z) => z.id === "NT"));
    expect(vlakken.map((v) => v.id)).toEqual(["midden.tussenbodem"]);
    const v = vlakken[0]!;
    expect(v.blokken).toEqual([{ id: "NT", zijde: "buiten", alleen: ["boven", "onder", "voor"] }]);
    // LO1: de tussenbodem = de breedte × de diepte van binnen: 164,5 × 58, t = 2 (V623)
    expect(v.maat).toEqual({ Lo: 164.5, Wo: 58, Ho: 2 });
    expect(v.extra?.legplank).toMatchObject({ lengte: 164.5, diepte: 58, t: 2, aantal: 1 });
    // GV1: het middendeel is binnen in één stuk bekleed vóór de tussenbodem erin komt: midden.binnen blijft de hele nis
    expect(r.bekleding.find((x) => x.id === "midden.binnen")!.blokken.some((z) => z.id === "NT")).toBe(false);
    const vl = handleidingVlakken(MET, r);
    const od = onderdelenVan(r, vl);
    expect(od.fouten).toEqual([]);
    const uitslag = uitslagenPerVlak(MET, vl, handleidingBlokken(r)).find((u) => u.vlak.id === "midden.tussenbodem");
    expect(uitslag?.opties[0]?.delen.length).toBeGreaterThan(0);
    expect(invarianten(r)).toEqual([]);
    expect(() => handleidingStappen(MET, r)).not.toThrow();
    for (const s of ["vlak.midden.tussenbodem"]) {
      tekst(NL, s);
      tekst(EN, s);
    }
  });
  it("zonder lade onderin: geen tussenbodem en geen vlak (het voorbeeld Ladetoren verandert niet)", () => {
    const r = berekenTemplate(voorbeeldRomp("ladetoren"));
    expect(r.blokken.some((b) => b.id === "NT")).toBe(false);
    expect(r.bekleding.some((v) => v.id === "midden.tussenbodem")).toBe(false);
  });
});
