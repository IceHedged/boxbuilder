// KaftCraft: de doos in 3D. De platen, de bekledingsvlakken en de scharnieren komen uit de kern van Boxbuilder; dit
// bestand tekent ze in de assen van het boek en legt de doos om het boek. Assen van Boxbuilder: x = lengte, y = omhoog,
// z = naar voren. Alle maten in mm.
import * as THREE from "three";
import { papierAssen, uvVanPunt } from "../../boxbuilder/kern/bekleding/papieruv";
import { oppervlak, verdeel } from "../../boxbuilder/kern/bouwstenen/relief";
import { EENHEID, matPunt, type Blok3D, type Mat, type Scharnier, type Vec3 } from "../../boxbuilder/kern/ruimte";
import { standMatrices } from "../../boxbuilder/kern/stand";
import { vlakkenVan, type Vlak3 } from "../../boxbuilder/kern/zicht";
import type { Doosvlak, Kaftdoos } from "../kern/doos";
import { klem, zacht } from "../kern/omslag";
import type { Kaftontwerp } from "../kern/ontwerp";
import { isClamshell, plaatvlakken, type Plaatvlak } from "../kern/reliefvlakken";
import { KLEUREN, materiaal, zetStof, type Stoffen } from "./geometrie";
import type { P3 } from "./toneel";

const AS = [0, 1, 2] as const;
/** Een blok dat getekend wordt: een plaat, een stuk van de sluiting of het linnen in een spleet. */
type Tekenblok = Pick<Blok3D, "id" | "min" | "max" | "volgt"> & Partial<Blok3D>;
interface Kader {
  v: Plaatvlak;
  mesh: THREE.Mesh;
  glad: THREE.BufferGeometry;
  staat: string;
  diep?: number;
  /** KC:RL13: zoveel komt een verhoogde vorm buiten de plaat. */
  uit: number;
}
interface Bekleding {
  mat: THREE.MeshPhysicalMaterial;
  /** mm die het beeld laat zien. */
  maat: { breedte: number; hoogte: number };
}

export class Doos3D {
  readonly g = new THREE.Group();
  private kaal = materiaal();
  private pen = materiaal();
  private bek = new Map<string, Bekleding>();
  private meshes: { m: THREE.Mesh; blok: string }[] = [];
  private kaders = new Map<string, Kader>();
  private scharnieren: Scharnier[] = [];
  private blokken: Blok3D[] = [];
  private matrices = new Map<string, Mat>();
  private vlakken = new Map<string, Doosvlak>();
  D: Kaftdoos | null = null;
  randen: P3[] = [];
  diepst: Record<string, number> = {};

  constructor(private stoffen: Stoffen, private maatVan: (id: string) => { breedte: number; hoogte: number } | null, private herteken: () => void) {
    this.g.matrixAutoUpdate = false;
    this.kaal.color.set(KLEUREN.karton);
    this.pen.color.set(KLEUREN.pen);
    this.pen.roughness = 0.45;
  }
  private ruimOp(): void {
    for (const k of this.kaders.values()) k.glad.dispose();
    for (const { m } of this.meshes) {
      m.geometry.dispose();
      this.g.remove(m);
    }
    this.meshes = [];
    this.kaders.clear();
  }
  vernietig(): void {
    this.ruimOp();
    for (const b of this.bek.values()) b.mat.dispose();
    this.kaal.dispose();
    this.pen.dispose();
  }

