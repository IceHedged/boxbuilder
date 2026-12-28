// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap H: herstel na de paginacontrole en de laatste controle
// (docs/0.9.5/paginacontrole.md). Eerst rood (MT50). Alleen de nieuwe keuzes van 0.9.5 veranderen; oude ontwerpen houden
// hun beelden (G22). Zwaar: het beeldmodel van elk ontwerp > 1 s (in test:zwaar:boxbuilder).
import { describe, expect, it } from "vitest";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { bc2 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, BeeldPapier } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { Blok3D, Vec3 } from "../src/boxbuilder/kern/ruimte";
import { vlakkenVan } from "../src/boxbuilder/kern/zicht";
import { laagNaam, papierPaginas, teksten } from "../src/boxbuilder/pdf/handleiding";
import { nieuweOntwerpen095 } from "./helpers/ontwerpen-095";
import { matrix095Lades, matrix095Vierkant } from "./helpers/composities";

const kort = (id: string) => id.replace(/^modulair-/, "").replace(/@.*/, "");
const bron = new Map<string, () => Ontwerp>([
  ...[...matrix095Lades(), ...matrix095Vierkant()].map((c) => [kort(c.id), c.maak] as [string, () => Ontwerp]),
  ["ladekastje", () => voorbeeld("ladekastje", "nl")],
  ["lade-in-bak", () => nieuweOntwerpen095().find(([n]) => n === "lade in een bak met een ruimte")![1]],
]);
const ontwerp = (naam: string): Ontwerp => bron.get(naam)!();
const cache = new Map<string, ReturnType<typeof maakBeeldmodel>["model"]>();
const model = (naam: string) => {
  if (!cache.has(naam)) {
    const o = vulBekleding(ontwerp(naam));
    cache.set(naam, maakBeeldmodel(o, berekenTemplate(o)).model);
  }
  return cache.get(naam)!;
};
const stappen = (naam: string, stap: RegExp) => {
  const st = model(naam).stappen.filter((s) => stap.test(s.id));
  expect(st.length, `${naam}: ${String(stap)}`).toBeGreaterThan(0);
  return st;
};
const beelden = (naam: string, stap: RegExp): Beeld[] => stappen(naam, stap).flatMap((s) => s.beelden);
const hoogten = (ps: BeeldPapier[]) => ps.flatMap((p) => p.punten.map((q) => q[1]));
const voor = (z: Blok3D, r: Vec3) => [0, 1, 2].reduce((a, i) => a + ((z.min[i]! + z.max[i]!) / 2) * r[i]!, 0);
const spreiding = (p: BeeldPapier, i: 0 | 1 | 2) => Math.max(...p.punten.map((q) => q[i])) - Math.min(...p.punten.map((q) => q[i]));

describe("P1 (H2, BK4, GP3): de band om een bakje met een duimuitsparing staat rechtop om de wanden", () => {
  it.each(["ladekastje", "lade-in-bak", "lade-001", "lade-008", "lade-010", "lade-012", "lade-013", "lade-016", "lade-021", "lade-026", "lade-031"])("%s", (naam) => {
    const bs = beelden(naam, /^losseBak2?\.buiten:/);
    // de wanden een voor een om de hoek, dan onder, dan boven
    const z = bs.map((b) => b.zin.sleutel);
    expect(z).toContain("beeld.bandBegin");
    expect(z.indexOf("beeld.omslagBoven")).toBeGreaterThan(z.indexOf("beeld.omslagOnder"));
    // de bovenrand ligt boven (niet ondersteboven), geen wand van de band ligt schuin. (Bij een bakje van 13 hoog is de
    // omslag van 15 hoger dan de wand binnen: zijn eind buigt dan naar de bodem, een bestaande vorm.)
    const om = bs.find((b) => b.zin.sleutel === "beeld.omslagBoven")!;
    const karton = om.delen.map((d) => d.vol ?? d.blok).filter((b) => b.materiaal === "karton");
    const [laag, hoog] = [Math.min(...karton.map((b) => b.min[1])), Math.max(...karton.map((b) => b.max[1]))];
    // de onderrand vouwt om de onderkant van de wanden: plat onder de bodem, niet langs de binnenkant omhoog
    for (const p of bs.find((b) => b.zin.sleutel === "beeld.omslagOnder")!.papier.filter((x) => x.actie)) expect(Math.max(...hoogten([p]).map((y) => Math.abs(y - laag))), p.id).toBeLessThan(0.05);
    expect(Math.max(...hoogten(om.papier.filter((p) => p.actie)))).toBeGreaterThan((laag + hoog) / 2);
    for (const p of om.papier.filter((x) => !x.geest && !x.actie)) expect(Math.min(...([0, 1, 2] as const).map((i) => spreiding(p, i))), p.id).toBeLessThan(0.5);
    // het bodemvel: de band zit er al om (de bak is niet weer kaal)
    const lijm = bs.filter((b) => b.zin.sleutel === "beeld.velLijm").at(-1)!;
    expect(lijm.papier.filter((p) => spreiding(p, 1) > 10).length).toBeGreaterThanOrEqual(4);
  }, 60000);
});

