// H27, DT1–DT7 (bouwplan 0.8.7 HS10, uit modules.ts): de deurtjes, met hun linnen en hun aanslag. Geen DOM.
import { binnen, buiten, vlak } from "../../bekleding/vlakken";
import { plaat } from "../../bouwstenen/karton";
import { schotDikte } from "../../bouwstenen/schotten";
import { blokTussen, prismaBlok, vlakAssen, type Blok3D, type Vec3 } from "../../ruimte";
import type { Punt2 } from "../../bouwstenen/karton";
import { klepDeel, magneetRand } from "../../bouwstenen/magneet";
import type { ModuleMagneet } from "../boom";
import { moduleMagneet } from "./vanger";
import { STROOK_PER_KANT } from "../../scharnieren";
import { deurSpleet, type CelMaten, type RuimteMaten } from "../cellen";
import type { DeurScharnier, Kant } from "../boom";
import { dekGreep, knopMaat, LIPJE } from "../grepen";
import { rondKarton } from "../../afronden";
import { knopBlok, voegKnopToe } from "./greep";
import { klepstopPlan, voegBandToe } from "./klep";
import { LINT } from "../../bouwstenen/lint";
import { type DeurSoort, GROEP_AANSLAG, GROEP_DEK, GROEP_LIPJE, type ModuleDelen, TEGENOVER, letter } from "./gedeeld";

/** DT1–DT7 (bouwplan 0.8.6): een cel van de doos met een deurtje. */
export interface DeurCel {
  cel: CelMaten;
  vak: number;
  oorsprong: Vec3;
  netto: RuimteMaten["netto"];
}

/** DT7 (bouwplan 0.8.6): het deurtje draait naar buiten van 0 tot ten minste 110° (INV5, KB). */
export const DEUR_HOEK = (110 * Math.PI) / 180;

/** DT5 (voorstel, besluit V23): de aanslag is 10 breed; 5 ervan ligt voor de opening. */
export const AANSLAG = { breedte: 10, voor: 5 } as const;

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/** H1, bakBlokken: de wandplaat van de basisdoos per kant (zoals WAND in bouw.ts). */
const WANDPLAAT: Record<Kant, string> = { achter: "B1", voor: "B2", links: "C1", rechts: "C2" };

/** VL1: de twee zijden langs een wand (de zijranden van een valklep in die wand). */
const LANGS: Record<Kant, readonly ["links", "rechts"] | readonly ["achter", "voor"]> = { voor: ["links", "rechts"], achter: ["links", "rechts"], links: ["achter", "voor"], rechts: ["achter", "voor"] };

/** De richting naar buiten van een wand. */
const NAAR_BUITEN: Record<Kant, Vec3> = { voor: [0, 0, 1], achter: [0, 0, -1], links: [-1, 0, 0], rechts: [1, 0, 0] };

/**
 * MD15: een punt op een wandplaat van de basisdoos in de wereld. X langs de wand vanaf de linkerrand van buiten gezien,
 * Y vanaf de onderrand, D de diepte vanaf de buitenkant van het karton naar binnen. `o` = de hoek links achter van de
 * netto ruimte, op de beklede bodem; B ligt over de kopse kanten van C (H1), de bodem tussen de wanden.
 */
function opWand(kant: Kant, o: Vec3, netto: RuimteMaten["netto"], t: number, p: number): (X: number, Y: number, D: number) => Vec3 {
  const y0 = o[1] - p - t;
  if (kant === "voor") return (X, Y, D) => [o[0] - p - t + X, y0 + Y, o[2] + netto.breedte + p + t - D];
  if (kant === "achter") return (X, Y, D) => [o[0] + netto.lengte + p + t - X, y0 + Y, o[2] - p - t + D];
  if (kant === "links") return (X, Y, D) => [o[0] - p - t + D, y0 + Y, o[2] - p + X];
  return (X, Y, D) => [o[0] + netto.lengte + p + t - D, y0 + Y, o[2] + netto.breedte + p - X];
}

