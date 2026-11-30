// Plan 0.8, W1: tijdelijke omzetting van het aanzicht van 0.7.1 (kern/handleiding.ts, pdf/inzetten.ts,
// teken/handleiding.ts stapPaginaH20) naar het beeldmodel, zodat de beeldcontrole (BC1–BC15) de oude handleiding
// kan meten ("rode start"). Alleen voor de tests; verdwijnt met de oude weg (AR2).
import { berekenPapier } from "../../src/boxbuilder/kern/bekleding/papier";
import { alleVlakken, toewijzing } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import { vouwreeks } from "../../src/boxbuilder/kern/bekleding/vouwreeks";
import { context, handleidingBlokken, handleidingStappen, handleidingVlakken, stapBlokken, werkstukBlokken, type HStap } from "../../src/boxbuilder/kern/handleiding";
import type { Beeld, BeeldDeel, Beeldmodel, StapBeelden } from "../../src/boxbuilder/kern/instructie/handeling";
import { nieuwBeeld } from "../../src/boxbuilder/kern/instructie/handeling";
import { werkstukStaat, type Staat } from "../../src/boxbuilder/kern/instructie/werkstuk";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { matPunt, omhulling, type Blok3D, type Vec3 } from "../../src/boxbuilder/kern/ruimte";
import { standVan } from "../../src/boxbuilder/kern/stand";
import type { TemplateResultaat } from "../../src/boxbuilder/kern/templates";
import { KIJK_MAT, projecteer, vlakIndexen, vlakkenVan, type Kijk } from "../../src/boxbuilder/kern/zicht";
import { tekenvolgorde } from "../../src/boxbuilder/teken/isometrie";

/** 0.7.1: vaste kleuren (teken/handleiding.ts). */
export const OUD = { accent: "#d9a441", arcering: "#8a6d3b", linnen: "#3b4f7a" };

/** pasIn() van tafereel.ts: de schaal in een kader. */
function schaalIn(punten: Vec3[], kijk: Kijk, b: number, h: number, marge: number): number {
  const m = KIJK_MAT[kijk];
  const p = punten.map((q) => projecteer(matPunt(m, q)));
  if (p.length === 0) return 1;
  const w = Math.max(...p.map((q) => q.x)) - Math.min(...p.map((q) => q.x));
  const hh = Math.max(...p.map((q) => q.y)) - Math.min(...p.map((q) => q.y));
  return Math.min((b - 2 * marge) / Math.max(w, 1e-6), (h - 2 * marge) / Math.max(hh, 1e-6));
}

const isStrook = (b: Blok3D) => b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen" || b.groep === "linnenstrook";

/** tafereelSvg: blokken in de volgorde van tekenvolgorde(), papier daarna (benadering van de drager-regels). */
function oudeVolgorde(b: Beeld): string[] {
  const m = KIJK_MAT[b.camera];
  const items = b.delen.map((d) => {
    const pts = vlakkenVan(d.blok).flatMap((v) => v.punten.map((p) => matPunt(m, p)));
    return { id: d.blok.id, min: [0, 1, 2].map((i) => Math.min(...pts.map((p) => p[i]!))) as Vec3, max: [0, 1, 2].map((i) => Math.max(...pts.map((p) => p[i]!))) as Vec3, kleur: "", vlakken: [] };
  });
  const volg = tekenvolgorde(items as never) as unknown as { id: string }[];
  return [...volg.map((x) => x.id), ...b.papier.map((p) => `papier:${p.id}`)];
}

