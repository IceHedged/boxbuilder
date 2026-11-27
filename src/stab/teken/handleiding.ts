// Plan 0.7, S3: de handleiding (port van jsb/guide.py; regels in references/guide-spec.md):
// (voorblad,) reekspagina('s), dan het ponssjabloon. Standaard zonder voorblad: geen lege pagina, alles enkelzijdig.
import { MM, type Letter } from "../../gedeeld/lettertype/maten";
import type { Draad } from "../kern/draad";
import { extent, moduleBase, modulesRepeat, type Instance } from "../kern/patroon";
import { pyFmt, pyG, pyRound } from "../kern/py";
import { STRINGS, type Step } from "../kern/reeks";
import { Box } from "./labels";
import { Frame, GRIJS, Pagina, wrapText, ZWART, WIT } from "./svg";
import { diagram, headTailLabels, r1, templatePage, TEXT, textW, type Taal } from "./template";

const ACCENT = "#295c6b"; // Color(0.16, 0.36, 0.42)
const PALE = "#e0edf0"; // Color(0.88, 0.93, 0.94)
const GREY = "#666666"; // Color(0.4, 0.4, 0.4)
const TP_GREY = GRIJS; // template.GREY (0.45)

type GTekst = Record<string, string | string[]>;
export const G: Record<Taal, GTekst> = {
  en: {
    subtitle: "Japanese stab binding · %d mm spine · %s",
    photo: "Photo of the finished binding (placeholder)",
    facts: ["Spine", "Holes and grid", "Modules", "Thread", "Hole depth", "Head and tail"],
    contents: "1 front page · 2 sewing sequence and diagram · 3 hole template",
    contents4: "1 front page · 2–3 sewing sequence and diagram · 5 hole template",
    how: "How to read the steps",
    good: "Good to know",
    seq_title: "%s – sewing sequence",
    diagram_scale: "Thread diagram at %d %%, front cover; the back is the mirror.",
    return: "Back along the stem",
    tieoff: "Tie-off",
    hidden_cap: "; knot hidden inside at hole %d",
    section: ["start", "finish"],
    hidden_how:
      "**Hidden knot.** Stab bindings are sewn through single sheets, so the block can be opened anywhere. Start inside: open the block about halfway at hole %d, push the needle from between the pages out through the %s and leave an 8 cm tail between the pages. Sew the pattern as usual; the wraps at hole %d lock the tail. At the end, sew the last line on the front and push the needle into hole %d only halfway, out between the pages next to the tail. Tie thread and tail with a double knot, trim both to 5 mm, let the knot sink into the gap and close the block: nothing shows on either cover.",
    hidden_good: "Hidden knot: the knot sits in the gutter between two pages, so use thin thread, and leave the block unclamped at the knot hole when you start.",
    holes_in: "holes %s",
    step: "Step %d:",
    blank: "This page is intentionally left blank",
    sheet: "Sheet 1: print double-sided, flip on the long edge. Sheet 2: single-sided.",
    mm_depth: "%g–%g mm from the spine",
    edge_d: "%g mm from the head, %g mm from the tail",
    holes_grid: "%d holes, %g mm grid",
    thread: "%d cm (%.1f × spine) at %g mm sewn thickness%s",
    start_note: "(leave a tail on the front, don't knot it)",
    how_lines: [
      "**enter N** – needle goes through hole N from the front to the back. **exit N** – from the back to the front.",
      'Lines under a step beginning with – are wraps: the thread goes round the spine or an edge and back through the same hole, keeping the needle on the same side ("enter N again").',
      "**wrap around the spine** – straight round the spine, level with the hole.",
      "**wrap around the spine at an angle to the X point** – round the spine, aimed at the marked point on the spine edge (grey triangle; no hole). Mark the points with a pencil before sewing.",
      "**thread needle under the twist, point needle RIGHT/LEFT** – at the point on the spine, pass the needle under all the wraps already there, pointing back towards the side the wrap comes from (right or left as seen on the front cover), and pull tight: the wraps build a twisted knot, so the point cannot slide. **cross under the loop from K, pull tight** – take the thread under that one loop and carry on. The first wrap at a point has nothing to catch: hold with thumb until the next wrap does.",
      "**Points on the spine** are named by the holes around them: below hole 4, halfway between holes 1 and 5, 1/3 of the way from hole 4 to hole 5. They are also marked on the hole template.",
      "**weaving through loops from 4, 3 and 2 (over, under, over)** – on the way down to the spine, take the thread over or under each loop already there, in that order; on the other cover the order is reversed. **under the A–B line** – steer the thread under the line already there.",
      "**The knot is part of the design.** Start by entering hole 1 and leave a tail on the front; don't knot it. At the end, the thread comes to the front and is tied to the tail; the tie forms the last line of the drawing.",
    ],
    good_lines: [
      "Print the hole template at 100 % and check the 100 mm bar before cutting.",
      "The back cover mirrors the front: every line is sewn once on each cover.",
      "Repeating modules are sewn and numbered the same way, so the steps repeat with higher hole numbers.",
      "Keep the tension even; pull the wraps firm but don't crush the spine.",
      "If the thread runs short, join it on the back or inside a bundle of wraps; a reef knot buried under a wrap hides well.",
      "Thread length assumes the book block thickness stated on the front; recalculate for a thicker block.",
    ],
  },
  nl: {
    subtitle: "Japanse binding · rug %d mm · %s",
    photo: "Foto van de afgewerkte binding (plaatshouder)",
    facts: ["Rug", "Gaten en raster", "Modules", "Draad", "Gatdiepte", "Kop en staart"],
    contents: "1 voorblad · 2 naaivolgorde en diagram · 3 ponssjabloon",
    contents4: "1 voorblad · 2–3 naaivolgorde en diagram · 5 ponssjabloon",
    how: "Zo lees je de stappen",
    good: "Goed om te weten",
    seq_title: "%s – naaivolgorde",
    diagram_scale: "Draaddiagram op %d %%, voorkant; de achterkant is het spiegelbeeld.",
    return: "Terug langs de stengel",
    tieoff: "Afhechten",
    hidden_cap: "; knoop verborgen binnenin bij gat %d",
    section: ["begin", "einde"],
    hidden_how:
      "**Verborgen knoop.** Japanse bindingen worden door losse vellen genaaid, dus het boekblok kan overal open. Begin binnenin: open het boekblok ongeveer halverwege bij gat %d, steek de naald tussen de bladen door naar buiten door de %s en laat 8 cm staart tussen de bladen. Naai het patroon zoals gewoonlijk; de omslagen bij gat %d zetten de staart vast. Naai aan het eind de laatste lijn aan de voorkant en steek de naald maar half in gat %d, tussen de bladen naar buiten naast de staart. Knoop draad en staart met een dubbele knoop, knip beide af op 5 mm, laat de knoop in de opening zakken en sluit het boekblok: op geen van beide kanten is iets te zien.",
    hidden_good: "Verborgen knoop: de knoop zit in de rug tussen twee bladen, dus gebruik dun garen en zet het boekblok bij het knoopgat niet vast als je begint.",
    holes_in: "gaten %s",
    step: "Stap %d:",
    blank: "Deze pagina is opzettelijk leeg gelaten",
    sheet: "Vel 1: dubbelzijdig printen, omslaan over de lange zijde. Vel 2: enkelzijdig.",
    mm_depth: "%g–%g mm van de rugkant",
    edge_d: "%g mm van de kop, %g mm van de staart",
    holes_grid: "%d gaten, raster %g mm",
    thread: "%d cm (ongeveer %.0f × de rug) bij %s mm genaaide dikte%s",
    start_note: "(laat aan de voorkant een begindraad hangen, niet knopen)",
    how_lines: [
      "**in N** – de naald gaat door gat N van voor naar achter. **uit N** – van achter naar voor.",
      'Regels onder een stap die met – beginnen zijn omslagen: de draad gaat om de rug of om de kop- of staartkant en weer door hetzelfde gat, met de naald aan dezelfde kant ("opnieuw in N").',
      "**om de rug** – een rechte omslag: recht om de rug, ter hoogte van het gat.",
      "**schuin om de rug naar het X-punt** – een schuine omslag: om de rug, gericht op het gemarkeerde samenkomstpunt op de rugkant (grijs driehoekje; geen gat). Zet de samenkomstpunten vóór het naaien met potlood op de rug.",
      "**steek de naald onder de knoop door, naald naar rechts/links** – schuif de naald op het samenkomstpunt onder alle omslagen die er al zitten door, met de punt terug naar de kant waar de omslag vandaan komt (rechts of links gezien op de voorkant), en trek aan: zo groeit er een gedraaide knoop en kan het punt niet schuiven. **kruis onder de lus van K, trek aan** – haal de draad onder die ene lus door en ga verder. De eerste omslag op een punt heeft nog niets om in te haken: met je duim vasthouden tot de volgende omslag hem vangt.",
      "**Samenkomstpunten op de rugkant** worden benoemd naar de gaten eromheen: onder gat 4, halverwege gat 1 en gat 5, 1/3 van gat 4 naar gat 5. Ze staan ook op het ponssjabloon.",
      "**weef door lussen 4, 3 en 2 (over, onder, over)** – leid de draad op weg naar de rug over of onder elke lus die er al ligt, in die volgorde; op de andere kant in omgekeerde volgorde. **onder lijn A–B** – leid de draad onder de lijn die er al ligt.",
      "**De knoop hoort bij het ontwerp.** Begin met in gat 1 en laat aan de voorkant een begindraad hangen; knoop hem niet. Aan het eind komt de draad naar de voorkant en wordt aan de begindraad geknoopt; het afhechten vormt de laatste lijn van de tekening.",
    ],
    good_lines: [
      "Print het ponssjabloon op 100% en controleer de balk van 100 mm voor het snijden.",
      "De achterkant is het spiegelbeeld van de voorkant: elke lijn wordt op elke kant één keer genaaid.",
      "Herhalende modules worden steeds hetzelfde genaaid en genummerd, dus de stappen herhalen met hogere gatnummers.",
      "Houd de spanning gelijkmatig; trek de omslagen aan maar niet te strak, anders wordt een samenkomstpunt een harde bult.",
      "Kom je draad tekort, knoop er dan nieuwe draad aan in de bundel bij een samenkomstpunt; daar valt de knoop weg.",
      "De draadlengte gaat uit van de dikte van het boekblok op het voorblad; reken opnieuw voor een dikker blok.",
    ],
  },
};
const g = (lang: Taal, k: string) => G[lang][k] as string;

