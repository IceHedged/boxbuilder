// H27, 27.35 MO3, KL1, HB5, FA33 (0.9.12): wat bij een romp met een handvatschot onder "Let op" staat: hoe het papier om het schot
// gaat, waar het gewicht staat, en hoe de bouwer een volle doos optilt. Dit bestand hoort bij de lichte laag: geen import van
// de regels. Zuivere functies, geen DOM.
import type { HStap, Tekst } from "../../kern/handleiding";
import { HANDVAT_CODE } from "../../kern/modulair/module/handvat";
import type { TemplateResultaat } from "../../kern/templates/type";
import { heeftHoeklinnen } from "./hoekstap";

type Doos = Pick<TemplateResultaat, "modulair" | "blokken">;

/** De code van het handvatschot in de romp met dit voorvoegsel van haar blokken (HVZM); undefined: geen. */
export const handvatIn = (r: Pick<Doos, "blokken">, voor: string): string | undefined => r.blokken.find((b) => b.id.startsWith(`${voor}${HANDVAT_CODE}`) && b.groep === "schot")?.code;

/** KL1, MO3: een vaste romp met een handvatschot. `kaal` (FA36): alleen als er geen stroken linnen onder zitten: wie de doos daaraan optilt, hangt haar aan de lijm op de rand. */
export const vastMetHandvat = (r: Doos, onderdeel?: string, kaal = false): boolean =>
  (r.modulair?.zwenk?.anderen ?? []).some((a) => a.koppeling === "vast" && handvatIn(r, a.voor) !== undefined && !(kaal && heeftHoeklinnen(r, a.romp)) && (onderdeel === undefined || a.romp === onderdeel || (r.modulair?.rompDelen ?? []).some((d) => d.id === onderdeel && d.romp === a.romp)));

const GEWICHT: Tekst = { sleutel: "nodig.handvatGewicht" };
const TILLEN: Tekst = { sleutel: "nodig.handvatTillen" };

/** KL1, HB5: bij het lijmen op de rand: het gewicht naast het handvat, en het tillen; bij "Klaar" alleen het tillen. FA36: met stroken linnen eronder geldt het tillen niet. */
export function handvatNotities(r: Doos, s: Pick<HStap, "samenvoeging" | "soort">): Tekst[] {
  if (s.soort === "klaar") return vastMetHandvat(r, undefined, true) ? [TILLEN] : [];
  const op = /^vastOpRand\.(.+)$/.exec(s.samenvoeging ?? "")?.[1];
  return op !== undefined && vastMetHandvat(r, op) ? [GEWICHT, ...(vastMetHandvat(r, op, true) ? [TILLEN] : [])] : [];
}

/** FA33, HB5: bij de losse romp: hoe het vel om het schot gaat (bekleden), en waar het gewicht staat (plaatsen). */
export function handvatRompNotities(r: Doos, voor: string, s: Pick<HStap, "soort" | "samenvoeging" | "vlak">): Tekst[] {
  const code = handvatIn(r, voor);
  if (code === undefined) return [];
  if (s.soort === "bekleed" && /^schotten(\.bak)?$/.test(s.vlak ?? "")) return [{ sleutel: "nodig.handvatVel", waarden: { code } }];
  return s.samenvoeging === "schottenPlaatsen.bak" ? [GEWICHT] : [];
}
