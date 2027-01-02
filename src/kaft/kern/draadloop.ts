// KaftCraft, KC:KR8: van steekpatroon naar draad in 3D. De naaivolgorde komt uit de kern van StabApp (`write`).
// Assen: x = diepte vanaf de rug, y = langs de rug (kop boven), z = dikte (voorkant boven). Geen three.js. Maten in mm.
import { holesOf, itemKey, itemKeyStr, type Instance } from "../../stab/kern/patroon";
import { write } from "../../stab/kern/reeks";

type P2 = [number, number];
export type P3 = [number, number, number];
/** 1 = voorkant, −1 = achterkant. */
type Vlakkant = 1 | -1;

interface Lijnstuk {
  a: number;
  b: number;
  f: Vlakkant;
  key: string;
  /** De volgorde van het naaien. */
  n: number;
}
type Rand = "spine" | "head" | "tail";
interface Omslagstuk {
  h: number;
  soort: Rand;
  f: Vlakkant;
  n: number;
  key: string;
  /** Het punt op de rug (schuine omslag en brug). */
  px?: number;
  /** Brug: het gat aan de andere kant. */
  naar?: number;
}

/** De stukken draad in de volgorde van het naaien. */
function stukkenVan(inst: Instance, d: number): { lijnen: Lijnstuk[]; om: Omslagstuk[]; H: Map<number, P2> } {
  const H = holesOf(inst);
  const stappen = write(inst);
  const sleutel = (a: number, b: number) => itemKeyStr(["line", Math.min(a, b), Math.max(a, b)]);
  const lijnen: Lijnstuk[] = [];
  const om: Omslagstuk[] = [];
  // schuine omslagen naar hetzelfde punt liggen naast elkaar op de rug
  const punten = new Map<number, number[]>();
  for (const s of stappen)
    for (const w of s.wrap_data)
      if (w.kind === "angled" || w.kind === "bridge") {
        const p = Number(w.point);
        punten.set(p, [...(punten.get(p) ?? []), s.hole]);
      }
  for (const l of punten.values()) l.sort((a, b) => H.get(a)![0] - H.get(b)![0] || a - b);
  const plek = (p: number, h: number) => {
    const l = punten.get(p)!;
    return p + (l.indexOf(h) - (l.length - 1) / 2) * d * 0.7;
  };
  let n = 0;
  for (const s of stappen) {
    if (s.segment) lijnen.push({ a: s.segment[0], b: s.segment[1], f: s.segment[2] === "front" ? 1 : -1, key: sleutel(s.segment[0], s.segment[1]), n: n++ });
    const f: Vlakkant = s.verb === "enter" ? -1 : 1; // na het gat is de draad aan deze kant
    for (const w of s.wrap_data) {
      if (w.kind === "angled") {
        const p = Number(w.point);
        om.push({ h: s.hole, soort: "spine", f, n: n++, px: plek(p, s.hole), key: itemKeyStr(["wrap", s.hole, p]) });
      } else if (w.kind === "bridge") {
        om.push({ h: s.hole, soort: "spine", f, n: n++, px: plek(Number(w.point), s.hole), naar: Number(w.to), key: itemKeyStr(["bridge", s.hole, Number(w.to)]) });
      } else om.push({ h: s.hole, soort: w.kind, f, n: n++, key: w.kind === "spine" ? itemKeyStr(["swrap", s.hole]) : w.kind + s.hole });
    }
    if (s.edge) om.push({ h: s.hole, soort: s.edge, f: -1, n: n++, key: s.edge + s.hole });
  }
  // KC:KB12: zonder verborgen knoop sluit de laatste lijn of omslag op de voorkant
  if (!inst.hidden_knot) {
    const laatst = stappen[stappen.length - 1]!;
    if (inst.tie) {
      const [a, b] = inst.tie;
      lijnen.push({ a: b === inst.knot ? a : b, b: inst.knot, f: 1, key: sleutel(a, b), n: n++ });
    } else if (inst.tie_wrap) om.push({ h: inst.knot, soort: inst.tie_wrap, f: laatst.verb === "enter" ? -1 : 1, n: n++, key: inst.tie_wrap + inst.knot });
  }
  return { lijnen, om, H };
}

