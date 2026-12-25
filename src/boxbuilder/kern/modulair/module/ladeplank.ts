// H27, 27.29 LK1–LK3 (bouwplan 0.9, ronde 0.9.4 "lades", versie 0.9.5; V452, B10): de ladeplanken en de bovenplaat
// van lades boven elkaar aan dezelfde kant. Geen DOM.
import { vlak, type Zijde6 } from "../../bekleding/vlakken";
import type { Kant } from "../boom";
import { plaat } from "../../bouwstenen/karton";
import { rondKarton } from "../../afronden";
import { blokTussen, type Vec3 } from "../../ruimte";
import type { Hulpmiddel } from "../../templates/type";
import { ladeAssen, type LadeCel } from "./lade";
import type { LadeplankPlaats, ModuleDelen } from "./gedeeld";

/** LK1, N27 (zoals de legplank van O5): de groep van de blokken van een ladeplank. */
export const GROEP_LADEPLANK = "legplank";

/**
 * LK1, GV3, V618 (0.9.6): in een romp van een doos met meer rompen drogen de ladeplanken tegelijk, elk op haar eigen mal
 * (zoals het beeld toont): de stuklijst telt een mal per plank. Een doos met één romp houdt één mal per maat (G22).
 */
export function mallenPerPlank<R extends { hulpmiddelen?: Hulpmiddel[]; modulair?: { ladeplanken?: LadeplankPlaats[] } }>(r: R): R {
  const planken = r.modulair?.ladeplanken ?? [];
  if (!planken.some((x) => x.mal !== undefined) || !r.hulpmiddelen) return r;
  return { ...r, hulpmiddelen: r.hulpmiddelen.map((h) => (h.code === "mal" ? { ...h, aantal: Math.max(h.aantal, malAantal(planken, h)) } : h)) };
}

/** GV3, V618: hoeveel ladeplanken tegelijk op een mal van deze maat staan. */
export const malAantal = (planken: LadeplankPlaats[], maat: { lengte: number; breedte: number }): number => planken.filter((x) => x.mal === maat.breedte && x.malLengte === maat.lengte).length;

/**
 * LK1, V452, B10: op elke cel van een groep met een plank (`ladeGroep.plank`) een ladeplank LG zonder drager (tussen twee
 * lades) of de bovenplaat LG (gelijk met de rand). Maat: de netto maat van het vak dwars (van wand tot wand, tussen de
 * beklede wanden; de koppen zijn niet bekleed) × de diepte van het ladevak − p (LC3; tot de buitenkant van de wand die
 * opening is), beide naar beneden op 0,5; dikte t. Het karton ligt p boven het ladevak eronder (zijn papier). De mal
 * (GV3) = (de netto maat dwars − 2) × het ladevak, naar beneden op 0,5, één per maat (een hulpmiddel). Eén vel om de plank:
 * boven, onder en de zichtbare kant (zoals het vlak "legplank" van O5). Gelijke planken zijn één soort (LG1, 3×).
 */