/**
 * H27.25, DH1: een punt op een schot met een deurtje, zoals `opWand`: X langs het schot vanaf links gezien vanuit de cel
 * ervoor (de "buitenkant"), Y vanaf de beklede bodem (de onderkant van het schot), D vanaf de kant van de cel ervoor
 * naar de cel achter het schot.
 */
function opSchot(kant: Kant, o: Vec3, s: NonNullable<NonNullable<CelMaten["deur"]>["schot"]>, t: number): (X: number, Y: number, D: number) => Vec3 {
  if (kant === "voor") return (X, Y, D) => [o[0] + s.a0 + X, o[1] + Y, o[2] + s.midden + t / 2 - D];
  if (kant === "achter") return (X, Y, D) => [o[0] + s.a1 - X, o[1] + Y, o[2] + s.midden - t / 2 + D];
  if (kant === "links") return (X, Y, D) => [o[0] + s.midden - t / 2 + D, o[1] + Y, o[2] + s.a0 + X];
  return (X, Y, D) => [o[0] + s.midden + t / 2 - D, o[1] + Y, o[2] + s.a1 - X];
}

/** H27.25, DH4 (V326): een deurtje in een schot draait tot 90° (verder raakt het de wand of de steun naast het scharnier). */
export const DEUR_SCHOT_HOEK = Math.PI / 2;

/** Het blok tussen twee hoeken (in de assen van de wand), in de wereld. */
function wandBlok(w: (X: number, Y: number, D: number) => Vec3, id: string, code: string, groep: string, X: [number, number], Y: [number, number], D: [number, number]): Blok3D {
  const a = w(X[0], Y[0], D[0]);
  const b = w(X[1], Y[1], D[1]);
  return blokTussen(id, code, groep, [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])]);
}

/**
 * DT5, V23: de aanslag in de assen van de wand. De vrije rand ± 5 (5 voor de opening, 5 op de wand); aan de kant van de
 * wand stopt zij tegen de rand van de cel (een steun of een schot daar). Naar beneden op 0,5, vast aan de kant van de
 * opening. Voorbeeld: vrije rand 236, de cel tot 239,4: 239,4 − 231 = 8,4 → 8 × 56. V117: zonder wand eronder tegen de
 * rand van de cel.
 */
export function aanslagVan(d: NonNullable<CelMaten["deur"]>): { X: [number, number]; Y?: [number, number]; exact: { lengte: number; breedte: number }; lengte: number; hoogte: number } {
  const gb = d.gebied;
  // H27.25, VL1: bij een valklep ligt de aanslag langs de vrije rand (boven bij scharnier onder, onder bij boven), over
  // de breedte van de opening
  if (d.bron.scharnier === "onder" || d.bron.scharnier === "boven") {
    const onder = d.bron.scharnier === "onder";
    const e = onder ? gb.y1 : gb.y0;
    const [b0, b1] = onder ? [e - AANSLAG.voor, Math.min(e + AANSLAG.breedte - AANSLAG.voor, d.ruw.y1)] : [Math.max(e - (AANSLAG.breedte - AANSLAG.voor), d.ruw.y0), e + AANSLAG.voor];
    const exact = { lengte: gb.x1 - gb.x0, breedte: b1 - b0 };
    const lengte = rondKarton(exact.lengte, "in");
    const hoogte = rondKarton(exact.breedte, "in");
    const Y: [number, number] = onder ? [b0, b0 + hoogte] : [b1 - hoogte, b1];
    return { X: [gb.x0, gb.x0 + lengte], Y, exact, lengte, hoogte };
  }
  const links = d.bron.scharnier !== "rechts";
  const e = links ? gb.x1 : gb.x0;
  const [a0, a1] = links ? [e - AANSLAG.voor, Math.min(e + AANSLAG.breedte - AANSLAG.voor, d.ruw.x1)] : [Math.max(e - (AANSLAG.breedte - AANSLAG.voor), d.ruw.x0), e + AANSLAG.voor];
  const exact = { lengte: a1 - a0, breedte: gb.y1 - gb.y0 };
  const lengte = rondKarton(exact.lengte, "in");
  const hoogte = rondKarton(exact.breedte, "in");
  // V117 (stap M, voorstel): ligt er na het afronden niets van de aanslag op de wand (de opening loopt tot bijna aan een
  // schot of steun), dan ligt zij tegen de rand van de cel: het schot of de steun is haar lijmvlak (DT5). Een spleet van
  // ten hoogste 0,1 is al contact (O16): dan blijft zij vast aan de kant van de opening
  const opWand = lengte > AANSLAG.voor + 1e-9;
  const spleet = links ? d.ruw.x1 - (a0 + lengte) : a1 - lengte - d.ruw.x0;
  if (!opWand && spleet > 0.1 + 1e-6) return { X: links ? [d.ruw.x1 - lengte, d.ruw.x1] : [d.ruw.x0, d.ruw.x0 + lengte], exact, lengte, hoogte };
  return { X: links ? [a0, a0 + lengte] : [a1 - lengte, a1], exact, lengte, hoogte };
}