/** Waar twee rechte stukken elkaar kruisen, als deel van hun lengte; null = niet (of bij een gedeeld eind). */
function kruis(p: P2, q: P2, p2: P2, q2: P2): [number, number] | null {
  const ax = q[0] - p[0];
  const ay = q[1] - p[1];
  const bx = q2[0] - p2[0];
  const by = q2[1] - p2[1];
  const noemer = ax * by - ay * bx;
  if (Math.abs(noemer) < 1e-9) return null;
  const t = ((p2[0] - p[0]) * by - (p2[1] - p[1]) * bx) / noemer;
  const u = ((p2[0] - p[0]) * ay - (p2[1] - p[1]) * ax) / noemer;
  return t > 0.01 && t < 0.99 && u > 0.01 && u < 0.99 ? [t, u] : null;
}

/** Een recht stuk op een plat, van gat of rand naar gat of rand. */
interface Vlakstuk {
  f: Vlakkant;
  p: P2;
  q: P2;
  key: string;
  n: number;
  /** Zit er een gat aan het begin, en aan het eind? */
  gat: [0 | 1, 0 | 1];
  /** KC:KR8: hier ligt deze draad over een andere (als deel van de lengte). */
  bult: number[];
}
/** Waar de draad ligt: dikte, voor- en achtervlak, kop en staart van de kaft. */
export interface Draadmaten {
  d: number;
  zv: number;
  za: number;
  yk: number;
  ys: number;
}
export interface Draadpaden {
  /** Lijsten van punten voor de buizen. */
  paden: P3[][];
  gaten: P2[];
  /** De gaten waar een stuk draad in komt, voor en achter (voor de test KT5). */
  gebruikt: Map<number, number>;
  /** De lengte van de draad, zonder begin- en einddraad. */
  lengte: number;
}

