// H25.15, stap 2 van de export voor de Cricut: opschonen en bewerken (CI4, CI5, CI8, CI9, CI10, CI11, CI13, CI15).
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../../../src/boxbuilder/kern/bekleding/papier";
import { strookRondom, wand3 } from "../../../src/boxbuilder/kern/bekleding/vormen";
import { bewerk, ketens, naarUitslag, overmaatlijn } from "../../../src/boxbuilder/kern/cricut/bewerken";
import { afstand, afstandTotRand, afstandTotStuk, inVeelhoek, omhullende, oppervlak } from "../../../src/boxbuilder/kern/cricut/meetkunde";
import type { BewerktDeel, CricutDeel, Lijn, Punt } from "../../../src/boxbuilder/kern/cricut/soorten";
import { voorbeeld } from "../../../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../../../src/boxbuilder/kern/templates";
import { bouwBand, OVERMAAT, type Uitslagdeel } from "../../../src/boxbuilder/kern/uitslag";
import { berekenVouwkarton } from "../../../src/boxbuilder/kern/vouwkarton";

const [AAN, UIT] = [{ overmaten: true, bogen: true }, { overmaten: false, bogen: false }];

/** Van een uitslag van de kern naar het deel van stap 1 (hier in de test; verzamelen.ts doet dit in de app). */
const deelVan = (u: Uitslagdeel, code = "P"): CricutDeel => {
  const { contour, vouwlijnen, naDrogenSnijden, methode, looprichting } = u;
  return { id: code, code, contour, vouwlijnen, naDrogenSnijden, sneden: u.sneden ?? [], methode, looprichting };
};
/** Een proefdeel: een rechthoek met eigen lijnen. */
const proef = (b: number, h: number, extra: Partial<CricutDeel> = {}): CricutDeel => {
  const contour = [p(0, 0), p(b, 0), p(b, h), p(0, h)];
  return { id: "proef", code: "P1", contour, vouwlijnen: [], naDrogenSnijden: [], sneden: [], methode: "strook", looprichting: null, ...extra };
};
const p = (x: number, y: number): Punt => ({ x, y });
const lijn = (x1: number, y1: number, x2: number, y2: number): Lijn => ({ van: p(x1, y1), naar: p(x2, y2) });

const kaarten = new Map<string, Map<string, Uitslagdeel>>();
/** De papieruitslagen van een kaart van het menu, per code (P1…). */
function papier(preset: string): Map<string, Uitslagdeel> {
  let uit = kaarten.get(preset);
  if (!uit) {
    const o: Ontwerp = nieuwOntwerpVan("modulair", "nl", preset);
    uit = new Map();
    for (const x of berekenPapier(o, berekenTemplate(o))) for (const k of x.keuzes) for (const d of k.optie.delen) if (d.uitslag && d.label) uit.set(d.label, d.uitslag);
    kaarten.set(preset, uit);
  }
  return uit;
}
const uitslag = (preset: string, code: string): Uitslagdeel => {
  const u = papier(preset).get(code);
  if (!u) throw new Error(`${preset} ${code} ontbreekt`);
  return u;
};
function vouwkarton(o: Ontwerp): Uitslagdeel {
  const u = berekenVouwkarton(o, berekenTemplate(o))[0]?.keuzes[0]?.optie.delen[0]?.uitslag;
  if (!u) throw new Error("geen vouwkarton");
  return u;
}

const terug = (d: BewerktDeel, q: Punt) => naarUitslag(q, d);
const lijnTerug = (d: BewerktDeel, l: Lijn): Lijn => ({ van: terug(d, l.van), naar: terug(d, l.naar) });
const zelfde = (a: Lijn, b: Lijn, tol = 0.01) => afstand(a.van, b.van) <= tol && afstand(a.naar, b.naar) <= tol;
/** De stukjes van alle sneden, teruggeschoven naar de uitslag. */
const stukjes = (d: BewerktDeel): Lijn[] =>
  d.sneden.flatMap((s) => {
    const n = s.gesloten ? s.punten.length : s.punten.length - 1;
    return Array.from({ length: n }, (_, i) => lijnTerug(d, { van: s.punten[i]!, naar: s.punten[(i + 1) % s.punten.length]! }));
  });
