// 27.35 BD8, BO5, ET5, FA23, FA25, KA4, MO3 (0.9.12, fase F, de nakijkronde vóór STOP 3): wat de gebruiker in het venster Opbouw ziet: de reden
// als de kap niet gebouwd wordt, het been onder een kap, de grens bij een veld, de snelle keuzes vooraf, de kaarten van het paneel
// Vakken bij een handvat en de instellingen van het kantelen.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { controleer, varianten } from "../../../src/boxbuilder/kern/bouwstenen/vakindeling";
import { isWeigering, pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { pastMetHandvat, vakregelsVan, zetVakindeling } from "../../../src/boxbuilder/kern/modulair/plaats";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { kantelKeuze } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { metOpbouw, opbouwVan, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import type { OpbouwWijziging } from "../../../src/boxbuilder/vormen/zwenk/opbouw-bediening";
import { kapStand, metKapHoek, metKapHoogte } from "../../../src/boxbuilder/vormen/zwenk/opbouw-kap";
import { beenBij, metArmstel, snel, snelleKeuzes } from "../../../src/boxbuilder/vormen/zwenk/opbouw-romp";
import { doos1, doos2, doos4, doos5, doos6, metMaten, proefstukTrap } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

const doe = (o: Ontwerp, w: OpbouwWijziging) => pasToe(o, { soort: "zwenk", ...w } as Gereedschap, "");
const mag = (x: Ontwerp | Weigering): Ontwerp => {
  if (isWeigering(x)) throw new Error(`${x.reden} ${JSON.stringify(x.waarden)}`);
  return x;
};
const weigert = (o: Ontwerp) => (opbouw: Opbouw) => { const x = doe(o, { opbouw }); return isWeigering(x) ? x.reden : undefined; };
const lang = (o: Ontwerp, Li: number): Ontwerp => ({ ...o, parameters: { ...o.parameters, Li: { ...o.parameters.Li!, waarde: Li } } });

describe("nakijkpunt 22, 46 (ET5, AT7): de kap wordt niet gebouwd als de trap eronder niet past", () => {
  it("doos 1 op 225 lang: het paneel krijgt de reden van de trap; op 230 is er geen fout", () => {
    expect(kapStand(lang(doos1(), 230), berekenTemplate)!.fout).toBeUndefined();
    expect(kapStand(lang(doos1(), 225), berekenTemplate)!.fout).toMatchObject({ code: "trapLengte", gebouwd: false, trap: true, waarden: { lengte: 225 } });
  });
});

describe("nakijkpunt 28 (BO5, FA25): het been onder een kap", () => {
  const boren = (): Ontwerp => mag(doe(metMaten({ Li: 260, Wi: 180, Hi: 60, hb: 30 }, { knopen: {} }), { gaten: "boren" }));
  const stap = (o: Ontwerp, id: "trap" | "kap"): Ontwerp => {
    const { opbouw } = snel(o, id);
    const been = beenBij(o, opbouw);
    return mag(doe(o, { opbouw, ...(been !== undefined ? { been } : {}) }));
  };
  it("een trap en dan een kap, of andersom, zet het been op 15; alleen een trap verandert niets", () => {
    expect(beenBij(boren(), snel(boren(), "trap").opbouw)).toBeUndefined();
    for (const rij of [["trap", "kap"], ["kap", "trap"]] as const) {
      const o = rij.reduce(stap, boren());
      expect(o.modulair!.zwenk!.been).toBe(15);
      expect(berekenTemplate(o).meldingen.filter((m) => m.code.includes("splitpenKort"))).toEqual([]);
    }
  });
  it("koos de gebruiker het been zelf, of prikt hij de gaten, dan blijft het zoals het is", () => {
    const zelf = mag(doe(stap(boren(), "trap"), { been: 13 }));
    expect(beenBij(zelf, snel(zelf, "kap").opbouw)).toBeUndefined();
    const prik = mag(doe(stap(boren(), "trap"), { gaten: null }));
    expect(beenBij(prik, snel(prik, "kap").opbouw)).toBeUndefined();
  });
});

describe("nakijkpunt 48 (AK7, FA9): een waarde buiten de grens krijgt van het gereedschap een reden met de grens", () => {
  it("de armen, de splitpen, de open hoek, het been en de hoek van de kap", () => {
    const p = proefstukTrap();
    const reden = (x: Ontwerp | Weigering) => (isWeigering(x) ? [x.reden, x.waarden?.min, x.waarden?.max] : "mag");
    expect(reden(doe(p, { opbouw: metArmstel(p, "r1", "breedte", 5) }))).toEqual(["weiger.opbouwArmstelMaat.reden", 10, 25]);
    expect(reden(doe(p, { opbouw: metArmstel(p, "r1", "splitpen", 9) }))).toEqual(["weiger.opbouwArmstelMaat.reden", 2, 8]);
    expect(reden(doe(p, { opbouw: metArmstel(p, "r1", "openHoek", 45) }))).toEqual(["weiger.trapHoek.reden", 90, 120]);
    expect(reden(doe(p, { been: 3 }))).toEqual(["weiger.opbouwBeen.reden", 8, 25]);
    const d = doos1();
    for (const hoek of [60, 170]) expect(reden(doe(d, { opbouw: metKapHoek(d, hoek) }))).toEqual(["weiger.kapHoek.reden", 90, 165]);
    expect(reden(doe(d, { opbouw: metKapHoogte(d, 110) }))).toBe("mag");
  });
});

describe("nakijkpunt 49 (BD8): + Laag erbij en + Middenbak zijn vooraf getoetst", () => {
  const stand = (o: Ontwerp, id: string) => snelleKeuzes(o, weigert(o)).find((s) => s.id === id);
  it("grijs bij een klep op de bovenste bak en bij een doos die te kort is; actief als het kan", () => {
    for (const o of [doos2(), doos4()]) expect(stand(o, "laagErbij")).toEqual({ id: "laagErbij", kan: false, reden: "past", tekst: "weiger.klepOnderRomp.reden" });
    const kaart = lang(voorbeeldRomp("zwenk"), 200);
    expect(stand(kaart, "middenbak")).toEqual({ id: "middenbak", kan: false, reden: "past", tekst: "weiger.zwenkLengte.reden" });
    expect(stand(lang(kaart, 260), "middenbak")).toEqual({ id: "middenbak", kan: true });
    expect(stand(kaart, "laagErbij")).toEqual({ id: "laagErbij", kan: true });
  });
});

describe("nakijkpunt 50 (FA23, MO3): de kaarten van het paneel Vakken bij een handvat", () => {
  it("geen kaart die door het dikkere handvatschot een te smal vak geeft; zonder handvat blijft elke kaart", () => {
    const o = doos6();
    const seg = berekenTemplate(o).segmenten.r1!;
    const ts = seg.maten.ts;
    let weg = 0;
    for (const n of [2, 3, 4, 5, 6]) {
      for (const { vakindeling } of varianten(n, seg.netto, ts, vakregelsVan(o, "r1"))) {
        if (!pastMetHandvat(o, "r1", vakindeling, seg.netto, ts)) {
          weg++;
          continue;
        }
        const na = zetVakindeling(o, "r1", vakindeling);
        if (isWeigering(na)) continue;
        const r = berekenTemplate(na).segmenten.r1!;
        expect(controleer(r.vakindeling, r.netto, r.maten.ts, vakregelsVan(na, "r1"))).toEqual([]);
      }
    }
    expect(weg).toBeGreaterThan(0);
    const { handvat: _h, ...ruimte } = o.modulair!.rompen!.r1!.ruimte;
    void _h;
    const kaal = { ...o, modulair: { ...o.modulair!, rompen: { ...o.modulair!.rompen, r1: { ruimte } } } } as Ontwerp;
    for (const { vakindeling } of varianten(2, seg.netto, ts, vakregelsVan(o, "r1"))) expect(pastMetHandvat(kaal, "r1", vakindeling, seg.netto, ts)).toBe(true);
  });
});

describe("nakijkpunt 29 (KA4): de instellingen van het kantelen", () => {
  it("een waarde telt mee in de melding, staat in het bestand, en gaat met null weer weg", () => {
    const o = doos5();
    const kantelt = (x: Ontwerp) => berekenTemplate(x).meldingen.find((m) => m.code.startsWith("zwenk-opbouwKantelt"));
    const buiten = Number(kantelt(o)!.waarden!.buiten);
    const ruim = mag(doe(o, { kantel: { veld: "marge", waarde: 20 } }));
    expect(ruim.instellingen.kantel).toEqual({ marge: 20 });
    expect(Number(kantelt(ruim)!.waarden!.buiten)).toBeCloseTo(buiten + 10, 1);
    const zwaar = mag(doe(ruim, { kantel: { veld: "lading", waarde: 2 } }));
    expect(kantelKeuze(zwaar)).toEqual({ marge: 20, karton: 1250, lading: 2 });
    expect((leesOntwerp(schrijfOntwerp(zwaar)) as unknown as { ontwerp: Ontwerp }).ontwerp.instellingen.kantel).toEqual({ marge: 20, lading: 2 });
    const terug = mag(doe(mag(doe(zwaar, { kantel: { veld: "marge", waarde: null } })), { kantel: { veld: "lading", waarde: null } }));
    expect(terug).toEqual(o);
    expect("kantel" in terug.instellingen).toBe(false);
  });
  it("buiten het kader: geweigerd met de grens", () => {
    for (const [veld, waarde, min, max] of [["marge", 51, 0, 50], ["karton", 299, 300, 3000], ["lading", Number.NaN, 0, 10]] as const) expect(doe(doos5(), { kantel: { veld, waarde } })).toMatchObject({ reden: "weiger.opbouwKantelMaat.reden", waarden: { min, max } });
  });
});

it("de helpers van deze tests laten het ontwerp zelf met rust", () => {
  const o = doos1();
  const was = structuredClone(o);
  kapStand(lang(o, 225), berekenTemplate);
  beenBij(o, opbouwVan(metOpbouw(o, snel(o, "trap").opbouw)));
  expect(o).toEqual(was);
});
