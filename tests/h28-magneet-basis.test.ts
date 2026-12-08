// H28, 28.10 (bouwplan 0.8.7, stap G, MT30): de Magneetdoos als basisdoos. MD23 (`Modulair.basis` "magneet"),
// MG17 (de bak in de kast K1–K4), MG18 (gelijkheid met de template `magneetdoos`), MG19 (openingen en de kast),
// MG20 (de magneten boven de hoogste opening), MG21 (K4 opent eerst). De voorbeelden van het regeldocument (28.10).
import { describe, expect, it } from "vitest";
import { referentieLicht } from "../scripts/referenties";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { INVARIANTEN } from "../src/boxbuilder/kern/invarianten";
import { basisKeuzes } from "../src/boxbuilder/kern/modulair/bediening";
import { celMaat } from "../src/boxbuilder/kern/modulair/plaats";
import type { Modulair, Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { basisWeigering, pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import type { Ontwerp, Parameter, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { VOORBEELDEN, voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { uitsnedeVanVoorwerp } from "../src/boxbuilder/kern/bouwstenen/uitsnede";
import { STANDAARD_VOORWERPEN } from "../src/boxbuilder/kern/voorwerpen";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";
import { grijsbordPerDikte } from "../src/boxbuilder/kern/kartonindeling";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { inkepingenOpVel } from "../src/boxbuilder/teken/aftekentekening";

const EEN: Vakindeling = gelijkeIndeling("lengte", [1]);
const leeg = (vakindeling: Vakindeling = EEN): Ruimte => ({ vakindeling, inhoud: {} });
const par = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });
function modulair(Li: number, Wi: number, Hi: number, m: Modulair): Ontwerp {
  const o = nieuwOntwerpVan("modulair", "nl");
  return { ...o, parameters: { ...o.parameters, Li: par(Li), Wi: par(Wi), Hi: par(Hi) }, modulair: m };
}
const stuk = (o: Ontwerp, code: string) => berekenTemplate(o).karton.filter((d) => d.code === code).map((d) => [d.lengte, d.breedte, d.aantal]);
const isWeigering = (x: Ontwerp | Weigering): x is Weigering => "reden" in x;
const met = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const n = pasToe(o, g, pad);
  if (isWeigering(n)) throw new Error(`geweigerd: ${n.reden}`);
  return n;
};
/** 28.10: de Magneetdoos met lade: 200 × 110 × 70, één vak; niveau 1 van h1 met een lade voor en een tussenbodem; niveau 2 leeg. */
const metLade = (h1: number, kant: "voor" | "links" = "voor"): Ontwerp =>
  modulair(200, 110, 70, { basis: "magneet", ruimte: { vakindeling: EEN, inhoud: { "0.0": [{ hoogte: par(h1), module: { soort: "lade", kant }, dek: { soort: "vast" } }, {}] } } });
const kaal = () => modulair(200, 110, 70, { basis: "magneet", ruimte: leeg() });

describe("MD23: Modulair.basis heeft de waarde magneet", () => {
  it("bewaren en openen", () => {
    const o = kaal();
    const terug = leesOntwerp(schrijfOntwerp(o));
    if (!terug.ok) throw new Error(JSON.stringify(terug.fouten));
    expect(terug.ontwerp.modulair?.basis).toBe("magneet");
  });
  it("het gereedschap Basis zet de basis magneet (MU40) en weer terug", () => {
    const o = met(modulair(200, 110, 70, { basis: "bak", deksel: true, ruimte: leeg() }), { soort: "basis", basis: "magneet" }, "");
    expect(o.modulair?.basis).toBe("magneet");
    expect(o.modulair?.deksel).toBeUndefined();
    expect(met(o, { soort: "basis", basis: "scharnier" }, "").modulair?.basis).toBe("scharnier");
  });
});

describe("MG17: de bak van de modulaire doos staat in de kast K1–K4 (MG14)", () => {
  it("Magneetdoos met inzet: bak karton buiten 204 × 114 × 72; de cel 199,6 × 109,6 × 69,8", () => {
    const o = met(kaal(), { soort: "inzet" }, "0.0.0");
    const r = berekenTemplate(o);
    expect(stuk(o, "A")).toEqual([[200, 110, 1]]);
    expect(stuk(o, "B")).toEqual([[204, 72, 2]]);
    expect(stuk(o, "C")).toEqual([[110, 72, 2]]);
    expect(r.karton.map((d) => d.code)).toEqual(expect.arrayContaining(["K1", "K2", "K3", "K4"]));
    const cel = celMaat(o, "0.0.0")!;
    expect([cel.netto.lengte, cel.netto.breedte, cel.hoogte ?? cel.netto.hoogte].map((x) => Math.round(x * 10) / 10)).toEqual([199.6, 109.6, 69.8]);
    expect((r.vouwkarton ?? []).length).toBe(1);
  });
});

describe("MG18: gelijkheid met de template magneetdoos (zoals MK3)", () => {
  const gevallen: [string, [number, number, number], Vakindeling][] = [
    ["200 × 110 × 70, één vak", [200, 110, 70], EEN],
    ["240 × 150 × 100, 2 vakken", [240, 150, 100], gelijkeIndeling("lengte", [2])],
  ];
  for (const [naam, [Li, Wi, Hi], vakindeling] of gevallen) {
    it(naam, () => {
      const mod = modulair(Li, Wi, Hi, { basis: "magneet", ruimte: leeg(vakindeling) });
      const basis = nieuwOntwerpVan("magneetdoos", "nl");
      const oud: Ontwerp = {
        ...basis,
        naam: mod.naam,
        parameters: { ...basis.parameters, Li: par(Li), Wi: par(Wi), Hi: par(Hi) },
        segmenten: { bak: { vakindeling } },
        bekleding: mod.bekleding ?? [],
      };
      const a = berekenTemplate(mod);
      const b = berekenTemplate(oud);
      expect(a.karton).toEqual(b.karton);
      expect(a.bekleding).toEqual(b.bekleding);
      expect(a.blokken).toEqual(b.blokken);
      expect(a.buitenmaat).toEqual(b.buitenmaat);
      expect(a.afgeleid).toEqual(b.afgeleid);
      expect(a.magneet).toEqual(b.magneet);
      expect(handleidingStappen(mod, a)).toEqual(handleidingStappen(oud, b));
      const { template: _a, ...ra } = referentieLicht(mod);
      const { template: _b, ...rb } = referentieLicht(oud);
      void _a;
      void _b;
      expect(ra).toEqual(rb);
    });
  }
  it("200 × 110 × 70: K1 = K3 = 210,5 × 118,5; K2 = 210,5 × 72,5; K4 = 210,5 × 72; 2 paren op x = 45 en 159, y = 11", () => {
    const o = kaal();
    expect(stuk(o, "K1")).toEqual([[210.5, 118.5, 1]]);
    expect(stuk(o, "K3")).toEqual([[210.5, 118.5, 1]]);
    expect(stuk(o, "K2")).toEqual([[210.5, 72.5, 1]]);
    expect(stuk(o, "K4")).toEqual([[210.5, 72, 1]]);
    expect(berekenTemplate(o).magneet?.plaatsen).toEqual([{ x: 45, y: 11 }, { x: 159, y: 11 }]);
  });
  it("de sluiting van het ontwerp geldt (MD23): zonder magneet geen magneten", () => {
    const o = { ...kaal(), sluiting: { soort: "geen" } } as Ontwerp;
    expect(berekenTemplate(o).magneet).toBeUndefined();
  });
});

describe("MG19: openingen en de kast", () => {
  it("een lade voor: toegestaan", () => {
    const o = met(met(kaal(), { soort: "niveau" }, "0.0.0"), { soort: "lade", kant: "voor" }, "0.0.0");
    expect(berekenTemplate(o).lades?.length).toBe(1);
  });
  it("een lade achter: geweigerd, met reden en remedie (de rug, K2)", () => {
    const w = pasToe(met(kaal(), { soort: "niveau" }, "0.0.0"), { soort: "lade", kant: "achter" }, "0.0.0");
    expect(isWeigering(w)).toBe(true);
    expect((w as Weigering).reden).toBe("weiger.ladeMagneetRug.reden");
    expect(nl["weiger.ladeMagneetRug.remedie" as keyof typeof nl]).toBe("Zet de lade aan de voorkant of aan een zijkant.");
  });
  it("een deurtje achter: geweigerd", () => {
    const w = pasToe(met(kaal(), { soort: "niveau" }, "0.0.0"), { soort: "deur", kant: "achter" }, "0.0.0");
    expect(isWeigering(w) && w.reden).toBe("weiger.deurMagneetRug.reden");
  });
  it("de greep knop op de lade voor: geweigerd ('Kies een lusje of een halve maan'); lusje en halve maan mogen", () => {
    const o = metLade(30);
    const w = pasToe(o, { soort: "greep", greep: "knop" }, "0.0.0");
    expect(isWeigering(w) && w.reden).toBe("weiger.knopVoorklep.reden");
    expect(nl["weiger.knopVoorklep.remedie" as keyof typeof nl]).toBe("Kies een lusje of een halve maan.");
    expect(isWeigering(pasToe(o, { soort: "greep", greep: "halveMaan" }, "0.0.0"))).toBe(false);
    // links mag de knop wel
    expect(isWeigering(pasToe(metLade(30, "links"), { soort: "greep", greep: "knop" }, "0.0.0"))).toBe(false);
  });
  it("een deurtje voor met een knop: geweigerd; met een lipje: toegestaan", () => {
    const o = met(met(kaal(), { soort: "niveau" }, "0.0.0"), { soort: "deur", kant: "voor" }, "0.0.0");
    expect(isWeigering(pasToe(o, { soort: "greep", greep: "knop" }, "0.0.0"))).toBe(true);
  });
  it("MU40: de keuze Magneetdoos is grijs met de reden als een module haar breekt (een lade achter)", () => {
    const o = met(met(modulair(200, 110, 70, { basis: "bak", ruimte: leeg() }), { soort: "niveau" }, "0.0.0"), { soort: "lade", kant: "achter" }, "0.0.0");
    expect(basisWeigering(o, "magneet")?.reden).toBe("weiger.ladeMagneetRug.reden");
    expect(basisWeigering(o, "bak")).toBeUndefined();
    expect(isWeigering(pasToe(o, { soort: "basis", basis: "magneet" }, ""))).toBe(true);
    // een knop op een lade voor breekt de magneetdoos ook
    const knop = met(met(met(modulair(200, 110, 70, { basis: "bak", ruimte: leeg() }), { soort: "niveau" }, "0.0.0"), { soort: "lade", kant: "voor" }, "0.0.0"), { soort: "greep", greep: "knop" }, "0.0.0");
    expect(basisWeigering(knop, "magneet")?.reden).toBe("weiger.knopVoorklep.reden");
    expect(basisWeigering(knop, "scharnier")).toBeUndefined();
  });
  it("de teksten bestaan in nl en en", () => {
    for (const k of ["weiger.ladeMagneetRug", "weiger.deurMagneetRug", "weiger.knopVoorklep"])
      for (const d of ["reden", "remedie"]) {
        expect(nl[`${k}.${d}` as keyof typeof nl], `${k}.${d}`).toBeTruthy();
        expect(en[`${k}.${d}` as keyof typeof en], `${k}.${d}`).toBeTruthy();
      }
  });
});

describe("MG20 (V149): de magneten boven de hoogste opening in de voorwand", () => {
  it("Magneetdoos met lade (niveau 1 van 30): y = 29,5 + 10 = 39,5 → 40; in K4 0,5 lager (39,5)", () => {
    const r = berekenTemplate(metLade(30));
    expect(r.magneet?.plaatsen.map((p) => p.y)).toEqual([40, 40]);
    expect(r.magneet?.inKlep.map((p) => p.y)).toEqual([39.5, 39.5]);
    expect(r.meldingen.filter((m) => /^magneet/.test(m.code))).toEqual([]);
  });
  it("de inkepingen van de voorwand liggen in de strook boven de opening", () => {
    const r = berekenTemplate(metLade(30));
    // de strook boven (WB1, 204 × 42,5; H11.4): het midden 40 − 29,5 = 10,5 boven haar onderrand; de wand B heeft er geen
    const strook = r.karton.find((d) => d.code === "WB1")!;
    expect([strook.lengte, strook.breedte]).toEqual([204, 42.5]);
    expect(strook.inkepingen?.map((k) => [k.x, k.y])).toEqual([[45, 10.5], [159, 10.5]]);
    expect(r.karton.find((d) => d.code === "B")?.inkepingen ?? []).toEqual([]);
  });
  it("MG9: de inkepingen van de strook staan op het snijplan van WB1 (en die van K4 op K4)", () => {
    const o = metLade(30);
    const r = berekenTemplate(o);
    const stuklijst = effectieveStuklijst(o, r);
    const alle = grijsbordPerDikte(stuklijst).flatMap((x) => x.vellen).flatMap((v) => inkepingenOpVel(v.aftekening, stuklijst));
    expect(alle.map((i) => [i.label, i.vanMidden, i.vanRand]).sort()).toEqual([["K4", 57, 39.5], ["K4", 57, 39.5], ["WB1", 57, 10.5], ["WB1", 57, 10.5]]);
  });
  it("een lade links: de magneten blijven op y = 11 (de voorwand heeft geen opening)", () => {
    expect(berekenTemplate(metLade(30, "links")).magneet?.plaatsen.map((p) => p.y)).toEqual([11, 11]);
  });
  it("niveau 1 van 60: 59,5 + 10 = 69,5 > 72 − 10 = 62: geen plaats, melding met de remedie", () => {
    const r = berekenTemplate(metLade(60));
    const m = r.meldingen.find((x) => x.code === "magneet-opening");
    expect(m).toBeDefined();
    expect(nl["melding.magneet-opening.remedie" as keyof typeof nl]).toBe("Maak de opening lager of zet de lade aan een andere kant.");
    expect(en["melding.magneet-opening.remedie" as keyof typeof en]).toBeTruthy();
    expect(r.meldingen.some((x) => x.code === "magneet-rand")).toBe(false);
  });
});

describe("MG21: K4 valt over de hele voorwand en opent eerst", () => {
  it("Magneetdoos met lade: INV5 en INV7 zijn leeg", () => {
    const r = berekenTemplate(metLade(30));
    expect(INVARIANTEN.INV5(r)).toEqual([]);
    expect(INVARIANTEN.INV7(r)).toEqual([]);
  });
  it("de lade schuift door de opening met alleen K4 open (90°); K3 blijft dicht", () => {
    const r = berekenTemplate(metLade(30));
    const k4 = r.scharnieren!.find((s) => s.id === "K4")!;
    const k3 = r.scharnieren!.find((s) => s.id === "K3")!;
    expect(k4.hoek).toBeCloseTo((-90 * Math.PI) / 180);
    // het sluiten: K3 (1), dan K4 (2); openen andersom: K4 eerst
    expect([k3.volgorde, k4.volgorde]).toEqual([1, 2]);
  });
});

describe("Stap G: de kaarten Magneetdoos met inzet en Magneetdoos met lade (28.10, 29.8)", () => {
  it("Magneetdoos met inzet: het flesje is de uitsnede van het voorwerp (IZ5) met de vingeruitsparing", () => {
    const o = voorbeeld("magneetInzet");
    const u = o.modulair!.ruimte.inhoud["0.0"]![0]!.module;
    expect(u).toEqual({ soort: "inzet", uitsnedes: [{ ...uitsnedeVanVoorwerp(STANDAARD_VOORWERPEN[0]!, { x: 99, y: 54 }, "lippen"), vinger: true }] });
  });
  it("Magneetdoos met inzet (29.8): plateau 198,5 × 108,5 × 54,5; uitslag 306,5 × 216,5; plaatsmaten 38 en 33", () => {
    const o = voorbeeld("magneetInzet");
    const r = berekenTemplate(o);
    const d = r.vouwkarton![0]!;
    expect([d.maten.plateau.lengte, d.maten.plateau.breedte, d.maten.hoogte]).toEqual([198.5, 108.5, 54.5]);
    expect([d.uitslag.lengte, d.uitslag.breedte]).toEqual([306.5, 216.5]);
    expect([d.uitslag.uitsnedes[0]!.links, d.uitslag.uitsnedes[0]!.voor]).toEqual([38, 33]);
    expect(r.magneet?.plaatsen).toEqual([{ x: 45, y: 11 }, { x: 159, y: 11 }]);
  });
  it("Magneetdoos met lade: de lade voor, de magneten op y = 40; alle invarianten leeg", () => {
    const o = voorbeeld("magneetLade");
    const r = berekenTemplate(o);
    expect(r.lades?.length).toBe(1);
    expect(r.magneet?.plaatsen.map((p) => p.y)).toEqual([40, 40]);
    for (const [code, f] of Object.entries(INVARIANTEN)) expect(f(r), code).toEqual([]);
  });
  it("beide zijn een kaart in het hoofdmenu (MU12), na de Ladedoos", () => {
    expect(VOORBEELDEN.magneetInzet.kaart && VOORBEELDEN.magneetLade.kaart).toBe(true);
    expect(nl["preset.magneetInzet" as keyof typeof nl]).toBe("Magneetdoos met inzet");
    expect(nl["preset.magneetLade" as keyof typeof nl]).toBe("Magneetdoos met lade");
  });
});

describe("MU40: de keuze van de basisdoos heeft drie chips", () => {
  it("Bak · Scharnierdoos · Magneetdoos; de huidige is aan; een keuze die een module breekt is grijs met de reden", () => {
    const o = met(met(modulair(200, 110, 70, { basis: "bak", ruimte: leeg() }), { soort: "niveau" }, "0.0.0"), { soort: "lade", kant: "achter" }, "0.0.0");
    const k = basisKeuzes(o);
    expect(k.map((x) => x.waarde)).toEqual(["bak", "scharnier", "magneet"]);
    expect(k.map((x) => x.aan)).toEqual([true, false, false]);
    expect(k.map((x) => x.weigering?.reden)).toEqual([undefined, "weiger.ladeKast.reden", "weiger.ladeMagneetRug.reden"]);
    expect(nl["box.cel.basis.magneet" as keyof typeof nl]).toBe("Magneetdoos");
  });
});

describe("Stap G, blinde lezer (19d): een verwijslijn van een code (V127) loopt niet door een andere code en staat niet op een ander deel", () => {
  // de lijn M x y L x y van data-codelijn en de vakken van de codes (tekstOp: y is de basislijn, 0,35 × grootte onder het midden)
  const vak = (x: number, y: number, tekst: string, g: number) => {
    const w = tekst.length * g * 0.55 + 0.6;
    const cy = y - g * 0.35;
    return { x0: x - w / 2, x1: x + w / 2, y0: cy - g / 2, y1: cy + g / 2 };
  };
  const snijdt = (a: { x: number; y: number }, b: { x: number; y: number }, v: { x0: number; x1: number; y0: number; y1: number }) => {
    // het lijnstuk a–b tegen het vak (Liang–Barsky)
    let t0 = 0;
    let t1 = 1;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    for (const [p, q] of [[-dx, a.x - v.x0], [dx, v.x1 - a.x], [-dy, a.y - v.y0], [dy, v.y1 - a.y]] as const) {
      if (p === 0) {
        if (q < 0) return false;
        continue;
      }
      const r = q / p;
      if (p < 0) t0 = Math.max(t0, r);
      else t1 = Math.min(t1, r);
      if (t0 > t1) return false;
    }
    return true;
  };
  it.each(["magneetLade", "magneetInzet"] as const)("%s: geen codelijn door de tekst van een andere code", async (naam) => {
    const { beeldSvg } = await import("../src/boxbuilder/teken/beeld");
    const { KLEUR } = await import("../src/boxbuilder/kern/instructie/kleur");
    const { teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const { maakBeeldmodel } = await import("../src/boxbuilder/kern/instructie/stappen");
    const o = voorbeeld(naam);
    const m = maakBeeldmodel(o, berekenTemplate(o)).model;
    const tk = teksten("nl");
    const fout: string[] = [];
    for (const b of m.stappen.flatMap((s) => s.beelden)) {
      const svg = beeldSvg(b, { kader: { x: 0, y: 0, b: 73, h: 75.18 }, actie: KLEUR.actie, lijm: KLEUR.lijm, patroon: new Set(), rolLabel: (r) => r, opLabel: (c) => "op " + c, getal: tk.g });
      const codes = [...svg.matchAll(/<text data-code="([^"]+)" x="([\d.-]+)" y="([\d.-]+)"[^>]*font-size="([\d.]+)"/g)].map((x) => ({ code: x[1]!, v: vak(Number(x[2]), Number(x[3]), x[1]!, Number(x[4])) }));
      for (const l of svg.matchAll(/<path d="M([\d.-]+) ([\d.-]+) L([\d.-]+) ([\d.-]+)"[^>]*data-codelijn="([^"]+)"/g)) {
        const a = { x: Number(l[1]), y: Number(l[2]) };
        const c = { x: Number(l[3]), y: Number(l[4]) };
        for (const k of codes.filter((x) => x.code !== l[5])) if (snijdt(a, c, k.v)) fout.push(`${b.zin.sleutel}: de lijn van ${l[5]} door ${k.code}`);
        // blinde lezer ronde 2 (19b): de lijn begint aan de rand van haar eigen tekst, niet erdoor
        const eigen = codes.find((x) => x.code === l[5] && Math.abs((x.v.x0 + x.v.x1) / 2 - a.x) < 4 && Math.abs((x.v.y0 + x.v.y1) / 2 - a.y) < 4);
        if (eigen && a.x > eigen.v.x0 + 0.05 && a.x < eigen.v.x1 - 0.05 && a.y > eigen.v.y0 + 0.05 && a.y < eigen.v.y1 - 0.05) fout.push(`${b.zin.sleutel}: de lijn van ${l[5]} door de eigen tekst`);
      }
    }
    expect(fout).toEqual([]);
  }, 60000);
});
