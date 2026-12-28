// Bouwplan 0.9, ronde 0.9.7, stap G (MT57), slot: het herstel na de tweede blinde lezing (docs/0.9.7/blind-g2-oordeel.json, G2-1 tot en met
// G2-5) en na de nakijker (L11-1 tot en met L11-5): V942 tot en met V949. Onderaan: gedrag van V914 tot en met V941 dat nog geen test had.
import { beforeAll, describe, expect, it } from "vitest";
import { maatBedekt } from "../src/boxbuilder/kern/instructie/camera";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { matPunt, omhulling, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { KIJK_MAT, projecteer } from "../src/boxbuilder/kern/zicht";
import { grijsbordPaginas, teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { kadersVanStap, tekenInstelling, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities } from "./helpers/composities";
import { maakBeeldmodel } from "./helpers/eens";

const tk = teksten("nl");
const te = teksten("en");
const KAARTEN = ["d2", "d3", "d4", "d7", "kraagdoos", "magneetdoos", "o3", "o3a", "o2", "o4", "chitsu-A", "chitsu-B", "bakkentoren", "o1-pennenbak", "modulair-sierdoos"] as const;
const ontwerp = (k: string) => (k === "theedoosMagneet" ? voorbeeld("theedoosMagneet", "nl") : composities().find((c) => c.id === `${k}@standaard`)!.maak());
const modellen = new Map<string, Beeldmodel>();
beforeAll(() => {
  for (const k of [...KAARTEN, "theedoosMagneet"]) { const o = ontwerp(k); modellen.set(k, maakBeeldmodel(o, berekenTemplate(o)).model); }
}, 60000);
const beelden = (k: string): Beeld[] => modellen.get(k)!.stappen.flatMap((s) => s.beelden);
const beeld = (k: string, nr: string): Beeld => beelden(k).find((b) => b.id === nr)!;
const met = (k: string, ...sleutels: string[]): Beeld[] => beelden(k).filter((b) => sleutels.includes(b.zin.sleutel));
const nl = (b: Beeld) => zinTekst(tk, b.zin);
const en = (b: Beeld) => zinTekst(te, b.zin);
const karton = (b: Beeld) => b.delen.filter((d) => d.blok.materiaal === "karton");
const ver = (p: Vec3, q: Vec3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const mid = (p: Vec3, q: Vec3): Vec3 => [0, 1, 2].map((i) => (p[i]! + q[i]!) / 2) as Vec3;
const papier = (b: Beeld, p: Vec3) => projecteer(matPunt(KIJK_MAT[b.camera], p));
const inLoep = (b: Beeld, p: Vec3) => { const [c, q] = [papier(b, b.loep!.midden), papier(b, p)]; return Math.hypot(c.x - q.x, c.y - q.y) <= b.loep!.straal + 1e-6; };
const svg = (k: string, b: Beeld) => { const m = modellen.get(k)!; const x = m.stappen.flatMap((s) => kadersVanStap(s)).find((z) => z.beeld.id === b.id)!; return beeldSvg(x.beeld, tekenInstelling(m, tk, x.kader)); };

describe("V942 (G2-1): wat aan de doos vastzit, draait niet los van de doos om", () => {
  // (V971 en V979, stap H: de klep van D7 en van D3 staat open; geen kaart draait nog een deel om dat aan de doos vastzit)
  it.each(["d3", "d7"])("%s: de klep staat open: geen beeld draait de doos of de klep om", (k) => {
    expect(met(k, "beeld.omdraaien", "beeld.draaiTerug").filter((b) => karton(b).some((d) => /^(A|B|BV|MK|T)$/.test(d.blok.code))).map(nl)).toEqual([]);
  });
  it.each(["d2", "d3", "d7", "kraagdoos"])("%s: wat omdraait, draait in zijn geheel: de boog gaat over het actiedeel", (k) => {
    for (const b of met(k, "beeld.omdraaien", "beeld.draaiTerug")) {
      const h = omhulling(karton(b).filter((d) => d.rol === "actie").map((d) => d.blok));
      const p = b.pijlen.find((x) => x.soort === "draai")!;
      expect([p.van[0], p.naar[0]], b.id).toEqual([expect.closeTo(h.min[0], 0), expect.closeTo(h.max[0], 0)]);
    }
  });
  it("een los deel dat op de tafel wacht (MD van D2) draait niet mee, en de zin houdt haar eigen naam", () => {
    const b = met("d2", "beeld.draaiTerug").find((x) => karton(x).some((d) => d.blok.code === "MD"))!;
    expect(nl(b)).toBe("Draai de romp terug.");
    expect(karton(b).filter((d) => d.rol !== "actie").map((d) => d.blok.code)).toContain("MD");
  });
});

describe("V943 (G2-2, H16.3): de omslag van het kraagvel gaat buiten tegen de wand", () => {
  it("Kraagdoos 8e en 8k: buiten, tegen wand D en tegen wand E", () => {
    expect(met("kraagdoos", "beeld.omslagBuitenWand").map(nl)).toEqual(["Druk de omslag van vel P3, P4 buiten aan tegen wand D.", "Druk de omslag van vel P5, P6 buiten aan tegen wand E."]);
    expect(en(met("kraagdoos", "beeld.omslagBuitenWand")[0]!)).toBe("Press the turn-in of sheet P3, P4 outside against wall D.");
    for (const b of met("kraagdoos", "beeld.omslagBuitenWand")) {
      // (het papier ligt ook echt buiten de bak)
      const h = omhulling(karton(b).map((d) => d.blok));
      const vlak = b.papier.filter((p) => p.actie);
      expect(vlak.length).toBeGreaterThan(0);
      for (const p of vlak) expect(([0, 2] as const).some((i) => [h.min[i], h.max[i]].some((w) => p.punten.every((q) => Math.abs(q[i] - w) < 0.1)))).toBe(true);
    }
  });
});

describe("V944 (L11-1, BR6 b, BR7b): een vel zonder opening houdt zijn vouw", () => {
  it("Kraagdoos 8b en 8h: de omslag staat duidelijk schuin op het vel", () => {
    for (const nr of ["8b", "8h"]) {
      const vel = beeld("kraagdoos", nr).papier.filter((p) => p.actie).map((p) => p.punten);
      const normaal = (p: Vec3[]) => { const [u, v] = [p[1]!.map((x, i) => x - p[0]![i]!), p[2]!.map((x, i) => x - p[0]![i]!)] as [number[], number[]]; const n = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!]; const l = Math.hypot(...n); return n.map((x) => x / l); };
      const opp = (p: Vec3[]) => ver(p[0]!, p[1]!) * ver(p[1]!, p[2]!);
      // (het grootste paneel is het vel op de wand, het tweede de omslag van 20)
      const [wand, omslag] = [...vel].sort((p, q) => opp(q) - opp(p)) as [Vec3[], Vec3[]];
      const [n0, n1] = [normaal(wand), normaal(omslag)];
      const hoek = (Math.acos(Math.min(1, Math.abs(n0.reduce((x, y, i) => x + y * n1[i]!, 0)))) * 180) / Math.PI;
      // (op 8° was het 16°)
      expect(hoek, nr).toBeGreaterThan(30);
    }
  });
});

describe("V945 (L11-3): D4, de strook buiten om: 10 mm op de deksel, 10 mm onder de doos", () => {
  it("de tweede helft ligt op meer dan één plaat; de zin noemt geen code", () => {
    const bs = met("d4", "beeld.strookBuitenOnder");
    expect(bs.map(nl)).toEqual(["Lijm strook SZ L–C L buiten: 10 mm op SZ L en onder de doos.", "Lijm strook SZ R–C R buiten: 10 mm op SZ R en onder de doos."]);
    expect(en(bs[0]!)).toBe("Glue strip SZ L–C L outside: 10 mm on SZ L and under the box.");
    for (const b of bs) {
      const helft = b.delen.filter((d) => d.rol === "actie").map((d) => d.blok).find((z) => z.max[1] - z.min[1] < 1)!;
      const onder = b.lijm.map((l) => l.punten!).filter((p) => Math.max(...p.map((q) => q[1])) - Math.min(...p.map((q) => q[1])) < 0.01);
      const x = onder.map((p) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])));
      expect(helft.max[0] - helft.min[0]).toBeGreaterThanOrEqual(10);
      expect(Math.max(...x)).toBeLessThan(helft.max[0] - helft.min[0] + 0.01);
      expect(new Set(b.lijm.map((l) => l.blok)).size).toBeGreaterThan(2);
    }
  });
});

