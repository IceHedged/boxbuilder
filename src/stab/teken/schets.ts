// Plan 0.7, S3: de schets (`jsb sketch`, stage "draft") en het lijndiagram (Export: "Lijndiagram (.png)", Studio:
// "Export diagram"). Port van jsb/sketch.py en stabapp/ui/diagram.py.
import { extent, holesOf, sleutel, sizesOf, expand, type Instance, type Patroon } from "../kern/patroon";
import { pyFixed, pyG } from "../kern/py";
import { wrapSegments } from "./template";

const INK = "var(--color-text-primary, var(--text-primary, #222))";
const GRID = "var(--color-border-secondary, var(--border, #bbb))";
const GREY = "var(--color-text-secondary, var(--text-secondary, #777))";
const f1 = (v: number) => pyFixed(v, 1);
const f0 = (v: number) => pyFixed(v, 0);

function view(inst: Instance, x0: number, x1: number, pxPerMm: number, numbers: boolean, title: string | null, grid: boolean): [string[], number, number] {
  const H = holesOf(inst);
  const ext = extent(inst);
  const ymax = (Math.trunc(ext.y_max / 5) + 2) * 5;
  const w = (x1 - x0) * pxPerMm;
  const h = (ymax + 6) * pxPerMm;
  const P = (x: number, y: number): [number, number] => [(x - x0) * pxPerMm, (ymax + 3 - y) * pxPerMm];
  const lijn = (a: [number, number], b: [number, number], stijl: string, extra = "") =>
    `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" style="${stijl}"${extra}/>`;
  const out: string[] = [];
  if (grid) {
    const g = inst.grid ?? 5;
    let x = Math.trunc(x0 / g) * g;
    while (x <= x1) {
      if (x0 <= x) out.push(lijn(P(x, 0), P(x, ymax), `stroke:${GRID};stroke-width:0.4`));
      x += g;
    }
    let y = 0;
    while (y <= ymax) {
      out.push(lijn(P(x0, y), P(x1, y), `stroke:${GRID};stroke-width:0.4`));
      y += g;
    }
  }
  out.push(lijn(P(x0, 0), P(x1, 0), `stroke:${INK};stroke-width:2`)); // rugrand
  const tie = inst.tie ? sleutel(inst.tie[0], inst.tie[1]) : null;
  for (const [a, b] of inst.lines) {
    const k = sleutel(a, b);
    const dash = tie && k[0] === tie[0] && k[1] === tie[1] ? ' stroke-dasharray="4 3"' : "";
    out.push(lijn(P(...H.get(a)!), P(...H.get(b)!), `stroke:${INK};stroke-width:1.6`, dash));
  }
  const [segs, pts] = wrapSegments(inst);
  for (const [p, q] of segs) out.push(lijn(P(...p), P(...q), `stroke:${GREY};stroke-width:1.2`));
  for (const x of pts) {
    const [X, Y] = P(x, 0);
    out.push(`<polygon points="${f1(X - 4)},${f1(Y + 2)} ${f1(X + 4)},${f1(Y + 2)} ${f1(X)},${f1(Y - 5)}" style="fill:${GREY}"/>`);
  }
  for (const [hnum, [x, y]] of H)
    if (x0 - 1 <= x && x <= x1 + 1) {
      const [X, Y] = P(x, y);
      out.push(`<circle cx="${f1(X)}" cy="${f1(Y)}" r="${f1(numbers ? 2.2 : 1.4)}" style="fill:${INK}"/>`);
      if (numbers) out.push(`<text x="${f1(X + 3)}" y="${f1(Y - 3)}" font-size="10" style="fill:${INK};font-family:sans-serif">${hnum}</text>`);
    }
  if (H.has(inst.knot)) {
    const [X, Y] = P(...H.get(inst.knot)!);
    out.push(`<circle cx="${f1(X)}" cy="${f1(Y)}" r="4" style="fill:none;stroke:${INK};stroke-width:1"/>`);
  }
  if (title) out.push(`<text x="0" y="${f1(h + 12)}" font-size="11" style="fill:${GREY};font-family:sans-serif">${title}</text>`);
  return [out, w, h + (title ? 16 : 0)];
}

