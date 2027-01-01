// H27, 27.35 KL3, AT1–AT6, RP5, ZN2, ZN3 (0.9.12, fase E): de trappen in het geheel: de bakjes op hun plaats, de strips en
// de stopnokken, hun karton, hun bekleding en hun splitpennen. regels.ts roept dit één keer aan. Zuivere functies, geen
// DOM. Alle maten in mm.
import { karton, type Plaat } from "../../kern/bouwstenen/karton";
import { vlak } from "../../kern/bekleding/vlakken";
import type { Bekledingsvlak } from "../../kern/bekleding/vlakken";
import { plaatsRomp, type GeplaatsteRomp } from "../../kern/modulair/romp-plaats";
import { P, standaardInstellingen, type Ontwerp } from "../../kern/ontwerp";
import type { Blok3D, Mat, Scharnier } from "../../kern/ruimte";
import { metCode } from "../../kern/templates/gemeen";
import type { TemplateResultaat } from "../../kern/templates/type";
import { bouwTrap, type TrapMaten, type TrapNok, type TrapStrip } from "./koppeling/trap";
import { NOK_CODE, STRIP_CODE } from "./splitpennen";
import { trapStellen } from "./trap-regels";

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/** AT1–AT6: één trap in het plan (`ZwenkPlan.trappen`). De hoeken in graden; de punten in de dichte stand, in de assen van het geheel. */
export interface TrapPlan {
  armstel: string;
  /** De ouder en de bakjes van onder naar boven. */
  ouder: string;
  rompen: string[];
  /** AT5: de vier strips (voor1, voor2, achter1, achter2; 1 = bij de stopnok); `punten`: in de ouder, dan in bakje 1 tot en met n. */
  strips: TrapStrip[];
  stripCode: string;
  /** AT4: de stopnok op de voorwand en die op de achterwand van de ouder; FA24: leeg = geen stopnok. */
  nokken: TrapNok[];
  nokCode: string;
  alfa: number;
  beta: number;
  /** AT2, AT5: de afstand tussen twee draaipunten, de verspringing langs de wand en de afstand tussen de strips van een zijde. */
  d: number;
  sprong: number;
  e: number;
  /** AT3, AT4: het eerste draaipunt: onder de beklede rand, en vanaf de beklede kopwand links (per strip). */
  diep: number;
  inOuder: [number, number];
  /** AT6: de plaat van de strip. */
  strip: TrapMaten["strip"];
  /** AT4: het karton van de stopnok (breedte langs de wand × hoogte), haar lagen en haar linkerrand vanaf de beklede kopwand; zonder stopnok alles 0. */
  nok: { breedte: number; hoogte: number; lagen: number; rand: number };
  /** Open gaat bakje i (vanaf 1) i × `opzij` naar links en i × `omhoog` naar boven. */
  opzij: number;
  omhoog: number;
  splitpen: TrapMaten["splitpen"];
  /** ZO8 (onder een kap): de strips liggen binnen de wand van de ouder: de ruimte ertussen (een vulring), en hoe ver de buitenkant van die wand van het midden ligt (daar zit de kop). */
  spleet?: number;
  wandvlak?: number;
}

/** Een bakje van een trap in `plan.bakken`: zonder armen, met `trap`. */
interface BakjePlan {
  romp: string;
  voor: string;
  scharnier: string;
  matrix: Mat;
  soort: number;
  kant: "links";
  armen: [];
  naadLades: string[];
  trap: { armstel: string; nr: number };
  maten: { arm: number; e: number; opzij: number; rust: number; omhoog: number; lagen: number; breedte: number; splitpen: number; gat: number; laag: number; ouder: string; been: number };
}

export interface TrappenUit {
  plannen: TrapPlan[];
  bakken: BakjePlan[];
  geplaatst: GeplaatsteRomp[];
  blokken: Blok3D[];
  scharnieren: Scharnier[];
  karton: Plaat[];
  vlakken: Bekledingsvlak[];
  perKant: number;
}

const RANDEN = ["boven", "onder", "links", "rechts"] as const;

/** ZN2, V602, B6: één vel om de lagen van een strip of een nok heen, zoals een arm. */
function omwikkeld(id: string, maat: { lengte: number; breedte: number }, delen: { voor: boolean; blokken: string[] }[], t: number): Bekledingsvlak {
  const lagen = delen[0]!.blokken.length;
  const dik = lagen * t;
  const doel = delen.map((x) => x.blokken);
  return vlak(id, "buiten", "vrij-plaat", { Lo: maat.lengte, Wo: maat.breedte, Ho: dik }, delen.flatMap((x) => x.blokken.map((blok, i) => {
    const [weg, naarWand] = x.voor ? (["voor", "achter"] as const) : (["achter", "voor"] as const);
    return { id: blok, zijde: "buiten" as const, alleen: [...(i === 0 ? [naarWand] : []), ...(i === lagen - 1 ? [weg] : []), ...RANDEN] };
  })), "plaatBekleden", {
    randen: { boven: "omslag", onder: "omslag" },
    extra: { t: dik, plaat: { lengte: maat.lengte, breedte: maat.breedte, omslag: r6(dik + maat.breedte / 2 - 0.5), aantal: doel.length, doel } },
  });
}

