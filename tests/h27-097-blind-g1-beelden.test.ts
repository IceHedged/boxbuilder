// Bouwplan 0.9, ronde 0.9.7, stap G (MT57), pakket GC: wat zes blinde lezers in 428 bestanden van de oude kaarten lazen (g1). Elk punt
// rekent het gedrag na: de code van de plaat waar het papier op komt (G-13, G-21), de zin bij een plat vel (G-14), de namen onder
// "Nodig" (G-18), de strook binnen in een veelhoek (G-19), het teken "snijden" (G-20), het vel op de bovenste plaat (G-22), de
// richtlijnen (G-23), het voorgevouwen binnenvel (G-24), de maat van de knip (G-26), de boog op het kartonvel (G-27), "180°" (G-29)
// en het teken "drogen" (G-32).
import { beforeAll, describe, expect, it } from "vitest";
import { hoekenVanOmtrek } from "../src/boxbuilder/kern/instructie/geometrie";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { omhulling, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { grijsbordPaginas, teksten } from "../src/boxbuilder/pdf/handleiding";
import type { HandleidingTeksten } from "../src/boxbuilder/teken/handleiding";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { beeldSvg, type BeeldVerslag } from "../src/boxbuilder/teken/beeld";
import { kadersVanStap, nodigKolom, tekenInstelling, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities } from "./helpers/composities";
import { maakBeeldmodel } from "./helpers/eens";

const tk = teksten("nl");
const te = teksten("en");
const modellen = new Map<string, Beeldmodel>();
const ontwerp = (id: string) => composities().find((c) => c.id === id)!.maak();
const klaar = (...ids: string[]) => beforeAll(() => {
  for (const id of ids) if (!modellen.has(id)) { const o = ontwerp(id); modellen.set(id, maakBeeldmodel(o, berekenTemplate(o)).model); }
}, 60000);
const alle = (id: string): Beeld[] => modellen.get(id)!.stappen.flatMap((s) => s.beelden);
const beeld = (id: string, nr: string): Beeld => alle(id).find((b) => b.id === nr)!;
/** De tekst op papier: het verslag van de tekening in het kader van de stappagina. */
function getekend(id: string, nr: string): { svg: string; teksten: BeeldVerslag["teksten"] } {
  const m = modellen.get(id)!;
  const x = m.stappen.flatMap((s) => kadersVanStap(s)).find((k) => k.beeld.id === nr)!;
  const verslag: BeeldVerslag = { teksten: [], hindernissen: [] };
  return { svg: beeldSvg(x.beeld, { ...tekenInstelling(m, tk, x.kader), verslag }), teksten: verslag.teksten };
}
const op = (id: string, nr: string) => getekend(id, nr).teksten.map((t) => t.tekst);
const zinnen = (id: string, t: HandleidingTeksten = tk) => alle(id).map((b) => zinTekst(t, b.zin));

describe("G-13, G-21 (V929, V934): de plaat waar het papier op komt, staat in het beeld", () => {
  klaar("bakkentoren@standaard", "veelhoek@standaard", "o4@standaard", "o3a@standaard", "kraagdoos@standaard", "d3@standaard", "d7@standaard");
  it("op het papier: \"op WK\", \"op B1\", \"op RA\", \"op F\"", () => {
    expect(op("bakkentoren@standaard", "5c")).toContain("op WK");
    expect(op("veelhoek@standaard", "3h")).toContain("op B1");
    expect(op("o4@standaard", "3b")).toContain("op RA");
    expect(op("kraagdoos@standaard", "12a")).toContain("op F"); // (V989: was 12b; was D3 8c, "op DV": sinds V979 staat haar klep open en staat DV zelf in beeld)
  });
  it("een vel van onder: de plaat waar het op komt en de platen ernaast houden hun code (D3 8f)", () => {
    // (V979: was D3 8c, toen de klep dicht was: de codes van de platen achter het vel stonden er toen niet op)
    expect(op("d3@standaard", "8f").filter((t) => t === "DZR")).toHaveLength(1);
    expect(op("d3@standaard", "8f")).not.toContain("op T");
    expect(op("d3@standaard", "8f")).toEqual(expect.arrayContaining(["P19", "T", "BV", "BZR", "DZL"]));
  });
  it("past de code niet op het papier, dan houdt de doorzichtige plaat haar code", () => {
    // twee platen D: voor (te zien) en achter (de wand waar de omslag op komt)
    expect(op("kraagdoos@standaard", "8g").filter((t) => t === "D")).toHaveLength(2);
    expect(op("o3a@standaard", "7d")).toEqual(expect.arrayContaining(["A2", "B2"]));
  });
  it("G-21: klep MK heeft haar code, en een pijl drukt het papier tegen haar aan", () => {
    const b = beeld("d7@standaard", "5c");
    expect(zinTekst(tk, b.zin)).toContain("klep MK");
    expect(op("d7@standaard", "5c")).toContain("MK");
    const mk = b.delen.find((d) => d.blok.id === "MK")!.blok;
    const pijl = b.pijlen.find((p) => p.soort === "recht")!;
    expect([0, 1].every((i) => pijl.naar[i]! > mk.min[i]! && pijl.naar[i]! < mk.max[i]!)).toBe(true);
    expect(Math.abs(pijl.naar[2] - mk.min[2])).toBeLessThan(1);
    expect(pijl.van[2]).toBeLessThan(pijl.naar[2]);
  });
  it("het hulpveld blijft niet in het beeldmodel", () => {
    for (const id of modellen.keys()) expect(alle(id).some((b) => "plaatVanVel" in b)).toBe(false);
  });
});

describe("G-14 (V930): een plat vel wordt niet \"voorgevouwen\"", () => {
  klaar("chitsu-A@standaard", "chitsu-B@standaard", "d4@standaard", "o1@standaard");
  it("de zin noemt de plaat waar het vel op of tegen komt", () => {
    expect(zinTekst(tk, beeld("chitsu-A@standaard", "3e").zin)).toBe("Houd vel P4 boven zijn plaats, over S2.");
    expect(zinTekst(te, beeld("chitsu-A@standaard", "3e").zin)).toBe("Hold sheet P4 above its place, over S2.");
    expect(zinTekst(tk, beeld("d4@standaard", "8h").zin)).toBe("Houd vel P15–P18 boven zijn plaats, tegen SV.");
  });
  it("\"Vouw … losjes voor\" staat alleen bij een vel met panelen in meer dan één vlak", () => {
    const vlakken = (b: Beeld) => new Set(b.papier.filter((p) => p.actie).map((p) => {
      const [a, c, d] = p.punten as [Vec3, Vec3, Vec3];
      const [u, v] = [c.map((x, i) => x - a[i]!), d.map((x, i) => x - a[i]!)] as [number[], number[]];
      const n = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
      const l = Math.hypot(...n) || 1;
      return n.map((x) => Math.round(Math.abs(x / l) * 10)).join();
    })).size;
    let n = 0;
    for (const id of modellen.keys()) for (const b of alle(id)) {
      if (!/losjes voor/.test(zinTekst(tk, b.zin))) continue;
      n++;
      expect(vlakken(b), `${id} ${b.id}`).toBeGreaterThan(1);
    }
    expect(n).toBeGreaterThan(3);
  });
});

describe("G-18 (V931): de stroken onder \"Nodig\" heten zoals in de zin", () => {
  klaar("d2@standaard", "o3a@standaard");
  it("D2 stap 5: binnen en buiten; O3a stap 9: de hele keten", () => {
    const kolom = (id: string, nr: number, t = tk) => {
      const m = modellen.get(id)!;
      return nodigKolom({ model: m, stap: m.stappen.find((s) => s.nummer === nr)!, template: m.template }, t).join(" ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
    };
    const d2 = kolom("d2@standaard", 5);
    expect(d2.match(/binnen\b/g)).toHaveLength(1);
    expect(d2.match(/buiten\b/g)).toHaveLength(1);
    expect(kolom("d2@standaard", 5, te)).toMatch(/inside[\s\S]*outside|outside[\s\S]*inside/);
    const naam = String(alle("o3a@standaard").find((b) => b.zin.sleutel === "beeld.strookDoor")!.zin.waarden!.code ?? "K1–K2–K3");
    expect(modellen.get("o3a@standaard")!.stappen.find((s) => s.nummer === 9)!.nodig.papier[0]!.strook).toEqual([naam]);
  });
});

describe("G-19, G-20 (V932, V933): de veelhoek", () => {
  klaar("veelhoek@standaard");
  it("G-19: de strook wordt binnen aangedrukt, met pijlen van het midden naar de wanden", () => {
    const b = beeld("veelhoek@standaard", "4c");
    expect(zinTekst(tk, b.zin)).toContain("binnen aan");
    expect(b.vouwen ?? []).toEqual([]);
    expect(b.papier.some((p) => p.geest && p.id.endsWith(":voor"))).toBe(false);
    expect(b.pijlen.length).toBeGreaterThan(2);
    for (const p of b.pijlen) expect(Math.hypot(p.van[0], p.van[2])).toBeLessThan(Math.hypot(p.naar[0], p.naar[2]));
  });
  it("G-20: \"Knip de inkepingen\" heeft het teken snijden", () => {
    const b = beeld("veelhoek@standaard", "3k");
    expect(zinTekst(tk, b.zin)).toMatch(/^Knip/);
    expect(b.symbolen.map((s) => s.soort)).toContain("snijden");
  });
});

describe("G-22 (V940): een vel op de bovenste plaat ligt niet onder het werkstuk", () => {
  klaar("d2@standaard", "d3@standaard");
  it("D2 9g, 9o en D3 7k: het vel gaat op de plaat en is te zien", () => {
    expect(zinTekst(tk, beeld("d2@standaard", "9g").zin)).toBe("Leg vel P10, P11 op DD, vouwlijn op de rand, en wrijf het glad.");
    expect(zinTekst(tk, beeld("d2@standaard", "9o").zin)).toBe("Leg vel P13, P14 op DD, vouwlijn op de rand, en wrijf het glad.");
    expect(op("d2@standaard", "9g")).toContain("P10, P11");
  });
  it("bij elk beeld \"op het vel\" ligt het vel onder het hele werkstuk", () => {
    for (const id of ["d2@standaard", "d3@standaard"]) for (const b of alle(id)) {
      if (!/op het vel/.test(zinTekst(tk, b.zin))) continue;
      const vel = b.papier.filter((p) => p.lijm).flatMap((p) => p.punten.map((q) => q[1]));
      const karton = b.delen.filter((d) => d.rol === "actie" && d.blok.materiaal === "karton").map((d) => d.blok);
      expect(Math.max(...vel), `${id} ${b.id}`).toBeLessThan(omhulling(karton).min[1]);
    }
  });
});

describe("G-23 (V935): richtlijnen op de echte hoeken", () => {
  klaar("d2@standaard", "veelhoek@standaard", "chitsu-B@standaard");
  it("elk begin van een richtlijn is een hoek van het deel of van het vel", () => {
    const opHoek = (id: string, nr: string, punten: (b: Beeld) => Vec3[]) => {
      const b = beeld(id, nr);
      expect(b.richtlijnen.length).toBeGreaterThan(2);
      for (const r of b.richtlijnen) expect(Math.min(...punten(b).map((p) => Math.hypot(p[0] - r.van[0], p[2] - r.van[2]))), `${id} ${nr}`).toBeLessThan(0.5);
    };
    const prisma = (b: Beeld) => b.delen.filter((d) => d.rol === "actie" && d.blok.prisma?.as === 1).flatMap((d) => d.blok.prisma!.punten.map((p): Vec3 => [p[0], 0, p[1]]));
    opHoek("d2@standaard", "12b", prisma);
    opHoek("veelhoek@standaard", "3n", (b) => [...prisma(b), ...b.delen.filter((d) => d.rol === "actie" && !d.blok.prisma).flatMap((d): Vec3[] => [[d.blok.min[0], 0, d.blok.min[2]], [d.blok.min[0], 0, d.blok.max[2]], [d.blok.max[0], 0, d.blok.min[2]], [d.blok.max[0], 0, d.blok.max[2]]])]);
    opHoek("chitsu-B@standaard", "5b", (b) => b.papier.filter((p) => p.actie).flatMap((p) => p.punten));
  });
  it("hoekenVanOmtrek: een driehoek drie, een rechthoek en een achthoek vier, een afgeronde hoek telt niet dubbel", () => {
    expect(hoekenVanOmtrek([[0, 0, 0], [100, 0, 0], [0, 0, 80]])).toHaveLength(3);
    expect(hoekenVanOmtrek([[0, 0, 0], [100, 0, 0], [100, 0, 80], [0, 0, 80]])).toHaveLength(4);
    expect(hoekenVanOmtrek(Array.from({ length: 8 }, (_, i): Vec3 => [50 * Math.cos((i * Math.PI) / 4), 0, 50 * Math.sin((i * Math.PI) / 4)]))).toHaveLength(4);
    expect(hoekenVanOmtrek([[0, 0, 0], [98, 0, 0], [100, 0, 2], [0, 0, 80]])).toHaveLength(3);
  });
  it("de tweede MD die wacht, ligt op de tafel", () => {
    const wacht = beeld("d2@standaard", "12b").delen.filter((d) => d.rol === "rest");
    expect(wacht).toHaveLength(1);
    expect(wacht[0]!.blok.min[1]).toBeCloseTo(0, 6);
    expect(Math.min(...beeld("d2@standaard", "12c").delen.map((d) => d.blok.min[1])), "12c").toBeCloseTo(0, 6);
    expect(Math.max(...beeld("d2@standaard", "12c").delen.map((d) => d.blok.min[1])), "12c").toBeLessThan(3);
    // in het beeld ervoor liggen zij op een stapel
    const stapel = beeld("d2@standaard", "12a").delen.map((d) => d.blok).sort((p, q) => p.min[1] - q.min[1]);
    expect(stapel).toHaveLength(2);
    expect(stapel[0]!.min[1]).toBeCloseTo(0, 6);
    expect(stapel[1]!.min[1]).toBeCloseTo(stapel[0]!.max[1], 6);
  });
});

describe("G-24 (V941): het voorgevouwen binnenvel", () => {
  klaar("bakkentoren-d5@standaard", "o1@standaard", "o1-pennenbak@standaard");
  it("boven de opening staan de wanden bijna rechtop en past het vel door de opening (BR6)", () => {
    for (const [id, nr] of [["bakkentoren-d5@standaard", "11b"], ["o1@standaard", "4b"], ["o1-pennenbak@standaard", "4b"]] as const) {
      const b = beeld(id, nr);
      const vel = b.papier.filter((p) => p.actie);
      const bodem = vel.find((p) => p.punten.every((q) => Math.abs(q[1] - p.punten[0]![1]) < 1e-6))!;
      const wanden = vel.filter((p) => p !== bodem && p.op);
      expect(wanden.length).toBeGreaterThan(1);
      for (const w of wanden) {
        const ys = w.punten.map((q) => q[1]);
        const xz = Math.min(...[0, 2].map((i) => Math.max(...w.punten.map((q) => q[i]!)) - Math.min(...w.punten.map((q) => q[i]!))));
        // de helling: niet meer dan 10° uit het lood
        expect(xz / (Math.max(...ys) - Math.min(...ys)), `${id} ${w.id}`).toBeLessThan(Math.tan((10 * Math.PI) / 180));
      }
      const [v, k] = [vel.flatMap((p) => p.punten), omhulling(b.delen.filter((d) => d.blok.materiaal === "karton").map((d) => d.blok))];
      for (const i of [0, 2] as const) expect(v.every((q) => q[i] > k.min[i] && q[i] < k.max[i])).toBe(true);
      expect(Math.min(...v.map((q) => q[1]))).toBeGreaterThan(k.max[1]);
    }
  });
  it("\"Strijk vel … glad op de bodem\": het bodemstuk heeft een contour, de losse doorzichtige wanden geen gestreepte randen", () => {
    const { svg } = getekend("o1-pennenbak@standaard", "4c");
    expect(svg).toContain('data-actie="1"');
    const b = beeld("o1-pennenbak@standaard", "4c");
    expect(b.papier.some((p) => p.geest && p.id.startsWith("P2:"))).toBe(true);
  });
});

describe("G-26 (V936): de maat van de knip ligt op het papier", () => {
  klaar("kraagdoos@standaard", "chitsu-B@standaard");
  it("van de hoek van de plaat tot de kniplijn, op de hoogte van het vel", () => {
    const b = beeld("kraagdoos@standaard", "5c");
    const m = b.maten.find((x) => x.naam === "hm")!;
    const vel = b.papier.filter((p) => p.id.startsWith("P7:")).flatMap((p) => p.punten);
    expect(m.waarde).toBeCloseTo(2.8, 6);
    for (const p of vel) expect(p[1]).toBeCloseTo(m.van[1], 6);
    // de knip: de punten met de grootste x + z; de maat eindigt op die lijn
    const knip = Math.max(...vel.map((p) => p[0] + p[2]));
    expect(m.naar[0] + m.naar[2]).toBeCloseTo(knip, 0);
  });
});

describe("G-27 (V937): een boog op een kartonvel", () => {
  it("D7: \"straal 25\" in de boog, geen maat van een ander deel erin, geen detail zonder maten", () => {
    const o = ontwerp("d7@standaard");
    const r = berekenTemplate(o);
    const vel = (t: HandleidingTeksten) => grijsbordPaginas(effectieveStuklijst(o, r), t, { aftekening: true, print: false }, 2, undefined, { stukLetter: true }).inhoud.map((p) => p.maak("")).find((s) => s.includes(">KU2<"))!;
    const s = vel(tk);
    const plek = (tekst: string) => { const m = new RegExp(`<text x="([\\d.]+)" y="([\\d.]+)"[^>]*>${tekst}</text>`).exec(s)!; return { x: Number(m[1]), y: Number(m[2]) }; };
    expect(s).toContain(">straal 25<");
    expect(vel(te)).toContain(">radius 25<");
    expect(s).not.toContain("data-detail=");
    // 115,5 (KA1) staat onder de snijlijn van KU2, "straal 25" erboven
    const blauw = [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)"([^>]*)>115,5<\/text>/g)].filter((m) => m[3]!.includes("bold") && !m[3]!.includes("rotate"));
    expect(blauw).toHaveLength(1);
    expect(Number(blauw[0]![2])).toBeGreaterThan(plek("straal 25").y + 5);
  });
});

describe("G-29, G-32 (V938, V939): \"180°\" en \"drogen\"", () => {
  klaar("kraagdoos@standaard", "d2@standaard");
  it("G-29: 180° ligt naast het deksel, met een witte rand", () => {
    const { svg, teksten: t } = getekend("kraagdoos@standaard", "12g"); // (V989: was 12h; V979: de Kubus draait niet meer om)
    const hoek = t.find((x) => x.soort === "hoek")!;
    expect(hoek.op).toBeUndefined();
    expect(svg).toMatch(/data-witte-rand="1">180°/);
    // vrij van elke code van het werkstuk
    const codes = t.filter((x) => x.soort === "code");
    expect(codes.length).toBeGreaterThan(3);
    for (const c of codes) expect(hoek.vak.x1 < c.vak.x0 || hoek.vak.x0 > c.vak.x1 || hoek.vak.y1 < c.vak.y0 || hoek.vak.y0 > c.vak.y1, c.tekst).toBe(true);
  });
  it("G-32: een stap met alleen losse platen heeft geen teken \"drogen\"", () => {
    const stap = modellen.get("d2@standaard")!.stappen.find((s) => s.nummer === 11)!;
    expect(stap.beelden.every((b) => ["beeld.bodemOpTafel", "beeld.losDeel"].includes(b.zin.sleutel))).toBe(true);
    expect(stap.beelden.some((b) => b.symbolen.some((s) => s.soort === "drogen"))).toBe(false);
  });
  it("elke zin heeft ten hoogste 15 woorden (BC22)", () => {
    for (const id of modellen.keys()) for (const t of [tk, te]) for (const z of zinnen(id, t)) expect(z.split(/\s+/).length, z).toBeLessThanOrEqual(15);
  });
});
