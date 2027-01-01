// H27.31, ZN3, ZN4 (V530, V603, V624): de splitpennen in de beelden: de lengte van de benen, de doorsnede, de draaipunten, de benen
// binnen en de armen die nog naast de doos liggen. Verplaatst uit handleiding.ts (0.9.12, fase E), zodat ook de beelden van
// de trap (27.35, HB7) ze gebruiken. Geen DOM. Alle maten in mm.
import type { SplitpenSnede } from "../../kern/instructie/snede";
import { middenVan, verplaats } from "../../kern/instructie/geometrie";
import type { ReceptContext } from "../../kern/instructie/recept";
import { ZWENK } from "../../kern/modulair/boom";
import { kantelen } from "../../kern/onderdelen";
import { blokTussen, inverseMat, omhulling, transformeer, type Blok3D, type Vec3 } from "../../kern/ruimte";
import { met } from "./handleiding-gereedschap";
import { GROEP_ARM, GROEP_SPLITPEN, splitpenBlokken, SPLITPEN_CODE, SPLITPEN_KOP_RAND, zwenkMaten, type ZwenkBakPlan } from "./regels";

/**
 * ZN3: de lengte van elk been dat binnen plat tegen de wand ligt. 27.35, BO5 (0.9.12): bij boren is het been een gegeven:
 * wat er na de beklede arm en de beklede wand van over is (been 12, 2 lagen, t = 2: 12 − 4,4 − 2,4 = 5,2).
 */
export function spreiden(c: Pick<ReceptContext, "o">, bak?: ZwenkBakPlan["maten"]): number {
  const m = zwenkMaten(c.o);
  if (c.o.modulair?.zwenk?.gaten !== "boren") return ZWENK.spreiden;
  // (AK4, AK7: het been van haar eigen armstel; armen die verder naar buiten liggen, laten er minder van over)
  return Math.round(((bak?.been ?? m.splitpen.lengte) - ((bak?.lagen ?? m.armplaat.lagen) * m.t + 2 * m.p) - (bak?.buiten ?? 0) - (m.t + 2 * m.p)) * 10) / 10;
}

/** 27.35, BO17 (0.9.12): bij een opbouw noemt de zin de richting van de benen: naar links en rechts. Recht omhoog steken zij boven het binnenpapier uit. */
export const benenZin = (opbouw: boolean, ander: boolean): string => (opbouw ? "beeld.benenOpzij" : "beeld.zwenkBenen") + (ander ? "Ander" : "");

/** ZN3: de benen van een splitpen zijn 1 dik getekend. */
const BEEN_DIK = 1;

/**
 * ZN3, ZN4, V530, V624: de doorsnede door het hart van een splitpen, van buiten naar binnen: de kop, de beklede arm (drie
 * lagen), de wand met haar buitenpapier, de benen. Het binnenpapier komt er pas in de volgende stap over (V601).
 */
export function splitpenSnede(c: Pick<ReceptContext, "o">, bak?: ZwenkBakPlan["maten"], strip = false): SplitpenSnede {
  const m = zwenkMaten(c.o);
  // (27.35, AK7: de lagen, de breedte en de splitpen van het armstel van deze bakken; een strip van een trap is een arm)
  const pen = bak?.splitpen ?? m.splitpen.doorsnee;
  const karton = (van: "arm" | "wand") => ({ soort: "karton" as const, van, dik: m.t });
  const papier = (van: "arm" | "wand") => ({ soort: "papier" as const, van, dik: m.p });
  return {
    ...(strip ? { naam: "strip" } : {}),
    lagen: [{ soort: "kop", dik: ZWENK.kop }, papier("arm"), ...Array.from({ length: bak?.lagen ?? m.armplaat.lagen }, () => karton("arm")), papier("arm"), papier("wand"), karton("wand"), { soort: "benen", dik: BEEN_DIK }],
    kop: pen + SPLITPEN_KOP_RAND,
    pen,
    gat: bak?.gat ?? m.splitpen.gat,
    been: spreiden(c, bak),
    eind: (bak?.breedte ?? m.armplaat.breedte) / 2 + m.p,
  };
}

