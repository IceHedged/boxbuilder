// H29, bouwplan 0.8.7 stap F: de bediening van de inzet (MU34–MU39, MU43–MU45). Het deel zonder DOM: het icoon, het
// register, de keuze van het vouwkarton, de bibliotheek en het bewerkmodel van de uitsnede-editor (MU36–MU38).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { GEREEDSCHAP_MODULE, moduleStatus, zichtbareGereedschappen } from "../src/boxbuilder/kern/modulair/register";
import { pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { celOp, inzetIn } from "../src/boxbuilder/kern/modulair/boom";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { bibliotheekSchema, voegBibliotheekPapierToe, type PapierRegel } from "../src/boxbuilder/kern/papierbibliotheek";
import { vouwkartonVan } from "../src/boxbuilder/kern/vouwkarton";
import {
  begin,
  doe,
  foutenPerUitsnede,
  metVoorwerp,
  nieuweUitsnede,
  ongedaan,
  opnieuw,
  sleepGreep,
  veelhoekUit,
  verplaats,
  verplaatsPunt,
  verwijderPunt,
  voegPuntIn,
  vouwkartonKeuzes,
  zetMaat,
} from "../src/boxbuilder/kern/modulair/uitsnede-bewerking";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Voorwerp } from "../src/boxbuilder/kern/bouwstenen/inzet";

const pasToeOk = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const n = pasToe(o, g, pad);
  if ("reden" in n) throw new Error(`geweigerd: ${n.reden}`);
  return n;
};
const FLESJE: Voorwerp = { id: "flesje", naam: "Flesje", vorm: "afgerond", l: 120, b: 40, h: 24 };
const vlak = { lengte: 190, breedte: 120 };
const cel = { lengte: 199.6, breedte: 129.6, hoogte: 69.8 };

describe("MU34: het gereedschap Inzet", () => {
  it("het icoon inzet staat in img/icons/ui, gelijk aan het goedgekeurde voorstel (IC1–IC3)", () => {
    const bron = readFileSync("docs/ui-mockup-modulair/iconen-085.js", "utf8");
    const json = bron.slice(bron.indexOf("{"), bron.lastIndexOf("}") + 1);
    const ic = JSON.parse(json) as Record<string, string>;
    expect(readFileSync("img/icons/ui/inzet.svg", "utf8").trim()).toBe(ic.inzet);
  });
  it("de inzet is vrij (AR4); het gereedschap Inzet staat in het venster, ook zonder ?proef=1", () => {
    expect(moduleStatus("inzet")).toBe("vrij");
    expect(GEREEDSCHAP_MODULE.inzet).toEqual(["inzet"]);
    expect(zichtbareGereedschappen(false)).toContain("inzet");
  });
  it("elk gereedschap van een module heeft een hulptekst in de statusbalk (box.hulp.*, nl en en)", () => {
    const nl = JSON.parse(readFileSync("src/i18n/nl.json", "utf8")) as Record<string, string>;
    const en = JSON.parse(readFileSync("src/i18n/en.json", "utf8")) as Record<string, string>;
    for (const g of Object.keys(GEREEDSCHAP_MODULE)) {
      expect(nl[`box.hulp.${g}`], g).toBeTruthy();
      expect(en[`box.hulp.${g}`], g).toBeTruthy();
    }
  });
});

describe("MU35, MU39: het vouwkarton van de inzet", () => {
  const o = pasToeOk(voorbeeld("leeg"), { soort: "inzet" }, "0.0.0");
  it("MD21: inzetMateriaal zet de naam van het vouwkarton; null = de standaard", () => {
    const met = pasToeOk(o, { soort: "inzetMateriaal", materiaal: "Grijs vouwkarton" }, "0.0.0");
    expect(inzetIn(celOp(met.modulair!, "0.0.0")!.niveau)!.materiaal).toBe("Grijs vouwkarton");
    const terug = pasToeOk(met, { soort: "inzetMateriaal", materiaal: null }, "0.0.0");
    expect(inzetIn(celOp(terug.modulair!, "0.0.0")!.niveau)!.materiaal).toBeUndefined();
  });
  it("MU39: de papierbibliotheek kent de soort vouwkarton; in het ontwerp krijgt hij de dikte en het gewicht van de standaard", () => {
    const regel: PapierRegel = { id: "vk1", naam: "Grijs vouwkarton", breedte: 700, hoogte: 1000, soort: "vouwkarton", kleur: "#dddddd", origineel: "a.png", werkbeeld: "b.png", toegevoegd: "2026-12-08" };
    expect(bibliotheekSchema.safeParse({ versie: 1, papieren: [regel] }).success).toBe(true);
    const { ontwerp } = voegBibliotheekPapierToe(o, regel);
    const p = vouwkartonVan(ontwerp, "Grijs vouwkarton");
    expect(p.soort).toBe("vouwkarton");
    expect(p.dikte).toBe(0.5);
    expect(p.vellen[0]).toMatchObject({ breedte: 700, hoogte: 1000 });
  });
  it("MU35: de keuzes: de standaard, het vouwkarton in het ontwerp en dat in de bibliotheek (geen papier)", () => {
    const regels: PapierRegel[] = [
      { id: "vk1", naam: "Grijs vouwkarton", breedte: 700, hoogte: 1000, soort: "vouwkarton", kleur: "#dddddd", origineel: "a", werkbeeld: "b", toegevoegd: "x" },
      { id: "p1", naam: "Marmer", breedte: 500, hoogte: 700, soort: "papier", kleur: "#aa0000", origineel: "a", werkbeeld: "b", toegevoegd: "x" },
    ];
    expect(vouwkartonKeuzes(o, regels).map((k) => k.naam)).toEqual(["Vouwkarton 350 g", "Grijs vouwkarton"]);
  });
});