export function oudBeeldmodel(o: Ontwerp, r0: TemplateResultaat): { model: Beeldmodel; staat: Staat[]; stappen: HStap[] } {
  const r = r0;
  const stappen = handleidingStappen(o, r);
  const staat = werkstukStaat(o, r, stappen);
  const vlakken = alleVlakken(o, r);
  const hv = handleidingVlakken(o, r);
  const papierVan = toewijzing(o, hv);
  const soort = new Map((o.papiersoorten ?? []).map((p) => [p.id, p]));
  const papier = berekenPapier(o, r);
  const ctx = context(r, hv);
  const dicht = handleidingBlokken(r);
  const uit: StapBeelden[] = [];
  for (const stap of stappen) {
    const beelden: Beeld[] = [];
    const groep = stap.onderdeel ?? stap.samenvoeging ?? stap.id;
    const zin = stap.uitleg;
    const kijk = stap.aanzicht.kijk;
    if (stap.soort === "karton") {
      beelden.push(nieuwBeeld(stap.nummer, 0, { soort: "snijden", camera: "boven-voor-rechts", groep, zin }));
    } else if (stap.soort === "klaar") {
      for (const [i, t] of [0, 1].entries()) {
        const blokken = standVan(r, t, werkstukBlokken(r));
        beelden.push(nieuwBeeld(stap.nummer, i, { soort: "controleren", camera: "boven-voor-rechts", groep, zin: { sleutel: t ? "handleiding.klaarOpen" : "handleiding.klaarDicht" }, delen: blokken.map((b) => ({ blok: b, rol: "rest" as const })), schaal: schaalIn(blokken.flatMap((b) => vlakkenVan(b).flatMap((v) => v.punten)), "boven-voor-rechts", 140, 78, 4) }));
      }
    } else {
      const blokken = stapBlokken(r, stap, ctx);
      const nieuw = new Set(stap.nieuw);
      const vlakDef = stap.vlak ? hv.find((v) => v.id === stap.vlak) : undefined;
      const zijden = vlakDef ? vlakIndexen(vlakDef, dicht) : undefined;
      const rol = stap.vlak ? papierVan[stap.vlak] : null;
      const ps = rol ? soort.get(rol) : undefined;
      const delen: BeeldDeel[] = blokken.map((b) => {
        const z = zijden?.get(b.id);
        const bekleed = isStrook(b)
          ? vlakkenVan(b).map((v) => ({ index: v.index, materiaal: { soort: "linnen" as const, rol: "0.7.1-linnen", kleur: OUD.linnen, vlak: "", stap: 0 } }))
          : z && ps && rol
            ? [...z].map((index) => ({ index, materiaal: { soort: "papier" as const, rol, kleur: ps.kleur, vlak: stap.vlak!, stap: stap.nummer } }))
            : undefined;
        return { blok: b, rol: nieuw.has(b.id) ? ("actie" as const) : ("rest" as const), ...(bekleed ? { bekleed } : {}), ...(b.materiaal === "karton" && !isStrook(b) ? { code: b.code } : {}) };
      });
      const hoofd = nieuwBeeld(stap.nummer, 0, { soort: stap.soort === "samenvoegen" ? "plaatsen" : stap.soort === "bekleed" ? "lijmen" : "plaatsen", camera: kijk, groep, zin, delen, ...(stap.aanzicht.omgedraaid ? { omgedraaid: true } : {}) });
      if (zijden) hoofd.doel = [...zijden].flatMap(([blok, set]) => (blokken.some((b) => b.id === blok) ? [...set].map((index) => ({ blok, index })) : []));
      const v = stap.aanzicht.verschuiving;
      if (v) {
        const ids = new Set(v.blokken);
        const los = blokken.filter((b) => ids.has(b.id));
        if (los.length) {
          const h = omhulling(los);
          const c: Vec3 = [(h.min[0] + h.max[0]) / 2, (h.min[1] + h.max[1]) / 2, (h.min[2] + h.max[2]) / 2];
          const l = Math.hypot(...v.d);
          const eind: Vec3 = [c[0] - v.d[0], c[1] - v.d[1], c[2] - v.d[2]];
          hoofd.beweging = { actie: [...ids], richting: [-v.d[0] / l, -v.d[1] / l, -v.d[2] / l], afstand: l, begin: c, eind };
          hoofd.pijlen.push({ soort: "recht", van: c, naar: [c[0] - v.d[0] * 0.8, c[1] - v.d[1] * 0.8, c[2] - v.d[2] * 0.8] });
        }
      }
      // inzetten (pdf/inzetten.ts)
      const inzet: Beeld[] = [];
      if (stap.vlak) {
        const vlak = vlakken.find((x) => x.id === stap.vlak) ?? vlakDef;
        const keuze = papier.flatMap((x) => x.keuzes).find((x) => x.laag === stap.vlak);
        if (vlak && keuze) {
          const fases = vouwreeks(vlak, keuze.optie.delen.map((d) => d.uitslag).filter((u) => u !== undefined), blokken, { t: o.instellingen.t ?? 2, zijden: vlakIndexen(vlak, dicht), ...(vlak.extra?.hm !== undefined ? { hm: vlak.extra.hm } : {}), ...(vlak.extra?.g !== undefined ? { g: vlak.extra.g } : {}) });
          const k: Kijk = kijk.startsWith("boven") ? kijk : "boven-voor-rechts";
          fases.forEach((f, i) => {
            const b = nieuwBeeld(stap.nummer, i + 1, { soort: "vouwen", camera: k, groep, zin: { sleutel: f.tekst.sleutel, ...(f.tekst.waarden ? { waarden: f.tekst.waarden } : {}) }, delen: f.skelet.map((x) => ({ blok: x, rol: "rest" as const, code: x.code })) });
            b.papier = f.papier.map((p, j) => ({ id: `${p.paneel}-${j}`, punten: p.punten, materiaal: { soort: ps?.soort === "linnen" ? ("linnen" as const) : ("papier" as const), rol: rol ?? "?", kleur: ps?.kleur ?? "#7fb3d5", vlak: stap.vlak!, stap: stap.nummer }, actie: f.veranderd.includes(p.paneel), lijm: true, lijmkant: p.lijm }));
            b.pijlen = f.pijlen.map((p) => ({ soort: "recht" as const, van: p.van, naar: p.naar }));
            inzet.push(b);
          });
        }
      } else if (stap.scharnieren.length && (stap.soort === "scharnieren" || stap.soort === "samenvoegen")) {
        const perId = new Map((r.linnenScharnieren ?? []).map((s) => [s.id, s]));
        stap.scharnieren.map((id) => perId.get(id)).filter((s) => s !== undefined).slice(0, 6).forEach((s, i) => {
          const ids = new Set([...s.platen, ...s.stroken.map((b) => b.id)]);
          const hier = delen.filter((d) => ids.has(d.blok.id)).map((d) => ({ ...d, rol: s.stroken.some((x) => x.id === d.blok.id) ? ("actie" as const) : ("rest" as const) }));
          inzet.push(nieuwBeeld(stap.nummer, i + 1, { soort: "lijmen", camera: kijk, groep, zin: { sleutel: s.zijde === "buiten" ? "scharnier.buiten" : "scharnier.binnen" }, delen: hier }));
        });
      }
      const n = inzet.length;
      const alle = (b: Beeld) => [...b.delen.flatMap((d) => vlakkenVan(d.blok).flatMap((v) => v.punten)), ...b.papier.flatMap((p) => p.punten)];
      hoofd.schaal = schaalIn(alle(hoofd), hoofd.camera, n ? 88 : 140, n ? 168 : 165, 4);
      const hoogte = Math.min(44, 170 / Math.max(1, n));
      for (const b of inzet) b.schaal = schaalIn(alle(b), b.camera, 57, hoogte - 7.3, 1.5);
      beelden.push(hoofd, ...inzet);
    }
    for (const b of beelden) b.volgorde = oudeVolgorde(b);
    uit.push({ nummer: stap.nummer, id: stap.id, kop: stap.kop, nodig: { karton: [], papier: [], hulp: [] }, beelden });
  }
  return { model: { kaart: o.naam, template: o.template, actiekleur: OUD.accent, lijmkleur: OUD.arcering, patroon: [], stappen: uit }, staat, stappen };
}
