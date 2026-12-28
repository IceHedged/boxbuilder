// H27.33, HZ1–HZ3 (ronde 0.9.6 "omzetten en herzien", versie 0.9.7, stap C2): de Vleugelkubus (D4), de Dubbele deuren
// (D2) en de Chitsu in de lijst HERZIEN. O-097-6, O-097-10 en O-097-11 (het deel van D4). V762 en verder (27.34).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { herzien } from "../src/boxbuilder/kern/herzien";
import { bc15, bc18, bc19, bc2b } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities } from "./helpers/composities";

const maak = (id: string): Ontwerp => composities().find((c) => c.id === id)!.maak();
const stap = (m: Beeldmodel, id: string) => m.stappen.find((s) => s.id === id)!;

describe("D4, V762 (O-097-11, O-097-6; H18.3, BB15): twee stroken per schaal bij elke maat", () => {
  // de bak is op 0,5 afgerond, de schaal staat op de exacte maat: tot 0,25 speling per kant
  it("Mx van 90 tot 100 in stappen van 0,1: buiten- en binnenstrook, elk met zijn helften 10 op zijn plaat", () => {
    let speling = 0;
    for (let i = 0; i <= 100; i++) {
      const o = maak("d4@standaard");
      const mx = Math.round((90 + i / 10) * 10) / 10;
      o.parameters.Mx = { ...o.parameters.Mx!, waarde: mx };
      const r = berekenTemplate(o);
      const s = r.linnenScharnieren!;
      expect(s.map((x) => x.id), `Mx ${mx}`).toEqual(["SZL-C1.buiten", "SZL-C1.binnen", "SZR-C2.buiten", "SZR-C2.binnen"]);
      expect(s.every((x) => x.evenwijdig)).toBe(true);
      for (const x of s.filter((y) => y.zijde === "binnen")) {
        const [a, b] = x.stroken;
        const [pa, pb] = x.platen.map((id) => r.blokken.find((z) => z.id === id)!);
        const links = pa!.min[0] < 0;
        // de helft op de schaal ligt op zijn binnenkant, de helft op de bak op de kant van C
        expect(links ? a.min[0] : a.max[0]).toBeCloseTo(links ? pa!.max[0] : pa!.min[0], 9);
        expect(links ? b.max[0] : b.min[0]).toBeCloseTo(links ? pb!.min[0] : pb!.max[0], 9);
        for (const h of [a, b]) expect(h.max[1] - h.min[1]).toBeCloseTo(10, 9);
        speling = Math.max(speling, Math.abs(links ? pb!.min[0] - pa!.max[0] : pa!.min[0] - pb!.max[0]));
      }
    }
    expect(speling).toBeGreaterThan(0.05); // (de oude grens: hier viel de binnenstrook weg)
    expect(speling).toBeLessThanOrEqual(0.25 + 1e-6);
  });
  it.each(["klein", "groot"])("%s: elk vel van het snijvel staat in precies één stap (P21 en P22 ook), en de stroken liggen goed", (maat) => {
    const o = maak(`d4@${maat}`);
    const r = berekenTemplate(o);
    const { model } = maakBeeldmodel(o, r, { camera: false });
    const vellen = berekenPapier(o, r).flatMap((p) => p.keuzes.flatMap((k) => k.optie.delen.map((d) => d.label!))).sort();
    const genoemd = model.stappen.flatMap((s) => s.nodig.papier.flatMap((p) => p.codes)).filter((c) => /^P\d+$/.test(c)).sort();
    expect(genoemd).toEqual(vellen);
    expect(stap(model, "samen.schalenScharnier").nodig.papier.flatMap((p) => p.codes)).toEqual(expect.arrayContaining(["P19", "P20", "P21", "P22"]));
    expect(bc15(model, r)).toEqual([]);
    expect(model.stappen.flatMap((s) => s.beelden).map((b) => b.zin.sleutel)).not.toContain("beeld.strookLijm");
  });
});

