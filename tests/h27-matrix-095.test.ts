// H27.29, MT53, V456 (bouwplan 0.9, ronde 0.9.4 "lades", versie 0.9.5): de matrixgroep `lade-*`: ruimte in een lade,
// frontplaat, lade in een losse bak en lades boven elkaar, paarsgewijs met maat, basis, kant, dikte en materiaal. Licht:
// de reeks zelf, de nieuwe velden in de ontwerpen, de invarianten per ontwerp en KB (de botsingscontrole, KB1–KB4) in
// de stand dicht en met de lades open. De volledige proef (beeldmodel, alle beeldcontroles, de matrixhash): tests/h27-matrix.zwaar.test.ts
// (`npm run test:matrix`).
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { Lade, Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { botsingVan } from "../src/boxbuilder/kern/botsing";
import { MATRIX095_ASSEN, matrix095Lades, paarsgewijs086, paarsgewijs094, paarsgewijs095, proefLicht, telling } from "./helpers/composities";

/** Elk paar waarden van twee assen komt ten minste één keer voor (MT12). */
function ontbrekendeParen(assen: Record<string, readonly string[]>, combinaties: Record<string, string>[]): string[] {
  const namen = Object.keys(assen);
  const mist: string[] = [];
  for (let i = 0; i < namen.length; i++)
    for (let j = i + 1; j < namen.length; j++)
      for (const x of assen[namen[i]!]!) for (const y of assen[namen[j]!]!) if (!combinaties.some((c) => c[namen[i]!] === x && c[namen[j]!] === y)) mist.push(`${namen[i]}=${x} × ${namen[j]}=${y}`);
  return mist;
}

/** Alle lades van de boom (op elke diepte), met of zij in een losse bak staan en in welke cel van de doos. */
function lades(r: Ruimte, inBak = false, uit: { lade: Lade; inBak: boolean; cel: string }[] = []) {
  for (const [cel, lijst] of Object.entries(r.inhoud))
    for (const n of lijst ?? []) {
      const m = n.module as { soort?: string; ruimte?: Ruimte } | undefined;
      if (m?.soort === "lade") uit.push({ lade: m as unknown as Lade, inBak, cel });
      else if (m?.soort === "bak" && m.ruimte) lades(m.ruimte, true, uit);
    }
  return uit;
}

describe("MT53, V456 (ronde 0.9.4, versie 0.9.5): de matrixgroep lade-* paarsgewijs", () => {
  const lg = paarsgewijs095();
  // RS3, W1: elk ontwerp één keer gemaakt en berekend; de telling, de proef en MT54 delen het
  const reeks = matrix095Lades().map((c) => {
    let licht: ReturnType<typeof proefLicht> | undefined;
    return { ...c, licht: () => (licht ??= proefLicht(c)) };
  });

  it("de assen", () => {
    expect(Object.keys(MATRIX095_ASSEN)).toEqual(["maat", "basis", "plek", "kant", "ruimte", "frontplaat", "dikte", "materiaal"]);
  });

  it(`${lg.length} combinaties; elk paar waarden van twee assen komt voor`, () => {
    expect(lg).toHaveLength(33);
    expect(ontbrekendeParen(MATRIX095_ASSEN, lg)).toEqual([]);
  });

  it("de oudere reeksen zijn niet veranderd (de vaste seed van MT12 en 0.9.4)", () => {
    expect(createHash("md5").update(JSON.stringify(paarsgewijs086())).digest("hex")).toBe("ab31533e1c9af024c88c1a154ff318b0");
    expect(paarsgewijs094()).toHaveLength(35);
  });

  it("33 ontwerpen met een eigen id (modulair-lade-NNN)", () => {
    expect(reeks).toHaveLength(33);
    expect(new Set(reeks.map((c) => c.id)).size).toBe(33);
    for (const c of reeks) expect(c.kaart).toMatch(/^modulair-lade-\d{3}$/);
  });

  for (const c of reeks) {
    it(`${c.id}: rekent zonder fout, houdt de invarianten en KB open en dicht`, () => {
      const { r, fouten } = c.licht();
      expect(Object.entries(telling(fouten)).filter(([, n]) => n > 0)).toEqual([]);
      const open = Object.fromEntries((r!.lades ?? []).map((l) => [l.id, 1]));
      for (const b of [botsingVan(r!), botsingVan(r!, open)]) {
        if (!b) continue;
        expect(b.samen).toEqual({});
        expect(b.meldingen).toEqual([]);
      }
    });
  }

  it("elke nieuwe functie staat in ten minste twee ontwerpen (het gereedschap nam haar aan)", () => {
    const tel = { ladeInBak: 0, lk2: 0, lk3: 0, bakje: 0, niveau: 0, vakken: 0, lusje: 0, knop: 0, dikte15: 0, dikte4: 0, eigenDikte: 0, ladeplank: 0, frontplaatOpLk: 0, ruimteInBak: 0, looprichting: 0 };
    for (const c of reeks) {
      const { o, r } = c.licht();
      const alle = lades(o!.modulair!.ruimte);
      for (const { lade, inBak } of alle) {
        if (inBak) tel.ladeInBak++;
        if (inBak && lade.ruimte) tel.ruimteInBak++;
        if (lade.ruimte) {
          const rm = Object.values(lade.ruimte.inhoud);
          if (rm.length > 1) tel.vakken++;
          else if ((rm[0]?.length ?? 0) > 1) tel.niveau++;
          else tel.bakje++;
        }
        if (lade.frontplaat) {
          if (lade.frontplaat.dikte === 1.5) tel.dikte15++;
          else if (lade.frontplaat.dikte === 4) tel.dikte4++;
          else if (lade.greep === "knop") tel.knop++;
          else tel.lusje++;
        }
      }
      if (alle.some((x) => x.lade.dikte !== undefined) || JSON.stringify(o!.modulair!.ruimte).includes('"soort":"bak","dikte"')) tel.eigenDikte++;
      // LK1: 2 of 3 lades aan dezelfde kant in het ene vak, met een ladeplank (LG) ertussen
      const inVak = alle.filter((x) => !x.inBak && x.cel === "0.0");
      if (r!.karton.some((k) => k.code.startsWith("LG"))) {
        tel.ladeplank++;
        if (inVak.length === 2) tel.lk2++;
        if (inVak.length === 3) tel.lk3++;
        if (inVak.some((x) => x.lade.frontplaat)) tel.frontplaatOpLk++;
      }
      if (o!.looprichting) tel.looprichting++;
    }
    for (const [k, n] of Object.entries(tel)) expect(n, k).toBeGreaterThanOrEqual(2);
  });
});
