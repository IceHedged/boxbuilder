// H27.25, LW1–LW4 (bouwplan 0.9, ronde 0.9.2; V327, V330, V331): de losse tussenwand. Een doorlopend schot van de
// methode doorlopend kan los zijn: het schot vervalt, de wand staat tussen twee paar geleiders (GL1) op de wanden aan
// zijn einden en gaat met een lusje van lint (LI2) omhoog uit de doos. Geen DOM.
import { rondKarton } from "../../afronden";
import { vlak, type Bekledingsvlak, type Blokzijde } from "../../bekleding/vlakken";
import { plaat } from "../../bouwstenen/karton";
import { GELEIDER, LINT, LUSJE_LINT, sleufWijdte } from "../../bouwstenen/lint";
import { blokTussen, type Blok3D, type Vec3 } from "../../ruimte";
import type { TemplateResultaat } from "../../templates/type";
import { alleRuimteMaten, type RuimteMaten } from "../cellen";
import { LIPJE } from "../grepen";
import { voegBandToe } from "./klep";
import { GROEP_DEK, GROEP_LIPJE, GROEP_STEUN, letter, type LosseWandSoort } from "./gedeeld";

/** LW2 (V327): de speling van de wand: 0,5 aan elk einde, 1,0 boven (het lusje ligt plat onder een dek). */
export const LOSSE_WAND = { einde: 0.5, boven: 1.0 } as const;

/** LW2: de maat van de losse wand in een ruimte: (de netto lengte − 2 × 0,5 − 2p) × (de netto hoogte − 1,0 − 2p), naar beneden op 0,5. */
export function losseWandMaat(r: Pick<RuimteMaten, "maten" | "Hr">, p: number): { lengte: number; hoogte: number } {
  return { lengte: rondKarton(r.maten.A - 2 * LOSSE_WAND.einde - 2 * p, "in"), hoogte: rondKarton(r.Hr - LOSSE_WAND.boven - 2 * p, "in") };
}

const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

/**
 * LW1–LW3: de losse wanden van alle ruimtes (de doos en de losse bakken). Het doorlopende schot (SL, of ML in een losse
 * bak) vervalt uit de stuklijst, uit 3D en uit het schotpapier; de wand (TW), de geleiders (GW) en het lusje komen erbij.
 * Een wand bij de methode kruis of op een schot dat er niet is: niets (de kaders melden het, LW1).
 */
