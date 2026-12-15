// H29 (bouwplan 0.8.7, stap D): de gevouwen inzet. Eén stuk vouwkarton: een plateau, vier zijden en vier lijmlippen
// (IZ1). De bouwsteen rekent de maten, de kaders en de uitslag; hij kent geen ontwerp, geen DOM en geen bekleding
// (IZ2: vouwkarton wordt niet bekleed). B6, G12: deze functie deelt geen code met de andere bouwsteen voor vakken.
// Alle maten in mm; intern exact, afronden op één plaats (H1.1).
import { rondKarton } from "../afronden";
import { afstandVeelhoeken, smallePlaatsen, straalVan, UITSNEDE, uitsnedeGeometrie, type Punt, type Uitsnede, type UitsnedeGeometrie } from "./uitsnede";

export { geefVrij, plateauStukken, smallePlaatsen, straalVan, stukken, uitsnedeGeometrie, uitsnedeMaat, uitsnedeVanVoorwerp, UITSNEDE, type Lip, type Punt, type Uitsnede, type UitsnedeGeometrie, type UitsnedeVorm, type Voorwerp } from "./uitsnede";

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
  /** V146: de afgeronde rechthoek, standaard straal 5 (uitsnede.ts). */
  straal: UITSNEDE.straal,
  /** IZ8: binnenstraal ten minste 1,5. */
  minStraal: UITSNEDE.minStraal,
  /** IZ8: de vingeruitsparing, Ø 15. */
  vinger: UITSNEDE.vinger,
  /** SV7 (hotfix 0.9.1): een deel van de vorm smaller dan 3 is te smal om te snijden. */
  minSmal: 3,
} as const;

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
  /** HS15 (vervangt V142): een zijde van de rillijn tot de snijrand = de hoogte − d ÷ 2, naar beneden op 0,5. */
  zijde: number;
  /** IZ3: de uitslag = tussen de rillijnen + 2 × zijde. */
  uitslag: { lengte: number; breedte: number };
  /** V143: de lijmlip, 12 breed (of smaller bij een lage zijde) en zo lang als de zijde − 1. */
  lijmlip: { breedte: number; lengte: number };
  dikte: number;
  speling: number;
}