const strook = () => strookRondom("bak.buiten", 160, 160, { Ho: 42, t: 2, o: 15, f: 10 }, { onder: "verborgen" })[0]!;

describe("CI4: opschonen, afsnijden en verschuiven; teruggeschoven gelijk aan de uitslag", () => {
  it("CI4: zonder afsnijden zijn contour en vouwlijnen teruggeschoven gelijk aan de uitslag op 0,01 mm", () => {
    let delen = 0;
    let ingekort = 0;
    for (const kaart of ["sieradendoos", "luikjes", "ladekastje"]) {
      for (const [code, u] of papier(kaart)) {
        const d = bewerk(deelVan(u, code), "papier", { overmaten: false, bogen: true });
        delen++;
        expect(d.zonderOvermaat).toBe(false);
        const vak = omhullende(d.contour);
        expect([vak.x0, vak.y0]).toEqual([0, 0]);
        expect([d.b, d.h]).toEqual([vak.x1, vak.y1]);
        // dezelfde veelhoek: elk punt van de een ligt op de rand van de ander, en het oppervlak is gelijk
        const nieuw = d.contour.map((q) => terug(d, q));
        for (const q of nieuw) expect(afstandTotRand(q, u.contour)).toBeLessThanOrEqual(0.01);
        for (const q of u.contour) expect(afstandTotRand(q, nieuw)).toBeLessThanOrEqual(0.01);
        expect(oppervlak(nieuw)).toBeCloseTo(oppervlak(u.contour), 4);
        // een vouwlijn binnen de contour is gelijk; een die buiten de contour begint (linnen met schuine hoeken) is
        // alleen ingekort: zij ligt op dezelfde lijn
        expect(d.rillen.length, `${kaart} ${code}`).toBe(u.vouwlijnen.length);
        d.rillen.forEach((r, i) => {
          const v = u.vouwlijnen[i]!;
          const t = lijnTerug(d, r);
          const binnen = inVeelhoek(v.van, u.contour, 1e-4) && inVeelhoek(v.naar, u.contour, 1e-4);
          if (binnen) expect(zelfde(t, v), `${kaart} ${code} vouwlijn ${i}`).toBe(true);
          else ingekort++;
          for (const q of [t.van, t.naar]) expect(afstandTotStuk(q, v.van, v.naar)).toBeLessThanOrEqual(0.01);
        });
      }
    }
    expect(delen).toBeGreaterThan(20);
    // sieradendoos P15 (linnen): vier vouwlijnen beginnen buiten de schuine hoeken
    expect(ingekort).toBeGreaterThan(0);
  });

  it("CI4: met afsnijden ligt elk punt van de nieuwe contour op of binnen de oude", () => {
    let afgesneden = 0;
    for (const kaart of ["sieradendoos", "luikjes", "ladekastje"]) {
      for (const [code, u] of papier(kaart)) {
        const d = bewerk(deelVan(u, code), "papier", AAN);
        if (d.zonderOvermaat) afgesneden++;
        for (const q of d.contour) expect(inVeelhoek(terug(d, q), u.contour, 0.01), `${kaart} ${code}`).toBe(true);
        expect(oppervlak(d.contour)).toBeLessThanOrEqual(oppervlak(u.contour) + 1e-6);
      }
    }
    expect(afgesneden).toBeGreaterThanOrEqual(3);
  });

  it("CI4: dubbele punten, het herhaalde sluitpunt en punten op een rechte lijn vervallen; de draairichting maakt niet uit", () => {
    const rommel = [p(5, 5), p(5, 5), p(15, 5), p(25, 5), p(25, 25), p(5, 25), p(5, 5)];
    const d = bewerk(proef(0, 0, { contour: rommel }), "grijsbord", AAN);
    expect(d.contour).toEqual([p(0, 0), p(20, 0), p(20, 20), p(0, 20)]);
    expect(d.verschuiving).toEqual(p(5, 5));
    expect([d.b, d.h]).toEqual([20, 20]);
    const om = bewerk(proef(0, 0, { contour: [...rommel].reverse() }), "grijsbord", AAN);
    expect(oppervlak(om.contour)).toBe(400);
    expect(om.verschuiving).toEqual(p(5, 5));
  });
});

