// H29, MU35–MU38 (bouwplan 0.8.7, stap F): het bewerkmodel van de uitsnede-editor, zonder DOM. De editor toont het
// plateau van boven en roept alleen deze functies aan: een nieuwe vorm in het midden, slepen, een greep op de rand, de
// getallen, de veelhoek (punten zetten, slepen, invoegen, weghalen), het voorwerp (IZ5), de controles van IZ8 per
// uitsnede en ongedaan maken / opnieuw. Alle maten in mm, in de coördinaten van het plateau (V148: vanaf de rillijnen
// linksvoor, x naar rechts, y naar achter). Het bewaren gaat door `pasToe` ({ soort: "uitsnedes" }, MK4).
import { geefVrij, inzetKaders, UITSNEDE, uitsnedeVanVoorwerp, type InzetCel, type InzetKadercode, type InzetOpties, type InzetVel, type Punt, type Uitsnede, type UitsnedeVorm, type Voorwerp } from "../bouwstenen/inzet";
import type { Ontwerp } from "../ontwerp";
import type { PapierRegel } from "../papierbibliotheek";
import { STANDAARD_VOUWKARTON } from "../vouwkarton";
import type { SvgVeelhoek } from "../svgpad";

/** Het vlak van het plateau tussen de rillijnen (V148). */
export interface Vlak {
  lengte: number;
  breedte: number;
}

/** MU36: de kleinste maat van een uitsnede (een greep maakt haar niet kleiner). */
export const MIN_MAAT = 2;

const r2 = (x: number) => Math.round(x * 100) / 100;

/**
 * MU36: klik op een vorm: de uitsnede komt in het midden van het plateau, open, niet groter dan de helft van het
 * plateau. De afgeronde rechthoek krijgt de standaard straal (V146). De veelhoek ontstaat uit punten (MU37, `veelhoekUit`).
 */
export function nieuweUitsnede(vorm: Exclude<UitsnedeVorm, "veelhoek">, vlak: Vlak): Uitsnede {
  const x = r2(vlak.lengte / 2);
  const y = r2(vlak.breedte / 2);
  const halfL = Math.floor(vlak.lengte / 2);
  const halfB = Math.floor(vlak.breedte / 2);
  if (vorm === "cirkel") {
    const d = Math.min(30, halfL, halfB);
    return { vorm, x, y, l: d, b: d, soort: "open" };
  }
  const l = Math.min(vorm === "ovaal" ? 40 : 60, halfL);
  const b = Math.min(vorm === "ovaal" ? 25 : 30, halfB);
  return { vorm, x, y, l, b, soort: "open", ...(vorm === "afgerond" ? { straal: UITSNEDE.straal } : {}) };
}

/** MU36: slepen verplaatst de uitsnede. */
export function verplaats(u: Uitsnede, dx: number, dy: number): Uitsnede {
  return { ...u, x: r2(u.x + dx), y: r2(u.y + dy) };
}

/** MU36: een greep op de rand: links, rechts (lengte) of voor, achter (breedte); in de assen van de uitsnede. */
export type Greep = "links" | "rechts" | "voor" | "achter";

/**
 * MU36: een greep op de rand verandert de maat; de rand ertegenover blijft staan (het midden schuift de halve maat).
 * `d` = de verschuiving van de greep naar buiten (rechts, achter: +x, +y; links, voor: −x, −y), in de assen van de
 * uitsnede. Een uitsnede met een voorwerp en speling wordt eerst vrijgegeven (IZ5: de maat is van de gebruiker).
 */
export function sleepGreep(u: Uitsnede, greep: Greep, d: number): Uitsnede {
  const v = u.speling !== undefined ? geefVrij(u) : u;
  const langs = greep === "links" || greep === "rechts";
  const oud = langs ? v.l : v.b;
  const nieuw = Math.max(MIN_MAAT, r2(oud + d));
  const echt = nieuw - oud;
  const teken = greep === "rechts" || greep === "achter" ? 1 : -1;
  const a = ((v.draai ?? 0) * Math.PI) / 180;
  // het midden schuift de halve verandering naar de kant van de greep, gedraaid met de uitsnede
  const [ex, ey] = langs ? [Math.cos(a), Math.sin(a)] : [-Math.sin(a), Math.cos(a)];
  const s = (teken * echt) / 2;
  const punten = v.vorm === "veelhoek" && v.punten ? v.punten.map(([px, py]) => (langs ? [r2((px * nieuw) / oud), py] : [px, r2((py * nieuw) / oud)]) as [number, number]) : undefined;
  return { ...v, ...(langs ? { l: nieuw } : { b: nieuw }), x: r2(v.x + ex * s), y: r2(v.y + ey * s), ...(punten ? { punten } : {}) };
}

