// Plan 0.7, S3: de template (A4 liggend): pagina 1 draaddiagram, pagina 2 ponssjabloon (port van jsb/template.py).
// Ook de tekenonderdelen die de handleiding hergebruikt. Regels: references/template-spec.md.
import { breedtePt, MM, type Letter } from "../../gedeeld/lettertype/maten";
import { extent, holesOf, moduleBase, sleutel, type Instance, type Punt } from "../kern/patroon";
import { measuredPoints } from "../kern/punten";
import { pyFixed, pyFmt, pyG, pyRound } from "../kern/py";
import type { Draad } from "../kern/draad";
import { Box, checkBoxes, CROSS, fitText, freeSlot, HOLE_CLEAR, numW, placeNumbers, type Gebied, type Stuk } from "./labels";
import { Frame, GRIJS, LICHT, DRAAD, RAND, Pagina, wrapText, ZWART, WIT, type Kleur } from "./svg";

export type Taal = "en" | "nl";
export const PREVIEW_RATIO = 0.43; // rug van het voorbeeld = 0,43 × de echte rug (90 mm op 210); begrensd op 297
export const HELP_BOTTOM = 10.5; // basislijn van de laatste regel van het hulpblok, mm boven de onderkant

export const TEXT: Record<Taal, Record<string, string>> = {
  en: {
    spine: "SPINE EDGE – cut the template exactly on this line",
    head: "← head",
    tail: "tail →",
    edge: "%s – cut on this line",
    HEAD: "HEAD",
    TAIL: "TAIL",
    diagram: "thread diagram",
    template: "hole template",
    spine_mm: "%d mm spine",
    scaled: "Diagram scaled to fit (%d %%); use the hole template for punching.",
    full: "Diagram at 100 %.",
    front:
      "Front cover (the back is the mirror). Lines to the spine edge = wraps around the spine; angled lines = wraps around the spine at an angle, meeting at one point (grey triangle, no hole); lines to the head/tail = wraps around the head or tail edge. Dashed line = the line the tie forms; dot = knot in hole %d.",
    front_hidden:
      "Front cover (the back is the mirror). Lines to the spine edge = wraps around the spine; angled lines = wraps around the spine at an angle, meeting at one point (grey triangle, no hole); lines to the head/tail = wraps around the head or tail edge. Hidden knot: every line is sewn; the ring marks hole %d, where the binding starts and ends inside the block.",
    hidden_knot: "hidden knot",
    finished: "Finished pattern (not to scale)",
    scale: "Scale check: bar = 100 mm, print at 100 % / Actual size",
    thread: "Thread: cut %d cm (%s × spine) at %s mm%s",
    thread_alt: "%d cm at %d mm",
    assumed: " (assumed)",
    outer: "outermost hole %.1f mm from the %s",
    cut210:
      "Cut on the spine edge and on the head and tail lines; keep only the area between them above the spine edge (%d × %d mm). Everything below this line is only for checking the print.",
    single: "Print this page single-sided",
    notes_grid: "Grid %g mm. Spine edge to nearest holes %g mm; deepest holes %g mm. Outermost holes %g mm from the head and %g mm from the tail.",
    notes_pitch: "Modules every %g mm (%d on this spine).",
    notes_wraps: "Wraps around the spine: %d (%s).",
    tri: "Grey triangles on the spine edge = points where the angled wraps meet (no hole; mark them on the spine with a pencil).",
    page: "A4 landscape, %d mm spine",
    no_drawing: "The finished-pattern drawing is left out: the spine is too short for it.",
  },
  nl: {
    spine: "RUGKANT – snijd het ponssjabloon precies op deze lijn",
    head: "← kop",
    tail: "staart →",
    edge: "%s – snijd op deze lijn",
    HEAD: "KOPKANT",
    TAIL: "STAARTKANT",
    diagram: "draaddiagram",
    template: "ponssjabloon",
    spine_mm: "rug %d mm",
    scaled: "Diagram geschaald (%d %%); gebruik het ponssjabloon om te ponsen.",
    full: "Diagram op 100 %.",
    front:
      "Voorkant (de achterkant is het spiegelbeeld). Lijnen naar de rugkant = rechte omslagen; schuine lijnen = schuine omslagen die op één samenkomstpunt samenkomen (grijs driehoekje, geen gat); lijnen naar kop/staart = omslagen om de kop- of staartkant. Stippellijn = de lijn die het afhechten vormt; stip = knoop in gat %d.",
    front_hidden:
      "Voorkant (de achterkant is het spiegelbeeld). Lijnen naar de rugkant = rechte omslagen; schuine lijnen = schuine omslagen die op één samenkomstpunt samenkomen (grijs driehoekje, geen gat); lijnen naar kop/staart = omslagen om de kop- of staartkant. Verborgen knoop: elke lijn wordt genaaid; de ring markeert gat %d, waar de binding binnen in het boekblok begint en eindigt.",
    hidden_knot: "verborgen knoop",
    finished: "Afgewerkt patroon (niet op schaal)",
    scale: "Schaalcontrole: balk = 100 mm – print op 100% / Ware grootte",
    thread: "Draad: knip %d cm (%s × de rug) bij %s mm%s",
    thread_alt: "%d cm bij %d mm",
    assumed: " (aangenomen)",
    outer: "buitenste gat %.1f mm van de %s",
    cut210:
      "Snijd op de rugkant, de kopkant en de staartkant; bewaar alleen het deel boven de rugkant, tussen de twee zijkanten (%d × %d mm). Alles onder deze lijn dient alleen om de print te controleren.",
    single: "Print deze pagina enkelzijdig",
    notes_grid: "Raster %g mm. Rugkant tot dichtstbijzijnde gaten %g mm; diepste gaten %g mm. Buitenste gaten %g mm van de kop en %g mm van de staart.",
    notes_pitch: "Modules om de %g mm (%d op deze rug).",
    notes_wraps: "Rechte omslagen: %d (%s).",
    tri: "Grijze driehoekjes op de rugkant = samenkomstpunten van de schuine omslagen (geen gat; teken ze met potlood op de rug).",
    page: "A4 liggend, rug %d mm",
    no_drawing: "De tekening van het afgewerkte patroon is weggelaten: de rug is er te kort voor.",
    kop: "kop",
  },
};

