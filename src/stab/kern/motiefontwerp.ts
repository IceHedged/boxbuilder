// Plan 0.7, S4 (lijst H): een motiefbestand (`<naam>_motif.json`) als ontwerp in de Studio: de motiefmodus
// (port van stabapp/app/motif_design.py). De lokale coördinaten (x = 0 op de middellijn) liggen op een denkbeeldige
// rug van 2 × xOrigin mm, zodat elk gereedschap, elke vangregel en elke stap gewoon werkt; xOrigin is een veelvoud
// van 10 mm. Bewerkbaar: gaten, lijnen, omslagen (kop/staart met "only"), weefregels, entry (getekend als knoop),
// exit, tie_local, het generatorblok, status en notities. Vergrendeld (grijs, ongewijzigd terug):
// rails, `{"prev": h}`-einden, lead-gaten en de weefregels die ernaar verwijzen, bruggen. Onbekende velden blijven.
import { kloonJson } from "./json";
import { renumber as hernummerMotief } from "./knippen";
import { Ontwerp, STUDIO_DEFAULTS, num, type P, type Toestand } from "./ontwerp";
import type { Omslag } from "./patroon";

const LIFTED = ["holes", "lines", "wraps", "weave", "wrap_first", "entry", "exit", "tie_local"];
const ORIGIN_STEP = 10.0;
const MARGIN_MM = 20.0;
type Obj = Record<string, unknown>;

const eigenLijn = (l: unknown[]) => l.every((e) => !(e && typeof e === "object"));
function refVergrendeld(r: unknown): boolean {
  if (Array.isArray(r)) return !eigenLijn(r);
  if (!r || typeof r !== "object") return true;
  const o = r as Obj;
  if ("wrap" in o) return typeof (o.wrap as unknown[])[0] === "object";
  if ("spine_wrap" in o) return typeof o.spine_wrap === "object";
  return true; // rail, brug, iets onbekends
}
const weefVergrendeld = (wv: Obj) => refVergrendeld(wv.over) || refVergrendeld(wv.under);
function schuif(r: unknown, dx: number): unknown {
  if (r && typeof r === "object" && !Array.isArray(r) && "wrap" in (r as Obj)) {
    const w = (r as Obj).wrap as [unknown, number];
    return { ...(r as Obj), wrap: [w[0], num(Number(w[1]) + dx)] };
  }
  return kloonJson(r);
}
const sleutelVan = (x: unknown) => JSON.stringify(x, Object.keys(x as object).sort());

export class MotiefOntwerp extends Ontwerp {
  header: Obj = {};
  motifRest: Obj = {};
  fileKeys: string[] = [];
  motifKeys: string[] = [];
  orig: { lines: unknown[][]; weave: Obj[] } = { lines: [], weave: [] };
  meta: { exit: number | null; tieStem: boolean; had: Record<string, boolean>; hadNotes: boolean } = { exit: null, tieStem: false, had: {}, hadNotes: false };
  xOrigin = 0;
  leadGaten: P[] = [];

  static vanMotief(mf0: Obj): MotiefOntwerp {
    const d = new MotiefOntwerp({});
    d.laad(mf0);
    return d;
  }

  pitch(): number {
    const p = ((this.header.generator as Obj | undefined)?.pitch ?? {}) as Obj;
    return Number(p.preferred || p.min || 30);
  }

