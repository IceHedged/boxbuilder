// Bouwplan 0.8.6, stap G: de bediening van plak 1 en 2 (hoofdstuk 8: MU14–MU17, MU19–MU24, MU29–MU32) en de modules
// van D, E en F naar `vrij` (W4). Wat de UI van de kern vraagt, zonder DOM: het register, de keuzes van de optiezone met
// hun weigering (MB2), de rand van een klep, het doel van Vakken, Opbouw en Uit elkaar. Elke keuze gaat door `pasToe`.
import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { celOp } from "../src/boxbuilder/kern/modulair/boom";
import { isWeigering, pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { dekPlaat } from "../src/boxbuilder/kern/modulair/cellen";
import { greepEigenaar, opbouwBoom, type OpbouwKnoop } from "../src/boxbuilder/kern/modulair/plaats";
import { GEREEDSCHAP_MODULE, MODULES, zichtbareGereedschappen, type RegisterRegel } from "../src/boxbuilder/kern/modulair/register";
import { contractFouten, type ContractOmgeving } from "../src/boxbuilder/kern/modulair/contract";
import { dekSchakelaar, dragerKeuzes, greepCel, greepKeuzes, klepGereedschap, klepKant, ladeKanten, openDeel, vakkenDoel } from "../src/boxbuilder/kern/modulair/bediening";
import { VOORBEELDEN } from "../src/boxbuilder/kern/modulair/voorbeeld-bomen";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const plan = (o: Ontwerp) => berekenTemplate(o).modulair!;
const omgeving: ContractOmgeving = {
  heeftTekst: (taal, s) => Object.hasOwn(taal === "nl" ? nl : en, s),
  bestaat: (p) => existsSync(p),
};
/** De knopen van een soort in de boom van Opbouw. */
const knopen = (k: OpbouwKnoop, soort: string): OpbouwKnoop[] => [...(k.soort === soort ? [k] : []), ...k.kinderen.flatMap((x) => knopen(x, soort))];

describe("W4, MU14: de modules van D, E en F zijn vrij; het venster toont hun gereedschappen", () => {
  it("W4: het register heeft dek, lade en klep, elk vrij en volgens het contract (AR3)", () => {
    expect(MODULES.map((m) => [m.soort.id, m.status])).toEqual([
      ["steun", "vrij"],
      ["losseBak", "vrij"],
      ["dek", "vrij"],
      ["lade", "vrij"],
      ["klep", "vrij"],
      ["deurtje", "vrij"],
      // bouwplan 0.8.7 (AR4): een nieuwe module begint als proef; de inzet is vrij sinds stap F (MU34–MU45)
      ["inzet", "vrij"],
      // bouwplan 0.9, ronde 0.9.2 (V330): de losse wand, vrij sinds stap D (de bediening, W16)
      ["losseWand", "vrij"],
      // bouwplan 0.9, ronde 0.9.3 (0.9.4, BE1–BE5): het plateau van grijsbord, vrij sinds stap D (de bediening, W16)
      ["plateau", "vrij"],
    ]);
    for (const id of ["dek", "lade", "klep", "deurtje"]) expect(contractFouten(MODULES.find((m) => m.soort.id === id)!.soort, omgeving), id).toEqual([]);
  });
  it("MU14, MU15, MU16, MU18, MU19: Niveau, Bak, Lade, Klep, Deurtje en Greep; Greep hoort bij elke module met een greep", () => {
    expect(GEREEDSCHAP_MODULE).toEqual({ niveau: ["steun"], bak: ["losseBak"], lade: ["lade"], klep: ["klep"], deur: ["deurtje"], greep: ["lade", "klep", "deurtje"], inzet: ["inzet"], plateau: ["plateau"], dikte: ["steun", "losseBak", "lade", "dek", "klep", "deurtje"] }); // + Dikte (0.9.2, DI5); + Plateau (0.9.4, BE1)
    expect(zichtbareGereedschappen(false)).toEqual(["niveau", "bak", "lade", "klep", "deur", "greep", "inzet", "plateau", "dikte"]);
    // een proefmodule: haar gereedschap alleen met ?proef=1; Greep blijft zolang één van zijn modules vrij is
    const proef: RegisterRegel[] = MODULES.map((m) => (m.soort.id === "lade" ? { ...m, status: "proef" } : m));
    expect(zichtbareGereedschappen(false, proef)).toEqual(["niveau", "bak", "klep", "deur", "greep", "inzet", "plateau", "dikte"]);
    expect(zichtbareGereedschappen(true, proef)).toEqual(["niveau", "bak", "lade", "klep", "deur", "greep", "inzet", "plateau", "dikte"]);
    const geen: RegisterRegel[] = MODULES.map((m) => (m.soort.id === "lade" || m.soort.id === "klep" ? { ...m, status: "proef" } : m));
    expect(zichtbareGereedschappen(false, geen)).toEqual(["niveau", "bak", "deur", "greep", "inzet", "plateau", "dikte"]);
  });
});

describe("MU15: Lade: de kanten in de optiezone, grijs met de reden (LC1, MR26)", () => {
  it("MU15: Sieradendoos, de cel met de lade: voor is aan; achter is grijs (de rug van de kast, LC1 b)", () => {
    const o = voorbeeld("sieradendoos");
    const k = ladeKanten(o, "0.0.0");
    expect(k.map((x) => x.waarde)).toEqual(["voor", "rechts", "achter", "links"]);
    expect(k.find((x) => x.waarde === "voor")).toMatchObject({ aan: true });
    expect(k.find((x) => x.waarde === "achter")?.weigering?.reden).toBe("weiger.ladeKast.reden");
    // een kant die kan, geeft het gereedschap Lade met die kant (MK4: door pasToe)
    const rechts = k.find((x) => x.waarde === "rechts")!;
    expect(rechts.weigering).toBeUndefined();
    expect(rechts.gereedschap).toEqual({ soort: "lade", kant: "rechts" });
  });
});

describe("MU16: Klep: een klik op de cel geeft een klep met het scharnier achter; een klik op een rand kiest de scharnierzijde", () => {
  it("MU16: de rand onder de muis (binnen een vijfde van de kleinste maat van de cel); midden in de cel: geen rand", () => {
    const o = voorbeeld("theedoos");
    const c = plan(o).cellen.find((x) => x.pad === "0.0.0")!;
    const [x0, , z0] = c.min;
    const [x1, , z1] = c.max;
    const mx = (x0 + x1) / 2;
    const mz = (z0 + z1) / 2;
    expect(klepKant(plan(o), "0.0.0", mx, mz)).toBeUndefined();
    expect(klepKant(plan(o), "0.0.0", mx, z0 + 1)).toBe("achter");
    expect(klepKant(plan(o), "0.0.0", mx, z1 - 1)).toBe("voor");
    expect(klepKant(plan(o), "0.0.0", x0 + 1, mz)).toBe("links");
    expect(klepKant(plan(o), "0.0.0", x1 - 1, mz)).toBe("rechts");
  });
  it("MU16: Klep · Dekseltje · Dicht; het scharnier achter is de standaard (geen veld, G11); de greep blijft", () => {
    const leeg = voorbeeld("leeg");
    expect(klepGereedschap(leeg, "0.0.0", "klep")).toEqual({ soort: "dek", dek: { soort: "klep" } });
    expect(klepGereedschap(leeg, "0.0.0", "klep", "links")).toEqual({ soort: "dek", dek: { soort: "klep", kant: "links" } });
    expect(klepGereedschap(leeg, "0.0.0", "vast")).toEqual({ soort: "dek", dek: { soort: "vast" } });
    // de Theedoos: een dekseltje met de greep knop wordt een klep met de greep knop
    const thee = pasToe(voorbeeld("theedoos"), { soort: "greep", greep: "knop" }, "0.0.0") as Ontwerp;
    expect(klepGereedschap(thee, "0.0.0", "klep", "rechts")).toEqual({ soort: "dek", dek: { soort: "klep", greep: "knop", kant: "rechts" } });
    // een dicht dek heeft geen greep en geen scharnier (KP2, KP3)
    expect(klepGereedschap(thee, "0.0.0", "vast")).toEqual({ soort: "dek", dek: { soort: "vast" } });
  });
});

describe("MU17: Bovenkant dicht en Tussenbodem: een schakelaar per cel", () => {
  it("MU17: het bovenste niveau: Bovenkant dicht; een lager niveau: Tussenbodem; met de reden als het niet kan", () => {
    const sier = voorbeeld("sieradendoos");
    // niveau 1 (de lade): een tussenbodem, aan; uitzetten weigert (LC2: boven een lade ligt altijd een vast dek)
    const tb = dekSchakelaar(sier, "0.0.0")!;
    expect(tb).toMatchObject({ waarde: "tussenbodem", aan: true, gereedschap: { soort: "dek", dek: null } });
    expect(tb.weigering?.reden).toBe("weiger.ladeDek.reden");
    // niveau 2 (de losse bak, het bovenste niveau): bovenkant dicht, uit
    const dicht = dekSchakelaar(sier, "0.0.1")!;
    expect(dicht).toMatchObject({ waarde: "dicht", aan: false, gereedschap: { soort: "dek", dek: { soort: "vast" } } });
    expect(dicht.weigering).toBeUndefined();
    // een dekseltje telt niet als dicht: de schakelaar maakt er een dichte bovenkant van
    expect(dekSchakelaar(voorbeeld("theedoos"), "0.0.0")).toMatchObject({ waarde: "dicht", aan: false });
  });
});

describe("MU19: Greep: de cel met een greep onder de muis", () => {
  it("MU19: van de cellen onder de muis de eerste met een lade, dekseltje, klep of (stap K) losse bak; anders geen", () => {
    const sier = voorbeeld("sieradendoos");
    // GP1 (stap K): de losse bak in 0.0.1 heeft nu ook een greep (lussen · duimuitsparing · geen): de binnenste eerst
    expect(greepCel(sier, ["0.0.1/0.0.0", "0.0.1", "0.0.0"])).toBe("0.0.1");
    expect(greepCel(sier, ["0.0.0"])).toBe("0.0.0");
    expect(greepCel(voorbeeld("theedoos"), ["0.1.0"])).toBe("0.1.0");
    expect(greepCel(voorbeeld("naaidoos"), ["0.0.0"])).toBeUndefined();
  });
  it("MU15, MU16, GP1: de keuzes van de greep in de optiezone: lade lusje · halve maan · knop; dekseltje lipje · knop", () => {
    const lade = greepKeuzes(voorbeeld("sieradendoos"), "0.0.0");
    expect(lade.map((x) => [x.waarde, x.aan])).toEqual([["lusje", true], ["halveMaan", false], ["knop", false]]);
    // V85 (stap K): de halve maan heeft haar vorm; de chip is niet meer grijs
    expect(lade.find((x) => x.waarde === "halveMaan")?.weigering).toBeUndefined();
    const dek = greepKeuzes(voorbeeld("theedoos"), "0.2.0");
    expect(dek.map((x) => [x.waarde, x.aan])).toEqual([["lipje", true], ["knop", false]]);
    expect(dek[1]!.gereedschap).toEqual({ soort: "greep", greep: "knop" });
    expect(greepKeuzes(voorbeeld("naaidoos"), "0.0.0")).toEqual([]);
  });
});

describe("MU21: de berekende maten van het dek en de knop zijn vrij te geven (B15, ME2)", () => {
  it("MU21, GP4: de knop: doorsnee en hoogte vastzetten en vrijgeven", () => {
    const thee = pasToe(voorbeeld("theedoos"), { soort: "greep", greep: "knop" }, "0.0.0") as Ontwerp;
    const vast = pasToe(thee, { soort: "knop", doorsnee: 14 }, "0.0.0") as Ontwerp;
    expect(celOp(vast.modulair!, "0.0.0")!.niveau.dek?.knop?.doorsnee).toEqual({ waarde: 14, bron: "gebruiker", status: "vastgezet" });
    expect(berekenTemplate(vast).modulair!.kleppen!.find((k) => k.exemplaren.some((e) => e.pad === "0.0.0"))!.knop).toEqual({ doorsnee: 14, hoogte: 10 });
    const vrij = pasToe(vast, { soort: "knop", doorsnee: null }, "0.0.0") as Ontwerp;
    expect(celOp(vrij.modulair!, "0.0.0")!.niveau.dek?.knop).toBeUndefined();
    // zonder knop: geweigerd (eerst de greep knop)
    const w = pasToe(voorbeeld("theedoos"), { soort: "knop", doorsnee: 14 }, "0.1.0");
    expect(isWeigering(w) && w.reden).toBe("weiger.geenKnop.reden");
  });
  it("MU21, MS5, ME2: de speling van een dekseltje per zijde: 1,0 (de pasregel) of vastgezet", () => {
    expect(dekPlaat("los", undefined, 78, 87, 2, 0.2, 1.5).lengte).toBe(dekPlaat("los", undefined, 78, 87, 2, 0.2).lengte - 1);
    // een klep: de spleet aan de scharnierzijde blijft g = t + 1 (KP3)
    expect(dekPlaat("klep", "achter", 78, 87, 2, 0.2, 1.5).spleet.achter).toBe(3);
    const o = pasToe(voorbeeld("theedoos"), { soort: "dekSpeling", waarde: 1.5 }, "0.0.0") as Ontwerp;
    expect(celOp(o.modulair!, "0.0.0")!.niveau.dek?.speling?.waarde).toBe(1.5);
    const breed = (x: Ontwerp, pad: string) => berekenTemplate(x).modulair!.kleppen!.find((k) => k.exemplaren.some((e) => e.pad === pad))!.lengte;
    expect(breed(o, "0.0.0")).toBe(breed(voorbeeld("theedoos"), "0.0.0") - 1);
    const terug = pasToe(o, { soort: "dekSpeling", waarde: null }, "0.0.0") as Ontwerp;
    expect(celOp(terug.modulair!, "0.0.0")!.niveau.dek?.speling).toBeUndefined();
    const w = pasToe(voorbeeld("naaidoos"), { soort: "dekSpeling", waarde: 1.5 }, "0.0.0");
    expect(isWeigering(w) && w.reden).toBe("weiger.geenDek.reden");
  });
});

describe("MU23: Uit elkaar: eerst de doos, dan kleppen, dekseltjes en lades, daarna de bakken", () => {
  it("MU23: met kleppen, dekseltjes of lades van modules opent de helft van de schuif (2 kwarten); anders een kwart", () => {
    expect(openDeel(berekenTemplate(voorbeeld("theedoos")))).toBe(0.5);
    expect(openDeel(berekenTemplate(voorbeeld("sieradendoos")))).toBe(0.5);
    expect(openDeel(berekenTemplate(voorbeeld("naaidoos")))).toBe(0.25);
  });
});

describe("MU24: Opbouw toont de lade, het dek en de greep", () => {
  it("MU24: Sieradendoos: niveau 1 met de lade (greep lusje) en de tussenbodem; niveau 2 met de losse bak", () => {
    const boom = opbouwBoom(voorbeeld("sieradendoos"));
    expect(knopen(boom, "lade")).toEqual([{ soort: "lade", pad: "0.0.0", kant: "voor", greep: "lusje", kinderen: [] }]);
    expect(knopen(boom, "dek")).toEqual([{ soort: "dek", pad: "0.0.0", dek: "vast", tussen: true, kinderen: [] }]);
    expect(knopen(boom, "bak")).toHaveLength(1);
  });
  it("MU24: Theedoos: elk vak een dekseltje met lipje", () => {
    const dek = knopen(opbouwBoom(voorbeeld("theedoos")), "dek");
    expect(dek.map((d) => [d.pad, d.dek, d.greep])).toEqual([
      ["0.0.0", "los", "lipje"],
      ["0.1.0", "los", "lipje"],
      ["0.2.0", "los", "lipje"],
    ]);
  });
});

describe("MU29: Drager kiezen: soort en zijden, grijs met de reden", () => {
  it("MU29: het niveau van de cel: Steun · Richel · Vakken en de zijden; Geen alleen bij Vakken (DR7)", () => {
    const naai = voorbeeld("naaidoos");
    const pad = plan(naai).cellen.find((c) => c.niveau === 1)!.pad;
    const k = dragerKeuzes(naai, pad, "niveau")!;
    expect(k.soorten.map((x) => [x.waarde, x.aan])).toEqual([["steun", true], ["richel", false], ["vakken", false]]);
    expect(k.zijden.map((x) => x.waarde)).toEqual(["kort", "lang", "rondom", "geen"]);
    expect(k.zijden.find((x) => x.waarde === "geen")?.weigering?.reden).toBe("weiger.dragerGeen.reden");
    expect(k.soorten.find((x) => x.waarde === "richel")!.gereedschap).toEqual({ soort: "dragerSoort", dragerSoort: "richel" });
    // niveau 1 ligt op de bodem: geen keuze (MA5)
    expect(dragerKeuzes(naai, pad.replace(/\.1$/, ".0"), "niveau")).toBeUndefined();
  });
  it("MU29: boven een lade: Vakken is grijs (LC2, DR10)", () => {
    const k = dragerKeuzes(voorbeeld("sieradendoos"), "0.0.1", "niveau")!;
    expect(k.soorten.find((x) => x.waarde === "vakken")?.weigering?.reden).toBe("weiger.ladeVakken.reden");
  });
  it("MU16, MU29: de deksteunen van een dekseltje of klep: hun eigen soort en zijden (DK2)", () => {
    const k = dragerKeuzes(voorbeeld("theedoos"), "0.0.0", "dek")!;
    expect(k.soorten.map((x) => [x.waarde, x.aan])).toEqual([["steun", true], ["richel", false], ["vakken", false]]);
    expect(k.soorten.find((x) => x.waarde === "richel")!.gereedschap).toEqual({ soort: "dek", dek: { soort: "los", dragerSoort: "richel" } });
    expect(k.zijden.find((x) => x.waarde === "rondom")!.gereedschap).toEqual({ soort: "dek", dek: { soort: "los", drager: "rondom" } });
    expect(dragerKeuzes(voorbeeld("naaidoos"), "0.0.0", "dek")).toBeUndefined();
  });
});

describe("MU30, MU31: Vakken als steun, twee wegen", () => {
  it("MU30: Kiezen op een steun: de cel die de steun draagt (het niveau eronder) is de cel van de groep Vakken", () => {
    const naai = voorbeeld("naaidoos");
    const r = berekenTemplate(naai);
    const steun = r.modulair!.steunen[0]!.exemplaren[0]![0]!;
    const pad = greepEigenaar(r, steun.blok);
    expect(pad).toMatch(/\.0$/);
    // de vakken in die cel maken de drager erboven van de soort vakken (DR6)
    const o = pasToe(naai, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, pad!) as Ontwerp;
    expect(isWeigering(o)).toBe(false);
    expect(celOp(o.modulair!, pad!.replace(/\.0$/, ".1"))!.niveau.dragerSoort).toBe("vakken");
  });
  it("MU31: Vakken op een cel met een niveau of dek erboven: die cel; anders (en met Alt) de ruimte eromheen", () => {
    const naai = voorbeeld("naaidoos");
    const onder = plan(naai).cellen.find((c) => c.niveau === 0 && plan(naai).cellen.some((x) => x.niveau === 1 && x.vak === c.vak))!.pad;
    expect(vakkenDoel(naai, onder, false)).toBe(onder);
    expect(vakkenDoel(naai, onder, true)).toBe("");
    // een vak met één niveau en zonder dek: de ruimte (zoals 0.8.5)
    const enkel = plan(naai).cellen.find((c) => c.niveau === 0 && !plan(naai).cellen.some((x) => x.niveau === 1 && x.vak === c.vak))!.pad;
    expect(vakkenDoel(naai, enkel, false)).toBe("");
    // een cel in een losse bak: Alt kiest de ruimte van de bak
    const sier = voorbeeld("sieradendoos");
    expect(vakkenDoel(sier, "0.0.1/0.0.0", true)).toBe("0.0.1");
  });
});

describe("MU25, MU26: iconen en kaarten", () => {
  it("MU25: de iconen lade, deur, klep, greep en doorsnede staan in img/icons/ui (IC1–IC3)", () => {
    for (const n of ["lade", "deur", "klep", "greep", "doorsnede"]) expect(existsSync(`img/icons/ui/${n}.svg`), n).toBe(true);
    // klep: het goedgekeurde icoon van 0.8.5 (IC1, img/icons/0.8.5/klep.svg, niet in git), zonder te veranderen
    expect(createHash("sha256").update(readFileSync("img/icons/ui/klep.svg")).digest("hex")).toBe("a8a72d31311baa37f15365a7fd42c5a4d22198dfe88e7c89ef38042780302a67");
  });
  it("MU26: de kaarten Sieradendoos en Theedoos (K9); stap J: de Doos met luikjes (het deurtje)", () => {
    expect(VOORBEELDEN.sieradendoos.kaart).toBe(true);
    expect(VOORBEELDEN.theedoos.kaart).toBe(true);
    expect(VOORBEELDEN.luikjes.kaart).toBe(true);
  });
});
