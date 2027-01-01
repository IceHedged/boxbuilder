// H27, 27.35 KL1, HB3, BC37 (0.9.12): het lijmbeeld van een vaste romp op de rand van haar ouder: waar de lijm begint en hoe lang
// zij is. De gedeelde beelden tonen de lijm op de rand; dit bestand zet de maten erbij. Geen DOM. Alle maten in mm.
import type { VormHandleiding } from "../../kern/contract/vorm";
import type { Beeld } from "../../kern/instructie/handeling";
import { g, naamOpTekening, opsomming, zin, type ReceptContext } from "../../kern/instructie/recept";
import { omhulling, type Vec3 } from "../../kern/ruimte";
import { SAMEN } from "./boorstap";
import { kapBekleed } from "./handleiding-kap";
import { isOpbouwPlan } from "./splitpennen";

/** KL1: de lijm komt alleen op de voorwand en de achterwand, `a` van de buitenkant van de korte wand, over de lengte van de bak. */
function lijmMaten(c: Pick<ReceptContext, "alle">, b: Beeld): Beeld {
  const punten = b.lijm.flatMap((l) => l.punten ?? []);
  const wanden = new Set(b.lijm.map((l) => l.blok));
  const ouder = b.delen.filter((d) => d.blok.materiaal === "karton" && d.blok.max[1] <= Math.max(...punten.map((p) => p[1])) + 1);
  // (KL5: staat de doos op de romp eronder, dan ligt de lijm ook op de korte wanden, over de hele rand: geen maten)
  const dwars = b.lijm.some((l) => { const d = [0, 2].map((i) => Math.max(...(l.punten ?? []).map((p) => p[i]!)) - Math.min(...(l.punten ?? []).map((p) => p[i]!))); return d[1]! > d[0]!; });
  if (wanden.size < 2 || dwars || !ouder.length) return b;
  const codes = [...new Set([...wanden].map((id) => naamOpTekening(c.alle, id)))].sort();
  const h = omhulling(ouder.map((d) => d.blok));
  const [x0, x1] = [Math.min(...punten.map((p) => p[0])), Math.max(...punten.map((p) => p[0]))];
  const y = Math.max(...punten.map((p) => p[1]));
  const z = h.max[2];
  const maat = (van: number, naar: number, naam: string, hoofd: boolean) => ({ van: [van, y, z] as Vec3, naar: [naar, y, z] as Vec3, waarde: Math.round((naar - van) * 10) / 10, naam, toon: true, ...(hoofd ? { hoofd: true } : {}), opzij: [0, 0, 1] as Vec3 });
  const { loepPunten: _p, loepAantal: _a, inBak: _b, vanBinnen: _v, ...rest } = b;
  void _p; void _a; void _b; void _v;
  return { ...rest, omtrekLijm: true, zonderLoep: true, zin: zin("beeld.lijmOpRand", { codes: opsomming(codes), l: g(x1 - x0) }), noemt: codes, maten: [...b.maten, maat(h.min[0], x0, "a", true), maat(x0, x1, "l", false)] };
}

/** De aansluiting `bekleed`: de kap (handleiding-kap.ts), en de maten van de lijm op de rand (KL1). */
export const randEnKap: NonNullable<VormHandleiding["bekleed"]> = (c, beelden) => {
  const uit = kapBekleed(c, beelden);
  if (!c.stap.samenvoeging?.startsWith(`${SAMEN.vast}.`) || !isOpbouwPlan(c.r)) return uit;
  return uit.map((b) => (b.zin.sleutel === "beeld.lijmOp" && b.lijm.length ? lijmMaten(c, b) : b));
};