export function metLosseWanden(r: TemplateResultaat, doos: RuimteMaten, t: number, p: number): TemplateResultaat {
  const ruimtes = alleRuimteMaten(doos).filter((x) => x.bron.losseWanden?.length && x.maten.methode === "doorlopend");
  if (ruimtes.length === 0) return r;
  let blokken = [...r.blokken];
  const karton = r.karton.map((k) => ({ ...k }));
  let bekleding = [...r.bekleding];
  const lades = [...(r.lades ?? [])];
  const band = (r.band ?? []).map((b) => ({ ...b }));
  const soorten: LosseWandSoort[] = [];
  const sleuf = sleufWijdte(t, p);
  for (const ru of ruimtes) {
    // de gastheer: de doos ("bak"), of de losse bak waarvan deze ruimte de binnenkant is
    const gastheer = ru.pad === "" ? "bak" : (r.modulair?.bakken.find((b) => b.exemplaren.some((e) => e.pad === ru.pad))?.id ?? "bak");
    const { lengte: L, hoogte: H } = losseWandMaat(ru, p);
    for (const i of [...new Set(ru.bron.losseWanden!)].sort((a, b) => a - b)) {
      const schot = blokken.find((b) => b.groep === "schot" && b.segment === ru.segment && b.greep?.soort === "rij" && b.greep.na === i);
      if (!schot) continue;
      // de assen: A langs het schot, B dwars erop (schotBlokken: richting lengte → A = x, B = z)
      const aA = ru.maten.richting === "lengte" ? 0 : 2;
      const aB = 2 - aA;
      const a0 = schot.min[aA]!;
      const a1 = schot.max[aA]!;
      const midden = (schot.min[aB]! + schot.max[aB]!) / 2;
      const vloer = schot.min[1]!;
      const punt = (a: number, b: number, y: number): Vec3 => (aA === 0 ? [a, y, b] : [b, y, a]);
      // 1. het schot vervalt: uit 3D, de stuklijst en het schotpapier
      blokken = blokken.filter((b) => b !== schot);
      const regel = karton.find((k) => k.code === schot.code);
      if (regel) regel.aantal -= 1;
      bekleding = bekleding
        .map((v): Bekledingsvlak => {
          if (!v.blokken.some((b) => b.id === schot.id)) return v;
          const schotten = v.extra?.schotten?.map((x) => (x.code === schot.code ? { ...x, aantal: x.aantal - 1 } : x)).filter((x) => x.aantal > 0);
          return { ...v, blokken: v.blokken.filter((b) => b.id !== schot.id), ...(v.extra?.schotten ? { extra: { ...v.extra, schotten: schotten! } } : {}) };
        })
        .filter((v) => v.blokken.length > 0 || !(v.extra?.schotten && v.extra.schotten.length === 0));
      // 2. de soort (gelijke wanden van één gastheer zijn één onderdeel)
      let soort = soorten.find((s) => s.gastheer === gastheer && s.lengte === L && s.hoogte === H);
      if (!soort) {
        const k = soorten.length + 1;
        soort = { id: `losseWand${k > 1 ? k : ""}`, code: `TW${k}`, gastheer, lengte: L, hoogte: H, sleuf: r6(sleuf), geleiders: { id: `geleider.losseWand${k > 1 ? k : ""}`, code: `GW${k}`, lengte: H, breedte: GELEIDER.breedte, aantal: 0 }, exemplaren: [] };
        soorten.push(soort);
      }
      const e = soort.exemplaren.length;
      // 3. de wand (LW2): midden op de plaats van het schot, karton op de beklede bodem + p
      const am = (a0 + a1) / 2;
      const y0 = vloer + p;
      const wand = blokTussen(`${soort.code}${letter(e)}`, soort.code, GROEP_DEK, punt(am - L / 2, midden - t / 2, y0), punt(am + L / 2, midden + t / 2, y0 + H));
      // 4. de geleiders (GL1): op elke wand aan een einde twee stroken van 5, met de sleuf (t + 2p + 0,5) ertussen
      const geleiders: Blok3D[] = [];
      for (const [ga, gb] of [[a0 + p, a0 + p + t], [a1 - p - t, a1 - p]] as const)
        for (const z of [-1, 1]) {
          const b0 = midden + z * (sleuf / 2 + p);
          const b1 = b0 + z * GELEIDER.breedte;
          const g = blokTussen(`${soort.geleiders.code}${letter(soort.geleiders.aantal + geleiders.length)}`, soort.geleiders.code, GROEP_STEUN, punt(ga, Math.min(b0, b1), vloer), punt(gb, Math.max(b0, b1), vloer + H));
          geleiders.push(g);
        }
      // 5. het lusje van lint (LI2) midden op de bovenrand: 10 gelijmd op de ene zijde, over de rand, het vrije deel aan
      // de andere zijde (zoals het lipje, V64)
      const d = 2 * LINT.dikte;
      const top = y0 + H;
      const lid = (deel: string) => `lusjeLint.${wand.id}.${deel}`;
      const lus = (deel: string, b: [number, number], y: [number, number]): Blok3D => ({
        ...blokTussen(lid(deel), "lusjeLint", GROEP_LIPJE, punt(am - LUSJE_LINT.breedte / 2, Math.min(...b), y[0]), punt(am + LUSJE_LINT.breedte / 2, Math.max(...b), y[1])),
        materiaal: "papier",
        volgt: wand.id,
      });
      const vrij = Math.max(0, LUSJE_LINT.vrij - (t + 2 * p));
      const lusje = [
        lus("onder", [midden - t / 2, midden - t / 2 - d], [top - LUSJE_LINT.lijm, top]),
        lus("rand", [midden - t / 2 - p - d, midden + t / 2 + p + d], [top + p, top + p + d]),
        lus("boven", [midden + t / 2 + p, midden + t / 2 + p + d], [top - vrij, top]),
      ];
      blokken.push(wand, ...geleiders, ...lusje);
      soort.geleiders.aantal += geleiders.length;
      // LW3: de wand gaat recht omhoog uit de doos, over haar hele hoogte + 15 (V74), na het deksel (MR29)
      lades.push({ id: `losseWand.${ru.segment}.${i}`, blokken: [wand.id, ...lusje.map((b) => b.id)], richting: [0, 1, 0], afstand: r6(H + LIPJE.vrij), zonderLusje: true, naDeksel: true });
      soort.exemplaren.push({ segment: ru.segment, wand: i, blok: wand.id, blokken: [wand.id, ...lusje.map((b) => b.id)], geleiders: geleiders.map((g) => g.id), lusje: lusje[0]!.id, schot: schot.id });
    }
  }
  for (const s of soorten) {
    const n = s.exemplaren.length;
    const ids = s.exemplaren.map((x) => x.blok);
    const groot = s.exemplaren.length && blokken.find((b) => b.id === ids[0])!;
    // de grote zijden van de wand: achter en voor (richting lengte) of links en rechts
    const langsX = groot && groot.max[0] - groot.min[0] > groot.max[2] - groot.min[2];
    // LI2: het lusje is gelijmd onder het papier van de onderzijde (de tegenzijde); het zit aan de kant − t/2 (achter
    // of links), dus de eerste zijde is voor of rechts
    const [z1, z2] = langsX ? (["voor", "achter"] as const) : (["rechts", "links"] as const);
    // LW2, V329, BK3: aan beide zijden en de randen bekleed (zoals een dek, DK9): de eerste zijde met een omslag van 15,
    // de andere zijde een spiegel 2 binnen de rand
    karton.push({ ...plaat(s.code, s.lengte, s.hoogte, "in"), aantal: n });
    karton.push({ ...plaat(s.geleiders.code, s.geleiders.lengte, s.geleiders.breedte, "in"), aantal: s.geleiders.aantal });
    const randen = ["boven", "onder", ...(langsX ? (["links", "rechts"] as const) : (["achter", "voor"] as const))] as const;
    bekleding.push(
      vlak(`${s.id}.zijde`, "binnen", "vrij-plaat", { Lo: s.lengte, Wo: t, Ho: s.hoogte }, ids.map((b) => ({ id: b, zijde: "buiten" as const, alleen: [z1, ...randen] })), "plaatBekleden", {
        randen: { boven: "omslag", onder: "omslag" },
        extra: { plaat: { lengte: s.lengte, breedte: s.hoogte } },
      }),
      vlak(`${s.id}.tegenzijde`, "binnen", "vrij-plaat", { Lo: s.lengte - 4, Wo: t, Ho: s.hoogte - 4 }, ids.map((b) => ({ id: b, zijde: "buiten" as const, alleen: [z2] })), "plaatBekleden", {
        extra: { plaat: { lengte: s.lengte - 4, breedte: s.hoogte - 4, omslag: 0 } },
      }),
    );
    // GL1: de geleiders bekleed als een steun (MR2): rondom, behalve de zijde tegen de wand
    const ge = s.exemplaren.flatMap((x) => x.geleiders.map((id): Blokzijde => {
      const b = blokken.find((y) => y.id === id)!;
      const tegen = langsX ? (b.min[0] < (groot ? groot.min[0] : 0) ? "links" : "rechts") : b.min[2] < (groot ? groot.min[2] : 0) ? "achter" : "voor";
      return { id, zijde: "buiten", alleen: (["links", "rechts", "voor", "achter", "boven"] as const).filter((z) => z !== tegen) };
    }));
    bekleding.push(
      vlak(`${s.id}.geleiders`, "schotten", "schotpapier", { Lo: s.geleiders.lengte, Wo: t + 2 * p, Ho: s.geleiders.breedte }, ge, "schottenBekleden", {
        zichtbaar: "open",
        extra: { schotten: [{ code: s.geleiders.code, lengte: s.geleiders.lengte + 2 * 8, breedte: 2 * s.geleiders.breedte + t, aantal: s.geleiders.aantal }] },
      }),
    );
    // LI2: het lusje van lint in de stuklijst
    voegBandToe({ band }, "lusjeLint", LUSJE_LINT.lengte, LUSJE_LINT.breedte, n);
  }
  return {
    ...r,
    karton: karton.filter((k) => k.aantal > 0),
    blokken,
    bekleding,
    ...(lades.length ? { lades } : {}),
    ...(band.length ? { band } : {}),
    modulair: { ...(r.modulair ?? { bakken: [], steunen: [], cellen: [] }), ...(soorten.length ? { losseWanden: soorten } : {}) },
  };
}