export function bouwLadeplanken(cellen: LadeCel[], uit: ModuleDelen, t: number, p: number): void {
  const met = cellen.filter((c) => c.cel.ladeGroep?.plank);
  if (met.length === 0) return;
  // LO1, V628 (0.9.6): `buiten`: de bovenplaten van deze soort die een romp van de ladetoren van boven sluiten
  const soorten: { lengte: number; breedte: number; exact: { lengte: number; breedte: number }; ids: string[]; kant: Kant; buiten: string[] }[] = [];
  const planken: LadeplankPlaats[] = [];
  for (const c of met) {
    const cel = c.cel;
    const lc = cel.lade!;
    const soort = cel.ladeGroep!.plank!;
    const { langsZ, inwaarts, F } = ladeAssen(c, t, p);
    // LK1: dwars de netto maat van de cel (van wand tot wand); diep het ladevak − p (het papier om de voorrand)
    // LO3, V549 (0.9.6): de beklede ladeplank telt t + 2p = 2,4 in de hoogte (de plaat van de Ladekast telt 2,5): de
    // modulaire doos is daardoor 0,1 per lade lager dan de Ladekast (bij 6 lades 265,5 tegen 266)
    const dwars = langsZ ? cel.netto.lengte : cel.netto.breedte;
    const exact = { lengte: dwars, breedte: lc.vak.diepte - p };
    const L = rondKarton(exact.lengte, "in");
    const B = rondKarton(exact.breedte, "in");
    let k = soorten.findIndex((s) => s.lengte === L && s.breedte === B);
    if (k < 0) k = soorten.push({ lengte: L, breedte: B, exact, ids: [], kant: lc.kant, buiten: [] }) - 1;
    const s = soorten[k]!;
    const code = `LG${k + 1}`;
    const id = s.ids.length === 0 ? code : `${code}.${s.ids.length + 1}`;
    s.ids.push(id);
    if (cel.ladeGroep!.buiten) s.buiten.push(id);
    // dwars midden in de cel; in de hoogte p boven het ladevak (de bovenplaat komt zo gelijk met de rand: Hr); in de
    // diepte van de voorkant (p binnen F: het papier om de voorrand) naar binnen
    const a0 = (langsZ ? c.oorsprong[0] + cel.x : c.oorsprong[2] + cel.y) + (dwars - L) / 2;
    const y0 = c.oorsprong[1] + cel.vloer + cel.netto.hoogte + p;
    const d0 = F + inwaarts * p;
    const d1 = F + inwaarts * (p + B);
    const [z0, z1] = [Math.min(d0, d1), Math.max(d0, d1)];
    const min: Vec3 = langsZ ? [a0, y0, z0] : [z0, y0, a0];
    const max: Vec3 = langsZ ? [a0 + L, y0 + t, z1] : [z1, y0 + t, a0 + L];
    uit.blokken.push(blokTussen(id, code, GROEP_LADEPLANK, min, max));
    // GV3: de mal onder een ladeplank (niet onder de bovenplaat: die ligt gelijk met de rand); één per maat
    const mal = soort === "tussen" ? { lengte: rondKarton(dwars - 2, "in"), breedte: rondKarton(cel.netto.hoogte, "in") } : undefined;
    if (mal && !uit.hulpmiddelen.some((h) => h.code === "mal" && h.lengte === mal.lengte && h.breedte === mal.breedte)) uit.hulpmiddelen.push({ code: "mal", ...mal, aantal: 1 });
    planken.push({ blok: id, code, soort, pad: cel.pad, vak: c.vak, niveau: cel.niveau + 1, lengte: L, breedte: B, ...(mal ? { mal: mal.breedte, malLengte: mal.lengte } : {}) });
  }
  soorten.forEach((s, k) => {
    const code = `LG${k + 1}`;
    uit.karton.push(plaat(code, s.exact.lengte, s.exact.breedte, "in", s.ids.length));
    // LK1: één vel om elke plank: boven, onder en de zichtbare kant (de kant van de lades); de koppen niet
    const vel = (id: string, ids: string[], boven: boolean) =>
      vlak(id, "binnen", "legplank", { Lo: s.lengte, Wo: s.breedte, Ho: t }, ids.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["boven", "onder", s.kant] as Zijde6[] })), "legplankBekleden", {
        zichtbaar: boven ? "dicht" : "open",
        extra: { legplank: { lengte: s.lengte, diepte: s.breedte, t, aantal: ids.length, lade: true, ...(boven ? { boven: true as const } : {}) }, ...(boven ? { buitenpapier: true as const } : {}) },
      });
    const nr = k === 0 ? "" : `${k + 1}`;
    const binnen = s.ids.filter((id) => !s.buiten.includes(id));
    if (binnen.length) uit.bekleding.push(vel(`legplank${nr}`, binnen, false));
    // LO1, V628 (0.9.6; antwoord 3a bij STOP 2, O-096-40): de bovenplaat van een romp van de ladetoren ligt van buiten in
    // zicht: een eigen vel van buitenpapier, met hetzelfde recept als de ladeplank: over de bovenkant, om de voorrand en
    // over de onderkant (één vel, geen naad van twee papieren op de voorrand; de drie andere randen liggen tegen de beklede
    // wanden). De onderkant is alleen te zien als de bovenste lade eruit is. Het vlak blijft in de groep binnen (het recept
    // van de ladeplank: het vel plat, de plank erop, om de voorrand); `buitenpapier` kiest het papier (toewijzing.ts)
    if (s.buiten.length) uit.bekleding.push(vel(`ladebovenplaat${nr}`, s.buiten, true));
  });
  uit.plan.ladeplanken = planken;
}
