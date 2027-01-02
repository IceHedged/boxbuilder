// KaftCraft: de brug tussen de staat en 3D: het toneel, het boek en de doos, de camera en de beweging van de schuiven.
import { untrack } from "svelte";
import { patroonMaat } from "../../boxbuilder/kern/papierlade";
import { werkbeeld } from "../../boxbuilder/ui/bibliotheekopslag.svelte";
import { themaGewijzigd, themaKleur } from "../../gedeeld/thema";
import { taal } from "../../i18n/taal.svelte";
import { getal } from "../../i18n";
import { Boek3D } from "../drie-d/boek";
import { Doos3D } from "../drie-d/doos";
import { Stoffen, type Stofbron } from "../drie-d/geometrie";
import { Toneel, ZOOM, type Camerastand, type P3 } from "../drie-d/toneel";
import { klem } from "../kern/omslag";
import { KANTEN, type Kaftvorm, type Kant } from "../kern/ontwerp";
import type { Kaftdoos } from "../kern/doos";
import { eenheidVan } from "../kern/reliefbewerken";
import type { Reliefvlak } from "../kern/reliefvlakken";
import { omtrekOp, opScherm, trekpunten, type Pijl } from "./pijlen";
import type { Kaftstaat, Rail } from "./staat.svelte";

export const RAILS: readonly Rail[] = ["voor", "achter", "doos"];
export type Zicht = "voor" | "rug" | "achter" | "boven" | "rechts";
const ZICHT: Record<Zicht, Omit<Camerastand, "zoom">> = {
  voor: { az: -104, el: 50, flip: 0 },
  rug: { az: -158, el: 24, flip: 0 },
  achter: { az: -76, el: 50, flip: 1 },
  boven: { az: -90, el: 89.5, flip: 0 },
  rechts: { az: -22, el: 24, flip: 0 },
};
export interface Maatlijn {
  a: [number, number];
  b: [number, number];
  tekst: string;
  x: number;
  y: number;
  w: number;
}
export const rustig = (): boolean => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

export class Kaftbeeld {
  /** Dicht = 0, open = 1. */
  p = $state<Record<Rail, number>>({ voor: 0, achter: 0, doos: 0 });
  speelt = $state<Record<Rail, -1 | 0 | 1>>({ voor: 0, achter: 0, doos: 0 });
  pijlen = $state.raw<Pijl[]>([]);
  maatlijnen = $state.raw<Maatlijn[]>([]);
  omtrek = $state.raw<[number, number][]>([]);
  private tn: Toneel | null = null;
  private boek: Boek3D | null = null;
  private doos: Doos3D | null = null;
  private stoffen: Stoffen;
  private getekend: Kaftdoos | null = null;
  private doel: Camerastand | null = null;
  private gevraagd = 0;
  private flitsTot = 0;
  private stoppen: (() => void)[] = [];

  constructor(private k: Kaftstaat) {
    const bron: Stofbron = {
      info: (id) => {
        const r = k.regel(id);
        return r ? { id: r.id, kleur: r.kleur, linnen: r.soort === "linnen" } : null;
      },
      beeld: async (id) => {
        const r = k.regel(id);
        const blob = r && (await werkbeeld(r.id));
        if (!r || !blob) return null;
        return { beeld: await createImageBitmap(blob, { imageOrientation: "flipY" }), ...patroonMaat(r) };
      },
    };
    this.stoffen = new Stoffen(bron);
  }
  /** Geeft false als 3D hier niet werkt. */
  start(doek: HTMLCanvasElement): boolean {
    try {
      this.tn = new Toneel(doek);
    } catch {
      return false;
    }
    this.stoffen.anisotropie = this.tn.gl.capabilities.getMaxAnisotropy();
    this.boek = new Boek3D(this.stoffen, this.vraag);
    this.doos = new Doos3D(this.stoffen, (id) => {
      const r = this.k.regel(id);
      return r ? patroonMaat(r) : null;
    }, this.vraag);
    this.tn.groep.add(this.boek.g, this.doos.g);
    this.stoppen.push(themaGewijzigd(() => {
      this.tn?.pasThemaToe();
      this.vraag();
    }));
    const kijker = new ResizeObserver(this.vraag);
    kijker.observe(doek);
    this.stoppen.push(() => kijker.disconnect());
    return true;
  }
  stop(): void {
    cancelAnimationFrame(this.gevraagd);
    for (const s of this.stoppen) s();
    this.boek?.vernietig();
    this.doos?.vernietig();
    this.stoffen.wis();
    this.tn?.vernietig();
    this.tn = this.boek = this.doos = null;
  }
  /** PR7, PR8: de papierlade is veranderd. */
  nieuweStoffen(): void {
    this.stoffen.wis();
    this.boek?.vergeetStof();
    this.doos?.vergeetStof();
    this.getekend = null;
  }