describe("P1 (BC2): de flappen van enkele mm van het binnenvel van een laag bakje zijn te zien", () => {
  it.each(["lade-021", "lade-031"])("%s", (naam) => {
    expect(bc2({ ...model(naam), stappen: stappen(naam, /^losseBak2?\.binnen:/) })).toEqual([]);
    // (de vlaggen van camera.ts staan niet in het beeldmodel, DI6)
    for (const b of beelden(naam, /^losseBak2?\.binnen:/)) expect("kiesZicht" in b || "fijnZicht" in b).toBe(false);
  }, 60000);
});

describe("P2 (BK1, OP2): de omslagen om twee openingen naast elkaar vouwen om", () => {
  it.each(["lade-006", "lade-011", "lade-015", "lade-017", "lade-022", "lade-033", "lade-035"])("%s", (naam) => {
    const bs = beelden(naam, /^bak\.buiten:bak\.buiten/);
    const ronde = bs.filter((b) => /^beeld\.omslag(Onder)?Openingen$/.test(b.zin.sleutel));
    expect(ronde).toHaveLength(1);
    // zes omslagen: elke rand boven en opzij van de twee openingen
    const y0 = Math.min(...ronde[0]!.delen.filter((d) => d.blok.materiaal === "karton").map((d) => d.blok.min[1]));
    expect(ronde[0]!.papier.filter((p) => p.actie && Math.max(...hoogten([p])) > y0 + 20)).toHaveLength(6);
    // en de laatste ronde is de bovenrand
    expect(bs.filter((b) => b.zin.sleutel === "beeld.omslagBoven")).toHaveLength(1);
    expect(bs.some((b) => b.zin.sleutel === "beeld.omslagBinnenOpeningen")).toBe(false);
  }, 60000);
});

describe("P5 (BK1): 'Vouw de bovenrand' vouwt alleen de bovenrand; de omslag onder de strook gaat met de opening mee", () => {
  it.each(["lade-004", "lade-007", "lade-008", "lade-012", "lade-014", "lade-026", "lade-027", "lade-vierkant-2-voor-deksel", "lade-vierkant-2-links-magneet"])("%s", (naam) => {
    const b = beelden(naam, /^bak\.buiten:bak\.buiten/).find((x) => x.zin.sleutel === "beeld.omslagBoven")!;
    const top = Math.max(...hoogten(b.papier.filter((p) => p.actie)));
    for (const p of b.papier.filter((x) => x.actie)) expect(Math.max(...hoogten([p])), p.id).toBeGreaterThan(top - 4);
  }, 60000);
});