/** De schets als SVG. zoom = [x0, x1] in mm; standaard de eerste module (of de hele rug). */
export function schetsSvg(inst: Instance, zoom: [number, number] | null = null, pxPerMm = 4.0, numbers = true, whole = true): string {
  const H = holesOf(inst);
  if (zoom === null) {
    const mods = inst.modules ?? [];
    if (mods.length > 1) {
      const hs = mods[0]!.holes.map((h) => H.get(h)!);
      const x0 = Math.min(...hs.map((p) => p[0])) - 5;
      let x1 = Math.max(...hs.map((p) => p[0])) + 5;
      const hs2 = mods[1]!.holes.map((h) => H.get(h)!);
      x1 = Math.max(x1, Math.max(...hs2.map((p) => p[0])) + 5);
      zoom = [Math.max(0, x0), Math.min(inst.spine, x1)];
    } else zoom = [0, inst.spine];
  }
  const [parts, w1, h1] = view(
    inst,
    zoom[0],
    zoom[1],
    pxPerMm,
    numbers,
    `${inst.title ?? inst.name} – ${inst.spine} mm spine, detail ${pyG(zoom[0])}–${pyG(zoom[1])} mm (grid ${pyG(inst.grid ?? 5)} mm)`,
    true,
  );
  const body = ['<g transform="translate(10,10)">', ...parts, "</g>"];
  let W = w1 + 20;
  let Hh = h1 + 20;
  if (whole && !(zoom[0] === 0 && zoom[1] === inst.spine)) {
    const s2 = Math.min(2.0, w1 / inst.spine);
    const [p2, w2, h2] = view(inst, 0, inst.spine, s2, false, `whole spine (${inst.spine} mm)`, false);
    body.push(`<g transform="translate(10,${f1(h1 + 20)})">`, ...p2, "</g>");
    Hh = h1 + h2 + 30;
    W = Math.max(W, w2 + 20);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f0(W)} ${f0(Hh)}" width="${f0(W)}" height="${f0(Hh)}">` + body.join("") + "</svg>";
}

// ---------------------------------------------------------------- lijndiagram

/** Kleuren van het lijndiagram (stabapp/ui/theme.py DIAGRAM). */
export const DIAGRAM = { page: "#FFFFFF", panel: "#F2ECE0", title: "#6F685E", thread: "#D9452B", hole_fill: "#EEE4C9", hole_outline: "#6E665A", spine_line: "#9A9284" };
export const DIAGRAM_BREEDTES = [1200, 2400, 4800];

/** Het lijndiagram als SVG in pixels (breedte W): de draad op de voorkant op een perkamentkleurig paneel.
 * Verhoudingen ten opzichte van W: draad 0,45 %, gat 0,35 %, hoek 2 %. Ware verhoudingen; de hele rug. */