/**
 * AT1–AT6: alle trappen van het ontwerp, gebouwd. `motor`: de rekenaar per romp, haar letter, haar soort en haar voorvoegsel
 * (regels.ts). De bakjes openen in `fase` (VG1: 1, na een kap 2), hun inhoud daarna (`inhoudFase`).
 */
export function bouwTrappen(o: Ontwerp, motor: { bereken: (romp: string) => TemplateResultaat; voor: (romp: string) => string; letter: (romp: string) => string; soort: (romp: string) => number; opties: { fase?: number }; fase: number }): TrappenUit {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const uit: TrappenUit = { plannen: [], bakken: [], geplaatst: [], blokken: [], scharnieren: [], karton: [], vlakken: [], perKant: 0 };
  for (const [nr, s] of trapStellen(o).entries()) {
    const { m, ouder, keuze } = s;
    const rompen = s.rompen.map((x) => x.naam);
    const x0 = ouder.x - ouder.bak.bekleed.lengte / 2;
    const [code, nokCode] = [STRIP_CODE, NOK_CODE].map((c) => (nr === 0 ? c : `${c}${nr + 1}`)) as [string, string];
    const b = bouwTrap({ armstel: s.armstel, code, nokCode, rompen, m, x0, yRand: s.rompen[0]!.y, Wk: s.rompen[0]!.bak.karton.breedte, ...(s.spleet !== undefined ? { binnen: ouder.Wi / 2 } : {}), t, p: P, fase: motor.fase });
    uit.blokken.push(...b.blokken);
    uit.scharnieren.push(...b.scharnieren);
    uit.perKant = Math.max(uit.perKant, m.perKant);
    // AT6, AT4: de strip en de nok in de stuklijst: elke laag een plaat
    const nokPlaat = { lengte: m.nok.breedte, breedte: m.nok.hoogte };
    uit.karton.push({ ...metCode(code, karton(m.strip.lengte, m.strip.breedte, "overig", b.strips.length * m.strip.lagen)), naam: `deel.ZT.lagen${m.strip.lagen}` });
    if (b.nokken.length) uit.karton.push({ ...metCode(nokCode, karton(nokPlaat.lengte, nokPlaat.breedte, "overig", b.nokken.length * m.nok.lagen)), naam: "deel.ZN" });
    const volg = nr === 0 ? "" : String(nr + 1);
    uit.vlakken.push(
      omwikkeld(`arm.strip${volg}`, m.strip, b.strips.map((x) => ({ voor: x.naam.startsWith("voor"), blokken: x.blokken })), t),
      ...(b.nokken.length ? [omwikkeld(`arm.nok${volg}`, nokPlaat, b.nokken.map((x) => ({ voor: (x.wand === "voor") === (s.spleet === undefined), blokken: x.blokken })), t)] : []),
    );
    const graden = (rad: number) => r6((rad * 180) / Math.PI);
    uit.plannen.push({
      armstel: s.armstel,
      ouder: ouder.naam,
      rompen,
      strips: b.strips,
      stripCode: code,
      nokken: b.nokken,
      nokCode,
      alfa: graden(m.alfa),
      beta: graden(m.beta),
      d: m.d,
      sprong: m.sprong,
      e: m.e,
      diep: m.diep,
      inOuder: m.inOuder,
      strip: m.strip,
      nok: { breedte: m.nok.breedte, hoogte: m.nok.hoogte, lagen: m.nok.lagen, rand: b.nokken.length ? r6(m.inOuder[0] - m.nok.afstand - 2 * P - m.nok.breedte) : 0 },
      opzij: m.opzij,
      omhoog: m.omhoog,
      splitpen: m.splitpen,
      ...(s.spleet !== undefined ? { spleet: s.spleet, wandvlak: r6(ouder.bak.bekleed.breedte / 2) } : {}),
    });
    for (const [i, maat] of s.rompen.entries()) {
      const info: BakjePlan = {
        romp: maat.naam,
        voor: motor.voor(maat.naam),
        scharnier: maat.naam,
        matrix: [1, 0, 0, maat.x, 0, 1, 0, maat.y, 0, 0, 1, 0],
        soort: motor.soort(maat.naam),
        kant: "links",
        armen: [],
        naadLades: [],
        trap: { armstel: s.armstel, nr: i + 1 },
        maten: { arm: m.strip.lengte - m.strip.breedte, e: m.e, opzij: (i + 1) * m.opzij, rust: 0, omhoog: (i + 1) * m.omhoog, lagen: keuze.lagen, breedte: keuze.breedte, splitpen: m.splitpen.doorsnee, gat: m.splitpen.gat, laag: maat.laag, ouder: ouder.naam, been: m.splitpen.lengte },
      };
      uit.bakken.push(info);
      uit.geplaatst.push(plaatsRomp(motor.bereken(maat.naam), info, b.bakjes[i]!, motor.letter(maat.naam), motor.opties));
    }
  }
  return uit;
}
