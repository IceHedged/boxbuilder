// Ronde 0.9.6 (versie 0.9.7), stap F, pakket V, vraag 6 (PH-095-5; H11.2, MR2; V885): de flap van 8 aan het eind van een steun
// ligt niet in de opening van een lade: hij vervalt en het vel is 8 korter. Alleen daar.
import { describe, expect, it } from "vitest";
import { referentieKaarten } from "../scripts/referenties";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakBeeldmodel } from "./helpers/eens";

const KAARTEN = referentieKaarten();
const kaart = (naam: string) => KAARTEN.find((k) => k.naam === naam)!.o;
const vellen = (o: Ontwerp) => berekenPapier(o, berekenTemplate(o)).flatMap((v) => v.keuzes.flatMap((k) => k.optie.delen)).filter((d) => /^(ST|RI)\d/.test(d.naam));
const steunen = (o: Ontwerp) => vellen(o).map((d) => [d.naam, d.b, d.h, new Set(d.uitslag!.vouwlijnen.filter((l) => l.van.x === l.naar.x).map((l) => l.van.x)).size /* (V1006: elke flap heeft zijn eigen stuk vouwlijn) */, !!d.uitslag!.zonderFlap] as const);

describe("V885: de flap van een steun bij de opening van een lade vervalt", () => {
  it("Sieradendoos: het vel van de steunen haaks op de voorwand is 175,5 → 167,5 lang met één flap", () => {
    const l = steunen(kaart("modulair-sieradendoos"));
    const kort = l.filter((x) => x[4]);
    expect(kort.length).toBeGreaterThan(0);
    // karton 159,5: één flap van 8 (H11.2: 159,5 + 8); de andere steunen houden twee flappen
    for (const x of kort) expect([x[1], x[3]]).toEqual([167.5, 1]);
    for (const x of l.filter((y) => !y[4])) expect(x[3]).toBe(2);
    expect(effectieveStuklijst(kaart("modulair-sieradendoos"), berekenTemplate(kaart("modulair-sieradendoos"))).karton.find((p) => p.code === "ST1")!.lengte).toBe(159.5);
  });
  it("een doos zonder lade (Naaidoos): elke steun houdt twee flappen", () => {
    expect(steunen(kaart("modulair-naaidoos")).filter((x) => x[4])).toEqual([]);
  });
  it("elke kaart met een steun: het vel is de plaat + 8 per flap; zonder lade nooit een flap minder", () => {
    for (const { naam, o } of KAARTEN.filter((k) => k.naam.startsWith("modulair-"))) {
      const r = berekenTemplate(o);
      for (const [code, b, , flappen, kort] of steunen(o)) {
        const plaat = r.karton.find((p) => p.code === code.replace(/\.\d+$/, ""))!;
        expect(b, `${naam} ${code}`).toBeCloseTo(plaat.lengte + 8 * flappen, 5);
        expect(kort, `${naam} ${code}`).toBe(flappen < 2);
        if (kort) expect((r.lades ?? []).length, naam).toBeGreaterThan(0);
      }
    }
  });
  it("de uitleg noemt het eind zonder flap, en het beeld van de geplaatste steun toont daar geen flap", () => {
    const o = kaart("modulair-sieradendoos");
    const r = berekenTemplate(o);
    expect(handleidingStappen(o, r).some((s) => s.uitleg.sleutel === "huitleg.steunenBekledenLade")).toBe(true);
    const zonder = r.bekleding.flatMap((v) => (v.extra?.schotten ?? []).flatMap((s) => (s.exemplaren ?? []).filter((x) => x.zonder).map((x) => ({ blok: v.blokken[x.zijde]!.id, eind: x.zonder! }))));
    expect(zonder.length).toBeGreaterThan(0);
    const { model, fouten } = maakBeeldmodel(o, r);
    expect(fouten).toEqual([]);
    const vouw = model.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.schotFlappen");
    expect(vouw.length).toBeGreaterThan(0);
  });
  it("een bestand met een looprichting voor het vel van een steun houdt die keuze: het id blijft", () => {
    const o = kaart("modulair-sieradendoos");
    const id = vellen(o)[0]!.id;
    const met = { ...o, looprichting: { ...o.looprichting, [id]: "y" as const } };
    const terug = leesOntwerp(schrijfOntwerp(met));
    expect(terug.ok && terug.waarschuwingen).toBeFalsy();
    expect(terug.ok && vellen(terug.ontwerp)[0]!.id).toBe(id);
  });
});
