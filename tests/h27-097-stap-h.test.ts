// Bouwplan 0.9, ronde 0.9.7, stap H: het herstel na de paginacontrole (docs/0.9.7/paginacontrole.md): V950 tot en met V987.
import { beforeAll, describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { knipNaPlakken } from "../src/boxbuilder/kern/bekleding/vormen";
import type { HStap } from "../src/boxbuilder/kern/handleiding";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { vlakOnderPaneel } from "../src/boxbuilder/kern/instructie/werkstuk";
import { omhulling, type Blok3D, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten, uitslagdeelNaam } from "../src/boxbuilder/pdf/handleiding";
import { bc39 } from "../src/boxbuilder/teken/labelcontrole";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities, matrix087Magneet, matrix087Module, matrix087Venster } from "./helpers/composities";
import { maakBeeldmodel } from "./helpers/eens";
import { schotflapFouten } from "./helpers/schotflap";

const tk = teksten("nl");
const te = teksten("en");
const KAARTEN = ["o1", "o3", "o3a", "o4", "o5", "d2", "d3", "d4", "d6", "d7", "kraagdoos", "magneetdoos", "bakkentoren", "chitsu-B", "veelhoek"] as const;
/** V977: de magneetdoos met een kruisvel, stuk per stuk, met folie, met een inzet en met een lade; V976: de Pennenbak. */
const metMethode = (o: Ontwerp, methode: string): Ontwerp => ({ ...o, bekleding: o.bekleding!.map((b) => (b.vlakken === "bak.buiten" ? { ...b, methode: methode as never } : b)) });
const kaart = (id: string) => composities().find((c) => c.id === id)!.maak();
const ontwerp = (id: string) => [...matrix087Module(), ...matrix087Magneet()].find((c) => c.id === id)!.maak();
const EXTRA: Record<string, () => Ontwerp> = {
  "mg-kruis": () => metMethode(kaart("magneetdoos@standaard"), "kruis"), "mg-stuk": () => metMethode(kaart("magneetdoos@standaard"), "stuk"),
  "mg-folie": () => kaart("modulair-magneetFolie@standaard"), "mg-inzet": () => kaart("modulair-magneetInzet@standaard"), "mg-lade": () => kaart("modulair-magneetLade@standaard"),
  "o1-pennenbak": () => kaart("o1-pennenbak@standaard"), o2: () => kaart("o2@standaard"),
  // V983: een klep met een scharniersteun (KS1), een met een magneetvlak (MV1) dat rechtop kan en een dat blijft liggen; V984: geen plaats voor de magneten
  "mm-014": () => ontwerp("modulair-mm-014@klein"), "mm-013": () => ontwerp("modulair-mm-013@standaard"), "mm-020": () => ontwerp("modulair-mm-020@standaard"),
  "mg-045": () => ontwerp("modulair-mg-045@standaard"),
  // V986: de Kubus met het scharnier rechts
  "d3-rechts": () => { const o = kaart("d3@standaard"); return { ...o, parameters: { ...o.parameters, scharnier: { waarde: 1, bron: "gebruiker", status: "vastgezet" } } } as Ontwerp; },
};
const modellen = new Map<string, { m: Beeldmodel; stappen: HStap[] }>();
beforeAll(() => {
  for (const k of KAARTEN) { const o = composities().find((c) => c.id === `${k}@standaard`)!.maak(); const { model: m, stappen } = maakBeeldmodel(o, berekenTemplate(o)); modellen.set(k, { m, stappen }); }
  for (const [k, maak] of Object.entries(EXTRA)) { const o = maak(); const { model: m, stappen } = maakBeeldmodel(o, berekenTemplate(o)); modellen.set(k, { m, stappen }); }
}, 60000);
const beelden = (k: string, stap?: RegExp): Beeld[] => modellen.get(k)!.m.stappen.filter((s) => !stap || stap.test(s.id)).flatMap((s) => s.beelden);
const beeld = (k: string, nr: string): Beeld => beelden(k).find((b) => b.id === nr)!;
const nl = (b: Beeld) => zinTekst(tk, b.zin);
const en = (b: Beeld) => zinTekst(te, b.zin);
const zinnen = (k: string, stap: RegExp) => beelden(k, stap).map(nl);
const letOp = (k: string, stap: RegExp) => modellen.get(k)!.m.stappen.filter((s) => stap.test(s.id)).flatMap((s) => (s.nodig.notities ?? []).map((t) => zinTekst(tk, t)));
const hulp = (k: string, stap: RegExp) => modellen.get(k)!.m.stappen.filter((s) => stap.test(s.id)).flatMap((s) => s.nodig.hulp.map((t) => zinTekst(tk, t)));
const uitleg = (k: string, stap: RegExp) => { const s = modellen.get(k)!.stappen.find((x) => stap.test(x.id))!.uitleg; return zinTekst(tk, s as never); };
const karton = (b: Beeld) => b.delen.filter((d) => d.blok.materiaal === "karton").map((d) => d.blok);
const actiepapier = (b: Beeld): Vec3[][] => b.papier.filter((p) => p.actie).map((p) => p.punten);
const actiecode = (b: Beeld) => b.papier.find((p) => p.actie)!.id.split(":")[0]!;
const mid = (p: Vec3[]): Vec3 => [0, 1, 2].map((i) => p.reduce((s, q) => s + q[i]!, 0) / p.length) as Vec3;

