// Bouwplan 0.8.5, stap C (C1–C3; plan AR7): de invarianten van een berekend ontwerp. Elke invariant is een zuivere
// functie op een `TemplateResultaat` en geeft een lijst fouten (leeg = goed). Deze test draait ze op de 19 kaarten en
// de 2 fixtures van 0.8, en bewijst met een bewust fout ontwerp dat elke invariant zijn fout vindt.
import { describe, expect, it } from "vitest";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { INVARIANTEN, INV_CODES, invarianten, type InvCode } from "../src/boxbuilder/kern/invarianten";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { omhulling, type Blok3D, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { losDeksel } from "../src/boxbuilder/kern/stand";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { kaarten08 } from "./helpers/kaarten-08";

/**
 * C3: een bestaande kaart die op een invariant faalt, wordt in stap C niet hersteld. De afwijking staat hier, met de
 * reden, en is gemeld bij STOP 1 (docs/status/0.8.5-modulair.md). `fouten` is de exacte uitvoer: een afwijking kan
 * niet ongemerkt groeien, en een afwijking die verdwijnt, maakt de test ook rood (de lijst blijft waar).
 */
const AFWIJKINGEN: { kaart: string; inv: InvCode; reden: string; fouten: string[] }[] = [
  {
    kaart: "kraagdoos",
    inv: "INV3",
    // H4, A6: de binnenbodem is standaard een beklede kartonplaat Li − 1 × Wi − 1. De kraagdoos geeft als karton alleen
    // de delen A … H (`Object.values(m.delen)`); de plaat staat in `maten.binnenbodem.plaat` en als blok in 3D, maar
    // niet in `r.karton`. Het scherm Resultaat toont de plaat apart; de effectieve stuklijst (H14), de
    // grijsbordindeling en de PDF lezen `r.karton`: de plaat ontbreekt daar.
    reden: "H4, A6: de kartonnen binnenbodem (Li − 1 × Wi − 1) staat niet in de kartonstuklijst van de kraagdoos; bestaand gedrag sinds 0.1, niet hersteld in stap C",
    fouten: ["blok binnenbodem (binnenbodem, 111 × 71 × 2,4) heeft geen regel in de stuklijst"],
  },
];

const afwijking = (kaart: string, inv: InvCode) => AFWIJKINGEN.find((a) => a.kaart === kaart && a.inv === inv);

const kaarten = kaarten08();
const resultaat = new Map<string, TemplateResultaat>();
const rVan = (naam: string): TemplateResultaat => {
  if (!resultaat.has(naam)) resultaat.set(naam, berekenTemplate(kaarten.find((k) => k.naam === naam)!.o));
  return resultaat.get(naam)!;
};

describe("stap C: de invarianten op de 19 kaarten en de 2 fixtures (C3)", () => {
  // Bouwplan 0.8.6, OP9 en MT13: INV7 (een opening en het deel dat erdoor beweegt) komt erbij (besluit V52)
  it("er zijn zeven invarianten, INV1 … INV7", () => {
    expect(INV_CODES).toEqual(["INV1", "INV2", "INV3", "INV4", "INV5", "INV6", "INV7"]);
    expect(Object.keys(INVARIANTEN)).toEqual([...INV_CODES]);
  });

  for (const k of kaarten) {
    for (const inv of ["INV1", "INV2", "INV3", "INV4", "INV5", "INV6", "INV7"] as const) {
      it(`${k.naam}: ${inv}`, () => {
        expect(INVARIANTEN[inv](rVan(k.naam))).toEqual(afwijking(k.naam, inv)?.fouten ?? []);
      });
    }
  }

  it("elke afwijking hoort bij een kaart die bestaat en heeft een reden", () => {
    for (const a of AFWIJKINGEN) {
      expect(kaarten.map((k) => k.naam), a.kaart).toContain(a.kaart);
      expect(a.reden.length, `${a.kaart} ${a.inv}`).toBeGreaterThan(20);
      expect(a.fouten.length, `${a.kaart} ${a.inv}`).toBeGreaterThan(0);
    }
  });

  it("invarianten(r) geeft alle fouten met hun code", () => {
    const r = rVan("o1");
    const fout: TemplateResultaat = { ...r, blokken: [...r.blokken, { ...r.blokken[0]!, id: "dubbel" }] };
    const uit = invarianten(fout);
    expect(uit.every((x) => (INV_CODES as readonly string[]).includes(x.code) && x.fout.length > 0)).toBe(true);
    expect(uit.some((x) => x.code === "INV1")).toBe(true);
    expect(invarianten(r)).toEqual(AFWIJKINGEN.filter((a) => a.kaart === "o1").flatMap((a) => a.fouten.map((fout) => ({ code: a.inv, fout }))));
  });
});

// ------------------------------------------------------------------ elke invariant vindt zijn fout

const kopie = (b: Blok3D, id: string, d: Vec3 = [0, 0, 0]): Blok3D => ({ ...b, id, min: [b.min[0] + d[0], b.min[1] + d[1], b.min[2] + d[2]], max: [b.max[0] + d[0], b.max[1] + d[1], b.max[2] + d[2]] });
const kubus = (id: string, c: Vec3, half: number, groep = "bak"): Blok3D => ({ id, code: "X", groep, materiaal: "karton", min: [c[0] - half, c[1] - half, c[2] - half], max: [c[0] + half, c[1] + half, c[2] + half] });
const metBlok = (r: TemplateResultaat, ...b: Blok3D[]): TemplateResultaat => ({ ...r, blokken: [...r.blokken, ...b] });
const middenVan = (blokken: Blok3D[]): Vec3 => {
  const h = omhulling(blokken);
  return [(h.min[0] + h.max[0]) / 2, (h.min[1] + h.max[1]) / 2, (h.min[2] + h.max[2]) / 2];
};

describe("stap C: elke invariant vindt zijn fout (C2)", () => {
  it("INV1: twee kartonblokken die overlappen", () => {
    const r = rVan("o1");
    const b = r.blokken.find((x) => x.materiaal === "karton")!;
    // 0,5 mm verschoven langs elke as: de kopie overlapt het blok zelf
    const fouten = INVARIANTEN.INV1(metBlok(r, kopie(b, "dubbel", [0.5, 0.5, 0.5])));
    expect(fouten.some((f) => f.includes(b.id) && f.includes("dubbel"))).toBe(true);
  });

  it("INV1: een overlap tot 0,01 mm³ is geen fout; kruisschotten met inkepingen ook niet", () => {
    const r = rVan("o1");
    // een blokje van 0,2 × 0,2 × 0,2 = 0,008 mm³ midden in een plaat
    const b = r.blokken.find((x) => x.materiaal === "karton")!;
    expect(INVARIANTEN.INV1(metBlok(r, kubus("stip", middenVan([b]), 0.1)))).toEqual(INVARIANTEN.INV1(r));
    const o: Ontwerp = nieuwOntwerpVan("o1", "nl");
    const kruis: Ontwerp = { ...o, segmenten: { ...(o.segmenten ?? {}), bak: { ...(o.segmenten?.bak ?? {}), vakindeling: { ...gelijkeIndeling("lengte", [2, 2]), methode: "kruis" } } } };
    const rk = berekenTemplate(kruis);
    expect(rk.blokken.filter((x) => x.groep === "schot").length).toBeGreaterThan(1);
    expect(INVARIANTEN.INV1(rk)).toEqual([]);
  });

  it("INV2: een blok zonder onderdeel", () => {
    const r = rVan("o1");
    const h = omhulling(r.blokken);
    const los = kubus("los", [0, h.max[1] + 20, 0], 2, "onbekend");
    expect(INVARIANTEN.INV2(metBlok(r, los)).some((f) => f.includes("los"))).toBe(true);
  });

  it("INV3: een regel van de stuklijst zonder blokken, en een aantal dat niet klopt", () => {
    const r = rVan("o1");
    const regel = r.karton[0]!;
    const teVeel: TemplateResultaat = { ...r, karton: r.karton.map((p) => (p === regel ? { ...p, aantal: p.aantal + 1 } : p)) };
    expect(INVARIANTEN.INV3(teVeel).some((f) => f.includes(regel.code))).toBe(true);
    const zonder: TemplateResultaat = { ...r, blokken: r.blokken.filter((b) => b.code !== regel.code) };
    expect(INVARIANTEN.INV3(zonder).some((f) => f.includes(regel.code) && f.includes("geen blok"))).toBe(true);
    // en andersom (AR7): een kartonblok zonder regel in de stuklijst
    const h = omhulling(r.blokken);
    expect(INVARIANTEN.INV3(metBlok(r, kubus("los", [0, h.max[1] + 20, 0], 2))).some((f) => f.includes("los"))).toBe(true);
  });

  it("INV4: een bekledingsvlak met een type zonder recept", () => {
    const r = rVan("o1");
    const v = r.bekleding[0]!;
    const fout: TemplateResultaat = { ...r, bekleding: [{ ...v, type: "bestaat-niet" as typeof v.type }, ...r.bekleding.slice(1)] };
    expect(INVARIANTEN.INV4(fout).some((f) => f.includes(v.id) && f.includes("bestaat-niet"))).toBe(true);
  });

  it("INV5: een klep die niet open kan (scharnier)", () => {
    const r = rVan("o2");
    const s = r.scharnieren![0]!;
    const klep = r.blokken.filter((b) => s.blokken.includes(b.id) && b.materiaal === "karton");
    expect(klep.length).toBeGreaterThan(0);
    // een blok 1 mm boven de doos, boven het midden van de klep: de klep draait ertegen
    const c = middenVan(klep);
    const top = omhulling(r.blokken).max[1];
    const fouten = INVARIANTEN.INV5(metBlok(r, kubus("stop", [c[0], top + 6, c[2]], 5)));
    expect(fouten.some((f) => f.includes("stop"))).toBe(true);
  });

  it("INV5: een lade die niet uit kan", () => {
    const r = rVan("o5");
    const l = r.lades![0]!;
    const lade = r.blokken.filter((b) => l.blokken.includes(b.id));
    const h = omhulling(lade);
    const c = middenVan(lade);
    // een blok 10 mm vóór de lade, in haar baan
    const half = (Math.abs(l.richting[0]) * (h.max[0] - h.min[0]) + Math.abs(l.richting[1]) * (h.max[1] - h.min[1]) + Math.abs(l.richting[2]) * (h.max[2] - h.min[2])) / 2;
    const p: Vec3 = [c[0] + l.richting[0] * (half + 15), c[1] + l.richting[1] * (half + 15), c[2] + l.richting[2] * (half + 15)];
    const fouten = INVARIANTEN.INV5(metBlok(r, kubus("stop", p, 5)));
    expect(fouten.some((f) => f.includes("stop") && f.includes(l.id))).toBe(true);
  });

  it("INV5: een los deksel dat er niet af kan", () => {
    const r = rVan("kraagdoos");
    const ids = losDeksel(r);
    expect(ids.length).toBeGreaterThan(0);
    const deksel = r.blokken.filter((b) => ids.includes(b.id));
    const h = omhulling(deksel);
    // een blok 3 mm boven het deksel: recht omhoog botst het
    const fouten = INVARIANTEN.INV5(metBlok(r, kubus("stop", [0, h.max[1] + 8, 0], 5)));
    expect(fouten.some((f) => f.includes("stop") && f.includes("deksel"))).toBe(true);
  });

  it("INV6: een blok buiten de buitenmaat", () => {
    const r = rVan("o1");
    const b = r.blokken.find((x) => x.materiaal === "karton")!;
    const groot: Blok3D = { ...b, max: [b.max[0] + 5, b.max[1], b.max[2]] };
    const fout: TemplateResultaat = { ...r, blokken: r.blokken.map((x) => (x === b ? groot : x)) };
    expect(INVARIANTEN.INV6(fout).length).toBeGreaterThan(INVARIANTEN.INV6(r).length);
  });
});
