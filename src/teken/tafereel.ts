// H20.5 (plan 0.6, Z4): isometrische tekening van een tafereel in een kijkhoek (AZ1), met gedraaide blokken in hun
// echte vorm (AZ7), een kleur per blokzijde, de code van elk kartondeel op zijn grootste zichtbare zijde (AZ6),
// papier als dunne veelhoeken (vouwreeks, H23) en pijlen. Zonder DOM: geeft SVG-tekst.
import type { Zijde6 } from "../kern/bekleding/vlakken";
import { matPunt, matRichting, type Blok3D, type Vec3 } from "../kern/ruimte";
import { inKijk, KIJK_MAT, naarKijker, projecteer, vlakkenVan, zijdenVan, type Kijk, type Vlak3 } from "../kern/zicht";
import { tekenvolgorde, tint } from "./isometrie";
import type { Kader } from "./labels";

export interface TekenBlok {
  blok: Blok3D;
  kleur: string;
  /** Een eigen kleur per zijde (H15: het vlak in de kleur van zijn papier). */
  zijden?: Partial<Record<Zijde6, string>>;
  /** AZ6: de code van het kartondeel op zijn grootste zichtbare zijde. */
  code?: string;
  codeKleur?: string;
  /** Rand gestippeld (verborgen of losse plaats). */
  streep?: boolean;
  dekking?: number;
}

/** H23, VR3: een stuk papier als vlakke veelhoek in 3D. */
export interface Papier3 {
  punten: Vec3[];
  kleur: string;
  /** VR3: normaal aan de lijmkant; wijst die naar de kijker, dan is het vlak gearceerd. */
  lijm?: Vec3;
  rand?: string;
}

export interface Pijl {
  van: Vec3;
  naar: Vec3;
  kleur?: string;
}

export interface Tekening {
  svg: string;
  /** Wereldpunt → paginapunt (voor labels en pijlen buiten deze functie). */
  P: (p: Vec3) => { x: number; y: number };
}

const n3 = (n: number) => String(Math.round(n * 1000) / 1000 + 0);

/** Kleurfactor per richting van het vlak (in de kijkruimte): boven licht, zijkanten donkerder. */
function factor(n: Vec3): number {
  return 0.75 + 0.13 * Math.max(0, n[0]) + 0.5 * Math.max(0, n[1]);
}

interface Item {
  min: Vec3;
  max: Vec3;
  teken: (P: (p: Vec3) => { x: number; y: number }) => string[];
}

function omvat(punten: Vec3[]): { min: Vec3; max: Vec3 } {
  return {
    min: [0, 1, 2].map((i) => Math.min(...punten.map((p) => p[i]!))) as Vec3,
    max: [0, 1, 2].map((i) => Math.max(...punten.map((p) => p[i]!))) as Vec3,
  };
}

function pad(punten: { x: number; y: number }[]): string {
  return punten.map((p, i) => `${i ? "L" : "M"}${n3(p.x)} ${n3(p.y)}`).join(" ") + " Z";
}

/** VR3: arcering van een veelhoek op papier (lijnen onder 45°, geknipt op de veelhoek). */
export function arcering(p: { x: number; y: number }[], afstand = 1.2, kleur = "#8a6d3b"): string {
  const uit: string[] = [];
  const w = p.map((q) => q.x + q.y);
  for (let c = Math.min(...w) + afstand / 2; c < Math.max(...w); c += afstand) {
    // snijpunten van x + y = c met de randen
    const s: { x: number; y: number }[] = [];
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length]!;
      const fa = a.x + a.y - c;
      const fb = b.x + b.y - c;
      if (fa === fb || fa * fb > 0) return;
      const t = fa / (fa - fb);
      s.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    });
    s.sort((a, b) => a.x - b.x);
    for (let i = 0; i + 1 < s.length; i += 2) uit.push(`M${n3(s[i]!.x)} ${n3(s[i]!.y)} L${n3(s[i + 1]!.x)} ${n3(s[i + 1]!.y)}`);
  }
  return uit.length ? `<path d="${uit.join(" ")}" stroke="${kleur}" stroke-width="0.12" fill="none"/>` : "";
}