describe("H-1 en H-2: de zin noemt de rand waar de lijm op komt (V951, V952)", () => {
  it("V952: een wand met zijn vlak tegen de kopse randen: de lijm op die randen, in de zin en in het beeld", () => {
    expect(nl(beeld("o1", "2b"))).toBe("Lijm de rand van A en zet B1 en B2 ertegen.");
    expect(nl(beeld("o1", "2c"))).toBe("Lijm de zijranden van C1 en C2 en zet ze tegen A, B2 en B1."); // (hun zijranden raken B wel)
    expect(nl(beeld("bakkentoren", "2c"))).toBe("Lijm de randen van DD en WK en zet WL ertegen.");
    expect(nl(beeld("kraagdoos", "7c"))).toBe("Lijm de randen van E1 en E2 en zet D2 ertegen.");
    expect([nl(beeld("o4", "2d")), en(beeld("o4", "2d"))]).toEqual(["Lijm de randen van RZ1 en RZ2. Zet RV ertegen, 47 mm boven de tafel.", "Glue RV to the edges of RZ1 and RZ2, 47 mm above the table."]);
    for (const [k, nr] of [["o1", "2b"], ["kraagdoos", "7c"]] as const) {
      const b = beeld(k, nr);
      const actie = new Set(b.delen.filter((d) => d.rol === "actie").map((d) => d.blok.id));
      expect(b.lijm.length).toBeGreaterThan(0);
      for (const l of b.lijm) expect(actie.has(l.blok)).toBe(false);
    }
  });
  it.each([["bakkentoren", "2d"], ["o5", "2d"], ["d2", "2d"], ["d2", "4d"]] as const)("V951: %s %s: de bovenste plaat komt tussen de wanden, de bovenkant gelijk", (k, nr) => {
    const b = beeld(k, nr);
    expect(nl(b)).toMatch(/^Lijm de randen van (\S+)\. Zet \1 tegen .+, de bovenkant gelijk\.$/);
    const wanden = omhulling(karton(b).filter((z) => !b.beweging!.actie.includes(z.id)));
    const plaat = b.delen.find((d) => b.beweging!.actie.includes(d.blok.id))!.blok;
    expect(b.beweging!.eind[1] + (plaat.max[1] - plaat.min[1]) / 2).toBeCloseTo(wanden.max[1], 1);
    expect(plaat.min[1] - wanden.max[1]).toBeGreaterThan(10); // (zij begint erboven)
  });
});

describe("H-3 en H-4: de omslag ligt om de rand die je ziet (V953, V954)", () => {
  it.each([["o3", /^dekselbak\.buiten/], ["o3a", /^buitenbak\.buiten/]] as const)("V953: %s: rechtop, de omslag om de open bovenrand", (k, stap) => {
    const bs = beelden(k, stap);
    const laatste = bs.at(-1)!;
    expect(nl(laatste)).toBe("Vouw de bovenrand naar binnen en wrijf aan.");
    const top = omhulling(karton(laatste)).max[1];
    for (const p of actiepapier(laatste)) expect(Math.max(...p.map((q) => q[1]))).toBeGreaterThan(top - 0.5);
    expect(bs.map((b) => b.zin.sleutel)).not.toContain("beeld.kantel");
  });
  it("V953: O3: de omslag van de dekselbak ligt aan de open rand, van K3 af", () => {
    const code = actiecode(beelden("o3", /^dekselbak\.buiten/).at(-1)!);
    for (const nr of ["10a", "10b"]) {
      const b = beeld("o3", nr);
      const wand = omhulling(karton(b).filter((z) => /^[GH]$/.test(z.code))); // (de kant tegen K3 is onder)
      const omslag = b.papier.filter((p) => p.id.startsWith(`${code}:`) && Math.max(...p.punten.map((q) => q[1])) - Math.min(...p.punten.map((q) => q[1])) < 20);
      expect(omslag.length, nr).toBe(3);
      for (const p of omslag) expect(mid(p.punten)[1], `${nr} ${p.id}`).toBeGreaterThan((wand.min[1] + wand.max[1]) / 2);
    }
  });
  it("V953, V986: O3: bij het bekleden staat de dekselbak zoals hij gebouwd is, een halve slag om zijn staande as: G voor", () => {
    const plaats = (b: Beeld) => { const h = (c: RegExp) => omhulling(karton(b).filter((z) => c.test(z.code))); return Math.sign(h(/^G$/).max[2] - h(/^H$/).max[2]); };
    const bouw = beelden("o3", /^dekselbak\.skelet/);
    const buiten = beelden("o3", /^dekselbak\.buiten/);
    expect(plaats(bouw.at(-1)!)).toBe(1);
    expect(buiten.map(plaats)).toEqual(buiten.map(() => 1));
  });
  it("V954: Vleugelkubus 7c: het vel van SZ slaat niet om de rand met het scharnier", () => {
    const b = beeld("d4", "7c");
    const sz = karton(b).find((z) => z.id === "SZL")!;
    const as = b.delen.map((d) => d.blok).filter((z) => z.id.startsWith("SZL-C1")).map((z) => mid([z.min, z.max])[0]);
    const kant = as[0]! > mid([sz.min, sz.max])[0] ? 1 : -1;
    const rand = kant > 0 ? sz.max[0] : sz.min[0];
    expect(actiepapier(b).length).toBeGreaterThan(2);
    for (const p of actiepapier(b)) expect(Math.min(...p.map((q) => Math.abs(q[0] - rand))) < 1 && Math.abs(mid(p)[0] - rand) < 16).toBe(false);
  });
  it("V954: Kubus 5f: het vel van de scharnierwand BZL slaat onder om, niet over de scharnierrand", () => {
    const b = beeld("d3", "5f");
    const wand = karton(b).find((z) => z.id === "BZL")!;
    for (const p of actiepapier(b)) expect(mid(p)[1]).toBeLessThan((wand.min[1] + wand.max[1]) / 2);
  });
  it.each(["5h", "7e"])("V954: Kubus %s: zo'n vel kiest zijn eigen camera: geen wand hoeft doorzichtig", (nr) => {
    expect(nl(beeld("d3", nr))).toMatch(/^Leg vel P\d+ op [BD]Z[LR], (tussen de vouwlijnen|vouwlijn op de rand),/);
    expect(beeld("d3", nr).delen.filter((d) => d.geest).map((d) => d.blok.id)).toEqual([]);
  });
  it("V954: Vleugelkubus 7i: het vel van SV slaat om de twee vrije randen, niet om de rand tegen SZ of SD", () => {
    const b = beelden("d4", /^schaal\.buiten/).at(-1)!;
    const naast = (c: string) => karton(b).filter((z) => z.code === c).map((z) => omhulling([z]));
    for (const p of actiepapier(b).filter((q) => q.length)) {
      const m = mid(p);
      for (const c of ["SZ", "SD"]) for (const h of naast(c)) expect([0, 1, 2].every((i) => m[i]! > h.min[i]! - 3 && m[i]! < h.max[i]! + 3), c).toBe(false);
    }
  });
});

