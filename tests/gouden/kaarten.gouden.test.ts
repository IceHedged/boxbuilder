// Onderhoud 0.9.9, 4.1 (deel 1): per ontwerp de afdrukken van het resultaat, de stuklijst, de kartonindeling, het
// beeldmodel, de standen en elke pagina in het Nederlands en het Engels. Draait met `npm run meetlat` of `meetlat:klein`.
import { afterAll, describe, expect, test } from "vitest";
import { kaartAfdruk, type KaartAfdruk } from "./afdruk";
import { HEEL, kies, lees, SCHRIJF, schrijfDeel } from "./basislijn";
import { kaartOntwerpen } from "./ontwerpen";

const alle = kaartOntwerpen();
const basis = SCHRIJF ? {} : lees<KaartAfdruk | string>("kaarten");
const uit: Record<string, KaartAfdruk | string> = {};

describe("meetlat deel 1: kaarten en bestanden", () => {
  for (const c of kies(alle)) {
    test(c.id, () => {
      const o = c.maak();
      const { afdruk, titels } = typeof o === "string" ? { afdruk: o, titels: { nl: [], en: [] } } : kaartAfdruk(o);
      uit[c.id] = afdruk;
      if (SCHRIJF) return;
      const was = basis[c.id];
      expect(was, "staat in de basislijn").toBeDefined();
      if (typeof was === "string" || typeof afdruk === "string") return expect(afdruk).toEqual(was);
      const anders = (["resultaat", "stuklijst", "karton", "beeldmodel", "standen"] as const).filter((k) => afdruk[k] !== was![k]).map(String);
      for (const taal of ["nl", "en"] as const) {
        if (afdruk[taal] === was![taal]) continue;
        const [nu, oud] = [afdruk[taal].split(" "), was![taal].split(" ")];
        const i = nu.findIndex((h, k) => h !== oud[k]);
        anders.push(`${taal}: pagina ${i + 1} van ${nu.length - 1} (was ${oud.length - 1}) "${titels[taal][i] ?? "-"}"`);
      }
      expect(anders, `${c.id}: anders dan de basislijn`).toEqual([]);
    }, 300_000);
  }
  if (HEEL && !SCHRIJF) test("er is geen ontwerp weg", () => expect(Object.keys(basis).filter((id) => !alle.some((c) => c.id === id))).toEqual([]));
  afterAll(() => schrijfDeel(uit));
});