describe("V946 (G2-3, HS23): de maten van een inkeping lopen tot haar hart", () => {
  it("Magneetdoos 3a: een hartkruis door elke inkeping; elke maat eindigt erop; de twee inkepingen staan in de loep", () => {
    const b = met("magneetdoos", "beeld.magneetAftekenen")[0]!;
    expect(nl(b)).toBe("Teken inkepingen op B2 en K4: hart 57 uit het midden, 11 en 10,5 hoog.");
    expect(en(b)).toBe("Mark recesses on B2 and K4: centres 57 from centre line, 11 and 10.5 up.");
    const harten = b.middenlijnen!.map((l) => mid(l.van, l.naar));
    for (const m of b.maten.filter((x) => x.naam === "hoog" || x.naam === "midden")) expect(harten.filter((p) => ver(p, m.naar) < 1e-6)).toHaveLength(2);
    // (vier inkepingen, elk 4 lijnen; die van links in de loep)
    expect(b.richtlijnen).toHaveLength(16);
    const x0 = b.loep!.midden[0];
    const links = b.richtlijnen.filter((r) => Math.abs(r.van[0] - x0) < 20);
    expect(links).toHaveLength(8);
    for (const r of links) expect(inLoep(b, r.van)).toBe(true);
  });
  it("elke zin van het aftekenen zegt \"hart\" en blijft binnen 15 woorden", () => {
    for (const s of ["", "Midden", "Drie", "Beeld"]) for (const t of [tk, te]) {
      const z = zinTekst(t, { sleutel: `beeld.magneetAftekenen${s}`, waarden: { wand: "WB1", klep: "K4", x: "57,5", yw: "10,5", yk: "39,5" } });
      expect(z).toMatch(/hart|centres/);
      expect(z.split(/\s+/).length, z).toBeLessThanOrEqual(15);
    }
  });
});

