// H16: papier per bekledingsvlak: alle vlakken van een ontwerp, de standaardtoewijzing (H16.2),
// de migratie van oude laag-ids (H16.3) en de sjablonen (H16.4, punt 3). Zuiver, geen DOM.
import type { Bekledingslaag, Ontwerp, Papiersoort } from "../ontwerp";
import { berekenTemplate } from "../templates";
import type { TemplateResultaat } from "../templates/type";
import { vrijeVlakken, type Bekledingsvlak } from "./vlakken";

/** H16.3: oude laag-ids van de kraagdoos → vlak-ids. "buitenkant" en "binnenkant" blijven aliassen. */
export const OUDE_LAAG: Record<string, string> = {
  "buiten-bak": "bak.buiten",
  "buiten-deksel": "deksel.buiten",
  binnenbodem: "bak.binnenbodem",
  "binnen-deksel": "deksel.binnen",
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
  const vlakken = ontwerp.ladesApart ? splitsLades(r.bekleding) : r.bekleding;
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
export function laagVoor(ontwerp: Ontwerp, vlakId: string): Bekledingslaag | undefined {
  const lagen = ontwerp.bekleding ?? [];
  for (let i = lagen.length - 1; i >= 0; i--) if (vlakIdsVan(lagen[i]!.vlakken).includes(vlakId)) return lagen[i];
  return undefined;
}

/** Papier-id per vlak (null = niet bekleden). */
export function toewijzing(ontwerp: Ontwerp, vlakken: Bekledingsvlak[]): Record<string, string | null> {
  return Object.fromEntries(vlakken.map((v) => [v.id, laagVoor(ontwerp, v.id)?.papier ?? null]));
}

const NAMEN = {
  nl: { sier: "Sierpapier", binnen: "Binnenpapier", linnen: "Linnen", papier: "Papier" },
  en: { sier: "Decorative paper", binnen: "Lining paper", linnen: "Cloth", papier: "Paper" },
};

/** H16.2: rol van een vlak in de standaardtoewijzing. */
function rol(v: Bekledingsvlak): "sier" | "binnen" | "linnen" | null {
  if (v.groep === "vrij" || v.zichtbaar === "nooit") return null;
  // M8: de linnen scharnieren van de nieuwe templates (0.4) zijn linnen, zoals kast.buiten
  if (v.id === "kast.buiten" || v.id === "scharnier") return "linnen";
  if (v.id === "kast.binnen") return "binnen";
  if (/^lade\d*\.(front|buiten)$/.test(v.id)) return "sier";
  if (/^lade\d*\.binnen$/.test(v.id)) return "binnen";
  if (v.groep === "buiten") return "sier";
  return "binnen";
}

/** Zoekt of maakt een papiersoort met een rol; geeft de id. */
function soortMet(papiersoorten: Papiersoort[], r: "sier" | "binnen" | "linnen", taal: "nl" | "en"): string {
  const n = NAMEN[taal];
  if (r === "linnen") {
    const l = papiersoorten.find((p) => p.soort === "linnen");
    if (l) return l.id;
    const id = vrijeId(papiersoorten, "linnen");
    // K15 (vervangt G2): nieuw linnen staat standaard op een rol van 1000 breed; de app geeft de lengte
    papiersoorten.push({ id, naam: n.linnen, kleur: "#9c8f7a", vellen: [], soort: "linnen", rol: ROL });
    return id;
  }
  const papier = papiersoorten.filter((p) => (p.soort ?? "papier") === "papier");
  const gekozen = r === "sier" ? papier[0] : papier[1];
  if (gekozen) return gekozen.id;
  const id = vrijeId(papiersoorten, r === "sier" ? "p1" : "p2");
  papiersoorten.push(r === "sier" ? { id, naam: n.sier, kleur: "#7fb3d5", vellen: [], soort: "papier" } : { id, naam: n.binnen, kleur: "#e8dcc8", vellen: [], soort: "papier" });
  return id;
}

function vrijeId(papiersoorten: Papiersoort[], voorkeur: string): string {
  if (!papiersoorten.some((p) => p.id === voorkeur)) return voorkeur;
  let i = papiersoorten.length + 1;
  while (papiersoorten.some((p) => p.id === `p${i}`)) i += 1;
  return `p${i}`;
}

/**
 * H16.2: geeft elk vlak zonder laag de standaard papiersoort (een nieuw ontwerp krijgt nooit een lege
 * bekleding). Bestaande lagen blijven. Vrije delen en vlakken die nooit zichtbaar zijn: niet bekleden.
 */
export function vulBekleding(ontwerp: Ontwerp, r: TemplateResultaat = berekenTemplate(ontwerp)): Ontwerp {
  const papiersoorten = (ontwerp.papiersoorten ?? []).map((p) => ({ ...p }));
  const bekleding = [...(ontwerp.bekleding ?? [])];
  for (const v of alleVlakken(ontwerp, r)) {
    if (laagVoor({ ...ontwerp, bekleding }, v.id)) continue;
    const ro = rol(v);
    if (ro === null) continue;
    bekleding.push({ papier: soortMet(papiersoorten, ro, ontwerp.taal), vlakken: v.id, methode: "automatisch" });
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
  const n: Ontwerp = { ...ontwerp, ...(papiersoorten ? { papiersoorten } : {}), ...(bekleding ? { bekleding } : {}) };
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
export function pasSjabloonToe(ontwerp: Ontwerp, sjabloon: Sjabloon, r: TemplateResultaat = berekenTemplate(ontwerp)): Ontwerp {
  const vlakken = alleVlakken(ontwerp, r).filter((v) => v.groep !== "vrij");
  const papiersoorten = (ontwerp.papiersoorten ?? []).map((p) => ({ ...p }));
  const n = NAMEN[ontwerp.taal];
  const KLEUREN = ["#7fb3d5", "#c98b6b", "#e8dcc8", "#9fbf8f", "#b39ddb", "#f2c57c", "#8fb8b0"];
  // een nieuw papier krijgt een kleur die nog niet gebruikt wordt (anders zijn de vlakken in 3D niet te onderscheiden)
  const vrijeKleur = () => KLEUREN.find((k) => !papiersoorten.some((p) => p.kleur.toLowerCase() === k)) ?? KLEUREN[papiersoorten.length % KLEUREN.length]!;
  /** Het i-de papier (soort papier), aangemaakt als het er niet is. */
  const papier = (i: number): string => {
    const lijst = papiersoorten.filter((p) => (p.soort ?? "papier") === "papier");
    if (lijst[i]) return lijst[i]!.id;
    let id = "";
    for (let k = lijst.length; k <= i; k++) {
      id = vrijeId(papiersoorten, `p${papiersoorten.length + 1}`);
      papiersoorten.push({ id, naam: `${n.papier} ${k + 1}`, kleur: vrijeKleur(), vellen: [], soort: "papier" });
    }
    return id;
  };
  const linnen = () => soortMet(papiersoorten, "linnen", ontwerp.taal);
  // binnenkant: de binnenvlakken, kraag, binnenbodem en schotten (romp.buiten van O3 is de buitenkant van de bak)
  const binnenkant = (v: Bekledingsvlak) => /\.binnen/.test(v.id) || v.id === "kraag" || v.groep === "schotten";
  const keuze = (v: Bekledingsvlak): string | null => {
    switch (sjabloon) {
      case "een":
        return papier(0);
      case "buitenBinnen":
        return binnenkant(v) ? papier(1) : papier(0);
      case "dekselBakBinnen":
        // het voorbeeld van de gebruiker: deksel buiten = papier 1, bak buiten = papier 2, binnenkant = papier 3
        if (binnenkant(v)) return papier(2);
        return isDeksel(v.id) || v.id === "kast.buiten" ? papier(0) : papier(1);
      case "linnenBinnen":
        if (v.id === "kast.buiten" || v.id === "scharnier") return linnen();
        return binnenkant(v) ? papier(1) : papier(0);
    }
  };
  // vaste volgorde: eerst de papiersoorten in de volgorde 1, 2, 3 aanmaken
  if (sjabloon === "dekselBakBinnen") [0, 1, 2].forEach(papier);
  if (sjabloon === "buitenBinnen" || sjabloon === "linnenBinnen") [0, 1].forEach(papier);
  const bekleding: Bekledingslaag[] = vlakken.map((v) => {
    const oud = laagVoor(ontwerp, v.id);
    return { ...(oud ?? { methode: "automatisch" as const }), papier: keuze(v), vlakken: v.id };
  });
  return { ...ontwerp, papiersoorten, bekleding };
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
