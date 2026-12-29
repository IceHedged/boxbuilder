// Namen van bekledingsvlakken in de taal van de app (H15.2).
import { getal, vul, type Sleutel } from "../../i18n";
import { t, taal } from "../../i18n/taal.svelte";
import { vlakZonderBlok } from "../kern/bekleding/velnaam";
import type { CelPlaats } from "../kern/modulair/modules";
import type { TemplateId } from "../kern/ontwerp";
import { oudeSchotcode } from "../kern/plaatnamen";
import { BEGRIP_ICOON, begripVan, woordSleutel } from "./begrippen";
import { rompNaam, rompVanPad } from "../kern/modulair/romp-bediening";
import { VORMEN } from "../kern/contract/vormen";
import { meerRompen, rompNamen } from "../kern/modulair/rompen";
import { torenKeuzeFout } from "../kern/modulair/toren";
import type { Ontwerp } from "../kern/ontwerp";
import { rompnamen, type Rompnamen } from "../teken/rompnamen";
import type { TemplateResultaat } from "../kern/templates";
import { staat } from "./staat.svelte";

/** RP5 (V552; 0.9.6, stap D, V580): de naam van een romp voor de gebruiker ("Bak 2", "Doos", "Zwenkbak links", "Romp rechts"). */
export function rompTekst(o: Ontwerp, romp: string): string {
  const n = rompNaam(o, romp);
  return vul(t(n.sleutel), { n: String(n.nummer ?? "") });
}
/**
 * RP5 (V554, V559; 0.9.6, stap D, V580): de letters achter de code van een kartondeel in een romp met een eigen inhoud
 * (ST1ZR, KL1T3, LB2R), met de naam van die romp. De kern zet ze (ZWENK_LETTER, ZWENK_LETTER_RECHTS, TOREN_LETTER,
 * ROMP_CODE); hier alleen de naam voor de gebruiker.
 */
const ROMP_LETTERS: [RegExp, (n: string) => string][] = [
  // (de langste letters eerst: ZR vóór R)
  ...[...VORMEN].reverse().flatMap((v) => (v.letters ?? []).map(([patroon, sleutel]): [RegExp, (n: string) => string] => [patroon, (n) => vul(t(sleutel), { n })])),
  [/^(.+)T(\d+)$/, (n) => vul(t("box.romp.laag"), { n })],
  [/^(.+)R$/, () => t("box.romp.rechts")],
];
/**
 * H14, F1, RP5 (V580): de naam van een kartondeel bij zijn code. Eerst de eigen naam van de template
 * (`deel.<template>.<code>`), dan de gewone (`deel.<code>`); heeft de code de letters van een romp en geen eigen naam
 * (ST1ZR), dan de naam van het deel met de romp erachter ("Steun · Zwenkbak rechts"). Geen naam: undefined.
 */
export function kartonNaam(groep: string, code: string): string | undefined {
  // TO1: de delen van de toren zelf (WL, DD, V …) heten zoals in de Bakkentoren (H17)
  // (V888: een schot met een eigen nummer, SK1, heet zoals SK)
  const zoek = (c0: string): string | undefined => zoekKaal(c0) ?? (oudeSchotcode(c0) !== c0 ? zoekKaal(oudeSchotcode(c0)) : undefined);
  const zoekKaal = (c: string): string | undefined => [`deel.${groep}.${c}`, `deel.${c}`, ...(groep === "modulair" ? [`deel.bakkentoren.${c}`] : [])].map((k) => [k, t(k as Sleutel)] as const).find(([k, tekst]) => tekst !== k)?.[1];
  const direct = zoek(code);
  if (direct !== undefined || groep !== "modulair") return direct;
  for (const [patroon, romp] of ROMP_LETTERS) {
    const m = patroon.exec(code);
    const naam = m ? zoek(m[1]!) : undefined;
    if (naam !== undefined) return `${naam} · ${romp(m![2] ?? "")}`;
  }
  return undefined;
}
/** Het ontwerp in de Studio als het een modulaire doos met meer rompen is (toren, zwenkniveaus, ladetoren); anders null. */
const metRompen = (): Ontwerp | null => (staat.ontwerp.template === "modulair" && meerRompen(staat.ontwerp) ? staat.ontwerp : null);

