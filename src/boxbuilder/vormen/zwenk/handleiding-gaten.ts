// H27, 27.35 HB4, HB7, AK3, AT2–AT6 (0.9.12, fase E): de stap "gaten aftekenen en prikken" (zonder boren) waar de twee gaten van
// 27.31 niet genoeg zijn: de strip van een trap, de wand van een bakje, en elke wand met meer dan één paar gaten (een
// bak die zelf een bak draagt, of een ouder met een trap). Per paar één beeld per wand, met de maten vanaf de
// dichtstbijzijnde hoek, van buiten gezien. Eén handeling per beeld (H25). Geen DOM. Alle maten in mm.
import { context, stapBlokken } from "../../kern/handleiding";
import type { Beeld } from "../../kern/instructie/handeling";
import { plus } from "../../kern/instructie/geometrie";
import { Beelden, delenVan, g, naamOpTekening, opsomming, zijvlakMet, zin, type ReceptContext } from "../../kern/instructie/recept";
import { omhulling, type Blok3D, type Vec3 } from "../../kern/ruimte";
import { kruis, met, priemen, schijf, VOOR } from "./handleiding-gereedschap";
import { GROEP_ARM, zwenkMaten, type ZwenkPlan } from "./regels";
import { bakkenOp, deelVan, gatVan, isStripDeel, maatLijst } from "./splitpennen";

/** Een paar gaten in de voorwand en in de achterwand: de punten in het geheel (dicht), en vanaf welke rand hun hoogte telt. */
interface Paar {
  vanaf: "rand" | "onder";
  d: number;
  punten: Vec3[];
}

/** HB4, AK3, AT2: de paren gaten in de wanden van dit onderdeel: waar het zelf aan hangt, en wat het draagt. */
export function gatParen(r: ReceptContext["r"], onderdeel: string): Paar[] {
  const plan: ZwenkPlan = r.modulair!.zwenk!;
  const ouder = onderdeel === "bak" ? "" : onderdeel;
  const uit: Paar[] = [];
  const zelf = ouder ? plan.bakken.find((b) => deelVan(r, b.romp) === ouder) : undefined;
  if (zelf?.armen.length) uit.push({ vanaf: "onder", d: gatVan(plan, zelf), punten: zelf.armen.map((a) => a.inBak) });
  for (const t of plan.trappen ?? []) {
    const nr = zelf ? t.rompen.indexOf(zelf.romp) + 1 : 0;
    if (nr) uit.push({ vanaf: "onder", d: t.splitpen.gat, punten: t.strips.map((s) => s.punten[nr]!) });
    if (deelVan(r, t.ouder) === ouder) uit.push({ vanaf: "rand", d: t.splitpen.gat, punten: t.strips.map((s) => s.punten[0]!) });
  }
  // (van gelijke bakken draagt elke bak een eigen bak: de gaten van de eerste)
  const romp = zelf?.romp ?? (plan.anderen ?? []).find((a) => deelVan(r, a.romp) === ouder)?.romp;
  for (const b of bakkenOp(r, ouder)) if (b.armen.length && (!ouder || b.maten?.ouder === romp)) uit.push({ vanaf: "rand", d: gatVan(plan, b), punten: b.armen.map((a) => a.inDoos) });
  return uit;
}

/** HB4: tekent dit bestand de gaten van dit onderdeel? Anders de beelden van 27.31 (één bak: haar eigen paar; de doos: haar zwenkbakken). */
export function eigenGaten(r: ReceptContext["r"], onderdeel: string): boolean {
  if (isStripDeel(onderdeel)) return true;
  const plan = r.modulair!.zwenk!;
  const paren = gatParen(r, onderdeel);
  return (plan.trappen?.length ?? 0) > 0 ? paren.length > 0 && !(onderdeel === "bak" && paren.every((p) => p.vanaf === "rand") && !plan.trappen!.some((t) => deelVan(r, t.ouder) === "")) : onderdeel !== "bak" && paren.length > 1;
}

