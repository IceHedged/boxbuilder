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
import { hoekenVan, type Blok3D } from "../src/boxbuilder/kern/ruimte";
import { vlakkenVan } from "../src/boxbuilder/kern/zicht";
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
  it("kraagdoos: de binnenbodem is een eigen onderdeel (V849); de kraag rechtop, de wanden ertegen", () => {
    const m = model("kraagdoos");
    const bak = zinnen(m, "bak.skelet");
    // 0.9.7, stap C1 (O-097-2; V657, V690): de binnenbodem heeft een regel in de stuklijst met de code BB; de zin noemt
    // haar zoals het snijvel (TS3). (Deze test eiste "Lijm binnenbodem plat op A.": de plaat stond op geen snijvel.)
    // 0.9.7, stap D (V849; H4, H5 (6)): de plaat wordt los bekleed en komt daarna in de bak; zij staat niet meer in de stap van de
    // bak (deze test eiste "Lijm BB plat op A." daar)
    expect(bak.some((z) => z.includes("BB") || z.includes("binnenbodem"))).toBe(false);
    expect(zinnen(m, "binnenbodem.skelet")).toEqual(["Leg BB plat op de tafel."]);
    expect(zinnen(m, "samen.binnenbodemInBak")[1]).toBe("Zet de binnenbodem in de bak.");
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

describe("S5a, SU2b, KH4b (plan 0.8.1, P6, O15): de uiteinden aan de binnenkant in beeld", () => {
  const modelVan = (id: string, camera = false) => {
    const o = matrix().find((x) => x.id === id)!.maak();
    const r = berekenTemplate(o);
    return { r, m: maakBeeldmodel(o, r, camera ? {} : { camera: false }).model };
  };
  const as = (b: { min: number[]; max: number[] }) => [0, 1, 2].map((i) => b.max[i]! - b.min[i]!);
  it("de lus: twee uiteinden per lus op de binnenkant van de plaat, ten hoogste 15 lang, van de snede af", () => {
    const { r, m } = modelVan("bakkentoren-std");
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.lusVast")!;
    expect(b.vanBinnen).toBe(true);
    const einden = b.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
    expect(einden.map((e) => e.id)).toEqual(["lus1a-eind", "lus1b-eind", "lus2a-eind", "lus2b-eind"]);
    const plaat = b.delen.find((d) => d.blok.id === r.sluiting!.lusOp)!.blok;
    // (0.9.7, stap C2, V772: de Bakkentoren staat in HERZIEN en haar helften staan in dit beeld open, V591: de plaat staat
    // schuin op de tafel. De maten van de plaat, de lus en de uiteinden zijn daarom gemeten langs de assen van de plaat)
    const assen = [...new Map(vlakkenVan(plaat).map((f) => [f.normaal.map((v) => Math.abs(Math.round(v * 1e6))).join(), f.normaal])).values()];
    expect(assen).toHaveLength(3);
    const vak = (z: Blok3D) => {
      const p = assen.map((a) => hoekenVan(z).map((h) => h[0] * a[0] + h[1] * a[1] + h[2] * a[2]));
      return { min: p.map((q) => Math.min(...q)), max: p.map((q) => Math.max(...q)) };
    };
    const P = vak(plaat);
    const d = as(P).indexOf(Math.min(...as(P)));
    for (const blok of einden) {
      const e = { ...vak(blok), id: blok.id };
      const lang = Math.max(...as(e));
      expect(lang).toBeLessThanOrEqual(15 + 1e-9);
      expect(lang).toBeGreaterThan(5);
      // op een vlak van de plaat, aan de andere kant dan de lus
      const lus = vak(b.delen.find((x) => x.blok.id === e.id.slice(0, 4))!.blok);
      const buiten = (lus.min[d]! + lus.max[d]!) / 2 > (P.min[d]! + P.max[d]!) / 2;
      expect(buiten ? e.max[d] : e.min[d]).toBeCloseTo(buiten ? P.min[d]! : P.max[d]!, 6);
    }
    // de twee uiteinden van één lus wijzen van elkaar af
    const [a, c] = [vak(einden[0]!), vak(einden[1]!)];
    const langs = as(a).indexOf(Math.max(...as(a)));
    expect(a.max[langs]! <= c.min[langs]! || c.max[langs]! <= a.min[langs]!).toBe(true);
    expect(b.lijm.length).toBe(einden.length);
    expect(b.lijm.every((l) => l.blok === plaat.id && l.punten)).toBe(true);
    // de lus zelf is geen actiedeel meer
    expect(b.delen.filter((x) => x.blok.code === "lus" && !x.blok.id.endsWith("-eind")).every((x) => x.rol === "rest")).toBe(true);
  });
  it("het lusje: twee uiteinden van 15 op de binnenkant van het front, naar boven en naar beneden", () => {
    const { m } = modelVan("o5-std");
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.lusjeVast")!;
    expect(b.vanBinnen).toBe(true);
    const einden = b.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
    expect(einden.length).toBe(2);
    for (const e of einden) expect(e.max[1] - e.min[1]).toBeCloseTo(15, 6);
    expect(einden[0]!.max[1]).toBeCloseTo(einden[1]!.min[1], 6);
    expect(b.lijm.length).toBe(2);
  });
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
