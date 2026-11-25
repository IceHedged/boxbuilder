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