export const textW = (s: string, font: Letter = "Libron", size = 8) => breedtePt(s, font, size) / MM;
/** Python str.strip(tekens). */
const strip = (s: string, tekens: string) => {
  let a = 0;
  let b = s.length;
  while (a < b && tekens.includes(s[a]!)) a++;
  while (b > a && tekens.includes(s[b - 1]!)) b--;
  return s.slice(a, b);
};
export const r1 = (x: number) => Math.floor(x * 10 + 0.5) / 10;

/** "kop" met een pijl naar links aan de kopkant, "staart" met een pijl naar rechts aan de staartkant. */
export function headTailLabels(F: Frame, inst: Instance, lang: Taal, y = 2.3, size = 9, inset = 2.5, minSize: number | null = null, probs?: string[]): [Box, Box] {
  const T = TEXT[lang];
  const L = inst.spine;
  if (minSize !== null) {
    const half = L / 2 - inset - 5 - 1.0; // elk label met zijn pijl blijft in zijn helft
    const fits = (["head", "tail"] as const).map((k) => fitText(strip(T[k]!, "←→ "), half, size, minSize, "Libron", 1));
    size = Math.min(...fits.map((f) => f[0]));
    if (probs) for (const f of fits) if (f[2]) probs.push("head/tail label: " + f[2]);
  }
  // gaten dicht bij de rug én een rand (een grondlijn op 5 mm) zouden onder de labels liggen: dan de labels net
  // onder de ruglijn, buiten het deel dat bewaard wordt
  const th = (size * 0.7) / 2.835;
  const hw = textW(strip(T.head!, "← "), "Libron", size) + 4.5;
  const tw0 = textW(strip(T.tail!, " →"), "Libron", size) + 4.5;
  const probe = [new Box(inset + 0.5, y, hw, th), new Box(L - inset - 0.5 - tw0, y, tw0, th)];
  let [tagH, tagT] = ["head", "tail"];
  const H = [...holesOf(inst).values()];
  if (probe.some((b) => H.some(([hx, hy]) => b.hitsCircle(hx, hy, HOLE_CLEAR)))) {
    y = -(th + 1.6);
    [tagH, tagT] = ["edge_head_label", "edge_tail_label"];
  }
  const hb = F.textBox(inset + 5, y, strip(T.head!, "← "), size, "Libron", tagH);
  F.arrow(inset + 4.2, y + 1.0, 3.8, -1);
  hb.x -= 4.5;
  hb.w += 4.5;
  const tw = textW(strip(T.tail!, " →"), "Libron", size);
  const tb = F.textBox(L - inset - 5 - tw, y, strip(T.tail!, " →"), size, "Libron", tagT);
  F.arrow(L - inset - 4.2, y + 1.0, 3.8, 1);
  tb.w += 4.5;
  return [hb, tb];
}

