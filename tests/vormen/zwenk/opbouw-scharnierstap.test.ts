// SZ5: wie in 3D op een strook linnen klikt, leest in de legenda de naam van haar bekleedstap (Studio.svelte): die tekst bestaat in elke taal.
import { describe, expect, it } from "vitest";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { VOORBEELDEN_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

describe("SZ5: de bekleedstap van een strook linnen heeft een naam", () => {
  it("bij elk voorbeeld van de opbouw", () => {
    const stappen = new Set(VOORBEELDEN_OPBOUW.flatMap((v) => (berekenTemplate(v.ontwerp()).linnenScharnieren ?? []).map((s) => `tstap.${s.stap}.kop`)));
    expect(stappen.size).toBeGreaterThan(0);
    for (const s of stappen) for (const taal of [nl, en] as Record<string, string>[]) expect(taal[s], s).toBeTruthy();
  });
});