/** RP5 (V592; 0.9.6, stap E): de namen met de romp erin, dezelfde als in de PDF (teken/rompnamen.ts); undefined bij één romp (G22). */
export function namenMetRomp(r: Pick<TemplateResultaat, "blokken">): Rompnamen | undefined {
  const o = metRompen();
  return o ? rompnamen((sleutel, waarden) => vul(t(sleutel as Sleutel), waarden ?? {}), o, r) : undefined;
}

/** De naam van een vlak; bij meer rompen met de romp ervoor ("Bak 2 · Bak buiten", RP5, V592). */
export function vlakNaam(id: string): string {
  return namenMetRomp({ blokken: [] })?.vlak(id, vlakNaamKaal) ?? vlakNaamKaal(id);
}

/** De naam van een vlak zonder de romp (`id` zonder haar voorvoegsel). */
export function vlakNaamKaal(id: string): string {
  // K14: lade2.buiten → "Lade buiten 2"; TS4: bak3.binnen → "Bak binnen 3" (bakkentoren)
  // H27.31, SI3 (0.9.6): etiketvak1.buiten → "Etiketvak 1"
  const nr = /^(lade|bak|dekseltje|klep|deurtje|valseBodem|schuifdeksel|losseWand|etiketvak)(\d+)\.(.+)$/.exec(id);
  if (nr) return `${vlakNaamKaal(`${nr[1]}.${nr[3]}`)} ${nr[2]}`;
  const sleutel = `vlak.${vlakZonderBlok(id)}`;
  const tekst = t(sleutel as Sleutel);
  if (tekst !== sleutel) return tekst;
  const vrij = /^vrij\.(.+)$/.exec(id);
  return vrij ? `${t("vlak.vrij")} ${vrij[1]}` : id;
}

/** Naam van een segment; de lagen van de bakkentoren (H17, K6) heten "Laag i". */
export function segmentNaam(id: string): string {
  // RP5 (V580): de ruimte van een romp heet naar de romp ("Bak 2", "Doos", "Romp links"), niet "Laag 2" of "Bak"
  const o = metRompen();
  if (o && rompNamen(o).includes(id)) return rompTekst(o, id);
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
  // RP5 (V580): een cel in een doos met meer rompen heet met haar romp ("Romp rechts · vak 1 · niveau 4")
  const o = metRompen();
  const pad = `${o ? `${rompTekst(o, rompVanPad(o, id))} · ` : ""}${kruimels.join(" › ")}`;
  return cel.bak ? `${t("box.opbouw.bak")} · ${pad}` : lades.includes(id) ? `${t("box.gr.lade")} · ${pad}` : pad;
}

/** H27, MR22 (MB2): een weigering als tekst: de reden en de remedie, met de getallen in de schrijfwijze van de taal. */
export function weigerTekst(w: { reden: string; remedie: string; waarden?: Record<string, string | number> }): string {
  const waarden = Object.fromEntries(Object.entries(w.waarden ?? {}).map(([k, v]) => [k, typeof v === "number" ? getal(taal.huidig, Math.round(v * 10) / 10) : v]));
  return `${vul(t(w.reden as Sleutel), waarden)} ${vul(t(w.remedie as Sleutel), waarden)}`;
}

/**
 * TO2, V574 (2), V583: de reden en de remedie als een keuze van de modulaire toren (dak of deksel, de scharnierhoek, de
 * helft van een laag) breekt wat er in een bak staat; null = de keuze mag. Eén tekst voor het paneel Bakken, het paneel
 * Deellijn en de optiezone van het gereedschap Deellijn (V830).
 */
export function torenKeuzeTekst(o: Ontwerp, naam: string, waarde: number): string | null {
  const fout = torenKeuzeFout(o, naam, waarde);
  if (!fout) return null;
  const waarden = Object.fromEntries(Object.entries(fout.waarden).map(([k, v]) => [k, typeof v === "number" ? getal(taal.huidig, Math.round(v * 10) / 10) : v]));
  return vul(t("box.toren.keuzeBreekt"), { bak: String(fout.waarden.bak ?? ""), reden: vul(t(`weiger.${fout.code}.reden` as Sleutel), waarden) });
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