  bouw(D: Kaftdoos): void {
    this.D = D;
    this.ruimOp();
    const clam = isClamshell(D.soort);
    const blok = (id: string) => D.r.blokken.find((b) => b.id === id)!;
    const t = clam ? blok("K1").max[1] : blok("P2").max[1];
    // KC:KD7: de clamshell valt open zoals een echte drop-spine: eerst het deksel, dan de rug plat op de tafel
    const eigen = D.r.scharnieren ?? [];
    this.scharnieren = clam
      ? [
          { id: "K2", blokken: ["K2"], punt: [0, 0, blok("K2").min[2]], as: [1, 0, 0], hoek: -Math.PI / 2, volgorde: 1 },
          { ...eigen[0]!, punt: [0, blok("K3").max[1], blok("K2").min[2]], hoek: -Math.PI / 2, ouder: "K2", volgorde: 2 },
        ]
      : eigen.map((s) => ({ ...s, punt: s.punt.map((v, i) => (s.as[i] ? v : klik(D.r.blokken, v, i as 0 | 1 | 2))) as Vec3 }));
    this.vlakken = new Map(D.vlakken.map((v) => [v.id, v]));
    for (const v of D.vlakken) this.stof(v);
    const platen = new Map(plaatvlakken(D).map((v) => [`${v.blok}/${v.index}`, v]));
    const buiten = this.vlakken.get("kast.buiten");
    for (const b of D.blokken) {
      const per = new Map<string, Vlak3[]>();
      for (const f of vlakkenVan(b)) {
        const k = b.code === "pen" ? "pen" : b.volgt ? "kast.scharnieren" : (D.zijden[b.id]?.[f.index] ?? (/^K[13]$/.test(b.id) ? "kast.buiten" : "kaal"));
        // een groot vlak van een plaat kan reliëf krijgen: dat is een eigen mesh
        const v = platen.get(`${b.id}/${f.index}`);
        if (v) {
          const mesh = this.mesh(b, k, [f], this.vlakken.get(k));
          mesh.userData.vlak = v.id;
          this.kaders.set(v.id, { v, mesh, glad: mesh.geometry, staat: "", uit: 0 });
        } else per.set(k, [...(per.get(k) ?? []), f]);
      }
      for (const [k, l] of per) this.mesh(b, k, l, this.vlakken.get(k) ?? buiten);
    }
    const spleten = this.spleten(D, t, clam ? "K1" : "P2");
    // de doos om het boek: het boek blijft op zijn plaats
    const { lo, hi } = D.maat;
    const midY = (lo[1] + hi[1]) / 2;
    if (clam) this.g.matrix.set(0, 0, 1, lo[0] - 0.4 - blok("K2").max[2], 1, 0, 0, midY, 0, 1, 0, lo[2] - blok("A1").max[1] - 0.15, 0, 0, 0, 1);
    else this.g.matrix.set(1, 0, 0, (lo[0] + hi[0]) / 2 - (blok("P2").min[0] + blok("P2").max[0]) / 2, 0, 0, -1, midY, 0, 1, 0, lo[2] - t - 0.15, 0, 0, 0, 1);
    this.g.matrixWorldNeedsUpdate = true;
    this.blokken = [...D.r.blokken, ...D.blokken.filter((b) => b.volgt), ...spleten];
  }

  /** Het linnen in de spleet tussen twee platen: dicht zit het in de naad, open houdt het de platen bij elkaar. */
  private spleten(D: Kaftdoos, t: number, basis: string): Blok3D[] {
    const buiten = this.vlakken.get("kast.scharnieren") ?? this.vlakken.get("kast.buiten");
    const binnen = this.vlakken.get("binnenlinnen") ?? buiten;
    const uit: Blok3D[] = [];
    for (const s of this.scharnieren)
      for (const id of [s.ouder ? this.scharnieren.find((q) => q.id === s.ouder)!.blokken[0]! : basis, s.blokken[0]!]) {
        const b = D.r.blokken.find((q) => q.id === id)!;
        const a = s.as.findIndex((v) => v) as 0 | 1 | 2;
        const L = b.max.map((v, i) => v - b.min[i]!);
        const d = L.indexOf(Math.min(...L)) as 0 | 1 | 2;
        const q = (3 - a - d) as 0 | 1 | 2;
        if (d === a) continue;
        const van = s.punt[q];
        const tot = van < b.min[q] - 0.05 ? b.min[q] : van > b.max[q] + 0.05 ? b.max[q] : null;
        if (tot === null || Math.abs(tot - van) > 3 * t) continue;
        const min: Vec3 = [...b.min];
        const max: Vec3 = [...b.max];
        min[q] = Math.min(van, tot) - 0.01;
        max[q] = Math.max(van, tot) + 0.01;
        const onder = Math.abs(s.punt[d] - b.min[d]) < Math.abs(s.punt[d] - b.max[d]);
        [min[d], max[d]] = onder ? [b.min[d] + 0.03, b.min[d] + 0.5] : [b.max[d] - 0.5, b.max[d] - 0.03];
        min[a] += 0.05;
        max[a] -= 0.05;
        const blok: Blok3D = { id: `spleet${uit.length}`, code: "spleet", groep: "kast", materiaal: "papier", volgt: id, min, max };
        const v = vlakkenVan(blok);
        const isBuiten = (f: Vlak3) => (onder ? f.normaal[d] < -0.5 : f.normaal[d] > 0.5);
        this.mesh(blok, buiten?.id ?? "kaal", v.filter(isBuiten), buiten);
        this.mesh(blok, binnen?.id ?? "kaal", v.filter((f) => !isBuiten(f)), binnen);
        uit.push(blok);
      }
    return uit;
  }

