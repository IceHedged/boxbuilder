// Bouwplan 0.9, ronde 0.9.7, stap H (V975; H-26): de naam van een vel in het venster Uitslag (ui/uitslagnamen.ts), naast die in de PDF.
import { beforeAll, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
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
