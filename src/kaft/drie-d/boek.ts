// KaftCraft: het boek in 3D: kaft, boekblok, kadogire en draad. `bouw` maakt de vorm uit het ontwerp; een andere stand
// verandert alleen de plaats van de kaft. De maten komen uit de kern. Alle maten in mm.
import * as THREE from "three";
import { oppervlak, verdeel } from "../../boxbuilder/kern/bouwstenen/relief";
import type { Instance } from "../../stab/kern/patroon";
import { draadmaten } from "../kern/doos";
import { buis, draadpaden, type Draadpaden } from "../kern/draadloop";
import type { Garen } from "../kern/garen";
import type { KadogireUitslag } from "../kern/kadogire";
import { kadogireVan, kaftvelden, type Kaftmaten } from "../kern/maten";
import { hoekenVan, standVan, type Kaftpunt, type Keten, type Standfunctie } from "../kern/omslag";
import { stofVan, type Kaftontwerp, type Kant, type Stofdeel } from "../kern/ontwerp";
import { draadGeo, gatenGeo } from "./draad";
import { KLEUREN, materiaal, vlakkenGeo, zetStof, type Stoffen, type Vlakstuk } from "./geometrie";
import { maakHuid, type Huiddeel, type Huidlijst, type Reliefhuid } from "./huid";
import type { P3 } from "./toneel";

export type Boekdeel = Stofdeel | "garen" | "blok";
const DELEN: readonly Boekdeel[] = ["voor", "achter", "strook", "hoek", "schut", "kado", "blok", "garen"];
const HUIDDELEN: readonly Huiddeel[] = ["voor", "achter", "strook", "hoek", "schut"];
export type Kaftstand = Record<Kant, number>;

