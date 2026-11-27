// H12: vakindeling van een segment. Maten (V3), generator (V1–V8), controle (V4), bewerkingen (H12.3),
// schotten slepen (H12.5) en methode kruis (H12.6). Zuivere functies, geen DOM; deterministisch (V7).
import type { Vakindeling } from "../ontwerp";
import type { Rechthoek } from "./karton";
import type { Schotindeling } from "./schotten";

export type VakMaten = Schotindeling & { ts: number };

/** Diepe kopie van gewone gegevens (werkt ook met objecten van de UI). */
const kloon = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/** C3: kleinste vakzijde en grootste verhouding (instellingen). */
export interface Vakregels {
  vmin: number;
  vmax: number;
}
export const STANDAARD_VAKREGELS: Vakregels = { vmin: 20, vmax: 4 };

/**
 * H12, V3: verdeelt een totaal over delen met tussenruimte ts.
 * Vastgezette maten (vastMm) eerst; de rest verdeelt naar aandeel.
 */
export function verdeel(totaal: number, delen: { aandeel: number; vastMm?: number }[], ts: number): number[] {
  const vast = delen.reduce((s, d) => s + (d.vastMm ?? 0), 0);
  const som = delen.filter((d) => d.vastMm === undefined).reduce((s, d) => s + d.aandeel, 0);
  const rest = totaal - (delen.length - 1) * ts - vast;
  return delen.map((d) => d.vastMm ?? (som > 0 ? (rest * d.aandeel) / som : 0));
}

/** H12, V3: A = lengte van de doorlopende schotten, B = de andere richting. */
export function assen(richting: Vakindeling["richting"], netto: Rechthoek): { A: number; B: number } {
  return richting === "lengte" ? { A: netto.lengte, B: netto.breedte } : { A: netto.breedte, B: netto.lengte };
}

/** H12, V3: maten van alle rijen en vakken van een vakindeling binnen de netto maat. */
export function vakMaten(vi: Vakindeling, netto: Rechthoek, ts: number): VakMaten {
  const { A, B } = assen(vi.richting, netto);
  const rijmaten = verdeel(B, vi.rijen, ts);
  return {
    richting: vi.richting,
    methode: vi.methode,
    A,
    B,
    ts,
    rijen: vi.rijen.map((rij, i) => ({ maat: rijmaten[i]!, vakken: verdeel(A, rij.vakken, ts) })),
  };
}

/** Een gelijke vakindeling: per rij een aantal vakken. */
export function gelijkeIndeling(richting: Vakindeling["richting"], vakkenPerRij: number[]): Vakindeling {
  return {
    richting,
    methode: "doorlopend",
    rijen: vakkenPerRij.map((k) => ({ aandeel: 1, vakken: Array.from({ length: k }, () => ({ aandeel: 1 })) })),
  };
}

/** Een vak als rechthoek in het segment: x langs de lengte, y langs de breedte (vanaf de hoek). */
export interface VakRechthoek {
  rij: number;
  vak: number;
  x: number;
  y: number;
  b: number;
  h: number;
}

/** Plaats van elk vak in het segment (voor diagram, 3D en V5). */
export function vakRechthoeken(m: VakMaten): VakRechthoek[] {
  const uit: VakRechthoek[] = [];
  let b = 0;
  m.rijen.forEach((rij, ri) => {
    let a = 0;
    rij.vakken.forEach((v, vi) => {
      uit.push(
        m.richting === "lengte"
          ? { rij: ri, vak: vi, x: a, y: b, b: v, h: rij.maat }
          : { rij: ri, vak: vi, x: b, y: a, b: rij.maat, h: v },
      );
      a += v + m.ts;
    });
    b += rij.maat + m.ts;
  });
  return uit;
}

// ---------------------------------------------------------------- V4: controle

export interface Vakprobleem {
  rij: number;
  vak: number;
  reden: "te-klein" | "verhouding";
}