/** Python str.capitalize(). */
export const capitalize = (s: string) => (s ? s[0]!.toUpperCase() + s.slice(1).toLowerCase() : s);
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** De Nederlandse namen uit het patroonbestand ("names_nl": {"funnel": "trechter", ...}). */
export function nlNames(inst: Pick<Instance, "names_nl"> | Record<string, never>, s: string): string {
  const namen = Object.entries((inst as Instance).names_nl ?? {});
  // Python: sorted(..., key=-len): stabiel, langste eerst
  namen.sort((a, b) => b[0].length - a[0].length);
  for (const [en, nl] of namen) {
    s = s.replace(new RegExp(`\\b${escRe(en)}\\b`, "g"), nl);
    s = s.replace(new RegExp(`\\b${escRe(capitalize(en))}\\b`, "g"), capitalize(nl));
  }
  return s;
}

/** Omslagregel voor de handleiding. Engels houdt de woorden van de reeks; Nederlands de termen van de handleiding. */
export function shorthand(w: string, lang: Taal, inst?: Instance): string {
  if (lang !== "nl") return "– " + w;
  let s = nlNames(inst ?? {}, w);
  const paren: [string, string][] = [
    ["wrap around the spine at an angle to the ", "schuin om de rug naar het "],
    ["wrap around the spine,", "om de rug,"],
    ["wrap around the head edge,", "om de kopkant,"],
    ["wrap around the tail edge,", "om de staartkant,"],
    ["thread needle through loop from", "haak door de lus van"],
    ["thread needle under the twist", "steek de naald onder de knoop door"],
    ["cross under the loop from", "kruis onder de lus van"],
    ["pull tight", "trek aan"],
    ["point needle RIGHT", "naald naar rechts"],
    ["point needle LEFT", "naald naar links"],
    ["hold with thumb", "met je duim vasthouden"],
    ["weaving through loops from", "weef door lussen"],
    ["on the other cover back through loops from", "terug op de andere kant door"],
    ["weaving through", "weef door"],
    ["on the other cover back through", "terug op de andere kant door"],
    [" and ", " en "],
    ["under", "onder"],
    ["halfway between holes", "halverwege gat"],
    ["of the way from hole", "van gat"],
    ["to hole", "naar gat"],
    ["below hole", "onder gat"],
    ["towards the tail from", "richting staart vanaf"],
    ["towards the head from", "richting kop vanaf"],
  ];
  for (const [a, b] of paren) s = s.replaceAll(a, b);
  s = s.replace(/(enter|exit) (\d+) again/g, (_m, v: string, n: string) => `opnieuw ${v === "enter" ? "in" : "uit"} ${n}`);
  s = s.replace(/([\p{L}\p{N}_]+) point\b/gu, (_m, w1: string) => (w1.endsWith("punt") ? w1 : w1 + "-punt"));
  return "– " + s;
}

