// Plan 0.7, S3b (B8): de opdrachtregel `bound stab …` voor de Claude-skill stab-binding, uit dezelfde TypeScript-kern
// als de app. Dezelfde opdrachten en opties als `jsb` (stabapp/jsb/cli.py), dezelfde uitvoer en bestandsnamen.
//
//   bound stab check     PATTERN [--size N]                      reeks, controles, draadtabel
//   bound stab sequence  PATTERN [--size N] [--lang en|nl] [-o F] de reeks (.txt)
//   bound stab sketch    PATTERN [--size N] [--zoom X0 X1] [-o F] schets (SVG) + notities
//   bound stab template  PATTERN -o DIR [--sizes 297 210] [--lang] [--block MM] [--hidden-knot]
//   bound stab finalise  PATTERN -o DIR [--sizes ...] [--lang] [--block MM] [--front] [--hidden-knot]
//   bound stab thread    PATTERN [--size N] [--block MM ...] [--cut CM --left CM] [--hidden-knot]
//   bound stab verify    PATTERN SEQ.txt [--size N]
//   bound stab expand    PATTERN --size N [-o F]
//   bound stab renumber  PATTERN [-o F]
//   bound stab extract   FILE.pdf [-o F]
//   bound stab steps     PATTERN -o DIR [--sizes ...] [--cols 2 3] [--block MM] [--simple] [--hidden-knot]
//   bound stab motif     FILE_motif.json [--count 3] [--write] [--sketch F] [--pattern F]
//
// Niet meer: `photo` en `stylerefs` (B18).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { checkGeometry, checkSequence, report } from "../kern/controles";
import { breakdown, calc, calibrate, PARAMS, table, type Draad, type Marges } from "../kern/draad";
import { kloonJson } from "../kern/json";
import { fill, tinyPattern, validate } from "../kern/motief";
import { expand, isInstance, leesPatroon, renumber, sizesOf, type Instance, type Patroon } from "../kern/patroon";
import { bewaarTekst, indexLines, updatesBlock } from "../kern/project";
import { pyFixed, pyFmt, pyG } from "../kern/py";
import { formatText, parseText, stepsEqual, write, type Step, type Taal } from "../kern/reeks";
import { leesBijlage } from "../pdf/bijlage";
import type { LetterLader } from "../../gedeeld/pdf/letters";
import { maakHandleiding } from "../teken/handleiding";
import { schetsSvg } from "../teken/schets";
import { maakStappenblad } from "../teken/stappenblad";
import { maakTemplate } from "../teken/template";

export interface Uitvoer {
  out: (s: string) => void;
  err: (s: string) => void;
}

type Opties = Record<string, string | string[] | boolean | undefined>;

const LIJST = new Set(["block", "sizes", "cols", "zoom"]);
const VLAG = new Set(["hidden-knot", "front", "no-front", "preview", "simple", "write", "no-numbers"]);

function parse(args: string[]): { pos: string[]; opt: Opties } {
  const pos: string[] = [];
  const opt: Opties = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (a === "-o") opt.o = args[++i];
    else if (a.startsWith("--")) {
      const k = a.slice(2);
      if (VLAG.has(k)) opt[k] = true;
      else if (LIJST.has(k)) {
        const w: string[] = [];
        while (i + 1 < args.length && !args[i + 1]!.startsWith("-")) w.push(args[++i]!);
        opt[k] = w;
      } else opt[k] = args[++i];
    } else pos.push(a);
  }
  return { pos, opt };
}

const getal = (v: unknown): number | undefined => (v === undefined ? undefined : Number(v));
const lijst = (v: unknown): number[] | undefined => (Array.isArray(v) ? v.map(Number) : undefined);

function laad(pad: string): Patroon {
  const r = leesPatroon(readFileSync(pad, "utf8"));
  if (!r.ok) throw new Error(`${pad}: ${r.fouten.join("; ")}`);
  return r.patroon;
}

function marges(o: Opties): Marges {
  return { SLACK: getal(o.slack), START_TAIL: getal(o["start-tail"]), END_TAIL: getal(o["end-tail"]) };
}

function inst(o: Opties, p: Patroon, size?: number): Instance {
  const i = expand(p, size ?? getal(o.size));
  const b = lijst(o.block);
  if (b?.length) i.block = b[0]!;
  if (o["hidden-knot"]) i.hidden_knot = true;
  return i;
}

/** De ene draadberekening: --block is de gemeten genaaide dikte; zonder: die van het patroon, "assumed". */
function draad(o: Opties, i: Instance, steps: Step[]): Draad {
  const b = lijst(o.block)?.[0];
  return calc(i, steps, b ?? null, marges(o));
}