describe("CI8: de overmaat", () => {
  it("CI8: de strook met verborgen onderrand 647 × 61 wordt 645 × 59; de rand ligt op de overmaatlijn", () => {
    const u = strook();
    expect([u.breedte, u.hoogte]).toEqual([647, 61]);
    const lijnen = u.naDrogenSnijden.map((l) => overmaatlijn(u, l));
    expect(lijnen.map((o) => `${o?.as}${o?.waarde}${o?.teken}`)).toEqual(["x6451", "y591"]);
    const d = bewerk(deelVan(u), "papier", AAN);
    expect(d.zonderOvermaat).toBe(true);
    expect([d.b, d.h]).toEqual([645, 59]);
    expect(d.verschuiving).toEqual(p(0, 0));
    expect(d.sneden).toEqual([]);
    // oppervlak = uitslag min de twee stroken (de hoek telt één keer)
    for (const q of d.contour) expect(q.x <= 645 && q.y <= 59).toBe(true);
    expect(oppervlak(u.contour) - oppervlak(d.contour)).toBeCloseTo(647 * 61 - 645 * 59, 6);
    // met overmaten uit: de contour van de uitslag
    const met = bewerk(deelVan(u), "papier", { overmaten: false, bogen: true });
    expect([met.b, met.h, met.zonderOvermaat]).toEqual([647, 61, false]);
    expect(oppervlak(met.contour)).toBeCloseTo(oppervlak(u.contour), 6);
  });

  it("CI8: wand3 is aan elke kant precies de overmaat korter; oppervlak = uitslag min de stroken", () => {
    const u = wand3("deksel.buiten", 200, 120, 30, 2, 15);
    expect(u.naDrogenSnijden.map((l) => overmaatlijn(u, l)?.teken)).toEqual([-1, 1]);
    const d = bewerk(deelVan(u), "papier", AAN);
    expect(d.zonderOvermaat).toBe(true);
    expect(d.b).toBeCloseTo(u.breedte - 2 * OVERMAAT, 9);
    expect(d.h).toBeCloseTo(u.hoogte, 9);
    // CI4: aan de lage kant is afgesneden, dus de verschuiving is de overmaat
    expect(d.verschuiving).toEqual(p(OVERMAAT, 0));
    // de rand ligt op de overmaatlijn: teruggeschoven loopt de contour van x = 2 tot x = lengte − 2
    const vak = omhullende(d.contour.map((q) => terug(d, q)));
    expect(vak.x0).toBeCloseTo(OVERMAAT, 9);
    expect(vak.x1).toBeCloseTo(u.breedte - OVERMAAT, 9);
    // oppervlak = uitslag min de twee stroken
    expect(oppervlak(u.contour) - oppervlak(d.contour)).toBeCloseTo(2 * OVERMAAT * u.hoogte, 6);
    // de vouwlijnen zijn ingekort tot binnen de nieuwe contour (CI5)
    for (const r of d.rillen) for (const q of [r.van, r.naar]) expect(inVeelhoek(q, d.contour, 1e-4)).toBe(true);
  });

  it("CI8: een band (S1) heeft één overmaatlijn die niet over de hele breedte loopt", () => {
    const band = bouwBand("buiten-bak", 200, 120, { Ho: 40, t: 2, o: 15, f: 10 });
    const s1 = band.find((u) => u.naDrogenSnijden.length > 0)!;
    expect(s1.naDrogenSnijden).toHaveLength(1);
    const o = overmaatlijn(s1, s1.naDrogenSnijden[0]!);
    expect(o).not.toBeNull();
    const d = bewerk(deelVan(s1), "papier", AAN);
    expect(d.zonderOvermaat).toBe(true);
    const as = o!.as === "x" ? "b" : "h";
    const oud = o!.as === "x" ? s1.breedte : s1.hoogte;
    expect(d[as]).toBeCloseTo(oud - OVERMAAT, 9);
  });

  it("CI8: methode kruis geeft nooit een overmaatlijn; schuin, te breed of op de rand ook niet", () => {
    const l = lijn(98, 0, 98, 50);
    expect(overmaatlijn(proef(100, 50), l)).toEqual({ as: "x", waarde: 98, teken: 1 });
    expect(overmaatlijn(proef(100, 50, { methode: "kruis" }), l)).toBeNull();
    expect(overmaatlijn(proef(100, 50), lijn(97, 0, 97, 50))).toBeNull();
    expect(overmaatlijn(proef(100, 50), lijn(100, 0, 100, 50))).toBeNull();
    expect(overmaatlijn(proef(100, 50), lijn(98, 0, 99, 50))).toBeNull();
    // niet van rand tot rand: de strook voorbij de lijn steekt uit buiten het lijnstuk
    expect(overmaatlijn(proef(100, 50), lijn(98, 10, 98, 40))).toBeNull();
    // bij een kruis is de lijn een snede (hier van rand tot rand: CI10 laat haar weg); de contour blijft heel
    const kruis = bewerk(proef(100, 50, { methode: "kruis", naDrogenSnijden: [l] }), "papier", AAN);
    expect([kruis.b, kruis.zonderOvermaat, kruis.losStuk]).toEqual([100, false, true]);
    const kort = bewerk(proef(100, 50, { methode: "kruis", naDrogenSnijden: [lijn(98, 0, 98, 40)] }), "papier", AAN);
    expect([kort.b, kort.zonderOvermaat, kort.losStuk, kort.sneden.length]).toEqual([100, false, false, 1]);
  });

  it("CI8: van rand tot rand telt voor het stuk voorbij de lijn, niet voor de hele breedte", () => {
    // de strook van 2 mm ligt alleen onder x 10…90
    const contour = [p(0, 0), p(100, 0), p(100, 50), p(90, 50), p(90, 52), p(10, 52), p(10, 50), p(0, 50)];
    const d = proef(0, 0, { contour, naDrogenSnijden: [lijn(10, 50, 90, 50)] });
    expect(overmaatlijn(d, d.naDrogenSnijden[0]!)).toEqual({ as: "y", waarde: 50, teken: 1 });
    const b = bewerk(d, "linnen", AAN);
    expect(b.contour).toEqual([p(0, 0), p(100, 0), p(100, 50), p(0, 50)]);
    expect(b.zonderOvermaat).toBe(true);
  });

  it("CI8: vouwkarton en grijsbord hebben geen overmaat", () => {
    const d = proef(100, 50, { naDrogenSnijden: [lijn(98, 0, 98, 50)] });
    for (const soort of ["vouwkarton", "grijsbord"] as const) {
      const b = bewerk(d, soort, AAN);
      expect([b.b, b.zonderOvermaat]).toEqual([100, false]);
    }
  });
});

