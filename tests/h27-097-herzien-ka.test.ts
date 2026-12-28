// Ronde 0.9.6 (versie 0.9.7), stap C2 (HZ1–HZ3): de templates o3a, d3, d7, veelhoek, o2 en o1 in de lijst HERZIEN, met de
// herstelde beelden. "Telt" = 0 per kaart en maat meet tests/composities.zwaar.test.ts (ZWAAR=1) met `proefNieuw`; hier het
// gedrag van elke herstelling en laag 1 (de berekening is met en zonder de lijst gelijk, HZ2).
import { matrix as analyseMatrix } from "../scripts/analyse-matrix";
import { beforeAll, describe, expect, it } from "vitest";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "./helpers/eens";
import { herzien } from "../src/boxbuilder/kern/herzien";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { Vec3 } from "../src/boxbuilder/kern/ruimte";
import { PIJL, VOUW, vouwStraal, vouwSvg } from "../src/boxbuilder/teken/beeld";
import { TREKKER } from "../src/boxbuilder/kern/templates/d7-middenklep";
import { schaal } from "./helpers/composities";
import { zonderHerzien } from "./helpers/zonder-herzien";
import { vertaal, vul } from "../src/i18n";
import type { TemplateId } from "../src/boxbuilder/kern/ontwerp";

const model = (id: TemplateId, preset?: string): Beeldmodel => {
  const o = nieuwOntwerpVan(id, "nl", preset);
  const { model: m, fouten } = maakBeeldmodel(o, berekenTemplate(o));
  expect(fouten).toEqual([]);
  return m;
};
const laag1Gelijk = (id: TemplateId, preset?: string): void => {
  expect(herzien({ template: id })).toBe(true);
  const reken = () => JSON.stringify(berekenTemplate(nieuwOntwerpVan(id, "nl", preset)));
  expect(zonderHerzien(id, reken)).toBe(reken());
  expect(herzien({ template: id })).toBe(true);
};

describe("HZ2: o3a (Foto-clamshell) herzien", () => {
  let m: Beeldmodel;
  beforeAll(() => (m = model("o3a")));
  it("de template staat in de lijst; karton, papier en meldingen zijn gelijk aan die van de oude kaart", () => laag1Gelijk("o3a"));
  it("TS3b, V726: noemt de zin C1a en C1b, dan staan die codes ook op de platen in het beeld", () => {
    const b = m.stappen.flatMap((s) => s.beelden).filter((x) => /C1a/.test(JSON.stringify(x.zin.waarden ?? {})) && x.delen.some((d) => d.blok.code.startsWith("C1") && d.code && !d.geest));
    expect(b.length).toBeGreaterThan(0);
    for (const x of b) expect(x.delen.filter((d) => d.rol === "actie" && d.code).map((d) => d.code), x.id).not.toContain("C1");
  });
});

describe("HZ2: d3 (Kubus) herzien", () => {
  let m: Beeldmodel;
  beforeAll(() => (m = model("d3")));
  it("de template staat in de lijst; karton, papier en meldingen zijn gelijk aan die van de oude kaart", () => laag1Gelijk("d3"));
  it("VT1, V211: elk vouwbeeld heeft het vouwsymbool op zijn vouwlijn en geen losse boogpijl meer", () => {
    const vouw = m.stappen.flatMap((s) => s.beelden).filter((b) => b.soort === "vouwen" && b.vouwen?.length);
    expect(vouw.length).toBeGreaterThan(0);
    for (const b of vouw) expect(b.pijlen.filter((p) => p.soort === "boog"), b.id).toEqual([]);
  });
});

