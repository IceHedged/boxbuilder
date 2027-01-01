// H27, 27.35 BO15, BO17, BO18 (0.9.12, aanvulling 1): de beelden van de werkwijze boren. (1) De stap "boren": per soort
// deel één beeld: het deel plat op de tafel met zijn kruisjes (BO9), een boor boven een kruisje, met zijn naam. Geen
// beeld toont nog "aftekenen". (2) Het prikken bij het bevestigen: de gaten van de wand van binnen naar buiten door het
// buitenpapier, dan de twee gaten van elke arm; met de bestaande priem (de priem van het prikken van 27.31).
// Eén handeling per beeld (H25). Geen DOM. Alle maten in mm.
import type { Beeld } from "../../kern/instructie/handeling";
import { Beelden, delenVan, zijvlakMet, zin, type ReceptContext } from "../../kern/instructie/recept";
import { blokTussen, omhulling, type Blok3D, type Vec3 } from "../../kern/ruimte";
import { boorgaten } from "./boorgaten";
import { boorDelen } from "./boorstap";
import { maatLijst } from "./splitpennen";
import { met, priemen, schijf, VOOR } from "./handleiding-gereedschap";
import { GROEP_ARM, zwenkMaten } from "./regels";

/** BO9: het kruisje op een boorgat: twee lijnen van 5 mm (de halve lengte). */
export const KRUISJE = 2.5;
/** BO18: de boor in het beeld: een staaf zo dik als het gat, 30 lang (zoals de priem). */
export const BOOR = { lang: 30, groep: "gereedschap", rol: "boor" } as const;

/** BO9: het kruisje van 5 mm op een punt van een liggend vlak, evenwijdig aan de randen van het deel. */
function kruisje(b: Beeld, p: Vec3): void {
  for (const i of [0, 2] as const) b.richtlijnen.push({ van: met(p, i, p[i] - KRUISJE), naar: met(p, i, p[i] + KRUISJE) });
}

/** BO18: de boor boven een kruisje, met zijn naam (een getekend gereedschap, zoals de priem). */
function boor(b: Beeld, q: Vec3, d: number): void {
  const staaf: Blok3D = { ...blokTussen("boor.0", "", BOOR.groep, [q[0] - d / 2, q[1] + VOOR, q[2] - d / 2], [q[0] + d / 2, q[1] + VOOR + BOOR.lang, q[2] + d / 2]), materiaal: "karton" };
  b.delen.push(...delenVan([staaf], () => "rest"));
  b.namen = [...(b.namen ?? []), { blokken: [staaf.id], rol: BOOR.rol }];
  b.pijlen.push({ soort: "recht", van: [q[0], q[1] + VOOR, q[2]], naar: q, vast: "eind" });
}

/**
 * BO15, BO18: de stap "boren": per code met een boorgat één beeld. Het deel ligt plat, de buitenkant boven, zijn
 * onderrand naar de lezer; een arm ligt er met al zijn lagen (hij wordt in één keer door alle lagen geboord). De plaatsen
 * komen uit `boorgaten` (BO8: dezelfde als de kruisjes op het grijsbord).
 */
export function boorBeelden(c: ReceptContext): Beeld[] {
  const uit = new Beelden(c, c.stap.id);
  const gaten = boorgaten(c.r) ?? {};
  const m = zwenkMaten(c.o);
  for (const [code, deel] of boorDelen(c.r)) {
    const eerste = c.alle.find((b) => b.id === deel.blokken[0]);
    const plaat = c.r.karton.find((k) => k.code === code);
    const alle = gaten[code] ?? [];
    if (!eerste || !plaat || !alle.length) continue;
    const arm = eerste.groep === GROEP_ARM;
    // (een arm: zijn lagen zijn al gelijmd, BO14)
    const lagen = arm ? Math.max(1, deel.blokken.filter((id) => id.replace(/\.\d+$/, "") === eerste.id.replace(/\.\d+$/, "")).length) : 1;
    const dik = lagen * m.t;
    const blok: Blok3D = { ...blokTussen(eerste.id, code, eerste.groep, [0, 0, 0], [plaat.lengte, dik, plaat.breedte]), materiaal: "karton" };
    // AK7: hebben de gaten van één deel een andere doorsnee, dan per doorsnee één beeld met alleen die kruisjes
    const maten = [...new Set(alle.map((q) => q.d))].sort((a, b) => a - b);
    for (const d of maten) {
      const punten = alle.filter((q) => q.d === d);
      const op = punten.map((q): Vec3 => [q.x, dik, plaat.breedte - q.y]);
      const stuks = deel.blokken.length / lagen;
      const b = uit.voeg({
        soort: "plaatsen",
        zin: arm && alle.length > 2 ? zin("beeld.boorStrip", { code, d: maatLijst([d]), n: String(punten.length) }) : arm ? zin("beeld.boorArm", { code, d: maatLijst([d]) }) : zin(maten.length > 1 ? "beeld.boorGatenMaat" : "beeld.boorGaten", { code, d: maatLijst([d]), n: String(punten.length) }),
        noemt: [code],
        delen: [...delenVan([blok], () => "actie"), ...delenVan(op.map((q, i) => schijf(`gat.${i}`, q, 1, 1, d)), () => "rest")],
        symbolen: stuks > 1 ? [{ soort: "herhaal", tekst: `× ${stuks}` }] : [],
      });
      const index = zijvlakMet(blok, [0, 1, 0]);
      if (index !== undefined) b.doel = [{ blok: blok.id, index }];
      for (const q of op) kruisje(b, q);
      boor(b, op[0]!, d);
    }
  }
  return uit.lijst;
}

