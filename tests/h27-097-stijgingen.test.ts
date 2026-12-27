// Ronde 0.9.7, stap C2, ronde 2, het samenvoegen: de stijgingen van een controle die na T9a, T9b en REST nog open stonden, en
// O-095-12 (de legplank van O5 en D2). Elke test rekent het beeldmodel na. De modellen worden buiten de tests gemaakt (W1).
import { describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { bc19, bc2, bc2b, bc3 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { composities, matrix092Materiaal, schaal } from "./helpers/composities";

type Uit = { o: Ontwerp; r: TemplateResultaat; m: Beeldmodel };
const lijst = [...composities(), ...matrix092Materiaal()];
const maak = (id: string, w: { x?: number; t?: number } = {}): Uit => {
  let n = structuredClone(lijst.find((c) => c.id === id)!.maak());
  if (w.x) n = schaal(n, w.x);
  if (w.t) n = { ...n, instellingen: { ...n.instellingen, t: w.t } };
  const o = w.t ? vulBekleding(n) : n;
  const r = berekenTemplate(o);
  return { o, r, m: maakBeeldmodel(o, r).model };
};
const beelden = (u: Uit): Beeld[] => u.m.stappen.flatMap((s) => s.beelden);
const met = (u: Uit, sleutel: string) => beelden(u).filter((b) => b.zin.sleutel === sleutel);

const O2 = maak("o2@standaard", { x: 1.17 });
const M36 = maak("modulair-mat-036@klein", { t: 4 });

describe("BR5, V817: papier op een laag afgesneden wand blijft buiten het karton", () => {
  it("O2 × 1,17: het driehoekje dat van een hoekflap overblijft, steekt niet in de wand ernaast", () => {
    // (gemeten vóór het herstel: BC3 2 en BC19 1, in 'bak binnen'; op 7f9ff2fd BC3 1)
    expect(bc3(O2.m)).toEqual([]);
    expect(bc19(O2.m)).toEqual([]);
  });
});

describe("SC6 c, BC2b, V820 en V821: een steun of schot bekleden", () => {
  it("de plaat blijft bij 'Vouw het vel over de bovenrand' op het vel liggen: de omslag komt erboven", () => {
    const b = met(M36, "beeld.vouwOverRand");
    expect(b.length).toBeGreaterThan(0);
    for (const x of b.filter((y) => y.delen.some((d) => d.rol !== "rest" && d.blok.max[1] - d.blok.min[1] < 5))) {
      const top = Math.max(...x.delen.filter((d) => !d.geest && d.blok.materiaal === "karton").map((d) => d.blok.max[1]));
      const vlak = x.papier.filter((p) => p.actie && !p.geest && Math.max(...p.punten.map((q) => q[1])) - Math.min(...p.punten.map((q) => q[1])) < 0.5);
      expect(Math.max(...vlak.flatMap((p) => p.punten.map((q) => q[1])))).toBeGreaterThan(top - 0.5);
    }
  });
  it("mat-036@klein bij 4 mm, stap 7: in elk beeld is 55 % of meer te zien, zonder een extra beeld van achteren", () => {
    // (gemeten vóór het herstel: 7c 0 %, 7g 13 % en 7k 14 %; op 7f9ff2fd ook, met een extra beeld van achteren)
    const stap = M36.m.stappen.find((s) => s.nummer === 7)!;
    expect(bc2b(M36.m, 0.55).filter((f) => /^beeld 7[a-z]/.test(f))).toEqual([]);
    expect(stap.beelden.some((b) => b.vanAchter)).toBe(false);
  });
  it("de klep naast haar scharniersteun dekt de flappen niet af (BC2; was 56 % in 10d)", () => {
    expect(bc2(M36.m)).toEqual([]);
  });
});

describe("de nieuwe zinnen", () => {
  it("staan in nl en en, met dezelfde velden", () => {
    for (const s of ["beeld.legplankOpMal", "beeld.legplankAan", "beeld.legplankenOpMal", "beeld.legplankenAan", "beeld.inzetFlappenVoor"] as const) {
      const v = (x: string) => [...x.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      expect(v(en[s])).toEqual(v(nl[s]));
    }
  });
});