describe("MU36: het bewerkmodel van de uitsnede-editor", () => {
  it("een nieuwe vorm komt in het midden van het plateau", () => {
    for (const v of ["rechthoek", "afgerond", "cirkel", "ovaal"] as const) {
      const u = nieuweUitsnede(v, vlak);
      expect([u.vorm, u.x, u.y, u.soort]).toEqual([v, 95, 60, "open"]);
      expect(u.l).toBeLessThanOrEqual(vlak.lengte / 2);
    }
    expect(nieuweUitsnede("cirkel", vlak).l).toBe(nieuweUitsnede("cirkel", vlak).b);
    expect(nieuweUitsnede("afgerond", vlak).straal).toBe(5);
  });
  it("slepen verplaatst; een greep verandert de maat, de andere rand blijft staan", () => {
    const u = nieuweUitsnede("rechthoek", vlak);
    expect(verplaats(u, 10, -5)).toMatchObject({ x: 105, y: 55 });
    const r = sleepGreep(u, "rechts", 10);
    expect([r.l, r.x]).toEqual([u.l + 10, u.x + 5]);
    const a = sleepGreep(u, "achter", 6);
    expect([a.b, a.y]).toEqual([u.b + 6, u.y + 3]);
    // niet kleiner dan 2
    expect(sleepGreep(u, "links", -500).l).toBe(2);
  });
  it("de getallen: x, y, lengte, breedte, straal, draai, speling; een maat van een uitsnede met voorwerp geeft haar vrij (IZ5)", () => {
    const u = metVoorwerp(nieuweUitsnede("rechthoek", vlak), FLESJE);
    expect([u.vorm, u.l, u.b, u.speling, u.x]).toEqual(["afgerond", 122, 42, 1, 95]);
    expect(zetMaat(u, "speling", 2)).toMatchObject({ l: 124, b: 44, speling: 2 });
    const vrij = zetMaat(u, "l", 130);
    expect([vrij.l, vrij.speling, vrij.voorwerp?.id]).toEqual([130, undefined, "flesje"]);
    expect(zetMaat(u, "draai", 90).draai).toBe(90);
    expect(zetMaat(u, "x", 40).x).toBe(40);
  });
  it("Ctrl + Z en Ctrl + Y: ongedaan maken en opnieuw", () => {
    let b = begin([]);
    b = doe(b, [nieuweUitsnede("cirkel", vlak)]);
    b = doe(b, [verplaats(b.nu[0]!, 10, 0)]);
    b = ongedaan(b);
    expect(b.nu[0]!.x).toBe(95);
    b = ongedaan(b);
    expect(b.nu).toEqual([]);
    expect(ongedaan(b)).toBe(b);
    b = opnieuw(opnieuw(b));
    expect(b.nu[0]!.x).toBe(105);
    // een nieuwe handeling wist de toekomst
    b = doe(ongedaan(b), []);
    expect(opnieuw(b)).toBe(b);
  });
  it("IZ8: een controle die faalt, hoort bij haar uitsnede (de editor kleurt haar)", () => {
    const a = nieuweUitsnede("rechthoek", vlak);
    const b = verplaats(a, 4, 0);
    const rand = { ...nieuweUitsnede("cirkel", vlak), x: 3 };
    const f = foutenPerUitsnede(cel, {}, [a, b, rand]);
    expect(f.per[0]).toContain("inzetOverlap");
    expect(f.per[1]).toContain("inzetOverlap");
    expect(f.per[2]).toContain("inzetRand");
    expect(f.alle.map((x) => x.code)).toEqual(expect.arrayContaining(["inzetOverlap", "inzetRand"]));
    expect(foutenPerUitsnede(cel, {}, [a]).per).toEqual([[]]);
  });
});

describe("MU37: de veelhoek", () => {
  const punten: [number, number][] = [[60, 40], [120, 40], [90, 90]];
  it("de punten (in het plateau) geven een veelhoek met het midden van de omvattende rechthoek", () => {
    const u = veelhoekUit(punten);
    expect([u.vorm, u.x, u.y, u.l, u.b, u.soort]).toEqual(["veelhoek", 90, 65, 60, 50, "open"]);
    expect(u.punten).toEqual([[-30, -25], [30, -25], [0, 25]]);
  });
  it("een punt slepen, een punt invoegen op een lijn, een punt weghalen (ten minste 3)", () => {
    const u = veelhoekUit(punten);
    expect(verplaatsPunt(u, 2, [90, 100]).b).toBe(60);
    const v = voegPuntIn(u, 0, [90, 30]);
    expect(v.punten).toHaveLength(4);
    expect(v.y).toBe(60);
    expect(verwijderPunt(v, 1).punten).toHaveLength(3);
    expect(verwijderPunt(u, 0)).toBe(u);
  });
});

