// Ronde 0.9.7 "omzetten", stap F, pakket FK: de kern en de tekening sneller (RS4). Werk aan de snelheid verandert geen uitvoer (G15):
// elke versnelde berekening staat hier naast de gewone formule, en een geheugen geeft na een wijziging geen oud antwoord.
// - V880: de plek van een tekst naast haar deel (`teken/meetkunde.ts`, `besteNaast` in `teken/beeld.ts`).
// - V881: het zicht op een deel (`raster.ts`, `camera.ts`) en het zijvlak onder een vel (`werkstuk.ts`).
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { CAMERAS } from "../src/boxbuilder/kern/instructie/camera";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { inCamera, maakRaster, metZichtGeheugen, veelhoekenVan, type Veelhoek } from "../src/boxbuilder/kern/instructie/raster";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { gedekteVlakken, vlakOnderPaneel } from "../src/boxbuilder/kern/instructie/werkstuk";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { Blok3D, Vec3 } from "../src/boxbuilder/kern/ruimte";
import { stukNaden } from "../src/boxbuilder/kern/stuk";
import { vlakkenVan, type Vlak3 } from "../src/boxbuilder/kern/zicht";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg, type BeeldVerslag } from "../src/boxbuilder/teken/beeld";
import { afstandLijnen, afstandTotLijn, afstandTotRand, bijRand, dichterDan, kruisen, lijnDoorVak, lijnenDichterDan, lijnInVak, omhullingVan, Rooster, type P2, type Vak } from "../src/boxbuilder/teken/meetkunde";
import { kadersVanStap, tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { composities } from "./helpers/composities";
import * as eens from "./helpers/eens";

/** Een vaste reeks willekeurige getallen (0 … 1). */
function reeks(zaad: number): () => number {
  let z = zaad;
  return () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648;
}

// ------------------------------------------------------------------ de gewone formules (zoals vóór stap F)

const naarLijn = (c: P2, a: P2, b: P2): number => {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const l2 = dx * dx + dy * dy;
  const t = l2 < 1e-12 ? 0 : Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.y - a.y) * dy) / l2));
  return Math.hypot(c.x - a.x - t * dx, c.y - a.y - t * dy);
};
/** Liang–Barsky; `strikt`: een lijn langs de rand telt niet (`lijnInVak`). */
function knip(a: P2, e: P2, v: Vak, strikt: boolean): [number, number] | undefined {
  let [t0, t1] = [0, 1];
  const [dx, dy] = [e.x - a.x, e.y - a.y];
  for (const [p, q] of [[-dx, a.x - v.x0], [dx, v.x1 - a.x], [-dy, a.y - v.y0], [dy, v.y1 - a.y]] as const) {
    if (p === 0) {
      if (strikt ? q <= 0 : q < 0) return undefined;
    } else if (p < 0) t0 = Math.max(t0, q / p);
    else t1 = Math.min(t1, q / p);
    if (strikt ? t0 >= t1 - 1e-9 : t0 > t1) return undefined;
  }
  return [t0, t1];
}