  private laad(mf0: Obj) {
    const mf = kloonJson(mf0);
    const m = (mf.motif ?? {}) as Obj;
    this.fileKeys = Object.keys(mf);
    this.motifKeys = Object.keys(m);
    this.header = Object.fromEntries(Object.entries(mf).filter(([k]) => k !== "motif"));
    this.motifRest = Object.fromEntries(Object.entries(m).filter(([k]) => !LIFTED.includes(k)));
    const lines = [...((m.lines as unknown[][]) ?? [])];
    const weave = [...((m.weave as Obj[]) ?? [])];
    this.orig = { lines, weave };
    this.meta = { exit: (m.exit as number) ?? null, tieStem: m.tie_local === "stem", had: Object.fromEntries(LIFTED.map((k) => [k, k in m])), hadNotes: "notes" in mf };
    const H = Object.entries((m.holes as Record<string, number[]>) ?? {}).map(([k, v]) => [Number(k), [Number(v[0]), Number(v[1])] as P] as const);
    const lead = Object.values((((m.lead as Obj | undefined)?.holes ?? {}) as Record<string, number[]>)).map((v) => [Number(v[0]), Number(v[1])] as P);
    const pts = ((m.wraps as Omslag[]) ?? []).filter((w) => w.kind === "angled" || w.kind === "bridge").map((w) => Math.abs(Number(w.point ?? 0)));
    const reach = Math.max(0, ...H.map(([, [x]]) => Math.abs(x)), ...lead.map(([x]) => Math.abs(x)), ...pts);
    const o = Math.ceil((reach + this.pitch() + MARGIN_MM) / ORIGIN_STEP) * ORIGIN_STEP;
    this.xOrigin = o;
    const ys = [...H.map(([, [, y]]) => y), ...lead.map(([, y]) => y)];
    const depth = Math.max(40.0, Math.ceil(((ys.length ? Math.max(...ys) : 0) + 10) / 5) * 5);
    this.holes = new Map(H.map(([k, [x, y]]) => [k, [x + o, y] as P]));
    this.leadGaten = lead.map(([x, y]) => [x + o, y]);
    this.lines = lines.filter(eigenLijn).map((l) => [Number(l[0]), Number(l[1])]);
    this.wraps = ((m.wraps as Omslag[]) ?? []).map((w) => {
      const w2 = kloonJson(w);
      if (w2.kind === "angled" || w2.kind === "bridge") {
        if (!("point" in w2)) w2._nopoint = true;
        w2.point = num(Number(w2.point ?? 0) + o);
      }
      return w2;
    });
    this.knot = (m.entry as number) ?? null;
    const tl = m.tie_local;
    this.tie = Array.isArray(tl) ? [Number(tl[0]), Number(tl[1])] : null;
    this.pattern = {
      name: mf.name ?? "motif",
      title: mf.title ?? mf.name ?? "motif",
      status: mf.status ?? "draft",
      spine: 2 * o,
      grid: mf.grid ?? 5,
      block: 5,
      weave: weave.filter((wv) => !weefVergrendeld(wv)).map((wv) => ({ ...wv, over: schuif(wv.over, o), under: schuif(wv.under, o) })),
    };
    if ("wrap_first" in m) this.pattern.wrap_first = [...(m.wrap_first as number[])];
    if ("notes" in mf) this.pattern.notes = kloonJson(mf.notes);
    this.studio = { ...STUDIO_DEFAULTS, grid: Number(mf.grid ?? 5) || 5, depth };
    this.editable = true;
  }

  override get title() {
    return (this.header.title as string) ?? (this.header.name as string) ?? "motif";
  }
  override get name() {
    return (this.header.name as string) ?? "motif";
  }
  lokaleX(x: number) {
    return num(x - this.xOrigin);
  }

  override vergrendeld(): Record<string, number> {
    const out: Record<string, number> = {};
    const prev = this.orig.lines.filter((l) => !eigenLijn(l)).length;
    if (prev) out["prev lines"] = prev;
    const rails = ((this.motifRest.rails as unknown[]) ?? []).length;
    if (rails) out.rails = rails;
    if (this.leadGaten.length) out["lead holes"] = this.leadGaten.length;
    const bruggen = this.wraps.filter((w) => w.kind === "bridge").length;
    if (bruggen) out.bridges = bruggen;
    return out;
  }

  /** Gaten waar vergrendelde delen naar verwijzen: rails, prev-lijnen, vergrendelde weefregels. */
  override vergrendeldeGaten(): Set<number> {
    const s = super.vergrendeldeGaten();
    for (const l of this.orig.lines) if (!eigenLijn(l)) for (const e of l) if (!(e && typeof e === "object")) s.add(Number(e));
    for (const r of (this.motifRest.rails as number[][]) ?? []) s.add(Number(r[0]));
    for (const wv of this.orig.weave)
      if (weefVergrendeld(wv))
        for (const r of [wv.over, wv.under]) {
          if (Array.isArray(r)) for (const e of r) if (!(e && typeof e === "object")) s.add(Number(e));
        }
    return new Set([...s].filter((h) => this.holes.has(h)));
  }

