// H27.31, ZN1–ZN4, RP5 (V601; versie 0.9.6): vervolg van tests/h27-096-handleiding-zwenk.test.ts (stap F, RS3: in tweeën,
// elk bestand onder 5 s).
import { describe, expect, it } from "vitest";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { losseRompen } from "../src/boxbuilder/kern/modulair/romp-los";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { ZWENKDOZEN } from "./helpers/zwenkdozen";

const van = (naam: string) => {
  const o = ZWENKDOZEN[naam]!();
  const r = berekenTemplate(o);
  return { o, r, stappen: handleidingStappen(o, r) };
};

describe("V601: eerst buiten, dan de splitpennen, dan binnen (elke zwenkdoos)", () => {
  it.each(Object.keys(ZWENKDOZEN))("%s: elk binnenvel en elke inhoud van een romp na haar montage, elk deel in een stap", (naam) => {
    const { o, r, stappen } = van(naam);
    const plek = (id: string) => stappen.findIndex((s) => s.id === id);
    stappen.forEach((s, i) => {
      const x = /^(bak|zwenkbak|zwenkRechts)~(.+)/.exec(s.id);
      if (!x || !/binnen|lade|inzet|schotten|steunen|dek\./.test(x[2]!)) return;
      expect(i, s.id).toBeGreaterThan(plek(x[1] === "bak" ? "samen.armenOpDoos" : "samen.bakkenOpArmen"));
    });
    expect(losseRompen(o, r).length).toBeGreaterThan(0);
    // elke kartoncode van de stuklijst staat onder "Nodig" van een bouwstap
    const { model: m } = maakBeeldmodel(o, r, { geheel: true });
    const nodig = new Set(m.stappen.filter((s) => s.id !== "karton").flatMap((s) => s.nodig.karton.map((d) => d.code)));
    expect(r.karton.map((d) => d.code).filter((c) => !nodig.has(c))).toEqual([]);
  });
});