/**
 * MG24, V152 (bouwplan 0.8.7, stap I): de aanslag met een magneet: één plaat, met een uitstek van (grootste maat + 10)
 * hoog, in de hoogte in het midden van het deurtje. Voor de opening ligt zij (de spleet aan de vrije rand + 10 + 10),
 * naar boven op 0,5; achter de wand blijft zij zoals DT5. Het uitstek ligt aan de kant van de opening. De vorm in de
 * assen van de wand (X, Y vanaf de onderkant van de aanslag), linksom. Voorbeeld: DE1: 1,6 + 20 = 21,6 → 22; 22 + 3 = 25.
 */
function aanslagMetUitstek(d: NonNullable<CelMaten["deur"]>, a: ReturnType<typeof aanslagVan>, deurX: [number, number], ym: number, bron: ModuleMagneet): { X: [number, number]; lengte: number; vorm: [number, number][]; uitstek: { breedte: number; hoogte: number; van: number } } {
  const m = moduleMagneet(bron);
  const afstand = Math.max(magneetRand(m), magneetRand(klepDeel(m)));
  const links = d.bron.scharnier !== "rechts";
  const gb = d.gebied;
  const e = links ? gb.x1 : gb.x0;
  const spleet = links ? e - deurX[1] : deurX[0] - e;
  const voor = rondKarton(spleet + 2 * afstand, "om");
  const X: [number, number] = links ? [e - voor, a.X[1]] : [a.X[0], e + voor];
  const lengte = X[1] - X[0];
  const H = a.hoogte;
  const U = Math.min(H, 2 * magneetRand(m));
  const u0 = Math.max(0, Math.min(H - U, ym - gb.y0 - U / 2));
  const u1 = u0 + U;
  // de strook (zonder uitstek) in de assen van de plaat
  const s0 = a.X[0] - X[0];
  const s1 = a.X[1] - X[0];
  const vorm: [number, number][] = links
    ? [[0, u0], [s0, u0], [s0, 0], [lengte, 0], [lengte, H], [s0, H], [s0, u1], [0, u1]]
    : [[0, 0], [s1, 0], [s1, u0], [lengte, u0], [lengte, u1], [s1, u1], [s1, H], [0, H]];
  return { X, lengte, vorm, uitstek: { breedte: links ? s0 : lengte - s1, hoogte: U, van: u0 } };
}

/**
 * H27, DT2–DT7, GP1–GP4 (bouwplan 0.8.6): de deurtjes. De opening en het karton van het deurtje komen uit cellen.ts.
 * Het deurtje ligt vlak met de buitenkant van de wand (K4), aan de scharnierzijde op de spleet g = t + 1 van de beklede
 * opening, in de hoogte midden in de opening. Twee stroken linnen (DT4): buiten op het kale karton (onder het papier,
 * N49) en binnen ná het buiten bekleden. De aanslag (DT5) aan de binnenkant van de wand, op het binnenpapier. Het
 * lipje (GP2) om de vrije rand: gelijmd op de binnenkant, het vrije eind plat op de buitenkant. Gelijke deurtjes zijn
 * één soort (× n).
 */
