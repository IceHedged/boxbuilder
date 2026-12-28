// Ronde 0.9.6 (versie 0.9.7), stap H, na STOP 3, pakket B: de antwoorden 5, 6, 7, 8, 11 en 15 (V996–V1001): de knippen en de inkepingen van
// de Molenwiek, een vel per dekseltje, het verstek in het vel van de bak van de Kubus, het aantal mallen voor de legplanken en de
// codes MK1.1 en MK1.2.
import { beforeAll, describe, expect, it } from "vitest";
import { referentieKaarten } from "../scripts/referenties";
import { vertaal } from "../src/i18n";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { velCode } from "../src/boxbuilder/kern/bekleding/velnaam";
import { hulpmiddelTekst } from "../src/boxbuilder/kern/bouwstenen/magneet";
import { bc3x } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { naamOpTekening } from "../src/boxbuilder/kern/instructie/recept";
import { grijsbordPerDikte } from "../src/boxbuilder/kern/kartonindeling";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { kartonLooprichting, oudeSchotcode, schotNummers, velLooprichting } from "../src/boxbuilder/kern/plaatnamen";
import { snijoverzicht } from "../src/boxbuilder/kern/snijoverzicht";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { Lijn } from "../src/boxbuilder/kern/uitslag";
import { teksten, uitslagdeelNaam } from "../src/boxbuilder/pdf/handleiding";
import { gatenOpVel, knippenOpVel } from "../src/boxbuilder/teken/aftekentekening";
import { deelNaamVan, snijoverzichtPagina } from "../src/boxbuilder/teken/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { maakBeeldmodel } from "./helpers/eens";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { metRuimte as kaleRuimte } from "./helpers/ontwerpen-093";

const tk = teksten("nl");
// H16.2: zoals de Studio: elk vlak heeft papier
const metRuimte = (...a: Parameters<typeof kaleRuimte>): Ontwerp => { const o = kaleRuimte(...a); return vulBekleding(o, berekenTemplate(o)); };
const kaart = (naam: string) => referentieKaarten().find((k) => k.naam === naam)!.o;
const met = (o: Ontwerp, maat: Record<string, number>, t?: number): Ontwerp => {
  for (const [k, w] of Object.entries(maat)) o.parameters[k] = { ...(o.parameters[k] ?? {}), waarde: w } as (typeof o.parameters)[string];
  if (t !== undefined) o.instellingen.t = t;
  return o;
};
const vellen = (o: Ontwerp) => berekenPapier(o, berekenTemplate(o)).flatMap((v) => v.keuzes.flatMap((k) => k.optie.delen));
const r2 = (n: number) => Math.round(n * 100) / 100;
const lang = (l: Lijn) => Math.hypot(l.van.x - l.naar.x, l.van.y - l.naar.y);

