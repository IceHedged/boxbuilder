// H27, KP2–KP9 (bouwplan 0.8.7 HS10, uit modules.ts): de dekseltjes en kleppen, met hun linnen scharnier. Geen DOM.
import { binnen, vlak } from "../../bekleding/vlakken";
import { plaat } from "../../bouwstenen/karton";
import { schotDikte } from "../../bouwstenen/schotten";
import { blokTussen, type Blok3D, type Vec3 } from "../../ruimte";
import { STROOK_PER_KANT, type LinnenScharnier } from "../../scharnieren";
import { type CelMaten } from "../cellen";
import type { Kant } from "../boom";
import { dekGreep, knopMaat, LIPJE } from "../grepen";
import { type Steun } from "../steun";
import { knopBlok, lipjeBlokken, voegKnopToe } from "./greep";
import { steunRechthoek } from "./drager";
import { GROEP_DEK, GROEP_STEUN, type KlepPlaats, type KlepSoort, type ModuleDelen, TEGENOVER, letter } from "./gedeeld";

/** KP2–KP7 (bouwplan 0.8.6): een cel met een dekseltje of een klep, met de steunen van haar vak. */
export interface KlepCel {
  cel: CelMaten;
  vak: number;
  oorsprong: Vec3;
  gast: number;
  rect: { x: number; y: number; b: number; h: number };
  steunen: Steun[];
  /** MR1: de hoogte van de ruimte (van de beklede bodem tot de bovenrand van de wand). */
  Hr: number;
}

/** KP7: de draaias van een klep per scharnierzijde: de vrije rand gaat omhoog (rechterhand-regel). */
const KLEP_AS: Record<Kant, Vec3> = { achter: [-1, 0, 0], voor: [1, 0, 0], links: [0, 0, 1], rechts: [0, 0, -1] };

/** KP7 (bouwplan 0.8.6): de klep draait van 0 tot ten minste 100°. */
export const KLEP_HOEK = (100 * Math.PI) / 180;

/**
 * KP7, KP8 (voorstel, open vraag na stap F): de hoek tot waar een klep vrij draait. Voorbij 90° kantelt de klep naar de
 * wand aan de scharnierzijde; ligt de bovenrand van de wand `H` boven de as (KP8: een klep met een knop onder een
 * deksel ligt knophoogte + 1 lager), dan rust de beklede klep (dikte `T`, spleet `g` tot de beklede wand) eerder tegen
 * die rand: g·cos δ − T = H·sin δ. Ten hoogste 100° (KP7), ten minste 90°; 1° marge voor de botscontrole (KB1).
 */
export function klepHoek(H: number, g: number, T: number): number {
  const R = Math.hypot(g, H);
  const delta = T < R ? Math.acos(T / R) - Math.atan2(H, g) : 0;
  const graden = Math.min(100, Math.max(90, 90 + (delta * 180) / Math.PI - 1));
  return (graden * Math.PI) / 180;
}

/**
 * H27, KP2–KP7, GP1–GP4 (bouwplan 0.8.6): de dekseltjes en kleppen. Het karton (DK6, KP3) en de deksteunen (DK5, KP5,
 * KP8) komen uit cellen.ts. Een dekseltje ligt midden in zijn vak; een klep ligt aan de scharnierzijde op de spleet
 * g = t + 1 (H11.3). Het dek ligt op de beklede deksteunen (hun bovenkant + 2p). Gelijke dekseltjes of kleppen zijn één
 * soort (× n). De scharniersteun (KP4) hoort bij de klep; het linnen ligt onder het papier van de onderzijde (KP6).
 */