/** Tekst met **vet**, afgebroken op een breedte (mm). Geeft de volgende y. */
function rich(p: Pagina | null, x: number, y: number, text: string, size: number, width: number, font: Letter = "Libron", bold: Letter = "Libron-Bold", leading?: number): number {
  leading ??= (size * 1.3) / MM;
  const tokens: [string, Letter][] = [];
  text.split("**").forEach((deel, i) => {
    const f = i % 2 ? bold : font;
    for (const w of deel.split(" ")) if (w) tokens.push([w, f]);
  });
  let line: [string, Letter][] = [];
  let lw = 0.0;
  const sp = textW(" ", font, size);
  const flush = () => {
    let cx = x;
    for (const [w, f] of line) {
      p?.tekst(cx, y, w, size, f);
      cx += textW(w, f, size) + sp;
    }
    y -= leading!;
  };
  for (const [w, f] of tokens) {
    const ww = textW(w, f, size);
    if (line.length && lw + ww > width) {
      flush();
      line = [];
      lw = 0.0;
    }
    line.push([w, f]);
    lw += ww + sp;
  }
  if (line.length) flush();
  return y;
}

function column(p: Pagina | null, x: number, yy: number, head: string, lines: string[], fs: number): number {
  p?.tekst(x, yy, head, 11, "Libron-Bold", ACCENT);
  yy -= 6;
  for (const ln of lines) yy = rich(p, x, yy, ln, fs, 87) - 1.5;
  return yy;
}