describe("V947 (L11-2): elk los stuk heeft zijn eigen voetlijn", () => {
  it("Theedoos met magneten 15b en 19b: drie rechthoeken, elk om één steun of vlak", () => {
    const bs = met("theedoosMagneet", "beeld.plaatsVoorAchter").filter((b) => b.delen.filter((d) => d.rol === "actie" && d.blok.materiaal === "karton").length === 3);
    expect(bs).toHaveLength(2);
    for (const b of bs) {
      const vloer = b.richtlijnen.filter((r) => Math.abs(r.van[1] - r.naar[1]) < 1e-6);
      expect(vloer).toHaveLength(12);
      const weg = b.beweging!;
      for (const d of b.delen.filter((x) => x.rol === "actie" && x.blok.materiaal === "karton")) {
        const h = omhulling([d.blok]);
        const op = (i: 0 | 2) => [h.min[i] + weg.richting[i] * weg.afstand, h.max[i] + weg.richting[i] * weg.afstand] as const;
        const eigen = vloer.filter((r) => [r.van, r.naar].every((p) => ([0, 2] as const).every((i) => p[i] > op(i)[0] - 0.01 && p[i] < op(i)[1] + 0.01)));
        expect(eigen, d.blok.id).toHaveLength(4);
      }
    }
  });
  it("wat al in de bak staat (het schot van O4 en O2), heeft geen voetlijn op de kast", () => {
    for (const k of ["o4", "o2"]) for (const b of met(k, "beeld.plaatsVoorAchter", "beeld.plaatsSpleetRand")) expect(b.richtlijnen.filter((r) => Math.abs(r.van[1] - r.naar[1]) < 1e-6), k).toHaveLength(4);
  });
});

