// H27, 27.31 en 27.32 V581, V582 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap D, de rest): de punten in de bediening
// en 3D die na het gebruik van de draaiende app nog open stonden. Elke test was rood vóór het herstel.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { metVullingKleuren, vullingZijde } from "../src/boxbuilder/drie-d/vulling";
import { dunneAs, raamGeometrie, raamLatten } from "../src/boxbuilder/drie-d/raam";
import { alleVlakken, toewijzing, vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { kb5Van } from "../src/boxbuilder/kern/botsing-baan";
import { isWeigering, pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { MIDDEN_LADE, middenLadeTerug } from "../src/boxbuilder/vormen/ladetoren/regels";
import { uitElkaar } from "../src/boxbuilder/kern/modulair/plaats";
import { etiketKeuzes, gespiegeld, kantInBeeld, kernMeldingenVan, matenOpRomp, opbouwBomen, scharnierInBeeld } from "../src/boxbuilder/kern/modulair/romp-bediening";
import { torenKeuzeFout } from "../src/boxbuilder/kern/modulair/toren";
import { zwenkFouten, zwenkHoogsteBak } from "../src/boxbuilder/vormen/zwenk/regels";
import { vakkenVeranderd } from "../src/boxbuilder/ui/geschiedenis";
import { schuiven } from "../src/boxbuilder/kern/modulair/schuiven";
import { GROEP_ETIKET, GROEP_VULLING } from "../src/boxbuilder/kern/modulair/sier";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { standBij, zetInFasen, type Stand } from "../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { vlakIndexen } from "../src/boxbuilder/kern/zicht";
import { bouw, ONTWERPEN_3D, type Ontwerp3D } from "./helpers/ontwerpen-096-3d";

const ontwerpen = new Map<string, Ontwerp>();
const uitkomsten = new Map<string, TemplateResultaat>();
const O = (n: Ontwerp3D): Ontwerp => ontwerpen.get(n) ?? (ontwerpen.set(n, ONTWERPEN_3D[n]()), ontwerpen.get(n)!);
const R = (n: Ontwerp3D): TemplateResultaat => uitkomsten.get(n) ?? (uitkomsten.set(n, berekenTemplate(O(n))), uitkomsten.get(n)!);
const DICHT: Stand = { open: 0, lades: {}, deksel: 0 };
const nl = JSON.parse(readFileSync("src/i18n/nl.json", "utf8")) as Record<string, string>;
const en = JSON.parse(readFileSync("src/i18n/en.json", "utf8")) as Record<string, string>;

/** De kleur per blok en zijvlak, zoals de Studio haar maakt (zonder oplichten en zonder bibliotheek). */
function zijdenVan(o: Ontwerp, r: TemplateResultaat): Record<string, Record<number, string>> {
  const vlakken = alleVlakken(o, r);
  const papier = toewijzing(o, vlakken);
  const uit: Record<string, Record<number, string>> = {};
  for (const v of vlakken) {
    const kleur = o.papiersoorten?.find((p) => p.id === papier[v.id])?.kleur;
    if (!kleur) continue;
    for (const [blok, set] of vlakIndexen(v, r.blokken)) for (const i of set) (uit[blok] ??= {})[i] = kleur;
  }
  return uit;
}

describe("LO1, RP1 (V581): de ladefronten van de linker en de rechter romp hebben hetzelfde papier", () => {
  it("een vlak van een andere romp heeft de rol van hetzelfde vlak in de eerste romp (front = buiten, niet binnen)", () => {
    const o = vulBekleding(O("ladetoren"));
    const r = berekenTemplate(o);
    const papier = toewijzing(o, alleVlakken(o, r));
    const fronten = Object.keys(papier).filter((id) => /lade\d*\.front$/.test(id));
    expect(fronten.some((id) => id.startsWith("rompRechts~"))).toBe(true);
    expect(fronten.some((id) => !id.includes("~"))).toBe(true);
    expect(new Set(fronten.map((id) => papier[id])).size).toBe(1);
    // per soort vlak (front, buiten, binnen) links en rechts hetzelfde papier
    for (const id of Object.keys(papier).filter((x) => x.startsWith("rompRechts~"))) {
      const links = id.slice("rompRechts~".length);
      if (papier[links] !== undefined) expect(papier[id], id).toBe(papier[links]);
    }
  });

  it("ook de lade onderin het middendeel: haar front zoals de andere fronten", () => {
    const o = vulBekleding(O("ladetoren-vangers"));
    const r = berekenTemplate(o);
    const papier = toewijzing(o, alleVlakken(o, r));
    const midden = Object.keys(papier).filter((id) => /^midden\.lade\d*\.front$/.test(id));
    expect(midden.length).toBe(1);
    expect(papier[midden[0]!]).toBe(papier[Object.keys(papier).find((id) => /^lade\d*\.front$/.test(id))!]);
  });

  it("G22: een vlak zonder rompnaam loopt zoals altijd (de Lege basisdoos met een lade)", () => {
    const o = vulBekleding(bouw(voorbeeld("leeg"), [[{ soort: "lade", kant: "voor" }, "0.0.0"]]));
    const r = berekenTemplate(o);
    const papier = toewijzing(o, alleVlakken(o, r));
    expect(Object.keys(papier).some((id) => id.includes("~"))).toBe(false);
    expect(Object.keys(papier).length).toBeGreaterThan(3);
  });
});

describe("SI3 (V581): het etiketvak in 3D heeft een echt venster", () => {
  it("de kern geeft het bord zijn venster mee (de rand rondom); geen ander blok heeft een venster", () => {
    // sier: het standaardbord 40 × 20 met rand 5; zwenk-sier: een bord van 70 × 45 met rand 15 op de wand van de doos
    for (const [n, rand] of [["sier", 5], ["zwenk-sier", 15]] as const) {
      const r = R(n);
      const borden = r.blokken.filter((b) => b.groep === GROEP_ETIKET);
      expect(borden.length, n).toBe(1);
      expect(borden[0]!.venster, n).toEqual({ rand });
      expect(r.blokken.filter((b) => b.venster && b.groep !== GROEP_ETIKET), n).toEqual([]);
    }
    for (const n of ["toren", "ladetoren", "zwenk"] as const) expect(R(n).blokken.some((b) => b.venster), n).toBe(false);
  });

  it("vier latten rond het venster: samen het bord min het gat; het gat ligt de rand binnen de omtrek", () => {
    const maat: [number, number, number] = [1, 45, 70];
    expect(dunneAs(maat)).toBe(0);
    const latten = raamLatten(maat, 15)!;
    expect(latten.length).toBe(4);
    const inhoud = latten.reduce((s, l) => s + l.maat[0] * l.maat[1] * l.maat[2], 0);
    expect(inhoud).toBeCloseTo(1 * 45 * 70 - 1 * 15 * 40, 6);
    // geen lat ligt in het gat (|y| < 7,5 en |z| < 20)
    for (const l of latten) expect(Math.abs(l.midden[1]) + 1e-9 >= 7.5 + l.maat[1] / 2 || Math.abs(l.midden[2]) + 1e-9 >= 20 + l.maat[2] / 2).toBe(true);
    // een rand die niet past: een dicht bord
    expect(raamLatten(maat, 0)).toBeNull();
    expect(raamLatten(maat, 22.5)).toBeNull();
  });

  it("de geometrie houdt de zes zijden van een doos (kleur per zijde, H16.4) en heeft de randen van bord en venster", () => {
    const g = raamGeometrie([40, 20, 1], 5)!;
    expect(g.vlak.groups.map((x) => x.materialIndex)).toEqual([0, 1, 2, 3, 4, 5]);
    // de voorkant (+z): vier latten × twee driehoeken
    expect(g.vlak.groups[4]!.count).toBe(4 * 6);
    g.vlak.computeBoundingBox();
    expect(g.vlak.boundingBox!.getSize(new THREE.Vector3()).toArray()).toEqual([40, 20, 1]);
    // een straal door het midden raakt niets: het venster is open
    const mesh = new THREE.Mesh(g.vlak, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    const straal = new THREE.Raycaster(new THREE.Vector3(0, 0, 10), new THREE.Vector3(0, 0, -1));
    expect(straal.intersectObject(mesh).length).toBe(0);
    straal.set(new THREE.Vector3(17, 0, 10), new THREE.Vector3(0, 0, -1));
    expect(straal.intersectObject(mesh).length).toBeGreaterThan(0);
    // 12 randen van het bord + 12 van het venster
    expect(g.rand.getAttribute("position").count).toBe(48);
  });
});

describe("SI1 (V581): de vulling ligt in 3D onder het buitenpapier", () => {
  it("elke zijde van de vulling heeft de kleur van de zijde van haar plaat waarop zij ligt", () => {
    for (const n of ["sier", "toren-deksel", "zwenk-sier"] as const) {
      const o = vulBekleding(O(n));
      const r = berekenTemplate(o);
      const zijden = zijdenVan(o, r);
      const vulling = r.blokken.find((b) => b.groep === GROEP_VULLING)!;
      const plaat = r.blokken.find((b) => b.id === vulling.volgt)!;
      // de vulling ligt boven op haar plaat (+y, zijde 2)
      expect(vullingZijde(vulling, plaat), n).toBe(2);
      const kleur = zijden[plaat.id]![2]!;
      expect(kleur, n).toBeTruthy();
      const na = metVullingKleuren(r.blokken, zijden);
      expect(na[vulling.id], n).toEqual({ 0: kleur, 1: kleur, 2: kleur, 3: kleur, 4: kleur, 5: kleur });
      // de rest is gelijk, en de invoer is niet veranderd
      expect(na[plaat.id], n).toEqual(zijden[plaat.id]);
      expect(zijden[vulling.id]?.[2], n).not.toBe(kleur);
    }
  });

  it("zonder vulling: dezelfde lijst (G22)", () => {
    const o = vulBekleding(O("ladetoren"));
    const r = berekenTemplate(o);
    const zijden = zijdenVan(o, r);
    expect(metVullingKleuren(r.blokken, zijden)).toBe(zijden);
  });
});

describe("RP3, RP5 (V581): de schuiven van Open en dicht bij meer rompen", () => {
  const tekst = (o: Ontwerp, r: TemplateResultaat) =>
    schuiven(o, r).map((x) => {
      const romp = x.romp ? nl[x.romp.sleutel]!.replace("{n}", String(x.romp.nummer ?? "")) : "";
      if (x.sleutel === "box.schuif.romp") return romp;
      const naam = `${nl[x.sleutel]}${x.nummer ? ` ${x.nummer}` : ""}`;
      return romp ? `${romp} · ${naam}` : naam;
    });

  it("ladetoren: een schuif per romp, en elke lade met haar romp; de nummers tellen per romp vanaf 1", () => {
    const lijst = tekst(O("ladetoren-vangers"), R("ladetoren-vangers"));
    expect(lijst.slice(0, 2)).toEqual(["Romp links", "Romp rechts"]);
    expect(lijst.slice(2, 7)).toEqual([1, 2, 3, 4, 5].map((n) => `Romp links · Lade ${n}`));
    expect(lijst.slice(7, 12)).toEqual([1, 2, 3, 4, 5].map((n) => `Romp rechts · Lade ${n}`));
    expect(lijst[12]).toBe("Lade onderin");
    expect(lijst.length).toBe(13);
  });

  it("toren met deksel: geen 'Lade 2' zonder 'Lade 1'; de klep op de bovenste bak heeft een eigen schuif", () => {
    const lijst = tekst(O("toren-deksel"), R("toren-deksel"));
    expect(lijst).toEqual(["Bak 2 · Klep", "Deksel", "Bak 1 · Lade"]);
  });

  it("zwenkniveaus: een schuif per zwenkbak, de klep, en de losse bakken met hun romp", () => {
    const lijst = tekst(O("zwenk-sier"), R("zwenk-sier"));
    expect(lijst.slice(0, 3)).toEqual(["Zwenkbak links", "Zwenkbak rechts", "Zwenkbak links · Klep"]);
    // een losse bak zonder lade heeft geen eigen beweging (Uit elkaar tilt hem): geen schuif
    expect(lijst.length).toBe(3);
  });

  it("elke schuif hoort bij een beweging van de kern; één romp: een lege lijst (de namen van vroeger, G22)", () => {
    for (const n of ["toren-deksel", "ladetoren-vangers", "zwenk-sier", "toren-bakken"] as const) {
      const r = R(n);
      for (const x of schuiven(O(n), r)) {
        if (x.soort === "lade") expect(r.lades!.some((l) => l.id === x.id), `${n} ${x.id}`).toBe(true);
        else expect(r.scharnieren!.some((s) => s.id === x.id && !s.recht), `${n} ${x.id}`).toBe(true);
      }
    }
    expect(schuiven(O("sier"), R("sier"))).toEqual([]);
    for (const k of ["box.schuif.middenLade", "box.schuif.romp"]) expect(en[k], k).toBeTruthy();
  });
});

describe("RP3 (a), RP4 (V581): één scharnier apart, en het deksel van de toren zichtbaar omhoog", () => {
  it("ladetoren: de linker romp apart; een lade van de rechter romp zet beide rompen open (de fasen blijven op orde)", () => {
    const r = R("ladetoren");
    const links = zetInFasen(r, DICHT, { scharnier: { rompLinks: 0.6 } });
    expect(links.scharnieren).toEqual({ rompLinks: 0.6, rompRechts: 0 });
    expect(Object.values(links.lades).every((x) => x === 0)).toBe(true);
    // de schuif Open – dicht volgt het verste scharnier
    expect(links.open).toBe(0.6);
    // rechts erbij: links blijft staan
    const beide = zetInFasen(r, links, { scharnier: { rompRechts: 1 } });
    expect(beide.scharnieren).toEqual({ rompLinks: 0.6, rompRechts: 1 });
    // een lade (fase 2) uit: elke romp helemaal open (LO2)
    const lade = zetInFasen(r, beide, { lades: { "rompRechts~0.0.0": 0.5 } });
    expect(lade.scharnieren).toEqual({ rompLinks: 1, rompRechts: 1 });
    // een romp weer dicht: eerst alle lades in (RP3: een latere fase is dicht)
    const dicht = zetInFasen(r, lade, { scharnier: { rompLinks: 0.5 } });
    expect(Object.values(dicht.lades).every((x) => x === 0)).toBe(true);
    expect(dicht.scharnieren).toEqual({ rompLinks: 0.5, rompRechts: 1 });
  });

  it("zwenkniveaus: één zwenkbak apart; een recht scharnier (de bak op haar arm) heeft geen eigen schuif", () => {
    const r = R("zwenk-sier");
    const s = zetInFasen(r, DICHT, { scharnier: { "zwenkLinks.arm.voor1": 1, zwenkLinks: 0.4 } });
    expect(s.scharnieren!["zwenkLinks.arm.voor1"]).toBe(1);
    expect(s.scharnieren!["zwenkRechts.arm.voor1"]).toBe(0);
    expect(s.scharnieren!.zwenkLinks).toBe(0);
  });

  it("toren: de klep apart neemt het deksel af en zet helft B open (TO2 a); de schuif Open – dicht tilt eerst het deksel", () => {
    const r = R("toren-deksel");
    const klep = zetInFasen(r, DICHT, { scharnier: { "laag2~klep.0.0.0": 0.5 } });
    expect(klep.scharnieren).toEqual({ helftB: 1, "laag2~klep.0.0.0": 0.5 });
    expect(klep.lades.deksel).toBe(1);
    // de schuif Open – dicht in drie gelijke delen: het deksel, helft B, de klep
    const op = zetInFasen(r, DICHT, { scharnieren: 0.2 });
    expect(op.lades.deksel).toBeCloseTo(0.6, 9);
    expect(op.scharnieren).toEqual({ helftB: 0, "laag2~klep.0.0.0": 0 });
    expect(op.open).toBeCloseTo(0.2, 9);
    const half = zetInFasen(r, op, { scharnieren: 0.5 });
    expect(half.lades.deksel).toBe(1);
    expect(half.scharnieren!.helftB).toBeCloseTo(0.5, 9);
    // terug naar 0: alles dicht, het deksel weer op de toren
    const terug = zetInFasen(r, half, { scharnieren: 0 });
    expect(terug.lades.deksel).toBe(0);
    expect(terug.open).toBe(0);
  });

  it("G22: een beweging zonder deksel vooraf speelt de schuif zoals altijd (ladetoren, zwenkniveaus)", () => {
    expect(zetInFasen(R("ladetoren"), DICHT, { scharnieren: 0.5 }).scharnieren).toEqual({ rompLinks: 0.5, rompRechts: 0.5 });
    const z = zetInFasen(R("zwenk-sier"), DICHT, { scharnieren: 0.75 });
    expect(z.scharnieren!["zwenkLinks.arm.voor1"]).toBe(1);
    expect(z.scharnieren!["zwenkLinks~klep.0.0.0"]).toBe(0.5);
  });
});

describe("TO2 (c), MU9 (V581): Uit elkaar tilt een losse bak niet in de bak erboven", () => {
  // vier lagen met een deksel: bak 2 en bak 4 in helft B; een losse bak in bak 2
  const o = (() => {
    const basis = voorbeeldRomp("torenDeksel");
    const vier: Ontwerp = { ...basis, parameters: { ...basis.parameters, n: { waarde: 4, bron: "gebruiker", status: "vastgezet" } } };
    return vier;
  })();

  it("hangt er een bak van dezelfde helft boven, dan stijgt de losse bak tot onder die bak (plafond); anders vrij", () => {
    // de gereedschappen weigeren een losse bak onder een bak (TO2 c): het ontwerp komt uit een bestand of van meer lagen
    const metBak = bouw(voorbeeldRomp("torenDeksel"), [[{ soort: "bak" }, "laag2~0.0.0"]]);
    const hoog: Ontwerp = { ...metBak, parameters: { ...metBak.parameters, n: { waarde: 4, bron: "gebruiker", status: "vastgezet" } } };
    const r = berekenTemplate(hoog);
    expect(r.meldingen.some((m) => m.code.startsWith("toren-torenVrijeHoogte"))).toBe(true);
    const bak = r.modulair!.rompBakken!.find((b) => b.pad === "laag2~0.0.0")!;
    expect(bak.plafond).toBeGreaterThan(bak.rand);
    const na = uitElkaar(r, r.blokken, 1);
    const top = Math.max(...na.filter((b) => b.id.startsWith("laag2~") && b.groep === "bak-los" || (b.id.startsWith("laag2~MB"))).map((b) => b.max[1]));
    const onder4 = Math.min(...r.blokken.filter((b) => b.id.startsWith("laag4~")).map((b) => b.min[1]));
    expect(Number.isFinite(top)).toBe(true);
    expect(top).toBeLessThanOrEqual(onder4 + 1e-6);
    // de bovenste bak (geen bak erboven, een deksel): geen plafond, de bak komt er helemaal uit
    const vrij = R("toren-bakken");
    expect(vrij.modulair!.rompBakken![0]!.plafond).toBeUndefined();
    void o;
  });
});

describe("LO1, GP4 (V582): de lade onderin het middendeel kan een knop krijgen", () => {
  const basis = O("ladetoren-vangers");
  const metKnop = bouw(basis, [[{ soort: "ladetoren", lade: { greep: "knop" } }, ""]]);

  it("het gereedschap zet de greep; de hoogte van het ladevak wijzigen laat de greep staan; lusje = de standaard (geen veld)", () => {
    expect(metKnop.modulair!.ladetoren!.lade).toEqual({ greep: "knop" });
    const hoger = bouw(metKnop, [[{ soort: "ladetoren", lade: { hoogte: 45 } }, ""]]);
    expect(hoger.modulair!.ladetoren!.lade).toEqual({ hoogte: 45, greep: "knop" });
    const terug = bouw(hoger, [[{ soort: "ladetoren", lade: { hoogte: 45, greep: "lusje" } }, ""]]);
    expect(terug.modulair!.ladetoren!.lade).toEqual({ hoogte: 45 });
    // het bestand leest en schrijft de greep
    const gelezen = leesOntwerp(schrijfOntwerp(metKnop));
    expect(gelezen.ok && gelezen.ontwerp.modulair?.ladetoren?.lade).toEqual({ greep: "knop" });
  });

  it("met een knop ligt het front 9,5 terug (10 + 2p − c, naar boven op 0,5): de knop blijft achter de dichte rompen", () => {
    expect(middenLadeTerug("knop")).toBe(9.5);
    expect(middenLadeTerug("lusje")).toBe(0);
    expect(middenLadeTerug(undefined)).toBe(0);
    const voor = berekenTemplate(basis);
    const na = berekenTemplate(metKnop);
    const front = (r: TemplateResultaat) => r.blokken.find((b) => b.id === "NLV2")!;
    expect(front(voor).max[2] - front(na).max[2]).toBeCloseTo(9.5, 6);
    const knop = na.blokken.find((b) => b.id === "knop.NLV2")!;
    expect(knop.volgt).toBe("NLV2");
    // de knop steekt niet voorbij de voorrand van het middendeel + c
    const rand = front(voor).max[2];
    expect(knop.max[2]).toBeLessThanOrEqual(rand + 1 + 1e-9);
    // hij schuift met de lade mee, en de lade heeft dan geen lusje
    const lade = na.lades!.find((l) => l.id === MIDDEN_LADE)!;
    expect(lade.blokken).toContain("knop.NLV2");
    expect(lade.zonderLusje).toBe(true);
    expect(voor.lades!.find((l) => l.id === MIDDEN_LADE)!.zonderLusje).toBeUndefined();
    // de stuklijst: een knop bij de hulpmiddelen, geen band voor het lusje van deze lade
    expect((na.hulpmiddelen ?? []).some((h) => h.code === "knop")).toBe(true);
    expect((voor.hulpmiddelen ?? []).some((h) => h.code === "knop")).toBe(false);
    const band = (r: TemplateResultaat) => (r.band ?? []).filter((b) => b.code === "lusje").reduce((s, b) => s + b.aantal, 0);
    expect(band(voor) - band(na)).toBe(1);
    expect(na.meldingen.map((m) => m.code)).toEqual(voor.meldingen.map((m) => m.code));
  });

  it("Opbouw toont het middendeel met zijn lade onderin en haar greep; zonder lade onderin niet", () => {
    const boom = opbouwBomen(metKnop);
    const midden = boom.kinderen.find((k) => k.soort === "middendeel")!;
    expect(midden.kinderen).toEqual([{ soort: "middenLade", greep: "knop", kinderen: [] }]);
    expect(opbouwBomen(basis).kinderen.find((k) => k.soort === "middendeel")!.kinderen[0]!.greep).toBe("lusje");
    expect(opbouwBomen(O("ladetoren")).kinderen.some((k) => k.soort === "middendeel")).toBe(false);
    expect(opbouwBomen(O("toren")).kinderen.some((k) => k.soort === "middendeel")).toBe(false);
    for (const k of ["box.opbouw.middendeel", "box.opbouw.middenLade", "box.ladetoren.greep", "box.ladetoren.greep.tip"]) expect(nl[k] && en[k], k).toBeTruthy();
  });

  it("een te korte lade door de knop is geweigerd met reden en remedie (het kader van de lade, LC6)", () => {
    const kort = pasToe(metKnop, { soort: "ladetoren", dm: 38 }, "");
    expect(isWeigering(kort)).toBe(true);
    expect(isWeigering(pasToe(basis, { soort: "ladetoren", dm: 38 }, ""))).toBe(false);
  });
});

describe("Studio.svelte: de waarschuwing assignment_value_stale", () => {
  it("de functie die Ongedaan maken het ontwerp teruggeeft, geeft de toewijzing niet terug als waarde", () => {
    const bron = readFileSync("src/boxbuilder/ui/studio/Studio.svelte", "utf8");
    expect(bron).not.toMatch(/=>\s*\(staat\.ontwerp\s*=/);
  });
});

describe("KB5 (RP4): de nieuwe standen botsen niet", () => {
  it("de ladetoren met een knop op de lade onderin: geen botsing in de hele baan", () => {
    expect(kb5Van(berekenTemplate(bouw(O("ladetoren"), [[{ soort: "ladetoren", lade: { greep: "knop" } }, ""]])))).toEqual([]);
  });
});
void standBij;

const metParam = (o: Ontwerp, naam: string, waarde: number): Ontwerp => ({ ...o, parameters: { ...o.parameters, [naam]: { waarde, bron: "gebruiker", status: "vastgezet" } } }) as Ontwerp;
const bron = (pad: string) => readFileSync(pad, "utf8");

describe("TO1 (V581): met de scharnierhoek voor noemt de tekst de kant zoals de gebruiker haar ziet", () => {
  it("de lade aan de open kant (voor) schuift met de scharnierhoek voor naar achteren uit: de tekst zegt Achter", () => {
    const o = O("toren-deksel");
    const voor = metParam(o, "scharnierhoek", 1);
    const front = (x: Ontwerp) => berekenTemplate(x).blokken.find((b) => b.id === "laag1~LV1a")!;
    // het front van de lade: scharnierhoek achter → +z (voor); scharnierhoek voor → −z (achter)
    expect(front(o).min[2]).toBeGreaterThan(0);
    expect(front(voor).max[2]).toBeLessThan(0);
    expect([gespiegeld(o), gespiegeld(voor)]).toEqual([false, true]);
    expect((["voor", "achter", "links", "rechts"] as const).map((k) => kantInBeeld(voor, k))).toEqual(["achter", "voor", "links", "rechts"]);
    expect((["voor", "achter", "links", "rechts"] as const).map((k) => kantInBeeld(o, k))).toEqual(["voor", "achter", "links", "rechts"]);
    expect((["links", "rechts", "onder", "boven"] as const).map((k) => scharnierInBeeld(voor, k))).toEqual(["rechts", "links", "onder", "boven"]);
  });
  it("elke andere doos: de kant zelf (G22)", () => {
    for (const n of ["ladetoren", "zwenk", "sier"] as const) {
      expect(gespiegeld(O(n)), n).toBe(false);
      expect(kantInBeeld(O(n), "voor")).toBe("voor");
      expect(scharnierInBeeld(O(n), "links")).toBe("links");
    }
  });
  it("de schermen gebruiken de kant in beeld voor de tekst (niet voor de keuze zelf)", () => {
    for (const pad of ["src/boxbuilder/ui/studio/Modulairpaneel.svelte", "src/boxbuilder/ui/studio/Opbouw.svelte", "src/boxbuilder/ui/studio/Studio.svelte"]) {
      const b = bron(pad);
      expect(b, pad).toContain("kantInBeeld(");
      expect(b, pad).not.toMatch(/box\.lade\.kant\.\$\{k(\.waarde|\.kant \?\? "voor")?\}/);
    }
  });
});

describe("TO2, MR22 (V583): een keuze van de toren die TO2 breekt, is geweigerd met reden en remedie", () => {
  const o = O("toren-deksel");
  it("dak in plaats van deksel met een klep op de bovenste bak: geweigerd (torenKlepDak); de helft van bak 1 met een lade: torenLadeLaag", () => {
    expect(torenKeuzeFout(o, "bovenkant", 0)).toMatchObject({ code: "torenKlepDak", waarden: { bak: 2 } });
    expect(torenKeuzeFout(o, "helft1", 1)).toMatchObject({ code: "torenLadeLaag", waarden: { bak: 1 } });
  });
  it("een keuze die niets breekt, een maat en een andere basis: geen weigering", () => {
    expect(torenKeuzeFout(o, "bovenkant", 1)).toBeUndefined();
    expect(torenKeuzeFout(o, "scharnierhoek", 1)).toBeUndefined();
    expect(torenKeuzeFout(o, "helft1", 0)).toBeUndefined();
    expect(torenKeuzeFout(O("toren"), "bovenkant", 1)).toBeUndefined();
    // een maat gaat door, met de melding (MR22)
    expect(torenKeuzeFout(o, "hb", 20)).toBeUndefined();
    expect(torenKeuzeFout(O("zwenk"), "bovenkant", 0)).toBeUndefined();
  });
  it("het paneel van de toren vraagt het de kern en zet de tekst onder de keuze", () => {
    const b = bron("src/boxbuilder/ui/Bakkentorenpaneel.svelte");
    // (0.9.7, stap D, V830: de vraag aan de kern en de tekst staan in namen.ts: ook het paneel Deellijn en de optiezone gebruiken ze)
    expect(b).toContain("torenKeuzeTekst(");
    expect(bron("src/boxbuilder/ui/namen.ts")).toContain("torenKeuzeFout(");
    expect(b).toContain("data-toren-keuze-fout");
    for (const t of [nl, en]) expect(t["box.toren.keuzeBreekt"]).toContain("{reden}");
  });
});

describe("ZN1 (V584): de hoogte van de zwenkbakken heeft een grens naar boven: de lengte van de bak", () => {
  const o = O("zwenk");
  it("de Zwenkdoos: ten hoogste 121 (Li 117 + 2 × 2); 500 en 121,5 geweigerd met reden en remedie, 121 mag", () => {
    expect(zwenkHoogsteBak(o)).toBe(121);
    for (const hb of [500, 121.5]) {
      const w = pasToe(o, { soort: "zwenk", hb }, "");
      expect(isWeigering(w) && [w.reden, w.remedie, w.waarden?.max]).toEqual(["weiger.zwenkHoog.reden", "weiger.zwenkHoog.remedie", 121]);
    }
    expect(isWeigering(pasToe(o, { soort: "zwenk", hb: 121 }, ""))).toBe(false);
    expect(zwenkFouten(o).some((f) => f.code === "zwenkHoog")).toBe(false);
  });
  it("uit een bestand: gemeld met de grens en de remedie; de bakken worden wel gebouwd", () => {
    const hoog = { ...o, modulair: { ...o.modulair!, zwenk: { ...o.modulair!.zwenk, hb: 500 } } } as Ontwerp;
    const r = berekenTemplate(hoog);
    const m = r.meldingen.find((x) => x.code === "zwenk-zwenkHoog");
    expect(m?.waarden).toMatchObject({ hoogte: 500, max: 121 });
    expect(r.blokken.some((b) => b.id === "zwenkLinks~A")).toBe(true);
    for (const t of [nl, en]) for (const k of ["weiger.zwenkHoog.reden", "weiger.zwenkHoog.remedie", "melding.zwenk-zwenkHoog"]) expect(t[k], k).toContain("{max}");
  });
});

describe("SI3 (V581): het grijze Etiketvak zegt wat kan", () => {
  it("toren: geen wand van de bak is vrij en een frontplaat kan niet: de remedie zegt dat (niet 'Kies een andere wand' of 'Kies een frontplaat')", () => {
    const k = etiketKeuzes(O("toren-deksel"), "laag1~0.0.0")!;
    expect(k.kanten.map((x) => x.weigering?.remedie)).toEqual(Array(4).fill("weiger.etiketWand.remedie.geen"));
    expect(k.front?.weigering?.remedie).toBe("weiger.etiketFront.remedie.geen");
    for (const t of [nl, en]) for (const s of ["weiger.etiketWand.remedie.geen", "weiger.etiketFront.remedie.geen"]) expect(t[s], s).toBeTruthy();
  });
  it("ligt het niet aan een ander deel voor de wand, dan blijft de remedie van de wand die niet kan (zwenkbak)", () => {
    const k = etiketKeuzes(O("zwenk"), "zwenkLinks~0.0.0")!;
    // de standaard past niet op de lage wand (etiketPast: "Kies een kleiner etiketvak"): die remedie blijft
    expect(k.kanten.some((x) => x.weigering?.reden === "weiger.etiketPast.reden")).toBe(true);
    expect(k.kanten.every((x) => x.weigering?.remedie !== "weiger.etiketWand.remedie.geen")).toBe(true);
  });
});

describe("MU13 (V581): de naam van Ongedaan maken na Vakken", () => {
  const ruimte = (vakken: number) => ({ vakindeling: { rijen: [{ vakken: Array.from({ length: vakken }, () => ({ aandeel: 1 })) }] }, inhoud: {} });
  it("een andere vakindeling van een ruimte die er al was: ja, ook in een romp; een nieuwe ruimte of andere inhoud: nee", () => {
    expect(vakkenVeranderd({ basis: "toren", ruimte: ruimte(1) }, { basis: "toren", ruimte: ruimte(2) })).toBe(true);
    expect(vakkenVeranderd({ ruimte: ruimte(1), rompen: { laag2: { ruimte: ruimte(1) } } }, { ruimte: ruimte(1), rompen: { laag2: { ruimte: ruimte(2) } } })).toBe(true);
    // RP1, V831 (0.9.7, stap D): een lege romp staat niet in het veld rompen: krijgt zij alleen vakken, dan is het "Vakken"
    expect(vakkenVeranderd({ ruimte: ruimte(1) }, { ruimte: ruimte(1), rompen: { laag2: { ruimte: ruimte(2) } } })).toBe(true);
    expect(vakkenVeranderd({ ruimte: ruimte(1) }, { ruimte: ruimte(1), rompen: { laag2: { ruimte: { ...ruimte(2), inhoud: { "0.0": [{}] } } } } })).toBe(false);
    expect(vakkenVeranderd({ ruimte: ruimte(2) }, { ruimte: { ...ruimte(2), inhoud: { "0.0": [{}] } } })).toBe(false);
    expect(vakkenVeranderd(undefined, { ruimte: ruimte(2) })).toBe(false);
  });
});

describe("MO1, LO1 (V581): Maten tonen op de romp waarin gewerkt wordt", () => {
  it("ladetoren: in de rechter romp liggen de maatlijnen op de rechter romp (gespiegeld om het midden); in de linker en bij een andere basis blijven zij", () => {
    const o = O("ladetoren");
    const r = R("ladetoren");
    const plan = r.modulair!.ladetoren!;
    const [links, rechts] = plan.rompen;
    const maten = [{ van: [0, 0, 0] as [number, number, number], naar: [10, 0, 0] as [number, number, number] }];
    expect(matenOpRomp(o, r, maten, links!.romp)).toBe(maten);
    expect(matenOpRomp(o, r, maten, null)).toBe(maten);
    const op = matenOpRomp(o, r, maten, rechts!.romp)[0]!;
    expect(op.van).not.toEqual(maten[0]!.van);
    // dezelfde lengte, op de andere romp
    expect(Math.hypot(op.naar![0] - op.van![0], op.naar![1] - op.van![1], op.naar![2] - op.van![2])).toBeCloseTo(10, 6);
    expect(matenOpRomp(O("zwenk"), R("zwenk"), maten, "zwenkRechts")).toBe(maten);
  });
});

describe("RP5, MR22 (V581): een melding van een romp noemt haar romp", () => {
  it("ladetoren: een melding uit de rechter romp draagt de naam van die romp", () => {
    // een lade te veel voor de hoogte: het kader van de lade breekt in de rechter romp
    const o = O("ladetoren");
    const klein = metParam(o, "Hi", 60);
    const r = berekenTemplate(klein);
    expect(r.meldingen.length).toBeGreaterThan(0);
    expect(r.meldingen.some((m) => m.rompen?.length)).toBe(true);
    for (const t of [nl, en]) for (const k of ["box.melding.metRomp", "box.melding.kaderRemedie"]) expect(t[k], k).toBeTruthy();
  });
});

describe("G22 (V581): Esc bij één romp zoals in 0.9.5; de gum en de modules zeggen wat zij doen", () => {
  it("Esc legt bij één romp alleen Niveau en Bak weg, bij meer rompen elk modulair gereedschap", () => {
    expect(bron("src/boxbuilder/ui/studio/Studio.svelte")).toContain('meerRompen(staat.ontwerp) ? IS_MODULAIR_GEREEDSCHAP(keuze) : keuze === "niveau" || keuze === "bak"');
  });
  it("de hulptekst van de gum bij meer rompen noemt de module; de oude tekst blijft (G22)", () => {
    expect(nl["box.hulp.gum"]).toBe("Klik op een vlak: niet bekleden");
    for (const t of [nl, en]) for (const k of ["box.hulp.gumModulair", "box.gum.uitlegModulair"]) expect(t[k], k).toBeTruthy();
    expect(bron("src/boxbuilder/ui/studio/Studio.svelte")).toContain('"box.hulp.gumModulair"');
  });
  it("de tip van een eigen module begint met haar hele naam", () => {
    expect(bron("src/boxbuilder/ui/studio/EigenModules.svelte")).toContain("data-tip={`${m.naam} · ");
  });
});

describe("27.32, V581–V584: de teksten en de getallen van de rijen tegen de teksten en de kern", () => {
  const heel = bron("docs/Boxbuilder – bekleedregels kartonnage.md");
  const h2732 = heel.slice(heel.indexOf("### 27.32"));
  const rij = (v: string) => h2732.split(/\r?\n/).find((r) => r.startsWith(`| ${v} |`)) ?? "";
  const zin = (sleutel: string) => nl[sleutel]!.replace(/\.$/, "");
  it("V581: de remedies van het etiketvak en de namen van de schuiven staan letterlijk in de rij", () => {
    const r = rij("V581");
    expect(r).toMatch(/^\| V581 \| Stap D; akkoord bij STOP 2\./);
    for (const k of ["weiger.etiketWand.remedie.geen", "weiger.etiketFront.remedie.geen"]) expect(r, k).toContain(`"${zin(k)}"`);
    expect(r).toContain(`"${nl["box.schuif.middenLade"]}"`);
    expect(r).toContain(`"${nl["bb.groep.romp"]}"`);
  });
  it("V582: 9,5 is wat de kern rekent; V584: 121 en de teksten van zwenkHoog; V583: de tekst van de weigering", () => {
    expect(rij("V582")).toContain(`${String(middenLadeTerug("knop")).replace(".", ",")} terug`);
    expect(middenLadeTerug("knop")).toBe(9.5);
    expect(middenLadeTerug("lusje")).toBe(0);
    const r = rij("V584");
    expect(r).toContain(`reden "${zin("weiger.zwenkHoog.reden")}"`);
    expect(r).toContain(`remedie "${zin("weiger.zwenkHoog.remedie")}"`);
    expect(r).toContain(`= ${zwenkHoogsteBak(O("zwenk"))} lang`);
    expect(rij("V583")).toContain(`"${nl["box.toren.keuzeBreekt"]}"`);
    expect(rij("V583")).toContain(`"${zin("weiger.torenKlepDak.reden")}"`);
    expect(rij("V583")).toContain(`"${zin("weiger.torenLadeLaag.reden")}"`);
  });
});

// 27.32, V621 (O-096-26, besluit van de gebruiker bij STOP 2): DK7 staat ook bij één romp in het venster Meldingen
describe("V621, V576 (3), DK7: 'niet bereikbaar' ook bij een doos met één romp in het venster Meldingen", () => {
  const bestand = (): Ontwerp => {
    const gelezen = leesOntwerp(readFileSync("tests/fixtures/0.9.6/een-romp-onbereikbaar.boxbuilder", "utf8"));
    if (!gelezen.ok) throw new Error(JSON.stringify(gelezen.fouten));
    return gelezen.ontwerp;
  };
  it("de Ladedoos zonder de lade in vak 3: precies die melding", () => {
    const o = bestand();
    expect(kernMeldingenVan(o, berekenTemplate(o).meldingen).map((m) => m.code)).toEqual(["niet-bereikbaar"]);
  });
  it("één romp: een andere melding van de kern en een melding over het materiaal komen er niet bij; meer rompen: alles behalve het materiaal", () => {
    const m = [{ code: "niet-bereikbaar" }, { code: "ladeInhoud" }, { code: "kromTrekken" }];
    expect(kernMeldingenVan(bestand(), m).map((x) => x.code)).toEqual(["niet-bereikbaar"]);
    expect(kernMeldingenVan(voorbeeldRomp("toren"), m).map((x) => x.code)).toEqual(["niet-bereikbaar", "ladeInhoud"]);
  });
});