import { celVanBlok } from "../src/boxbuilder/kern/modulair/bediening";
import { gumDoel } from "../src/boxbuilder/kern/modulair/gereedschap";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";

describe("MU34, MU43: de inzet in het venster", () => {
  const o = pasToeOk(voorbeeld("leeg"), { soort: "inzet" }, "0.0.0");
  const r = berekenTemplate(o);
  it("een klik op een blok van de inzet hoort bij haar cel (de gum haalt haar weg)", () => {
    const id = r.modulair!.inzetten![0]!.exemplaren[0]!.blokken[0]!;
    expect(celVanBlok(r, id)).toBe("0.0.0");
    expect(gumDoel(o, "0.0.0")).toBe("inzet");
  });
  it("MU43: uit elkaar gaat de inzet recht omhoog, na de dekseltjes en kleppen", () => {
    const l = r.lades!.find((x) => x.id === "inzet.0.0.0")!;
    expect(l.richting).toEqual([0, 1, 0]);
    expect(l.naDeksel).toBe(true);
  });
});

import { palet } from "../src/boxbuilder/kern/bekleding/palet";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";

describe("MU39, MU45: vouwkarton is geen papier", () => {
  it("vouwkarton uit de bibliotheek staat niet in het palet en niet in de papierlijst (het heeft zijn eigen groep)", () => {
    const regel: PapierRegel = { id: "vk1", naam: "Grijs vouwkarton", breedte: 700, hoogte: 1000, soort: "vouwkarton", kleur: "#dddddd", origineel: "a", werkbeeld: "b", toegevoegd: "x" };
    const o = voegBibliotheekPapierToe(pasToeOk(voorbeeld("leeg"), { soort: "inzet" }, "0.0.0"), regel).ontwerp;
    expect(palet(o).map((p) => p.naam)).not.toContain("Grijs vouwkarton");
    expect(berekenPapier(o, berekenTemplate(o)).map((p) => p.papier.naam)).not.toContain("Grijs vouwkarton");
  });
});

import { opbouwBoom, type OpbouwKnoop } from "../src/boxbuilder/kern/modulair/plaats";

describe("MU44: Opbouw toont de inzet en haar uitsnedes", () => {
  it("niveau → inzet → uitsnedes (vorm en soort)", () => {
    const o = pasToeOk(pasToeOk(voorbeeld("leeg"), { soort: "inzet" }, "0.0.0"), { soort: "uitsnedes", uitsnedes: [nieuweUitsnede("cirkel", vlak), { ...nieuweUitsnede("rechthoek", vlak), x: 40, soort: "lippen" }] }, "0.0.0");
    const alle: OpbouwKnoop[] = [];
    const loop = (k: OpbouwKnoop) => (alle.push(k), k.kinderen.forEach(loop));
    loop(opbouwBoom(o));
    const inzet = alle.find((k) => k.soort === "inzet")!;
    expect(inzet.pad).toBe("0.0.0");
    expect(inzet.kinderen.map((k) => [k.soort, k.vorm, k.uitsnede])).toEqual([["uitsnede", "cirkel", "open"], ["uitsnede", "rechthoek", "lippen"]]);
  });
});

import { STANDAARD_VOORWERPEN, verwijderVoorwerp, voegVoorwerpToe, wijzigVoorwerp } from "../src/boxbuilder/kern/voorwerpen";

describe("MU38: de voorwerpenlijst (toevoegen, wijzigen, verwijderen)", () => {
  it("een nieuw voorwerp krijgt een eigen id; wijzigen houdt het id; verwijderen haalt het weg", () => {
    let l = voegVoorwerpToe([...STANDAARD_VOORWERPEN], { naam: "Potje", vorm: "cirkel", l: 30, b: 30, h: 20 });
    expect(l.map((v) => v.id)).toEqual(["flesje", "potje"]);
    l = voegVoorwerpToe(l, { naam: "Potje", vorm: "cirkel", l: 40, b: 40, h: 20 });
    expect(l.map((v) => v.id)).toEqual(["flesje", "potje", "potje-2"]);
    l = wijzigVoorwerp(l, "potje", { l: 32, b: 32 });
    expect(l[1]).toMatchObject({ id: "potje", l: 32, b: 32, naam: "Potje" });
    expect(verwijderVoorwerp(l, "flesje").map((v) => v.id)).toEqual(["potje", "potje-2"]);
  });
  it("een cirkel heeft gelijke lengte en breedte", () => {
    const l = wijzigVoorwerp([...STANDAARD_VOORWERPEN], "flesje", { vorm: "cirkel" });
    expect([l[0]!.l, l[0]!.b]).toEqual([120, 120]);
  });
});
