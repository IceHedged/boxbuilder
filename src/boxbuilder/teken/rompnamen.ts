// H27.31, RP5 (V585, V592; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap E; O-096-24): de namen van een doos met meer
// rompen in de handleiding, de stuklijst en de uitslag. Elke regel noemt de romp: "Klep · Bak 5", "Bodem · Romp rechts",
// "Bak 1 · Bak buiten" (nooit een id met een tilde, nooit een code als naam). Eén bron voor de PDF en de Studio.
//
// GEBRUIK: `rompnamen(t, o, r)` geeft de naamgever van dit ontwerp, of undefined bij een doos met één romp (dan blijft
// elke naam zoals zij was, G22). `deel(code, naam?)` = een kartondeel; `vlak(id, naam)` = een bekledingsvlak of een vel;
// `rompen(lijst)` = de naam van één of meer rompen. `t` vertaalt een sleutel (onbekend = de sleutel zelf). Geen DOM.
import { vormVanOntwerp } from "../kern/contract/vormen";
import { rompNaam } from "../kern/modulair/romp-bediening";
import { ROMP_LETTERS } from "../kern/rompletters";
import { eersteRomp, laagVan, meerRompen, rompNamen } from "../kern/modulair/rompen";
import type { Ontwerp } from "../kern/ontwerp";
import type { TemplateResultaat } from "../kern/templates";

type Vertaler = (sleutel: string, waarden?: Record<string, string>) => string;

export interface Rompnamen {
  /** De naam van een kartondeel met zijn romp ("Klep · Bak 5"); undefined = geen naam bekend. */
  deel(code: string, naam?: string, opties?: { zonderRomp?: boolean }): string | undefined;
  /** De naam van een bekledingsvlak met zijn romp ervoor; `naam` noemt het vlak zonder de romp. */
  vlak(id: string, naam: (id: string) => string): string;
  rompen(lijst: readonly string[]): string;
  /** V592, 27.35 (0.9.12): het controleblok meet de echte breedte van de codes (de aansluiting `codesMeten`). */
  codesMeten?: true;
}

/** RP5 (V552, V554, V565): de letters die de kern achter de code van een deel in een romp zet (ZR, Z, T3, R). */
const LETTERS = new RegExp(`^(.+?)(${ROMP_LETTERS})$`);
/** LO1, ZN2: de delen en vlakken van het geheel zelf: het middendeel, de scharnieren en de armen horen bij geen romp. */
const GEHEEL = /^(midden|scharnier|binnenscharnier|arm|ZA)/;

/** RP5: de rompen waar de kartondelen met deze code in zitten, in de volgorde van de rompen (leeg = een deel van het geheel). */
export function rompenVanCode(o: Ontwerp, r: Pick<TemplateResultaat, "blokken">, code: string): string[] {
  const lagen = !!vormVanOntwerp(o).deelNamenVan;
  const van = new Set<string>();
  for (const b of r.blokken) {
    if (b.code !== code || b.materiaal !== "karton") continue;
    const i = b.id.indexOf("~");
    if (i > 0 && !GEHEEL.test(b.id.slice(i + 1))) van.add(b.id.slice(0, i));
    // de eerste romp van de ladetoren en de doos van de zwenkniveaus hebben geen voorvoegsel; bij de toren zijn die
    // delen van de toren zelf of van de gewone bakken (H17: "Bodem bak")
    else if (i < 0 && !lagen && !GEHEEL.test(b.id) && !/^N(A|B|C|T|L)/.test(code)) van.add(vormVanOntwerp(o).rompVanBlok?.(o, code) ?? eersteRomp(o));
  }
  return rompNamen(o).filter((x) => van.has(x));
}

export function rompnamen(t: Vertaler, o: Ontwerp, r: Pick<TemplateResultaat, "blokken">): Rompnamen | undefined {
  if (o.template !== "modulair" || !meerRompen(o)) return undefined;
  const lagen = !!vormVanOntwerp(o).deelNamenVan;
  const weet = (sleutel: string): string | undefined => {
    const x = t(sleutel);
    return x === sleutel ? undefined : x;
  };
  const rompen = (lijst: readonly string[]): string => {
    const nummers = lijst.flatMap((x) => laagVan(x) ?? []);
    // RP5, TO1: de naam die de stappen van de Bakkentoren gebruiken ("Bak 1"); gelijke bakken samen: "Bakken 2, 3"
    if (nummers.length > 1) return t("onderdeel.bakkenNr", { n: nummers.join(", ") });
    if (nummers.length === 1) return t(`onderdeel.bakNr.${nummers[0]}`);
    // V552, V554: twee gelijke rompen of zwenkbakken zijn één soort (× 2)
    if (lijst.length > 1) return t(vormVanOntwerp(o).groepNaam?.(o, lijst) ?? vormVanOntwerp(o).gelijkeRompen ?? "onderdeel.ladetorenRomp");
    const n = rompNaam(o, lijst[0]!);
    return t(n.sleutel, { n: String(n.nummer ?? "") });
  };
  const zoek = (code: string, eigen: boolean): string | undefined =>
    // TO1, TO3: de delen van de toren zelf en de gewone bakken heten zoals in de Bakkentoren (H17: "Bodem bak")
    (eigen && lagen ? weet(`deel.bakkentoren.${code}`) : undefined) ?? weet(`deel.modulair.${code}`) ?? weet(`deel.${code}`) ?? weet(`deel.bakkentoren.${code}`);
  return {
    rompen,
    ...(vormVanOntwerp(o).codesMeten?.(o) ? { codesMeten: true as const } : {}),
    deel(code, naam, opties = {}) {
      const van = rompenVanCode(o, r, code);
      const kaal = van.length ? LETTERS.exec(code)?.[1] : undefined;
      const basis = (naam ? weet(naam) : undefined) ?? (kaal !== undefined ? zoek(kaal, false) : undefined) ?? zoek(code, !van.length);
      if (basis === undefined || !van.length || opties.zonderRomp) return basis;
      return `${basis} · ${rompen(van)}`;
    },
    vlak(id, naam) {
      const i = id.indexOf("~");
      // (MD22: de laag van een inzet op een vel vouwkarton: "inzet.laag2~inzet": de romp staat achter "inzet.")
      const van = id.startsWith("inzet.") ? "inzet." : "";
      if (i > 0) return `${rompen([id.slice(van.length, i)])} · ${naam(van + id.slice(i + 1))}`;
      return lagen || GEHEEL.test(id) || /^vrij/.test(id) ? naam(id) : `${rompen([eersteRomp(o)])} · ${naam(id)}`;
    },
  };
}

/**
 * V576 (2), RP5, V580 (0.9.7, stap D: hierheen uit Studio.svelte, O-096-30): een deel met zijn romp ervoor. Een naam die de
 * romp al noemt ("Klep · Bak 3 (KL1T3)", "Wand met gat · Zwenkbak (WG1Z)") krijgt haar niet twee keer: de romp staat
 * vooraan, één keer ("Bak 3 · Klep (KL1T3)", "Zwenkbak links · Wand met gat (WG1Z)").
 */
export function deelMetRomp(romp: string, deel: string): string {
  const m = /^(.*) · ([^·(]+) (\([^()]*\))$/.exec(deel);
  return m && romp.startsWith(m[2]!) ? `${romp} · ${m[1]} ${m[3]}` : `${romp} · ${deel}`;
}
