// Namen van bekledingsvlakken in de taal van de app (H15.2).
import type { Sleutel } from "../i18n";
import { t } from "../i18n/taal.svelte";

export function vlakNaam(id: string): string {
  const sleutel = `vlak.${id}`;
  const tekst = t(sleutel as Sleutel);
  if (tekst !== sleutel) return tekst;
  const vrij = /^vrij\.(.+)$/.exec(id);
  return vrij ? `${t("vlak.vrij")} ${vrij[1]}` : id;
}
