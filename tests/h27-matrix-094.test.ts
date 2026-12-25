// H27.27, MT53 (bouwplan 0.9, ronde 0.9.3, versie 0.9.4): vrij gat, venster met een vorm, acrylspiegel, plateau en de
// maat van het voorwerp in de matrix, paarsgewijs. Licht: de reeks zelf, de nieuwe velden in de ontwerpen en de
// invarianten per ontwerp. De volledige proef (beeldmodel, alle beeldcontroles, de matrixhash):
// tests/h27-matrix.zwaar.test.ts (`npm run test:matrix`).
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { Niveau, Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { KAARTEN } from "../src/boxbuilder/kern/templates";
import { MATRIX094_ASSEN, matrix094VrijeVorm, paarsgewijs086, paarsgewijs093, paarsgewijs094, proefLicht, telling } from "./helpers/composities";

/** Elk paar waarden van twee assen komt ten minste één keer voor (MT12). */
function ontbrekendeParen(assen: Record<string, readonly string[]>, combinaties: Record<string, string>[]): string[] {
  const namen = Object.keys(assen);
  const mist: string[] = [];
  for (let i = 0; i < namen.length; i++)
    for (let j = i + 1; j < namen.length; j++)
      for (const x of assen[namen[i]!]!) for (const y of assen[namen[j]!]!) if (!combinaties.some((c) => c[namen[i]!] === x && c[namen[j]!] === y)) mist.push(`${namen[i]}=${x} × ${namen[j]}=${y}`);
  return mist;
}

/** Alle niveaus en ruimten van de boom (op elke diepte). */
function boom(r: Ruimte, uit: { niveaus: Niveau[]; ruimten: Ruimte[] } = { niveaus: [], ruimten: [] }) {
  uit.ruimten.push(r);
  for (const lijst of Object.values(r.inhoud)) for (const n of lijst ?? []) {
    uit.niveaus.push(n);
    const b = n.module as { ruimte?: Ruimte } | undefined;
    if (b?.ruimte) boom(b.ruimte, uit);
  }
  return uit;
}

describe("MT53 (ronde 0.9.3, versie 0.9.4): vrije vorm paarsgewijs", () => {
  const vv = paarsgewijs094();
  // RS3, W1: elk ontwerp één keer gemaakt (het gereedschap); de telling hieronder en de proef per ontwerp delen het
  const reeks = matrix094VrijeVorm().map((c) => {
    let o: ReturnType<typeof c.maak> | undefined;
    return { ...c, maak: () => structuredClone((o ??= c.maak())) };
  });

  it("de assen", () => {
    expect(Object.keys(MATRIX094_ASSEN)).toEqual(["maat", "basis", "gat", "dek", "basisAcryl", "plateau", "voorwerp"]);
  });

  it("35 combinaties; elk paar waarden van twee assen komt voor", () => {
    expect(vv).toHaveLength(35);
    expect(ontbrekendeParen(MATRIX094_ASSEN, vv)).toEqual([]);
  });

  it("de oudere reeksen zijn niet veranderd (de vaste seed van MT12 en 0.9.3)", () => {
    expect(createHash("md5").update(JSON.stringify(paarsgewijs086())).digest("hex")).toBe("ab31533e1c9af024c88c1a154ff318b0");
    expect(paarsgewijs093()).toHaveLength(38);
  });

  it("35 ontwerpen met een eigen id (modulair-vv-NNN)", () => {
    expect(reeks).toHaveLength(35);
    expect(new Set(reeks.map((c) => c.id)).size).toBe(35);
    for (const c of reeks) expect(c.kaart).toMatch(/^modulair-vv-\d{3}$/);
  });

  for (const c of reeks) {
    it(`${c.id}: rekent zonder fout en houdt de invarianten`, () => {
      const t = telling(proefLicht(c).fouten);
      expect(Object.entries(t).filter(([, n]) => n > 0)).toEqual([]);
    });
  }

  it("elke nieuwe functie staat in ten minste twee ontwerpen (het gereedschap nam haar aan)", () => {
    const tel = { gatCirkel: 0, gatOvaal: 0, gatAfgerond: 0, gatSchot: 0, vensterOvaal: 0, vensterCirkel: 0, acrylKlep: 0, acrylBasis: 0, bed2: 0, bed3: 0, door1: 0, door3: 0, voorwerpMaat: 0 };
    for (const c of reeks) {
      const m = c.maak().modulair!;
      if (m.acrylspiegel) tel.acrylBasis++;
      const { niveaus } = boom(m.ruimte);
      for (const n of niveaus) {
        for (const g of n.gaten ?? []) {
          if (g.schot) tel.gatSchot++;
          else if (g.vorm.vorm === "cirkel") tel.gatCirkel++;
          else if (g.vorm.vorm === "ovaal") tel.gatOvaal++;
          else if (g.vorm.vorm === "afgerond") tel.gatAfgerond++;
        }
        if (n.dek?.venster?.vorm === "ovaal") tel.vensterOvaal++;
        if (n.dek?.venster?.vorm === "cirkel") tel.vensterCirkel++;
        if (n.dek?.acrylspiegel) tel.acrylKlep++;
        const p = n.module as { soort?: string; type?: string; lagen?: number } | undefined;
        if (p?.soort === "plateau") tel[`${p.type}${p.lagen}` as "bed2"]++;
      }
      if (JSON.stringify(m.ruimte).includes('"voorwerpMaat":true')) tel.voorwerpMaat++;
    }
    for (const [k, n] of Object.entries(tel)) expect(n, k).toBeGreaterThanOrEqual(2);
  });
});

describe("MT55 (V423): de kaart Doos met grijpgat, bed en acrylspiegel", () => {
  const o = voorbeeld("vrijeVorm", "nl");
  it("een rond gat in een schot, een plateau met een bed van twee lagen en een acrylspiegel in het deksel", () => {
    const m = o.modulair!;
    expect(m.deksel).toBe(true);
    expect(m.acrylspiegel).toEqual({});
    expect(m.ruimte.inhoud["0.0"]?.[0]?.gaten).toEqual([{ kant: "rechts", schot: true, vorm: { vorm: "cirkel", x: 64.8, y: 29.9, l: 20, b: 20 } }]);
    expect(m.ruimte.inhoud["0.2"]?.[0]?.module).toMatchObject({ soort: "plateau", type: "bed", lagen: 2, uitsnede: { vorm: "rechthoek", voorwerp: { vorm: "rechthoek", l: 36, b: 24, h: 15 } } });
    expect(KAARTEN.some((k) => k.preset === "vrijeVorm" && k.naam === "preset.vrijeVorm")).toBe(true);
  });
  it("rekent zonder fout en houdt de invarianten", () => {
    const c = { id: "modulair-vrijeVorm@standaard", kaart: "modulair-vrijeVorm", variant: "standaard" as const, maak: () => o };
    expect(Object.entries(telling(proefLicht(c).fouten)).filter(([, n]) => n > 0)).toEqual([]);
  });
});