  private maat(v: Doosvlak | undefined) {
    return (v && this.bek.get(v.id)?.maat) || { breedte: 100, hoogte: 100 };
  }
  private mesh(blok: Tekenblok, k: string, vlakken: readonly Vlak3[], v: Doosvlak | undefined): THREE.Mesh {
    const p: number[] = [];
    const n: number[] = [];
    const u: number[] = [];
    const ix: number[] = [];
    for (const f of vlakken) {
      const o = p.length / 3;
      const as = papierAssen(f.normaal, v?.draai ?? 0);
      for (const q of f.punten) {
        p.push(...q);
        n.push(...f.normaal);
        u.push(...uvVanPunt(q, as, v?.midden ?? [0, 0, 0], this.maat(v)));
      }
      for (let i = 1; i < f.punten.length - 1; i++) ix.push(o, o + i, o + i + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2));
    g.setIndex(ix);
    const m = new THREE.Mesh(g, k === "pen" ? this.pen : k === "kaal" || !v ? this.kaal : this.bek.get(v.id)!.mat);
    m.matrixAutoUpdate = false;
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    m.userData = { deel: k === "pen" || k === "kaal" || !v ? null : `d:${v.id}` };
    this.g.add(m);
    this.meshes.push({ m, blok: blok.id });
    return m;
  }

  /** KC:KR7, PR2–PR4: het papier op een vlak: de hele scan op ware grootte, het midden op het midden van het vlak. */
  private stof(v: Doosvlak): void {
    let b = this.bek.get(v.id);
    if (!b) this.bek.set(v.id, (b = { mat: materiaal(), maat: { breedte: 100, hoogte: 100 } }));
    const { mat } = b;
    const info = v.papier === null ? null : this.stoffen.bron.info(v.papier);
    b.maat = (info && this.maatVan(info.id)) ?? { breedte: 100, hoogte: 100 };
    if (mat.userData.papier !== v.papier || !info) zetStof(mat, null, info?.kleur ?? v.kleur ?? KLEUREN.karton, info?.linnen ?? false);
    mat.userData.papier = v.papier;
    if (!info) return;
    void this.stoffen.haal(info.id).then((s) => {
      if (!s || mat.userData.papier !== v.papier) return;
      zetStof(mat, s.tex, info.kleur, info.linnen);
      this.herteken();
    });
  }
  vergeetStof(): void {
    for (const b of this.bek.values()) b.mat.userData.papier = undefined;
  }