describe("V996 (vraag 5; O-097-83; H18.4): Molenwiek P1 en P2: een knip bij elke overgang", () => {
  const vel = (o: Ontwerp) => vellen(o).filter((d) => d.naam.startsWith("bodem en top"));
  const recht = (o: Ontwerp, i: number) => vel(o)[i]!.uitslag!.sneden!.filter((s) => s.van.x === s.naar.x || s.van.y === s.naar.y);

  it("de standaard: vier knippen van 13, op 85 van de hoek aan de kant van HW; de velmaat blijft 198 × 198", () => {
    const o = nieuwOntwerpVan("d6", "nl");
    expect(vel(o).map((d) => [d.b, d.h])).toEqual([[198, 198], [198, 198]]);
    for (const i of [0, 1]) {
      expect(recht(o, i)).toHaveLength(4);
      for (const s of recht(o, i)) expect(r2(lang(s))).toBe(13);
      // de vier inkepingen van BK4 op de hoeken blijven
      expect(vel(o)[i]!.uitslag!.sneden).toHaveLength(8);
    }
    // P1 (de bodem, van buiten gezien): boven op 15 + 85, rechts op 15 + 85 van boven, onder op 15 + 83, links op 15 + 83 van boven
    const plaats = (s: Lijn) => (s.van.x === s.naar.x ? `x${s.van.x} ${s.van.y < 99 ? "boven" : "onder"}` : `y${s.van.y} ${s.van.x < 99 ? "links" : "rechts"}`);
    expect(recht(o, 0).map(plaats).sort()).toEqual(["x100 boven", "x98 onder", "y100 rechts", "y98 links"].sort());
  });
  it.each([[{}, undefined], [{ S: 140, H: 60 }, 1], [{ S: 200, H: 50 }, 3]] as const)("%j, karton %s: P2 is het spiegelbeeld van P1, en elke knip ligt op de kop van een kruisschot", (maat, t) => {
    const o = met(nieuwOntwerpVan("d6", "nl"), maat, t);
    const b = vel(o)[0]!.b;
    const punt = (x: number, y: number) => `${r2(x)};${r2(y)}`;
    const set = (i: number, spiegel: boolean) => recht(o, i).map((s) => [s.van, s.naar].map((p) => punt(spiegel ? b - p.x : p.x, p.y)).join(" ")).sort();
    expect(set(1, true)).toEqual(set(0, false));
    expect(set(1, false)).not.toEqual(set(0, false));
    const S = o.parameters.S!.waarde!;
    const dik = o.instellingen.t!;
    // tegen een omslag die buiten blijft staat over de hele lengte karton (HW en de kop van KS)
    const buiten = berekenTemplate(o).blokken.filter((z) => z.code === "HW" || z.code === "KS");
    for (const s of recht(o, 0)) {
      const w = (s.van.x === s.naar.x ? s.van.x : s.van.y) - o.instellingen.o!;
      expect([S / 2 - dik / 2, S / 2 + dik / 2].some((m) => Math.abs(m - w) < 0.01)).toBe(true);
    }
    expect(buiten.filter((z) => z.code === "HW" && z.max[2] > S / 2 - 0.01 && z.max[0] - z.min[0] > dik).map((z) => [r2(z.min[0]), r2(z.max[0])])).toEqual([[-S / 2, -dik / 2]]);
  });
  it("het snijvel noemt de maat 85 vier keer, op een maatlijn van de hoek tot de knip", () => {
    const o = nieuwOntwerpVan("d6", "nl");
    const d = vel(o)[0]!;
    const op = knippenOpVel({ delen: [{ label: "P1", deel: d, x: 0, y: 0, draai: 0 }] } as unknown as Parameters<typeof knippenOpVel>[0]);
    expect(op.map((k) => [k.soort, k.vanLinks])).toEqual(Array(4).fill(["knip", 85]));
    for (const k of op) expect(r2(lang(k.maatLinks))).toBe(85);
  });
});

describe("V996: de zinnen en de beelden van de Molenwiek", () => {
  let model: Beeldmodel;
  let fouten: string[];
  const o = nieuwOntwerpVan("d6", "nl");
  beforeAll(() => { ({ model, fouten } = maakBeeldmodel(o, berekenTemplate(o))); });
  it("eerst buiten tegen HW, dan in elke opening naar binnen", () => {
    expect(fouten).toEqual([]);
    const stap = model.stappen.find((s) => s.id === "romp.buiten:koker.buiten")!;
    const zinnen = stap.beelden.map((b) => zinTekst(tk, b.zin));
    expect(zinnen.slice(2, 4)).toEqual(["Vouw de omslag bij HW omhoog, buiten tegen de wand aan (vel P1, P2).", "Vouw de omslag in elke opening naar binnen en wrijf aan (vel P1, P2)."]);
    const om = (i: number) => stap.beelden[i]!.papier.filter((p) => p.actie && p.rol === "omslag").map((p) => p.punten);
    // buiten tegen HW: het vlak staat rechtop, tot 15 hoog, op de buitenkant van de romp (84)
    const staand = om(2).filter((p) => Math.max(...p.map((q) => q[1])) - Math.min(...p.map((q) => q[1])) > 14);
    expect(staand.length).toBeGreaterThanOrEqual(4);
    // in de opening: plat op A, binnen de romp
    const plat = om(3);
    expect(plat).toHaveLength(4);
    for (const p of plat) {
      expect(Math.max(...p.map((q) => q[1])) - Math.min(...p.map((q) => q[1]))).toBeLessThan(0.1);
      expect(Math.max(...p.flatMap((q) => [Math.abs(q[0]), Math.abs(q[2])]))).toBeLessThan(84.5);
    }
  });
  it("BC22: elke zin heeft ten hoogste 15 woorden, ook in het Engels", () => {
    for (const t of [tk, teksten("en")]) for (const b of model.stappen.flatMap((s) => s.beelden)) if (/^beeld\.omslag(TegenWand|InOpening)$/.test(b.zin.sleutel)) expect(zinTekst(t, b.zin).split(/\s+/).length).toBeLessThanOrEqual(15);
  });
  it("BC3x: in geen beeld van deze stap snijdt papier door karton, ook bij karton van 1 en 3; het vel op de bodem blijft in beeld", () => {
    const stap = (m: Beeldmodel) => ({ ...m, stappen: m.stappen.filter((s) => s.id === "romp.buiten:koker.buiten") });
    for (const t of [undefined, 1, 3]) {
      const x = met(nieuwOntwerpVan("d6", "nl"), {}, t);
      const m = stap(t === undefined ? model : maakBeeldmodel(x, berekenTemplate(x)).model);
      expect(bc3x(m), `karton ${t}`).toEqual([]);
      for (const b of m.stappen[0]!.beelden) expect(b.papier.some((p) => p.id.startsWith("P1:")), b.id).toBe(true);
    }
  });
  it("Let op noemt de knip met haar maat, en de schaar staat bij Nodig", () => {
    const nodig = model.stappen.find((s) => s.id === "romp.buiten:koker.buiten")!.nodig!;
    expect((nodig.notities ?? []).map((z) => zinTekst(tk, z))).toContain("Knip de omslag van de bodem en de top aan elke kant in, op 85 mm van de hoek waar HW begint, tot 2 mm van de vouwlijn. Het vel van de top is het spiegelbeeld van dat van de bodem.");
    expect(JSON.stringify(nodig)).toContain("hulp.schaar");
  });
});

