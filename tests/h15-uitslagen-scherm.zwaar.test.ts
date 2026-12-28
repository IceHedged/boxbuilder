// Het zware deel van h15-uitslagen-scherm.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import type { TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan as maakTemplateHandleiding } from "./helpers/eens";

const TEMPLATES: TemplateId[] = ["kraagdoos", "o1", "o2", "o3", "o4", "o5", "chitsu"];

describe("aftekentekening en print 1:1 voor alle papiersoorten", () => {
  it("elke template: de handleiding heeft een aftekentekening voor elke gebruikte papiersoort", () => {
    for (const id of TEMPLATES.filter((x) => x !== "kraagdoos")) {
      const o = nieuwOntwerpVan(id, "nl");
      const r = berekenTemplate(o);
      const soorten = berekenPapier(o, r).filter((x) => x.keuzes.length > 0).map((x) => x.papier.naam);
      const titels = maakTemplateHandleiding(o, r, "nl").paginas.map((p) => p.titel).join("\n");
      for (const naam of soorten) expect(titels, `${id} ${naam}`).toContain(naam);
    }
    // W9: de handleiding maakt nu voor elk ontwerp het beeldmodel (± 1 s per ontwerp)
  }, 60000);
});