describe("CI9: sneden in het vel", () => {
  it("CI9: bij een boog (ladekastje P3) staat elke snede één keer, met dezelfde eindpunten als in de uitslag", () => {
    const u = uitslag("ladekastje", "P3");
    const sneden = u.naDrogenSnijden.filter((l) => !overmaatlijn(u, l));
    expect(u.naDrogenSnijden.length - sneden.length).toBe(1);
    expect(sneden.length).toBeGreaterThan(30);
    const d = bewerk(deelVan(u), "papier", AAN);
    expect(d.zonderOvermaat).toBe(true);
    // een waaier uit één punt op de contour snijdt niets los (CI10)
    expect(d.losStuk).toBe(false);
    const alle = [...sneden, ...(u.sneden ?? [])];
    const uit = stukjes(d);
    expect(uit).toHaveLength(alle.length);
    alle.forEach((l, i) => expect(zelfde(uit[i]!, l, 1e-6), `snede ${i}`).toBe(true));
    expect(d.sneden.every((s) => !s.gesloten)).toBe(true);
  });

  it("CI9: BK1 uit sneden (sieradendoos P1) volgt de schakelaar bogen; de overmaatlijn is nooit een snede", () => {
    const u = uitslag("sieradendoos", "P1");
    expect(u.sneden).toHaveLength(2);
    expect(u.naDrogenSnijden.every((l) => overmaatlijn(u, l))).toBe(true);
    const aan = bewerk(deelVan(u), "papier", AAN);
    expect(aan.sneden).toHaveLength(2);
    // een inkeping van 45° die op de contour begint, snijdt niets los
    expect(aan.losStuk).toBe(false);
    stukjes(aan).forEach((l, i) => expect(zelfde(l, u.sneden![i]!, 1e-6)).toBe(true));
    expect(bewerk(deelVan(u), "papier", { overmaten: true, bogen: false }).sneden).toEqual([]);
    expect(bewerk(deelVan(u), "papier", { overmaten: false, bogen: true }).sneden).toHaveLength(2);
  });

  it("CI8 en CI9 samen: de overmaat is afgesneden en de sneden zijn niet verlengd of verkort", () => {
    // een snede die tot in de overmaat loopt, blijft even lang
    const d = proef(100, 50, { naDrogenSnijden: [lijn(98, 0, 98, 50), lijn(60, 25, 99, 25)], sneden: [lijn(10, 0, 20, 10)] });
    const b = bewerk(d, "papier", AAN);
    expect([b.b, b.h, b.zonderOvermaat, b.losStuk]).toEqual([98, 50, true, false]);
    expect(b.sneden).toEqual([
      { punten: [p(60, 25), p(99, 25)], gesloten: false },
      { punten: [p(10, 0), p(20, 10)], gesloten: false },
    ]);
  });
});

