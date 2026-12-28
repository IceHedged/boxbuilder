// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap G: het slot na de derde lezing en de tweede controle
// (docs/0.9.5/blinde-lezer.md, "Derde lezing" en "Slot van stap G", G-25 … G-34). Eerst rood (MT50). Alleen de nieuwe
// keuzes van 0.9.5 veranderen; oude ontwerpen houden hun beelden (G22).
// Zwaar: het beeldmodel van elk ontwerp > 1 s (in test:zwaar:boxbuilder).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { blokzijden } from "../src/boxbuilder/kern/bekleding/vlakken";
import type { Beeld, BeeldPapier } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { gereedschapReeksen086, matrix095Lades, matrix095Vierkant } from "./helpers/composities";

const kort = (id: string) => id.replace(/^modulair-/, "").replace(/@.*/, "");
const nieuw = [...matrix095Lades(), ...matrix095Vierkant()];
const bron = new Map<string, () => Ontwerp>([
  ...nieuw.map((c) => [kort(c.id), c.maak] as [string, () => Ontwerp]),
  ["ladekastje", () => voorbeeld("ladekastje", "nl")],
  ["reeks086-029", () => gereedschapReeksen086().find((c) => c.id === "modulair-reeks086-029@standaard")!.maak()],
]);
const cache = new Map<string, ReturnType<typeof maakBeeldmodel>["model"]>();
const model = (naam: string) => {
  if (!cache.has(naam)) {
    const o = vulBekleding(bron.get(naam)!());
    cache.set(naam, maakBeeldmodel(o, berekenTemplate(o)).model);
  }
  return cache.get(naam)!;
};
const beelden = (naam: string, stap: RegExp): Beeld[] => {
  const st = model(naam).stappen.filter((s) => stap.test(s.id));
  expect(st.length, `${naam}: ${String(stap)}`).toBeGreaterThan(0);
  return st.flatMap((s) => s.beelden);
};
const BUITEN = /^(bak\.buiten:bak\.buiten|losseBak1\.buiten)/;
const actie = (b: Beeld) => b.papier.filter((p) => p.actie);
const hoogten = (ps: BeeldPapier[]) => ps.flatMap((p) => p.punten.map((q) => q[1]));
const plat = (p: BeeldPapier) => Math.max(...hoogten([p])) - Math.min(...hoogten([p])) < 0.5;

describe("G-31 (controle A; LK1, V499): de strook staat rechtop", () => {
  it.each(["ladekastje", "lade-019", "lade-025", "lade-028", "lade-030", "lade-vierkant-2-achter", "lade-vierkant-3-rechts-frontplaat", "reeks086-029"])("%s: de bovenrand ligt boven, de onderrand onder", (naam) => {
    const bs = beelden(naam, BUITEN);
    const om = bs.filter((b) => b.zin.sleutel === "beeld.omslagBoven");
    expect(om.length).toBeGreaterThan(0);
    for (const b of om) {
      const karton = b.delen.map((d) => d.vol ?? d.blok).filter((z) => z.materiaal === "karton");
      const [laag, hoog] = [Math.min(...karton.map((z) => z.min[1])), Math.max(...karton.map((z) => z.max[1]))];
      expect(Math.min(...hoogten(actie(b))), b.id).toBeGreaterThan((laag + hoog) / 2);
    }
  }, 60000);
});

describe("G-32 (controle B; BK1): de zin noemt de opening alleen als er iets om de opening vouwt", () => {
  it.each(["lade-006", "lade-011", "lade-017", "lade-022", "lade-033"])("%s", (naam) => {
    for (const b of beelden(naam, BUITEN).filter((x) => x.zin.sleutel === "beeld.omslagOpening")) expect(actie(b).some((p) => !plat(p)), b.id).toBe(true);
  }, 60000);
});

