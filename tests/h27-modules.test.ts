// H27 (modulaire doos), bouwplan 0.8.5 stap G (MK5–MK11, MH1–MH4): de modules steun en losse bak: onderdelen (MR21),
// volgorde (MR23, MR24), lussen (MR20), de eigen beelden (MR25), pasregels (MS4, ME2), grepen (ME1, ME3), meldingen
// (MR9, MR22), de stuklijsten van 27.13 en het contract (AR3, AR4). MT9: elke regel heeft een verwijzing en een test.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { pasProfielToe, profielStatus, profielUit, standaardProfiel } from "../src/boxbuilder/kern/materiaalprofiel";
import { contractFouten, type ContractOmgeving } from "../src/boxbuilder/kern/modulair/contract";
import { pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { GROEP_LUS, LUS } from "../src/boxbuilder/kern/modulair/modules";
import { pasregels, STANDAARD_PASREGELS } from "../src/boxbuilder/kern/modulair/pasregels";
import { MODULES, moduleStatus } from "../src/boxbuilder/kern/modulair/register";
import { LOSSE_BAK, MAAT_NIVEAU, STEUN } from "../src/boxbuilder/kern/modulair/soorten";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { vertaal, vul, type Sleutel } from "../src/i18n";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { modulaireVoorbeelden } from "./helpers/composities";

const r1 = (x: number) => Math.round(x * 10) / 10;
/** Schrijven en weer lezen (G2). */
const heen = (o: Ontwerp): Ontwerp => {
  const uit = leesOntwerp(schrijfOntwerp(o));
  if (!uit.ok) throw new Error("het bestand is niet te lezen");
  return uit.ontwerp;
};
const stuklijst = (o: Ontwerp) => berekenTemplate(o).karton.map((d) => `${d.code} ${d.lengte}×${d.breedte}${d.aantal > 1 ? ` ${d.aantal}×` : ""}`).join(" | ");
const stappenVan = (o: Ontwerp) => handleidingStappen(o, berekenTemplate(o));
const geval = (naam: string): Ontwerp => modulaireVoorbeelden().find((c) => c.kaart === `modulair-${naam}`)!.maak();
const stuk = (o: Ontwerp, code: string) => berekenTemplate(o).karton.filter((d) => d.code === code).map((d) => [d.lengte, d.breedte, d.aantal]);
const tekst = (z: { sleutel: string; waarden?: Record<string, string | number>; sleutels?: Record<string, string> }) =>
  vul(vertaal("nl", z.sleutel as Sleutel), { ...Object.fromEntries(Object.entries(z.sleutels ?? {}).map(([k, x]) => [k, vertaal("nl", x as Sleutel)])), ...Object.fromEntries(Object.entries(z.waarden ?? {}).map(([k, w]) => [k, String(w)])) });
/** De beelden van één stap (H25), zonder camera. */
const beeldenVan = (o: Ontwerp, kies: (id: string) => boolean) => maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model.stappen.find((x) => kies(x.id))!.beelden;

describe("H27.13 stuklijsten van de voorbeelden (karton en band)", () => {
  it("Naaidoos 240 × 150 × 100", () => {
    expect(stuklijst(voorbeeld("naaidoos"))).toBe("A 240×150 | B 244×102 2× | C 150×102 2× | K1 250.5×159.5 | K2 250.5×102.5 | K3 250.5×159.5 | SK 149.5×98.5 | ST1 118.5×47.5 2× | MA1 112×143 | MB1 116×50.5 2× | MC1 143×50.5 2×");
  });
  it("Schrijfdoos: steunen, schuifbak en zijn schot", () => {
    expect(stuklijst(voorbeeld("schrijfdoos"))).toContain("ST1 279.5×35.5 2× | MA1 135×113 | MB1 139×32.5 2× | MC1 113×32.5 2× | MK1 112.5×29");
  });
  it("Bak in bak: het schot in de losse bak en de kleine bak met zijn schot", () => {
    expect(stuklijst(voorbeeld("bakInBak"))).toContain("ML1 111.5×47 | MA2 105×63.5 | MB2 109×47 2× | MC2 63.5×47 2× | MK2 63×43.5");
  });
  it("MR12: steunen van twee hoogten hebben elk een eigen code (één code = één maat)", () => {
    const o = geval("drie-niveaus");
    const steunen = berekenTemplate(o).karton.filter((d) => d.code.startsWith("ST"));
    expect(steunen.length).toBeGreaterThan(1);
    expect(new Set(steunen.map((d) => d.code)).size).toBe(steunen.length);
    expect(new Set(steunen.map((d) => `${d.lengte}×${d.breedte}`)).size).toBe(steunen.length);
  });
});

describe("H27.9 lussen (MR20)", () => {
  it("MR20: de Naaidoos heeft 2 lussen: band 6 breed, 2 × 80 (2 × 25 + 2 × 15)", () => {
    const r = berekenTemplate(voorbeeld("naaidoos"));
    expect(LUS).toEqual({ breedte: 6, vrij: 25, lijm: 15, lengte: 80 });
    expect(r.band).toEqual([{ code: "lus", lengte: 80, breedte: 6, aantal: 2 }]);
    const lussen = r.blokken.filter((b) => b.groep === GROEP_LUS);
    // elke lus zit op een korte wand (MC) van de bak … hier de wanden MB1a en MB1b: de korte wanden van 116 lang
    expect(lussen).toHaveLength(2);
    const bak = r.modulair!.bakken[0]!;
    expect(bak.lussen).toBe(true);
    for (const l of lussen) {
      const wand = r.blokken.find((b) => b.id === l.id.slice("lus.".length))!;
      // de korte wand: de kortste van de twee wandlengten van de bak (116 < 147)
      expect(r1(Math.max(wand.max[0] - wand.min[0], wand.max[2] - wand.min[2]))).toBe(Math.min(bak.maten.bak.karton.lengte, bak.maten.bak.karton.breedte));
      // in het midden van de wand
      const as = wand.max[0] - wand.min[0] > wand.max[2] - wand.min[2] ? 0 : 2;
      expect(r1((l.min[as] + l.max[as]) / 2)).toBe(r1((wand.min[as] + wand.max[as]) / 2));
    }
  });
  it("MR20: het moment: na buiten bekleden, vóór binnen bekleden (zoals BV3)", () => {
    const s = stappenVan(voorbeeld("naaidoos"));
    const i = (id: string) => s.findIndex((x) => x.id.startsWith(id));
    expect(i("losseBak.buiten")).toBeLessThan(i("losseBak.lussen"));
    expect(i("losseBak.lussen")).toBeLessThan(i("losseBak.binnen"));
    expect(s[i("losseBak.lussen")]!.soort).toBe("lusje");
  });
  it("MR20: een schuifbak heeft standaard geen lussen; de schakelaar zet ze aan en uit", () => {
    const schrijf = berekenTemplate(voorbeeld("schrijfdoos"));
    expect(schrijf.band ?? []).toEqual([]);
    expect(stappenVan(voorbeeld("schrijfdoos")).some((x) => x.soort === "lusje")).toBe(false);
    const zonder = pasToe(voorbeeld("naaidoos"), { soort: "lussen", aan: false }, "0.0.1") as Ontwerp;
    expect(berekenTemplate(zonder).band ?? []).toEqual([]);
    const met = pasToe(voorbeeld("schrijfdoos"), { soort: "lussen", aan: true }, "0.0.1") as Ontwerp;
    expect(berekenTemplate(met).band).toEqual([{ code: "lus", lengte: 80, breedte: 6, aantal: 2 }]);
  });
  it("MR20, MR25: het beeld toont de 15 mm onder de rand en de 25 mm erboven", () => {
    const o = voorbeeld("naaidoos");
    const beelden = beeldenVan(o, (id) => id === "losseBak.lussen");
    const maten = beelden.flatMap((b) => b.maten.map((m) => r1(m.waarde)));
    expect(maten).toContain(15);
    expect(maten).toContain(25);
    // één handeling per beeld (H25): één beeld per lus en één slotbeeld
    expect(beelden.map((b) => b.soort)).toEqual(["lijmen", "lijmen", "aandrukken"]);
  });
});

describe("H27.10 bouwvolgorde (MR21, MR23, MR24)", () => {
  it("MR21: de Naaidoos heeft 5 onderdelen: bak, schotten in de bak, steunen in vak 1 (2 steunen), losse bak, kast", () => {
    const r = berekenTemplate(voorbeeld("naaidoos"));
    const { onderdelen } = onderdelenVan(r);
    expect(onderdelen.map((x) => `${x.id}:${x.soort}`)).toEqual(["bak:bak", "schotten.bak:schotten", "steunen.bak.1:steun", "losseBak:bak", "kast:kast"]);
    expect(onderdelen.find((x) => x.id === "steunen.bak.1")!.blokken).toHaveLength(2);
    // de gastheer van de steunen is de bak waarin het vak ligt
    expect(r.modulair!.steunen.map((s) => [s.id, s.gastheer, s.vak])).toEqual([["steunen.bak.1", "bak", 1]]);
    expect(vertaal("nl", "onderdeel.steunen.bak.1" as Sleutel)).toBe("Steunen in vak 1");
  });
  it("MR21: gelijke losse bakken doen hun stappen samen (× n)", () => {
    const o = geval("twee-gelijke-bakken");
    const r = berekenTemplate(o);
    const bakken = r.modulair!.bakken;
    expect(bakken).toHaveLength(1);
    expect(bakken[0]!.exemplaren).toHaveLength(2);
    const { onderdelen } = onderdelenVan(r);
    expect(onderdelen.find((x) => x.id === bakken[0]!.id)!.exemplaren).toHaveLength(2);
    expect(stappenVan(o).filter((x) => x.id.endsWith(".skelet") && x.onderdeel === bakken[0]!.id)).toHaveLength(1);
    expect(stuk(o, bakken[0]!.codes.A)[0]![2]).toBe(2);
  });
  it("MR23: de volgorde in de gastheer: skelet → buiten → binnen → schotten bekleden → schotten plaatsen → steunen bekleden → steunen plaatsen → bak op de kast", () => {
    const ids = stappenVan(voorbeeld("naaidoos")).map((x) => x.id.split(":")[0]);
    expect(ids).toEqual([
      "karton", "bak.skelet", "bak.buiten", "bak.binnen", "schotten.bak.buiten", "samen.schottenPlaatsen.bak", "steunen.bak.1.buiten", "samen.steunenPlaatsen.bak.1",
      "losseBak.skelet", "losseBak.buiten", "losseBak.lussen", "losseBak.binnen", "kast.buiten", "kast.binnenScharnier", "kast.binnen", "samen.bakOpKast", "samen.bakPassen.losseBak", "klaar",
    ]);
  });
  it("MR23: de samenvoeging noemt per steun de wand en de richting (naar de wand toe); de Naaidoos: achter en voor, 118,5 × 47,5", () => {
    const r = berekenTemplate(voorbeeld("naaidoos"));
    const s = onderdelenVan(r).samenvoegingen.find((x) => x.id === "steunenPlaatsen.bak.1")!;
    expect(s.verbinding).toBe("lijm");
    expect(s.delen).toEqual(["bak", "steunen.bak.1"]);
    expect(s.steunen!.map((x) => [x.zijde, x.richting, x.lengte, x.hoogte])).toEqual([["achter", [0, 0, -1], 118.5, 47.5], ["voor", [0, 0, 1], 118.5, 47.5]]);
    const stap = stappenVan(voorbeeld("naaidoos")).find((x) => x.samenvoeging === s.id)!;
    expect(tekst(stap.kop)).toBe("Steunen in vak 1 plaatsen");
    expect(tekst(stap.uitleg)).toContain("47,5");
  });
  it("MR23, MR12: de hoge steun komt vóór de lage, in de samenvoeging en in de beelden", () => {
    const o = geval("drie-niveaus");
    const r = berekenTemplate(o);
    for (const s of onderdelenVan(r).samenvoegingen.filter((x) => x.steunen)) {
      const h = s.steunen!.map((x) => x.hoogte);
      expect(h).toEqual([...h].sort((a, b) => b - a));
      expect(new Set(h).size).toBeGreaterThan(1);
      const steun = new Map(r.modulair!.steunen.flatMap((x) => x.exemplaren.flat()).map((x) => [x.blok, x.hoogte]));
      const hoofd = beeldenVan(o, (id) => id === `samen.${s.id}`).filter((b) => b.soort === "plaatsen").map((b) => Math.max(...b.delen.filter((d) => d.rol === "actie").map((d) => steun.get(d.blok.id)!)));
      expect(hoofd.length).toBeGreaterThan(1);
      expect(hoofd).toEqual([...hoofd].sort((a, b) => b - a));
    }
  });
  it("MR23, TX4: steunen bekleden gebruikt het recept van het schot, maar de tekst noemt de steun", () => {
    const stap = stappenVan(voorbeeld("naaidoos")).find((x) => x.onderdeel === "steunen.bak.1")!;
    expect(tekst(stap.uitleg)).toMatch(/^Bekleed elke steun/);
    expect(tekst(stap.uitleg)).not.toMatch(/schot/i);
    expect(berekenTemplate(voorbeeld("naaidoos")).bekleding.find((v) => v.id === "steunen.bak.1")!.type).toBe("schotpapier");
  });
  it("MR24: bak passen is een schuifverbinding; de bak is helemaal klaar, en de gastheer staat op zijn plaats", () => {
    const o = voorbeeld("naaidoos");
    const s = stappenVan(o);
    const i = (id: string) => s.findIndex((x) => x.id.startsWith(id));
    const passen = onderdelenVan(berekenTemplate(o)).samenvoegingen.find((x) => x.id === "bakPassen.losseBak")!;
    expect(passen.verbinding).toBe("schuif");
    expect(passen.cel!.map((c) => [c.vak, c.niveau, c.opSteunen, r1(c.speling.lengte), r1(c.speling.breedte)])).toEqual([[1, 2, true, 1.1, 1.1]]);
    expect(i("samen.bakPassen.losseBak")).toBeGreaterThan(i("losseBak.binnen"));
    expect(i("samen.bakPassen.losseBak")).toBeGreaterThan(i("samen.bakOpKast"));
    expect(i("samen.bakPassen.losseBak")).toBeGreaterThan(i("samen.steunenPlaatsen.bak.1"));
  });
  it("MR24: Bak in bak: eerst de kleine bak (109 × 67,5 × 47) in de losse bak, daarna de losse bak in vak 1, met 1,1 speling", () => {
    const o = voorbeeld("bakInBak");
    const r = berekenTemplate(o);
    const s = stappenVan(o).map((x) => x.id);
    expect(s.indexOf("samen.bakPassen.losseBak2")).toBeLessThan(s.indexOf("samen.bakPassen.losseBak1"));
    // de kleine bak is klaar met zijn schotten vóór hij in zijn vak gaat
    expect(s.indexOf("samen.schottenPlaatsen.0.0.1/1.0.0")).toBeLessThan(s.indexOf("samen.bakPassen.losseBak2"));
    const klein = r.modulair!.bakken.find((b) => b.id === "losseBak2")!;
    expect(klein.gastheer).toBe("losseBak1");
    expect(klein.maten.bak.karton).toEqual({ lengte: 109, breedte: 67.5, hoogte: 47 });
    expect(r1(r.modulair!.bakken.find((b) => b.id === "losseBak1")!.exemplaren[0]!.speling.breedte)).toBe(1.1);
  });
  it("MR24: in één vak gaat de bak van het laagste niveau eerst; drie bakken in elkaar: de binnenste eerst", () => {
    for (const naam of ["drie-niveaus", "drie-bakken-in-elkaar", "bak-op-bodem"]) {
      const o = geval(naam);
      const r = berekenTemplate(o);
      const s = stappenVan(o).map((x) => x.id);
      const plaats = (id: string) => s.indexOf(`samen.bakPassen.${id}`);
      for (const a of r.modulair!.bakken) {
        expect(plaats(a.id), `${naam}: ${a.id}`).toBeGreaterThan(-1);
        for (const b of r.modulair!.bakken) {
          // kinderen eerst
          if (b.gastheer === a.id) expect(plaats(b.id), `${naam}: ${b.id} in ${a.id}`).toBeLessThan(plaats(a.id));
          // het laagste niveau eerst
          if (a !== b && a.gastheer === b.gastheer && a.exemplaren.some((x) => b.exemplaren.some((y) => x.vak === y.vak && x.niveau < y.niveau))) expect(plaats(a.id), `${naam}: ${a.id} onder ${b.id}`).toBeLessThan(plaats(b.id));
        }
      }
    }
  });
});

describe("H27.11 recepten (MR25, bouwplan MH1–MH4)", () => {
  const o = voorbeeld("naaidoos");

  it("MR25: het beeld 'steun tegen de wand' heeft een lijmvlak, richtlijnen en de maat van de hoogte (47,5)", () => {
    const beelden = beeldenVan(o, (id) => id === "samen.steunenPlaatsen.bak.1");
    expect(beelden.map((b) => b.soort)).toEqual(["lijmen", "plaatsen", "aandrukken"]);
    expect(beelden[0]!.lijm.length).toBeGreaterThan(0);
    expect(beelden[1]!.richtlijnen.length).toBeGreaterThan(0);
    expect(beelden.flatMap((b) => b.maten).filter((m) => m.hoofd).map((m) => m.waarde)).toEqual([47.5]);
  });
  it("MR25: het beeld 'bak op de steunen' toont de speling 1,1", () => {
    const beelden = beeldenVan(o, (id) => id === "samen.bakPassen.losseBak");
    expect(beelden.map((b) => b.soort)).toEqual(["plaatsen", "schuiven"]);
    expect(beelden.flatMap((b) => b.maten).map((m) => r1(m.waarde))).toContain(1.1);
    expect(tekst(beelden[1]!.zin)).toContain("1,1");
  });
  // W1 (stap E): één test per voorbeeld (de lijst groeide tot 97; samen meer dan 20 s in één test)
  it.each(modulaireVoorbeelden().map((c) => [c.id, c] as const))("MR25: geen opvulbeeld en geen reservebeeld: elke stap heeft een recept (BC14) en geen harde fout: %s", (_, c) => {
    const ontwerp = c.maak();
    const m = maakBeeldmodel(ontwerp, berekenTemplate(ontwerp), { camera: false });
    expect(m.fouten, c.id).toEqual([]);
    expect(m.model.stappen.map((s) => s.id), c.id).toEqual(m.stappen.map((s) => s.id));
    for (const s of m.model.stappen) expect(s.beelden.length, `${c.id} stap ${s.nummer} ${s.id}`).toBeGreaterThan(0);
  });
});

describe("H27.6 pasregels in het materiaalprofiel (MS4, bouwplan MK9) en H27.8 eigenaars (ME1–ME3)", () => {
  it("MS4: een bestand zonder pasregels gebruikt de standaard (1,0 / 1,0 / 1,0)", () => {
    const o = voorbeeld("naaidoos");
    expect(o.instellingen.pas).toBeUndefined();
    expect(pasregels(o)).toEqual(STANDAARD_PASREGELS);
    expect(pasregels(heen(o))).toEqual({ losseBak: 1, schuifbak: 1, bovenrand: 1 });
  });
  it("MS4: een profiel met MS1 = 1,5 geeft in de Naaidoos een bak van binnen 111 × 142; het bestand bewaart de waarde", () => {
    const profiel = { ...standaardProfiel("nl"), naam: "Ruim", pas: { ...STANDAARD_PASREGELS, losseBak: 1.5 } };
    const o = pasProfielToe(voorbeeld("naaidoos"), profiel);
    expect(stuk(o, "MA1")).toEqual([[111, 142, 1]]);
    const terug = heen(o);
    expect(terug.instellingen.pas).toEqual({ losseBak: 1.5, schuifbak: 1, bovenrand: 1 });
    expect(stuk(terug, "MA1")).toEqual([[111, 142, 1]]);
    // MP3, MP5: het profiel is niet gewijzigd; een andere pasregel in het ontwerp wel
    expect(profielStatus(o, [profiel])).toMatchObject({ soort: "profiel", gewijzigd: false });
    expect(profielStatus({ ...o, instellingen: { ...o.instellingen, pas: { losseBak: 2 } } }, [profiel])).toMatchObject({ gewijzigd: true });
    expect(profielUit(o, "Ruim").pas).toEqual({ losseBak: 1.5, schuifbak: 1, bovenrand: 1 });
    // terug naar een profiel zonder pasregels: de standaard, en niets in het bestand
    const standaard = pasProfielToe(o, standaardProfiel("nl"));
    expect(standaard.instellingen.pas).toBeUndefined();
    expect(stuk(standaard, "MA1")).toEqual([[112, 143, 1]]);
  });
  it("ME2, MS4: de speling van één bak is vrij te geven: Naaidoos, speling 1,5 → bak binnen 111 × 142; vrijgeven → 112 × 143", () => {
    const o = pasToe(voorbeeld("naaidoos"), { soort: "speling", waarde: 1.5 }, "0.0.1") as Ontwerp;
    expect(stuk(o, "MA1")).toEqual([[111, 142, 1]]);
    expect(stuk(pasToe(o, { soort: "speling", waarde: null }, "0.0.1") as Ontwerp, "MA1")).toEqual([[112, 143, 1]]);
  });
  it("ME1: slepen schrijft in één parameter en zet hem vast: Naaidoos, de niveaulijn van 48 naar 52 → steun 51,5, bak binnen 44,5 hoog", () => {
    const o = pasToe(voorbeeld("naaidoos"), { soort: "hoogte", waarde: 52 }, "0.0.0") as Ontwerp;
    const r = berekenTemplate(o);
    expect(o.modulair!.ruimte.inhoud["0.0"]![0]!.hoogte).toEqual({ waarde: 52, bron: "gebruiker", status: "vastgezet" });
    expect(stuk(o, "ST1")).toEqual([[118.5, 51.5, 2]]);
    expect(r.modulair!.bakken[0]!.maten.Hi).toBe(44.5);
  });
  it("ME3: de steunen van de Naaidoos leveren 1 greep (de bovenkant van de steun, as y) met als eigenaar de hoogte van niveau 1 (48)", () => {
    const u = STEUN.bereken(voorbeeld("naaidoos"));
    expect(u.grepen).toEqual([{ blok: "ST1a", as: "y", eigenaar: MAAT_NIVEAU }]);
    expect(u.afgeleid[MAAT_NIVEAU]).toBe(48);
    expect(LOSSE_BAK.bereken(voorbeeld("naaidoos")).afgeleid.speling).toBeCloseTo(1.1, 9);
  });
});

describe("H27.8, H27.9 meldingen (MR9, MR22)", () => {
  const melding = (o: Ontwerp) => berekenTemplate(o).meldingen.map((m) => vul(vertaal("nl", `melding.${m.code}` as Sleutel), Object.fromEntries(Object.entries(m.waarden ?? {}).map(([k, w]) => [k, typeof w === "number" ? String(r1(w)).replace(".", ",") : String(w)]))));

  it("MR22: Naaidoos, niveau 1 van 82 → de bak is binnen 14,5 hoog (minimum 15); de maat gaat door en de app meldt het, met de remedie", () => {
    const o = voorbeeld("naaidoos");
    const m = o.modulair!;
    const hoog: Ontwerp = { ...o, modulair: { ...m, ruimte: { ...m.ruimte, inhoud: { ...m.ruimte.inhoud, "0.0": m.ruimte.inhoud["0.0"]!.map((n, i) => (i === 0 ? { ...n, hoogte: { waarde: 82, bron: "gebruiker", status: "vastgezet" } } : n)) } } } };
    const r = berekenTemplate(hoog);
    // één oorzaak, één melding: de bak die te laag is; het niveau zelf (17,6 < 18,2, MR18) krijgt geen tweede melding
    expect(r.meldingen.map((x) => x.code)).toEqual(["kader-bakhoogte"]);
    expect(r.modulair!.bakken[0]!.maten.Hi).toBe(14.5);
    // zonder bak in de cel meldt de app het niveau (MR18)
    const hm = hoog.modulair!;
    const leeg: Ontwerp = { ...hoog, modulair: { ...hm, ruimte: { ...hm.ruimte, inhoud: { ...hm.ruimte.inhoud, "0.0": hm.ruimte.inhoud["0.0"]!.map(({ module: _m, ...n }) => n) } } } };
    expect(berekenTemplate(leeg).meldingen.map((x) => x.code)).toEqual(["kader-niveauhoogte"]);
    expect(melding(hoog)[0]).toBe("De bak in vak 1, niveau 2 is binnen 14,5 mm hoog (minimum 15 mm). Maak het niveau eronder lager of de doos hoger.");
  });
  it("MR9: Hi = 100, niveau 1 vast op 60 en niveau 2 op 45, met een niveau 3 erboven: de app noemt beide maten en corrigeert niet", () => {
    let o = pasToe(voorbeeld("leeg"), { soort: "niveau" }, "0.0.0") as Ontwerp;
    o = pasToe(o, { soort: "niveau" }, "0.0.0") as Ontwerp;
    o = { ...o, parameters: { ...o.parameters, Hi: { waarde: 100, bron: "gebruiker", status: "vastgezet" } } };
    const m = o.modulair!;
    const vast = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
    const beide: Ontwerp = { ...o, modulair: { ...m, ruimte: { ...m.ruimte, inhoud: { "0.0": m.ruimte.inhoud["0.0"]!.map((n, i) => (i < 2 ? { ...n, hoogte: vast(i === 0 ? 60 : 45) } : n)) } } } };
    const r = berekenTemplate(beide);
    expect(r.meldingen.map((x) => x.code)).toEqual(["kader-vast"]);
    expect(melding(beide)[0]).toBe("Vak 1: niveau 1 (60) en niveau 2 (45) passen samen niet in de hoogte van 99,8. Maak een van beide lager of geef er een vrij.");
    // geen stille correctie: de hoogten staan nog in het ontwerp
    expect(beide.modulair!.ruimte.inhoud["0.0"]!.slice(0, 2).map((n) => n.hoogte!.waarde)).toEqual([60, 45]);
  });
});

describe("AR3, AR4: de modules steun en losse bak in het register", () => {
  const echt: ContractOmgeving = { heeftTekst: (taal, s) => Object.hasOwn(taal === "nl" ? nl : en, s), bestaat: (pad) => existsSync(pad) };
  it("de steun en de losse bak staan in het register (bouwplan 0.8.6, stap G: daarna het dek, de lade en de klep; stap J: het deurtje)", () => {
    // bouwplan 0.8.7, stap D: de inzet erbij (proef)
    // bouwplan 0.9, ronde 0.9.2 (V330): de losse wand erbij
    // bouwplan 0.9, ronde 0.9.3 (0.9.4, BE1–BE5): het plateau van grijsbord erbij (proef)
    expect(MODULES.map((m) => m.soort.id)).toEqual(["steun", "losseBak", "dek", "lade", "klep", "deurtje", "inzet", "losseWand", "plateau"]);
    expect(moduleStatus("steun")).toBeDefined();
  });
  for (const m of [STEUN, LOSSE_BAK]) {
    it(`de module ${m.id} komt haar contract na (elf punten), met de echte teksten en tests`, () => {
      expect(contractFouten(m, echt)).toEqual([]);
    });
  }
  it("AR3 (3), (4): de steun van de Naaidoos: één onderdeel van de soort steun, één samenvoeging met lijm op de gastheer", () => {
    const u = STEUN.bereken(voorbeeld("naaidoos"));
    expect(u.onderdelen.map((d) => [d.id, d.soort])).toEqual([["steunen.bak.1", "steun"]]);
    expect(u.samen.map((s) => [s.delen, s.verbinding, s.richting])).toEqual([[["gastheer", "steunen.bak.1"], "lijm", [0, 0, -1]]]);
    expect(u.karton.map((d) => d.code)).toEqual(["ST1"]);
  });
  it("AR3 (2), (10): de losse bak van de Naaidoos: 5 kartonblokken en 2 lussen; te laag geeft de melding van de module", () => {
    const u = LOSSE_BAK.bereken(voorbeeld("naaidoos"));
    expect(u.blokken.map((b) => b.id)).toEqual(["MA1", "MB1a", "MC1a", "MB1b", "MC1b", "lus.MB1a", "lus.MB1b"]);
    expect(LOSSE_BAK.voorbeelden.flatMap((o) => LOSSE_BAK.bereken(o).meldingen.map((x) => x.code))).toEqual(["kader-bakhoogte"]);
  });
});

describe("MT9: elke regel van H27 die 0.8.5 bouwt, heeft een verwijzing in de code en een test", () => {
  // 27.10: later of 0.8.6 (MR3, MR6, MR7, MR8, MR10, MR11, MR14) hoort niet bij 0.8.5
  const REGELS = ["MA1", "MA2", "MA3", "MA4", "MA5", "MA6", "MA7", "MA8", "MR1", "MR2", "MR4", "MR5", "MR9", "MR12", "MR13", "MR15", "MR16", "MR17", "MR18", "MR19", "MR20", "MR21", "MR22", "MR23", "MR24", "MR25", "MS1", "MS2", "MS3", "MS4", "ME1", "ME2", "ME3"];
  const lees = (map: string): string => readdirSync(map, { withFileTypes: true, recursive: true }).filter((f) => f.isFile() && /\.(ts|svelte)$/.test(f.name)).map((f) => readFileSync(`${f.parentPath}/${f.name}`, "utf8")).join("\n");
  const code = lees("src/boxbuilder");
  const tests = ["tests/h27-modulair.test.ts", "tests/h27-modules.test.ts"].map((p) => readFileSync(p, "utf8")).join("\n");
  it("de lijst is de lijst van het regeldocument (zonder 27.10)", () => {
    const doc = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
    const h27 = doc.slice(doc.indexOf("# 27"), doc.indexOf("# 28"));
    expect(h27.length).toBeGreaterThan(1000);
    const later = ["MR3", "MR6", "MR7", "MR8", "MR10", "MR11", "MR14"];
    // de regels van 0.8.6 (concept, bouwplan 0.8.6 stap C): hun verwijzing en test komen met de stappen D t/m L (MT20)
    const nieuw086 = ["MR26", "MR27", "MR28", "MR29", "MR30", "MS5", "MS6", "MS7", "MS8", "MS9"];
    const alle = [...new Set(h27.match(/\bM[ARSE]\d+\b/g) ?? [])].filter((x) => !later.includes(x) && !nieuw086.includes(x)).sort();
    expect(alle).toEqual([...REGELS].sort());
  });
  for (const regel of REGELS) {
    it(regel, () => {
      expect(new RegExp(`\\b${regel}\\b`).test(code), `${regel} in src/boxbuilder`).toBe(true);
      expect(new RegExp(`\\b${regel}\\b`).test(tests), `${regel} in de tests`).toBe(true);
    });
  }
});
