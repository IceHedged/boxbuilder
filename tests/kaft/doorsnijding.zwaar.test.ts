// KaftCraft, zwaar (plan 0.9.17, hoofdstuk 12): de kaft gaat in geen stand door het blok, het andere plat of de binding
// (KC:KR4, KC:KB2, KC:KB3). Alle patronen en rugmaten × 4 omslagen × 3 diktes. Draait met ZWAAR=1.
import { describe, expect, test } from "vitest";
import { draadmaten } from "../../src/kaft/kern/doos";
import { draadpaden } from "../../src/kaft/kern/draadloop";
import { instVan, matenVan, standaardBreedte } from "../../src/kaft/kern/maten";
import { KANTEN } from "../../src/kaft/kern/ontwerp";
import { hoekenVan, standVan } from "../../src/kaft/kern/omslag";
import { sizesOf } from "../../src/stab/kern/patroon";
import { boek, GAREN, PATRONEN } from "./helpers/boek";

const TOLERANTIE = 0.3;
/** Het linnen in een kneep heeft geen bord. */
const LINNEN = 0.35;
const gevallen = [...PATRONEN.values()].flatMap((p) => sizesOf(p).flatMap((maat) => ["enkel-vast", "notebook-vast", "vast-notebook", "enkel-enkel"].map((o) => [p.name, maat, o] as const)));

describe("de kaft snijdt niets", () => {
  test.each(gevallen)("%s %i, %s: T = 6, 12 en 24, in elke stand", (naam, maat, omslag) => {
    let ergst = { diep: 0, waar: "" };
    for (const T of [6, 12, 24]) {
      const S = boek(naam, maat, omslag, { T, W: standaardBreedte(maat) });
      const inst = instVan(S);
      const m = matenVan(S, inst, GAREN);
      if (m.fout.length) continue; // KC:KR13: dit ontwerp geeft een melding
      const punten = draadpaden(inst, draadmaten(m)).paden.slice(0, -3).flat(); // zonder de knoop en haar losse einden
      for (const q of KANTEN) {
        const soort = S.sch[q].soort;
        if (soort === "geen") continue;
        const kant = q === "voor" ? 1 : -1;
        // per halve mm vanaf de rug: hoe hoog de draad op elke kant komt
        const hoogste = new Map<number, [number, number]>();
        for (const [x, , z] of punten) {
          const i = Math.round(x * 2);
          const o = hoogste.get(i) ?? [0, 0];
          hoogste.set(i, [Math.max(o[0], z - (m.T + m.c)), Math.max(o[1], -m.c - z)]);
        }
        const rugdraad = Math.max(...punten.map(([x]) => -x)) + m.d / 2;
        for (let p = 0; p <= 1.0001; p += 0.05) {
          const op = standVan(m.keten[q], hoekenVan(soort, p), { c: m.c, h: m.h, klap: m.klap[q] }, kant, kant > 0 ? m.T + m.c : -m.c);
          for (const d of m.keten[q]) {
            if (d.naam === "strook") continue;
            const dik = d.kneep ? LINNEN : m.c;
            for (let s = d.a + 0.5; s <= d.b - 0.5; s += 0.5) {
              const k = op(s);
              for (const n of [0, -dik / 2, -dik]) {
                const [x, z] = [k.x + k.nx * n, k.z + k.nz * n];
                // blok, met het plat van de andere kant; en het eigen bord van de bindstrook
                const inBlok = Math.min(x, S.W - x, kant > 0 ? z + m.c : m.T + m.c - z, kant > 0 ? m.T - z : z);
                const inStrook = Math.min(x, m.strook[q] - x, kant > 0 ? m.T + m.c - z : z + m.c, kant > 0 ? z - m.T : -z);
                // de binding: op de twee kanten, en op de rug
                const dr = x >= 0 ? hoogste.get(Math.round(x * 2)) : undefined;
                const boven = dr && dr[0] > 0 ? dr[0] + m.d / 2 : 0;
                const onder = dr && dr[1] > 0 ? dr[1] + m.d / 2 : 0;
                const opKant = Math.min(z - m.T, m.T + m.c + boven - z, boven ? 99 : 0);
                const opAndere = Math.min(-z, z + m.c + onder, onder ? 99 : 0);
                const opRug = Math.min(x + rugdraad, -x, z + m.c, m.T + m.c - z);
                const diep = Math.max(inBlok, inStrook, opKant, opAndere, opRug);
                if (diep > ergst.diep) ergst = { diep, waar: `T ${T}, ${q}, stand ${p.toFixed(2)}, ${d.naam} ${s}: x ${x.toFixed(2)}, z ${z.toFixed(2)} (${[inBlok, inStrook, opKant, opAndere, opRug].map((w) => w.toFixed(2)).join(" ")})` };
              }
            }
          }
        }
      }
    }
    expect(ergst.diep, ergst.waar).toBeLessThanOrEqual(TOLERANTIE);
  });
});