  /** Het model opnieuw uit de staat (wordt geroepen in een effect). */
  werkBij(): void {
    const { k, boek, doos, tn } = this;
    const { S, m, inst, garen, blik, vlak, sel } = k;
    const D = blik === "boek" ? null : k.doos;
    if (!boek || !doos || !tn || !garen) return;
    boek.grof = k.sleept;
    // alleen het ontwerp en de keuze maken het model opnieuw, niet de stand van de schuiven
    boek.bouw(S, m, inst, garen);
    if (D && D !== this.getekend) doos.bouw(D);
    this.getekend = D ?? this.getekend;
    if (D) doos.relief(S, k.sleept);
    // het boek ligt op dit vlak: dan even weg, zodat het reliëf te zien is
    const opBodem = blik === "samen" && sel === "relief" && !!vlak?.doos?.binnen && /^(A1|P2)$/.test(vlak.doos.blok);
    boek.g.visible = blik !== "doos" && !opBodem;
    doos.g.visible = !!D;
    untrack(() => {
      const diepst = { ...boek.diepst, ...(D ? doos.diepst : {}) };
      if (JSON.stringify(diepst) !== JSON.stringify(k.diepst)) k.diepst = diepst;
      this.zetStanden();
    });
  }
  railAan(q: Rail): boolean {
    return q === "doos" ? this.k.blik !== "boek" && !!this.k.doos : this.k.blik === "boek" && this.k.S.sch[q].soort !== "geen";
  }
  /** KC:KR9: ligt een Notebook-kant open of omgeslagen, dan is de andere kant dicht. */
  zetStand(q: Rail, v: number): void {
    this.p[q] = v;
    if (q !== "doos") {
      const a: Kant = q === "voor" ? "achter" : "voor";
      const { sch } = this.k.S;
      if (v > 0.001 && this.p[a] && (sch.voor.soort === "notebook" || sch.achter.soort === "notebook")) {
        this.p[a] = 0;
        this.speelt[a] = 0;
      }
    }
    this.zetStanden();
  }
  speel(q: Rail): void {
    if (rustig()) this.zetStand(q, this.p[q] > 0.5 ? 0 : 1);
    else this.speelt[q] = this.speelt[q] ? 0 : this.p[q] > 0.5 ? -1 : 1;
    this.vraag();
  }
  /** Ga naar open (1) of dicht (0), met een beweging als dat mag (KC:UI6). */
  naar(q: Rail, v: 0 | 1): void {
    if (rustig()) this.zetStand(q, v);
    else this.speelt[q] = Math.abs(this.p[q] - v) < 0.01 ? 0 : v ? 1 : -1;
    this.vraag();
  }
  allesDicht(): void {
    this.p = { voor: 0, achter: 0, doos: this.p.doos };
    this.speelt = { voor: 0, achter: 0, doos: 0 };
  }
  private zetStanden(): void {
    const { k, boek, doos, tn } = this;
    if (!boek || !doos || !tn) return;
    for (const q of KANTEN) if (k.S.sch[q].soort === "geen") this.p[q] = this.speelt[q] = 0;
    // KC:KD8: in "Boek in doos" is het boek dicht
    boek.stand(k.blik === "boek" ? { voor: this.p.voor, achter: this.p.achter } : { voor: 0, achter: 0 });
    const r: P3[] = [];
    if (k.blik !== "doos") r.push(...boek.randen);
    if (doos.g.visible) {
      doos.stand(this.p.doos);
      r.push(...doos.randen);
    }
    if (r.length) tn.randen = r;
    this.vraag();
  }

  // ── de camera ──────────────────────────────────────────────────────────────────────────────────────────────────

