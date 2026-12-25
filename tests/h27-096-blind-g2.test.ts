// H27.32, V637 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap G; MT57, MH13): het herstel na de tweede
// lezing van de blinde lezer (docs/0.9.6/blinde-lezer.md, G-10 … G-13). Deze beelden zijn na het herstel niet opnieuw
// blind gelezen: deze tests leggen vast wat er hersteld is. Elk punt geldt alleen in de nieuwe vormen van 0.9.6 (G22).
import { describe, expect, it } from "vitest";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { LUSJE_LOEP } from "../src/boxbuilder/kern/instructie/overig";
import { PLAATS_VRIJ } from "../src/boxbuilder/kern/instructie/sier";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { PRIEM } from "../src/boxbuilder/kern/instructie/zwenk";
import { nieuwOntwerpVan, berekenTemplate } from "../src/boxbuilder/kern/templates";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { LADETORENS } from "./helpers/ladetorens";
import { SIERDOZEN } from "./helpers/sierdozen";
import { ZWENKDOZEN, ZWENKDOZEN_STOP2 } from "./helpers/zwenkdozen";
import { matrix096Dozen } from "./helpers/matrix-096";
import { bc7, bc25 } from "../src/boxbuilder/kern/instructie/controle";

const tk = teksten("nl");
const maak = (kaal: Ontwerp) => {
  const o = vulBekleding(kaal, berekenTemplate(kaal));
  const r = berekenTemplate(o);
  const { model, fouten } = maakBeeldmodel(o, r);
  return { o, r, model, fouten };
};
type Model = ReturnType<typeof maak>["model"];
const beelden = (m: Model, stap: RegExp) => m.stappen.filter((s) => stap.test(s.id)).flatMap((s) => s.beelden);
const met = (m: Model, stap: RegExp, sleutel: string) => beelden(m, stap).filter((b) => b.zin.sleutel === sleutel);
const svg = (m: Model, b: Beeld) => beeldSvg(b, tekenInstelling(m, tk, { x: 0, y: 0, b: 110, h: 75 }));
const afstand = (p: readonly number[], q: readonly number[]) => Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!, p[2]! - q[2]!);

const zwenk = maak(ZWENKDOZEN["het voorbeeld (leeg)"]!());
const naad = maak(ZWENKDOZEN_STOP2["een lade met een lusje in de wand aan de naad (links)"]!());
const sier = maak(nieuwOntwerpVan("modulair", "nl", "sierdoos", "Doos met gevuld deksel, voetjes en etiketvak"));
const frontplaat = maak(SIERDOZEN["Sieradendoos met een etiketvak op de frontplaat"]!());
const onderin = maak(LADETORENS["de foto (5 lades met knoppen, een lade onderin)"]!());

