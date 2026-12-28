// H25.2, BT1–BT3 (plan 0.8): de kleuren van een beeld. Kleur = materiaal (N38); de actiekleur en de lijmkleur zijn
// voor de hele PDF één keer gekozen, met genoeg afstand (CIEDE2000) tot elk papier. Zuiver, geen DOM.

/** BT1, BT2: de vaste kleuren. */
export const KLEUR = {
  karton: "#cfccc4",
  actie: "#e8590c",
  actieReserve: "#1971c2",
  lijm: "#2b8a3e",
  lijmReserve: "#7048e8",
  lijn: "#333333",
  geestLijn: "#8a8a8a",
  /** O-096-79 (V903): de streepjes van de stand na het kantelen. */
  kantel: "#6f6f6f",
  /** KH5a: het snijvlak van een doorsnede. */
  snede: "#5f5b54",
  tafel: "#f4f2ee",
  maat: "#000000",
  fout: "#c92a2a",
  goed: "#2b8a3e",
  /** HS21 (bouwplan 0.8.8, blinde lezer J-8): folie, lichtblauw en half doorzichtig (de legenda: "Folie: doorzichtig"). */
  folie: "#cfe6ee",
  /** H27.27, SPI1, W17 (0.9.4): de acrylspiegel: licht blauwgrijs, niet doorzichtig, met witte glansstrepen. */
  acryl: "#dfe8ef",
} as const;

function hex(c: string): [number, number, number] {
  let h = c.replace("#", "");
  if (h.length === 3) h = h.split("").map((x) => x + x).join("");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

/** sRGB (hex) → CIELAB (D65). */
export function lab(c: string): [number, number, number] {
  const lin = hex(c).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const [r, g, b] = lin;
  const x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  const z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883;
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

/** CIEDE2000 (Sharma, Wu, Dalal 2005). */
export function deltaE(c1: string, c2: string): number {
  const [L1, a1, b1] = lab(c1);
  const [L2, a2, b2] = lab(c2);
  const rad = Math.PI / 180;
  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  const Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const a1p = (1 + G) * a1;
  const a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1);
  const C2p = Math.hypot(a2p, b2);
  const h = (b: number, a: number) => {
    if (b === 0 && a === 0) return 0;
    const x = Math.atan2(b, a) / rad;
    return x < 0 ? x + 360 : x;
  };
  const h1p = h(b1, a1p);
  const h2p = h(b2, a2p);
  const dLp = L2 - L1;
  const dCp = C2p - C1p;
  let dhp = 0;
  if (C1p * C2p !== 0) {
    dhp = h2p - h1p;
    if (dhp > 180) dhp -= 360;
    else if (dhp < -180) dhp += 360;
  }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * rad);
  const Lm = (L1 + L2) / 2;
  const Cmp = (C1p + C2p) / 2;
  let hm = h1p + h2p;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) <= 180) hm = (h1p + h2p) / 2;
    else hm = h1p + h2p < 360 ? (h1p + h2p + 360) / 2 : (h1p + h2p - 360) / 2;
  }
  const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
  const dTheta = 30 * Math.exp(-(((hm - 275) / 25) ** 2));
  const Rc = 2 * Math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7));
  const Sl = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2);
  const Sc = 1 + 0.045 * Cmp;
  const Sh = 1 + 0.015 * Cmp * T;
  const Rt = -Math.sin(2 * dTheta * rad) * Rc;
  return Math.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh));
}

/** BT1, BT2 (BB5): de reeks kandidaten; de eerste met ΔE ≥ 25 tot elk papier wint, anders de verste. */
export const ACTIE_KANDIDATEN = [KLEUR.actie, KLEUR.actieReserve, "#c2255c", "#5f3dc4"] as const;
export const LIJM_KANDIDATEN = [KLEUR.lijm, KLEUR.lijmReserve, "#0b7285", "#5c940d"] as const;

function kies(kandidaten: readonly string[], papier: string[], ook: string[] = []): string {
  const afstand = (k: string) => Math.min(Infinity, ...papier.map((p) => deltaE(p, k)), ...ook.map((p) => deltaE(p, k)));
  return kandidaten.find((k) => afstand(k) >= 25) ?? [...kandidaten].sort((a, b) => afstand(b) - afstand(a))[0]!;
}

/**
 * BT1–BT3: de kleuren van een PDF uit de papierkleuren die het ontwerp gebruikt. Actiekleur oranje, tenzij een papier
 * binnen ΔE 25 ligt: dan de volgende uit de reeks (blauw, …); lijmkleur groen, zo ook (paars, …), en ver genoeg van
 * de actiekleur; een papier binnen ΔE 12 van karton krijgt een stippelpatroon.
 */
export function kiesKleuren(papier: string[]): { actie: string; lijm: string; patroon: string[] } {
  const actie = kies(ACTIE_KANDIDATEN, papier);
  return {
    actie,
    lijm: kies(LIJM_KANDIDATEN, papier, [actie]),
    patroon: [...new Set(papier.filter((p) => deltaE(p, KLEUR.karton) < 12).map((p) => p.toLowerCase()))],
  };
}

/** Een kleur lichter of donkerder (factor 1 = gelijk), voor de belichting van een zijvlak. */
export function tint(kleur: string, f: number): string {
  const c = hex(kleur).map((v) => Math.max(0, Math.min(255, Math.round(f >= 1 ? v + (255 - v) * (f - 1) : v * f))));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