  zicht(z: Zicht): void {
    this.doel = { ...ZICHT[z], zoom: 1 };
    this.vraag();
  }
  passend(): void {
    if (this.tn) this.doel = { ...this.tn.stand, zoom: 1 };
    this.vraag();
  }
  draai(dx: number, dy: number): void {
    if (!this.tn) return;
    this.doel = null;
    const s = this.tn.stand;
    this.tn.stand = { ...s, az: s.az - dx * 0.4, el: klem(s.el + dy * 0.35, -89.5, 89.5) };
    this.vraag();
  }
  schuif(dx: number, dy: number): void {
    if (!this.tn) return;
    this.doel = null;
    this.tn.pan = [this.tn.pan[0] - dx / this.tn.schaal, this.tn.pan[1] + dy / this.tn.schaal];
    this.vraag();
  }
  /** Zoomen naar het punt onder de muis (mx, my vanaf het midden van het doek). */
  zoom(factor: number, mx = 0, my = 0): void {
    const tn = this.tn;
    if (!tn) return;
    this.doel = null;
    const z0 = tn.stand.zoom;
    const z1 = klem(z0 * factor, ...ZOOM);
    const s = (1 / tn.schaal) * (1 - z0 / z1);
    tn.stand = { ...tn.stand, zoom: z1 };
    tn.pan = z1 > 1 ? [tn.pan[0] + mx * s, tn.pan[1] - my * s] : [0, 0];
    this.vraag();
  }
  /** Draai het model zo dat het vlak te zien is, en open of sluit de doos. */
  kijkNaar(q: Reliefvlak | null): void {
    if (!q) return;
    const d = q.doos;
    const zicht: Zicht = q.veld ? q.veld.zijde : !d || d.binnen || /^(K3|P3|F\d)$/.test(d.blok) ? "voor" : /^(K2|S1)$/.test(d.blok) ? "rug" : d.blok === "S2" ? "rechts" : "achter";
    this.zicht(zicht);
    if (this.k.blik === "boek") {
      for (const a of KANTEN) if (this.p[a]) this.naar(a, 0);
    } else this.naar("doos", q.veld ? (q.veld.zijde === "voor" ? 1 : this.p.doos > 0.5 ? 1 : 0) : d!.binnen ? 1 : 0);
  }

  // ── tekenen ────────────────────────────────────────────────────────────────────────────────────────────────────

  flits(): void {
    this.flitsTot = performance.now() + 700;
    this.vraag();
  }
  vraag = (): void => {
    if (!this.gevraagd) this.gevraagd = requestAnimationFrame(() => this.teken());
  };
  private beweegCamera(): boolean {
    const { tn, doel } = this;
    if (!tn || !doel) return false;
    const stil = rustig();
    const e = stil ? 1 : 0.16;
    const s = { ...tn.stand };
    let ver = 0;
    for (const as of ["az", "el", "zoom", "flip"] as const) {
      let d = doel[as] - s[as];
      if (as === "az") d = ((((d + 540) % 360) + 360) % 360) - 180; // de korte weg
      s[as] += d * e;
      ver += Math.abs(d);
    }
    tn.stand = s;
    tn.pan = [tn.pan[0] * (1 - e), tn.pan[1] * (1 - e)];
    if (ver < 0.05 || stil) {
      tn.stand = doel;
      tn.pan = [0, 0];
      this.doel = null;
      return false;
    }
    return true;
  }
  private teken(): void {
    this.gevraagd = 0;
    const { tn, boek, doos, k } = this;
    if (!tn || !boek || !doos || !boek.ops) return;
    let door = this.beweegCamera();
    for (const q of RAILS) {
      const r = this.speelt[q];
      if (!r) continue;
      const duur = q === "doos" || k.S.sch[q].soort === "notebook" ? 4.2 : 2.4;
      const v = klem(this.p[q] + r / 60 / duur, 0, 1);
      if (v <= 0 || v >= 1) this.speelt[q] = 0;
      this.zetStand(q, v);
      door = true;
    }
    const rest = this.flitsTot - performance.now();
    const [deel, sterk] = rest > 0 ? [k.sel, 0.55 * klem(rest / 700, 0, 1)] : [k.boven, 0.22];
    const rood = themaKleur("--vermiljoen");
    boek.licht(deel, sterk, rood);
    doos.licht(deel, sterk, rood);
    if (rest > 0) door = true;
    const { clientWidth: w, clientHeight: h } = tn.doek;
    tn.metRaster = k.raster;
    if (tn.teken([h * 0.07, 74, w * 0.08])) {
      this.pijlen = trekpunten(k, boek, doos, this.f).map((t) => opScherm(t, tn));
      this.omtrek = this.pijlen.some((q) => q.veld.startsWith("r.") && q.zichtbaar) ? omtrekOp(k, boek, doos).map((q) => tn.punt(q)) : [];
      this.maatlijnen = k.maten ? this.meet() : [];
    }
    if (door) this.vraag();
  }
  private f = (v: number): string => getal(taal.huidig, Math.round(v * 10) / 10);
  /** De maatlijnen: het boek, of de dichte doos van buiten. */
  private meet(): Maatlijn[] {
    const { tn, k, doos } = this;
    if (!tn || !doos) return [];
    const { m, S } = k;
    const uit = 9;
    const l: [P3, P3, number][] = [];
    if (k.blik === "boek") {
      const z = m.T + m.c;
      l.push([[m.W, m.y0 - uit, z], [0, m.y0 - uit, z], m.W], [[-uit, 0, z], [-uit, m.H, z], m.H], [[-uit * 0.6, m.y0 - 2, 0], [-uit * 0.6, m.y0 - 2, m.T], m.T]);
      if (this.p.voor < 0.02) for (const d of m.keten.voor) if (d.kneep) l.push([[d.a, m.y1 + uit * 0.7, z], [d.b, m.y1 + uit * 0.7, z], d.b - d.a]);
    } else if (k.doos && this.p.doos < 0.02) {
      const q = doos.randen;
      const a = [0, 1, 2].map((i) => Math.min(...q.map((v) => v[i]!))) as P3;
      const b = [0, 1, 2].map((i) => Math.max(...q.map((v) => v[i]!))) as P3;
      const u = k.doos.r.buitenmaat;
      const clam = S.doos.soort === "clamshell";
      l.push(
        [[b[0], a[1] - uit, a[2]], [a[0], a[1] - uit, a[2]], clam ? u.breedte : u.lengte],
        [[a[0] - uit, a[1], b[2]], [a[0] - uit, b[1], b[2]], clam ? u.lengte : u.breedte],
        [[b[0] + 2, a[1] - 2, a[2]], [b[0] + 2, a[1] - 2, b[2]], u.hoogte],
      );
    }
    return l.map(([p, q, v]) => {
      const a = tn.punt(p);
      const b = tn.punt(q);
      const tekst = this.f(v);
      const w = tekst.length * 8 + 12;
      // is de lijn te kort voor haar getal, dan staat het ernaast
      const krap = Math.hypot(a[0] - b[0], a[1] - b[1]) < w + 8;
      const naast = krap && Math.abs(a[0] - b[0]) < 14;
      return { a, b, tekst, w, x: (a[0] + b[0]) / 2 - (naast ? w / 2 + 8 : 0), y: (a[1] + b[1]) / 2 - (krap && !naast ? 15 : 0) };
    });
  }