/** Stukken (patroon-mm) die de omslagen tonen, en de punten op de rug. */
export function wrapSegments(inst: Instance): [Stuk[], number[]] {
  const H = holesOf(inst);
  const segs: Stuk[] = [];
  const points = new Set<number>();
  for (const w of inst.wraps ?? []) {
    const [x, y] = H.get(w.hole)!;
    if (w.kind === "spine") segs.push([[x, y], [x, -1.5]]);
    else if (w.kind === "head") segs.push([[x, y], [-1.5, y]]);
    else if (w.kind === "tail") segs.push([[x, y], [inst.spine + 1.5, y]]);
    else if (w.kind === "angled" || w.kind === "bridge") {
      // een brugpaar toont beide einden op elke kant
      segs.push([[x, y], [w.point!, 0]]);
      points.add(w.point!);
    }
  }
  return [segs, [...points].sort((a, b) => a - b)];
}

export function drawLines(F: Frame, inst: Instance, w = 0.35, showWraps = true, showTie = true, knot = true) {
  const H = holesOf(inst);
  const hidden = Boolean(inst.hidden_knot);
  let tie = inst.tie ? sleutel(inst.tie[0], inst.tie[1]) : null;
  for (const [a, b] of inst.lines) {
    const k = sleutel(a, b);
    if (tie && k[0] === tie[0] && k[1] === tie[1] && !hidden) continue;
    F.line(H.get(a)!, H.get(b)!, w);
  }
  const randlijn = (dash?: number[]) => {
    const [x, y] = H.get(inst.knot)!;
    F.line([x, y], inst.tie_wrap === "head" ? [-1.5, y] : [inst.spine + 1.5, y], w, ZWART, dash);
  };
  if (inst.tie_wrap && showTie && hidden) randlijn();
  if (hidden) tie = null;
  if (tie && showTie) F.line(H.get(tie[0])!, H.get(tie[1])!, w, ZWART, [1.2, 0.8]);
  if (inst.tie_wrap && showTie && !hidden) randlijn([1.2, 0.8]);
  if (showWraps) {
    const [segs, pts] = wrapSegments(inst);
    for (const [p, q] of segs) F.line(p, q, w * 0.8, GRIJS);
    for (const x of pts) F.tri(x, 0);
  }
  if (knot && hidden) F.ring(...H.get(inst.knot)!, 1.3, w);
  else if (knot) F.dot(...H.get(inst.knot)!, 1.0);
}

export function drawSpine(F: Frame, inst: Instance, lang: Taal, label = true, overrun = 0.0): Box[] {
  const L = inst.spine;
  F.line([-overrun, 0], [L + overrun, 0], 0.5);
  return label ? [F.textBox(L / 2, -1.2, TEXT[lang].spine!, 8, "Libron", "edge_spine", "n")] : [];
}

export function diagramScale(inst: Instance, availW: number, availH: number, marginX = 0): number {
  const ext = extent(inst);
  return Math.min(1.0, (availW - 2 * marginX) / inst.spine, availH / (ext.y_max + 8));
}

export const DIAG_CROSS = 1.3;
export const DIAG_CLEAR = 1.9; // diagram: kleine gatcirkels, dus nummers mogen dichterbij

/** Gatnummers voor een diagram op schaal F.s; de lettergrootte in patroon-mm (sizePt / F.s). */
export function diagramNumbers(F: Frame, inst: Instance, sizePt = 7): [Map<number, Box>, string[]] {
  const H = holesOf(inst);
  const [segs] = wrapSegments(inst);
  // O7-1 (0.9.0): de handleiding probeert tot drie indelingen van de reekspagina, elk met dezelfde vier lettergroottes
  // op dezelfde schaal: 12 keer rekenen voor 4 uitkomsten. De uitkomst hangt alleen af van de schaal, de lettergrootte,
  // de gaten, de lijnen, de wikkels en de modules; dezelfde vraag krijgt het bewaarde antwoord (een kopie).
  const sleutel = JSON.stringify([F.s, sizePt, [...H], inst.lines, segs, (inst.modules ?? []).map((m) => m.holes)]);
  const bewaard = NUMMERS.get(sleutel);
  if (bewaard) return kopieVan(bewaard);
  const uitkomst = diagramNumbersNu(F, inst, sizePt, H, segs);
  if (NUMMERS.size >= 16) NUMMERS.delete(NUMMERS.keys().next().value!);
  NUMMERS.set(sleutel, uitkomst);
  return kopieVan(uitkomst);
}
const NUMMERS = new Map<string, [Map<number, Box>, string[]]>();
const kopieVan = ([boxes, probs]: [Map<number, Box>, string[]]): [Map<number, Box>, string[]] => [new Map([...boxes].map(([h, b]) => [h, b.kopie()])), [...probs]];

