// Plan 0.9.8, BK6, BK7, DS2, DS4, AN2: de tijdlijnen van de twee illustraties, als zuivere functies (TT7).
// Tijd t in seconden vanaf de start. staat(0) en staat(einde) zijn de ruststand. Bron: bound-anim.js.
import { BOEK_HOOG, boekPad, padPunt, type Pad } from "./pad";
import { klem, meng, mengCamera, stuk, zacht, type Camera } from "./tekenaar";

/** AN2: in zoveel seconden gaat een illustratie terug naar de ruststand. */
export const TERUG_S = 0.55;

// =====================================================================
// Het boek (BK6)
// =====================================================================

export interface BoekCameras {
  rust: Camera;
  /** dicht op de rug, het boek ligt met de rug naar de kijker */
  naai: Camera;
  /** van voren, het voorplat gaat open */
  toon: Camera;
}

export interface BoekStaat {
  cam: Camera;
  /** hoeveel van de weg van de draad genaaid is (mm draad) */
  tau: number;
  /** de dikte van de draad (0 = weg, 1 = vol) */
  w: number;
  /** de naald: 0 = niet te zien, 1 = te zien */
  naald: number;
  /** de naald gaat weg van het boek (0 … 1) */
  weg: number;
  /** de hoek van het voorplat in graden (0 = dicht) */
  open: number;
}

/** BK7: het naaien duurt ongeveer 4,5 s. */
export const NAAI_S = 4.6;
/** BK6 (5): zo ver gaat het voorplat open, in graden. */
export const OPEN_HOEK = 152;

// de stukken van de tijdlijn van het boek, in seconden
const NAAR_DE_RUG = 0.9; // (1) en (2): de camera gaat naar de rug, de draad verdwijnt
const NAALD_WEG = 0.55; // (4)
const OPEN_S = 1.15; // (5) open
const OPEN_RUST = 0.45; // even open
const DICHT_S = 1.15; // (5) dicht en (6) terug naar de ruststand

function boekTijden(snelheid: number) {
  const tA = NAAR_DE_RUG;
  const tB = tA + NAAI_S / snelheid;
  const tC = tB + NAALD_WEG;
  const tD = tC + OPEN_S;
  const tE = tD + OPEN_RUST;
  const tF = tE + DICHT_S;
  return { tA, tB, tC, tD, tE, tF };
}

/** BK7: de duur van de hele animatie van het boek (ongeveer 9 s). */
export const boekDuur = (snelheid = 1): number => boekTijden(snelheid).tF;

export const boekRust = (C: BoekCameras, pad: Pad = boekPad()): BoekStaat => ({ cam: C.rust, tau: pad.totaal, w: 1, naald: 0, weg: 0, open: 0 });

/** BK6 (3): de camera volgt de naald langs de rug (een rustig gemiddelde van de weg rond `tau`). */
function volg(c: Camera, pad: Pad, tau: number): Camera {
  let som = 0;
  let n = 0;
  for (let d = -70; d <= 70; d += 14) {
    som += padPunt(pad, tau + d).p[1];
    n++;
  }
  const y = Math.max(52, Math.min(BOEK_HOOG - 52, som / n));
  return { n: c.n, u: c.u, zoom: c.zoom, doel: [c.doel[0], y, c.doel[2]] };
}

export function boekStaat(t: number, C: BoekCameras, snelheid = 1, pad: Pad = boekPad()): BoekStaat {
  const { tA, tB, tC, tD, tE, tF } = boekTijden(snelheid);
  const st = boekRust(C, pad);
  if (t <= 0 || t >= tF) return st;
  if (t < tA) {
    // (1) naar de rug, (2) de draad verdwijnt; vlak voor het naaien verschijnt de naald
    st.cam = mengCamera(C.rust, volg(C.naai, pad, 0), zacht(t / tA));
    st.w = 1 - zacht(stuk(t, 0.1, 0.6));
    if (t > tA - 0.28) {
      st.tau = 0;
      st.w = 1;
      st.naald = stuk(t, tA - 0.28, tA);
    }
  } else if (t < tB) {
    // (3) de naald naait de hele reeks
    st.tau = (pad.totaal * (t - tA)) / (tB - tA);
    st.cam = volg(C.naai, pad, st.tau);
    st.naald = 1;
  } else if (t < tC) {
    // (4) de naald gaat weg
    st.cam = volg(C.naai, pad, pad.totaal);
    st.naald = 1;
    st.weg = stuk(t, tB, tC);
  } else if (t < tD) {
    // (5) het voorplat gaat open
    st.cam = mengCamera(volg(C.naai, pad, pad.totaal), C.toon, zacht(stuk(t, tC, tD - 0.15)));
    st.open = OPEN_HOEK * zacht(stuk(t, tC + 0.35, tD));
  } else if (t < tE) {
    st.cam = C.toon;
    st.open = OPEN_HOEK;
  } else {
    // (5) dicht en (6) terug naar de ruststand
    st.cam = mengCamera(C.toon, C.rust, zacht(stuk(t, tE + 0.15, tF)));
    st.open = OPEN_HOEK * (1 - zacht(stuk(t, tE, tE + 0.8)));
  }
  return st;
}