const hk = (o: Opties) => (o["hidden-knot"] ? "hidden-knot_" : "");
const maten = (o: Opties, p: Patroon) => lijst(o.sizes)?.map(Math.trunc) ?? sizesOf(p);
const taal = (o: Opties): Taal => (o.lang === "nl" ? "nl" : "en");

function draadRegel(t: Draad): string {
  return pyFmt("- thread: cut %d cm (%.1f × spine) at %g mm sewn thickness%s; ", t.cut_cm, t.x_spine, t.block_mm, t.assumed ? " (assumed)" : "");
}

export interface PdfMaker {
  pdf: (paginas: { svg: string; formaat: "staand" | "liggend" }[], titel: string, patroon: string | null) => Promise<Uint8Array>;
}

export async function hoofd(argv: string[], uit: Uitvoer, pdf: PdfMaker | null): Promise<number> {
  const [cmd, ...rest] = argv;
  const { pos, opt } = parse(rest);
  const p = () => laad(pos[0]!);
  // zoals argparse in jsb: template, finalise en steps hebben -o nodig
  if ((cmd === "template" || cmd === "finalise" || cmd === "steps") && typeof opt.o !== "string") {
    uit.err(`usage: bound stab ${cmd} PATTERN -o OUTDIR
bound stab ${cmd}: error: the following arguments are required: -o`);
    return 2;
  }
  switch (cmd) {
    case "check": {
      const i = inst(opt, p());
      const steps = write(i);
      uit.out(report(i, steps));
      const t = draad(opt, i, steps);
      const tab = table(i, steps, [3, 5, 8], marges(opt));
      uit.out(draadRegel(t) + Object.entries(tab).map(([k, v]) => `${v} cm at ${pyG(Number(k))} mm`).join(", "));
      uit.out("- thread breakdown: " + breakdown(t));
      return checkSequence(i, steps).length ? 1 : 0;
    }
    case "sequence": {
      const i = inst(opt, p());
      const steps = write(i);
      const txt = formatText(i, steps, true, taal(opt));
      if (opt.o) {
        writeFileSync(opt.o as string, txt);
        uit.out(`wrote ${opt.o}`);
      } else uit.out(txt.replace(/\n$/, ""));
      const probs = checkSequence(i, steps);
      uit.err(`sequence check: ${probs.length ? JSON.stringify(probs) : "passed"}`);
      return 0;
    }
    case "sketch": {
      const i = inst(opt, p());
      const zoom = lijst(opt.zoom) as [number, number] | undefined;
      const s = schetsSvg(i, zoom ?? null, 4.0, !opt["no-numbers"]);
      const outPad = (opt.o as string) ?? `${i.name}_sketch_${i.spine}.svg`;
      writeFileSync(outPad, s);
      const steps = write(i);
      const g = checkGeometry(i, 5, 5, steps);
      const t = draad(opt, i, steps);
      uit.out(`wrote ${outPad}`);
      uit.out(
        pyFmt(
          "Draft notes: %d mm spine, %d holes, %d lines, %d wraps; tightest spacing %.1f mm (holes %d–%d); busiest hole %d with %d passes; holes %g–%g mm from the spine, %g mm from the head and %g mm from the tail; thread about %d cm (%d mm block).",
          i.spine,
          g.holes,
          g.lines,
          g.wraps,
          g.min_spacing_mm,
          g.min_spacing_pair?.[0],
          g.min_spacing_pair?.[1],
          g.busiest_hole,
          g.busiest_passes,
          g.depth_min,
          g.depth_max,
          g.from_head,
          g.from_tail,
          t.cut_cm,
          t.block_mm,
        ),
      );
      for (const w of g.warnings) uit.out("  ! " + w);
      if (g.crossings_unspecified.length) uit.out(`  ! crossings without a hole and without over/under: ${JSON.stringify(g.crossings_unspecified.slice(0, 6))}`);
      return 0;
    }
    case "template":
    case "finalise":
      return deliver(opt, pos, uit, pdf, cmd === "finalise");
    case "thread": {
      const i = inst(opt, p());
      const steps = write(i);
      const blocks = lijst(opt.block)?.length ? lijst(opt.block)! : [3, 5, 8];
      for (const b of blocks) {
        const t = calc(i, steps, b, marges(opt));
        uit.out(pyFmt("sewn %s mm: cut %d cm (%.1f × spine); %s", pyG(b).padStart(4), t.cut_cm, t.x_spine, breakdown(t)));
      }
      const cut = getal(opt.cut);
      const left = getal(opt.left);
      if (cut !== undefined && left !== undefined) {
        const c = calibrate(i, steps, cut, left, blocks[0], marges(opt));
        uit.out(
          pyFmt("calibration: used %g cm; implied slack %.3f (current %.2f); predicted cut %d cm", c.used_cm, c.implied_slack, c.thread.params.SLACK, c.predicted_cut_cm),
        );
        uit.out(
          pyFmt(
            "index line: cut %g cm, %g cm left, so about %g cm used (%.1f × spine); formula predicted %d cm at %g mm sewn.",
            cut,
            left,
            c.used_cm,
            c.used_cm / (i.spine / 10),
            c.predicted_cut_cm,
            blocks[0],
          ),
        );
      }
      return 0;
    }
    case "verify": {
      const i = inst(opt, p());
      const steps = parseText(readFileSync(pos[1]!, "utf8"));
      // schuine omslagen in een gelezen bestand hebben geen punt: neem het uit het patroon
      const pts = new Map((i.wraps ?? []).map((w) => [`${w.hole}|${w.kind}|${w.to ?? ""}`, w.point]));
      for (const st of steps) for (const w of st.wrap_data) w.point = pts.get(`${st.hole}|${w.kind}|${w.to ?? ""}`);
      const probs = checkSequence(i, steps);
      uit.out(`verify ${pos[1]}: ${probs.length ? ["", ...probs].join("\n  ") : "passed"}`);
      const d = stepsEqual(write(i), steps);
      uit.out(`compared with the writer's sequence: ${d.length ? `${d.length} differences, first: ${JSON.stringify(d.slice(0, 3))}` : "identical"}`);
      return probs.length ? 1 : 0;
    }
    case "expand": {
      const i = inst(opt, p());
      const outPad = (opt.o as string) ?? `${i.name}_instance_${i.spine}.json`;
      writeFileSync(outPad, bewaarTekst(i));
      uit.out(`wrote ${outPad}`);
      return 0;
    }
    case "renumber": {
      const pp = p();
      if (!isInstance(pp)) {
        uit.out("renumber works on instance patterns; motif patterns are numbered by construction");
        return 1;
      }
      const out = renumber(expand(pp));
      const doel = (opt.o as string) ?? pos[0]!;
      writeFileSync(doel, bewaarTekst(out));
      uit.out(`wrote ${doel}`);
      uit.out(report(out, write(out)));
      return 0;
    }
    case "extract": {
      const t = leesBijlage(new Uint8Array(readFileSync(pos[0]!)));
      if (!t) {
        uit.out(`no pattern file embedded in ${pos[0]}`);
        return 1;
      }
      const d = JSON.parse(t) as { name: string };
      const outPad = (opt.o as string) ?? `${d.name}_pattern.json`;
      writeFileSync(outPad, bewaarTekst(d));
      uit.out(`wrote ${outPad}`);
      return 0;
    }
    case "steps": {
      if (!pdf) throw new Error("steps needs the PDF maker");
      const pp = p();
      const od = opt.o as string;
      mkdirSync(od, { recursive: true });
      for (const size of maten(opt, pp)) {
        const i = inst(opt, pp, size);
        for (const cols of (lijst(opt.cols) ?? [2]) as (2 | 3)[]) {
          const naam = `${i.name}_steps_${hk(opt)}${size}${cols === 2 ? "" : "_3col"}.pdf`;
          const steps = write(i);
          const r = maakStappenblad(i, steps, draad(opt, i, steps), cols, Boolean(opt.simple));
          writeFileSync(join(od, naam), await pdf.pdf(r.paginas.map((svg) => ({ svg, formaat: "staand" })), r.titel, null));
          const v = r.verslag;
          uit.out(
            `wrote ${join(od, naam)}: ${v.frames} frames on ${v.pages} pages` +
              (v.zoomed ? pyFmt(", zoomed (%g mm of spine per frame, scale %.2f)", v.window_mm, v.scale) : ", whole spine per frame") +
              (v.split ? `, ${Math.trunc(v.split / 2)} split steps (a = cover where the wrap starts, b = other cover)` : ""),
          );
        }
      }
      return 0;
    }
    case "motif": {
      const mf = JSON.parse(readFileSync(pos[0]!, "utf8")) as Record<string, unknown>;
      const count = Math.trunc(getal(opt.count) ?? 3);
      const c = validate(mf, count);
      uit.out(`Motif ${mf.name} (${mf.status ?? "?"}): ${c.problems.length ? "NOT valid" : "valid"}`);
      for (const x of c.problems) uit.out("  ! " + x);
      for (const x of c.notes) uit.out("  - " + x);
      if (c.info.size)
        uit.out(pyFmt("- size %g x %g mm; features: %s", c.info.size.width, c.info.size.depth, c.info.features?.length ? c.info.features.join(", ") : "none"));
      if (c.info.report) {
        uit.out(`- ${count} copies at pitch.preferred on a 210 mm spine:`);
        uit.out("  " + c.info.report.replaceAll("\n", "\n  "));
      }
      if (opt.write && c.info.size) {
        writeFileSync(pos[0]!, bewaarTekst(fill(mf, c.info)));
        uit.out(`wrote size and features into ${pos[0]}`);
      }
      if (opt.pattern) {
        writeFileSync(opt.pattern as string, bewaarTekst(tinyPattern(mf, count)));
        uit.out(`wrote ${opt.pattern}`);
      }
      if (opt.sketch && c.info.size) {
        writeFileSync(opt.sketch as string, schetsSvg(expand(tinyPattern(mf, count), 210)));
        uit.out(`wrote ${opt.sketch}`);
      }
      return c.problems.length ? 1 : 0;
    }
    default:
      uit.err(`unknown command '${cmd}'. Commands: check sequence sketch template finalise thread verify expand renumber extract steps motif`);
      return 2;
  }
}

