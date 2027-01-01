// H16: papier per bekledingsvlak: alle vlakken van een ontwerp, de standaardtoewijzing (H16.2),
// de migratie van oude laag-ids (H16.3) en de sjablonen (H16.4, punt 3). Zuiver, geen DOM.
import type { Bekledingslaag, Ontwerp } from "../ontwerp";
import { berekenTemplate } from "../templates";
import type { TemplateResultaat } from "../templates/type";
import { vrijeVlakken, type Bekledingsvlak } from "./vlakken";
import { isScharnierVlak, rolId, zorgVoorPalet } from "./palet";
import { isVasteStrook, linnenLaag } from "./vaste-stroken";

/** H16.3: oude laag-ids van de kraagdoos → vlak-ids. "buitenkant" en "binnenkant" blijven aliassen. */
export const OUDE_LAAG: Record<string, string> = {
  "buiten-bak": "bak.buiten",
  "buiten-deksel": "deksel.buiten",
  binnenbodem: "bak.binnenbodem",
  "binnen-deksel": "deksel.binnen",
  // TM2 (plan 0.6, N18): korpus heet romp
  "korpus.buiten": "romp.buiten",
  "korpus.binnen": "romp.binnen",
};

/** H9.4: aliassen voor meer vlakken tegelijk (kraagdoos). */
export const ALIASSEN: Record<string, string[]> = {
  buitenkant: ["bak.buiten", "deksel.buiten"],
  binnenkant: ["kraag", "bak.binnenbodem", "deksel.binnen"],
};

/** Vlak-ids van een bekledingslaag (oude ids en aliassen opgelost). */
export function vlakIdsVan(vlakken: string): string[] {
  if (ALIASSEN[vlakken]) return ALIASSEN[vlakken]!;
  return [OUDE_LAAG[vlakken] ?? vlakken];
}

/** H15.2: alle bekledingsvlakken van een ontwerp, met de vrije delen (vrij.V1 …). */
export function alleVlakken(ontwerp: Ontwerp, r: TemplateResultaat = berekenTemplate(ontwerp)): Bekledingsvlak[] {
  const lades = ontwerp.ladesApart ? splitsLades(r.bekleding) : r.bekleding;
  const vlakken = ontwerp.bakkenApart ? splitsBakken(lades) : lades;
  return [...vlakken, ...vrijeVlakken(ontwerp.onderdelen, r.blokken)];
}

/** K15: standaard breedte van een linnenrol. */
export const ROL = 1000;

/** K14: hoeveel lades hebben de lade-vlakken samen (1 als er geen of één lade is)? */
export function aantalLades(vlakken: Bekledingsvlak[]): number {
  return vlakken.find((v) => v.id === "lade.buiten")?.extra?.lades?.length ?? 1;
}

/**
 * K14, "Per lade": elk lade-vlak met meer lades wordt per lade een eigen vlak (lade1.buiten … ladeN.front),
 * met de blokzijden en de maat van die lade.
 */
export function splitsLades(vlakken: Bekledingsvlak[]): Bekledingsvlak[] {
  return vlakken.flatMap((v) => {
    const lades = v.extra?.lades;
    if (v.groep !== "lade" || !lades || lades.length < 2) return [v];
    const per = v.blokken.length / lades.length;
    return lades.map((l, i) => ({
      ...v,
      id: v.id.replace(/^lade\./, `lade${i + 1}.`),
      blokken: v.blokken.slice(i * per, (i + 1) * per),
      extra: { ...v.extra, lades: [l], ...(v.extra?.front ? { front: { ...v.extra.front, aantal: 1 } } : {}) },
    }));
  });
}

/**
 * N35 (plan 0.6.1): "Bekleed alle bakken" uit: bak.buiten en bak.binnen van de bakkentoren per bak een eigen vlak
 * (bak1.buiten … bakN.binnen), met de blokzijden van die bak (het exemplaar) en de maat van die bak.
 */
