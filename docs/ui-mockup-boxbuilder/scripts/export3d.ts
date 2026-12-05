import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "./src/boxbuilder/kern/templates/index.ts";
import { standVan, standBij, tafelHoeken } from "./src/boxbuilder/kern/stand.ts";
import { scharnierHoeken } from "./src/boxbuilder/kern/ruimte.ts";
import { vlakkenVan } from "./src/boxbuilder/kern/zicht.ts";
import nl from "./src/i18n/nl.json" with {type:"json"};
import { writeFileSync } from "fs";
const N:any=nl;
const S = Number(process.argv[2]||16);
const out:any[]=[];
let tot=0;
for (const k of KAARTEN) {
  const r = berekenTemplate(nieuwOntwerpVan(k.template,"nl",k.preset,"x"));
  const kap = tafelHoeken(r);
  // voorstel TK8: geen scharnier verder open dan de tafel toelaat (D4: de vleugels plat op de tafel).
  // TK11: de volgorde van de kern blijft (chitsu: eerst de buitenste klep, dan de binnenste).
  const st = Array.from({length:S+1},(_,i)=>{ const s:any = standBij(r,i/S); const h = scharnierHoeken(r.scharnieren??[], s.open); s.scharnieren = Object.fromEntries((r.scharnieren??[]).map((x:any)=>[x.id, (x.hoek? h[x.id]/x.hoek : 0)*(kap[x.id]??1)])); return standVan(r,s); });
  if (Object.values(kap).some((v:any)=>v<1)) console.log(k.template, JSON.stringify(kap));
  const blok0 = st[0];
  const faces:number[]=[]; const groep:string[]=[]; const ids:string[]=[]; const bf:number[]=[];
  blok0.forEach(b=>{const v=vlakkenVan(b); ids.push(b.id); groep.push(b.groep); bf.push(v.length); v.forEach(f=>faces.push(f.punten.length));});
  const pos = st.map(bl=>{const a:number[]=[]; bl.forEach(b=>vlakkenVan(b).forEach(f=>f.punten.forEach(p=>a.push(...p.map(x=>Math.round(x*10)))))); return a;});
  const flat = new Int16Array(pos.flat());
  tot+=flat.byteLength;
  const stappen = new Set((r.scharnieren??[]).map((x:any)=>x.volgorde)).size + ((r.lades??[]).some((l:any)=>l.botsing||l.id==="deksel") && (r.scharnieren??[]).length ? 1 : 0);
  out.push({stappen: Math.max(1,stappen), sleutel:k.template+(k.preset?"-"+k.preset:""), naam:N[k.naam]??k.naam, ids, groep, bf, faces, S, pos: Buffer.from(flat.buffer).toString("base64")});
}
writeFileSync(process.argv[3]||"modellen.json", JSON.stringify(out));
console.log("bytes", tot, "json", JSON.stringify(out).length);
