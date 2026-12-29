// H27.32, V637 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap G; MT57, MH13): het herstel na de tweede
// lezing van de blinde lezer (docs/0.9.6/blinde-lezer.md, G-10 … G-13). Deze beelden zijn na het herstel niet opnieuw
// blind gelezen: deze tests leggen vast wat er hersteld is. Elk punt geldt alleen in de nieuwe vormen van 0.9.6 (G22).
import { describe, expect, it } from "vitest";
import { maakBeeldmodel } from "./helpers/eens";
import { PRIEM } from "../src/boxbuilder/vormen/zwenk/handleiding";
import { nieuwOntwerpVan, berekenTemplate } from "../src/boxbuilder/kern/templates";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { SIERDOZEN } from "./helpers/sierdozen";
import { ZWENKDOZEN } from "./helpers/zwenkdozen";
import { matrix096Dozen } from "./helpers/matrix-096";
import { bc7 } from "../src/boxbuilder/kern/instructie/controle";

const maak = (kaal: Ontwerp) => {
  const o = vulBekleding(kaal, berekenTemplate(kaal));
  const r = berekenTemplate(o);
  const { model, fouten } = maakBeeldmodel(o, r);
  return { o, r, model, fouten };
};
type Model = ReturnType<typeof maak>["model"];
const beelden = (m: Model, stap: RegExp) => m.stappen.filter((s) => stap.test(s.id)).flatMap((s) => s.beelden);
const met = (m: Model, stap: RegExp, sleutel: string) => beelden(m, stap).filter((b) => b.zin.sleutel === sleutel);

const zwenk = maak(ZWENKDOZEN["het voorbeeld (leeg)"]!());
const sier = maak(nieuwOntwerpVan("modulair", "nl", "sierdoos", "Doos met gevuld deksel, voetjes en etiketvak"));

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
  it("de beelden 'lijm' en 'druk aan' houden hun afstand van 30", () => {
    const [e] = met(sier.model, /etiketvakPlakken/, "beeld.etiketvakDrukken");
    expect(e!.beweging!.afstand).toBe(30);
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
