// Plan 0.7.1, WT-1: het register.
import { describe, expect, it } from "vitest";
import type { Boek } from "../../../src/gedeeld/wikkel/formaat";
import { zoekFormaten } from "../../../src/gedeeld/wikkel/register";

const boek = (rugmaat: number): Boek => ({ binding: "steek", titel: "t", rugmaat });
const ids = (m: number) => zoekFormaten(boek(m)).map((f) => f.id);

describe("WT-1: register", () => {
  it("maat 99 → wikkel-99; 210 → geen", () => {
    expect(ids(99)).toEqual(["wikkel-99"]);
    expect(ids(210)).toEqual([]);
  });
  it("een patroon met de maten 99 en 210: alleen maat 99 heeft een formaat", () => {
    const per = [99, 210].map((m) => ids(m));
    expect(per).toEqual([["wikkel-99"], []]);
  });
  it("99,005 past, 98,9 niet", () => {
    expect(ids(99.005)).toEqual(["wikkel-99"]);
    expect(ids(98.9)).toEqual([]);
  });
});
