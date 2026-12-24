// H27.31, MT55 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap F; V611): de vier voorbeeldkaarten: de
// Toren met lade en klep, de Ladetoren (de doos van de foto), de Zwenkdoos en de doos met de sierkeuzes. De getallen
// rekenen de regels van 27.31 na. De volledige proef (alle beeldcontroles) van elke kaart in drie maten staat in de matrix.
import { describe, expect, it } from "vitest";
import { onbekleedZichtbaar } from "./helpers/zichtbaar";
import { botsingVan } from "../src/boxbuilder/kern/botsing";
import { gvFouten, handleidingStappen, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { VOORBEELDEN_VORMEN, type VoorbeeldVormNaam } from "../src/boxbuilder/kern/modulair/voorbeeld-vormen";
import type { Lade, Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { vertaal, type Sleutel } from "../src/i18n";
import { MEET_VORMEN } from "../scripts/meet-tabel";
import { proefLicht, telling } from "./helpers/composities";
import { ladetoren, reeks } from "./helpers/ladetorens";
import { sierdoos } from "./helpers/sierdozen";
import { TORENS } from "./helpers/torens";
import { zwenkdoos } from "./helpers/zwenkdozen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";

const NAMEN: Record<VoorbeeldVormNaam, [string, string]> = {
  toren: ["Toren met lade en klep", "Tower with drawer and flap"],
  ladetoren: ["Ladetoren", "Drawer tower"],
  zwenkdoos: ["Zwenkdoos", "Cantilever box"],
  sierdoos: ["Doos met gevuld deksel, voetjes en etiketvak", "Box with padded lid, feet and label holder"],
};
const IDS = Object.keys(NAMEN) as VoorbeeldVormNaam[];
const kaart = (id: VoorbeeldVormNaam): Ontwerp => nieuwOntwerpVan("modulair", "nl", id, NAMEN[id][0]);
/** RS3: elk ontwerp één keer gerekend. */
const klaar = new Map<VoorbeeldVormNaam, { o: Ontwerp; r: TemplateResultaat }>();
const van = (id: VoorbeeldVormNaam) => {
  let x = klaar.get(id);
  if (!x) {
    const o = kaart(id);
    klaar.set(id, (x = { o, r: berekenTemplate(o) }));
  }
  return x;
};
const lades = (r: Ruimte): Lade[] => Object.values(r.inhoud).flatMap((l) => (l ?? []).map((n) => n.module as Lade).filter((m) => m?.soort === "lade"));

describe("MT55, V611: de vier kaarten in het menu", () => {
  it("elke kaart staat één keer in KAARTEN, na het Ladekastje, met een naam in nl en en", () => {
    expect(Object.keys(VOORBEELDEN_VORMEN)).toEqual(IDS);
    expect(MEET_VORMEN).toEqual(IDS);
    const presets = KAARTEN.filter((k) => k.template === "modulair").map((k) => k.preset);
    expect(presets.slice(-4)).toEqual(IDS);
    for (const id of IDS) for (const [i, taal] of (["nl", "en"] as const).entries()) expect(vertaal(taal, `preset.${id}` as Sleutel)).toBe(NAMEN[id][i]);
  });

  it.each(IDS)("%s: rekent zonder melding, houdt de invarianten en KB; BV6, GV9 en PZ3 zonder fout", (id) => {
    const { o, r } = van(id);
    expect(r.meldingen).toEqual([]);
    const { fouten } = proefLicht({ id: `modulair-${id}@standaard`, kaart: `modulair-${id}`, variant: "standaard", maak: () => o });
    expect(Object.entries(telling(fouten)).filter(([, n]) => n > 0)).toEqual([]);
    expect(botsingVan(r)?.meldingen ?? []).toEqual([]);
    const stappen = handleidingStappen(o, r);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
    expect(gvFouten(o, r, stappen)).toEqual([]);
    expect(onbekleedZichtbaar(o)).toEqual([]);
  });
});

describe("TO2, H17.6, V616: de inhoud van een bak draait mee met haar helft", () => {
  it.each(TORENS)("%s: geen deel van de toren wordt rood bij het openen", (_, maak) => {
    const b = botsingVan(berekenTemplate(maak()));
    expect(Object.keys({ ...b?.samen, ...b?.apart })).toEqual([]);
    expect(b?.meldingen ?? []).toEqual([]);
  });
});

describe("MT55: de kaarten rekenen na", () => {
  it("TO1–TO3: de Toren is BT-e met een lade in bak 1 en een klep op bak 2, gelijk aan het gereedschap", () => {
    const { o, r } = van("toren");
    // H17.2: Ab = Db = 124, n = 2, hb = 62: H = 2 × 62 + 1 = 125 (vo, vb en de tussenruimte zitten in H)
    expect(r.afgeleid).toMatchObject({ hb: 62, H: 125 });
    const zelf = TORENS.find(([n]) => n === "lade onderin en klep bovenop")![1]();
    expect(o.modulair).toEqual(zelf.modulair);
    expect(r.karton).toEqual(berekenTemplate(zelf).karton);
    // RP3: de lade in bak 1; een scharnier voor de klep in bak 2
    expect(r.lades?.some((l) => l.id === "0.0.0")).toBe(true);
    expect(r.scharnieren?.some((s) => s.id.includes("klep."))).toBe(true);
  });

  it("LO1–LO3: de Ladetoren is de doos van de foto: 5 lades met een knop per romp, een lade onderin, pen en lus", () => {
    const { o, r } = van("ladetoren");
    const m = o.modulair!;
    for (const ruimte of [m.ruimte, m.rompen!.rompRechts!.ruimte]) {
      expect(lades(ruimte)).toHaveLength(5);
      for (const l of lades(ruimte)) expect(l).toMatchObject({ kant: "voor", greep: "knop" });
    }
    expect(m.ladetoren).toEqual({ lade: { greep: "knop" }, sluiting: "penLus" });
    // LO3: 2 × 5 lades en de lade van het middendeel
    expect(r.lades).toHaveLength(11);
    const zelf = ladetoren(reeks(5, 26, { greep: "knop" }), reeks(5, 26, { greep: "knop" }), { lade: { greep: "knop" }, sluiting: "penLus" });
    expect(r.karton).toEqual(berekenTemplate(zelf).karton);
  });

  it("LO1, H1: de bovenplaat rekent met de hoogte die de wand echt heeft (V615; Hi 137,7 → wand 139,5): zij steekt er niet boven uit", () => {
    const o0 = kaart("ladetoren");
    const o = { ...o0, parameters: { ...o0.parameters, Hi: { ...o0.parameters.Hi!, waarde: 137.7 } } };
    const r = berekenTemplate(o);
    const wand = Math.max(...r.blokken.filter((b) => b.id === "B1" || b.id === "C1").map((b) => b.max[1]));
    // H1.1: 137,7 + 2 = 139,7 → 139,5
    expect(wand).toBeCloseTo(139.5, 6);
    expect(Math.max(...r.blokken.filter((b) => b.code === "LG1").map((b) => b.max[1]))).toBeCloseTo(wand, 6);
  });

  it("ZN1–ZN3: de Zwenkdoos is het voorbeeld van ZN1: 24 lagen van armen en 16 splitpennen", () => {
    const { o, r } = van("zwenkdoos");
    expect([o.parameters.Li!.waarde, o.parameters.Wi!.waarde, o.parameters.Hi!.waarde]).toEqual([240, 150, 60]);
    // ZN2: 8 armen × 3 lagen
    expect(r.karton.find((k) => k.code === "ZA")!.aantal).toBe(8 * 3);
    expect(r.hulpmiddelen!.find((h) => h.code === "splitpen")!.aantal).toBe(2 * 8);
    expect(r.karton).toEqual(berekenTemplate(zwenkdoos()).karton);
  });

  it("SI1–SI3: de doos met de sierkeuzes: vulling 3 op het deksel F, 4 × 3 laagjes, een bord van 70 × 30", () => {
    const { o, r } = van("sierdoos");
    // SI2: 4 voetjes van 3 lagen 10 × 10
    expect(r.karton.find((k) => k.code === "VJ")).toMatchObject({ lengte: 10, breedte: 10, aantal: 4 * 3 });
    // SI3: het venster 60 × 20 met een rand van 5: het bord 70 × 30
    expect(r.karton.find((k) => k.code === "EV1")).toMatchObject({ lengte: 60 + 2 * 5, breedte: 20 + 2 * 5, aantal: 1 });
    const zelf = sierdoos(
      voorbeeld("leeg"),
      [
        [{ soort: "deksel", aan: true }, ""],
        [{ soort: "vulling" }, ""],
        [{ soort: "etiketvak", kant: "voor", venster: { b: 60, h: 20 }, rand: 5 }, "0.0.0"],
        [{ soort: "voetjes", voetjes: { soort: "blokjes" } }, ""],
      ],
      { Hi: 125 },
    );
    expect(r.karton).toEqual(berekenTemplate(zelf).karton);
    expect(o.modulair!.vulling).toBe(3);
  });
});