describe("V948 (G2-5): op een plaat van de open kast staat de spleet in de loep en de buitenrand in het beeld", () => {
  it.each(["o3", "o3a", "o2", "magneetdoos"])("%s", (k) => {
    const bs = met(k, "beeld.plaatsSpleetRand");
    expect(bs.length).toBeGreaterThan(0);
    for (const b of bs) {
      const waarde = (x: unknown) => Number(String(x).replace(",", "."));
      const [spleet, rand] = [b.maten.find((m) => m.hoofd)!, b.maten.find((m) => !m.hoofd)!];
      expect([spleet.waarde, rand.waarde], b.id).toEqual([waarde(b.zin.waarden!.spleet), waarde(b.zin.waarden!.rand)]);
      expect(inLoep(b, spleet.van) && inLoep(b, spleet.naar)).toBe(true);
      expect(rand.toon).toBe(true);
      // (haar plaats ligt vrij, niet achter het deel dat erboven hangt)
      expect(maatBedekt(b, spleet)).toBe(false);
      expect(b.maten.some((m) => m.blijftHoofd)).toBe(false);
    }
  });
});

describe("V949 (G2-4): de voorrand ligt vooraan bij MD1 en MD2 van D2", () => {
  it("de camera kijkt tegen de voorrand; de zin noemt haar", () => {
    const bs = met("d2", "beeld.aandrukkenMeetVoor");
    expect(bs.map(nl)).toEqual(["MD1", "MD2"].map((x) => `Druk ${x} aan; meet na: 2 mm achter de deuren. Laat drogen onder gewicht.`));
    for (const b of bs) for (const z of [nl(b), en(b)]) expect(z.split(/\s+/).length, z).toBeLessThanOrEqual(15);
    for (const b of [...bs, ...met("d2", "beeld.plaatsVoorDeur" /* V973 */).filter((x) => /MD/.test(nl(x)))]) {
      const diep = (p: Vec3) => { const q = matPunt(KIJK_MAT[b.camera], p); return q[0] + q[1] + q[2]; };
      expect(diep([0, 0, 1]) - diep([0, 0, 0])).toBeGreaterThan(0.5);
    }
    for (const b of bs) for (const p of [b.maten[0]!.van, b.maten[0]!.naar]) expect(inLoep(b, p)).toBe(true);
  });
});

describe("L11-4 (V918): de Engelse zin van de lijm klopt ook bij twee platen", () => {
  it("\"where both boards will go\"", () => {
    const b = met("d7", "beeld.lijmOp").find((x) => nl(x).includes("beide platen"))!;
    expect(en(b)).toBe("Spread glue on the tray, where both boards will go.");
    for (const k of modellen.keys()) for (const x of met(k, "beeld.lijmOp")) expect(en(x)).not.toMatch(/\bgoes\b/);
  });
});

