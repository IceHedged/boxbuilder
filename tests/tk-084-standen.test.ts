// Bouwplan 0.8.4, stap C: de standen van de templatekaart en het losse deksel (TK8, TK9, TK11, TK12; tests TK10 c–f).
import { describe, expect, it } from "vitest";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { dekselMaten, kaartStand, losDeksel, standBij, standMatrices, standVan, tafelHoeken } from "../src/boxbuilder/kern/stand";
import { draaiMat, hoekenVan, matMaal, omhulling, schuifMat, transformeer, type Blok3D } from "../src/boxbuilder/kern/ruimte";
import { vlakkenVan } from "../src/boxbuilder/kern/zicht";

const model = (id: TemplateId, preset?: string) => berekenTemplate(nieuwOntwerpVan(id, "nl", preset));
const STANDEN = 65;
const ts = Array.from({ length: STANDEN }, (_, i) => i / (STANDEN - 1));

describe("TK8, TK10 (c): Vleugelkubus in de open kaartstand", () => {
  const r = model("d4");
  const open = standVan(r, kaartStand(r, 1));
  const tafel = omhulling(r.blokken.filter((b) => b.materiaal === "karton" && !b.volgt)).min[1];

  it("de tafel ligt op y = 0 en de vleugels gaan 90° open (0,5 van 180°)", () => {
    expect(tafel).toBeCloseTo(0, 6);
    expect(kaartStand(r, 1).scharnieren).toEqual({ schaalL: 0.5, schaalR: 0.5 });
  });

  it.each(["SZL", "SZR"])("%s ligt plat op de tafel: buitenvlak op y = 0 (± 0,1), normaal (0, −1, 0)", (id) => {
    const b = open.find((x) => x.id === id)!;
    const onder = vlakkenVan(b).filter((v) => v.normaal[1] < -0.999);
    expect(onder.length, id).toBe(1);
    for (const p of onder[0]!.punten) expect(Math.abs(p[1]), id).toBeLessThanOrEqual(0.1);
  });

  it("geen hoek van een blok onder y = −0,1", () => {
    const laag = open.flatMap((b) => hoekenVan(b).map((p) => ({ id: b.id, y: p[1] }))).filter((p) => p.y < -0.1);
    expect(laag).toEqual([]);
  });

  it("Kubus – diagonale klep (D3): 0,8 van 120° = 96°", () => {
    const d3 = model("d3");
    expect(kaartStand(d3, 1).scharnieren).toEqual({ deksel: 0.8 });
  });
});

describe("TK11, TK10 (e): de kaart volgt de volgorde van de kern", () => {
  it("chitsu B: S1 draait pas als S2 helemaal open is; E1/E2 pas als F1/F2 open zijn", () => {
    const r = model("chitsu", "B");
    const tafel = tafelHoeken(r);
    for (const t of Array.from({ length: 257 }, (_, i) => i / 256)) {
      const s = kaartStand(r, t).scharnieren!;
      if (s.S1! > 0 || s.P1! > 0) {
        expect(s.S2, `t ${t}`).toBeCloseTo(tafel.S2!, 9);
        expect(s.P3, `t ${t}`).toBeCloseTo(tafel.P3!, 9);
      }
      if (s.E1! > 0 || s.E2! > 0) {
        expect(s.F1, `t ${t}`).toBeCloseTo(tafel.F1!, 9);
        expect(s.F2, `t ${t}`).toBeCloseTo(tafel.F2!, 9);
      }
    }
  });

  it("chitsu A: eerst S2 met P3 (buitenste klep), dan S1 met P1", () => {
    const r = model("chitsu", "A");
    const half = kaartStand(r, 0.5).scharnieren!;
    expect(half.S2).toBeCloseTo(1, 9);
    expect(half.S1).toBeCloseTo(0, 9);
    const kwart = kaartStand(r, 0.25).scharnieren!;
    expect(kwart.S2! > 0 && kwart.S2! < 1).toBe(true);
    expect(kwart.S1).toBe(0);
  });

  it("de kaartstand bij t = 1 is de tafelstand; bij t = 0 dicht", () => {
    for (const [id, p] of [["chitsu", "C"], ["d4", undefined], ["d7", undefined], ["o5", undefined]] as const) {
      const r = model(id, p);
      expect(kaartStand(r, 1).scharnieren ?? {}, id).toEqual(tafelHoeken(r));
      for (const v of Object.values(kaartStand(r, 0).scharnieren ?? {})) expect(v, id).toBe(0);
    }
  });
});

