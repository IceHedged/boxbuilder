// H17.6: botsingscontrole (regel KB1–KB4). Zuiver, geen DOM. Alle maten in mm, hoeken in graden.
// Elke rigide groep draait om zijn scharnieras; de app test per 1° de overlap van de doorsneden loodrecht
// op de as (SAT, convexe polygonen, tolerantie 0,3) van onderdelen die langs de as dezelfde zone hebben.
import { verschuif, vlakAssen, type Blok3D, type Scharnier, type Vec3 } from "./ruimte";
import type { TemplateMelding, TemplateResultaat } from "./templates/type";

import type { P2 } from "./polygoon";
export type { P2 };

/** KB2: tolerantie: een overlap tot 0,3 mm is geen botsing. */
export const TOLERANTIE = 0.3;
/** KB2: standaard maximale hoek. */
export const MAX_HOEK = 120;

/** KB2: diepste overlap van twee convexe polygonen (SAT); ≤ 0 = ze raken of liggen los. */
export function overlap(a: P2[], b: P2[]): number {
  let kleinste = Infinity;
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!;
      const q = poly[(i + 1) % poly.length]!;
      const nx = -(q[1] - p[1]);
      const ny = q[0] - p[0];
      const l = Math.hypot(nx, ny);
      if (l < 1e-12) continue;
      const proj = (pts: P2[]) => {
        let lo = Infinity;
        let hi = -Infinity;
        for (const r of pts) {
          const w = (r[0] * nx + r[1] * ny) / l;
          lo = Math.min(lo, w);
          hi = Math.max(hi, w);
        }
        return [lo, hi] as const;
      };
      const [a0, a1] = proj(a);
      const [b0, b1] = proj(b);
      kleinste = Math.min(kleinste, Math.min(a1, b1) - Math.max(a0, b0));
      if (kleinste <= 0) return kleinste;
    }
  }
  return kleinste;
}

/** Vlak loodrecht op as i, zo gekozen dat een draaiing om +as (rechterhand) linksom is in (u, v). */
export function vlak(as: 0 | 1 | 2): [0 | 1 | 2, 0 | 1 | 2] {
  return as === 0 ? [1, 2] : as === 1 ? [2, 0] : [0, 1];
}

interface Deel {
  id: string;
  /** Rigide groep (scharnier-id), of "" voor de vaste delen. */
  groep: string;
  blok: Blok3D;
}

/** Doorsnede van een blok in het vlak van as `as` (prisma langs dezelfde as: zijn polygoon; anders de doos). */
export function doorsnede(b: Blok3D, as: 0 | 1 | 2): P2[] {
  const [u, v] = vlak(as);
  if (b.prisma && b.prisma.as === as) {
    const [a] = vlakAssen(as);
    // prisma-punten staan in (vlakAssen[0], vlakAssen[1]); hier (u, v)
    return b.prisma.punten.map(([p, q]) => (a === u ? [p, q] : [q, p]) as P2);
  }
  return [
    [b.min[u], b.min[v]],
    [b.max[u], b.min[v]],
    [b.max[u], b.max[v]],
    [b.min[u], b.max[v]],
  ];
}

export function draai(pts: P2[], om: P2, graden: number): P2[] {
  const h = (graden * Math.PI) / 180;
  const c = Math.cos(h);
  const s = Math.sin(h);
  return pts.map(([x, y]) => {
    const dx = x - om[0];
    const dy = y - om[1];
    return [om[0] + dx * c - dy * s, om[1] + dx * s + dy * c];
  });
}

/** KB3: per onderdeel de eerste hoek waarbij het botst, en met welk onderdeel. */
export interface Botsing {
  hoek: number;
  met: string;
  /** Scharnier waarvan de hoek telt (voor rood in 3D). */
  scharnier: string;
}

export interface Botsresultaat {
  /** KB4: alle groepen tegelijk open. */
  samen: Record<string, Botsing>;
  /** KB4: één groep open, de rest dicht. */
  apart: Record<string, Botsing>;
  /** Per scharnier: de maximale hoek die getest is. */
  maxHoek: Record<string, number>;
  meldingen: TemplateMelding[];
}

interface Groep {
  s: Scharnier;
  as: 0 | 1 | 2;
  /** +1 of −1: richting van de draaiing in het vlak. */
  teken: number;
  om: P2;
  max: number;
}

