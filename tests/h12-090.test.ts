// H12.2, O9-1 (bouwplan 0.9, ronde 0.9.0, stap C): de generator van de vakindeling is sneller gemaakt.
// De uitvoer is gelijk gebleven (G21): deze test legt de uitvoer van 0.8.8 vast als een som over een vaste reeks.
// De tijdtest zelf staat in tests/h12-vakindeling.test.ts ("rekentijd n = 24 < 50 ms"); die grens is niet veranderd (SD6, G16).
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { varianten } from "../src/boxbuilder/kern/bouwstenen/vakindeling";

const REGELS = { vmin: 20, vmax: 4 };
const NETTOS = [
  { lengte: 224.6, breedte: 149.6 },
  { lengte: 400, breedte: 300 },
  { lengte: 300, breedte: 300 },
  { lengte: 120, breedte: 80 },
  { lengte: 600, breedte: 200 },
  { lengte: 97.3, breedte: 251.9 },
];

describe("H12.2, O9-1: de snellere generator geeft dezelfde varianten", () => {
  it("V1–V8: 288 aanroepen (6 maten × ts 2 en 2,4 × n = 1 … 24) geven letter voor letter de uitvoer van 0.8.8", () => {
    // De som is gemaakt met de generator van 0.8.8 (commit 23133134) en is gelijk met de generator van 0.9.0.
    // Bij de wijziging zijn 4608 aanroepen (8 maten × 4 ts × 3 regels × n = 1 … 24 × max 8 en 3) met de oude
    // generator vergeleken: alle gelijk (docs/0.9.0/snelheid/o9-1.json).
    const h = createHash("sha256");
    for (const netto of NETTOS) for (const ts of [2, 2.4]) for (let n = 1; n <= 24; n++) h.update(JSON.stringify(varianten(n, netto, ts, REGELS)));
    expect(h.digest("hex")).toBe("60791ba026ec359e24bca10057d30683e9a5df5478e430b049603331d059e059");
  });

  it("V5: de sleutel is de tekst van 0.8.8 (x,y,b,h op 0,1 per vak; de kleinste van de vier spiegelingen)", () => {
    const v = varianten(2, { lengte: 100, breedte: 60 }, 2, REGELS);
    // twee vakken naast elkaar (49 × 60) en twee vakken boven elkaar (100 × 29)
    expect(v.map((x) => x.sleutel)).toEqual(expect.arrayContaining(["0,0,100,29;0,31,100,29", "0,0,49,60;51,0,49,60"]));
    for (const x of v) expect(x.sleutel).toMatch(/^\d+(\.\d)?,\d+(\.\d)?,\d+(\.\d)?,\d+(\.\d)?;\d+(\.\d)?,\d+(\.\d)?,\d+(\.\d)?,\d+(\.\d)?$/);
  });

  it("V5: rijen en kolommen met dezelfde vakken op dezelfde plaats tellen één keer (vierkant, n = 4)", () => {
    const v = varianten(4, { lengte: 300, breedte: 300 }, 2, REGELS);
    const sleutels = v.map((x) => x.sleutel);
    expect(new Set(sleutels).size).toBe(sleutels.length);
    // 2 + 2 in rijen is hetzelfde beeld als 2 + 2 in kolommen: alleen de eerste (rijen) blijft
    const tweeTwee = v.filter((x) => x.label.aantallen.join("+") === "2+2" && !x.label.dubbel && x.maten.rijen.every((r) => r.maat === 149));
    expect(tweeTwee.map((x) => x.label.soort)).toEqual(["rijen"]);
  });

  it("V5: een gespiegelde indeling (de brede rij boven of onder) heeft dezelfde sleutel", () => {
    const v = varianten(3, { lengte: 200, breedte: 120 }, 2, REGELS);
    const sleutels = v.map((x) => x.sleutel);
    expect(new Set(sleutels).size).toBe(sleutels.length);
    for (const x of v) expect(x.sleutel.split(";")).toHaveLength(3);
  });

  it("V6, V7: de volgorde is vast: twee aanroepen geven dezelfde uitkomst, de eerste variant heeft de kleinste score", () => {
    const a = varianten(24, { lengte: 400, breedte: 300 }, 2.4, REGELS);
    const b = varianten(24, { lengte: 400, breedte: 300 }, 2.4, REGELS);
    expect(a).toEqual(b);
    expect(a).toHaveLength(8);
    expect(Math.min(...a.map((x) => x.score))).toBe(a[0]!.score);
  });
});
