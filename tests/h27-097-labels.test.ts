// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap C1, mechanisme T1: de plaats van een getal, een label en
// een verwijslijn (HT3, HS25, HS26, BT12, HM6). Eén herstel in de tekenlaag, alleen in de herziene beeldtaal (G22).
// - V694 (O-096-96 a): de breedte van een tekst komt uit de letter van de PDF (Libron vet).
// - V695 (PH-9, PH-092-9, O-094-18, O-095-13, O-096-96 d, f, l): de plek van een tekst en het eindpunt van haar lijn samen gekozen.
// - V696 (O-094-17): een plaat onder een los vel die de zin niet noemt, heeft geen code op dat vel.
// - V697 (O-096-82): een getal ver van zijn maatlijn heeft een korte lijn.
// - V698 (O-095-11): een lus van een losse bak heeft haar naam.
// - V699 (O-095-25): een maatlijn loopt niet over een zwevend deel dat zij niet meet.
// - V700 (O-095-9, O-096-96 b): "vak 1" in plaats van een los cijfer.
// De modellen en de tekeningen worden één keer gemaakt, buiten de tests (W1).
import { describe, expect, it } from "vitest";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg, type BeeldVerslag, tekstBreed } from "../src/boxbuilder/teken/beeld";
import { kadersVanStap, tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { composities, matrix095Lades } from "./helpers/composities";
import { getBBoxLibron } from "./helpers/dom";
import { zonderHerzien } from "./helpers/zonder-herzien";
import { matrix096Vormen } from "./helpers/matrix-096";

const nl = teksten("nl");
const model = (o: Ontwerp): Beeldmodel => maakBeeldmodel(o, berekenTemplate(o)).model;
const bron = [...composities(), ...matrix095Lades(), ...matrix096Vormen()];
const van = (id: string): Ontwerp => bron.find((c) => c.id === id)!.maak();

describe("V694 (HT3): de breedte van een tekst is die van de letter in de PDF", () => {
  it("MB1 en NC L zijn in Libron vet breder dan 0,55 × de grootte per teken", () => {
    for (const s of ["MB1", "NC L", "WM1"]) expect(tekstBreed(s, 2.8), s).toBeGreaterThan(s.length * 0.55 * 2.8 + 0.6);
    // een smalle tekst wordt niet smaller dan eerst (geen grens ruimer)
    for (const s of ["lijm", "1", "splitpen"]) expect(tekstBreed(s, 2.8), s).toBeGreaterThanOrEqual(s.length * 0.55 * 2.8 + 0.6 - 1e-9);
  });
});

describe("V694: G22 en HS25", () => {
  // (stap C2, V772: de Bakkentoren staat in HERZIEN. In haar nieuwe beeld 13e is van WK 29,5 mm² te zien, onder de grens van 30
  // van BC38, en het midden van dat stuk is bedekt: daar komt geen code. Deze test toetst de letters in het beeld van een kaart
  // zonder `herzien`: het model is gemaakt met de template buiten de lijst)
  const m = zonderHerzien("bakkentoren", () => model(van("bakkentoren@standaard")));
  const { beeld: b, kader } = m.stappen.flatMap((s) => kadersVanStap(s)).find((x) => x.beeld.id === "13e")!;
  const verslagVan = (herzien: boolean): BeeldVerslag => {
    const v: BeeldVerslag = { teksten: [], hindernissen: [] };
    const { herzien: _, ...t } = tekenInstelling(m, nl, kader);
    beeldSvg(b, { ...t, ...(herzien ? { herzien: true } : {}), verslag: v, alleenPlaats: true });
    return v;
  };
  it("een kaart zonder `herzien` houdt de schatting van 0,55 × de grootte per teken", () => {
    const codes = verslagVan(false).teksten.filter((t) => t.soort === "code" || t.soort === "label");
    expect(codes.length).toBeGreaterThan(5);
    for (const t of codes) expect(t.vak.x1 - t.vak.x0, t.tekst).toBeCloseTo(t.tekst.length * 0.55 * 2.8 + 0.6, 6);
  });
  it("een code die in de echte letter niet op haar smalle stuk past, staat ernaast en vervalt niet: WK in 13e", () => {
    expect(verslagVan(true).teksten.map((t) => t.tekst)).toContain("WK");
  });
});

describe("V694 (O-096-96 l): \"doorsnede\" in zijn kader", () => {
  it("de tests meten een tekst zoals de browser: de stub van getBBox geeft de breedte in Libron", () => {
    const el = (tekst: string, eigen: Record<string, string>) => ({ textContent: tekst, getAttribute: (n: string) => eigen[n] ?? null, getBBox: getBBoxLibron });
    const breed = el("doorsnede", { "font-size": "2.8px", "font-weight": "bold" }).getBBox().width;
    expect(breed).toBeCloseTo(tekstBreed("doorsnede", 2.8) - 0.6, 6);
    // twee keer zo groot: twee keer zo breed (de oude stub gaf elke grootte 1,3 per letter)
    expect(el("doorsnede", { "font-size": "5.6", "font-weight": "bold" }).getBBox().width).toBeCloseTo(2 * breed, 6);
    // het kader is 1,6 mm per teken + 2 (loepBijschrift): de tekst past erin
    expect(breed).toBeLessThan("doorsnede".length * 1.6 + 2);
  });
});