describe("D4, V763 en V764 (O-097-10; H18.3, M5): het lint en de maat van de binnenstrook", () => {
  const o = maak("d4@standaard");
  const r = berekenTemplate(o);
  const { model } = maakBeeldmodel(o, r);
  it.each([["nl", ["1× lint 588 × 10 (sluiting)"], "onder de middenbak"], ["en", ["1× ribbon 588 × 10 (closure)"], "under the centre tray"]] as const)("%s: de laatste stap voor Klaar noemt het lint met de maat uit de stuklijst, en waar het komt", (taal, regel, waar) => {
    const tk = teksten(taal);
    const n = model.stappen.at(-2)!.nodig;
    expect((n.onderdelen ?? []).map((t) => zinTekst(tk, t))).toEqual(regel);
    expect((n.notities ?? []).map((t) => zinTekst(tk, t)).join(" ")).toContain(waar);
    expect(r.band).toEqual([{ code: "lint", lengte: 588, breedte: 10, aantal: 1 }]);
  });
  it("met pen en lus: geen lint", () => {
    const p = maak("d4@standaard");
    p.parameters.sluiting = { ...p.parameters.sluiting!, waarde: 1 };
    const m = maakBeeldmodel(p, berekenTemplate(p), { camera: false }).model;
    expect(m.stappen.flatMap((s) => (s.nodig.onderdelen ?? []).map((t) => t.sleutel))).not.toContain("hulp.lintSluiting");
  });
  it.each(["schaal.binnen", "schaal.buiten"])("zonder papier op %s staat het lint ook één keer, in de laatste stap vóór Klaar (KD-L3)", (vlak) => {
    const p = maak("d4@standaard");
    p.bekleding = p.bekleding!.map((l) => (l.vlakken === vlak ? { ...l, papier: null } : l));
    const m = maakBeeldmodel(p, berekenTemplate(p), { camera: false }).model;
    expect(m.stappen.map((s) => s.id).some((id) => id.endsWith(vlak))).toBe(false);
    expect(m.stappen.flatMap((s, i) => (s.nodig.onderdelen ?? []).filter((t) => t.sleutel === "hulp.lintSluiting").map(() => m.stappen.length - i))).toEqual([2]);
  });
  it("de binnenstrook ligt 10 op elke plaat getekend; de zin zegt 8 tot 9 en het beeld 9 (V1008)", () => {
    const b = stap(model, "samen.schalenScharnier").beelden.filter((x) => x.zin.sleutel === "beeld.strookBinnenSmal");
    expect(b).toHaveLength(2);
    for (const x of b) expect(x.maten.map((m) => [m.waarde, m.getoond])).toEqual([[10, 9], [10, 9]]); // V927 (stap G, G-10): op elke plaat die te zien is een maat
  });
  it("antwoord 3a: het vangnet van de camera: elke strook is te zien, zonder een beeld erbij", () => {
    expect(herzien(r)).toBe(true);
    const s = stap(model, "samen.schalenScharnier");
    expect(s.beelden).toHaveLength(8);
    expect(bc2b(model).filter((x) => x.startsWith(`beeld ${s.nummer}`))).toEqual([]);
  });
});

const model = (id: string, camera = true) => {
  const o = maak(id);
  const r = berekenTemplate(o);
  return { o, r, m: maakBeeldmodel(o, r, camera ? {} : { camera: false }).model };
};
const zichtFouten = (m: Beeldmodel, s: { nummer: number }) => bc2b(m).filter((x) => new RegExp(`^beeld ${s.nummer}[a-z]`).test(x));

describe("D2, V765 (BR1, BC19): een arm van het binnenvel gaat nooit 180° om de rand van de bodem", () => {
  it.each(["standaard", "klein", "groot"])("%s: elke arm van P17 staat rechtop en het vel ligt op zijn platen", (maat) => {
    const { m } = model(`d2@${maat}`, false);
    expect(bc19(m).filter((x) => x.includes("P17"))).toEqual([]);
    const s = m.stappen.find((x) => x.nodig.papier.some((p) => p.codes.includes("P17")))!;
    expect(s.beelden.map((b) => b.zin.sleutel)).not.toContain("beeld.omslagBinnen");
    const b = s.beelden.at(-1)!;
    const hoogte = (p: { punten: number[][] }) => Math.max(...p.punten.map((q) => q[1]!)) - Math.min(...p.punten.map((q) => q[1]!));
    // vier wanden rechtop (twee lange, twee korte)
    const binnen = b.papier.filter((p) => p.id.startsWith("P17:"));
    const hoogst = Math.max(...binnen.map(hoogte));
    expect(binnen.filter((p) => hoogte(p) > hoogst - 1.5).length).toBeGreaterThanOrEqual(4);
  });
});

