// Plan 0.7, S3b: bouwt de opdrachtregel `bound stab …` tot één bestand voor de skill (skill/stab-binding/scripts/bound.mjs)
// en zet de lettertypen ernaast (skill/stab-binding/assets/fonts). Gebruik: npm run build:cli
import { copyFileSync, mkdirSync } from "node:fs";
import { build } from "rolldown";

const doel = "skill/stab-binding";
await build({
  input: "src/stab/cli/main.ts",
  platform: "node",
  plugins: [
    {
      // vite-imports "…?url" (lettertypen in de app) zijn in de opdrachtregel niet nodig: de letters komen van schijf
      name: "url-weg",
      resolveId: (id) => (id.endsWith("?url") ? "\0url:" + id : null),
      load: (id) => (id.startsWith("\0url:") ? "export default ''" : null),
    },
  ],
  resolve: { alias: { "svg2pdf.js": new URL("../node_modules/svg2pdf.js/dist/svg2pdf.es.js", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1") } },
  output: { file: `${doel}/scripts/bound.mjs`, format: "esm", minify: true, banner: "// Gebouwd uit Bound (src/stab/cli) met npm run build:cli. Niet met de hand wijzigen.", codeSplitting: false },
});
mkdirSync(`${doel}/assets/fonts`, { recursive: true });
for (const f of ["Libron-Regular.ttf", "Libron-Bold.ttf", "Libron-Italic.ttf", "Libron-BoldItalic.ttf", "LICENSE-Libron-OFL.txt", "DejaVuSans.ttf", "DejaVuSans-Bold.ttf", "LICENSE-DejaVu.txt"])
  copyFileSync(`src/gedeeld/lettertype/${f}`, `${doel}/assets/fonts/${f}`);
// jsdom zoekt dit bestand bij het laden op (synchrone XHR, die Bound niet gebruikt)
copyFileSync("node_modules/jsdom/lib/jsdom/living/xhr/xhr-sync-worker.js", `${doel}/scripts/xhr-sync-worker.js`);
console.log(`gebouwd: ${doel}/scripts/bound.mjs`);
