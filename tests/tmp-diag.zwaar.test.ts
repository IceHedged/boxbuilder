import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { bc3, bc4, bc5 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { kaarten08 } from "./helpers/kaarten-08";
it("diag", () => {
  const u: string[] = [];
  const alleen = process.env.KAART?.split(",");
  for (const { naam, o } of kaarten08()) {
    if (alleen && !alleen.includes(naam)) continue;
    const r = berekenTemplate(o);
    const { model, fouten } = maakBeeldmodel(o, r);
    const stapVan = (x: string) => model.stappen.find((s) => s.beelden.some((b) => x.startsWith("beeld " + b.id + ":")))?.id;
    for (const x of bc3(model)) u.push(naam + " [" + stapVan(x) + "] BC3 " + x);
    for (const x of bc4(model)) u.push(naam + " BC4 " + x);
    for (const x of bc5(model)) u.push(naam + " BC5 " + x);
    for (const x of fouten) u.push(naam + " FOUT " + x);
  }
  writeFileSync("/tmp/claude-0/-home-user-boxbuilder/04dbff73-3300-52d8-8b06-7d49bb47a8af/scratchpad/diag.txt", u.join("\n"));
}, 600000);