/** template / finalise (jsb _deliver). */
async function deliver(opt: Opties, pos: string[], uit: Uitvoer, pdf: PdfMaker | null, guide: boolean): Promise<number> {
  if (!pdf) throw new Error("template/finalise need the PDF maker");
  const bron = readFileSync(pos[0]!, "utf8");
  const pp = laad(pos[0]!);
  const od = opt.o as string;
  mkdirSync(od, { recursive: true });
  const lang = taal(opt);
  const insts = new Map<number, Instance>();
  const threads = new Map<number, Draad>();
  const files: string[] = [];
  let allprobs: string[] = [];
  for (const size of maten(opt, pp)) {
    const i = inst(opt, pp, size);
    const steps = write(i);
    let probs = checkSequence(i, steps);
    const t = draad(opt, i, steps);
    insts.set(size, i);
    threads.set(size, t);
    const base = (soort: string) => join(od, `${i.name}_${soort}_${hk(opt)}${size}`);
    const seq = base("sequence") + ".txt";
    writeFileSync(seq, formatText(i, steps, true, lang));
    files.push(basename(seq));
    let pad: string;
    if (guide) {
      pad = base(lang === "nl" ? "handleiding" : "guide") + ".pdf";
      const h = maakHandleiding(i, steps, t, lang, Boolean(opt.front));
      probs = [...probs, ...h.problemen];
      writeFileSync(pad, await pdf.pdf(h.paginas, h.titel, bron));
    } else {
      pad = base("template") + ".pdf";
      const tp = maakTemplate(i, t, lang);
      probs = [...probs, ...tp.problemen];
      writeFileSync(pad, await pdf.pdf(tp.paginas.map((svg) => ({ svg, formaat: "liggend" })), tp.titel, bron));
    }
    files.push(basename(pad));
    uit.out(report(i, steps, undefined, probs));
    uit.out(draadRegel(t) + breakdown(t));
    const lay = probs.filter((x) => /overlap|leaves|font|column/.test(x));
    uit.out(
      "- layout check: " +
        (lay.length
          ? "FAILED: " + probs.slice(0, 6).join("; ")
          : `passed (all text inside the template area, nothing overlaps a hole or another label, diagram numbers clear of each other and of the holes${guide ? ", fonts embedded, no text outside its column" : ""})`),
    );
    allprobs = [...allprobs, ...probs];
  }
  const pf = join(od, `${pp.name}_pattern.json`);
  writeFileSync(pf, bewaarTekst(pp));
  files.push(basename(pf));
  uit.out("");
  uit.out(updatesBlock(indexLines(insts, threads, null, files.filter((f) => !f.endsWith(".json"))), [basename(pf)]));
  return allprobs.length ? 1 : 0;
}

/** Lettertypen voor de PDF van schijf: naast het script (assets/fonts) of in de bronmap van Bound. */
export function letterLaderVan(mappen: string[]): LetterLader {
  return async () => {
    const zoek = (n: string) => {
      for (const m of mappen) if (existsSync(join(m, n))) return readFileSync(join(m, n)).toString("base64");
      throw new Error(`lettertype ${n} niet gevonden in ${mappen.join(", ")}`);
    };
    return {
      regulier: zoek("Libron-Regular.ttf"),
      vet: zoek("Libron-Bold.ttf"),
      cursief: zoek("Libron-Italic.ttf"),
      vetCursief: zoek("Libron-BoldItalic.ttf"),
      reserveRegulier: zoek("DejaVuSans.ttf"),
      reserveVet: zoek("DejaVuSans-Bold.ttf"),
    };
  };
}

export { PARAMS, kloonJson, pyFixed, dirname };