describe("V880: de meetkunde van de labels geeft de uitkomst van de gewone formule (G15)", () => {
  // (de helft van de punten op een raster van 1 mm: lijnen langs een rand, gelijke punten en afstanden precies op de grens)
  const r = reeks(7);
  const punt = (): P2 => (r() < 0.5 ? { x: Math.round(r() * 12), y: Math.round(r() * 12) } : { x: r() * 12, y: r() * 12 });
  const vak = (): Vak => omhullingVan([punt(), punt()]);

  it("lijnen, vakken en afstanden: 20 000 gevallen, ook precies op de grens", () => {
    let [door, dicht, mis] = [0, 0, 0];
    for (let n = 0; n < 20000; n++) {
      const [a, e, p, q, v, grens] = [punt(), punt(), punt(), punt(), vak(), Math.round(r() * 8) / 2];
      const k = knip(a, e, v, false);
      if (lijnDoorVak(a, e, v) !== !!k) mis++;
      if (k) door++;
      const [s, s0] = [lijnInVak(a, e, v), knip(a, e, v, true)];
      if (s?.[0] !== s0?.[0] || s?.[1] !== s0?.[1]) mis++;
      const af = kruisen(a, e, p, q) ? 0 : Math.min(naarLijn(a, p, q), naarLijn(e, p, q), naarLijn(p, a, e), naarLijn(q, a, e));
      if (afstandLijnen(a, e, p, q) !== af || afstandTotLijn(a, p, q) !== naarLijn(a, p, q)) mis++;
      if (lijnenDichterDan(a, e, p, q, grens) !== af < grens) mis++;
      if (dichterDan(a, p, q, grens) !== naarLijn(a, p, q) < grens) mis++;
      if (af < grens) dicht++;
      const veel = [e, p, q];
      const rand = Math.min(naarLijn(a, e, p), naarLijn(a, p, q), naarLijn(a, q, e));
      if (afstandTotRand(a, veel) !== rand || bijRand(a.x, a.y, veel, grens) !== rand <= grens) mis++;
    }
    expect(mis).toBe(0);
    expect(Math.min(door, dicht)).toBeGreaterThan(1000);
  });

  it("het rooster mist geen rechthoek, op volgorde en elke één keer", () => {
    for (const cel of [0.7, 3, 50]) {
      const vakken = Array.from({ length: 60 }, () => {
        const [c, b, h] = [punt(), r() * 3, r() * 3];
        return { x0: c.x, x1: c.x + b, y0: c.y, y1: c.y + h };
      });
      const rooster = new Rooster(vakken, cel);
      for (let n = 0; n < 400; n++) {
        const c = { x: punt().x * 1.4 - 2, y: punt().y * 1.4 - 2 };
        const bij = rooster.bij(c.x, c.y);
        const echt = vakken.flatMap((v, i) => (c.x >= v.x0 && c.x <= v.x1 && c.y >= v.y0 && c.y <= v.y1 ? [i] : []));
        expect(echt.every((i) => bij.includes(i))).toBe(true);
        expect([...bij]).toEqual([...new Set(bij)].sort((x, y) => x - y));
        const v = vak();
        const gezien: number[] = [];
        expect(rooster.eenInVak(v, (i) => (gezien.push(i), false))).toBe(false);
        expect(gezien.sort((x, y) => x - y)).toEqual(vakken.flatMap((w, i) => (w.x1 > v.x0 && w.x0 < v.x1 && w.y1 > v.y0 && w.y0 < v.y1 ? [i] : [])));
        if (gezien.length) expect(rooster.eenInVak(v, (i) => i === gezien.at(-1))).toBe(true);
      }
    }
    const leeg = new Rooster([], 3);
    expect(leeg.bij(0, 0)).toEqual([]);
    expect(leeg.eenInVak({ x0: 0, x1: 9, y0: 0, y1: 9 }, () => true)).toBe(false);
  });
});

// (een kaart met labels, papier en geesten; één keer gemaakt, buiten de tests: W1)
const o = composities().find((c) => c.id === "modulair-ladetoren@standaard")!.maak();
const { model } = maakBeeldmodel(o, berekenTemplate(o));
const beelden = model.stappen.flatMap((s) => s.beelden).filter((b) => !b.fout);
const kaders = model.stappen.flatMap((s) => kadersVanStap(s));

