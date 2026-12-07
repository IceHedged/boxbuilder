// H29 (bouwplan 0.8.7, stap D): de gevouwen inzet. Eén stuk vouwkarton: een plateau, vier zijden en vier lijmlippen
// (IZ1). De bouwsteen rekent de maten, de kaders en de uitslag; hij kent geen ontwerp, geen DOM en geen bekleding
// (IZ2: vouwkarton wordt niet bekleed). B6, G12: deze functie deelt geen code met de andere bouwsteen voor vakken.
// Alle maten in mm; intern exact, afronden op één plaats (H1.1).
import { rondKarton } from "../afronden";

/** IZ2, MD21, IZ3, IZ8: de standaardwaarden. */
export const INZET = {
  /** MD21: "Vouwkarton 350 g", 0,5 dik. */
  dikte: 0.5,
  /** IZ3: speling per zijde tussen de cel en de inzet. */
  speling: 0.5,
  /** IZ3, V143: de lijmlip is 12 breed. */
  lijmlip: 12,
  /** IZ13: plateau ten minste 40 × 40. */
  minPlateau: 40,
  /** IZ13: zijden ten minste 10 hoog. */
  minHoogte: 10,
  /** IZ7, IZ13: 3 tussen het voorwerp (of de inzet) en wat boven de cel ligt. */
  vrij: 3,
  /** IZ8, IZ15: afstand van een uitsnede tot een rillijn en tot een andere uitsnede. */
  marge: 6,
} as const;

/** MD20: een voorwerp uit de voorwerpenlijst (een kopie van de maten). */
export interface Voorwerp {
  id: string;
  naam: string;
  vorm: "rechthoek" | "afgerond" | "cirkel" | "ovaal" | "veelhoek";
  l: number;
  b: number;
  h: number;
}

/** MD19: een uitsnede. `x` en `y` zijn het midden, gemeten vanaf de rillijnen linksvoor van het plateau (V148). */
export interface Uitsnede {
  vorm: "rechthoek" | "afgerond" | "cirkel" | "ovaal" | "veelhoek";
  x: number;
  y: number;
  l: number;
  b: number;
  straal?: number;
  punten?: [number, number][];
  draai?: number;
  soort: "open" | "lippen";
  vinger?: boolean;
  voorwerp?: Voorwerp;
  speling?: number;
}

/** De cel waarin de inzet komt: de netto maat (lengte en breedte) en de vrije hoogte boven de vloer. */
export interface InzetCel {
  lengte: number;
  breedte: number;
  hoogte: number;
}

/** MD18: wat de gebruiker kan vastzetten (B15). Leeg = berekend. */
export interface InzetOpties {
  speling?: number;
  hoogte?: number;
}

export type Punt = [number, number];
export interface Lijn {
  a: Punt;
  b: Punt;
}

export interface InzetMaten {
  /** IZ3: de buitenmaat van de gevouwen inzet, naar beneden op 0,5 (H1.1). */
  plateau: { lengte: number; breedte: number };
  /** IZ7: de hoogte van het plateau (= de hoogte van de zijden). */
  hoogte: number;
  /** De hoogte is door de gebruiker vastgezet (MD18). */
  hoogteVast: boolean;
  /** V142: de maat tussen de rillijnen = de buitenmaat − d. */
  tussenRil: { lengte: number; breedte: number };
  /** V142: een zijde van de rillijn tot de snijrand = de hoogte − d ÷ 2. */
  zijde: number;
  /** IZ3: de uitslag = tussen de rillijnen + 2 × zijde. */
  uitslag: { lengte: number; breedte: number };
  /** V143: de lijmlip, 12 breed (of smaller bij een lage zijde) en zo lang als de zijde − 1. */
  lijmlip: { breedte: number; lengte: number };
  dikte: number;
  speling: number;
}

/** IZ5: een uitsnede in de uitslag, met haar plaatsmaten (IZ9, V148). */
export interface UitsnedeUitslag {
  /** Plaatsmaat van de linker rillijn tot de linkerrand van de uitsnede. */
  links: number;
  /** Plaatsmaat van de voorste rillijn tot de voorrand van de uitsnede. */
  voor: number;
  l: number;
  b: number;
  /** De snijlijn, in de coördinaten van de uitslag. */
  omtrek: Punt[];
}

