// Namen van bekledingsvlakken in de taal van de app (H15.2).
import { getal, vul, type Sleutel } from "../../i18n";
import { t, taal } from "../../i18n/taal.svelte";
import { vlakZonderBlok } from "../kern/bekleding/velnaam";
import type { CelPlaats } from "../kern/modulair/modules";
import type { TemplateId } from "../kern/ontwerp";
import { BEGRIP_ICOON, begripVan, woordSleutel } from "./begrippen";

export function vlakNaam(id: string): string {
  // K14: lade2.buiten → "Lade buiten 2"; TS4: bak3.binnen → "Bak binnen 3" (bakkentoren)
  const nr = /^(lade|bak|dekseltje|klep|deurtje|valseBodem|schuifdeksel|losseWand)(\d+)\.(.+)$/.exec(id);
  if (nr) return `${vlakNaam(`${nr[1]}.${nr[3]}`)} ${nr[2]}`;
  const sleutel = `vlak.${vlakZonderBlok(id)}`;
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

/**
 * H27, MA7: het segment van een cel heet naar die cel: "Losse bak · vak 1 · niveau 2" (de ruimte van een losse bak),
 * "Lade · vak 1 · niveau 1" (LC5: de lade in de cel; `lades` = de paden van de cellen met een lade) of "vak 1 · niveau 1"
 * (bouwplan 0.8.6, MU30, MU31: de eigen ruimte van een cel met vakken). Andere segmenten: segmentNaam.
 */
export function segmentNaamIn(id: string, cellen: readonly CelPlaats[], lades: readonly string[] = []): string {
  const cel = cellen.find((c) => c.pad === id);
  if (!cel) return segmentNaam(id);
  const delen = id.split("/");
  const kruimels = delen.map((_, i) => {
    const c = cellen.find((x) => x.pad === delen.slice(0, i + 1).join("/"));
    return vul(t("box.cel.kruimel"), { vak: String(c?.vak ?? 1), niveau: String((c?.niveau ?? 0) + 1) });
  });
  const pad = kruimels.join(" › ");
  return cel.bak ? `${t("box.opbouw.bak")} · ${pad}` : lades.includes(id) ? `${t("box.gr.lade")} · ${pad}` : pad;
}

/** H27, MR22 (MB2): een weigering als tekst: de reden en de remedie, met de getallen in de schrijfwijze van de taal. */
export function weigerTekst(w: { reden: string; remedie: string; waarden?: Record<string, string | number> }): string {
  const waarden = Object.fromEntries(Object.entries(w.waarden ?? {}).map(([k, v]) => [k, typeof v === "number" ? getal(taal.huidig, Math.round(v * 10) / 10) : v]));
  return `${vul(t(w.reden as Sleutel), waarden)} ${vul(t(w.remedie as Sleutel), waarden)}`;
}

/** Naam van een parameter; per template mag een parameter een eigen naam hebben (param.<template>.<naam>). */
export function paramNaam(template: string, naam: string): string {
  const eigen = `param.${template}.${naam}`;
  const tekst = t(eigen as Sleutel);
  return tekst !== eigen ? tekst : t(`param.${naam}` as Sleutel);
}

/**
 * Bouwplan 0.8.4, EV5, BG1: de weergave van een veld met een begrip: het woord (label), het icoon, de tooltip
 * (de oude naam met de letter) en het begrip (data-begrip, BG9). `oud` is de oude naam als die niet param.* is.
 */
export function begripVeld(template: TemplateId, naam: string, oud?: string): { label: string; icoon: string; tip: string; begrip: string } {
  const b = begripVan(template, naam);
  const tip = oud ?? paramNaam(template, naam);
  if (!b || b === "intern") return { label: tip, icoon: "", tip, begrip: "" };
  return { label: t(woordSleutel(template, b) as Sleutel), icoon: BEGRIP_ICOON[b.begrip], tip: tip.includes(naam) ? tip : `${tip} (${naam})`, begrip: b.begrip };
}
