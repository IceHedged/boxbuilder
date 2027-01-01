// Onderhoud 0.9.9, hoofdstuk 4: de meetlat. Zij bewijst dat de uitvoer van de app niet verandert.
//
//   npm run meetlat:klein             de vaste lijst KLEIN, deel 4, de typecontrole en tests/structuur.test.ts
//   npm run meetlat                   alles: deel 1 tot en met 5 (deel 5 draait alle tests)
//   npm run meetlat -- --deel=1,2     alleen deze delen
//   npm run meetlat -- --lijsten=map  deel 5 met de JSON-verslagen van een run die er al is
//   npm run meetlat -- --shard=1/4    deel 1 en 2: een vierde van de ontwerpen (de CI)
//   npm run meetlat -- --schrijf      de basislijn schrijven (alleen fase A; daarna nooit meer, regel R3)
// Delen naast elkaar: MEETLAT_DELEN (standaard het aantal kernen, ten hoogste 4).
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";

/** A3: de vaste lijst van meetlat:klein: de drie vormen in elke maat (ook de omgezette torens) en dertien andere kaarten (0.9.12: ook doos 6 met een eigen opbouw). */
const MATEN = ["standaard", "klein", "groot"];
export const KLEIN: readonly string[] = [
  ...["modulair-zwenkdoos", "modulair-ladetoren", "modulair-toren", "omgezet-bakkentoren", "omgezet-bakkentoren-d5"].flatMap((k) => MATEN.map((m) => `${k}@${m}`)),
  ...["o1", "o2", "magneetdoos", "bakkentoren", "o3", "o4", "o5", "d2", "d7", "kraagdoos", "chitsu-A", "modulair-dekDeurWand", "opbouw-doos6"].map((k) => `${k}@standaard`),
];

/** R4: het verboden gebied. */
export const VERBODEN = ["src/stab", "src/gedeeld", "src/koppeling", "src/start", "src/i18n", "src-tauri", "tests/fixtures", "tests/referenties", "tests/__snapshots__", "tests/stab", "docs/Boxbuilder – bekleedregels kartonnage.md", "CHANGELOG.md"];
/** R4, fase J: in deze bestanden mag alleen de versie veranderen. */
const VERSIE = ["src-tauri/tauri.conf.json", "src-tauri/Cargo.toml", "src-tauri/Cargo.lock"];

const MAP = "tests/gouden";
const nu = () => Date.now();
const sec = (t: number) => `${((nu() - t) / 1000).toFixed(0)} s`;
const n = Number(process.env.MEETLAT_DELEN) || Math.max(1, Math.min(4, availableParallelism()));

