// H27, 27.35 HB8, VG1 (0.9.12, fase D): de beelden van de stap "de beweging controleren", vlak vóór "Klaar": de doos gaat open
// in de volgorde van VG1: de zwenkbakken van onder naar boven, dan wat los in de vakken ligt, dan de kleppen en de
// deurtjes, dan de lades. Eén handeling per beeld (H25); wat open is, blijft open. Geen DOM. Alle maten in mm.
import type { Beeld } from "../../kern/instructie/handeling";
import { middenVan } from "../../kern/instructie/geometrie";
import { Beelden, delenVan, zin, type ReceptContext } from "../../kern/instructie/recept";
import type { Blok3D, Vec3 } from "../../kern/ruimte";
import { ladeOpen, standVan, type Stand } from "../../kern/stand";
import type { TemplateResultaat } from "../../kern/templates/type";
import { openFasen } from "./controles";
import { HANDVAT_DEEL } from "./kapstappen";
import { splitpenBlokken, zwenkStand } from "./regels";
import { isKapScharnier } from "./schaal";

/** VG1: de soorten van wat na de zwenkbakken opent, in hun volgorde. */
const SOORTEN = ["Kap", "Inhoud", "Klep", "Deur", "Lade"] as const;
/** Het woord voor de delen in de Nederlandse zin (de beeldcontrole zoekt het daar). */
const NOEMT = { Handvat: "handvat", Kap: "kap", Inhoud: "los in de vakken", Klep: "klep", Deur: "deurtje", Lade: "lade" } as const;
export interface Beweegstap {
  soort: "Zwenk" | "Handvat" | (typeof SOORTEN)[number];
  /** De laag van de zwenkbakken (vanaf 1). */
  laag?: number;
  ids: string[];
}

/** VG1, HB8: wat er na elkaar opent: per fase van de doos (`openFasen`) de zwenkbakken van een laag, of de soorten in hun volgorde. */
export function beweegstappen(r: Pick<TemplateResultaat, "scharnieren" | "lades">): Beweegstap[] {
  const lades = new Map((r.lades ?? []).map((l) => [l.id, l]));
  const soortVan = (id: string): (typeof SOORTEN)[number] => {
    if (isKapScharnier(id)) return "Kap";
    const kaal = id.slice(id.indexOf("~") + 1);
    const l = lades.get(id);
    if (!l) return kaal.startsWith("deurtje.") ? "Deur" : "Klep";
    // (een lade gaat door een wand, opzij; een dekseltje, een losse bak of een inzet gaat omhoog)
    return Math.abs(l.richting[1]) > 0.5 || kaal.startsWith("schuif.") ? "Inhoud" : "Lade";
  };
  // (SA5, FA29: het handvat eerst, op de dichte kap: omhoog en weer plat; in 3D klapt het met de inhoud, zie `bouwBeugel`)
  const handvat = new Set((r.scharnieren ?? []).filter((s) => s.blokken.length > 0 && s.blokken.every((id) => id.includes(HANDVAT_DEEL))).map((s) => s.id));
  // (VG1: de kap is fase 1; de onderste zwenkbakken zijn dan fase 2 en toch laag 1)
  const kap = (r.scharnieren ?? []).some((s) => isKapScharnier(s.id)) ? 1 : 0;
  const eerst: Beweegstap[] = handvat.size ? [{ soort: "Handvat", ids: [...handvat] }] : [];
  return [...eerst, ...openFasen(r).map((f) => ({ ...f, ids: f.ids.filter((id) => !handvat.has(id)) })).filter((f) => f.ids.length).flatMap((f): Beweegstap[] =>
    f.soort === "zwenk" ? [{ soort: "Zwenk", laag: f.fase - kap, ids: f.ids }] : SOORTEN.flatMap((soort) => { const ids = f.ids.filter((id) => soortVan(id) === soort); return ids.length ? [{ soort, ids }] : []; }),
  )];
}