export function modulesText(inst: Instance, lang: Taal): string {
  const names: string[] = [];
  for (const m of inst.modules ?? []) {
    const n = moduleBase(m.name);
    if (!names.includes(n)) names.push(n);
  }
  const parts = names.map((n) => {
    const k = inst.modules.filter((m) => moduleBase(m.name) === n).length;
    const nn = lang === "nl" ? nlNames(inst, n) : n;
    return `${k} ${nn}${k > 1 && !nn.endsWith("s") ? "s" : ""}`;
  });
  return parts.length ? parts.join(", ") : lang === "nl" ? "1 figuur" : "1 figure";
}

function frontPage(p: Pagina, inst: Instance, thread: Draad, lang: Taal, fourPages: boolean): string[] {
  const Hh = 297;
  const ext = extent(inst);
  const mods = modulesText(inst, lang);
  p.tekst(15, Hh - 25, inst.title ?? inst.name, 22, "Libron-Bold");
  p.tekst(15, Hh - 32, pyFmt(g(lang, "subtitle"), inst.spine, mods), 10, "Libron", GREY);
  // foto: in Bound een plaatshouder (B18; de foto als onderlaag is N5)
  const y0 = Hh - 40 - 60;
  p.rechthoek(15, y0, 180, 60, null, GREY, 1 / MM, [2, 2]);
  const ph = g(lang, "photo");
  p.tekst(105 - textW(ph, "Libron-Italic", 9) / 2, y0 + 29, ph, 9, "Libron-Italic", GREY);
  // kerngegevens
  const facts = [
    `${inst.spine} mm`,
    pyFmt(g(lang, "holes_grid"), Object.keys(inst.holes).length, inst.grid ?? 5),
    mods,
    pyFmt(
      g(lang, "thread"),
      thread.cut_cm,
      thread.x_spine,
      lang === "nl" ? pyG(thread.block_mm).replace(".", ",") : thread.block_mm,
      thread.assumed ? (lang === "nl" ? " (aangenomen)" : " (assumed)") : "",
    ),
    pyFmt(g(lang, "mm_depth"), ext.y_min, ext.y_max),
    pyFmt(g(lang, "edge_d"), r1(ext.head), r1(ext.tail)),
  ];
  let y = y0 - 8;
  const [bw, bh] = [58, 14];
  (G[lang].facts as string[]).forEach((lab, i) => {
    const [col, row] = [i % 3, Math.floor(i / 3)];
    const x = 15 + col * (bw + 3);
    const yy = y - row * (bh + 3) - bh;
    p.rechthoek(x, yy, bw, bh, PALE);
    p.tekst(x + 2, yy + bh - 4.5, lab.toUpperCase(), 7.5, "Libron-Bold", ACCENT);
    wrapText(facts[i]!, bw - 4, 9)
      .slice(0, 2)
      .forEach((ln, j) => p.tekst(x + 2, yy + bh - 9 - j * 4, ln, 9));
  });
  y = y - 2 * (bh + 3) - 6;
  p.tekst(15, y, g(lang, fourPages ? "contents4" : "contents"), 9, "Libron-Italic");
  y -= 4;
  p.tekst(15, y, g(lang, "sheet"), 8, "Libron", GREY);
  y -= 9;
  // twee kolommen
  const colw = 87;
  const hasAngled = (inst.wraps ?? []).some((w) => w.kind === "angled" || w.kind === "bridge");
  const hasWeave = Boolean(inst.weave?.length);
  const tag: Record<number, string> = { 2: "angled", 3: "angled", 4: "angled", 5: "angled", 6: "weave" };
  let hl = (G[lang].how_lines as string[]).filter((_, i) => (tag[i] !== "angled" || hasAngled) && (tag[i] !== "weave" || hasWeave));
  // de regel over herhalende modules (index 2) alleen als modules echt herhalen
  let gl = (G[lang].good_lines as string[]).filter((_, i) => i !== 2 || modulesRepeat(inst));
  if (inst.hidden_knot) {
    const cover = STRINGS[lang].back_cover!; // de schrijver begint altijd met "enter" vanaf de voorkant
    const k = inst.knot;
    hl = [...hl.slice(0, -1), pyFmt(g(lang, "hidden_how"), k, cover, k, k)];
    gl = [...gl, g(lang, "hidden_good")];
  }
  const cols: [string, string[]][] = [
    [g(lang, "how"), hl],
    [g(lang, "good"), gl],
  ];
  // 8,5 pt, dan kleiner, zodat de twee kolommen op het voorblad blijven
  let fs = 8.5;
  for (fs of [8.5, 8.0, 7.5, 7.0]) if (cols.every(([head, lines], i) => column(null, 15 + i * (colw + 6), y, head, lines, fs) >= 12)) break;
  for (const [i, [head, lines]] of cols.entries())
    if (column(p, 15 + i * (colw + 6), y, head, lines, fs) < 12) return [`front page: column '${head}' runs past the bottom of the page`];
  return [];
}

