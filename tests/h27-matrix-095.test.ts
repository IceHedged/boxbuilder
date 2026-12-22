// H27.29, MT53, V456 (bouwplan 0.9, ronde 0.9.4 "lades", versie 0.9.5): de matrixgroep `lade-*`: ruimte in een lade,
// frontplaat, lade in een losse bak en lades boven elkaar, paarsgewijs met maat, basis, kant, dikte en materiaal. Licht:
// de reeks zelf, de nieuwe velden in de ontwerpen, de invarianten per ontwerp en KB (de botsingscontrole, KB1–KB4) in
// de stand dicht en met de lades open. De volledige proef (beeldmodel, alle beeldcontroles, de matrixhash): tests/h27-matrix.zwaar.test.ts
// (`npm run test:matrix`).
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { Lade, Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { botsingVan } from "../src/boxbuilder/kern/botsing";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { MATRIX095_ASSEN, matrix095Lades, matrix095Vierkant, onmogelijkeParen095, paarsgewijs086, paarsgewijs094, paarsgewijs095, proefLicht, telling, verbodenLade095, type Combinatie095 } from "./helpers/composities";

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

/**
 * Herstel na de controle van stap F (MT53): de combinatie die het ontwerp écht heeft, gelezen uit het ontwerp en de
 * berekening (niet uit de gevraagde lijst). Zo telt een stap die het gereedschap weigerde niet mee.
 */
function echteCombinatie(maat: string, basis: string, o: Ontwerp, r: TemplateResultaat): Record<keyof Combinatie095, string> {
  const alle = lades(o.modulair!.ruimte);
  const inVak = alle.filter((x) => !x.inBak);
  const lg = r.karton.some((k) => k.code.startsWith("LG"));
  const plek = alle.length === 0 ? "geen" : alle.some((x) => x.inBak) ? "bak" : lg ? `lk-${inVak.length}` : inVak.length === 2 && inVak[0]!.cel !== inVak[1]!.cel ? "naast" : inVak.length === 1 ? "vak" : `?${inVak.length}`;
  const kanten = new Set(alle.map((x) => x.lade.kant));
  const kant = kanten.size === 1 ? [...kanten][0]! : kanten.size === 0 ? "geen" : "?";
  const l0 = alle[0]?.lade;
  let ruimte = "geen";
  if (l0?.ruimte) {
    const rm = Object.values(l0.ruimte.inhoud);
    ruimte = rm.length > 1 ? "vakken" : (rm[0]?.length ?? 0) > 1 ? "niveau" : "bakje";
  }
  const fp = (l: Lade) => (!l.frontplaat ? "geen" : l.frontplaat.dikte === 1.5 ? "dikte-1.5" : l.frontplaat.dikte === 4 ? "dikte-4" : l.greep === "knop" ? "knop" : "lusje");
  const fps = new Set(alle.map((x) => fp(x.lade)));
  const frontplaat = fps.size === 1 ? [...fps][0]! : "?";
  // 27.23: de eigen dikte van de lade, of van de losse bak met de lade
  const bakDikte = (rm: Ruimte): boolean =>
    Object.values(rm.inhoud).some((l) => (l ?? []).some((n) => {
      const m = n.module as { soort?: string; dikte?: number; ruimte?: Ruimte } | undefined;
      return m?.soort === "bak" && !!m.ruimte && ((m.dikte !== undefined && lades(m.ruimte).length > 0) || bakDikte(m.ruimte));
    }));
  const dikte = alle.some((x) => x.lade.dikte !== undefined) || bakDikte(o.modulair!.ruimte) ? "module-1.5" : "standaard";
  const lr = Object.values(o.looprichting ?? {});
  const materiaal = lr.length === 0 ? "geen" : lr.every((w) => w === "x") ? "karton-x" : lr.every((w) => w === "vrij") ? "papier-vrij" : "?";
  return { maat, basis, plek, kant, ruimte, frontplaat, dikte, materiaal };
}

describe("MT53, V456 (ronde 0.9.4, versie 0.9.5): de matrixgroep lade-* paarsgewijs", () => {
  const lg = paarsgewijs095();
  // RS3, W1: elk ontwerp één keer gemaakt en berekend; de telling, de proef en MT54 delen het
  const reeks = matrix095Lades().map((c) => {
    let licht: ReturnType<typeof proefLicht> | undefined;
    return { ...c, licht: () => (licht ??= proefLicht(c)), geweigerd: () => c.maakMet().geweigerd };
  });

  it("de assen", () => {
    expect(Object.keys(MATRIX095_ASSEN)).toEqual(["maat", "basis", "plek", "kant", "ruimte", "frontplaat", "dikte", "materiaal"]);
    // FP2 (herstel na de controle van stap F): twee lades naast elkaar in dezelfde wand, elk in een eigen vak
    expect(MATRIX095_ASSEN.plek).toEqual(["vak", "bak", "lk-2", "lk-3", "naast"]);
  });

  it(`${lg.length} combinaties; elk mogelijk paar waarden van twee assen komt voor, en geen combinatie die een regel verbiedt`, () => {
    expect(lg.filter((c) => verbodenLade095(c))).toEqual([]);
    expect(ontbrekendeParen(MATRIX095_ASSEN, lg).filter((p) => !onmogelijkeParen095().includes(p))).toEqual([]);
  });

  // Herstel na de controle van stap F: een paar dat geen geldige combinatie heeft, met de regel die het verbiedt
  it("de onmogelijke paren (FP1, LC1 b, MG19, MR28)", () => {
    expect(onmogelijkeParen095()).toEqual([
      "basis=bak-deksel × plek=lk-3", // MR28 (ladeDeksel): de bovenste van drie lades reikt tot de rand, onder het deksel
      "basis=scharnier × kant=achter", // LC1 b (ladeKast): aan de scharnierzijde
      "basis=magneet × kant=achter", // MG19 (ladeMagneetRug): aan de rug van de Magneetdoos
      "plek=bak × frontplaat=lusje", // FP1 (frontplaatBak): geen frontplaat op een lade in een losse bak
      "plek=bak × frontplaat=knop",
      "plek=bak × frontplaat=dikte-1.5",
      "plek=bak × frontplaat=dikte-4",
    ]);
  });

  it("de oudere reeksen zijn niet veranderd (de vaste seed van MT12 en 0.9.4)", () => {
    expect(createHash("md5").update(JSON.stringify(paarsgewijs086())).digest("hex")).toBe("ab31533e1c9af024c88c1a154ff318b0");
    expect(paarsgewijs094()).toHaveLength(35);
  });

  it(`${reeks.length} ontwerpen met een eigen id (modulair-lade-NNN)`, () => {
    expect(new Set(reeks.map((c) => c.id)).size).toBe(reeks.length);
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

  // Herstel na de controle van stap F: het gereedschap weigert geen stap, dus elk ontwerp heeft de gevraagde combinatie
  // echt (gelezen uit het ontwerp), en elk mogelijk paar komt in de echte ontwerpen voor
  it("het gereedschap weigert geen stap van de reeks", () => {
    expect(reeks.filter((c) => c.geweigerd().length).map((c) => `${c.id}: ${c.geweigerd().join(", ")}`)).toEqual([]);
  });

  it("elk ontwerp heeft de gevraagde combinatie echt; elk mogelijk paar komt in de echte ontwerpen voor", () => {
    const echt = reeks.map((c) => {
      const { o, r } = c.licht();
      return echteCombinatie(c.combinatie.maat, c.combinatie.basis, o!, r!);
    });
    expect(reeks.map((c, i) => ({ id: c.id, ...echt[i] }))).toEqual(reeks.map((c) => ({ id: c.id, ...c.combinatie })));
    expect(ontbrekendeParen(MATRIX095_ASSEN, echt).filter((p) => !onmogelijkeParen095().includes(p))).toEqual([]);
  });

  // FP2: twee lades naast elkaar in dezelfde wand, elk met een frontplaat: ten minste 2 ertussen (de helft wijken)
  it("FP2: twee frontplaten naast elkaar in dezelfde wand liggen ten minste 2 uit elkaar", () => {
    const naast = reeks.filter((c) => c.combinatie.plek === "naast" && c.combinatie.frontplaat !== "geen");
    expect(naast.length).toBeGreaterThanOrEqual(2);
    for (const c of naast) {
      const { r } = c.licht();
      const lf = r!.blokken.filter((k) => k.materiaal === "karton" && /^LF\d/.test(k.code ?? ""));
      expect(lf, c.id).toHaveLength(2);
      const zij = c.combinatie.kant === "links" || c.combinatie.kant === "rechts" ? 2 : 0;
      const [a, b] = [...lf].sort((x, y) => x.min[zij]! - y.min[zij]!);
      expect(b!.min[zij]! - a!.max[zij]!, c.id).toBeGreaterThanOrEqual(2 - 1e-9);
    }
  });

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

// V490 (O-095-5, stap G): een LK-groep met een vierkante bodem (het binnenvel lag een kwart gedraaid); de volledige proef:
// tests/h27-095-herstel-g.zwaar.test.ts en de matrix
describe("MT53, V490: een LK-groep met een vierkante bodem (matrix095Vierkant)", () => {
  const reeks = matrix095Vierkant();

  it("eigen ids naast de reeks modulair-lade-NNN; elke kant, 2 en 3 lades, elke basis", () => {
    const ids = reeks.map((c) => c.id);
    expect(new Set([...ids, ...matrix095Lades().map((c) => c.id)]).size).toBe(ids.length + 35);
    for (const id of ids) expect(id).toMatch(/^modulair-lade-vierkant-[23]-/);
    for (const kant of ["voor", "achter", "links", "rechts"]) expect(ids.some((id) => id.includes(`-${kant}`)), kant).toBe(true);
  });

  for (const c of reeks) {
    it(`${c.id}: vierkant, een ladeplank, geen stap geweigerd, rekent zonder fout`, () => {
      const { o, geweigerd } = c.maakMet();
      expect(geweigerd).toEqual([]);
      expect(o.parameters.Li!.waarde).toBe(o.parameters.Wi!.waarde);
      const { r, fouten } = proefLicht(c);
      expect(Object.entries(telling(fouten)).filter(([, n]) => n > 0)).toEqual([]);
      expect(r!.karton.some((k) => k.code.startsWith("LG"))).toBe(true);
    });
  }
});
