// Het zware deel van h27-096-drie-d.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import { kb5Van } from "../src/boxbuilder/kern/botsing-baan";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { ONTWERPEN_3D, type Ontwerp3D } from "./helpers/ontwerpen-096-3d";

const MAP = "tests/fixtures/0.9.6";
// elk ontwerp één keer berekend (W1: geen test van meer dan 1 s)
const ontwerpen = new Map<Ontwerp3D, Ontwerp>();
const uitkomsten = new Map<Ontwerp3D, TemplateResultaat>();
const O = (n: Ontwerp3D): Ontwerp => ontwerpen.get(n) ?? (ontwerpen.set(n, ONTWERPEN_3D[n]()), ontwerpen.get(n)!);
const R = (n: Ontwerp3D): TemplateResultaat => uitkomsten.get(n) ?? (uitkomsten.set(n, berekenTemplate(O(n))), uitkomsten.get(n)!);

describe("RP4, KB5, V577: de rode delen in 3D", () => {
  it("elk deel dat KB5 noemt, is een blok van het ontwerp (3D kleurt het rood); zonder botsing is niets rood", () => {
    const gelezen = leesOntwerp(readFileSync(`${MAP}/zwenk-valklep-knop.boxbuilder`, "utf8"));
    if (!gelezen.ok) throw new Error("zwenk-valklep-knop.boxbuilder opent niet");
    const r = berekenTemplate(gelezen.ontwerp);
    const botsingen = kb5Van(r)!;
    expect(botsingen.length).toBeGreaterThan(0);
    const rood = [...new Set(botsingen.flatMap((b) => [b.a, b.b]))];
    const ids = new Set(r.blokken.map((b) => b.id));
    expect(rood.every((id) => ids.has(id))).toBe(true);
    expect(rood).toContain("zwenkLinks~A");
    for (const n of ["toren-deksel", "toren-bakken", "ladetoren", "ladetoren-vangers", "zwenk", "zwenk-sier"] as const) expect(kb5Van(R(n)), n).toEqual([]);
    // zonder fasen loopt KB5 niet (de oude controle van H17.6 kleurt daar, zoals altijd)
    expect(kb5Van(R("toren"))).toBeNull();
    expect(kb5Van(R("sier"))).toBeNull();
  });
});