function draai(opdracht: string[], env: Record<string, string> = {}): Promise<{ code: number; uit: string }> {
  return new Promise((klaar) => {
    const p = spawn("npx", opdracht, { env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"], shell: process.platform === "win32" });
    let uit = "";
    p.stdout.on("data", (d) => (uit += d));
    p.stderr.on("data", (d) => (uit += d));
    p.on("close", (code) => klaar({ code: code ?? 1, uit }));
  });
}

let rood = false;
function meld(naam: string, goed: boolean, extra: string) {
  if (!goed) rood = true;
  console.log(`${goed ? "gelijk" : "ANDERS"}  ${naam}  ${extra}`);
}

/** Deel 1 of 2, verdeeld over n processen. */
async function ontwerpen(soort: "kaarten" | "matrix", schrijf: boolean, opties: { kies?: string; shard?: [number, number] } = {}) {
  const t = nu();
  const map = mkdtempSync(join(tmpdir(), "meetlat-"));
  const [i0, delen] = opties.shard ?? [1, 1];
  const uitkomst = await Promise.all(
    Array.from({ length: n }, (_, k) =>
      draai(["vitest", "run", `${MAP}/${soort}.gouden.test.ts`, "--reporter=default"], {
        GOUDEN: schrijf ? "schrijf" : "vergelijk",
        GOUDEN_UIT: join(map, `${k}.json`),
        // deel i0 van `delen`, daarin deel k van n
        DEEL: `${i0 + k * delen}/${delen * n}`,
        ...(opties.kies ? { GOUDEN_KIES: opties.kies } : {}),
      }),
    ),
  );
  const alles: Record<string, unknown> = Object.assign({}, ...readdirSync(map).map((f) => JSON.parse(readFileSync(join(map, f), "utf8"))));
  rmSync(map, { recursive: true, force: true });
  for (const u of uitkomst) if (u.code !== 0) console.log(u.uit.split("\n").filter((r) => /FAIL|AssertionError|^\s*[+-] {2}|Error:|not found|niet gevonden/.test(r)).slice(0, 40).join("\n") || u.uit.slice(-3000));
  if (schrijf) {
    const uitMap = process.env.GOUDEN_MAP ?? MAP;
    mkdirSync(uitMap, { recursive: true });
    writeFileSync(`${uitMap}/${soort}.json`, regels(alles));
  }
  meld(`deel ${soort === "kaarten" ? 1 : 2} (${soort})`, uitkomst.every((u) => u.code === 0), `${Object.keys(alles).length} ontwerpen, ${sec(t)}`);
}
const regels = (x: Record<string, unknown>) => `{\n${Object.keys(x).sort().map((k) => `${JSON.stringify(k)}: ${JSON.stringify(x[k])}`).join(",\n")}\n}\n`;

/** Deel 4: het verboden gebied is gelijk aan de basiscommit (behalve de versie en een nieuwe kop in de changelog). */
function verboden() {
  const git = (...a: string[]) => execFileSync("git", ["-c", "core.quotepath=off", ...a], { encoding: "utf8", maxBuffer: 1 << 28 });
  const basis = existsSync(`${MAP}/BASIS`) ? readFileSync(`${MAP}/BASIS`, "utf8").trim() : "HEAD";
  const fout: string[] = [];
  const anders = [...git("diff", "--name-only", basis, "--", ...VERBODEN).split("\n"), ...git("ls-files", "--others", "--exclude-standard", "--", ...VERBODEN).split("\n")].filter(Boolean);
  for (const f of anders) {
    const regelsVan = () => git("diff", "-U0", basis, "--", f).split("\n").filter((r) => /^[+-](?![+-]{2})/.test(r));
    if (VERSIE.includes(f) && regelsVan().every((r) => /^[+-]\s*"?version"?\s*[:=]/.test(r))) continue;
    if (f === "CHANGELOG.md" && regelsVan().every((r) => r.startsWith("+"))) continue;
    fout.push(f);
  }
  meld("deel 4 (verboden gebied)", fout.length === 0, fout.length ? fout.join(", ") : `tegen ${basis.slice(0, 8)}`);
}

// ------------------------------------------------------------------ deel 5: de testlijst

type Lijst = Record<string, string>;
interface VitestVerslag { testResults: { assertionResults: { ancestorTitles: string[]; title: string; status: string }[] }[] }
interface PwSuite { title: string; file?: string; suites?: PwSuite[]; specs?: { title: string; tests: { projectName: string; status: string }[] }[] }
const UITKOMST: Record<string, string> = { passed: "groen", expected: "groen", flaky: "groen", failed: "rood", unexpected: "rood", skipped: "overgeslagen", pending: "overgeslagen", todo: "overgeslagen", disabled: "overgeslagen" };

/** Uit de JSON-verslagen van vitest en Playwright: de naam (groep en test, zonder het bestand) met de uitkomst. */
export function testlijst(bestanden: string[]): { vitest: Lijst; scherm: Lijst } {
  const tel = { vitest: new Map<string, string[]>(), scherm: new Map<string, string[]>() };
  const bij = (soort: "vitest" | "scherm", naam: string, status: string) => tel[soort].set(naam, [...(tel[soort].get(naam) ?? []), UITKOMST[status] ?? status]);
  for (const b of bestanden) {
    const j = JSON.parse(readFileSync(b, "utf8")) as VitestVerslag | { suites: PwSuite[] };
    if ("testResults" in j) for (const f of j.testResults) for (const a of f.assertionResults) bij("vitest", [...a.ancestorTitles, a.title].join(" > "), a.status);
    else {
      const loop = (s: PwSuite, pad: string[]) => {
        for (const x of s.specs ?? []) for (const y of x.tests) bij("scherm", [y.projectName, ...pad, x.title].join(" > "), y.status);
        for (const k of s.suites ?? []) loop(k, [...pad, k.title]);
      };
      for (const s of j.suites) loop(s, []);
    }
  }
  const plat = (m: Map<string, string[]>): Lijst => Object.fromEntries([...m].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, v.sort().join(",")]));
  return { vitest: plat(tel.vitest), scherm: plat(tel.scherm) };
}

/** R8: elke test van de basislijn bestaat, met dezelfde uitkomst; er mogen tests bij komen (die zijn niet rood). */
function vergelijkLijst(nieuw: { vitest: Lijst; scherm: Lijst }, soorten: ("vitest" | "scherm")[]) {
  const oud = JSON.parse(readFileSync(`${MAP}/tests.json`, "utf8")) as { vitest: Lijst; scherm: Lijst };
  for (const s of soorten) {
    const fout: string[] = [];
    for (const [naam, u] of Object.entries(oud[s])) {
      const over = (nieuw[s][naam] ?? "").split(",");
      for (const x of u.split(",")) {
        const i = over.indexOf(x);
        if (i < 0) fout.push(`${naam}: was ${u}, nu ${nieuw[s][naam] ?? "weg"}`);
        else over.splice(i, 1);
      }
    }
    const erbij = Object.keys(nieuw[s]).filter((k) => !(k in oud[s]));
    for (const k of erbij) if (nieuw[s][k]!.includes("rood")) fout.push(`${k}: nieuw en rood`);
    for (const f of [...new Set(fout)].slice(0, 40)) console.log(`  ${f}`);
    meld(`deel 5 (testlijst, ${s})`, fout.length === 0, `${Object.keys(oud[s]).length} namen, ${erbij.length} erbij`);
  }
}

