// Bouwplan 0.8.8, SD17: de matrix in delen naast elkaar, met één opdracht (`npm run test:matrix`).
// Start n processen (n = het aantal kernen, ten hoogste 4; of MATRIX_DELEN), elk met DEEL=i/n op het testbestand, en
// telt de delen samen: de rode gevallen (ROOD), het aantal ontwerpen (tegen de matrixhash en de nullijn) en, met
// MATRIXHASH=schrijf, de matrixhash van alle ontwerpen. De oude opdracht in één proces: `npm run test:matrix:een`.
// Gebruik: node scripts/matrix-delen.mjs tests/h27-matrix.zwaar.test.ts
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";

const bestand = process.argv[2] ?? "tests/h27-matrix.zwaar.test.ts";
const HASH = "tests/referenties/matrix-088.json";
const NULLIJN = "tests/fixtures/0.8.5/nullijn-modulair.json";
if (process.env.BIJWERKEN || process.env.GEVAL || process.env.DEEL) {
  console.error("BIJWERKEN, GEVAL en DEEL horen bij één proces: gebruik `npm run test:matrix:een`.");
  process.exit(2);
}
const schrijf = process.env.MATRIXHASH === "schrijf";
if (process.env.MATRIXHASH && !schrijf) {
  console.error("MATRIXHASH=<pad> hoort bij één proces: gebruik `npm run test:matrix:een`.");
  process.exit(2);
}
const n = Number(process.env.MATRIX_DELEN) || Math.max(1, Math.min(4, availableParallelism()));
// Onderhoud 0.9.9, C5: SHARD=i/m (de CI): alleen het i-de van m delen van de matrix, verdeeld over de n processen; de telling
// tegen de matrixhash en de nullijn geldt dan voor dat deel.
const [shard, shards] = process.env.SHARD ? process.env.SHARD.split("/").map(Number) : [1, 1];
if (schrijf && shards > 1) {
  console.error("MATRIXHASH=schrijf hoort bij de hele matrix, zonder SHARD.");
  process.exit(2);
}
const map = mkdtempSync(join(tmpdir(), "matrix-delen-"));
const start = Date.now();

function deel(i) {
  return new Promise((klaar) => {
    const env = { ...process.env, ZWAAR: "1", DEEL: `${i}/${n}`, ROOD: join(map, `rood-${i}.txt`), MATRIX_UIT: join(map, `uit-${i}.json`) };
    if (shards > 1) env.DEEL = `${shard + (i - 1) * shards}/${shards * n}`;
    // het deel vergelijkt niet met de matrixhash als hij geschreven wordt (zoals één proces met MATRIXHASH=schrijf)
    if (schrijf) env.MATRIXHASH = join(map, `hash-${i}.json`);
    const p = spawn("npx", ["vitest", "run", bestand, "--reporter=dot"], { env, stdio: ["ignore", "pipe", "pipe"], shell: process.platform === "win32" });
    let uit = "";
    p.stdout.on("data", (d) => (uit += d));
    p.stderr.on("data", (d) => (uit += d));
    p.on("close", (code) => klaar({ i, code, uit }));
  });
}

console.log(`Matrix in ${n} delen naast elkaar (${bestand})`);
const delen = await Promise.all(Array.from({ length: n }, (_, k) => deel(k + 1)));
const rood = [];
const ids = new Set();
const hashes = {};
let fout = false;
for (const d of delen) {
  const samen = d.uit.split("\n").filter((r) => /Tests |Test Files|Duration/.test(r)).map((r) => r.trim());
  console.log(`deel ${d.i}/${n}: ${d.code === 0 ? "groen" : "ROOD"} · ${samen.join(" · ")}`);
  if (d.code !== 0) {
    fout = true;
    console.log(d.uit.split("\n").slice(-40).join("\n"));
  }
  const r = join(map, `rood-${d.i}.txt`);
  if (existsSync(r)) rood.push(...readFileSync(r, "utf8").split("\n").filter(Boolean));
  const u = join(map, `uit-${d.i}.json`);
  if (!existsSync(u)) {
    fout = true;
    console.log(`deel ${d.i}: geen uitkomst (${u})`);
    continue;
  }
  const j = JSON.parse(readFileSync(u, "utf8"));
  for (const id of j.ids) {
    if (ids.has(id)) {
      fout = true;
      console.log(`${id} staat in twee delen`);
    }
    ids.add(id);
  }
  Object.assign(hashes, j.hashes);
}
// de controles van één proces (afterAll van het testbestand): niet minder ontwerpen dan de matrixhash en de nullijn
const ref = existsSync(HASH) ? JSON.parse(readFileSync(HASH, "utf8")) : undefined;
const nul = existsSync(NULLIJN) ? JSON.parse(readFileSync(NULLIJN, "utf8")) : undefined;
if (ref && !schrijf && ids.size < Object.keys(ref).length && (shards === 1 || ids.size < Math.floor(Object.keys(ref).length / shards))) {
  fout = true;
  console.log(`ontwerpen: ${ids.size}, de matrixhash heeft er ${Object.keys(ref).length}`);
}
if (nul && ids.size < nul.ontwerpen && (shards === 1 || ids.size < Math.floor(nul.ontwerpen / shards))) {
  fout = true;
  console.log(`ontwerpen: ${ids.size}, de nullijn heeft er ${nul.ontwerpen}`);
}
if (schrijf && !fout) {
  const lijst = Object.keys(hashes).sort();
  writeFileSync(HASH, `{\n${lijst.map((id) => ` ${JSON.stringify(id)}: ${JSON.stringify(hashes[id])}`).join(",\n")}\n}\n`);
  console.log(`geschreven: ${HASH} (${lijst.length} ontwerpen)`);
}
if (process.env.ROOD) writeFileSync(process.env.ROOD, rood.join("\n") + (rood.length ? "\n" : ""));
rmSync(map, { recursive: true, force: true });
console.log(`Matrix: ${ids.size} ontwerpen in ${n} delen; rood: ${rood.length ? rood.length : "geen"}; ${((Date.now() - start) / 1000).toFixed(1)} s`);
for (const r of rood.slice(0, 20)) console.log(`  ${r}`);
process.exit(fout || rood.length ? 1 : 0);