export function splitsBakken(vlakken: Bekledingsvlak[]): Bekledingsvlak[] {
  return vlakken.flatMap((v) => {
    const lades = v.extra?.lades;
    // TO1 (N35) met RP5 (0.9.6): een bak die de basis toren zelf bouwt, zit niet in dit vlak: de andere houden hun
    // eigen nummer (`nr`), ook als er maar één over is
    if (!/^bak\.(buiten|binnen)$/.test(v.id) || !lades || (lades.length < 2 && lades[0]?.nr === undefined)) return [v];
    return lades.map((l, i) => ({
      ...v,
      id: v.id.replace(/^bak\./, `bak${l.nr ?? i + 1}.`),
      // het exemplaar telt op volgorde (`metExemplaren`: het eerste exemplaar van het onderdeel is bak1); één bak: alles
      blokken: lades.length < 2 ? v.blokken : v.blokken.filter((z) => z.exemplaar === `bak${i + 1}`),
      extra: { ...v.extra, lades: [l] },
    }));
  });
}

/** N35: schakelaar uit: elke bak een eigen toewijzing, met eerst het papier van "alle bakken". */
export function perBak(ontwerp: Ontwerp, r: TemplateResultaat = berekenTemplate(ontwerp)): Ontwerp {
  // TO1 (N35) met RP5 (0.9.6): de nummers van de bakken van dit vlak (`nr`); zonder: 1 … n
  const nrs = (r.bekleding.find((v) => v.id === "bak.buiten")?.extra?.lades ?? [{}]).map((l: { nr?: number }, i) => l.nr ?? i + 1);
  const bekleding = [...(ontwerp.bekleding ?? [])];
  for (const soort of ["buiten", "binnen"]) {
    const oud = laagVoor(ontwerp, `bak.${soort}`);
    for (const i of nrs) {
      if (!bekleding.some((b) => b.vlakken === `bak${i}.${soort}`)) bekleding.push({ ...(oud ?? { methode: "automatisch" as const, papier: null }), vlakken: `bak${i}.${soort}` });
    }
  }
  return { ...ontwerp, bakkenApart: true, bekleding };
}

/** N35: schakelaar aan: het papier van bak 1 geldt weer voor alle bakken. */
export function alleBakken(ontwerp: Ontwerp): Ontwerp {
  const bekleding = (ontwerp.bekleding ?? []).filter((b) => !/^bak\d+\./.test(b.vlakken));
  for (const soort of ["buiten", "binnen"]) {
    // TO1 (N35) met RP5 (0.9.6): is bak 1 een bak die de basis toren zelf bouwt, dan de eerste bak die er is
    const nr = Math.min(...(ontwerp.bekleding ?? []).map((b) => Number(new RegExp(`^bak(\\d+)\\.${soort}$`).exec(b.vlakken)?.[1] ?? NaN)).filter((x) => !Number.isNaN(x)), Infinity);
    const eerste = laagVoor(ontwerp, `bak${Number.isFinite(nr) ? nr : 1}.${soort}`);
    if (eerste) bekleding.push({ ...eerste, vlakken: `bak.${soort}` });
  }
  const { bakkenApart: _weg, ...rest } = ontwerp;
  void _weg;
  return { ...rest, bekleding };
}

/** K14: knop "Per lade": elke lade krijgt een eigen toewijzing, met eerst hetzelfde papier als "Alle lades". */
export function perLade(ontwerp: Ontwerp, r: TemplateResultaat = berekenTemplate(ontwerp)): Ontwerp {
  const n = aantalLades(r.bekleding);
  const bekleding = [...(ontwerp.bekleding ?? [])];
  for (const soort of ["buiten", "binnen", "front"]) {
    const oud = laagVoor(ontwerp, `lade.${soort}`);
    for (let i = 1; i <= n; i++) bekleding.push({ ...(oud ?? { methode: "automatisch" as const, papier: null }), vlakken: `lade${i}.${soort}` });
  }
  return { ...ontwerp, ladesApart: true, bekleding };
}

/** K14: terug naar "Alle lades": het papier van lade 1 geldt voor alle lades. */
export function alleLades(ontwerp: Ontwerp): Ontwerp {
  const bekleding = (ontwerp.bekleding ?? []).filter((b) => !/^lade\d+\./.test(b.vlakken));
  for (const soort of ["buiten", "binnen", "front"]) {
    const eerste = laagVoor(ontwerp, `lade1.${soort}`);
    if (eerste) bekleding.push({ ...eerste, vlakken: `lade.${soort}` });
  }
  const { ladesApart: _, ...rest } = ontwerp;
  return { ...rest, bekleding };
}