describe("G-33 (controle C; H2, B7): de overlap gaat om de hoek op de volgende wand, niet naar binnen", () => {
  it.each(["lade-004", "lade-018", "lade-020", "lade-vierkant-2-links-magneet"])("%s: een eigen beeld van de overlap", (naam) => {
    expect(beelden(naam, BUITEN).filter((b) => b.zin.sleutel === "beeld.overlap")).toHaveLength(1);
  }, 60000);
});

describe("G-34 (controle D; V55): de spiegel van de strook boven of onder een opening ligt aan de binnenkant", () => {
  it.each([...bron.keys()].filter((n) => n !== "reeks086-029"))("%s", (naam) => {
    const r = berekenTemplate(vulBekleding(bron.get(naam)!()));
    for (const v of r.bekleding.filter((x) => x.id.startsWith("spiegel.strook."))) {
      const kant = /\.(voor|achter|links|rechts)\.(boven|onder)\.binnen$/.exec(v.id)![1]!;
      const binnen = { voor: "achter", achter: "voor", links: "rechts", rechts: "links" }[kant];
      for (const z of blokzijden(v, r.blokken)) expect(z.zijden, v.id).toEqual([binnen]);
    }
  });
});

describe("G-25 (H25.2, MH1): het deel van de strook dat beweegt, heeft een hele contour", () => {
  it.each([["ladekastje", "bak"], ["lade-004", "bak"], ["lade-001", "losseBak1"], ["lade-024", "losseBak1"], ["lade-029", "losseBak1"]])("%s, %s: alleen de eigen vouwlijn is geen contour", (naam, deel) => {
    const bs = beelden(naam, new RegExp(`^${deel}\\.buiten:`)).filter((b) => /^beeld\.(strookBegin|strookWand|bandBegin|bandOmHoek)/.test(b.zin.sleutel));
    expect(bs.length).toBeGreaterThan(1);
    for (const b of bs) {
      const groot = actie(b).sort((x, y) => Math.max(...hoogten([y])) - Math.min(...hoogten([y])) - Math.max(...hoogten([x])) + Math.min(...hoogten([x])))[0]!;
      const vouw = groot.vouw?.filter(Boolean).length ?? 0;
      expect(vouw, `${b.id} ${b.zin.sleutel}`).toBeLessThanOrEqual(/Begin$/.test(b.zin.sleutel) ? 0 : 1);
    }
  }, 60000);
});

describe("G-26 (MH1): twee keer dezelfde code op de band: niet 'de lange zijden'", () => {
  it.each(["lade-001", "lade-024"])("%s", (naam) => {
    const zinnen = beelden(naam, /^losseBak1\.buiten/).map((b) => b.zin.sleutel);
    expect(zinnen).not.toContain("beeld.omslagLang");
    expect(zinnen).toContain("beeld.bandOmHoekAnder");
  }, 60000);
});

describe("G-27 (LN1): de lade die in een losse bak schuift, is als lade te zien", () => {
  it.each(["lade-001", "lade-029"])("%s: zij steekt in 'schuif helemaal in' nog 15 of meer uit", (naam) => {
    const bs = model(naam).stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.schuifIn");
    expect(bs.length).toBeGreaterThan(0);
    for (const b of bs) {
      const lade = b.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
      const bak = b.delen.filter((d) => d.rol !== "actie" && ["MB1", "MC1", "WB1"].includes(d.blok.code)).map((d) => d.blok);
      const uit = Math.max(...[0, 2].flatMap((i) => [Math.max(...lade.map((z) => z.max[i]!)) - Math.max(...bak.map((z) => z.max[i]!)), Math.min(...bak.map((z) => z.min[i]!)) - Math.min(...lade.map((z) => z.min[i]!))]));
      expect(uit, b.id).toBeGreaterThanOrEqual(15);
    }
  }, 60000);
});

