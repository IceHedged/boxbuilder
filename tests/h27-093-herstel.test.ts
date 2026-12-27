// H27.25, 27.26 (bouwplan 0.9, ronde 0.9.2, versie 0.9.3; herstel na stap I, docs/status/0.9.4-overdracht.md tabel A):
// de open punten van 0.9.3 die alleen de functies van 0.9.3 raken (G22). Elk besluit V356 … staat in 27.26.
import { describe, expect, it } from "vitest";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { klepstopKeuzes, klepstopLinten } from "../src/boxbuilder/kern/modulair/bediening";
import { kaderFouten } from "../src/boxbuilder/kern/modulair/kaders";
import { isWeigering, pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { matrix093DekDeurWand, matrix093Duim } from "./helpers/composities";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { grijsbordKeuze, grijsbordPerDikte } from "../src/boxbuilder/kern/kartonindeling";
import { opmaakAftekening } from "../src/boxbuilder/teken/aftekentekening";
import { overlappen } from "../src/boxbuilder/teken/labels";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { DEK_GREPEN, dekGrepen } from "../src/boxbuilder/kern/modulair/boom";
import { halveMaan, randMaan } from "../src/boxbuilder/kern/bouwstenen/uitsparing";
import type { Plaat } from "../src/boxbuilder/kern/bouwstenen/karton";
import { uitslagenPerVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";

const doe = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const uit = pasToe(o, g, pad);
  if (isWeigering(uit)) throw new Error(uit.reden);
  return uit;
};
const graad = (rad: number) => Math.round(((rad * 180) / Math.PI) * 10) / 10;
const uitMatrix = (id: string) => matrix093DekDeurWand().find((c) => c.id === id)!.maak();

describe("27.26 V356 (O-093-13): de klepstop van de basis magneet op het deksel K3, de voorklep K4 zonder lint", () => {
  const o = voorbeeld("magneetLade", "nl");
  const m = { ...o, modulair: { ...o.modulair!, klepstop: {} } };
  const r = berekenTemplate(m);
  it("KT1, KT2: het lint hangt aan K3 (vrij tot 105°, MG16), standaard 100°: L = 69, de klep stopt op 99,1°", () => {
    expect(r.modulair!.klepstop).toMatchObject({ scharnier: "K3", hoek: 100, L: 69 });
    expect(graad(Math.abs(r.scharnieren!.find((s) => s.id === "K3")!.hoek))).toBe(99.1);
    // MG21: K4 opent eerst, tot 90°, en heeft geen lint
    expect(graad(Math.abs(r.scharnieren!.find((s) => s.id === "K4")!.hoek))).toBe(90);
  });
  it("de punten: van de onderkant van K3 (a van de as) naar de binnenkant van de zijwand van de bak (b onder, c vóór de as)", () => {
    const ks = r.modulair!.klepstop!;
    const A = r.blokken.find((b) => b.id === "A")!;
    const K3 = r.blokken.find((b) => b.id === "K3")!;
    expect(ks.punten!.length).toBe(ks.linten);
    expect(ks.punten![0]!.zijkant[0]).toBe(A.min[0]);
    for (const p of ks.punten!) {
      expect(p.klep[1]).toBe(K3.min[1]);
      expect(p.zijkant[1]).toBeCloseTo(K3.min[1] - ks.b, 6);
      expect(p.klep[2]).toBeCloseTo(p.zijkant[2], 6);
    }
  });
  it("3D: de linten hangen aan het scharnier K3", () => {
    const l = klepstopLinten(berekenTemplate(doe(o, { soort: "klepstop", klepstop: {} }, "")));
    expect(l.length).toBeGreaterThan(0);
    expect(new Set(l.map((x) => x.draai))).toEqual(new Set(["K3"]));
  });
  it("KT4: de hoek tot 105° gaat; 110° wordt geweigerd; de chip toont de hoek van de kern", () => {
    expect(kaderFouten({ ...o, modulair: { ...o.modulair!, klepstop: { hoek: 105 } } }).map((f) => f.code)).not.toContain("klepstopHoek");
    expect(kaderFouten({ ...o, modulair: { ...o.modulair!, klepstop: { hoek: 110 } } }).map((f) => f.code)).toContain("klepstopHoek");
    expect(klepstopKeuzes(m, "")!.hoek.waarde).toBe(r.modulair!.klepstop!.hoek);
  });
  it("de handleiding: het eind op de zijwand vóór binnen bekleden, het losse eind op het deksel als de bak in de kast staat", () => {
    const d = uitMatrix("modulair-ddw-013@klein");
    expect(d.modulair!.basis).toBe("magneet");
    expect(d.modulair!.klepstop).toBeDefined();
    const bm = maakBeeldmodel(d, berekenTemplate(d), { camera: false }).model;
    const notities = (id: string) => (bm.stappen.find((s) => s.id === id)?.nodig.notities ?? []).map((z) => z.sleutel).filter((s) => s.startsWith("klepstop."));
    expect(notities("bak.binnen:bak.binnen")).toContain("klepstop.lintZijkantEerst");
    expect(notities("samen.bakOpKast")).toEqual(["klepstop.lintDeksel"]);
  });
});

describe("27.26 V357 (PH-093-2): het klaar-beeld van de valse bodem en de losse wand zonder pijl en zonder actiecontour", () => {
  const beelden = (o: Ontwerp) => maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model.stappen.flatMap((s) => s.beelden);
  const ddw = beelden(voorbeeld("dekDeurWand", "nl"));
  it("de valse bodem: 'Klaar: … ligt los' is een beeld controleren, zonder pijl en zonder actie; de bovenkant is het doel", () => {
    const b = ddw.find((x) => x.zin.sleutel === "beeld.valsLigt")!;
    expect(b.soort).toBe("controleren");
    expect(b.pijlen).toEqual([]);
    expect(b.delen.some((d) => d.rol === "actie")).toBe(false);
    expect(b.doel!.length).toBeGreaterThan(0);
    // het beeld ervoor (leggen) houdt de handeling
    const leg = ddw.find((x) => x.zin.sleutel === "beeld.valsLeg")!;
    expect(leg.pijlen.length).toBeGreaterThan(0);
    expect(leg.delen.some((d) => d.rol === "actie")).toBe(true);
  });
  it("de losse wand: 'Klaar: … staat los' net zo", () => {
    const b = beelden(uitMatrix("modulair-wand-001@standaard")).find((x) => x.zin.sleutel === "beeld.losseWandStaat")!;
    expect(b.soort).toBe("controleren");
    expect(b.pijlen).toEqual([]);
    expect(b.delen.some((d) => d.rol === "actie")).toBe(false);
  });
  // PH-093-2 (0.9.7, stap C2; V806): was "houdt zijn klaar-beeld met pijl en actie" (G22 beschermt de oude kaarten niet meer, 2a)
  it("ook het dekseltje van 0.8.6 (Theedoos) heeft een klaar-beeld zonder pijl en actie", () => {
    const b = beelden(voorbeeld("theedoos", "nl")).find((x) => x.zin.sleutel === "beeld.dekseltjeLigt")!;
    expect(b.soort).toBe("controleren");
    expect(b.pijlen).toEqual([]);
    expect(b.delen.some((d) => d.rol === "actie")).toBe(false);
  });
});

describe("27.26 V358 (O-093-16): de naam van een smal deel ligt niet over de naam van een ander deel (karton, herzien)", () => {
  const g = (x: number) => String(Math.round(x * 10) / 10).replace(".", ",");
  const t0 = { getal: g, recht: "", schuin: "", ht6: { voet: "", schaal: () => "" }, looprichting: true };
  const vellen = (o: Ontwerp) => {
    const { formaten, instelling } = grijsbordKeuze(o.grijsbord, o.template, o.looprichting);
    expect(instelling.stukLetter).toBe(true);
    return grijsbordPerDikte(effectieveStuklijst(o, berekenTemplate(o)), formaten, instelling).flatMap((x) => x.aftekeningen);
  };
  const botsingen = (n: { label: string; kader: Parameters<typeof overlappen>[0] }[]) => n.flatMap((a, i) => n.slice(i + 1).filter((b) => overlappen(a.kader, b.kader)).map((b) => `${a.label}/${b.label}`));
  it("de kaart Doos met klepstop, valklep en geheim vak: ST2a staat 90° gedraaid in zijn strook, AS1 ernaast; geen namen over elkaar", () => {
    const op = vellen(voorbeeld("dekDeurWand", "nl")).map((a) => opmaakAftekening(a, { ...t0, naamVrij: true }));
    expect(op.flatMap((x) => botsingen(x.namen))).toEqual([]);
    const namen = op.flatMap((x) => x.namen);
    expect(namen.find((x) => x.label === "ST2a")!.staand).toBe(true);
    expect(namen.find((x) => x.label === "AS1")!.leider).toBeDefined();
    // zonder de regel lagen ze over elkaar (de paginacontrole, p. 37)
    expect(vellen(voorbeeld("dekDeurWand", "nl")).flatMap((a) => botsingen(opmaakAftekening(a, t0).namen))).toContain("ST2a/AS1");
  });
  it("ddw-schuif-onder (modulair-ddw-003@klein): GE1a en GE1b (5 breed) staan ernaast, elk met een lijntje dat in de strook begint", () => {
    const op = vellen(uitMatrix("modulair-ddw-003@klein")).map((a) => opmaakAftekening(a, { ...t0, naamVrij: true }));
    expect(op.flatMap((x) => botsingen(x.namen))).toEqual([]);
    for (const l of ["GE1a", "GE1b"]) expect(op.flatMap((x) => x.namen).find((x) => x.label === l)!.leider, l).toBeDefined();
  });
  it("G22: een vel zonder namen over elkaar blijft gelijk (Naaidoos, Doos met luikjes, Sieradendoos)", () => {
    for (const naam of ["naaidoos", "luikjes", "sieradendoos"] as const)
      for (const a of vellen(voorbeeld(naam, "nl"))) {
        const oud = opmaakAftekening(a, t0);
        expect(botsingen(oud.namen)).toEqual([]);
        expect(opmaakAftekening(a, { ...t0, naamVrij: true })).toEqual(oud);
      }
  });
});

describe("27.26 V359 (O-093-15, PH-093-1): het lint van de klepstop in het beeld; de klep heet zoals op de tekening", () => {
  const model = (o: Ontwerp) => maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
  const ddw = model(uitMatrix("modulair-ddw-003@klein"));
  const kaart = model(voorbeeld("dekDeurWand", "nl"));
  const notitie = (m: ReturnType<typeof model>, id: string) => (m.stappen.find((s) => s.id === id)?.nodig.notities ?? []).filter((z) => z.sleutel.startsWith("klepstop.")).map((z) => [z.sleutel, z.waarden]);
  it("PH-093-1: de valklep noemt haar code: 'op DE1', niet 'op de klep'", () => {
    expect(notitie(ddw, "deurtje.binnen:deurtje.binnen")).toEqual([["klepstop.lintKlepLos", { l: "20", klep: "DE1", a: "30" }]]);
  });
  it("elke stap met een lint-notitie begint met een beeld 'lijm het lint': het lint als linnen (8 × 20), de maten l = 20 en a of h", () => {
    for (const m of [ddw, kaart]) {
      const stappen = m.stappen.filter((s) => (s.nodig.notities ?? []).some((z) => /^klepstop\.(lintKlep|lintKlepLos|lintZijkant|lintZijkantEerst|lintDeksel)$/.test(z.sleutel)));
      expect(stappen.length).toBeGreaterThan(1);
      for (const s of stappen) {
        const b = s.beelden[0]!;
        expect(b.zin.sleutel, s.id).toMatch(/^beeld\.klepstopLint(Klep|Zijkant)$/);
        const lint = b.papier.filter((p) => p.id.startsWith("lint."));
        expect(lint.length, s.id).toBeGreaterThan(0);
        for (const p of lint) expect(p.materiaal.soort).toBe("linnen");
        const gelijmd = lint.find((p) => !p.breuk)!;
        const [p0, p1, p2] = gelijmd.punten;
        expect(Math.hypot(p1![0] - p0![0], p1![1] - p0![1], p1![2] - p0![2])).toBeCloseTo(8, 6);
        expect(Math.hypot(p2![0] - p1![0], p2![1] - p1![1], p2![2] - p1![2])).toBeCloseTo(20, 6);
        expect(b.maten.find((x) => x.naam === "l")!.waarde).toBe(20);
        const maat = b.maten.find((x) => x.naam === "a" || x.naam === "h")!;
        expect(String(maat.waarde).replace(".", ",")).toBe(String(b.zin.waarden![maat.naam]));
        expect(b.delen.some((d) => d.rol === "actie")).toBe(false);
        expect(b.doel!.length).toBeGreaterThan(0);
        // de letters van de stap lopen door
        expect(s.beelden.map((x) => x.letter).join("")).toBe("abcdefghijklmnopqrstuvwxyz".slice(0, s.beelden.length));
      }
    }
  });
  it("het lint ligt op het vlak van zijn karton (dichte stand: het gelijmde stuk binnen 0,2 mm van het zijvlak)", () => {
    const o = voorbeeld("dekDeurWand", "nl");
    const r = berekenTemplate(o);
    const m = maakBeeldmodel(o, r, { camera: false }).model;
    const s = m.stappen.find((x) => x.id === "bak.binnen:bak.binnen")!;
    const b = s.beelden[0]!;
    const lint = b.papier.find((p) => p.id.startsWith("lint.") && !p.breuk)!;
    const deel = b.delen.find((d) => lint.doel!.includes(d.blok.id))!;
    const k = deel.blok;
    const afstand = (p: number[]) => Math.min(...[0, 1, 2].flatMap((i) => [Math.abs(p[i]! - k.min[i]!), Math.abs(p[i]! - k.max[i]!)]));
    for (const p of lint.punten) expect(afstand(p)).toBeLessThan(0.2);
  });
  it("G22: zonder klepstop geen lint en geen extra beeld (de Doos met luikjes, de Naaidoos)", () => {
    for (const naam of ["luikjes", "naaidoos"] as const) {
      const m = model(voorbeeld(naam, "nl"));
      expect(m.stappen.flatMap((s) => s.beelden).some((b) => b.papier.some((p) => p.id.startsWith("lint.")) || b.zin.sleutel.startsWith("beeld.klepstopLint"))).toBe(false);
    }
  });
});

// O-093-4 (V360, V361): de duimuitsparing van het schuifdeksel (SF3, GP1, GP3, GP5). De Lege basisdoos met
// een schuifdeksel naar rechts: SH1 200,5 × 127 (SF3, 27.25). Eerst rood: de greep "duim" bestond niet bij het dek.
describe("V360, V361 (O-093-4): de duimuitsparing van het schuifdeksel", () => {
  const met = (o: Ontwerp, ...stappen: Gereedschap[]): Ontwerp =>
    stappen.reduce((x, g) => {
      const n = pasToe(x, g, "0.0.0");
      if (isWeigering(n)) throw new Error(`${g.soort}: ${n.reden}`);
      return n;
    }, o);
  const leeg = () => voorbeeld("leeg", "nl");
  const schuif = (kant?: string) => met(leeg(), { soort: "dek", dek: { soort: "schuif", ...(kant ? { kant } : {}) } } as unknown as Gereedschap);
  const duim = (kant?: string) => met(schuif(kant), { soort: "greep", greep: "duim" } as Gereedschap);
  const dek = (o: Ontwerp) => o.modulair!.ruimte.inhoud["0.0"]![0]!.dek!;
  const kaart = (o: Ontwerp, code: string) => berekenTemplate(o).karton.find((k) => k.code === code)!;

  it("GP1, GP5: het schuifdeksel: lipje → knop → duim → lipje; de klep blijft lipje ↔ knop; een duim op een klep weigert", () => {
    let o = schuif();
    const reeks: (string | undefined)[] = [];
    for (let i = 0; i < 3; i++) {
      o = met(o, { soort: "greep" } as Gereedschap);
      reeks.push(dek(o).greep);
    }
    expect(reeks).toEqual(["knop", "duim", undefined]);
    let k = met(leeg(), { soort: "dek", dek: { soort: "klep" } } as unknown as Gereedschap);
    k = met(k, { soort: "greep" } as Gereedschap);
    expect(dek(k).greep).toBe("knop");
    expect(dek(met(k, { soort: "greep" } as Gereedschap)).greep).toBeUndefined();
    const w = pasToe(k, { soort: "greep", greep: "duim" } as Gereedschap, "0.0.0");
    expect(isWeigering(w) && w.reden).toBe("weiger.greep.reden");
  });

  it("SF3, GP3: SH1 is het karton met een halve maan in de rand rechts (20 × 10, midden op 63,5); geen lipje; het deksel is een liggend prisma", () => {
    const o = duim();
    const r = berekenTemplate(o);
    const sh = kaart(o, "SH1");
    expect([sh.lengte, sh.breedte]).toEqual([200.5, 127]);
    expect(sh.vorm).toHaveLength(23);
    expect(sh.uitsparingen).toEqual([{ x: 190.5, y: 53.5, l: 10, b: 20 }]);
    expect((r.band ?? []).some((b) => b.code === "lipje")).toBe(false);
    const blok = r.blokken.find((b) => b.id === "SH1a")!;
    expect(blok.prisma?.as).toBe(1);
    expect(r.lades!.find((l) => l.id === "schuif.0.0.0")!.blokken).toContain("SH1a");
    expect(r.modulair!.kleppen![0]!.duim).toEqual({ rand: "rechts", midden: 63.5, straal: 10 });
  });

  it("randMaan: achter is precies halveMaan; links, voor en rechts: 23 punten, de boog in de plaat, 8 tot de zijrand (OP3)", () => {
    const p = { code: "X", lengte: 200.5, breedte: 127, aantal: 1 } as Plaat;
    expect(randMaan(p, 10, "achter")).toEqual(halveMaan(p, 10));
    for (const rand of ["links", "voor", "rechts"] as const) {
      const v = randMaan(p, 10, rand).vorm!;
      expect(v, rand).toHaveLength(23);
      for (const [x, y] of v) expect(x >= -1e-9 && x <= 200.5 + 1e-9 && y >= -1e-9 && y <= 127 + 1e-9, rand).toBe(true);
    }
    expect(() => randMaan(p, 60, "rechts")).toThrow(/OP3/);
  });

  it("V86: de straal 14 komt door; 60 weigert met het kader straal (ten hoogste 55,5); zonder duim weigert het gereedschap straal", () => {
    const o = met(duim(), { soort: "straal", waarde: 14 } as Gereedschap);
    expect(kaart(o, "SH1").uitsparingen).toEqual([{ x: 186.5, y: 49.5, l: 14, b: 28 }]);
    const w = pasToe(duim(), { soort: "straal", waarde: 60 } as Gereedschap, "0.0.0");
    expect(isWeigering(w) && w.reden).toBe("weiger.straalPast.reden");
    expect(isWeigering(w) && w.waarden).toMatchObject({ max: 55.5 });
    const z = pasToe(schuif(), { soort: "straal", waarde: 14 } as Gereedschap, "0.0.0");
    expect(isWeigering(z) && z.reden).toBe("weiger.geenUitsparing.reden");
  });

  it("V361: geen duim met een magneet of een venster (kader duimSamen); met een magneet slaat de cyclus de duim over", () => {
    const m = met(schuif(), { soort: "magneet" } as Gereedschap);
    const w = pasToe(m, { soort: "greep", greep: "duim" } as Gereedschap, "0.0.0");
    expect(isWeigering(w) && w.reden).toBe("weiger.duimSamen.reden");
    const k = met(m, { soort: "greep" } as Gereedschap);
    expect(dek(k).greep).toBe("knop");
    expect(dek(met(k, { soort: "greep" } as Gereedschap)).greep).toBeUndefined();
    const z = pasToe(duim(), { soort: "magneet" } as Gereedschap, "0.0.0");
    expect(isWeigering(z) && z.reden).toBe("weiger.duimSamen.reden");
    expect(kaderFouten({ ...duim(), modulair: { ...duim().modulair!, ruimte: { ...duim().modulair!.ruimte, inhoud: { "0.0": [{ dek: { ...dek(duim()), venster: { x: 30, y: 30, l: 40, b: 40 } } }] } } } } as Ontwerp).map((f) => f.code)).toContain("duimSamen");
  });

  it("G21: de duim en de straal blijven bewaard; een duim op een klep is geen geldig bestand; weg van het schuifdeksel valt de duim weg", () => {
    const o = met(duim(), { soort: "straal", waarde: 14 } as Gereedschap);
    const r = leesOntwerp(schrijfOntwerp(o));
    expect(r.ok && dek(r.ontwerp)).toMatchObject({ soort: "schuif", greep: "duim", straal: { waarde: 14 } });
    const fout = JSON.parse(schrijfOntwerp(o));
    fout.modulair.ruimte.inhoud["0.0"][0].dek.soort = "klep";
    expect(leesOntwerp(JSON.stringify(fout)).ok).toBe(false);
    const klep = met(o, { soort: "dek", dek: { soort: "klep" } } as unknown as Gereedschap);
    expect(dek(klep).greep).toBeUndefined();
    expect(dek(klep).straal).toBeUndefined();
  });

  it("BK4, VN3: het bovenvel heeft geen omslag boven de boog, de boog als vouwlijn en 17 sneden; de spiegel een boog r + 1, vooraf uitgesneden", () => {
    const o = duim();
    const r = berekenTemplate(o);
    const vl = uitslagenPerVlak(o, alleVlakken(o, r), r.blokken);
    const boven = vl.find((x) => x.vlak.id === "schuifdeksel.boven")!;
    expect(boven.vlak.extra?.plaat?.boog).toEqual({ rand: "rechts", midden: 63.5, straal: 10 });
    const u = boven.opties[0]!.delen[0]!.uitslag!;
    // de omslag (15) rechts in de plaat ligt in het vel links (gespiegeld langs x): de inkeping van 20 breed, 15 diep
    expect(u.contour.filter((p) => Math.abs(p.x - 15) < 1e-6)).toHaveLength(2);
    expect(u.naDrogenSnijden).toHaveLength(17);
    expect(u.gatRanden).toHaveLength(18);
    const onder = vl.find((x) => x.vlak.id === "schuifdeksel.onderzijde")!;
    expect(onder.vlak.extra?.plaat?.boog).toEqual({ rand: "rechts", midden: 61.5, straal: 11 });
    expect(onder.opties[0]!.delen[0]!.uitslag!.sneden).toHaveLength(18);
  });

  it("OP8, BK4: de handleiding: de halve maan snijden (midden van onder), het papier in de boog insnijden en naar de onderzijde vouwen", () => {
    // (met het papier van de nieuwe vlakken, zoals de app na het gereedschap: de vaste ontwerpen van de matrix)
    const o = matrix093Duim()[0]!.maak();
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const zinnen = m.stappen.flatMap((s) => s.beelden.map((b) => `${s.id} ${b.zin.sleutel}`));
    expect(zinnen).toContain("karton beeld.uitsparingSnijdenZij");
    expect(zinnen).toContain("schuifdeksel.buiten:schuifdeksel.boven beeld.boogInsnijden");
    expect(zinnen).toContain("schuifdeksel.buiten:schuifdeksel.boven beeld.boogOmvouwenPlaat");
    expect(zinnen.some((z) => z.includes("lipje"))).toBe(false);
  });

  it("G22: de klep, het dekseltje en het deurtje houden lipje · knop (DEK_GREPEN)", () => {
    expect(dekGrepen("klep")).toEqual(["lipje", "knop"]);
    expect(dekGrepen("los")).toEqual(["lipje", "knop"]);
    expect(DEK_GREPEN).toEqual(["lipje", "knop"]);
  });
});