/** AZ6: de code in het vlak van een zijde (affiene matrix van die zijde), leesbaar van links naar rechts. */
function codeOpVlak(v: Vlak3, code: string, P: (p: Vec3) => { x: number; y: number }, kleur: string): string {
  const [p0, p1, , p3] = v.punten;
  if (!p0 || !p1 || !p3 || v.punten.length !== 4) return "";
  const l1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const l3 = Math.hypot(p3[0] - p0[0], p3[1] - p0[1], p3[2] - p0[2]);
  // AZ6: geen code als de zijde kleiner is dan 8 mm
  if (Math.min(l1, l3) < 8) return "";
  const A = P(p0);
  const U = { x: (P(p1).x - A.x) / l1, y: (P(p1).y - A.y) / l1 };
  const V = { x: (P(p3).x - A.x) / l3, y: (P(p3).y - A.y) / l3 };
  // tekstas: de meest horizontale rand, naar rechts
  let e = Math.abs(U.x) >= Math.abs(V.x) ? U : V;
  let lE = e === U ? l1 : l3;
  let f = e === U ? V : U;
  const lF = e === U ? l3 : l1;
  if (e.x < 0) e = { x: -e.x, y: -e.y };
  // niet gespiegeld (SVG: y omlaag): e × f > 0
  if (e.x * f.y - e.y * f.x < 0) f = { x: -f.x, y: -f.y };
  const schaalF = Math.hypot(f.x, f.y);
  const schaalE = Math.hypot(e.x, e.y);
  if (schaalF < 1e-6 || schaalE < 1e-6) return "";
  // letterhoogte in mm van het vlak: 35 % van de korte zijde, op papier 1,6 … 4 mm
  let h = Math.min(lF * 0.35, 4 / schaalF);
  h = Math.max(h, 1.6 / schaalF);
  if (h * 0.62 * code.length > lE * 0.9 || h > lF * 0.9) return "";
  const midden = P(v.punten.reduce<Vec3>((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4, s[2] + p[2] / 4], [0, 0, 0]));
  return `<text transform="matrix(${n3(e.x)} ${n3(e.y)} ${n3(f.x)} ${n3(f.y)} ${n3(midden.x)} ${n3(midden.y)})" x="0" y="${n3(h * 0.35)}" font-family="sans-serif" font-size="${n3(h)}" text-anchor="middle" fill="${kleur}" font-weight="bold" data-code="${code}">${code}</text>`;
}

/** Schaal en verschuiving zodat alle punten (in de kijkruimte) in het kader passen. */
function pasIn(punten: Vec3[], kader: Kader, marge: number): (p: Vec3) => { x: number; y: number } {
  const pts = punten.map(projecteer);
  if (pts.length === 0) return () => ({ x: kader.x, y: kader.y });
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const s = Math.min((kader.b - 2 * marge) / Math.max(maxX - minX, 1e-6), (kader.h - 2 * marge) / Math.max(maxY - minY, 1e-6));
  const ox = kader.x + (kader.b - (maxX - minX) * s) / 2 - minX * s;
  const oy = kader.y + (kader.h - (maxY - minY) * s) / 2 - minY * s;
  return (p) => {
    const q = projecteer(p);
    return { x: ox + q.x * s, y: oy + q.y * s };
  };
}

