// Bouwplan 0.8.8, SD1: de meting van `npm run meet` (scripts/meet.mjs bouwt dit bestand en start het met node).
// De proef van de worker (`werkerOordeel`: `berekenTemplate` en `oordeel`, zoals handleiding.worker.ts; SD24) op de
// 14 voorbeelden. Per voorbeeld: één keer opwarmen, dan vijf keer; de uitkomst is de mediaan. Schrijft
// <MEET_MAP>/<MEET_NAAM>.json en toont de tabel; met MEET_NAAST=<naam> staat die meting ernaast (SD4). MEET_MAP is de
// map van de ronde (bouwplan 0.9, RS1; V238): standaard docs/0.9.0/snelheid; de metingen van 0.8.8 blijven in
// docs/0.8.8/snelheid (MEET_MAP=docs/0.8.8/snelheid).
// Een deel van de voorbeelden: MEET_VOORBEELD=sieradendoos,venster (dan geen bestand, tenzij MEET_NAAM is gezet).
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { cpus, totalmem } from "node:os";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { vertaal } from "../src/i18n";
import { werkerOordeel } from "../src/boxbuilder/ui/studio/handleidingoordeel";
import { MEET_DELEN, MEET_KEREN, MEET_VOORBEELDEN, MEET_VORMEN, mediaan, meetTabel, type Meting, type MeetRij } from "./meet-tabel";

const MAP = process.env.MEET_MAP ?? "docs/0.9.0/snelheid";
const kies = process.env.MEET_VOORBEELD?.split(",");
const naam = process.env.MEET_NAAM ?? "meting";
const keren = Number(process.env.MEET_KEREN ?? MEET_KEREN);

function commit(): string {
  try {
    return execSync("git rev-parse --short HEAD", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "onbekend";
  }
}

const rijen: MeetRij[] = [];
const ontwerpen = [
  ...MEET_VOORBEELDEN.map((id) => ({ id, maak: () => voorbeeld(id) })),
  // MT55 (0.9.6): de vier kaarten van de nieuwe vormen, zoals het hoofdmenu ze opent
  ...MEET_VORMEN.map((id) => ({ id, maak: () => nieuwOntwerpVan("modulair", "nl", id, vertaal("nl", `preset.${id}`)) })),
];
for (const { id, maak } of ontwerpen.filter((v) => !kies || kies.includes(v.id))) {
  const o = maak();
  // één keer opwarmen (telt niet)
  werkerOordeel(o, "nl");
  const totalen: number[] = [];
  const perDeel: Record<string, number[]> = Object.fromEntries(MEET_DELEN.map((d) => [d, []]));
  let fouten = 0;
  let bekend = 0;
  for (let k = 0; k < keren; k++) {
    const delen: Record<string, number> = Object.fromEntries(MEET_DELEN.map((d) => [d, 0]));
    const t0 = performance.now();
    const u = werkerOordeel(o, "nl", (deel, ms) => (delen[deel] = (delen[deel] ?? 0) + ms));
    const totaal = performance.now() - t0;
    delen.rest = totaal - MEET_DELEN.reduce((s, d) => s + (d === "rest" ? 0 : delen[d]!), 0);
    totalen.push(totaal);
    for (const d of MEET_DELEN) perDeel[d]!.push(delen[d]!);
    fouten = u.fouten.length;
    bekend = u.bekend;
  }
  const rond = (x: number): number => Math.round(x * 10) / 10;
  rijen.push({ id, naam: o.naam, totaal: rond(mediaan(totalen)), delen: Object.fromEntries(MEET_DELEN.map((d) => [d, rond(mediaan(perDeel[d]!))])) as MeetRij["delen"], keren: totalen.map(rond), fouten, bekend });
  process.stderr.write(`${o.naam}: ${Math.round(mediaan(totalen))} ms\n`);
}

const meting: Meting = {
  naam,
  datum: new Date().toISOString(),
  commit: commit(),
  machine: { platform: `${process.platform} ${process.arch}`, cpu: cpus()[0]?.model ?? "onbekend", kernen: cpus().length, geheugenGb: Math.round(totalmem() / 2 ** 30), node: process.version },
  keren,
  voorbeelden: rijen,
};
const naastPad = process.env.MEET_NAAST ? `${MAP}/${process.env.MEET_NAAST}.json` : undefined;
const naast = naastPad && existsSync(naastPad) ? (JSON.parse(readFileSync(naastPad, "utf8")) as Meting) : undefined;
console.log(`\nMeting "${naam}" (${meting.machine.platform}, ${meting.machine.kernen} kernen, ${meting.machine.cpu}, node ${meting.machine.node}, commit ${meting.commit}); mediaan van ${keren}, na één keer opwarmen\n`);
console.log(meetTabel(meting, naast));
if (!kies || process.env.MEET_NAAM) {
  mkdirSync(MAP, { recursive: true });
  writeFileSync(`${MAP}/${naam}.json`, JSON.stringify(meting, null, 1) + "\n");
  console.log(`\ngeschreven: ${MAP}/${naam}.json`);
}