describe("D2, V766 tot V768 en V758 (HM1, HM2a, BC2b, BC23)", () => {
  const { m } = model("d2@standaard");
  it("V766: voor de onderste middendriehoek gaat de romp om, en daarna terug", () => {
    const s = m.stappen.find((x) => x.beelden.some((b) => b.groep === "samen.middenOpRomp" || /MD1/.test(JSON.stringify(b.zin))) && x.beelden.some((b) => b.soort === "omdraaien"))!;
    expect(s.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.omdraaien", "beeld.lijmOp", "beeld.plaatsVoorDeur", "beeld.aandrukkenMeetVoor", "beeld.draaiTerug", "beeld.lijmOp", "beeld.plaatsVoorDeur", "beeld.aandrukkenMeetVoor"]);
    expect(s.beelden.map((b) => !!b.omgedraaid)).toEqual([false, true, true, true, false, false, false, false]);
    expect(zichtFouten(m, s)).toEqual([]);
    // elk stuk komt van boven op zijn plaats
    for (const b of s.beelden) if (b.soort === "plaatsen") expect(b.beweging!.richting[1]).toBeCloseTo(-1, 6);
    // (BT10) wat nog wacht, ligt op de tafel
    for (const b of s.beelden) {
      const laag = Math.min(...b.delen.map((d) => d.blok.min[1]));
      for (const d of b.delen) if (d.blok.code.startsWith("MD") && d.rol === "rest" && d.blok.min[0] > Math.max(...b.delen.filter((x) => !x.blok.code.startsWith("MD")).map((x) => x.blok.max[0]))) expect(d.blok.min[1]).toBeCloseTo(laag, 6);
    }
  });
  it("V767, V897: het losse deel dat klaar wordt gelegd, ligt op de tafel en heeft geen pijl (antwoord 13a vi)", () => {
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.losDeel")!;
    expect([b.pijlen.length, b.neerleggen]).toEqual([0, true]);
  });
  it("V768: elke buitenstrook wordt gezien van de kant waar zij op komt", () => {
    const b = m.stappen.flatMap((s) => s.beelden).filter((x) => x.zin.sleutel === "beeld.strookBuitenEvenwijdig");
    expect(b).toHaveLength(2);
    for (const x of b) {
      const naarBuiten = -x.beweging!.richting[0]!;
      expect(x.camera.includes(naarBuiten > 0 ? "rechts" : "links")).toBe(true);
    }
  });
  it("V758: 'lade passen' toont het front, in drie beelden zonder fout van BC2b", () => {
    const s = m.stappen.at(-2)!;
    expect(s.beelden).toHaveLength(3);
    expect(zichtFouten(m, s)).toEqual([]);
  });
});

describe("D2 bij andere maten: V766 en de opening onder een wand (gevonden door de lezer van KD: KD-L1, KD-L2, KD-L4, KD-L8)", () => {
  const met = (o: Ontwerp, t?: number, p: Record<string, number> = {}): Ontwerp => {
    for (const [k, w] of Object.entries(p)) o.parameters[k] = { ...o.parameters[k]!, waarde: w };
    return vulBekleding(t ? { ...o, instellingen: { ...o.instellingen, t } } : o);
  };
  const beeldmodel = (o: Ontwerp) => maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
  const midden = (m: Beeldmodel) => m.stappen.find((s) => s.id === "samen.middendriehoekOpRomp")!.beelden;
  // (karton van 2,5 en dikker, of 80 diep: er was toevallig een vrije baan voor beide driehoeken samen, en de romp ging niet om)
  it.each([[2.5, {}], [3, {}], [4, {}], [undefined, { D: 80 }]] as [number | undefined, Record<string, number>][])("t = %s, %o: de romp gaat om voor de onderste driehoek; 'Draai om' toont de stand vóór het draaien", (t, p) => {
    const b = midden(beeldmodel(met(maak("d2@standaard"), t, p)));
    expect(b.map((x) => x.zin.sleutel)).toEqual(["beeld.omdraaien", "beeld.lijmOp", "beeld.plaatsVoorDeur", "beeld.aandrukken", "beeld.draaiTerug", "beeld.lijmOp", "beeld.plaatsVoorDeur", "beeld.aandrukken"]);
    // de romp staat voor het draaien zoals na het terugdraaien (alleen MD1 zit er dan aan); in 13b ligt zij op haar kop
    const y = (x: (typeof b)[number], id: string) => {
      const laag = Math.min(...x.delen.filter((d) => !d.blok.code.startsWith("MD")).map((d) => d.blok.min[1]));
      return x.delen.find((d) => d.blok.id === id)!.blok.min[1] - laag;
    };
    const top = b[0]!.delen.map((d) => d.blok).filter((z) => z.code.startsWith("P")).sort((x, z) => z.min[1] - x.min[1])[0]!.id;
    expect(y(b[0]!, top)).toBeCloseTo(y(b[4]!, top), 6);
    expect(y(b[1]!, top)).toBeLessThan(y(b[0]!, top) - 50);
  });
  it.each([3, 4])("t = %s: de wanden staan gelijk met de onderkant van bodem P1: geen maat 'boven de vloer'", (t) => {
    const s = beeldmodel(met(maak("d2@standaard"), t)).stappen.find((x) => x.beelden.some((b) => b.zin.sleutel === "beeld.haaks"))!;
    expect(s.beelden.map((b) => b.zin.sleutel).filter((k) => /Boven$/.test(k))).toEqual([]);
    expect(s.beelden.flatMap((b) => b.maten).filter((x) => x.naam === "opening")).toEqual([]);
  });
  it("drie of vier lades in één beeld: de zin noemt de lades in het meervoud, ten hoogste 15 woorden (BC22)", () => {
    for (const o of [maak("d2@standaard"), met(maak("d2@standaard"), undefined, { n: 4, Hk: 25 })]) {
      const b = beeldmodel(o).stappen.at(-2)!.beelden;
      expect(b.map((x) => x.zin.sleutel)).toEqual(["beeld.schuifVoor", "beeld.schuifAlle", "beeld.ladesLopen"]);
      for (const x of b) for (const t of ["nl", "en"] as const) expect(zinTekst(teksten(t), x.zin).split(/\s+/).length).toBeLessThanOrEqual(15);
    }
  });
});

describe("Chitsu, V777 tot V780 (H2.1, SU2b, BB9, BC2b, BC18)", () => {
  it.each(["chitsu-A@standaard", "chitsu-B@klein", "chitsu-C@groot"])("%s: ten hoogste 35 panelen per vel, elke vouw op een vouwlijn, en de uiteinden van de band zijn te zien", (id) => {
    const { m } = model(id);
    expect(bc18(m)).toEqual([]);
    expect(bc2b(m)).toEqual([]);
    expect(bc19(m)).toEqual([]);
    const c = m.stappen.flatMap((s) => s.beelden).find((b) => b.zin.sleutel === "beeld.lusVast")!;
    const linnen = c.delen.filter((d) => d.blok.volgt === "S1" && d.blok.id.includes("binnen"));
    const einden = c.delen.filter((d) => d.blok.id.endsWith("-eind"));
    expect(einden.length).toBeGreaterThan(0);
    for (const e of einden) expect(e.blok.min[1]).toBeGreaterThanOrEqual(Math.max(...linnen.map((d) => d.blok.max[1])) - 1e-6);
  });
  it("V778: samenvoegen verandert het papier niet: dezelfde oppervlakte in 'hoeken afknippen' als de uitslag", () => {
    const { o, r, m } = model("chitsu-B@standaard", false);
    const u = berekenPapier(o, r).flatMap((p) => p.keuzes).find((k) => k.laag === "kast.buiten")!.optie.delen[0]!.uitslag!;
    const opp = (q: number[][]) => Math.abs(q.reduce((n, a, i) => n + a[0]! * q[(i + 1) % q.length]![1]! - q[(i + 1) % q.length]![0]! * a[1]!, 0)) / 2;
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.hoekenKruis" /* V957 */)!;
    const som = b.papier.reduce((n, p) => n + opp(p.punten.map((q) => [q[0], q[2]])), 0);
    expect(som).toBeCloseTo(opp(u.contour.map((q) => [q.x, q.y])), 0);
    expect(b.papier.length).toBeLessThan(35);
    // V780: de maat begint op een hoek van een plaat
    const van = b.maten[0]!.van;
    expect(b.delen.some((d) => Math.abs(d.blok.max[0] - van[0]) < 1e-6 && Math.abs(d.blok.max[2] - van[2]) < 1e-6)).toBe(true);
  });
  it("V779: het binnenvel ligt boven de binnenstroken, en de kopwanden zijn in 'Klaar' met papier bekleed", () => {
    const { m } = model("chitsu-B@standaard", false);
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.velGlad")!;
    const stroken = b.delen.filter((d) => /\.binnen:/.test(d.blok.id));
    expect(stroken.length).toBeGreaterThan(0);
    expect(Math.min(...b.papier.filter((p) => p.actie).flatMap((p) => p.punten.map((q) => q[1])))).toBeGreaterThan(Math.max(...stroken.map((d) => d.blok.max[1])));
    const klaar = m.stappen.at(-1)!.beelden.at(-1)!;
    const kop = klaar.delen.filter((d) => /^E\d-P2\.binnen:/.test(d.blok.id));
    expect(kop.length).toBeGreaterThan(0);
    for (const d of kop) expect(d.bekleed!.every((x) => x.materiaal.soort === "papier")).toBe(true);
  });
});