describe("de kraag, de hoeken, de legplank, de kast (V955 … V959)", () => {
  it("V955, V956, V957: Kraagdoos 5a, 5b, 8d … 8j", () => {
    expect(zinnen("kraagdoos", /^kraag\.buiten/).filter((z) => z.startsWith("Vouw") && !z.includes("losjes"))).toEqual(["Vouw vel P3, P4 over de bovenrand en wrijf aan.", "Vouw de flap van vel P3, P4 om de hoek en wrijf aan.", "Vouw vel P5, P6 over de bovenrand en wrijf aan."]);
    // (het vel van de binnenbodem is heel tot "Knip de hoeken af": één rechthoek)
    for (const nr of ["5a", "5b"]) expect(actiepapier(beeld("kraagdoos", nr)).map((p) => p.length)).toEqual([4]);
    // (wat al op de deur zit, blijft in beeld bij het volgende vel)
    // (de code van het vorige vel, niet zomaar papier: het papier van de romp staat er altijd)
    const codes = (b: Beeld) => new Set(b.papier.filter((p) => !p.actie).map((p) => p.id.split(":")[0]));
    expect(nl(beeld("d2", "10e"))).toMatch(/^Leg vel P25, P26 naast/);
    for (const c of ["P23", "P24"]) expect(codes(beeld("d2", "10e")).has(c), c).toBe(true); // (naast het vel)
    expect(nl(beeld("d6", "3e"))).toMatch(/^Leg vel P3–P6 plat/);
    expect(codes(beeld("d6", "3e")).has("P1")).toBe(true); // (op het vel)
  });
  it("V957: Chitsu B 2c: ook de vier hoekvakken gaan eraf", () => {
    expect(nl(beeld("chitsu-B", "2c"))).toBe("Knip de vier hoekvakken weg; de hoeken onder 45°, 3,5 mm van de plaat.");
    expect(hulp("chitsu-B", /^kast\.buiten/)).toContain("Schaar");
  });
  it.each(["o5", "d2"])("V958: %s: het vel gaat om de voorrand van de legplank", (k) => {
    expect(zinnen(k, /^legplank/)).toContain("Vouw het vel om de voorrand van de plank en wrijf aan.");
    expect(uitleg(k, /^legplank\..*:/)).toContain("om de voorrand heen");
  });
  it("V959: O4 7b noemt de spleet die anders is; het binnenvel gaat plaat voor plaat", () => {
    expect([nl(beeld("o4", "7b")), en(beeld("o4", "7b"))]).toEqual(["Leg de 5 platen op het linnen: 3 mm uit elkaar, K3–K4 2 mm.", "Lay the 5 boards on the cloth: 3 mm apart, K3–K4 2 mm."]);
    expect(nl(beeld("magneetdoos", "6b"))).toBe("Leg K1, K2, K3 en K4 op het linnen, 3 mm uit elkaar.");
    expect(zinnen("magneetdoos", /^kast\.binnen:/).slice(1, 4)).toEqual(["Leg vel P3 aan één kant op de platen, 2 mm van de buitenrand.", "Strijk vel P3 plaat voor plaat glad, van die kant af.", "Druk het papier in elke spleet vóór je de volgende plaat strijkt."]);
  });
});