  /** H1: grijs en alleen-lezen: de buurkopieën op ± pitch, rails en prev-lijnen (gestreept), lead-gaten. */
  overlay(): { gaten: P[]; lijnen: [P, P][]; gestreept: [P, P][] } {
    const p = this.pitch();
    const gaten: P[] = [];
    const lijnen: [P, P][] = [];
    const gestreept: [P, P][] = [];
    for (const dx of [-p, p]) {
      for (const [x, y] of this.holes.values()) gaten.push([x + dx, y]);
      for (const [a, b] of this.lines) {
        const pa = this.holes.get(a);
        const pb = this.holes.get(b);
        if (pa && pb) lijnen.push([[pa[0] + dx, pa[1]], [pb[0] + dx, pb[1]]]);
      }
    }
    for (const [a, b] of (this.motifRest.rails as number[][]) ?? []) {
      const pa = this.holes.get(Number(a));
      const pb = this.holes.get(Number(b));
      if (pa && pb) gestreept.push([pa, [pb[0] + p, pb[1]]]);
    }
    for (const l of this.orig.lines) {
      if (eigenLijn(l)) continue;
      const pt = (e: unknown): P | undefined => (e && typeof e === "object" ? ((h) => (h ? [h[0] - p, h[1]] : undefined))(this.holes.get(Number((e as Obj).prev))) : this.holes.get(Number(e)));
      const pa = pt(l[0]);
      const pb = pt(l[1]);
      if (pa && pb) gestreept.push([pa, pb]);
    }
    gaten.push(...this.leadGaten);
    return { gaten, lijnen, gestreept };
  }

  /** Het motiefbestand om te bewaren: het origineel met de bewerkte delen erover, in de volgorde van het bestand. */
  naarMotief(): Obj {
    const o = this.xOrigin;
    const cur: Obj = {
      holes: Object.fromEntries([...this.holes].sort((a, b) => a[0] - b[0]).map(([k, [x, y]]) => [String(k), [num(x - o), num(y)]])),
      lines: this.geordendeLijnen(),
      wraps: this.wraps.map((w) => {
        const w2 = kloonJson(w);
        const nopoint = Boolean(w2._nopoint);
        delete w2._nopoint;
        if ((w2.kind === "angled" || w2.kind === "bridge") && "point" in w2) {
          const lokaal = num(Number(w2.point) - o);
          if (nopoint && lokaal === 0) delete w2.point;
          else w2.point = lokaal;
        }
        return w2;
      }),
      weave: this.geordendWeven(),
    };
    if ("wrap_first" in this.pattern && (this.meta.had.wrap_first || (this.pattern.wrap_first as unknown[]).length)) cur.wrap_first = [...(this.pattern.wrap_first as number[])];
    if (this.knot !== null && this.holes.has(this.knot)) cur.entry = this.knot;
    if (this.meta.exit !== null && this.holes.has(Number(this.meta.exit))) cur.exit = Number(this.meta.exit);
    if (this.meta.tieStem) cur.tie_local = "stem";
    else if (this.tie && this.heeftLijn(this.tie[0], this.tie[1])) cur.tie_local = [this.tie[0], this.tie[1]];
    if (!this.meta.had.weave && !(cur.weave as unknown[]).length) delete cur.weave;
    const m: Obj = {};
    for (const k of this.motifKeys) {
      if (LIFTED.includes(k)) {
        if (k in cur) {
          m[k] = cur[k];
          delete cur[k];
        }
      } else m[k] = kloonJson(this.motifRest[k]);
    }
    for (const k of LIFTED) if (k in cur) m[k] = cur[k];
    const header = kloonJson(this.header);
    if ("notes" in this.pattern && (this.meta.hadNotes || Object.keys(this.pattern.notes as Obj).length)) header.notes = kloonJson(this.pattern.notes);
    else delete header.notes;
    const out: Obj = {};
    for (const k of this.fileKeys) {
      if (k === "motif") out.motif = m;
      else if (k in header) {
        out[k] = header[k];
        delete header[k];
      }
    }
    Object.assign(out, header);
    if (!("motif" in out)) out.motif = m;
    delete out.rating; // plan 0.7.4, D1: de sterren zijn vervallen; een oud veld wordt niet meer geschreven
    return out;
  }

