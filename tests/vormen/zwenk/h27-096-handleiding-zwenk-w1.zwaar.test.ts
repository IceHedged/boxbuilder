// Het zware deel van h27-096-handleiding-zwenk.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { handleidingStappen, type HStap } from "../../../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../../helpers/eens";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, type TemplateResultaat } from "../../../src/boxbuilder/kern/templates";
import { teksten } from "../../../src/boxbuilder/pdf/handleiding";
import { tekstVan } from "../../../src/boxbuilder/teken/handleiding";
import { ZWENKDOZEN } from "../../helpers/zwenkdozen";

// RS3 (stap F): elk ontwerp en elk beeldmodel één keer; de tests lezen alleen
const gerekend = new Map<string, { o: Ontwerp; r: TemplateResultaat; stappen: HStap[] }>();
const van = (naam: string) => {
  let x = gerekend.get(naam);
  if (!x) {
    const o = ZWENKDOZEN[naam]!();
    const r = berekenTemplate(o);
    gerekend.set(naam, (x = { o, r, stappen: handleidingStappen(o, r) }));
  }
  return x;
};
const modellen = new Map<TemplateResultaat, ReturnType<typeof maakBeeldmodel>>();
const modelVan = (o: Ontwerp, r: TemplateResultaat) => {
  let x = modellen.get(r);
  if (!x) modellen.set(r, (x = maakBeeldmodel(o, r)));
  return x;
};
const V = van("het voorbeeld (leeg)");
const model = modelVan(V.o, V.r);
const tk = teksten("nl");
const zin = (t: { sleutel: string; waarden?: Record<string, string | number> }) => tekstVan(tk, t as Parameters<typeof tekstVan>[1]);
const beelden = (id: string) => model.model.stappen.find((s) => s.id === id)!.beelden;
const zinnen = (id: string) => beelden(id).map((b) => zin(b.zin));

describe("V601: eerst buiten, dan de splitpennen, dan binnen", () => {
  it("een inzet ligt in de beelden Klaar in haar vak, met de kleur van het vouwkarton (dicht en open)", () => {
    for (const [naam, voor] of [["een inzet in de doos", ""], ["een inzet in de linker zwenkbak", "zwenkLinks~"]] as const) {
      const x = van(naam);
      for (const b of modelVan(x.o, x.r).model.stappen.at(-1)!.beelden) {
        const deel = (id: string) => b.delen.find((d) => d.blok.id === voor + id)!;
        // de plaat ligt lager dan de rand van haar wanden
        expect(deel("inzet.plateau").blok.max[1], naam).toBeLessThan(deel(voor ? "C1" : "B1").blok.max[1]);
        expect(deel("inzet.plateau").bekleed?.length, naam).toBe(6);
      }
    }
  });
  it("een deurtje zit al voor de montage aan de zwenkbak; zijn papier komt erna", () => {
    const x = van("een deurtje in de rechter zwenkbak");
    const ids = x.stappen.map((s) => s.id);
    expect(ids.findIndex((i) => i.startsWith("zwenkRechts~deurtje"))).toBeLessThan(ids.indexOf("samen.bakkenOpArmen"));
    const { model: m } = modelVan(x.o, x.r);
    const beeld = m.stappen.find((s) => s.id === "zwenkRechts.gaten")!.beelden[0]!;
    expect(beeld.delen.map((d) => d.blok.id)).toContain("zwenkRechts~DE1a");
  });
});

describe("V604: de aftekentekening van de draaipunten", () => {
  it("ZN3: acht gaten in de doos, vier per bak, twee per arm; de doorsnede van de splitpen + 0,5", () => {
    const n = (id: string) => beelden(id).slice(0, -1).flatMap((b) => b.delen).filter((d) => d.blok.id.startsWith("gat.")).length;
    expect([n("bak.gaten"), n("zwenkbak.gaten"), n("arm.gaten")]).toEqual([8, 4, 2]);
    expect(zinnen("bak.gaten").at(-1)).toBe("Prik alle 8 gaten in B2 en B1 4,5 mm wijd.");
    for (const [d, gat] of [[2, "2,5"], [8, "8,5"]] as const) {
      const x = van(`splitpen ${d}`);
      const s = modelVan(x.o, x.r).model.stappen.find((y) => y.id === "arm.gaten")!;
      expect(zin(s.beelden.at(-1)!.zin)).toContain(`${gat} mm wijd`);
    }
  });
});