export function draadpaden(inst: Instance, m: Draadmaten): Draadpaden {
  const { d, zv, za, yk, ys } = m;
  const r = d / 2;
  const { lijnen, om, H } = stukkenVan(inst, d);
  const plaats = (h: number): P2 => {
    const q = H.get(h)!;
    return [q[1], inst.spine - q[0]];
  };
  const gebruikt = new Map<number, number>([...H.keys()].map((h) => [h, 0]));
  const tel = (h: number) => gebruikt.set(h, (gebruikt.get(h) ?? 0) + 1);
  const vlak: Vlakstuk[] = lijnen.map((l) => {
    tel(l.a);
    tel(l.b);
    return { f: l.f, p: plaats(l.a), q: plaats(l.b), key: l.key, n: l.n, gat: [1, 1], bult: [] };
  });
  const omslagen = om.map((w) => {
    tel(w.h);
    tel(w.naar ?? w.h);
    const p = plaats(w.h);
    const eind = w.naar ? plaats(w.naar) : p;
    const e: P2 = w.soort === "spine" ? [0, w.px === undefined ? p[1] : inst.spine - w.px] : w.soort === "head" ? [p[0], yk] : [p[0], ys];
    const uit: P2 = w.soort === "spine" ? [-1, 0] : w.soort === "head" ? [0, 1] : [0, -1];
    const in_: P2 = [e[0] - uit[0] * 0.5, e[1] - uit[1] * 0.5];
    const s1: Vlakstuk = { f: w.f, p, q: in_, key: w.key, n: w.n, gat: [1, 0], bult: [] };
    const s2: Vlakstuk = { f: w.f === 1 ? -1 : 1, p: in_, q: eind, key: w.key, n: w.n, gat: [0, 1], bult: [] };
    vlak.push(s1, s2);
    return { f: w.f, e, uit, s1, s2 };
  });
  // KC:KR8: bij een kruising ligt de latere draad boven, tenzij het weefschema "onder" zegt
  const onder = new Set<string>();
  for (const w of inst.weave ?? []) {
    const o = itemKeyStr(itemKey(w.over));
    const u = itemKeyStr(itemKey(w.under));
    onder.add(`${u}#${o}#1`);
    onder.add((w.back ?? "same") === "same" ? `${u}#${o}#-1` : `${o}#${u}#-1`);
  }
  for (let i = 0; i < vlak.length; i++)
    for (let j = 0; j < i; j++) {
      const a = vlak[i]!;
      const b = vlak[j]!;
      if (a.f !== b.f || a.key === b.key) continue;
      const k = kruis(a.p, a.q, b.p, b.q);
      if (!k) continue;
      const bBoven = onder.has(`${a.key}#${b.key}#${a.f}`) || (a.n < b.n && !onder.has(`${b.key}#${a.key}#${a.f}`));
      if (bBoven) b.bult.push(k[1]);
      else a.bult.push(k[0]);
    }
  const hoogte = (f: Vlakkant, h: number) => (f > 0 ? zv + h : za - h);
  /** Van gat (of rand) naar gat (of rand), met bulten over andere draden. */
  const recht = (v: Vlakstuk): P3[] => {
    const dx = v.q[0] - v.p[0];
    const dy = v.q[1] - v.p[1];
    const L = Math.hypot(dx, dy) || 1e-6;
    const ux = dx / L;
    const uy = dy / L;
    const uit: P3[] = [];
    const bocht = 0.75;
    const breed = 2.1 * d;
    const zet = (s: number, h: number) => uit.push([v.p[0] + ux * s, v.p[1] + uy * s, hoogte(v.f, h)]);
    const hoog = (s: number) => {
      let h = 0;
      for (const t of v.bult) {
        const e = Math.abs(s - t * L) / breed;
        if (e < 1) h = Math.max(h, d * 0.92 * (0.5 + 0.5 * Math.cos(Math.PI * e)));
      }
      return r * 0.86 + h;
    };
    const s0 = v.gat[0] ? bocht : 0;
    const s1 = v.gat[1] ? L - bocht : L;
    if (v.gat[0]) for (const a of [0, 0.35, 0.7]) zet(bocht * a * a, -1.5 + (1.5 + r) * Math.sin((a * Math.PI) / 2));
    const n = Math.max(2, Math.ceil((s1 - s0) / (v.bult.length ? 0.55 : 4)));
    if (s1 > s0)
      for (let i = 0; i <= n; i++) {
        const s = s0 + ((s1 - s0) * i) / n;
        zet(s, hoog(s));
      }
    if (v.gat[1]) for (const a of [0.7, 0.35, 0]) zet(L - bocht * a * a, -1.5 + (1.5 + r) * Math.sin((a * Math.PI) / 2));
    return uit;
  };
  const paden = vlak.slice(0, lijnen.length).map(recht);
  for (const w of omslagen) {
    const pad = recht(w.s1);
    const R = 0.5 + r * 0.9;
    const hoek = (f: Vlakkant, terug: boolean) => {
      for (let i = 1; i < 6; i++) {
        const a = (((terug ? 6 - i : i) / 6) * Math.PI) / 2;
        pad.push([w.e[0] - w.uit[0] * 0.5 + w.uit[0] * Math.sin(a) * R, w.e[1] - w.uit[1] * 0.5 + w.uit[1] * Math.sin(a) * R, f > 0 ? zv - 0.5 + Math.cos(a) * R : za + 0.5 - Math.cos(a) * R]);
      }
    };
    hoek(w.f, false);
    hoek(w.f === 1 ? -1 : 1, true);
    paden.push(pad.concat(recht(w.s2)));
  }
  const zicht = paden.length;
  if (!inst.hidden_knot) {
    // de knoop bij het knoopgat, met twee korte einden
    const [x, y] = plaats(inst.knot);
    const k = 0.42 * d;
    const knoop: P3[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = (i / 60) * Math.PI * 2;
      knoop.push([x + k * (Math.sin(t) + 2 * Math.sin(2 * t)), y + k * (Math.cos(t) - 2 * Math.cos(2 * t)), zv + d * 0.95 - k * 0.8 * Math.sin(3 * t)]);
    }
    paden.push(knoop);
    for (const [hx, hy] of [[0.86, -0.5], [0.5, 0.86]] as const) {
      const eind: P3[] = [];
      for (let i = 0; i <= 10; i++) {
        const s = i / 10;
        const l = 5.5 * s;
        eind.push([x + hx * l - hy * 0.8 * s * s, y + hy * l + hx * 0.8 * s * s, zv + r + d * 0.8 * (1 - s) ** 2]);
      }
      paden.push(eind);
    }
  }
  // de lengte: het zichtbare deel plus elke doorsteek door kaft en blok (de buizen gaan zelf 1,5 mm het gat in)
  const door = (vlak.reduce((n, v) => n + v.gat[0] + v.gat[1], 0) / 2) * Math.max(0, zv - za - 3);
  const lang = (p: P3[]) => p.reduce((q, v, i) => q + (i ? Math.hypot(v[0] - p[i - 1]![0], v[1] - p[i - 1]![1], v[2] - p[i - 1]![2]) : 0), 0);
  return { paden, gaten: [...H.keys()].map(plaats), gebruikt, lengte: door + paden.slice(0, zicht).reduce((s, p) => s + lang(p), 0) };
}

