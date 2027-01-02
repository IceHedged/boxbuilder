// KaftCraft: de handelingen van het reliëf (KC:RL1, KC:RL6, KC:RL15, KC:RL18): toevoegen, kiezen, groeperen, een SVG laden.
import { leesReliefTekst } from "../../boxbuilder/ui/relief-lezen";
import type { ReliefVorm } from "../../boxbuilder/kern/bouwstenen/relief";
import type { Sleutel } from "../../i18n";
import { t } from "../../i18n/taal.svelte";
import type { Kaftvorm } from "../kern/ontwerp";
import { eenheidVan, graad, nieuweVorm, ruimGroepenOp } from "../kern/reliefbewerken";
import { vormenOp } from "../kern/reliefvlakken";
import type { Kaftbeeld } from "./beeld.svelte";
import { bewaarVormen, type Svgvorm } from "./opslag";
import { zetVormen } from "./pijlen";
import type { Kaftstaat } from "./staat.svelte";

/** KC:RL1: de standaardvormen. */
export const VORMEN: readonly [string, Omit<ReliefVorm, "x" | "y" | "l" | "b">][] = [
  ["cirkel", { vorm: "cirkel" }],
  ["rechthoek", { vorm: "rechthoek" }],
  ["afgerond", { vorm: "afgerond", straal: 6 }],
  ["driehoek", { vorm: "veelhoek", hoeken: 3 }],
  ["vijfhoek", { vorm: "veelhoek", hoeken: 5 }],
  ["zeshoek", { vorm: "veelhoek", hoeken: 6 }],
  ["achthoek", { vorm: "veelhoek", hoeken: 8 }],
  ["ster", { vorm: "ster", hoeken: 5, binnen: 0.45 }],
];
export function naamVorm(v: Pick<Kaftvorm, "vorm" | "naam" | "hoeken">): string {
  const veelhoek: Record<number, string> = { 3: "driehoek", 5: "vijfhoek", 6: "zeshoek", 8: "achthoek" };
  return v.naam || t(`kaft.relief.${(v.vorm === "veelhoek" && veelhoek[v.hoeken ?? 0]) || v.vorm}` as Sleutel);
}

/** Kies vormen op een vlak; zonder vormen alleen het vlak. */
export function kiesVormen(k: Kaftstaat, ids: readonly number[], vlak: string, beeld?: Kaftbeeld): void {
  k.rv = vlak;
  k.rs = [...ids];
  k.sel = "relief";
  if (!k.open.includes("relief")) k.open = [...k.open, "relief"];
  beeld?.kijkNaar(k.vlak);
  beeld?.vraag();
}
/** KC:RL15: erbij kiezen, of weer eraf. */
export function kiesErbij(k: Kaftstaat, ids: readonly number[]): void {
  if (!k.vlak) return;
  const weg = ids.every((x) => k.rs.includes(x));
  kiesVormen(k, weg ? k.rs.filter((x) => !ids.includes(x)) : [...new Set([...k.rs, ...ids])], k.vlak.id);
}
/** De knop Reliëf: naar het vlak, met de laatste vorm gekozen. */
export function naarRelief(k: Kaftstaat, beeld: Kaftbeeld): void {
  const vlak = k.vlak;
  if (!vlak) return k.meld(t("kaft.relief.klein"), "waarschuwing");
  const ids = k.vormen.map((r) => r.id);
  k.penseel = null;
  kiesVormen(k, ids.length ? ids : eenheidVan(k.S.relief, vormenOp(k.S, vlak.id).at(-1)), vlak.id, beeld);
}
export function voegToe(k: Kaftstaat, beeld: Kaftbeeld, v: Parameters<typeof nieuweVorm>[2]): void {
  const vlak = k.vlak;
  if (!vlak) return k.meld(t("kaft.relief.klein"), "waarschuwing");
  const id = Math.max(0, ...k.S.relief.map((r) => r.id)) + 1;
  const nieuw = nieuweVorm(k.S.relief, vlak, v, id, k.reliefHoog && vlak.hoog);
  k.zet({ relief: [...k.S.relief, nieuw] });
  k.penseel = null;
  kiesVormen(k, [id], vlak.id, beeld);
}
export function verwijder(k: Kaftstaat, ids: readonly number[]): void {
  const vlak = k.vlak?.id;
  k.zet({ relief: ruimGroepenOp(k.S.relief.filter((r) => !ids.includes(r.id))) });
  if (vlak && k.rs.some((x) => ids.includes(x))) k.rs = eenheidVan(k.S.relief, vormenOp(k.S, vlak).at(-1));
}
export const isGroep = (k: Kaftstaat): boolean => {
  const l = k.vormen;
  return l.length > 1 && !!l[0]!.groep && l.every((r) => r.groep === l[0]!.groep) && eenheidVan(k.S.relief, l[0]).length === l.length;
};
export function groepeer(k: Kaftstaat): void {
  const ids = k.vormen.map((r) => r.id);
  if (ids.length < 2) return;
  const groep = Math.max(0, ...k.S.relief.map((r) => r.groep ?? 0)) + 1;
  k.zet({ relief: ruimGroepenOp(k.S.relief.map((r) => (ids.includes(r.id) ? { ...r, groep } : r))) });
}
export function hefOp(k: Kaftstaat): void {
  const ids = k.vormen.map((r) => r.id);
  k.zet({ relief: ruimGroepenOp(k.S.relief.map((r) => {
    if (!ids.includes(r.id)) return r;
    const { groep: _, ...rest } = r;
    return rest;
  })) });
}
/** KC:RL15: een kwartslag met de klok mee. */
export const kwart = (k: Kaftstaat): void => zetVormen(k, { draai: k.vormen.length > 1 ? -90 : graad((k.vormen[0]?.draai ?? 0) - 90) });

/** KC:RL6: een SVG van de gebruiker. De laatste komt op het vlak; alle komen in de lijst. */
export async function laadSvg(k: Kaftstaat, beeld: Kaftbeeld, vormen: Svgvorm[], bestanden: readonly { naam: string; tekst: string }[]): Promise<Svgvorm[]> {
  let lijst = vormen;
  let laatste: Svgvorm | null = null;
  for (const b of bestanden) {
    const u = leesReliefTekst(b.tekst);
    if (!u.ok) {
      k.meld(`${b.naam}: ${t(`kaft.svg.${u.weigering.reden}` as Sleutel)}`, "waarschuwing");
      continue;
    }
    const naam = b.naam.replace(/\.svg$/i, "").slice(0, 80);
    laatste = { naam, paden: u.paden, l: u.l, b: u.b };
    lijst = [...lijst.filter((v) => v.naam !== naam), laatste];
    if (u.overgeslagen) k.meld(t("kaft.relief.overgeslagen", { naam, n: String(u.overgeslagen) }), "waarschuwing");
  }
  if (!laatste) return vormen;
  bewaarVormen(lijst);
  voegToe(k, beeld, { vorm: "svg", ...laatste });
  return lijst;
}
