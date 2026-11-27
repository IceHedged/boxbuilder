// H18.4: D6 molenwiek. Vierkante koker met kruisschot; 4 lades van 2 × 2, elke lade naar een andere kant
// open; elke zijkant heeft één halve wand (achter de lade van de buurman). Kwadrant 1 (+x, +z) opent naar
// voren; elk volgend kwadrant is 90° gedraaid (2: links, 3: achter, 4: rechts).
import { plaat, type Plaat } from "../bouwstenen/karton";
import { bouwLade, type Lade } from "../bouwstenen/lade";
import { waarde, type Ontwerp, standaardInstellingen } from "../ontwerp";
import { blokTussen, type Blok3D, type Ladebeweging, type Vec3 } from "../ruimte";
import { afgeleidOf, dikten, ladeDelen, voegSamen } from "./gemeen";
import type { TemplateInfo, TemplateResultaat } from "./type";
import { buiten, ladeVlakken, polyVlak, type Bekledingsvlak, type Blokzijde } from "../bekleding/vlakken";
import { rechthoekDeel } from "../bekleding/schuin";

/** Draai een blok een kwartslag om de y-as: (x, z) → (−z, x). */
function kwart(b: Blok3D): Blok3D {
  const a: Vec3 = [-b.min[2], b.min[1], b.min[0]];
  const c: Vec3 = [-b.max[2], b.max[1], b.max[0]];
  return { ...b, min: [Math.min(a[0], c[0]) + 0, a[1], Math.min(a[2], c[2]) + 0], max: [Math.max(a[0], c[0]) + 0, c[1], Math.max(a[2], c[2]) + 0] };
}
const draai = (b: Blok3D, k: number) => Array.from({ length: k }).reduce<Blok3D>((x) => kwart(x), b);
const draaiV = (v: Vec3, k: number): Vec3 => Array.from({ length: k }).reduce<Vec3>((x) => [-x[2] + 0, x[1], x[0]], v);

/** H11.5: blokken van een lade zonder frontplaat, front op z = zVoor, midden op x = xm, onderkant y0. */
function ladeBlokken(l: Lade, n: number, xm: number, zVoor: number, y0: number, t: number): Blok3D[] {
  const lx0 = xm - l.lengte / 2;
  const lx1 = xm + l.lengte / 2;
  const z1 = zVoor;
  const z0 = z1 - l.diepte;
  const y1 = y0 + l.hoogte;
  return [
    blokTussen(`LB${n}`, "LB", "lade", [lx0 + t, y0, z0 + t], [lx1 - t, y0 + t, z1 - t]),
    blokTussen(`LV${n}a`, "LV", "lade", [lx0, y0, z0], [lx1, y1, z0 + t]),
    blokTussen(`LV${n}b`, "LV", "lade", [lx0, y0, z1 - t], [lx1, y1, z1]),
    blokTussen(`LZ${n}a`, "LZ", "lade", [lx0, y0, z0 + t], [lx0 + t, y1, z1 - t]),
    blokTussen(`LZ${n}b`, "LZ", "lade", [lx1 - t, y0, z0 + t], [lx1, y1, z1 - t]),
  ];
}