describe("CI10: controle op een los stuk", () => {
  it("CI10: twee open sneden die een hoek afsnijden: losStuk, en de open sneden vervallen", () => {
    // twee losse sneden (niet kop aan staart) die samen met de contour de hoek rechtsonder lossnijden
    const d = proef(100, 50, { sneden: [lijn(80, 50, 80, 30), lijn(100, 30, 80, 30)] });
    const b = bewerk(d, "papier", AAN);
    expect(b.losStuk).toBe(true);
    expect(b.sneden).toEqual([]);
    // één snede van rand tot rand ook
    const dwars = bewerk(proef(100, 50, { naDrogenSnijden: [lijn(50, 0, 50, 50)] }), "papier", AAN);
    expect([dwars.losStuk, dwars.sneden.length]).toEqual([true, 0]);
    // twee sneden die elkaar kruisen en samen een hoek afsnijden
    const kruisend = bewerk(proef(100, 50, { sneden: [lijn(70, 50, 100, 20), lijn(100, 40, 60, 40), lijn(100, 30, 90, 30)] }), "papier", AAN);
    expect([kruisend.losStuk, kruisend.sneden.length]).toEqual([true, 0]);
  });

  it("CI10: een waaier uit een punt op de contour en een losse snede snijden niets los", () => {
    const waaier = [lijn(50, 0, 40, 10), lijn(50, 0, 45, 12), lijn(50, 0, 50, 13), lijn(50, 0, 55, 12)];
    const b = bewerk(proef(100, 50, { naDrogenSnijden: waaier, sneden: [lijn(20, 20, 30, 30)] }), "papier", AAN);
    expect(b.losStuk).toBe(false);
    expect(b.sneden).toHaveLength(5);
    // een snede die op de contour ligt, maakt geen stuk los
    const opRand = bewerk(proef(100, 50, { sneden: [lijn(20, 50, 60, 50)] }), "papier", AAN);
    expect([opRand.losStuk, opRand.sneden.length]).toEqual([false, 1]);
  });

  it("CI10: een gesloten ring uit een binnenkruis (luikjes P4) blijft en geeft geen losStuk", () => {
    const u = uitslag("luikjes", "P4");
    expect(u.methode).toBe("kruis");
    expect(u.naDrogenSnijden).toHaveLength(4);
    const d = bewerk(deelVan(u), "papier", AAN);
    expect([d.losStuk, d.zonderOvermaat]).toEqual([false, false]);
    expect(d.sneden).toHaveLength(1);
    expect(d.sneden[0]!.gesloten).toBe(true);
    expect(d.sneden[0]!.punten).toHaveLength(4);
    expect([d.b, d.h]).toEqual([u.breedte, u.hoogte]);
  });

  it("CI10: een contour die zichzelf kruist (de kern: een flap over een uitsparing) is zelf geen los stuk", () => {
    // de rand (65,50)→(52,37) kruist de rand (60,30)→(60,50), zoals bij een strook met een opening naast een hoek
    const contour = [p(0, 0), p(100, 0), p(100, 50), p(70, 50), p(70, 30), p(60, 30), p(60, 50), p(65, 50), p(52, 37), p(39, 50), p(0, 50)];
    const b = bewerk(proef(0, 0, { contour, sneden: [lijn(70, 30, 80, 20)] }), "papier", AAN);
    expect([b.losStuk, b.sneden.length]).toEqual([false, 1]);
    const los = bewerk(proef(0, 0, { contour, sneden: [lijn(70, 30, 80, 20), lijn(80, 20, 100, 20)] }), "papier", AAN);
    expect([los.losStuk, los.sneden.length]).toEqual([true, 0]);
  });

  it("CI10: de sneden van een venster met ingekorte flappen (maten van voorbeeld venster P10) sluiten samen een kring van alleen sneden: een bedoeld gat, geen los stuk", () => {
    // vier schuine sneden uit de hoeken van het gat en vier rechte ertussen: het middenstuk valt eruit; geen gesloten pad
    const s = [lijn(35, 35, 52, 57.768), lijn(91, 35, 74, 57.768), lijn(91, 110, 74, 87.232), lijn(35, 110, 52, 87.232)];
    const recht = [lijn(47.693, 52, 78.307, 52), lijn(74, 57.768, 74, 87.232), lijn(78.307, 93, 47.693, 93), lijn(52, 87.232, 52, 57.768)];
    const b = bewerk(proef(126, 145, { methode: "rechthoek", naDrogenSnijden: [...s, ...recht] }), "papier", AAN);
    expect([b.losStuk, b.sneden.length]).toEqual([false, 8]);
    // zonder de rechte sneden (alleen de schuine): niets los
    expect(bewerk(proef(126, 145, { methode: "rechthoek", naDrogenSnijden: s }), "papier", AAN).sneden).toHaveLength(4);
  });

  it("CI10: bij een los stuk blijft een gesloten ring wel staan; vouwkarton kent CI10 niet", () => {
    const ring = [lijn(10, 10, 20, 10), lijn(20, 10, 20, 20), lijn(20, 20, 10, 20), lijn(10, 20, 10, 10)];
    const d = proef(100, 50, { sneden: [...ring, lijn(50, 0, 50, 50)] });
    const b = bewerk(d, "papier", AAN);
    expect(b.losStuk).toBe(true);
    expect(b.sneden).toEqual([{ punten: [p(10, 10), p(20, 10), p(20, 20), p(10, 20)], gesloten: true }]);
    const vk = bewerk(d, "vouwkarton", AAN);
    expect([vk.losStuk, vk.sneden.length]).toEqual([false, 2]);
  });
});

