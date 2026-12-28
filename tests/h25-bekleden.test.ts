// Plan 0.8, W7 (H25.6.2, BR1–BR9, 14.1): bekleden. Papier nooit door karton (BR5, BR5a); binnen bekleden: het vel
// losjes voorgevouwen boven de opening, de panelen die nog niet zijn aangedrukt staan losjes in de bak (BR6); elk vel
// zijn eigen zinnen (BR8); geen dubbele zin (BR7, BC11).
import { matrix } from "../scripts/analyse-matrix";
import { handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { describe, expect, it } from "vitest";
import { bc19 } from "../src/boxbuilder/kern/instructie/controle";
import { basisRol } from "../src/boxbuilder/kern/instructie/bekleden";
import { maakBeeldmodel } from "./helpers/eens";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { voorbeeldOntwerp } from "./voorbeeld";

const tk = teksten("nl");
// (W1: elk model één keer)
const gemaakt = new Map<string, ReturnType<typeof maakBeeldmodel>["model"]>();
const maak = (id: Parameters<typeof nieuwOntwerpVan>[0], geheel: boolean) => {
  const sleutel = `${id}|${geheel}`;
  if (!gemaakt.has(sleutel)) {
    const o = nieuwOntwerpVan(id, "nl");
    gemaakt.set(sleutel, maakBeeldmodel(o, berekenTemplate(o), { geheel }).model);
  }
  return gemaakt.get(sleutel)!;
};
const model = (id: Parameters<typeof nieuwOntwerpVan>[0]) => maak(id, true);
// N52 (plan 0.8.1): het recept alleen, zonder de onderdelen die al aan het onderdeel vastzitten
const los = (id: Parameters<typeof nieuwOntwerpVan>[0]) => maak(id, false);

describe("14.1, BR5–BR8: bekleden", () => {
  const o2 = model("o2");
  it("o2 st. 4 'Bak binnen bekleden': eerste beeld = vel P2; dan voorgevouwen boven de opening; dan aandrukken", () => {
    const s = o2.stappen.find((x) => x.id === "bak.binnen:bak.binnen")!;
    expect(s.beelden[0]!.papier.length).toBeGreaterThan(1);
    expect(s.beelden[0]!.zin.waarden?.code).toBe("P2");
    const b = s.beelden[1]!;
    expect(b.zin.sleutel).toBe("beeld.velBoven");
    // het hele vel boven de bak
    const top = Math.max(...b.delen.map((d) => d.blok.max[1]));
    expect(Math.min(...b.papier.filter((p) => p.actie).flatMap((p) => p.punten.map((q) => q[1])))).toBeGreaterThan(top);
    expect(s.beelden.slice(2).every((x) => x.soort === "aandrukken")).toBe(true);
    // BR6: een paneel dat nog niet is aangedrukt, staat losjes in de bak (niet plat onder de wanden door)
    const c = s.beelden[2]!;
    const onder = Math.min(...c.delen.map((d) => d.blok.min[1]));
    for (const p of c.papier) expect(Math.min(...p.punten.map((q) => q[1]))).toBeGreaterThanOrEqual(onder - 0.5);
  });
  it("BR7b: wat later wordt aangedrukt, ligt erover: de flappen van de lange wand onder de korte wand (o2 st. 4)", () => {
    const s = o2.stappen.find((x) => x.id === "bak.binnen:bak.binnen")!;
    const laatst = s.beelden.filter((b) => !b.vanAchter).at(-1)!;
    const volgorde = laatst.papier.map((p) => p.rol);
    expect(volgorde.lastIndexOf("flap")).toBeLessThan(volgorde.indexOf("korteWand"));
  });
});

describe("H16.3, W9: de kraagdoos met de laag-ids van een oud bestand (buitenkant, binnenkant)", () => {
  it("elke bekleedstap heeft beelden uit het recept, geen reservebeeld", () => {
    const o = voorbeeldOntwerp();
    o.papiersoorten = [
      { id: "p1", naam: "Sierpapier", kleur: "#7fb3d5", vellen: [] },
      { id: "p2", naam: "Binnenpapier", kleur: "#e8dcc8", vellen: [] },
    ];
    o.bekleding = [
      { papier: "p1", vlakken: "buitenkant", methode: "automatisch" },
      { papier: "p2", vlakken: "binnenkant", methode: "automatisch" },
    ];
    const { model: m, fouten } = maakBeeldmodel(o, berekenTemplate(o));
    expect(fouten).toEqual([]);
    const bekleed = m.stappen.filter((s) => /buiten|binnen|kraag$/.test(s.id) && s.id.includes(":"));
    // (0.9.7, stap D, V849: het vel hoort bij het onderdeel binnenbodem; het was bak.binnen)
    expect(bekleed.map((s) => s.id)).toEqual(expect.arrayContaining(["bak.buiten:bak.buiten", "binnenbodem.binnen:bak.binnenbodem", "deksel.binnen:deksel.binnen"]));
    for (const s of bekleed) {
      expect(s.beelden.length, s.id).toBeGreaterThan(1);
      for (const b of s.beelden) expect(b.zin.sleutel, s.id).not.toMatch(/^h(uitleg|kop)\./);
    }
  });
});

describe("KH5a, SH3c (besluiten STOP 2): doorsnede bij binnen bekleden, kleine loep", () => {
  const o2 = model("o2");
  it("o2 'Bak binnen bekleden': een wand die de bodem bedekt is laag afgesneden, niet doorzichtig", () => {
    const s = o2.stappen.find((x) => x.id === "bak.binnen:bak.binnen")!;
    const snede = s.beelden.filter((b) => !b.vanAchter).flatMap((b) => b.delen.filter((d) => d.doorsnede));
    expect(snede.length).toBeGreaterThan(0);
    for (const d of snede) {
      expect(d.blok.max[1] - d.blok.min[1]).toBeLessThanOrEqual(Math.max(3, (d.vol!.max[1] - d.vol!.min[1]) / 10) + 1e-6);
      expect(d.vol!.max[1]).toBeGreaterThan(d.blok.max[1]);
    }
  });
  it("de loep is 30 mm op papier", () => {
    for (const s of o2.stappen) for (const b of s.beelden) if (b.loep) expect(b.loep.straal * b.loep.vergroting * b.schaal!).toBeCloseTo(15, 6);
  });
});

describe("KH2b (besluit gebruiker, STOP 2): een kast is een bak op zijn zij", () => {
  const o5 = model("o5");
  const stap = (id: string) => o5.stappen.find((x) => x.id === id)!;
  it("romp buiten: eerst op de achterkant; de romp blijft liggen tot de legplanken erin zitten, dan rechtop", () => {
    expect(stap("romp.buiten:romp.buiten").beelden[0]!.zin.sleutel).toBe("beeld.kantel");
    expect(stap("romp.buiten:romp.buiten").beelden.at(-1)!.zin.sleutel).not.toBe("beeld.rechtop");
    expect(stap("romp.binnen:romp.binnen").beelden[0]!.zin.sleutel).not.toBe("beeld.kantel");
    expect(stap("romp.binnen:romp.binnen").beelden.at(-1)!.zin.sleutel).not.toBe("beeld.rechtop");
    expect(stap("samen.legplankenPlaatsen").beelden[0]!.zin.sleutel).not.toBe("beeld.kantel");
    expect(stap("samen.legplankenPlaatsen").beelden.at(-1)!.zin.sleutel).toBe("beeld.rechtop");
  });
  it("de bodem van het binnenvel ligt op de achterwand (vlak, onder)", () => {
    const glad = stap("romp.binnen:romp.binnen").beelden.find((b) => b.zin.sleutel === "beeld.binnenBodem")!;
    const ys = glad.papier.find((p) => p.rol === "bodem")!.punten.map((p) => p[1]);
    expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(0.5);
  });
  it("de bodem van het buitenvel ligt op de achterwand, onder de romp", () => {
    const b = stap("romp.buiten:romp.buiten").beelden.at(-1)!;
    const ys = b.papier.find((p) => p.rol === "bodem")!.punten.map((p) => p[1]);
    expect(Math.max(...ys)).toBeLessThan(1);
  });
});

// BR1, O3 (plan 0.8.1, P2): de naam van het basispaneel komt uit de uitslag. In 0.8.0 heette het basispaneel van elk
// binnenvel en van elk stuk "bodem" (D4 stap 8, D2 stap 6, de kraag van de kraagdoos, het binnenlinnen van de chitsu).
describe("O3: de rol van het basispaneel uit de uitslag", () => {
  it("basisRol: kruis en bodem → bodem; strook, band, wand… en kraag → wand; binnenlinnen → strook; de rest → plaat", () => {
    expect(basisRol({ naam: "kruis", methode: "kruis" })).toBe("bodem");
    expect(basisRol({ naam: "kruis (2)", methode: "kruis" })).toBe("bodem");
    expect(basisRol({ naam: "bodem", methode: "stuk" })).toBe("bodem");
    expect(basisRol({ naam: "binnenbodem", methode: "rechthoek" })).toBe("bodem");
    expect(basisRol({ naam: "wandB1", methode: "stuk" })).toBe("wand");
    expect(basisRol({ naam: "wand3", methode: "strook" })).toBe("wand");
    expect(basisRol({ naam: "strook", methode: "stuk" })).toBe("wand");
    expect(basisRol({ naam: "D1", methode: "rechthoek" }, "kraag")).toBe("wand");
    expect(basisRol({ naam: "S1", methode: "rechthoek" }, "binnenlinnen")).toBe("strook");
    expect(basisRol({ naam: "SZ.1", methode: "rechthoek" }, "kast-binnen")).toBe("plaat");
    expect(basisRol({ naam: "plaat", methode: "rechthoek" })).toBe("plaat");
  });
});

// G4, BK1 (plan 0.8.1, P3): de omslagen van een opening in een wand zijn geen onderrand.
describe("G4, BK1: de omslagen van een opening krijgen een eigen zin", () => {
  it("o3: de romp heeft een opening; de zin noemt de opening, niet de onderrand en de bodem", () => {
    const s = model("o3").stappen.find((x) => x.id.startsWith("romp.buiten"))!;
    const sleutels = s.beelden.map((x) => x.zin.sleutel);
    expect(sleutels).toContain("beeld.omslagOpening");
    expect(sleutels).not.toContain("beeld.omslagOnder");
  });
  it("een strook zonder opening houdt de zin van de onderrand (o1)", () => {
    const sleutels = model("o1").stappen.flatMap((x) => x.beelden).map((x) => x.zin.sleutel);
    expect(sleutels).not.toContain("beeld.omslagOpening");
  });
});

// H11.2, SC6 c (plan 0.8.1, P3): bij het plaatsen van de schotten zijn de flappen van 8 mm te zien: ze gaan mee met het
// schot en liggen daarna op de wanden.
describe("H11.2, SC6 c: de flappen van het schotpapier in \"Schotten plaatsen\"", () => {
  const s = model("o1").stappen.find((x) => x.id.includes("schottenPlaatsen"))!;
  const flappen = (b: (typeof s.beelden)[number]) => b.papier.filter((p) => p.rol === "flap");
  it("het beeld van het plaatsen en het beeld van het aandrukken tonen per schot 4 flappen van 8 mm", () => {
    const [zet, druk] = [s.beelden.find((x) => x.soort === "plaatsen")!, s.beelden.find((x) => x.soort === "aandrukken")!];
    const schotten = druk.delen.filter((d) => d.rol === "actie").length;
    expect(schotten).toBeGreaterThan(0);
    for (const b of [zet, druk]) {
      expect(flappen(b).length).toBe(4 * schotten);
      for (const p of flappen(b)) {
        const breed = Math.max(...[0, 2].map((i) => Math.max(...p.punten.map((q) => q[i]!)) - Math.min(...p.punten.map((q) => q[i]!))));
        expect(breed).toBeCloseTo(8, 5);
      }
    }
  });
  it("de flappen gaan mee met het schot: in het beeld van het plaatsen staan ze even hoog boven hun plaats als het schot", () => {
    const [zet, druk] = [s.beelden.find((x) => x.soort === "plaatsen")!, s.beelden.find((x) => x.soort === "aandrukken")!];
    const y = (b: typeof zet) => Math.min(...flappen(b).flatMap((p) => p.punten.map((q) => q[1])));
    const blokY = (b: typeof zet) => Math.min(...b.delen.filter((d) => d.rol === "actie").map((d) => d.blok.min[1]));
    expect(y(zet) - y(druk)).toBeCloseTo(blokY(zet) - blokY(druk), 5);
    expect(y(zet) - y(druk)).toBeGreaterThan(10);
  });
  it("op zijn plaats ligt elke flap vlak tegen een wand of tegen een ander schot", () => {
    const druk = s.beelden.find((x) => x.soort === "aandrukken")!;
    for (const p of flappen(druk)) {
      // (een kort schot eindigt tegen een doorlopend schot: daar ligt de flap op dat schot)
      const wanden = druk.delen.filter((d) => d.blok.id !== p.id.split(":")[2]).map((d) => d.blok);
      const c = [0, 1, 2].map((i) => p.punten.reduce((a, q) => a + q[i]! / p.punten.length, 0));
      const afstand = Math.min(...wanden.map((z) => Math.hypot(...[0, 1, 2].map((i) => Math.max(z.min[i]! - c[i]!, 0, c[i]! - z.max[i]!)))));
      expect(afstand, p.id).toBeGreaterThan(0.1);
      // (0,3 mm binnen het eind van het schot; het schot zelf staat de dikte van het binnenpapier van de wand)
      expect(afstand, p.id).toBeLessThan(0.8);
    }
  });
  // V782 (0.9.7, stap C2): de O1 staat in de lijst herzien; de lijm op de flappen staat nu in het beeld en in de zin
  it("de zin noemt de flappen", () => {
    expect(zinTekst(tk, s.beelden.find((x) => x.soort === "plaatsen")!.zin)).toBe("Zet de schotten in de bak; lijm de flappen (8 mm) op de wanden.");
  });
  it("een kraagdeel van D3 heeft geen flappen (het vel is zo lang als het deel)", () => {
    expect(model("d3").stappen.flatMap((x) => x.beelden).flatMap((b) => b.papier).filter((p) => /:flap:/.test(p.id))).toEqual([]);
  });
});

// H15.3 (besluit 2 december 2026; plan 0.8.1, P3): een binnenkruis met een arm lager dan 3 is alleen een bodemvel.
// Het vel ligt op de bodem; de wanden zijn geen doel (de omslag van het buitenvel dekt ze).
describe("H15.3: het binnenvel van een lage bak is alleen een bodemvel", () => {
  const o0 = nieuwOntwerpVan("o1", "nl");
  const o = vulBekleding({ ...o0, parameters: { ...o0.parameters, Hi: { waarde: 15, bron: "gebruiker", status: "vastgezet" } } });
  const m = maakBeeldmodel(o, berekenTemplate(o), { geheel: true }).model;
  const s = m.stappen.find((x) => x.id.startsWith("bak.binnen"))!;
  it("het vel is één paneel en ligt op de bodem A", () => {
    expect(bc19({ ...m, stappen: [s] })).toEqual([]);
    const eind = s.beelden.filter((b) => !b.vanAchter).at(-1)!;
    const panelen = eind.papier.filter((p) => !p.geest && p.actie);
    expect(panelen.length).toBe(1);
    expect(panelen[0]!.doel).toEqual(["A"]);
    expect(panelen[0]!.punten.length).toBe(4);
  });
  // BR1, TS2 (plan 0.8.1, P3): het vel heet "bodem"; er is niets te vouwen, dus de zin zegt dat niet
  it("het paneel heet bodem en de zinnen noemen geen vouw", () => {
    expect(s.beelden.flatMap((b) => b.papier.filter((p) => !p.geest).map((p) => p.rol))).not.toContain("plaat");
    const zinnen = s.beelden.map((b) => zinTekst(tk, b.zin));
    expect(zinnen.some((z) => /Laat vel P\d+ in de opening zakken\./.test(z))).toBe(true);
    expect(zinnen.some((z) => /glad op de bodem/.test(z))).toBe(true);
    expect(zinnen.some((z) => /[Vv]ouw/.test(z))).toBe(false);
  });
});

// H11.2, TS2 (plan 0.8.1, P3): het vel van een schot of kraagdeel gaat over de bovenrand. De strook over de rand heet
// "bovenrand", niet "lange wand"; de zin zegt "over de bovenrand".
describe("H11.2: de namen en de zin van het vel van een schot en van een kraagdeel", () => {
  for (const [id, stap] of [["o1", "schotten"], ["d3", "kraag.buiten"]] as const) {
    it(`${id}: de strook over de rand heet bovenrand; geen "lange wand" in de zinnen`, () => {
      const s = los(id).stappen.find((x) => x.id.startsWith(stap))!;
      const rollen = new Set(s.beelden.flatMap((b) => b.papier.filter((p) => !p.geest).map((p) => p.rol)));
      expect(rollen.has("rand")).toBe(true);
      expect(rollen.has("langeWand")).toBe(false);
      const zinnen = s.beelden.map((b) => zinTekst(tk, b.zin));
      expect(zinnen.some((z) => /Vouw het vel over de bovenrand en wrijf aan/.test(z))).toBe(true);
      expect(zinnen.some((z) => /lange wand/.test(z))).toBe(false);
    });
  }
});

// H11.2, SC6 (plan 0.8.1, P3): de vouwreeks van het schotpapier: b. over de bovenrand naar de andere zijde, c. de
// flappen van 8 aan de uiteinden. De flappen komen op de wanden van de bak: haaks op het schot, niet om de kopse kant.
describe("H11.2, SC6: de flappen van het schotpapier staan haaks, na de vouw over de bovenrand", () => {
  const s = los("o1").stappen.find((x) => x.id.startsWith("schotten"))!;
  it("eerst over de bovenrand, dan de flappen (lang en kort schot)", () => {
    const sleutels = s.beelden.map((b) => b.zin.sleutel).filter((k) => k === "beeld.vouwOverRand" || k === "beeld.schotFlappen");
    expect(sleutels).toEqual(["beeld.vouwOverRand", "beeld.schotFlappen", "beeld.vouwOverRand", "beeld.schotFlappen"]);
    expect(s.beelden.some((b) => b.zin.sleutel === "beeld.vouwBinnen")).toBe(false);
    expect(zinTekst(tk, s.beelden.find((b) => b.zin.sleutel === "beeld.schotFlappen")!.zin)).toMatch(/^Houd het deel rechtop\. Vouw de flappen \(8 mm\) haaks opzij/); // (V1006: het strookje is al uitgesneden)
  });
  it("elke flap staat haaks op het schot, op het vlak van een kopse kant, 8 mm van het schot af", () => {
    for (const b of s.beelden.filter((x) => x.zin.sleutel === "beeld.schotFlappen")) {
      const schot = b.delen.find((d) => d.blok.code === "SL" || d.blok.code === "SK")!.blok;
      // (het schot staat rechtop op zijn onderrand: de lengte langs x, de dikte langs z; niets wijst door de tafel)
      expect(schot.min[1]).toBeCloseTo(0, 3);
      expect(schot.max[1] - schot.min[1]).toBeGreaterThan(schot.max[2] - schot.min[2]);
      for (const q of b.papier) for (const pt of q.punten) expect(pt[1], q.id).toBeGreaterThan(-0.01);
      const flappen = b.papier.filter((q) => !q.geest && q.rol === "flap");
      expect(flappen.length).toBe(4); // (V976: twee per kopse kant; het strookje van 2 ertussen stond omhoog; V1006: het is uitgesneden)
      for (const f of flappen) {
        const xs = f.punten.map((q) => q[0]);
        expect(Math.max(...xs) - Math.min(...xs), f.id).toBeLessThan(0.2);
        expect(Math.min(Math.abs(xs[0]! - schot.min[0]), Math.abs(xs[0]! - schot.max[0])), f.id).toBeLessThan(0.2);
      }
      // de flappen van de twee zijden wijzen van het schot af: voor en achter het schot
      const zs = flappen.flatMap((f) => f.punten.map((q) => q[2]));
      expect(Math.max(...zs)).toBeCloseTo(schot.max[2] + 8, 1);
      expect(Math.min(...zs)).toBeCloseTo(schot.min[2] - 8, 1);
    }
  });
  it("de strook over de bovenrand ligt op de rand, bij het lange en het korte schot", () => {
    for (const b of s.beelden.filter((x) => x.zin.sleutel === "beeld.schotFlappen")) {
      const schot = b.delen.find((d) => d.blok.code === "SL" || d.blok.code === "SK")!.blok;
      const rand = b.papier.find((q) => !q.geest && q.rol === "rand")!;
      // (de bovenrand is boven: de strook ligt op de bovenkant van het staande schot, over de hele dikte)
      for (const q of rand.punten) expect(q[1]).toBeCloseTo(schot.max[1], 1);
      const zs = rand.punten.map((q) => q[2]);
      expect(Math.min(...zs)).toBeCloseTo(schot.min[2], 1);
      expect(Math.max(...zs)).toBeCloseTo(schot.max[2], 1);
    }
  });
  it("het kraagvel van D3 heeft geen flappen (het vel is zo lang als het kraagdeel)", () => {
    const k = los("d3").stappen.find((x) => x.id.startsWith("kraag.buiten"))!;
    expect(k.beelden.some((b) => b.zin.sleutel === "beeld.schotFlappen")).toBe(false);
  });
});

describe("BR6b (plan 0.8.1, P7, O2): een vel zonder opening krijgt geen zin over een opening", () => {
  const zinnen = (id: string) => {
    const o = matrix().find((x) => x.id === id)!.maak();
    const r = berekenTemplate(o);
    const { model, stappen } = maakBeeldmodel(o, r, { camera: false });
    const vlakken = handleidingVlakken(o, r);
    return model.stappen.flatMap((s) => {
      const type = vlakken.find((v) => v.id === stappen.find((x) => x.nummer === s.nummer)?.vlak)?.type;
      return s.beelden.map((b) => ({ type, sleutel: b.zin.sleutel }));
    });
  };
  it("kraag: 'houd het boven zijn plaats'; de bak houdt 'in de opening zakken'", () => {
    const z = zinnen("kraagdoos-std");
    const kraag = z.filter((x) => x.type === "kraag").map((x) => x.sleutel);
    expect(kraag).toContain("beeld.velBovenPlaats");
    expect(kraag.filter((s) => s === "beeld.velBoven" || s === "beeld.velBovenPlat")).toEqual([]);
    expect(z.some((x) => x.type !== "kraag" && (x.sleutel === "beeld.velBoven" || x.sleutel === "beeld.velBovenPlat"))).toBe(true);
  });
  // (0.9.7, stap G, G-14, V930: de strook is plat; de zin noemt de plaat eronder en zegt niets over voorvouwen)
  it("binnenlinnen: 'houd vel P4 boven zijn plaats, over S2'", () => {
    const linnen = zinnen("chitsu-A-std").filter((x) => x.type === "binnenlinnen").map((x) => x.sleutel);
    expect(linnen).toContain("beeld.velBovenOver");
    expect(linnen.filter((s) => ["beeld.velBoven", "beeld.velBovenPlat", "beeld.velBovenPlaats"].includes(s))).toEqual([]);
  });
});