describe("G-28 en G-29 (BT13): de naam van het vel en van de mal", () => {
  it("lade-031: het vel onder de ladeplank draagt zijn P-code; de mal heet mal", () => {
    const st = model("lade-031").stappen;
    const plank = st.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.plankOpVel");
    expect(plank.length).toBeGreaterThan(0);
    for (const b of plank) expect(b.papier.filter((p) => p.rol === "omslag").map((p) => p.code), b.id).toEqual([b.zin.waarden!.code]);
    const mal = st.flatMap((s) => s.beelden).filter((b) => b.delen.some((d) => d.blok.groep === "mal"));
    expect(mal.length).toBeGreaterThan(1);
    for (const b of mal) expect(b.namen?.filter((n) => n.rol === "mal").flatMap((n) => n.blokken).sort(), b.id).toEqual(b.delen.filter((d) => d.blok.groep === "mal").map((d) => d.blok.id).sort());
  }, 60000);
});

describe("G-30 (FP3): de maat 3 van de frontplaat ligt bij de bovenhoek van de plaat", () => {
  it.each(["lade-011", "lade-017", "lade-022"])("%s", (naam) => {
    const bs = beelden(naam, /^samen\.frontplaatPassen/).filter((b) => b.maten.some((m) => m.waarde === 3));
    expect(bs.length).toBeGreaterThan(0);
    for (const b of bs) {
      const plaat = b.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
      const midden = (Math.min(...plaat.map((z) => z.min[1])) + Math.max(...plaat.map((z) => z.max[1]))) / 2;
      for (const m of b.maten) expect(m.van[1], b.id).toBeGreaterThan(midden);
    }
  }, 60000);
});

describe("G-35 (controle E; H2, LK1; V675): het bodemvel ligt 1 binnen de rand van de bak, en tot de rand van A waar een wand ontbreekt (was 1 erbinnen)", () => {
  it.each(["ladekastje", "lade-005", "lade-010", "lade-025", "lade-028", "lade-030", "lade-vierkant-2-achter", "lade-vierkant-3-rechts-frontplaat", "reeks086-029"])("%s", (naam) => {
    // 0.9.7 (stap C1; O-096-52, V675): na het beeld "op het vel" komt nu het beeld van de omslag om de rand van A in de opening
    // (`beeld.bodemOmRand`), en het vel loopt aan die kant tot de rand van A (de vouwlijn ligt op de rand; was 1 erbinnen)
    const alle = beelden(naam, /^bak\.buiten:bak\.buiten/);
    expect(alle.at(-1)!.zin.sleutel).toBe("beeld.bodemOmRand");
    const b = alle.at(-2)!;
    expect(b.zin.sleutel).toBe("beeld.opVelSkelet");
    const bak = b.delen.map((d) => d.vol ?? d.blok).filter((z) => z.materiaal === "karton" && z.groep === "bak");
    // het vel dat plat ligt met beide maten groter dan 40: het bodemvel (de omslagen zijn 15)
    const maat = (p: BeeldPapier, i: 0 | 2) => [Math.min(...p.punten.map((q) => q[i])), Math.max(...p.punten.map((q) => q[i]))] as const;
    const vel = b.papier.filter((p) => plat(p) && ([0, 2] as const).every((i) => maat(p, i)[1] - maat(p, i)[0] > 40)).at(-1)!;
    const o = vulBekleding(bron.get(naam)!());
    const weg = berekenTemplate(o).bekleding.find((v) => v.id === "bak.buiten")!.openingen!.find((x) => x.weg)!.wand;
    const A = bak.find((z) => z.id === "A")!;
    for (const [i, min, max] of [[0, "links", "rechts"], [2, "achter", "voor"]] as const) {
      expect(maat(vel, i)[0], b.id).toBeCloseTo(weg === min ? A.min[i] : Math.min(...bak.map((z) => z.min[i])) + 1, 3);
      expect(maat(vel, i)[1], b.id).toBeCloseTo(weg === max ? A.max[i] : Math.max(...bak.map((z) => z.max[i])) - 1, 3);
    }
  }, 60000);
});
