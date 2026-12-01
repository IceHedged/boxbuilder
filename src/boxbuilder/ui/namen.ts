// Namen van bekledingsvlakken in de taal van de app (H15.2).
import { vul, type Sleutel } from "../../i18n";
import { t } from "../../i18n/taal.svelte";

export function vlakNaam(id: string): string {
  // K14: lade2.buiten → "Lade buiten 2"; TS4: bak3.binnen → "Bak binnen 3" (bakkentoren)
  const nr = /^(lade|bak)(\d+)\.(.+)$/.exec(id);
  if (nr) return `${vlakNaam(`${nr[1]}.${nr[3]}`)} ${nr[2]}`;
  const sleutel = `vlak.${id}`;
  const tekst = t(sleutel as Sleutel);
  if (tekst !== sleutel) return tekst;
  const vrij = /^vrij\.(.+)$/.exec(id);
  return vrij ? `${t("vlak.vrij")} ${vrij[1]}` : id;
}

/** Naam van een segment; de lagen van de bakkentoren (H17, K6) heten "Laag i". */
export function segmentNaam(id: string): string {
  const laag = /^laag(\d+)$/.exec(id);
  if (laag) return vul(t("bt.laag"), { i: laag[1]! });
  // H12.8, LD1: elke lade is een segment
  const lade = /^lade(\d+)$/.exec(id);
  if (lade) return vul(t("segment.lade"), { i: lade[1]! });
  return t(`segment.${id}` as Sleutel);
}

/** Naam van een parameter; per template mag een parameter een eigen naam hebben (param.<template>.<naam>). */
export function paramNaam(template: string, naam: string): string {
  const eigen = `param.${template}.${naam}`;
  const tekst = t(eigen as Sleutel);
  return tekst !== eigen ? tekst : t(`param.${naam}` as Sleutel);
}