describe("V880, V881: een geheugen geeft na een wijziging geen oud antwoord", () => {
  /** De plaatsen van alle teksten en lijnen van een beeld, en de tekening zonder haar volgnummer. */
  const teken = (b: Beeld, kader: (typeof kaders)[number]["kader"]): string => {
    const verslag: BeeldVerslag = { teksten: [], hindernissen: [] };
    const svg = beeldSvg(b, { ...tekenInstelling(model, teksten("nl"), kader), herzien: true, verslag });
    const id = /<clipPath id="(b[0-9a-z]+)"/.exec(svg)![1]!;
    return JSON.stringify(verslag) + svg.replaceAll(new RegExp(`(?<=["#])${id}(?![0-9a-z])`, "g"), "b");
  };

  it("een beeld dat verandert, is getekend als een nieuw beeld", () => {
    const { beeld, kader } = kaders.find((x) => x.beeld.papier.length > 2 && x.beeld.delen.length > 3)!;
    const b = structuredClone(beeld);
    const eerst = teken(b, kader);
    expect(teken(b, kader) === eerst).toBe(true);
    // papier weg, een ander deel doorzichtig en een andere schaal: hetzelfde object, met en zonder `metZichtGeheugen`
    b.papier.pop();
    b.delen.at(-1)!.geest = !b.delen.at(-1)!.geest;
    b.schaal = (b.schaal ?? 1) * 0.8;
    const vers = teken(structuredClone(b), kader);
    expect(vers === eerst).toBe(false);
    expect(teken(b, kader) === vers).toBe(true);
    expect(metZichtGeheugen(() => teken(b, kader)) === vers).toBe(true);
  });

  it("een veelhoek in de kijkruimte: per camera de eigen stand, en buiten `metZichtGeheugen` niets onthouden", () => {
    const vh = beelden.slice(0, 4).flatMap((b) => veelhoekenVan(b));
    const los = CAMERAS.map((k) => vh.map((v) => inCamera(v, k)));
    metZichtGeheugen(() => {
      for (let ronde = 0; ronde < 2; ronde++) CAMERAS.forEach((k, i) => expect(vh.map((v) => inCamera(v, k))).toEqual(los[i]));
      expect(inCamera(vh[0]!, CAMERAS[0]!)).toBe(inCamera(vh[0]!, CAMERAS[0]!));
    });
    const v: Veelhoek = structuredClone(vh[0]!);
    const oud = inCamera(v, CAMERAS[0]!);
    v.punten = v.punten.map((p) => [p[0] + 5, p[1], p[2]]);
    expect(inCamera(v, CAMERAS[0]!)).not.toEqual(oud);
  });

  it("de vlakken in de lus over de vellen: een blok dat na de lus een andere plaats krijgt, telt op zijn nieuwe plaats", () => {
    const b = structuredClone(beelden.find((x) => gedekteVlakken(x).size > 0)!);
    const voor = gedekteVlakken(b);
    // (de hele stapel 500 mm opzij: het papier ligt op niets meer)
    for (const d of b.delen) for (const w of [d.blok, ...(d.vol ? [d.vol] : [])]) [w.min, w.max, w.vorm] = [[w.min[0] + 500, w.min[1], w.min[2]], [w.max[0] + 500, w.max[1], w.max[2]], undefined];
    expect(voor.size).toBeGreaterThan(0);
    expect(gedekteVlakken(b).size).toBe(0);
  });
});

