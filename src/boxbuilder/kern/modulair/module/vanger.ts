// H28, 28.11 (bouwplan 0.8.7, stap H): de ladevanger. MG22: één of twee magneetparen; de ene magneet ligt in de
// buitenkant van de achterwand van de lade, de andere in de achtergrens van het ladevak (wand of schot), beide in een
// inkeping (MG5) onder het papier (MG5a). MG25: MG6, MG7 en MG11 gelden voor elk paar. Geen DOM, geen bijwerkingen.
import { inkepingVan, klepDeel, MAGNEET_REST, MAGNEET_TUSSEN, magneetRand, sleepMagneet, staalVan, type MagneetGrenzen } from "../../bouwstenen/magneet";
import type { Inkeping } from "../../bouwstenen/karton";
import { sluitingen } from "../../bouwstenen/sluiting";
import type { Magneet } from "../../ontwerp";
import { prismaBlok, type Blok3D, type Vec3 } from "../../ruimte";
import type { Hulpmiddel, TemplateMelding, TemplateResultaat, VangerResultaat } from "../../templates/type";
import { VANGER_PAREN, type Kant, type ModuleMagneet } from "../boom";
import type { LadeSoort } from "./gedeeld";

const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;
const EPS = 1e-6;

/** MG22, V150: met een ladevanger blijft achter de lade 0,1 over in plaats van de stopstrook van 1 (H11.5). */
export const VANGER_STOP = 0.1;
/** MG7: melding als de tussenlaag groter is dan 1,0 en de magneet 1,0 of dunner (zoals de Magneetdoos). */
const TUSSENLAAG_MAX = 1;

/** MD24, MG4: de magneet van een module als `Magneet` (een schijf heeft één doorsnee). */
export function moduleMagneet(v: ModuleMagneet): Magneet {
  const m = { ...v.magneet, paar: v.paar, symmetrisch: true };
  return m.vorm === "schijf" ? { ...m, b: m.l } : m;
}

/** MG6: een ladevanger past als het midden (grootste maat ÷ 2 + 5) van elke rand van de achterwand van de lade kan liggen. */
export function vangerPast(achterwand: { lengte: number; breedte: number }, v: ModuleMagneet): boolean {
  const m = moduleMagneet(v);
  const rand = Math.max(magneetRand(m), magneetRand(klepDeel(m)));
  return achterwand.breedte >= 2 * rand - EPS && achterwand.lengte >= 2 * rand - EPS;
}

/**
 * MG22, S3: de plaatsen in de achterwand van de lade (L lang, H hoog): x van de linkerrand van voren gezien, y van de
 * onderrand. Automatisch: de verdeling van S3 (afstand tot het eind 0,22 × L, minstens 30), ten hoogste 2 paren, op 1
 * afgerond (V10); V176 (voorlopig): in de hoogte het midden, naar beneden op 0,5. Een vastgezette plaats blijft.
 */
export function vangerPlaatsen(L: number, H: number, v: ModuleMagneet): { x: number; y: number }[] {
  if (v.plaats?.length) return v.plaats.slice(0, VANGER_PAREN).map((p) => ({ x: p.x, y: p.y }));
  const auto = sluitingen(L, "auto");
  const xs = (auto.length > VANGER_PAREN ? sluitingen(L, VANGER_PAREN) : auto).map((x) => Math.round(x));
  const y = Math.floor(((H / 2) * 2) + EPS) / 2;
  return xs.map((x) => ({ x, y }));
}

/** MG5a, MG9: de inkepingen in de achterwand van de lade, gezien van buiten (daar wordt gesneden): links en rechts wisselen. */
export function ladeInkepingen(L: number, H: number, v: ModuleMagneet): Inkeping[] {
  const m = moduleMagneet(v);
  const ink = inkepingVan({ ...klepDeel(m), vorm: m.vorm });
  return vangerPlaatsen(L, H, v).map((p) => ({ x: r6(L - p.x), y: p.y, ...ink }));
}

/** LC7: de schuifrichting van een lade per kant (naar buiten). */
const RICHTING: Record<Kant, Vec3> = { voor: [0, 0, 1], achter: [0, 0, -1], rechts: [1, 0, 0], links: [-1, 0, 0] };
/** De as langs de achterwand (dwars op de schuifrichting) en de as van de schuifrichting. */
const assen = (kant: Kant): { a: 0 | 2; d: 0 | 2 } => (kant === "voor" || kant === "achter" ? { a: 0, d: 2 } : { a: 2, d: 0 });

