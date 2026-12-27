// Bouwplan 0.9.7, stap C3 (27.33, OZ1–OZ3; V824, V826, V827; O-097-5, O-097-7): de beelden en de stappen van de
// omgezette kaarten en van twee gevallen uit de proef (docs/0.9.7/stap-b/proef-omzetten.md): schotten zonder papier in twee
// rijen vakken, en een Scharnierdoos met sierpapier op de kast. De telling (0 fouten): tests/h27-097-omgezet.zwaar.test.ts. De maten en de stuklijst: tests/h27-097-bestanden.test.ts.
import { describe, expect, it } from "vitest";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { zetOm } from "../src/boxbuilder/kern/modulair/zet-om";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { kruis, metVak, papierPerVlak } from "./helpers/omzetten";

/** De schotten zonder papier: de vlakken van de schotten zijn niet bekleed. */
const zonderPapier = (o: Ontwerp): Ontwerp => ({ ...o, bekleding: o.bekleding!.map((b) => (b.vlakken === "schotten" ? { ...b, papier: null } : b)) });

describe("V826 (O-097-7; HS17, V207; BC34): schotten zonder papier die elkaar niet raken", () => {
  it("een Vakkenbak met twee rijen vakken: geen stap 'schotten bouwen'; de stap 'in de bak plaatsen' neemt elk schot één keer", () => {
    for (const basis of [nieuwOntwerpVan("o1", "nl"), zetOm(nieuwOntwerpVan("o1", "nl"))]) {
      const o = zonderPapier(basis);
      const ind = gelijkeIndeling("lengte", [3, 2]);
      const twee: Ontwerp = o.modulair ? { ...o, modulair: { ...o.modulair, ruimte: { ...o.modulair.ruimte, vakindeling: ind } } } : { ...o, segmenten: { bak: { ...o.segmenten!.bak, vakindeling: ind } } };
      const stappen = handleidingStappen(twee, berekenTemplate(twee));
      expect(stappen.filter((s) => s.id === "schotten.skelet" || (s.soort === "bouw" && s.onderdeel?.startsWith("schotten")))).toEqual([]);
      const codes = new Set(berekenTemplate(twee).karton.filter((k) => k.code.startsWith("S")).map((k) => k.code));
      const genomen = stappen.flatMap((s) => s.bouw).filter((c) => codes.has(c));
      expect(genomen.sort()).toEqual([...codes].sort());
    }
  });
  it("schotten die elkaar raken (het kruis van H12.6 met inkepingen) houden hun bouwstap; met papier ook", () => {
    const k = zetOm(zonderPapier(metVak(nieuwOntwerpVan("o1", "nl"), "bak", kruis(gelijkeIndeling("breedte", [2, 2])))));
    expect(handleidingStappen(k, berekenTemplate(k)).some((s) => s.soort === "bouw" && s.onderdeel?.startsWith("schotten"))).toBe(true);
  });
});

describe("V862 (O-097-40; H11.2, SC6): de uitleg van het plaatsen noemt de flappen van 8 alleen bij papier", () => {
  const uitleg = (o: Ontwerp, id: RegExp) => handleidingStappen(o, berekenTemplate(o)).filter((s) => id.test(s.id)).map((s) => s.uitleg.sleutel);
  it("schotten met en zonder papier, bij de Vakkenbak en omgezet", () => {
    for (const o of [nieuwOntwerpVan("o1", "nl"), zetOm(nieuwOntwerpVan("o1", "nl"))]) {
      expect(uitleg(o, /^samen\.schottenPlaatsen/)).toEqual(["samen.schottenPlaatsen.uitleg"]);
      expect(uitleg(zonderPapier(o), /^samen\.schottenPlaatsen/)).toEqual(["samen.schottenPlaatsen.uitlegKaal"]);
    }
  });
  it("de teksten zonder papier noemen geen flap; de rest van de zin blijft (nl en en)", () => {
    for (const t of [nl, en] as Record<string, string>[]) {
      const kaal = Object.keys(t).filter((k) => /^samen\.(schotten|steunen)Plaatsen\..*Kaal$/.test(k));
      expect(kaal).toHaveLength(6); // (V867: ook één schot zonder papier)
      for (const k of kaal) {
        expect(t[k], k).not.toMatch(/flap|\b8\b/);
        const met = t[k.replace(/Kaal$/, "")]!.split(". ");
        expect(met.length - t[k]!.split(". ").length, k).toBe(1);
      }
    }
  });
});

describe("V827 (O-097-7; HL9, N34, N49; BC2b, BC10): de kast van de Scharnierdoos in sierpapier", () => {
  const o = zetOm(papierPerVlak(nieuwOntwerpVan("o2", "nl")));
  it("de stap met de stroken onder het papier neemt de platen K1, K2, K3; 'buiten bekleden' neemt ze niet nog eens", () => {
    const stappen = handleidingStappen(o, berekenTemplate(o));
    const onder = stappen.find((s) => s.id === "kast.onderScharnier")!;
    expect([...onder.bouw].sort()).toEqual(["K1", "K2", "K3"]);
    const buiten = stappen.find((s) => s.vlak === "kast.buiten")!;
    expect(buiten.nummer).toBeGreaterThan(onder.nummer);
    expect(buiten.bouw).toEqual([]);
    expect(buiten.uitleg.sleutel).toBe("huitleg.kastOpPapier");
  });
  it("de kast gaat in één stuk op het vel, met de stroken eraan; de zin noemt de kast en geen spleet", () => {
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const beelden = model.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.kastOmOpVel");
    expect(beelden).toHaveLength(1);
    const actie = beelden[0]!.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
    expect(new Set(actie.filter((b) => b.materiaal === "karton").map((b) => b.code))).toEqual(new Set(["K1", "K2", "K3"]));
    expect(actie.some((b) => b.materiaal !== "karton")).toBe(true);
  });
  it("de kast in linnen (de standaard) houdt haar losse platen op het linnen", () => {
    const std = zetOm(nieuwOntwerpVan("o2", "nl"));
    expect(handleidingStappen(std, berekenTemplate(std)).some((s) => s.id === "kast.onderScharnier")).toBe(false);
  });
});
