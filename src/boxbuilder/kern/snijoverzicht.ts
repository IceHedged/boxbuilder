// H20, HL3 (plan 0.5, Y12): snijoverzicht grijsbord. Elk uniek formaat één keer; delen met dezelfde maat en dikte
// (ook uit verschillende bouwstenen) zijn één regel (Q2). Polygonen houden hun vorm. Geen DOM.
import type { Gat, Punt2 } from "./bouwstenen/karton";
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
  /** Looprichting van het karton; null = geen voorkeur (de stuklijst kent er geen). */
  looprichting: "lengte" | "breedte" | null;
}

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
    // H27.27, VV5: een vrij gat draait zijn omtrek mee (x en y verwisseld, zoals de rechthoek)
    const gaten = d.gaten?.map((g) => (gedraaid ? { x: g.y, y: g.x, l: g.b, b: g.l, ...(g.vorm ? { vorm: g.vorm } : {}), ...(g.omtrek ? { omtrek: g.omtrek.map(([x, y]) => [y, x] as [number, number]) } : {}) } : { ...g }));
    const lr = looprichting?.[`karton:${d.code}`];
    const loop: Snijregel["looprichting"] = lr === "x" || lr === "y" ? ((lr === "x") !== gedraaid ? "lengte" : "breedte") : null;
    const sleutel = `${lengte}×${breedte}×${d.dikte}|${sleutelVorm(d.vorm)}${gaten?.length ? `|${gaten.map((g) => `${g.x},${g.y},${g.l},${g.b}${g.vorm ? `,${JSON.stringify(g.vorm)}` : ""}`).join(";")}` : ""}${loop ? `|${loop}` : ""}`;
    const r = regels.get(sleutel);
    if (r) {
      if (!r.codes.includes(d.label)) r.codes.push(d.label);
      if (d.naam) r.namen = { ...r.namen, [d.label]: d.naam };
      r.aantal += d.aantal;
    } else {
      regels.set(sleutel, { codes: [d.label], ...(d.naam ? { namen: { [d.label]: d.naam } } : {}), lengte, breedte, dikte: d.dikte, aantal: d.aantal, ...(d.vorm ? { vorm: d.vorm } : {}), ...(gaten?.length ? { gaten } : {}), looprichting: loop });
    }
  }
  // grootste eerst (zo legt de tekening ze ook neer)
  return [...regels.values()].sort((a, b) => b.lengte * b.breedte - a.lengte * a.breedte || b.lengte - a.lengte);
}
