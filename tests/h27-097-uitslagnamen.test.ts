// Bouwplan 0.9, ronde 0.9.7, stap H (V975; H-26): de naam van een vel in het venster Uitslag (ui/uitslagnamen.ts), naast die in de PDF.
import { beforeAll, describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { lijmkantNoemen } from "../src/boxbuilder/kern/bekleding/velnaam";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { composities } from "./helpers/composities";

let namen: typeof import("../src/boxbuilder/ui/uitslagnamen");
beforeAll(async () => {
  // (taal.svelte.ts gebruikt de rune $state; zonder de Svelte-compiler is dat hier de waarde zelf)
  (globalThis as unknown as { $state: <T>(x: T) => T }).$state ??= (x) => x;
  (await import("../src/i18n/taal.svelte")).taal.huidig = "nl";
  namen = await import("../src/boxbuilder/ui/uitslagnamen");
}, 60000);

it("V975: het venster noemt 'Binnenkruis (1)', niet 'Binnenkruis kruis (1)'", () => {
  const o = composities().find((c) => c.id === "o5@standaard")!.maak();
  const delen = berekenPapier(o, berekenTemplate(o)).flatMap((p) => p.keuzes.flatMap((x) => x.optie.delen));
  expect(delen.filter((d) => d.uitslag?.naam === "binnenkruis").map((d) => namen.deelNaam(d))).toEqual(["Binnenkruis", "Binnenkruis (1)", "Binnenkruis (2)", "Binnenkruis (3)"]);
});

describe("na de nakijker van STOP 3: het paneel Papier noemt een vel zoals de PDF (V1004, V999)", () => {
  const vellen = (id: string) => {
    const o = composities().find((c) => c.id === id)!.maak();
    return berekenPapier(o, berekenTemplate(o)).flatMap((p) => p.keuzes.flatMap((x) => x.optie.delen));
  };
  it("V1004: D2, D3, D6 en D7 in het Engels zonder interne of Nederlandse naam", async () => {
    const { taal } = await import("../src/i18n/taal.svelte");
    const delen = ["d2", "d3", "d6", "d7"].flatMap((k) => vellen(`${k}@standaard`));
    taal.huidig = "en";
    try {
      const uit = delen.map((d) => namen.paneelNaam(d));
      for (const n of ["Half wall", "End cap end", "Middle flap"]) expect(uit.some((x) => x.startsWith(n)), n).toBe(true);
      expect(uit.filter((n) => /halve|wand|bodem|kapK|kapZ|kapO|deur|\.\d/i.test(n))).toEqual([]);
    } finally {
      taal.huidig = "nl";
    }
  });
  it("V999, V190: een vel met één flap minder zegt welke kant boven ligt; een gelijk vel zegt niets", () => {
    const delen = vellen("modulair-materiaal@standaard");
    const met = delen.filter((d) => lijmkantNoemen(d));
    expect(met.length).toBeGreaterThan(0);
    for (const d of met) expect(namen.snijvelNaam("Schotpapier SK1", d)).toBe("Schotpapier SK1 (lijmkant boven)");
    // (het vel is echt niet gelijk aan zijn spiegelbeeld: anders is de zin overbodig)
    // (gespiegeld om de ene of om de andere as: past één van de twee, dan past het vel ook met de andere kant boven)
    const rij = (u: NonNullable<(typeof met)[number]["uitslag"]>, x: boolean, y: boolean) => u.contour.map((p) => `${Math.round((x ? u.breedte - p.x : p.x) * 10)},${Math.round((y ? u.hoogte - p.y : p.y) * 10)}`).sort().join(" ");
    for (const { uitslag: u, ...d } of delen.filter((x) => x.uitslag?.naam === "schot")) {
      const zelf = rij(u!, false, false);
      expect(rij(u!, true, false) !== zelf && rij(u!, false, true) !== zelf, d.naam).toBe(lijmkantNoemen({ uitslag: u }));
    }
  });
});
