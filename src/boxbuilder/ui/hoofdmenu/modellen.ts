// Bouwplan 0.8.4, TK5, TK7: de kaartmodellen van de templates (één keer per sleutel) en de kleuren van het eigen papier
// voor de miniaturen van Ontwerpen.
import { berekenTemplate, nieuwOntwerpVan } from "../../kern/templates";
import type { TemplateResultaat } from "../../kern/templates/type";
import type { Ontwerp } from "../../kern/ontwerp";
import { alleVlakken, toewijzing } from "../../kern/bekleding/toewijzing";
import { vlakIndexen } from "../../kern/zicht";
import { kleurVanGroep } from "../../teken/templatekaart";
import { kaartModel, type KaartModel } from "../kaartmodel";
import { kaartVan } from "./groepen";

const cache = new Map<string, KaartModel>();

export function modelVanKaart(sleutel: string): KaartModel {
  let m = cache.get(sleutel);
  if (!m) {
    const k = kaartVan(sleutel);
    if (!k) throw new Error(`onbekende kaart ${sleutel}`);
    m = kaartModel(berekenTemplate(nieuwOntwerpVan(k.template, "nl", k.preset)));
    cache.set(sleutel, m);
  }
  return m;
}

/** TK7: per blok de kleur van het papier op zijn (eerste) bekledingsvlak; anders grijsbord. */
export function papierKleuren(o: Ontwerp, r: TemplateResultaat = berekenTemplate(o)): Map<string, string> {
  const uit = new Map<string, string>();
  const vlakken = alleVlakken(o, r);
  const papierVan = toewijzing(o, vlakken);
  for (const v of vlakken) {
    const kleur = o.papiersoorten?.find((p) => p.id === papierVan[v.id])?.kleur;
    if (!kleur) continue;
    for (const blok of vlakIndexen(v, r.blokken).keys()) if (!uit.has(blok)) uit.set(blok, kleur);
  }
  return uit;
}

/** Het kaartmodel en de kleuren van een eigen ontwerp. */
export function modelVanOntwerp(o: Ontwerp): { model: KaartModel; kleurVan: (blok: number, m: KaartModel) => string } {
  const r = berekenTemplate(o);
  const kleuren = papierKleuren(o, r);
  return { model: kaartModel(r), kleurVan: (b, m) => kleuren.get(m.ids[b] ?? "") ?? kleurVanGroep(m.groepen[b] ?? "") };
}
