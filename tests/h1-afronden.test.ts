// H1.1: afronden van kartonmaten naar 0,5.
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";

describe("H1.1 afronden karton", () => {
  it("ín iets: naar beneden", () => {
    expect(rondKarton(78.6, "in")).toBe(78.5);
    expect(rondKarton(78.99, "in")).toBe(78.5);
    expect(rondKarton(66, "in")).toBe(66);
  });

  it("óm iets: naar boven", () => {
    expect(rondKarton(112.2, "om")).toBe(112.5);
    expect(rondKarton(72.1, "om")).toBe(72.5);
    expect(rondKarton(112.5, "om")).toBe(112.5);
  });

  it("overig: dichtstbijzijnde 0,5", () => {
    expect(rondKarton(68.2, "overig")).toBe(68);
    expect(rondKarton(68.3, "overig")).toBe(68.5);
  });

  it("rekenruis telt niet als maat", () => {
    expect(rondKarton(71 - 4.8 - 0.2, "in")).toBe(66);
    expect(rondKarton(0.1 + 0.2 + 72, "om")).toBe(72.5);
    expect(rondKarton(112.00000000001, "om")).toBe(112);
  });
});