describe("wat de stap vraagt, staat erbij (V960 … V968)", () => {
  it("V960, V976, V1000: het strookje tussen de flappen van een schot gaat er bij het snijden al af: geen zin en geen schaar meer", () => {
    expect([nl(beeld("o1", "5d")), en(beeld("o1", "5d"))]).toEqual(["Houd het deel rechtop. Vouw de flappen (8 mm) haaks opzij (vel P3).", "Hold the part upright. Fold the 8 mm flaps out at 90° (sheet P3)."]);
    expect(hulp("o1", /^schotten/)).not.toContain("Schaar");
  });
  it.each(["o1", "o1-pennenbak", "o2", "o4"])("V976: %s: geen papier van een schot boven de rand van het schot of van de wand", (k) => {
    const om = beelden(k, /^schotten/);
    const knip = om.filter((b) => /^beeld\.schotFlappen(Plat)?$/.test(b.zin.sleutel));
    expect(knip.length).toBeGreaterThan(0); // (de Kraagdoos heeft geen stap met schotten: zij controleerde niets)
    for (const b of knip) {
      // (een strookje van 2 × 8 is er niet meer; staat het schot rechtop, dan komt niets boven zijn rand)
      const maten = (p: Vec3[]) => [0, 1, 2].map((i) => Math.max(...p.map((q) => q[i]!)) - Math.min(...p.map((q) => q[i]!))).sort((x, y) => y - x);
      for (const p of b.papier) expect(maten(p.punten)[0]! < 9 && maten(p.punten)[1]! < 3, `${b.id} ${p.id}`).toBe(false);
      const top = omhulling(karton(b)).max[1];
      if (karton(b).every((z) => z.max[1] - z.min[1] < 5)) continue; // (de Pennenbak: het schot ligt)
      for (const p of b.papier) expect(Math.max(...p.punten.map((q) => q[1])), `${b.id} ${p.id}`).toBeLessThan(top + 0.5);
    }
    for (const b of beelden(k, /^samen\.schotten/).slice(1)) {
      const wand = omhulling(karton(b).filter((z) => z.groep !== "schot")).max[1];
      for (const p of b.papier.filter((q) => q.rol === "flap" && !b.beweging)) expect(Math.max(...p.punten.map((q) => q[1])), `${b.id} ${p.id}`).toBeLessThan(wand);
    }
  });
  it("V980: de lijm komt niet op de flappen: in de zin en in het beeld", () => {
    expect([nl(beeld("o1", "5a")), en(beeld("o1", "5a"))]).toEqual(["Leg vel P3 plat, lijmkant boven. Smeer het in, niet op de flappen.", "Lay sheet P3 flat, glue side up. Spread glue, but not on the flaps."]);
    for (const nr of ["5a", "5b", "5e"]) {
      const b = beeld("o1", nr);
      const vel = b.papier.filter((p) => p.id.startsWith("P"));
      const lang = omhulling(vel.map((p) => ({ min: [0, 1, 2].map((i) => Math.min(...p.punten.map((q) => q[i]!))), max: [0, 1, 2].map((i) => Math.max(...p.punten.map((q) => q[i]!))) }) as never));
      const as = lang.max[0] - lang.min[0] > lang.max[2] - lang.min[2] ? 0 : 2;
      const lijm = vel.filter((p) => p.lijm).flatMap((p) => p.punten.map((q) => q[as]));
      expect([Math.min(...lijm) - lang.min[as], lang.max[as] - Math.max(...lijm)], nr).toEqual([expect.closeTo(8, 1), expect.closeTo(8, 1)]);
    }
  });
  it("V1001: de scharniersteun van een klep: geen strookje, en de flappen met lijm om de kopse kant", () => {
    const b = (nr: string) => beeld("mm-014", nr);
    expect(["7a", "7d"].map((nr) => nl(b(nr)))).toEqual(["Leg vel P20 plat naast de klep, lijmkant boven, en smeer het in.", "Vouw de flappen (8 mm) om de kopse kant en wrijf ze aan."]);
    expect(en(b("7d"))).toBe("Fold the 8 mm flaps around the end edges and rub them down.");
    expect(b("7a").papier.filter((p) => p.actie).map((p) => !!p.lijm)).toEqual([true, true, true, true, true, true, true]);
    // de vier flappen liggen plat op de andere kant van KS1, binnen haar omtrek (300 van de 372 deden dat al; geen flap haaks opzij)
    const ks = omhulling(karton(b("7d")).filter((z) => z.code.startsWith("KS")));
    const om = b("7d").papier.filter((p) => p.actie && !p.geest);
    expect(om).toHaveLength(4);
    for (const p of om) for (const q of p.punten) for (const i of [0, 1, 2] as const) expect(q[i], p.id).toSatisfy((w: number) => w > ks.min[i] - 0.5 && w < ks.max[i] + 0.5);
    expect(letOp("mm-014", /^samen\.klepPlaatsen/)).toEqual([]);
  });
  it("V983: ook het magneetvlak; bij een scharniersteun waarvan de flappen om de kopse kant gaan, zegt niets 'droog'", () => {
    expect(["20a", "20d"].map((nr) => nl(beeld("mm-013", nr)))).toEqual(["Leg vel P21 plat, lijmkant boven. Smeer het in, niet op de flappen.", "Houd het deel rechtop. Vouw de flappen (8 mm) haaks opzij."]);
    expect(letOp("mm-013", /^samen\.magneetvlakPlaatsen/)).toEqual(["Smeer bij het plaatsen ook de flappen (8 mm) in en druk ze aan."]);
    expect(nl(beeld("mm-013", "23a"))).toBe("Leg vel P18 plat naast de klep, lijmkant boven, en smeer het in.");
    expect(letOp("mm-013", /^samen\.klepPlaatsen/)).toEqual([]);
  });
  it.each([["mm-020", "19d"]])("V983: %s %s: de flappen in hun beginstand dekken de gevouwen flappen niet af (BC2b)", (k, nr) => {
    const b = beeld(k, nr);
    expect(b.zin.sleutel).toMatch(/^beeld\.schotFlappen/);
    expect(b.papier.filter((p) => p.geest && /:voor$/.test(p.id))).toEqual([]);
  });
  // (elk ontwerp van de matrix en elke herziene kaart: in h27-matrix.zwaar.test.ts en composities.zwaar.test.ts)
  it.each(["o1", "o1-pennenbak", "o2", "o4", "mm-014", "mm-013", "mm-020", "mg-045"])("V983, V1000: %s: bij elk deel dezelfde zin en hetzelfde beeld: geen strookje, droge flappen", (k) => {
    expect(schotflapFouten(modellen.get(k)!.m)).toEqual([]);
    expect(beelden(k).some((b) => /^beeld\.schotFlappen/.test(b.zin.sleutel))).toBe(true);
  });
  it("V985: ligt het deel (Pennenbak, magneetvlak van modulair-mm-020), dan zegt de zin: til het op", () => {
    expect([nl(beeld("o1-pennenbak", "5d")), en(beeld("o1-pennenbak", "5d"))]).toEqual(["Til het deel op. Vouw de flappen (8 mm) haaks naar buiten.", "Lift the part. Fold the 8 mm flaps outward at 90°."]);
    expect(hulp("o1-pennenbak", /^schotten/)).not.toContain("Schaar");
    expect(beelden("mm-020", /^magneetvlak\..*buiten/).at(-1)!.zin.sleutel).toBe("beeld.schotFlappenPlat");
  });
  it.each([["bakkentoren", "DD", 3], ["veelhoek", "A", 8], ["d2", "DD", 3]] as const)("V961: %s 1a: %s ligt er met zijn eigen vorm", (k, code, n) => {
    const bs = beeld(k, "1a").delen.filter((d) => d.blok.code === code);
    expect(bs.length).toBeGreaterThan(0);
    for (const d of bs) expect(d.blok.prisma?.punten.length).toBe(n);
  });
  it("V962: O3 stap 7 noemt de dekselbak niet als ander werk: haar binnenkant wacht op de kast", () => {
    const s = modellen.get("o3")!.stappen.find((x) => x.id.startsWith("kast.buiten"))!;
    expect(s.drogen!.sleutels).toEqual({ onderdeel: "onderdeel.lade" });
  });
  it("V963: de overmaat van een strook: een regel onder Let op, en het mes; niet bij een kruis", () => {
    for (const [k, stap] of [["o4", /^romp\.buiten/], ["magneetdoos", /^bak\.buiten/], ["o3a", /^binnenbak\.buiten/]] as const) {
      expect(letOp(k, stap)).toContain("Snijd na het drogen de overmaat van 2 mm weg, langs de rode lijn van het vel.");
      expect(hulp(k, stap)).toContain("Mes, liniaal en snijmat");
    }
    expect(letOp("o1", /^bak\.buiten/)).toEqual([]);
  });
  it("V964 (BV3): de gleuf in het karton bij 'lade bouwen', het papier bij het lusje", () => {
    for (const k of ["o3", "o4", "o5", "d2", "d6"]) {
      expect(hulp(k, /^lade\.skelet/), k).toContain("Mes, liniaal en snijmat");
      expect(zinnen(k, /^lade\.lusje/)[0], k).toMatch(/^Snijd het papier bij de gleuf \(7 mm\) in LV: midden [\d,]+ opzij, [\d,]+ onder\.$/);
    }
  });
  it("V965: Molenwiek: de halve inkepingen in KS1 en KS2, met hun maat (H18.4: t + 0,3 breed)", () => {
    expect(letOp("d6", /^romp\.skelet/)).toEqual(["Snijd vóór het lijmen in het midden van KS1 (van boven) en KS2 (van onder) een inkeping van 2,3 × 24,5 mm."]);
    expect(hulp("d6", /^romp\.skelet/)).toContain("Mes, liniaal en snijmat");
  });
  it("V966: het schuurpapier staat bij 'schuur de randen'", () => {
    expect(hulp("kraagdoos", /^binnenbodem\.skelet/)).toContain("Schuurpapier");
    expect(hulp("kraagdoos", /dekselPassen/)).toContain("Schuurpapier");
  });
  it("V967, V977: Magneetdoos: welke wand de magneten heeft, en hoe K4 ligt", () => {
    expect(letOp("magneetdoos", /^bak\.magneet/)).toEqual(["Teken midden onder op de bodem een pijl naar B2: na het bekleden zie je niet meer welke wand de magneten heeft."]);
    expect(letOp("magneetdoos", /^bak\.buiten/).join()).not.toContain("pijl");
    expect(letOp("magneetdoos", /^kast\.buiten/)).toEqual(["Leg K4 met de magneten boven en aan de vrije rand, niet aan de kant van K3."]);
    expect(letOp("magneetdoos", /^samen\.bakOpKast/)).toEqual(["De pijl onder de bodem wijst naar B2, de wand met de magneten. Die wand komt aan de voorkant: van de rug K2 af."]);
  });
  it.each(["magneetdoos", "mg-kruis", "mg-stuk", "mg-folie", "mg-inzet", "mg-lade"])("V977: %s: de pijl onder de bodem is na het bekleden te zien, of hij komt opnieuw op het papier", (k) => {
    // (het midden van de onderkant blijft kaal als geen vel verder reikt dan de helft van de bodem: een strook is zo hoog als de wand, met een
    // omslag boven en onder. Een kruisvel, en een los vel voor de bodem, liggen op het midden)
    const o = EXTRA[k]?.() ?? kaart(`${k}@standaard`);
    const r = berekenTemplate(o);
    const bak = omhulling(r.blokken.filter((z) => z.materiaal === "karton" && (z.id === "A" || z.id.startsWith("B1") || z.id.startsWith("C"))));
    const vellen = berekenPapier(o, r).flatMap((p) => p.keuzes.filter((x) => x.laag === "bak.buiten").flatMap((x) => x.optie.delen));
    const [hoog, diep] = [bak.max[1] - bak.min[1], bak.max[2] - bak.min[2]];
    expect(vellen.length).toBeGreaterThan(0);
    const dekt = vellen.some((d) => d.uitslag!.naam === "bodem" || Math.min(d.b, d.h) - hoog > diep / 2);
    const wand = k === "mg-lade" ? "WB1" : "B2"; // (boven de lade staat een strook voorwand)
    expect(dekt).toBe(k === "mg-kruis" || k === "mg-stuk");
    expect(letOp(k, /^bak\.magneet/).some((t) => t.startsWith(`Teken midden onder op de bodem een pijl naar ${wand}`))).toBe(true);
    const opnieuw = letOp(k, /^bak\.buiten/).filter((t) => t.includes("teken de pijl opnieuw, op het papier"));
    expect(opnieuw.length).toBe(dekt ? 1 : 0);
    if (dekt) expect(hulp(k, /^bak\.buiten/)).toContain("Potlood");
    expect(letOp(k, /^samen\.bakOpKast/).some((t) => t.startsWith(`De pijl onder de bodem wijst naar ${wand}`))).toBe(true);
  });
  it("V984: geen stap 'magneten' (geen plaats in de voorwand): geen zin over de pijl of de magneten", () => {
    expect(modellen.get("mg-045")!.stappen.some((s) => s.magneet)).toBe(false);
    expect(letOp("mg-045", /./).filter((t) => /pijl|magne/.test(t))).toEqual([]);
    expect(beelden("mg-045", /^samen\.bakOpKast/).length).toBeGreaterThan(0);
  });
  it("V968: de hoge kant van het binnenvel van een lade hoort bij het lusje", () => {
    for (const k of ["o3", "o4", "o5", "d2", "d6"]) expect(letOp(k, /^lade\.binnen/), k).toEqual(["Eén kant van het vel is hoger. Die kant komt op de voorwand LV, over de uiteinden van het lusje."]);
  });
});