function groepVan(s: Scharnier, maxHoek?: number): Groep | null {
  const i = s.as.findIndex((x) => Math.abs(x) > 0.999);
  if (i < 0) return null;
  const as = i as 0 | 1 | 2;
  const [u, v] = vlak(as);
  const graden = (Math.abs(s.hoek) * 180) / Math.PI;
  return { s, as, teken: Math.sign(s.as[as]!) * Math.sign(s.hoek || 1), om: [s.punt[u], s.punt[v]], max: Math.round(maxHoek ?? graden) };
}

/** KB2: zone langs de as: overlap van de twee intervallen, groter dan de tolerantie. */
function zelfdeZone(a: Blok3D, b: Blok3D, as: 0 | 1 | 2, tol: number): boolean {
  return Math.min(a.max[as], b.max[as]) - Math.max(a.min[as], b.min[as]) > tol;
}

/**
 * KB1–KB4: botsingscontrole voor de blokken en (bovenste) scharnieren van een model.
 * Een scharnier met een ouder telt niet mee (chitsu: geneste kleppen, niet in 0.4).
 */
export function controleerBotsing(blokken: Blok3D[], scharnieren: Scharnier[], opties: { stap?: number; tolerantie?: number; maxHoek?: number } = {}): Botsresultaat {
  const stap = opties.stap ?? 1;
  const tol = opties.tolerantie ?? TOLERANTIE;
  const groepen = scharnieren.filter((s) => !s.ouder).map((s) => groepVan(s, opties.maxHoek)).filter((g): g is Groep => g !== null);
  const groepVanBlok = new Map<string, string>();
  for (const g of groepen) for (const id of g.s.blokken) groepVanBlok.set(id, g.s.id);
  const delen: Deel[] = blokken.map((b) => ({ id: b.id, groep: groepVanBlok.get(b.id) ?? "", blok: b }));
  const perGroep = new Map(groepen.map((g) => [g.s.id, g]));

  function test(bewegend: Groep[]): Record<string, Botsing> {
    const uit: Record<string, Botsing> = {};
    const open = new Set(bewegend.map((g) => g.s.id));
    const hoogste = Math.max(0, ...bewegend.map((g) => g.max));
    // paren: elk bewegend deel met elk deel van een andere groep (KB2)
    const paren: [Deel, Deel, 0 | 1 | 2][] = [];
    for (let i = 0; i < delen.length; i++) {
      for (let j = i + 1; j < delen.length; j++) {
        const a = delen[i]!;
        const b = delen[j]!;
        if (a.groep === b.groep) continue;
        const ga = perGroep.get(a.groep);
        const gb = perGroep.get(b.groep);
        if (!open.has(a.groep) && !open.has(b.groep)) continue;
        // MR29 (bouwplan 0.8.6): een klep van een module draait pas als het deksel of de kast van de basisdoos open is
        if (ga && gb && !!ga.s.module !== !!gb.s.module) continue;
        // het vlak van de bewegende groep; twee bewegende groepen alleen bij evenwijdige assen
        const as = (open.has(a.groep) ? ga : gb)!.as;
        if (ga && gb && open.has(a.groep) && open.has(b.groep) && ga.as !== gb.as) continue;
        if (!zelfdeZone(a.blok, b.blok, as, tol)) continue;
        paren.push([a, b, as]);
      }
    }
    const vormen = new Map<string, P2[]>();
    const vorm = (d: Deel, as: 0 | 1 | 2) => {
      const k = `${d.id}|${as}`;
      if (!vormen.has(k)) vormen.set(k, doorsnede(d.blok, as));
      return vormen.get(k)!;
    };
    const stand = (d: Deel, as: 0 | 1 | 2, graden: number) => {
      const g = perGroep.get(d.groep);
      const pts = vorm(d, as);
      if (!g || !open.has(d.groep)) return pts;
      return draai(pts, g.om, g.teken * Math.min(graden, g.max));
    };
    for (let graden = stap; graden <= hoogste + 1e-9; graden += stap) {
      for (const [a, b, as] of paren) {
        if (uit[a.id] && uit[b.id]) continue;
        if (overlap(stand(a, as, graden), stand(b, as, graden)) > tol) {
          const scharnier = open.has(a.groep) ? a.groep : b.groep;
          const h = Math.round(graden * 10) / 10;
          if (!uit[a.id]) uit[a.id] = { hoek: h, met: b.id, scharnier };
          if (!uit[b.id]) uit[b.id] = { hoek: h, met: a.id, scharnier };
        }
      }
    }
    return uit;
  }

  const samen = test(groepen);
  const apart: Record<string, Botsing> = {};
  for (const g of groepen) {
    for (const [id, b] of Object.entries(test([g]))) if (!apart[id] || b.hoek < apart[id]!.hoek) apart[id] = b;
  }
  // H17.6: een bak die botst, zit aan één losse wand
  const meldingen: TemplateMelding[] = [];
  const bakken = new Set<string>();
  for (const [id, b] of [...Object.entries(samen), ...Object.entries(apart)]) {
    const blok = blokken.find((x) => x.id === id);
    if (blok?.groep.startsWith("bak") && groepVanBlok.has(id) && !bakken.has(id)) {
      bakken.add(id);
      meldingen.push({ code: "bak-een-wand", waarden: { deel: id, hoek: b.hoek } });
    }
  }
  return { samen, apart, maxHoek: Object.fromEntries(groepen.map((g) => [g.s.id, g.max])), meldingen };
}

