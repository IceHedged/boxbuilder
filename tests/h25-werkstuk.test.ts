// Plan 0.8, W2 (H25.4, WS1–WS5; AR5): de werkstukstaat en het beeldmodel. Bekleed blijft bekleed (WS5, BC9); het
// beeldmodel is JSON-baar. Met BEELDMODEL=1 schrijft deze test het beeldmodel van elke kaart naar docs/0.8/beeldmodel/.
import { describe, expect, it } from "vitest";
import { bc29, bc3, bc32, bc9 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { binnenRand, materiaalVan, maatVan, vlakOnderPaneel } from "../src/boxbuilder/kern/instructie/werkstuk";
import type { Blok3D, Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { alsJson, schrijfBeeldmodel } from "../scripts/beeldmodel";
import { fixture08, kaarten08 } from "./helpers/kaarten-08";
import { matrix } from "../scripts/analyse-matrix";

describe("WS1–WS4: werkstukstaat", () => {
  const o = nieuwOntwerpVan("o2", "nl", undefined, "o2");
  const r = berekenTemplate(o);
  const { staat, stappen, model } = maakBeeldmodel(o, r, { camera: false });
  it("WS2: na de bekleedstap is het zijvlak bekleed met zijn papier; daarvoor karton", () => {
    const st = stappen.find((s) => s.id === "kast.buiten:kast.buiten")!;
    const linnen = o.papiersoorten!.find((p) => p.soort === "linnen")!;
    const bekleed = [...staat[st.nummer]!.materiaal].filter(([k]) => k.startsWith("K1#"));
    expect(bekleed.length).toBeGreaterThan(0);
    expect(bekleed.every(([, m]) => m.rol === linnen.id && m.stap === st.nummer)).toBe(true);
    expect([...staat[st.nummer - 1]!.materiaal].filter(([k]) => k.startsWith("K1#"))).toEqual([]);
  });
  it("WS2: stroken zijn linnen na hun scharnierstap", () => {
    const st = stappen.find((s) => s.id === "kast.binnenScharnier")!;
    expect(staat[st.nummer]!.blokken.has("K1-K2.binnen:K1")).toBe(true);
    expect(materiaalVan(staat[st.nummer]!, "K1-K2.binnen:K1", 0).soort).toBe("linnen");
    expect(staat[st.nummer - 1]!.blokken.has("K1-K2.binnen:K1")).toBe(false);
  });
  it("WS4: Klaar toont al het papier en linnen", () => {
    const klaar = model.stappen.at(-1)!;
    const bekleed = klaar.beelden[0]!.delen.filter((d) => (d.bekleed?.length ?? 0) > 0).map((d) => d.blok.id);
    for (const id of ["A", "B1", "K1", "K2", "K3"]) expect(bekleed).toContain(id);
  });
  it("AR5: het beeldmodel is JSON-baar", () => {
    const terug = JSON.parse(alsJson(model));
    expect(terug.stappen.length).toBe(model.stappen.length);
    expect(terug.stappen[1].beelden[0].delen[0].blok.id).toBe(model.stappen[1]!.beelden[0]!.delen[0]!.blok.id);
  });
});

describe("WS5: bekleed blijft bekleed", () => {
  it("scharnierdoos en de bakkentoren (bak 1 binnen Sierpapier 2)", () => {
    for (const naam of ["scharnierdoos-li150", "bakkentoren-3-lagen-bak1-sier2"]) {
      const o = fixture08(naam);
      const { model, staat } = maakBeeldmodel(o, berekenTemplate(o), { camera: false });
      expect(bc9(model, { staat }), naam).toEqual([]);
    }
  });
  it("14.1: na 'bak 1 binnen' is de binnenkant van bak 1 in Sierpapier 2, ook bij Klaar", () => {
    const o = fixture08("bakkentoren-3-lagen-bak1-sier2");
    const { model, stappen } = maakBeeldmodel(o, berekenTemplate(o), { camera: false });
    const sier2 = o.papiersoorten!.find((p) => p.palet === "sier2")!.id;
    const st = stappen.find((s) => s.vlak === "bak1.binnen")!;
    const na = model.stappen.filter((s) => s.nummer > st.nummer);
    const metBak1 = na.flatMap((s) => s.beelden).filter((b) => b.delen.some((d) => d.blok.id === "L1A"));
    expect(metBak1.length).toBeGreaterThan(0);
    for (const b of metBak1) {
      const a = b.delen.find((d) => d.blok.id === "L1A")!;
      expect(a.bekleed?.some((x) => x.materiaal.soort !== "karton" && x.materiaal.rol === sier2), b.id).toBe(true);
    }
    expect(na.at(-1)!.beelden[0]!.delen.find((d) => d.blok.id === "L1A")?.bekleed?.some((x) => x.materiaal.soort !== "karton" && x.materiaal.rol === sier2)).toBe(true);
  });
});

describe("O7, WS5 (plan 0.8.1, P4): een geplakt paneel blijft aan zijn blok", () => {
  const o = nieuwOntwerpVan("o1", "nl", undefined, "o1");
  const { model, stappen } = maakBeeldmodel(o, berekenTemplate(o));
  const buiten = stappen.find((s) => s.id.startsWith("bak.buiten"))!;
  const later = model.stappen.filter((s) => s.nummer > buiten.nummer);
  it("de omslag van het buitenvel staat op de binnenwand in de beelden van 'bak binnen'", () => {
    const binnen = later.find((s) => s.id.startsWith("bak.binnen"))!;
    const eerste = binnen.beelden[0]!;
    const vast = eerste.papier.filter((p) => p.vastOp);
    expect(vast.length).toBeGreaterThanOrEqual(4);
    // elk paneel ligt op een zijvlak van zijn blok, in de stand van dit beeld
    for (const p of vast) {
      const v = vlakOnderPaneel(p.punten, eerste.delen);
      expect(v && `${v.blok.id}#${v.index}`, p.id).toBe(p.vastOp);
      expect(p.actie ?? false, p.id).toBe(false);
      expect(p.lijm ?? false, p.id).toBe(false);
    }
  });
  it("in geen beeld ontbreekt een geplakt paneel (BC32)", () => {
    const { model: m, staat } = maakBeeldmodel(o, berekenTemplate(o));
    expect(bc32(m, { staat })).toEqual([]);
  });
  it("een paneel op een blok dat doorzichtig of afgesneden is, is zelf doorzichtig (KH5)", () => {
    for (const s of later) for (const b of s.beelden) for (const p of b.papier) {
      if (!p.vastOp) continue;
      const d = b.delen.find((x) => x.blok.id === p.vastOp!.split("#")[0])!;
      if (d.geest || d.doorsnede) expect(p.geest, `${b.id} ${p.id}`).toBe(true);
    }
  });
  it("binnenRand: papier buiten het zijvlak blijft niet", () => {
    const rand: Vec3[] = [[0, 0, 0], [100, 0, 0], [100, 50, 0], [0, 50, 0]];
    const p = binnenRand([[90, 10, 0], [110, 10, 0], [110, 30, 0], [90, 30, 0]], rand, [0, 0, 1]);
    expect(Math.max(...p.map((q) => q[0]))).toBeCloseTo(100, 6);
    expect(binnenRand([[101, 10, 0], [110, 10, 0], [110, 30, 0]], rand, [0, 0, 1])).toEqual([]);
    // een driehoek (bakkentoren): de punt buiten de schuine rand valt weg
    const drie: Vec3[] = [[0, 0, 0], [100, 0, 0], [0, 100, 0]];
    const q = binnenRand([[40, 40, 0], [70, 40, 0], [70, 70, 0], [40, 70, 0]], drie, [0, 0, 1]);
    expect(q.every((x) => x[0] + x[1] <= 100 + 1e-6)).toBe(true);
    expect(q.length).toBeGreaterThanOrEqual(3);
  });
  it("maatVan: een blok dat als een nieuwe doos met verwisselde assen ligt, heeft een ander eigen stelsel", () => {
    const b = (min: Vec3, max: Vec3): Blok3D => ({ id: "SK1", code: "SK", groep: "bak", materiaal: "karton", min, max });
    expect(maatVan(b([0, 0, 0], [92, 22.5, 2]))).not.toBe(maatVan(b([0, 0, 0], [2, 22.5, 92])));
    expect(maatVan(b([0, 0, 0], [92, 22.5, 2]))).toBe(maatVan(b([10, 5, 0], [102, 27.5, 2])));
  });
});

describe("plan 0.8.1, P4: het werkstuk van een stap", () => {
  const maak = (id: string) => {
    const o = matrix().find((x) => x.id === id)!.maak();
    return maakBeeldmodel(o, berekenTemplate(o));
  };
  it("O7: een vel dat in een latere stap verder gevouwen is: de nieuwe stand vervangt de oude (D3, BC32)", () => {
    const { model, staat } = maak("d3-std");
    expect(bc32(model, { staat })).toEqual([]);
  });
  it("SC4, N52 (BC29): elke middendriehoek van D2 ligt alleen op zijn eigen vel", () => {
    const { model } = maak("d2-std");
    expect(bc29(model)).toEqual([]);
    const op = model.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.plaatOpVel" && b.beweging?.actie.some((id) => /^MD/.test(id)));
    expect(op.length).toBeGreaterThan(0);
    for (const b of op) expect(b.beweging!.actie.filter((id) => /^MD/.test(id)), b.id).toHaveLength(1);
  });
  it("CH6: de kast van een chitsu ligt bij binnen bekleden plat: geen plaat ligt in een andere (BC3)", () => {
    const { model } = maak("chitsu-B-dunne-linnen");
    expect(bc3(model).filter((x) => x.includes("overlappen"))).toEqual([]);
    const binnen = model.stappen.find((s) => s.id.startsWith("kast.binnen:"))!;
    const platen = binnen.beelden[0]!.delen.filter((d) => /^P[123]$/.test(d.blok.id)).map((d) => d.blok);
    expect(platen).toHaveLength(3);
    // plat: alle drie op de tafel, naast elkaar
    expect(Math.max(...platen.map((b) => b.max[1])) - Math.min(...platen.map((b) => b.min[1]))).toBeLessThan(5);
  });
});

describe.skipIf(!process.env.BEELDMODEL)("AR5: beeldmodel van elke kaart naar docs/0.8/beeldmodel", () => {
  it("alle kaarten", () => {
    for (const { naam, o } of kaarten08()) {
      const { model, fouten } = maakBeeldmodel(o, berekenTemplate(o));
      schrijfBeeldmodel(naam, model, fouten);
    }
  }, 300000);
});
