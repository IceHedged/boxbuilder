// Plan 0.8, W7 (H25.6.2, BR1–BR9, 14.1): bekleden. Papier nooit door karton (BR5, BR5a); binnen bekleden: het vel
// losjes voorgevouwen boven de opening, de panelen die nog niet zijn aangedrukt staan losjes in de bak (BR6); elk vel
// zijn eigen zinnen (BR8); geen dubbele zin (BR7, BC11).
import { matrix } from "../scripts/analyse-matrix";
import { handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { describe, expect, it } from "vitest";
import { bc11, bc16, bc19, bc3, bc3x } from "../src/boxbuilder/kern/instructie/controle";
import { basisRol } from "../src/boxbuilder/kern/instructie/bekleden";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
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
  it("BR5: geen papier in karton, geen dubbele zin (o2, d2, o3)", () => {
    for (const m of [o2, model("d2"), model("o3")]) expect(bc11(m, (t) => zinTekst(tk, t))).toEqual([]);
    // (het recept zelf: het vel op het eigen onderdeel)
    for (const m of [o2, los("d2"), los("o3")]) expect(bc3(m)).toEqual([]);
    expect(bc3(model("o3"))).toEqual([]);
  });
  // N52, vraag V18 (open): met het deel dat er al aan hangt in beeld (de deur aan de romp, de andere helft van de toren,
  // de klep aan de bak) loopt een omslag of paneel bij de scharnierrand door het andere deel. De uitslag is gemaakt voor
  // een los onderdeel. Deze test wordt groen als de vellen de scharnierrand volgen.
  // N54 (besluit V18): aan de scharnierrand geen omslag: bakkentoren (de strook van een helft) en de deuren van D2
  // N55 (besluit V19): de romp van D2 in losse stukken; het stuk van een zijwand stopt op de achterrand
  it("N54, N55: geen papier in het karton van het deel aan het scharnier (bakkentoren, d2)", () => {
    expect(bc3(model("bakkentoren"))).toEqual([]);
    expect(bc3(model("d2"))).toEqual([]);
  });
  // BR1, N56 (BC19): een vel met een doel ligt met zijn echte vorm op zijn doelplaat.
  // d7: de plaat KU van de kap heeft een boog; het vel ligt niet gespiegeld (de boog van het vel op de boog van de plaat).
  // d2: de deur staat open, gedraaid op de tafel; de driehoek binnen ligt langs de randen van de plaat DD.
  // d3: de scharnierwand heeft al een strook linnen; zijn vel gaat toch naar die wand, niet naar de bodem.
  it("N56: het vel ligt op zijn doel (d7 kap met boog, d2 deur open, d3 scharnierwand)", () => {
    for (const id of ["d7", "d2", "d3"] as const) expect(bc19(model(id)), id).toEqual([]);
    // de zin noemt de doelplaat: de driehoek binnen in de deur ligt op DD (niet op de zijwand DZ ernaast)
    const zinnen = model("d2").stappen.find((s) => s.id.startsWith("deur.binnen"))!.beelden.filter((b) => b.zin.sleutel === "beeld.velOpPlaat").map((b) => zinTekst(tk, b.zin));
    expect(zinnen.filter((z) => / op DD,/.test(z))).toHaveLength(2);
  });
  // N57: de doos ligt dicht (stabiel) bij het bekleden van de klep; de klep klapt alleen open om een omslag naar
  // binnen te vouwen. De vellen die al op de klep zitten, gaan mee als de klep op het vel gezet wordt.
  it("N57: geen papier in het karton van het deel dat aan het scharnier hangt (d3)", () => {
    expect(bc3(model("d3"))).toEqual([]);
  });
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
  it("BR8: met meer vellen in een stap noemt elke zin het vel (D2 deur buiten)", () => {
    const s = model("d2").stappen.find((x) => x.id === "deur.buiten:deur.buiten")!;
    const z = s.beelden.map((b) => zinTekst(tk, b.zin));
    expect(z.filter((x) => x.includes("(vel P")).length).toBeGreaterThan(2);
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

describe("BR7c (besluit gebruiker, STOP 2): flapjes eerst, naadloos", () => {
  it("o5 romp binnen en de strook van de veelhoekbak: geen paneel onder een flapje of overlap", () => {
    expect(bc16(model("o5"))).toEqual([]);
    expect(bc16(model("veelhoek"))).toEqual([]);
  });
  it("veelhoekbak: de strook begint bij de overlap; de overlap gaat om de hoek vóór de wanden", () => {
    const s = model("veelhoek").stappen.find((x) => x.id === "bak.buiten:bak.buiten")!;
    const sleutels = s.beelden.map((b) => b.zin.sleutel);
    expect(sleutels.indexOf("beeld.overlap")).toBe(sleutels.indexOf("beeld.strookBeginWand") + 1);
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

describe("H17.7, H3 (besluit gebruiker, STOP 2): het vel van een helft gaat om de hoek", () => {
  const m = model("bakkentoren");
  it("helft A buiten: op WL op het vel, dan om de hoek tegen WK, dan de omslagen op DD, dan naar binnen; papier op karton", () => {
    const s = m.stappen.find((x) => x.id.startsWith("helftA.buiten"))!;
    const vel = s.beelden.filter((b) => b.zin.vel === "P1" || b.zin.waarden?.code === "P1").map((b) => b.zin.sleutel);
    expect(vel.slice(0, 5)).toEqual(["beeld.velLijm", "beeld.opVelMet", "beeld.velOmHoek", "beeld.omslagOp", "beeld.omslagOpenRand"]);
    expect(s.beelden.find((b) => b.zin.sleutel === "beeld.velOmHoek")!.zin.waarden?.plaat).toBe("WK");
    expect(s.beelden.find((b) => b.zin.sleutel === "beeld.omslagOp")!.zin.waarden?.plaat).toBe("DD");
    // (het recept zelf; met de andere helft erbij: vraag V18, zie de test bij BR5)
    expect(bc3(los("bakkentoren"))).toEqual([]);
  });
  it("de driehoek ligt met zijn echte vorm op DD (niet op de verkeerde helft van zijn omhulling): de omslag gaat om de schuine rand", () => {
    const s = m.stappen.find((x) => x.id.startsWith("helftA.buiten"))!;
    const laatst = s.beelden.filter((b) => b.zin.vel === "P2" || b.zin.waarden?.code === "P2").at(-1)!;
    expect(laatst.zin.sleutel).toBe("beeld.vouwBinnen");
  });
});

describe("HL8 (STOP 2): gespiegelde deuren van D2", () => {
  const m = model("d2");
  it("het vel van de rechterdeur ligt op de rechterdeur, met die deur in de beelden", () => {
    const s = m.stappen.find((x) => x.id.startsWith("deur.buiten"))!;
    // N55 (plan 0.8.1): de romp heeft nu vijf losse stukken (P1–P5); de vellen van de rechterdeur zijn P12 en P13
    for (const code of ["P12", "P13"]) {
      const b = s.beelden.filter((x) => x.zin.vel === code || x.zin.waarden?.code === code);
      expect(b.length).toBeGreaterThan(1);
      // N52: de linkerdeur staat alleen in het beeld als deel van het geheel (hij hangt met de rechterdeur aan de romp)
      expect(b.every((x) => x.delen.some((d) => /R\d?$/.test(d.blok.id)) && (!x.delen.some((d) => /^D.*L\d?$/.test(d.blok.id)) || x.delen.some((d) => d.blok.id === "R")))).toBe(true);
    }
    // het recept zelf: alleen de rechterdeur
    const alleen = los("d2").stappen.find((x) => x.id.startsWith("deur.buiten"))!;
    for (const code of ["P12", "P13"]) {
      const b = alleen.beelden.filter((x) => x.zin.vel === code || x.zin.waarden?.code === code);
      expect(b.every((x) => x.delen.some((d) => /R\d?$/.test(d.blok.id)) && !x.delen.some((d) => /L\d?$/.test(d.blok.id)))).toBe(true);
    }
    expect(bc3(los("d2"))).toEqual([]);
  });
});

describe("CH4, S4 (STOP 2, open punten vóór de release)", () => {
  const chitsu = (n: string) => {
    const o = nieuwOntwerpVan("chitsu" as never, "nl", n);
    return maakBeeldmodel(o, berekenTemplate(o)).model;
  };
  it("chitsu A: elke strook binnenlinnen ligt over zijn eigen dunne plaat (P3 over S1, P4 over S2)", () => {
    const m = chitsu("A");
    const s = m.stappen.find((x) => x.id.endsWith(":binnenlinnen"))!;
    const midden = (code: string) => {
      const b = s.beelden.filter((x) => x.zin.vel === code || x.zin.waarden?.code === code).at(-1)!;
      const p = b.papier.filter((q) => q.id.startsWith(`${code}:`) && !q.geest).flatMap((q) => q.punten);
      return [0, 2].map((i) => p.reduce((t, q) => t + q[i]!, 0) / p.length);
    };
    const a = midden("P3");
    const b = midden("P4");
    expect(Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!)).toBeGreaterThan(20);
  });
  it("o4: het lipje met de pen krijgt lijm op K4; het lipje is de vrije lengte (S4)", () => {
    const m = model("o4");
    const b = m.stappen.flatMap((x) => x.beelden).find((x) => x.zin.sleutel === "beeld.lipjePen")!;
    expect(b.lijm.length).toBeGreaterThan(0);
    expect(b.lijm.every((l) => l.blok === "K4")).toBe(true);
    expect(b.zin.waarden?.l).toBe("24,5");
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
  const namen = (id: Parameters<typeof nieuwOntwerpVan>[0], stap: RegExp) => {
    const s = maak(id, true).stappen.find((x) => stap.test(x.id))!;
    return { s, rollen: [...new Set(s.beelden.flatMap((b) => b.papier.filter((p) => p.actie).map((p) => p.rol)))] };
  };
  it("d4, binnen van de schalen: elk vel is een plaat, niet de bodem; de zin zegt 'op de plaat'", () => {
    const { s, rollen } = namen("d4", /schaal.binnen/);
    expect(rollen).toEqual(["plaat"]);
    expect(s.beelden.filter((b) => b.zin.sleutel === "beeld.binnenBodem").map((b) => zinTekst(tk, b.zin))).toContain("Strijk vel P11 glad op de plaat.");
  });
  it("d2, de romp in losse stukken: een stuk op een wand heet wand, met flappen en omslagen; alleen het stuk 'bodem' heet bodem", () => {
    const { s, rollen } = namen("d2", /romp.buiten/);
    expect([...rollen].sort()).toEqual(["bodem", "flap", "omslag", "wand"]);
    expect(s.beelden.some((b) => b.zin.sleutel === "beeld.vouwOp")).toBe(false);
  });
});

// BR1, N56 d (plan 0.8.1, P2): ook een vel zonder doel uit de template heeft een doel. Een deel dat naar een plaat heet,
// komt op die plaat. In 0.8.0 lag het vel van het halve dak (SD) van D4 op een halve wand (SV), en het vel van de lange
// kraagwand (KV) van D3 op de korte (KZ).
describe("N56 d: het doel van een vel zonder doel uit de template", () => {
  const doelen = (id: Parameters<typeof nieuwOntwerpVan>[0], stap: RegExp) => {
    const s = maak(id, true).stappen.find((x) => stap.test(x.id))!;
    const uit = new Map<string, string[]>();
    for (const b of s.beelden) for (const p of b.papier) if (p.doel) uit.set(p.id.split(":")[0]!, p.doel);
    return { s, uit };
  };
  it("d4, binnen van de schalen: het vel SD op SD, het vel SV op SV; BC19 = 0", () => {
    const { s, uit } = doelen("d4", /schaal.binnen/);
    expect([...uit.values()].map((d) => d.map((id) => id.slice(0, 2)).filter((c, i, l) => l.indexOf(c) === i).join())).toEqual(["SZ", "SD", "SV"]);
    expect(bc19({ ...maak("d4", true), stappen: [s] })).toEqual([]);
  });
  it("d3, de kraag: het vel KV op KV, het vel KZ op KZ; de zin noemt de goede plaat; BC19 = 0", () => {
    const { s, uit } = doelen("d3", /kraag.buiten/);
    expect([...uit.values()]).toEqual([["KV1", "KV2"], ["KZ1", "KZ2"]]);
    const zinnen = s.beelden.filter((b) => b.zin.sleutel === "beeld.velOpPlaat").map((b) => zinTekst(tk, b.zin));
    expect(zinnen[0]).toContain("op KV");
    expect(zinnen[1]).toContain("op KZ");
    expect(bc19({ ...maak("d3", true), stappen: [s] })).toEqual([]);
  });
  it("een kruis (één vel per exemplaar) heeft alle platen van zijn vlak als doel; stuk per stuk zonder plaatnaam heeft geen doel", () => {
    const o1 = doelen("o1", /^bak.buiten/);
    expect([...o1.uit.values()][0]!.length).toBe(5);
    expect(doelen("d2", /romp.buiten/).uit.size).toBe(0);
  });
});

// H15.3 (wand-3), H2, H3 (plan 0.8.1, P3): een strook om drie wanden loopt om de bak, niet van de bak af; de overmaat
// aan de rugkant steekt voorbij de open rand (na drogen gelijk snijden).
describe("H15.3 wand-3: de strook om drie wanden ligt op alle drie de wanden", () => {
  it.each([["o3", /^dekselbak.buiten/, ["H2", "G", "H1"]], ["o3a", /^binnenbak.buiten/, ["C1a", "B1", "C1b"]], ["o3a", /^buitenbak.buiten/, ["C2a", "B2", "C2b"]]] as const)("%s %s", (id, stap, wanden) => {
    const m = model(id);
    const s = m.stappen.find((x) => stap.test(x.id))!;
    expect(bc19({ ...m, stappen: [s] })).toEqual([]);
    // elke wand heeft aan het eind een groot paneel op zijn buitenzijde (≤ 0,6 mm)
    const eind = s.beelden.at(-1)!;
    for (const w of wanden) {
      const blok = eind.delen.find((d) => d.blok.id === w)!.blok;
      const as = blok.max[0] - blok.min[0] < blok.max[2] - blok.min[2] ? 0 : 2;
      const op = eind.papier.filter((p) => !p.id.includes(":voor") && p.punten.every((q) => Math.min(Math.abs(q[as]! - blok.min[as]), Math.abs(q[as]! - blok.max[as])) < 0.6));
      const hoog = (p: (typeof op)[number]) => Math.max(...p.punten.map((q) => q[1])) - Math.min(...p.punten.map((q) => q[1]));
      expect(op.some((p) => hoog(p) > 0.8 * (blok.max[1] - blok.min[1])), w).toBe(true);
    }
  });
  it("de overmaat (2 mm) steekt voorbij de open rand van de eerste wand; aan de hoek ligt het paneel op de rib", () => {
    const m = model("o3");
    const s = m.stappen.find((x) => /^dekselbak.buiten/.test(x.id))!;
    const eind = s.beelden.at(-1)!;
    const [g, h] = ["G", "H2"].map((id) => eind.delen.find((d) => d.blok.id === id)!.blok);
    const p = eind.papier.filter((q) => q.punten.every((z) => Math.abs(z[0] - h!.max[0]) < 0.6)).sort((a, b) => b.punten.length - a.punten.length)
      .map((q) => q.punten.map((z) => z[2])).sort((a, b) => Math.max(...b) - Math.min(...b) - (Math.max(...a) - Math.min(...a)))[0]!;
    expect(Math.max(...p)).toBeCloseTo(g!.max[2], 3);
    expect(Math.min(...p)).toBeCloseTo(h!.min[2] - 2, 3);
  });
});

// H2, B7, BK1 (plan 0.8.1, P3): de strook om de romp van O3 heeft een opening voor de lade. De wanden blijven heel
// (de vouwlijn van de opening loopt niet door over de strook); de zij-omslag van de opening is geen overlap.
describe("H2, BK1: de strook om een romp met een opening (O3)", () => {
  const m = model("o3");
  const s = m.stappen.find((x) => /^romp.buiten/.test(x.id))!;
  const eind = s.beelden.at(-1)!;
  const maat = (p: (typeof eind.papier)[number], as: number) => Math.max(...p.punten.map((q) => q[as]!)) - Math.min(...p.punten.map((q) => q[as]!));
  it("de strook ligt op alle vier de wanden (BC19); geen overlap boven op een wand (BC16)", () => {
    expect(bc19({ ...m, stappen: [s] })).toEqual([]);
    expect(bc16({ ...m, stappen: [s] })).toEqual([]);
  });
  it("vier hele wanden en één overlap van 5 mm; de overlap komt vóór de wanden en de laatste wand dekt hem af", () => {
    const echt = eind.papier.filter((p) => !p.id.includes(":voor"));
    const wanden = echt.filter((p) => p.rol === "wand");
    const overlap = echt.filter((p) => p.rol === "overlap");
    expect(wanden).toHaveLength(4);
    expect(overlap).toHaveLength(1);
    // elke wand is zo hoog als de romp (94,5) + 2 mm overmaat aan de verborgen onderrand
    for (const w of wanden) expect(maat(w, 1)).toBeCloseTo(96.5, 3);
    expect(Math.max(maat(overlap[0]!, 0), maat(overlap[0]!, 2))).toBeCloseTo(5, 3);
    // tekenvolgorde (BR7b): eerste wand, overlap, de andere wanden; de laatste wand ligt in het vlak van de overlap
    const i = (p: (typeof echt)[number]) => echt.indexOf(p);
    expect(i(overlap[0]!)).toBe(1);
    const laatste = wanden.at(-1)!;
    expect(i(laatste)).toBeGreaterThan(i(overlap[0]!));
    const as = maat(laatste, 0) < 0.01 ? 0 : 2;
    expect(maat(overlap[0]!, as)).toBeLessThan(0.01);
    expect(overlap[0]!.punten[0]![as]).toBeCloseTo(laatste.punten[0]![as]!, 3);
  });
  it("de bovenrand van de wanden ligt op de rand van de romp; de overmaat (2 mm) steekt onder de romp uit", () => {
    const top = Math.max(...eind.delen.filter((d) => /^R[AZV]/.test(d.blok.id)).map((d) => d.blok.max[1]));
    for (const w of eind.papier.filter((p) => p.rol === "wand" && !p.id.includes(":voor"))) {
      expect(Math.max(...w.punten.map((q) => q[1]))).toBeCloseTo(top, 3);
      expect(Math.min(...w.punten.map((q) => q[1]))).toBeCloseTo(-2, 3);
    }
  });
});

// VH8, H25 (plan 0.8.1, P3): de binnenstrook van de veelhoekbak vouwt in elke binnenhoek; hij staat niet als één plat
// vel dwars door de bak.
describe("VH8: de binnenstrook van de veelhoekbak ligt op alle wanden", () => {
  const m = model("veelhoek");
  const s = m.stappen.find((x) => /^bak.binnen/.test(x.id))!;
  it("BC19: de strook ligt op elke wand", () => {
    expect(bc19({ ...m, stappen: [s] })).toEqual([]);
  });
  it("aan het eind ligt op de binnenzijde van elke wand een paneel van de strook, zo hoog als de strook", () => {
    const eind = s.beelden.filter((b) => b.papier.some((p) => p.rol !== "bodem")).at(-1)!;
    const wanden = eind.delen.filter((d) => /^B\d+$/.test(d.blok.id));
    expect(wanden.length).toBeGreaterThanOrEqual(5);
    const strook = [...new Set(eind.papier.filter((p) => !p.id.includes(":voor")).map((p) => p.id.split(":")[0]))][0]!;
    const panelen = eind.papier.filter((p) => p.id.startsWith(`${strook}:`) && !p.id.includes(":voor") && p.punten.length >= 3);
    // n wanden + de overlap
    expect(panelen.length).toBe(wanden.length + 1);
    // elk paneel staat rechtop (alle punten op één verticale lijn in het grondvlak per rand) en binnen de bak
    const straal = (q: readonly number[]) => Math.hypot(q[0]!, q[2]!);
    const buiten = Math.max(...wanden.flatMap((d) => [straal(d.blok.min), straal(d.blok.max)]));
    for (const p of panelen) for (const q of p.punten) expect(straal(q)).toBeLessThan(buiten);
  });
});

// VH8 (plan 0.8.1, P3): ook de binnenstrook van het opgezette deksel van de veelhoekbak vouwt in elke binnenhoek.
describe("VH8: de binnenstrook van het veelhoekdeksel ligt op alle dekselwanden", () => {
  it("BC19: de strook ligt op elke wand G; n panelen + de overlap", () => {
    const o0 = nieuwOntwerpVan("veelhoek", "nl");
    const o = vulBekleding({ ...o0, parameters: { ...o0.parameters, bovenkant: { waarde: 1, bron: "gebruiker", status: "vastgezet" } } });
    const m = maakBeeldmodel(o, berekenTemplate(o), { geheel: true }).model;
    const s = m.stappen.find((x) => /^deksel.binnen/.test(x.id))!;
    expect(bc19({ ...m, stappen: [s] })).toEqual([]);
    const eind = s.beelden.filter((b) => !/omdraaien/.test(b.soort)).at(-1)!;
    const wanden = eind.delen.filter((d) => /^G\d+$/.test(d.blok.id)).length;
    const perVel = new Map<string, number>();
    for (const p of eind.papier) if (!p.id.includes(":voor") && p.punten.length >= 3) perVel.set(p.id.split(":")[0]!, (perVel.get(p.id.split(":")[0]!) ?? 0) + 1);
    expect(Math.max(...perVel.values())).toBe(wanden + 1);
  });
});

// VK4, VK5 (plan 0.8.1, P3): de kraag van de veelhoekbak wordt op het papier gemaakt. a. het vel plat, lijmkant boven ·
// b. de kraagdelen op het vel · c. rollen tot een n-hoek, de overlap vastlijmen · d. het papier over de bovenrand naar
// binnen. Het papier is het scharnier: geen wand vouwt 180° terug, en geen papier gaat door het karton.
describe("VK4: de kraag van de veelhoekbak op het papier maken", () => {
  const o0 = nieuwOntwerpVan("veelhoek", "nl");
  const o = vulBekleding({ ...o0, parameters: { ...o0.parameters, bovenkant: { waarde: 2, bron: "gebruiker", status: "vastgezet" } } });
  const m = maakBeeldmodel(o, berekenTemplate(o), { geheel: true }).model;
  const s = m.stappen.find((x) => /^kraag.buiten/.test(x.id))!;
  const beelden = s.beelden.filter((b) => !b.vanAchter);
  const n = 8;
  const echt = (b: (typeof beelden)[number]) => b.papier.filter((p) => !p.geest && !p.id.includes(":voor"));
  it("VK4: de reeks is lijmen, delen plaatsen, rollen, sluiten, bovenrand", () => {
    expect(beelden.map((b) => b.soort)).toEqual(["lijmen", "plaatsen", "vouwen", "vouwen", "vouwen"]);
    expect(beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.velLijm", "beeld.kraagDelenSpleet", "beeld.kraagRollen", "beeld.kraagSluiten", "beeld.omslagBoven"]);
  });
  it("VK4a: het vel ligt plat op de tafel, de lijmkant boven, zonder karton", () => {
    const a = beelden[0]!;
    expect(a.delen).toHaveLength(0);
    for (const p of echt(a)) for (const q of p.punten) expect(Math.abs(q[1]), p.id).toBeLessThan(1e-6);
    expect(echt(a).every((p) => p.lijm)).toBe(true);
  });
  it("VK4b: de n delen komen van boven op het vel, naast elkaar, met de spleet g ertussen", () => {
    const b = beelden[1]!;
    expect(b.delen).toHaveLength(n);
    expect(b.delen.every((d) => d.rol === "actie")).toBe(true);
    expect(b.beweging?.richting).toEqual([0, -1, 0]);
    // na de beweging liggen de delen op het vel (y = 0); ze liggen naast elkaar in x, met de spleet g ertussen
    const til = b.beweging!.afstand;
    for (const d of b.delen) expect(d.blok.min[1] - til, d.blok.id).toBeCloseTo(0, 3);
    const rij = [...b.delen].sort((p, q) => p.blok.min[0] - q.blok.min[0]);
    // VK4b: tussen twee delen ligt precies de spleet g (g = 2t · tan(180°/n) bij de hoekmethode strook, VK1)
    const { g } = berekenTemplate(o).bekleding.flatMap((v) => (v.extra?.veelhoekKraag ? [v.extra.veelhoekKraag] : []))[0]!;
    expect(g).toBeCloseTo(2 * 2 * Math.tan(Math.PI / n), 6);
    for (let i = 1; i < rij.length; i++) expect(rij[i]!.blok.min[0] - rij[i - 1]!.blok.max[0], `spleet ${i}`).toBeCloseTo(g, 3);
    // de delen liggen plat: elk deel is t dik
    for (const d of b.delen) expect(d.blok.max[1] - d.blok.min[1], d.blok.id).toBeCloseTo(2, 3);
    // VK4b: de bovenrand van elk deel ligt op de eerste vouwlijn (alle delen op één lijn)
    expect(new Set(rij.map((d) => Math.round(d.blok.max[2] * 10))).size).toBe(1);
  });
  it("VK4c: na het sluiten staan n wanden rondom, elk op zijn eigen kraagdeel", () => {
    const dicht = beelden[3]!;
    const wanden = echt(dicht).filter((p) => p.rol === "wand");
    expect(wanden).toHaveLength(n);
    // de as van de ring ligt langs z (het eerste paneel ligt op de tafel): acht richtingen in het vlak x-y
    const mid = (p: { punten: readonly (readonly number[])[] }) => p.punten.reduce((a, q) => [a[0]! + q[0]! / p.punten.length, a[1]! + q[1]! / p.punten.length], [0, 0]);
    const c = wanden.map(mid).reduce((a, q) => [a[0]! + q[0]! / n, a[1]! + q[1]! / n], [0, 0]);
    const hoek = (p: (typeof wanden)[number]) => Math.round((Math.atan2(mid(p)[1]! - c[1]!, mid(p)[0]! - c[0]!) * 180) / Math.PI / 45);
    expect(new Set(wanden.map(hoek)).size).toBe(n);
    expect(dicht.zin.waarden?.maat).toBe("15");
  });
  it("BC19, BC3: in geen beeld gaat papier door het karton", () => {
    expect(bc19({ ...m, stappen: [s] })).toEqual([]);
  });
  it("VK5: daarna komt de stap 'Kraag in de bak'", () => {
    const i = m.stappen.indexOf(s);
    expect(m.stappen.slice(i + 1).some((x) => /kraag/i.test(x.id))).toBe(true);
  });
});

// H5, BR1 (plan 0.8.1, P3): het binnenvel begint op de bodem, ook als een wandpaneel groter is dan het bodempaneel (de
// pennenbak: Li 120, Wi 46, Hi 72). De lange wanden van het vel staan tegen de lange wanden B, niet plat op de tafel.
describe("H5: het binnenvel van een smalle, hoge bak begint op de bodem", () => {
  const o = nieuwOntwerpVan("o1", "nl", "pennenbak");
  const m = maakBeeldmodel(o, berekenTemplate(o), { geheel: true }).model;
  const s = m.stappen.find((x) => /^bak.binnen/.test(x.id))!;
  const eind = s.beelden.filter((b) => !b.vanAchter).at(-1)!;
  const echt = eind.papier.filter((p) => !p.geest && !p.id.includes(":voor"));
  it("het bodempaneel ligt op de bodem A en is zo groot als de bodem (120 × 46)", () => {
    const bodem = echt.filter((p) => p.rol === "bodem");
    expect(bodem).toHaveLength(1);
    const xs = bodem[0]!.punten.map((q) => q[0]);
    const zs = bodem[0]!.punten.map((q) => q[2]);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(120, 3);
    expect(Math.max(...zs) - Math.min(...zs)).toBeCloseTo(46, 3);
    const a = eind.delen.find((d) => d.blok.id === "A")!.blok;
    for (const q of bodem[0]!.punten) expect(q[1]).toBeCloseTo(a.max[1], 3);
  });
  it("de lange wanden van het vel staan rechtop tegen de wanden B", () => {
    const wanden = echt.filter((p) => p.rol === "langeWand");
    expect(wanden.length).toBeGreaterThan(0);
    for (const p of wanden) {
      const zs = p.punten.map((q) => q[2]);
      const ys = p.punten.map((q) => q[1]);
      expect(Math.max(...zs) - Math.min(...zs), p.id).toBeLessThan(1e-6);
      expect(Math.abs(zs[0]!), p.id).toBeCloseTo(23, 3);
      expect(Math.max(...ys) - Math.min(...ys), p.id).toBeGreaterThan(50);
    }
  });
  it("BC19: het vel ligt op al zijn doelplaten", () => {
    expect(bc19({ ...m, stappen: [s] })).toEqual([]);
  });
});

// H2.1, BR1 (plan 0.8.1, P3): een kast met ongelijke platen (chitsu B: de kopkleppen F1 en F2 zijn niet even lang). Het
// linnen ligt niet gespiegeld: elk paneel van het vel ligt precies op zijn eigen plaat.
describe("H2.1: het linnen van chitsu B ligt met elk paneel op zijn eigen plaat", () => {
  const o = nieuwOntwerpVan("chitsu", "nl", "B");
  const m = maakBeeldmodel(o, berekenTemplate(o), { geheel: true }).model;
  const s = m.stappen.find((x) => /^kast.buiten/.test(x.id))!;
  it("de kopkleppen zijn niet even lang (anders zegt deze test niets)", () => {
    const b = s.beelden.find((x) => x.delen.some((d) => d.blok.id === "F1"))!;
    const lang = (id: string) => {
      const d = b.delen.find((x) => x.blok.id === id)!.blok;
      return d.max[2] - d.min[2];
    };
    expect(Math.abs(lang("F1") - lang("F2"))).toBeGreaterThan(0.5);
  });
  it("in het eerste beeld met de panelen ligt onder elke plaat haar eigen stuk van het vel: dezelfde maat, dezelfde plaats", () => {
    const b = s.beelden.find((x) => x.papier.filter((p) => !p.geest).length > 5)!;
    for (const id of ["P1", "P2", "P3", "E1", "E2", "F1", "F2"]) {
      const d = b.delen.find((x) => x.blok.id === id)!.blok;
      // V778 (0.9.7, stap C2; BC18): met meer dan 35 panelen in een beeld worden panelen in één vlak samengevoegd (een paneel per
      // plaat bestaat dan niet meer): elke hoek van de plaat is een hoekpunt van het vel, op dezelfde plaats
      // (een plaat mag 1 mm smaller zijn dan zijn paneel: de kopkleppen F zijn 2 mm smaller dan de rug)
      const punten = b.papier.filter((p) => !p.geest).flatMap((p) => p.punten);
      const past = [d.min[0], d.max[0]].every((x) => [d.min[2], d.max[2]].every((z) => punten.some((q) => Math.abs(q[2] - z) < 0.05 && Math.abs(q[0] - x) < 1.05)));
      expect(past, id).toBe(true);
      // (KD-L7) en er zit geen gat onder de plaat: 9 punten per plaat (2, 50 en 98 % van de breedte en de diepte) liggen op het vel
      const vel = b.papier.filter((p) => !p.geest).map((p) => p.punten.map((q) => [q[0], q[2]] as const));
      const erin = (x: number, z: number) => vel.some((v) => v.reduce((in_, [x0, z0], i) => {
        const [x1, z1] = v[(i + 1) % v.length]!;
        return z0 > z !== z1 > z && x < x0 + ((z - z0) / (z1 - z0)) * (x1 - x0) ? !in_ : in_;
      }, false));
      for (const f of [0.02, 0.5, 0.98]) for (const h of [0.02, 0.5, 0.98]) expect(erin(d.min[0] + f * (d.max[0] - d.min[0]), d.min[2] + h * (d.max[2] - d.min[2])), `${id} ${f} ${h}`).toBe(true);
    }
  });
  it("BC19: het vel ligt op al zijn doelplaten", () => {
    expect(bc19({ ...m, stappen: [s] })).toEqual([]);
  });
});

// H2.1, BR1 (plan 0.8.1, P3): de omslag van elke plaat van een kast vouwt om. De fout: een omslag naast een plaat die
// niet de basis is (O2: K2 en K3; chitsu B: P1, P3 en de kopkleppen) hoorde bij het vlakke net en bleef plat liggen.
describe("H2.1: de omslag van elke plaat van een kast vouwt om", () => {
  for (const [id, variant] of [["o2", undefined], ["chitsu", "B"]] as const) {
    const o = nieuwOntwerpVan(id, "nl", variant);
    const s = maakBeeldmodel(o, berekenTemplate(o), { geheel: true }).model.stappen.find((x) => /^kast.buiten/.test(x.id))!;
    it(`${id}: in het laatste beeld ligt geen omslag meer plat onder de platen`, () => {
      const eind = s.beelden.at(-1)!;
      // (plat ligt een omslag onder de platen; omgevouwen ligt hij op een plaat, of in een spleet op het linnen)
      const onder = Math.min(...eind.delen.map((d) => d.blok.min[1]));
      const omslagen = eind.papier.filter((p) => !p.geest && p.rol === "omslag");
      expect(omslagen.length).toBeGreaterThan(3);
      for (const p of omslagen) expect(Math.min(...p.punten.map((q) => q[1])), p.id).toBeGreaterThan(onder + 0.3);
    });
    it(`${id}: in het beeld "hoeken knippen" zijn de omslagen het deel met de actie`, () => {
      const b = s.beelden.find((x) => x.zin.sleutel === "beeld.hoeken")!;
      const actie = b.papier.filter((p) => p.actie);
      expect(actie.length).toBeGreaterThan(3);
      for (const p of actie) expect(p.rol, p.id).toBe("omslag");
    });
  }
});

// VH8, TS1 (plan 0.8.1, P3): de strook binnen in een veelhoek gaat wand na wand; de panelen heten "wand", niet "omslag".
describe("VH8: de strook binnen in een veelhoek heeft wanden, geen omslagen", () => {
  const s = model("veelhoek").stappen.find((x) => x.id.startsWith("bak.binnen"))!;
  it("één beeld drukt alle wanden aan; de zin noemt de wanden en de hoeken", () => {
    const b = s.beelden.filter((x) => x.zin.sleutel === "beeld.strookBinnenWanden");
    expect(b.length).toBe(1);
    expect(b[0]!.papier.filter((p) => p.actie && p.rol === "wand").length).toBeGreaterThanOrEqual(7);
    expect(zinTekst(tk, b[0]!.zin)).toBe("Druk de strook aan, wand na wand, tot in elke hoek (vel P3).");
  });
  it("geen zin noemt omslagen op een wand", () => {
    expect(s.beelden.map((x) => x.zin.sleutel)).not.toContain("beeld.omslagOp");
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

// H18.5, N50, BR1 (plan 0.8.1, P3): één vel over doos en klep (D7): het paneel op de klep heet "klep"; de zinnen noemen MK.
describe("H18.5: het vel over doos en klep noemt de klep", () => {
  const s = model("d7").stappen.find((x) => x.id.includes("doos.buiten"))!;
  it("het paneel op de klep heeft de rol klep, in de ronde van de lange wanden", () => {
    const b = s.beelden.find((x) => x.zin.sleutel === "beeld.vouwOpKlep")!;
    expect(b.zin.waarden?.klep).toBe("MK");
    expect(b.papier.filter((p) => p.actie).map((p) => p.rol).sort()).toEqual(["klep", "langeWand", "langeWand"]);
  });
  it("de zin van de omslagen noemt de klep", () => {
    const b = s.beelden.find((x) => x.zin.sleutel === "beeld.vouwBinnenKlep")!;
    expect(zinTekst(tk, b.zin)).toBe("Vouw de omslag naar binnen, ook om klep MK, en wrijf aan.");
  });
  it("geen paneel van dit vel heet nog \"paneel\"", () => {
    expect(s.beelden.flatMap((x) => x.papier).filter((p) => p.rol === "paneel")).toEqual([]);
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

// M3a (besluit 2 dec 2026; plan 0.8.1, P3): de kraag van D3: het vel gaat over de bovenrand (niet onder de kraag door);
// de binnenhelft van het vel van KV ligt tussen de delen KZ.
describe("M3a: het vel van een kraagdeel van D3 gaat over de bovenrand", () => {
  const s = model("d3").stappen.find((x) => x.beelden.some((b) => b.zin.sleutel === "beeld.vouwOverRand" && b.delen.some((d) => d.blok.id === "KV1")))!;
  const beelden = s.beelden.filter((b) => b.zin.sleutel === "beeld.vouwOverRand");
  it("de rand van elk vel ligt op de bovenkant van de kraag; geen papier onder de tafel", () => {
    expect(beelden.length).toBe(2);
    for (const b of beelden) {
      const top = Math.max(...b.delen.map((d) => d.blok.max[1]));
      const rand = b.papier.filter((p) => p.actie && p.rol === "rand");
      expect(rand.length).toBe(1);
      expect(Math.min(...rand[0]!.punten.map((q) => q[1]))).toBeGreaterThan(top - 1);
      expect(Math.min(...b.papier.filter((p) => !p.geest).flatMap((p) => p.punten.map((q) => q[1])))).toBeGreaterThan(-0.01);
    }
  });
  it("de binnenhelft van het vel van KV ligt tussen KZ1 en KZ2", () => {
    const b = beelden.find((x) => x.papier.some((p) => p.actie && p.doel?.includes("KV1")) || x.zin.vel !== undefined)!;
    const blok = (id: string) => b.delen.find((d) => d.blok.id === id)!.blok;
    const kv = beelden.map((x) => x.papier.filter((p) => p.actie && p.rol === "omslag")[0]!).find((p) => Math.abs(Math.max(...p.punten.map((q) => q[2])) - Math.min(...p.punten.map((q) => q[2]))) < 0.5)!;
    expect(Math.min(...kv.punten.map((q) => q[0]))).toBeGreaterThanOrEqual(blok("KZ1").max[0] - 0.01);
    expect(Math.max(...kv.punten.map((q) => q[0]))).toBeLessThanOrEqual(blok("KZ2").min[0] + 0.01);
  });
});

// H11.5, BR1, N56 (plan 0.8.1, P3): een lade met een eigen hoogte (O5, Hk2) heeft een eigen vel. Dat vel komt op de
// platen van die lade, niet op de eerste lade (daar passen de wanden niet: ze klapten naar binnen op de bodem).
describe("H11.5: het vel van een lade met een eigen hoogte komt op die lade", () => {
  const o0 = nieuwOntwerpVan("o5", "nl");
  const o = vulBekleding({ ...o0, parameters: { ...o0.parameters, Hk2: { waarde: 60, bron: "gebruiker", status: "vastgezet" } } });
  const r = berekenTemplate(o);
  const m = maakBeeldmodel(o, r, { geheel: true }).model;
  it("de vlakken van de lades noemen per lade de platen", () => {
    for (const id of ["lade.buiten", "lade.binnen"]) {
      const lades = r.bekleding.find((v) => v.id === id)!.extra!.lades!;
      expect(lades.length).toBeGreaterThan(1);
      expect(lades[0]!.blokken).toContain("LB1");
      expect(lades[1]!.blokken).toContain("LB2");
    }
  });
  for (const vlak of ["lade.buiten", "lade.binnen"]) {
    it(`${vlak}: het laatste vel staat op lade 2, met de wanden tegen de wanden van lade 2`, () => {
      const s = m.stappen.find((x) => x.id.startsWith(vlak))!;
      expect(bc19({ ...m, stappen: [s] })).toEqual([]);
      const eind = s.beelden.filter((b) => !b.vanAchter).at(-1)!;
      expect(eind.delen.some((d) => d.blok.id === "LB2")).toBe(true);
      const vel = eind.papier.filter((p) => !p.geest && p.actie).map((p) => p.id.split(":")[0]!)[0]!;
      const wanden = eind.papier.filter((p) => !p.geest && p.id.startsWith(`${vel}:`) && (p.rol === "langeWand" || p.rol === "korteWand"));
      expect(wanden.length).toBeGreaterThan(0);
      // (een wand staat rechtop: hoger dan 35 mm; de wand van lade 1 is 40 − t hoog, die van lade 2 60 − t)
      for (const p of wanden) expect(Math.max(...p.punten.map((q) => q[1])) - Math.min(...p.punten.map((q) => q[1])), p.id).toBeGreaterThan(35);
    });
  }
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

// H5, BR1 (plan 0.8.1, P3): de romp van een ladekast met één lade is diep en smal (160 × 42, 125 diep). Het bodempaneel
// van het binnenkruis is dan kleiner dan de helft van een wandpaneel. Het vel begint toch op de bodem (de rugwand R).
describe("H5: het binnenvel van een diepe, smalle romp begint op de rugwand", () => {
  const o0 = nieuwOntwerpVan("o5", "nl");
  const o = vulBekleding({ ...o0, parameters: { ...o0.parameters, n: { waarde: 1, bron: "gebruiker", status: "vastgezet" } } });
  const m = maakBeeldmodel(o, berekenTemplate(o)).model;
  const s = m.stappen.find((x) => x.id.startsWith("romp.binnen"))!;
  it("het vel ligt op de rugwand en op alle wanden", () => {
    expect(bc19({ ...m, stappen: [s] })).toEqual([]);
  });
  it("het eerste paneel dat wordt aangedrukt is de bodem", () => {
    const eerste = s.beelden.find((b) => b.soort === "aandrukken")!;
    expect(eerste.papier.filter((p) => !p.geest && p.actie).map((p) => p.rol)).toEqual(["bodem"]);
  });
});

// H11.2, BR1 (plan 0.8.1, P3): het papier van een schot of kraagdeel vouwt over de bovenrand. De rand (t breed) is een
// eigen paneel, met een vouwlijn aan elke kant. Zonder die tweede vouwlijn zat de rand vast aan een zijpaneel; bij een
// lage kraag (D3, scharnier rechts: 9,8 hoog) stak dat paneel 2 mm buiten het kraagdeel.
describe("H11.2: het papier van een lage kraag ligt op het kraagdeel", () => {
  const o0 = nieuwOntwerpVan("d3", "nl");
  const o = vulBekleding({ ...o0, parameters: { ...o0.parameters, scharnier: { ...o0.parameters.scharnier!, waarde: 1 } } });
  const r = berekenTemplate(o);
  const m = maakBeeldmodel(o, r).model;
  it("de kraag is laag en het vel ligt op zijn kraagdelen", () => {
    const v = r.bekleding.find((x) => x.id === "kraag")!;
    expect(v.maat.Ho).toBeLessThan(15);
    const s = m.stappen.find((x) => x.id.startsWith("kraag.buiten"))!;
    expect(bc19({ ...m, stappen: [s] })).toEqual([]);
  });
  // M3: het kraagdeel is kt = t + 2p dik; de rand in het vel is even breed (anders past het vel niet haaks om de rand)
  it("de rand in het vel is kt breed; het vel snijdt niet door de kraag (BR5)", () => {
    const v = r.bekleding.find((x) => x.id === "kraag")!;
    for (const x of v.extra!.schotten!) expect(x.rand).toBeCloseTo(v.maat.Wo, 6);
    const s = m.stappen.find((x) => x.id.startsWith("kraag.buiten"))!;
    expect(bc3x({ ...m, stappen: [s] })).toEqual([]);
  });
  it("geen paneel van het vel is hoger dan het kraagdeel", () => {
    const s = m.stappen.find((x) => x.id.startsWith("kraag.buiten"))!;
    const eind = s.beelden.filter((b) => !b.vanAchter).at(-1)!;
    const hoog = Math.max(...eind.delen.filter((d) => d.blok.id.startsWith("K")).map((d) => d.blok.max[1] - d.blok.min[1]));
    for (const p of eind.papier.filter((q) => !q.geest)) expect(Math.max(...p.punten.map((q) => q[1])) - Math.min(...p.punten.map((q) => q[1])), p.id).toBeLessThanOrEqual(hoog + 0.5);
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

// VH8, TS1 (plan 0.8.1, P3): een veelhoek heeft geen lange en korte wanden. De zin noemt alleen het nummer van de wand
// (en blijft binnen 15 woorden, BC22).
describe("VH8: de zin van de strook om een veelhoek noemt alleen het nummer van de wand", () => {
  it("veelhoek: geen 'korte wand' in de zinnen van de strook", () => {
    const zinnen = los("veelhoek").stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel.startsWith("beeld.strookWand")).map((b) => zinTekst(tk, b.zin));
    expect(zinnen.length).toBeGreaterThan(4);
    for (const z of zinnen) {
      expect(z).toMatch(/^Vouw de strook om naar wand B[1-8] en wrijf aan/);
      expect(z.split(/\s+/).length).toBeLessThanOrEqual(15);
    }
  });
  it("een rechthoekige bak houdt 'de lange wand' en 'de korte wand'", () => {
    const zinnen = los("o3").stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.strookWand").map((b) => zinTekst(tk, b.zin));
    expect(zinnen.some((z) => /de korte wand/.test(z))).toBe(true);
  });
});

// H11.2, SC6 (plan 0.8.1, P3): de vouwreeks van het schotpapier: b. over de bovenrand naar de andere zijde, c. de
// flappen van 8 aan de uiteinden. De flappen komen op de wanden van de bak: haaks op het schot, niet om de kopse kant.
describe("H11.2, SC6: de flappen van het schotpapier staan haaks, na de vouw over de bovenrand", () => {
  const s = los("o1").stappen.find((x) => x.id.startsWith("schotten"))!;
  it("eerst over de bovenrand, dan de flappen (lang en kort schot)", () => {
    const sleutels = s.beelden.map((b) => b.zin.sleutel).filter((k) => k === "beeld.vouwOverRand" || k === "beeld.schotFlappen");
    expect(sleutels).toEqual(["beeld.vouwOverRand", "beeld.schotFlappen", "beeld.vouwOverRand", "beeld.schotFlappen"]);
    expect(s.beelden.some((b) => b.zin.sleutel === "beeld.vouwBinnen")).toBe(false);
    expect(zinTekst(tk, s.beelden.find((b) => b.zin.sleutel === "beeld.schotFlappen")!.zin)).toMatch(/^Houd het schot rechtop. Vouw de flappen van 8 mm haaks naar buiten/);
  });
  it("elke flap staat haaks op het schot, op het vlak van een kopse kant, 8 mm van het schot af", () => {
    for (const b of s.beelden.filter((x) => x.zin.sleutel === "beeld.schotFlappen")) {
      const schot = b.delen.find((d) => d.blok.code === "SL" || d.blok.code === "SK")!.blok;
      // (het schot staat rechtop op zijn onderrand: de lengte langs x, de dikte langs z; niets wijst door de tafel)
      expect(schot.min[1]).toBeCloseTo(0, 3);
      expect(schot.max[1] - schot.min[1]).toBeGreaterThan(schot.max[2] - schot.min[2]);
      for (const q of b.papier) for (const pt of q.punten) expect(pt[1], q.id).toBeGreaterThan(-0.01);
      const flappen = b.papier.filter((q) => !q.geest && q.rol === "flap");
      expect(flappen.length).toBe(6);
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
  it("binnenlinnen: 'houd het boven zijn plaats'", () => {
    const linnen = zinnen("chitsu-A-std").filter((x) => x.type === "binnenlinnen").map((x) => x.sleutel);
    expect(linnen).toContain("beeld.velBovenPlaats");
    expect(linnen.filter((s) => s === "beeld.velBoven" || s === "beeld.velBovenPlat")).toEqual([]);
  });
});
