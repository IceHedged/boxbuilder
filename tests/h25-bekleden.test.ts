// Plan 0.8, W7 (H25.6.2, BR1–BR9, 14.1): bekleden. Papier nooit door karton (BR5, BR5a); binnen bekleden: het vel
// losjes voorgevouwen boven de opening, de panelen die nog niet zijn aangedrukt staan losjes in de bak (BR6); elk vel
// zijn eigen zinnen (BR8); geen dubbele zin (BR7, BC11).
import { describe, expect, it } from "vitest";
import { bc11, bc3 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { voorbeeldOntwerp } from "./voorbeeld";

const tk = teksten("nl");
const model = (id: Parameters<typeof nieuwOntwerpVan>[0]) => {
  const o = nieuwOntwerpVan(id, "nl");
  return maakBeeldmodel(o, berekenTemplate(o)).model;
};

describe("14.1, BR5–BR8: bekleden", () => {
  const o2 = model("o2");
  it("BR5: geen papier in karton, geen dubbele zin (o2, d2, o3)", () => {
    for (const m of [o2, model("d2"), model("o3")]) {
      expect(bc3(m)).toEqual([]);
      expect(bc11(m, (t) => zinTekst(tk, t))).toEqual([]);
    }
  });
  it("o2 st. 4 'Bak binnen bekleden': eerste beeld = vel P2; dan voorgevouwen boven de opening; dan aandrukken", () => {
    const s = o2.stappen.find((x) => x.id === "bak.binnen:bak.binnen")!;
    expect(s.beelden[0]!.papier.length).toBeGreaterThan(1);
    expect(s.beelden[0]!.zin.waarden?.code).toBe("P2");
    const b = s.beelden[1]!;
    expect(b.zin.sleutel).toBe("beeld.velBoven");
    // het hele vel boven de bak
    const top = Math.max(...b.delen.map((d) => d.blok.max[1]));
    expect(Math.min(...b.papier.filter((p) => p.actie).flatMap((p) => p.punten.map((q) => q[1])))).toBeGreaterThan(top);
    expect(s.beelden.slice(2).every((x) => x.soort === "aandrukken")).toBe(true);
    // BR6: een paneel dat nog niet is aangedrukt, staat losjes in de bak (niet plat onder de wanden door)
    const c = s.beelden[2]!;
    const onder = Math.min(...c.delen.map((d) => d.blok.min[1]));
    for (const p of c.papier) expect(Math.min(...p.punten.map((q) => q[1]))).toBeGreaterThanOrEqual(onder - 0.5);
  });
  it("BR7b: wat later wordt aangedrukt, ligt erover: de flappen van de lange wand onder de korte wand (o2 st. 4)", () => {
    const s = o2.stappen.find((x) => x.id === "bak.binnen:bak.binnen")!;
    const laatst = s.beelden.filter((b) => !b.vanAchter).at(-1)!;
    const volgorde = laatst.papier.map((p) => p.rol);
    expect(volgorde.lastIndexOf("flap")).toBeLessThan(volgorde.indexOf("korteWand"));
  });
  it("BR8: met meer vellen in een stap noemt elke zin het vel (D2 deur buiten)", () => {
    const s = model("d2").stappen.find((x) => x.id === "deur.buiten:deur.buiten")!;
    const z = s.beelden.map((b) => zinTekst(tk, b.zin));
    expect(z.filter((x) => x.includes("(vel P")).length).toBeGreaterThan(2);
  });
});

describe("H16.3, W9: de kraagdoos met de laag-ids van een oud bestand (buitenkant, binnenkant)", () => {
  it("elke bekleedstap heeft beelden uit het recept, geen reservebeeld", () => {
    const o = voorbeeldOntwerp();
    o.papiersoorten = [
      { id: "p1", naam: "Sierpapier", kleur: "#7fb3d5", vellen: [] },
      { id: "p2", naam: "Binnenpapier", kleur: "#e8dcc8", vellen: [] },
    ];
    o.bekleding = [
      { papier: "p1", vlakken: "buitenkant", methode: "automatisch" },
      { papier: "p2", vlakken: "binnenkant", methode: "automatisch" },
    ];
    const { model: m, fouten } = maakBeeldmodel(o, berekenTemplate(o));
    expect(fouten).toEqual([]);
    const bekleed = m.stappen.filter((s) => /buiten|binnen|kraag$/.test(s.id) && s.id.includes(":"));
    expect(bekleed.map((s) => s.id)).toEqual(expect.arrayContaining(["bak.buiten:bak.buiten", "bak.binnen:bak.binnenbodem", "deksel.binnen:deksel.binnen"]));
    for (const s of bekleed) {
      expect(s.beelden.length, s.id).toBeGreaterThan(1);
      for (const b of s.beelden) expect(b.zin.sleutel, s.id).not.toMatch(/^h(uitleg|kop)\./);
    }
  });
});
