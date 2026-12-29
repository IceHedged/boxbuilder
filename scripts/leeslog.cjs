// Onderhoud 0.9.9, stap B1: het leeslogboek. Noteert elk pad onder docs/ (en CLAUDE.md, README.md) dat een proces leest of
// waarvan het vraagt of het bestaat. Een voorlader:
//   NODE_OPTIONS="--require $PWD/scripts/leeslog.cjs" LEESLOG=/pad/naar/log.txt npm test
// Elk proces voegt zijn regels toe ("<soort> <pad>"); `sort -u` maakt er één lijst van.
const fs = require("node:fs");
const path = require("node:path");
const { fileURLToPath } = require("node:url");
const { syncBuiltinESMExports } = require("node:module");

const LOG = process.env.LEESLOG;
if (LOG) {
  const wortel = path.resolve(__dirname, "..");
  const voeg = fs.appendFileSync;
  const gezien = new Set();
  const noteer = (soort, p) => {
    try {
      if (p instanceof URL) p = fileURLToPath(p);
      if (Buffer.isBuffer(p)) p = p.toString();
      if (typeof p !== "string") return;
      const rel = path.relative(wortel, path.resolve(p)).split(path.sep).join("/");
      if (rel !== "docs" && !rel.startsWith("docs/") && rel !== "CLAUDE.md" && rel !== "README.md") return;
      const regel = `${soort} ${rel}`;
      if (gezien.has(regel)) return;
      gezien.add(regel);
      voeg(LOG, regel + "\n");
    } catch {
      /* een pad dat geen pad is */
    }
  };
  // "map": wie een map leest, ziet elke naam erin; "schrijf": alleen openen om te schrijven is geen lezen
  const schrijft = (vlag) => typeof vlag === "string" && /^[wa]/.test(vlag) && !vlag.includes("+");
  const omwikkel = (o, naam, soort, i = 0) => {
    const oud = o[naam];
    if (typeof oud !== "function") return;
    const nieuw = function (...a) {
      if (!(naam.startsWith("open") && naam !== "opendirSync" && naam !== "opendir" && schrijft(a[1]))) noteer(soort, a[i]);
      return oud.apply(this, a);
    };
    Object.defineProperties(nieuw, Object.getOwnPropertyDescriptors(oud));
    o[naam] = nieuw;
  };
  for (const n of ["readFileSync", "openSync", "createReadStream", "copyFileSync", "cpSync", "readFile", "open", "copyFile", "cp"]) omwikkel(fs, n, "lees");
  for (const n of ["existsSync", "statSync", "lstatSync", "accessSync", "realpathSync", "stat", "lstat", "access", "exists"]) omwikkel(fs, n, "vraag");
  for (const n of ["readdirSync", "readdir", "opendirSync", "opendir"]) omwikkel(fs, n, "map");
  for (const n of ["readFile", "open", "copyFile", "cp"]) omwikkel(fs.promises, n, "lees");
  for (const n of ["stat", "lstat", "access"]) omwikkel(fs.promises, n, "vraag");
  for (const n of ["readdir", "opendir"]) omwikkel(fs.promises, n, "map");
  syncBuiltinESMExports();
}