/** AZ1: het tafereel in een kijkhoek, geschaald in een kader. */
export function tafereelSvg(
  blokken: TekenBlok[],
  kijk: Kijk,
  kader: Kader,
  opties: { papier?: Papier3[]; pijlen?: Pijl[]; marge?: number; codes?: boolean; extraPunten?: Vec3[] } = {},
): Tekening {
  const m = KIJK_MAT[kijk];
  const items: (Item & { code?: string })[] = [];
  const allePunten: Vec3[] = [];
  for (const t of blokken) {
    const vlakken = vlakkenVan(t.blok).map((v) => inKijk(v, kijk));
    const punten = vlakken.flatMap((v) => v.punten);
    allePunten.push(...punten);
    const voor = vlakken.filter(naarKijker);
    const { min, max } = omvat(punten);
    items.push({
      min,
      max,
      teken: (P) => {
        const uit = voor.map((v) => {
          const z = zijdenVan(v)[0];
          const basis = (z && t.zijden?.[z]) ?? t.kleur;
          const dek = t.dekking !== undefined ? ` fill-opacity="${t.dekking}"` : "";
          return `<path d="${pad(v.punten.map(P))}" fill="${tint(basis, factor(v.normaal))}"${dek} stroke="#333" stroke-width="0.2"${t.streep ? ' stroke-dasharray="1.2 0.8"' : ""} stroke-linejoin="round"/>`;
        });
        if (opties.codes !== false && t.code) {
          // AZ6: grootste zichtbare zijde
          const opp = voor.map((v) => {
            const q = v.punten.map(P);
            let a = 0;
            q.forEach((p, i) => {
              const r = q[(i + 1) % q.length]!;
              a += p.x * r.y - r.x * p.y;
            });
            return { v, a: Math.abs(a) / 2 };
          });
          const beste = opp.sort((a, b) => b.a - a.a)[0];
          if (beste) uit.push(codeOpVlak(beste.v, t.code, P, t.codeKleur ?? "#222"));
        }
        return uit;
      },
    });
  }
  for (const p of opties.papier ?? []) {
    const punten = p.punten.map((q) => matPunt(m, q));
    allePunten.push(...punten);
    const { min, max } = omvat(punten);
    items.push({
      min,
      max,
      teken: (P) => {
        const q = punten.map(P);
        const uit = [`<path d="${pad(q)}" fill="${p.kleur}" fill-opacity="0.92" stroke="${p.rand ?? "#1d4e89"}" stroke-width="0.2" stroke-linejoin="round"/>`];
        const l = p.lijm ? matRichting(m, p.lijm) : null;
        if (l && l[0] + l[1] + l[2] > 1e-6) uit.push(arcering(q));
        return uit;
      },
    });
  }
  const extra = (opties.extraPunten ?? []).map((q) => matPunt(m, q));
  const pijlen = (opties.pijlen ?? []).map((x) => ({ ...x, van: matPunt(m, x.van), naar: matPunt(m, x.naar) }));
  const P = pasIn([...allePunten, ...extra, ...pijlen.flatMap((x) => [x.van, x.naar])], kader, opties.marge ?? 4);
  const volgorde = tekenvolgorde(items.map((x) => ({ min: x.min, max: x.max, kleur: "" })));
  const svg: string[] = [];
  const gebruikt = new Set<number>();
  for (const v of volgorde) {
    const i = items.findIndex((x, j) => !gebruikt.has(j) && x.min === v.min && x.max === v.max);
    gebruikt.add(i);
    svg.push(...items[i]!.teken(P));
  }
  for (const x of pijlen) svg.push(pijlSvg(P(x.van), P(x.naar), x.kleur ?? "#c0392b"));
  return { svg: svg.join("\n"), P: (p) => P(matPunt(m, p)) };
}

/** Een pijl op papier met een punt. */
export function pijlSvg(a: { x: number; y: number }, b: { x: number; y: number }, kleur = "#c0392b"): string {
  const l = Math.hypot(b.x - a.x, b.y - a.y);
  if (l < 1) return "";
  const ux = (b.x - a.x) / l;
  const uy = (b.y - a.y) / l;
  const k = Math.min(2.2, l / 3);
  const p1 = { x: b.x - ux * k - uy * k * 0.5, y: b.y - uy * k + ux * k * 0.5 };
  const p2 = { x: b.x - ux * k + uy * k * 0.5, y: b.y - uy * k - ux * k * 0.5 };
  return `<path d="M${n3(a.x)} ${n3(a.y)} L${n3(b.x - ux * k * 0.8)} ${n3(b.y - uy * k * 0.8)}" stroke="${kleur}" stroke-width="0.45" fill="none"/><path d="M${n3(b.x)} ${n3(b.y)} L${n3(p1.x)} ${n3(p1.y)} L${n3(p2.x)} ${n3(p2.y)} Z" fill="${kleur}"/>`;
}
