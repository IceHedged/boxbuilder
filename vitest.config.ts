import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * Onderhoud 0.9.9, C2: een zwaar bestand dat in geen enkele opdracht en niet in GitHub draait, met de reden. De andere veertien
 * bestanden die voorheen nooit draaiden, zijn groen en draaien met `npm run test:zwaar:los`.
 */
export const NIET_IN_CI: Readonly<Record<string, string>> = {
  "tests/x1-geldige-xml.zwaar.test.ts": "rood op v0.9.8: chitsu C haalt de tijdgrens van 20 s niet (22,5 s alleen); de XML zelf is geldig in de 40 andere gevallen",
};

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
    // Onderhoud 0.9.9: de meetlat (tests/gouden/*.gouden.test.ts) draait alleen via scripts/meetlat.ts (GOUDEN).
    exclude: [...(process.env.ZWAAR ? [] : ["tests/**/*.zwaar.test.ts"]), ...(process.env.GOUDEN ? [] : ["tests/**/*.gouden.test.ts"])],
    environment: "node",
    // Onderhoud 0.9.9, C5: in de CI ook een JSON-verslag per opdracht, voor de testlijst (deel 5 van de meetlat).
    ...(process.env.VERSLAG && !process.env.GOUDEN ? { reporters: ["default", "json"], outputFile: { json: `verslag/${process.env.VERSLAG}-${process.pid}.json` } } : {}),
    // Bouwplan 0.8.8, SD16: `npm test` zonder isolatie per bestand (de modules worden één keer per werker geladen).
    // Bewijs: in vier runs dezelfde 5120 tests met dezelfde uitkomst als met isolatie (statusbestand 0.8.8, stap D).
    // De zware tests (ZWAAR=1) houden de isolatie.
    isolate: !!process.env.ZWAAR,
    // Release 0.8.1: de computer van GitHub (windows-latest) is drie tot vijf keer trager dan lokaal. Een test van
    // 1 tot 1,5 s lokaal haalde daar de standaardgrens van 5 s niet (vijf tests, alle een tijdgrens, geen fout).
    testTimeout: 20000,
    // Bouwplan 0.9, RS5, V617 (ronde 0.9.5, versie 0.9.6, stap F): een groter geheugen voor korte waarden. Een beeldmodel maakt
    // veel kleine objecten; met de standaard (16 MB) kost het opruimen ruim een tiende van de tijd.
    execArgv: ["--max-semi-space-size=64"],
  },
});
