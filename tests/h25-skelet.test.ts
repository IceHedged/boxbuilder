// Plan 0.8, W6 (H25.6.1, RC1–RC3, OM1): skelet bouwen en omdraaien. Elke skeletstap heeft beelden per code; geen
// dubbel beeld of dubbele zin (BC11); een ondersteboven onderdeel wordt rechtop gebouwd; een los deel wordt niet gelijmd.
import { describe, expect, it } from "vitest";
import { bc11 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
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
