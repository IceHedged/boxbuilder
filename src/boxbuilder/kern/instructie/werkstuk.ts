// H25.4 (plan 0.8, WS1–WS5): de werkstukstaat per stap. Welke delen bestaan en welke zijvlakken bekleed zijn, met
// welk papier. Eén bron (WS2): na een bekleedstap van vlak v zijn de zijvlakken van vlakIndexen(v) bekleed met het
// papier van v; na een scharnierstap zijn de stroken linnen; na de sluitingstap bestaan pen, lus en lipje. Geen DOM.
import type { Bekledingsvlak } from "../bekleding/vlakken";
import { toewijzing } from "../bekleding/toewijzing";
import { handleidingBlokken, handleidingVlakken, type HStap } from "../handleiding";
import type { Ontwerp } from "../ontwerp";
import { onderdelenVan } from "../onderdelen";
import { lusjeBlokken, sluitingBlokken } from "../sluiting3d";
import type { TemplateResultaat } from "../templates";
import { vlakIndexen, vlakkenVan } from "../zicht";
import type { Materiaal } from "./handeling";

export interface Staat {
  /** De staat ná deze stap (0 = vóór stap 1). */
  na: number;
  /** De blokken die bestaan (gesneden en gebouwd of gelijmd). */
  blokken: Set<string>;
  /** WS1: per zijvlak ("blok#index") het materiaal; ontbreekt = karton. */
  materiaal: Map<string, Exclude<Materiaal, { soort: "karton" }>>;
}

const sleutel = (blok: string, index: number) => `${blok}#${index}`;

/** WS1: het materiaal van een zijvlak in een staat. */
export function materiaalVan(s: Staat, blok: string, index: number): Materiaal {
  return s.materiaal.get(sleutel(blok, index)) ?? { soort: "karton" };
}

/**
 * WS1, WS2: de staat vóór en na elke stap. `uit[k]` = de staat na stap k (`uit[0]` vóór de eerste stap). De staat
 * vóór stap n is `uit[n − 1]`, na stap n `uit[n]` (WS3).
 */
export function werkstukStaat(o: Ontwerp, r: TemplateResultaat, stappen: HStap[]): Staat[] {
  const vlakken = handleidingVlakken(o, r);
  const perVlak = new Map<string, Bekledingsvlak>(vlakken.map((v) => [v.id, v]));
  const papierVan = toewijzing(o, vlakken);
  const soortVan = new Map((o.papiersoorten ?? []).map((p) => [p.id, p]));
  const alle = handleidingBlokken(r);
  const perBlok = new Map(alle.map((b) => [b.id, b]));
  const { onderdelen } = onderdelenVan(r, vlakken);
  const stroken = new Map((r.linnenScharnieren ?? []).map((s) => [s.id, s.stroken.map((b) => b.id)]));
  const strookIds = new Set([...stroken.values()].flat());
  const sluiting = new Set(r.sluiting ? sluitingBlokken(r).map((b) => b.id) : []);
  const lusjes = new Set(lusjeBlokken(r).map((b) => b.id));
  const later = (id: string) => strookIds.has(id) || sluiting.has(id) || lusjes.has(id);

  let nu: Staat = { na: 0, blokken: new Set(), materiaal: new Map() };
  const uit: Staat[] = [nu];
  for (const s of stappen) {
    const blokken = new Set(nu.blokken);
    const materiaal = new Map(nu.materiaal);
    // de kartondelen van een onderdeel bestaan vanaf zijn eerste stap (skelet, of snijden en bekleden in één stap)
    const delen = s.onderdeel ? [s.onderdeel] : [];
    for (const d of delen) for (const id of onderdelen.find((x) => x.id === d)?.blokken ?? []) if (!later(id)) blokken.add(id);
    // WS2: na een scharnierstap is de strook een blok met materiaal linnen
    for (const sid of s.scharnieren) {
      const sch = (r.linnenScharnieren ?? []).find((x) => x.id === sid);
      for (const id of stroken.get(sid) ?? []) {
        blokken.add(id);
        const b = perBlok.get(id);
        const rol = papierVan[sch?.vlak ?? ""] ?? (o.papiersoorten ?? []).find((p) => p.soort === "linnen")?.id ?? "linnen";
        const p = soortVan.get(rol);
        if (b) for (const v of vlakkenVan(b)) materiaal.set(sleutel(id, v.index), { soort: "linnen", rol, kleur: p?.kleur ?? "#9c8f7a", vlak: sch?.vlak ?? "", stap: s.nummer });
      }
    }
    // WS2: na de sluitingstap bestaan pen, lus en lipje; na de lusjestap de lusjes
    if (s.sluiting) for (const id of sluiting) blokken.add(id);
    if ((s.lusjes ?? 0) > 0) for (const id of lusjes) blokken.add(id);
    // WS2: na een bekleedstap van vlak v zijn de zijvlakken van vlakIndexen(v) bekleed met het papier van v
    if (s.vlak) {
      const v = perVlak.get(s.vlak);
      const rol = papierVan[s.vlak];
      const p = rol ? soortVan.get(rol) : undefined;
      if (v && rol && p) {
        for (const [blok, set] of vlakIndexen(v, alle)) {
          for (const i of set) materiaal.set(sleutel(blok, i), { soort: p.soort === "linnen" ? "linnen" : "papier", rol, kleur: p.kleur, vlak: v.id, stap: s.nummer });
        }
      }
    }
    nu = { na: s.nummer, blokken, materiaal };
    uit.push(nu);
  }
  return uit;
}
