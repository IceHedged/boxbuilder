// Plan 0.7, S3b (B8): `bound stab` geeft dezelfde uitvoer als `jsb` (check, thread, sequence, motif), voor elk
// patroon en elke maat (tests/stab/referentie/cli.json, gemaakt met de Python-versie).
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { hoofd } from "../../src/stab/cli/bound";

const REF = "tests/stab/referentie";
const cli = JSON.parse(readFileSync(`${REF}/cli.json`, "utf8")) as { args: string[]; code: number; stdout: string }[];
const tmp = mkdtempSync(join(tmpdir(), "bound-cli-"));

describe("S3b: bound stab = jsb", () => {
  for (const c of cli)
    it(c.args.join(" "), async () => {
      const args = c.args.map((a) => {
        if (a.startsWith("motieven/")) {
          // het motiefbestand zelf staat in de referentie als `bestand`
          const r = JSON.parse(readFileSync(`${REF}/${a}`.replace(/_motif\.json$/, "_motif.json"), "utf8")) as { bestand: unknown };
          const pad = join(tmp, a.slice("motieven/".length));
          writeFileSync(pad, JSON.stringify(r.bestand));
          return pad;
        }
        return a.startsWith("patronen/") ? `${REF}/${a}` : a;
      });
      let uit = "";
      const code = await hoofd(args, { out: (s) => (uit += s + "\n"), err: () => {} }, null);
      expect(uit).toBe(c.stdout);
      expect(code).toBe(c.code ?? 0);
    });
});

describe("zoals jsb: template, finalise en steps zonder -o", () => {
  for (const cmd of ["template", "finalise", "steps"])
    it(`${cmd}: foutcode 2 en de melding van argparse`, async () => {
      let fout = "";
      const code = await hoofd([cmd, `${REF}/patronen/tortoise-99.json`], { out: () => {}, err: (s) => (fout += s) }, null);
      expect(code).toBe(2);
      expect(fout).toContain("the following arguments are required: -o");
    });
});