describe("V881: het zicht op een deel geeft dezelfde uitkomst (G15)", () => {
  it("een raster van alleen de gevulde vakjes: dezelfde vakjes als het volle raster; een buffer schrijft niet in een eigen lijst", () => {
    let n = 0;
    for (const b of beelden.slice(0, 30)) {
      const vh = veelhoekenVan(b);
      const vol = maakRaster(vh, b.camera, { raster: 60 });
      const kopie = vol.winnaar.slice();
      for (const werk of [undefined, 0, 1] as const) {
        const vlug = maakRaster(vh, b.camera, { raster: 60, alleenGevuld: true, ...(werk === undefined ? {} : { werk }) });
        expect(vlug.gevuld).toEqual(vol.gevuld);
        expect(vlug.winnaar.length).toBe(vol.winnaar.length);
        expect(vlug.winnaar.every((w, i) => w >= 0 === vol.winnaar[i]! >= 0)).toBe(true);
        expect(maakRaster(vh, b.camera, { raster: 60, ...(werk === undefined ? {} : { werk }) }).winnaar).toEqual(kopie);
      }
      expect(vol.winnaar).toEqual(kopie);
      n += kopie.filter((w) => w >= 0).length;
    }
    expect(n).toBeGreaterThan(1000);
  });

  it("het zijvlak onder een vel: met de vlakken één keer per blok hetzelfde als met elke keer opnieuw", () => {
    let n = 0;
    for (const b of beelden.slice(0, 60))
      for (const p of b.papier) {
        if (p.punten.length < 3) continue;
        const v = vlakOnderPaneel(p.punten, b.delen, vlakkenVan);
        if (v) n++;
        expect(vlakOnderPaneel(p.punten, b.delen)).toEqual(v);
        expect(metZichtGeheugen(() => vlakOnderPaneel(p.punten, b.delen))).toEqual(v);
      }
    expect(n).toBeGreaterThan(20);
  });

  it("H30, OP7: de naden van een plaat uit stukken: gelijk aan elk vlak met elk vlak vergelijken, ook na het afsnijden van een stuk", () => {
    const punt = (a: Vec3, b: Vec3) => a.every((x, i) => Math.abs(x - b[i]!) < 1e-6);
    const maal = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const gewoon = (blokken: Blok3D[]): Map<string, "binnen" | boolean[]> => {
      const uit = new Map<string, "binnen" | boolean[]>();
      const vl = blokken.flatMap(vlakkenVan);
      const samen = (x: Vlak3, y: Vlak3) => x.blok !== y.blok && Math.abs(maal(x.normaal, x.punten[0]!) - maal(x.normaal, y.punten[0]!)) < 1e-6;
      const binnen = new Set(vl.filter((x) => vl.some((y) => samen(x, y) && maal(x.normaal, y.normaal) <= -0.999 && x.punten.length === y.punten.length && x.punten.every((p) => y.punten.some((q) => punt(p, q))))));
      for (const x of binnen) uit.set(`${x.blok}#${x.index}`, "binnen");
      for (const x of vl) {
        if (binnen.has(x)) continue;
        const buren = vl.filter((y) => !binnen.has(y) && samen(x, y) && maal(x.normaal, y.normaal) > 0.999);
        const geen = x.punten.map((a, i) => {
          const b = x.punten[(i + 1) % x.punten.length]!;
          return buren.some((y) => y.punten.some((c, j) => {
            const d = y.punten[(j + 1) % y.punten.length]!;
            return (punt(a, c) && punt(b, d)) || (punt(a, d) && punt(b, c));
          }));
        });
        if (geen.some(Boolean)) uit.set(`${x.blok}#${x.index}`, geen);
      }
      return uit;
    };
    const r = reeks(11);
    for (let n = 0; n < 6; n++) {
      // een plaat in een raster van stukken, met gaten; de lijnen deels bijna (een halve 1e-6) en deels net niet (2e-6) op dezelfde plaats
      const lijnen = [0, 1].map(() => [0, 1, 2, 3, 4].map((i) => i * 20 + r() * 5));
      const plaat: Blok3D[] = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        if (r() < 0.2) continue;
        const naast = r() < 0.2 ? 5e-7 : r() < 0.2 ? 2e-6 : 0;
        plaat.push({ id: `p-g${i}${j}`, stuk: "p", groep: "plaat", materiaal: "karton", min: [lijnen[0]![i]! + naast, lijnen[1]![j]!, 0], max: [lijnen[0]![i + 1]!, lijnen[1]![j + 1]!, 2] } as unknown as Blok3D);
      }
      const eerst = stukNaden(plaat);
      expect([...eerst].sort()).toEqual([...gewoon(plaat)].sort());
      expect(eerst.size).toBeGreaterThan(20);
      // één stuk afgesneden (een nieuw blok), en daarna weer het hele stuk
      const laag = plaat.map((b, i) => (i === 5 ? { ...b, max: [b.max[0], b.min[1] + 3, b.max[2]] as Vec3 } : b));
      expect([...stukNaden(laag)].sort()).toEqual([...gewoon(laag)].sort());
      expect([...stukNaden(plaat)]).toEqual([...eerst]);
    }
  });
});