function diagramNumbersNu(F: Frame, inst: Instance, sizePt: number, H: Map<number, Punt>, segs: Stuk[]): [Map<number, Box>, string[]] {
  const avoid: Stuk[] = [...inst.lines.map(([a, b]) => [H.get(a)!, H.get(b)!] as Stuk), ...segs];
  const cross = DIAG_CROSS / F.s;
  const clear = DIAG_CLEAR / F.s;
  let boxes = placeNumbers(inst, { lines: avoid, sizePt: sizePt / F.s, cross, clear });
  for (const [h, b] of boxes) b.tag = `n${h}`;
  let probs = checkBoxes(boxes.values(), inst, null, 2.0, cross, clear);
  // herhalende modules lezen het best als elke kopie gelijk genummerd is: probeer de nummerplaatsen van elke module
  // op alle modules met dezelfde vorm en houd de schoonste
  const cost = (bx: Map<number, Box>): [[number, number], string[]] => {
    const pr = checkBoxes(bx.values(), inst, null, 2.0, cross, clear);
    let hits = 0;
    for (const b of bx.values()) for (const [p, q] of avoid) if (b.hitsSegment(p, q, 0.0)) hits++;
    return [[pr.length, hits], pr];
  };
  const kleiner = (a: [number, number], b: [number, number]) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
  let [bestCost] = cost(boxes);
  const groups = new Map<string, number[][]>();
  for (const m of inst.modules ?? []) {
    const hs = m.holes;
    const [x0, y0] = H.get(hs[0]!)!;
    const sig = hs.map((h) => `${pyRound(H.get(h)![0] - x0, 2)},${pyRound(H.get(h)![1] - y0, 2)}`).join(";");
    if (!groups.has(sig)) groups.set(sig, []);
    groups.get(sig)!.push(hs);
  }
  for (const mods of groups.values()) {
    if (mods.length < 2) continue;
    for (const src of mods) {
      const trial = new Map(boxes);
      for (const dst of mods)
        src.forEach((a, i) => {
          const b = dst[i]!;
          const o = boxes.get(a)!;
          const dx = H.get(b)![0] - H.get(a)![0];
          const dy = H.get(b)![1] - H.get(a)![1];
          const zelfde = String(b).length === String(a).length;
          const nb = new Box(o.x + dx, o.y + dy, zelfde ? o.w : numW(b, sizePt / F.s), o.h, `n${b}`);
          if (!zelfde) nb.x = o.x + o.w / 2 + dx - nb.w / 2; // het vak blijft verankerd aan de kant van het gat
          trial.set(b, nb);
        });
      const [c, pr] = cost(trial);
      if (kleiner(c, bestCost)) {
        bestCost = c;
        boxes = trial;
        probs = pr;
      }
    }
  }
  return [boxes, probs];
}

/** Het volledige draaddiagram in frame F; geeft [nummervakken, problemen]. */
export function diagram(F: Frame, inst: Instance, numbers = true, sizePt = 7, sizes?: number[]): [Map<number, Box>, string[], number] {
  const H = holesOf(inst);
  drawLines(F, inst);
  for (const [x, y] of H.values()) F.holeCircle(x, y);
  let boxes = new Map<number, Box>();
  let probs: string[] = [];
  let sz = sizePt;
  if (numbers) {
    const [segs] = wrapSegments(inst);
    const avoid: Stuk[] = [...inst.lines.map(([a, b]) => [H.get(a)!, H.get(b)!] as Stuk), ...segs];
    const tried: [number, Map<number, Box>, string[], number][] = [];
    for (const s of sizes ?? [sizePt]) {
      const [bx, pr] = diagramNumbers(F, inst, s);
      let hits = 0;
      for (const b of bx.values()) for (const [p, q] of avoid) if (b.hitsSegment(p, q, 0.0)) hits++;
      tried.push([s, bx, pr, hits]);
    }
    let ok = tried.filter((t) => !t[2].length);
    if (!ok.length) ok = [tried.reduce((a, b) => (b[2].length < a[2].length ? b : a))];
    const least = Math.min(...ok.map((t) => t[3]));
    // de grootste schone maat met (bijna) niet meer nummers op draden dan de beste
    const kandidaten = ok.filter((t) => t[3] <= least + 1);
    const gekozen = kandidaten.reduce((a, b) => (b[0] > a[0] ? b : a));
    [sz, boxes, probs] = [gekozen[0], gekozen[1], gekozen[2]];
    F.p.groep('data-rol="nummers"', () => {
      for (const [h, b] of boxes) F.text(b.x, b.y, String(h), sz, "Libron", "sw");
    });
    probs = probs.map((p) => "diagram: " + p);
  }
  return [boxes, probs, sz];
}