export function bouwDeuren(cellen: DeurCel[], uit: ModuleDelen, t: number, p: number): void {
  if (cellen.length === 0) return;
  const ts = schotDikte(t, p);
  const groepen: { sleutel: string; cellen: DeurCel[] }[] = [];
  for (const c of cellen) {
    const d = c.cel.deur!;
    const greep = dekGreep(d.bron.greep);
    const a = aanslagVan(d);
    const sleutel = [d.kant, d.plaat.lengte, d.plaat.hoogte, d.bron.scharnier, greep, greep === "knop" ? JSON.stringify(knopMaat(d.bron.knop)) : "", a.lengte, a.hoogte, JSON.stringify(d.bron.magneet ?? null), d.bron.dikte ?? "", d.schot ? "schot" : ""].join("|");
    const x = groepen.find((y) => y.sleutel === sleutel);
    if (x) x.cellen.push(c);
    else groepen.push({ sleutel, cellen: [c] });
  }
  const soorten: DeurSoort[] = [];
  groepen.forEach((gr, k) => {
    const nr = k + 1;
    const id = groepen.length > 1 ? `deurtje${nr}` : "deurtje";
    const code = `DE${nr}`;
    const aCode = `AS${nr}`;
    const eerste = gr.cellen[0]!.cel.deur!;
    // H27.23, DI1, DT3: de eigen dikte van het deurtje (td); de spleet g = td + 1. De wand en de aanslag houden t (V300).
    const eigenDikte = eerste.bron.dikte;
    const td = eigenDikte ?? t;
    const g = deurSpleet(td);
    const L = eerste.plaat.lengte;
    const H = eerste.plaat.hoogte;
    const scharnier: DeurScharnier = eerste.bron.scharnier ?? "links";
    // H27.25, VL1: een valklep draait om een liggende as (onder of boven); `u` dwars op het scharnier, `v` erlangs
    const val = scharnier === "onder" || scharnier === "boven";
    const s = scharnier === "links" || scharnier === "onder" ? 1 : -1;
    const Lu = val ? H : L;
    const Lv = val ? L : H;
    const greep = dekGreep(eerste.bron.greep);
    const knop = greep === "knop" ? knopMaat(eerste.bron.knop) : undefined;
    const a0 = aanslagVan(eerste);
    // DT4, BB8: de strook = de spleet g + 2 × 10; lengte = het deurtje − 4
    const linnen = { breedte: g + 2 * STROOK_PER_KANT, lengte: Lv - 4 };
    // H27.25, VL2, KT1–KT2 (V317): een valklep onder heeft standaard een klepstop: 2 linten, α = 90°; "geen": de melding
    const ksBron = scharnier === "onder" ? eerste.bron.klepstop : undefined;
    const stop = scharnier === "onder" && ksBron !== "geen" ? klepstopPlan({ linten: 2, ...(ksBron ?? {}) }, ksBron?.hoek ?? 90, H, L, "achter", Infinity) : undefined;
    const n = gr.cellen.length;
    // MG24: met een magneet krijgt de aanslag een uitstek (de maat van het eerste exemplaar; gelijke deurtjes zijn gelijk)
    const bronM = eerste.bron.magneet;
    const metUitstek = (d: NonNullable<CelMaten["deur"]>) => {
      if (!bronM || val) return undefined;
      const X0 = scharnier === "links" ? d.gebied.x0 + p + g + p : d.gebied.x1 - p - g - p - L;
      return aanslagMetUitstek(d, aanslagVan(d), [X0, X0 + L], (d.gebied.y0 + d.gebied.y1) / 2, bronM);
    };
    const u0 = metUitstek(eerste);
    const soort: DeurSoort = { id, code, ...(eerste.schot ? { schot: eerste.schot.id } : {}), lengte: L, hoogte: H, scharnier, greep, ...(knop ? { knop } : {}), linnen, ...(stop ? { klepstop: stop } : {}), spleet: { bekleed: g, kaal: g + 2 * p }, aanslag: { id: `aanslag.${id}`, code: aCode, lengte: u0?.lengte ?? a0.lengte, hoogte: a0.hoogte }, ...(u0 && bronM ? { magneet: { bron: bronM, uitstek: u0.uitstek } } : {}), exemplaren: [] };
    let vormKarton: Punt2[] | undefined;
    const deurIds: string[] = [];
    const aanslagIds: string[] = [];
    gr.cellen.forEach((c, e) => {
      const d = c.cel.deur!;
      const kant = d.kant;
      const gb = d.gebied;
      const w = d.schot ? opSchot(kant, c.oorsprong, d.schot, t) : opWand(kant, c.oorsprong, c.netto, t, p);
      // H27.25, VL1: in de assen van het scharnier: u dwars (vanaf de scharnierrand uh), v langs; W(u, v, D) in de wereld
      const W = (u: number, v: number, D: number): Vec3 => (val ? w(v, u, D) : w(u, v, D));
      const blokUV = (bid: string, bcode: string, groep: string, U: [number, number], V: [number, number], D: [number, number]) => (val ? wandBlok(w, bid, bcode, groep, V, U, D) : wandBlok(w, bid, bcode, groep, U, V, D));
      const uh = scharnier === "links" ? gb.x0 : scharnier === "rechts" ? gb.x1 : scharnier === "onder" ? gb.y0 : gb.y1;
      const vMidden = val ? (gb.x0 + gb.x1) / 2 : (gb.y0 + gb.y1) / 2;
      // DT3: het karton aan de scharnierzijde op de spleet g van de beklede opening (beide bekleed: 2p); langs midden
      const U0 = s > 0 ? uh + p + g + p : uh - p - g - p - Lu;
      const V0 = vMidden - Lv / 2;
      const X0 = val ? V0 : U0;
      const Y0 = val ? U0 : V0;
      const blok = `${code}${letter(e)}`;
      const deurBlok = wandBlok(w, blok, code, GROEP_DEK, [X0, X0 + L], [Y0, Y0 + H], [0, td]);
      uit.blokken.push(deurBlok);
      deurIds.push(blok);
      const blokken = [blok];
      // DT5: de aanslag op het binnenpapier van de wand (p), zelf bekleed (p)
      const a = aanslagVan(d);
      const u = metUitstek(d);
      let aBlok = wandBlok(w, `${aCode}${letter(e)}`, aCode, GROEP_AANSLAG, u ? u.X : a.X, a.Y ?? [gb.y0, gb.y0 + a.hoogte], [t + 2 * p, 2 * t + 2 * p]);
      if (u) {
        // MG24: één plaat met een vorm: een prisma langs de dikte (de normaal van de wand); de vorm van het karton in de
        // assen van de wereld vanaf het minimum (zoals de inkepingen van de magneet)
        const as: 0 | 2 = kant === "voor" || kant === "achter" ? 2 : 0;
        const [p0, p1] = vlakAssen(as);
        const wereld = u.vorm.map(([x, y]) => w(u.X[0] + x, gb.y0 + y, t + 2 * p));
        const diep = [w(0, 0, t + 2 * p)[as]!, w(0, 0, 2 * t + 2 * p)[as]!] as const;
        aBlok = { ...prismaBlok(aBlok.id, aCode, GROEP_AANSLAG, as, wereld.map((q) => [q[p0]!, q[p1]!]), diep[0], diep[1]) };
        const la = as === 2 ? 0 : 2;
        vormKarton ??= wereld.map((q) => [r6(q[la]! - aBlok.min[la]!), r6(q[1] - aBlok.min[1])] as Punt2);
      }
      uit.blokken.push(aBlok);
      aanslagIds.push(aBlok.id);
      // GP2 (voor een deurtje): het lipje in het midden van de vrije rand: 15 gelijmd op de binnenkant (onder de spiegel),
      // om de rand in de speling, het vrije eind plat op de buitenkant. Dikte 0,6 (dubbel linnen)
      // VL3: bij een valklep boven ligt de greep midden op de onderrand (de vrije rand)
      const rand = s > 0 ? U0 + Lu : U0;
      const vm = V0 + Lv / 2;
      if (greep === "lipje") {
        const dl = LIPJE.dikte;
        const vrij = LIPJE.vrij - (td + 2 * p);
        const Vl: [number, number] = [vm - LIPJE.breedte / 2, vm + LIPJE.breedte / 2];
        const lip = (deel: string, U: [number, number], D: [number, number]): Blok3D => ({ ...blokUV(`lipje.${blok}.${deel}`, "lipje", GROEP_LIPJE, [Math.min(...U), Math.max(...U)], Vl, D), materiaal: "papier", volgt: blok });
        const lipjes = [
          lip("onder", [rand - s * LIPJE.lijm, rand], [td, td + dl]),
          lip("rand", [rand + s * p, rand + s * (p + dl)], [-p - dl, td + dl]),
          lip("boven", [rand - s * vrij, rand], [-p - dl, -p]),
        ];
        uit.blokken.push(...lipjes);
        blokken.push(...lipjes.map((b) => b.id));
      }
      // GP4: de knop op de buitenkant, 15 van de vrije rand (zoals de vrije lengte van het lipje), in de hoogte midden
      if (knop) {
        const as = kant === "voor" || kant === "achter" ? 2 : 0;
        const kb = knopBlok(`knop.${blok}`, W(rand - s * LIPJE.vrij, vm, -p), as, NAAR_BUITEN[kant][as] as 1 | -1, knop, blok);
        uit.blokken.push(kb);
        blokken.push(kb.id);
      }
      // DT7: de as op de buitenkant van de wand (op het papier), langs de beklede rand van de opening aan de scharnierzijde;
      // de vrije rand gaat naar buiten (rechterhand-regel: as = vrije richting × buiten)
      const Ua = uh + s * p;
      const punt = W(Ua, vm, -p);
      const vrijRichting = (() => {
        const q = W(Ua + s, vm, -p);
        return [q[0] - punt[0], q[1] - punt[1], q[2] - punt[2]] as Vec3;
      })();
      const nb = NAAR_BUITEN[kant];
      const as: Vec3 = [vrijRichting[1] * nb[2] - vrijRichting[2] * nb[1], vrijRichting[2] * nb[0] - vrijRichting[0] * nb[2], vrijRichting[0] * nb[1] - vrijRichting[1] * nb[0]].map((x) => x + 0) as Vec3;
      const draai = `deurtje.${c.cel.pad}`;
      // DT7: tot 110° (ook de valklep boven, VL3); VL2: de valklep onder tot de hoek van het lint, zonder klepstop tot 90°
      // H27.25, DH4 (V326): in een schot tot 90°
      const hoek = scharnier === "onder" ? (stop ? (stop.stopt * Math.PI) / 180 : Math.PI / 2) : d.schot ? DEUR_SCHOT_HOEK : DEUR_HOEK;
      uit.scharnieren.push({ id: draai, blokken: [blok], punt, as, hoek, volgorde: 0, module: true });
      // DT4: twee stroken linnen, midden op de spleet tussen het karton van de opening en dat van het deurtje
      const m = uh + (s * (g + 2 * p)) / 2;
      const Vs: [number, number] = [vm - linnen.lengte / 2, vm + linnen.lengte / 2];
      const wandU: [number, number] = s > 0 ? [m - linnen.breedte / 2, m] : [m, m + linnen.breedte / 2];
      const deurU: [number, number] = s > 0 ? [m, m + linnen.breedte / 2] : [m - linnen.breedte / 2, m];
      const wandId = d.schot ? d.schot.id : WANDPLAAT[kant];
      const sfx = e ? `.${e + 1}` : "";
      for (const zijde of ["buiten", "binnen"] as const) {
        const D: [number, number] = zijde === "buiten" ? [-0.4, 0] : [td, td + 0.4];
        const sid = `${id}.scharnier.${zijde}${sfx}`;
        const strook = (deel: string, U: [number, number], volgt: string): Blok3D => ({ ...blokUV(`${sid}:${deel}`, "scharnier", `scharnier-${zijde}`, U, Vs, D), materiaal: "papier", volgt });
        uit.linnenScharnieren.push({
          id: sid,
          platen: [wandId, blok],
          zijde,
          breedte: linnen.breedte,
          lengte: linnen.lengte,
          apart: true,
          vlak: `${id}.linnen.${zijde}`,
          stap: "plaatBekleden",
          as: { punt, richting: as.map(Math.abs) as Vec3 },
          draai,
          spleet: g + 2 * p,
          ...(zijde === "buiten" ? { onderPapier: true } : {}),
          stroken: [strook("a", wandU, wandId), strook("b", deurU, blok)],
        });
      }
      // KT1, KT2: de linten van de klepstop in de dichte stand: a van de as op de binnenkant van de klep, en b naar binnen
      // (de klep valt naar buiten), c = a langs de klep; 4 van de zijranden
      const linten = stop ? [V0 + LINT.breedte / 2, V0 + Lv - LINT.breedte / 2].slice(0, stop.linten).map((v) => ({ klep: W(Ua + s * stop.a, v, td), zijkant: W(Ua + s * stop.c, v, -p + stop.b) })) : undefined;
      soort.exemplaren.push({ pad: c.cel.pad, kant, vak: c.vak, niveau: c.cel.niveau + 1, blok, blokken, aanslag: aBlok.id, draai, ...(linten ? { linten } : {}) });
      // OP2, DT2: de wand krijgt een gat; aan de scharnierzijde zonder flap (N54). H27.25, DH2: of het schot
      if (d.schot) (uit.plan.schotOpeningen ??= []).push({ schot: d.schot.id, kant, pad: c.cel.pad, gebied: gb, scharnier });
      else (uit.plan.openingen ??= []).push({ kant, pad: c.cel.pad, z0: gb.y0, z1: gb.y1, wand: d.wand, strookOnder: 0, strookBoven: 0, soort: "gat", gebied: gb, scharnier });
    });
    // DT3: het karton van het deurtje; DT5: de aanslag
    uit.karton.push({ ...plaat(code, L, H, "in"), exact: { lengte: eerste.plaat.exact.lengte, breedte: eerste.plaat.exact.hoogte }, aantal: n, ...(eigenDikte !== undefined ? { dikte: eigenDikte } : {}) });
    uit.karton.push({ ...plaat(aCode, soort.aanslag.lengte, a0.hoogte, "in"), exact: u0 ? { lengte: u0.lengte, breedte: a0.exact.breedte } : a0.exact, aantal: n, ...(vormKarton ? { vorm: vormKarton } : {}) });
    // DT6, N54: een eigen vel buiten (omslag 15 aan de drie vrije randen, geen omslag aan de scharnierrand) en een spiegel
    // binnen, 2 van de rand
    const k0 = gr.cellen[0]!.cel.deur!.kant;
    // de zijde van het blok aan de vrije rand (in de wereld): de richting van X (links → rechts) bij scharnier links
    const vrijeZijde = (kant: Kant): "voor" | "achter" | "links" | "rechts" | "boven" | "onder" => {
      if (val) return scharnier === "onder" ? "boven" : "onder";
      const vrijPlus = scharnier === "links";
      if (kant === "voor") return vrijPlus ? "rechts" : "links";
      if (kant === "achter") return vrijPlus ? "links" : "rechts";
      if (kant === "links") return vrijPlus ? "voor" : "achter";
      return vrijPlus ? "achter" : "voor";
    };
    // de buitenkant van het blok is de kant van de wand; de binnenkant de kant ertegenover
    const buitenZijde = k0;
    const binnenZijde = TEGENOVER[k0];
    uit.bekleding.push(
      vlak(`${id}.buiten`, "buiten", "vrij-plaat", { Lo: L, Wo: td, Ho: H }, deurIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: [buitenZijde, ...(val ? LANGS[k0] : (["boven", "onder"] as const)), vrijeZijde(k0)] })), "plaatBekleden", {
        randen: { boven: "omslag", onder: "omslag" },
        // H27.23, DI3: het recept rekent met de eigen dikte van het deurtje
        extra: { ...(eigenDikte !== undefined ? { t: eigenDikte } : {}), plaat: { lengte: L, breedte: H, omslag: 15, zonderOmslag: scharnier } },
      }),
      vlak(`${id}.binnen`, "binnen", "vrij-plaat", { Lo: L - 4, Wo: td, Ho: H - 4 }, deurIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: [binnenZijde] })), "plaatBekleden", {
        extra: { ...(eigenDikte !== undefined ? { t: eigenDikte } : {}), plaat: { lengte: L - 4, breedte: H - 4, omslag: 0 } },
      }),
      // V101 (voorstel): de aanslag bekleed als een steun (MR2): papier (lengte + 2 × 8) × (2 × breedte + t), over de rand
      // bij de opening
      // MG24: met een magneet de hele aanslag (met het uitstek)
      vlak(`${id}.aanslag`, "schotten", "schotpapier", { Lo: val ? a0.lengte : a0.hoogte, Wo: ts, Ho: val ? a0.hoogte : soort.aanslag.lengte }, aanslagIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "onder", "voor", "achter"] })), "schottenBekleden", {
        zichtbaar: "open",
        // HS18, V208: met een uitstek volgt het vel de plaat: 2 × de strook + t breed, 2 × het uitstek + t over het uitstek
        extra: { schotten: [{ code: aCode, lengte: (val ? a0.lengte : a0.hoogte) + 2 * 8, breedte: 2 * (val ? a0.hoogte : soort.aanslag.lengte) + t, aantal: n, ...(u0 ? { uitstek: { van: 8 + u0.uitstek.van, tot: 8 + u0.uitstek.van + u0.uitstek.hoogte, strook: 2 * a0.lengte + t } } : {}) }] },
      }),
    );
    // DT4: de twee stroken (× n) op de pagina Linnen; elk een eigen vlak, zodat elke strook bij haar samenvoeging hoort
    for (const zijde of ["buiten", "binnen"] as const) uit.bekleding.push(vlak(`${id}.linnen.${zijde}`, "kast", "binnenlinnen", { Lo: 0, Wo: 0, Ho: 0 }, [], "plaatBekleden", { zichtbaar: "open", extra: { stroken: [{ code: `${id}.scharnier.${zijde}`, breedte: linnen.breedte, lengte: linnen.lengte, aantal: n }] } }));
    // GP2: het lipje (linnen 15 × 60) in de stuklijst; GP4: de knop bij de hulpmiddelen
    if (greep === "lipje") {
      const band = uit.band.find((b) => b.code === "lipje");
      if (band) band.aantal += n;
      else uit.band.push({ code: "lipje", lengte: LIPJE.lengte, breedte: LIPJE.breedte, aantal: n });
    }
    if (knop) voegKnopToe(uit, knop, n);
    // H27.25, LI1, VL2: de linten van de klepstop; zonder klepstop de melding "De klep valt tot op de tafel"
    if (stop) voegBandToe(uit, "klepstop", stop.lengte, LINT.breedte, stop.linten * n);
    if (scharnier === "onder" && !stop) uit.meldingen.push({ code: "klepValt", waarden: { code } });
    soorten.push(soort);
  });
  uit.plan.deuren = soorten;
}

