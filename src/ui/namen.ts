// Namen van bekledingsvlakken in de taal van de app (H15.2).
import { vul, type Sleutel } from "../i18n";
import { t } from "../i18n/taal.svelte";

export function vlakNaam(id: string): string {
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
  return t(`segment.${id}` as Sleutel);
}