describe("V997 (vraag 6; O-097-77; M6): de inkepingen van KS1 en KS2", () => {
  const o = nieuwOntwerpVan("d6", "nl");
  const lijst = effectieveStuklijst(o, berekenTemplate(o));
  it("op het kartonvel: een snijlijn van 2,3 × 24,5 op 82,85; KS1 van boven, KS2 van onder", () => {
    const op = grijsbordPerDikte(lijst).flatMap((g) => g.aftekeningen.flatMap((a) => gatenOpVel(a, lijst, true)));
    expect(op.map((k) => [k.label, k.soort, r2(k.vanLinks), k.vanOnder, r2(k.l), k.b])).toEqual([["KS1", "gat", 82.85, 24.5, 2.3, 24.5], ["KS2", "gat", 82.85, 0, 2.3, 24.5]]);
  });
  it("in het snijoverzicht: dezelfde maat; de regel van de stuklijst blijft 2× 168 × 49", () => {
    const regels = snijoverzicht(lijst);
    const ks = regels.find((r) => r.codes.includes("KS"))!;
    expect([ks.codes, ks.lengte, ks.breedte, ks.aantal]).toEqual([["KS"], 168, 49, 2]);
    expect(regels.filter((r) => r.sleuven)).toHaveLength(1);
    const svg = snijoverzichtPagina(o.naam, o.template, regels, tk, "");
    expect(svg).toContain(">2,3 × 24,5<");
    expect(svg.match(/data-sleuf="KS"/g)).toHaveLength(1);
  });
  it("een kruisschot met een eigen maat krijgt geen snijlijn op de verkeerde plaats", () => {
    const eigen = effectieveStuklijst({ ...o, onderdelen: { KS1: { code: "KS", lengte: 160, dikte: 2, breedte: 49, x: 0, y: 0, z: 0, status: "uitzondering" } } } as unknown as Ontwerp, berekenTemplate(o));
    for (const p of eigen.karton.filter((q) => q.eigenMaat)) expect(p.sleuven).toBeUndefined();
  });
});