/** AT6: de gaten van een strip: op een halve breedte van elk eind en steeds d verder. */
function stripGaten(c: ReceptContext, uit: Beelden, blokken: Blok3D[]): Beeld[] {
  const code = blokken[0]!.code;
  const trap = c.r.modulair!.zwenk!.trappen!.find((t) => t.stripCode === code)!;
  const { p } = zwenkMaten(c.o);
  const h = omhulling(blokken);
  const half = trap.strip.breedte / 2;
  const z = (h.min[2] + h.max[2]) / 2;
  const gaten = trap.strips[0]!.punten.map((_, i): Vec3 => [h.min[0] + half + i * trap.d, h.max[1], z]);
  const n = String(gaten.length);
  const a = uit.voeg({ soort: "plaatsen", zin: zin("beeld.gatMerkStrip", { code, n, a: g(half + p), m: g(trap.d) }), noemt: [code], delen: [...delenVan(blokken, () => "gastheer"), ...delenVan(gaten.map((q, i) => schijf(`gat.${i}`, q, 1, 1, trap.splitpen.gat)), () => "actie")], symbolen: [{ soort: "merk" }] });
  a.actieNaam = { sleutel: "rolkort.gat" };
  a.maten.push({ van: gaten[0]!, naar: gaten[1]!, waarde: trap.d, naam: "m", hoofd: true }, { van: met(gaten[0]!, 0, h.min[0] - p), naar: gaten[0]!, waarde: half + p, naam: "a" });
  for (const q of gaten) kruis(a, q, 1);
  a.doel = blokken.filter((b) => b.max[1] > h.max[1] - 1e-6).flatMap((b) => { const index = zijvlakMet(b, [0, 1, 0]); return index === undefined ? [] : [{ blok: b.id, index }]; });
  const b = uit.voeg({ soort: "plaatsen", zin: zin("beeld.gatPrikStrip", { code, n, d: g(trap.splitpen.gat) }), noemt: [code], delen: [...delenVan(blokken, () => "actie"), ...delenVan(gaten.map((q, i) => schijf(`gat.${i}`, q, 1, 1, trap.splitpen.gat)), () => "rest")] });
  for (const q of gaten) {
    kruis(b, q, 1);
    b.pijlen.push({ soort: "recht", van: plus(q, [0, VOOR, 0]), naar: q, vast: "eind" });
  }
  b.doel = a.doel;
  priemen(b, gaten, [0, 1, 0]);
  return uit.lijst;
}

