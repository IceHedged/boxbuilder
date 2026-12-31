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
 * Vastgezette maten (vastMm) eerst; de rest verdeelt naar aandeel. `meer` (27.35, MO3): zoveel zijn de schotten samen
 * dikker dan ts (het handvatschot); dat gaat van de rest af.
 */
export function verdeel(totaal: number, delen: { aandeel: number; vastMm?: number }[], ts: number, meer = 0): number[] {
  const vast = delen.reduce((s, d) => s + (d.vastMm ?? 0), 0);
  const som = delen.filter((d) => d.vastMm === undefined).reduce((s, d) => s + d.aandeel, 0);
  const rest = totaal - (delen.length - 1) * ts - meer - vast;
  return delen.map((d) => d.vastMm ?? (som > 0 ? (rest * d.aandeel) / som : 0));
}

/** H12, V3: A = lengte van de doorlopende schotten, B = de andere richting. */
export function assen(richting: Vakindeling["richting"], netto: Rechthoek): { A: number; B: number } {
  return richting === "lengte" ? { A: netto.lengte, B: netto.breedte } : { A: netto.breedte, B: netto.lengte };
}

/** H12, V3: maten van alle rijen en vakken van een vakindeling binnen de netto maat. */
export function vakMaten(vi: Vakindeling, netto: Rechthoek, ts: number): VakMaten {
  const { A, B } = assen(vi.richting, netto);
  // 27.35, MO3: een dikker doorlopend schot (het handvatschot) neemt zijn extra dikte van de rijen; niet bij kruis, niet na de laatste rij
  const dikker = vi.rijen.map((rij, i) => (vi.methode === "doorlopend" && i < vi.rijen.length - 1 ? (rij.schotDikker ?? 0) : 0));
  const rijmaten = verdeel(B, vi.rijen, ts, dikker.reduce((s, d) => s + d, 0));
  return {
    richting: vi.richting,
    methode: vi.methode,
    A,
    B,
    ts,
    rijen: vi.rijen.map((rij, i) => ({ maat: rijmaten[i]!, vakken: verdeel(A, rij.vakken, ts), ...(dikker[i] ? { dikker: dikker[i]! } : {}) })),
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
    b += rij.maat + m.ts + (rij.dikker ?? 0);
  });
  return uit;
}

// ---------------------------------------------------------------- V4: controle

export interface Vakprobleem {
  rij: number;
  vak: number;
  reden: "te-klein" | "verhouding";
}