describe("V637 (1), G-10: 'houd het etiketvak los voor de wand': de plaats staat op de wand", () => {
  it("BC7, SH3e gaat voor: is het bord op papier een klein detail (korte zijde < 8 mm), dan houdt het beeld zijn loep en vervalt `zonderLoep` (eerst rood in de matrix: 29 ontwerpen)", () => {
    const c = matrix096Dozen().find((x) => x.id === "modulair-vormdoos-018@standaard")!;
    const x = maak(c.maakMet().o);
    const [a] = met(x.model, /etiketvakPlakken/, "beeld.etiketvakPlaats");
    expect(a!.zonderLoep).toBeUndefined();
    expect(a!.loep).toBeDefined();
    expect(bc7(x.model)).toEqual([]);
    // de maten uit de zin staan dan in het beeld zelf (V636 (2))
    expect(a!.maten.filter((m) => m.toon).map((m) => m.naam).sort()).toEqual(["x", "y"]);
  });
  for (const [naam, x] of [["de sierdoos", sier], ["de frontplaat", frontplaat]] as const)
    it(`${naam}: het bord hangt 1,6 keer zijn hoogte plus 8 voor de wand, de plaats staat gestreept op de wand en de maten lopen naar die omtrek`, () => {
      const [a] = met(x.model, /etiketvakPlakken/, "beeld.etiketvakPlaats");
      const bord = a!.delen.find((d) => d.rol === "actie")!.blok;
      const hoog = bord.max[1] - bord.min[1];
      expect(PLAATS_VRIJ).toBe(8);
      expect(a!.beweging!.afstand).toBeCloseTo(Math.max(30, 1.6 * hoog + 8), 6);
      // de omtrek van de plaats: vier richtlijnen die een gesloten rechthoek zijn, zo groot als het bord, in één vlak
      const omtrek = a!.richtlijnen.slice(-4);
      omtrek.forEach((l, i) => expect(afstand(l.naar, omtrek[(i + 1) % 4]!.van)).toBeLessThan(1e-6));
      const d = [0, 1, 2].find((i) => omtrek.every((l) => Math.abs(l.van[i]! - omtrek[0]!.van[i]!) < 1e-6))!;
      expect(d).not.toBe(1);
      expect(Math.max(...omtrek.map((l) => l.van[1])) - Math.min(...omtrek.map((l) => l.van[1]))).toBeCloseTo(hoog, 6);
      // het bord zelf hangt daar niet: het ligt `afstand` voor dat vlak
      expect(Math.abs(Math.min(Math.abs(bord.min[d]! - omtrek[0]!.van[d]!), Math.abs(bord.max[d]! - omtrek[0]!.van[d]!)) - a!.beweging!.afstand)).toBeLessThan(0.5); // (het bord ligt op het papier van de wand)
      // de maat van links eindigt op een bovenhoek van de plaats, de maat van onder op de onderhoek aan de andere kant
      const hoeken = omtrek.map((l) => l.van);
      const [mx, my] = [a!.maten.find((m) => m.naam === "x")!, a!.maten.find((m) => m.naam === "y")!];
      const [hx, hy] = [hoeken.find((h) => afstand(h, mx.naar) < 1e-6)!, hoeken.find((h) => afstand(h, my.naar) < 1e-6)!];
      expect(hx[1]).toBeCloseTo(bord.max[1], 6);
      expect(hy[1]).toBeCloseTo(bord.min[1], 6);
      const langs = d === 0 ? 2 : 0;
      expect(Math.abs(hx[langs]! - hy[langs]!)).toBeGreaterThan(10);
      expect(mx.opzij).toEqual([0, 1, 0]);
      // geen loep: de maten staan in het beeld zelf
      expect(a!.zonderLoep).toBe(true);
      expect(a!.loep).toBeUndefined();
      const s = svg(x.model, a!);
      for (const m of [mx, my]) expect(s).toContain(`>${String(m.waarde).replace(".", ",")}<`);
    });
  it("de beelden 'lijm' en 'druk aan' houden hun afstand van 30", () => {
    const [e] = met(sier.model, /etiketvakPlakken/, "beeld.etiketvakDrukken");
    expect(e!.beweging!.afstand).toBe(30);
  });
});

describe("V637 (2), G-11: 'steek het lusje door de snede': de loep staat op de snede", () => {
  for (const [naam, x, stap] of [["de zwenkbak", naad, /lade\.lusje$/], ["de lade onderin de ladetoren (een lang lusje)", onderin, /^middenlade\.lusje$/]] as const)
    it(`${naam}: de snede ligt heel in de loep, op ${LUSJE_LOEP} mm van het midden, en het begin van het lusje ook`, () => {
      const [b] = beelden(x.model, stap).filter((y) => y.soort === "plaatsen");
      expect(LUSJE_LOEP).toBe(12);
      const snede = b!.richtlijnen[0]!;
      const mid = snede.van.map((v, i) => (v + snede.naar[i]!) / 2);
      expect(b!.loepMidden).toBeDefined();
      expect(afstand(b!.loepMidden!, mid)).toBeCloseTo(LUSJE_LOEP, 6);
      expect(b!.loep!.midden).toEqual(b!.loepMidden);
      // de twee einden van de snede binnen 85 % van de straal (was: op de rand of erbuiten)
      for (const p of [snede.van, snede.naar]) expect(afstand(p, b!.loep!.midden)).toBeLessThan(0.85 * b!.loep!.straal);
      // het begin van de pijl (de voorkant van het lusje) valt in de loep
      expect(afstand(b!.pijlen[0]!.van, b!.loep!.midden)).toBeLessThan(b!.loep!.straal);
    });
});

