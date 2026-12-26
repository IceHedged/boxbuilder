// Bouwplan 0.9, MT53 (ronde 0.9.0, stap F): de gevallen die de matrix aan het licht bracht, met de volledige proef
// (beeldmodel en alle beeldcontroles; > 1 s per ontwerp, daarom zwaar: `npm run test:zwaar:boxbuilder`, ook in de CI).
// De CI draait de hele matrix niet (`npm run test:matrix`); deze gevallen bewaken de herstellingen V273–V275.
import { describe, expect, it } from "vitest";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { BEKEND_090, CONTROLES, gereedschapReeksen086, matrix090Sluiting, modulaireVoorbeelden, proefNieuw, telling, type Compositie } from "./helpers/composities";

const rood = (c: Compositie) => {
  const uit = proefNieuw(c);
  const t = telling(uit.fouten);
  return { rood: CONTROLES.filter((code) => t[code]! > 0).map((code) => `${code}: ${uit.fouten[code]![0]}`), bekend: uit.bekend };
};
const model = (c: Compositie) => {
  const o = c.maak();
  return maakBeeldmodel(o, berekenTemplate(o)).model;
};
const sl = matrix090Sluiting();
const kies = (f: (c: (typeof sl)[number]["combinatie"]) => boolean) => sl.find((c) => f(c.combinatie))!;

describe("MT53 (zwaar): de sluiting op de modulaire Magneetdoos, volledige proef", () => {
  it("V273: pen en lus met een deurtje in de voorwand (K4 = 10, met de melding): 0 fouten", () => {
    const c = kies((k) => k.sluiting === "pen" && k.deur !== "geen" && k.lade === "geen");
    expect(rood(c).rood).toEqual([]);
  }, 120000);

  it("PN3: de proef van pen en lus toont de kast en de bak; de klep, de lade en de schotten die nog los liggen niet (BC32)", () => {
    // pen en lus, een klep en een lade aan een andere kant dan voor, geen deurtje
    const c = kies((k) => k.sluiting === "pen" && k.dek.startsWith("klep") && k.lade.startsWith("vol") && !k.lade.endsWith("voor") && k.deur === "geen");
    expect(rood(c).rood).toEqual([]);
    const proef = model(c).stappen.find((s) => s.id === "kast.sluiting")!.beelden.at(-1)!;
    expect(proef.zin.sleutel).toBe("beeld.sluitProef");
    const ids = new Set(proef.delen.map((d) => d.blok.id));
    for (const id of ["K1", "K4", "A", "B1", "pen1", "lus1"]) expect(ids.has(id), id).toBe(true);
    expect([...ids].filter((id) => /^(KL|KS|LB|LV|LZ|SK|SL|DK)\d/.test(id))).toEqual([]);
  }, 120000);

  it("MF3, BC30: folie op het papier met vaste delen in de bak: de beelden van de kast (plat) missen de bak niet", () => {
    const c = kies((k) => k.sluiting === "folie-papier" && k.deur === "geen" && k.dek.startsWith("klep") && !k.lade.endsWith("voor"));
    expect(rood(c).rood).toEqual([]);
    const stap = model(c).stappen.find((s) => s.id === "bak.magneet")!;
    expect(stap.beelden.filter((b) => b.werkstuk !== undefined).map((b) => b.zin.sleutel)).toEqual(["beeld.folieAftekenenKlep", "beeld.folieKlepPlakken"]);
  }, 120000);

  it("V274: klep aandrukken met een lade voor, een klep links en een deurtje rechts: een andere camera dan de groep, 0 fouten", () => {
    const c = kies((k) => k.sluiting === "pen" && k.lade === "vol-voor" && k.dek === "klep-links" && k.deur === "rechts");
    expect(c.id).toBe("modulair-sl-012@standaard");
    expect(rood(c).rood).toEqual([]);
    const [, plaats, aan] = model(c).stappen.find((s) => s.id === "samen.klepPlaatsen.klep")!.beelden;
    expect(aan!.zin.sleutel).toBe("beeld.klepAan");
    expect(aan!.kiesCamera).toBe(true);
    expect(aan!.camera).not.toBe(plaats!.camera);
  }, 120000);
});

describe("V275 (zwaar): HT1 in de matrix", () => {
  it("een deurtje voor (voorbeeld): BC10 mist de stukken van de wand niet; het beeld van de andere kant staat erbij", () => {
    const c = modulaireVoorbeelden().find((x) => x.id === "modulair-deur-voor@standaard")!;
    expect(rood(c).rood).toEqual([]);
    const stap = model(c).stappen.find((s) => s.id === "bak.buiten:bak.buiten")!;
    const heel = stap.beelden.filter((b) => b.delen.some((d) => d.stukken?.length));
    expect(heel.length).toBeGreaterThan(0);
    for (const b of heel) expect(b.delen.filter((d) => d.blok.stuk === "B2" || /^B2-g/.test(d.blok.id)), b.id).toHaveLength(1);
    // V717 (0.9.7, stap C1): deze ronde heet "onder de bodem en boven naar binnen" (was: beeld.flapOmslag)
    const flap = stap.beelden.filter((b) => b.zin.sleutel === "beeld.omslagOnderEnBoven");
    expect(flap.map((b) => !!b.vanAchter)).toEqual([false, true]);
  }, 120000);

  it("drie lades in één wand (reeks 0.8.6, 028): het papier van een lade in de opening maakt de wand niet dicht", () => {
    const c = gereedschapReeksen086().find((x) => x.id === "modulair-reeks086-028@klein")!;
    expect(rood(c).rood).toEqual([]);
    const schuif = model(c).stappen.filter((s) => s.id.startsWith("samen.ladePassen")).flatMap((s) => s.beelden);
    expect(schuif.length).toBeGreaterThan(0);
    for (const b of schuif) expect(b.delen.some((d) => d.stukken?.length), b.id).toBe(false);
  }, 120000);
});

describe("V276 (zwaar): de fout van 0.8.8 die BC41 zichtbaar maakte, hersteld in 0.9.7 (V670)", () => {
  // (aangepast in 0.9.7, stap C1: hier stond "BC41 telt als bekend (1), niet als rood". Het vel is een strook om drie wanden
  // en vouwt als een strook (V276, O-096-35): BC41 vindt niets meer, en de lijst BEKEND_090 is leeg)
  it("reeks 0.8.6, 025 (een lade over de hele rechterwand): geen BC41 meer, niet rood en niet bekend", () => {
    const c = gereedschapReeksen086().find((x) => x.id === "modulair-reeks086-025@standaard")!;
    expect(BEKEND_090).toEqual({});
    const uit = rood(c);
    expect(uit.rood).toEqual([]);
    expect(uit.bekend.BC41 ?? 0).toBe(0);
  }, 120000);
});