/** ZN4, V530, V624: het hart van elke kop aan de kant van de kijker (op haar buitenkant): daar staat de stip met de ring. */
export const draaipunten = (koppen: Blok3D[], naar: 1 | -1): Vec3[] =>
  koppen.flatMap((k) => { const m = middenVan([k]); return m[2] * naar > 0 ? [met(m, 2, naar > 0 ? k.max[2] : k.min[2])] : []; });

/** ZN3: de benen van een splitpen, binnen plat tegen de wand: twee stroken in elkaars verlengde, zo breed als de pen. */
export function benen(c: ReceptContext, waar: "doos" | "bak", bakken: readonly ZwenkBakPlan[]): Blok3D[] {
  return bakken.flatMap((bak) => bak.armen.map((a) => benenOp(c, `${a.scharnier}.benen.${waar}`, waar === "doos" ? a.inDoos : a.inBak)));
}

/** ZN3: de benen van één splitpen binnen tegen de wand, op dit draaipunt. */
export function benenOp(c: Pick<ReceptContext, "o">, id: string, [x, y, diep]: Vec3, doorsnee?: number): Blok3D {
  const m = zwenkMaten(c.o);
  const z = m.doos.karton.breedte / 2 - m.t;
  const half = (doorsnee ?? m.splitpen.doorsnee) / 2;
  const naar = diep >= 0 ? 1 : -1;
  return { ...blokTussen(id, SPLITPEN_CODE, GROEP_SPLITPEN, [x - spreiden(c), y - half, naar * (z - BEEN_DIK)], [x + spreiden(c), y + half, naar * z]), materiaal: "papier" as const };
}

/** ZN3, HB3: de koppen van de splitpennen die in dit beeld al bestaan: van een arm of strip die er is, in een romp die er is. */
export function zichtbareKoppen(c: Pick<ReceptContext, "r">, blokken: readonly Blok3D[]): Blok3D[] {
  const er = new Set(blokken.map((b) => b.id));
  const bakVan = new Map<string, string>();
  for (const b of c.r.modulair!.zwenk!.bakken) bakVan.set(b.romp, b.voor);
  const isEr = (voor: string) => blokken.some((b) => b.groep !== GROEP_ARM && b.id.startsWith(voor));
  return splitpenBlokken(c.r).filter((k) => {
    if (!er.has(k.volgt!)) return false;
    const waar = /^(.+)\.arm\..*\.splitpen\.bak(\d*)$/.exec(k.id);
    if (!waar) return true;
    const trap = waar[2] ? (c.r.modulair!.zwenk!.trappen ?? []).find((x) => x.rompen[0] === waar[1]) : undefined;
    return isEr(bakVan.get(trap ? trap.rompen[Number(waar[2]) - 1]! : waar[1]!) ?? "");
  });
}

/** BC10: de armen die nog moeten, plat op de tafel naast de doos (rechts, 20 vrij), hun buitenkant boven. */
export function naastDoos(armen: Blok3D[], doos: Blok3D[]): Blok3D[] {
  const h = omhulling(doos);
  const groepen = new Map<string, Blok3D[]>();
  for (const b of armen) groepen.set(b.id.replace(/\.\d+$/, ""), [...(groepen.get(b.id.replace(/\.\d+$/, "")) ?? []), b]);
  return [...groepen.values()].flatMap((lagen, i) => {
    const plat = kantelen(lagen.map((b) => transformeer(b, inverseMat(lagen[0]!.vorm!.matrix))), [0, 0, lagen[0]!.min[2] >= 0 ? 1 : -1]);
    const o = omhulling(plat);
    return verplaats(plat, [h.max[0] + 20 - o.min[0], h.min[1] - o.min[1], h.min[2] + i * 2 * ZWENK.armBreed - o.min[2]]);
  });
}