/** De laag die nu voor een vlak geldt (de laatste die het vlak noemt), of undefined. */
export function laagVoor(ontwerp: Ontwerp, vlakId: string, /** V632 (3): `false` = zonder de bovenplaat die de buitenkant volgt en (FA36) het linnen van een vaste strook (voor `vulBekleding`: die schrijft hun eigen laag). */ bovenplaatVolgt = true): Bekledingslaag | undefined {
  const lagen = ontwerp.bekleding ?? [];
  for (let i = lagen.length - 1; i >= 0; i--) if (vlakIdsVan(lagen[i]!.vlakken).includes(vlakId)) return lagen[i];
  // SC1 (plan 0.6.1): de schotten per gastheer (schotten.romp …) volgen "schotten" zolang ze geen eigen papier hebben
  if (/^schotten\./.test(vlakId)) return laagVoor(ontwerp, "schotten");
  // LO1, V628, V632 (3) (0.9.6, stap G): de bovenplaat van een romp van de ladetoren zonder eigen keuze (een bestand van
  // 0.9.6 van vóór V628) volgt de buitenkant van haar romp: het buitenpapier, zodat zij niet kaal blijft
  if (bovenplaatVolgt && /^(?:[^~]+~)?ladebovenplaat$/.test(vlakId)) return laagVoor(ontwerp, vlakId.replace(/ladebovenplaat$/, "bak.buiten"));
  // N35: een bak zonder eigen keuze volgt "alle bakken"
  if (/^bak\d+\.(buiten|binnen)$/.test(vlakId)) return laagVoor(ontwerp, vlakId.replace(/^bak\d+\./, "bak."));
  // N34: de linnen stroken van een kast in sierpapier zijn linnen, ook zonder eigen keuze
  if (vlakId === "kast.scharnieren") {
    const linnen = ontwerp.papiersoorten?.find((p) => p.soort === "linnen");
    if (linnen) return { vlakken: vlakId, methode: "automatisch", papier: linnen.id };
  }
  // FA36 (0.9.12): een vaste strook in een hoek is linnen, ook als zij net ontstaat door een andere maat
  if (bovenplaatVolgt && isVasteStrook(vlakId)) return linnenLaag(ontwerp, vlakId);
  return undefined;
}

/** Papier-id per vlak (null = niet bekleden). */
export function toewijzing(ontwerp: Ontwerp, vlakken: Bekledingsvlak[]): Record<string, string | null> {
  return Object.fromEntries(vlakken.map((v) => [v.id, laagVoor(ontwerp, v.id)?.papier ?? null]));
}

/** H16.2: rol van een vlak in de standaardtoewijzing. */
function rol(v: Bekledingsvlak): "sier" | "binnen" | "linnen" | null {
  if (v.groep === "vrij" || v.zichtbaar === "nooit") return null;
  // LO1, V628 (0.9.6): de bovenkant van een romp van de ladetoren ligt van buiten in zicht: het buitenpapier
  if (v.extra?.buitenpapier) return "sier";
  // H27.31, RP1, LO1 (0.9.6, stap D; V581): een vlak van een andere romp ("rompRechts~lade.front") heeft dezelfde rol als
  // dat van de eerste romp: de naam van de romp telt niet mee (de ladefronten links en rechts krijgen hetzelfde papier).
  // Een id zonder tilde (elk ontwerp van vóór 0.9.6) loopt zoals altijd (G22)
  if (v.id.includes("~")) return rol({ ...v, id: v.id.slice(v.id.lastIndexOf("~") + 1) });
  // LO1 (V581): ook de lade onderin het middendeel van de ladetoren ("midden.lade.front")
  if (/^midden\.lade\d*\./.test(v.id)) return rol({ ...v, id: v.id.slice("midden.".length) });
  // M8: de linnen scharnieren van de nieuwe templates (0.4) zijn linnen, zoals kast.buiten
  // CH4 (plan 0.5, 8.5): ook het binnenlinnen op de dunne platen van een chitsu
  if (v.id === "kast.buiten" || v.id === "scharnier" || v.id === "binnenscharnier" || v.id === "binnenlinnen" || v.id === "kast.scharnieren" || v.id.startsWith("scharnier.")) return "linnen"; // (PS6: dezelfde vlakken als `isScharnierVlak`)
  if (v.id === "kast.binnen") return "binnen";
  if (/^lade\d*\.(front|buiten)$/.test(v.id)) return "sier";
  if (/^lade\d*\.binnen$/.test(v.id)) return "binnen";
  if (v.groep === "buiten") return "sier";
  return "binnen";
}