/** IZ9: de uitslag in mm, met de oorsprong linksonder (de buitenhoek van de uitslag). */
export interface InzetUitslag {
  lengte: number;
  breedte: number;
  /** IZ15: de omtrek, één gesloten lijn (het laatste punt sluit naar het eerste). */
  omtrek: Punt[];
  /** IZ9: de rillijnen: eerst de vier randen van het plateau, dan de vier lijmlippen. */
  ril: Lijn[];
  /** De plaats van het plateau (tussen de rillijnen) in de uitslag. */
  plateau: { x: number; y: number; lengte: number; breedte: number };
  uitsnedes: UitsnedeUitslag[];
}

/** IZ7, V144: een voorwerp in een uitsnede; met lippen hangt het half in het plateau. */
export interface HoogteVoorwerp {
  h: number;
  lippen: boolean;
}

/** IZ7, V144: de hoogte van het plateau, naar beneden op 0,5. */
export function inzetHoogte(celHoogte: number, voorwerpen: HoogteVoorwerp[] = []): number {
  const metLippen = voorwerpen.filter((v) => v.lippen);
  // IZ7, V144: zonder voorwerp of met alleen open uitsnedes: de helft van de cel.
  if (metLippen.length === 0) return rondKarton(celHoogte / 2, "in");
  // IZ7: de cel − het deel van het voorwerp boven het plateau (h ÷ 2) − 3; meer uitsnedes: de laagste.
  return Math.min(...metLippen.map((v) => rondKarton(celHoogte - v.h / 2 - INZET.vrij, "in")));
}

const voorwerpenVan = (uitsnedes: Uitsnede[]): HoogteVoorwerp[] => uitsnedes.flatMap((u) => (u.voorwerp ? [{ h: u.voorwerp.h, lippen: u.soort === "lippen" }] : []));

/** IZ3, IZ7, V142, V143: de maten van een inzet in een cel. */
export function inzetMaten(cel: InzetCel, opties: InzetOpties = {}, uitsnedes: Uitsnede[] = []): InzetMaten {
  const d = INZET.dikte;
  const speling = opties.speling ?? INZET.speling;
  // IZ3, H1.1: de inzet past ín de cel → naar beneden op 0,5.
  const plateau = { lengte: rondKarton(cel.lengte - 2 * speling, "in"), breedte: rondKarton(cel.breedte - 2 * speling, "in") };
  const hoogteVast = opties.hoogte !== undefined;
  const hoogte = opties.hoogte ?? inzetHoogte(cel.hoogte, voorwerpenVan(uitsnedes));
  // V142: de rillijn ligt in het midden van de vouw.
  const tussenRil = { lengte: plateau.lengte - d, breedte: plateau.breedte - d };
  const zijde = hoogte - d / 2;
  const uitslag = { lengte: tussenRil.lengte + 2 * zijde, breedte: tussenRil.breedte + 2 * zijde };
  // V143: 12 breed, zo lang als de zijde − 1; 45° aan de kant van het plateau. Bij een zijde lager dan 13 wordt de
  // lip een driehoek (breedte = lengte), zodat hij niet buiten de uitslag komt (voorlopig, V155).
  const lengte = zijde - 1;
  const lijmlip = { breedte: Math.min(INZET.lijmlip, lengte), lengte };
  return { plateau, hoogte, hoogteVast, tussenRil, zijde, uitslag, lijmlip, dikte: d, speling };
}

/** MD19, V148: de plaatsmaten van een uitsnede vanaf de rillijnen linksvoor. */
function plaatsVan(u: Uitsnede): { links: number; voor: number } {
  return { links: u.x - u.l / 2, voor: u.y - u.b / 2 };
}

/** IZ4: de snijlijn van een uitsnede, in de coördinaten van het plateau (vanaf de rillijnen). Stap D: de rechthoek. */
function uitsnedeVorm(u: Uitsnede): Punt[] {
  const { links, voor } = plaatsVan(u);
  switch (u.vorm) {
    case "rechthoek": // V146: scherpe hoeken (met het mes)
      return [
        [links, voor],
        [links + u.l, voor],
        [links + u.l, voor + u.b],
        [links, voor + u.b],
      ];
    default:
      throw new Error(`IZ4: de vorm ${u.vorm} komt in stap E`);
  }
}