/**
 * H17.6: botsingscontrole van een template (alleen als de template dat aangeeft). Delen die schuiven
 * (het deksel van D5, M10) tellen niet mee: de helften draaien pas als het deksel eraf is.
 */
export function botsingVan(r: TemplateResultaat, standen: Record<string, number> = {}): Botsresultaat | null {
  if (!r.botsing || !r.scharnieren?.length) return null;
  const weg = new Set<string>();
  const verschoven = new Map<string, Vec3>();
  for (const l of r.lades ?? []) {
    const ids = [...l.blokken, ...(l.tegen ?? [])];
    if (!l.botsing) {
      for (const id of ids) weg.add(id);
      continue;
    }
    // 8.6, KB (D7): de kappen tellen mee op de stand van hun schuif (0 = dicht, 1 = ov + 5 naar buiten)
    const s = (standen[l.id] ?? 0) * l.afstand;
    for (const id of l.blokken) verschoven.set(id, [l.richting[0] * s, l.richting[1] * s, l.richting[2] * s]);
    for (const id of l.tegen ?? []) verschoven.set(id, [-l.richting[0] * s, -l.richting[1] * s, -l.richting[2] * s]);
  }
  return controleerBotsing(
    r.blokken.filter((b) => !weg.has(b.id)).map((b) => (verschoven.has(b.id) ? verschuif([b], verschoven.get(b.id)!)[0]! : b)),
    r.modulair ? metInhoud(r) : r.scharnieren,
  );
}

/**
 * H27.31, TO2, V616 (0.9.6, stap F): in een modulaire toren draait de inhoud van een bak mee met zijn helft: een klep
 * (een scharnier met een ouder) en wat een deel volgt (een lipje, een lus). Zonder dat telden zij als stilstaand en
 * werden de wanden van hun eigen bak rood. De Bakkentoren zelf heeft geen inhoud (H17.6 blijft gelijk).
 */
function metInhoud(r: TemplateResultaat): Scharnier[] {
  return r.scharnieren!.map((s) => {
    if (s.ouder) return s;
    const mee = new Set(s.blokken);
    for (const k of r.scharnieren!) if (k.ouder === s.id) k.blokken.forEach((id) => mee.add(id));
    for (const b of r.blokken) if (b.volgt && mee.has(b.volgt)) mee.add(b.id);
    return { ...s, blokken: [...mee] };
  });
}

/** KB3: rode onderdelen bij de huidige hoeken van de scharnieren (radialen, zoals scharnierHoeken). */
export function rodeDelen(r: Botsresultaat | null, hoeken: Record<string, number>): string[] {
  if (!r) return [];
  const graden = Object.fromEntries(Object.entries(hoeken).map(([k, h]) => [k, (Math.abs(h) * 180) / Math.PI]));
  return Object.keys(r.samen).filter((id) => botstNu(r, id, graden));
}

/** KB3: is een onderdeel rood bij de huidige hoeken (graden per scharnier)? */
export function botstNu(r: Botsresultaat, id: string, hoeken: Record<string, number>): boolean {
  const b = r.samen[id];
  return b !== undefined && (hoeken[b.scharnier] ?? 0) >= b.hoek;
}