describe("HZ2, O-097-10: d7 (Middenklep) herzien, met een stap voor de trekker", () => {
  const o = nieuwOntwerpVan("d7", "nl");
  const r = berekenTemplate(o);
  const stappen = handleidingStappen(o, r);
  let m: Beeldmodel;
  beforeAll(() => (m = model("d7")));
  const nr = (id: string) => stappen.find((s) => s.id === id)!.nummer;
  it("de template staat in de lijst; karton, papier en meldingen zijn gelijk aan die van de oude kaart", () => laag1Gelijk("d7"));
  it("Q6: de trekker is 40 × 10: 15 onder de klep, midden op de voorrand, en 25 vrij; de stuklijst houdt haar ene regel", () => {
    expect(r.band).toEqual([{ code: "trekker", lengte: 40, breedte: 10, aantal: 1 }]);
    const [klep, onder, rand, boven] = ["MK", "trekker.MK.onder", "trekker.MK.rand", "trekker.MK.boven"].map((id) => r.blokken.find((b) => b.id === id)!);
    expect([onder!.max[2] - onder!.min[2], onder!.max[2], onder!.max[1], onder!.min[0] + onder!.max[0]]).toEqual([TREKKER.lijm, klep!.max[2], klep!.min[1], 0]);
    // het vrije eind: om de rand omhoog (dikte van de klep en het papier) en verder plat op de klep; samen 25
    const p = boven!.min[1] - klep!.max[1];
    expect(boven!.max[2] - boven!.min[2] + (klep!.max[1] + p - klep!.min[1]) + (rand!.min[2] - klep!.max[2])).toBeCloseTo(TREKKER.vrij, 6);
  });
  it("de stap komt na het buitenpapier en vóór het binnenpapier van de klep; zij noemt het lint en de twee maten", () => {
    expect(nr("klep.lipje")).toBeGreaterThan(nr("binnendoos.buiten:doos.buiten"));
    expect(nr("klep.lipje")).toBeLessThan(nr("klep.binnen:middenklep.binnen"));
    const s = m.stappen.find((x) => x.nummer === nr("klep.lipje"))!;
    expect(s.nodig.onderdelen?.map((t) => t.waarden)).toEqual([{ n: "1", maat: "40 × 10" }]);
    expect(s.beelden).toHaveLength(1);
    expect(s.beelden[0]!.zin).toMatchObject({ sleutel: "beeld.trekkerLijm", waarden: { l: "15", v: "25" } });
    expect(s.beelden[0]!.maten.map((x) => x.waarde)).toEqual([15, 25]);
    for (const x of s.beelden[0]!.maten) expect(Math.hypot(...[0, 1, 2].map((i) => x.naar[i]! - x.van[i]!))).toBeCloseTo(x.waarde, 6);
  });
  it("vanaf het binnenpapier ligt het gelijmde eind onder het papier (in de dikte van de klep)", () => {
    const eind = m.stappen.at(-1)!.beelden[0]!;
    const [klep, onder] = ["MK", "trekker.MK.onder"].map((id) => eind.delen.find((d) => d.blok.id === id)!.blok);
    expect(onder!.min[1]).toBeGreaterThan(klep!.min[1]);
    expect(onder!.max[1]).toBeLessThan(klep!.max[1]);
  });
  it("de stap Klep bouwen heeft de tekst van één plaat (geen dekselwanden); ook met de hele bovenkant als klep is er een trekkerstap", () => {
    expect(stappen.find((s) => s.id === "klep.skelet")!.uitleg.sleutel).toBe("huitleg.skelet.klepPlaat");
    const h = { ...o, parameters: { ...o.parameters, heleKlep: { ...o.parameters.heleKlep!, waarde: 1 } } };
    expect(handleidingStappen(h, berekenTemplate(h)).filter((s) => s.id === "klep.lipje")).toHaveLength(1);
  });
});

