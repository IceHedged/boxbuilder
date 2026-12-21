// Bouwplan 0.8.7, stap B (7.1, HS1–HS10): het herstel van 0.8.6. Elk punt heeft een test die eerst rood is (MT26).
import { describe, expect, it } from "vitest";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { geest } from "../src/boxbuilder/kern/modulair/plaats";
import type { Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { gereedschapReeksen086, maakCombinatie086, MODULAIR_MATEN, proefNieuw, telling, CONTROLES, matrix086 } from "./helpers/composities";

/** Eén keer rekenen, bij het eerste gebruik. */
function eens<T>(f: () => T): () => T {
  let x: { w: T } | undefined;
  return () => (x ??= { w: f() }).w;
}
const geval = (id: string) => [...matrix086(), ...gereedschapReeksen086()].find((c) => c.id === id)!;

describe("HS1 (V122): een dek op steunen die een module afdekt: lijm op de onderkant van het dek, langs de rand", () => {
  const c = geval("modulair-reeks086-127@standaard");
  const model = eens(() => {
    const o = c.maak();
    return maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
  });
  it("de lijm ligt op het dek zelf (naast de doos), niet op de afgedekte steunen", () => {
    const stap = model().stappen.find((s) => s.beelden.some((b) => b.zin.sleutel === "beeld.dekLijmOnder"));
    expect(stap, "een stap met de zin beeld.dekLijmOnder").toBeDefined();
    const a = stap!.beelden.find((b) => b.zin.sleutel === "beeld.dekLijmOnder")! as Beeld;
    const actie = new Set(a.delen.filter((d) => d.rol === "actie").map((d) => d.blok.id));
    expect(a.lijm.length).toBeGreaterThan(0);
    for (const l of a.lijm) expect(actie.has(l.blok), l.blok).toBe(true);
    // omgedraaid: het dek ligt met de onderkant boven
    expect(a.symbolen.map((s) => s.soort)).toContain("omdraaien");
  });
  it("de matrix: geen BC2b meer in dit ontwerp", () => {
    const uit = proefNieuw(c);
    const t = telling(uit.fouten);
    expect(CONTROLES.filter((k) => t[k]! > 0).map((k) => `${k}: ${uit.fouten[k]![0]}`)).toEqual([]);
  }, 60000);
});

describe("HS2 (V123): een richel aan de scharnierzijde van een klep vervalt; de scharniersteun is daar de drager", () => {
  const c = geval("modulair-mt12-002@klein");
  it("geen richel tegen de scharniersteun; de andere richel blijft", () => {
    const o = c.maak();
    const r = berekenTemplate(o);
    const klep = r.modulair!.kleppen!.find((k) => k.soort === "klep")!;
    expect(klep.kant).toBe("rechts");
    const richels = r.modulair!.steunen.filter((s) => s.richel).flatMap((s) => s.exemplaren.flat());
    expect(richels.length).toBeGreaterThan(0);
    for (const x of richels) expect(x.zijde, x.blok).not.toBe("rechts");
  });
  // O-093-8: "de matrix: geen BC21 meer in dit ontwerp" (de hele proef van mt12-002@klein, 4 s) staat in
  // h27-herstel-087.zwaar.test.ts; de matrix (h27-matrix.zwaar.test.ts) proeft dit ontwerp ook
  it("de geest van het gereedschap Klep toont dat de richel aan de scharnierzijde vervalt", () => {
    const o = maakCombinatie086({ maat: "klein", basis: "scharnier", drager: "richel", lade: "vol-voor", dek: "open", deur: "links", greep: "halveMaan" } as never, MODULAIR_MATEN.find((m) => m.id === "klein")!, "proef");
    const voor = berekenTemplate(o);
    const rechts = voor.modulair!.steunen.filter((s) => s.richel).flatMap((s) => s.exemplaren.flat()).filter((x) => x.zijde === "rechts").map((x) => x.blok);
    expect(rechts.length).toBe(1);
    const g = geest(o, { soort: "dek", dek: { soort: "klep", kant: "rechts" } } as unknown as Gereedschap, "0.0.1");
    expect("weg" in g && g.weg).toContain(rechts[0]);
  });
  it("zonder klep blijft de richel aan die zijde staan (alleen de scharnierzijde)", () => {
    const o = maakCombinatie086({ maat: "klein", basis: "scharnier", drager: "richel", lade: "vol-voor", dek: "vast", deur: "links", greep: "halveMaan" } as never, MODULAIR_MATEN.find((m) => m.id === "klein")!, "proef");
    const r = berekenTemplate(o);
    const zijden = r.modulair!.steunen.filter((s) => s.richel).flatMap((s) => s.exemplaren.flat().map((x) => x.zijde));
    expect(zijden).toContain("rechts");
  });
});

// ------------------------------------------------------------------ B2: HS3 en HS4
import { pasToe, isWeigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { basisdoos } from "./helpers/composities";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const toe = (o: Ontwerp, g: unknown, pad: string): Ontwerp => {
  const x = pasToe(o, g as Gereedschap, pad);
  if (isWeigering(x)) throw new Error(`geweigerd: ${x.reden}`);
  return x;
};

describe("HS3 (V115, K3): twee volle openingen boven elkaar in één wand: weigering openingBoven", () => {
  const leeg = basisdoos(MODULAIR_MATEN[0]!, "proef");
  const twee = toe(leeg, { soort: "niveau" }, "0.0.0");
  const boven = toe(twee, { soort: "lade", kant: "voor" }, "0.0.1");
  // 0.9.5, stap C deel 5, LK1 (V452, V454, B9): een tweede lade voor direct onder de eerste (opeenvolgende niveaus van
  // één vak, elk een volle opening) is nu een groep lades boven elkaar en mag. openingBoven blijft voor twee volle
  // openingen met iets ertussen (hier: een niveau zonder lade) en voor 4 of meer lades
  it("LK1: een tweede lade voor, direct onder de eerste, mag nu (lades boven elkaar)", () => {
    expect(isWeigering(pasToe(boven, { soort: "lade", kant: "voor" } as Gereedschap, "0.0.0"))).toBe(false);
  });
  it("een tweede lade voor, met een niveau ertussen: geweigerd met reden en remedie (K3)", () => {
    const drie = toe(twee, { soort: "niveau" }, "0.0.1");
    const hoog = toe(drie, { soort: "lade", kant: "voor" }, "0.0.2");
    const w = pasToe(hoog, { soort: "lade", kant: "voor" } as Gereedschap, "0.0.0");
    expect(isWeigering(w) && w.reden).toBe("weiger.openingBoven.reden");
    expect(isWeigering(w) && w.remedie).toBe("weiger.openingBoven.remedie");
    expect((nl as Record<string, string>)["weiger.openingBoven.remedie"]).toBe("Zet de tweede lade aan een andere kant, of gebruik de Ladekast.");
    expect((en as Record<string, string>)["weiger.openingBoven.reden"]).toBeTruthy();
  });
  it("een deurtje onder een volle opening blijft openingVol (V118)", () => {
    const w = pasToe(boven, { soort: "deur", kant: "voor" } as Gereedschap, "0.0.0");
    expect(isWeigering(w) && w.reden).toBe("weiger.openingVol.reden");
  });
  it("aan een andere kant mag het", () => {
    expect(isWeigering(pasToe(boven, { soort: "lade", kant: "links" } as Gereedschap, "0.0.0"))).toBe(false);
  });
});

describe("HS4 (V114, K4): een strook boven een volle opening lager dan 8 vervalt; de opening loopt tot de bovenrand", () => {
  it("Ladedoos: geen strook boven van 0 < h < 8; zonder strook loopt de opening tot de bovenrand", () => {
    const r = berekenTemplate(voorbeeld("ladedoos"));
    const op = r.modulair!.openingen ?? [];
    expect(op.length).toBeGreaterThan(0);
    for (const x of op) {
      expect(x.strookBoven === 0 || x.strookBoven >= 8, `${x.pad}: ${x.strookBoven}`).toBe(true);
      if (x.soort === "vol" && x.strookBoven === 0) expect(x.z1).toBeCloseTo(x.wand.hoogte, 6);
    }
    // de Ladedoos had een strook van 3 (WB2 150 × 3, spiegel P8 146 × 3): nu geen blok WB2 van 3 hoog
    expect(r.blokken.filter((b) => /^WB/.test(b.code) && b.max[1] - b.min[1] < 8 - 1e-6)).toEqual([]);
  });
  it("een strook van 8 of meer blijft (Sieradendoos)", () => {
    const r = berekenTemplate(voorbeeld("sieradendoos"));
    expect((r.modulair!.openingen ?? []).some((x) => x.strookBoven >= 8)).toBe(true);
  });
});

// ------------------------------------------------------------------ B3: HS5 (V95, V99, V100)
describe("HS5, V95: het binnenvel van een smalle, hoge doos met een volle opening ligt op de bodem", () => {
  // Basisdoos binnen 113 × 78 × 100 met een lade achter (of voor): de arm van het binnenkruis (87) is langer dan de
  // halve bodem; zonder arm aan de kant van de lade lag het midden van het vel in de arm voor (BC19 in beeld 4f)
  for (const kant of ["achter", "voor"] as const) {
    it(`lade ${kant}: geen BC19 en geen BC3`, () => {
      const maak = () => toe(basisdoos({ Li: 113, Wi: 78, Hi: 100 }, "v95"), { soort: "lade", kant }, "0.0.0");
      const uit = proefNieuw({ id: `v95-${kant}`, kaart: "v95", variant: "standaard", maak });
      expect([...(uit.fouten.BC19 ?? []), ...(uit.fouten.BC3 ?? [])]).toEqual([]);
    }, 60000);
  }
  it("het binnenkruis zonder arm noemt zijn bodem als basispaneel", async () => {
    const { binnenKruis } = await import("../src/boxbuilder/kern/bekleding/vormen");
    const u = binnenKruis("bak.binnen" as never, 113, 78, 100, 15, 8, "achter");
    expect(u.basis).toBeDefined();
    // de bodem: 113 × 78; het basispunt ligt in het midden ervan, niet in de arm voor
    expect(u.basis!.y).toBeLessThan(78);
  });
});

describe("HS5, V99: de strook om een wand met een volle opening ligt met de naad achter-links; twee rondes, de opening eerst", () => {
  const model = eens(() => {
    const o = vulBekleding(voorbeeld("sieradendoos"));
    const r = berekenTemplate(o);
    return { r, m: maakBeeldmodel(o, r, { camera: false }).model };
  });
  it("de overlap van de strook ligt op de hoek achter-links (kleinste x en z van de bak)", () => {
    const { r, m } = model();
    const bak = r.blokken.filter((b) => /^B/.test(b.code));
    const [x0, z0] = [Math.min(...bak.map((b) => b.min[0])), Math.min(...bak.map((b) => b.min[2]))];
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.overlap")!;
    expect(b, "een beeld met de overlap").toBeDefined();
    const p = b.papier.filter((x) => x.actie).flatMap((x) => x.punten);
    expect(Math.min(...p.map((q) => q[0]))).toBeCloseTo(x0, 1);
    expect(Math.min(...p.map((q) => q[2]))).toBeCloseTo(z0, 1);
  });
  it("de omslagen om de opening en om de bovenrand: twee beelden, de opening eerst", () => {
    const { m } = model();
    const zinnen = m.stappen.flatMap((s) => s.beelden).map((x) => x.zin.sleutel).filter((z) => z === "beeld.omslagOpening" || z === "beeld.omslagBoven");
    expect(zinnen.slice(0, 2)).toEqual(["beeld.omslagOpening", "beeld.omslagBoven"]);
  });
});

// ------------------------------------------------------------------ B4: HS6 (V125, V126, V127, J-9, V107)
describe("HS6, V107: het beeld van de halve maan meet tot het midden, zoals de zin", () => {
  it("Sieradendoos met halve maan: de maat 'links' is 126,5 (116,5 + 20 / 2) en eindigt in het midden van de boog", () => {
    const o = toe(voorbeeld("sieradendoos"), { soort: "greep", greep: "halveMaan" }, "0.0.0");
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.uitsparingSnijden")!;
    expect(b, "een beeld 'halve maan snijden'").toBeDefined();
    const links = b.maten.find((x) => x.naam === "links")!;
    expect(links.waarde).toBe(126.5);
    expect(Math.hypot(links.naar[0] - links.van[0], links.naar[2] - links.van[2])).toBeCloseTo(126.5, 6);
    // de zin noemt dezelfde maat
    expect(b.zin.waarden?.x).toBe("126,5");
  });
});

describe("HS6, V125: in 'klep plaatsen' staat de code van de scharniersteun, ook als de klep haar afdekt", () => {
  it("mt12-002: het beeld beeld.klepPlaats noemt de scharniersteun in codeNaast en het SVG toont haar code", async () => {
    const { beeldSvg } = await import("../src/boxbuilder/teken/beeld");
    const { KLEUR } = await import("../src/boxbuilder/kern/instructie/kleur");
    const { teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const o = geval("modulair-mt12-002@klein").maak();
    const m = maakBeeldmodel(o, berekenTemplate(o)).model;
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.klepPlaats")!;
    expect(b, "een beeld 'klep plaatsen'").toBeDefined();
    const ks = b.codeNaast ?? [];
    expect(ks.length).toBe(1);
    expect(ks[0]).toMatch(/^KS/);
    const tk = teksten("nl");
    const svg = beeldSvg(b, { kader: { x: 0, y: 0, b: 110, h: 75 }, actie: KLEUR.actie, lijm: KLEUR.lijm, patroon: new Set(), rolLabel: (r) => r, opLabel: (c) => "op " + c, getal: tk.g });
    expect(svg).toContain(`data-code="${ks[0]}"`);
  }, 60000);
  it("blinde lezer B (27c): ook 'klep aandrukken' (beeld.klepAan) toont de code van de scharniersteun die de zin noemt", async () => {
    const { beeldSvg } = await import("../src/boxbuilder/teken/beeld");
    const { KLEUR } = await import("../src/boxbuilder/kern/instructie/kleur");
    const { teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const o = voorbeeld("luikjes");
    const m = maakBeeldmodel(o, berekenTemplate(o)).model;
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.klepAan")!;
    expect(b, "een beeld 'klep aandrukken'").toBeDefined();
    expect(b.codeNaast).toEqual([b.zin.waarden!.code]);
    const tk = teksten("nl");
    const svg = beeldSvg(b, { kader: { x: 0, y: 0, b: 110, h: 75 }, actie: KLEUR.actie, lijm: KLEUR.lijm, patroon: new Set(), rolLabel: (r) => r, opLabel: (c) => "op " + c, getal: tk.g });
    expect(svg).toContain(`data-code="${b.zin.waarden!.code}"`);
  }, 60000);
});

describe("HS6, V126: in 'dekseltje leggen' zijn de deksteunen onder het dekseltje gestippeld te zien", () => {
  it("Theedoos: elke deksteun onder het dekseltje is 'doorzien'; het SVG tekent hun bovenkant gestippeld in de actiekleur", async () => {
    const { beeldSvg } = await import("../src/boxbuilder/teken/beeld");
    const { KLEUR } = await import("../src/boxbuilder/kern/instructie/kleur");
    const { teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const o = vulBekleding(voorbeeld("theedoos"));
    const m = maakBeeldmodel(o, berekenTemplate(o)).model;
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.dekseltjeLeg")!;
    expect(b, "een beeld 'dekseltje leggen'").toBeDefined();
    const door = b.delen.filter((d) => d.doorzien);
    expect(door.length).toBeGreaterThan(0);
    // het zijn steunen (geen actiedeel), elk onder het doelvak
    for (const d of door) expect(d.rol).not.toBe("actie");
    const tk = teksten("nl");
    const svg = beeldSvg(b, { kader: { x: 0, y: 0, b: 110, h: 75 }, actie: KLEUR.actie, lijm: KLEUR.lijm, patroon: new Set(), rolLabel: (r) => r, opLabel: (c) => "op " + c, getal: tk.g });
    expect((svg.match(/data-doorzien="1"/g) ?? []).length).toBe(door.length);
  }, 60000);
});

describe("HS6, J-9: de oriëntatiekubus volgt de stand van de bak", () => {
  it("Doos met luikjes 14a (de doos gedraaid, bekleden van het deurtje): de kubus is gedraaid zoals de bodem A", async () => {
    const { beeldSvg } = await import("../src/boxbuilder/teken/beeld");
    const { KLEUR } = await import("../src/boxbuilder/kern/instructie/kleur");
    const { teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const o = vulBekleding(voorbeeld("luikjes"));
    const m = maakBeeldmodel(o, berekenTemplate(o)).model;
    const tk = teksten("nl");
    const svg = (id: string) => beeldSvg(m.stappen.flatMap((s) => s.beelden).find((x) => x.id === id)!, { kader: { x: 0, y: 0, b: 110, h: 75 }, actie: KLEUR.actie, lijm: KLEUR.lijm, patroon: new Set(), rolLabel: (r) => r, opLabel: (c) => "op " + c, getal: tk.g });
    const kubus = (s: string) => /<g data-kubus="[^"]*"[^>]*>(.*?)<\/g>/.exec(s)?.[1] ?? "";
    // 14a: de doos staat gedraaid (de bodem A heeft een matrix); de kubus heeft het attribuut data-kubus-draai
    expect(svg("14a")).toMatch(/data-kubus="boven" data-kubus-draai="1"/);
    // 12a: de doos staat recht; de kubus ook (zoals voorheen)
    expect(svg("12a")).not.toContain("data-kubus-draai");
    // de letter V staat op een zichtbare zijde van de gedraaide kubus (donker, niet gestippeld)
    expect(kubus(svg("14a"))).toMatch(/fill="#222"[^>]*>V</);
  }, 60000);
});

describe("HS4, HS5 samen (voorlopig V133, V134): openingen tot de bovenrand", () => {
  // de matrix na B3: 11 reeksen (klein, lade met de opening tot de bovenrand) BC3 in beeld 3c; reeks 171 BC11
  for (const id of ["modulair-reeks086-010@klein", "modulair-reeks086-171@standaard"]) {
    it(`${id}: geen fout van de beeldcontrole`, () => {
      const uit = proefNieuw(geval(id));
      const t = telling(uit.fouten);
      expect(CONTROLES.filter((k) => t[k]! > 0).map((k) => `${k}: ${uit.fouten[k]![0]}`)).toEqual([]);
    }, 60000);
  }
  it("V134: de zin voor de tweede opening bestaat in nl en en", () => {
    expect((nl as Record<string, string>)["beeld.omslagOpeningVolgende"]).toContain("volgende opening");
    expect((en as Record<string, string>)["beeld.omslagOpeningVolgende"]).toContain("next opening");
  });
});

// ------------------------------------------------------------------ B5: HS7 (V124, V128, V129)
describe("HS7, V129: een maat in het vak 'Nodig' volgt het getal van de taal", () => {
  it("Ladedoos in het Engels: in de kolom Nodig geen maat met een komma; in het Nederlands wel", async () => {
    const { stapbladen } = await import("../src/boxbuilder/teken/stapblad");
    const { teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const o = vulBekleding(voorbeeld("ladedoos"));
    const model = maakBeeldmodel(o, berekenTemplate(o)).model;
    const tekstVan = (taal: "nl" | "en") => model.stappen.flatMap((s) => stapbladen({ model, stap: s, template: "ladedoos" }, teksten(taal), () => "")).join("").replace(/<[^>]+>/g, " ");
    // een maat: twee getallen met × ertussen
    const maten = (t: string) => [...t.matchAll(/\d+(?:[.,]\d+)? × \d+(?:[.,]\d+)?/g)].map((m) => m[0]);
    expect(maten(tekstVan("en")).filter((m) => m.includes(","))).toEqual([]);
    expect(maten(tekstVan("nl")).some((m) => m.includes(","))).toBe(true);
  }, 60000);
});

describe("HS7, V128: BC22 (ten hoogste 15 woorden) geldt ook voor de Engelse zin; de matrix toetst beide talen", () => {
  it("de proef van de matrix toetst het Engels: een Engelse zin van 16 woorden is een fout", async () => {
    const { bc22 } = await import("../src/boxbuilder/kern/instructie/controle");
    const o = vulBekleding(voorbeeld("ladedoos"));
    const m = maakBeeldmodel(o, berekenTemplate(o)).model;
    const lang = "a b c d e f g h i j k l m n o p";
    expect(bc22(m, () => "kort", undefined, () => lang).length).toBeGreaterThan(0);
  });
  it("de Ladedoos: geen fout van BC22 in het Engels (11c, 17c en 13a zijn korter)", () => {
    const uit = proefNieuw({ id: "ladedoos", kaart: "ladedoos", variant: "standaard", maak: () => voorbeeld("ladedoos") });
    expect(uit.fouten.BC22 ?? []).toEqual([]);
  }, 60000);
});

describe("HS7, V124: de namen van de uitslagdelen in de PDF komen uit de taal (uitslag.deel.<naam>)", () => {
  it("uitslagdeelNaam: 'strook' heet in het Engels 'Wrap-around strip'; een onbekende naam blijft", async () => {
    const { uitslagdeelNaam, teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const deel = (naam: string, uitslag: string) => ({ naam, uitslag: { naam: uitslag } }) as never;
    expect(uitslagdeelNaam(teksten("en"), deel("strook", "strook"))).toBe("Wrap-around strip");
    expect(uitslagdeelNaam(teksten("nl"), deel("strook", "strook"))).toBe((nl as Record<string, string>)["uitslag.deel.strook"]);
    expect(uitslagdeelNaam(teksten("en"), deel("spiegel WB1", "spiegel"))).toBe("Panel lining");
    expect(uitslagdeelNaam(teksten("en"), deel("onbekend", "onbekend"))).toBe("onbekend");
  });
  it("stap K: een deelnaam die zelf een uitslagdeel is, komt er niet achter ('Inner cross', niet 'Inner cross kruis'); 'vel' heeft een naam", async () => {
    const { uitslagdeelNaam, teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const deel = (naam: string, uitslag: string) => ({ naam, uitslag: { naam: uitslag } }) as never;
    expect(uitslagdeelNaam(teksten("en"), deel("kruis", "binnenkruis"))).toBe("Inner cross");
    expect(uitslagdeelNaam(teksten("nl"), deel("kruis", "binnenkruis"))).toBe("Binnenkruis");
    expect(uitslagdeelNaam(teksten("en"), deel("vel", "vel"))).toBe("Sheet");
    expect(uitslagdeelNaam(teksten("nl"), deel("vel", "vel"))).toBe("Vel");
  });
  it("stap K: de titels van de Engelse aftekeningen van de Magneetdoos met inzet noemen geen Nederlandse deelnaam", async () => {
    const { papierPaginas, teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const o = vulBekleding(voorbeeld("magneetInzet", "en"));
    const r = berekenTemplate(o);
    const { berekenPapier } = await import("../src/boxbuilder/kern/bekleding/papier");
    const p = papierPaginas(berekenPapier(o, r), teksten("en"), { aftekening: true, print: false });
    const tekst = p.inhoud.map((x) => JSON.stringify(x)).join(" ");
    expect(tekst).not.toMatch(/\b(vel|kruis|strook|bodem|spiegel|binnenkruis)\b/);
  });
  it("de titels van de Engelse aftekeningen van de Sieradendoos noemen geen Nederlandse deelnaam", async () => {
    const { papierPaginas, teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const o = vulBekleding(voorbeeld("sieradendoos"));
    const r = berekenTemplate(o);
    const { berekenPapier } = await import("../src/boxbuilder/kern/bekleding/papier");
    const p = papierPaginas(berekenPapier(o, r), teksten("en"), { aftekening: true, print: false });
    const tekst = p.inhoud.map((x) => JSON.stringify(x)).join(" ");
    expect(tekst).not.toMatch(/– (strook|kruis|bodem|spiegel|binnenkruis)\b/);
  });
});

// ------------------------------------------------------------------ B6: HS8 (V57)
describe("HS8, V57: 'lade passen' in de oudere templates: geen lijm bij Nodig; het papier op de lade blijft te zien", () => {
  it("o3, o4, o5, d2, d6: de stap ladePassen heeft geen 'Lijm en kwast' en het eerste beeld papierMetActie", async () => {
    const { referentieKaarten } = await import("../scripts/referenties");
    const kaarten = referentieKaarten().filter((k) => ["o3", "o4", "o5", "d2", "d6"].includes(k.naam));
    expect(kaarten).toHaveLength(5);
    for (const k of kaarten) {
      const m = maakBeeldmodel(k.o, berekenTemplate(k.o)).model;
      const s = m.stappen.find((x) => x.id === "samen.ladePassen")!;
      expect(s, k.naam).toBeDefined();
      expect(s.nodig.hulp.map((h) => h.sleutel), k.naam).not.toContain("hulp.lijm");
      expect(s.beelden[0]!.papierMetActie, k.naam).toBe(true);
    }
  }, 120000);
});

// ------------------------------------------------------------------ B7: HS9 (V108, V109, V110, P10)
describe("HS9, V108: 'Achterkant lade' als LV alleen de achterkant is (het front met de halve maan is LH)", () => {
  it("Sieradendoos met halve maan: LV1 heet 'Achterkant lade' (nl) en 'Drawer back' (en) in de PDF en in Nodig", async () => {
    const { deelNaamVan } = await import("../src/boxbuilder/teken/handleiding");
    const { teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const o = toe(voorbeeld("sieradendoos"), { soort: "greep", greep: "halveMaan" }, "0.0.0");
    const r = berekenTemplate(o);
    const lv = r.karton.find((k) => k.code === "LV1")!;
    expect(lv.naam).toBe("deel.modulair.LVachter#");
    expect(deelNaamVan(teksten("nl"), "modulair", "LV1", lv.naam)).toBe("Achterkant lade");
    expect(deelNaamVan(teksten("en"), "modulair", "LV1", lv.naam)).toBe("Drawer back");
    // zonder halve maan: voor- en achterkant
    const zonder = berekenTemplate(voorbeeld("sieradendoos")).karton.find((k) => k.code === "LV1")!;
    expect(zonder.naam).toBeUndefined();
    // Nodig van de stap met LV1 noemt de sleutel
    const m = maakBeeldmodel(o, r, { camera: false }).model;
    const k = m.stappen.flatMap((s) => s.nodig.karton).find((x) => x.code === "LV1")!;
    expect(k.naam.sleutel).toBe("deel.modulair.LVachter#");
  });
});

describe("HS9, V109: een opleg op een front met een halve maan heeft dezelfde boog", () => {
  it("Sieradendoos met halve maan en een ander frontpapier: de opleg (front − 1 rondom) heeft de boog, 1 mm ruimer", async () => {
    const { alleVlakken } = await import("../src/boxbuilder/kern/bekleding/toewijzing");
    const { optiesVoorVlak, contextVan } = await import("../src/boxbuilder/kern/bekleding/uitslagen");
    const o = toe(voorbeeld("sieradendoos"), { soort: "greep", greep: "halveMaan" }, "0.0.0");
    const r = berekenTemplate(o);
    const lh = r.karton.find((k) => k.code === "LH1")!;
    const u = lh.uitsparingen![0]!;
    const v = alleVlakken(o, r).find((x) => x.type === "lade-front")!;
    const d = optiesVoorVlak(v, { methode: "automatisch" }, contextVan(o, r.blokken, true)).opties[0]!.delen[0]!;
    expect([d.b, d.h]).toEqual([lh.lengte - 2, lh.breedte - 2]);
    // de boog: in de bovenrand van de opleg (y = 0), midden boven het midden van de halve maan (− 1), straal + 1
    const cx = u.x + u.l / 2 - 1;
    const r1 = u.b + 1;
    const opBoog = d.uitslag!.contour.filter((p) => p.y > 1e-6 && p.y < d.h - 1e-6);
    expect(opBoog.length).toBeGreaterThanOrEqual(17);
    for (const p of opBoog) expect(Math.hypot(p.x - cx, p.y)).toBeCloseTo(r1, 4);
    expect(Math.max(...opBoog.map((p) => p.y))).toBeCloseTo(r1, 4);
  });
  it("zonder halve maan blijft de opleg een rechthoek", async () => {
    const { alleVlakken } = await import("../src/boxbuilder/kern/bekleding/toewijzing");
    const { optiesVoorVlak, contextVan } = await import("../src/boxbuilder/kern/bekleding/uitslagen");
    const o = voorbeeld("sieradendoos");
    const r = berekenTemplate(o);
    const v = alleVlakken(o, r).find((x) => x.type === "lade-front")!;
    const d = optiesVoorVlak(v, { methode: "automatisch" }, contextVan(o, r.blokken, true)).opties[0]!.delen[0]!;
    expect(d.uitslag!.contour).toHaveLength(4);
  });
});

describe("HS9, V110: het kader straal meldt een schot onder de duimuitsparing en de arm van het binnenkruis (r > o − 2)", () => {
  const naaiDuim = eens(() => toe(voorbeeld("naaidoos"), { soort: "greep", greep: "duim" }, "0.0.1"));
  const codes = (o: Ontwerp) => berekenTemplate(o).meldingen.filter((m) => String(m.code).startsWith("kader-straal"));
  it("Naaidoos met duimuitsparing (straal 10, o 15): geen melding", () => {
    expect(codes(naaiDuim())).toEqual([]);
  });
  it("straal 14 > o − 2 = 13: de arm van het binnenkruis (melding, geen weigering)", () => {
    const o = toe(naaiDuim(), { soort: "straal", waarde: 14 }, "0.0.1");
    expect(codes(o)).toEqual([{ code: "kader-straalKruis", waarden: { vak: 1, niveau: 2, straal: 14, max: 13 } }]);
  });
  it("een schot in de bak dat de korte wand in het midden raakt: kader-straalSchot", () => {
    const o = structuredClone(naaiDuim());
    const bak = (o.modulair!.ruimte.inhoud["0.0"]![1]!.module as { ruimte: { vakindeling: { rijen: { aandeel: number; vakken: { aandeel: number }[] }[] } } });
    bak.ruimte.vakindeling.rijen = [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }];
    const m = codes(o);
    expect(m.map((x) => x.code)).toEqual(["kader-straalSchot"]);
    expect(m[0]!.waarden).toMatchObject({ vak: 1, niveau: 2, straal: 10, max: 1 });
  });
  it("de halve maan van een lade: straal 14 > 13 meldt het binnenkruis", () => {
    const o = toe(toe(voorbeeld("sieradendoos"), { soort: "greep", greep: "halveMaan" }, "0.0.0"), { soort: "straal", waarde: 14 }, "0.0.0");
    expect(codes(o).map((x) => x.code)).toEqual(["kader-straalKruis"]);
  });
});

describe("HS9, P10: de naam naast een smalle strook op het linnenvel raakt geen ander deel", () => {
  it("Naaidoos, linnenvel: een naam buiten zijn deel ligt niet over een ander deel", async () => {
    const { aftekeningen } = await import("../src/boxbuilder/kern/aftekenen");
    const { berekenPapier } = await import("../src/boxbuilder/kern/bekleding/papier");
    const { teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const { opmaakAftekening } = await import("../src/boxbuilder/teken/aftekentekening");
    const { overlappen } = await import("../src/boxbuilder/teken/labels");
    const tk = teksten("nl");
    const o = voorbeeld("naaidoos");
    const papier = berekenPapier(o, berekenTemplate(o)).filter((x) => x.papier.soort === "linnen");
    const opties = { getal: tk.g, recht: tk.t("afteken.recht"), schuin: tk.t("afteken.schuin"), naamBuiten: true };
    let buiten = 0;
    for (const a of papier.flatMap((r) => aftekeningen(r))) {
      const m = opmaakAftekening(a, opties);
      const s = m.schaal;
      const rect = (d: (typeof a.delen)[number]) => ({ x: m.vlak.x + d.x * s, y: m.vlak.y + d.y * s, b: d.breedte * s, h: d.hoogte * s });
      for (const n of m.namen.filter((x) => x.leider)) {
        buiten++;
        for (const d of a.delen.filter((x) => x.label !== n.label)) expect(overlappen(n.kader, rect(d)), `${n.label} over ${d.label}`).toBe(false);
      }
    }
    expect(buiten).toBeGreaterThan(0);
  });
});

describe("stap K: elk kartondeel van een voorbeeld heeft een naam (geen 'deel.KL1' in de PDF)", () => {
  it("de namen van KL, DS, KS, MV, MS en de andere codes komen uit de taal, in nl en en", async () => {
    const { deelNaamVan } = await import("../src/boxbuilder/teken/handleiding");
    const { teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const { VOORBEELDEN } = await import("../src/boxbuilder/kern/modulair/voorbeelden");
    const zonder: string[] = [];
    for (const taal of ["nl", "en"] as const) {
      const tk = teksten(taal);
      for (const naam of Object.keys(VOORBEELDEN) as (keyof typeof VOORBEELDEN)[]) {
        const o = voorbeeld(naam, taal);
        for (const p of berekenTemplate(o).karton) {
          const n = deelNaamVan(tk, "modulair", p.code);
          if (n.startsWith("deel.")) zonder.push(`${taal} ${naam} ${p.code}`);
        }
      }
    }
    expect([...new Set(zonder)]).toEqual([]);
  }, 30000);
});

describe("stap K: de titels van de aftekeningen noemen geen intern id (klep1.boven, klep.scharnier)", () => {
  it("elk voorbeeld, nl en en: geen 'woord.woord' en geen 'deel.' in de titels", async () => {
    const { papierPaginas, teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const { berekenPapier } = await import("../src/boxbuilder/kern/bekleding/papier");
    const { VOORBEELDEN } = await import("../src/boxbuilder/kern/modulair/voorbeelden");
    const fout: string[] = [];
    for (const taal of ["nl", "en"] as const) {
      for (const naam of Object.keys(VOORBEELDEN) as (keyof typeof VOORBEELDEN)[]) {
        const o = vulBekleding(voorbeeld(naam, taal));
        const p = papierPaginas(berekenPapier(o, berekenTemplate(o)), teksten(taal), { aftekening: true, print: false });
        for (const x of p.inhoud) {
          const t = JSON.stringify(x);
          for (const m of t.match(/\b[a-z]+\d*\.[a-z]+\b|\bdeel\.\w+/g) ?? []) fout.push(`${taal} ${naam}: ${m}`);
        }
      }
    }
    expect([...new Set(fout)]).toEqual([]);
  }, 60000);
});

// ------------------------------------------------------------------ stap K: MU46, de drie nieuwe kaarten
describe("stap K, MU46: de drie nieuwe kaarten staan in de groep Modulair", () => {
  it("Magneetdoos met inzet, Magneetdoos met lade en Doos met venster zijn kaarten met een naam in nl en en", async () => {
    const { KAARTEN } = await import("../src/boxbuilder/kern/templates");
    for (const preset of ["magneetInzet", "magneetLade", "venster"]) {
      const k = KAARTEN.find((p) => p.template === "modulair" && p.preset === preset);
      expect(k, preset).toBeDefined();
      expect((nl as Record<string, string>)[k!.naam], preset).toBeTruthy();
      expect((en as Record<string, string>)[k!.naam], preset).toBeTruthy();
    }
    expect((nl as Record<string, string>)["preset.venster"]).toBe("Doos met venster");
  });
});
