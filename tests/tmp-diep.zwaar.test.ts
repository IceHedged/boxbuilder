import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { lichaam } from "../src/boxbuilder/kern/instructie/geometrie";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { kaarten08 } from "./helpers/kaarten-08";
it("diep", () => {
  const u: string[] = [];
  for (const { naam, o } of kaarten08()) {
    const r = berekenTemplate(o);
    const { model } = maakBeeldmodel(o, r);
    for (const s of model.stappen) for (const b of s.beelden) {
      const karton = b.delen.filter((d) => d.blok.materiaal === "karton" && !d.blok.volgt).map((d) => ({ id: d.blok.id, l: lichaam(d.blok) }));
      for (const p of b.papier) {
        if (p.punten.length < 3) continue;
        const c = p.punten.reduce((a, q) => [a[0] + q[0] / p.punten.length, a[1] + q[1] / p.punten.length, a[2] + q[2] / p.punten.length], [0, 0, 0]);
        const proef = [...p.punten.map((q) => [q[0] + (c[0] - q[0]) * 0.02, q[1] + (c[1] - q[1]) * 0.02, q[2] + (c[2] - q[2]) * 0.02]), c];
        let max = 0, wie = "";
        for (const k of karton) for (const q of proef) { const dd = -Math.max(...k.l.map((v) => v.n[0] * q[0]! + v.n[1] * q[1]! + v.n[2] * q[2]! - v.c)); if (dd > max) { max = dd; wie = k.id; } }
        if (max > 0.05) u.push([naam, s.id, b.id, b.soort, p.id, p.rol ?? "", wie, max.toFixed(2)].join(" "));
      }
    }
  }
  writeFileSync("/tmp/claude-0/-home-user-boxbuilder/04dbff73-3300-52d8-8b06-7d49bb47a8af/scratchpad/diep.txt", u.join("\n"));
}, 600000);
