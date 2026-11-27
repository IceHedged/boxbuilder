import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // svg2pdf.js wijst in node naar een UMD-bundel die jsPDF als globale verwacht; gebruik de ES-module.
    alias: {
      "svg2pdf.js": fileURLToPath(new URL("./node_modules/svg2pdf.js/dist/svg2pdf.es.js", import.meta.url)),
    },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    // Plan 0.7, W1: npm test blijft snel; de zware tests (PDF's opbouwen via jsdom, > 1 s) draaien met
    // `npm run test:zwaar` (ook in CI).
    exclude: process.env.ZWAAR ? [] : ["tests/**/*.zwaar.test.ts"],
    environment: "node",
  },
});
