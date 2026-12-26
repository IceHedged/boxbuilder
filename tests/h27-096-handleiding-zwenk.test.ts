// H27.31, ZN1–ZN4, RP5 (V601–V604; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap E): de handleiding van de basis
// zwenkniveaus: de volgorde (V601), de armen (V602), de splitpennen (V603) en de aftekentekening van de draaipunten
// (V604). Elk deel na haar montage: tests/h27-096-handleiding-zwenk-2.test.ts (RS3). De beeldproef en de PDF: tests/h27-096-handleiding-zwenk.zwaar.test.ts.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { toewijzing } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { handleidingStappen, handleidingVlakken, type HStap } from "../src/boxbuilder/kern/handleiding";
import { isProefZin } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { losseRompen } from "../src/boxbuilder/kern/modulair/romp-los";
import { berekenTemplate, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { tekstVan } from "../src/boxbuilder/teken/handleiding";
import { ZWENKDOZEN } from "./helpers/zwenkdozen";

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
  it("ZN3: de volgorde van het voorbeeld", () => {
    expect(V.stappen.map((s) => s.id)).toEqual([
      "karton", "bak~bak.skelet", "bak~bak.buiten:bak.buiten", "bak.gaten",
      "zwenkbak~bak.skelet", "zwenkbak~bak.buiten:bak.buiten", "zwenkbak.gaten",
      "arm.lagen", "arm.buiten:arm.buiten", "arm.gaten", "samen.armenOpDoos", "bak~bak.binnen:bak.binnen",
      "samen.bakkenOpArmen", "zwenkbak~bak.binnen:bak.binnen", "klaar",
    ]);
    expect(V.stappen.filter((s) => s.herhaling).map((s) => [s.id.split(":")[0], s.herhaling])).toEqual([
      ["zwenkbak~bak.skelet", 2], ["zwenkbak~bak.buiten", 2], ["zwenkbak.gaten", 2], ["arm.lagen", 8], ["arm.buiten", 8], ["arm.gaten", 8], ["zwenkbak~bak.binnen", 2],
    ]);
  });
  it("de inhoud van een zwenkbak staat niet in de beelden van de montage en heeft daarna haar papier", () => {
    const x = van("een lade in de doos en vakken in een zwenkbak");
    const { model: m } = modelVan(x.o, x.r);
    const stap = m.stappen.find((s) => s.id === "samen.bakkenOpArmen")!;
    const ids = stap.beelden[1]!.delen.map((d) => d.blok.id);
    expect(ids).not.toContain("zwenkLinks~SK1");
    expect(ids).toContain("LV1a");
    // V601: de lade is dan af: haar front heeft zijn papier
    expect(stap.beelden[1]!.delen.find((d) => d.blok.id === "LV1b" || d.blok.id === "LV1a")!.bekleed?.length ?? 0).toBeGreaterThan(0);
  });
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

describe("V602: de armen", () => {
  it("een vel per arm: 111,5 × 41 (omslag 3 × 2 + 7,5 − 0,5 = 13), acht vellen", () => {
    const delen = berekenPapier(V.o, V.r).flatMap((x) => x.keuzes).find((k) => k.laag === "arm.buiten")!.optie.delen;
    expect(delen.map((d) => [d.b, d.h])).toEqual(Array.from({ length: 8 }, () => [111.5, 41]));
  });
  it("zonder papier op de armen: geen vel, geen stap; de rest rekent", () => {
    const o = { ...V.o, bekleding: (V.o.bekleding ?? []).filter((b) => b.vlakken !== "arm.buiten") };
    const t = toewijzing(o, handleidingVlakken(o, berekenTemplate(o)));
    expect([t["arm.buiten"], t["bak.buiten"]]).toEqual([null, "p1"]);
    const ids = handleidingStappen(o, berekenTemplate(o)).map((s) => s.id);
    expect(ids).toEqual(V.stappen.map((s) => s.id).filter((id) => !id.startsWith("arm.buiten")));
  });
  it("DI1: drie lagen op elkaar, zonder winkelhaak", () => {
    expect(zinnen("arm.lagen")).toEqual(["Lijm de bovenkant van laag 1 (ZA).", "Leg laag 2 (ZA) erop, de randen gelijk.", "Lijm de bovenkant van laag 2 (ZA).", "Leg laag 3 (ZA) erop, de randen gelijk.", "Druk aan en laat onder gewicht drogen."]);
    const nodig = model.model.stappen.find((s) => s.id === "arm.lagen")!.nodig;
    expect(JSON.stringify(nodig)).not.toContain("hulp.winkelhaak");
  });
});

describe("V604: de aftekentekening van de draaipunten", () => {
  it("ZN2: de maten op de doos (12 en 40,5; 20 onder de rand), op de bak (70,1 en 98,6; 20 boven de onderkant) en op de arm (70,5)", () => {
    const maten = (id: string) => beelden(id)[0]!.maten.map((m) => m.getoond ?? m.waarde).sort((a, b) => a - b);
    expect(maten("bak.gaten")).toEqual([12, 20, 40.5]);
    expect(maten("zwenkbak.gaten")).toEqual([20, 70.1, 98.6]);
    expect(maten("arm.gaten").map((x) => Math.round(x * 10) / 10)).toEqual([7.7, 70.5]);
  });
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

describe("V603: de splitpennen", () => {
  it("ZN3: acht op de doos en acht op de bakken, onder Onderdelen (V702); geen lijm en geen droogtijd", () => {
    for (const id of ["samen.armenOpDoos", "samen.bakkenOpArmen"]) {
      const s = model.model.stappen.find((x) => x.id === id)!;
      expect(s.nodig.onderdelen!.map((h) => zin(h)), id).toEqual(["8 splitpennen 4 × 15"]);
      expect(s.nodig.hulp, id).toEqual([]);
      expect(V.stappen.find((x) => x.id === id)!.drogen, id).toBeUndefined();
    }
  });
  it("ZN1, ZN4: de laatste beelden zijn de controle (dicht precies op de rand) en de proef (open)", () => {
    const b = beelden("samen.bakkenOpArmen").slice(-2);
    expect(b.map((x) => x.zin.sleutel)).toEqual(["beeld.zwenkDicht", "beeld.zwenkOpen"]);
    for (const x of b) expect([isProefZin(x.zin.sleutel, true), x.symbolen.some((s) => s.soort === "controleer")]).toEqual([true, true]);
  });
});

describe("V605: een romp met een wand die helemaal opening is", () => {
  it.each([["een lade in de doos en vakken in een zwenkbak", "bak.buiten", 0, "rechts", 2 * 244 + 154], ["een lade in de linker zwenkbak", "zwenkLinks~bak.buiten", 1, "links", 2 * 121 + 154]] as const)("BK1, LK1: %s: een strook om drie wanden, zonder naad", (naam, laag, k, kant, wanden) => {
    const { o, r } = van(naam);
    const deel = berekenPapier(o, r).flatMap((x) => x.keuzes).find((x) => x.laag === laag)!.optie.delen[0]!.uitslag!;
    const los = losseRompen(o, r)[k]!;
    expect(r.bekleding.find((v) => v.id === laag)!.openingen).toMatchObject([{ wand: kant, weg: true }]);
    // (rand 17 aan elk eind: de kopse kant t en de omslag o)
    expect(deel.breedte).toBeCloseTo(wanden + 2 * 17, 6);
    expect(deel.flappen).toEqual([]);
    // de losse doos heeft hetzelfde vel
    expect(los.r.bekleding.find((v) => v.id === "bak.buiten")!.openingen).toEqual(r.bekleding.find((v) => v.id === laag)!.openingen);
  });
  it.each([["een lade in de doos en vakken in een zwenkbak", "bak~"], ["een lade in de linker zwenkbak", "zwenkbak~"]] as const)("H25.6: %s: de strook vouwt wand voor wand, en het papier ligt daarna tegen het karton", (naam, deel) => {
    const { o, r } = van(naam);
    const s = modelVan(o, r).model.stappen.find((x) => x.id.startsWith(`${deel}bak.buiten`))!;
    expect(s.beelden.map((b) => b.zin.sleutel).slice(0, 4)).toEqual(["beeld.velNaast", "beeld.strookBegin", "beeld.strookWand", "beeld.strookWand"]);
    const b = s.beelden.find((x) => x.zin.sleutel === "beeld.velNaast" || x.zin.sleutel === "beeld.velLijm" ? x !== s.beelden[0] : false)!;
    // het beeld met het bodemvel ernaast: de strook zit om de bak; geen punt meer dan 1,5 buiten de omhulling
    const karton = b.delen.map((d) => d.blok).filter((z) => z.materiaal === "karton");
    const [min, max] = [0, 1, 2].map((i) => [Math.min(...karton.map((z) => z.min[i]!)), Math.max(...karton.map((z) => z.max[i]!))]).reduce<[number[], number[]]>((a, [l, h]) => [[...a[0], l!], [...a[1], h!]], [[], []]);
    const strook = b.papier.filter((p) => !p.actie).flatMap((p) => p.punten);
    expect(strook.length).toBeGreaterThan(8);
    expect(strook.filter((q) => q.some((v, i) => v < min[i]! - 1.5 || v > max[i]! + 1.5))).toEqual([]);
  });
  it("BC16: een zwenkbak van 121 hoog (een wand zo groot als de bodem): het kruis begint op de bodem", () => {
    const { o, r } = van("hb 121 (de hoogste)");
    const s = modelVan(o, r).model.stappen.find((x) => x.id.startsWith("zwenkbak~bak.buiten"))!;
    expect(s.beelden.map((b) => b.zin.sleutel).slice(0, 2)).toEqual(["beeld.velLijm", "beeld.opVelSkelet"]);
    expect(s.beelden[1]!.beweging?.richting).toEqual([0, -1, 0]);
  });
});