describe("V998 (vraag 8; O-097-57; BK4): het vel van de bak van de Kubus", () => {
  it.each([[{}, undefined], [{ scharnier: 1 }, undefined], [{ L: 150, W: 150, H: 150 }, 3]] as const)("%j, karton %s: hetzelfde verstek als de klep; de velmaat blijft", (maat, t) => {
    const o = met(nieuwOntwerpVan("d3", "nl"), maat, t);
    const wand = vellen(o).filter((d) => d.laag === "bak.buiten" && d.naam.startsWith("voorwand"));
    expect(wand).toHaveLength(2);
    for (const d of wand) {
      const u = d.uitslag!;
      expect(u.verstek).toBe(true);
      expect(u.sneden).toHaveLength(2);
      for (const p of u.contour) for (const [w, max] of [[p.x, d.b], [p.y, d.h]] as const) { expect(w).toBeGreaterThan(-0.001); expect(w).toBeLessThan(max + 0.001); }
      // de omslag van elke zijrand stopt haaks op de rand, op de hoogte van de hoek van de deellijn
      const schuin = u.vouwlijnen.find((l) => Math.abs(l.van.x - l.naar.x) > 1 && Math.abs(l.van.y - l.naar.y) > 1)!;
      for (const h of [schuin.van, schuin.naar]) expect(u.contour.some((p) => Math.abs(p.y - h.y) < 0.01 && Math.abs(Math.abs(p.x - h.x) - o.instellingen.o!) < 0.01)).toBe(true);
    }
    if (!t) expect(wand.map((d) => [d.b, r2(d.h)])).toEqual([[144, 144.48], [144, 144.48]]);
  });
});

describe("V999 (vraag 7; O-097-62): elk dekseltje zijn eigen vellen", () => {
  const o = kaart("modulair-theedoos");
  const ds = (x: Ontwerp) => vellen(x).filter((d) => d.laag.startsWith("dekseltje"));
  it("de Theedoos: zes vellen, elk met zijn eigen dekseltje", () => {
    expect(ds(o).map((d) => [d.label, r2(d.b), r2(d.h)])).toEqual([["P13", 105.5, 117], ["P14", 105.5, 117], ["P15", 105.5, 117], ["P16", 71.5, 83], ["P17", 71.5, 83], ["P18", 71.5, 83]]);
    const blokken = berekenTemplate(o).blokken.filter((b) => b.code === "DS1").map((b) => b.id);
    expect(ds(o).map((d) => d.doel)).toEqual([...blokken, ...blokken].map((b) => [b]));
  });
  it("een oud bestand: de looprichting van het ene vel geldt voor elk vel; een eigen keuze gaat voor", () => {
    const oud = leesOntwerp(schrijfOntwerp({ ...o, looprichting: { "dekseltje.boven:plaat": "x", "dekseltje.onderzijde:plaat (2)": "y" } }));
    expect(oud.ok).toBe(true);
    if (!oud.ok) return;
    expect(ds(oud.ontwerp).map((d) => d.looprichting)).toEqual(["x", "x", "x", null, "y", null]);
    expect(velLooprichting({ "arm.buiten:plaat": "x" }, "arm.buiten:plaat (2)")).toBeUndefined();
  });
  it("één dekseltje houdt één vel met zijn oude id", () => {
    const een = { ...o, modulair: { ...o.modulair!, ruimte: { ...o.modulair!.ruimte, inhoud: Object.fromEntries(Object.entries(o.modulair!.ruimte.inhoud).slice(0, 1)) } } } as Ontwerp;
    expect(ds(een).map((d) => d.id)).toEqual(["dekseltje.boven:plaat", "dekseltje.onderzijde:plaat"]);
  });
});

describe("V1000 (vraag 11; O-097-85; GV3): de mallen voor de legplanken", () => {
  it.each(["o5", "d2"] as const)("%s: het aantal lades min één, uit een extra stuk karton; de hoogte blijft 42", (template) => {
    const h = berekenTemplate(nieuwOntwerpVan(template, "nl")).hulpmiddelen!.filter((x) => x.code === "mal");
    expect(h).toEqual([{ code: "mal", lengte: 158, breedte: 42, aantal: 2, extra: true }]);
    expect(hulpmiddelTekst(h[0]!, "nl")).toBe("Mal voor een legplank (uit een extra stuk karton): 2× 158 × 42");
    expect(hulpmiddelTekst(h[0]!, "en")).toBe("Spacer for a shelf (from an extra piece of board): 2× 158 × 42");
  });
  it.each([[1, []], [2, [[42, 1]]], [5, [[42, 4]]]] as const)("O5 met %s lades", (n, mallen) => {
    const h = berekenTemplate(met(nieuwOntwerpVan("o5", "nl"), { n })).hulpmiddelen ?? [];
    expect(h.map((x) => [x.breedte, x.aantal])).toEqual(mallen);
  });
  it("lades met een eigen hoogte: per hoogte haar eigen aantal, samen het aantal lades min één", () => {
    const h = berekenTemplate(met(nieuwOntwerpVan("o5", "nl"), { n: 4, Hk1: 50, Hk3: 50 })).hulpmiddelen!;
    expect(h.map((x) => [x.breedte, x.aantal])).toEqual([[50, 2], [42, 1]]);
  });
  it("de mal van een ladeplank in een modulaire doos houdt haar regel (LK1)", () => {
    expect(hulpmiddelTekst(berekenTemplate(kaart("modulair-ladekastje")).hulpmiddelen!.find((x) => x.code === "mal")!, "nl")).toBe("Mal (strook grijsbord, uit de rest): 1× 207,5 × 47,5");
  });
});