/** MU36: de getallen in het paneel rechts. */
export type Veld = "x" | "y" | "l" | "b" | "straal" | "draai" | "speling";

/**
 * MU36: één getal typen. Lengte of breedte van een uitsnede met voorwerp en speling geeft haar vrij (IZ5); de speling
 * van een uitsnede met voorwerp volgt het voorwerp (voorwerp + 2 × speling).
 */
export function zetMaat(u: Uitsnede, veld: Veld, w: number): Uitsnede {
  switch (veld) {
    case "x":
    case "y":
    case "straal":
    case "draai":
      return { ...u, [veld]: w };
    case "speling":
      if (!u.voorwerp) return u;
      return { ...u, speling: w, l: r2(u.voorwerp.l + 2 * w), b: r2(u.voorwerp.b + 2 * w) };
    case "l":
    case "b": {
      // het midden blijft staan (een getal typen is geen greep); een cirkel blijft rond; een veelhoek schaalt mee
      const v = u.speling !== undefined ? geefVrij(u) : u;
      const w2 = Math.max(MIN_MAAT, w);
      if (v.vorm === "cirkel") return { ...v, l: w2, b: w2 };
      const oud = veld === "l" ? v.l : v.b;
      const punten = v.vorm === "veelhoek" && v.punten ? v.punten.map(([px, py]) => (veld === "l" ? [r2((px * w2) / oud), py] : [px, r2((py * w2) / oud)]) as [number, number]) : undefined;
      return { ...v, [veld]: w2, ...(punten ? { punten } : {}) };
    }
  }
}

/** MU38, IZ5: een voorwerp kiezen: de uitsnede krijgt de vorm en de maat van het voorwerp + 2 × de speling, op haar plaats. */
export function metVoorwerp(u: Uitsnede, v: Voorwerp, speling: number = UITSNEDE.spelingVoorwerp): Uitsnede {
  const n = uitsnedeVanVoorwerp(v, { x: u.x, y: u.y }, v.vorm === "veelhoek" ? "open" : u.soort, speling);
  return { ...n, ...(u.vinger && v.vorm !== "veelhoek" ? { vinger: true } : {}), ...(u.draai ? { draai: u.draai } : {}) };
}

/** MU37: de omvattende rechthoek van punten. */
function omvat(p: Punt[]): { x: number; y: number; l: number; b: number } {
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { x: r2((x0 + x1) / 2), y: r2((y0 + y1) / 2), l: r2(x1 - x0), b: r2(y1 - y0) };
}

/**
 * MU37: een veelhoek uit punten in het plateau (de klikken van de gebruiker; de laatste klik op het eerste punt sluit
 * haar). Het midden is het midden van de omvattende rechthoek; de punten worden bewaard ten opzichte van het midden
 * (BL5). K10: een veelhoek is open.
 */
export function veelhoekUit(punten: Punt[], straal?: number): Uitsnede {
  const o = omvat(punten);
  return { vorm: "veelhoek", ...o, soort: "open", punten: punten.map(([x, y]) => [r2(x - o.x), r2(y - o.y)] as Punt), ...(straal ? { straal } : {}) };
}

/**
 * SV6, SV8 (hotfix 0.9.1): "Plaatsen": de ingelezen vorm (`svgVeelhoek`, al op de maat) komt in het midden van het
 * plateau als een gewone veelhoek, open (K10), met haar naam en `bron: "svg"`. De punten ten opzichte van het midden in
 * mm, op 0,01 (zoals `veelhoekUit`).
 */
export function svgUitsnede(v: Pick<SvgVeelhoek, "punten">, vlak: Vlak, naam: string): Uitsnede {
  const n = veelhoekUit(v.punten.map(([x, y]) => [x + vlak.lengte / 2, y + vlak.breedte / 2] as Punt));
  const schoon = naam.trim().slice(0, 80);
  return { ...n, ...(schoon ? { naam: schoon } : {}), bron: "svg" };
}