/**
 * BO17, BO18: het prikken bij het bevestigen. Eerst de gaten van de wand, van binnen naar buiten door het buitenpapier:
 * de lezer kijkt over de voorste wand op de binnenkant van de wand erachter (`wand`, `punten`: de draaipunten in die
 * wand). Dan, als de armen in deze stap komen, de twee gaten van elke arm: de armen liggen plat (`armen`: per arm haar
 * lagen), de priem boven de eerste. `buiten` (FA25): de wand is binnen al bekleed: prikken van buiten naar binnen, door het binnenpapier.
 */
export function prikBeelden(c: ReceptContext, uit: Beelden, toneel: Blok3D[], wand: Blok3D[], punten: Vec3[], namen: string, armen?: { plat: Blok3D[]; code: string; codes: string[]; aantal: number; /** AT6: een strip van een trap: de plaats van elk gat vanaf haar eind (ontbreekt: een halve breedte van elk eind). */ langs?: number[] }, buiten = false): void {
  const d = c.r.modulair!.zwenk!.splitpen.gat;
  if (wand.length && punten.length) {
    // (de binnenkant van de achterste wand: haar vlak naar +z; `buiten`: de buitenkant van de voorste wand, ook naar +z)
    const z = Math.max(...wand.map((w) => w.max[2]));
    const op = punten.map((q) => met(q, 2, z));
    const b = uit.voeg({
      soort: "plaatsen",
      zin: zin(buiten ? "beeld.prikWandBuiten" : "beeld.prikWand", { wand: namen }),
      noemt: [],
      // (BC10: de armen die nog komen, liggen plat naast de doos)
      delen: [...delenVan(toneel, (x) => (wand.includes(x) ? "actie" : "rest")), ...delenVan(armen?.plat ?? [], () => "rest"), ...delenVan(op.map((q, i) => schijf(`gat.${i}`, q, 2, 1, d)), () => "rest")],
      symbolen: [{ soort: "herhaal", tekst: "× 2" }],
    });
    if (!buiten) Object.assign(b, { vanBinnen: true, inBak: true });
    b.kijkOp = [0, 0, 1];
    b.doel = wand.flatMap((w) => { const index = zijvlakMet(w, [0, 0, 1]); return index === undefined ? [] : [{ blok: w.id, index }]; });
    for (const q of op) b.pijlen.push({ soort: "recht", van: [q[0], q[1], q[2] + VOOR], naar: q, vast: "eind" });
    priemen(b, op, [0, 0, 1]);
  }
  if (!armen?.plat.length) return;
  // de eerste arm: haar lagen liggen op elkaar; de gaten een halve breedte van elk eind van de lange kant
  const stam = armen.plat[0]!.id.replace(/\.\d+$/, "");
  const h = omhulling(armen.plat.filter((x) => x.id.replace(/\.\d+$/, "") === stam));
  const lang: 0 | 2 = h.max[0] - h.min[0] >= h.max[2] - h.min[2] ? 0 : 2;
  const kort: 0 | 2 = lang === 0 ? 2 : 0;
  const half = (h.max[kort] - h.min[kort]) / 2;
  const midden = (h.min[kort] + h.max[kort]) / 2;
  const gat = (langs: number): Vec3 => met(met([0, h.max[1], 0], lang, langs), kort, midden);
  const gaten = armen.langs ? armen.langs.map((x) => gat(h.min[lang] + x)) : [gat(h.min[lang] + half), gat(h.max[lang] - half)];
  const b = uit.voeg({
    soort: "plaatsen",
    zin: armen.langs ? zin("beeld.prikStrip", { code: armen.code, n: String(gaten.length) }) : zin("beeld.prikArm", { code: armen.code }),
    noemt: armen.codes,
    delen: [...delenVan(toneel, () => "rest"), ...delenVan(armen.plat, () => "actie"), ...delenVan(gaten.map((q, i) => schijf(`gat.${i}`, q, 1, 1, d)), () => "rest")],
    symbolen: armen.aantal > 1 ? [{ soort: "herhaal", tekst: `× ${armen.aantal}` }] : [],
  });
  for (const q of gaten) b.pijlen.push({ soort: "recht", van: [q[0], q[1] + VOOR, q[2]], naar: q, vast: "eind" });
  priemen(b, gaten, [0, 1, 0]);
}
