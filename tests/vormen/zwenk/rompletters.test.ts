// 27.31 (de letters achter een code), 27.35 FA3 (0.9.12): één patroon voor de letters van alle vormen.
import { describe, expect, it } from "vitest";
import { ROMP_LETTERS, ROMP_LETTERS_KAAL } from "../../../src/boxbuilder/kern/rompletters";

describe("de letters van een romp achter een code", () => {
  const heel = new RegExp(`^(.+?)(${ROMP_LETTERS})$`);
  it("de letters van 27.31 zitten erin: ZR, Z, T met een nummer en R", () => {
    expect(heel.exec("ST1ZR")?.slice(1)).toEqual(["ST1", "ZR"]);
    expect(heel.exec("AZ")?.slice(1)).toEqual(["A", "Z"]);
    expect(heel.exec("KL1T3")?.slice(1)).toEqual(["KL1", "T3"]);
    expect(heel.exec("LB2R")?.slice(1)).toEqual(["LB2", "R"]);
  });
  it("FA3: de letters van de opbouw: ZM, ZL, ZO en per laag ZB, ZC, ZD; de langste eerst", () => {
    expect(heel.exec("AZM")?.slice(1)).toEqual(["A", "ZM"]);
    expect(heel.exec("BZL")?.slice(1)).toEqual(["B", "ZL"]);
    expect(heel.exec("CZO")?.slice(1)).toEqual(["C", "ZO"]);
    expect(heel.exec("KL1ZB")?.slice(1)).toEqual(["KL1", "ZB"]);
    expect(heel.exec("AZMR")?.slice(1)).toEqual(["A", "ZMR"]);
  });
  it("zonder nummer: de letters die op een letter eindigen (geen T3)", () => {
    expect(ROMP_LETTERS_KAAL.split("|")).toContain("ZR");
    expect(ROMP_LETTERS_KAAL).not.toContain("\\d");
    expect(ROMP_LETTERS).toContain("T(?:\\d+)");
  });
});
