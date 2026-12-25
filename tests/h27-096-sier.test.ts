// H27, 27.31 SI1–SI3 (V536–V538, V558–V560; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): de sierkeuzes in de kern:
// de vulling (SI1), de voetjes (SI2) en het etiketvak (SI3): de delen, de stuklijst, het bestand, de weigeringen (code,
// reden en remedie in nl en en), de buitenmaat en de botsingscontrole. De voorbeelden met getallen staan in
// tests/h27-096.test.ts. Een oud ontwerp (zonder deze velden) verandert niet (G22).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { maakBoom } from "../src/boxbuilder/drie-d/boom";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { uitslagenPerVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { kb5Van } from "../src/boxbuilder/kern/botsing-baan";
import { hulpmiddelRegel } from "../src/boxbuilder/kern/bouwstenen/magneet";
import { handleidingBlokken, handleidingStappen, handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { bc31 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { BASIS } from "../src/boxbuilder/kern/modulair/basis";
import { dekVulling, ETIKET, VOETJES, VULLING, type Modulair } from "../src/boxbuilder/kern/modulair/boom";
import { pasToe, zetDoosMaat, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { ladetorenMaten, ladeUitsteek } from "../src/boxbuilder/kern/modulair/ladetoren";
import { etiketBord, etiketPlannen, etiketUitsteek, etiketVel, heeftSier, metSier, sierFouten, voetjeMaat, voetjesPlaatsen, vullingDikteGoed, vullingMaat, type SierCode } from "../src/boxbuilder/kern/modulair/sier";
import { voorbeeld, VOORBEELDEN, type VoorbeeldNaam } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { standBij, standVan } from "../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const doe = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isW(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const nee = (o: Ontwerp, g: Gereedschap, pad: string): string => {
  const x = pasToe(o, g, pad);
  if (!isW(x)) throw new Error("geen weigering");
  // elke weigering heeft een reden en een remedie van dezelfde code
  expect(x.remedie).toBe(x.reden.replace(/\.reden$/, ".remedie"));
  return x.reden.replace(/^weiger\./, "").replace(/\.reden$/, "");
};
const metModulair = (o: Ontwerp, f: (m: Modulair) => Modulair): Ontwerp => ({ ...o, modulair: f(o.modulair!) });
const meldingen = (o: Ontwerp) => berekenTemplate(o).meldingen.map((m) => m.code).filter((c) => c.startsWith("sier-"));
const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;

const LEEG = voorbeeld("leeg");
const SIER = voorbeeld("sieradendoos");
const KLEP = doe(LEEG, { soort: "dek", dek: { soort: "klep", kant: "achter" } }, "0.0.0");
const LOS = doe(LEEG, { soort: "dek", dek: { soort: "los" } }, "0.0.0");
const DEKSEL = doe(LEEG, { soort: "deksel", aan: true }, "");
const VOET: Gereedschap = { soort: "voetjes", voetjes: { soort: "blokjes" } };
const CODES: SierCode[] = ["vullingGreep", "vullingVenster", "vullingDek", "vullingDikte", "voetjesBasis", "voetjesKlein", "voetjesMaat", "etiketPast", "etiketBedekt", "etiketFront", "etiketKlein"];

describe("SI1–SI3: de getallen van de regel, de teksten en een oud ontwerp (G22)", () => {
  it("SI1–SI3: de vaste maten: vulling 3 (1 tot en met 5), 5 en 10; voetjes 10 × 10 op 10, 3 lagen, gekocht Ø 10 × 5; etiketvak 40 × 15, rand 15, bord 1, omslag 12, afstand 2", () => {
    expect(VULLING).toEqual({ dikte: 3, min: 1, max: 5, rand: 5, scharnier: 10 });
    expect(VOETJES).toEqual({ maat: 10, hoek: 10, lagen: 3, mal: 60, gekocht: { doorsnee: 10, hoogte: 5 } });
    expect(ETIKET).toEqual({ venster: { b: 40, h: 15 }, rand: 15, bord: 1, omslag: 12, afstand: 2, min: 10 });
    expect([1, 3, 5, 0.5, 5.5, NaN].map(vullingDikteGoed)).toEqual([true, true, true, false, false, false]);
    expect(etiketBord()).toMatchObject({ b: 70, h: 45 });
    expect(etiketVel({ b: 70, h: 45 })).toEqual({ lengte: 94, breedte: 69 });
    // V610: een smalle rand: de omslag is hoogstens de rand (anders valt hij over het venster)
    expect(etiketVel({ b: 50, h: 20 }, 5)).toEqual({ lengte: 60, breedte: 30 });
    expect(etiketUitsteek(0.2)).toBe(1.4);
  });

  it("elke weigering en elke melding van de sierkeuzes heeft een tekst in nl en en (reden en remedie)", () => {
    for (const c of [...CODES, "etiketLade"]) for (const s of [`weiger.${c}.reden`, `weiger.${c}.remedie`]) expect([NL[s]?.length ?? 0, EN[s]?.length ?? 0].every((n) => n > 5), s).toBe(true);
    for (const c of CODES) expect([NL[`melding.sier-${c}`]?.length ?? 0, EN[`melding.sier-${c}`]?.length ?? 0].every((n) => n > 5), c).toBe(true);
    for (const s of ["hulpmiddel.vulling", "hulpmiddel.voetje", "deel.VJ", "deel.EV#"]) expect(NL[s] && EN[s], s).toBeTruthy();
    // de teksten van de regel
    expect(NL["weiger.vullingVenster.reden"]).toBe("Een venster kan niet door de vulling.");
    expect(NL["weiger.vullingVenster.remedie"]).toBe("Haal het venster of de vulling weg.");
    expect(NL["weiger.etiketFront.remedie"]).toBe("Kies een frontplaat.");
    expect(NL["weiger.voetjesBasis.remedie"]).toBe("Kies voetjes bij een andere basis.");
  });

  it("G22: de voorbeelden hebben geen sierkeuze: geen fouten, en `metSier` geeft hetzelfde resultaat terug (hetzelfde object)", () => {
    for (const naam of Object.keys(VOORBEELDEN) as VoorbeeldNaam[]) {
      const o = voorbeeld(naam);
      expect([heeftSier(o), sierFouten(o)], naam).toEqual([false, []]);
    }
    const r = berekenTemplate(LEEG);
    expect(metSier(LEEG, r, () => undefined)).toBe(r);
    expect(r.modulair!.voetjes ?? r.modulair!.etiketvakken ?? r.modulair!.dekselVulling).toBeUndefined();
    expect(etiketPlannen(SIER)).toEqual({ plannen: [], fouten: [] });
  });

  it("G22: aan en weer uit geeft het oude ontwerp en het oude resultaat terug (vulling, voetjes, etiketvak)", () => {
    const paren: [Ontwerp, Gereedschap, string][] = [[KLEP, { soort: "vulling" }, "0.0.0"], [DEKSEL, { soort: "vulling" }, ""], [LEEG, VOET, ""], [LEEG, { soort: "etiketvak", kant: "voor" }, "0.0.0"]];
    for (const [o, g, pad] of paren) {
      const aan = doe(o, g, pad);
      expect(heeftSier(aan)).toBe(true);
      const uit = doe(aan, g.soort === "voetjes" ? { soort: "voetjes", voetjes: null } : g, pad);
      expect(uit.modulair).toEqual(o.modulair);
      expect(JSON.stringify(berekenTemplate(uit))).toBe(JSON.stringify(berekenTemplate(o)));
    }
  });

  it("het bestand: de velden gaan heen en terug; een oud bestand krijgt geen nieuw veld; een dikte van 6 en een onbekend voetje worden geweigerd", () => {
    let o = doe(doe(KLEP, { soort: "vulling", dikte: 4 }, "0.0.0"), { soort: "voetjes", voetjes: { soort: "gekocht", doorsnee: 12, hoogte: 4 } }, "");
    o = doe(o, { soort: "etiketvak", kant: "voor", venster: { b: 30, h: 12 }, rand: 10, plaats: { x: 20, y: 10 } }, "0.0.0");
    const terug = leesOntwerp(schrijfOntwerp(o));
    if (!terug.ok) throw new Error("niet gelezen");
    const n = terug.ontwerp.modulair!.ruimte.inhoud["0.0"]![0]!;
    expect([n.dek!.vulling, n.etiketvak, terug.ontwerp.modulair!.voetjes]).toEqual([4, { kant: "voor", venster: { b: 30, h: 12 }, rand: 10, plaats: { x: 20, y: 10 } }, { soort: "gekocht", doorsnee: 12, hoogte: 4 }]);
    const lade = doe(doe(SIER, { soort: "frontplaat", aan: true }, "0.0.0"), { soort: "etiketvak", venster: { b: 40, h: 10 } }, "0.0.0");
    const tl = leesOntwerp(schrijfOntwerp(lade));
    if (!tl.ok) throw new Error("niet gelezen");
    expect((tl.ontwerp.modulair!.ruimte.inhoud["0.0"]![0]!.module as { etiketvak?: unknown }).etiketvak).toEqual({ venster: { b: 40, h: 10 } });
    const df = leesOntwerp(schrijfOntwerp(doe(DEKSEL, { soort: "vulling" }, "")));
    expect(df.ok && df.ontwerp.modulair!.vulling).toBe(3);
    // een oud bestand: geen van de nieuwe velden erbij
    const oud = schrijfOntwerp(SIER);
    for (const veld of ['"vulling"', '"voetjes"', '"etiketvak"']) expect(oud).not.toContain(veld);
    const lo = leesOntwerp(oud);
    expect(lo.ok && heeftSier(lo.ontwerp)).toBe(false);
    // SI1: 1 tot en met 5; SI2: blokjes of gekocht
    const tekst = schrijfOntwerp(o);
    expect(leesOntwerp(tekst.replace('"vulling": 4', '"vulling": 6').replace('"vulling":4', '"vulling":6')).ok).toBe(false);
    expect(leesOntwerp(tekst.replace('"gekocht"', '"rubber"')).ok).toBe(false);
  });
});

describe("SI1: de vulling", () => {
  it("een klep en een dekseltje: het blok (papier, hoort bij de plaat), de regel onder Hulpmiddelen en het vel met omslag 15 + de vulling", () => {
    for (const [o, soort] of [[KLEP, "klep"], [LOS, "los"]] as const) {
      const gevuld = doe(o, { soort: "vulling", dikte: 5 }, "0.0.0");
      const r = berekenTemplate(gevuld);
      const s = r.modulair!.kleppen![0]!;
      const maat = vullingMaat({ lengte: s.lengte, breedte: s.breedte }, soort === "klep" ? "achter" : undefined);
      expect(s.vulling).toEqual({ dikte: 5, lengte: maat.lengte, breedte: maat.breedte });
      // SI1: een dekseltje heeft geen scharnierrand: 5 rondom
      if (soort === "los") expect([s.lengte - maat.lengte, s.breedte - maat.breedte]).toEqual([10, 10]);
      const blok = r.blokken.find((b) => b.code === "vulling")!;
      expect([blok.materiaal, blok.volgt, Math.round((blok.max[1] - blok.min[1]) * 1e6) / 1e6]).toEqual(["papier", s.exemplaren[0]!.blok, 5]);
      expect(s.exemplaren[0]!.blokken).toContain(blok.id);
      expect(r.hulpmiddelen!.find((h) => h.code === "vulling")).toMatchObject({ lengte: maat.lengte, breedte: maat.breedte, dikte: 5, aantal: 1 });
      const v = r.bekleding.find((x) => x.extra?.plaat?.vulling)!;
      expect(v.extra!.plaat).toMatchObject({ omslag: 20, vulling: 5 });
      expect([invarianten(r), onderdelenVan(r).fouten]).toEqual([[], []]);
      // de doos zelf wordt niet groter: de plaat ligt de dikte van de vulling lager
      expect(r.buitenmaat).toEqual(berekenTemplate(o).buitenmaat);
      expect(Math.max(...r.blokken.map((b) => b.max[1]))).toBeLessThanOrEqual(r.buitenmaat.hoogte);
    }
  });

  it("de regel in de stuklijst: \"Vulling 106,5 × 99,5 × 3\" (nl en en), met het aantal ervoor bij meer", () => {
    const tk = (taal: Record<string, string>) => ({ t: (s: string) => taal[s] ?? s, g: (x: number) => String(x).replace(".", ",") });
    const h = { code: "vulling", lengte: 106.5, breedte: 99.5, dikte: 3, aantal: 1 };
    expect(hulpmiddelRegel(h, tk(NL) as never)).toBe(`${NL["hulpmiddel.vulling"]} 106,5 × 99,5 × 3`);
    expect(hulpmiddelRegel({ ...h, aantal: 2 }, tk(EN) as never)).toBe(`2× ${EN["hulpmiddel.vulling"]} 106,5 × 99,5 × 3`);
  });

  it("vullingVenster: een venster in een gevuld dekseltje en een vulling op een dekseltje met een venster worden geweigerd", () => {
    const gevuld = doe(LOS, { soort: "vulling" }, "0.0.0");
    expect(nee(gevuld, { soort: "venster" }, "0.0.0")).toBe("vullingVenster");
    const venster = doe(LOS, { soort: "venster" }, "0.0.0");
    expect(nee(venster, { soort: "vulling" }, "0.0.0")).toBe("vullingVenster");
    // uit een bestand: gemeld, en de vulling wordt niet gebouwd (de plaat ligt niet lager)
    const beide = metModulair(venster, (m) => ({ ...m, ruimte: { ...m.ruimte, inhoud: { "0.0": [{ ...m.ruimte.inhoud["0.0"]![0]!, dek: { ...m.ruimte.inhoud["0.0"]![0]!.dek!, vulling: 3 } }] } } }));
    expect(dekVulling(beide.modulair!.ruimte.inhoud["0.0"]![0]!.dek)).toBe(0);
    expect(meldingen(beide)).toEqual(["sier-vullingVenster"]);
    const r = berekenTemplate(beide);
    expect(r.blokken.some((b) => b.code === "vulling")).toBe(false);
    expect(JSON.stringify({ ...r, meldingen: [] })).toBe(JSON.stringify({ ...berekenTemplate(venster), meldingen: [] }));
  });

  it("vullingGreep: een knop op een gevuld dek en een vulling op een dek met een knop worden geweigerd; de cyclus van de greep slaat de knop over", () => {
    const gevuld = doe(KLEP, { soort: "vulling" }, "0.0.0");
    expect(nee(gevuld, { soort: "greep", greep: "knop" }, "0.0.0")).toBe("vullingGreep");
    const knop = doe(KLEP, { soort: "greep", greep: "knop" }, "0.0.0");
    expect(nee(knop, { soort: "vulling" }, "0.0.0")).toBe("vullingGreep");
    let o = gevuld;
    for (let i = 0; i < 6; i++) {
      o = doe(o, { soort: "greep" }, "0.0.0");
      expect(o.modulair!.ruimte.inhoud["0.0"]![0]!.dek!.greep).not.toBe("knop");
    }
  });

  it("vullingDek: een vast dek en een schuifdeksel worden niet gevuld; een ander dek kiezen haalt de vulling weg; zonder dek: geenDek", () => {
    const vast = doe(LEEG, { soort: "dek", dek: { soort: "vast" } }, "0.0.0");
    expect(nee(vast, { soort: "vulling" }, "0.0.0")).toBe("vullingDek");
    expect(nee(doe(LEEG, { soort: "dek", dek: { soort: "schuif" } }, "0.0.0"), { soort: "vulling" }, "0.0.0")).toBe("vullingDek");
    // het gereedschap Dek zet een nieuw dek: de vulling van het oude dek gaat mee weg (geen stille fout)
    const anders = doe(doe(KLEP, { soort: "vulling" }, "0.0.0"), { soort: "dek", dek: { soort: "vast" } }, "0.0.0");
    expect([heeftSier(anders), sierFouten(anders)]).toEqual([false, []]);
    // uit een bestand: gemeld en niet gebouwd
    const fout = metModulair(vast, (m) => ({ ...m, ruimte: { ...m.ruimte, inhoud: { "0.0": [{ ...m.ruimte.inhoud["0.0"]![0]!, dek: { ...m.ruimte.inhoud["0.0"]![0]!.dek!, vulling: 3 } }] } } }));
    expect(meldingen(fout)).toEqual(["sier-vullingDek"]);
    expect(berekenTemplate(fout).blokken.some((b) => b.code === "vulling")).toBe(false);
    expect(nee(LEEG, { soort: "vulling" }, "0.0.0")).toBe("geenDek");
  });

  it("vullingDikte: 1 tot en met 5; daarbuiten geweigerd; null zet de standaard 3 terug; `aan: false` haalt haar weg", () => {
    for (const d of [0.5, 6, -1, NaN]) expect(nee(KLEP, { soort: "vulling", dikte: d }, "0.0.0")).toBe("vullingDikte");
    const dek = (o: Ontwerp) => o.modulair!.ruimte.inhoud["0.0"]![0]!.dek!;
    const een = doe(KLEP, { soort: "vulling", dikte: 1 }, "0.0.0");
    expect(dek(een).vulling).toBe(1);
    expect(dek(doe(een, { soort: "vulling", dikte: null }, "0.0.0")).vulling).toBe(3);
    expect("vulling" in dek(doe(een, { soort: "vulling", aan: false }, "0.0.0"))).toBe(false);
    expect(dek(doe(een, { soort: "vulling", aan: true }, "0.0.0")).vulling).toBe(1);
    // herstel na de controle: een dikte buiten 1 tot en met 5 in een ontwerp: gemeld en niet gebouwd (de plaat ligt niet lager)
    for (const d of [7, 0.5, NaN]) {
      const fout = metModulair(KLEP, (m) => ({ ...m, ruimte: { ...m.ruimte, inhoud: { "0.0": [{ ...m.ruimte.inhoud["0.0"]![0]!, dek: { ...m.ruimte.inhoud["0.0"]![0]!.dek!, vulling: d } }] } } }));
      expect(dekVulling(dek(fout)), String(d)).toBe(0);
      expect(meldingen(fout), String(d)).toEqual(["sier-vullingDikte"]);
      expect(JSON.stringify({ ...berekenTemplate(fout), meldingen: [] }), String(d)).toBe(JSON.stringify({ ...berekenTemplate(KLEP), meldingen: [] }));
    }
  });

  it("het deksel F van de basis bak: de vulling 5 binnen de rand, de doos 3 hoger, het kruisvel 2 × 3 groter; zonder deksel en bij de kast: vullingDek", () => {
    const o = doe(DEKSEL, { soort: "vulling" }, "");
    const r0 = berekenTemplate(DEKSEL);
    const r = berekenTemplate(o);
    const F = r.blokken.find((b) => b.code === "F")!;
    const v = r.blokken.find((b) => b.code === "vulling")!;
    expect([v.min[0] - F.min[0], F.max[0] - v.max[0], v.min[2] - F.min[2], F.max[2] - v.max[2], v.min[1] - F.max[1], v.max[1] - v.min[1]]).toEqual([5, 5, 5, 5, 0, 3]);
    expect(r.modulair!.dekselVulling).toEqual({ dikte: 3, lengte: F.max[0] - F.min[0] - 10, breedte: F.max[2] - F.min[2] - 10, blok: v.id });
    expect(r.buitenmaat).toEqual({ ...r0.buitenmaat, hoogte: r0.buitenmaat.hoogte + 3 });
    expect(r.hulpmiddelen!.find((h) => h.code === "vulling")).toMatchObject({ dikte: 3, aantal: 1 });
    const vel = (ont: Ontwerp, res: typeof r) => uitslagenPerVlak(ont, handleidingVlakken(ont, res), handleidingBlokken(res)).find((u) => u.vlak.id === "deksel.buiten")!.opties[0]!.delen[0]!;
    expect([vel(o, r).b - vel(DEKSEL, r0).b, vel(o, r).h - vel(DEKSEL, r0).h]).toEqual([6, 6]);
    expect(invarianten(r)).toEqual([]);
    expect(nee(LEEG, { soort: "vulling" }, "")).toBe("vullingDek");
    expect(nee(SIER, { soort: "vulling" }, "")).toBe("vullingDek");
    expect(nee(DEKSEL, { soort: "vulling", dikte: 7 }, "")).toBe("vullingDikte");
    // het deksel gaat weg terwijl de vulling er is: geweigerd; uit een bestand: gemeld en niet gebouwd
    expect(nee(o, { soort: "deksel", aan: false }, "")).toBe("vullingDek");
    const zonder = metModulair(LEEG, (m) => ({ ...m, vulling: 3 }));
    expect(meldingen(zonder)).toEqual(["sier-vullingDek"]);
    expect(berekenTemplate(zonder).buitenmaat).toEqual(berekenTemplate(LEEG).buitenmaat);
  });

  it("de botsingscontrole rekent met plaat plus vulling: de gevulde klep en het gevulde dekseltje gaan vrij open (INV5); de vulling draait met de klep mee", () => {
    const o = doe(KLEP, { soort: "vulling", dikte: 5 }, "0.0.0");
    const r = berekenTemplate(o);
    expect(invarianten(r)).toEqual([]);
    const open = standVan(r, standBij(r, 1));
    const plaat = open.find((b) => b.code.startsWith("KL"))!;
    const v = open.find((b) => b.code === "vulling")!;
    const dicht = r.blokken.find((b) => b.id === v.id)!;
    expect(Math.abs(v.min[1] - dicht.min[1]) + Math.abs(v.max[2] - dicht.max[2])).toBeGreaterThan(10);
    expect(plaat).toBeDefined();
    // onder een los deksel: de klep ligt de vulling lager en raakt het deksel niet
    const metDeksel = doe(doe(DEKSEL, { soort: "dek", dek: { soort: "klep", kant: "achter" } }, "0.0.0"), { soort: "vulling" }, "0.0.0");
    expect(invarianten(berekenTemplate(metDeksel))).toEqual([]);
  });
});

describe("SI2: de voetjes", () => {
  it("de blokjes: 4 × 3 lagen van t onder de bodem, elk 10 × 10; ze volgen de bodem (in de handleiding een eigen onderdeel, V607) en de doos staat 3 × t hoger", () => {
    const o = doe(LEEG, VOET, "");
    const r = berekenTemplate(o);
    const vj = r.blokken.filter((b) => b.code === "VJ");
    expect(vj.map((b) => [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]]).every((m) => m.join() === "10,2,10")).toBe(true);
    expect([Math.min(...vj.map((b) => b.min[1])), Math.max(...vj.map((b) => b.max[1]))]).toEqual([-6, 0]);
    expect(vj.every((b) => b.volgt === "A" && b.groep === "voetje" && b.materiaal === "karton")).toBe(true);
    expect(voetjeMaat(o)).toEqual({ soort: "blokjes", zijde: 10, hoogte: 6 });
    expect([invarianten(r), onderdelenVan(r).fouten]).toEqual([[], []]);
    // V607 (stap E): in de handleiding zijn de voetjes een eigen onderdeel (lagen lijmen, strook, plakken); `r.blokken` blijft
    expect(onderdelenVan(r).onderdelen.map((x) => x.id)).toEqual([...onderdelenVan(berekenTemplate(LEEG)).onderdelen.map((x) => x.id), "voetjes"]);
    // een andere kartondikte: 3 lagen van 3
    const dik = { ...o, instellingen: { ...o.instellingen, t: 3 } };
    expect(berekenTemplate(dik).buitenmaat.hoogte - berekenTemplate({ ...LEEG, instellingen: { ...LEEG.instellingen, t: 3 } }).buitenmaat.hoogte).toBe(9);
  });

  it("gekochte voetjes: geen karton, wel een regel onder Hulpmiddelen (\"4 voetjes Ø 10 × 5\") en de doos 5 hoger; een eigen maat Ø 12 × 4", () => {
    const o = doe(LEEG, { soort: "voetjes", voetjes: { soort: "gekocht" } }, "");
    const r = berekenTemplate(o);
    expect(r.karton.some((k) => k.code === "VJ")).toBe(false);
    const h = r.hulpmiddelen!.find((x) => x.code === "voetje")!;
    expect(h).toMatchObject({ lengte: 10, dikte: 5, aantal: 4 });
    const tk = { t: (s: string) => NL[s] ?? s, g: (x: number) => String(x).replace(".", ",") };
    expect(hulpmiddelRegel(h, tk as never)).toBe("4 voetjes Ø 10 × 5");
    expect(r.buitenmaat.hoogte).toBe(77);
    expect(invarianten(r)).toEqual([]);
    const eigen = berekenTemplate(doe(LEEG, { soort: "voetjes", voetjes: { soort: "gekocht", doorsnee: 12, hoogte: 4 } }, ""));
    expect([eigen.buitenmaat.hoogte, eigen.modulair!.voetjes!.plaatsen[1]]).toEqual([76, [182, 10]]);
    expect(nee(LEEG, { soort: "voetjes", voetjes: { soort: "gekocht", doorsnee: 0 } }, "")).toBe("voetjesMaat");
    // herstel na de controle: blokjes of gekocht; een andere soort is geen voetje (geen stille blokjes), ook uit een ontwerp
    expect(nee(LEEG, { soort: "voetjes", voetjes: { soort: "rubber" } as never }, "")).toBe("voetjesMaat");
    const rubber = metModulair(LEEG, (m) => ({ ...m, voetjes: { soort: "rubber" } as never }));
    expect(meldingen(rubber)).toEqual(["sier-voetjesMaat"]);
    expect(berekenTemplate(rubber).blokken.some((b) => b.groep === "voetje")).toBe(false);
  });

  it("voetjesBasis: de tabel BASIS: wel onder bak, scharnier, magneet en zwenk; niet onder toren en ladetoren; het wisselen van de basis gaat door met een melding", () => {
    expect(Object.entries(BASIS).filter(([, b]) => !b.voetjes).map(([naam]) => naam)).toEqual(["toren", "ladetoren"]);
    for (const basis of ["scharnier", "magneet", "zwenk"] as const) expect(heeftSier(doe(doe(LEEG, { soort: "basis", basis }, ""), VOET, ""))).toBe(true);
    for (const o of [voorbeeldRomp("toren"), voorbeeldRomp("ladetoren")]) expect(nee(o, VOET, "")).toBe("voetjesBasis");
    const toren = doe(doe(LEEG, VOET, ""), { soort: "basis", basis: "toren" }, "");
    expect(toren.modulair!.voetjes).toEqual({ soort: "blokjes" });
    expect(meldingen(toren)).toEqual(["sier-voetjesBasis"]);
    const r = berekenTemplate(toren);
    expect(r.blokken.some((b) => b.groep === "voetje")).toBe(false);
    expect(r.buitenmaat).toEqual(berekenTemplate(doe(LEEG, { soort: "basis", basis: "toren" }, "")).buitenmaat);
  });

  it("onder de kast (scharnier): de voetjes zitten onder de kastplaat K1, op 10 van haar hoeken; de zwenkniveaus: onder de doos, 6 hoger", () => {
    const r0 = berekenTemplate(SIER);
    const r = berekenTemplate(doe(SIER, VOET, ""));
    const K1 = r.blokken.find((b) => b.id === "K1")!;
    const v = r.modulair!.voetjes!;
    expect(v.onderkant).toEqual({ lengte: K1.max[0] - K1.min[0], breedte: K1.max[2] - K1.min[2], blok: "K1" });
    const vj = r.blokken.filter((b) => b.code === "VJ");
    expect([Math.min(...vj.map((b) => b.min[0])) - K1.min[0], K1.max[2] - Math.max(...vj.map((b) => b.max[2])), Math.max(...vj.map((b) => b.max[1])) - K1.min[1]]).toEqual([10, 10, 0]);
    expect(r.buitenmaat.hoogte - r0.buitenmaat.hoogte).toBe(6);
    expect(invarianten(r)).toEqual([]);
    const Z = voorbeeldRomp("zwenk");
    const rz = berekenTemplate(doe(Z, VOET, ""));
    expect(Math.round((rz.buitenmaat.hoogte - berekenTemplate(Z).buitenmaat.hoogte) * 1e6) / 1e6).toBe(6);
    expect(rz.blokken.filter((b) => b.code === "VJ")).toHaveLength(12);
    expect([invarianten(rz), kb5Van(rz)]).toEqual([[], []]);
  });

  it("voetjesKlein: onder 4 × 10 (2 × (10 + 10)) in de lengte of de breedte: geweigerd; na een kleinere maat: gemeld en niet gebouwd", () => {
    expect(voetjesPlaatsen(40, 40)).toEqual([[10, 10], [20, 10], [10, 20], [20, 20]]);
    expect(voetjesPlaatsen(39.5, 134)).toBeUndefined();
    expect(voetjesPlaatsen(204, 39.5)).toBeUndefined();
    const smal = zetDoosMaat(LEEG, "Wi", 30);
    if (isW(smal)) throw new Error("de maat is geweigerd");
    expect(nee(smal, VOET, "")).toBe("voetjesKlein");
    const o = metModulair(smal, (m) => ({ ...m, voetjes: { soort: "blokjes" } }));
    expect(meldingen(o)).toEqual(["sier-voetjesKlein"]);
    expect(berekenTemplate(o).buitenmaat).toEqual(berekenTemplate(smal).buitenmaat);
  });

  it("BC31: de doos staat op de voetjes: de beelden van de handleiding rusten op een vlak (de voetjes tellen mee)", () => {
    const o = doe(LEEG, VOET, "");
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    expect(bc31(m)).toEqual([]);
  });
});

describe("SI3: het etiketvak", () => {
  it("op een wand: het bord ligt op het papier van de wand, hoort bij de wand en staat in de stuklijst met het venster als gat; op elke wand van de Lege basisdoos", () => {
    for (const kant of ["voor", "achter", "links", "rechts"] as const) {
      const o = doe(LEEG, { soort: "etiketvak", kant }, "0.0.0");
      const r = berekenTemplate(o);
      const s = r.modulair!.etiketvakken![0]!;
      const b = r.blokken.find((x) => x.id === s.exemplaren[0]!.blok)!;
      const wand = r.blokken.find((x) => x.id === b.volgt)!;
      // het bord steekt 1 + p buiten de wand uit, en ligt p van het karton
      const as = kant === "voor" || kant === "achter" ? 2 : 0;
      const buiten = kant === "voor" || kant === "rechts" ? b.max[as] - wand.max[as] : wand.min[as] - b.min[as];
      expect(Math.round(buiten * 1e6) / 1e6, kant).toBe(1.2);
      // midden op de wandplaat (voor en achter 204 lang, links en rechts 130)
      const lengte = kant === "voor" || kant === "achter" ? 204 : 130;
      expect(s.exemplaren[0]!.gebied).toEqual({ x0: (lengte - 70) / 2, x1: (lengte + 70) / 2, y0: 13.5, y1: 58.5 });
      expect([invarianten(r), onderdelenVan(r).fouten, r.meldingen], kant).toEqual([[], [], []]);
      // de doos wordt niet groter (het bord ligt óp de doos, zoals een frontplaat)
      expect(r.buitenmaat).toEqual(berekenTemplate(LEEG).buitenmaat);
    }
  });

  it("het vel: omslag 12 rondom, niet breder dan de rand (V610) en het papier in het venster omgeslagen (een gat in het vlak); een eigen venster, rand en plaats", () => {
    const o = doe(LEEG, { soort: "etiketvak", kant: "voor", venster: { b: 50, h: 20 }, rand: 10, plaats: { x: 10, y: 5 } }, "0.0.0");
    const r = berekenTemplate(o);
    const s = r.modulair!.etiketvakken![0]!;
    expect([s.bord, s.vel, s.exemplaren[0]!.gebied]).toEqual([{ b: 70, h: 40, dikte: 1 }, { lengte: 90, breedte: 60 }, { x0: 10, x1: 80, y0: 5, y1: 45 }]);
    const v = r.bekleding.find((x) => x.id === "etiketvak1.buiten")!;
    expect(v.extra!.plaat).toMatchObject({ lengte: 70, breedte: 40, omslag: 10, gat: { x: 10, y: 10, l: 50, b: 20 } });
    // null zet de standaard terug; `aan: false` haalt het weg
    const terug = doe(o, { soort: "etiketvak", kant: "voor", venster: null, rand: null, plaats: null }, "0.0.0");
    expect(terug.modulair!.ruimte.inhoud["0.0"]![0]!.etiketvak).toEqual({ kant: "voor" });
    expect(heeftSier(doe(o, { soort: "etiketvak", kant: "voor", aan: false }, "0.0.0"))).toBe(false);
  });

  it("etiketPast: binnen 2 van de rand van de wand, van een opening, van een frontplaat en van de rand van een los deksel", () => {
    // te groot voor de wand (72 hoog: 45 + 2 × 2 past, 69 niet)
    expect(nee(LEEG, { soort: "etiketvak", kant: "voor", venster: { b: 40, h: 40 } }, "0.0.0")).toBe("etiketPast");
    expect(nee(LEEG, { soort: "etiketvak", kant: "voor", plaats: { x: 1, y: 13.5 } }, "0.0.0")).toBe("etiketPast");
    expect(heeftSier(doe(LEEG, { soort: "etiketvak", kant: "voor", plaats: { x: 2, y: 2 } }, "0.0.0"))).toBe(true);
    // de rand van het losse deksel hangt over de wand (MR28): het standaardbord past er niet meer onder
    expect(nee(DEKSEL, { soort: "etiketvak", kant: "voor" }, "0.0.0")).toBe("etiketPast");
    expect(heeftSier(doe(DEKSEL, { soort: "etiketvak", kant: "voor", venster: { b: 40, h: 10 }, rand: 5, plaats: { x: 77, y: 2 } }, "0.0.0"))).toBe(true);
    // een lade in de voorwand: het bord op de wand ligt over de opening; en andersom: een lade erbij is geweigerd
    const lade = doe(LEEG, { soort: "lade", kant: "voor" }, "0.0.0");
    expect(nee(lade, { soort: "etiketvak", kant: "voor" }, "0.0.0")).toBe("etiketPast");
    // V580: het andere gereedschap noemt het etiketvak dat er is (`etiketInDeWeg`), niet "Kies een kleiner etiketvak"
    expect(nee(doe(LEEG, { soort: "etiketvak", kant: "voor" }, "0.0.0"), { soort: "lade", kant: "voor" }, "0.0.0")).toBe("etiketInDeWeg");
    // een wand van het vak die geen buitenwand is: het linkervak heeft geen rechterwand buiten
    const twee = doe(LEEG, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "");
    expect(nee(twee, { soort: "etiketvak", kant: "rechts" }, "0.0.0")).toBe("etiketPast");
    expect(heeftSier(doe(twee, { soort: "etiketvak", kant: "links" }, "0.0.0"))).toBe(true);
  });

  it("twee etiketvakken van dezelfde maat zijn één regel (× 2); op dezelfde wand over elkaar: etiketPast", () => {
    const twee = doe(LEEG, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "");
    const a = doe(twee, { soort: "etiketvak", kant: "voor", plaats: { x: 10, y: 10 } }, "0.0.0");
    const b = doe(a, { soort: "etiketvak", kant: "voor", plaats: { x: 110, y: 10 } }, "0.1.0");
    const r = berekenTemplate(b);
    expect(r.karton.filter((k) => k.code.startsWith("EV")).map((k) => [k.code, k.aantal])).toEqual([["EV1", 2]]);
    expect(r.modulair!.etiketvakken![0]!.exemplaren.map((e) => e.blok)).toEqual(["EV1a", "EV1b"]);
    expect(invarianten(r)).toEqual([]);
    expect(nee(a, { soort: "etiketvak", kant: "voor", plaats: { x: 60, y: 10 } }, "0.1.0")).toBe("etiketPast");
  });

  it("etiketBedekt: de tabel BASIS: scharnier achter; magneet achter en voor; zwenk voor en achter; toren en ladetoren alle wanden; het wisselen van de basis gaat door met een melding", () => {
    expect(Object.fromEntries(Object.entries(BASIS).map(([naam, b]) => [naam, [...b.etiketBedekt].sort()]))).toEqual({
      bak: [],
      scharnier: ["achter"],
      magneet: ["achter", "voor"],
      toren: ["achter", "links", "rechts", "voor"],
      ladetoren: ["achter", "links", "rechts", "voor"],
      zwenk: ["achter", "voor"],
    });
    expect(nee(SIER, { soort: "etiketvak", kant: "achter" }, "0.0.0")).toBe("etiketBedekt");
    expect(nee(voorbeeldRomp("zwenk"), { soort: "etiketvak", kant: "voor" }, "0.0.0")).toBe("etiketBedekt");
    expect(nee(voorbeeldRomp("toren"), { soort: "etiketvak", kant: "links" }, "laag2~0.0.0")).toBe("etiketBedekt");
    const o = doe(doe(LEEG, { soort: "etiketvak", kant: "achter" }, "0.0.0"), { soort: "basis", basis: "scharnier" }, "");
    expect(meldingen(o)).toEqual(["sier-etiketBedekt"]);
    expect(berekenTemplate(o).blokken.some((b) => b.groep === "etiketvak")).toBe(false);
  });

  it("etiketFront: zonder frontplaat geweigerd; met een frontplaat: het bord ligt op haar papier, schuift met de lade mee en gaat met de frontplaat weg", () => {
    expect(nee(SIER, { soort: "etiketvak" }, "0.0.0")).toBe("etiketFront");
    expect(nee(LEEG, { soort: "etiketvak" }, "0.0.0")).toBe("etiketLade");
    const fp = doe(SIER, { soort: "frontplaat", aan: true }, "0.0.0");
    const o = doe(fp, { soort: "etiketvak", venster: { b: 40, h: 10 } }, "0.0.0");
    const r = berekenTemplate(o);
    const e = r.modulair!.etiketvakken![0]!.exemplaren[0]!;
    const bord = r.blokken.find((b) => b.id === e.blok)!;
    const plaat = r.blokken.find((b) => b.id === e.volgt)!;
    expect(plaat.code.startsWith("LF")).toBe(true);
    // FP1: p boven het karton van de frontplaat, 1 dik
    expect([bord.min[2] - plaat.max[2], bord.max[2] - bord.min[2]].map((x) => Math.round(x * 1e6) / 1e6)).toEqual([0.2, 1]);
    const lade = r.lades!.find((l) => l.blokken.includes(plaat.id))!;
    expect(lade.blokken).toContain(bord.id);
    const open = standVan(r, { ...standBij(r, 1), lades: { [lade.id]: 1 } });
    const schuif = (id: string) => open.find((b) => b.id === id)!.min[2] - r.blokken.find((b) => b.id === id)!.min[2];
    expect(schuif(bord.id)).toBeCloseTo(schuif(plaat.id), 9);
    expect(schuif(bord.id)).toBeGreaterThan(10);
    expect([invarianten(r), onderdelenVan(r).fouten, r.buitenmaat]).toEqual([[], [], berekenTemplate(fp).buitenmaat]);
    // de frontplaat weg: het etiketvak gaat mee weg
    const weg = doe(o, { soort: "frontplaat", aan: false }, "0.0.0");
    expect(heeftSier(weg)).toBe(false);
    // uit een bestand zonder frontplaat: gemeld en niet gebouwd
    const kaal = metModulair(SIER, (m) => ({ ...m, ruimte: { ...m.ruimte, inhoud: { ...m.ruimte.inhoud, "0.0": m.ruimte.inhoud["0.0"]!.map((n, i) => (i === 0 ? { ...n, module: { ...(n.module as object), etiketvak: {} } as never } : n)) } } }));
    expect(meldingen(kaal)).toEqual(["sier-etiketFront"]);
    expect(berekenTemplate(kaal).blokken.some((b) => b.groep === "etiketvak")).toBe(false);
  });

  it("etiketBedekt (herstel na de controle): de binnenwand van een zwenkbak: de andere bak staat er 1,6 voor; de buitenwand mag, ook op beide bakken", () => {
    expect(BASIS.zwenk.etiketBedektRomp).toEqual({ zwenkLinks: ["rechts"], zwenkRechts: ["links"] });
    const Z = voorbeeldRomp("zwenk");
    const klein: Gereedschap = { soort: "etiketvak", kant: "rechts", venster: { b: 20, h: 10 }, rand: 3 };
    expect(nee(Z, klein, "zwenkLinks~0.0.0")).toBe("etiketBedekt");
    expect(nee(Z, { ...klein, kant: "links" }, "zwenkRechts~0.0.0")).toBe("etiketBedekt");
    // de doos zelf en de buitenwand van elke bak: geen ander deel ervoor
    expect(heeftSier(doe(Z, klein, "0.0.0"))).toBe(true);
    const buiten = doe(doe(Z, { ...klein, kant: "links" }, "zwenkLinks~0.0.0"), klein, "zwenkRechts~0.0.0");
    const r = berekenTemplate(buiten);
    expect(r.blokken.filter((b) => b.groep === "etiketvak")).toHaveLength(2);
    expect([invarianten(r), kb5Van(r), r.meldingen.filter((m) => m.code.startsWith("sier-"))]).toEqual([[], [], []]);
    // uit een bestand: twee borden op de binnenwanden zouden in elkaar liggen (INV1): gemeld en niet gebouwd
    const fout = metModulair(Z, (m) => ({ ...m, rompen: { zwenkLinks: { ruimte: { ...m.ruimte, inhoud: { "0.0": [{ etiketvak: { kant: "rechts", venster: { b: 20, h: 10 }, rand: 3 } }] } } }, zwenkRechts: { ruimte: { ...m.ruimte, inhoud: { "0.0": [{ etiketvak: { kant: "links", venster: { b: 20, h: 10 }, rand: 3 } }] } } } } }));
    const rf = berekenTemplate(fout);
    expect(rf.meldingen.filter((m) => m.code.startsWith("sier-")).map((m) => [m.code, m.waarden?.pad])).toEqual([["sier-etiketBedekt", "zwenkLinks~0.0.0"], ["sier-etiketBedekt", "zwenkRechts~0.0.0"]]);
    expect(rf.blokken.some((b) => b.groep === "etiketvak")).toBe(false);
    expect(invarianten(rf)).toEqual([]);
  });

  it("etiketKlein: een venster onder 10 × 10 of een rand van 0 is geweigerd", () => {
    expect(nee(LEEG, { soort: "etiketvak", kant: "voor", venster: { b: 40, h: 9 } }, "0.0.0")).toBe("etiketKlein");
    expect(nee(LEEG, { soort: "etiketvak", kant: "voor", rand: 0 }, "0.0.0")).toBe("etiketKlein");
    expect(heeftSier(doe(LEEG, { soort: "etiketvak", kant: "voor", venster: { b: 10, h: 10 }, rand: 1 }, "0.0.0"))).toBe(true);
  });

  it("LO1: in de ladetoren ligt het etiketvak op een frontplaat; het bord (1,4) telt mee in wat voor het front uitsteekt, en de romp draait vrij (KB5)", () => {
    const LT = voorbeeldRomp("ladetoren");
    expect(nee(LT, { soort: "etiketvak", kant: "links" }, "0.0.0")).toBe("etiketBedekt");
    // LO1, V627 (antwoord 2b bij STOP 2): het gereedschap weigert een frontplaat in de ladetoren; een etiketvak op een lade kan
    // daar dus ook niet meer. Een ontwerp van vóór V627 met een frontplaat (uit een bestand) wordt gebouwd zoals het was
    expect(nee(LT, { soort: "frontplaat", aan: true }, "0.0.0")).toBe("ladetorenFrontplaat");
    expect(nee(LT, { soort: "etiketvak", venster: { b: 20, h: 10 }, rand: 5 }, "0.0.0")).toBe("etiketFront");
    const fp: Ontwerp = structuredClone(LT);
    (fp.modulair!.ruimte.inhoud["0.0"]![0]!.module as { frontplaat?: object }).frontplaat = {};
    const o = doe(fp, { soort: "etiketvak", venster: { b: 20, h: 10 }, rand: 5 }, "0.0.0");
    // frontplaat 3 + 2p = 3,4; het lusje 0,6 of het bord 1,4: het verst steekt het bord uit
    expect([ladeUitsteek(fp), ladeUitsteek(o)].map((x) => Math.round(x * 1e6) / 1e6)).toEqual([4, 4.8]);
    expect(Math.round(ladetorenMaten(o).naadFormule * 1e6) / 1e6).toBe(10.6);
    const r = berekenTemplate(o);
    const bord = r.blokken.filter((b) => b.groep === "etiketvak");
    expect(bord).toHaveLength(1);
    expect(r.blokken.find((b) => b.id === bord[0]!.volgt)?.code.startsWith("LF")).toBe(true);
    expect(r.lades!.some((l) => l.blokken.includes(bord[0]!.id))).toBe(true);
    expect(r.karton.filter((k) => k.code.startsWith("EV")).map((k) => [k.lengte, k.breedte, k.aantal])).toEqual([[30, 20, 1]]);
    expect([invarianten(r), kb5Van(r), r.meldingen.filter((m) => m.code.startsWith("sier-"))]).toEqual([[], [], []]);
  });
});

describe("SI1–SI3: niets crasht: de handleiding, de uitslagen, het papier, de onderdelen en 3D op een doos met alle sierkeuzes", () => {
  it("de Sieradendoos met voetjes en een etiketvak op een frontplaat, en de Lege basisdoos met een gevulde klep, voetjes en een etiketvak", () => {
    let s = doe(doe(SIER, { soort: "frontplaat", aan: true }, "0.0.0"), { soort: "etiketvak", venster: { b: 40, h: 10 } }, "0.0.0");
    s = doe(s, VOET, "");
    let l = doe(doe(KLEP, { soort: "vulling" }, "0.0.0"), { soort: "voetjes", voetjes: { soort: "gekocht" } }, "");
    l = doe(l, { soort: "etiketvak", kant: "links" }, "0.0.0");
    for (const o of [s, l]) {
      const r = berekenTemplate(o);
      expect([invarianten(r), onderdelenVan(r).fouten, r.meldingen.filter((m) => m.code.startsWith("sier-"))]).toEqual([[], [], []]);
      expect(handleidingStappen(o, r).length).toBeGreaterThan(4);
      const vlakken = handleidingVlakken(o, r);
      expect(uitslagenPerVlak(o, vlakken, handleidingBlokken(r)).every((u) => u.opties.length > 0 || u.meldingen.length > 0)).toBe(true);
      expect(berekenPapier(o, r).length).toBeGreaterThan(0);
      const boom = maakBoom(new THREE.Group(), new THREE.Group(), r.blokken, r);
      expect(boom).toBeDefined();
      const terug = leesOntwerp(schrijfOntwerp(o));
      expect(terug.ok && JSON.stringify(berekenTemplate(terug.ontwerp).buitenmaat)).toBe(JSON.stringify(r.buitenmaat));
    }
  });
});
