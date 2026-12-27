// Het zware deel van h27-matrix-096.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { proefNieuw, telling } from "./helpers/composities";
import { matrix096Front } from "./helpers/matrix-096";

describe("MT53, V612 (ronde 0.9.5, versie 0.9.6): de matrixgroep vorm-* paarsgewijs", () => {
  // V863 (O-096-69 (2)): de frontplaat met het etiketvak staat op de lade rechts; het ontwerp is gebouwd, met alleen de melding
  // van V627, en telt 0 in elke controle (ook de beeldcontroles)
  it.each(matrix096Front().map((c) => [c.id, c] as const))("%s: een etiketvak op een frontplaat in een romp, zonder fout", (_, c) => {
    const r = berekenTemplate(c.maak());
    expect(r.meldingen.map((m) => m.code)).toEqual(["ladetoren-ladetorenFrontplaat"]);
    expect(r.blokken.map((b) => b.code).filter((x) => /^(LF|EV)/.test(x))).toEqual(["LF2R", "EV1R"]);
    expect(Object.entries(telling(proefNieuw(c).fouten)).filter(([, n]) => n > 0)).toEqual([]);
  });
});