describe("V1001 (vraag 15; O-097-61; SC4): MK1.1 en MK1.2", () => {
  const vak = (n: number) => Array.from({ length: n }, () => ({ aandeel: 1 }));
  const VR = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: vak(3) }, { aandeel: 2, vakken: vak(2) }] };
  const een = (n: number) => ({ richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: vak(n) }] });
  type R = Parameters<typeof metRuimte>[1];
  const bak = { module: { soort: "bak", ruimte: { vakindeling: VR, inhoud: {} } } };
  const IN_BAK = metRuimte("leeg", { vakindeling: een(1), inhoud: { "0.0": [bak] } } as unknown as R);
  const TWEE = metRuimte("leeg", { vakindeling: een(2), inhoud: { "0.0": [bak], "0.1": [bak] } } as unknown as R);
  const IN_CEL = metRuimte("leeg", { vakindeling: een(2), inhoud: { "0.0": [{ ruimte: { vakindeling: VR, inhoud: {} } }] } } as unknown as R);
  const schotten = (o: Ontwerp) => effectieveStuklijst(o, berekenTemplate(o)).karton.filter((p) => /^[MC][KL]/.test(p.code)).map((p) => [p.code, p.lengte, p.aantal]);
  const namen = (o: Ontwerp) => vellen(o).filter((d) => d.laag.startsWith("schotten")).map((d) => uitslagdeelNaam(tk, d, true));

  it("in een losse bak, in twee gelijke bakken en in een cel: een punt en een nummer per maat; één maat houdt haar code", () => {
    expect(schotten(IN_BAK)).toEqual([["ML1", 192.5, 1], ["MK1.1", 40, 2], ["MK1.2", 80, 1]]);
    expect(schotten(TWEE)).toEqual([["ML1", 91.5, 2], ["MK1.1", 40, 4], ["MK1.2", 80, 2]]);
    expect(schotten(IN_CEL)).toEqual([["CL1", 98.5, 1], ["CK1.1", 42, 2], ["CK1.2", 84.5, 1]]);
  });
  it("dezelfde code op het vel, met de letter voor gelijke; de id's voor een bestand blijven", () => {
    expect(namen(IN_BAK)).toEqual(["Schotpapier ML1", "Schotpapier MK1.1a", "Schotpapier MK1.1b", "Schotpapier MK1.2"]);
    expect(namen(TWEE).filter((n) => / MK/.test(n))).toEqual(["MK1.1a", "MK1.1b", "MK1.1c", "MK1.1d", "MK1.2a", "MK1.2b"].map((c) => `Schotpapier ${c}`));
    expect(namen(IN_CEL).filter((n) => / C[KL]/.test(n))).toEqual(["Schotpapier CL1", "Schotpapier CK1.1a", "Schotpapier CK1.1b", "Schotpapier CK1.2"]);
    expect(vellen(IN_BAK).filter((d) => d.laag.startsWith("schotten")).map((d) => d.id.split(":")[1])).toEqual(["ML1", "MK1.1", "MK1.2", "MK1"]);
    expect([velCode("MK1.1"), velCode("MK1.1", "MK1.1"), velCode("MK1.1.2", "MK1.1")]).toEqual(["MK1a", "MK1.1", "MK1.1b"]);
  });
  it("het kartonvel, het snijoverzicht, de naam en 3D: dezelfde code", () => {
    const r = berekenTemplate(IN_BAK);
    const l = effectieveStuklijst(IN_BAK, r);
    const labels = grijsbordPerDikte(l).flatMap((g) => g.aftekeningen.flatMap((a) => a.delen.map((d) => d.label))).filter((x) => /^M[KL]/.test(x)).sort();
    expect(labels).toEqual(["MK1.1a", "MK1.1b", "MK1.2", "ML1"]);
    expect(snijoverzicht(l).flatMap((x) => x.codes).filter((x) => /^MK/.test(x)).sort()).toEqual(["MK1.1", "MK1.2"]);
    const p = l.karton.find((x) => x.code === "MK1.2")!;
    expect(deelNaamVan(tk, "modulair", p.code, p.naam)).toBe(vertaal("nl", "deel.modulair.MK1" as never));
    const blokken = r.blokken.filter((b) => b.code.startsWith("MK"));
    expect(blokken.map((b) => b.id)).toEqual(["MK1a", "MK1b", "MK1c"]);
    expect(blokken.map((b) => naamOpTekening(r.blokken, b.id))).toEqual(["MK1.1a", "MK1.1b", "MK1.2"]);
  });
  it("een bestand van vóór de nummering: de looprichting van MK1 geldt voor MK1.1 en MK1.2", () => {
    expect(["MK1.1", "MK1.2", "CK2.3T2", "MK1", "SK2", "B1", "ML10.1"].map(oudeSchotcode)).toEqual(["MK1", "MK1", "CK2T2", "MK1", "SK", "B1", "ML10"]);
    expect(kartonLooprichting({ "karton:MK1": "y" }, "MK1.2")).toBe("y");
    const oud = { ...IN_BAK, looprichting: { "karton:MK1": "y" as const } };
    const regels = snijoverzicht(effectieveStuklijst(oud, berekenTemplate(oud)), oud.looprichting).filter((x) => x.codes.some((c) => c.startsWith("MK1")));
    // (MK1.1 is 40 × 65, MK1.2 is 80 × 65: y loopt langs de hoogte)
    expect(regels.map((x) => [x.codes[0], x.looprichting])).toEqual([["MK1.2", "breedte"], ["MK1.1", "lengte"]]);
  });
  it("met de letters van een romp staat het nummer vóór die letters", () => {
    const r = berekenTemplate(IN_BAK);
    const kaal = (c: string) => oudeSchotcode(c);
    const romp = { ...r, karton: r.karton.map((p) => (/^MK/.test(p.code) ? { ...p, code: `${kaal(p.code)}T2`, naam: undefined } : p)), blokken: r.blokken.map((b) => (/^MK/.test(b.code) ? { ...b, code: `${kaal(b.code)}T2`, toon: undefined } : b)), bekleding: r.bekleding.filter((v) => v.type !== "schotpapier") };
    const uit = schotNummers(romp as unknown as typeof r);
    expect(uit.karton.filter((p) => /^MK/.test(p.code)).map((p) => p.code)).toEqual(["MK1.1T2", "MK1.2T2"]);
    expect(uit.blokken.filter((b) => /^MK/.test(b.code)).map((b) => b.toon)).toEqual(["MK1.1T2a", "MK1.1T2b", "MK1.2T2"]);
  });
  it("geen enkele kaart krijgt een code met een punt", () => {
    for (const { naam, o } of referentieKaarten()) expect(berekenTemplate(o).karton.filter((p) => p.code.includes(".")), naam).toEqual([]);
  });
});