export function bouwKleppen(cellen: KlepCel[], uit: ModuleDelen, gastId: (g: number) => string, t: number, p: number): void {
  if (cellen.length === 0) return;
  const ts = schotDikte(t, p);
  const deksteunen = (c: KlepCel) => c.steunen.filter((s) => s.niveau === c.cel.niveau + 1);
  const groepen: { sleutel: string; cellen: KlepCel[] }[] = [];
  for (const c of cellen) {
    const d = c.cel.bron.dek!;
    const pl = c.cel.dek!.plaat;
    const ks = deksteunen(c).find((s) => s.scharnier);
    const sleutel = [d.soort, c.gast, pl.lengte, pl.breedte, dekGreep(d.greep), d.soort === "klep" ? (d.kant ?? "achter") : "", JSON.stringify(knopMaat(d.knop)), ks ? `${ks.lengte}×${ks.hoogte}×${!!ks.richel}` : ""].join("|");
    const g = groepen.find((x) => x.sleutel === sleutel);
    if (g) g.cellen.push(c);
    else groepen.push({ sleutel, cellen: [c] });
  }
  const aantal = { los: groepen.filter((g) => g.cellen[0]!.cel.bron.dek!.soort === "los").length, klep: groepen.filter((g) => g.cellen[0]!.cel.bron.dek!.soort === "klep").length };
  const nr = { los: 0, klep: 0, ks: 0 };
  for (const g of groepen) {
    const eerste = g.cellen[0]!;
    const bron = eerste.cel.bron.dek!;
    const soortNaam = bron.soort === "klep" ? "klep" : "los";
    const k = ++nr[soortNaam];
    const id = `${bron.soort === "klep" ? "klep" : "dekseltje"}${aantal[soortNaam] > 1 ? k : ""}`;
    const code = `${bron.soort === "klep" ? "KL" : "DS"}${k}`;
    const pl = eerste.cel.dek!.plaat;
    const L = pl.lengte;
    const B = pl.breedte;
    const n = g.cellen.length;
    const greep = dekGreep(bron.greep);
    const knop = greep === "knop" ? knopMaat(bron.knop) : undefined;
    const kant: Kant | undefined = bron.soort === "klep" ? (bron.kant ?? "achter") : undefined;
    const ks0 = deksteunen(eerste).find((s) => s.scharnier);
    const ksCode = ks0 ? `KS${++nr.ks}` : undefined;
    // KP4, BB8: de strook = de spleet tussen klep en scharniersteun (g − ts) + 2 × 10; lengte = de klep − 4
    const langsX = kant === "achter" || kant === "voor";
    const linnen = kant ? { breedte: t + 1 - ts + 2 * STROOK_PER_KANT, lengte: (langsX ? L : B) - 4 } : undefined;
    const soort: KlepSoort = {
      id,
      soort: bron.soort as KlepSoort["soort"],
      gastheer: gastId(eerste.gast),
      code,
      lengte: L,
      breedte: B,
      greep,
      ...(kant ? { kant } : {}),
      ...(ks0 && ksCode ? { scharniersteun: { code: ksCode, lengte: ks0.lengte, hoogte: ks0.hoogte, richel: !!ks0.richel, ...(ks0.richel ? { mal: ks0.voet } : {}) } } : {}),
      ...(linnen ? { linnen } : {}),
      ...(knop ? { knop } : {}),
      exemplaren: [],
    };
    const plaatIds: string[] = [];
    const ksIds: string[] = [];
    g.cellen.forEach((c, e) => {
      const dm = c.cel.dek!;
      const o = c.oorsprong;
      const R = c.rect;
      const sp = dm.plaat.spleet;
      // KP3: een klep ligt aan de scharnierzijde op de spleet; anders (en langs het scharnier) midden in het vak
      const x0 = kant === "links" ? R.x + sp.links + p : kant === "rechts" ? R.x + R.b - sp.rechts - p - L : R.x + (R.b - L) / 2;
      const z0 = kant === "achter" ? R.y + sp.achter + p : kant === "voor" ? R.y + R.h - sp.voor - p - B : R.y + (R.h - B) / 2;
      const X0 = o[0] + x0;
      const Z0 = o[2] + z0;
      const y0 = o[1] + dm.basis + dm.top + 2 * p;
      const blok = `${code}${letter(e)}`;
      const plaatBlok = blokTussen(blok, code, GROEP_DEK, [X0, y0, Z0], [X0 + L, y0 + t, Z0 + B]);
      // DK10, KP5: de deksteunen waarop het dek rust (de bovenkant van hun papier onder het papier van het dek)
      const dragers = uit.blokken
        .filter((z) => (z.groep === GROEP_STEUN || z.groep === "schot") && Math.abs(z.max[1] + 2 * p - y0) < 1e-6)
        .filter((z) => z.max[0] > X0 - p && z.min[0] < X0 + L + p && z.max[2] > Z0 - p && z.min[2] < Z0 + B + p)
        .map((z) => z.id);
      uit.blokken.push(plaatBlok);
      plaatIds.push(blok);
      const blokken = [blok];
      const plaats: KlepPlaats = { pad: c.cel.pad, vak: c.vak, niveau: c.cel.niveau + 1, blok, blokken, dragers };
      // KP4: de scharniersteun, op de plaats van een steun aan de scharnierzijde (MR2, MR12)
      const ks = deksteunen(c).find((s) => s.scharnier);
      let ksBlok: Blok3D | undefined;
      if (ks && ksCode) {
        const [a, b, cz, dz] = steunRechthoek(ks, R, t, p);
        ksBlok = blokTussen(`${ksCode}${letter(e)}`, ksCode, GROEP_STEUN, [o[0] + a, o[1] + ks.basis + ks.voet, o[2] + cz], [o[0] + b, o[1] + ks.basis + ks.voet + ks.hoogte, o[2] + dz]);
        uit.blokken.push(ksBlok);
        ksIds.push(ksBlok.id);
        blokken.push(ksBlok.id);
        plaats.scharniersteun = ksBlok.id;
      }
      // GP2, KP3: het lipje in het midden van de vrije rand. Een klep: tegenover het scharnier. Een dekseltje: de eerste
      // rand (voor, rechts, achter, links) zonder deksteun.
      const vrij: Kant = kant ? TEGENOVER[kant] : ((["voor", "rechts", "achter", "links"] as const).find((z) => !deksteunen(c).some((s) => s.zijde === z)) ?? "voor");
      if (greep === "lipje") blokken.push(...lipjeBlokken(plaatBlok, vrij, t, p, uit));
      // GP4: de knop op de bovenzijde: een dekseltje in het midden; een klep midden langs het scharnier, 15 van de vrije
      // rand (zoals de vrije lengte van het lipje)
      if (knop) {
        const mx = (X0 + X0 + L) / 2;
        const mz = (Z0 + Z0 + B) / 2;
        const afstand = LIPJE.vrij;
        const midden: [number, number] = !kant ? [mx, mz] : vrij === "voor" ? [mx, Z0 + B - afstand] : vrij === "achter" ? [mx, Z0 + afstand] : vrij === "rechts" ? [X0 + L - afstand, mz] : [X0 + afstand, mz];
        const kb = knopBlok(`knop.${blok}`, [midden[0], y0 + t + p, midden[1]], 1, 1, knop, blok);
        uit.blokken.push(kb);
        blokken.push(kb.id);
      }
      if (kant && ksBlok && linnen) {
        // KP7: de as langs de onderrand van de klep aan de scharnierzijde (boven de scharniersteun)
        const as = KLEP_AS[kant];
        const punt: Vec3 = kant === "achter" ? [X0 + L / 2, y0 - p, Z0 - p] : kant === "voor" ? [X0 + L / 2, y0 - p, Z0 + B + p] : kant === "links" ? [X0 - p, y0 - p, Z0 + B / 2] : [X0 + L + p, y0 - p, Z0 + B / 2];
        const draai = `klep.${c.cel.pad}`;
        // KP7: tot 100°; KP8 (voorstel): een klep die lager ligt voor haar knop, tot zij tegen de bovenrand van de wand
        // rust (de wand: Hr boven de beklede bodem, met het papier over de rand)
        const hoek = dm.verlaagd ? klepHoek(o[1] + c.Hr + p - (y0 - p), t + 1, t + 2 * p) : KLEP_HOEK;
        uit.scharnieren.push({ id: draai, blokken: [blok], punt, as, hoek, volgorde: 0, module: true });
        // KP4: de strook linnen: 10 onder de klep (onder het papier van de onderzijde, KP6), de spleet, en 10 op de
        // binnenkant van de scharniersteun
        uit.linnenScharnieren.push(klepStrook(`${id}.scharnier${e ? `.${e + 1}` : ""}`, `${id}.linnen`, plaatBlok, ksBlok, kant, linnen, { punt, richting: as.map(Math.abs) as Vec3 }, draai, t + 1 - ts, p));
      } else {
        // KP2, MR29: een dekseltje gaat recht omhoog, na het deksel of de kast, tot boven de bovenrand van de wand
        const boven = o[1] + c.Hr;
        uit.lades.push({ id: `dekseltje.${c.cel.pad}`, blokken: [...blokken], richting: [0, 1, 0], afstand: boven - (y0 - p) + LIPJE.vrij, zonderLusje: true, naDeksel: true });
      }
      soort.exemplaren.push(plaats);
    });
    // DK6, KP3: het karton van het dek; KP4: de scharniersteun (MR2: lengte × hoogte)
    uit.karton.push({ ...plaat(code, L, B, "in"), exact: pl.exact, aantal: n });
    if (ks0 && ksCode) uit.karton.push({ ...plaat(ksCode, ks0.lengte, ks0.hoogte, "in"), exact: { lengte: ks0.vrij, breedte: ks0.hoogte }, aantal: n });
    // DK9, KP6: aan beide zijden bekleed (vrij-plaat, BK3): de bovenzijde met een omslag van 15; de onderzijde een spiegel
    // 2 binnen de rand, ná het linnen en het lipje (fase binnen)
    uit.bekleding.push(
      vlak(`${id}.boven`, "binnen", "vrij-plaat", { Lo: L, Wo: t, Ho: B }, plaatIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["boven", "links", "rechts", "achter", "voor"] })), "plaatBekleden", {
        randen: { boven: "omslag", onder: "omslag" },
        extra: { plaat: { lengte: L, breedte: B } },
      }),
      vlak(`${id}.onderzijde`, "binnen", "vrij-plaat", { Lo: L - 4, Wo: t, Ho: B - 4 }, plaatIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["onder"] })), "plaatBekleden", {
        extra: { plaat: { lengte: L - 4, breedte: B - 4, omslag: 0 } },
      }),
    );
    // KP4, MR2: de scharniersteun bekleed als een schot (H11.2), vóór hij op het linnen komt
    if (ks0 && ksCode) {
      uit.bekleding.push(
        vlak(`${id}.scharniersteun`, "schotten", "schotpapier", { Lo: ks0.lengte, Wo: ts, Ho: ks0.hoogte }, ksIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
          zichtbaar: "open",
          extra: { schotten: [{ code: ksCode, lengte: ks0.lengte + 2 * 8, breedte: 2 * ks0.hoogte + t, aantal: n }] },
        }),
      );
      // DR4: een scharniersteun die een richel is, gaat op de mal (zoals de richels)
      if (ks0.richel) {
        const mal = uit.hulpmiddelen.find((h) => h.code === "mal" && h.breedte === ks0.voet);
        if (!mal) uit.hulpmiddelen.push({ code: "mal", lengte: ks0.lengte, breedte: ks0.voet, aantal: 1 });
        else mal.lengte = Math.min(mal.lengte, ks0.lengte);
      }
    }
    // KP4, KP6: de strook linnen van deze klep (× n) op de pagina Linnen; een eigen vlak per soort, zodat de stap
    // "klep en scharniersteun op het linnen" bij de klep hoort
    if (linnen) uit.bekleding.push(vlak(`${id}.linnen`, "kast", "binnenlinnen", { Lo: 0, Wo: 0, Ho: 0 }, [], "plaatBekleden", { zichtbaar: "open", extra: { stroken: [{ code: `${id}.scharnier`, breedte: linnen.breedte, lengte: linnen.lengte, aantal: n }] } }));
    // GP2: het lipje (linnen 15 × 60) in de stuklijst; GP4: de knop bij de hulpmiddelen
    if (greep === "lipje") {
      const band = uit.band.find((b) => b.code === "lipje");
      if (band) band.aantal += n;
      else uit.band.push({ code: "lipje", lengte: LIPJE.lengte, breedte: LIPJE.breedte, aantal: n });
    }
    if (knop) voegKnopToe(uit, knop, n);
    (uit.plan.kleppen ??= []).push(soort);
  }
}