/** Pagina 1 van de template. */
export function diagramPage(p: Pagina, inst: Instance, lang: Taal, title?: string): string[] {
  const T = TEXT[lang];
  const W = 297;
  const Hh = 210;
  const ext = extent(inst);
  const s = diagramScale(inst, W - 20, 120);
  const ox = (W - inst.spine * s) / 2;
  const oy = 70 + Math.max(0, (110 - (ext.y_max + 8) * s) / 2);
  const F = new Frame(p, ox, oy, s);
  const namen = [...new Set((inst.modules ?? []).map((m) => moduleBase(m.name)))];
  const tel = (n: string) => (inst.modules ?? []).filter((m) => moduleBase(m.name) === n).length;
  const mods = namen.map((n) => `${tel(n)} ${n}${tel(n) > 1 ? "s" : ""}`).join(", ");
  p.tekst(10, Hh - 15, title ?? `${inst.title ?? inst.name} – ${T.diagram} (${pyFmt(T.spine_mm!, inst.spine)}${mods ? ", " + mods : ""})`, 14, "Libron-Bold");
  drawSpine(F, inst, lang);
  headTailLabels(F, inst, lang, 2.3, 9, 0);
  const [, dprobs] = diagram(F, inst, true, 7, [7, 6.5, 6]);
  let y = 48;
  const notes = [pyFmt(T[inst.hidden_knot ? "front_hidden" : "front"]!, inst.knot), s < 0.999 ? pyFmt(T.scaled!, pyRound(s * 100)) : T.full!];
  if ((inst.wraps ?? []).some((w) => w.kind === "angled" || w.kind === "bridge")) notes.push(T.tri!);
  if (inst.copyright) notes.push(String(inst.copyright));
  for (const n of notes) {
    for (const ln of wrapText(n, 275, 8)) {
      p.tekst(10, y, ln, 8);
      y -= 4.5;
    }
    y -= 1;
  }
  return dprobs;
}

/** Kleine lijntekening van het patroon in een vak op pagina-mm (x, y) = linksonder. */
export function finishedDrawing(p: Pagina, inst: Instance, x: number, y: number, wMax: number, hMax: number, lang: Taal, tag = "finished"): Box[] {
  const ext = extent(inst);
  const s = Math.min(wMax / inst.spine, hMax / (ext.y_max + 2));
  const F = new Frame(p, x, y, s);
  const H = holesOf(inst);
  p.groep('data-rol="afgewerkt"', () => {
    for (const [a, b] of inst.lines) F.line(H.get(a)!, H.get(b)!, 0.25, DRAAD); // dekkingslijnen, de afhechtlijn als elke andere
    for (const [pp, q] of wrapSegments(inst)[0]) F.line(pp, q, 0.25, DRAAD); // geen driehoekjes, nummers of knoop
    F.line([0, 0], [inst.spine, 0], 0.3, RAND);
  });
  const cap = TEXT[lang].finished!;
  const Fc = new Frame(p, 0, 0, 1);
  const cw = textW(cap, "Libron-Italic", 7);
  const b = Fc.textBox(x + inst.spine * s - cw, y - 3.5, cap, 7, "Libron-Italic", tag + "_caption");
  return [new Box(x, y - 0.5, inst.spine * s, (ext.y_max + 2) * s + 0.5, tag), b];
}

/** Korte vorm: "Thread: cut 70 cm (7.1 × spine) at 3 mm · 85 cm at 5 mm · 100 cm at 8 mm". */
export function threadLine(thread: Draad, lang: Taal = "en", nAlts: number | null = null): string {
  const T = TEXT[lang];
  const num = (v: number) => (lang === "nl" ? pyG(v).replace(".", ",") : pyG(v));
  const xs = pyFixed(thread.x_spine, 1);
  let head = pyFmt(T.thread!, thread.cut_cm, lang === "nl" ? xs.replace(".", ",") : xs, num(thread.block_mm), thread.assumed ? T.assumed! : "");
  if (thread.hidden_knot) head += ", " + T.hidden_knot;
  const alts = Object.entries(thread.alts ?? {})
    .map(([mm, cm]) => [Number(mm), cm] as const)
    .sort((a, b) => a[0] - b[0])
    .filter(([mm]) => Math.abs(mm - thread.block_mm) > 1e-9)
    .map(([mm, cm]) => pyFmt(T.thread_alt!, cm, mm));
  return [head, ...alts.slice(0, nAlts === null ? alts.length : nAlts)].join(" · ");
}