// LF-1, LF-2 (nakijker van stap F): een te vroege stop in `besteNaast` of een verkeerd overgenomen geest gooit niets om: het beeld
// is alleen anders. Daarom liggen de plaats van elke tekst en het papier van elk beeld vast (W4: bij een bedoelde wijziging `-u`).
const kaart = (id: string) => {
  const ontwerp = composities().find((c) => c.id === id)!.maak();
  return { id, ontwerp, resultaat: berekenTemplate(ontwerp) };
};
const VAST = ["modulair-ladetoren@standaard", "kraagdoos@standaard", "modulair-sierdoos@klein"].map((id) => {
  const k = kaart(id);
  return { ...k, model: maakBeeldmodel(k.ontwerp, k.resultaat).model };
});
const hash = (x: unknown): string => createHash("sha1").update(JSON.stringify(x, (_, v: unknown) => (typeof v === "number" ? Math.round(v * 1e6) / 1e6 + 0 : v))).digest("hex").slice(0, 10);

describe("V880, V881: wat de versnelde keuze oplevert, ligt vast (G15, W4)", () => {
  it.each(VAST.flatMap((k) => (["nl", "en"] as const).map((taal) => ({ id: k.id, taal, m: k.model }))))("de plaats van elke tekst (om en om nl en en, W1): $id, $taal", ({ m, taal }) => {
    const uit = m.stappen.flatMap((s) => kadersVanStap(s)).filter((x, i) => !x.beeld.fout && i % 2 === (taal === "nl" ? 0 : 1)).map(({ beeld, kader }) => {
      const verslag: BeeldVerslag = { teksten: [], hindernissen: [] };
      beeldSvg(beeld, { ...tekenInstelling(m, teksten(taal), kader), verslag, alleenPlaats: true });
      return `${beeld.id} ${hash(verslag.teksten)}`;
    });
    expect(uit.length).toBeGreaterThan(10);
    expect(uit.join("\n")).toMatchSnapshot();
  });

  it.each(VAST)("het papier en de geesten van elk beeld: $id", ({ model: m }) => {
    expect(m.stappen.flatMap((s) => s.beelden).map((b) => `${b.id} ${hash([b.camera, b.papier, b.delen.map((d) => [d.blok.id, !!d.geest])])}`).join("\n")).toMatchSnapshot();
  });

  it("LF-5: twee keer hetzelfde beeldmodel, ook na een andere maat en terug", () => {
    const k = VAST[1]!;
    const eerst = hash(k.model);
    const ontwerp = structuredClone(k.ontwerp);
    const reken = () => hash(maakBeeldmodel(ontwerp, berekenTemplate(ontwerp)).model);
    expect(reken()).toBe(eerst);
    const Li = ontwerp.parameters.Li!;
    const eigen = Li.waarde;
    Li.waarde = eigen + 7;
    expect(reken()).not.toBe(eerst);
    Li.waarde = eigen;
    expect(reken()).toBe(eerst);
  });
});

describe("V882: het geheugen van de tests (helpers/eens.ts) ziet een gewijzigde uitkomst", () => {
  it("LF-3: een geleegde Set of Map in de staat: opnieuw gerekend", () => {
    const { ontwerp, resultaat } = VAST[1]!;
    const u = eens.maakBeeldmodel(ontwerp, resultaat);
    expect(eens.maakBeeldmodel(ontwerp, resultaat)).toBe(u);
    const laatste = u.staat.at(-1)!;
    const n = [laatste.blokken.size, laatste.materiaal.size];
    expect(Math.min(...n)).toBeGreaterThan(0);
    laatste.blokken.clear();
    const na = eens.maakBeeldmodel(ontwerp, resultaat).staat.at(-1)!;
    expect([na.blokken.size, na.materiaal.size]).toEqual(n);
    na.materiaal.clear();
    expect(eens.maakBeeldmodel(ontwerp, resultaat).staat.at(-1)!.materiaal.size).toBe(n[1]);
  });
});