const binnen = (b: Blok3D, p: Vec3) => [0, 1, 2].every((i) => p[i]! > b.min[i]! + EPS && p[i]! < b.max[i]! - EPS);

export interface VangerBouw {
  vangers: VangerResultaat[];
  meldingen: TemplateMelding[];
  hulpmiddelen: Hulpmiddel[];
  /** MG9: de inkepingen in de achtergrens van het ladevak, per code van de plaat. */
  inkepingen: Map<string, Inkeping[]>;
}

/**
 * MG22, MG25: de ladevangers van de lades in de cellen. De achtergrens van het ladevak is het blok (wand of schot) achter
 * de achterwand van de lade; de magneet daarin ligt recht tegenover die in de lade, aan de kant van de lade.
 */
export function bouwVangers(lades: readonly LadeSoort[], blokken: readonly Blok3D[], t: number, p: number): VangerBouw {
  const uit: VangerBouw = { vangers: [], meldingen: [], hulpmiddelen: [], inkepingen: new Map() };
  for (const soort of lades) {
    const v = soort.maten.bron.vanger;
    if (!v) continue;
    const l = soort.maten.maten;
    // MG6: past de magneet niet in de hoogte van de lade, dan geen vanger: een melding met de remedie
    if (!soort.codes.A) {
      const m = moduleMagneet(v);
      uit.meldingen.push({ code: "magneet-lade-laag", waarden: { hoogte: l.hoogte, minimum: r6(2 * Math.max(magneetRand(m), magneetRand(klepDeel(m)))) } });
      continue;
    }
    const m = moduleMagneet(v);
    const deel = klepDeel(m);
    const rand = magneetRand(m);
    const randLade = magneetRand(deel);
    const inLade = vangerPlaatsen(l.lengte, l.hoogte, v);
    for (const ex of soort.exemplaren) {
      const achter = blokken.find((b) => ex.blokken.includes(b.id) && b.code === soort.codes.A);
      if (!achter) continue;
      const { a, d } = assen(ex.kant);
      const r = RICHTING[ex.kant];
      const naar = -r[d]!;
      // het vlak van de achterwand aan de buitenkant (tegen de schuifrichting in)
      const vlakLade = naar > 0 ? achter.max[d]! : achter.min[d]!;
      const eerste = inLade[0]!;
      const punt = (diep: number, x: number, y: number): Vec3 => {
        const q: Vec3 = [0, achter.min[1] + y, 0];
        q[a] = achter.min[a]! + x;
        q[d] = vlakLade + naar * diep;
        return q;
      };
      // de achtergrens: het eerste blok achter de lade (geen deel van een lade, geen magneet)
      let wand: Blok3D | undefined;
      for (let k = 1; k <= 200 && !wand; k++) wand = blokken.find((b) => b.groep !== "lade" && b.groep !== "magneet" && binnen(b, punt(k * 0.1, eerste.x, eerste.y)));
      if (!wand) continue;
      const vlakWand = naar > 0 ? wand.min[d]! : wand.max[d]!;
      const inWand = inLade.map((q) => {
        const w = punt(0, q.x, q.y);
        // V176 (voorlopig): in de achtergrens op 0,5 afgerond (aftekenen met een liniaal); de afwijking (ten hoogste
        // 0,25) valt binnen de inkeping (de magneet + 0,5, MG5)
        return { x: Math.round(2 * (w[a]! - wand!.min[a]!)) / 2, y: Math.round(2 * (w[1] - wand!.min[1])) / 2 };
      });
      const wandMaat = { lengte: r6(wand.max[a]! - wand.min[a]!), hoogte: r6(wand.max[1] - wand.min[1]) };
      // MG7, V150: de tussenlaag = de diepte van het vak − de lade − 2p (het papier aan de achterkant van de lade en op
      // de achtergrens); de rest is lucht
      const tussenlaag = r6(Math.abs(vlakWand - vlakLade) - 2 * p);
      const lagen = { papier: r6(2 * p), lucht: r6(tussenlaag - 2 * p) };
      // MG6: grenzen in beide platen; 40 tussen de middens
      const totRand = (q: { x: number; y: number }, vl: { lengte: number; hoogte: number }) => r6(Math.min(q.x, vl.lengte - q.x, q.y, vl.hoogte - q.y));
      inLade.forEach((q, n) => {
        const inL = totRand(q, { lengte: l.lengte, hoogte: l.hoogte });
        const inW = totRand(inWand[n]!, wandMaat);
        if (inL < randLade - EPS) uit.meldingen.push({ code: "magneet-rand", waarden: { afstand: inL, minimum: randLade } });
        else if (inW < rand - EPS) uit.meldingen.push({ code: "magneet-rand", waarden: { afstand: inW, minimum: rand } });
      });
      inLade.forEach((q, n) => {
        for (const z of inLade.slice(n + 1)) {
          const afstand = r6(Math.hypot(q.x - z.x, q.y - z.y));
          if (afstand < MAGNEET_TUSSEN - EPS) uit.meldingen.push({ code: "magneet-tussen", waarden: { afstand, minimum: MAGNEET_TUSSEN } });
        }
      });
      // MG5: onder de inkeping blijft ten minste 0,5 bord over
      if (t - m.d < MAGNEET_REST - EPS) uit.meldingen.push({ code: "magneet-te-dik", waarden: { rest: Math.max(0, r6(t - m.d)), minimum: MAGNEET_REST } });
      if (tussenlaag > TUSSENLAAG_MAX + EPS && m.d <= TUSSENLAAG_MAX + EPS) uit.meldingen.push({ code: "magneet-tussenlaag", waarden: { tussenlaag, dikte: m.d } });
      // MG9: de inkepingen in de achtergrens (het exemplaar van de plaat: het hoeveelste blok met die code)
      const ink = inkepingVan(m);
      const exemplaar = blokken.filter((b) => b.code === wand!.code).findIndex((b) => b.id === wand!.id);
      const lijst = uit.inkepingen.get(wand.code) ?? [];
      lijst.push(...inWand.map((q) => ({ x: q.x, y: q.y, ...ink, exemplaar })));
      uit.inkepingen.set(wand.code, lijst);
      uit.vangers.push({
        pad: ex.pad,
        kant: ex.kant,
        vorm: m.vorm,
        l: m.l,
        b: m.b,
        d: m.d,
        paar: m.paar,
        lade: achter.id,
        wand: wand.id,
        inLade,
        inWand,
        inkeping: ink,
        ...(m.paar === "staal" ? { staal: staalVan(m) } : {}),
        tussenlaag,
        lagen,
        rand,
        randLade,
        achterwand: { lengte: l.lengte, hoogte: l.hoogte },
      });
      // MG4, MG3: de magneten (en staalplaatjes) bij de hulpmiddelen
      const n = inLade.length;
      const erbij: Hulpmiddel[] =
        m.paar === "staal"
          ? [
              { code: "magneet", lengte: m.l, breedte: m.b, aantal: n, dikte: m.d, vorm: m.vorm },
              { code: "staal", lengte: deel.l, breedte: deel.b, aantal: n, dikte: deel.d, vorm: m.vorm },
            ]
          : [{ code: "magneet", lengte: m.l, breedte: m.b, aantal: 2 * n, dikte: m.d, vorm: m.vorm }];
      for (const h of erbij) voegHulpmiddelToe(uit.hulpmiddelen, h);
    }
  }
  return uit;
}