  private geordendeLijnen(): unknown[][] {
    const cur = new Map(this.lines.map(([a, b]) => [[Math.min(a, b), Math.max(a, b)].join("|"), [a, b]]));
    const out: unknown[][] = [];
    const used = new Set<string>();
    for (const l of this.orig.lines) {
      if (!eigenLijn(l)) {
        out.push(kloonJson(l));
        continue;
      }
      const k = [Math.min(Number(l[0]), Number(l[1])), Math.max(Number(l[0]), Number(l[1]))].join("|");
      if (cur.has(k) && !used.has(k)) {
        out.push([...l]);
        used.add(k);
      }
    }
    for (const [k, l] of cur) if (!used.has(k)) out.push([...l]);
    return out;
  }

  private geordendWeven(): Obj[] {
    const o = this.xOrigin;
    const cur = ((this.pattern.weave as Obj[]) ?? []).map((wv) => ({ ...wv, over: schuif(wv.over, -o), under: schuif(wv.under, -o) }));
    const keys = new Map(cur.map((wv) => [sleutelVan(wv), wv]));
    const out: Obj[] = [];
    const used = new Set<string>();
    for (const wv of this.orig.weave) {
      if (weefVergrendeld(wv)) {
        out.push(kloonJson(wv));
        continue;
      }
      const k = sleutelVan(wv);
      if (keys.has(k) && !used.has(k)) {
        out.push(kloonJson(wv));
        used.add(k);
      }
    }
    for (const wv of cur) if (!used.has(sleutelVan(wv))) out.push(wv);
    return out;
  }

  // ------------------------------------------------------------------ H4: het motiefpaneel
  zetEntry(h: number | null) {
    this.knot = h;
  }
  zetExit(h: number | null) {
    this.meta = { ...this.meta, exit: h };
  }
  zetTieLocal(v: "stem" | [number, number] | null) {
    if (v === "stem") this.meta = { ...this.meta, tieStem: true };
    else {
      this.meta = { ...this.meta, tieStem: false };
      if (v && !this.heeftLijn(v[0], v[1])) throw new Error("tie_local must be a line of the motif");
      this.tie = v;
    }
  }
  tieLocal(): "stem" | [number, number] | null {
    return this.meta.tieStem ? "stem" : this.tie;
  }
  /** Een veld buiten `motif` zetten (waarde) of weghalen (undefined), bijv. ["generator", "role"]. */
  zetKop(pad: string[], waarde: unknown) {
    let o = this.header;
    for (const k of pad.slice(0, -1)) o = (o[k] ??= {}) as Obj;
    const k = pad[pad.length - 1]!;
    if (waarde === undefined) delete o[k];
    else o[k] = waarde;
    if (pad[0] === "status") this.pattern.status = waarde;
    if (pad[0] === "title") this.pattern.title = waarde;
  }
  /** H5: nummeren naar eerste gebruik (zoals knippen). Geeft de meldingen. */
  hernummer(): string[] {
    const [mf, msgs] = hernummerMotief(this.naarMotief(), this.meta.tieStem);
    const o = this.xOrigin;
    this.laad(mf);
    this.xOrigin = o;
    return msgs;
  }

  override momentopname(): Toestand {
    const t = super.momentopname();
    return { ...t, extra: { ...t.extra, __motief: kloonJson({ header: this.header, meta: this.meta }) } };
  }
  override herstel(t: Toestand) {
    const extra = { ...t.extra };
    const m = extra.__motief as { header: Obj; meta: MotiefOntwerp["meta"] } | undefined;
    delete extra.__motief;
    super.herstel({ ...t, extra });
    if (m) {
      this.header = kloonJson(m.header);
      this.meta = kloonJson(m.meta);
    }
  }
}