  /** KC:RL8: het reliëf op de platen; alleen een vlak dat verandert, krijgt nieuwe driehoeken. */
  relief(S: Kaftontwerp, grof: boolean): void {
    this.diepst = {};
    for (const q of this.kaders.values()) {
      const l = S.relief.filter((r) => r.vlak === q.v.id);
      const staat = l.length ? JSON.stringify([l, S.reliefLaag, grof]) : "";
      if (staat !== q.staat) {
        q.staat = staat;
        if (q.mesh.geometry !== q.glad) q.mesh.geometry.dispose();
        if (l.length) this.reliefGeo(S, q, l, grof);
        else {
          q.mesh.geometry = q.glad;
          delete q.diep;
          q.uit = 0;
        }
      }
      if (q.diep !== undefined) this.diepst[q.v.id] = q.diep;
    }
  }
  private reliefGeo(S: Kaftontwerp, q: Kader, l: Kaftontwerp["relief"], grof: boolean): void {
    const k = q.v;
    const c = verdeel(l);
    const o = oppervlak({ x0: -k.l / 2, y0: -k.b / 2, x1: k.l / 2, y1: k.b / 2 }, c.laag, c.laag.length ? Math.min(S.reliefLaag, k.dikte) : S.reliefLaag, grof ? 0.8 : 0.35, c.hoog);
    const N = o.p.length / 3;
    const p = new Float32Array(N * 3);
    const n = new Float32Array(N * 3);
    const u = new Float32Array(N * 2);
    const v = this.vlakken.get(k.laag);
    const as = papierAssen(k.n, v?.draai ?? 0);
    const maat = this.maat(v);
    for (let i = 0; i < N; i++) {
      const [x, y, d] = [o.p[i * 3]!, o.p[i * 3 + 1]!, o.p[i * 3 + 2]!];
      const w = AS.map((j) => k.midden[j] + k.rechts[j] * x + k.boven[j] * y) as Vec3;
      for (const j of AS) {
        p[i * 3 + j] = w[j] - k.n[j] * d;
        n[i * 3 + j] = k.rechts[j] * o.n[i * 3]! + k.boven[j] * o.n[i * 3 + 1]! + k.n[j] * o.n[i * 3 + 2]!;
      }
      u.set(uvVanPunt(w, as, v?.midden ?? [0, 0, 0], maat), i * 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(n, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(u, 2));
    g.setIndex(new THREE.BufferAttribute(o.i, 1));
    q.mesh.geometry = g;
    q.diep = o.diepst;
    q.uit = c.hoog.length ? S.reliefLaag : 0;
  }

  plaat(id: string): Plaatvlak | null {
    return this.kaders.get(id)?.v ?? null;
  }
  /** Een punt van een vlak (x, y vanaf het midden) in de assen van het boek, in de stand van nu. */
  punt(k: Plaatvlak, x: number, y: number, uit = 0): P3 {
    const lokaal = AS.map((i) => k.midden[i] + k.rechts[i] * x + k.boven[i] * y + k.n[i] * uit) as Vec3;
    return new THREE.Vector3(...matPunt(this.matrices.get(k.blok) ?? EENHEID, lokaal)).applyMatrix4(this.g.matrix).toArray() as P3;
  }
  /** 0 = dicht, 1 = open. De platen gaan na elkaar open, de laatste het eerst (CH7). */
  stand(f: number): void {
    if (!this.D) return;
    const volgorde = [...new Set(this.scharnieren.map((s) => s.volgorde))].sort((a, b) => b - a);
    const M = (this.matrices = standMatrices(
      { blokken: this.blokken, scharnieren: this.scharnieren },
      { open: f, lades: {}, deksel: 0, scharnieren: Object.fromEntries(this.scharnieren.map((s) => [s.id, zacht(klem(f * volgorde.length - volgorde.indexOf(s.volgorde), 0, 1))])) },
    ));
    for (const { m, blok } of this.meshes) {
      m.matrix.set(...(M.get(blok) ?? EENHEID), 0, 0, 0, 1);
      m.matrixWorldNeedsUpdate = true;
    }
    const r: P3[] = [];
    for (const b of this.D.r.blokken) {
      const q = M.get(b.id) ?? EENHEID;
      for (let i = 0; i < 8; i++) r.push(new THREE.Vector3(...matPunt(q, [i & 1 ? b.max[0] : b.min[0], i & 2 ? b.max[1] : b.min[1], i & 4 ? b.max[2] : b.min[2]])).applyMatrix4(this.g.matrix).toArray() as P3);
    }
    for (const q of this.kaders.values()) if (q.uit) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) r.push(this.punt(q.v, (x * q.v.l) / 2, (y * q.v.b) / 2, q.uit));
    this.randen = r;
  }
  licht(deel: string | null, sterk: number, kleur: THREE.ColorRepresentation): void {
    for (const [k, b] of this.bek) {
      b.mat.emissive.set(kleur);
      b.mat.emissiveIntensity = `d:${k}` === deel ? sterk : 0;
    }
  }
}

/** De kern rondt het draaipunt af op 0,5; in 3D hoort het precies op de rand van de plaat. */
function klik(blokken: readonly Blok3D[], v: number, i: 0 | 1 | 2): number {
  let beste = v;
  let d = 0.6;
  for (const q of blokken)
    for (const w of [q.min[i], q.max[i]])
      if (Math.abs(w - v) < d) {
        d = Math.abs(w - v);
        beste = w;
      }
  return beste;
}