  // ── kiezen ─────────────────────────────────────────────────────────────────────────────────────────────────────

  /** Het deel op deze plaats van het doek. Met papier op het penseel telt de draad niet: het papier ligt eronder. */
  deelOp(x: number, y: number): string | null {
    const { k, tn } = this;
    const p = k.penseel;
    const d = tn?.raak(x, y, p && p.soort !== "garen" ? ["garen"] : [])?.deel ?? null;
    return d && p?.soort === "garen" && !d.startsWith("d:") ? "garen" : d;
  }
  /** Het vlak en de kleinste vorm op deze plaats (KC:RL15: een klik in 3D kiest de groep). */
  reliefOp(x: number, y: number): { vlak: string; ids: number[] } | null {
    const { k, tn, doos } = this;
    const h = tn?.raak(x, y);
    if (!h || !doos) return null;
    let vlak: string;
    let p: [number, number];
    if (h.vlak) {
      const v = doos.plaat(h.vlak)!;
      const d = h.punt.toArray().map((w, i) => w - v.midden[i]!);
      const op = (as: readonly number[]) => d[0]! * as[0]! + d[1]! * as[1]! + d[2]! * as[2]!;
      vlak = v.id;
      p = [op(v.rechts), op(v.boven)];
    } else if (h.uv && ["voor", "achter", "strook", "hoek"].includes(h.deel)) {
      const zijde = h.uv.x < 0 ? "achter" : "voor";
      const s = Math.abs(h.uv.x);
      const q = k.vlakken.find((w) => w.veld?.zijde === zijde && s >= w.veld.a && s <= w.veld.e);
      if (!q?.veld) return null;
      vlak = q.id;
      p = [(s - q.veld.mid) * q.veld.kant, h.uv.y - q.veld.y];
    } else return null;
    if (!k.vlakken.some((q) => q.id === vlak)) return null;
    const in_ = (r: Kaftvorm) => {
      const a = (-(r.draai ?? 0) * Math.PI) / 180;
      const dx = p[0] - r.x;
      const dy = p[1] - r.y;
      return Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) <= r.l / 2 && Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) <= r.b / 2;
    };
    const r = k.S.relief.filter((q) => q.vlak === vlak && in_(q)).sort((a, b) => a.l * a.b - b.l * b.b)[0];
    return { vlak, ids: eenheidVan(k.S.relief, r) };
  }
  /** KC:KB11: tijdens het slepen staat de camera stil. */
  zetVast(aan: boolean): void {
    if (this.tn) this.tn.vast = aan ? this.tn.randen : null;
    this.vraag();
  }
  foto(): string | null {
    return this.tn?.doek.toDataURL("image/png") ?? null;
  }
  /** Voor de tests: een plaats op het doek waar dit deel te zien is, in px. */
  zoekDeel(deel: string): [number, number] | null {
    const tn = this.tn;
    if (!tn) return null;
    const { clientWidth: w, clientHeight: h } = tn.doek;
    for (let y = 20; y < h - 90; y += 12) for (let x = 20; x < w - 20; x += 12) if ([[0, 0], [5, 0], [0, 5], [5, 5]].every(([a, b]) => tn.raak(x + a!, y + b!)?.deel === deel)) return [x + 2, y + 2];
    return null;
  }
}
