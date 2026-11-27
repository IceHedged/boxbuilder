// H8.1: het wijzigingslog toepassen op de blokken (3D in vrij boetseren). Zuiver, geen DOM.
import type { Wijziging } from "../ontwerp";
import type { Blok3D } from "../ruimte";

const AS = { x: 0, y: 1, z: 2 } as const;
const PLUS = new Set(["rechts", "boven", "voor"]);
const MIN = new Set(["links", "onder", "achter"]);

/** De dunste as van een blok (daar zit de dikte, B3). */
export function dunsteAs(b: Blok3D): 0 | 1 | 2 {
  const m = [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]];
  return m.indexOf(Math.min(...m)) as 0 | 1 | 2;
}

/** Blokken zoals ze er na de handelingen uit het log uitzien. */
export function blokkenMetLog(blokken: Blok3D[], log: Wijziging[]): Blok3D[] {
  let uit = blokken.map((b) => ({ ...b, min: [...b.min] as Blok3D["min"], max: [...b.max] as Blok3D["max"] }));
  for (const w of log) {
    const soort = w.soort ?? "vlak";
    if (soort === "toegevoegd" && w.nieuw) {
      const n = w.nieuw;
      uit.push({
        id: w.onderdeel,
        code: n.code,
        groep: "vrij",
        materiaal: "karton",
        min: [n.positie.x, n.positie.y, n.positie.z],
        max: [n.positie.x + n.lengte, n.positie.y + n.dikte, n.positie.z + n.breedte],
        vrij: true,
      });
      continue;
    }
    if (soort === "verwijderd") {
      uit = uit.filter((b) => b.id !== w.onderdeel);
      continue;
    }
    const b = uit.find((x) => x.id === w.onderdeel);
    if (!b) continue;
    const i = AS[w.as];
    if (soort === "vlak") {
      if (PLUS.has(w.vlak)) b.max[i] += w.verschuiving;
      else if (MIN.has(w.vlak)) b.min[i] += w.verschuiving;
    } else if (soort === "verplaatst") {
      b.min[i] += w.verschuiving;
      b.max[i] += w.verschuiving;
    } else if (soort === "dikte" && w.dikte !== undefined) {
      // B3: dikte groeit naar buiten (vanaf de binnenkant; hier naar de plus-kant van de dunste as)
      const d = dunsteAs(b);
      b.max[d] = b.min[d] + w.dikte;
    }
  }
  return uit;
}