/** AN2: van de staat `van` terug naar de ruststand; `s` = seconden sinds het stoppen. Na TERUG_S: de ruststand. */
export function boekTerug(van: BoekStaat, C: BoekCameras, s: number, pad: Pad = boekPad()): BoekStaat {
  const rust = boekRust(C, pad);
  if (s >= TERUG_S) return rust;
  if (s <= 0) return van;
  const k = zacht(s / TERUG_S);
  // de draad van het moment van stoppen wordt eerst dun; daarna komt de hele draad terug
  const eerst = k < 0.45;
  return {
    cam: mengCamera(van.cam, rust.cam, k),
    tau: eerst ? van.tau : rust.tau,
    w: eerst ? van.w * (1 - k / 0.45) : (k - 0.45) / 0.55,
    naald: van.naald * (1 - klem(k * 3)),
    weg: van.weg,
    open: meng(van.open, rust.open, k),
  };
}

// =====================================================================
// De doos (DS2)
// =====================================================================

export interface DoosCameras {
  rust: Camera;
  /** de open stand: de kast ligt vlak, de bak staat erop */
  bouw: Camera;
}

/** DS2: de delen in de volgorde waarin zij komen. */
export const DOOSDELEN = ["bodemplaat", "rug", "deksel", "voorklep", "bakbodem", "achterwand", "linkerwand", "rechterwand", "voorwand"] as const;
export const DOOS_N = DOOSDELEN.length;

export interface DoosStaat {
  cam: Camera;
  /** per deel van DOOSDELEN: 0 = weg, 1 = op zijn plaats */
  k: number[];
  /** de hoeken van de drie scharnieren (rug, deksel, voorklep) in graden: 0 = vlak, 90 = dicht */
  a: [number, number, number];
}

const DICHT = 90;
// de stukken van de tijdlijn van de doos, in seconden
const VERDWIJN_S = 0.6; // de doos verdwijnt, de camera gaat naar de open stand
const WACHT_S = 0.15;
const DEEL_STAP = 0.4; // om de zoveel seconden begint een volgend deel
const DEEL_S = 0.5; // zo lang doet een deel erover
const NA_DELEN = 0.45;
const SLUIT_S = 1.95; // rug, deksel en voorklep sluiten; de camera keert terug

function doosTijden() {
  const tA = VERDWIJN_S;
  const tC = tA + WACHT_S + DOOS_N * DEEL_STAP + NA_DELEN;
  return { tA, tC, tEind: tC + SLUIT_S };
}

/** DS4: de duur van de hele animatie van de doos (ongeveer 6 s). */
export const doosDuur = (snelheid = 1): number => doosTijden().tEind / snelheid;

export const doosRust = (C: DoosCameras): DoosStaat => ({ cam: C.rust, k: DOOSDELEN.map(() => 1), a: [DICHT, DICHT, DICHT] });

export function doosStaat(tijd: number, C: DoosCameras, snelheid = 1): DoosStaat {
  const t = tijd * snelheid;
  const { tA, tC, tEind } = doosTijden();
  const st = doosRust(C);
  if (t <= 0 || t >= tEind) return st;
  if (t < tA) {
    st.cam = mengCamera(C.rust, C.bouw, zacht(t / tA));
    st.k = st.k.map(() => 1 - zacht(stuk(t, 0, tA * 0.75)));
    return st;
  }
  st.cam = mengCamera(C.bouw, C.rust, zacht(stuk(t, tC + 0.35, tEind)));
  const begin = tA + WACHT_S;
  st.k = st.k.map((_, i) => stuk(t, begin + i * DEEL_STAP, begin + i * DEEL_STAP + DEEL_S));
  st.a = [DICHT * zacht(stuk(t, tC, tC + 0.75)), DICHT * zacht(stuk(t, tC + 0.5, tC + 1.25)), DICHT * zacht(stuk(t, tC + 1.05, tC + 1.7))];
  return st;
}

/** AN2: van de staat `van` terug naar de ruststand; `s` = seconden sinds het stoppen. Na TERUG_S: de ruststand. */
export function doosTerug(van: DoosStaat, C: DoosCameras, s: number): DoosStaat {
  const rust = doosRust(C);
  if (s >= TERUG_S) return rust;
  if (s <= 0) return van;
  const k = zacht(s / TERUG_S);
  return {
    cam: mengCamera(van.cam, rust.cam, k),
    k: van.k.map((x) => meng(x, 1, klem(k * 2.2))),
    a: [meng(van.a[0], DICHT, k), meng(van.a[1], DICHT, k), meng(van.a[2], DICHT, k)],
  };
}