/** H12, V4: elke vakzijde ≥ vmin; verhouding van elk vak ≤ 1 : vmax. */
export function controleer(vi: Vakindeling, netto: Rechthoek, ts: number, regels: Vakregels): Vakprobleem[] {
  const m = vakMaten(vi, netto, ts);
  const uit: Vakprobleem[] = [];
  m.rijen.forEach((rij, ri) =>
    rij.vakken.forEach((v, vi) => {
      const klein = Math.min(v, rij.maat);
      const groot = Math.max(v, rij.maat);
      if (klein < regels.vmin - 1e-9) uit.push({ rij: ri, vak: vi, reden: "te-klein" });
      else if (groot / klein > regels.vmax + 1e-9) uit.push({ rij: ri, vak: vi, reden: "verhouding" });
    }),
  );
  return uit;
}

// ---------------------------------------------------------------- V1–V8: generator

export interface Variant {
  vakindeling: Vakindeling;
  maten: VakMaten;
  /** Onderschrift: "rijen 3 + 3" (richting lengte) of "kolommen 2 + 1" (richting breedte). */
  label: { soort: "rijen" | "kolommen"; aantallen: number[]; dubbel: boolean };
  /** V5: vakken op dezelfde plaats (na spiegelen) geven dezelfde sleutel. */
  sleutel: string;
  /** V6: kleiner = regelmatiger. */
  score: number;
}

/** Verdelingen van n over r rijen, hoogstens max per rij, niet-stijgend (V2). */
function verdelingen(n: number, r: number, max: number): number[][] {
  const uit: number[][] = [];
  const stap = (rest: number, over: number, boven: number, pad: number[]) => {
    if (over === 0) {
      if (rest === 0) uit.push(pad);
      return;
    }
    for (let k = Math.min(boven, rest - (over - 1)); k >= 1; k--) {
      if (k * over < rest) break;
      stap(rest - k, over - 1, k, [...pad, k]);
    }
  };
  stap(n, r, max, []);
  return uit;
}

const GULDEN = 1.618;

/** V2: alle kandidaten in een vaste volgorde. */
function kandidaten(n: number): Vakindeling[] {
  const uit: Vakindeling[] = [];
  for (const richting of ["lengte", "breedte"] as const) {
    for (let r = 1; r <= Math.min(5, n); r++) {
      for (const aantallen of verdelingen(n, r, 8)) {
        const rijmaten: number[][] = [aantallen.map(() => 1), aantallen.slice()];
        if (r === 2) rijmaten.push([GULDEN, 1]);
        const langste = aantallen.indexOf(Math.max(...aantallen));
        const vakvormen: ((k: number, ri: number) => number[])[] = [(k) => Array.from({ length: k }, () => 1)];
        if (aantallen[langste]! >= 3) {
          vakvormen.push((k, ri) => Array.from({ length: k }, (_, i) => (ri === langste && i === 0 ? 2 : 1)));
        }
        for (const rm of rijmaten) {
          for (const vorm of vakvormen) {
            uit.push({
              richting,
              methode: "doorlopend",
              rijen: aantallen.map((k, ri) => ({ aandeel: rm[ri]!, vakken: vorm(k, ri).map((aandeel) => ({ aandeel })) })),
            });
          }
        }
      }
    }
  }
  return uit;
}

const r1 = (v: number) => Math.round(v * 10) / 10;

/** V5: sleutel van de vakken op hun plaats, gelijk na spiegelen in x en y. */
function sleutelVan(m: VakMaten, netto: Rechthoek): string {
  const rh = vakRechthoeken(m);
  const vormen = [
    (v: VakRechthoek) => [v.x, v.y],
    (v: VakRechthoek) => [netto.lengte - v.x - v.b, v.y],
    (v: VakRechthoek) => [v.x, netto.breedte - v.y - v.h],
    (v: VakRechthoek) => [netto.lengte - v.x - v.b, netto.breedte - v.y - v.h],
  ];
  return vormen
    .map((f) =>
      rh
        .map((v) => {
          const [x, y] = f(v);
          return `${r1(x!)},${r1(y!)},${r1(v.b)},${r1(v.h)}`;
        })
        .sort()
        .join(";"),
    )
    .sort()[0]!;
}

