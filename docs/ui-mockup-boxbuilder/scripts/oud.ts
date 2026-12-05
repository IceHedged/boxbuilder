import { berekenTemplate, nieuwOntwerpVan } from "./src/boxbuilder/kern/templates/index.ts";
import { templatekaartFrames } from "./src/boxbuilder/teken/templatekaart.ts";
import { writeFileSync } from "fs";
const uit:any={};
for (const [t,p] of [["d4",undefined],["d3",undefined],["bakkentoren","d5"],["d7",undefined]] as const) {
  const r = berekenTemplate(nieuwOntwerpVan(t as any,"nl",p,"x"));
  const key=t+(p?"-"+p:"");
  uit[key]={statisch: templatekaartFrames(r,1)[0], frames: templatekaartFrames(r,24)};
}
const s=JSON.stringify(uit).replace(/(\d+\.\d)\d+/g,"$1");
writeFileSync("/home/claude/mock/oud.json", s); console.log(s.length);
