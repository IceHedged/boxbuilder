// EV6, MO4: de reden van een fout in een getalveld als tekst (tooltip), in de taal van de app.
import { getal, vul } from "../../i18n";
import { taal, t } from "../../i18n/taal.svelte";
import type { GetalFout } from "./getalregels";

export function foutTekst(f: GetalFout): string {
  if (f.fout === "teKlein" || f.fout === "teKleinOf") return vul(t(`veld.fout.${f.fout}`), { min: getal(taal.huidig, f.grens) });
  if (f.fout === "teGroot") return vul(t("veld.fout.teGroot"), { max: getal(taal.huidig, f.grens) });
  return t(`veld.fout.${f.fout}`);
}