/** IZ7, IZ13, IZ15: de kaders van een inzet (in de lijst van de kaders: melding "kader-<code>", weigering "weiger.<code>"). */
export type InzetKadercode = "inzetPlateau" | "inzetLaag" | "inzetHoog" | "inzetVoorwerp" | "inzetRand" | "inzetOverlap";

/** IZ7, IZ13, IZ15 (INV8): de kaders die deze inzet breekt. Leeg = goed. */
export function inzetKaders(cel: InzetCel, opties: InzetOpties = {}, uitsnedes: Uitsnede[] = []): { code: InzetKadercode; waarden: Record<string, number> }[] {
  const m = inzetMaten(cel, opties, uitsnedes);
  const uit: { code: InzetKadercode; waarden: Record<string, number> }[] = [];
  // IZ13: plateau ten minste 40 × 40.
  if (m.plateau.lengte < INZET.minPlateau || m.plateau.breedte < INZET.minPlateau) uit.push({ code: "inzetPlateau", waarden: { lengte: m.plateau.lengte, breedte: m.plateau.breedte, min: INZET.minPlateau } });
  const lippen = voorwerpenVan(uitsnedes).filter((v) => v.lippen);
  // IZ7: met lippen raakt het voorwerp het deksel als de berekende hoogte kleiner is dan 10.
  if (!m.hoogteVast && lippen.length > 0 && m.hoogte < INZET.minHoogte) uit.push({ code: "inzetVoorwerp", waarden: { hoogte: m.hoogte, cel: cel.hoogte } });
  // IZ13: zijden ten minste 10 en ten hoogste de cel − 3.
  else if (m.hoogte < INZET.minHoogte) uit.push({ code: "inzetLaag", waarden: { hoogte: m.hoogte, min: INZET.minHoogte } });
  if (m.hoogte > cel.hoogte - INZET.vrij + 1e-9) uit.push({ code: "inzetHoog", waarden: { hoogte: m.hoogte, max: cel.hoogte - INZET.vrij } });
  // IZ7: een voorwerp in een open uitsnede zakt tot de vloer; h + 3 > de cel raakt het deksel.
  for (const u of uitsnedes) if (u.soort === "open" && u.voorwerp && u.voorwerp.h + INZET.vrij > cel.hoogte + 1e-9) uit.push({ code: "inzetVoorwerp", waarden: { hoogte: u.voorwerp.h, cel: cel.hoogte } });
  // IZ15 (INV8): elke uitsnede binnen het plateau met de marge van IZ8 (6) tot de rillijn.
  for (const u of uitsnedes) {
    const { links, voor } = plaatsVan(u);
    const rechts = m.tussenRil.lengte - links - u.l;
    const achter = m.tussenRil.breedte - voor - u.b;
    if (Math.min(links, voor, rechts, achter) < INZET.marge - 1e-9) uit.push({ code: "inzetRand", waarden: { marge: INZET.marge } });
  }
  // IZ15 (INV8): twee uitsnedes overlappen niet.
  for (let i = 0; i < uitsnedes.length; i++) {
    for (let j = i + 1; j < uitsnedes.length; j++) {
      const a = uitsnedes[i]!;
      const b = uitsnedes[j]!;
      if (Math.abs(a.x - b.x) < (a.l + b.l) / 2 && Math.abs(a.y - b.y) < (a.b + b.b) / 2) uit.push({ code: "inzetOverlap", waarden: { a: i + 1, b: j + 1 } });
    }
  }
  return uit;
}

