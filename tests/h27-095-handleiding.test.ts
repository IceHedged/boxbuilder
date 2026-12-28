// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap E (MT50, MT54): de handleiding van 27.29 op de nieuwe
// ontwerpen (tests/helpers/ontwerpen-095.ts). De volgorde van de recepten per functie (LR ruimte in een lade, FP
// frontplaat, LN lade in een losse bak, LK lades boven elkaar), de zinnen in nl en en, B8 (lusje en knop ná de
// frontplaat), MT54 (INV5 en KB open en dicht) en V474 (de matrixhash van één oude reeks, met naam en reden). Het zware
// deel (de beeldcontroles per ontwerp) staat in tests/h27-095-handleiding.zwaar.test.ts.
import { describe, expect, it } from "vitest";
import { lkDoos, nieuweOntwerpen095 } from "./helpers/ontwerpen-095";
import { BEKEND_090, HERSCHREVEN_095, leesMatrixHash } from "./helpers/composities";
import { handleidingStappen, type HStap } from "../src/boxbuilder/kern/handleiding";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { standVan } from "../src/boxbuilder/kern/stand";
import { botsingVan } from "../src/boxbuilder/kern/botsing";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import { isWeigering, pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { PROEF_ZINNEN } from "../src/boxbuilder/kern/instructie/handeling";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;
const ontwerpen = nieuweOntwerpen095();
const ontwerp = (naam: string) => ontwerpen.find(([n]) => n === naam)![1];
const cache = new Map<string, { r: TemplateResultaat; st: HStap[] }>();
const van = (naam: string) => {
  if (!cache.has(naam)) {
    const o = ontwerp(naam);
    const r = berekenTemplate(o);
    cache.set(naam, { r, st: handleidingStappen(o, r) });
  }
  return cache.get(naam)!;
};
const ids = (naam: string) => van(naam).st.map((s) => s.id);
const plek = (naam: string, id: string | RegExp) => {
  const i = ids(naam).findIndex((x) => (typeof id === "string" ? x === id : id.test(x)));
  expect(i, `${naam}: ${String(id)}`).toBeGreaterThanOrEqual(0);
  return i;
};
const stap = (naam: string, id: string) => van(naam).st.find((s) => s.id === id)!;
const sv = (naam: string, id: string) => onderdelenVan(van(naam).r).samenvoegingen.find((s) => s.id === id)!;
/** De velden {x} van een zin. */
const velden = (t: string) => [...t.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const gr = (x: Record<string, unknown>) => x as unknown as Gereedschap;

describe("stap E: elk nieuw ontwerp heeft een handleiding zonder melding", () => {
  // (de lade op niveau 2 van de bak, V96: de cel van niveau 1 eronder is niet bereikbaar, een melding die er al was)
  const verwacht: Record<string, string[]> = { "ruimte te laag": ["ladeInhoud"], "lade in een bak niveau 2": ["niet-bereikbaar"], "lade in een bak dikte 1,5": ["niet-bereikbaar"] };
  it.each(ontwerpen.map(([n]) => n))("%s: geen andere melding, de stappen eindigen met klaar", (naam) => {
    expect(van(naam).r.meldingen.map((m) => m.code)).toEqual(verwacht[naam] ?? []);
    expect(ids(naam).at(-1)).toBe("klaar");
  });
});

describe("LR1–LR3: de lade, haar steunen en schotten, de bakjes, dan lade passen", () => {
  it.each(["ruimte bakje", "ruimte twee niveaus", "ruimte twee vakken", "frontplaat ruimte bakje"])("%s: lade binnen → bakje passen in de lade → lade passen", (naam) => {
    const binnen = plek(naam, /^lade\.binnen:/);
    const passen = plek(naam, "samen.ladePassen");
    // MR24: elk bakje in de lade (de gastheer is de lade) komt ná de lade en vóór "lade passen"
    const inDeLade = onderdelenVan(van(naam).r).samenvoegingen.filter((s) => s.cel && s.delen[0]?.startsWith("lade"));
    expect(inDeLade.length).toBeGreaterThan(0);
    for (const s of inDeLade) {
      const i = plek(naam, `samen.${s.id}`);
      expect(i, s.id).toBeGreaterThan(binnen);
      expect(i, s.id).toBeLessThan(passen);
    }
  });
  it("ruimte twee niveaus: de steunen in de lade vóór het bakje; de uitleg noemt DR2 (een richel vraagt een cel van 27)", () => {
    const steunen = plek("ruimte twee niveaus", "samen.steunenPlaatsen.lade.1");
    expect(steunen).toBeGreaterThan(plek("ruimte twee niveaus", /^lade\.binnen:/));
    expect(steunen).toBeLessThan(plek("ruimte twee niveaus", "samen.bakPassen.losseBak2"));
    const u = sv("ruimte twee niveaus", "steunenPlaatsen.lade.1").uitleg!;
    expect(u.sleutel).toMatch(/^samen\.steunenPlaatsen\.uitleg\.\w+Lade$/);
    expect(NL[u.sleutel]).toContain("27 mm");
    expect(EN[u.sleutel]).toContain("27 mm");
  });
  it("de steunen in een bak houden hun oude uitleg (G22)", () => {
    expect(sv("ruimte twee niveaus", "steunenPlaatsen.bak.1").uitleg!.sleutel).not.toMatch(/Lade$/);
  });
  it("LR2, V448: een te lage lade geeft de melding ladeInhoud (met vak en niveau, in nl en en); de handleiding blijft heel", () => {
    const { r, st } = van("ruimte te laag");
    const m = r.meldingen.filter((x) => x.code === "ladeInhoud");
    expect(m).toEqual([{ code: "ladeInhoud", waarden: { vak: 1, niveau: 1 } }]);
    for (const t of [NL, EN]) expect(velden(t["melding.ladeInhoud"]!)).toEqual(["niveau", "vak"]);
    expect(NL["melding.ladeInhoud.remedie"] && EN["melding.ladeInhoud.remedie"]).toBeTruthy();
    expect(st.at(-1)!.id).toBe("klaar");
  });
});

describe("FP1–FP3, B8: frontplaat passen ná lade passen; lusje en knop daarna", () => {
  it.each(["frontplaat lusje", "frontplaat knop", "frontplaat dikte 1,5", "frontplaat dikte 4 knop", "frontplaat ruimte bakje"])("%s: frontplaat bekleed, lade passen → frontplaat passen", (naam) => {
    expect(plek(naam, "frontplaat.front:lade.front")).toBeLessThan(plek(naam, "samen.ladePassen"));
    expect(plek(naam, "samen.ladePassen")).toBeLessThan(plek(naam, "samen.frontplaatPassen"));
    expect(sv(naam, "frontplaatPassen").frontplaat).toEqual({ gastheer: "bak" });
  });
  it.each(["frontplaat lusje", "frontplaat dikte 1,5", "frontplaat ruimte bakje"])("%s: B8, het lusje ná frontplaat passen (door plaat en front)", (naam) => {
    const lusje = plek(naam, "lade.lusje");
    expect(lusje).toBe(plek(naam, "samen.frontplaatPassen") + 1);
    expect(stap(naam, "lade.lusje").naFrontplaat).toBe(true);
    // geen lusje meer vóór het binnenvel van de lade
    expect(ids(naam).filter((x) => x === "lade.lusje")).toHaveLength(1);
  });
  it.each(["frontplaat knop", "frontplaat dikte 4 knop"])("%s: B8, de knop ná frontplaat passen (de pen door plaat en front)", (naam) => {
    expect(plek(naam, "lade.knop")).toBe(plek(naam, "samen.frontplaatPassen") + 1);
    expect(stap(naam, "lade.knop").naFrontplaat).toBe(true);
    expect(ids(naam).filter((x) => x === "lade.knop")).toHaveLength(1);
  });
  it("FP3: de uitleg van frontplaat passen noemt de maat letterlijk (nl) en de lade dicht, drogen onder gewicht", () => {
    expect(NL["samen.frontplaatPassen.uitleg"]).toContain("Controleer de maat van de frontplaat tegen de opening: rondom 3 mm over de opening.");
    expect(sv("frontplaat lusje", "frontplaatPassen").uitleg!.sleutel).toBe("samen.frontplaatPassen.uitleg");
    for (const k of ["beeld.frontplaatMaat", "beeld.frontplaatMaatVol", "beeld.frontplaatLijm", "beeld.frontplaatDrukken"]) {
      expect(NL[k], k).toBeTruthy();
      expect(velden(NL[k]!), k).toEqual(velden(EN[k]!));
    }
    expect(NL["beeld.frontplaatMaat"]).toContain("rondom 3 mm over de opening");
    expect(NL["beeld.frontplaatDrukken"]).toContain("lade dicht");
    expect(NL["beeld.frontplaatDrukken"]).toContain("gewicht");
    expect(PROEF_ZINNEN).toContain("beeld.frontplaatMaat");
    // herstel na de controle van stap G (G-13): een opening zo breed als de wand: niet "rondom 3 over de opening" (FP2)
    expect(PROEF_ZINNEN).toContain("beeld.frontplaatMaatVol");
  });
  it("B8: de zin van de gleuf noemt plaat en front (nl en en dezelfde velden)", () => {
    // V493 (stap G, blinde lezer G-2): de zin geeft ook de hoogte van de gleuf ({o}: van de onderrand); was zonder "o"
    expect(velden(NL["beeld.lusjeSnedeFrontplaat"]!)).toEqual(["front", "l", "o", "p", "plaat"]);
    // V493 (stap G, blinde lezer G-2): de zin geeft ook de hoogte van de gleuf ({o}: van de onderrand); was zonder "o"
    expect(velden(EN["beeld.lusjeSnedeFrontplaat"]!)).toEqual(["front", "l", "o", "p", "plaat"]);
  });
  it("lk 3 voor frontplaat: met meer lades noemt de kop de frontplaat", () => {
    expect(sv("lk 3 voor frontplaat", "frontplaatPassen.lade1").kop).toEqual({ sleutel: "samen.frontplaatPassen.kopMeer", sleutels: { onderdeel: "onderdeel.frontplaat1" } });
  });
  it("knopVoorklep: met een frontplaat geldt frontplaatVoorklep (de remedie met de halve maan helpt dan niet); zonder frontplaat zoals het was", () => {
    const sier = voorbeeld("sieradendoos");
    const knop = pasToe(sier, gr({ soort: "greep", greep: "knop" }), "0.0.0");
    if (isWeigering(knop)) throw new Error(knop.reden);
    const metFp = pasToe(knop, gr({ soort: "frontplaat" }), "0.0.0");
    if (isWeigering(metFp)) throw new Error(metFp.reden);
    const reden = (o: typeof sier) => {
      const x = pasToe(o, gr({ soort: "basis", basis: "magneet" }), "");
      return isWeigering(x) ? x.reden : "";
    };
    expect(reden(metFp)).toBe("weiger.frontplaatVoorklep.reden");
    expect(reden(knop)).toBe("weiger.knopVoorklep.reden");
  });
});

describe("LN1–LN3: lade passen in de bak vóór bak passen (MR24)", () => {
  it.each(["lade in een bak", "lade in een bak met een ruimte", "lade in een bak niveau 2", "lade in een bak dikte 1,5"])("%s: lade passen → de bak in de doos", (naam) => {
    const passen = plek(naam, "samen.ladePassen");
    expect(passen).toBeGreaterThan(plek(naam, /^losseBak\d*\.binnen:/));
    // (de bak in de doos is de laatste "bak passen"; een bakje in de lade komt ervóór, LR1 in LN1)
    expect(passen).toBeLessThan(ids(naam).length - 1 - [...ids(naam)].reverse().findIndex((x) => /^samen\.bakPassen\.losseBak\d*$/.test(x)));
  });
  it("de kop en de uitleg noemen de bak (nl en en); een lade in de doos houdt haar oude zin (G22)", () => {
    expect(sv("lade in een bak", "ladePassen").kop).toEqual({ sleutel: "samen.ladePassen.kopIn", sleutels: { gastheer: "gastheer.losseBak" } });
    expect(sv("lade in een bak", "ladePassen").uitleg).toEqual({ sleutel: "samen.ladePassen.uitlegIn", sleutels: { gastheer: "gastheer.losseBak" } });
    expect(sv("ruimte bakje", "ladePassen").kop).toEqual({ sleutel: "samen.ladePassen.kop" });
    expect(sv("ruimte bakje", "ladePassen").uitleg).toEqual({ sleutel: "samen.ladePassen.uitleg" });
    for (const k of ["samen.ladePassen.kopIn", "samen.ladePassen.kopMeerIn", "samen.ladePassen.uitlegIn", "beeld.schuifVoorIn", "beeld.schuifIn", "beeld.ladeLooptIn"]) {
      expect(velden(NL[k]!), k).toContain("gastheer");
      expect(velden(NL[k]!), k).toEqual(velden(EN[k]!));
    }
    expect(NL["samen.ladePassen.uitlegIn"]).toContain("vóór de bak in de doos gaat");
    expect(PROEF_ZINNEN).toContain("beeld.ladeLooptIn");
  });
  it("LN1: de spiegel op de strook in de wand van de bak heet zonder het blok van de wand (geen intern id in de kop, BC12)", () => {
    const s = van("lade in een bak niveau 2").st.filter((x) => /spiegel\.strook\./.test(x.id) && x.id.startsWith("losseBak"));
    expect(s.length).toBeGreaterThan(0);
    for (const x of s) expect(JSON.stringify(x.kop)).not.toMatch(/MC1|MB1/);
  });
  it("27.23, DI1: in een bak met een eigen dikte houdt de lade de dikte van het ontwerp (stuklijst en 3D gelijk, INV3)", () => {
    expect(invarianten(van("lade in een bak dikte 1,5").r, ["INV3"])).toEqual([]);
    const lb = van("lade in een bak dikte 1,5").r.karton.find((p) => p.code === "LB1")!;
    expect(lb.dikte).toBeUndefined();
  });
});

describe("LK1–LK3: legplanken plaatsen met de mal, vóór lade passen; de bovenplaat gelijk met de rand", () => {
  it.each(["lk 2 voor", "lk 3 voor", "lk 2 links", "lk 3 rechts", "lk 2 achter", "lk 3 achter", "lk 3 voor frontplaat"])("%s: legplank bekleed → legplanken plaatsen → lade passen", (naam) => {
    const plaatsen = plek(naam, "samen.legplankenPlaatsen");
    expect(plek(naam, "legplank.buiten:legplank")).toBeLessThan(plaatsen);
    expect(plaatsen).toBeGreaterThan(plek(naam, /^bak\.binnen:/));
    expect(plaatsen).toBeLessThan(plek(naam, /^samen\.ladePassen/));
  });
  it("lk 3 voor (LK1): de mal 157,5 × 41,5 bij de stap; de uitleg noemt de bovenplaat (nl en en)", () => {
    const s = sv("lk 3 voor", "legplankenPlaatsen");
    expect(s.mallen).toEqual([{ lengte: 157.5, breedte: 41.5 }]);
    expect(van("lk 3 voor").r.hulpmiddelen).toContainEqual({ code: "mal", lengte: 157.5, breedte: 41.5, aantal: 1 });
    // V443 (herstel na de controle van stap D/E): de sleutel heet nu samen.ladeplankenPlaatsen.uitlegBoven (de zin noemt
    // de ladeplank, niet de legplank van O5); de eis (gelijk met de rand) blijft
    expect(s.uitleg).toEqual({ sleutel: "samen.ladeplankenPlaatsen.uitlegBoven", waarden: { h: "41,5" } });
    expect(NL["samen.ladeplankenPlaatsen.uitlegBoven"]).toContain("gelijk met de rand");
    expect(EN["samen.ladeplankenPlaatsen.uitlegBoven"]).toContain("flush with the rim");
    expect(velden(NL["hulp.malMaat"]!)).toEqual(["maat"]);
    expect(velden(EN["hulp.malMaat"]!)).toEqual(["maat"]);
  });
  it("LK1: één opening over de groep: het buitenvel van de bak heeft aan de kant van de lades één opening", () => {
    const v = van("lk 3 voor").r.bekleding.find((x) => x.id === "bak.buiten")!;
    expect((v.openingen ?? []).filter((o) => o.wand === "voor")).toHaveLength(1);
  });
});

describe("MT54: INV5 en KB in de stand open en dicht, 0 per ontwerp", () => {
  it.each(ontwerpen.map(([n]) => n))("%s", (naam) => {
    const { r } = van(naam);
    expect(invarianten(r), "dicht").toEqual([]);
    expect(invarianten({ ...r, blokken: standVan(r, 1) }, ["INV1"]), "open").toEqual([]);
    const lades = Object.fromEntries((r.lades ?? []).map((l) => [l.id, 1]));
    for (const b of [botsingVan(r), botsingVan(r, lades)]) {
      if (!b) continue;
      expect(b.samen).toEqual({});
      expect(b.meldingen).toEqual([]);
    }
  });
});

describe("V474: de matrixhash van één oude reeks opnieuw geschreven, met naam en reden", () => {
  it("modulair-reeks086-029@standaard (een LK-groep sinds LK1): de nieuwe hash staat in de matrix, met de reden", () => {
    expect(Object.keys(HERSCHREVEN_095)).toEqual(["modulair-reeks086-029@standaard"]);
    const x = HERSCHREVEN_095["modulair-reeks086-029@standaard"]!;
    expect(x.reden).toContain("V474");
    expect((leesMatrixHash() ?? {})["modulair-reeks086-029@standaard"]).toEqual(x.hash);
  });
  // (aangepast in 0.9.7, stap C1: hier stond "blijven bekend (tot 0.9.6)" met negen ontwerpen in BEKEND_090)
  it("de negen oude ontwerpen van V276 zijn hersteld in 0.9.7 (V670): BEKEND_090 is leeg", () => {
    expect(BEKEND_090).toEqual({});
  });
  it("de doos van LK1 met 2 lades rechts is een LK-groep (de plank LG ertussen)", () => {
    expect(berekenTemplate(lkDoos(2, "rechts", [240, 150, 100])).karton.some((p) => p.code.startsWith("LG"))).toBe(true);
  });
});