type Item = ["header", string] | ["step", string[]] | ["figure", string];

export function sequenceItems(inst: Instance, steps: Step[], lang: Taal): Item[] {
  const items: Item[] = [];
  let n = 0;
  const S = STRINGS[lang];
  for (const st of steps) {
    if (st.header) {
      const m = (inst.modules ?? []).filter((mm) => mm.name === st.header);
      if (m.length) {
        const hs = [...m[0]!.holes].sort((a, b) => a - b);
        const rng = hs[hs.length - 1]! - hs[0]! === hs.length - 1 ? `${hs[0]}–${hs[hs.length - 1]}` : hs.join(", ");
        const hdr = lang === "nl" ? nlNames(inst, st.header) : st.header;
        items.push(["header", `${capitalize(hdr)} · ${pyFmt(g(lang, "holes_in"), rng)}`]);
      } else {
        const defaultReturn = inst.return_name === undefined || inst.return_name === null || inst.return_name === "back along the stem";
        items.push(["header", st.header === inst.return_name && defaultReturn ? g(lang, "return") : capitalize(st.header)]);
      }
    }
    n += 1;
    let body = st.text();
    if (lang === "nl")
      body = body.replaceAll("enter", "in").replaceAll("exit", "uit").replaceAll("under the", "onder lijn").replaceAll("on the back,", "achterkant,").replaceAll(" line", "");
    if (lang === "nl") body = nlNames(inst, body);
    if (st.half) {
      let note = st.note;
      if (lang === "nl" && note) note = note.replaceAll("under the", "onder lijn").replaceAll("on the back,", "achterkant,").replaceAll(" line", "");
      note = note ? " " + note : "";
      if (st.half === "start") body = pyFmt(S.hidden_start!, st.hole, note, st.hole, st.verb === "enter" ? S.back_cover : S.front_cover);
      else {
        body = pyFmt(S.hidden_end!, st.hole, note, st.hole);
        if (st.edge) body = pyFmt(S.hidden_edge!, S[st.edge]) + body;
      }
    }
    const lines = [pyFmt(g(lang, "step"), n) + " " + body];
    if (n === 1 && !st.half) lines[0] += " " + g(lang, "start_note");
    for (const w of st.wraps) lines.push(shorthand(w, lang, inst));
    items.push(["step", lines]);
  }
  const tie = inst.tie;
  if (steps.length && steps[steps.length - 1]!.half === "end") {
    items.push(["figure", "knot"], ["header", g(lang, "tieoff")], ["step", [S.hidden_tie!]]);
  } else if (tie) {
    const last = steps[steps.length - 1]!.hole;
    items.push(["header", g(lang, "tieoff")], ["step", [pyFmt(S.tie_off!, last, inst.knot, inst.knot, tie[0], tie[1])]]);
  } else if (inst.tie_wrap) {
    items.push(["header", g(lang, "tieoff")], ["step", [pyFmt(S.tie_wrap!.replace(/^-+/, ""), S[inst.tie_wrap], inst.knot)]]);
  }
  return items;
}

