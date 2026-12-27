// Het zware deel van h27-beelden.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { gereedschapReeksen, modulaireMatrix, modulaireVoorbeelden, type Compositie } from "./helpers/composities";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";

const alle: Compositie[] = [...modulaireVoorbeelden(), ...modulaireMatrix(), ...gereedschapReeksen()];

describe("MR20: band en lint op het voorblad heeft een naam in beide talen", () => {
  it("elke bandcode van de voorbeelden en de matrix is een sleutel `band.<code>` in nl en en", () => {
    const codes = new Set<string>();
    for (const c of alle) for (const b of berekenTemplate(c.maak()).band ?? []) codes.add(b.code);
    expect([...codes]).toContain("lus");
    for (const taal of ["nl", "en"] as const) {
      const { t } = teksten(taal);
      for (const code of codes) expect(t(`band.${code}`), `${taal} band.${code}`).not.toBe(`band.${code}`);
    }
  });
});