/** MU41: de as langs de achterwand van de lade (wereldas): x in de lade loopt mee met die as. */
export const vangerAs = (kant: Kant): 0 | 2 => assen(kant).a;

/** MU41, MG6: de grenzen van een paar in de achterwand van de lade: (grootste maat ÷ 2 + 5) van elke rand, in beide platen. */
export function vangerGrenzen(v: VangerResultaat): MagneetGrenzen {
  const rand = Math.max(v.rand, v.randLade);
  return { wand: v.achterwand, klep: v.achterwand, vrij: 0, rand, randKlep: rand };
}

/**
 * MU41, MG6: paar i naar `doel` slepen over de achterwand van de lade (zoals MG12: stap 1, fijn 0,1; met symmetrie
 * spiegelt het andere paar om het midden; 40 tussen de middens). Het resultaat gaat als `plaats` door `pasToe`.
 */
export function sleepVanger(v: VangerResultaat, i: number, doel: { x: number; y: number }, opties: { symmetrie: boolean; fijn?: boolean }): { x: number; y: number }[] {
  return sleepMagneet(v.inLade, i, doel, vangerGrenzen(v), opties);
}

/** MG4: een hulpmiddel erbij; een gelijk hulpmiddel (code, maat, vorm) telt op. */
export function voegHulpmiddelToe(lijst: Hulpmiddel[], h: Hulpmiddel): void {
  const zelfde = lijst.find((x) => x.code === h.code && x.lengte === h.lengte && x.breedte === h.breedte && x.dikte === h.dikte && (x.vorm ?? "blok") === (h.vorm ?? "blok"));
  if (zelfde) zelfde.aantal += h.aantal;
  else lijst.push({ ...h });
}