/** H16.2, H16.6: de rol van het vaste palet voor een standaardrol (Sierpapier 1, Binnenpapier, Linnen). */
function soortMet(ontwerp: Ontwerp, r: "sier" | "binnen" | "linnen"): string {
  return rolId(ontwerp, r === "sier" ? "sier1" : r);
}

/**
 * H16.2: geeft elk vlak zonder laag de standaard papiersoort (een nieuw ontwerp krijgt nooit een lege
 * bekleding). Bestaande lagen blijven. Vrije delen en vlakken die nooit zichtbaar zijn: niet bekleden.
 */
export function vulBekleding(origineel: Ontwerp, r: TemplateResultaat = berekenTemplate(origineel)): Ontwerp {
  // H16.6, PS1: elk ontwerp heeft het vaste palet
  const ontwerp = zorgVoorPalet(origineel);
  const papiersoorten = ontwerp.papiersoorten!;
  const bekleding = [...(ontwerp.bekleding ?? [])];
  for (const v of alleVlakken(ontwerp, r)) {
    if (laagVoor({ ...ontwerp, bekleding }, v.id, false)) continue;
    const ro = rol(v);
    if (ro === null) continue;
    bekleding.push({ papier: soortMet(ontwerp, ro), vlakken: v.id, methode: "automatisch" });
  }
  return { ...ontwerp, papiersoorten, bekleding };
}

/**
 * H16.3: migratie van een ontwerp van 0.2.0: oude laag-ids → vlak-ids, soort "papier" als die ontbreekt,
 * en een lege bekleding (nieuwe templates in 0.2.0) → de standaardtoewijzing met linnen voor kast.buiten.
 */
export function migreerBekleding(ontwerp: Ontwerp): Ontwerp {
  const papiersoorten = ontwerp.papiersoorten?.map((p) => ({ ...p, soort: p.soort ?? ("papier" as const) }));
  const bekleding = ontwerp.bekleding?.map((b) => ({ ...b, vlakken: OUDE_LAAG[b.vlakken] ?? b.vlakken }));
  const basis: Ontwerp = { ...ontwerp, ...(papiersoorten ? { papiersoorten } : {}), ...(bekleding ? { bekleding } : {}) };
  // H16.6, PS7: het vaste palet; de soorten van 0.4 krijgen hun rol (ids en kleuren blijven).
  // Een bestand zonder papiersoorten blijft zo (H9.4); de app maakt het palet bij het openen.
  const n = papiersoorten ? zorgVoorPalet(basis) : basis;
  // een bestand zonder veld "bekleding" blijft zo; 0.2.0 schreef een lege lijst
  if (ontwerp.template !== "kraagdoos" && bekleding !== undefined && bekleding.length === 0) return vulBekleding(n);
  return n;
}

// ------------------------------------------------------------------ H16.4, punt 3: sjablonen

export type Sjabloon = "een" | "buitenBinnen" | "dekselBakBinnen" | "linnenBinnen";

/** Is het vlak een deel van een deksel (voor het sjabloon "Deksel / bak / binnen")? */
const isDeksel = (id: string) => id.startsWith("deksel") || id.startsWith("dekselbak");

/** H16.4: welke sjablonen bij deze template horen ("Deksel / bak / binnen" alleen met een deksel). */
export function sjablonenVoor(vlakken: Bekledingsvlak[]): Sjabloon[] {
  const uit: Sjabloon[] = ["een", "buitenBinnen"];
  if (vlakken.some((v) => isDeksel(v.id))) uit.push("dekselBakBinnen");
  if (vlakken.some((v) => v.groep === "kast")) uit.push("linnenBinnen");
  return uit;
}

/**
 * H16.4: een sjabloon toepassen (één klik, daarna vrij aan te passen). Ontbrekende papiersoorten worden
 * aangemaakt ("Papier 1", "Papier 2", "Papier 3"); het sjabloon vraagt niets.
 */
