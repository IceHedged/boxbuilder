// Analyse 0.8.1, stap 3: de automatische controle op elk geval van de matrix.
// 1. De beeldcontrole van de app (BC1–BC15, BC16, reservebeeld), ongewijzigd, uit kern/instructie/controle.ts.
// 2. Nieuwe controles (A1–A10) die de bekende fouten van 0.8.0 zoeken. Zij staan hier en niet in de app: dit is de
//    analyse. Plan 0.8.1 beslist welke controle naar de app gaat.
// Elke uitkomst is één regel: geval, stap, beeld, test, waarde, grens.
import { handleidingVlakken, type HStap } from "../src/boxbuilder/kern/handleiding";
import { RECEPTEN } from "../src/boxbuilder/kern/instructie/bekleden";
import { maatOpPapier, tekenGebied } from "../src/boxbuilder/kern/instructie/camera";
import { alleBeelden, BC, bc16, bc3, bc8, beeldcontrole } from "../src/boxbuilder/kern/instructie/controle";
import { doorsnedeOppervlak } from "../src/boxbuilder/kern/instructie/geometrie";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { veelhoekenVan, zichtDeel, type Veelhoek } from "../src/boxbuilder/kern/instructie/raster";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Staat } from "../src/boxbuilder/kern/instructie/werkstuk";
import type { Blok3D, Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { pasOnderdelenToe } from "../src/boxbuilder/kern/vrij/vertaal";
import { vlakkenVan } from "../src/boxbuilder/kern/zicht";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { bspStukken } from "../src/boxbuilder/teken/bsp";
import { breek } from "../src/boxbuilder/teken/handleiding";
import { BLAD, zinTekst } from "../src/boxbuilder/teken/stapblad";
import type { Geval } from "./analyse-matrix";

export interface Regel {
  geval: string;
  stap: number | "";
  beeld: string;
  test: string;
  waarde: string;
  grens: string;
}

/** De grens van elke test (tekst voor controle.csv). */
export const GRENS: Record<string, string> = {
  BC1: "0 beelden van onder (KH1)",
  BC2: "actiedeel en doelvlak ≥ 60 % zichtbaar met geest, of een beeld van achter (KH4)",
  BC3: "karton-overlap < 0,01 mm³; papier ≤ 0,05 mm in karton (BR5)",
  BC4: "eind − begin = richting × afstand; vrije baan (HM2)",
  BC5: "pijl < 5° naast de beweging",
  BC6: "één schaal per stap (SH1a)",
  BC7: "actiedeel of hoofdmaat ≥ 8 mm op papier, anders een loep (SH3)",
  BC8: "tekenvolgorde ≥ 99,5 % gelijk aan het orakel (TV3)",
  BC9: "bekleed blijft bekleed (WS5)",
  BC10: "geen blok van het werkstuk weg",
  BC11: "geen dubbel beeld, geen dubbele zin (BR7)",
  BC12: "zin noemt actiedeel en maat; geen interne naam (TS3, TS4)",
  BC13: "ΔE papier–karton ≥ 12 of patroon; ΔE actie/lijm–papier ≥ 25",
  BC14: "elk vlaktype een recept; geen opvulbeeld",
  BC15: "strook op beide platen (0,1); middellijn ≤ 0,5 van de spleet (SN5)",
  BC16: "flapjes eerst (BR7c)",
  reserve: "geen reservebeeld (stap zonder recept)",
  N45: "geen harde fout van een recept (de export stopt)",
  A1: "een deel dat om een scharnier draait, wordt niet in een skeletstap aan een vast deel gelijmd",
  A2: "een vel heeft ≤ 20 panelen in een beeld",
  A3: "in het laatste beeld van een bekleedstap ligt ≥ 90 % van elk paneel op karton of linnen (≤ 0,5 mm)",
  A4: "een scharnierstrook ligt niet op een vlak dat al bekleed is",
  A5: "actiedeel en doelvlak ≥ 60 % zichtbaar als een geest wél afdekt",
  A6: "een beeld met het symbool lijm heeft arcering (lijmvlak)",
  A7: "een beeld heeft een actiedeel (behalve controleren)",
  A8: "de zin past in 2 regels onder het beeld (anders kapt de pagina hem af); ≤ 15 woorden (TS1)",
  A9: "de tekening vult ≥ 40 % van de breedte of de hoogte van het tekengebied",
  A10: "een vouwbeeld heeft een pijl; een plaatsbeeld heeft een pijl of richtlijnen",
};

const isStrook = (b: Blok3D) => b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen" || b.groep === "linnenstrook";
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const stapVan = (id: string) => Number(/^\d+/.exec(id)?.[0] ?? 0);

function normaal(q: Vec3[]): Vec3 {
  // Newell: ook goed bij een veelhoek met drie punten op één lijn
  const n: Vec3 = [0, 0, 0];
  for (let i = 0; i < q.length; i++) {
    const a = q[i]!;
    const b = q[(i + 1) % q.length]!;
    n[0] += (a[1] - b[1]) * (a[2] + b[2]);
    n[1] += (a[2] - b[2]) * (a[0] + b[0]);
    n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  }
  const l = Math.hypot(...n) || 1;
  return [n[0] / l, n[1] / l, n[2] / l];
}

function oppervlak(q: Vec3[]): number {
  const n: Vec3 = [0, 0, 0];
  for (let i = 0; i < q.length; i++) {
    const a = q[i]!;
    const b = q[(i + 1) % q.length]!;
    n[0] += a[1] * b[2] - a[2] * b[1];
    n[1] += a[2] * b[0] - a[0] * b[2];
    n[2] += a[0] * b[1] - a[1] * b[0];
  }
  return Math.hypot(...n) / 2;
}

/** A1: alle blokken die met een scharnier meedraaien (ook via een scharnier met dit scharnier als ouder). */
function draaiend(r: TemplateResultaat): { id: string; blokken: Set<string> }[] {
  const lijst = r.scharnieren ?? [];
  const van = (id: string): string[] => [...(lijst.find((s) => s.id === id)?.blokken ?? []), ...lijst.filter((s) => s.ouder === id).flatMap((s) => van(s.id))];
  return lijst.map((s) => ({ id: s.id, blokken: new Set(van(s.id)) }));
}

/** A1: een skeletstap die een draaiend deel en een vast deel samen bouwt. */
function a1(m: Beeldmodel, stappen: HStap[], r: TemplateResultaat): { stap: number; beeld: string; waarde: string }[] {
  const uit: { stap: number; beeld: string; waarde: string }[] = [];
  const sets = draaiend(r);
  for (const s of m.stappen) {
    if (stappen.find((x) => x.nummer === s.nummer)?.soort !== "bouw") continue;
    const ids = new Set(s.beelden.flatMap((b) => b.delen.filter((d) => d.rol !== "rest" && d.blok.materiaal === "karton" && !isStrook(d.blok)).map((d) => d.blok.id)));
    for (const sch of sets) {
      const mee = [...ids].filter((id) => sch.blokken.has(id));
      const vast = [...ids].filter((id) => !sch.blokken.has(id));
      if (mee.length === 0 || vast.length === 0) continue;
      // het beeld waarin het draaiende deel het actiedeel is
      const beeld = s.beelden.find((b) => b.delen.some((d) => d.rol === "actie" && mee.includes(d.blok.id)));
      uit.push({ stap: s.nummer, beeld: beeld?.id ?? "", waarde: `scharnier ${sch.id}: ${mee.join("+")} draait, maar staat in het skelet met ${vast.slice(0, 6).join("+")}${vast.length > 6 ? "…" : ""}` });
    }
  }
  return uit;
}

/** A3: het deel van een paneel dat op een zijvlak van karton of linnen ligt (zelfde vlak ± 0,5 mm). */
function gedekt(p: Vec3[], blokken: Blok3D[]): number {
  const n = normaal(p);
  const a = oppervlak(p);
  if (a < 1) return 1;
  let som = 0;
  for (const b of blokken) {
    for (const v of vlakkenVan(b)) {
      if (Math.abs(dot(v.normaal, n)) < 0.999) continue;
      if (Math.abs(dot(n, p[0]!) - dot(n, v.punten[0]!)) > 0.5) continue;
      som += doorsnedeOppervlak(p, v.punten, n);
    }
  }
  return Math.min(1, som / a);
}

/** A4: het zijvlak van een plaat waar een strookhelft op ligt. */
function vlakOnder(strook: Blok3D, plaat: Blok3D): number | undefined {
  for (const a of vlakkenVan(strook)) for (const f of vlakkenVan(plaat)) {
    if (dot(a.normaal, f.normaal) > -0.999) continue;
    if (Math.abs(dot(f.normaal, a.punten[0]!) - dot(f.normaal, f.punten[0]!)) > 0.6) continue;
    if (doorsnedeOppervlak(a.punten, f.punten, f.normaal) > 1) return f.index;
  }
  return undefined;
}

export interface ControleUit {
  regels: Regel[];
  /** Per test het aantal fouten. */
  telling: Record<string, number>;
  beelden: number;
}

/** Alle controles op één geval. `kaders` = per beeld-id de breedte van het kader (uit de index van de renders). */
export function controleerGeval(g: Geval, kaders: Map<string, { b: number; h: number }>): ControleUit {
  const tk = teksten("nl");
  const o = g.maak();
  const r0 = berekenTemplate(o);
  const r = o.onderdelen ? { ...r0, blokken: pasOnderdelenToe(r0.blokken, o.onderdelen) } : r0;
  const { model, staat, stappen, fouten } = maakBeeldmodel(o, r);
  const regels: Regel[] = [];
  const voeg = (test: string, beeld: string, waarde: string, stap?: number) => regels.push({ geval: g.id, stap: stap ?? (beeld ? stapVan(beeld) : ""), beeld, test, waarde, grens: GRENS[test] ?? "" });

  // ---- 1. de beeldcontrole van de app
  for (const f of fouten) voeg("N45", "", f, Number(/^stap (\d+)/.exec(f)?.[1] ?? 0) || undefined);
  const kleuren = [...new Set(alleBeelden(model).flatMap((b) => [...b.papier.map((p) => p.materiaal.kleur), ...b.delen.flatMap((d) => (d.bekleed ?? []).flatMap((x) => (x.materiaal.soort !== "karton" ? [x.materiaal.kleur] : [])))]))];
  const volgorde = (b: Beeld) => bspStukken(veelhoekenVan(b), b.camera);
  const f = beeldcontrole(model, { r, stappen, staat, vlakken: handleidingVlakken(o, r), tekst: (t) => zinTekst(tk, t), recepten: RECEPTEN, papierKleuren: kleuren }, volgorde, BC.filter((c) => c !== "BC8"));
  // BC8 zoals tests/h25-beeldcontrole-08.zwaar.test.ts: alleen beelden zonder overlap van karton
  const overlap = new Set(bc3(model).filter((x) => x.includes("overlappen")).map((x) => x.split(":")[0]));
  const zonder = { ...model, stappen: model.stappen.map((s) => ({ ...s, beelden: s.beelden.filter((b) => !overlap.has(`beeld ${b.id}`)) })) };
  f.BC8 = bc8(zonder, volgorde, 0.995, 1000);
  for (const c of BC) {
    for (const x of f[c]) {
      const mb = /^beeld (\d+[a-z]+): (.*)$/.exec(x);
      const ms = /^stap (\d+): (.*)$/.exec(x);
      if (mb) voeg(c, mb[1]!, mb[2]!);
      else if (ms) voeg(c, "", ms[2]!, Number(ms[1]));
      else voeg(c, /\((\d+[a-z]+)\)$/.exec(x)?.[1] ?? "", x);
    }
  }
  for (const x of bc16(model)) voeg("BC16", /beeld (\d+[a-z]+)/.exec(x)?.[1] ?? "", x.replace(/^stap \d+ \([^)]*\), beeld \d+[a-z]+: /, ""));
  for (const b of alleBeelden(model)) if (/^h(uitleg|kop)\./.test(b.zin.sleutel)) voeg("reserve", b.id, b.zin.sleutel);

  // ---- 2. de nieuwe controles
  for (const x of a1(model, stappen, r)) voeg("A1", x.beeld, x.waarde, x.stap);

  for (const s of model.stappen) {
    const hs = stappen.find((x) => x.nummer === s.nummer);
    const voor: Staat | undefined = staat[s.nummer - 1];
    const laatste = s.beelden.filter((b) => !b.vanAchter).at(-1);
    for (const b of s.beelden) {
      // A2: panelen per vel
      const perVel = new Map<string, number>();
      for (const p of b.papier) perVel.set(p.id.split(":")[0]!, (perVel.get(p.id.split(":")[0]!) ?? 0) + 1);
      for (const [vel, n] of perVel) if (n > 20) voeg("A2", b.id, `vel ${vel}: ${n} panelen`);

      // A5: zichtbaarheid als een geest afdekt
      const vh = veelhoekenVan(b);
      const doel = new Set((b.doel ?? []).map((d) => `${d.blok}#${d.index}`));
      const isDoel = (v: Veelhoek) => v.actie === true || doel.has(v.id);
      if (vh.some(isDoel) && !b.vanAchter && b.soort !== "snijden") {
        const dicht = zichtDeel(vh.map((v) => (isDoel(v) ? v : { ...v, geest: false })), isDoel, b.camera);
        if (dicht < 0.6) {
          const met = zichtDeel(vh, isDoel, b.camera);
          voeg("A5", b.id, `${Math.round(dicht * 100)} % zichtbaar (met doorzichtige geest: ${Math.round(met * 100)} %)`);
        }
      }

      // A6: lijmsymbool zonder arcering
      if (b.symbolen.some((x) => x.soort === "lijm") && b.lijm.length === 0 && !b.papier.some((p) => p.lijm)) voeg("A6", b.id, `symbool lijm zonder lijmvlak (${b.zin.sleutel})`);

      // A7: geen actiedeel
      const actie = b.delen.some((d) => d.rol === "actie") || b.papier.some((p) => p.actie);
      if (!actie && b.soort !== "controleren" && hs?.soort !== "klaar") voeg("A7", b.id, `geen actiedeel (${b.soort}, ${b.zin.sleutel})`);

      // A8: zin afgekapt of te lang
      const z = b.vanAchter ? tk.t("beeld.zelfdeAchter") : zinTekst(tk, b.zin);
      const k = kaders.get(b.id);
      if (k) {
        const n = breek(z, k.b - 1, BLAD.zin).length;
        if (n > 2) voeg("A8", b.id, `${n} regels (kader ${Math.round(k.b)} mm): "${z}"`);
      }
      const woorden = z.split(/\s+/).length;
      if (woorden > 15) voeg("A8", b.id, `${woorden} woorden: "${z}"`);

      // A9: de tekening vult het tekengebied niet
      if (k && b.schaal) {
        const mp = maatOpPapier(b);
        const tg = tekenGebied({ x: 0, y: 0, b: k.b, h: k.h });
        const vul = Math.max((mp.w * b.schaal) / tg.b, (mp.h * b.schaal) / tg.h);
        if (vul < 0.4) voeg("A9", b.id, `${Math.round(vul * 100)} % van het tekengebied (schaal 1:${Math.round(10 / b.schaal) / 10})`);
      }

      // A10: handeling zonder pijl
      if (b.soort === "vouwen" && b.pijlen.length === 0) voeg("A10", b.id, `vouwen zonder pijl (${b.zin.sleutel})`);
      if ((b.soort === "plaatsen" || b.soort === "schuiven") && b.pijlen.length === 0 && b.richtlijnen.length === 0) voeg("A10", b.id, `${b.soort} zonder pijl en zonder richtlijnen (${b.zin.sleutel})`);

      // A4: een strook die gelegd wordt op een vlak dat al bekleed is
      // (alleen in een beeld waarin de strook gelegd wordt: bij dichtklappen beweegt een strook mee met zijn plaat)
      if (voor && /strook/i.test(b.zin.sleutel)) {
        for (const sch of r.linnenScharnieren ?? []) {
          const [ha, hb] = sch.stroken.map((x) => b.delen.find((d) => d.blok.id === x.id && d.rol === "actie")?.blok);
          if (!ha || !hb) continue;
          [ha, hb].forEach((helft, i) => {
            const plaat = b.delen.find((d) => d.blok.id === sch.platen[i])?.blok;
            if (!plaat) return;
            const index = vlakOnder(helft, plaat);
            const mat = index === undefined ? undefined : voor.materiaal.get(`${plaat.id}#${index}`);
            if (mat) voeg("A4", b.id, `strook ${sch.id} (${sch.zijde}${sch.onderPapier ? ", onder papier" : ""}) ligt op ${plaat.id}, al bekleed in stap ${mat.stap} (${mat.soort}, vlak ${mat.vlak})`);
          });
        }
      }
    }
    // A3: zwevend papier in het laatste beeld van een bekleedstap
    if (hs?.soort === "bekleed" && laatste) {
      const blokken = laatste.delen.filter((d) => d.blok.materiaal === "karton" || isStrook(d.blok)).map((d) => d.vol ?? d.blok);
      for (const p of laatste.papier) {
        if (p.punten.length < 3 || p.geest) continue;
        const deel = gedekt(p.punten, blokken);
        if (deel < 0.9) voeg("A3", laatste.id, `paneel ${p.id} (${p.rol ?? "–"}): ${Math.round(deel * 100)} % op karton, ${Math.round(oppervlak(p.punten))} mm²`);
      }
    }
  }
  // A4 meldt een strook één keer per stap (niet per beeld)
  const gezien = new Set<string>();
  const uniek = regels.filter((x) => {
    if (x.test !== "A4") return true;
    const k = `${x.stap}|${x.waarde}`;
    if (gezien.has(k)) return false;
    gezien.add(k);
    return true;
  });
  const telling: Record<string, number> = {};
  for (const x of uniek) telling[x.test] = (telling[x.test] ?? 0) + 1;
  return { regels: uniek, telling, beelden: alleBeelden(model).length };
}

export function csvRegel(x: Regel): string {
  const q = (s: string | number) => `"${String(s).replace(/"/g, '""')}"`;
  return [x.geval, x.stap, x.beeld, x.test, q(x.waarde), q(x.grens)].join(",");
}