/** Buizen met de maat van de scan van het garen: u = rondom, v = langs de draad (1 = de lengte van de scan). */
export interface Buis {
  pos: Float32Array;
  nor: Float32Array;
  uv: Float32Array;
  idx: Uint32Array;
}
export function buis(lijst: readonly P3[][], r: number, lengte: number, rond = 10): Buis {
  let nv = 0;
  let ni = 0;
  for (const p of lijst) {
    nv += p.length * (rond + 1);
    ni += (p.length - 1) * rond * 6;
  }
  const pos = new Float32Array(nv * 3);
  const nor = new Float32Array(nv * 3);
  const uv = new Float32Array(nv * 2);
  const idx = new Uint32Array(ni);
  let o = 0;
  let k = 0;
  let start = 0;
  for (const p of lijst) {
    let s = start;
    start = (start + 0.381966) % 1; // elk stuk begint op een andere plek van de scan
    let n: P3 = [0.013, 0.017, 1];
    p.forEach((q, i) => {
      const a = p[Math.max(0, i - 1)]!;
      const c = p[Math.min(p.length - 1, i + 1)]!;
      let t: P3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const lt = Math.hypot(...t) || 1;
      t = [t[0] / lt, t[1] / lt, t[2] / lt];
      const dt = n[0] * t[0] + n[1] * t[1] + n[2] * t[2];
      n = [n[0] - t[0] * dt, n[1] - t[1] * dt, n[2] - t[2] * dt];
      let ln = Math.hypot(...n);
      if (ln < 1e-3) {
        n = [-t[1], t[0], 0];
        ln = Math.hypot(...n) || 1;
      }
      n = [n[0] / ln, n[1] / ln, n[2] / ln];
      const b: P3 = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]];
      if (i) {
        const v = p[i - 1]!;
        s += Math.hypot(q[0] - v[0], q[1] - v[1], q[2] - v[2]) / lengte;
      }
      for (let j = 0; j <= rond; j++) {
        const h = (j / rond) * Math.PI * 2;
        const x = Math.cos(h);
        const y = Math.sin(h);
        const v = o + j;
        for (const e of [0, 1, 2] as const) {
          const w = x * n[e] + y * b[e];
          nor[v * 3 + e] = w;
          pos[v * 3 + e] = q[e] + w * r;
        }
        uv[v * 2] = j / rond;
        uv[v * 2 + 1] = s;
        if (i && j < rond) {
          const w = v - rond - 1;
          idx.set([w, w + 1, v, v, w + 1, v + 1], k);
          k += 6;
        }
      }
      o += rond + 1;
    });
  }
  return { pos, nor, uv, idx };
}
