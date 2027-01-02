import { doosVoorBoek } from "@src/koppeling/boekdoos";
import { nieuwOntwerpVan, berekenTemplate } from "@bb/kern/templates";
import { schrijfOntwerp, leesOntwerp } from "@bb/kern/bestand";
import { alleVlakken, laagVoor, vulBekleding, wijsToe, zetDraai } from "@bb/kern/bekleding/toewijzing";
import { isScharnierVlak } from "@bb/kern/bekleding/palet";
import { voegBibliotheekPapierToe } from "@bb/kern/papierbibliotheek";
import { papierAssen, uvVanPunt, vlakMidden } from "@bb/kern/bekleding/papieruv";
import { vlakIndexen, vlakkenVan } from "@bb/kern/zicht";
import { standMatrices } from "@bb/kern/stand";
import { matPunt, EENHEID } from "@bb/kern/ruimte";
import { sluitingBlokken } from "@bb/kern/sluiting3d";
import { vertaal, getal } from "@src/i18n";
import { Kaart } from "@bb/ui/kaartrenderer";
import { kaartModel } from "@bb/ui/kaartmodel";
import * as thema from "@src/gedeeld/thema";
import { zipSync, strToU8 } from "fflate";

export const SOORTEN = ["clamshell", "chitsuA", "chitsuB", "chitsuC"] as const;
const gebruiker = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
/** de rol van een vlak zonder eigen keuze: dezelfde verdeling als Boxbuilder (H16.2) */
const rolVan = (o: any, id: string) => o.papiersoorten?.find((p: any) => p.id === laagVoor(o, id)?.papier)?.palet ?? null;

/**
 * Een Boxbuilder-ontwerp voor het boek. De maten zijn die van het boek van buiten (kaft en binding mee); de template telt
 * zelf de speling erbij (H11.6, H11.7). `lagen` = de keuze per vlak: { id, draai } of null (gum); `vast` = het papier per
 * rol als een vlak geen eigen keuze heeft; `regels` = het papier in de lade bij een id.
 */
export function maak(v: any) {
  const A = v.soort === "clamshell", b = { patroon: v.boek.patroon, titel: v.boek.titel, maat: v.boek.maat, breedte: v.boek.breedte, dikte: v.boek.dikte };
  let o: any = doosVoorBoek(b, A ? "clamshell" : "chitsu", v.taal);
  if (!A) o = { ...nieuwOntwerpVan("chitsu", v.taal, v.soort.slice(-1), o.naam), bron: o.bron };
  const m = v.buiten;
  o = { ...o, instellingen: { ...o.instellingen, t: v.t }, parameters: { ...o.parameters, ...(A ? { L: gebruiker(m.hoogte) } : { H: gebruiker(m.hoogte) }), W: gebruiker(m.breedte), T: gebruiker(m.dikte), ...(!A && v.dunne ? { dunneLinnen: gebruiker(1) } : {}) } };
  o = vulBekleding(o);
  const standaard = o; let r = berekenTemplate(o);
  const namen: any[] = [], lade: Record<string, string> = {};
  for (let ronde = 0; ronde < 2; ronde++) for (const w of alleVlakken(o, r)) {     // een keuze kan een nieuw vlak geven (N34: linnen stroken)
    if (namen.includes(w.id)) continue; namen.push(w.id);
    const rol = rolVan(standaard, w.id) ?? (isScharnierVlak(w.id) ? "linnen" : null), keus = w.id in v.lagen ? v.lagen[w.id] : rol ? v.vast[rol === "sier1" ? "sier" : rol] : null;
    if (!keus) { if (!isScharnierVlak(w.id)) o = wijsToe(o, [w.id], null); continue; }
    const regel = v.regels(keus.id); if (!regel) continue;
    lade[w.id] = keus.id; const u = voegBibliotheekPapierToe(o, regel); o = wijsToe(u.ontwerp, [w.id], u.id); if (keus.draai) o = zetDraai(o, w.id, keus.draai); r = berekenTemplate(o);
  }
  r = berekenTemplate(o);
  const vlakken = alleVlakken(o, r).filter((w) => w.zichtbaar !== "nooit"), blokken = [...r.blokken, ...sluitingBlokken(r)], perId = new Map(r.blokken.map((x) => [x.id, x]));
  const zijden: any = {}, lijst = vlakken.map((w) => {
    const ix = vlakIndexen(w, r.blokken), zv = [...ix].flatMap(([id, set]) => vlakkenVan(perId.get(id)!).filter((f) => set.has(f.index)));
    for (const [id, set] of ix) for (const i of set) (zijden[id] ??= {})[i] = w.id;
    const laag = laagVoor(o, w.id), soort = o.papiersoorten.find((p: any) => p.id === laag?.papier);
    return { id: w.id, naam: vertaal(v.taal, `vlak.${w.id}` as any), linnen: isScharnierVlak(w.id), midden: vlakMidden(zv), leeg: zv.length === 0, draai: laag?.draai ?? 0, papier: soort ? (lade[w.id] ?? null) : null, kleur: soort?.kleur ?? null, eigen: w.id in v.lagen };
  });
  return { ontwerp: o, r, blokken, zijden, vlakken: lijst, karton: r.karton.map((k: any) => ({ code: k.code, lengte: k.lengte, breedte: k.breedte, aantal: k.aantal })), buiten: r.buitenmaat, meldingen: r.meldingen };
}
export { thema, Kaart, kaartModel, schrijfOntwerp, leesOntwerp, standMatrices, matPunt, EENHEID, papierAssen, uvVanPunt, vlakkenVan, berekenTemplate, zipSync, strToU8, getal };