/** H12, V4: is er een vak met een zijde < vmin of een verhouding > 1 : vmax? Zelfde grenzen als `controleer`; stopt bij het eerste vak (O9-1). */
function heeftProbleem(m: VakMaten, regels: Vakregels): boolean {
  for (const rij of m.rijen) {
    for (const v of rij.vakken) {
      const klein = Math.min(v, rij.maat);
      const groot = Math.max(v, rij.maat);
      if (klein < regels.vmin - 1e-9 || groot / klein > regels.vmax + 1e-9) return true;
    }
  }
  return false;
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

/**
 * V5: sleutel van de vakken op hun plaats, gelijk na spiegelen in x en y.
 * Per vak "x,y,b,h" op 0,1; de vier spiegelingen (x, y, x en y); de kleinste van de vier gesorteerde lijsten.
 * O9-1: de tekst van elke maat wordt één keer gemaakt (was vier keer per vak); de sleutel is letter voor letter gelijk.
 */
function sleutelVan(rh: VakRechthoek[], netto: Rechthoek): string {
  const n = rh.length;
  const a: string[] = new Array<string>(n);
  const b: string[] = new Array<string>(n);
  const c: string[] = new Array<string>(n);
  const d: string[] = new Array<string>(n);
  for (let i = 0; i < n; i++) {
    const v = rh[i]!;
    const maat = `,${r1(v.b)},${r1(v.h)}`;
    const x0 = r1(v.x);
    const x1 = r1(netto.lengte - v.x - v.b);
    const y0 = `,${r1(v.y)}${maat}`;
    const y1 = `,${r1(netto.breedte - v.y - v.h)}${maat}`;
    a[i] = x0 + y0;
    b[i] = x1 + y0;
    c[i] = x0 + y1;
    d[i] = x1 + y1;
  }
  let kleinste = a.sort().join(";");
  for (const lijst of [b, c, d]) {
    const s = lijst.sort().join(";");
    if (s < kleinste) kleinste = s;
  }
  return kleinste;
}

/**
 * O9-1: een getal dat gelijk is voor twee indelingen met dezelfde sleutel (V5). Dezelfde maten op 0,1 als in
 * `sleutelVan`; per spiegeling de som over de vakken (de volgorde telt dus niet); de kleinste van de vier.
 * Twee indelingen met een verschillend getal hebben zeker een verschillende sleutel. Bij een gelijk getal beslist
 * de sleutel zelf (`varianten`). Zo is de tekst van de sleutel alleen nodig bij een mogelijke dubbele en in de uitkomst.
 */
function vingerafdruk(rh: VakRechthoek[], netto: Rechthoek): number {
  let a = 0;
  let b = 0;
  let c = 0;
  let d = 0;
  for (const v of rh) {
    const maat = Math.imul(Math.round(v.b * 10), 0x3d4d51cb) ^ Math.imul(Math.round(v.h * 10), 0x27d4eb2f);
    const x0 = Math.imul(Math.round(v.x * 10), 0x1e3779b1);
    const x1 = Math.imul(Math.round((netto.lengte - v.x - v.b) * 10), 0x1e3779b1);
    const y0 = Math.imul(Math.round(v.y * 10), 0x05ebca77) ^ maat;
    const y1 = Math.imul(Math.round((netto.breedte - v.y - v.h) * 10), 0x05ebca77) ^ maat;
    a += (x0 ^ y0) >>> 0;
    b += (x1 ^ y0) >>> 0;
    c += (x0 ^ y1) >>> 0;
    d += (x1 ^ y1) >>> 0;
  }
  return Math.min(a, b, c, d);
}

interface Kenmerken {
  score: number;
  vector: number[];
}

/** V6: regelmaat en kenmerken van een kandidaat. */
function kenmerken(m: VakMaten, rh: VakRechthoek[]): Kenmerken {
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

/** V6: afstand tussen twee vectoren van kenmerken (vijf getallen, zie `kenmerken`). */
const afstand = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!, a[3]! - b[3]!, a[4]! - b[4]!);

/** H12.2, V1–V8: hoogstens 8 varianten voor n vakken; leeg = geen indeling mogelijk (V8). */
export function varianten(n: number, netto: Rechthoek, ts: number, regels: Vakregels = STANDAARD_VAKREGELS, max = 8): Variant[] {
  if (n < 1 || n > 24) return [];
  // V5, O9-1: per vingerafdruk de geldige kandidaten; de sleutel (tekst) alleen als twee kandidaten hetzelfde getal hebben
  const gezien = new Map<number, number[]>();
  const geldig: (Omit<Variant, "sleutel"> & { sleutel?: string; rh: VakRechthoek[]; vector: number[] })[] = [];
  for (const vi of kandidaten(n)) {
    // V4 (O9-1: de maten één keer berekenen; stoppen bij het eerste vak dat niet voldoet)
    const m = vakMaten(vi, netto, ts);
    if (heeftProbleem(m, regels)) continue;
    // V5
    const rh = vakRechthoeken(m);
    const afdruk = vingerafdruk(rh, netto);
    const zelfde = gezien.get(afdruk);
    let sleutel: string | undefined;
    if (zelfde) {
      sleutel = sleutelVan(rh, netto);
      let dubbel = false;
      for (const j of zelfde) {
        const g = geldig[j]!;
        g.sleutel ??= sleutelVan(g.rh, netto);
        if (g.sleutel === sleutel) {
          dubbel = true;
          break;
        }
      }
      if (dubbel) continue;
      zelfde.push(geldig.length);
    } else gezien.set(afdruk, [geldig.length]);
    const k = kenmerken(m, rh);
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
      rh,
      vector: k.vector,
    });
  }
  if (geldig.length === 0) return [];
  // V6: eerst de meest regelmatige; daarna steeds de grootste afstand tot de gekozen varianten
  const volgorde = geldig.map((_, i) => i).sort((a, b) => geldig[a]!.score - geldig[b]!.score || a - b);
  // O9-1: de kleinste afstand tot de gekozen varianten wordt per kandidaat bijgehouden (was: bij elke keuze opnieuw
  // tot alle gekozen varianten). De uitkomst is gelijk: het minimum van dezelfde afstanden, in dezelfde volgorde.
  const eerste = volgorde[0]!;
  const gekozen = [eerste];
  const isGekozen = new Uint8Array(geldig.length);
  isGekozen[eerste] = 1;
  const dichtst = new Float64Array(geldig.length).fill(Infinity);
  let laatste = eerste;
  const aantal = Math.min(max, geldig.length);
  while (gekozen.length < aantal) {
    const vLaatste = geldig[laatste]!.vector;
    let beste = -1;
    let besteAfstand = -1;
    for (const i of volgorde) {
      if (isGekozen[i]) continue;
      const d = Math.min(dichtst[i]!, afstand(geldig[i]!.vector, vLaatste));
      dichtst[i] = d;
      if (d > besteAfstand + 1e-12) {
        beste = i;
        besteAfstand = d;
      }
    }
    gekozen.push(beste);
    isGekozen[beste] = 1;
    laatste = beste;
  }
  return gekozen.map((i) => {
    const g = geldig[i]!;
    return { vakindeling: g.vakindeling, maten: g.maten, label: g.label, sleutel: g.sleutel ?? sleutelVan(g.rh, netto), score: g.score };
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