/** HB4, HB7, AK3: de beelden van de stap "gaten voor de splitpennen" van dit onderdeel. */
export function parenGaten(c: ReceptContext): Beeld[] {
  const onderdeel = c.stap.onderdeel!;
  const uit = new Beelden(c, onderdeel);
  const ctx = { ...context(c.r), onderdelen: c.onderdelen, samenvoegingen: c.samenvoegingen, blokken: c.alle };
  const blokken = stapBlokken(c.r, c.stap, ctx).map((b) => (b.groep === GROEP_ARM ? { ...b, stuk: b.id.replace(/\.\d+$/, "") } : b));
  if (isStripDeel(onderdeel)) return stripGaten(c, uit, blokken);
  const { p } = zwenkMaten(c.o);
  const oud = c.alle.find((b) => b.id === blokken[0]!.id)!;
  const schuif = [0, 1, 2].map((i) => blokken[0]!.min[i]! - oud.min[i]!) as Vec3;
  const karton = blokken.filter((b) => b.materiaal === "karton" && b.groep === "bak");
  const h = omhulling(karton);
  const vlakZ = (naar: 1 | -1) => (naar > 0 ? h.max[2] : h.min[2]);
  const paren = gatParen(c.r, onderdeel).map((x) => ({ ...x, punten: x.punten.map((q) => { const naar = q[2] >= 0 ? 1 : -1; return met(plus(q, schuif), 2, vlakZ(naar) + naar * p); }) }));
  const naarVan = (q: Vec3): 1 | -1 => (q[2] > (h.min[2] + h.max[2]) / 2 ? 1 : -1);
  const wandVan = (naar: 1 | -1, q: Vec3) => karton.find((b) => Math.abs((naar > 0 ? b.max[2] : b.min[2]) - vlakZ(naar)) < 1e-6 && b.min[0] < q[0] && q[0] < b.max[0] && b.min[1] < q[1] && q[1] < b.max[1])!;
  for (const naar of [1, -1] as const) for (const [i, paar] of paren.entries()) {
    const hier = paar.punten.filter((q) => naarVan(q) === naar);
    const wand = wandVan(naar, hier[0]!);
    const naam = naamOpTekening(c.alle, wand.id);
    // van buiten gezien: links is −x op de voorwand en +x op de achterwand; de maten vanaf de dichtstbijzijnde hoek
    const midden = hier.reduce((s, q) => s + q[0], 0) / hier.length;
    const opMin = midden < (h.min[0] + h.max[0]) / 2;
    const eind = opMin ? h.min[0] - p : h.max[0] + p;
    const [q1, q2] = [...hier].sort((a, b) => Math.abs(a[0] - eind) - Math.abs(b[0] - eind)) as [Vec3, Vec3];
    const [a, b2] = [q1, q2].map((q) => Math.round(Math.abs(q[0] - eind) * 10) / 10) as [number, number];
    const rand = paar.vanaf === "rand" ? h.max[1] + p : h.min[1] - p;
    const hoog = Math.round(Math.abs(q1[1] - rand) * 10) / 10;
    const b = uit.voeg({
      soort: "plaatsen",
      zin: zin(`beeld.gatMerk${paar.vanaf === "rand" ? "Doos" : "Bak"}${opMin === (naar > 0) ? "Links" : "Rechts"}`, { wand: naam, a: g(a), b: g(b2), h: g(hoog) }),
      noemt: [naam],
      delen: [...delenVan(blokken, (z) => (z === wand ? "gastheer" : "rest")), ...delenVan(hier.map((q, j) => schijf(`gat.${i}.${j}`, q, 2, naar, paar.d)), () => "actie")],
      symbolen: [...(naar < 0 && i === 0 ? [{ soort: "halveSlag" as const }] : []), { soort: "merk" }],
    });
    b.actieNaam = { sleutel: "rolkort.gat" };
    b.kijkOp = [0, 0, naar];
    const index = zijvlakMet(wand, [0, 0, naar]);
    if (index !== undefined) b.doel = [{ blok: wand.id, index }];
    for (const q of hier) kruis(b, q, 2);
    b.maten.push({ van: met(q2, 0, eind), naar: q2, waarde: b2, naam: "b", hoofd: true, opzij: [0, 1, 0] }, { van: met(q1, 0, eind), naar: q1, waarde: a, naam: "a" }, { van: met(q2, 1, rand), naar: q2, waarde: hoog, naam: "h", toon: true });
  }
  const alle = paren.flatMap((x) => x.punten.map((q) => ({ q, d: x.d })));
  const voor = alle.filter((x) => naarVan(x.q) > 0);
  const wand = wandVan(1, voor[0]!.q);
  const namen = opsomming([wand, wandVan(-1, alle.find((x) => naarVan(x.q) < 0)!.q)].map((w) => naamOpTekening(c.alle, w.id)));
  const b = uit.voeg({ soort: "plaatsen", zin: zin("beeld.gatPrik", { d: maatLijst(alle.map((x) => x.d)), n: String(alle.length), wand: namen }), noemt: [naamOpTekening(c.alle, wand.id)], delen: [...delenVan(blokken, (z) => (z === wand ? "actie" : "rest")), ...delenVan(voor.map((x, j) => schijf(`gat.${j}`, x.q, 2, 1, x.d)), () => "rest")], symbolen: [{ soort: "herhaal", tekst: "× 2" }] });
  b.kijkOp = [0, 0, 1];
  const index = zijvlakMet(wand, [0, 0, 1]);
  if (index !== undefined) b.doel = [{ blok: wand.id, index }];
  for (const x of voor) {
    kruis(b, x.q, 2);
    b.pijlen.push({ soort: "recht", van: plus(x.q, [0, 0, VOOR]), naar: x.q, vast: "eind" });
  }
  priemen(b, voor.map((x) => x.q), [0, 0, 1]);
  return uit.lijst;
}
