// H27, MR20 en 27.33, HZ4 (0.9.7, stap D; V839, O-097-9 (b)): welke lussen van band liggen in de 3D-weergave plat, ook in
// een doos zonder klep en zonder deksel: die onder een andere bak, een dekseltje of een open zwenkbak. De regel zelf staat in
// de kern (`lussenBedekt`, V812), dezelfde als voor de handleiding; hier alleen de stand waarop zij kijkt. Geen THREE.
import { lussenBedekt } from "../kern/modulair/lus";
import { GROEP_LOSSE_BAK, GROEP_LUS, inBak } from "../kern/modulair/module/gedeeld";
import type { Blok3D } from "../kern/ruimte";
import { standVan, type Beweging, type Stand } from "../kern/stand";
import type { TemplateResultaat } from "../kern/templates/type";

/** Per losse bak (elk exemplaar, in elke romp) de ids van haar blokken: van een bedekte bak liggen beide lussen plat. */
export function losseBakken(r: Pick<TemplateResultaat, "modulair" | "blokken">): string[][] {
  const eigen = (r.modulair?.bakken ?? []).flatMap((b) => b.exemplaren.map((e) => e.blokken));
  // RP1: bij meer rompen staan de losse bakken als `rompBakken` in het plan, zonder hun blokken
  const rompen = (r.modulair?.rompBakken ?? []).map((bak) => r.blokken.filter((b) => b.groep === GROEP_LOSSE_BAK && inBak(b, bak)).map((b) => b.id));
  return [...eigen, ...rompen];
}

/**
 * V839: de ids van de lussen die in deze stand plat liggen (`lussenBedekt`). `blokken` in de dichte stand (onder Uit
 * elkaar al opgetild); `af`: de lades die uit beeld zijn (V565) dekken niets af. Zonder lussen: leeg.
 */
export function platteLussen(r: Beweging, stand: Stand, bakken: readonly (readonly string[])[], af: readonly string[] = []): Set<string> {
  if (!r.blokken.some((b) => b.groep === GROEP_LUS)) return new Set();
  const weg = new Set((r.lades ?? []).filter((l) => af.includes(l.id)).flatMap((l) => l.blokken));
  const nu: Blok3D[] = standVan(r, stand).filter((b) => !weg.has(b.volgt ?? b.id) && !weg.has(b.id));
  return lussenBedekt(nu, bakken);
}
