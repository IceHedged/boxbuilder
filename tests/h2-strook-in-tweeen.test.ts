// H2.2, TW1–TW6 (hotfix 0.9.13): een strook rondom die langer is dan het vel, gaat in twee stukken.
import { expect, test } from "vitest";
import type { Opening } from "../src/boxbuilder/kern/bekleding/vlakken";
import { bakOpties, berekenMetOpties, type PapierResultaat } from "../src/boxbuilder/kern/papier";

// de doos van de gebruiker: buiten 404 × 159, met een lade in het midden van de voorwand
const lade: Opening = { wand: "voor", z0: 0, z1: 24, x0: 163, x1: 241 };
const reken = (breedte: number, hoogte: number, openingen: Opening[] = [lade]): PapierResultaat =>
  berekenMetOpties({ id: "p", naam: "linnen", soort: "linnen", kleur: "#800000", vellen: [{ breedte, hoogte, aantal: 1 }] } as never, [
    { laag: "bak.buiten", opties: bakOpties("bak.buiten", { lengte: 404, breedte: 159, hoogte: 34 }, { t: 2, o: 15, oMin: 8, f: 12, fMin: 3, methode: "automatisch", openingen }), binnen: false, buiten: true },
  ]);
const stroken = (r: PapierResultaat) => r.keuzes[0]!.optie.delen.filter((d) => d.uitslag!.naam === "strook");

test("TW1, TW2: 1133 past niet op 1000; twee stukken van 573 en 567 wel", () => {
  const r = reken(1000, 1000);
  expect(r.status).toBe("past");
  expect(stroken(r).map((d) => [d.naam, d.b])).toEqual([["strook1", 573], ["strook2", 567]]);
  expect(r.redenen).toEqual([{ code: "strook-gedeeld", laag: "bak.buiten", nodig: 1133, beschikbaar: 1000 }]);
  const [een, twee] = stroken(r).map((d) => d.uitslag!);
  // elke verticale naad heeft één flap, allebei aan het eerste stuk; het tweede stuk eindigt op de ribben
  expect(een!.flappen.map((f) => f.naad)).toEqual(["achter-links", "voor-rechts"]);
  expect(twee!.flappen).toEqual([]);
  expect(twee!.naDrogenSnijden.filter((l) => l.van.x === l.naar.x).map((l) => l.van.x)).toEqual([2, 565]);
  expect([een!.scharnierWanden, twee!.scharnierWanden]).toEqual([["achter", "rechts"], ["voor", "links"]]);
  // de opening (de inkeping) hoort bij het stuk van de voorwand
  expect([een!.sneden?.length ?? 0, twee!.sneden?.length]).toEqual([0, 2]);
});

test("TW4: past de hele strook, dan blijft zij heel", () => {
  expect(stroken(reken(1200, 1000)).map((d) => d.b)).toEqual([1133]);
});

test("TW3: een opening bij een hoek: de knip ligt op een andere hoek; over elke wand: geen knip", () => {
  const bijHoek: Opening = { ...lade, x0: 320, x1: 400 };
  expect(stroken(reken(1000, 1000, [bijHoek])).map((d) => d.uitslag!.flappen.map((f) => f.naad))).not.toContainEqual(["achter-links", "voor-rechts"]);
  const vol = (["achter", "rechts", "voor", "links"] as const).map((wand): Opening => ({ wand, z0: 0, z1: 24 }));
  expect(reken(1000, 1000, vol).status).toBe("past-niet");
});

test("TW6: ook een half stuk past niet: past niet, met het kleinste vel voor twee stukken", () => {
  const r = reken(500, 500);
  expect(r.status).toBe("past-niet");
  expect(r.alternatieven).toContainEqual(expect.objectContaining({ code: "kleinste-vel", breedte: 573 }));
});
