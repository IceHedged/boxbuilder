// H22 (plan 0.5, hoofdstuk 6, N9): aantal-velden hebben een eigen veldtype zonder "mm".
import { describe, expect, it } from "vitest";
import { veldSoort } from "../src/boxbuilder/kern/velden";
import { TEMPLATES } from "../src/boxbuilder/kern/ontwerp";
import { templateInfo } from "../src/boxbuilder/kern/templates";

describe("H22: veldsoort per parameter", () => {
  it("aantallen: lades, bakken, stuks", () => {
    expect(veldSoort("o5", "n")).toEqual({ soort: "aantal", eenheid: "lades" });
    expect(veldSoort("d2", "n")).toEqual({ soort: "aantal", eenheid: "lades" });
    expect(veldSoort("bakkentoren", "n")).toEqual({ soort: "aantal", eenheid: "bakken" });
    expect(veldSoort("chitsu", "aantal")).toEqual({ soort: "aantal", eenheid: "stuks" });
  });

  it("maten blijven mm", () => {
    expect(veldSoort("o5", "Hk")).toEqual({ soort: "maat", eenheid: "mm" });
    expect(veldSoort("kraagdoos", "Li")).toEqual({ soort: "maat", eenheid: "mm" });
  });

  it("elke invoer van elke template heeft een soort; een aantal heeft nooit mm", () => {
    for (const id of TEMPLATES) {
      const info = templateInfo(id);
      for (const naam of [...Object.keys(info.invoer), ...(info.extra ?? [])]) {
        const v = veldSoort(id, naam);
        if (v.soort === "aantal") expect(v.eenheid).not.toBe("mm");
      }
    }
  });
});
