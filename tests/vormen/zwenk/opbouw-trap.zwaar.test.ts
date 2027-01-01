// 27.35 AT1–AT8, BN1 (0.9.12, fase E): het proefstuk van de trap en haar varianten door de matrix: de invarianten, KB5 over
// de hele baan (ook de strip langs de stopnok), elk kartonblok een plaat, geen twee rompen door elkaar in een stand, en
// het bestand heen en terug. Zwaar: draait met `npm run test:zwaar:boxbuilder`.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import type { Armstel } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { metMaten, proefstukTrap } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { MAATVARIANTEN, schaal } from "../../helpers/composities";
import { blokkenZonderPlaat, doorElkaar, STANDEN_OPBOUW } from "../../helpers/matrix-opbouw";

const trap = (n: number, Li: number, a: Partial<Armstel> = {}, hb = 30, Hi = 50): Ontwerp =>
  metMaten({ Li, Wi: 120, Hi, hb }, { knopen: Object.fromEntries(Array.from({ length: n }, (_, i) => [`r${i + 1}`, { plaats: { op: "heleRand" as const }, koppeling: { soort: "zwenk" as const, armstel: "a1" } }])), armstellen: { a1: { soort: "trap", ...a } } });
/** Een trap op een vaste middenbak, met een zwenkbak aan elke kant. */
const opMiddenbak = (): Ontwerp =>
  metMaten({ Li: 520, Wi: 120, Hi: 60, hb: 40 }, {
    knopen: {
      r9: { plaats: { op: "midden" }, koppeling: { soort: "vast" }, maten: { Li: 230, Hi: 50 } },
      zwenkLinks: { plaats: { op: "links" }, koppeling: { soort: "zwenk", armstel: "a1" } },
      zwenkRechts: { plaats: { op: "rechts" }, koppeling: { soort: "zwenk", armstel: "a2" } },
      r1: { ouder: "r9", plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: "a3" }, maten: { Hi: 28 } },
      r2: { ouder: "r9", plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: "a3" }, maten: { Hi: 28 } },
    },
    armstellen: { a1: { soort: "ketting" }, a2: { soort: "ketting" }, a3: { soort: "trap" } },
  });
const prikken = (): Ontwerp => {
  const o = structuredClone(proefstukTrap());
  delete o.modulair!.zwenk!.gaten;
  return o;
};
const ONTWERPEN: Record<string, () => Ontwerp> = {
  proefstuk: proefstukTrap,
  "proefstuk, groot": () => schaal(proefstukTrap(), MAATVARIANTEN.find((m) => m.id === "groot")!.factor),
  "2 bakjes": () => trap(2, 240),
  "4 bakjes": () => trap(4, 320),
  "strip 10 breed, 3 lagen": () => trap(3, 240, { breedte: 10, lagen: 3 }),
  "strip 25 breed": () => trap(2, 300, { breedte: 25 }),
  "open hoek 90": () => trap(3, 240, { openHoek: 90 }),
  "open hoek 120": () => trap(3, 240, { openHoek: 120 }),
  "bakjes 50 hoog": () => trap(2, 300, {}, 50, 60),
  "aftekenen en prikken": prikken,
  "op een middenbak tussen twee zwenkbakken": opMiddenbak,
};

describe("AT1–AT8, BN1: elke trap", () => {
  for (const [naam, maak] of Object.entries(ONTWERPEN)) {
    it(naam, () => {
      const o = vulBekleding(maak());
      const r = berekenTemplate(o);
      expect(r.modulair!.zwenk!.trappen).toHaveLength(1);
      expect(invarianten(r)).toEqual([]);
      expect(kb5Van(r)).toEqual([]);
      expect(blokkenZonderPlaat(r)).toEqual([]);
      for (const stand of STANDEN_OPBOUW) expect(doorElkaar(r, stand), stand).toEqual([]);
      const terug = leesOntwerp(schrijfOntwerp(o));
      expect(terug.ok).toBe(true);
      if (terug.ok) expect(terug.ontwerp).toEqual(o);
      expect(handleidingStappen(o, r).length).toBeGreaterThan(10);
    }, 120_000);
  }
  it("de proef ziet de botsing: een stopnok die 1 mm naar de strip schuift, raakt haar aan het eind van de baan", () => {
    const r = berekenTemplate(proefstukTrap());
    const x = { ...r, blokken: r.blokken.map((b) => (b.id.includes(".nok.") ? { ...b, min: [b.min[0] + 1, b.min[1], b.min[2]] as typeof b.min, max: [b.max[0] + 1, b.max[1], b.max[2]] as typeof b.max, vorm: undefined } : b)) };
    for (const b of x.blokken) if (b.vorm === undefined) delete b.vorm;
    const fout = kb5Van(x as typeof r)!;
    expect(fout.length).toBeGreaterThan(0);
    expect(fout.every((f) => [f.a, f.b].some((id) => id.includes(".nok.")) && [f.a, f.b].some((id) => /\.(voor|achter)1\./.test(id)))).toBe(true);
  });
});