describe("CI11: de twee schakelaars, los van elkaar", () => {
  it("CI11: de vier standen op een deel met overmaat en sneden; de sneden staan op dezelfde plaats als in de uitslag", () => {
    const u = uitslag("sieradendoos", "P1");
    const maat = (overmaten: boolean, bogen: boolean) => {
      const d = bewerk(deelVan(u), "papier", { overmaten, bogen });
      return { b: d.b, h: d.h, sneden: d.sneden.length, zonder: d.zonderOvermaat, d };
    };
    const [aa, au, ua, uu] = [maat(true, true), maat(true, false), maat(false, true), maat(false, false)];
    // CI11a: 2 mm verschil per overmaatlijn; CI11b verandert de maat niet
    expect([aa.b, aa.h, aa.sneden, aa.zonder]).toEqual([u.breedte - 2, u.hoogte - 2, 2, true]);
    expect([au.b, au.h, au.sneden, au.zonder]).toEqual([u.breedte - 2, u.hoogte - 2, 0, true]);
    expect([ua.b, ua.h, ua.sneden, ua.zonder]).toEqual([u.breedte, u.hoogte, 2, false]);
    expect([uu.b, uu.h, uu.sneden, uu.zonder]).toEqual([u.breedte, u.hoogte, 0, false]);
    expect(aa.d.contour).toEqual(au.d.contour);
    expect(ua.d.contour).toEqual(uu.d.contour);
    for (const x of [aa, ua]) stukjes(x.d).forEach((l, i) => expect(zelfde(l, u.sneden![i]!, 1e-6)).toBe(true));
    // met overmaten uit en bogen aan komt de overmaatlijn niet als snede in het bestand
    expect(stukjes(ua.d).some((l) => u.naDrogenSnijden.some((n) => zelfde(l, n)))).toBe(false);
  });

  it("CI11: aan de lage kant afgesneden (wand3 met een snede): in elke stand dezelfde plaats in de uitslag", () => {
    const u = wand3("deksel.buiten", 200, 120, 30, 2, 15);
    const snede = lijn(100, 0, 110, 10);
    const d = { ...deelVan(u), sneden: [snede] };
    const aan = bewerk(d, "papier", AAN);
    const uit = bewerk(d, "papier", { overmaten: false, bogen: true });
    expect(aan.sneden[0]!.punten[0]).toEqual(p(100 - OVERMAAT, 0));
    expect(uit.sneden[0]!.punten[0]).toEqual(p(100, 0));
    for (const b of [aan, uit]) expect(zelfde(stukjes(b)[0]!, snede, 1e-9)).toBe(true);
    expect(bewerk(d, "papier", UIT).sneden).toEqual([]);
  });
});

