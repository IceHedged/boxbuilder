// Onderhoud 0.9.9, C7: de drie opdrachten voor de controle.
//   npm run controle -- zwenk      de tests van één vorm of module, de test van de structuur en meetlat:klein
//   npm run controle:snel          zoals de taak `snel` in GitHub: typecontrole, npm test, meetlat:klein
//   npm run controle:volledig      alles: typecontrole, de matrix en de volledige meetlat (die elke test draait)
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";

const draai = (opdracht: string, args: string[], env: Record<string, string> = {}): boolean => {
  const t = Date.now();
  console.log(`> ${opdracht} ${args.join(" ")}`);
  const r = spawnSync(opdracht, args, { stdio: "inherit", env: { ...process.env, ...env }, shell: process.platform === "win32" });
  console.log(`${r.status === 0 ? "groen" : "ROOD"} (${((Date.now() - t) / 1000).toFixed(0)} s)`);
  return r.status === 0;
};
const SNEL: [string, string[]][] = [["npm", ["run", "check"]], ["npm", ["test"]], ["npm", ["run", "meetlat:klein"]]];
const VOLLEDIG: [string, string[]][] = [["npm", ["run", "check"]], ["npm", ["run", "test:matrix"]], ["npm", ["run", "test:zwaar:los"]], ["npm", ["run", "meetlat"]]];

const keuze = process.argv[2];
let goed = true;
if (keuze === "--snel" || keuze === "--volledig") for (const [o, a] of keuze === "--snel" ? SNEL : VOLLEDIG) goed = draai(o, a) && goed;
else {
  const mappen = ["tests/vormen", "tests/modules"].filter((m) => existsSync(m));
  const map = mappen.map((m) => `${m}/${keuze}`).find((m) => keuze && existsSync(m));
  if (!map) {
    console.error(`Gebruik: npm run controle -- <onderdeel>\nOnderdelen: ${mappen.flatMap((m) => readdirSync(m)).join(", ") || "(nog geen)"}`);
    process.exit(2);
  }
  // ook de zware tests van dit onderdeel
  goed = draai("npx", ["vitest", "run", `${map}/`, "tests/structuur.test.ts", "--no-isolate"], { ZWAAR: "1" }) && goed;
  goed = draai("npm", ["run", "meetlat:klein"]) && goed;
}
process.exit(goed ? 0 : 1);