describe("D6 en D7 (V969 … V971)", () => {
  it("V969: Molenwiek: het binnenvel ligt met zijn midden op het kruisschot, elke arm tegen een wand van dat vak", () => {
    expect(zinnen("d6", /^romp\.binnen/)[2]).toBe("Strijk vel P11–P14 glad op KS.");
    const b = beelden("d6", /^romp\.binnen/).find((x) => nl(x).startsWith("Druk de korte wand"))!;
    const ks = karton(b).find((z) => z.code === "KS" && z.max[1] - z.min[1] < 5)!;
    const vel = b.papier.filter((p) => p.id.startsWith("P11"));
    expect(vel.length).toBeGreaterThan(4);
    for (const p of vel) expect(Math.min(...p.punten.map((q) => q[1]))).toBeGreaterThan(ks.max[1] - 0.5);
  });
  it("V970: de romp gaat pas op zijn rug als dat nodig is", () => {
    const z = zinnen("d6", /^romp\.buiten/);
    expect(z[0]).toMatch(/^Leg vel P1, P2 plat/);
    expect(z.at(-1)).toBe("Leg de romp op de achterkant: de open voorkant boven.");
    // (het droogteken staat bij het laatste plakwerk, niet bij het kantelen; H20.9)
    expect(["3g", "3h"].map((nr) => beeld("d6", nr).symbolen.some((x) => x.soort === "drogen"))).toEqual([true, false]);
  });
  // (V1007, na STOP 3: de camera van de romp kijkt sindsdien van de kant van T, niet van A)
  it("V969: 4d: de wand ervoor is laag afgesneden (T; alleen die); het vel erachter is te zien", () => {
    const gesneden = beeld("d6", "4d").delen.filter((d) => d.vol && /^[AT]$/.test(d.blok.code ?? ""));
    expect(gesneden.map((d) => d.blok.code)).toEqual(["T"]);
    const a = gesneden[0]!;
    expect(a.blok.max[1] - a.blok.min[1]).toBeLessThan(0.2 * (a.vol!.max[1] - a.vol!.min[1]));
  });
  it("V970, V981: 3h toont het papier van alle zes vellen: de top, de bodem en de vier halve wanden", () => {
    const b = beeld("d6", "3h");
    const top = (code: string) => karton(b).filter((z) => z.code === code);
    const opVlak = (z: Blok3D) => [0, 1, 2].some((i) => [z.min[i]!, z.max[i]!].some((v) => b.papier.some((p) => !p.geest && p.punten.every((q) => Math.abs(q[i]! - v) < 0.05) && [0, 1, 2].filter((j) => j !== i).every((j) => Math.min(...p.punten.map((q) => q[j]!)) < z.min[j]! + 1 && Math.max(...p.punten.map((q) => q[j]!)) > z.max[j]! - 1))));
    expect(["A", "T", "HW"].map((c) => top(c).length)).toEqual([1, 1, 4]);
    for (const c of ["A", "T", "HW"]) for (const z of top(c)) expect(opVlak(z), z.id).toBe(true);
  });
  it("V971: Middenklep: de klep staat open en de doos hoeft niet om", () => {
    expect(zinnen("d7", /^klep\.binnen/)).toEqual(["Leg vel P15 plat naast de klep, lijmkant boven, en smeer het in.", "Leg vel P15 op MK, 2 mm van elke rand, en wrijf het glad."]);
    const b = beelden("d7", /^klep\.binnen/)[1]!;
    const mk = b.delen.find((d) => d.blok.code === "MK")!.blok;
    expect(mk.max[1]).toBeGreaterThan(Math.max(...karton(b).filter((z) => z.code === "B").map((z) => z.max[1])) + 30);
  });
});