describe("TK9, TK10 (d): het deksel van het Doosje met kraag gaat niet door de kraag", () => {
  const r = model("kraagdoos");
  const ids = new Set(losDeksel(r));
  const kraag = omhulling(r.blokken.filter((b) => b.groep === "kraag"));
  const bak = omhulling(r.blokken.filter((b) => b.groep !== "deksel"));

  it("in 65 standen: zodra het deksel opzij beweegt of draait, ligt het boven bak en kraag", () => {
    expect(ids.size).toBeGreaterThan(0);
    for (const f of ts) {
      const stand = { open: 0, lades: {}, deksel: f };
      const m = standMatrices(r, stand).get([...ids][0]!)!;
      const opzij = Math.abs(m[3]) > 1e-6 || Math.abs(m[0] - 1) > 1e-9;
      if (!opzij) continue;
      const deksel = omhulling(standVan(r, stand).filter((b) => ids.has(b.id)));
      const overlapt = deksel.min[0] < bak.max[0] && deksel.max[0] > bak.min[0] && deksel.min[2] < bak.max[2] && deksel.max[2] > bak.min[2];
      if (overlapt) expect(deksel.min[1], `f ${f}`).toBeGreaterThanOrEqual(Math.max(kraag.max[1], bak.max[1]) - 1e-6);
    }
  });

  it("eerst recht omhoog: in de eerste fase verschuift en draait het deksel niet opzij", () => {
    const m = standMatrices(r, { open: 0, lades: {}, deksel: 0.2 }).get([...ids][0]!)!;
    expect(m[3]).toBeCloseTo(0, 9);
    expect(m[0]).toBeCloseTo(1, 9);
    expect(m[7]).toBeGreaterThan(0);
  });

  it("de eindstand (f = 1) is gelijk aan de oude (± 0,01): het voorblad verandert niet", () => {
    const dm = dekselMaten(r)!;
    // de oude dekselMatrix bij f = 1: opzij, op de tafel, een halve slag om z
    const oud = matMaal(schuifMat([dm.opzij, dm.hoogte / 2, 0]), matMaal(draaiMat([0, 0, 0], [0, 0, 1], -Math.PI), schuifMat([-dm.midden[0], -dm.midden[1], -dm.midden[2]])));
    const nu = standVan(r, { open: 0, lades: {}, deksel: 1 });
    for (const b of r.blokken.filter((x) => ids.has(x.id))) {
      const verwacht: Blok3D = transformeer(b, oud);
      const echt = nu.find((x) => x.id === b.id)!;
      for (let i = 0; i < 3; i++) {
        expect(Math.abs(echt.min[i]! - verwacht.min[i]!), `${b.id} min ${i}`).toBeLessThanOrEqual(0.01);
        expect(Math.abs(echt.max[i]! - verwacht.max[i]!), `${b.id} max ${i}`).toBeLessThanOrEqual(0.01);
      }
    }
  });
});

describe("TK12, TK10 (f): Bakkentoren – vierkant open (D5): eerst het deksel af, dan de toren open", () => {
  const r = model("bakkentoren", "d5");
  const deksel = new Set((r.lades ?? []).find((l) => l.id === "deksel")!.blokken);

  it("in elke stand met helftB > 0 ligt de onderkant van het deksel boven de bovenkant van de toren", () => {
    let gezien = 0;
    for (const t of ts) {
      const s = standBij(r, t);
      if (s.open <= 0) continue;
      gezien++;
      const blokken = standVan(r, s);
      const d = omhulling(blokken.filter((b) => deksel.has(b.volgt ?? b.id)));
      const toren = omhulling(blokken.filter((b) => !deksel.has(b.volgt ?? b.id)));
      expect(d.min[1], `t ${t}`).toBeGreaterThanOrEqual(toren.max[1] - 1e-6);
    }
    expect(gezien).toBeGreaterThan(10);
  });

  it("t 0–0,5: het deksel gaat omhoog, de toren blijft dicht; t 0,5–1: de toren gaat open", () => {
    expect(standBij(r, 0.25)).toEqual({ open: 0, lades: { deksel: 0.5 }, deksel: 0.25 });
    expect(standBij(r, 0.75)).toEqual({ open: 0.5, lades: { deksel: 1 }, deksel: 0.75 });
  });

  it("de eindstand (t = 1) is gelijk aan de oude", () => {
    expect(standBij(r, 1)).toEqual({ open: 1, lades: { deksel: 1 }, deksel: 1 });
  });
});