/** MU37: de punten van een veelhoek in het plateau (draai meegerekend). */
export function puntenInPlateau(u: Uitsnede): Punt[] {
  const a = ((u.draai ?? 0) * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return (u.punten ?? []).map(([x, y]) => [r2(u.x + x * c - y * s), r2(u.y + x * s + y * c)] as Punt);
}

/** Opnieuw opbouwen uit punten in het plateau; de draai valt weg (de punten zijn al gedraaid). */
const opnieuwUit = (u: Uitsnede, p: Punt[]): Uitsnede => {
  const { draai: _d, ...rest } = u;
  const n = veelhoekUit(p, u.straal);
  return { ...rest, ...n };
};

/** MU37: een punt slepen. */
export function verplaatsPunt(u: Uitsnede, i: number, p: Punt): Uitsnede {
  const q = puntenInPlateau(u);
  q[i] = p;
  return opnieuwUit(u, q);
}

/** MU37: dubbelklik op een lijn voegt een punt toe, na punt i. */
export function voegPuntIn(u: Uitsnede, i: number, p: Punt): Uitsnede {
  const q = puntenInPlateau(u);
  q.splice(i + 1, 0, p);
  return opnieuwUit(u, q);
}

/** MU37: Delete haalt een punt weg; een veelhoek houdt ten minste 3 punten. */
export function verwijderPunt(u: Uitsnede, i: number): Uitsnede {
  const q = puntenInPlateau(u);
  if (q.length <= 3) return u;
  q.splice(i, 1);
  return opnieuwUit(u, q);
}

/** MU36: de controles van IZ8 die bij een uitsnede horen (de editor kleurt haar en toont de melding met de remedie). */
const VAN_EEN: readonly InzetKadercode[] = ["inzetRand", "inzetStraal", "inzetVel", "inzetLooprichting", "inzetSmal"];
const VAN_TWEE: readonly InzetKadercode[] = ["inzetOverlap", "inzetAfstand"];

/**
 * MU36, IZ8: de kaders van de inzet (`inzetKaders`, de bron) en per uitsnede de codes die bij haar horen: de rand, de
 * straal en het vel van haarzelf, de overlap en de afstand met een andere uitsnede.
 */
export function foutenPerUitsnede(cel: InzetCel, opties: InzetOpties, uitsnedes: Uitsnede[], vel?: InzetVel): { alle: { code: InzetKadercode; waarden: Record<string, number> }[]; per: InzetKadercode[][] } {
  const alle = inzetKaders(cel, opties, uitsnedes, vel);
  const per = uitsnedes.map((u) => [...new Set(inzetKaders(cel, opties, [u], vel).map((f) => f.code).filter((c) => VAN_EEN.includes(c)))]);
  uitsnedes.forEach((a, i) =>
    uitsnedes.forEach((b, j) => {
      if (j <= i) return;
      for (const f of inzetKaders(cel, opties, [a, b], vel)) {
        if (!VAN_TWEE.includes(f.code)) continue;
        if (!per[i]!.includes(f.code)) per[i]!.push(f.code);
        if (!per[j]!.includes(f.code)) per[j]!.push(f.code);
      }
    }),
  );
  return { alle, per };
}

/** MU36: Ctrl + Z en Ctrl + Y. De editor bewaart pas bij Sluiten (één stap in de geschiedenis van het ontwerp). */
export interface Bewerking {
  nu: Uitsnede[];
  terug: Uitsnede[][];
  vooruit: Uitsnede[][];
}

export const begin = (nu: Uitsnede[]): Bewerking => ({ nu, terug: [], vooruit: [] });

/** Een handeling: het oude komt in `terug`; de toekomst vervalt. */
export function doe(b: Bewerking, nu: Uitsnede[]): Bewerking {
  return { nu, terug: [...b.terug, b.nu], vooruit: [] };
}

export function ongedaan(b: Bewerking): Bewerking {
  if (!b.terug.length) return b;
  return { nu: b.terug[b.terug.length - 1]!, terug: b.terug.slice(0, -1), vooruit: [b.nu, ...b.vooruit] };
}

export function opnieuw(b: Bewerking): Bewerking {
  if (!b.vooruit.length) return b;
  return { nu: b.vooruit[0]!, terug: [...b.terug, b.nu], vooruit: b.vooruit.slice(1) };
}

/**
 * MU35, MU39, MD21: de keuzes voor het vouwkarton van een inzet: de standaard, het vouwkarton in het ontwerp en dat in
 * de papierbibliotheek (soort vouwkarton), elk één keer (op naam).
 */
export function vouwkartonKeuzes(o: Ontwerp, regels: readonly PapierRegel[]): { naam: string; regel?: PapierRegel }[] {
  const uit: { naam: string; regel?: PapierRegel }[] = [{ naam: STANDAARD_VOUWKARTON.naam }];
  for (const p of o.papiersoorten ?? []) if (p.soort === "vouwkarton" && !uit.some((k) => k.naam === p.naam)) uit.push({ naam: p.naam });
  for (const r of regels) if (r.soort === "vouwkarton" && !uit.some((k) => k.naam === r.naam)) uit.push({ naam: r.naam, regel: r });
  return uit;
}
