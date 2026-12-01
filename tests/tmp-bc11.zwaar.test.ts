import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { bc11 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { kaarten08 } from "./helpers/kaarten-08";
it("x", () => {
  const tk = teksten("nl");
  const u: string[] = [];
  const v: string[] = [];
  for (const { naam, o } of kaarten08()) {
    const r = berekenTemplate(o);
    const { model } = maakBeeldmodel(o, r);
    for (const x of bc11(model, (t) => zinTekst(tk, t))) { const st = model.stappen.find((s) => s.beelden.some((b) => x.startsWith("beeld " + b.id + ":")))!; u.push(naam + " [" + st?.id + "] " + x); }
    for (const s of model.stappen.filter((s) => s.id.endsWith(".skelet"))) v.push(naam + " " + s.nummer + " " + s.id + ": " + s.beelden.map((b) => b.id + " " + zinTekst(tk, b.zin)).join(" | "));
  }
  writeFileSync("/tmp/claude-0/-home-user-boxbuilder/04dbff73-3300-52d8-8b06-7d49bb47a8af/scratchpad/bc11.txt", u.join("\n"));
  writeFileSync("/tmp/claude-0/-home-user-boxbuilder/04dbff73-3300-52d8-8b06-7d49bb47a8af/scratchpad/skelet.txt", v.join("\n"));
}, 600000);
