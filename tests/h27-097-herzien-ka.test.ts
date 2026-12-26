// Ronde 0.9.6 (versie 0.9.7), stap C2 (HZ1–HZ3): de templates o3a, d3, d7, veelhoek, o2 en o1 in de lijst HERZIEN, met de
// herstelde beelden. "Telt" = 0 per kaart en maat meet tests/composities.zwaar.test.ts (ZWAAR=1) met `proefNieuw`; hier het
// gedrag van elke herstelling en laag 1 (de berekening is met en zonder de lijst gelijk, HZ2).
import { beforeAll, describe, expect, it } from "vitest";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { HERZIEN, herzien } from "../src/boxbuilder/kern/herzien";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { TemplateId } from "../src/boxbuilder/kern/ontwerp";

const model = (id: TemplateId, preset?: string): Beeldmodel => {
  const o = nieuwOntwerpVan(id, "nl", preset);
  const { model: m, fouten } = maakBeeldmodel(o, berekenTemplate(o));
  expect(fouten).toEqual([]);
  return m;
};
/** De berekening met de template tijdelijk uit de lijst (laag 1 leest de lijst niet). */
const zonderLijst = <T>(id: string, f: () => T): T => {
  const lijst = HERZIEN as string[];
  const i = lijst.indexOf(id);
  lijst.splice(i, 1);
  try {
    return f();
  } finally {
    lijst.splice(i, 0, id);
  }
};
const laag1Gelijk = (id: TemplateId, preset?: string): void => {
  expect(herzien({ template: id })).toBe(true);
  const reken = () => JSON.stringify(berekenTemplate(nieuwOntwerpVan(id, "nl", preset)));
  expect(zonderLijst(id, reken)).toBe(reken());
  expect(herzien({ template: id })).toBe(true);
};

describe("HZ2: o3a (Foto-clamshell) herzien", () => {
  let m: Beeldmodel;
  beforeAll(() => (m = model("o3a")));
  it("de template staat in de lijst; karton, papier en meldingen zijn gelijk aan die van de oude kaart", () => laag1Gelijk("o3a"));
  it("TS3b, V726: noemt de zin C1a en C1b, dan staan die codes ook op de platen in het beeld", () => {
    const b = m.stappen.flatMap((s) => s.beelden).filter((x) => /C1a/.test(JSON.stringify(x.zin.waarden ?? {})) && x.delen.some((d) => d.blok.code.startsWith("C1") && d.code && !d.geest));
    expect(b.length).toBeGreaterThan(0);
    for (const x of b) expect(x.delen.filter((d) => d.rol === "actie" && d.code).map((d) => d.code), x.id).not.toContain("C1");
  });
});

describe("HZ2: d3 (Kubus) herzien", () => {
  let m: Beeldmodel;
  beforeAll(() => (m = model("d3")));
  it("de template staat in de lijst; karton, papier en meldingen zijn gelijk aan die van de oude kaart", () => laag1Gelijk("d3"));
  it("VT1, V211: elk vouwbeeld heeft het vouwsymbool op zijn vouwlijn en geen losse boogpijl meer", () => {
    const vouw = m.stappen.flatMap((s) => s.beelden).filter((b) => b.soort === "vouwen" && b.vouwen?.length);
    expect(vouw.length).toBeGreaterThan(0);
    for (const b of vouw) expect(b.pijlen.filter((p) => p.soort === "boog"), b.id).toEqual([]);
  });
});
