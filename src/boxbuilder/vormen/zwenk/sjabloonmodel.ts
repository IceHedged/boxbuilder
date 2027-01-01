// H27, 27.35 FA37 (0.9.12): het model van het beeld van een sjabloon, één keer gerekend: de tweede keer staat het scherm Sjablonen er meteen.
import { berekenTemplate } from "../../kern/templates";
import { kaartModel, type KaartModel } from "../../ui/kaartmodel";
import type { VoorbeeldOpbouw } from "./voorbeeld-opbouw";

const cache = new Map<string, KaartModel>();

/** Het kaartmodel van een sjabloon (dezelfde weg als een kaart van het hoofdmenu). */
export function sjabloonModel(v: VoorbeeldOpbouw): KaartModel {
  const er = cache.get(v.id);
  if (er) return er;
  const m = kaartModel(berekenTemplate(v.ontwerp()));
  cache.set(v.id, m);
  return m;
}
