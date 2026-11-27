// Plan 0.7, S3b: regels voor de projectindex en het blok PROJECT UPDATES (port van jsb/project.py; SKILL.md
// "Project updates": `template`/`finalise` eindigen met dit blok, de persoon plakt het in de projectindex).
import type { Draad } from "./draad";
import { extent, type Instance } from "./patroon";
import { pyFixed, pyG } from "./py";

/** Regels voor PROJECT_FILE_INDEX deel B. */
export function indexLines(instPerMaat: Map<number, Instance>, draadPerMaat: Map<number, Draad>, status: string | null = null, files: string[] = []): string {
  const first = [...instPerMaat.values()][0]!;
  status ??= ({ sewn: "SEWN", delivered: "delivered, not sewn", draft: "draft" } as Record<string, string>)[first.status ?? "draft"] ?? first.status;
  const out = [`${(first.title ?? first.name).toUpperCase()} (${first.designer || "own design"}) – ${status}`];
  if (files.length) out.push("- " + files.join(", "));
  const maten = [...instPerMaat.keys()].sort((a, b) => a - b);
  out.push("- " + maten.map((s) => `${s} mm: ${Object.keys(instPerMaat.get(s)!.holes).length} holes, ${(instPerMaat.get(s)!.wraps ?? []).length} wraps`).join("; "));
  const e = extent(first);
  out.push(
    first.tie
      ? `- Holes ${pyG(e.y_min)}–${pyG(e.y_max)} mm from the spine. The knot sits in hole ${first.knot}; the tie forms line ${first.tie[0]}–${first.tie[1]}.`
      : `- Holes ${pyG(e.y_min)}–${pyG(e.y_max)} mm from the spine.`,
  );
  out.push(
    "- Thread: " +
      maten.map((s) => `${draadPerMaat.get(s)!.cut_cm} cm (${pyFixed(draadPerMaat.get(s)!.x_spine, 1)} × spine) for ${s} mm`).join("; ") +
      `, assuming a ${Math.trunc(first.block)} mm book block.`,
  );
  return out.join("\n");
}

export function updatesBlock(indexText: string, filesToUpload: string[] = [], ruleChanges: string[] = []): string {
  const out = ["PROJECT UPDATES", "Index (Part B):", indexText];
  if (filesToUpload.length) out.push("Files to upload to the project: " + filesToUpload.join(", "));
  if (ruleChanges.length) out.push("Rule changes: " + ruleChanges.join(" "));
  return out.join("\n");
}

/** Het patroonbestand zoals jsb het bewaart (PT.save): inspringen 1, korte lijsten op één regel. */
export function bewaarTekst(obj: unknown): string {
  let txt = JSON.stringify(obj, null, 1);
  // Python json.dumps(ensure_ascii=False) schrijft "1.0" voor een float; JS "1": bij het lezen gelijk
  txt = txt.replace(/\[\s+((?:-?[\d.]+,\s*)*-?[\d.]+)\s+\]/g, (_m, g1: string) => "[" + g1.replace(/,\s+/g, ", ") + "]");
  txt = txt.replace(/\{\s+("hole": \d+,\s+"kind": "\w+"(?:,\s+"\w+": [^\n{}]+)*)\s+\}/g, (_m, g1: string) => "{" + g1.replace(/,\s+/g, ", ") + "}");
  return txt + "\n";
}
