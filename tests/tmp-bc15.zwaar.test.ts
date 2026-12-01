import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { bc15 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { kaarten08 } from "./helpers/kaarten-08";
it("x", () => {
  const u: string[] = [];
  for (const { naam, o } of kaarten08()) {
    const r = berekenTemplate(o);
    const { model } = maakBeeldmodel(o, r);
    for (const x of bc15(model, r)) u.push(naam + " " + x);
  }
  writeFileSync("/tmp/claude-0/-home-user-boxbuilder/04dbff73-3300-52d8-8b06-7d49bb47a8af/scratchpad/bc15.txt", u.join("\n"));
}, 600000);
