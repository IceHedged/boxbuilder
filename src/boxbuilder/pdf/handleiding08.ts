// Plan 0.8 (H25, N36–N47): de handleiding uit het beeldmodel: legenda (LY7) en de stappagina's (LY1–LY6). In W9
// vervangt dit de stappagina's van 0.7.1 (AR2); voorblad, snijoverzicht en aftekentekeningen blijven van pdf/handleiding.ts.
// Geen DOM.
import type { Taal } from "../../i18n";
import { nieuwBeeld, type Beeld, type Beeldmodel, type StapBeelden } from "../kern/instructie/handeling";
import { maakBeeldmodel } from "../kern/instructie/stappen";
import { onderdelenVan } from "../kern/onderdelen";
import type { Ontwerp } from "../kern/ontwerp";
import { lusBron } from "../kern/modulair/lus";
import { doosDicht } from "../kern/modulair/romp-los";
import { standVan } from "../kern/stand";
import type { TemplateResultaat } from "../kern/templates";
import { uitlegBijBeelden, werkstukBlokken, handleidingVlakken } from "../kern/handleiding";
import { legendaPagina } from "../teken/legenda";
import { stapbladen, zinTekst } from "../teken/stapblad";
import { verdeling } from "../kern/instructie/camera";
import { teksten, tekstenVan } from "./handleiding";

/** LY1: de locator: het hele werkstuk dicht, de blokken van de stap in de actiekleur, de rest doorzichtig. */
export function locator(o: Ontwerp, r: TemplateResultaat, s: StapBeelden): Beeld | undefined {
  // 27.33, HZ4 (0.9.7, stap C1; V659): de lussen van een losse bak liggen plat onder het deksel of de klep (MR20)
  const blokken = doosDicht(o, r, standVan(r, 0, werkstukBlokken(r)));
  if (blokken.length === 0) return undefined;
  const actie = new Set(s.beelden.flatMap((b) => b.delen.filter((d) => d.rol === "actie" || d.rol === "gastheer").map((d) => d.blok.id)));
  if (actie.size === 0) for (const b of s.beelden) for (const d of b.delen) actie.add(d.blok.id);
  // O-097-9 (0.9.7, stap C2; V812): een platte lus telt als haar staande lus (in de locator kan zij anders liggen)
  for (const id of [...actie]) actie.add(lusBron(id));
  // RP5 (0.9.6, V585): een stap van een losse romp: haar blokken staan in het geheel met het voorvoegsel van de romp
  if (s.romp) for (const id of [...actie]) actie.add(s.romp.voor + id);
  const { onderdelen } = onderdelenVan(r, handleidingVlakken(o, r));
  const onderdeel = s.id.split(/[.:]/)[0];
  const x = onderdelen.find((d) => d.id === onderdeel);
  const hier = x ? new Set(x.blokken) : actie;
  return nieuwBeeld(s.nummer, 0, { soort: "controleren", camera: "boven-voor-rechts", groep: "locator", zin: { sleutel: "" }, delen: blokken.map((b) => (hier.has(lusBron(b.id)) ? { blok: b, rol: "actie" as const } : { blok: b, rol: "rest" as const, geest: true })) });
}

export interface Handleiding08 {
  model: Beeldmodel;
  paginas: { titel: string; svg: string }[];
  fouten: string[];
}

/**
 * H25, W9 (AR1, AR2): de pagina's van de nieuwe handleiding (legenda + stappagina's), nog zonder voet en nummer; de
 * PDF (pdf/handleiding.ts) zet ze na het voorblad en het snijoverzicht.
 */
export function paginas08(o: Ontwerp, r: TemplateResultaat, taal: Taal, opties: { stappen?: string[]; legenda?: boolean } = {}): { model: Beeldmodel; fouten: string[]; inhoud: { titel: string; maak: (voet: string) => string }[] } {
  const tk = tekstenVan(taal, o, r);
  const { model, fouten, stappen } = maakBeeldmodel(o, r);
  // LY1, O-096-48 (0.9.7, stap C1; V688): de uitleg van elke stap (uit de handleiding, op het nummer van de stap)
  const beeldenVan = new Map(model.stappen.map((s) => [s.nummer, s.beelden]));
  const uitlegVan = new Map(stappen.map((h) => [h.nummer, uitlegBijBeelden(h.uitleg, beeldenVan.get(h.nummer) ?? [])]));
  const inhoud: { titel: string; maak: (voet: string) => string }[] = [];
  if (opties.legenda !== false) {
    const papier = (o.papiersoorten ?? []).map((p) => ({ kleur: p.kleur, linnen: p.soort === "linnen" }));
    inhoud.push({ titel: tk.t("legenda.kop"), maak: (voet) => legendaPagina(model, tk, papier, voet) });
  }
  for (const s of model.stappen) {
    if (opties.stappen && !opties.stappen.includes(s.id)) continue;
    const loc = locator(o, r, s);
    const n = verdeling(s.beelden.length).length;
    for (let i = 0; i < n; i++) {
      // TS4: de titel (bladwijzer) uit de kop, geen intern id
      inhoud.push({ titel: `${s.nummer}. ${zinTekst(tk, s.kop)}`, maak: (voet) => stapbladen({ model, stap: s, template: r.template, ...(loc ? { locator: loc } : {}), ...(uitlegVan.get(s.nummer) ? { uitleg: uitlegVan.get(s.nummer)! } : {}) }, tk, () => voet)[i]! });
    }
  }
  return { model, fouten, inhoud };
}

/** H25: legenda + stappagina's. `stappen` = alleen deze stap-id's (proefbladen, STOP 1). */
export function maakHandleiding08(o: Ontwerp, r: TemplateResultaat, taal: Taal, opties: { stappen?: string[]; legenda?: boolean } = {}): Handleiding08 {
  const tk = teksten(taal);
  const { model, fouten, inhoud } = paginas08(o, r, taal, opties);
  const totaal = inhoud.length;
  return {
    model,
    fouten,
    paginas: inhoud.map((p, i) => ({ titel: p.titel, svg: p.maak(tk.t("stapblad.pagina", { naam: o.naam, n: String(i + 1), totaal: String(totaal) })) })),
  };
}