describe("de frontplaat (FP1, FP3, N10)", () => {
  it.each(["ladekastje", "lade-010"])("%s: het vel is heel tot de hoeken eraf gaan; de schaar staat in NODIG (V702: 'Knip')", (naam) => {
    for (const s of stappen(naam, /^frontplaat\d*\.front:/)) {
      const i = s.beelden.findIndex((b) => b.zin.sleutel === "beeld.hoeken");
      expect(i).toBe(2);
      for (const b of s.beelden.slice(0, i)) expect(b.papier.filter((p) => p.actie).map((p) => p.punten.length), b.id).toEqual([4]);
      expect(s.nodig.hulp.map((x) => x.sleutel)).toContain("hulp.schaar");
    }
  }, 60000);
  it.each(["ladekastje", "lade-010"])("%s: één losse plaat: geen lijm, geen winkelhaak, geen droogtijd", (naam) => {
    for (const s of stappen(naam, /^frontplaat\d*\.skelet/)) {
      expect(s.nodig.hulp.map((x) => x.sleutel)).toEqual(["hulp.schuurpapier"]); // (V966, 0.9.7: de uitleg zegt "schuur de randen haaks")
      expect(s.nodig.drogen).toBeUndefined();
    }
  }, 60000);
  it("ladekastje: tijdens het drogen 'ga verder met' niet de lade die droogt", () => {
    for (const s of stappen("ladekastje", /^samen\.frontplaatPassen/)) expect(s.nodig.drogen?.sleutels?.onderdeel, s.id).not.toBe(`onderdeel.${s.id.split(".").at(-1)!}`);
  }, 60000);
  it("de maat vanaf de onderrand staat in mm", () => {
    for (const t of [nl, en]) expect(t["beeld.frontplaatMaatVol"]).toContain("{m} mm ");
    expect(en["beeld.frontplaatMaatVol"]).not.toContain("before the opening");
    expect(en["box.frontplaat.dikte"] + en["box.opbouw.frontplaat"]).not.toMatch(/front plate/i);
  });
});

describe("lades boven elkaar (LK1, V443)", () => {
  it("ladekastje: de zin van de ladeplank noemt ook de bovenplaat die in het beeld komt", () => {
    expect(beelden("ladekastje", /^samen\.legplankenPlaatsen/).map((b) => b.zin.sleutel)).toEqual(["beeld.plankLijmElk", "beeld.ladeplankOpMalBoven", "beeld.ladeplankAanBoven"]);
  }, 60000);
  it("ladekastje: de zin noemt het niveau van de lade", () => {
    const n = beelden("ladekastje", /^samen\.ladePassen/).filter((b) => /Niveau$/.test(b.zin.sleutel)).map((b) => b.zin.waarden!.niveau);
    expect(n).toEqual(["1", "1", "1", "2", "2", "2"]);
  }, 60000);
  it.each(["lade-vierkant-2-voor", "lade-vierkant-3-links"])("%s: elk front van de gelijke lades is bekleed in 'Klaar'", (naam) => {
    const { lades } = berekenTemplate(vulBekleding(ontwerp(naam)));
    expect(lades!.length).toBeGreaterThan(1);
    const b = beelden(naam, /^klaar/)[0]!;
    for (const l of lades!) {
      const front = b.delen.filter((d) => l.blokken.includes(d.blok.id) && !d.blok.id.startsWith("lusje")).sort((x, y) => voor(y.blok, l.richting) - voor(x.blok, l.richting))[0]!;
      const index = vlakkenVan(front.blok).find((f) => f.normaal.every((n, k) => Math.abs(n - l.richting[k]!) < 1e-3))!.index;
      expect(front.bekleed?.some((x) => x.index === index), `${l.id}: ${front.blok.id}`).toBe(true);
    }
  }, 60000);
});

describe("de titels van de vellen (BC12, V443): geen interne sleutel en geen Nederlands in het Engels", () => {
  it.each([["ladekastje", "nl"], ["ladekastje", "en"], ["lade-in-bak", "nl"], ["lade-012", "nl"]] as const)("%s, %s", (naam, taal) => {
    const o = vulBekleding(ontwerp(naam));
    const tk = teksten(taal);
    const titels = papierPaginas(berekenPapier(o, berekenTemplate(o)), tk, { aftekening: true, print: false }).inhoud.map((p) => p.titel);
    expect(titels.length).toBeGreaterThan(0);
    for (const t of titels) {
      expect(t).not.toMatch(/\b(steunen|spiegel|richels)\.[a-z]/);
      expect(t).not.toMatch(taal === "en" ? /legplank|ladeplank/i : /legplank/i);
    }
    if (naam === "ladekastje") expect(titels.filter((t) => /Frontplaat 1|Front panel 1/.test(t))).toHaveLength(1);
    expect(laagNaam(tk, "spiegel.strook.MC1b.rechts.boven.binnen")).toBe(tk.t("vlak.spiegel.strook.rechts.boven.binnen"));
  }, 60000);
});
