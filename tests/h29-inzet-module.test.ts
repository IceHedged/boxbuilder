// H29 (bouwplan 0.8.7, stap D, MT27, MT29): de inzet in de modulaire doos. De module (AR3, AR4), het gereedschap
// (IZ12), de kaders (IZ13), de handleiding (IZ10), de onderdelen (IZ16), het vouwkarton (MD21, MD22) en de werkstukstaat.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";
import { MODULAIR } from "../src/boxbuilder/kern/modulair/bouw";
import { contractFouten, type ContractOmgeving } from "../src/boxbuilder/kern/modulair/contract";
import { pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { MODULES, vrijeModules } from "../src/boxbuilder/kern/modulair/register";
import { INZET } from "../src/boxbuilder/kern/modulair/soorten";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { handleidingStappen as handleiding } from "../src/boxbuilder/kern/handleiding";
import { werkstukStaat, materiaalVan } from "../src/boxbuilder/kern/instructie/werkstuk";
import { handleidingLui } from "../src/boxbuilder/pdf/handleiding";
import { soortenVoorExport } from "../src/boxbuilder/kern/export-soorten";
import { berekenVouwkarton, STANDAARD_VOUWKARTON, VOUWKARTON_KLEUR } from "../src/boxbuilder/kern/vouwkarton";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";

const omgeving: ContractOmgeving = {
  heeftTekst: (taal, s) => Object.hasOwn(taal === "nl" ? nl : en, s),
  bestaat: (pad) => existsSync(pad),
};
const met = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const n = pasToe(o, g, pad);
  if ("reden" in n) throw new Error(`geweigerd: ${n.reden}`);
  return n;
};
const FLES = { vorm: "rechthoek" as const, x: 99, y: 64, l: 122, b: 42, soort: "open" as const };
const bakMetInzet = () => met(voorbeeld("leeg"), { soort: "inzet" }, "0.0.0");

describe("AR3, AR4: de module inzet", () => {
  it("staat in het register (proef tot stap F, daarna vrij: MU34) en komt haar contract na", () => {
    expect(MODULES.find((m) => m.soort.id === "inzet")?.status).toBe("vrij");
    expect(vrijeModules().map((m) => m.id)).toContain("inzet");
    expect(contractFouten(INZET, omgeving)).toEqual([]);
  });
  it("AR3 (1): geen karton, wel één deel vouwkarton; de afgeleide maten zijn de hoogte en de speling", () => {
    const u = INZET.bereken(bakMetInzet());
    expect(u.karton).toEqual([]);
    expect(u.vouwkarton?.map((d) => [d.code, d.aantal])).toEqual([["VK1", 1]]);
    expect(u.afgeleid).toEqual({ inzetHoogte: 34.5, inzetSpeling: 0.5 });
  });
});