interface Kenmerken {
  score: number;
  vector: number[];
}

/** V6: regelmaat en kenmerken van een kandidaat. */
function kenmerken(m: VakMaten): Kenmerken {
  const rh = vakRechthoeken(m);
  const opp = rh.map((v) => v.b * v.h);
  const spreiding = Math.log(Math.max(...opp) / Math.min(...opp));
  const verhouding = rh.reduce((s, v) => s + Math.abs(Math.log(v.b / v.h)), 0) / rh.length;
  const maten = new Set(rh.map((v) => `${Math.round(v.b * 2)}x${Math.round(v.h * 2)}`)).size;
  return {
    // V6: kleinste som van gemiddelde |ln verhouding| en ln(Amax / Amin)
    score: verhouding + spreiding,
    // V6: aantal rijen, spreiding van oppervlak, gemiddelde verhouding, aantal vakmaten, richting
    vector: [m.rijen.length, 2 * spreiding, 2 * verhouding, maten / 2, m.richting === "lengte" ? 0 : 0.5],
  };
}

const afstand = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]!));

/** H12.2, V1–V8: hoogstens 8 varianten voor n vakken; leeg = geen indeling mogelijk (V8). */
export function varianten(n: number, netto: Rechthoek, ts: number, regels: Vakregels = STANDAARD_VAKREGELS, max = 8): Variant[] {
  if (n < 1 || n > 24) return [];
  const gezien = new Set<string>();
  const geldig: (Variant & { vector: number[] })[] = [];
  for (const vi of kandidaten(n)) {
    // V4
    if (controleer(vi, netto, ts, regels).length > 0) continue;
    const m = vakMaten(vi, netto, ts);
    // V5
    const sleutel = sleutelVan(m, netto);
    if (gezien.has(sleutel)) continue;
    gezien.add(sleutel);
    const k = kenmerken(m);
    geldig.push({
      vakindeling: vi,
      maten: m,
      label: {
        soort: vi.richting === "lengte" ? "rijen" : "kolommen",
        aantallen: vi.rijen.map((r) => r.vakken.length),
        dubbel: vi.rijen.some((r) => r.vakken.some((v) => v.aandeel === 2)),
      },
      sleutel,
      score: k.score,
      vector: k.vector,
    });
  }
  if (geldig.length === 0) return [];
  // V6: eerst de meest regelmatige; daarna steeds de grootste afstand tot de gekozen varianten
  const volgorde = geldig.map((_, i) => i).sort((a, b) => geldig[a]!.score - geldig[b]!.score || a - b);
  const gekozen = [volgorde[0]!];
  while (gekozen.length < Math.min(max, geldig.length)) {
    let beste = -1;
    let besteAfstand = -1;
    for (const i of volgorde) {
      if (gekozen.includes(i)) continue;
      const d = Math.min(...gekozen.map((j) => afstand(geldig[i]!.vector, geldig[j]!.vector)));
      if (d > besteAfstand + 1e-12) {
        beste = i;
        besteAfstand = d;
      }
    }
    gekozen.push(beste);
  }
  return gekozen.map((i) => {
    const { vector: _, ...variant } = geldig[i]!;
    return variant;
  });
}

// ---------------------------------------------------------------- H12.3: bewerkingen

export type Bewerking =
  | { soort: "vak-erbij"; rij: number }
  | { soort: "vak-weg"; rij: number }
  | { soort: "rij-erbij" }
  | { soort: "rij-weg"; rij: number }
  | { soort: "draai" }
  | { soort: "gelijk" }
  | { soort: "zet-vak"; rij: number; vak: number; mm: number }
  | { soort: "zet-rij"; rij: number; mm: number }
  | { soort: "ontgrendel"; rij: number; vak?: number }
  | { soort: "methode"; methode: Vakindeling["methode"] };

