// Bouwplan 0.8.8, SD1: `npm run meet`. Bouwt scripts/meet-proef.ts tot één bestand (rolldown, zoals scripts/bouw-cli.mjs)
// en start het met node: zo meet de opdracht het rekenen zelf, zonder de testomgeving eromheen. Werkt op Linux en op
// Windows (MT42). Instellingen (omgeving): MEET_MAP (de map van de ronde, standaard docs/0.9.0/snelheid; bouwplan 0.9, RS1), MEET_NAAM (naam van het bestand in die map), MEET_NAAST (een
// eerdere meting ernaast, SD4), MEET_VOORBEELD (een deel van de voorbeelden), MEET_PROFIEL=<map> (ook een profiel van
// de processor in die map, met `node --cpu-prof`; lees het met scripts/profiel-top.mjs).
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "rolldown";

const pad = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const uit = pad("../node_modules/.cache/bound-meet/meet-proef.mjs");
mkdirSync(pad("../node_modules/.cache/bound-meet"), { recursive: true });
await build({
  input: pad("./meet-proef.ts"),
  platform: "node",
  logLevel: "warn",
  plugins: [
    {
      // vite-imports "…?url" (lettertypen in de app) zijn hier niet nodig
      name: "url-weg",
      resolveId: (id) => (id.endsWith("?url") ? "\0url:" + id : null),
      load: (id) => (id.startsWith("\0url:") ? "export default ''" : null),
    },
  ],
  // de kaart van de bron: scripts/profiel-top.mjs noemt er het bestand en de regel van elke functie mee
  output: { file: uit, format: "esm", codeSplitting: false, sourcemap: true },
});
const profiel = process.env.MEET_PROFIEL;
if (profiel) mkdirSync(profiel, { recursive: true });
const r = spawnSync(process.execPath, [...(profiel ? ["--cpu-prof", `--cpu-prof-dir=${profiel}`] : []), uit], { stdio: "inherit", cwd: pad("..") });
process.exit(r.status ?? 1);
