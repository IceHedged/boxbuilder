// Plan 0.8, W6 (H25.6.1, RC1–RC3, OM1): skelet bouwen en omdraaien. Elke skeletstap heeft beelden per code; geen
// dubbel beeld of dubbele zin (BC11); een ondersteboven onderdeel wordt rechtop gebouwd; een los deel wordt niet gelijmd.
import { bc34, bc4 } from "../src/boxbuilder/kern/instructie/controle";
import { pasOnderdelenToe } from "../src/boxbuilder/kern/vrij/vertaal";
import { describe, expect, it } from "vitest";
import { bc11 } from "../src/boxbuilder/kern/instructie/controle";
import { opsomming, reeksen } from "../src/boxbuilder/kern/instructie/recept";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { matrix } from "../scripts/analyse-matrix";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";

const tk = teksten("nl");
const model = (id: Parameters<typeof nieuwOntwerpVan>[0]) => {
  const o = nieuwOntwerpVan(id, "nl");
  return maakBeeldmodel(o, berekenTemplate(o)).model;
};
const zinnen = (m: ReturnType<typeof model>, stap: string) => m.stappen.find((s) => s.id === stap)!.beelden.map((b) => zinTekst(tk, b.zin));

describe("RC1–RC3: skelet bouwen", () => {
  it.each(["o2", "o3", "o3a", "d2", "d3", "d7", "kraagdoos", "bakkentoren"] as const)("%s: elke skeletstap: bodem, per code een beeld, haaks; BC11 = 0 in de skeletstappen", (id) => {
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
  it("o3a: de buitenbak hangt ondersteboven in het model en wordt rechtop gebouwd (A2 eerst)", () => {
    expect(zinnen(model("o3a"), "buitenbak.skelet")[0]).toBe("Leg A2 plat op de tafel.");
  });
  it("kraagdoos: de binnenbodem na de wanden, plat gelijmd; de kraag rechtop, de wanden ertegen", () => {
    const m = model("kraagdoos");
    const bak = zinnen(m, "bak.skelet");
    expect(bak.findIndex((z) => z.includes("binnenbodem"))).toBeGreaterThan(bak.findIndex((z) => z.includes("C1")));
    expect(bak.find((z) => z.includes("binnenbodem"))).toBe("Lijm binnenbodem plat op A.");
    const kraag = zinnen(m, "kraag.skelet");
    expect(kraag[0]).toBe("Zet D1 rechtop op de tafel.");
    expect(kraag[1]).toContain("tegen D1");
  });
  it("D2: de tweede plaat van de middendriehoek is een los deel (niet gelijmd)", () => {
    const z = zinnen(model("d2"), "middendriehoek.skelet");
    expect(z[1]).toContain("los deel");
    expect(z.some((x) => x.includes("haaks"))).toBe(false);
  });
});

describe("OM1: omdraaien en terug", () => {
  it("o3: elke stap die met 'Draai om' begint, eindigt met 'Draai terug'", () => {
    for (const s of model("o3").stappen.filter((x) => x.beelden[0]?.soort === "omdraaien")) expect(s.beelden.at(-1)!.zin.sleutel).toBe("beeld.draaiTerug");
  });
  // N51, N52 (plan 0.8.1): de dekselbak van o3 staat bij binnen bekleden al op K3; de kast ligt plat open (HM4), dus er
  // is niets om te draaien
  it("o3: dekselbak binnen bekleden: op de platte kast, zonder 'Draai om' en 'Draai terug'", () => {
    const s = model("o3").stappen.find((x) => x.id.startsWith("dekselbak.binnen"))!;
    expect(s.beelden.some((b) => b.soort === "omdraaien")).toBe(false);
    expect(s.beelden.every((b) => ["K1", "K2", "K3", "G"].every((id) => b.delen.some((d) => d.blok.id === id)))).toBe(true);
    expect(s.beelden.map((b) => b.letter).join("")).toBe("abcdefghij".slice(0, s.beelden.length));
  });
});

describe("TS1 (plan 0.8.1, P5, O12): een zin noemt de delen één keer", () => {
  it("reeksen: vier of meer codes op een rij worden een reeks; drie niet; een gat breekt de reeks", () => {
    expect(reeksen(["B1", "B2", "B3", "B4", "B5"])).toEqual(["B1–B5"]);
    expect(reeksen(["B1", "B2", "B3"])).toEqual(["B1", "B2", "B3"]);
    expect(reeksen(["G1", "G3", "G5", "G7"])).toEqual(["G1", "G3", "G5", "G7"]);
    expect(reeksen(["A", "HW1", "HW2", "HW3", "HW4", "KS1"])).toEqual(["A", "HW1–HW4", "KS1"]);
    expect(opsomming(["B1", "B2", "B3", "B4", "A"])).toBe("B1–B4 en A");
  });
  it("o2: 'Lijm de zijranden van C1 en C2 en zet ze tegen …' (was: C1 en C2 twee keer)", () => {
    const z = zinnen(model("o2"), "bak.skelet").find((x) => x.includes("C1 en C2"))!;
    expect(z).toMatch(/^Lijm de zijranden van C1 en C2 en zet ze tegen /);
    expect(z.split(" ").length).toBeLessThanOrEqual(15);
  });
  it("veelhoek: de acht wanden staan als reeks in de zin", () => {
    const alle = model("veelhoek").stappen.flatMap((s) => s.beelden.map((b) => zinTekst(tk, b.zin)));
    const z = alle.find((x) => x.startsWith("Lijm de zijranden van B1"))!;
    expect(z).toContain("B1–B");
    expect(z.split(" ").length).toBeLessThanOrEqual(15);
  });
});

describe("TS4, K14 (plan 0.8.1, P5, O12): geen interne naam in de kop", () => {
  it("o5 met een papier per lade: 'Lade buiten bekleden – Lade buiten 2', niet 'vlak.lade2.buiten'", () => {
    const o = matrix().find((x) => x.id === "o5-per-lade")!.maak();
    const koppen = maakBeeldmodel(o, berekenTemplate(o)).model.stappen.map((s) => zinTekst(tk, s.kop));
    expect(koppen.filter((k) => k.includes("vlak."))).toEqual([]);
    expect(koppen.some((k) => k.endsWith("– Lade buiten 2"))).toBe(true);
  });
});

describe("RC1b, BC34 (plan 0.8.1, P6, O16): geen deel wordt klaargelegd", () => {
  const modelVan = (id: string) => {
    const o = matrix().find((x) => x.id === id)!.maak();
    const r0 = berekenTemplate(o);
    const r = o.onderdelen ? { ...r0, blokken: pasOnderdelenToe(r0.blokken, o.onderdelen) } : r0;
    return maakBeeldmodel(o, r, { camera: false }).model;
  };
  it("een kleine kraag: D1, dan de korte wanden, dan D2; elk deel raakt het vorige", () => {
    const m = modelVan("kraagdoos-klein");
    const s = m.stappen.find((x) => x.id === "kraag.skelet")!;
    expect(s.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.wandOpTafel", "beeld.wandenTegen", "beeld.wandTegen", "beeld.haaks"]);
    expect(s.beelden.map((b) => (b.noemt ?? []).join())).toEqual(["D1", "E1,E2", "D2", ""]);
    expect(bc34(m)).toEqual([]);
  });
  it("een kruis van schotten: het tweede schot schuift van boven in de inkeping van het eerste", () => {
    const m = modelVan("d4-kruis");
    const s = m.stappen.find((x) => x.id === "schotten.middenbak.skelet")!;
    expect(s.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.wandOpTafel", "beeld.kruisSchuif"]);
    const b = s.beelden[1]!;
    expect(b.beweging!.richting).toEqual([0, -1, 0]);
    expect(b.delen.filter((d) => d.rol === "gastheer").map((d) => d.blok.id)).toEqual(["SK1"]);
    expect(b.lijm).toEqual([]);
    // BC4: het schot schuift door de inkeping: geen botsing in de baan
    expect(bc4(m)).toEqual([]);
    expect(bc34(m)).toEqual([]);
  });
  it("BC34: een beeld 'klaarleggen' is een fout, behalve bij de middendriehoek van D2", () => {
    const m = modelVan("d2-n1");
    expect(m.stappen.some((s) => s.beelden.some((b) => b.zin.sleutel === "beeld.losDeel"))).toBe(true);
    expect(bc34(m)).toEqual([]);
    const fout = { ...m, stappen: m.stappen.map((s) => (s.id.startsWith("middendriehoek.") ? { ...s, id: "kraag.skelet" } : s)) };
    expect(bc34(fout)).toEqual([expect.stringContaining("raakt niets en wordt klaargelegd")]);
  });
});
