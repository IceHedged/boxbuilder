// H27, 27.33 met 27.34 (bouwplan 0.9, ronde 0.9.6 "omzetten en herzien", versie 0.9.7; stap C1, pakket P6: de bouw en de
// kern). Elk herstel nagerekend op de echte kern.
// - O-097-3 (V689; HZ3): de blokken P1 en P3 van de Chitsu hebben de exacte maat; INV1 is weg bij klein en groot.
// - O-097-2 (V657, V690; HZ3): de kartonnen binnenbodem van de Kraagdoos is de regel BB in de stuklijst; INV3 is 0.
// - O-097-4 (V691; GB1, GB6, GB7, GB10): de kartonindeling van D7 groot: de polygoon KU aan de velrand.
// - O-096-71 (V668): twee dekken op dezelfde hoogte: het gereedschap weigert ook in een doos met één romp.
// - O-096-4 (V667, V692): een nieuwe reeks lades tot het bovenste niveau die niet op het onderste begint: geweigerd.
import { describe, expect, it } from "vitest";
import { invarianten, inv1, inv3 } from "../src/boxbuilder/kern/invarianten";
import { grijsbordKeuze, grijsbordPerDikte, grijsbordVellen, type Grijsbordformaat } from "../src/boxbuilder/kern/kartonindeling";
import { volOnderDek } from "../src/boxbuilder/kern/modulair/dek-onder-dek";
import { pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { kaderFouten } from "../src/boxbuilder/kern/modulair/kaders";
import { reeksenBovenNiveau } from "../src/boxbuilder/kern/modulair/reeks-onder";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { berekenMaten, BINNENBODEM_CODE } from "../src/boxbuilder/kern/templates/kraagdoos";
import { deelNaamVan } from "../src/boxbuilder/teken/handleiding";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { composities } from "./helpers/composities";
import { code, dek, doe, isW, kaal, lade, stappen, vak, type Stap } from "./helpers/zwenk-inhoud";

const alle = composities();
const ontwerp = (id: string): Ontwerp => alle.find((c) => c.id === id)!.maak();
const MATEN = ["standaard", "klein", "groot"] as const;

describe("O-097-3 (V689; HZ3, H11.7, H1.1): de blokken P1 en P3 van de Chitsu hebben de exacte maat", () => {
  for (const v of ["A", "B", "C"])
    for (const m of MATEN)
      it(`chitsu-${v}@${m}: geen overlap (INV1 leeg); P1 en P3 sluiten aan op S2; de stuklijst houdt de afgeronde maat`, () => {
        const o = ontwerp(`chitsu-${v}@${m}`);
        const r = berekenTemplate(o);
        expect(inv1(r)).toEqual([]);
        expect(invarianten(r)).toEqual([]);
        const blok = (id: string) => r.blokken.find((b) => b.id === id)!;
        const t = o.instellingen.t!;
        const Wc = o.parameters.W!.waarde + 2;
        // de ruimte tussen de wanden is exact Wc; P1 vult haar precies; P3 is één t breder en ligt over S1
        expect(blok("S2").min[0] - blok("S1").max[0]).toBeCloseTo(Wc, 9);
        expect([blok("P1").min[0], blok("P1").max[0]].map((x, i) => x - [blok("S1").max[0], blok("S2").min[0]][i]!)).toEqual([0, 0]);
        expect(blok("P1").max[0] - blok("P1").min[0]).toBeCloseTo(Wc, 9);
        expect(blok("P3").max[0] - blok("P3").min[0]).toBeCloseTo(Wc + t, 9);
        expect(blok("P3").max[0]).toBeCloseTo(blok("S2").min[0], 9);
        // H1.1: de plaat in de stuklijst is afgerond op 0,5, de exacte maat staat erbij; de buitenmaat is exact
        const plaat = (c: string) => r.karton.find((k) => k.code === c)!;
        expect(plaat("P1").lengte).toBe(Math.round(Wc * 2) / 2);
        expect(plaat("P1").exact.lengte).toBeCloseTo(Wc, 9);
        expect(plaat("P3").lengte).toBe(Math.round((Wc + t) * 2) / 2);
        expect(r.buitenmaat.lengte).toBeCloseTo(Wc + 2 * t, 9);
        expect(inv3(r)).toEqual([]);
      });

  it("het voorbeeld van V689: Chitsu A klein, W = 118,4: het blok P1 is 120,4 breed, de plaat 120,5; vóór het herstel stak het blok 0,1 in S2", () => {
    const o = ontwerp("chitsu-A@klein");
    expect(o.parameters.W!.waarde).toBe(118.4);
    const r = berekenTemplate(o);
    const p1 = r.blokken.find((b) => b.id === "P1")!;
    expect(p1.max[0] - p1.min[0]).toBeCloseTo(120.4, 9);
    expect(r.karton.find((k) => k.code === "P1")!.lengte).toBe(120.5);
    expect(120.5 - 120.4).toBeCloseTo(0.1, 9);
    // bij de standaardmaat (W = 148) is er geen afronding: het blok en de plaat zijn beide 150
    const s = berekenTemplate(ontwerp("chitsu-A@standaard"));
    const sp1 = s.blokken.find((b) => b.id === "P1")!;
    expect([sp1.max[0] - sp1.min[0], s.karton.find((k) => k.code === "P1")!.lengte]).toEqual([150, 150]);
  });
});

describe("O-097-2 (V657, V690; HZ3, H4, A6, H14): de kartonnen binnenbodem van de Kraagdoos staat in de stuklijst (BB)", () => {
  const verwacht = { standaard: [111, 71, 4], klein: [88.5, 56.5, 2], groot: [144.5, 92.5, 7] } as const;
  for (const m of MATEN)
    it(`kraagdoos@${m}: de regel BB ${verwacht[m][0]} × ${verwacht[m][1]}, 1 ×, na H; INV3 leeg; ${verwacht[m][2]} vellen A5`, () => {
      const o = ontwerp(`kraagdoos@${m}`);
      const r = berekenTemplate(o);
      expect(r.karton.map((k) => k.code)).toEqual(["A", "B", "C", "D", "E", "F", "G", "H", "BB"]);
      const bb = r.karton.find((k) => k.code === BINNENBODEM_CODE)!;
      const maten = berekenMaten(o);
      // H4, A6: Li − 1 × Wi − 1, naar binnen afgerond: precies de plaat van `berekenMaten`
      expect([bb.lengte, bb.breedte, bb.aantal]).toEqual([verwacht[m][0], verwacht[m][1], 1]);
      expect([bb.lengte, bb.breedte]).toEqual([maten.binnenbodem.plaat!.lengte, maten.binnenbodem.plaat!.breedte]);
      expect(bb.afronding).toBe("in");
      // V657: de plaat is t dik (geen eigen dikte: de stuklijst neemt t van het ontwerp); het blok is db = t + 2p
      expect(bb.dikte).toBeUndefined();
      const regel = effectieveStuklijst(o, r).karton.find((k) => k.code === "BB")!;
      expect([regel.lengte, regel.breedte, regel.aantal]).toEqual([bb.lengte, bb.breedte, 1]);
      const blok = r.blokken.find((b) => b.id === "binnenbodem")!;
      expect([blok.code, blok.materiaal, blok.groep]).toEqual(["BB", "karton", "binnenbodem"]);
      expect(blok.max[1] - blok.min[1]).toBeCloseTo(o.instellingen.t! + 0.4, 9);
      expect(inv3(r)).toEqual([]);
      expect(invarianten(r)).toEqual([]);
      // de delen A … H zijn niet veranderd: dezelfde acht als `berekenMaten`
      expect(r.karton.slice(0, 8)).toEqual(Object.values(maten.delen));
      // H24: de plaat ligt op een vel (GB6); alles op A5
      const g = grijsbordVellen(r.karton);
      expect(g.meldingen).toEqual([]);
      expect(g.vellen.map((v) => v.naam)).toEqual(Array.from({ length: verwacht[m][2] }, () => "A5"));
      expect(g.vellen.flatMap((v) => v.aftekening.delen.map((d) => d.label)).filter((l) => l === "BB")).toEqual(["BB"]);
    });

  it("met de binnenbodem van papier: geen regel in de stuklijst; het blok is papier en houdt zijn code", () => {
    const basis = nieuwOntwerpVan("kraagdoos", "nl");
    const o = { ...basis, instellingen: { ...basis.instellingen, binnenbodem: "papier" } } as Ontwerp;
    const r = berekenTemplate(o);
    expect(r.karton.map((k) => k.code)).toEqual(["A", "B", "C", "D", "E", "F", "G", "H"]);
    const blok = r.blokken.find((b) => b.id === "binnenbodem")!;
    expect([blok.code, blok.materiaal]).toEqual(["binnenbodem", "papier"]);
    expect(inv3(r)).toEqual([]);
  });

  it("de naam: BB heet Binnenbodem (nl) en Inner bottom (en), zoals de oude tekst `deel.binnenbodem`", () => {
    expect([(nl as Record<string, string>)["deel.BB"], (en as Record<string, string>)["deel.BB"]]).toEqual(["Binnenbodem", "Inner bottom"]);
    expect((nl as Record<string, string>)["deel.BB"]).toBe((nl as Record<string, string>)["deel.binnenbodem"]);
    expect((en as Record<string, string>)["deel.BB"]).toBe((en as Record<string, string>)["deel.binnenbodem"]);
    expect(deelNaamVan(teksten("nl"), "kraagdoos", "BB")).toBe("Binnenbodem");
    expect(deelNaamVan(teksten("en"), "kraagdoos", "BB")).toBe("Inner bottom");
    // de Veelhoekdoos houdt haar eigen naam voor BB
    expect(deelNaamVan(teksten("nl"), "veelhoek", "BB")).toBe("Binnenbodem (n-hoek)");
  });
});

describe("O-097-4 (V691; GB1, GB6, GB7, GB10): de kartonindeling van D7 in de maat groot", () => {
  const indeling = (id: string) => {
    const o = ontwerp(id);
    const k = grijsbordKeuze(o.grijsbord, o.template, o.looprichting);
    const s = effectieveStuklijst(o, berekenTemplate(o));
    return { s, vellen: grijsbordPerDikte(s, k.formaten, k.instelling).flatMap((d) => d.vellen) };
  };

  it("d7@groot geeft een indeling (was: TypeError); elk deel staat op precies één vel (GB6); 8 × A5 en 2 × A4", () => {
    const { s, vellen } = indeling("d7@groot");
    const labels = vellen.flatMap((v) => v.aftekening.delen.map((d) => d.label));
    expect(labels.length).toBe(s.karton.reduce((n, k) => n + k.aantal, 0));
    expect(new Set(labels).size).toBe(labels.length);
    expect(vellen.map((v) => v.naam)).toEqual(["A5", "A5", "A5", "A5", "A5", "A5", "A5", "A5", "A4", "A4"]);
  });

  it("KU (147,5 × 152,5, een polygoon) ligt in de hoek van een eigen A5 (148 × 210): 0,5 afval rechts, 2 tussenruimte eronder, 148 × 55,5 rest", () => {
    const { s, vellen } = indeling("d7@groot");
    const ku = s.karton.find((k) => k.code === "KU")!;
    expect([ku.lengte, ku.breedte, ku.aantal]).toEqual([147.5, 152.5, 2]);
    for (const label of ["KU1", "KU2"]) {
      const vel = vellen.find((v) => v.aftekening.delen.some((d) => d.label === label))!;
      expect([vel.naam, vel.breedte, vel.hoogte]).toEqual(["A5", 148, 210]);
      expect(vel.aftekening.delen.map((d) => [d.label, d.x, d.y])).toEqual([[label, 0, 0]]);
      expect(vel.breedte - ku.lengte).toBe(0.5);
      expect(vel.rest).toEqual({ b: 148, h: 210 - 152.5 - 2 });
    }
  });

  it("elk deel ligt binnen zijn vel en geen twee delen overlappen, in de drie maten van D7", () => {
    for (const m of MATEN) {
      for (const v of indeling(`d7@${m}`).vellen) {
        const d = v.aftekening.delen;
        for (const a of d) {
          expect(a.x, `${m} ${a.label}`).toBeGreaterThanOrEqual(-1e-9);
          expect(a.y, `${m} ${a.label}`).toBeGreaterThanOrEqual(-1e-9);
          expect(a.x + a.breedte, `${m} ${a.label}`).toBeLessThanOrEqual(v.breedte + 1e-9);
          expect(a.y + a.hoogte, `${m} ${a.label}`).toBeLessThanOrEqual(v.hoogte + 1e-9);
        }
        for (let i = 0; i < d.length; i++)
          for (let j = i + 1; j < d.length; j++) {
            const [a, b] = [d[i]!, d[j]!];
            const over = Math.min(a.x + a.breedte, b.x + b.breedte) - Math.max(a.x, b.x) > 1e-6 && Math.min(a.y + a.hoogte, b.y + b.hoogte) - Math.max(a.y, b.y) > 1e-6;
            expect(over, `${m} ${v.naam}: ${a.label} en ${b.label}`).toBe(false);
          }
      }
    }
  });

  it("G22: de indeling van D7 standaard en klein is niet veranderd (zij kwam nooit in de nieuwe tak)", () => {
    const tekst = (id: string) => indeling(id).vellen.map((v) => `${v.naam}: ${v.aftekening.delen.map((d) => `${d.label}@${d.x},${d.y}`).join(" ")}`);
    expect(tekst("d7@standaard")).toEqual([
      "A5: KU1@0,0 BP2@0,116.5",
      "A5: KU2@0,0 KA1@0,116.5",
      "A5: MK@0,0 KA2@0,108",
      "A5: KC1@0,0 KC2@0,55.5 KC3@0,111",
      "A5: KC4@0,0 C2@0,55.5",
      "A4: A@0,0 B1@110,0 C1@0,220",
      "A4: B2@0,0 KB1@52,0 KB2@52,114.5 BP1@52,229",
    ]);
    expect(tekst("d7@klein")).toEqual([
      "A5: KU1@0,0 KU2@0,96.5 KC1@99.5,0 KC2@99.5,92.5",
      "A5: KB1@0,0 KB2@0,92.5 KC3@97.5,0 KC4@97.5,92.5",
      "A5: MK@0,0 BP1@0,88 BP2@0,133.5 KA1@92,0 KA2@92,93.5",
      "A5: A@0,0 C1@88,0 C2@88,88",
      "A5: B1@0,0 B2@42,0",
    ]);
  });

  it("KU alleen, per formaat (de proef van docs/0.9.7/stap-b/meting-herzien.md, hoofdstuk 8): geen formaat gooit meer", () => {
    const o = ontwerp("d7@groot");
    const ku = berekenTemplate(o).karton.filter((k) => k.code === "KU");
    const eigen = (b: number): Grijsbordformaat[] => [{ naam: "eigen", breedte: b, hoogte: 210, looprichting: "lang" }];
    const A5: Grijsbordformaat = { naam: "A5", breedte: 148, hoogte: 210, looprichting: "lang" };
    const A4: Grijsbordformaat = { naam: "A4", breedte: 210, hoogte: 297, looprichting: "lang" };
    const uit = (f: Grijsbordformaat[], velrand = 0) => {
      const g = grijsbordVellen(ku, f, { velrand });
      expect(g.meldingen).toEqual([]);
      return g.vellen.map((v) => `${v.naam}: ${v.aftekening.delen.map((d) => `${d.label}@${d.x},${d.y}`).join(" ")}`);
    };
    // was "gooit": A5 en A4, alleen A5, en een eigen vel van 148, 149 en 149,4 breed
    expect(uit([A5, A4])).toEqual(["A5: KU1@0,0", "A5: KU2@0,0"]);
    expect(uit([A5])).toEqual(["A5: KU1@0,0", "A5: KU2@0,0"]);
    for (const b of [148, 149, 149.4]) expect(uit(eigen(b)), String(b)).toEqual(["eigen: KU1@0,0", "eigen: KU2@0,0"]);
    // was al goed en is gelijk gebleven: het vel precies zo breed als het deel, of 2 of meer breder
    for (const b of [147.5, 149.5, 150]) expect(uit(eigen(b)), String(b)).toEqual(["eigen: KU1@0,0", "eigen: KU2@0,0"]);
    // met een velrand van 2 past KU niet op A5 (144 bruikbaar): A4, zoals vóór het herstel
    expect(uit([A5, A4], 2).every((v) => v.startsWith("A4: "))).toBe(true);
  });

  it("GB7 blijft: op een vel waar al een deel ligt, houdt een polygoon 2 tussenruimte tot haar buur", () => {
    // D7 standaard, het eerste vel: KU1 (114,5 × 119,5 gedraaid of niet) met BP2 eronder: 116,5 − 114,5 = 2
    const [vel] = indeling("d7@standaard").vellen;
    const [ku, bp] = vel!.aftekening.delen;
    expect([ku!.label, bp!.label]).toEqual(["KU1", "BP2"]);
    expect(bp!.y - (ku!.y + ku!.hoogte)).toBeCloseTo(2, 9);
  });
});

const N = (pad: string): Stap => [{ soort: "niveau" }, pad];
const BOVEN = (pad: string): Stap => [{ soort: "lade", boven: true } as Gereedschap, pad];
const GUM = (pad: string): Stap => [{ soort: "gum" }, pad];
const BAK = (pad: string): Stap => [{ soort: "bak" }, pad];

describe("O-096-71 (V668; V634, MR22): twee dekken op dezelfde hoogte: het gereedschap weigert ook in een doos met één romp", () => {
  const DOOS = kaal(240, 150, 130);
  const C = "0.0.0";
  const V0 = `${C}/0.0.0`;
  const start = doe(DOOS, [dek("vast", C), vak(C)]);
  /** De combinatie "uit een bestand": met een niveau boven de cel is de lade toegestaan; het bestand heeft dat niveau niet. */
  const bestand = (): Ontwerp => {
    const o = doe(start, [N(C), lade(V0, "voor")]);
    const [cel] = o.modulair!.ruimte.inhoud["0.0"]!;
    const { hoogte: _h, ...zonderHoogte } = cel!;
    void _h;
    return { ...o, modulair: { ...o.modulair!, ruimte: { ...o.modulair!.ruimte, inhoud: { ...o.modulair!.ruimte.inhoud, "0.0": [zonderHoogte] } } } } as Ontwerp;
  };

  it("een cel met een dek en vakken, zonder inhoud bovenin: goed (geen fout in de bouw)", () => {
    expect(invarianten(berekenTemplate(start))).toEqual([]);
    expect(volOnderDek(start.modulair!)).toEqual([]);
  });

  it.each([
    ["een lade", lade(V0, "voor")],
    ["een vast dek", dek("vast", V0)],
    ["een klep", dek("klep", V0)],
    ["een los dek", dek("los", V0)],
    ["een losse bak", BAK(V0)],
  ] as [string, Stap][])("%s op het bovenste niveau van een vak onder het dek van de cel: geweigerd met `vakOnderDek`, reden en remedie in nl en en", (_, stap) => {
    const w = stappen(start, [stap]);
    expect(isW(w) && [w.reden, w.remedie]).toEqual(["weiger.vakOnderDek.reden", "weiger.vakOnderDek.remedie"]);
    for (const taal of [nl, en] as Record<string, string>[]) for (const k of ["weiger.vakOnderDek.reden", "weiger.vakOnderDek.remedie"]) expect(taal[k]!.length, k).toBeGreaterThan(20);
  });

  it("de remedie werkt: een niveau in het vak en het onderste gebruiken; of het dek van de cel weg", () => {
    const metNiveau = doe(start, [N(V0), lade(V0, "voor")]);
    expect(invarianten(berekenTemplate(metNiveau))).toEqual([]);
    const zonderDek = doe(start, [[{ soort: "dek", dek: null }, C], lade(V0, "voor")]);
    expect(invarianten(berekenTemplate(zonderDek))).toEqual([]);
  });

  it("MR22: een bestand met de combinatie wordt gebouwd zoals het was en laat elk ander gereedschap toe; de gum haalt de fout weg", () => {
    const o = bestand();
    expect(volOnderDek(o.modulair!)).toEqual([V0]);
    // de bouw is niet veranderd: de twee dekken liggen nog op dezelfde hoogte (INV1)
    const r = berekenTemplate(o);
    expect(invarianten(r).map((x) => x.code)).toEqual(["INV1"]);
    const [dk1, dk2] = ["DK1", "DK2"].map((id) => r.blokken.find((b) => b.id === id)!);
    expect(dk1!.min[1]).toBe(dk2!.min[1]);
    // een ander gereedschap gaat door (de fout is niet nieuw)
    expect(isW(stappen(o, [[{ soort: "greep", greep: "knop" }, V0]]))).toBe(false);
    // MR30: de gum haalt eerst de lade weg, dan haar dek; daarna is het bovenste niveau van het vak leeg
    expect(volOnderDek(doe(o, [GUM(V0)]).modulair!)).toEqual([V0]);
    const weg = doe(o, [GUM(V0), GUM(V0)]);
    expect(volOnderDek(weg.modulair!)).toEqual([]);
    expect(invarianten(berekenTemplate(weg))).toEqual([]);
  });

  it("het wisselen van de basis gaat door, ook met de combinatie in het ontwerp", () => {
    const na = pasToe(bestand(), { soort: "basis", basis: "scharnier" } as Gereedschap, "");
    expect(isW(na)).toBe(false);
    expect(volOnderDek((na as Ontwerp).modulair!)).toEqual([V0]);
  });
});

describe("O-096-4 (V667, V692; INV7, MR22): een nieuwe reeks lades tot het bovenste niveau die niet op het onderste begint", () => {
  const DOOS = kaal(240, 150, 160);
  const inv = (o: Ontwerp) => invarianten(berekenTemplate(o)).map((x) => `${x.code}: ${x.fout}`);
  const niveaus = (o: Ontwerp) => o.modulair!.ruimte.inhoud["0.0"]!.map((n) => (n.module?.soort === "lade" ? (n.module as { kant: string }).kant : "-"));
  /** Een vak "uit een bestand": per niveau leeg (-), een lade voor (v) of een lade links (l). */
  const bestand = (basis: Ontwerp, s: string): Ontwerp => {
    const soort = { "-": { drager: "kort", dek: { soort: "vast" } }, v: { drager: "kort", dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } }, l: { drager: "kort", dek: { soort: "vast" }, module: { soort: "lade", kant: "links" } } };
    return { ...basis, modulair: { ...basis.modulair!, ruimte: { ...basis.modulair!.ruimte, inhoud: { "0.0": [...s].map((k) => soort[k as "-"]) } } } } as unknown as Ontwerp;
  };

  it("gemeten: het botst nog: een leeg niveau met twee lades voor erboven: de bovenplaat ligt 862,2 mm³ in de opening (INV7)", () => {
    const o = bestand(DOOS, "-vv");
    expect(inv(o)).toEqual(["INV7: opening voor:0.0.2: LG1.2 ligt in de opening (862.2 mm³)"]);
    expect(reeksenBovenNiveau(o.modulair!)).toEqual(["/0.0.1:voor"]);
    // vanaf het onderste niveau botst niets
    expect(inv(bestand(DOOS, "vv"))).toEqual([]);
    expect(reeksenBovenNiveau(bestand(DOOS, "vv").modulair!)).toEqual([]);
  });

  it.each([
    ["Lade erboven op een lade op niveau 2", [N("0.0.0"), lade("0.0.1", "voor"), BOVEN("0.0.1")]],
    ["twee losse lades op niveau 2 en 3, van onder naar boven", [N("0.0.0"), N("0.0.1"), lade("0.0.1", "voor"), lade("0.0.2", "voor")]],
    ["twee losse lades op niveau 2 en 3, van boven naar onder", [N("0.0.0"), N("0.0.1"), lade("0.0.2", "voor"), lade("0.0.1", "voor")]],
    ["een lade links onderin en een reeks voor erboven", [N("0.0.0"), lade("0.0.0", "links"), lade("0.0.1", "voor"), BOVEN("0.0.1")]],
  ] as [string, Stap[]][])("geweigerd met `ladeReeksOnder`: %s", (_, lijst) => {
    // tot de laatste stap gaat het goed; de laatste stap is de weigering
    expect(isW(stappen(DOOS, lijst.slice(0, -1)))).toBe(false);
    const w = stappen(DOOS, lijst);
    expect(isW(w) && [w.reden, w.remedie]).toEqual(["weiger.ladeReeksOnder.reden", "weiger.ladeReeksOnder.remedie"]);
  });

  it("toegestaan en zonder fout: een reeks vanaf het onderste niveau (2 en 3 lades); één lade op een hoger niveau; twee lades aan verschillende kanten", () => {
    const twee = doe(DOOS, [lade("0.0.0", "voor"), BOVEN("0.0.0")]);
    expect([niveaus(twee), inv(twee)]).toEqual([["voor", "voor"], []]);
    const drie = doe(twee, [BOVEN("0.0.1")]);
    expect([niveaus(drie), inv(drie)]).toEqual([["voor", "voor", "voor"], []]);
    const een = doe(DOOS, [N("0.0.0"), lade("0.0.1", "voor")]);
    expect([niveaus(een), inv(een)]).toEqual([["-", "voor"], []]);
    const kanten = doe(DOOS, [N("0.0.0"), N("0.0.1"), lade("0.0.1", "voor"), lade("0.0.2", "links")]);
    expect([niveaus(kanten), inv(kanten)]).toEqual([["-", "voor", "links"], []]);
    // twee lades: de onderste weg laat één lade op niveau 2 (geen reeks), zoals in 0.9.6
    expect(niveaus(doe(twee, [GUM("0.0.0")]))).toEqual(["-", "voor"]);
  });

  it("de zoekfunctie tegen de bouw: op alle stapelingen tot vier niveaus binnen de kaders is `reeksenBovenNiveau` precies de botsing van de bovenplaat (INV7)", () => {
    const HOOG = kaal(160, 123, 260);
    const lijst: string[] = [];
    const bouw = (s: string) => {
      if (s.length >= 2) lijst.push(s);
      if (s.length < 4) for (const k of "-vl") bouw(s + k);
    };
    bouw("");
    let botst = 0;
    let binnen = 0;
    for (const s of lijst) {
      const o = bestand(HOOG, s);
      if (kaderFouten(o).length) continue;
      binnen++;
      const plaat = invarianten(berekenTemplate(o)).some((x) => x.code === "INV7" && /LG\d+\.\d+ ligt in de opening/.test(x.fout));
      expect(reeksenBovenNiveau(o.modulair!).length > 0, s).toBe(plaat);
      if (plaat) botst++;
    }
    expect([binnen, botst]).toEqual([BINNEN_4, BOTST_4]);
  });

  it("MR22: een bestand met zo'n reeks wordt gebouwd zoals het was; de gum op de bovenste lade en Lade erboven werken erop; een niveau erboven weghalen is geweigerd", () => {
    const HOOG = kaal(160, 123, 260);
    const o = bestand(HOOG, "-vv");
    // dezelfde bouw als vóór 0.9.7: de fout staat er nog (de bouw is niet veranderd)
    expect(inv(o).length).toBe(1);
    expect(niveaus(doe(o, [BOVEN("0.0.2")]))).toEqual(["-", "voor", "voor", "voor"]);
    expect(niveaus(doe(o, [GUM("0.0.2")]))).toEqual(["-", "voor"]);
    // een reeks met een niveau erboven botst niet en is geen fout; de gum op dat lege niveau zou haar wel laten botsen
    const met = bestand(HOOG, "-vv-");
    expect([inv(met), reeksenBovenNiveau(met.modulair!)]).toEqual([[], []]);
    // (MR30: de eerste gum haalt het dek van het lege niveau weg, de tweede het niveau zelf)
    expect(code(met, [GUM("0.0.3")])).toBe("");
    expect(code(met, [GUM("0.0.3"), GUM("0.0.3")])).toBe("ladeReeksOnder");
  });

  it("ook in een romp: de toren en de ladetoren komen niet bij een reeks boven een gewoon niveau; de ladetoren zelf (5 lades vanaf niveau 1) is goed", () => {
    const lt = voorbeeldRomp("ladetoren");
    expect(reeksenBovenNiveau(lt.modulair!)).toEqual([]);
    for (const r of Object.values(lt.modulair!.rompen ?? {})) expect(reeksenBovenNiveau({ ...lt.modulair!, ruimte: (r as { ruimte: NonNullable<Ontwerp["modulair"]>["ruimte"] }).ruimte })).toEqual([]);
    expect(isW(stappen(voorbeeldRomp("torenDeksel"), [N("laag2~0.0.0"), lade("laag2~0.0.1", "voor"), BOVEN("laag2~0.0.1")]))).toBe(true);
  });

  it("de teksten: reden en remedie in nl en en; de reden zegt wat er botst, de remedie wat met het gereedschap kan", () => {
    const [n, e] = [nl, en] as Record<string, string>[];
    expect(n!["weiger.ladeReeksOnder.reden"]).toBe("Een reeks lades boven elkaar die tot het bovenste niveau reikt, begint op het onderste niveau van het vak: anders ligt de bovenplaat in de opening van de bovenste lade.");
    expect(n!["weiger.ladeReeksOnder.remedie"]).toBe("Begin de reeks op het onderste niveau van het vak: zet daar een lade aan dezelfde kant en kies daarna Lade erboven.");
    expect(e!["weiger.ladeReeksOnder.reden"]).toContain("starts on the lowest level of the compartment");
    expect(e!["weiger.ladeReeksOnder.remedie"]).toContain("Drawer above");
    expect(n!["box.lade.bovenElkaar"]).toBe("Lade erboven");
    expect(e!["box.lade.bovenElkaar"]).toBe("Drawer above");
  });
});

// gemeten in stap C1 (de meting tot vijf niveaus gaf 108 binnen de kaders en 34 botsingen; tot vier niveaus:)
const BINNEN_4 = 68;
const BOTST_4 = 16;