/**
 * KP4 (bouwplan 0.8.6): de strook linnen van een klep: 10 op de onderzijde van de klep vanaf de scharnierrand, over de
 * spleet, en 10 op de binnenkant van de scharniersteun vanaf zijn bovenkant. Lengte = de klep − 4, midden langs de as.
 */
function klepStrook(id: string, vlakId: string, klep: Blok3D, steun: Blok3D, kant: Kant, maat: { breedte: number; lengte: number }, as: { punt: Vec3; richting: Vec3 }, draai: string, spleet: number, p: number): LinnenScharnier {
  const D = 0.4;
  const langsX = kant === "achter" || kant === "voor";
  const lg = langsX ? 0 : 2;
  const dw = langsX ? 2 : 0;
  const m = (klep.min[lg] + klep.max[lg]) / 2;
  const naarBinnen = kant === "achter" || kant === "links" ? 1 : -1;
  const rand = naarBinnen > 0 ? klep.min[dw] : klep.max[dw];
  const op = STROOK_PER_KANT;
  // op de klep: onder de plaat, vanaf de rand (+ de helft van de spleet over de rand) 10 de klep in
  const kMin: Vec3 = [0, klep.min[1] - D, 0];
  const kMax: Vec3 = [0, klep.min[1], 0];
  kMin[lg] = m - maat.lengte / 2;
  kMax[lg] = m + maat.lengte / 2;
  const k0 = rand - naarBinnen * (p + spleet / 2);
  const k1 = rand + naarBinnen * op;
  kMin[dw] = Math.min(k0, k1);
  kMax[dw] = Math.max(k0, k1);
  // op de scharniersteun: de binnenkant (naar de cel), de bovenste 10; op het karton, zoals op de klep (het papier van de
  // steun is in 3D geen blok; BC15, SN5: de strook ligt binnen 0,1 op zijn plaat)
  const binnen = naarBinnen > 0 ? steun.max[dw] : steun.min[dw];
  const sMin: Vec3 = [0, steun.max[1] - op, 0];
  const sMax: Vec3 = [0, steun.max[1] + p, 0];
  sMin[lg] = m - maat.lengte / 2;
  sMax[lg] = m + maat.lengte / 2;
  sMin[dw] = Math.min(binnen, binnen + naarBinnen * D);
  sMax[dw] = Math.max(binnen, binnen + naarBinnen * D);
  const strook = (sid: string, min: Vec3, max: Vec3, volgt: string): Blok3D => ({ id: sid, code: "scharnier", groep: "scharnier-binnen", materiaal: "papier", min, max, volgt });
  return {
    id,
    platen: [klep.id, steun.id],
    zijde: "binnen",
    breedte: maat.breedte,
    lengte: maat.lengte,
    apart: true,
    vlak: vlakId,
    stap: "plaatBekleden",
    as,
    draai,
    spleet,
    stroken: [strook(`${id}:a`, kMin, kMax, klep.id), strook(`${id}:b`, sMin, sMax, steun.id)],
  };
}