describe("CI13 en CI15: vouwkarton en paden", () => {
  it("CI13, CI15: de sleutel uit SVG: 51 stukjes worden 1 gesloten pad, ook met bogen uit", () => {
    const u = vouwkarton(voorbeeld("inzetEigen"));
    expect(u.sneden).toHaveLength(51);
    expect(ketens(u.sneden!)).toHaveLength(1);
    for (const standen of [AAN, UIT]) {
      const d = bewerk(deelVan(u, "VK1"), "vouwkarton", standen);
      expect(d.sneden).toHaveLength(1);
      expect(d.sneden[0]!.gesloten).toBe(true);
      expect(d.sneden[0]!.punten).toHaveLength(51);
      expect([d.losStuk, d.zonderOvermaat]).toEqual([false, false]);
      expect([d.b, d.h]).toEqual([u.breedte, u.hoogte]);
      stukjes(d).forEach((l, i) => expect(zelfde(l, u.sneden![i]!, 1e-6)).toBe(true));
      expect(d.rillen).toHaveLength(u.vouwlijnen.length);
    }
  });

  it("CI13, CI15: een rechthoek met lippen geeft 3 open paden", () => {
    const o = structuredClone(voorbeeld("inzetEigen"));
    const inhoud = o.modulair!.ruimte.inhoud as unknown as Record<string, { module: { uitsnedes?: unknown[] } }[]>;
    inhoud["0.0"]![0]!.module.uitsnedes = [{ vorm: "rechthoek", x: 99, y: 64, l: 80, b: 40, soort: "lippen" }];
    const u = vouwkarton(o);
    const d = bewerk(deelVan(u, "VK1"), "vouwkarton", UIT);
    expect(d.sneden.map((s) => `${s.punten.length}${s.gesloten}`)).toEqual(["2false", "2false", "2false"]);
    expect(d.rillen).toHaveLength(10);
  });

  it("CI13: grijsbord: gaten en sleuven altijd, los van de schakelaar bogen", () => {
    const gat = [lijn(10, 10, 30, 10), lijn(30, 10, 30, 20), lijn(30, 20, 10, 20), lijn(10, 20, 10, 10)];
    const d = bewerk(proef(100, 50, { methode: null, sneden: gat }), "grijsbord", UIT);
    expect(d.sneden).toEqual([{ punten: [p(10, 10), p(30, 10), p(30, 20), p(10, 20)], gesloten: true }]);
  });

  it("CI15: ketens in lijstvolgorde, niet omgedraaid; een pad dat terugkomt op zijn begin is gesloten", () => {
    const [a, b, c] = [p(0, 0), p(10, 0), p(10, 10)];
    expect(ketens([])).toEqual([]);
    expect(ketens([{ van: a, naar: b }, { van: b, naar: c }])).toEqual([{ punten: [a, b, c], gesloten: false }]);
    expect(ketens([{ van: a, naar: b }, { van: b, naar: c }, { van: c, naar: a }])).toEqual([{ punten: [a, b, c], gesloten: true }]);
    // niet omdraaien: een stukje dat andersom ligt, begint een nieuw pad
    expect(ketens([{ van: a, naar: b }, { van: c, naar: b }])).toHaveLength(2);
    // een waaier uit één punt: losse paden
    expect(ketens([{ van: a, naar: b }, { van: a, naar: c }])).toHaveLength(2);
    // niet zoeken in een andere volgorde
    expect(ketens([{ van: b, naar: c }, { van: a, naar: b }])).toHaveLength(2);
    // na een gesloten pad begint een nieuw pad
    const na = ketens([{ van: a, naar: b }, { van: b, naar: c }, { van: c, naar: a }, { van: a, naar: p(-5, -5) }]);
    expect(na.map((s) => `${s.punten.length}${s.gesloten}`)).toEqual(["3true", "2false"]);
  });

  it("CI15: de sneden uit naDrogenSnijden komen eerst, dan die uit sneden; per bron apart aaneengeregen", () => {
    const d = proef(100, 50, { naDrogenSnijden: [lijn(10, 10, 20, 20)], sneden: [lijn(20, 20, 30, 10)] });
    expect(bewerk(d, "papier", AAN).sneden).toEqual([
      { punten: [p(10, 10), p(20, 20)], gesloten: false },
      { punten: [p(20, 20), p(30, 10)], gesloten: false },
    ]);
  });
});