describe("HZ2: veelhoek (Veelhoekbak) herzien", () => {
  let m: Beeldmodel;
  beforeAll(() => (m = model("veelhoek")));
  it("de template staat in de lijst; karton, papier en meldingen zijn gelijk aan die van de oude kaart", () => laag1Gelijk("veelhoek"));
  it("VT1 (V750): de boog van een kleine vouw is even lang als een kwartboog; bij 90° en 180° blijft de straal 4 mm", () => {
    expect([180, 90, -90].map((hoek) => vouwStraal({ hoek }))).toEqual([VOUW.straal, VOUW.straal, VOUW.straal]);
    expect(vouwStraal({ hoek: 45 }) * 45).toBeCloseTo(VOUW.straal * 90, 9);
    expect(vouwStraal({ hoek: 1 })).toBe(3 * VOUW.straal);
  });
  it("VT1 (V750): de pijl van een vouw van 45° heeft een lijn en een punt (met straal 4 bleef alleen de punt over)", () => {
    const vouw = m.stappen.flatMap((s) => s.beelden).flatMap((b) => b.vouwen ?? []).filter((v) => Math.abs(Math.abs(v.hoek) - 45) < 1);
    expect(vouw.length).toBeGreaterThan(5);
    // recht van boven op de staande vouwlijn gezien, op ware grootte
    const svg = vouwSvg(vouw[0]!, (p) => ({ x: p[0], y: p[2] }), 1, "#e8590c", [0, 1, 0] as Vec3, []);
    const d = /<path d="([^"]+)" stroke="#ffffff"/.exec(svg)![1]!;
    const pt = [...d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((x) => [Number(x[1]), Number(x[2])] as const);
    const lang = pt.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - pt[i]![0], q[1] - pt[i]![1]), 0);
    // de lijn is wat van de kwartboog (4 × π/2 = 6,28 mm) overblijft naast de punt van 2,5 mm
    expect(lang).toBeGreaterThan(VOUW.straal * (Math.PI / 2) - PIJL.kop - 0.3);
  });
  it("H18.6 (V752): de tekst en de winkelhaak passen bij een n-hoek: geen korte wanden C, haaks op de bodem; een gewone bak houdt haar teksten", () => {
    const teksten = (x: ReturnType<typeof nieuwOntwerpVan>) => {
      const s = handleidingStappen(x, berekenTemplate(x)).find((y) => y.id === "bak.skelet")!;
      return s.uitleg.sleutel;
    };
    expect(teksten(nieuwOntwerpVan("veelhoek", "nl"))).toBe("huitleg.skelet.veelhoek");
    expect(teksten(nieuwOntwerpVan("o1", "nl"))).toBe("tstap.bakBouwen.uitleg");
    expect(m.stappen.flatMap((s) => s.beelden).filter((b) => b.soort === "controleren").map((b) => b.zin.sleutel)).toContain("beeld.haaksOpBodem");
  });
  it("V751: ook de lage, schuine wanden van het deksel (veelhoek met kraag) hebben elk hun eigen nummer in de zin (BC11)", () => {
    const o = analyseMatrix().find((x) => x.id === "veelhoek-kraag")!.maak();
    const kraag = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const b = kraag.stappen.find((s) => s.id === "deksel.buiten:deksel.buiten")!.beelden;
    expect(b.filter((x) => /^beeld\.strook(BeginWand|WandN)$/.test(x.zin.sleutel)).map((x) => x.zin.waarden!.n)).toEqual(["G2", "G3", "G4", "G5", "G6", "G7", "G8", "G1"]); // (V989: op zijn kop loopt de strook andersom rond)
    expect(b.map((x) => x.zin.sleutel)).not.toContain("beeld.omslagLang");
  });
  it("TS3b (V751): noemt de zin B1–B8, dan heeft elke wand in het beeld zijn nummer", () => {
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => Object.values(x.zin.waarden ?? {}).includes("B1–B8"))!;
    expect(b.delen.filter((d) => d.code?.startsWith("B")).map((d) => d.code).sort()).toEqual(["B1", "B2", "B3", "B4", "B5", "B6", "B7", "B8"]);
  });
});

