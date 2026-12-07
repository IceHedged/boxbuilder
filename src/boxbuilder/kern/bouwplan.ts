// H20.4 (OD4) en bouwplan 0.8.5, stap B (AR2): het bouwplan van een template als data. Elke template geeft zelf zijn
// onderdelen en samenvoegingen terug (`TemplateInfo.bouwplan`), in de volgorde van BV1; kern/onderdelen.ts leest ze.
// Hier staan de typen en de hulpfuncties die templates delen (B2). Geen DOM.
import type { Bekledingsvlak } from "./bekleding/vlakken";
import type { OnderdeelSoort, Samenvoeging } from "./onderdelen";
import type { Blok3D } from "./ruimte";
import type { TemplateResultaat } from "./templates/type";

/** OD1: welk blok hoort bij welk onderdeel. */
export interface OnderdeelDef {
  id: string;
  soort: OnderdeelSoort;
  /** Het blok hoort bij dit onderdeel. */
  bij: (b: Blok3D) => boolean;
  /** Exemplaren (HL8): sleutel per blok; zonder: één exemplaar. */
  exemplaar?: (b: Blok3D) => string;
  /** i18n-sleutel van de naam (standaard onderdeel.<id>). */
  naam?: string;
  /** i18n-sleutel van de naam in een zin (standaard lid.<soort>). */
  lid?: string;
}

/** Een samenvoeging zonder haar scharnieren (die volgen uit de linnen scharnieren van het resultaat). */
export type SamenDef = Omit<Samenvoeging, "scharnieren">;

/** OD4: de onderdelen en samenvoegingen van een ontwerp, in de volgorde van BV1. */
export interface Bouwplan {
  delen: OnderdeelDef[];
  samen: SamenDef[];
}

/** AR2: een template maakt zijn bouwplan uit zijn eigen resultaat (en de vlakken van de handleiding). */
export type BouwplanFunctie = (r: TemplateResultaat, bekleding: Bekledingsvlak[]) => Bouwplan;

export const groep = (...g: string[]) => (b: Blok3D) => g.includes(b.groep);
export const ids = (...x: string[]) => (b: Blok3D) => x.includes(b.id);

/** B2: wat templates delen: de lade, de legplanken en hun samenvoegingen. */
export function gedeeld(r: TemplateResultaat) {
  const heeft = (g: string) => r.blokken.some((b) => b.groep === g);
  const ladeVan = new Map((r.lades ?? []).flatMap((l) => l.blokken.map((b) => [b, l.id] as const)));
  const lade: OnderdeelDef = { id: "lade", soort: "lade", bij: groep("lade"), exemplaar: (b) => ladeVan.get(b.id) ?? "1" };
  // N27, GV2, GV3 (plan 0.6.1): legplanken los bekleed, daarna met een mal in de beklede romp (van onder naar boven)
  const legplank: OnderdeelDef = { id: "legplank", soort: "legplank", bij: groep("legplank"), exemplaar: (b) => b.id };
  const malHoogten = [...new Set((r.hulpmiddelen ?? []).filter((h) => h.code === "mal").map((h) => h.breedte))];
  const legplankenPlaatsen: SamenDef[] = heeft("legplank")
    ? [
        {
          id: "legplankenPlaatsen",
          delen: ["romp", "legplank"],
          verbinding: "inzet" as const,
          eerst: true,
          uitleg: { sleutel: "samen.legplankenPlaatsen.uitleg", waarden: { h: malHoogten.map((h) => String(h).replace(".", ",")).join(" / ") } },
        },
      ]
    : [];
  const ladePassen = (basis: string): SamenDef[] => (heeft("lade") ? [{ id: "ladePassen", delen: [basis, "lade"], verbinding: "schuif" as const, meetNa: true }] : []);
  return { heeft, lade, legplank, legplankenPlaatsen, ladePassen };
}

/**
 * O3 en O4: een romp (met ladevak) in een kast; O3 heeft ook een dekselbak op K3 (`dekselbak`). Beide templates
 * deelden dit geval in de oude `switch`; de inhoud is gelijk gebleven (B2).
 */
export function rompInKast(r: TemplateResultaat, dekselbak: boolean): Bouwplan {
  const { lade, ladePassen } = gedeeld(r);
  return {
    delen: [
      { id: "romp", soort: "romp", bij: groep("romp") },
      ...(dekselbak ? [{ id: "dekselbak", soort: "dekselbak" as const, bij: ids("G", "H1", "H2") }] : []),
      { id: "kast", soort: "kast" as const, bij: ids("K0", "K1", "K2", "K3", "K4") },
      lade,
    ].filter((d): d is OnderdeelDef => r.blokken.some(d.bij)),
    samen: [
      { id: "rompOpK1", delen: ["kast", "romp"], verbinding: "lijm", plaat: "K1" },
      // H2 punt 5, G3, N51 (besluit V17): de dekselbak heeft geen bodem; het midden van zijn binnenkruis ligt op K3.
      // Hij komt dus op K3 vóór hij binnen bekleed wordt (uitzondering op GV4): fase 5 klaar, vóór fase 6
      ...(dekselbak ? [{ id: "dekselbakOpK3", delen: ["kast", "romp", "dekselbak"], verbinding: "lijm" as const, plaat: "K3", fase: { dekselbak: 5 }, voor: { dekselbak: 6 } }] : []),
      ...ladePassen("romp"),
    ],
  };
}