describe("V1001: de zinnen en de beelden", () => {
  let model: Beeldmodel;
  let fouten: string[];
  beforeAll(() => {
    const vak = (n: number) => Array.from({ length: n }, () => ({ aandeel: 1 }));
    const o = metRuimte("leeg", { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: vak(2) }] }, inhoud: { "0.0": [{ ruimte: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: vak(3) }, { aandeel: 2, vakken: vak(2) }] }, inhoud: {} } }] } } as unknown as Parameters<typeof metRuimte>[1]);
    ({ model, fouten } = maakBeeldmodel(o, berekenTemplate(o)));
  });
  it("de zin noemt CK1.1a en CK1.2, en elk vel ligt bij het schot met zijn eigen code", () => {
    expect(fouten).toEqual([]);
    const beelden = model.stappen.flatMap((s) => s.beelden);
    const zinnen = beelden.map((b) => zinTekst(tk, b.zin)).filter((z) => /plat op het vel/.test(z));
    expect(zinnen.map((z) => /Leg (\S+) /.exec(z)?.[1])).toEqual(["CL1", "CK1.1a", "CK1.2", "SK"]);
    const leg = beelden.find((b) => /Leg CK1\.2 /.test(zinTekst(tk, b.zin)))!;
    expect(leg.delen.filter((d) => d.rol === "actie").map((d) => d.blok.code)).toEqual(["CK1.2"]);
  });
});