describe("L11-5: gedrag van g1 dat nog geen test had", () => {
  it("V941: bij \"Strijk vel … glad op de bodem\" hebben de losse doorzichtige wanden van dat vel geen gestreepte randen", () => {
    const b = beeld("o1-pennenbak", "4c");
    expect(b.zin.sleutel).toBe("beeld.binnenBodem");
    const los = b.papier.filter((p) => p.geest && p.id.startsWith("P2:"));
    expect(los.length).toBeGreaterThan(0);
    // zonder die wanden staan er evenveel gestreepte randen: zij voegen er geen toe
    const strepen = (s: string) => (s.match(/stroke-dasharray="0\.8 0\.5"/g) ?? []).length;
    const m = modellen.get("o1-pennenbak")!;
    const kader = m.stappen.flatMap((s) => kadersVanStap(s)).find((z) => z.beeld.id === "4c")!.kader;
    const zonder = { ...b, papier: b.papier.filter((p) => !los.includes(p)) };
    expect(strepen(svg("o1-pennenbak", b))).toBeLessThanOrEqual(strepen(beeldSvg(zonder, tekenInstelling(m, tk, kader))));
  });
  it.each(["chitsu-A", "bakkentoren"])("V922, %s: \"Lijm de uiteinden vast\" toont de twee sneden van elke lus, op het vlak met de uiteinden", (k) => {
    const c = met(k, "beeld.lusVast")[0]!;
    const door = met(k, "beeld.lusDoor")[0]!;
    expect(c.richtlijnen).toHaveLength(door.richtlijnen.length);
    // de sneden van de eerste lus liggen in de loep, bij de uiteinden
    for (const r of c.richtlijnen.slice(0, 2)) expect(inLoep(c, mid(r.van, r.naar))).toBe(true);
    expect(door.loepMax).toBe(7);
  });
  it.each(["magneetdoos", "o3a", "o4"])("V915, %s: een maat met `toon` korter dan 0,3 mm op papier staat in de tekening", (k) => {
    const b = beelden(k).find((x) => x.maten.some((m) => m.toon && ver(m.van, m.naar) * x.schaal! < 0.3))!;
    const m = b.maten.find((x) => x.toon)!;
    expect(ver(m.van, m.naar) * b.schaal!).toBeGreaterThan(0.1);
    expect(svg(k, b)).toContain(`data-maat="${m.naam}"`);
  });
  it("V926: Chitsu B: geen twee wrijfpijlen liggen met hun midden binnen 14 mm van elkaar", () => {
    const p = met("chitsu-B", "beeld.velSpleet")[0]!.pijlen.map((x) => mid(x.van, x.naar));
    for (const [i, a] of p.entries()) for (const c of p.slice(i + 1)) expect(ver(a, c)).toBeGreaterThan(14);
    // twee pijlen naast elkaar in spleten vlak bij elkaar liggen 28 uit elkaar langs de spleet
    expect(p.some((a, i) => p.some((c, j) => j !== i && Math.min(Math.abs(a[0] - c[0]), Math.abs(a[2] - c[2])) < 40 && Math.abs(Math.max(Math.abs(a[0] - c[0]), Math.abs(a[2] - c[2])) - 28) < 0.01))).toBe(true);
  });
  it("V914: de stapel wachtende bakken ligt haar eigen diepte en 6 mm naast het werkstuk (20 is te weinig)", () => {
    const b = met("bakkentoren", "beeld.laagIn")[0]!;
    const nr = Number(b.zin.waarden!.n);
    const laag = (id: string) => Number(/^L(\d)/.exec(id)?.[1] ?? 0);
    const werk = omhulling(b.delen.filter((d) => !(laag(d.blok.id) > nr)).map((d) => d.blok));
    const lagen = [...new Set(b.delen.map((d) => laag(d.blok.id)).filter((n) => n > nr))];
    expect(lagen.length).toBeGreaterThan(1);
    for (const n of lagen) {
      const h = omhulling(b.delen.filter((d) => laag(d.blok.id) === n).map((d) => d.blok));
      expect(h.min[0] - werk.max[0], `bak ${n}`).toBeCloseTo(h.max[2] - h.min[2] + 6, 3);
      expect(h.max[2] - h.min[2]).toBeGreaterThan(20);
    }
  });
  it.each(["standaard", "klein", "groot"])("V937, D7 %s: geen maat van een ander deel staat in de boog van een kap", (maat) => {
    const o = composities().find((c) => c.id === `d7@${maat}`)!.maak();
    const s = grijsbordPaginas(effectieveStuklijst(o, berekenTemplate(o)), tk, { aftekening: true, print: false }, 2, undefined, { stukLetter: true }).inhoud.map((p) => p.maak("")).filter((x) => x.includes(">straal "));
    expect(s.length).toBeGreaterThan(0);
    for (const vel of s) for (const m of vel.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>straal/g)) {
      const [x, y] = [Number(m[1]), Number(m[2])];
      // (in de boog staat alleen haar eigen straal: in D7 loopt de boog 8,6 tot 9 mm onder dat label door: geen ander recht getal binnen 10 mm)
      const ander = [...vel.matchAll(/<text x="([\d.]+)" y="([\d.]+)"([^>]*)>([\d,]+)<\/text>/g)].filter((q) => !q[3]!.includes("rotate") && Math.abs(Number(q[1]) - x) < 8 && Number(q[2]) - y > 0 && Number(q[2]) - y < 10);
      expect(ander.map((q) => q[4])).toEqual([]);
    }
  });
});

it("BC22: elke zin van deze kaarten heeft ten hoogste 15 woorden", () => {
  for (const k of modellen.keys()) for (const b of beelden(k)) for (const z of [nl(b), en(b)]) expect(z.split(/\s+/).length, z).toBeLessThanOrEqual(15);
});
