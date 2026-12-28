// H27 (modulaire doos, vanaf 0.8.5), bouwplan 0.8.5 stap F en G (MT1, MT3, MT4, MT5, MT9): elke regel van H27 heeft hier
// een test met het nummer van de regel. De getallen zijn de voorbeelden van H27 (27.2 tot en met 27.13).
import { describe, expect, it } from "vitest";
import { referentieLicht } from "../scripts/referenties";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { bewerk, gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { alleBakken, bakIn, alleRuimtes, celOp, herindeel, KADERS, leesPad, maakPad, niveausVan, zonderVak, type Modulair, type Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan, ruimteCellen } from "../src/boxbuilder/kern/modulair/cellen";
import { pasToe, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { losseBakMaten } from "../src/boxbuilder/kern/modulair/losse-bak";
import { VOORBEELDEN, voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { zetOm } from "../src/boxbuilder/kern/modulair/zet-om";
import type { Ontwerp, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

const t = 2;
const p = 0.2;
const r1 = (x: number) => Math.round(x * 10) / 10;
const EEN: Vakindeling = gelijkeIndeling("lengte", [1]);
const leeg = (vakindeling: Vakindeling = EEN): Ruimte => ({ vakindeling, inhoud: {} });

/** Een modulair ontwerp met deze maten en deze boom. */
function modulair(Li: number, Wi: number, Hi: number, m: Modulair): Ontwerp {
  const o = nieuwOntwerpVan("modulair", "nl");
  const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
  return { ...o, parameters: { ...o.parameters, Li: par(Li), Wi: par(Wi), Hi: par(Hi) }, modulair: m };
}
const stuk = (o: Ontwerp, code: string) => berekenTemplate(o).karton.filter((d) => d.code === code).map((d) => [d.lengte, d.breedte, d.aantal]);
const isWeigering = (x: Ontwerp | Weigering): x is Weigering => "reden" in x;

describe("H27.2 opbouw (MA1–MA8)", () => {
  it("MA1: template modulair, invoer Li, Wi, Hi; de Lege basisdoos is een bak 200 × 130 × 70 met één vak, zonder deksel", () => {
    const o = voorbeeld("leeg");
    expect(o.template).toBe("modulair");
    expect([o.parameters.Li?.waarde, o.parameters.Wi?.waarde, o.parameters.Hi?.waarde]).toEqual([200, 130, 70]);
    expect(o.modulair).toMatchObject({ basis: "bak", ruimte: { vakindeling: { rijen: [{ vakken: [{}] }] } } });
    expect(o.modulair?.deksel ?? false).toBe(false);
    // bouwplan 0.8.6, MU26 (K9): de Sieradendoos (stap E), de Theedoos (stap F), de Doos met luikjes (stap J, V90) en de Ladedoos (stap L) staan erbij
    // bouwplan 0.8.7, stap G: de Magneetdoos met inzet en de Magneetdoos met lade; stap H: de Sieradendoos met ladevanger (geen kaart, MG26)
    // bouwplan 0.9, MT55 (ronde 0.9.4, versie 0.9.5): het Ladekastje met frontplaten
    expect(Object.keys(VOORBEELDEN)).toEqual(["leeg", "naaidoos", "schrijfdoos", "bakInBak", "sieradendoos", "theedoos", "luikjes", "ladedoos", "magneetInzet", "magneetLade", "sieradendoosVanger", "theedoosMagneet", "luikjesMagneet", "venster", "magneetPen", "magneetFolie", "inzetEigen", "materiaal", "dekDeurWand", "vrijeVorm", "ladekastje"]);
    // bouwplan 0.9, MT55 (ronde 0.9.0): de Magneetdoos met pen en lus en met magneetfolie: de sluiting komt van de kaart
    expect(voorbeeld("magneetPen").sluiting).toEqual({ aantal: "auto", penLengte: 30, soort: "pen" });
    expect(voorbeeld("magneetFolie").sluiting?.magneet).toMatchObject({ paar: "folie", b: 10, d: 0.5 });
    expect(voorbeeld("magneetLade").sluiting).toBeUndefined();
  });

  it("MA2: basis bak = O1 (A 200 × 130; B 204 × 72; C 130 × 72); basis scharnier = O2 (K1 = K3 = 250,5 × 159,5; K2 = 250,5 × 102,5)", () => {
    const bak = voorbeeld("leeg");
    expect(stuk(bak, "A")).toEqual([[200, 130, 1]]);
    expect(stuk(bak, "B")).toEqual([[204, 72, 2]]);
    expect(stuk(bak, "C")).toEqual([[130, 72, 2]]);
    expect(berekenTemplate(bak).buitenmaat).toEqual({ lengte: 204, breedte: 134, hoogte: 72 });
    const doos = modulair(240, 150, 100, { basis: "scharnier", ruimte: leeg() });
    expect(stuk(doos, "K1")).toEqual([[250.5, 159.5, 1]]);
    expect(stuk(doos, "K3")).toEqual([[250.5, 159.5, 1]]);
    expect(stuk(doos, "K2")).toEqual([[250.5, 102.5, 1]]);
    expect(berekenTemplate(doos).buitenmaat).toEqual({ lengte: 250.5, breedte: 159.5, hoogte: 106.5 });
  });

  describe("MA3, MK3: gelijkheid met O1 en O2 (kartonstuklijst, bekledingsvlakken, stappenlijst)", () => {
    const gevallen: [string, "o1" | "o2", Modulair, [number, number, number], Record<string, number>][] = [
      ["bak 225 × 150 × 35, 3 + 3 vakken", "o1", { basis: "bak", ruimte: leeg(gelijkeIndeling("lengte", [3, 3])) }, [225, 150, 35], {}],
      ["bak 200 × 130 × 70, één vak", "o1", { basis: "bak", ruimte: leeg() }, [200, 130, 70], {}],
      ["bak met deksel 200 × 130 × 70, 2 vakken", "o1", { basis: "bak", deksel: true, ruimte: leeg(gelijkeIndeling("lengte", [2])) }, [200, 130, 70], { deksel: 1 }],
      ["scharnierdoos 135 × 92,5 × 24, 2 vakken", "o2", { basis: "scharnier", ruimte: leeg(gelijkeIndeling("lengte", [2])) }, [135, 92.5, 24], {}],
      ["scharnierdoos 240 × 150 × 100, kruis 2 × 2", "o2", { basis: "scharnier", ruimte: leeg({ ...gelijkeIndeling("breedte", [2, 2]), methode: "kruis" }) }, [240, 150, 100], {}],
    ];
    for (const [naam, template, m, [Li, Wi, Hi], extra] of gevallen) {
      it(naam, () => {
        const mod = modulair(Li, Wi, Hi, m);
        const basis = nieuwOntwerpVan(template, "nl");
        const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
        const oud: Ontwerp = {
          ...basis,
          naam: mod.naam,
          parameters: { ...basis.parameters, Li: par(Li), Wi: par(Wi), Hi: par(Hi), ...Object.fromEntries(Object.entries(extra).map(([k, w]) => [k, par(w)])) },
          segmenten: { bak: { vakindeling: m.ruimte.vakindeling } },
          bekleding: mod.bekleding ?? [],
        };
        const a = berekenTemplate(mod);
        const b = berekenTemplate(oud);
        expect(a.karton).toEqual(b.karton);
        expect(a.bekleding).toEqual(b.bekleding);
        expect(a.blokken).toEqual(b.blokken);
        expect(a.buitenmaat).toEqual(b.buitenmaat);
        expect(a.afgeleid).toEqual(b.afgeleid);
        expect(handleidingStappen(mod, a)).toEqual(handleidingStappen(oud, b));
        // de hele referentie (stuklijst met papier en linnen, meldingen, stappen als tekst), behalve de naam van de template
        const { template: _a, ...ra } = referentieLicht(mod);
        const { template: _b, ...rb } = referentieLicht(oud);
        void _a;
        void _b;
        expect(ra).toEqual(rb);
      });
    }

    it("de testwaarden van O1 (H11.6): buiten 229 × 154 × 37; hs = 33,5; lang schot 224,5 × 33,5; kort schot 73,5 × 33,5 (4×)", () => {
      const o = modulair(225, 150, 35, { basis: "bak", ruimte: leeg(gelijkeIndeling("lengte", [3, 3])) });
      const r = berekenTemplate(o);
      expect(r.buitenmaat).toEqual({ lengte: 229, breedte: 154, hoogte: 37 });
      expect(r.afgeleid.hs).toBe(33.5);
      expect(stuk(o, "SL")).toEqual([[224.5, 33.5, 1]]);
      expect(stuk(o, "SK")).toEqual([[73.5, 33.5, 4]]);
    });
  });

  it("MA4: een ruimte = vakindeling van H12 en per vak (sleutel rij.vak, vanaf 0) de niveaus; Naaidoos: 2 vakken van 118,6 × 149,6", () => {
    const m = voorbeeld("naaidoos").modulair!;
    expect(m.ruimte.vakindeling.rijen.map((r) => r.vakken.length)).toEqual([2]);
    expect(niveausVan(m.ruimte, 0, 0)).toHaveLength(2);
    expect(niveausVan(m.ruimte, 0, 1)).toHaveLength(1);
    const c = ruimteCellen(m.ruimte, { lengte: 239.6, breedte: 149.6 }, 99.8, t, p);
    expect(c.vakken.map((v) => [r1(v.b), r1(v.h)])).toEqual([[118.6, 149.6], [118.6, 149.6]]);
  });

  it("MA5: niveau = hoogte (afgeleid of vastgezet), drager (standaard kort) en module; het bovenste niveau heeft geen hoogte", () => {
    const [n1, n2] = niveausVan(voorbeeld("naaidoos").modulair!.ruimte, 0, 0);
    expect(n1).toMatchObject({ hoogte: { waarde: 48, status: "vastgezet" } });
    expect(n1!.module).toBeUndefined();
    expect(n2!.hoogte).toBeUndefined();
    expect(n2!.drager ?? "kort").toBe("kort");
    expect(n2!.module).toMatchObject({ soort: "bak", lussen: true });
  });

  it("MA6: het pad van een cel is rij.vak.niveau; in een bak: pad / pad", () => {
    expect(leesPad("0.0.1")).toEqual([{ rij: 0, vak: 0, niveau: 1 }]);
    expect(leesPad("0.0.1/0.1.0")).toEqual([{ rij: 0, vak: 0, niveau: 1 }, { rij: 0, vak: 1, niveau: 0 }]);
    expect(maakPad([{ rij: 0, vak: 0, niveau: 1 }, { rij: 0, vak: 1, niveau: 0 }])).toBe("0.0.1/0.1.0");
    expect(leesPad("0.0")).toBeUndefined();
    expect(leesPad("a.b.c")).toBeUndefined();
    const m = voorbeeld("bakInBak").modulair!;
    expect(celOp(m, "0.0.1")?.niveau.module?.soort).toBe("bak");
    expect(celOp(m, "0.0.1/0.0.0")?.bakken).toBe(1);
    expect(celOp(m, "0.0.1/1.0.0")?.niveau.module?.soort).toBe("bak");
    expect(celOp(m, "0.0.1/1.0.0/0.1.0")?.bakken).toBe(2);
    expect(celOp(m, "0.5.0")).toBeUndefined();
  });

  it("MA7: elke ruimte is een segment: de doos heeft het id bak, een losse bak het pad van zijn cel", () => {
    expect(alleRuimtes(voorbeeld("leeg").modulair!).map((x) => x.segment)).toEqual(["bak"]);
    expect(alleRuimtes(voorbeeld("schrijfdoos").modulair!).map((x) => x.segment)).toEqual(["bak", "0.0.1"]);
    expect(alleRuimtes(voorbeeld("bakInBak").modulair!).map((x) => x.segment)).toEqual(["bak", "0.0.1", "0.0.1/1.0.0"]);
    expect(Object.keys(berekenTemplate(voorbeeld("leeg")).segmenten)).toEqual(["bak"]);
  });

  describe("MA8: kaders (elk gereedschap toetst ze, MR22)", () => {
    it("(a) ten hoogste 3 bakken in elkaar", () => {
      expect(KADERS.bakken).toBe(3);
      let o = modulair(400, 300, 200, { basis: "bak", ruimte: leeg() });
      let pad = "0.0.0";
      for (let i = 0; i < 3; i++) {
        const n = pasToe(o, { soort: "bak" }, pad);
        expect(isWeigering(n), `bak ${i + 1}`).toBe(false);
        o = n as Ontwerp;
        pad = `${pad}/0.0.0`;
      }
      expect(alleBakken(o.modulair!)).toHaveLength(3);
      const vierde = pasToe(o, { soort: "bak" }, pad);
      expect(vierde).toMatchObject({ reden: "weiger.bakken.reden", remedie: "weiger.bakken.remedie" });
    });

    it("(b) elke zijde van een vak ≥ vmin = 20: 11 vakken in de rij van de Naaidoos (19,6) wordt geweigerd", () => {
      const o = modulair(240, 150, 100, { basis: "scharnier", ruimte: leeg(gelijkeIndeling("lengte", [10])) });
      expect(r1((239.6 - 10 * 2.4) / 11)).toBe(19.6);
      expect(pasToe(o, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "")).toMatchObject({ reden: "weiger.vak.reden", remedie: "weiger.vak.remedie" });
      const tien = modulair(240, 150, 100, { basis: "scharnier", ruimte: leeg(gelijkeIndeling("lengte", [9])) });
      expect(isWeigering(pasToe(tien, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, ""))).toBe(false);
    });

    it("(c) de binnenhoogte van een losse bak ≥ 15", () => {
      expect(KADERS.bakhoogte).toBe(15);
      // Hi = 18: Hr = 17,8; bak: 17,8 − 1 − 0,2 − 2 = 14,6 → 14,5 < 15
      const laag = modulair(200, 130, 18, { basis: "bak", ruimte: leeg() });
      expect(pasToe(laag, { soort: "bak" }, "0.0.0")).toMatchObject({ reden: "weiger.bakhoogte.reden", remedie: "weiger.bakhoogte.remedie" });
      // Hi = 18,5: 18,3 − 3,2 = 15,1 → 15
      const net = modulair(200, 130, 18.5, { basis: "bak", ruimte: leeg() });
      expect(isWeigering(pasToe(net, { soort: "bak" }, "0.0.0"))).toBe(false);
    });

    it("(d) ten hoogste 3 niveaus per vak", () => {
      expect(KADERS.niveaus).toBe(3);
      let o = modulair(200, 130, 100, { basis: "bak", ruimte: leeg() });
      for (let i = 0; i < 2; i++) o = pasToe(o, { soort: "niveau" }, "0.0.0") as Ontwerp;
      expect(niveausVan(o.modulair!.ruimte, 0, 0)).toHaveLength(3);
      expect(pasToe(o, { soort: "niveau" }, "0.0.0")).toMatchObject({ reden: "weiger.niveaus.reden", remedie: "weiger.niveaus.remedie" });
    });
  });
});

describe("H27.3 netto maat van een cel (MR1, MR2, MR17, MR18, MR13, MR12)", () => {
  it("MR1: Lege basisdoos: netto 199,6 × 129,6, Hr = 69,8; de enige cel is 199,6 × 129,6 × 69,8", () => {
    const c = cellenVan(voorbeeld("leeg"));
    expect(c).toHaveLength(1);
    expect(c[0]).toMatchObject({ pad: "0.0.0", segment: "bak" });
    expect([r1(c[0]!.netto.lengte), r1(c[0]!.netto.breedte), r1(c[0]!.netto.hoogte)]).toEqual([199.6, 129.6, 69.8]);
  });

  it("MR2, MR17: Naaidoos, vak 1: 2 steunen van 118,5 × 47,5; vloer 47,7; cel niveau 1: 118,6 × 144,8 × 47,7; niveau 2: 118,6 × 149,6 × 52,1", () => {
    const m = voorbeeld("naaidoos").modulair!;
    const c = ruimteCellen(m.ruimte, { lengte: 239.6, breedte: 149.6 }, 99.8, t, p);
    const vak = c.vakken[0]!;
    expect(vak.steunen.map((s) => [s.zijde, s.lengte, s.hoogte, s.niveau])).toEqual([["achter", 118.5, 47.5, 1], ["voor", 118.5, 47.5, 1]]);
    // papier zoals schotpapier: (lengte + 2 × 8) × (2 × hoogte + t)
    expect(vak.steunen.map((s) => [s.papier.lengte, s.papier.breedte])).toEqual([[134.5, 97], [134.5, 97]]);
    expect(vak.niveaus.map((n) => r1(n.vloer))).toEqual([0, 47.7]);
    expect(vak.niveaus.map((n) => [r1(n.netto.lengte), r1(n.netto.breedte), r1(n.netto.hoogte)])).toEqual([[118.6, 144.8, 47.7], [118.6, 149.6, 52.1]]);
    // vak 2 heeft één niveau: de hele hoogte
    expect(c.vakken[1]!.niveaus.map((n) => [r1(n.netto.lengte), r1(n.netto.breedte), r1(n.netto.hoogte)])).toEqual([[118.6, 149.6, 99.8]]);
    expect(c.vakken[1]!.steunen).toEqual([]);
  });

  it("MR18: afgeleide hoogte = de vrije hoogte gelijk verdeeld, naar beneden op 1 (Hi = 100: 49; steun 48,5; vloer 48,7; niveau 2 = 51,1)", () => {
    const o = pasToe(modulair(240, 150, 100, { basis: "bak", ruimte: leeg() }), { soort: "niveau" }, "0.0.0") as Ontwerp;
    const [n1, n2] = niveausVan(o.modulair!.ruimte, 0, 0);
    expect(n1!.hoogte?.status ?? "afgeleid").toBe("afgeleid");
    expect(n2).toMatchObject({ drager: "kort" });
    const vak = ruimteCellen(o.modulair!.ruimte, { lengte: 239.6, breedte: 149.6 }, 99.8, t, p).vakken[0]!;
    expect(vak.niveaus[0]!.hoogte).toBe(49);
    expect(vak.steunen[0]!.hoogte).toBe(48.5);
    expect(r1(vak.niveaus[1]!.vloer)).toBe(48.7);
    expect(r1(vak.niveaus[1]!.netto.hoogte)).toBe(51.1);
  });

  it("MR18: drie niveaus met niveau 1 vastgezet op 30: (99,8 − 30) ÷ 2 = 34,9 → 34", () => {
    const ruimte: Ruimte = { vakindeling: EEN, inhoud: { "0.0": [{ hoogte: { waarde: 30, bron: "gebruiker", status: "vastgezet" } }, {}, {}] } };
    const vak = ruimteCellen(ruimte, { lengte: 239.6, breedte: 149.6 }, 99.8, t, p).vakken[0]!;
    expect(vak.niveaus.map((n) => n.hoogte)).toEqual([30, 34, undefined]);
  });

  it("MR18: te laag (Hi = 36: 17 < 18,2) wordt geweigerd: maak de doos hoger", () => {
    const o = modulair(240, 150, 36, { basis: "bak", ruimte: leeg() });
    expect(pasToe(o, { soort: "niveau" }, "0.0.0")).toMatchObject({ reden: "weiger.niveauhoogte.reden", remedie: "weiger.niveauhoogte.remedie" });
    expect(isWeigering(pasToe(modulair(240, 150, 40, { basis: "bak", ruimte: leeg() }), { soort: "niveau" }, "0.0.0"))).toBe(false);
  });

  it("MR13: drager kort = de zijden met de kleinste vakmaat (Naaidoos: achter en voor); lang = de andere; gelijke maten: links en rechts", () => {
    const zijden = (drager: "kort" | "lang" | "rondom", netto: { lengte: number; breedte: number }) =>
      ruimteCellen({ vakindeling: EEN, inhoud: { "0.0": [{ hoogte: { waarde: 48, bron: "gebruiker", status: "vastgezet" } }, { drager }] } }, netto, 99.8, t, p).vakken[0]!.steunen.map((s) => [s.zijde, s.lengte]);
    expect(zijden("kort", { lengte: 118.6, breedte: 149.6 })).toEqual([["achter", 118.5], ["voor", 118.5]]);
    expect(zijden("lang", { lengte: 118.6, breedte: 149.6 })).toEqual([["links", 149.5], ["rechts", 149.5]]);
    expect(zijden("kort", { lengte: 149.6, breedte: 118.6 })).toEqual([["links", 118.5], ["rechts", 118.5]]);
    expect(zijden("kort", { lengte: 120, breedte: 120 })).toEqual([["links", 120], ["rechts", 120]]);
  });

  it("MR13: rondom: de korte zijden lopen door (2 × 118,5), de lange staan ertussen (2 × 144,5); cel niveau 1: 113,8 × 144,8", () => {
    const vak = ruimteCellen({ vakindeling: EEN, inhoud: { "0.0": [{ hoogte: { waarde: 48, bron: "gebruiker", status: "vastgezet" } }, { drager: "rondom" }] } }, { lengte: 118.6, breedte: 149.6 }, 99.8, t, p).vakken[0]!;
    expect(vak.steunen.map((s) => [s.zijde, s.lengte, s.hoogte])).toEqual([["achter", 118.5, 47.5], ["voor", 118.5, 47.5], ["links", 144.5, 47.5], ["rechts", 144.5, 47.5]]);
    expect([r1(vak.niveaus[0]!.netto.lengte), r1(vak.niveaus[0]!.netto.breedte)]).toEqual([113.8, 144.8]);
  });

  it("MR12: steunen van twee niveaus aan dezelfde zijde: de hoge tegen de wand (59,5), de lage ertegenaan (29,5); cellen 140, 144,8 en 149,6 breed; hoog 29,7, 30 en 40,1", () => {
    const vast = (waarde: number) => ({ hoogte: { waarde, bron: "gebruiker" as const, status: "vastgezet" as const } });
    const vak = ruimteCellen({ vakindeling: EEN, inhoud: { "0.0": [vast(30), vast(30), {}] } }, { lengte: 118.6, breedte: 149.6 }, 99.8, t, p).vakken[0]!;
    // de hoge steun komt eerst (MR23)
    expect(vak.steunen.map((s) => [s.zijde, s.niveau, s.lengte, s.hoogte, r1(s.afstand)])).toEqual([
      ["achter", 2, 118.5, 59.5, 0],
      ["voor", 2, 118.5, 59.5, 0],
      ["achter", 1, 118.5, 29.5, 2.4],
      ["voor", 1, 118.5, 29.5, 2.4],
    ]);
    expect(vak.niveaus.map((n) => r1(n.netto.breedte))).toEqual([140, 144.8, 149.6]);
    expect(vak.niveaus.map((n) => r1(n.netto.hoogte))).toEqual([29.7, 30, 40.1]);
  });
});

describe("H27.4 losse bak en schuifbak, H27.5 deksel, H27.6 pasregels (maten)", () => {
  it("MR4, MR5, MS1, MS3: Naaidoos: de bak is binnen 112 × 143 × 48,5; karton buiten 116 × 147 × 50,5; bekleed 116,4 × 147,4 × 50,7; speling 1,1", () => {
    const m = losseBakMaten({ lengte: 118.6, breedte: 149.6, hoogte: 52.1 }, { soort: "bak", ruimte: leeg() }, t, p);
    expect([m.Li, m.Wi, m.Hi]).toEqual([112, 143, 48.5]);
    expect(m.bak.karton).toEqual({ lengte: 116, breedte: 147, hoogte: 50.5 });
    expect([r1(m.bak.bekleed.lengte), r1(m.bak.bekleed.breedte), r1(m.bak.bekleed.hoogte)]).toEqual([116.4, 147.4, 50.7]);
    expect([r1(m.speling.lengte), r1(m.speling.breedte)]).toEqual([1.1, 1.1]);
    // MS3: de beklede bak ligt 1,4 onder de bovenkant van zijn cel
    expect(r1(m.speling.boven)).toBe(1.4);
    // V2: draagvlak per steun = ts − speling = 1,3
    expect(r1(t + 2 * p - m.speling.breedte)).toBe(1.3);
  });

  it("MR16: bak in bak: ruimte van de bak netto 111,6 × 142,6, Hr = 48,3; 2 rijen: vak 111,6 × 70,1; kleine bak binnen 105 × 63,5 × 45; vakken 51,1 × 63,1", () => {
    const cellen = cellenVan(voorbeeld("bakInBak"));
    const inBak = cellen.filter((c) => c.segment === "0.0.1");
    expect(inBak.map((c) => c.pad)).toEqual(["0.0.1/0.0.0", "0.0.1/1.0.0"]);
    expect(inBak.map((c) => [r1(c.netto.lengte), r1(c.netto.breedte), r1(c.netto.hoogte)])).toEqual([[111.6, 70.1, 48.3], [111.6, 70.1, 48.3]]);
    const klein = cellen.filter((c) => c.segment === "0.0.1/1.0.0");
    expect(klein.map((c) => [r1(c.netto.lengte), r1(c.netto.breedte)])).toEqual([[51.1, 63.1], [51.1, 63.1]]);
    const m = losseBakMaten({ lengte: 111.6, breedte: 70.1, hoogte: 48.3 }, { soort: "bak", ruimte: leeg() }, t, p);
    expect([m.Li, m.Wi, m.Hi]).toEqual([105, 63.5, 45]);
    expect(m.bak.karton).toEqual({ lengte: 109, breedte: 67.5, hoogte: 47 });
  });

  it("MR19, MS2: Schrijfdoos: steunen 279,5 × 35,5 aan de lange zijden; cel niveau 2: 279,6 × 119,6 × 34,1; schuifbak binnen 135 × 113 × 30,5; schuifweg 140,2", () => {
    const o = voorbeeld("schrijfdoos");
    const vak = ruimteCellen(o.modulair!.ruimte, { lengte: 279.6, breedte: 119.6 }, 69.8, t, p).vakken[0]!;
    expect(vak.steunen.map((s) => [s.zijde, s.lengte, s.hoogte])).toEqual([["achter", 279.5, 35.5], ["voor", 279.5, 35.5]]);
    const cel = vak.niveaus[1]!.netto;
    expect([r1(cel.lengte), r1(cel.breedte), r1(cel.hoogte)]).toEqual([279.6, 119.6, 34.1]);
    const m = losseBakMaten(cel, { soort: "bak", schuif: true, ruimte: leeg() }, t, p);
    expect([m.Li, m.Wi, m.Hi]).toEqual([135, 113, 30.5]);
    expect(m.bak.karton).toEqual({ lengte: 139, breedte: 117, hoogte: 32.5 });
    expect(r1(m.schuifweg!)).toBe(140.2);
    expect(r1(m.speling.breedte)).toBe(1.1);
    // de vakken en het schot van de schuifbak
    const inBak = cellenVan(o).filter((c) => c.segment === "0.0.1");
    expect(inBak.map((c) => [r1(c.netto.lengte), r1(c.netto.breedte)])).toEqual([[66.1, 112.6], [66.1, 112.6]]);
  });

  it("MR15: deksel van O1: Lege basisdoos met deksel: hd = 26; F 205,5 × 135,5; G 209,5 × 26 (2×); H 135,5 × 26 (2×); geen bovengrens (Hi = 150 → 54)", () => {
    const o = voorbeeld("leeg");
    const met: Ontwerp = { ...o, modulair: { ...o.modulair!, deksel: true } };
    expect(berekenTemplate(met).afgeleid.hd).toBe(26);
    expect(stuk(met, "F")).toEqual([[205.5, 135.5, 1]]);
    expect(stuk(met, "G")).toEqual([[209.5, 26, 2]]);
    expect(stuk(met, "H")).toEqual([[135.5, 26, 2]]);
    expect(berekenTemplate({ ...met, parameters: { ...met.parameters, Hi: { waarde: 150, bron: "gebruiker", status: "vastgezet" } } }).afgeleid.hd).toBe(54);
    // B15: de randhoogte is vrij te geven
    expect(berekenTemplate({ ...met, parameters: { ...met.parameters, hd: { waarde: 30, bron: "gebruiker", status: "vastgezet" } } }).afgeleid.hd).toBe(30);
    // de scharnierdoos heeft geen deksel
    expect(stuk({ ...met, modulair: { ...met.modulair!, basis: "scharnier" } }, "F")).toEqual([]);
  });
});

describe("MD2, MT4: herindeel (de inhoud verhuist mee met zijn vak)", () => {
  const bak = { module: { soort: "bak" as const, ruimte: leeg() } };
  const basis: Ruimte = { vakindeling: gelijkeIndeling("lengte", [2, 2]), inhoud: { "0.1": [bak], "1.0": [{ hoogte: { waarde: 30, bron: "gebruiker", status: "vastgezet" } }, {}] } };

  it("vak erbij en rij erbij: alles blijft in zijn vak", () => {
    for (const op of [{ soort: "vak-erbij", rij: 0 }, { soort: "rij-erbij" }] as const) {
      const uit = herindeel(basis, bewerk(basis.vakindeling, op), op);
      expect(uit.ruimte.inhoud).toEqual(basis.inhoud);
      expect(uit.zonderVak).toEqual([]);
    }
  });

  it("vak weg: een vak met een module dat verdwijnt, geeft een melding; de module blijft bewaard", () => {
    const op = { soort: "vak-weg", rij: 0 } as const;
    const uit = herindeel(basis, bewerk(basis.vakindeling, op), op);
    expect(uit.zonderVak).toEqual(["0.1"]);
    expect(uit.ruimte.inhoud["0.1"]).toEqual([bak]);
    expect(zonderVak(uit.ruimte)).toEqual(["0.1"]);
    // het vak komt terug: de module staat er weer in
    const terug = herindeel(uit.ruimte, bewerk(uit.ruimte.vakindeling, { soort: "vak-erbij", rij: 0 }), { soort: "vak-erbij", rij: 0 });
    expect(terug.zonderVak).toEqual([]);
    // een leeg vak dat verdwijnt: geen melding
    const leegWeg = herindeel(basis, bewerk(basis.vakindeling, { soort: "vak-weg", rij: 1 }), { soort: "vak-weg", rij: 1 });
    expect(leegWeg.zonderVak).toEqual([]);
  });

  it("rij weg: de rijen erna schuiven op; de inhoud van de rij die verdwijnt, geeft een melding", () => {
    const op = { soort: "rij-weg", rij: 0 } as const;
    const uit = herindeel(basis, bewerk(basis.vakindeling, op), op);
    // rij 1 is nu rij 0
    expect(uit.ruimte.inhoud["0.0"]).toEqual(basis.inhoud["1.0"]);
    expect(uit.zonderVak).toEqual(["1.1"]);
    expect(uit.ruimte.inhoud["1.1"]).toEqual([bak]);
    const laatste = { soort: "rij-weg", rij: 1 } as const;
    const uit2 = herindeel(basis, bewerk(basis.vakindeling, laatste), laatste);
    expect(uit2.ruimte.inhoud["0.1"]).toEqual([bak]);
    expect(uit2.zonderVak).toEqual(["1.0"]);
  });

  it("MT4: via het gereedschap Vakken: de bak van de Naaidoos blijft in vak 1 na een vak erbij; na vak weg (2×) een melding in het resultaat", () => {
    let o = pasToe(voorbeeld("naaidoos"), { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "") as Ontwerp;
    expect(celOp(o.modulair!, "0.0.1")?.niveau.module?.soort).toBe("bak");
    expect(berekenTemplate(o).meldingen.filter((x) => x.code === "module-zonder-vak")).toEqual([]);
    const naaidoos = voorbeeld("naaidoos");
    const eenVak: Ontwerp = { ...naaidoos, modulair: { ...naaidoos.modulair!, ruimte: { vakindeling: gelijkeIndeling("lengte", [2]), inhoud: { "0.1": naaidoos.modulair!.ruimte.inhoud["0.0"]! } } } };
    o = pasToe(eenVak, { soort: "vakken", bewerking: { soort: "vak-weg", rij: 0 } }, "") as Ontwerp;
    expect(berekenTemplate(o).meldingen.filter((x) => x.code === "module-zonder-vak")).toHaveLength(1);
  });
});

describe("MK4, MT3, MR22: pasToe is zuiver; een weigering heeft een reden en een remedie in beide talen", () => {
  const weigeringen: [string, () => Ontwerp | Weigering][] = [
    ["vierde bak", () => {
      let o = modulair(400, 300, 200, { basis: "bak", ruimte: leeg() });
      for (const pad of ["0.0.0", "0.0.0/0.0.0", "0.0.0/0.0.0/0.0.0"]) o = pasToe(o, { soort: "bak" }, pad) as Ontwerp;
      return pasToe(o, { soort: "bak" }, "0.0.0/0.0.0/0.0.0/0.0.0");
    }],
    ["vierde niveau", () => {
      let o = modulair(200, 130, 100, { basis: "bak", ruimte: leeg() });
      for (let i = 0; i < 2; i++) o = pasToe(o, { soort: "niveau" }, "0.0.0") as Ontwerp;
      return pasToe(o, { soort: "niveau" }, "0.0.0");
    }],
    ["niveau te laag", () => pasToe(modulair(240, 150, 36, { basis: "bak", ruimte: leeg() }), { soort: "niveau" }, "0.0.0")],
    ["bak te laag", () => pasToe(modulair(200, 130, 18, { basis: "bak", ruimte: leeg() }), { soort: "bak" }, "0.0.0")],
    ["bak in een vak dat te smal is", () => pasToe(modulair(200, 26, 70, { basis: "bak", ruimte: leeg() }), { soort: "bak" }, "0.0.0")],
    ["vak te smal", () => pasToe(modulair(240, 150, 100, { basis: "scharnier", ruimte: leeg(gelijkeIndeling("lengte", [10])) }), { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "")],
    ["de cel heeft al een bak", () => pasToe(voorbeeld("naaidoos"), { soort: "bak" }, "0.0.1")],
    ["een cel die niet bestaat", () => pasToe(voorbeeld("naaidoos"), { soort: "bak" }, "3.0.0")],
    ["gum op een lege cel van niveau 1", () => pasToe(voorbeeld("leeg"), { soort: "gum" }, "0.0.0")],
    ["gum op een niveau onder een ander niveau", () => pasToe(voorbeeld("naaidoos"), { soort: "gum" }, "0.0.0")],
    ["deksel op een scharnierdoos", () => pasToe(voorbeeld("naaidoos"), { soort: "deksel", aan: true }, "")],
  ];

  for (const [naam, maak] of weigeringen) {
    it(`weigering: ${naam}`, () => {
      const uit = maak();
      expect(isWeigering(uit), naam).toBe(true);
      const w = uit as Weigering;
      for (const taal of [nl, en] as Record<string, string>[]) {
        expect(taal[w.reden], w.reden).toBeTruthy();
        expect(taal[w.remedie], w.remedie).toBeTruthy();
      }
    });
  }

  it("een geweigerde stap en een geslaagde stap veranderen het ontwerp niet (zuiver)", () => {
    const o = voorbeeld("naaidoos");
    const voor = JSON.stringify(o);
    pasToe(o, { soort: "bak" }, "0.0.1");
    pasToe(o, { soort: "niveau" }, "0.1.0");
    pasToe(o, { soort: "bak" }, "0.1.0");
    pasToe(o, { soort: "gum" }, "0.0.1");
    expect(JSON.stringify(o)).toBe(voor);
  });

  it("MU2, MU3: Niveau op vak 2 van de Naaidoos, Bak op de nieuwe cel, Bak in de bak; Gum haalt eerst de bak weg, dan het niveau", () => {
    let o = pasToe(voorbeeld("naaidoos"), { soort: "niveau" }, "0.1.0") as Ontwerp;
    expect(niveausVan(o.modulair!.ruimte, 0, 1)).toHaveLength(2);
    o = pasToe(o, { soort: "bak" }, "0.1.1") as Ontwerp;
    expect(celOp(o.modulair!, "0.1.1")?.niveau.module).toMatchObject({ soort: "bak" });
    o = pasToe(o, { soort: "bak" }, "0.1.1/0.0.0") as Ontwerp;
    expect(alleBakken(o.modulair!).map((b) => b.pad)).toEqual(["0.0.1", "0.1.1", "0.1.1/0.0.0"]);
    expect(berekenTemplate(o).meldingen).toEqual([]);
    o = pasToe(o, { soort: "gum" }, "0.1.1") as Ontwerp;
    expect(celOp(o.modulair!, "0.1.1")?.niveau.module).toBeUndefined();
    o = pasToe(o, { soort: "gum" }, "0.1.1") as Ontwerp;
    expect(niveausVan(o.modulair!.ruimte, 0, 1)).toHaveLength(1);
    expect(o.modulair).toEqual(voorbeeld("naaidoos").modulair);
  });

  it("drager, schuifbak, lussen en deksel zijn ook gereedschap (MU2, MU6, MU7)", () => {
    let o = pasToe(voorbeeld("naaidoos"), { soort: "drager", drager: "rondom" }, "0.0.1") as Ontwerp;
    expect(celOp(o.modulair!, "0.0.1")?.niveau.drager).toBe("rondom");
    expect(pasToe(o, { soort: "drager", drager: "lang" }, "0.0.0")).toMatchObject({ reden: "weiger.drager.reden" });
    o = pasToe(o, { soort: "lussen", aan: false }, "0.0.1") as Ontwerp;
    expect(bakIn(celOp(o.modulair!, "0.0.1")?.niveau)?.lussen).toBe(false);
    o = pasToe(o, { soort: "schuif", aan: true }, "0.0.1") as Ontwerp;
    expect(bakIn(celOp(o.modulair!, "0.0.1")?.niveau)?.schuif).toBe(true);
    const d = pasToe(voorbeeld("leeg"), { soort: "deksel", aan: true }, "") as Ontwerp;
    expect(d.modulair?.deksel).toBe(true);
  });
});

describe("MT5, G2: bestand", () => {
  for (const naam of Object.keys(VOORBEELDEN) as (keyof typeof VOORBEELDEN)[]) {
    it(`${naam}: bewaren en openen geeft hetzelfde ontwerp`, () => {
      const o = voorbeeld(naam);
      const terug = leesOntwerp(schrijfOntwerp(o));
      expect(terug.ok).toBe(true);
      if (terug.ok) expect(terug.ontwerp).toEqual(o);
    });
  }

  it("een modulair bestand zonder het veld modulair opent als een lege bak (MA1); een fout in de boom wordt gemeld", () => {
    const o = voorbeeld("leeg");
    const { modulair: _m, ...zonder } = o;
    void _m;
    const terug = leesOntwerp(JSON.stringify(zonder));
    expect(terug.ok).toBe(true);
    if (terug.ok) expect(berekenTemplate(terug.ontwerp).karton).toEqual(berekenTemplate(o).karton);
    const fout = leesOntwerp(JSON.stringify({ ...o, modulair: { basis: "kist", ruimte: o.modulair!.ruimte } }));
    expect(fout.ok).toBe(false);
  });

  it("G2: een bestand van 0.8.4 (zonder modulair) opent zonder verschil", () => {
    // (0.9.7, stap C3: met O3a; O1, O2 en de Bakkentoren krijgen bij het openen `modulair` (27.33, OZ1–OZ3), behalve in de
    // vrije modus (EK4))
    for (const o of [nieuwOntwerpVan("o3a", "nl"), { ...nieuwOntwerpVan("o2", "nl"), modus: "vrij" as const }]) {
      const terug = leesOntwerp(schrijfOntwerp(o));
      expect(terug.ok && terug.ontwerp).toEqual(o);
      expect("modulair" in o).toBe(false);
    }
    const o2 = nieuwOntwerpVan("o2", "nl");
    const om = leesOntwerp(schrijfOntwerp(o2));
    expect(om.ok && om.ontwerp).toEqual(zetOm(o2));
  });
});