const FIG_H = 16.0; // mm: de doorsnede van de verborgen knoop boven de kop Afhechten
const LABEL_RATIO = 0.7; // "Step N:" vet op 70 % van de tekstgrootte, op dezelfde basislijn
const STEP_LABEL_RE = /^((?:Step|Stap) \d+:) (.*)$/;

const splitLabel = (ln: string): [string | null, string] => {
  const m = STEP_LABEL_RE.exec(ln);
  return m ? [m[1]!, m[2]!] : [null, ln];
};

/** Afgebroken regels van één reeksregel; de eerste regel van een stap laat plaats voor het kleine vette label. */
function stepLines(ln: string, colw: number, size: number): string[] {
  const italic = ln.startsWith("–");
  const f: Letter = italic ? "Libron-Italic" : "Libron";
  const [label, body] = splitLabel(ln);
  const width = colw - (italic ? 3.5 : 1);
  if (!label) return wrapText(ln, width, size, f);
  const lw = textW(label, "Libron-Bold", size * LABEL_RATIO) + textW(" ", f, size);
  const words = body.split(/\s+/).filter(Boolean);
  const first: string[] = [];
  let rest = words;
  for (let i = 0; i < words.length; i++) {
    const t = [...first, words[i]!].join(" ");
    if (textW(t, f, size) > width - lw && first.length) {
      rest = words.slice(i);
      break;
    }
    first.push(words[i]!);
    rest = words.slice(i + 1);
  }
  return [first.join(" "), ...(rest.length ? wrapText(rest.join(" "), width, size, f) : [])];
}

/** Verborgen knoop: doorsnede door het knoopgat (template.py knot_section), in pt zoals de canvas; (x, y) linksonder. */
function knotSection(p: Pagina, x: number, y: number, w: number, h: number, kind: "start" | "finish", lw = 0.6, label: string | null = null, fontSize = 6.0) {
  // alles in punten; omzetten naar mm
  const m = (v: number) => v / MM;
  const lijn = (x0: number, y0: number, x1: number, y1: number, breedte: number, kleur = ZWART, dash?: number[], kap?: "round") =>
    p.lijn(m(x0), m(y0), m(x1), m(y1), m(breedte), kleur, dash?.map(m), kap);
  const top = y + h * 0.86;
  const bot = y + h * 0.14;
  const mid = (top + bot) / 2;
  const hx = x + w * 0.42;
  const gap = h * 0.07;
  lijn(x, top, x + w, top, lw * 1.6);
  lijn(x, bot, x + w, bot, lw * 1.6); // kaften
  for (const k of [1, 2]) {
    // bladen
    const a = top - ((top - mid - gap) * k) / 3;
    const b = bot + ((mid - gap - bot) * k) / 3;
    lijn(x, a, x + w, a, lw * 0.5, TP_GREY);
    lijn(x, b, x + w, b, lw * 0.5, TP_GREY);
  }
  lijn(x, mid + gap, x + w, mid + gap, lw * 0.5, TP_GREY);
  lijn(x, mid - gap, x + w, mid - gap, lw * 0.5, TP_GREY);
  lijn(x, bot, x, top, lw * 0.9); // rugkant
  lijn(hx, bot - h * 0.04, hx, top + h * 0.04, lw * 0.5, TP_GREY, [0.6, 1.2]); // het gat
  const r = Math.max(0.8, lw * 1.6);
  const gestippeld = (x0: number, y0: number, x1: number, y1: number) => lijn(x0, y0, x1, y1, lw * 1.4, ZWART, [0.01, lw * 1.4 * 2.5], "round");
  if (kind === "start") {
    gestippeld(hx, mid, hx, bot);
    lijn(hx, bot, hx, y + h * 0.01, lw * 1.4, ZWART, undefined, "round");
    p.pad(
      [
        [m(hx - r), m(y + h * 0.01 + r * 1.4)],
        [m(hx), m(y + h * 0.01 - r * 0.2)],
        [m(hx + r), m(y + h * 0.01 + r * 1.4)],
      ],
      null,
      ZWART,
      m(lw * 1.4),
      false,
    );
    gestippeld(hx, mid, x + w * 0.86, mid);
    p.cirkel(m(x + w * 0.86 + r), m(mid), m(r), WIT, ZWART, m(lw * 0.8));
  } else {
    const fx = x + w * 0.12;
    lijn(fx, top + lw, hx, top + lw, lw * 2.2, ZWART, undefined, "round");
    p.cirkel(m(fx), m(top + lw), m(r * 0.9), ZWART, null);
    gestippeld(hx, top, hx, mid);
    const kx = x + w * 0.6;
    gestippeld(hx, mid, kx, mid);
    gestippeld(kx, mid, x + w * 0.74, mid);
    p.cirkel(m(kx), m(mid), m(r * 1.25), ZWART, null);
  }
  if (label) p.tekst(m(x), m(y + h + 1), label, fontSize, "Libron-Italic", TP_GREY);
}