describe("Kubus en Kraagdoos (V979, V982)", () => {
  it("V979: Kubus stap 8: de klep staat open, de doos gaat niet om, en elk vel komt op de binnenkant", () => {
    const bs = beelden("d3", /^klep\.binnen/);
    expect(bs.map(nl)).toEqual([
      "Leg vel P16, P17 naast de klep, lijmkant boven, en smeer in.", "Leg vel P16, P17 op DV, 0–1 mm van de rand, en wrijf het glad.",
      "Leg vel P18 plat naast de klep, lijmkant boven, en smeer het in.", "Leg vel P18 op DZL, 1–3 mm van de rand, en wrijf het glad.",
      "Leg vel P19 plat naast de klep, lijmkant boven, en smeer het in.", "Leg vel P19 van onder tegen DZR, 1–3 mm van de rand; wrijf glad.",
      "Leg vel P20 plat naast de klep, lijmkant boven, en smeer het in.", "Leg vel P20 op T, 2 mm van elke rand, en wrijf het glad.",
    ]);
    expect(modellen.get("d3")!.stappen.find((s) => /^klep\.binnen/.test(s.id))!.kop.sleutel).toBe("hkop.binnen");
    for (const b of bs) {
      // (open: DZL ligt naast de bak, en T staat niet meer boven de bodem A)
      const [a, t] = ["A", "T"].map((c) => omhulling(karton(b).filter((z) => z.code === c)));
      expect(t!.max[0], b.id).toBeLessThan(a!.min[0]);
    }
    // (het vel ligt aan de kant van de klep waar T en DZL op uitkijken: de binnenkant)
    const b = beeld("d3", "8b");
    const klep = omhulling(karton(b).filter((z) => /^D|^T$/.test(z.code)));
    const p = actiepapier(b)[0]!;
    expect(mid(p)[2]).toBeCloseTo(klep.min[2] + 2, 0);
  });
  it("V979, V986: Kubus met het scharnier rechts: het vel op de open klep hoort bij zijn eigen plaat", () => {
    const bs = beelden("d3-rechts", /^klep\.binnen/).filter((b) => /^beeld\.vel(Op|Onder)Plaat$/.test(b.zin.sleutel));
    const op = bs.map((b) => vlakOnderPaneel(b.papier.find((p) => p.actie)!.punten, b.delen)?.blok.code);
    expect(op).toEqual(["DV", "DZL", "DZR", "T"]);
  });
  it("V987: Kubus stap 8: de uitleg zegt dat de klep open moet; bij de Middenklep zegt een eerdere stap het", () => {
    expect(uitleg("d3", /^klep\.binnen/)).toMatch(/^Open de klep en laat haar open liggen\. /);
    expect(uitleg("d7", /klepBinnenScharnier/)).toMatch(/^Open de klep\. /);
    expect(uitleg("d7", /^klep\.binnen/)).not.toContain("Open de klep");
  });
  it.each(["8d", "8j"])("V982: Kraagdoos %s: de omslag die over de rand gaat, is het actiedeel, met een vouwsymbool op de rand", (nr) => {
    const b = beeld("kraagdoos", nr);
    const maat = (p: Vec3[]) => Math.max(...[0, 1, 2].map((i) => Math.max(...p.map((q) => q[i]!)) - Math.min(...p.map((q) => q[i]!)))) > 40 && [0, 1, 2].filter((i) => Math.max(...p.map((q) => q[i]!)) - Math.min(...p.map((q) => q[i]!)) > 5).length;
    expect(actiepapier(b).some((p) => Number(maat(p)) >= 2)).toBe(true);
    expect(b.vouwen?.length).toBe(1);
    expect(Math.abs(b.vouwen![0]!.hoek)).toBeGreaterThan(45);
  });
});