describe("CI5: rillen zijn alleen de vouwlijnen", () => {
  it("CI5: geen hulpvouw die niet ook vouwlijn is, staat in de rillen", () => {
    let hulp = 0;
    for (const kaart of ["sieradendoos", "luikjes", "ladekastje"]) {
      for (const [code, u] of papier(kaart)) {
        const alleen = u.hulpvouwen.filter((h) => !u.vouwlijnen.some((v) => zelfde(h, v, 1e-6) || zelfde(h, { van: v.naar, naar: v.van }, 1e-6)));
        hulp += alleen.length;
        const d = bewerk(deelVan(u, code), "papier", { overmaten: false, bogen: true });
        const rillen = d.rillen.map((r) => lijnTerug(d, r));
        for (const h of alleen) expect(rillen.some((r) => zelfde(r, h, 1e-6) || zelfde(r, { van: h.naar, naar: h.van }, 1e-6)), `${kaart} ${code}`).toBe(false);
      }
    }
    expect(hulp).toBeGreaterThan(0);
  });

  it("CI5: een vouwlijn is ingekort tot binnen de contour; op de rand blijft zij; te korte stukken vervallen", () => {
    // een U: de lijn y = 10 valt in twee stukken uiteen
    const contour = [p(0, 0), p(30, 0), p(30, 40), p(70, 40), p(70, 0), p(100, 0), p(100, 50), p(0, 50)];
    const vouwlijnen = [lijn(-5, 10, 105, 10), lijn(0, 50, 100, 50), lijn(30, 0, 70, 0), lijn(29.995, 20, 40, 20), lijn(0, 45, 100, 45)];
    const b = bewerk(proef(0, 0, { contour, vouwlijnen }), "papier", AAN);
    expect(b.rillen).toEqual([lijn(0, 10, 30, 10), lijn(70, 10, 100, 10), lijn(0, 50, 100, 50), lijn(0, 45, 100, 45)]);
  });

  it("CI5: een hoekpunt van de contour op de vouwlijn (de punt van een inkeping) verdeelt de lijn niet; de draairichting maakt niet uit", () => {
    // als de strook om een veelhoek: de punten van de inkepingen liggen precies op de vouwlijn
    const contour = [p(0, 0), p(45.149, 0), p(51.3624, 15.13624), p(57.576, 0), p(96.512, 0), p(102.7249, 20.27249), p(108.938, 0), p(150, 0), p(150, 40), p(0, 40)];
    const vouwlijnen = [lijn(0, 10, 150, 25), lijn(102.7249, 20.27249, 102.7249, 40)];
    const b = bewerk(proef(0, 0, { contour, vouwlijnen }), "papier", AAN);
    expect(b.rillen).toEqual(vouwlijnen);
    expect(bewerk(proef(0, 0, { contour: [...contour].reverse(), vouwlijnen }), "papier", AAN).rillen).toEqual(vouwlijnen);
  });

  it("CI5, CI8: na het afsnijden van de overmaat stopt de vouwlijn op de nieuwe rand", () => {
    const d = proef(100, 50, { naDrogenSnijden: [lijn(2, 0, 2, 50)], vouwlijnen: [lijn(0, 15, 100, 15)] });
    const b = bewerk(d, "papier", AAN);
    expect(b.verschuiving).toEqual(p(2, 0));
    expect(b.rillen).toEqual([lijn(0, 15, 98, 15)]);
    expect(lijnTerug(b, b.rillen[0]!)).toEqual(lijn(2, 15, 100, 15));
  });
});