export function lijndiagramSvg(inst: Instance, width = 2400, title?: string): { svg: string; breedte: number; hoogte: number } {
  const W = Math.trunc(width);
  const H = new Map([...holesOf(inst)].map(([k, v]) => [k, [Number(v[0]), Number(v[1])] as [number, number]]));
  const spine = Number(inst.spine);
  const depth = Math.max(...[...H.values()].map(([, y]) => y), 10.0);
  const titel = title ?? inst.title ?? inst.name ?? "";
  const pad = W * 0.01;
  const inset = W * 0.03;
  const titleH = W * 0.05;
  const threadW = W * 0.0045;
  const holeR = W * 0.0035;
  const overshoot = W * 0.012;
  const s = (W - 2 * pad - 2 * inset) / spine;
  const figH = depth * s;
  const panelH = inset + titleH + figH + overshoot + inset * 1.2;
  const Hpx = Math.round(panelH + 2 * pad);
  const ox = pad + inset;
  const oy = pad + inset + titleH + figH;
  const X = (x: number) => ox + x * s;
  const Y = (y: number) => oy - y * s;
  const r = (v: number) => Math.round(v * 100) / 100;
  const delen: string[] = [];
  delen.push(`<rect width="${W}" height="${Hpx}" fill="${DIAGRAM.page}"/>`);
  delen.push(`<rect x="${r(pad)}" y="${r(pad)}" width="${r(W - 2 * pad)}" height="${r(panelH)}" rx="${r(W * 0.02)}" fill="${DIAGRAM.panel}"/>`);
  const fs = Math.trunc(W * 0.021);
  // titel links, verticaal in het midden van de titelband
  delen.push(
    `<text x="${r(pad + inset)}" y="${r(pad + inset * 0.6 + titleH / 2)}" dominant-baseline="central" font-family="Libron" font-size="${fs}" fill="${DIAGRAM.title}">${titel.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`,
  );
  const yLine = oy + overshoot * 0.45;
  const lw = r(Math.max(1.0, W * 0.0015));
  delen.push(`<line x1="${r(X(0))}" y1="${r(yLine)}" x2="${r(X(spine))}" y2="${r(yLine)}" stroke="${DIAGRAM.spine_line}" stroke-width="${lw}"/>`);
  delen.push(`<line x1="${r(X(spine))}" y1="${r(yLine - overshoot * 0.5)}" x2="${r(X(spine))}" y2="${r(yLine + overshoot * 0.5)}" stroke="${DIAGRAM.spine_line}" stroke-width="${lw}"/>`);
  const draad: string[] = [];
  const L = (x1: number, y1: number, x2: number, y2: number) => draad.push(`M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}`);
  for (const [a, b] of inst.lines ?? []) if (H.has(a) && H.has(b)) L(X(H.get(a)![0]), Y(H.get(a)![1]), X(H.get(b)![0]), Y(H.get(b)![1]));
  for (const w of inst.wraps ?? []) {
    const h = Math.trunc(w.hole);
    if (!H.has(h)) continue;
    const [hx, hy] = H.get(h)!;
    if (w.kind === "spine") L(X(hx), Y(hy), X(hx), yLine + overshoot * 0.55);
    else if (w.kind === "head") L(X(hx), Y(hy), X(0), Y(hy));
    else if (w.kind === "tail") L(X(hx), Y(hy), X(spine), Y(hy));
    else if ((w.kind === "angled" || w.kind === "bridge") && w.point !== undefined && w.point !== null) L(X(hx), Y(hy), X(Number(w.point)), Y(0));
  }
  delen.push(`<path d="${draad.join("")}" fill="none" stroke="${DIAGRAM.thread}" stroke-width="${r(threadW)}" stroke-linecap="round" stroke-linejoin="round" data-rol="draad"/>`);
  const ow = r(Math.max(1.0, W * 0.001));
  for (const [hx, hy] of H.values())
    delen.push(`<circle cx="${r(X(hx))}" cy="${r(Y(hy))}" r="${r(holeR)}" fill="${DIAGRAM.hole_fill}" stroke="${DIAGRAM.hole_outline}" stroke-width="${ow}"/>`);
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hpx}" viewBox="0 0 ${W} ${Hpx}">${delen.join("")}</svg>`,
    breedte: W,
    hoogte: Hpx,
  };
}

export const diagramNaam = (naam: string, maat: number) => `${naam}_diagram_${maat}.png`;

/** Eén lijndiagram per rugmaat (SVG; de app maakt er een PNG van met een canvas). */
export function lijndiagrammen(p: Patroon, width = 2400, maten?: number[]): { naam: string; svg: string; breedte: number; hoogte: number }[] {
  return (maten ?? sizesOf(p)).map((m) => ({ naam: diagramNaam(p.name, m), ...lijndiagramSvg(expand(p, m), width) }));
}