describe("V972: de uitleg klopt met de beelden", () => {
  it("geen beelden rechts, geen gesloten doos die nog moet drogen, geen 1 mm achter een lade", () => {
    for (const k of KAARTEN) for (const s of modellen.get(k)!.stappen) {
      const z = zinTekst(tk, s.uitleg as never);
      expect(z, `${k} ${s.id}`).not.toMatch(/vouwreeks rechts|sluit de doos pas daarna|1 mm ruimte|\(S1, S2, kopwanden\)/);
    }
    expect(uitleg("o5", /^romp\.skelet/)).toBe("Lijm de bodem en de top tussen de zijwanden Z en zet de achterwand R erachter. De legplanken komen pas na het bekleden.");
    expect(uitleg("d3", /^klep\.skelet/)).toContain("ondersteboven");
    expect(letOp("d3", /^bak\.skelet/)[0]).toMatch(/^Deellijn: links 14 en rechts 100 mm hoog/);
    expect(letOp("d2", /^deur\.skelet/)[0]).toMatch(/^Deellijn van boven: van 84 mm op de voorrand naar 0 en naar 168 mm/);
  });
});

it("V973: D2 13c: MD ligt gelijk met de voorrand van de romp en 2 mm achter de voorkant van de dichte deuren", () => {
  const b = beeld("d2", "13c");
  expect([nl(b), en(b)]).toEqual(["Zet MD1 op de romp, 2 mm achter de voorkant van de deuren.", "Place MD1 on the body, 2 mm behind the front of the doors."]);
  const voor = (c: RegExp) => Math.max(...karton(b).filter((z) => c.test(z.code)).map((z) => z.max[2]));
  expect([voor(/^MD$/) - voor(/^Z$/), voor(/^DV$/) - voor(/^MD$/)]).toEqual([expect.closeTo(0, 6), expect.closeTo(2, 6)]);
});

