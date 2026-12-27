// Het zware deel van h25-skelet.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { bc11 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "./helpers/eens";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { matrix } from "../scripts/analyse-matrix";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";

const tk = teksten("nl");
// W1: elk model één keer (de tests lezen het model alleen)
const modellen = new Map<string, ReturnType<typeof maakBeeldmodel>["model"]>();
const model = (id: Parameters<typeof nieuwOntwerpVan>[0]) => {
  if (!modellen.has(id)) {
    const o = nieuwOntwerpVan(id, "nl");
    modellen.set(id, maakBeeldmodel(o, berekenTemplate(o)).model);
  }
  return modellen.get(id)!;
};

describe("RC1–RC3: skelet bouwen", () => {
  it.each(["d2", "bakkentoren"] as const)("%s: elke skeletstap: bodem, per code een beeld, haaks; BC11 = 0 in de skeletstappen", (id) => {
    const m = model(id);
    const skelet = m.stappen.filter((s) => s.id.endsWith(".skelet"));
    expect(skelet.length).toBeGreaterThan(0);
    const fouten = bc11({ ...m, stappen: skelet }, (t) => zinTekst(tk, t));
    expect(fouten).toEqual([]);
    for (const s of skelet) {
      expect(s.beelden[0]!.soort).toBe("plaatsen");
      // geen lege gastheer ("zet MD2 op .")
      for (const z of s.beelden.map((b) => zinTekst(tk, b.zin))) expect(z).not.toMatch(/ op \.$|tegen \.$/);
    }
  });
});

describe("S5a, SU2b, KH4b (plan 0.8.1, P6, O15): de uiteinden aan de binnenkant in beeld", () => {
  const modelVan = (id: string, camera = false) => {
    const o = matrix().find((x) => x.id === id)!.maak();
    const r = berekenTemplate(o);
    return { r, m: maakBeeldmodel(o, r, camera ? {} : { camera: false }).model };
  };
  it("KH4b: het beeld van binnen krijgt een andere camera als de camera van de groep de uiteinden niet toont", () => {
    const { m } = modelVan("bakkentoren-std", true);
    const s = m.stappen.find((x) => x.beelden.some((b) => b.zin.sleutel === "beeld.lusVast"))!;
    const b = s.beelden.find((x) => x.zin.sleutel === "beeld.lusVast")!;
    expect(b.camera).not.toBe(s.beelden[0]!.camera);
    expect(b.vanAchter).toBeUndefined();
    expect(s.beelden.filter((x) => x.zin.sleutel === "beeld.lusVast").length).toBe(1);
    // de plat liggende kast van o4: de binnenkant ligt al boven, de camera blijft
    const { m: m4 } = modelVan("o4-std", true);
    const s4 = m4.stappen.find((x) => x.beelden.some((y) => y.zin.sleutel === "beeld.lusVast"))!;
    expect(s4.beelden.find((y) => y.zin.sleutel === "beeld.lusVast")!.camera).toBe(s4.beelden[0]!.camera);
  });
});