function bereken(o: Ontwerp): TemplateResultaat {
  const { t, p } = dikten(o);
  const S = waarde(o, "S");
  const H = waarde(o, "H");
  const sl = afgeleidOf(o, "sl", 1);
  const h = H - 2 * t;
  const X = S / 2;
  // M6: vak = (S − 2t − t) / 2 (kruisschot onbekleed, ts = t)
  const vak = (S - 3 * t) / 2;
  // H18.4: lade met B = vak, H = H − 2t, D = vak + t, tf = 0, r = 0 (geen wand aan de open kant)
  const lade = bouwLade({ B: vak, H: h, D: vak + t, t, p, sl, tf: 0, r: 0 });
  const delen: Plaat[] = [
    plaat("A", S, S, "overig", 1),
    plaat("T", S, S, "overig", 1),
    plaat("KS", S, h, "in", 2),
    plaat("HW", X - t / 2, h, "overig", 4),
    ...[1, 2, 3, 4].flatMap(() => ladeDelen(lade)),
  ];
  const blokken: Blok3D[] = [
    blokTussen("A", "A", "koker", [-X, 0, -X], [X, t, X]),
    blokTussen("T", "T", "koker", [-X, H - t, -X], [X, H, X]),
    // M6: kruisschot met halve inkeping (de twee schotten kruisen in het midden)
    blokTussen("KS1", "KS", "schot", [-X, t, -t / 2], [X, H - t, t / 2]),
    blokTussen("KS2", "KS", "schot", [-t / 2, t, -X], [t / 2, H - t, X]),
  ];
  const lades: Ladebeweging[] = [];
  for (let k = 0; k < 4; k++) {
    const n = k + 1;
    // kwadrant 1: halve wand rechts (x = S/2 − t … S/2, z = t/2 … S/2), lade naar voren
    const wand = blokTussen(`HW${n}`, "HW", "koker", [X - t, t, t / 2], [X, H - t, X]);
    const y0 = t + (h - lade.hoogte) / 2;
    const xm = t / 2 + vak / 2;
    const l = ladeBlokken(lade, n, xm, X, y0, t);
    blokken.push(draai(wand, k), ...l.map((b) => draai(b, k)));
    lades.push({ id: `lade${n}`, blokken: l.map((b) => b.id), richting: draaiV([0, 0, 1], k), afstand: lade.diepte * 0.75 });
  }
  // H18.4: koker stuk per stuk (bodem, top, halve wanden met omslag 10 om de open kopse kanten, K8); lades (K14)
  const om = o.instellingen.o ?? standaardInstellingen.o;
  const ladeIds = [1, 2, 3, 4].map((n) => ({ front: `LV${n}b`, voorwand: `LV${n}b`, achter: `LV${n}a`, zij: [`LZ${n}a`, `LZ${n}b`] as [string, string], bodem: `LB${n}` }));
  const bekleding: Bekledingsvlak[] = [
    polyVlak("koker.buiten", "buiten", [rechthoekDeel("bodem en top", S, S, [om, om, om, om], 2), rechthoekDeel("halve wand", X - t / 2, h, [0, 10, 0, 10], 4)], buiten("A", "T", "HW1", "HW2", "HW3", "HW4"), "kokerBekleden"),
    // F7b, 6.7 (plan 0.6.1): koker.binnen: bovenkant van A, onderkant van T, binnenkant van de halve wanden en beide
    // zijden van het kruisschot, per vak een spiegel (− 2 rondom); AF6: per vak door de opening bekleed
    polyVlak(
      "koker.binnen",
      "binnen",
      [
        rechthoekDeel("bodem vak", vak, vak + t / 2, [-2, -2, -2, -2], 4),
        rechthoekDeel("top vak", vak, vak + t / 2, [-2, -2, -2, -2], 4),
        rechthoekDeel("halve wand", X - t / 2 - t, h, [-2, -2, -2, -2], 4),
        rechthoekDeel("kruisschot", X - t / 2, h, [-2, -2, -2, -2], 8),
      ],
      [
        { id: "A", zijde: "binnen", alleen: ["boven"] },
        { id: "T", zijde: "binnen", alleen: ["onder"] },
        ...[1, 2, 3, 4].map((n): Blokzijde => ({ id: `HW${n}`, zijde: "binnen" })),
        { id: "KS1", zijde: "binnen", alleen: ["voor", "achter"] },
        { id: "KS2", zijde: "binnen", alleen: ["links", "rechts"] },
      ],
      "kokerBekleden",
      { zichtbaar: "open" },
    ),
    ...ladeVlakken([lade, lade, lade, lade], ladeIds, t, 0),
  ];
  return {
    template: "d6",
    karton: voegSamen(delen),
    bekleding,
    blokken,
    buitenmaat: { lengte: S, breedte: S, hoogte: H },
    afgeleid: { vak, ladeB: lade.lengte, ladeD: lade.diepte, ladeH: lade.hoogte },
    segmenten: {},
    meldingen: [],
    lades,
  };
}

export const D6: TemplateInfo = {
  id: "d6",
  // H18.4: S = 168, H = 53
  invoer: { S: 168, H: 53 },
  afgeleid: [],
  segmenten: {},
  presets: [],
  bereken,
};
