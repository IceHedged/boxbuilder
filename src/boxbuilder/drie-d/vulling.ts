// H27.31, SI1 (0.9.6, stap D; V581): de vulling ligt ONDER het buitenpapier: op de plaat van het deksel of de klep, en
// het buitenpapier gaat eroverheen. In 3D krijgt het blok van de vulling daarom op elke zijde de kleur (of het papier)
// van de zijde van zijn plaat waarop het ligt; zonder papier op die zijde blijft het zoals het was. Geen DOM.
import type { Blok3D } from "../kern/ruimte";
import { GROEP_VULLING } from "../kern/modulair/module/klep";

/** Per blok-id en zijvlak (0 … 5: +x, −x, +y, −y, +z, −z) een kleur of een papier. */
type Zijden<T> = Record<string, Record<number, T>>;

/** SI1: de zijde van de plaat waarop de vulling ligt (index 0 … 5), of undefined als zij de plaat niet raakt. */
export function vullingZijde(vulling: Blok3D, plaat: Blok3D): number | undefined {
  for (const as of [1, 0, 2] as const) {
    if (Math.abs(vulling.min[as] - plaat.max[as]) < 1e-6) return 2 * as;
    if (Math.abs(vulling.max[as] - plaat.min[as]) < 1e-6) return 2 * as + 1;
  }
  return undefined;
}

/** SI1: `zijden` met de vullingen in de kleur van het buitenpapier van hun plaat (`volgt`). De invoer blijft heel. */
export function metVullingKleuren<T>(blokken: Blok3D[], zijden: Zijden<T>): Zijden<T> {
  const vullingen = blokken.filter((b) => b.groep === GROEP_VULLING && b.volgt !== undefined);
  if (!vullingen.length) return zijden;
  const perId = new Map(blokken.map((b) => [b.id, b]));
  const uit: Zijden<T> = { ...zijden };
  for (const v of vullingen) {
    const plaat = perId.get(v.volgt!);
    const zijde = plaat ? vullingZijde(v, plaat) : undefined;
    const kleur = zijde === undefined ? undefined : zijden[plaat!.id]?.[zijde];
    if (kleur === undefined) continue;
    uit[v.id] = { 0: kleur, 1: kleur, 2: kleur, 3: kleur, 4: kleur, 5: kleur };
  }
  return uit;
}