/** De reekspagina('s). Geeft [pagina's, problemen]; met `droog` alleen tellen. */
function sequencePages(inst: Instance, steps: Step[], lang: Taal, size = 7.6, ncol = 3): [Pagina[], string[]] {
  const W = 210;
  const Hh = 297;
  const probs: string[] = [];
  const paginas = [new Pagina(W, Hh)];
  let c = paginas[0]!;
  // band met het draaddiagram
  const ext = extent(inst);
  const s = Math.min((0.85 * (W - 20)) / inst.spine, 40 / (ext.y_max + 8));
  c.tekst(12, Hh - 15, pyFmt(g(lang, "seq_title"), inst.title ?? inst.name), 13, "Libron-Bold");
  const bandH = (ext.y_max + 8) * s + 8;
  const oy = Hh - 20 - bandH + 4;
  const F = new Frame(c, (W - inst.spine * s) / 2, oy, s);
  F.line([0, 0], [inst.spine, 0], 0.5);
  let labs: Box[] = headTailLabels(F, inst, lang, 1.0, 7, 0);
  const [, dprobs] = diagram(F, inst, true, 7, [6, 5.5, 5, 4.6]);
  probs.push(...dprobs);
  // het onderschrift mag niet tegen de kop- en staartlabels: waar het was als het vrij is, anders eronder
  let cap = pyFmt(g(lang, "diagram_scale"), pyRound(s * 100));
  if (inst.hidden_knot) cap = cap.slice(0, -1) + pyFmt(g(lang, "hidden_cap"), inst.knot) + ".";
  const capH = (7.5 * 0.7) / 2.835;
  labs = labs.map((b) => new Box(F.ox + b.x * s, F.oy + b.y * s, b.w * s, b.h * s, b.tag)); // pagina-mm
  let cy = oy - 5;
  let cbox = new Box(12, cy, textW(cap, "Libron-Italic", 7.5), capH, "caption");
  if (labs.some((b) => cbox.overlaps(b, 1.0))) {
    cy = Math.min(...labs.map((b) => b.y)) - 2.0 - capH;
    cbox = new Box(12, cy, cbox.w, capH, "caption");
  }
  if (labs.some((b) => cbox.overlaps(b, 0.5))) probs.push("sequence page: diagram caption overlaps the head/tail label");
  c.tekst(12, cy, cap, 7.5, "Libron-Italic", GREY);
  let top = cy - 5;
  const items = sequenceItems(inst, steps, lang);
  const gap = 4;
  const colw = (W - 24 - (ncol - 1) * gap) / ncol;
  const lead = (size * 1.28) / MM;
  const bottom = 12;
  const height = (it: Item): number => {
    if (it[0] === "header") return lead + 3.2;
    if (it[0] === "figure") return FIG_H + 5;
    let h = 0;
    for (const ln of it[1]) h += lead * stepLines(ln, colw, size).length;
    return h + 0.8;
  };
  let col = 0;
  let y = top;
  const newPage = () => {
    c = new Pagina(W, Hh);
    paginas.push(c);
    top = Hh - 15;
    col = 0;
    y = top;
  };
  for (let i = 0; i < items.length; i++) {
    const it = items[i]!;
    let need: number;
    if (it[0] === "header" || it[0] === "figure") {
      // bij het volgende item houden
      need = height(it) + (i + 1 < items.length ? height(items[i + 1]!) : 0);
      if (it[0] === "figure" && i + 2 < items.length) need += height(items[i + 2]!);
    } else need = height(it);
    if (y - need < bottom) {
      col += 1;
      y = top;
      if (col >= ncol) newPage();
    }
    const x = 12 + col * (colw + gap);
    if (it[0] === "figure") {
      const fw = Math.min(40.0, colw) / 2 - 1.5;
      (["start", "finish"] as const).forEach((kind, j) =>
        knotSection(c, (x + j * (fw + 3)) * MM, (y - FIG_H - 1) * MM, fw * MM, (FIG_H - 3) * MM, kind, 0.55, (G[lang].section as string[])[j]!, 6.0),
      );
      y -= FIG_H + 5;
      continue;
    }
    if (it[0] === "header") {
      c.rechthoek(x, y - lead - 1, colw, lead + 2, PALE);
      c.tekst(x + 1.2, y - lead + 0.6, it[1], size, "Libron-Bold", ACCENT);
      y -= lead + 3.2;
    } else {
      for (const ln of it[1]) {
        const italic = ln.startsWith("–");
        const f: Letter = italic ? "Libron-Italic" : "Libron";
        const xx = x + (italic ? 3.0 : 0);
        const [label] = splitLabel(ln);
        stepLines(ln, colw, size).forEach((sub, k) => {
          let cx = xx;
          if (label && k === 0) {
            c.tekst(cx, y - lead + 0.8, label, size * LABEL_RATIO, "Libron-Bold");
            cx += textW(label, "Libron-Bold", size * LABEL_RATIO) + textW(" ", f, size);
          }
          c.tekst(cx, y - lead + 0.8, sub, size, f);
          y -= lead;
          if (cx - x + textW(sub, f, size) > colw) probs.push(`text wider than its column: '${sub}'`);
        });
      }
      y -= 0.8;
    }
  }
  return [paginas, probs];
}

