// H27.32, V636 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap G; MT57, MH13): het herstel na de eerste
// lezing van de blinde lezer (docs/0.9.6/blinde-lezer.md, G-1 … G-7). Elk punt geldt alleen in de nieuwe vormen van
// 0.9.6 (de toren, de zwenkdoos, de ladetoren en hun losse rompen, de sierkeuzes): een doos met één romp houdt haar
// uitvoer (G22; de matrix bewijst dat).
import { describe, expect, it } from "vitest";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { LUSJE_VOOR_SNEDE } from "../src/boxbuilder/kern/instructie/overig";
import { maakBeeldmodel } from "./helpers/eens";
import { nieuwOntwerpVan, berekenTemplate } from "../src/boxbuilder/kern/templates";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { nodigKolom, tekenInstelling, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { LADETORENS } from "./helpers/ladetorens";
import { SIERDOZEN } from "./helpers/sierdozen";
import { ZWENKDOZEN_STOP2 } from "./helpers/zwenkdozen";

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
const zinVan = (b: Beeld) => zinTekst(tk, b.zin);
const svg = (m: Model, b: Beeld) => beeldSvg(b, tekenInstelling(m, tk, { x: 0, y: 0, b: 110, h: 75 }));

const naad = maak(ZWENKDOZEN_STOP2["een lade met een lusje in de wand aan de naad (links)"]!());
const sier = maak(nieuwOntwerpVan("modulair", "nl", "sierdoos", "Doos met gevuld deksel, voetjes en etiketvak"));
const toren = maak(nieuwOntwerpVan("modulair", "nl", "ladetoren", "Ladetoren"));

describe("V636 (1), G-1: het lusje van een lade in een nieuwe vorm", () => {
  it("de zwenkbak met een lade aan de naad: de zin van de snede noemt de hoogte en het beeld heeft haar maat", () => {
    const [a] = beelden(naad.model, /lade\.lusje$/).filter((b) => b.soort === "snijden");
    expect(a!.zin.sleutel).toBe("beeld.lusjeSnedeHoogte");
    // O-096-44 (0.9.7, stap C1; V663): de zin noemde de breedte van het band (6); de snede is 6 + 1 = 7 (S5, BV3)
    expect(zinVan(a!)).toMatch(/^Snijd het papier bij de gleuf \(7 mm\) in LV1Z: midden [\d,]+ opzij, [\d,]+ onder\.$/ /* V964 (BV3) */);
    expect(a!.maten.map((x) => x.naam).sort()).toEqual(["l", "o", "p"]);
  });
  it("het lusje hangt 28 mm voor het front; de pijl eindigt 4 mm voor de snede, die vrij blijft; de loep toont lusje en snede", () => {
    const [b] = met(naad.model, /lade\.lusje$/, "beeld.lusjeDoor");
    expect(b!.beweging!.afstand).toBe(28);
    const snede = b!.richtlijnen[0]!;
    const mid = snede.van.map((v, i) => (v + snede.naar[i]!) / 2);
    const p = b!.pijlen[0]!;
    expect(p.vast).toBe("eind");
    expect(Math.hypot(p.naar[0] - mid[0]!, p.naar[1] - mid[1]!, p.naar[2] - mid[2]!)).toBeCloseTo(LUSJE_VOOR_SNEDE, 6);
    expect(LUSJE_VOOR_SNEDE).toBe(4);
    expect(b!.loepDelen?.length).toBeGreaterThan(0);
    expect(b!.loepPunten?.length).toBe(2);
  });
  it("de lade inschuiven: het lusje is geen actiedeel en de pijl staat op het front, naast het lusje", () => {
    const [b] = met(naad.model, /ladePassen/, "beeld.schuif");
    const actie = b!.delen.filter((d) => d.rol === "actie").map((d) => d.blok.id);
    expect(actie.length).toBeGreaterThan(0);
    expect(actie.filter((id) => id.startsWith("lusje-"))).toEqual([]);
    const lusje = b!.delen.find((d) => d.blok.id.startsWith("lusje-"))!.blok;
    const p = b!.pijlen[0]!;
    // (de pijl eindigt niet binnen de breedte van het lusje)
    const dwars = [0, 2].find((i) => Math.abs(p.naar[i]! - p.van[i]!) < 0.5)!;
    expect(p.naar[dwars]! < lusje.min[dwars]! || p.naar[dwars]! > lusje.max[dwars]!).toBe(true);
  });
  it("de lade onderin de ladetoren met een lusje: ook daar stopt de pijl voor de snede", () => {
    const m = maak(LADETORENS["de foto (5 lades met knoppen, een lade onderin)"]!()).model;
    const [b] = beelden(m, /^middenlade\.lusje$/).filter((x) => x.soort === "plaatsen");
    const snede = b!.richtlijnen[0]!;
    const mid = snede.van.map((v, i) => (v + snede.naar[i]!) / 2);
    expect(Math.hypot(b!.pijlen[0]!.naar[0] - mid[0]!, b!.pijlen[0]!.naar[1] - mid[1]!, b!.pijlen[0]!.naar[2] - mid[2]!)).toBeCloseTo(4, 6);
  });
});

describe("V636 (2), G-2: een maat uit de zin staat in het beeld", () => {
  it("het etiketvak: de plaats van links en van onder heeft de vlag; de vulling op een klep: de 10 mm van het scharnier ook", () => {
    const [a] = met(sier.model, /etiketvakPlakken/, "beeld.etiketvakPlaats");
    expect(a!.maten.map((x) => [x.naam, x.toon])).toEqual([["x", true], ["y", true]]);
    const klep = maak(SIERDOZEN["scharnier met blokjes, een gevulde klep en een etiketvak"]!()).model;
    const [l] = met(klep, /klep\.vulling$/, "beeld.vullingLijmKlep");
    const b = l!.maten.find((x) => x.naam === "b")!;
    expect([b.waarde, b.toon]).toEqual([10, true]);
    expect(svg(klep, l!)).toMatch(/>10</);
  });
});

describe("V636 (4), G-4: de hoeken van het vel van een arm", () => {
  it("een gewone plaat houdt 1,5 × de dikte + 0,5 (G22): de dekplaat van de sierdoos", () => {
    const hoeken = sier.model.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.hoeken");
    for (const b of hoeken) expect(b.zin.waarden?.hm).toBe("3,5");
  });
});

describe("V636 (6), G-6: 'Nodig' bij drogen zonder gewicht", () => {
  const kolom = (m: Model, stap: RegExp) => nodigKolom({ model: m, stap: m.stappen.find((s) => stap.test(s.id))!, template: m.template }, tk).join("\n");
  it("de vulling: de tekst 'zonder gewicht' staat er, het teken met het gewicht niet", () => {
    const k = kolom(sier.model, /^deksel\.vulling$/);
    expect(k.replace(/<[^>]+>/g, " ")).toMatch(/zonder\s+gewicht/);
    expect(k).not.toContain('data-symbool="drogen"');
  });
  it("een stap die onder gewicht droogt, houdt het teken", () => {
    expect(kolom(sier.model, /^voetjes\.lagen$/)).toContain('data-symbool="drogen"');
  });
});

describe("V636 (7), G-7: 'Nodig' bij de linnen stroken van de ladetoren", () => {
  it("een regel per maat: de buitenstroken 22 × 130 en de binnenstroken 20 × 130, elk met haar naden", () => {
    const s = toren.model.stappen.find((x) => x.id === "samen.rompenOpMidden")!;
    expect(s.nodig.papier.filter((p) => p.linnen).map((p) => [p.codes.join(", "), p.strook!.join(", "), p.maat])).toEqual([
      // V701 (0.9.7, O-096-91): de codes van het snijvel erbij
      ["P48, P49", "B L–NC L, B R–NC R", "22 × 130"],
      ["P50, P51", "C L–NC L, C R–NC R", "20 × 130"],
    ]);
  });
});