/** Alle tests van deel 5 draaien, na elkaar: elke reeks gebruikt zelf alle kernen. */
async function draaiTests(uit: string) {
  rmSync(uit, { recursive: true, force: true });
  mkdirSync(uit, { recursive: true });
  const scripts = (JSON.parse(readFileSync("package.json", "utf8")) as { scripts: Record<string, string> }).scripts;
  const json = (naam: string) => ["--reporter=default", "--reporter=json", `--outputFile.json=${uit}/${naam}.json`];
  const stap = async (naam: string, a: string[], env: Record<string, string> = {}) => {
    const t = nu();
    const u = await draai(a, env);
    writeFileSync(`${uit}/${naam}.log`, u.uit);
    meld(`tests: ${naam}`, u.code === 0, sec(t));
  };
  await stap("snel", ["vitest", "run", ...json("snel")]);
  const zwaar = (k: string) => {
    const m = /vitest run ([^']*)'/.exec(scripts[k]!);
    return m ? m[1]!.trim().split(/\s+/) : [];
  };
  const box = zwaar("test:zwaar:boxbuilder");
  // (StabApp meet de klok: alleen; de reeks van Boxbuilder verdeelt haar bestanden zelf over de kernen, C4)
  await stap("zwaar-stab", ["vitest", "run", ...zwaar("test:zwaar"), ...json("zwaar-stab")], { ZWAAR: "1" });
  await stap("zwaar-box", ["vitest", "run", ...box, ...json("zwaar-box")], { ZWAAR: "1" });
  await stap("scherm", ["playwright", "test", "--trace", "off", "--reporter=list,json"], { PLAYWRIGHT_JSON_OUTPUT_NAME: `${uit}/scherm.json` });
}

async function hoofd() {
  const a = process.argv.slice(2);
  const optie = (k: string) => a.find((x) => x.startsWith(`--${k}=`))?.slice(k.length + 3);
  const schrijf = a.includes("--schrijf");
  const start = nu();
  if (schrijf && existsSync(`${MAP}/BASIS`) && !process.env.GOUDEN_MAP) throw new Error("R3: de basislijn is geschreven en verandert niet meer.");
  const shard = optie("shard")?.split("/").map(Number) as [number, number] | undefined;

  if (a[0] === "klein") {
    // de twee zware helften naast elkaar: de ontwerpen (n processen), de typecontrole en de test van de structuur
    const check = draai(["svelte-check", "--tsconfig", "./tsconfig.json", "--output", "human"]);
    const structuur = existsSync("tests/structuur.test.ts") ? draai(["vitest", "run", "tests/structuur.test.ts"]) : undefined;
    await ontwerpen("kaarten", false, { kies: KLEIN.join(",") });
    verboden();
    const c = await check;
    if (c.code) console.log(c.uit.slice(-3000));
    meld("typecontrole", c.code === 0, "");
    if (structuur) {
      const s = await structuur;
      if (s.code) console.log(s.uit.slice(-3000));
      meld("structuur", s.code === 0, "");
    }
  } else {
    const delen = (optie("deel") ?? (schrijf ? "1,2" : "1,2,4,5")).split(",");
    if (delen.includes("1")) await ontwerpen("kaarten", schrijf, { shard });
    if (delen.includes("2")) await ontwerpen("matrix", schrijf, { shard });
    if (delen.includes("4")) verboden();
    // deel 3 (het scherm) is een schermtest: tests/ui/gouden-scherm.spec.ts draait mee met Playwright in deel 5
    if (delen.includes("5")) {
      const lijsten = optie("lijsten") ?? "test-results-meetlat";
      if (!optie("lijsten")) await draaiTests(lijsten);
      const lijst = testlijst(readdirSync(lijsten).filter((f) => f.endsWith(".json")).map((f) => join(lijsten, f)));
      if (schrijf) {
        const uitMap = process.env.GOUDEN_MAP ?? MAP;
        writeFileSync(`${uitMap}/tests.json`, `{\n"vitest": ${regels(lijst.vitest)},\n"scherm": ${regels(lijst.scherm)}}\n`);
        console.log(`testlijst: ${Object.keys(lijst.vitest).length} + ${Object.keys(lijst.scherm).length} namen`);
      } else vergelijkLijst(lijst, (["vitest", "scherm"] as const).filter((s) => Object.keys(lijst[s]).length));
    }
  }
  console.log(`Meetlat: ${rood ? "ANDERS" : "gelijk"} (${sec(start)})`);
  process.exit(rood ? 1 : 0);
}

if (/meetlat\.ts$/.test(process.argv[1] ?? "")) await hoofd();