export interface Handleiding {
  titel: string;
  paginas: { svg: string; formaat: "staand" | "liggend" }[];
  problemen: string[];
}

/** De handleiding. front = met voorblad (dan een lege pagina als het sjabloon anders op een even pagina valt). */
export function maakHandleiding(inst: Instance, steps: Step[], thread: Draad, lang: Taal = "en", front = false): Handleiding {
  // eerst inkorten vóór er pagina's bij komen: 3 kolommen op 7,6 pt, dan 4 kolommen op 7,0 en 6,4 pt
  let [size, ncol] = [7.6, 3];
  let seq: [Pagina[], string[]] = [[], []];
  for (const [sz, nc] of [
    [7.6, 3],
    [7.0, 4],
    [6.4, 4],
  ] as const) {
    seq = sequencePages(inst, steps, lang, sz, nc);
    [size, ncol] = [sz, nc];
    if (seq[0].length === 1) break;
  }
  void size;
  void ncol;
  const probs: string[] = [];
  const paginas: Handleiding["paginas"] = [];
  const nSeq = seq[0].length;
  if (front) {
    const v = new Pagina(210, 297);
    probs.push(...frontPage(v, inst, thread, lang, nSeq > 1));
    paginas.push({ svg: v.svg(), formaat: "staand" });
  }
  probs.push(...seq[1]);
  for (const p of seq[0]) paginas.push({ svg: p.svg(), formaat: "staand" });
  const voor = (front ? 1 : 0) + nSeq;
  if (front && voor % 2 === 1) {
    const leeg = new Pagina(210, 297);
    const t = g(lang, "blank");
    leeg.tekst(105 - textW(t, "Libron-Italic", 10) / 2, 150, t, 10, "Libron-Italic", TP_GREY);
    paginas.push({ svg: leeg.svg(), formaat: "staand" });
  }
  const tp = new Pagina(297, 210);
  probs.push(...templatePage(tp, inst, lang, thread, true));
  paginas.push({ svg: tp.svg(), formaat: "liggend" });
  return { titel: `${inst.title ?? inst.name} – guide, ${inst.spine} mm`, paginas, problemen: probs };
}

export { TEXT };