/** IZ3, IZ9, V142, V143: de uitslag. De lijmlippen zitten aan de uiteinden van de twee lange zijden. */
export function inzetUitslag(m: InzetMaten, uitsnedes: Uitsnede[] = []): InzetUitslag {
  const z = m.zijde;
  const kantel = m.tussenRil.breedte > m.tussenRil.lengte;
  // Reken met L = de lange maat langs x; kantel aan het eind terug.
  const L = kantel ? m.tussenRil.breedte : m.tussenRil.lengte;
  const B = kantel ? m.tussenRil.lengte : m.tussenRil.breedte;
  const w = m.lijmlip.breedte;
  const schuin = z - 1 > INZET.lijmlip; // V143: een rechte buitenkant en een schuine kant van 45°
  // Coördinaten met het plateau op [0, L] × [0, B]; de lange zijden liggen onder en boven.
  const p: Punt[] = [
    [-w, -z],
    [L + w, -z],
    ...(schuin ? ([[L + w, -1 - w]] as Punt[]) : []),
    [L, -1],
    [L, 0],
    [L + z, 0],
    [L + z, B],
    [L, B],
    [L, B + 1],
    ...(schuin ? ([[L + w, B + 1 + w]] as Punt[]) : []),
    [L + w, B + z],
    [-w, B + z],
    ...(schuin ? ([[-w, B + 1 + w]] as Punt[]) : []),
    [0, B + 1],
    [0, B],
    [-z, B],
    [-z, 0],
    [0, 0],
    [0, -1],
    ...(schuin ? ([[-w, -1 - w]] as Punt[]) : []),
  ];
  const ril: [Punt, Punt][] = [
    // IZ9: de vier randen van het plateau
    [[0, 0], [L, 0]],
    [[L, 0], [L, B]],
    [[L, B], [0, B]],
    [[0, B], [0, 0]],
    // V143: de vouw van elke lijmlip, zo lang als de zijde − 1
    [[L, -z], [L, -1]],
    [[L, B + 1], [L, B + z]],
    [[0, B + z], [0, B + 1]],
    [[0, -1], [0, -z]],
  ];
  const naar = ([x, y]: Punt): Punt => (kantel ? [y + z, x + z] : [x + z, y + z]);
  const omtrek = p.map(naar);
  // Een gekantelde lijst loopt andersom; houd de omtrek tegen de klok in.
  if (kantel) omtrek.reverse();
  const plateau = { x: z, y: z, lengte: m.tussenRil.lengte, breedte: m.tussenRil.breedte };
  return {
    lengte: m.uitslag.lengte,
    breedte: m.uitslag.breedte,
    omtrek,
    ril: ril.map(([a, b]) => ({ a: naar(a), b: naar(b) })),
    plateau,
    uitsnedes: uitsnedes.map((u) => {
      const { links, voor } = plaatsVan(u);
      return { links, voor, l: u.l, b: u.b, omtrek: uitsnedeVorm(u).map(([x, y]) => [x + z, y + z] as Punt) };
    }),
  };
}

const kruis = (a: Punt, b: Punt, c: Punt) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

/** IZ15 (INV8): kruist een gesloten veelhoek zichzelf? Twee niet-aangrenzende zijden die elkaar raken of snijden. */
export function zelfKruisend(poly: Punt[]): boolean {
  const n = poly.length;
  const e = 1e-9;
  for (let i = 0; i < n; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % n]!;
    for (let j = i + 1; j < n; j++) {
      if (j === i + 1 || (i === 0 && j === n - 1)) continue;
      const c = poly[j]!;
      const d = poly[(j + 1) % n]!;
      const d1 = kruis(c, d, a);
      const d2 = kruis(c, d, b);
      const d3 = kruis(a, b, c);
      const d4 = kruis(a, b, d);
      if (((d1 > e && d2 < -e) || (d1 < -e && d2 > e)) && ((d3 > e && d4 < -e) || (d3 < -e && d4 > e))) return true;
      // Raken (collineair of een punt op de zijde) telt ook als kruising.
      const op = (p: Punt, q: Punt, r: Punt, t: number) => Math.abs(t) <= e && Math.min(p[0], q[0]) - e <= r[0] && r[0] <= Math.max(p[0], q[0]) + e && Math.min(p[1], q[1]) - e <= r[1] && r[1] <= Math.max(p[1], q[1]) + e;
      if (op(c, d, a, d1) || op(c, d, b, d2) || op(a, b, c, d3) || op(a, b, d, d4)) return true;
    }
  }
  return false;
}
