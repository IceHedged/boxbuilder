// Bouwt de vier bundels van de mockup opnieuw uit de code van Bound. Alleen nodig als u de mockup wilt wijzigen.
//   npm ci && npm i --no-save esbuild && node docs/ui-mockup-kaft/bron/bouw.mjs
import { build } from "esbuild";
import { existsSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const BRON = dirname(fileURLToPath(import.meta.url)), UIT = resolve(BRON, ".."), REPO = resolve(BRON, "../../.."), SRC = join(REPO, "src");
const vind = (p) => [p, `${p}.ts`, join(p, "index.ts")].find((q) => existsSync(q) && statSync(q).isFile());
const plugin = {
  name: "bound",
  setup(b) {
    b.onResolve({ filter: /^@bb\// }, (a) => ({ path: vind(join(SRC, "boxbuilder", a.path.slice(4))) }));
    b.onResolve({ filter: /^@src\// }, (a) => ({ path: vind(join(SRC, a.path.slice(5))) }));
    // de groepen materiaal komen uit de mockup, niet uit een doosontwerp
    b.onResolve({ filter: /\/verzamelen$/ }, () => ({ path: join(BRON, "verzamelen.ts") }));
    b.onResolve({ filter: /^three$/ }, () => ({ path: "three", namespace: "globaal" }));
    b.onLoad({ filter: /.*/, namespace: "globaal" }, () => ({ contents: "module.exports = window.THREE", loader: "js" }));
    b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: "leeg" }));
    b.onLoad({ filter: /.*/, namespace: "leeg" }, () => ({ contents: 'export default ""', loader: "js" }));
  },
};
for (const [bron, naam, uit] of [["stab.ts", "STABKERN", "kern-stab.js"], ["doos.ts", "DOOSKERN", "kern-doos.js"], ["export.ts", "EXPORTKERN", "kern-export.js"], ["index.ts", "RELIEFKERN", "kern-relief.js"]])
  await build({
    entryPoints: [join(BRON, bron)], outfile: join(UIT, uit), globalName: naam, bundle: true, format: "iife", charset: "utf8", minify: true, logLevel: "info",
    nodePaths: [join(REPO, "node_modules")], define: { "import.meta.env.DEV": "false" }, loader: { ".ttf": "base64" }, plugins: [plugin],
    banner: { js: `/* Gemaakt met esbuild uit bron/${bron} en src/ van Bound; niet met de hand wijzigen. */` },
  });