/** H12.3, punt 5 en 6: een bewerking geeft een nieuwe vakindeling (het origineel blijft gelijk). */
export function bewerk(vi: Vakindeling, op: Bewerking): Vakindeling {
  const n: Vakindeling = kloon(vi);
  switch (op.soort) {
    case "vak-erbij":
      n.rijen[op.rij]?.vakken.push({ aandeel: 1 });
      break;
    case "vak-weg": {
      const rij = n.rijen[op.rij];
      if (rij && rij.vakken.length > 1) rij.vakken.pop();
      break;
    }
    case "rij-erbij": {
      const laatste = n.rijen[n.rijen.length - 1];
      n.rijen.push({ aandeel: 1, vakken: (laatste?.vakken ?? [{ aandeel: 1 }]).map(() => ({ aandeel: 1 })) });
      break;
    }
    case "rij-weg":
      if (n.rijen.length > 1) n.rijen.splice(op.rij, 1);
      break;
    case "draai":
      n.richting = n.richting === "lengte" ? "breedte" : "lengte";
      break;
    case "gelijk":
      for (const rij of n.rijen) {
        rij.aandeel = 1;
        delete rij.vastMm;
        for (const v of rij.vakken) {
          v.aandeel = 1;
          delete v.vastMm;
        }
      }
      break;
    case "zet-vak": {
      const v = n.rijen[op.rij]?.vakken[op.vak];
      if (v) v.vastMm = op.mm;
      break;
    }
    case "zet-rij": {
      const rij = n.rijen[op.rij];
      if (rij) rij.vastMm = op.mm;
      break;
    }
    case "ontgrendel": {
      const rij = n.rijen[op.rij];
      if (!rij) break;
      if (op.vak === undefined) delete rij.vastMm;
      else if (rij.vakken[op.vak]) delete rij.vakken[op.vak]!.vastMm;
      break;
    }
    case "methode":
      n.methode = op.methode;
      break;
  }
  return n;
}

// ---------------------------------------------------------------- H12.5: schotten slepen

/** Een schot: tussen vak `na` en `na + 1` van een rij, of tussen rij `na` en `na + 1`. */
export type Schotgreep = { soort: "vak"; rij: number; na: number } | { soort: "rij"; na: number };

export interface Sleepresultaat {
  vakindeling: Vakindeling;
  /** Werkelijke verschuiving na sprong (SL3) en grens (SL5). */
  verschuiving: number;
  begrensd: boolean;
}

/** SL5: toegestane maat van een zijde x naast een vaste andere zijde. */
function grenzen(andere: number[], regels: Vakregels): { lo: number; hi: number } {
  const lo = Math.max(regels.vmin, ...andere.map((a) => a / regels.vmax));
  const hi = Math.min(...andere.map((a) => a * regels.vmax));
  return { lo, hi };
}

/**
 * H12.5: schot verplaatsen. SL2: alleen de twee buren veranderen. SL3: sprong 0,5 (fijn: 0,1).
 * SL5: het schot stopt waar een vak vmin of 1 : vmax bereikt. SL6: beide buren worden vastgezet.
 */