/** IZ4–IZ6, IZ9: een uitsnede in de uitslag, met haar plaatsmaten (V148). Alle lijnen in de coördinaten van de uitslag. */
export interface UitsnedeUitslag extends Omit<UitsnedeGeometrie, "lipMax"> {
  /** Plaatsmaat van de linker rillijn tot de linkerrand van de uitsnede (zonder de vingeruitsparing). */
  links: number;
  /** Plaatsmaat van de voorste rillijn tot de voorrand van de uitsnede. */
  voor: number;
  l: number;
  b: number;
  vorm: Uitsnede["vorm"];
  soort: Uitsnede["soort"];
  /** SV9 (hotfix 0.9.1, blinde lezer F-1): alleen bij een vorm uit SVG: zijn naam (de handleiding noemt de mal). */
  svgNaam?: string;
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

/** K10: een veelhoek is alleen open. */
export const metLippen = (u: Uitsnede): boolean => u.soort === "lippen" && u.vorm !== "veelhoek";
const voorwerpenVan = (uitsnedes: Uitsnede[]): HoogteVoorwerp[] => uitsnedes.flatMap((u) => (u.voorwerp ? [{ h: u.voorwerp.h, lippen: metLippen(u) }] : []));

/** IZ3, IZ7, V142, V143: de maten van een inzet in een cel. */
export function inzetMaten(cel: InzetCel, opties: InzetOpties = {}, uitsnedes: Uitsnede[] = []): InzetMaten {
  const d = INZET.dikte;
  const speling = opties.speling ?? INZET.speling;
  // IZ3, H1.1: de inzet past ín de cel → naar beneden op 0,5.
  const plateau = { lengte: rondKarton(cel.lengte - 2 * speling, "in"), breedte: rondKarton(cel.breedte - 2 * speling, "in") };
  const hoogteVast = opties.hoogte !== undefined;
  const hoogte = opties.hoogte ?? inzetHoogte(cel.hoogte, voorwerpenVan(uitsnedes));
  // V142: de rillijn ligt in het midden van de vouw.
  // HS15, V204: elke maat op het vel is een veelvoud van 0,5; tussen de rillijnen naar beneden (de inzet past ín de cel)
  const tussenRil = { lengte: rondKarton(plateau.lengte - d, "in"), breedte: rondKarton(plateau.breedte - d, "in") };
  // HS15 (K7; vervangt "de hoogte − d ÷ 2" van V142): de zijde naar beneden op 0,5 (H1.1)
  const zijde = rondKarton(hoogte - d / 2, "in");
  const uitslag = { lengte: tussenRil.lengte + 2 * zijde, breedte: tussenRil.breedte + 2 * zijde };
  // V143: 12 breed, zo lang als de zijde − 1; 45° aan de kant van het plateau. Bij een zijde lager dan 13 wordt de
  // lip een driehoek (breedte = lengte), zodat hij niet buiten de uitslag komt (voorlopig, V155).
  const lengte = zijde - 1;
  const lijmlip = { breedte: Math.min(INZET.lijmlip, lengte), lengte };
  return { plateau, hoogte, hoogteVast, tussenRil, zijde, uitslag, lijmlip, dikte: d, speling };
}

/** MD19, V148, IZ9: de plaatsmaten van een uitsnede vanaf de rillijnen linksvoor (de omvattende rechthoek, zonder vinger). */
function plaatsVan(u: Uitsnede, hoogte: number): { links: number; voor: number; l: number; b: number } {
  const g = uitsnedeGeometrie({ ...u, vinger: false }, hoogte);
  const xs = g.omtrek.map((p) => p[0]);
  const ys = g.omtrek.map((p) => p[1]);
  const r = (x: number) => Math.round(x * 1e6) / 1e6 + 0;
  // HS15, V204: een plaatsmaat naar beneden op 0,5, de maat van de uitsnede naar boven op 0,5 (het voorwerp past erin)
  return { links: rondKarton(r(Math.min(...xs)), "in"), voor: rondKarton(r(Math.min(...ys)), "in"), l: rondKarton(r(Math.max(...xs) - Math.min(...xs)), "om"), b: rondKarton(r(Math.max(...ys) - Math.min(...ys)), "om") };
}

/** IZ7, IZ13, IZ15: de kaders van een inzet (in de lijst van de kaders: melding "kader-<code>", weigering "weiger.<code>"). */
export type InzetKadercode = "inzetPlateau" | "inzetLaag" | "inzetHoog" | "inzetVoorwerp" | "inzetRand" | "inzetOverlap" | "inzetAfstand" | "inzetStraal" | "inzetVel" | "inzetLooprichting" | "inzetSmal";

/** MD21, IZ8, V147: het vel vouwkarton; `looprichting` = de zijde waarlangs de vezel loopt. */
export interface InzetVel {
  breedte: number;
  hoogte: number;
  looprichting?: "breedte" | "hoogte";
}

/** IZ7, IZ8, IZ13, IZ15 (INV8): de kaders die deze inzet breekt. Leeg = goed. */
export function inzetKaders(cel: InzetCel, opties: InzetOpties = {}, uitsnedes: Uitsnede[] = [], vel?: InzetVel): { code: InzetKadercode; waarden: Record<string, number> }[] {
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
  for (const u of uitsnedes) if (!metLippen(u) && u.voorwerp && u.voorwerp.h + INZET.vrij > cel.hoogte + 1e-9) uit.push({ code: "inzetVoorwerp", waarden: { hoogte: u.voorwerp.h, cel: cel.hoogte } });
  // IZ8, V146: binnenstraal ten minste 1,5 (de afgeronde rechthoek; een veelhoek met afgeronde hoeken)
  uitsnedes.forEach((u, i) => {
    // HS14: dezelfde functie als de editor
    const r = u.vorm === "afgerond" || (u.vorm === "veelhoek" && straalVan(u) > 0) ? straalVan(u) : undefined;
    if (r !== undefined && r < INZET.minStraal - 1e-9) uit.push({ code: "inzetStraal", waarden: { uitsnede: i + 1, straal: r, min: INZET.minStraal } });
  });
  // IZ8, IZ15 (INV8): elke uitsnede (met de vingeruitsparing) binnen het plateau, ten minste 6 van de rillijnen
  const vormen = uitsnedes.map((u) => uitsnedeGeometrie(u, m.hoogte).omtrek);
  vormen.forEach((p, i) => {
    const rand = Math.min(...p.map(([x, y]) => Math.min(x, y, m.tussenRil.lengte - x, m.tussenRil.breedte - y)));
    if (rand < INZET.marge - 1e-9) uit.push({ code: "inzetRand", waarden: { uitsnede: i + 1, marge: INZET.marge } });
  });
  // SV7 (hotfix 0.9.1, V290): een deel van een veelhoek dat smaller is dan 3 is te smal om te snijden; de plaats (het
  // smalste stuk) gaat mee voor de editor
  uitsnedes.forEach((u, i) => {
    if (u.vorm !== "veelhoek") return;
    const smal = smallePlaatsen(vormen[i]!, INZET.minSmal)[0];
    if (smal) uit.push({ code: "inzetSmal", waarden: { uitsnede: i + 1, x: Math.round(smal.plaats[0] * 10) / 10, y: Math.round(smal.plaats[1] * 10) / 10, min: INZET.minSmal } });
  });
  // IZ8, IZ15 (INV8): twee uitsnedes overlappen niet en liggen ten minste 6 uit elkaar (langs hun vorm)
  for (let i = 0; i < vormen.length; i++) {
    for (let j = i + 1; j < vormen.length; j++) {
      const a = afstandVeelhoeken(vormen[i]!, vormen[j]!);
      if (a <= 1e-9) uit.push({ code: "inzetOverlap", waarden: { a: i + 1, b: j + 1 } });
      else if (a < INZET.marge - 1e-9) uit.push({ code: "inzetAfstand", waarden: { a: i + 1, b: j + 1, afstand: Math.round(a * 10) / 10, marge: INZET.marge } });
    }
  }
  // IZ8, V147: de uitslag past op het vel, met de lange rillijnen evenwijdig aan de looprichting
  if (vel) {
    const lang = Math.max(m.uitslag.lengte, m.uitslag.breedte);
    const kort = Math.min(m.uitslag.lengte, m.uitslag.breedte);
    const langs = vel.looprichting === "breedte" ? vel.breedte : vel.hoogte;
    const dwars = vel.looprichting === "breedte" ? vel.hoogte : vel.breedte;
    const past = lang <= langs + 1e-9 && kort <= dwars + 1e-9;
    const gedraaid = lang <= dwars + 1e-9 && kort <= langs + 1e-9;
    if (!past && gedraaid) uit.push({ code: "inzetLooprichting", waarden: { lengte: m.uitslag.lengte, breedte: m.uitslag.breedte } });
    else if (!past) uit.push({ code: "inzetVel", waarden: { lengte: m.uitslag.lengte, breedte: m.uitslag.breedte, velB: vel.breedte, velH: vel.hoogte } });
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
      const plaats = plaatsVan(u, m.hoogte);
      const g = uitsnedeGeometrie(u, m.hoogte);
      const v = (p: Punt[]) => p.map(([x, y]) => [x + z, y + z] as Punt);
      return {
        ...plaats,
        vorm: u.vorm,
        soort: metLippen(u) ? "lippen" : "open",
        omtrek: v(g.omtrek),
        snij: g.snij.map(v),
        ril: g.ril.map(v),
        gaten: g.gaten.map(v),
        lippen: g.lippen.map((l) => ({ ...l, vouw: v(l.vouw) as [Punt, Punt], vlak: v(l.vlak) })),
        ...(g.midden !== undefined ? { midden: g.midden } : {}),
        // SV9, blinde lezer F-1: een vorm uit SVG is niet met vier maten uit te zetten; de handleiding wijst naar de mal
        ...(u.bron === "svg" ? { svgNaam: u.naam ?? "" } : {}),
      };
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

/** HS15, V205: de echte hoogte van de gevouwen inzet: de zijde + d ÷ 2 (de parameter `hoogte` van IZ7 blijft). */
export function gevouwenHoogte(m: Pick<InzetMaten, "zijde" | "dikte">): number {
  return m.zijde + m.dikte / 2;
}
