// Het zware deel van h27-096-herstel-ef.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { beforeAll, describe, expect, it } from "vitest";
import type { Beeld } from "../../../src/boxbuilder/kern/instructie/handeling";
import { veelhoekenVan } from "../../../src/boxbuilder/kern/instructie/raster";
import { beeldproef } from "../../../src/boxbuilder/kern/instructie/proef";
import { maakBeeldmodel } from "../../helpers/eens";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { teksten } from "../../../src/boxbuilder/pdf/handleiding";
import { bspStukken } from "../../../src/boxbuilder/teken/bsp";
import { breek } from "../../../src/boxbuilder/teken/handleiding";
import { BLAD, zinTekst } from "../../../src/boxbuilder/teken/stapblad";
import { ladetoren, LEEG, reeks } from "../../helpers/ladetorens";

const tk = teksten("nl");
const hulp = {
  tekst: (t: unknown) => zinTekst(tk, t as Parameters<typeof zinTekst>[1]),
  volgorde: (b: Beeld) => bspStukken(veelhoekenVan(b), b.camera),
  regels: (z: string) => breek(z, 72, BLAD.zin).length,
};

describe("eigen gedragstests: V587 en V590", () => {
  // twee kleine rompen met een vierkante bodem, links een lade over de hele voorwand
  const o = ladetoren(reeks(1, 0), LEEG(), undefined, { Li: 100, Wi: 100 });

  let fouten: Record<string, string[]>;
  beforeAll(() => {
    // (een te lange zin in elk beeld: TS1; elke stap van de samengestelde handleiding moet hem melden)
    fouten = beeldproef(o, berekenTemplate(o), { ...hulp, tekst: () => Array(30).fill("woord").join(" ") });
  });
  it("V587: de beeldproef keurt het geheel en elke losse doos, met de nummers van de handleiding", () => {
    const r = berekenTemplate(o);
    const stappen = new Set(Object.values(fouten).flat().flatMap((x) => (/^beeld (\d+)/.exec(x) ? [Number(/^beeld (\d+)/.exec(x)![1])] : [])));
    const { model } = maakBeeldmodel(o, r);
    expect([...stappen].sort((a, b) => a - b)).toEqual(model.stappen.map((s) => s.nummer));
  });
});