/** Een schijf als veelhoek (24 punten) in het vlak dwars op as `as`. */
function schijf(u: number, v: number, straal: number): [number, number][] {
  return Array.from({ length: 24 }, (_, k) => [r6(u + straal * Math.cos((k * Math.PI) / 12)), r6(v + straal * Math.sin((k * Math.PI) / 12))] as [number, number]);
}

/**
 * MG5a, MG22: de magneten van de ladevangers als blokken in de dichte stand, vlak met het bord: in de achtergrens aan
 * de kant van de lade, in de lade aan de buitenkant van haar achterwand. Ze staan níet in de blokken van de doos (in de
 * klare doos is geen magneet zichtbaar). Per vanger i en paar n: `vanger<i>.<n>` (achtergrens) en `vanger<i>.<n>l`
 * (lade; code "staal" bij een plaatje). Elk blok volgt zijn plaat (`volgt`).
 */
export function vangerBlokken(r: Pick<TemplateResultaat, "vangers" | "blokken">): Blok3D[] {
  return (r.vangers ?? []).flatMap((v, i) => {
    const wand = r.blokken.find((b) => b.id === v.wand);
    const lade = r.blokken.find((b) => b.id === v.lade);
    if (!wand || !lade) return [];
    const { a, d } = assen(v.kant);
    const naar = -RICHTING[v.kant][d]!;
    const deel = v.staal ?? { l: v.l, b: v.b, d: v.d };
    const blok = (id: string, code: string, plaat: Blok3D, q: { x: number; y: number }, maat: { l: number; b: number; d: number }, buitenwaarts: number): Blok3D => {
      const ma = plaat.min[a]! + q.x;
      const my = plaat.min[1] + q.y;
      // vlak met het bord, aan de kant waar het vlak naar `buitenwaarts` wijst
      const [d0, d1] = buitenwaarts > 0 ? [plaat.max[d]! - maat.d, plaat.max[d]!] : [plaat.min[d]!, plaat.min[d]! + maat.d];
      if (v.vorm === "schijf") {
        // het prisma ligt langs de schuifrichting (as d); de punten in het vlak (a, y) of (y, a)
        const punten = d === 2 ? schijf(ma, my, maat.l / 2) : schijf(my, ma, maat.l / 2);
        return { ...prismaBlok(id, code, "magneet", d, punten, d0, d1), materiaal: "papier", volgt: plaat.id } as Blok3D;
      }
      const min: Vec3 = [0, my - maat.b / 2, 0];
      const max: Vec3 = [0, my + maat.b / 2, 0];
      min[a] = ma - maat.l / 2;
      max[a] = ma + maat.l / 2;
      min[d] = d0;
      max[d] = d1;
      return { id, code, groep: "magneet", min, max, materiaal: "papier", volgt: plaat.id } as Blok3D;
    };
    // de magneet in de achtergrens ligt in het vlak naar de lade (tegen `naar` in); die in de lade in het vlak naar de achtergrens
    return v.inLade.flatMap((q, n) => [
      blok(`vanger${i + 1}.${n + 1}`, "magneet", wand, v.inWand[n]!, { l: v.l, b: v.b, d: v.d }, -naar),
      blok(`vanger${i + 1}.${n + 1}l`, v.staal ? "staal" : "magneet", lade, q, deel, naar),
    ]);
  });
}