export function pasSjabloonToe(origineel: Ontwerp, sjabloon: Sjabloon, r: TemplateResultaat = berekenTemplate(origineel)): Ontwerp {
  // H16.6 (vanaf 0.5): de sjablonen gebruiken de rollen van het vaste palet; er wordt niets meer aangemaakt
  const ontwerp = zorgVoorPalet(origineel);
  const vlakken = alleVlakken(ontwerp, r).filter((v) => v.groep !== "vrij");
  const rol = (x: Parameters<typeof rolId>[1]) => rolId(ontwerp, x);
  // binnenkant: de binnenvlakken, kraag, binnenbodem en schotten (romp.buiten van O3 is de buitenkant van de bak)
  // H27, DK9, V40 (bouwplan 0.8.6): de onderkant van een dek en een hele tussenbodem liggen binnen
  const dekBinnen = (id: string) => /^tussenbodem\..*\.(boven|onder)$/.test(id) || /^dek\..*\.onder$/.test(id);
  const binnenkant = (v: Bekledingsvlak) => /.binnen/.test(v.id) || v.id === "kraag" || v.groep === "schotten" || dekBinnen(v.id);
  const keuze = (v: Bekledingsvlak): string | null => {
    // PS6: scharnieren zijn altijd linnen
    if (isScharnierVlak(v.id)) return rol("linnen");
    switch (sjabloon) {
      case "een":
        return rol("sier1");
      case "buitenBinnen":
        return binnenkant(v) ? rol("binnen") : rol("sier1");
      case "dekselBakBinnen":
        // het voorbeeld van de gebruiker: deksel buiten = Sierpapier 1, bak buiten = Sierpapier 2, binnenkant = Binnenpapier
        if (binnenkant(v)) return rol("binnen");
        return isDeksel(v.id) || v.id === "kast.buiten" ? rol("sier1") : rol("sier2");
      case "linnenBinnen":
        if (v.id === "kast.buiten") return rol("linnen");
        return binnenkant(v) ? rol("binnen") : rol("sier1");
    }
  };
  const bekleding: Bekledingslaag[] = vlakken.map((v) => {
    const oud = laagVoor(ontwerp, v.id);
    return { ...(oud ?? { methode: "automatisch" as const }), papier: keuze(v), vlakken: v.id };
  });
  return { ...ontwerp, bekleding };
}

/** H16.4, punt 2 en 4: één papier (of geen) voor één of meer vlakken. */
export function wijsToe(ontwerp: Ontwerp, vlakIds: string[], papier: string | null): Ontwerp {
  const bekleding = (ontwerp.bekleding ?? []).flatMap((b) => {
    const ids = vlakIdsVan(b.vlakken);
    if (!ids.some((id) => vlakIds.includes(id))) return [b];
    // een alias wordt opgesplitst, zodat de andere vlakken hun papier houden
    return ids.filter((id) => !vlakIds.includes(id)).map((id) => ({ ...b, vlakken: id }));
  });
  for (const id of vlakIds) {
    const oud = laagVoor(ontwerp, id);
    bekleding.push({ ...(oud ?? { methode: "automatisch" as const }), papier, vlakken: id });
  }
  return { ...ontwerp, bekleding };
}

/**
 * PO1, PO8 (H26, plan 0.8.2): de draai van het papier op één bekledingsvlak (alleen 3D, PO6). Een alias wordt
 * opgesplitst, zodat andere vlakken met hetzelfde papier niet meedraaien. 0 = rechtop (het veld vervalt).
 */
export function zetDraai(ontwerp: Ontwerp, vlakId: string, draai: 0 | 90 | 180 | 270): Ontwerp {
  const oud = laagVoor(ontwerp, vlakId);
  const basis = wijsToe(ontwerp, [vlakId], oud?.papier ?? null);
  const bekleding = (basis.bekleding ?? []).map((b) => {
    if (b.vlakken !== vlakId) return b;
    const { draai: _, ...rest } = b;
    return draai === 0 ? rest : { ...rest, draai };
  });
  return { ...basis, bekleding };
}

/** PO1: de draai van een vlak (0 als er geen is). */
export function draaiVan(ontwerp: Ontwerp, vlakId: string): 0 | 90 | 180 | 270 {
  return laagVoor(ontwerp, vlakId)?.draai ?? 0;
}
