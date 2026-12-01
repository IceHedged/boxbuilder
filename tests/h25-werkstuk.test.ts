// Plan 0.8, W2 (H25.4, WS1–WS5; AR5): de werkstukstaat en het beeldmodel. Bekleed blijft bekleed (WS5, BC9); het
// beeldmodel is JSON-baar. Met BEELDMODEL=1 schrijft deze test het beeldmodel van elke kaart naar docs/0.8/beeldmodel/.
import { describe, expect, it } from "vitest";
import { bc9 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { materiaalVan } from "../src/boxbuilder/kern/instructie/werkstuk";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { alsJson, schrijfBeeldmodel } from "../scripts/beeldmodel";
import { fixture08, kaarten08 } from "./helpers/kaarten-08";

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

describe.skipIf(!process.env.BEELDMODEL)("AR5: beeldmodel van elke kaart naar docs/0.8/beeldmodel", () => {
  it("alle kaarten", () => {
    for (const { naam, o } of kaarten08()) {
      const { model, fouten } = maakBeeldmodel(o, berekenTemplate(o));
      schrijfBeeldmodel(naam, model, fouten);
    }
  }, 300000);
});