/** Pagina 2 van de template (ook de laatste pagina van de handleiding). Geeft de controleproblemen. */
export function templatePage(p: Pagina, inst: Instance, lang: Taal, thread: Draad, singleSided = false, title?: string): string[] {
  const T = TEXT[lang];
  const W = 297;
  const Hh = 210;
  const L = inst.spine;
  const ext = extent(inst);
  const H = holesOf(inst);
  const is210 = L <= 250;
  const ox = is210 ? (W - L) / 2 : 0;
  const oy = 100;
  const F = new Frame(p, ox, oy, 1.0);
  const boxes: Box[] = []; // vakken in patroon-mm (voor de controles)
  const area: Gebied = [0, 0, L, Hh - oy];
  // snijlijnen (het ruglabel volgt na de kop- en staartlabels)
  drawSpine(F, inst, lang, false, is210 ? 3 : 0);
  if (is210) {
    F.line([0, -3], [0, Hh - oy], 0.5);
    F.line([L, -3], [L, Hh - oy], 0.5);
    boxes.push(F.textBox(2.2, 40, pyFmt(T.edge!, T.HEAD), 8, "Libron", "edge_head", "sw", 90));
    boxes.push(F.textBox(L - 0.8, 40, pyFmt(T.edge!, T.TAIL), 8, "Libron", "edge_tail", "sw", 90));
  } else {
    // stippellijn in het midden, vrij van gaten
    const cx = L / 2;
    let y = 1.0;
    while (y < Hh - oy - 1) {
      const y2 = Math.min(y + 2.0, Hh - oy - 1);
      if (![...H.values()].some(([hx, hy]) => Math.abs(hx - cx) < 4 && y - 4 < hy && hy < y2 + 4)) F.line([cx, y], [cx, y2], 0.25, LICHT);
      y += 3.0;
    }
  }
  // gaten en punten
  p.groep('data-rol="gaten"', () => {
    for (const [x, y] of H.values()) F.crosshair(x, y, CROSS);
  });
  for (const px of wrapSegments(inst)[1]) F.tri(px, 0);
  const nums = placeNumbers(inst, { sizePt: 7, area });
  p.groep('data-rol="nummers"', () => {
    for (const [h, b] of nums) F.text(b.x, b.y, String(h), 7, "Libron", "sw");
  });
  boxes.push(...nums.values());
  // kop- en staartlabels op de ruglijn
  const bandTop = ext.y_max + HOLE_CLEAR + 1;
  const probs: string[] = [];
  const inset = is210 ? 4 : 10; // titel en tekening blijven zo ver van de snijlijnen / paginarand
  const [hb, tb] = headTailLabels(F, inst, lang, 2.3, 9, 2.5, 6.5, probs);
  boxes.push(hb, tb);
  // ruglabel onder de ruglijn: tussen de kop- en staartlabels als die daar ook staan
  const [x0, x1] = hb.y < 0 ? [hb.x + hb.w + 1.5, tb.x - 1.5] : [2.0, L - 2.0];
  const [ssize, slines, pr] = fitText(T.spine!, x1 - x0, 8, 6, "Libron", 2);
  if (pr) probs.push("spine label: " + pr);
  slines.forEach((ln, i) => boxes.push(F.textBox((x0 + x1) / 2, -1.2 - (i * ssize * 1.2) / MM, ln, ssize, "Libron", i === 0 ? "edge_spine" : `edge_spine${i + 1}`, "n")));
  const obstacles: Box[] = [...nums.values(), hb, tb];
  // draadlengte en afstanden boven de kop- en staartlabels; elk past tussen de snijlijnen
  let th = threadLine(thread, lang);
  for (let n = Object.keys(thread.alts ?? {}).length; n >= 0; n--) {
    th = threadLine(thread, lang, n);
    if (fitText(th, L - 2 * 2.5 - 1, 8, 6, "Libron", 1)[2] === null) break;
  }
  const outerH = pyFmt(T.outer!, r1(ext.head), strip(T.head!, "← "));
  const outerT = pyFmt(T.outer!, r1(ext.tail), strip(T.tail!, " →"));
  const hh = 3.2;
  for (const [txt0, size0, minSize, tag, side] of [
    [th, 8, 6, "thread_head", "head"],
    [outerH, 7.5, 6, "outer_head", "head"],
    [outerT, 7.5, 6, "outer_tail", "tail"],
  ] as const) {
    const [size, lines, pr2] = fitText(txt0, L - 2 * 2.5 - 1, size0, minSize, "Libron", 1);
    if (pr2) probs.push(tag + ": " + pr2);
    const txt = lines.length === 1 ? lines[0]! : txt0;
    const w = textW(txt, "Libron", size) + 1;
    const xs = side === "head" ? [2.5] : [L - 2.5 - w];
    const cands: Punt[] = [];
    for (const y of [5.5, 9.5, 13.5, bandTop, bandTop + 4, bandTop + 8, bandTop + 12]) for (const x of xs) cands.push([x, y]);
    const slot = freeSlot(w, hh, cands, obstacles, inst) ?? new Box(xs[0]!, bandTop + 16, w, hh);
    const b = F.textBox(slot.x, slot.y, txt, size, "Libron", tag);
    boxes.push(b);
    obstacles.push(b);
  }
  // titel (binnen het gebied, linksboven; 2 regels mag) en de tekening (rechtsboven, anders onder de titel)
  const ttl = title ?? `${inst.title ?? inst.name} – ${T.template} (${pyFmt(T.spine_mm!, L)})`;
  const top = Hh - oy;
  const inner = L - 2 * inset;
  const [tsize, tlines, pr3] = fitText(ttl, inner, 13, 7, "Libron-Bold", 2);
  if (pr3) probs.push("title: " + pr3);
  const tlead = (tsize * 1.2) / MM;
  tlines.forEach((ln, i) => {
    const b = F.textBox(inset, top - 9 - i * tlead, ln, tsize, "Libron-Bold", i === 0 ? "title" : `title${i + 1}`);
    boxes.push(b);
    obstacles.push(b);
  });
  const titleW = Math.max(...tlines.map((ln) => textW(ln, "Libron-Bold", tsize)));
  const titleBottom = top - 9 - (tlines.length - 1) * tlead;
  const fw = Math.min(90, L * PREVIEW_RATIO);
  const fh = 22;
  const fx = L - fw - inset;
  let drawingNote: string | null = null;
  const fy = titleW + fw + 4 <= inner ? top - 6 - fh : titleBottom - 3 - 4 - fh; // onder de titel, het onderschrift 3,5 mm onder de tekening
  const sh = Math.min(fw / L, fh / (ext.y_max + 2));
  const cw = textW(TEXT[lang].finished!, "Libron-Italic", 7);
  const fdb0 = [new Box(fx, fy - 0.5, L * sh, (ext.y_max + 2) * sh + 0.5, "finished"), new Box(fx + L * sh - cw, fy - 3.5, cw, (7 * 0.7) / 2.835, "finished_caption")];
  if (
    fdb0.every((b) => boxes.every((o) => !b.overlaps(o, 1.0))) &&
    fdb0[1]!.y >= 2 &&
    !fdb0.some((b) => [...H.values()].some(([hx, hy]) => b.hitsCircle(hx, hy, HOLE_CLEAR)))
  ) {
    const fd = finishedDrawing(p, inst, ox + fx, oy + fy, fw, fh, lang);
    const fdb = fd.map((b) => new Box(b.x - ox, b.y - oy, b.w, b.h, b.tag));
    boxes.push(...fdb);
    obstacles.push(...fdb);
  } else drawingNote = T.no_drawing!;
  // onder de rugrand: snijnoot (210), enkelzijdig, schaalbalk, noten; van onderen opgebouwd zodat de laatste regel
  // 10 mm boven de onderkant van de pagina staat
  const notes = [pyFmt(T.notes_grid!, inst.grid ?? 5, ext.y_min, ext.y_max, r1(ext.head), r1(ext.tail))];
  if (inst.motif_pitch) {
    const n = inst.modules.filter((m) => moduleBase(m.name) === moduleBase(inst.modules[0]!.name)).length;
    notes.push(pyFmt(T.notes_pitch!, inst.motif_pitch, n));
  }
  const straight = (inst.wraps ?? [])
    .filter((w) => w.kind === "spine")
    .map((w) => H.get(w.hole)![0])
    .sort((a, b) => a - b);
  const pts = wrapSegments(inst)[1];
  const nAng = (inst.wraps ?? []).filter((w) => w.kind === "angled" || w.kind === "bridge").length;
  const xs = [...new Set(straight.map((x) => pyRound(x, 1)))].sort((a, b) => a - b);
  const gaps = xs.slice(1).map((b, i) => pyRound(b - xs[i]!, 1));
  const W_ = lang === "nl" ? ["om de %g mm", "op %s mm", "geen"] : ["every %g mm", "at %s mm", "none"];
  let where: string;
  if (gaps.length && Math.max(...gaps) - Math.min(...gaps) < 0.6) where = pyFmt(W_[0]!, gaps[0]);
  else if (gaps.length) where = pyFmt(W_[1]!, xs.map(pyG).join(", "));
  else where = xs.length ? pyFmt(W_[1]!, pyG(xs[0]!)) : W_[2]!;
  if (nAng) {
    const sw = straight.length ? `${straight.length} straight (${where}), ` : "";
    notes.push(
      pyFmt(
        T.notes_wraps!,
        straight.length + nAng,
        `${sw}${nAng} angled, meeting at ${pts.length} points marked with grey triangles; the sequence names each point by the holes around it`,
      ),
    );
    const mp = measuredPoints(inst);
    if (mp.length)
      notes.push("Points that are no simple fraction between holes (measure, or transfer the triangle from this template): " + mp.map(([, t]) => t.split(" (")[0]).join("; "));
  } else if (straight.length) notes.push(pyFmt(T.notes_wraps!, straight.length, where));
  if ((inst.wraps ?? []).some((w) => w.kind === "angled" || w.kind === "bridge")) notes.push(T.tri!);
  for (const [k, v] of Object.entries(inst.notes ?? {})) notes.push(`${k ? k[0]!.toUpperCase() + k.slice(1).toLowerCase() : k}: ${v}`);
  if (inst.copyright) notes.push(String(inst.copyright));
  if (drawingNote) notes.push(drawingNote);
  const below = boxes.filter((b) => b.y < 0).map((b) => b.y); // labels die onder de rugrand staan
  const limit = Math.min(-5.0, ...below.map((y) => y - 2.0)) + oy; // het blok blijft 5 mm van de rugrand
  const cut = is210 ? wrapText(pyFmt(T.cut210!, L, pyRound(Hh - oy)), 270, 8) : [];
  let rows: [string, string, number][] = [];
  let y0 = 0;
  let topRow = 0;
  let nsize = 8;
  for (nsize of [8, 7, 6.5]) {
    const nlead = (4.5 * nsize) / 8;
    rows = [];
    let y = 0.0;
    for (const ln of cut) {
      rows.push(["cut", ln, y]);
      y -= 4.5;
    }
    if (cut.length) y -= 7 - 4.5;
    if (singleSided) {
      rows.push(["single", T.single!, y]);
      y -= 7;
    }
    rows.push(["scale", T.scale!, y]);
    y -= 7;
    for (const n of notes) {
      for (const ln of wrapText(n, 270, nsize)) {
        rows.push(["note", ln, y]);
        y -= nlead;
      }
      y -= 1;
    }
    const last = rows[rows.length - 1]![2];
    y0 = HELP_BOTTOM - last; // basislijn van de eerste regel
    topRow = y0 + 3.2;
    if (topRow <= limit) break;
  }
  if (topRow > limit) probs.push("help text below the spine edge comes within 5 mm of the spine edge");
  const page = new Frame(p, 0, 0, 1.0);
  for (const [kind, ln, dy] of rows) {
    const y = y0 + dy;
    if (kind === "cut") p.tekst(10, y, ln, 8);
    else if (kind === "single") p.tekst(10, y, ln, 9, "Libron-Bold");
    else if (kind === "scale") {
      p.groep('data-rol="schaalbalk"', () => {
        page.line([10, y], [110, y], 0.6);
        page.line([10, y - 1.5], [10, y + 1.5], 0.6);
        page.line([110, y - 1.5], [110, y + 1.5], 0.6);
        for (let x = 20; x < 110; x += 10) page.line([x, y - 0.8], [x, y + 0.8], 0.4);
      });
      p.tekst(113, y - 1, ln, 8);
    } else p.tekst(10, y, ln, nsize);
  }
  probs.push(...checkBoxes(boxes, inst, area));
  return probs;
}

/** De template: twee pagina's SVG (A4 liggend) en de controleproblemen. */
export function maakTemplate(inst: Instance, thread: Draad, lang: Taal = "en"): { titel: string; paginas: string[]; problemen: string[] } {
  const p1 = new Pagina(297, 210);
  const probs = diagramPage(p1, inst, lang);
  const p2 = new Pagina(297, 210);
  probs.push(...templatePage(p2, inst, lang, thread));
  return { titel: `${inst.title ?? inst.name} – ${inst.spine} mm`, paginas: [p1.svg(), p2.svg()], problemen: probs };
}

export type { Kleur };
export { WIT };