describe("V637 (1) en (2): BC7 en BC25 gaan voor (eerst rood in de zware tests van de handleiding)", () => {
  it("is de hoofdmaat van het etiketvak op papier korter dan 8 mm, dan houdt het beeld zijn loep (BC7): bak met een etiketvak links", () => {
    const x = maak(SIERDOZEN["bak met een etiketvak links"]!());
    const [a] = met(x.model, /etiketvakPlakken/, "beeld.etiketvakPlaats");
    const hoofd = a!.maten.find((m) => m.hoofd)!;
    expect(hoofd.waarde * a!.schaal!).toBeLessThan(8);
    expect(a!.zonderLoep).toBeUndefined();
    expect(a!.loep).toBeDefined();
    expect(bc7(x.model)).toEqual([]);
  });
  it("toont de loep 12 voor de snede geen lusje (12 lades per romp: een kleine loep in de wereld), dan schuift zij terug naar het lusje tot het in de loep staat (BC25)", () => {
    const x = maak(LADETORENS["12 lades per romp"]!());
    const door = x.model.stappen.flatMap((s) => s.beelden).filter((b) => b.loepMidden);
    expect(door.length).toBeGreaterThan(0);
    expect(door.some((b) => afstand(b.loep!.midden, b.loepMidden!) > 1e-6)).toBe(true);
    expect(bc25(x.model)).toEqual([]);
  });
});

describe("V637 (3), G-12: de priem is een naald aan een heft", () => {
  it("per gat een naald (1 dik, 16 lang) met erachter een heft (4 dik, 14 lang); de naam wijst naar het heft", () => {
    expect(PRIEM).toEqual({ lang: 30, naald: { dik: 1, lang: 16 }, heft: { dik: 4, lang: 14 } });
    const prik = zwenk.model.stappen.flatMap((s) => s.beelden).filter((b) => /^beeld\.gatPrik/.test(b.zin.sleutel));
    expect(prik).toHaveLength(3);
    for (const b of prik) {
      const maten = (id: string) => { const z = b.delen.find((d) => d.blok.id === id)!.blok; return [0, 1, 2].map((i) => Math.round((z.max[i]! - z.min[i]!) * 1000) / 1000).sort((p, q) => p - q); };
      b.pijlen.forEach((_, i) => {
        expect(maten(`priem.${i}`), b.id).toEqual([1, 1, 16]);
        expect(maten(`priem.${i}.heft`), b.id).toEqual([4, 4, 14]);
      });
      expect(b.namen![0]!.blokken.every((id) => id.endsWith(".heft"))).toBe(true);
    }
  });
});

describe("V637 (4), G-13: de snede van een lusje: het front houdt zijn papier", () => {
  for (const [naam, x, stap] of [["de zwenkbak", naad, /lade\.lusje$/], ["de lade onderin de ladetoren", onderin, /^middenlade\.lusje$/]] as const)
    it(`${naam}: het papier van het front is geen geest en het teken 'doorzichtig' staat er niet`, () => {
      const [a] = beelden(x.model, stap).filter((y) => y.soort === "snijden");
      expect(a!.papierMetActie).toBe(true);
      expect(a!.doel?.length).toBeGreaterThan(0);
      expect(a!.symbolen.map((s) => s.soort)).toEqual(["snijden"]);
    });
});

describe("V637: de handleidingen blijven goed", () => {
  it("geen harde fout in de vijf modellen", () => {
    for (const x of [zwenk, naad, sier, frontplaat, onderin]) expect(x.fouten).toEqual([]);
  });
});