/** De binnenkant van de lange wand achter (B1) en voor (B2). */
const w1 = (b: { max: Vec3 }) => b.max[2];
const w2 = (b: { min: Vec3 }) => b.min[2];
describe("HZ2: o2 (Scharnierdoos) herzien", () => {
  it("de template staat in de lijst; karton, papier en meldingen zijn gelijk aan die van de oude kaart", () => laag1Gelijk("o2"));
  it("BC19 (V753): in de maat groot ligt het binnenvel tegen de vier wanden, niet om de rand van de bodem", () => {
    const o = schaal(nieuwOntwerpVan("o2", "nl"), 1.3);
    const s = maakBeeldmodel(o, berekenTemplate(o)).model.stappen.find((x) => /bak\.binnen$/.test(x.id))!;
    const [A, B1, B2] = ["A", "B1", "B2"].map((id) => s.beelden.at(-1)!.delen.map((d) => d.vol ?? d.blok).find((b) => b.id === id)!);
    const papier = s.beelden.flatMap((b) => b.papier).filter((p) => p.id.startsWith("P2:") && p.doel);
    // tegen elke lange wand een paneel dat rechtop staat, van de bodem af omhoog
    for (const [w, k] of [[B1!, w1(B1!)], [B2!, w2(B2!)]] as const) {
      const op = papier.filter((p) => p.punten.every((q) => Math.abs(q[2] - k) < 0.3));
      expect(op.length, w.id).toBeGreaterThan(0);
      expect(Math.max(...op.flatMap((p) => p.punten.map((q) => q[1])))).toBeGreaterThan(A!.max[1] + 10);
    }
    // de zinnen zijn die van de maat standaard: eerst de lange wand, dan de flap, dan de korte wand
    const zinnen = (z: typeof s) => z.beelden.map((b) => [b.zin.sleutel, b.zin.sleutels?.rol ?? ""]);
    expect(zinnen(s)).toEqual(zinnen(model("o2").stappen.find((x) => /bak\.binnen$/.test(x.id))!));
  });
});

describe("HZ2, O-097-5: o1 (Vakkenbak, Pennenbak) herzien", () => {
  let m: Beeldmodel;
  beforeAll(() => (m = model("o1", "pennenbak")));
  it("de template staat in de lijst; karton, papier en meldingen zijn gelijk aan die van de oude kaart", () => {
    laag1Gelijk("o1");
    laag1Gelijk("o1", "pennenbak");
  });
  it("TS3, BC12 (V755): de zin noemt de maat van het schot tot de wand die in het beeld staat, in nl en en ten hoogste 15 woorden", () => {
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => /inzet/.test(x.zin.sleutel))!;
    expect(b.zin.sleutel).toBe("beeld.inzetFlappenWand");
    expect(b.maten.map((x) => x.waarde.toFixed(1))).toEqual(["39.6"]);
    expect(String(b.zin.waarden!.w)).toBe("39,6");
    for (const taal of ["nl", "en"] as const) expect(vul(vertaal(taal, "beeld.inzetFlappenWand"), { actie: "de schotten", gastheer: "de bak", w: "39,6" }).split(/\s+/).length).toBeLessThanOrEqual(15);
  });
  it("H11.2 (V755): een schot dat hoger is dan lang, heeft vier flappen van 8 haaks op zijn einden; geen omslag op het schot", () => {
    const zet = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.inzetFlappenWand")!;
    expect(zet.papier.filter((p) => p.rol === "flap" || p.actie)).toHaveLength(4);
    const zinnen = m.stappen.find((s) => /^schotten/.test(s.id))!.beelden.map((b) => b.zin.sleutel);
    expect(zinnen).toEqual(["beeld.velLijmSchot", "beeld.plaatOpVel", "beeld.vouwOverRand", "beeld.schotFlappenPlat"]); // (V976, V980, V985)
  });
  it("bij de Vakkenbak staan de schotten in het midden: de zin blijft zonder maat", () => {
    expect(model("o1").stappen.flatMap((s) => s.beelden).map((b) => b.zin.sleutel)).toContain("beeld.inzetFlappenLijm");
  });
});