/** HB8: per beweging één beeld: de doos met alles wat al open is, het deel dat nu opengaat in de actiekleur, met zijn weg. */
export function beweegBeelden(c: ReceptContext): Beeld[] {
  const uit = new Beelden(c, c.stap.id);
  const zicht = new Set(c.stap.zichtbaar);
  const koppen = splitpenBlokken(c.r);
  const kop = new Set(koppen.map((k) => k.id));
  const in3d = (s: Stand): Blok3D[] => standVan(c.r, s, [...c.alle, ...koppen]).filter((b) => zicht.has(b.id) || kop.has(b.id));
  const bakken = c.r.modulair?.zwenk?.bakken ?? [];
  let stand = zwenkStand(c.r, "dicht");
  let voor = in3d(stand);
  const eerst = beweegstappen(c.r);
  eerst.forEach((s, i) => {
    const dicht = { stand, voor };
    // VG1, FA30: een open kap hangt vóór de lades eronder. Zij gaat eerst dicht, en daarvoor de trap: de kap past niet over een open trap
    const sluit = s.soort === "Lade" && eerst.some((x) => x.soort === "Kap");
    if (sluit) voor = in3d((stand = zwenkStand(c.r, "dicht")));
    stand = {
      ...stand,
      scharnieren: { ...stand.scharnieren, ...Object.fromEntries(s.ids.filter((id) => !(c.r.lades ?? []).some((l) => l.id === id)).map((id) => [id, 1])) },
      lades: { ...stand.lades, ...Object.fromEntries((c.r.lades ?? []).filter((l) => s.ids.includes(l.id)).map((l) => [l.id, ladeOpen(l)])) },
    };
    const na = in3d(stand);
    const was = new Map(voor.map((b) => [b.id, b]));
    const mee = (b: Blok3D) => { const a = was.get(b.id); return !!a && JSON.stringify([a.min, a.max, a.vorm?.matrix]) !== JSON.stringify([b.min, b.max, b.vorm?.matrix]); };
    const actie = new Set(na.filter((b) => mee(b) && b.materiaal === "karton" && b.groep !== "arm").map((b) => b.id));
    // AT4, VG1: een trap opent in dezelfde fase als de zwenkbakken: haar bakjes gaan samen open, tot de strips tegen de stopnok staan (FA24: zonder stopnok houdt de bouwer haar tegen)
    const trap = s.soort === "Zwenk" ? (c.r.modulair?.zwenk?.trappen ?? []).filter((x) => s.ids.some((id) => id.startsWith(`${x.rompen[0]}.`))) : [];
    const inTrap = new Set(trap.flatMap((x) => x.rompen));
    const keten = bakken.filter((b) => !b.trap);
    const lid = trap.length ? "lid.trapBakjes" : keten.length > 1 ? "lid.zwenkBakken" : "lid.zwenkBak";
    const beeld = uit.voeg({
      soort: "controleren",
      zin: s.soort !== "Zwenk" ? zin(`beeld.proefBeweging${s.soort}${i === 0 ? "Eerst" : sluit ? (eerst.some((x) => x.soort === "Zwenk") ? "TrapKap" : "Kap") : ""}`) : trap.length ? zin(`beeld.proefBewegingTrap${keten.length ? "Ook" : ""}${trap.some((x) => !x.nokken.length) ? "ZonderNok" : ""}`, {}, { actie: lid }) : (s.laag ?? 1) > 1 ? zin("beeld.proefBewegingLaag", { n: String(s.laag) }) : zin("beeld.proefBewegingZwenk", {}, { actie: lid }),
      noemt: s.soort === "Zwenk" ? [(s.laag ?? 1) > 1 && !trap.length ? "bakken" : lid] : [NOEMT[s.soort]],
      delen: delenVan(na, (b) => (actie.has(b.id) ? "actie" : "rest")),
      symbolen: [{ soort: "controleer" }],
    });
    // de weg: per bak, klep of lade een pijl van zijn plaats dicht naar zijn plaats open
    for (const groep of s.soort === "Zwenk" ? bakken.filter((b) => inTrap.has(b.romp) || s.ids.some((id) => id.startsWith(`${b.romp}.`))).map((b) => (x: Blok3D) => x.id.startsWith(b.voor)) : s.ids.map((id) => bij(c.r, id))) {
      const deel = (lijst: Blok3D[]) => lijst.filter((b) => actie.has(b.id) && groep(b));
      const [van, naar] = [deel(voor), deel(na)];
      if (!van.length || !naar.length) continue;
      const [p, q] = [middenVan(van), middenVan(naar)];
      const hoog = Math.max(...[...van, ...naar].map((b) => b.max[1])) + 4;
      if (s.soort === "Inhoud" || s.soort === "Lade") beeld.pijlen.push({ soort: "recht", van: p, naar: q, vast: "eind" });
      else beeld.pijlen.push({ soort: "boog", van: [p[0], hoog, p[2]], naar: [q[0], hoog, q[2]], via: [(p[0] + q[0]) / 2, hoog + 20, (p[2] + q[2]) / 2] as Vec3 });
    }
    voor = na;
    // (SA5: het handvat ligt daarna weer plat)
    if (s.soort === "Handvat") ({ stand, voor } = dicht);
  });
  return uit.lijst;
}

/** De blokken die met dit scharnier of deze lade meegaan. */
function bij(r: Pick<TemplateResultaat, "scharnieren" | "lades">, id: string): (b: Blok3D) => boolean {
  const ids = new Set((r.scharnieren ?? []).find((s) => s.id === id)?.blokken ?? (r.lades ?? []).find((l) => l.id === id)?.blokken ?? []);
  return (b) => ids.has(b.id) || (b.volgt !== undefined && ids.has(b.volgt));
}
