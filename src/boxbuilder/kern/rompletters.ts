// H27.31, RP5 (V552, V554, V565): de letters die de kern achter de code van een deel in een romp zet (ZR, Z, T3, R), als
// één patroon voor elke plaats die zo'n code leest. De letters komen van de vormen zelf (`Vorm.letters`): een vorm met
// nieuwe letters (27.35, FA3) hoeft hier niet genoemd te worden. Geen DOM.
import { VORMEN } from "./contract/vormen";

/** De letters van alle vormen als alternatieven, de langste eerst (ZR vóór Z en R). Elk patroon heeft de vorm `^(.+)LETTERS$`. */
const LIJST = VORMEN.flatMap((v) => v.letters ?? [])
  .map(([patroon]) => patroon.source.replace(/^\^\(\.\+\)/, "").replace(/\$$/, "").replace(/\((?!\?)/g, "(?:"))
  .filter((x, i, alle) => alle.indexOf(x) === i)
  .sort((a, b) => b.length - a.length);

/** De letters van een romp achter een code (zonder groep): `ZR|Z|T\d+|R` en wat de vormen erbij leveren. */
export const ROMP_LETTERS = LIJST.join("|");
/** Dezelfde letters zonder die met een nummer (T3): een code met deze letters eindigt op een letter. */
export const ROMP_LETTERS_KAAL = LIJST.filter((x) => !x.includes("\\d")).join("|");
