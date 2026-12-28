// Het zware deel van h27-096-blind-g2.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { LUSJE_LOEP } from "../src/boxbuilder/kern/instructie/overig";
import { PLAATS_VRIJ } from "../src/boxbuilder/kern/instructie/sier";
import { maakBeeldmodel } from "./helpers/eens";
import { nieuwOntwerpVan, berekenTemplate } from "../src/boxbuilder/kern/templates";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { LADETORENS } from "./helpers/ladetorens";
import { SIERDOZEN } from "./helpers/sierdozen";
import { ZWENKDOZEN, ZWENKDOZEN_STOP2 } from "./helpers/zwenkdozen";
import { bc25 } from "../src/boxbuilder/kern/instructie/controle";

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
  it("toont de loep 12 voor de snede geen lusje (12 lades per romp: een kleine loep in de wereld), dan schuift zij terug naar het lusje tot het in de loep staat (BC25)", () => {
    const x = maak(LADETORENS["12 lades per romp"]!());
    const door = x.model.stappen.flatMap((s) => s.beelden).filter((b) => b.loepMidden);
    expect(door.length).toBeGreaterThan(0);
    expect(door.some((b) => afstand(b.loep!.midden, b.loepMidden!) > 1e-6)).toBe(true);
    expect(bc25(x.model)).toEqual([]);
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
