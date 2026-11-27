// H20.8 (plan 0.6, Z2): terminologie skelet, romp, kast (N18) met migratie van oude bestanden.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import { alleVlakken, toewijzing } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";

describe("TM1: geen karkas of korpus in de teksten", () => {
  it.each(["nl", "en"])("%s.json", (taal) => {
    const tekst = readFileSync(`src/i18n/${taal}.json`, "utf8").toLowerCase();
    for (const w of ["karkas", "korpus", "carcass", "corpus"]) expect(tekst).not.toContain(w);
  });
});

describe("TM2: een bestand van 0.4/0.5 (O5, D2) opent met dezelfde kleuren", () => {
  it.each(["o5", "o5-buitenBinnen", "d2", "d2-buitenBinnen"])("%s", (naam) => {
    const tekst = readFileSync(`tests/fixtures/0.4/${naam}.boxbuilder`, "utf8");
    const oud = JSON.parse(tekst) as { bekleding?: { vlakken: string; papier: string }[] };
    const r = leesOntwerp(tekst);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const o = r.ontwerp;
    const papier = toewijzing(o, alleVlakken(o, berekenTemplate(o)));
    for (const b of oud.bekleding ?? []) {
      const nieuw = b.vlakken.replace(/^korpus\./, "romp.");
      if (nieuw in papier) expect(papier[nieuw], `${b.vlakken} → ${nieuw}`).toBe(b.papier);
    }
    expect(Object.keys(papier).some((id) => id.startsWith("korpus"))).toBe(false);
    expect(JSON.stringify(o.bekleding)).not.toContain("korpus");
  });
});