describe("V957, V974, V975: het snijvel", () => {
  const delen = (k: string) => { const o = composities().find((c) => c.id === `${k}@standaard`)!.maak(); return berekenPapier(o, berekenTemplate(o)).flatMap((p) => p.keuzes.flatMap((x) => x.optie.delen)); };
  it("V974: de strook buiten en de strook binnen hebben hun eigen naam; de maat blijft", () => {
    const namen = (k: string) => delen(k).filter((d) => /^scharnier/.test(d.naam)).map((d) => `${uitslagdeelNaam(tk, d)} ${Math.min(d.b, d.h)}`);
    expect([...new Set(namen("d4"))]).toEqual(["Buitenstrook 22", "Binnenstrook 20"]);
    expect([...new Set(namen("d2"))]).toEqual(["Buitenstrook 22", "Binnenstrook 20"]);
    expect([...new Set(namen("bakkentoren"))]).toEqual(["Buitenstrook 22"]);
  });
  it("V975: 'Binnenkruis (1)'", () => {
    expect(delen("o5").filter((d) => d.uitslag?.naam === "binnenkruis").map((d) => uitslagdeelNaam(tk, d))).toEqual(["Binnenkruis", "Binnenkruis (1)", "Binnenkruis (2)", "Binnenkruis (3)"]); // (de romp en de drie laden)
    expect(delen("o5").filter((d) => /\(1\)$/.test(d.naam)).map((d) => uitslagdeelNaam(te, d)).join()).not.toMatch(/kruis/);
  });
  it("V957: het linnen van Chitsu B zegt 'knip pas na het plakken', zoals dat van Chitsu A", () => {
    for (const k of ["chitsu-B", "o2"]) expect(delen(k).some((d) => d.uitslag?.methode === "kast" && knipNaPlakken(d.uitslag)), k).toBe(true);
  });
});

describe("V950: het label 180° zoekt verder", () => {
  let fouten: string[];
  beforeAll(() => { const o = matrix087Venster().find((c) => c.id === "modulair-vn-008@standaard")!.maak(); fouten = bc39(maakBeeldmodel(o, berekenTemplate(o)).model, tk); }, 60000);
  it("modulair-vn-008: geen hoek op de rand van een deel", () => expect(fouten.filter((f) => f.includes("180°"))).toEqual([]));
});

describe("V960, V972: nog drie teksten", () => {
  it("de flappen nog niet insmeren; het middendeel heeft zijn eigen uitleg; het snijvel noemt geen rechthoek", () => {
    expect(uitleg("o1", /^schotten/)).toContain("Smeer de flappen nog niet in. Houd het schot rechtop als je ze uitvouwt.");
    expect(tk.t("huitleg.skelet.midden")).not.toMatch(/\bB\b|\bC\b/);
    expect(tk.t("handleiding.snijSchuinNa", { a: "MD1", b: "MD2" })).toBe("Snijd eerst MD1 en MD2 samen uit. Snijd daarna de schuine lijn ertussen.");
  });
});
