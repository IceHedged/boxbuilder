// Bouwplan H1: taalbestanden nl.json en en.json vanaf de eerste mijlpaal.
import { describe, expect, it } from "vitest";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";
import { starttaal, vertaal } from "../src/i18n";

describe("taalbestanden", () => {
  it("nl en en hebben dezelfde sleutels", () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(nl).sort());
  });

  it("geen lege teksten", () => {
    for (const tekst of [...Object.values(nl), ...Object.values(en)]) {
      expect(tekst.trim()).not.toBe("");
    }
  });

  it("vertaalt per taal", () => {
    expect(vertaal("nl", "taal.kies")).toBe("Taal");
    expect(vertaal("en", "taal.kies")).toBe("Language");
  });

  it("kiest de starttaal uit de systeemtaal", () => {
    expect(starttaal("en-GB")).toBe("en");
    expect(starttaal("nl-NL")).toBe("nl");
    expect(starttaal("de-DE")).toBe("nl");
    expect(starttaal(undefined)).toBe("nl");
  });
});

describe("getallen en invullen", () => {
  it("decimaalteken per taal", async () => {
    const { getal } = await import("../src/i18n");
    expect(getal("nl", 112.5)).toBe("112,5");
    expect(getal("en", 112.5)).toBe("112.5");
    expect(getal("nl", 1000)).toBe("1000");
    expect(getal("nl", 110.900000001)).toBe("110,9");
  });

  it("vult velden in", async () => {
    const { vul } = await import("../src/i18n");
    expect(vul("min. {minimum} mm", { minimum: "18" })).toBe("min. 18 mm");
  });
});