describe("IZ1, IZ3, IZ16: de inzet in de Lege basisdoos", () => {
  it("één onderdeel Inzet, plateau 198,5 × 128,5, 34,5 hoog; de blokken staan in de cel", () => {
    const r = MODULAIR.bereken(bakMetInzet());
    const z = r.modulair?.inzetten ?? [];
    expect(z.map((x) => [x.id, x.code, x.gastheer])).toEqual([["inzet", "VK1", "bak"]]);
    expect([z[0]!.maten.plateau.lengte, z[0]!.maten.plateau.breedte, z[0]!.maten.hoogte]).toEqual([198.5, 128.5, 34.5]);
    expect(r.blokken.filter((b) => b.groep === "inzet").length).toBe(5);
  });
  it("IZ16: drie gelijke vakken geven één soort × 3, plateau 63,5 × 128,5", () => {
    // twee vakken erbij in de rij van de doos (pad "": de ruimte van de doos)
    let o = met(voorbeeld("leeg"), { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "");
    o = met(o, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "");
    const paden = ["0.0.0", "0.1.0", "0.2.0"];
    for (const p of paden) o = met(o, { soort: "inzet" }, p);
    const z = MODULAIR.bereken(o).modulair?.inzetten ?? [];
    expect(z.length).toBe(1);
    expect(z[0]!.exemplaren.length).toBe(3);
    expect(z[0]!.maten.plateau.breedte).toBe(128.5);
    expect(z[0]!.maten.plateau.lengte).toBe(63.5);
  });
});

describe("IZ12: het gereedschap weigert met reden en remedie", () => {
  it("een tweede inzet in dezelfde cel, en een bak in een cel met een inzet", () => {
    const o = bakMetInzet();
    const a = pasToe(o, { soort: "inzet" }, "0.0.0");
    expect("reden" in a && a.reden).toBe("weiger.celInzet.reden");
    const b = pasToe(o, { soort: "bak" }, "0.0.0");
    expect("reden" in b && b.reden).toBe("weiger.celInzet.reden");
  });
  it("uitsnedes op een cel zonder inzet", () => {
    const a = pasToe(voorbeeld("leeg"), { soort: "uitsnedes", uitsnedes: [FLES] }, "0.0.0");
    expect("reden" in a && a.reden).toBe("weiger.geenInzet.reden");
  });
  it("een cel met een lade: geen inzet (Sieradendoos)", () => {
    const a = pasToe(voorbeeld("sieradendoos"), { soort: "inzet" }, "0.0.0");
    expect("reden" in a).toBe(true);
  });
});

describe("IZ10: de handleiding", () => {
  it("de stap Inzet maken (vouwkarton) vóór Inzet in vak 1; daarna Klaar", () => {
    const o = bakMetInzet();
    const r = MODULAIR.bereken(o);
    const s = handleiding(o, r);
    const i = s.findIndex((x) => x.soort === "vouwkarton");
    expect(i).toBeGreaterThan(0);
    expect(s[i]!.kop.sleutel).toBe("hkop.inzet");
    expect(s.findIndex((x) => x.samenvoeging === "inzetPlaatsen.inzet")).toBeGreaterThan(i);
  });
  it("WS2: na de vouwkartonstap is elk zijvlak van de inzet vouwkarton (gebroken wit), daarvóór bestaat hij niet", () => {
    const o = bakMetInzet();
    const r = MODULAIR.bereken(o);
    const s = handleiding(o, r);
    const staten = werkstukStaat(o, r, s);
    const k = s.findIndex((x) => x.soort === "vouwkarton");
    const plateau = r.modulair!.inzetten![0]!.exemplaren[0]!.blokken[0]!;
    expect(staten[k]!.blokken.has(plateau)).toBe(false);
    expect(staten[k + 1]!.blokken.has(plateau)).toBe(true);
    expect(materiaalVan(staten[k + 1]!, plateau, 0)).toMatchObject({ rol: "vouwkarton", kleur: VOUWKARTON_KLEUR });
  });
});

describe("MD21, MD22, MT29: het vouwkarton", () => {
  it("de standaard Vouwkarton 350 g, 0,5 dik, vel 500 × 700", () => {
    expect([STANDAARD_VOUWKARTON.naam, STANDAARD_VOUWKARTON.dikte, STANDAARD_VOUWKARTON.vellen[0]!.breedte, STANDAARD_VOUWKARTON.vellen[0]!.hoogte]).toEqual(["Vouwkarton 350 g", 0.5, 500, 700]);
  });
  it("de uitslag 266,5 × 196,5 past op één vel; het papier noemt het vouwkarton niet", () => {
    const o = bakMetInzet();
    const r = MODULAIR.bereken(o);
    const v = berekenVouwkarton(o, r);
    expect(v.length).toBe(1);
    expect(v[0]!.status).not.toBe("past-niet");
    expect(v[0]!.vellen.length).toBe(1);
    expect(berekenPapier({ ...o, papiersoorten: [...(o.papiersoorten ?? []), STANDAARD_VOUWKARTON] }, r).some((x) => x.papier.soort === "vouwkarton")).toBe(false);
  });
  it("MT37, MD22: de keuze van het exportscherm (de papiersoorten van het ontwerp) houdt het vel vouwkarton in de PDF", () => {
    const o = bakMetInzet();
    const r = MODULAIR.bereken(o);
    const soorten = soortenVoorExport(o, r);
    expect(soorten.map((p) => p.naam)).toContain("Vouwkarton 350 g");
    const ids = ["grijsbord", ...soorten.map((p) => p.id)];
    const titels = handleidingLui(o, r, "nl", { aftekening: true, print: false, papiersoorten: ids }).paginas.map((p) => p.titel);
    expect(titels.some((x) => x.startsWith("Vouwkarton 350 g – vel 1 van 1"))).toBe(true);
  });
  it("zonder inzet: geen vouwkarton (MT25)", () => {
    const o = voorbeeld("leeg");
    expect(berekenVouwkarton(o, MODULAIR.bereken(o))).toEqual([]);
  });
});

describe("MT35: bewaren en openen", () => {
  it("de inzet met uitsnede en het materiaal vouwkarton komen terug", () => {
    const o = { ...met(bakMetInzet(), { soort: "uitsnedes", uitsnedes: [FLES] }, "0.0.0"), papiersoorten: [STANDAARD_VOUWKARTON] };
    const terug = leesOntwerp(schrijfOntwerp(o));
    if (!terug.ok) throw new Error(JSON.stringify(terug.fouten));
    expect(terug.ontwerp.modulair).toEqual(o.modulair);
    expect(terug.ontwerp.papiersoorten?.find((p) => p.soort === "vouwkarton")).toEqual(STANDAARD_VOUWKARTON);
  });
});