/** De snede van het boekblok: dunne lijnen voor de bladen. */
function bladen(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 8;
  c.height = 512;
  const x = c.getContext("2d")!;
  let z = 7;
  const kans = () => (z = (z * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 512; i++) {
    const d = i % 6 < 1 ? 0.72 : 0.92 + kans() * 0.08;
    x.fillStyle = `rgb(${d * 255},${d * 254},${d * 250})`;
    x.fillRect(0, i, 8, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
/** Een zacht donker rondje voor een gat. */
function gatbeeld(): THREE.CanvasTexture {
  const g = document.createElement("canvas");
  g.width = g.height = 64;
  const c = g.getContext("2d")!;
  const v = c.createRadialGradient(32, 32, 6, 32, 32, 31);
  v.addColorStop(0, "rgba(12,9,6,1)");
  v.addColorStop(0.62, "rgba(18,14,10,.95)");
  v.addColorStop(1, "rgba(20,16,12,0)");
  c.fillStyle = v;
  c.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(g);
}

interface Kaftdeel {
  D: Huidlijst;
  geo: THREE.BufferGeometry;
}
interface Kaft {
  kant: 1 | -1;
  naam: Kant;
  keten: Keten;
  stukken: Kaftdeel[];
}

export class Boek3D {
  readonly g = new THREE.Group();
  private mat = Object.fromEntries(DELEN.map((k) => [k, materiaal()])) as Record<Boekdeel, THREE.MeshPhysicalMaterial>;
  private matGat = new THREE.MeshBasicMaterial({ map: gatbeeld(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  private mesh = new Map<string, THREE.Mesh>();
  private kaften: Kaft[] = [];
  private reliefzak = new Map<string, Reliefhuid & { id: string }>();
  private draadId = "";
  private S!: Kaftontwerp;
  private m!: Kaftmaten;
  private kado: KadogireUitslag | null = null;
  private p: Kaftstand = { voor: 0, achter: 0 };
  /** De plaats van een punt van de kaft in de stand van nu. */
  ops!: Record<Kant, Standfunctie>;
  randen: P3[] = [];
  /** KC:RL9: hoe diep de bekleding komt, per vlak. */
  diepst: Record<string, number> = {};
  draad: Draadpaden | null = null;
  /** Grovere driehoeken tijdens het slepen. */
  grof = false;

  constructor(private stoffen: Stoffen, private herteken: () => void) {
    this.mat.garen.roughness = 0.6;
    this.mat.garen.specularIntensity = 0.6;
    this.mat.garen.color.set(KLEUREN.garen);
    this.mat.blok.map = bladen();
  }
  vernietig(): void {
    for (const m of this.mesh.values()) m.geometry.dispose();
    for (const m of [...Object.values(this.mat), this.matGat]) {
      m.map?.dispose();
      m.dispose();
    }
  }

  private zet(naam: string, deel: Boekdeel | null, geo: THREE.BufferGeometry | null, mat?: THREE.Material): THREE.Mesh | null {
    const oud = this.mesh.get(naam);
    if (oud) {
      oud.geometry.dispose();
      this.g.remove(oud);
      this.mesh.delete(naam);
    }
    if (!geo || !mat) return null;
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = deel !== null;
    m.userData.deel = deel;
    m.frustumCulled = false;
    this.mesh.set(naam, m);
    this.g.add(m);
    return m;
  }

  /** KC:RL8, KC:RL17: het oppervlak van het reliëf op de borden van één kant. Alleen een vlak dat verandert, rekent opnieuw. */
  private relief(q: Kant): Reliefhuid[] {
    const { S, m } = this;
    const uit: Reliefhuid[] = [];
    for (const v of kaftvelden(S, m).filter((x) => x.zijde === q)) {
      const l = S.relief.filter((r) => r.vlak === v.id);
      delete this.diepst[v.id];
      if (!l.length) continue;
      const id = JSON.stringify([l, v, S.reliefLaag, S.c, this.grof]);
      let zak = this.reliefzak.get(v.id);
      if (zak?.id !== id) {
        const d = verdeel(l);
        const op = (c: [number, number][][]) => c.map((p) => p.map(([x, y]): [number, number] => [v.mid + x * v.kant, v.y + y]));
        const c = op(d.laag);
        const h = op(d.hoog);
        const punten = [...c, ...h].flat();
        const ruim = h.length ? Math.max(2, S.reliefLaag * 1.4 + 0.4) : 2;
        const grens = (as: 0 | 1, f: (...n: number[]) => number) => punten.reduce((w, p) => f(w, p[as]), punten[0]![as]);
        const R = { x0: Math.max(v.a + 0.5, grens(0, Math.min) - ruim), y0: Math.max(m.y0 + 0.5, grens(1, Math.min) - ruim), x1: Math.min(v.e - 0.5, grens(0, Math.max) + ruim), y1: Math.min(m.y1 - 0.5, grens(1, Math.max) + ruim) };
        zak = { id, R, vlak: oppervlak(R, c, c.length ? Math.min(S.reliefLaag, S.c) : S.reliefLaag, this.grof ? 0.8 : 0.35, h) };
        this.reliefzak.set(v.id, zak);
      }
      this.diepst[v.id] = zak.vlak.diepst;
      uit.push(zak);
    }
    return uit;
  }

  /** De vorm uit het ontwerp. `S` is een gewone kopie (geen staat van Svelte). */
  bouw(S: Kaftontwerp, m: Kaftmaten, inst: Instance, garen: Garen): void {
    this.S = S;
    this.m = m;
    this.kaften = ([[1, "voor"], [-1, "achter"]] as const).map(([kant, naam]) => this.kaft(kant, naam));
    this.zet("blok", "blok", this.blokGeo(), this.mat.blok);
    this.mat.blok.color.set(S.blok);
    this.kado = S.kado ? kadogireVan(S, m.H) : null;
    this.zet("kado", "kado", this.kado && this.kadoGeo(this.kado), this.mat.kado);
    const id = JSON.stringify([inst.name, inst.spine, m.d, m.T, m.c, m.o, garen.id, garen.lengte, !!inst.hidden_knot, inst.holes, inst.lines, inst.wraps, inst.weave]);
    if (id !== this.draadId) {
      this.draadId = id;
      const maten = draadmaten(m);
      this.draad = draadpaden(inst, maten);
      this.zet("garen", "garen", draadGeo(buis(this.draad.paden, m.d / 2, garen.lengte)), this.mat.garen);
      this.zet("gat", null, gatenGeo(this.draad, m.d, maten.zv, maten.za), this.matGat);
    }
    void this.garen(garen);
    this.stofOp();
    this.stand(this.p);
  }

  private kaft(kant: 1 | -1, naam: Kant): Kaft {
    const { m } = this;
    const keten = m.keten[naam];
    const huid = maakHuid(keten, { c: m.c, kant, plat: naam, y0: m.y0, y1: m.y1, strook: m.linnen[naam], hoek: m.hoek, relief: this.relief(naam) });
    const stukken: Kaftdeel[] = [];
    for (const k of HUIDDELEN) {
      const D = huid.get(k);
      if (!D) {
        this.zet(k + kant, null, null);
        continue;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(D.v.length * 3), 3));
      geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(D.v.length * 3), 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(D.uv.flat(), 2));
      // de draairichting volgt uit de vlakke maten: die is in elke stand gelijk
      const idx: number[] = [];
      for (let t = 0; t < D.i.length; t += 3) {
        const [i0, i1, i2] = [D.i[t]!, D.i[t + 1]!, D.i[t + 2]!];
        const [a, b, e] = [D.v[i0]!, D.v[i1]!, D.v[i2]!];
        // in een reliëf kan de normaal van één punt schuiner staan dan het vlak
        const n = Math.abs(a[5]) > 0.3 ? [0, 0, Math.sign(a[5])] : [a[3], a[4], a[5]];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const;
        const v = [e[0] - a[0], e[1] - a[1], e[2] - a[2]] as const;
        const s = ((u[1] * v[2] - u[2] * v[1]) * n[0]! + (u[2] * v[0] - u[0] * v[2]) * n[1]! + (u[0] * v[1] - u[1] * v[0]) * n[2]!) * kant;
        if (s < 0) idx.push(i0, i2, i1);
        else idx.push(i0, i1, i2);
      }
      geo.setIndex(idx);
      this.zet(k + kant, k, geo, this.mat[k]);
      stukken.push({ D, geo });
    }
    return { kant, naam, keten, stukken };
  }

  private blokGeo(): THREE.BufferGeometry {
    const { T, H } = this.m;
    const w = this.S.W;
    const L = (a: number) => (a * 8) / 60;
    const uit: Vlakstuk[] = [[T - 0.02, 1], [0.02, -1]].map(([z, n]) => ({ punten: [[0, 0, z!, 0.5, 0.052], [w, 0, z!, 0.5, 0.052], [w, H, z!, 0.5, 0.052], [0, H, z!, 0.5, 0.052]], normaal: [0, 0, n!] }));
    for (const y of [0, H]) uit.push({ punten: [[0, y, 0, 0, 0], [w, y, 0, L(w), 0], [w, y, T, L(w), T / 10], [0, y, T, 0, T / 10]], normaal: [0, y ? 1 : -1, 0] });
    for (const x of [0, w]) uit.push({ punten: [[x, 0, 0, 0, 0], [x, H, 0, L(H), 0], [x, H, T, L(H), T / 10], [x, 0, T, 0, T / 10]], normaal: [x ? 1 : -1, 0, 0] });
    return vlakkenGeo(uit);
  }

  /** KC:KR6: rugvlak, kopvlak en twee flappen op het blok, met de maten van de uitslag. */
  private kadoGeo(G: KadogireUitslag): THREE.BufferGeometry {
    const { T, H } = this.m;
    const e = 0.07;
    const f: Vlakstuk[] = [];
    for (const r of [1, -1] as const) {
      const Y = (a: number) => (r > 0 ? H - a : a);
      const yk = Y(-e);
      const n = (y: number) => G.y0 + y; // in de uitslag is y0 de vouw tussen rug en kop
      const boven = T + e * 0.4;
      const onder = -e * 0.4;
      f.push(
        { punten: [[-e, yk, 0, G.x1, -n(0)], [-e, yk, T, G.x0, -n(0)], [-e, Y(G.L), T, G.x0, -n(G.L)], [-e, Y(G.L), 0, G.x1, -n(G.L)]], normaal: [-1, 0, 0] },
        { punten: [[-e, yk, 0, G.x1, -G.y0], [-e, yk, T, G.x0, -G.y0], [G.D, yk, T, G.x0, -G.yH], [G.D, yk, 0, G.x1, -G.yH]], normaal: [0, r, 0] },
        { punten: [[-e, yk, boven, G.x0, -n(0)], [G.D, yk, boven, 0, -n(0)], [G.D, Y(G.L), boven, 0, -n(G.L)], [-e, Y(G.L), boven, G.x0, -n(G.L)]], normaal: [0, 0, 1] },
        { punten: [[-e, yk, onder, G.x1, -n(0)], [G.D, yk, onder, G.W, -n(0)], [G.D, Y(G.L), onder, G.W, -n(G.L)], [-e, Y(G.L), onder, G.x1, -n(G.L)]], normaal: [0, 0, -1] },
      );
    }
    return vlakkenGeo(f);
  }

  // ── het materiaal ──────────────────────────────────────────────────────────────────────────────────────────────

  /** KC:KR7: het papier op alle delen; het midden van het beeld ligt op het midden van het onderdeel. */
  stofOp(): void {
    const { S, m } = this;
    const y = m.H / 2;
    const s = m.linnen;
    void this.stof("voor", [(s.voor + m.W) / 2, y]);
    void this.stof("achter", [-(s.achter + m.W) / 2, y], true);
    void this.stof("schut", [-m.W / 2, y]);
    if (S.strook) void this.stof("strook", [s.voor / 2, y]);
    if (S.hoek) void this.stof("hoek", [m.W, y]);
    if (this.kado) void this.stof("kado", [this.kado.W / 2, -this.kado.H / 2]);
  }
  private async stof(k: Stofdeel, midden: [number, number], linksaf = false): Promise<void> {
    const ref = stofVan(this.S, k);
    const m = this.mat[k];
    const info = ref.id === null ? null : this.stoffen.bron.info(ref.id);
    const wil = JSON.stringify([ref, midden, info]);
    if (m.userData.wil === wil) return;
    m.userData.wil = wil;
    if (m.userData.papier !== ref.id || !info) zetStof(m, null, info?.kleur ?? KLEUREN.effen[k], info?.linnen ?? false);
    m.userData.papier = ref.id;
    m.userData.eigen = true;
    this.herteken();
    if (!info) return;
    const s = await this.stoffen.haal(info.id);
    if (!s || m.userData.wil !== wil) return;
    const t = s.tex.clone();
    t.repeat.set(1 / s.b.breedte, 1 / s.b.hoogte);
    t.rotation = (ref.draai * Math.PI) / 180;
    const c = Math.cos(t.rotation);
    const n = Math.sin(t.rotation);
    const X = midden[0] + ref.dx * (linksaf ? -1 : 1);
    const Y = midden[1] + ref.dy;
    t.offset.set(0.5 - (c * X + n * Y) / s.b.breedte, 0.5 - (-n * X + c * Y) / s.b.hoogte);
    zetStof(m, t, info.kleur, info.linnen);
    this.herteken();
  }
  /** De papierlade is veranderd: alles opnieuw. */
  vergeetStof(): void {
    for (const k of DELEN) delete this.mat[k].userData.wil;
  }
  private async garen(g: Garen): Promise<void> {
    const m = this.mat.garen;
    if (m.userData.wil === g.beeld) return;
    m.userData.wil = g.beeld;
    const laad = async (src: string, kleur: boolean) => {
      const t = await new THREE.TextureLoader().loadAsync(src);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      if (kleur) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 16;
      return t;
    };
    try {
      const [a, b] = await Promise.all([laad(g.beeld, true), laad(g.normaal, false)]);
      if (m.userData.wil !== g.beeld) return;
      m.map?.dispose();
      m.normalMap?.dispose();
      m.map = a;
      m.normalMap = b;
      m.normalScale.set(1.1, 1.1);
      m.color.set("#ffffff");
      m.needsUpdate = true;
      this.herteken();
    } catch {
      // het beeld laadt niet: de effen kleur blijft
    }
  }

  // ── de stand ───────────────────────────────────────────────────────────────────────────────────────────────────

  stand(p: Kaftstand): void {
    const { m, S } = this;
    this.p = p;
    const r: P3[] = [];
    for (const y of [m.y0, m.y1]) for (const x of [-m.d, m.W]) for (const z of [-m.c - m.d, m.T + m.c + m.d]) r.push([x, y, z]);
    this.ops = Object.fromEntries(
      this.kaften.map((k) => [k.naam, standVan(k.keten, hoekenVan(S.sch[k.naam].soort, p[k.naam]), { c: m.c, h: m.h, klap: m.klap[k.naam] }, k.kant, k.kant > 0 ? m.T + m.c : -m.c)]),
    ) as Record<Kant, Standfunctie>;
    for (const k of this.kaften) {
      const op = this.ops[k.naam];
      for (const s of k.stukken) this.plaats(s, op);
      for (const d of k.keten)
        for (const s of [d.a, d.b]) {
          const q = op(s);
          for (const y of [m.y0, m.y1]) for (const n of [0, -m.c]) r.push([q.x + q.nx * n, y, q.z + q.nz * n]);
        }
    }
    // KC:RL13: een verhoogde vorm komt buiten de kaft: het boek ligt op de tafel op die vorm
    for (const v of kaftvelden(S, m))
      for (const w of S.relief)
        if (w.hoog && w.vlak === v.id) {
          const q = this.ops[v.zijde](v.mid + w.x * v.kant);
          r.push([q.x + q.nx * S.reliefLaag, v.y + w.y, q.z + q.nz * S.reliefLaag]);
        }
    this.randen = r;
  }
  private plaats(st: Kaftdeel, op: Standfunctie): void {
    const pos = st.geo.getAttribute("position") as THREE.BufferAttribute;
    const nor = st.geo.getAttribute("normal") as THREE.BufferAttribute;
    const zak = new Map<number, Kaftpunt>();
    st.D.v.forEach((v, i) => {
      let k = zak.get(v[0]);
      if (!k) zak.set(v[0], (k = op(v[0])));
      pos.setXYZ(i, k.x + k.nx * v[2], v[1], k.z + k.nz * v[2]);
      nor.setXYZ(i, v[3] * k.tx + v[5] * k.nx, v[4], v[3] * k.tz + v[5] * k.nz);
    });
    pos.needsUpdate = nor.needsUpdate = true;
  }
  /** De punten van de draad (x, y, z) voor de maat van de doos (KC:KD2). */
  draadpunten(): ArrayLike<number> {
    return this.mesh.get("garen")!.geometry.getAttribute("position").array;
  }
  licht(deel: string | null, sterk: number, kleur: THREE.ColorRepresentation): void {
    for (const k of DELEN) {
      this.mat[k].emissive.set(kleur);
      this.mat[k].emissiveIntensity = k === deel ? sterk : 0;
    }
  }
}
