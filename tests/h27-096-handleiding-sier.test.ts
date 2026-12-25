// H27.31, SI1–SI3, EG2, LO3 (V606–V609; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap E): de sierkeuzes in de handleiding
// (W16): de vulling, de voetjes en het etiketvak hebben elk hun eigen stappen, op de goede plaats in de bouw. De beeldproef
// van elk ontwerp staat in h27-096-handleiding-sier.zwaar.test.ts.
import { describe, expect, it } from "vitest";
import { handleidingBlokken, handleidingStappen, type HStap } from "../src/boxbuilder/kern/handleiding";
import { voetjeStrook } from "../src/boxbuilder/kern/instructie/sier";
import { eenKeerOpTafel } from "../src/boxbuilder/kern/instructie/overig";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { werkstukStaat } from "../src/boxbuilder/kern/instructie/werkstuk";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { naPlakken, onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { grijsbordKeuze, grijsbordPerDikte } from "../src/boxbuilder/kern/kartonindeling";
import { lusjeBlokken } from "../src/boxbuilder/kern/sluiting3d";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { laagNaam, tekstenVan } from "../src/boxbuilder/pdf/handleiding";
import { opmaakAftekening } from "../src/boxbuilder/teken/aftekentekening";
import { overlappen } from "../src/boxbuilder/teken/labels";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { LADETORENS } from "./helpers/ladetorens";
import { EIGEN, SIERDOZEN } from "./helpers/sierdozen";
import { TORENS } from "./helpers/torens";
import { ZWENKDOZEN } from "./helpers/zwenkdozen";

const stappen = (o: Ontwerp): HStap[] => handleidingStappen(o, berekenTemplate(o));
const ids = (naam: string) => stappen(SIERDOZEN[naam]!()).map((s) => s.id);
const beelden = (naam: string, id: RegExp) => {
  const o = SIERDOZEN[naam]!();
  const { model, fouten } = maakBeeldmodel(o, berekenTemplate(o));
  expect(fouten).toEqual([]);
  return model.stappen.filter((s) => id.test(s.id)).flatMap((s) => s.beelden);
};

describe("SI2, V607: de voetjes in de handleiding", () => {
  it("blokjes: lagen lijmen, bekleden, en na de buitenkant onder de doos; gekochte voetjes alleen plakken", () => {
    const b = ids("bak met blokjes");
    expect(b.filter((x) => /voetjes/.test(x))).toEqual(["voetjes.lagen", "voetjes.strook", "samen.voetjesPlakken"]);
    expect(b.indexOf("samen.voetjesPlakken")).toBeGreaterThan(b.findIndex((x) => x.startsWith("bak.buiten")));
    expect(ids("bak met gekochte voetjes").filter((x) => /voetjes/.test(x))).toEqual(["samen.voetjesPlakken"]);
  });
  it("de strook gaat om de vier zijden en 5 over zijn begin: 4 × 10 + 5 = 45", () => {
    expect(voetjeStrook({ zijde: 10 })).toEqual({ lengte: 45 });
  });
  it("vóór het passen van een los deel, en bij een kast nadat de bak op de kast staat", () => {
    const los = ids("bak met blokjes, een deksel en een losse bak");
    const passen = los.findIndex((x) => /Passen/.test(x));
    expect(passen).toBeGreaterThan(los.indexOf("samen.voetjesPlakken"));
    for (const naam of ["scharnier met blokjes", "magneet met blokjes"]) {
      const k = ids(naam);
      expect(k.indexOf("samen.voetjesPlakken"), naam).toBeGreaterThan(k.indexOf("samen.bakOpKast"));
    }
  });
  it("vier beelden: omdraaien, lijm op 10 van beide randen, drukken, terugdraaien; de mal staat bij Nodig", () => {
    const b = beelden("bak met blokjes", /^samen\.voetjesPlakken/);
    expect(b.map((x) => x.zin.sleutel)).toEqual(["beeld.omdraaien", "beeld.voetjesLijm", "beeld.voetjesDrukken", "beeld.voetjesTerug"]);
    expect(b[1]!.lijm).toHaveLength(4);
    expect(b[1]!.maten.map((m) => m.waarde)).toEqual([10, 10]);
    // (elke lijmplek even groot als een voetje, 10 van de rand van de bodem)
    const plek = b[1]!.lijm.map((l) => [0, 2].map((k) => Math.max(...l.punten!.map((p) => p[k]!)) - Math.min(...l.punten!.map((p) => p[k]!))));
    for (const p of plek) for (const m of p) expect(m).toBeCloseTo(10, 9);
  });
  it("na het plakken horen de blokken bij de doos", () => {
    const r = berekenTemplate(SIERDOZEN["bak met blokjes"]!());
    const { onderdelen, samenvoegingen } = onderdelenVan(r);
    const s = samenvoegingen.find((x) => x.id === "voetjesPlakken")!;
    const bak = naPlakken(onderdelen, s).find((x) => x.id === s.delen[0])!;
    expect(bak.blokken.filter((id) => id.startsWith("VJ"))).toHaveLength(12);
    expect(onderdelen.find((x) => x.id === s.delen[0])!.blokken.some((id) => id.startsWith("VJ"))).toBe(false);
  });
});

describe("SI2, V607: de laagjes van de voetjes op het kartonvel", () => {
  it.each(["bak met blokjes", "scharnier met blokjes, een gevulde klep en een etiketvak"])("%s: elke naam staat klein in zijn laagje, zonder lijntje; geen namen over elkaar", (naam) => {
    const o = SIERDOZEN[naam]!();
    const { formaten, instelling } = grijsbordKeuze(o.grijsbord, o.template, o.looprichting);
    const vellen = grijsbordPerDikte(effectieveStuklijst(o, berekenTemplate(o)), formaten, instelling).flatMap((x) => x.aftekeningen);
    const namen = vellen.map((a) => opmaakAftekening(a, { getal: String, recht: "", schuin: "", ht6: { voet: "", schaal: () => "" }, looprichting: true, naamVrij: true }).namen);
    const vj = namen.flat().filter((x) => x.label.startsWith("VJ"));
    expect(vj).toHaveLength(12);
    for (const x of vj) expect(x.leider === undefined && x.letter! >= 1.2 && x.letter! < 4, x.label).toBe(true);
    for (const n of namen) for (const [i, a] of n.entries()) for (const b of n.slice(i + 1)) expect(overlappen(a.kader, b.kader), `${a.label}/${b.label}`).toBe(false);
  });
});

describe("SI3, V606: het etiketvak in de handleiding", () => {
  it("bekleden in één stap en dan op de beklede wand; geen interne naam", () => {
    const s = stappen(SIERDOZEN["bak met een etiketvak voor"]!());
    const plak = s.findIndex((x) => x.id === "samen.etiketvakPlakken.etiketvak1");
    expect(s[plak - 1]).toMatchObject({ onderdeel: "etiketvak1", kop: { sleutel: "hkop.bekleden" } });
    expect(plak).toBeGreaterThan(s.findIndex((x) => x.id.startsWith("bak.buiten")));
    expect(s[plak]!.kop.waarden).toEqual({ code: "EV1", op: "B2" });
  });
  it("de plaats van links en van onder, en lijm links, rechts en onder; de bovenrand blijft open", () => {
    const [a, b, c] = beelden("bak met een etiketvak voor", /etiketvakPlakken/);
    // de wand 204 × 72, het bord 70 × 45: (204 − 70) / 2 = 67 en (72 − 45) / 2 = 13,5
    expect(a!.maten.map((m) => m.waarde)).toEqual([67, 13.5]);
    expect(b!.lijm).toHaveLength(3);
    const bord = c!.beweging!.eind[1];
    const breed = b!.lijm.filter((l) => Math.max(...l.punten!.map((p) => p[0])) - Math.min(...l.punten!.map((p) => p[0])) > 20);
    expect(breed).toHaveLength(1);
    expect(Math.max(...breed[0]!.punten!.map((p) => p[1]))).toBeLessThan(bord);
  });
  it("op een frontplaat: vóór frontplaat passen; het lusje komt door de frontplaat, niet door het etiketvak", () => {
    const o = SIERDOZEN["Sieradendoos met een etiketvak op de frontplaat"]!();
    const k = ids("Sieradendoos met een etiketvak op de frontplaat");
    expect(k.indexOf("samen.frontplaatPassen")).toBeGreaterThan(k.indexOf("samen.etiketvakPlakken.etiketvak1"));
    expect(lusjeBlokken(berekenTemplate(o)).map((b) => b.volgt)).toEqual(["LF1"]);
  });
  it("twee gelijke borden: twee vellen op het papier en × 2 in de stap (elk bord zijn eigen vel, zoals de armen)", () => {
    const o = SIERDOZEN["bak met twee etiketvakken"]!();
    const r = berekenTemplate(o);
    const vlak = r.bekleding.findIndex((v) => v.id === "etiketvak1.buiten");
    expect(r.bekleding[vlak]!.extra!.plaat).toMatchObject({ aantal: 2 });
    expect(new Set(r.bekleding[vlak]!.extra!.plaat!.doel!.flat()).size).toBe(2);
    const b = beelden("bak met twee etiketvakken", /etiketvak/).filter((x) => x.zin.sleutel === "beeld.velPlat" || /vel/i.test(x.zin.sleutel));
    expect(b.some((x) => x.symbolen.some((z) => z.tekst === "× 2"))).toBe(true);
  });
  it.each(["bak met een etiketvak voor", "bak met een etiketvak links", "magneet met een etiketvak rechts", "zwenk met een etiketvak links"])("%s: bij het insnijden ligt het papier op het bord, niet er dwars op (alle papier binnen de omtrek van het vel)", (naam) => {
    const b = beelden(naam, /etiketvak/).filter((x) => x.zin.sleutel.startsWith("beeld.papierInsnijden") || x.symbolen.some((z) => z.soort === "snijden"));
    expect(b.length).toBeGreaterThan(0);
    for (const x of b) {
      const bord = x.delen.find((d) => d.blok.venster)!.blok;
      // (de vier omslagen liggen op de achterkant, en die ligt boven)
      expect(x.papier.filter((p) => !p.geest && !p.actie && !/^EV/.test(p.id) && p.punten.every((q) => Math.abs(q[1] - bord.max[1]) < 0.1)).length, x.id).toBeGreaterThanOrEqual(4);
      for (const p of x.papier) for (const q of p.punten) for (const as of [0, 2] as const) {
        expect(q[as], `${x.id} ${p.id}`).toBeGreaterThanOrEqual(bord.min[as] - 1);
        expect(q[as], `${x.id} ${p.id}`).toBeLessThanOrEqual(bord.max[as] + 1);
      }
    }
  });
  it("is de wand laag afgesneden, dan zweeft het bord er niet boven: het is doorzichtig", () => {
    const b = beelden("bak met twee etiketvakken", /schotten/).filter((x) => x.delen.some((d) => d.doorsnede && d.blok.id === "B2"));
    expect(b.length).toBeGreaterThan(0);
    for (const x of b) for (const d of x.delen.filter((y) => y.blok.venster)) expect(d.geest, x.id).toBe(true);
  });
  it("twee borden op één wand: één stap; gelijke borden op twee frontplaten: één keer bekleden, per frontplaat plakken", () => {
    expect(ids("bak met twee etiketvakken").filter((x) => /etiketvak/.test(x))).toHaveLength(2);
    expect(ids("ladetoren met een etiketvak op elke frontplaat").filter((x) => /etiketvakPlakken/.test(x)).length).toBe(2);
  });
});

describe("SI1, V608: de vulling in de handleiding", () => {
  it.each(["bak met een gevuld deksel", "bak met een gevulde klep", "scharnier met een gevulde klep", "magneet met een gevuld dekseltje", "toren met een gevulde klep", "zwenk met een gevuld dekseltje"])("%s: de vulling komt vóór het bovenvel en droogt daarna zonder gewicht", (naam) => {
    const s = stappen(SIERDOZEN[naam]!());
    const v = s.findIndex((x) => x.greep === "vulling");
    expect(v).toBeGreaterThan(0);
    const bekleed = s.findIndex((x) => x.onderdeel === s[v]!.onderdeel && x.soort === "bekleed");
    expect(bekleed).toBeGreaterThan(v);
    // (elke stap met de vulling in beeld: geen gewicht)
    const vulling = s[v]!.nieuw![0]!;
    for (const x of s.slice(v)) if (x.drogen && x.zichtbaar.includes(vulling)) expect(x.drogen.sleutel, x.id).toMatch(/Vulling$/);
  });
  it("V608: geen enkele zin van een stap met de vulling in beeld vraagt een gewicht (ook voetjes en etiketvak)", () => {
    for (const naam of ["scharnier met blokjes, een gevulde klep en een etiketvak", "bak met blokjes, een gevuld deksel en een etiketvak"]) {
      const b = beelden(naam, /./).filter((z) => z.delen.some((d) => d.blok.id.startsWith("vulling")));
      expect(b.length).toBeGreaterThan(0);
      for (const x of b) expect((nl as Record<string, string>)[x.zin.sleutel], x.id).not.toMatch(/\bonder gewicht/);
    }
  });
  it("de zinnen noemen geen gewicht als opdracht en het teken van drogen staat er niet", () => {
    expect(nl["drogen.langVulling"]).toMatch(/zonder gewicht/);
    expect(en["drogen.langVulling"]).toMatch(/without weight/);
    const b = beelden("bak met een gevulde klep", /vulling|klep/);
    expect(b.length).toBeGreaterThan(3);
    for (const x of b.filter((z) => z.delen.some((d) => d.blok.id.startsWith("vulling")))) expect(x.symbolen.some((z) => z.soort === "drogen"), x.id).toBe(false);
  });
  it("na het bovenvel zit de vulling onder het papier (WS1)", () => {
    const o = SIERDOZEN["bak met een gevulde klep"]!();
    const r = berekenTemplate(o);
    const s = handleidingStappen(o, r);
    const staat = werkstukStaat(o, r, s);
    const v = s.find((x) => x.greep === "vulling")!;
    const id = v.nieuw![0]!;
    const papier = (n: number) => [...staat[n]!.materiaal].filter(([k]) => k.startsWith(`${id}#`)).map(([, m]) => m.soort);
    expect(papier(v.nummer)).toEqual([]);
    expect(new Set(papier(v.nummer + 1))).toEqual(new Set(["papier"]));
  });
});

describe("EG2: een geplaatste eigen module", () => {
  it("de handleiding is gelijk aan die van dezelfde inhoud met de hand gemaakt", () => {
    const [m, h] = [EIGEN.module(), EIGEN.hand()];
    expect(m.modulair).toEqual(h.modulair);
    expect(stappen(m)).toEqual(stappen(h));
    const beeld = (o: Ontwerp) => JSON.stringify(maakBeeldmodel(o, berekenTemplate(o)).model.stappen);
    expect(beeld(m)).toBe(beeld(h));
  });
});

describe("LO3, V609: veel gelijke delen in één beeld", () => {
  it("meer dan 9 lades: één code op de stapel; 9 lades: elke lade haar codes", () => {
    const codes = (naam: string) => beelden(naam, /^samen\.ladePassen/)[0]!;
    const twaalf = codes("12 lades boven elkaar");
    expect(twaalf.actieNaam).toEqual({ code: "LV1" });
    expect(twaalf.delen.filter((d) => d.rol === "actie" && d.code)).toEqual([]);
    expect(codes("9 lades boven elkaar").actieNaam).toBeUndefined();
  });
  it("karton snijden: in een zwenkdoos elk deel één keer (24 lagen van de armen)", () => {
    const z = voorbeeldRomp("zwenk");
    const leeg = voorbeeld("leeg");
    expect([eenKeerOpTafel({ o: z, r: berekenTemplate(z) }), eenKeerOpTafel({ o: leeg, r: berekenTemplate(leeg) })]).toEqual([true, false]);
  });
});

describe("G22: zonder sierkeuze verandert er niets", () => {
  it("de Lege basisdoos en de Sieradendoos hebben geen onderdeel, stap of blok van een sierkeuze", () => {
    for (const naam of ["leeg", "sieradendoos"] as const) {
      const o = voorbeeld(naam);
      const r = berekenTemplate(o);
      expect(onderdelenVan(r).onderdelen.some((x) => /etiketvak|voetjes/.test(x.id))).toBe(false);
      expect(handleidingStappen(o, r).some((s) => /etiketvak|voetje|vulling/i.test(s.id))).toBe(false);
      expect(handleidingBlokken(r).some((b) => b.venster)).toBe(false);
    }
  });
});

describe("W16: elk vlak heeft op de uitslagbladen een naam (geen id)", () => {
  it.each([["toren", TORENS], ["ladetoren", Object.entries(LADETORENS)], ["zwenk", Object.entries(ZWENKDOZEN)], ["sier", Object.entries(SIERDOZEN)]] as [string, [string, () => Ontwerp][]][])("%s, in nl en en", (_vorm, lijst) => {
    for (const [naam, maak] of lijst) {
      const o = maak();
      const r = berekenTemplate(o);
      for (const taal of ["nl", "en"] as const) {
        const tk = tekstenVan(taal, o, r);
        for (const v of r.bekleding) expect(laagNaam(tk, v.id), `${naam}: ${v.id}`).not.toMatch(/[a-z]\w*\.[a-z]/);
      }
    }
  });
});