export function verschuifSchot(
  vi: Vakindeling,
  netto: Rechthoek,
  ts: number,
  regels: Vakregels,
  greep: Schotgreep,
  delta: number,
  fijn = false,
): Sleepresultaat {
  const stap = fijn ? 0.1 : 0.5;
  const m = vakMaten(vi, netto, ts);
  let s1: number;
  let s2: number;
  let g1: { lo: number; hi: number };
  let g2: { lo: number; hi: number };
  if (greep.soort === "vak") {
    const rij = m.rijen[greep.rij]!;
    s1 = rij.vakken[greep.na]!;
    s2 = rij.vakken[greep.na + 1]!;
    g1 = g2 = grenzen([rij.maat], regels);
  } else {
    const a = m.rijen[greep.na]!;
    const b = m.rijen[greep.na + 1]!;
    s1 = a.maat;
    s2 = b.maat;
    g1 = grenzen(a.vakken, regels);
    g2 = grenzen(b.vakken, regels);
  }
  const dMax = Math.min(g1.hi - s1, s2 - g2.lo);
  const dMin = Math.max(g1.lo - s1, s2 - g2.hi);
  let d = Math.round(delta / stap) * stap;
  let begrensd = false;
  if (d > dMax) {
    d = Math.floor(dMax / stap + 1e-9) * stap;
    begrensd = true;
  } else if (d < dMin) {
    d = Math.ceil(dMin / stap - 1e-9) * stap;
    begrensd = true;
  }
  d = Math.round(d * 10) / 10 || 0;
  const n: Vakindeling = kloon(vi);
  if (greep.soort === "vak") {
    const vakken = n.rijen[greep.rij]!.vakken;
    vakken[greep.na]!.vastMm = s1 + d;
    vakken[greep.na + 1]!.vastMm = s2 - d;
  } else {
    n.rijen[greep.na]!.vastMm = s1 + d;
    n.rijen[greep.na + 1]!.vastMm = s2 - d;
  }
  return { vakindeling: n, verschuiving: d, begrensd };
}

/** SL7: dubbelklik op een schot: de twee buren weer gelijk en afgeleid. */
export function herstelSchot(vi: Vakindeling, greep: Schotgreep): Vakindeling {
  const n: Vakindeling = kloon(vi);
  const [a, b] =
    greep.soort === "vak"
      ? [n.rijen[greep.rij]!.vakken[greep.na]!, n.rijen[greep.rij]!.vakken[greep.na + 1]!]
      : [n.rijen[greep.na]!, n.rijen[greep.na + 1]!];
  const aandeel = (a.aandeel + b.aandeel) / 2;
  for (const x of [a, b]) {
    delete x.vastMm;
    x.aandeel = aandeel;
  }
  return n;
}

// ---------------------------------------------------------------- H12.6: kruis

/** H12.6: alleen bij een regelmatig raster: alle rijen evenveel vakken, vakgrenzen in elkaars verlengde. */
export function kanKruis(vi: Vakindeling, netto: Rechthoek, ts: number): boolean {
  const m = vakMaten(vi, netto, ts);
  const eerste = m.rijen[0]?.vakken ?? [];
  return m.rijen.every((r) => r.vakken.length === eerste.length && r.vakken.every((v, i) => Math.abs(v - eerste[i]!) < 1e-6));
}

/**
 * H12.5: schot slepen zoals in het diagram en in 3D. SL8: bij methode "kruis" schuift een
 * doorlopend kort schot in alle rijen tegelijk (de inkepingen schuiven mee).
 */
export function sleepSchot(
  vi: Vakindeling,
  netto: Rechthoek,
  ts: number,
  regels: Vakregels,
  greep: Schotgreep,
  delta: number,
  fijn = false,
): Sleepresultaat {
  if (vi.methode !== "kruis" || greep.soort !== "vak") return verschuifSchot(vi, netto, ts, regels, greep, delta, fijn);
  // eerst de kleinste toegestane verschuiving over alle rijen bepalen, dan die in elke rij toepassen
  let d = delta;
  let begrensd = false;
  for (let rij = 0; rij < vi.rijen.length; rij++) {
    const r = verschuifSchot(vi, netto, ts, regels, { soort: "vak", rij, na: greep.na }, d, fijn);
    if (Math.abs(r.verschuiving) < Math.abs(d)) d = r.verschuiving;
    begrensd ||= r.begrensd;
  }
  let n = vi;
  for (let rij = 0; rij < vi.rijen.length; rij++) {
    n = verschuifSchot(n, netto, ts, regels, { soort: "vak", rij, na: greep.na }, d, fijn).vakindeling;
  }
  return { vakindeling: n, verschuiving: d, begrensd };
}
