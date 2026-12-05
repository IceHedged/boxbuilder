import { berekenTemplate, nieuwOntwerpVan } from "./src/boxbuilder/kern/templates/index.ts";
import { maakHandleidingVan } from "./src/boxbuilder/pdf/handleiding.ts";
import { writeFileSync, mkdirSync } from "fs";
const o = nieuwOntwerpVan("d2" as any, "nl", undefined, "Ladekast blauw marmer");
const h = maakHandleidingVan(o, berekenTemplate(o), "nl", { aftekening: true, print: true });
mkdirSync("/tmp/pag",{recursive:true});
const kies=[0,1,2,3,4,6,9,14,23,25,28,29,30,31,47,52,55,63,77,78,79,80,81];
const meta:any[]=[];
for (const i of kies){ writeFileSync(`/tmp/pag/p${i}.svg`, (h.paginas[i] as any).svg); meta.push({i,t:(h.paginas[i] as any).titel}); }
writeFileSync("/tmp/pag/meta.json", JSON.stringify(meta));
