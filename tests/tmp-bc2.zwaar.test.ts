import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { RECEPTEN } from "../src/boxbuilder/kern/instructie/bekleden";
import { beeldcontrole } from "../src/boxbuilder/kern/instructie/controle";
import { veelhoekenVan } from "../src/boxbuilder/kern/instructie/raster";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { bspStukken } from "../src/boxbuilder/teken/bsp";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { kaarten08 } from "./helpers/kaarten-08";
it("x", () => {
  const tk = teksten("nl");
  const u: string[] = [];
  for (const { naam, o } of kaarten08()) {
    const r = berekenTemplate(o);
    const { model, staat, stappen } = maakBeeldmodel(o, r);
    const f = beeldcontrole(model, { r, stappen, staat, vlakken: handleidingVlakken(o, r), tekst: (t) => zinTekst(tk, t), recepten: RECEPTEN, papierKleuren: [] }, (b) => bspStukken(veelhoekenVan(b), b.camera), ["BC2", "BC12"]);
    for (const x of [...f.BC2.map((y) => "BC2 " + y), ...f.BC12.map((y) => "BC12 " + y)]) u.push(naam + " " + x);
  }
  writeFileSync("/tmp/claude-0/-home-user-boxbuilder/04dbff73-3300-52d8-8b06-7d49bb47a8af/scratchpad/bc2.txt", u.join("\n"));
}, 600000);
