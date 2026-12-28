// H20, HL3 (plan 0.5, Y12): snijoverzicht grijsbord. Elk uniek formaat één keer; delen met dezelfde maat en dikte
// (ook uit verschillende bouwstenen) zijn één regel (Q2). Polygonen houden hun vorm. Geen DOM.
import type { Gat, Punt2 } from "./bouwstenen/karton";
import { kartonLooprichting } from "./plaatnamen";
import type { Stuklijst } from "./stuklijst";

export interface Snijregel {
  /** Codes van de delen met dit formaat, in de volgorde van de stuklijst (bijv. LV, LF). */
  codes: string[];
  /** HS9, V108 (bouwplan 0.8.7): de eigen naamsleutel per code (Plaat.naam), als een deel die heeft. */
  namen?: Record<string, string>;
  /** Lengte ≥ breedte (de maat staat zo in de tabel). */
  lengte: number;
  breedte: number;
  dikte: number;
  /** Totaal aantal (alle codes samen). */
  aantal: number;
  /** H19.1: polygoon (in de assen van de plaat). */
  vorm?: Punt2[];
  /** H30, OP4 (vanaf 0.8.6): de gaten van de plaat (in de assen van de regel: x langs de lengte). */
  gaten?: Gat[];
  /** V994 (H18.4, M6): de halve inkeping van een kruisschot, zoals zij van boven ligt (in de assen van de plaat zoals getekend). */
  sleuven?: Gat[];
  /**
   * O-096-94 (0.9.7, stap C1; V720): de plaat zoals zij in de stuklijst staat, als haar eerste maat de kleinste is (B 104 × 134): het
   * snijoverzicht noemt en tekent haar zo, in dezelfde volgorde als het voorblad en "Nodig". Van het eerste deel van de regel.
   */
  staand?: { vorm?: Punt2[]; gaten?: Gat[] };
  /** Looprichting van het karton; null = geen voorkeur (de stuklijst kent er geen). */
  looprichting: "lengte" | "breedte" | null;
}

const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;
const sleutelVorm = (v?: Punt2[]) => (v ? v.map(([x, y]) => `${x},${y}`).join(";") : "");

/**
 * `looprichting` (H27.23, LP1, LP2; V309: alleen de kaarten van `herzien`): de looprichting per kartondeel
 * (`karton:<code>`); x loopt langs de lengte van de plaat (de x van haar uitslag). In de regel: "lengte" of "breedte"
 * van de regel (lengte ≥ breedte). Een deel met een looprichting is een eigen regel.
 */
export function snijoverzicht(stuklijst: Stuklijst, looprichting?: Record<string, "x" | "y" | "vrij">): Snijregel[] {
  const regels = new Map<string, Snijregel>();
  for (const d of [...stuklijst.karton, ...stuklijst.vrij]) {
    if (d.aantal <= 0 || d.doorgestreept) continue;
    const lengte = Math.max(d.lengte, d.breedte);
    const breedte = Math.min(d.lengte, d.breedte);
    // HL3, Q2: zelfde maat en dikte = één regel; een polygoon alleen met dezelfde vorm
    // H30, OP4: een plaat met een gat is een eigen regel (de omvattende rechthoek is dezelfde, het snijden niet)
    const gedraaid = d.lengte < d.breedte;
    // OP4: een rechthoekig gat wisselt x en y (de plaat gekanteld en omgedraaid; voor een rechthoek hetzelfde, G22).
    // H27.27, VV5: een vrij gat met een omtrek draait echt 90° (tegen de klok in), zoals de aftekentekening (gatenOpVel):
    // (u, v) → (lengte − v, u), zodat een vorm die niet symmetrisch is niet gespiegeld staat
    const gaten = d.gaten?.map((g) =>
      !gedraaid
        ? { ...g }
        : g.omtrek?.length
          ? { x: r6(lengte - g.y - g.b), y: g.x, l: g.b, b: g.l, ...(g.vorm ? { vorm: g.vorm } : {}), omtrek: g.omtrek.map(([u, v]) => [r6(lengte - v), u] as [number, number]) }
          : { x: g.y, y: g.x, l: g.b, b: g.l, ...(g.vorm ? { vorm: g.vorm } : {}), ...(g.omtrek ? { omtrek: g.omtrek } : {}) },
    );
    // V994: de inkeping van het eerste exemplaar; het andere is dezelfde plaat, ondersteboven. Een eigen regel, zoals een gat (OP4)
    const sleuven = Object.values(d.sleuven ?? {})[0];
    const lr = kartonLooprichting(looprichting, d.code);
    const loop: Snijregel["looprichting"] = lr === "x" || lr === "y" ? ((lr === "x") !== gedraaid ? "lengte" : "breedte") : null;
    const sleutel = `${lengte}×${breedte}×${d.dikte}|${sleutelVorm(d.vorm)}${gaten?.length ? `|${gaten.map((g) => `${g.x},${g.y},${g.l},${g.b}${g.vorm ? `,${JSON.stringify(g.vorm)}` : ""}`).join(";")}` : ""}${sleuven ? "|sleuf" : ""}${loop ? `|${loop}` : ""}`;
    const r = regels.get(sleutel);
    if (r) {
      if (!r.codes.includes(d.label)) r.codes.push(d.label);
      if (d.naam) r.namen = { ...r.namen, [d.label]: d.naam };
      r.aantal += d.aantal;
    } else {
      regels.set(sleutel, { codes: [d.label], ...(d.naam ? { namen: { [d.label]: d.naam } } : {}), lengte, breedte, dikte: d.dikte, aantal: d.aantal, ...(d.vorm ? { vorm: d.vorm } : {}), ...(gaten?.length ? { gaten } : {}), ...(sleuven ? { sleuven } : {}), looprichting: loop, ...(gedraaid ? { staand: { ...(d.vorm ? { vorm: d.vorm } : {}), ...(d.gaten?.length ? { gaten: d.gaten } : {}) } } : {}) });
    }
  }
  // grootste eerst (zo legt de tekening ze ook neer)
  return [...regels.values()].sort((a, b) => b.lengte * b.breedte - a.lengte * a.breedte || b.lengte - a.lengte);
}
