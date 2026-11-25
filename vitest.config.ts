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
    environment: "node",
  },
});
