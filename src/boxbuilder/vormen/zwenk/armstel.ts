// H27, 27.31 ZN1–ZN3 (V525–V529), ZN4: de maten van de zwenkniveaus en van een armstel: de vaste namen en codes, de keuze
// (hb, splitpen), de armlengte, de draaipunten, de eindstop, de splitpen, de plaats van een bak bij een hoek en de koppen
// van de splitpennen in 3D. Verplaatst uit regels.ts (0.9.12, fase B). Zuivere functies, geen DOM.
export { GROEP_ARM } from ".";
import { rondKarton } from "../../kern/afronden";
import { bouwBak, type Bak } from "../../kern/bouwstenen/bak";
import { P, standaardInstellingen, waarde, type Ontwerp } from "../../kern/ontwerp";
import { prismaBlok, type Blok3D } from "../../kern/ruimte";
import type { TemplateResultaat } from "../../kern/templates/type";
import { BASIS } from "../../kern/modulair/basis";
import { STANDAARD_MODULAIR, ZWENK, type Zwenk } from "../../kern/modulair/boom";
import { zwenkBak } from "../../kern/modulair/rompen";
import { heeftOpbouw, opbouwVan, werkwijze } from "./opbouw";
import { armstelKeuze, rompMaten, type RompMaat } from "./zones";

/** ZN2: de code van de plaat van een arm (3 platen per arm). */
export const ARM_CODE = "ZA";
/** ZN3: de code van de splitpen bij de hulpmiddelen. */
export const SPLITPEN_CODE = "splitpen";
/** ZN3 (V577): de kop van een splitpen is 4 breder dan de splitpen. */
export const SPLITPEN_KOP_RAND = 4;
/** ZN3 (stap D, V577): de groep van de koppen van de splitpennen in 3D. */
export const GROEP_SPLITPEN = "splitpen";
/** ZN2, V602 (stap E): het bekledingsvlak van de armen (één vel per arm). */
export const ARM_VLAK = "arm.buiten";
/** ZN3, V603 (stap E): de twee samenvoegingen: de armen met splitpennen op de doos, dan de zwenkbakken op de armen. */
/** 27.35, AK7, BO8 (0.9.12): de code van de armen van de n-de maat: ZA, ZAB, ZAC, … Een letter, geen cijfer: "ZA2" is het tweede stuk van ZA (HT6 c). */
export const armCode = (i: number): string => (i === 0 ? ARM_CODE : `${ARM_CODE}${String.fromCharCode(65 + i)}`);
export const ARMEN_OP_DOOS = "armenOpDoos";
export const BAKKEN_OP_ARMEN = "bakkenOpArmen";
/** RP5: het onderdeel van de (linker of twee gelijke) zwenkbak in het bouwplan. */
export const ZWENKBAK = "zwenkbak";
/** RP5 (V554): de codes van de kartondelen van een zwenkbak krijgen deze letter erachter (A → AZ); een rechter bak met een eigen inhoud ook de R (A → AZR). */
export const ZWENK_LETTER = "Z";
export const ZWENK_LETTER_RECHTS = "ZR";
/** ZN2: de vier armen van een bak: 2 op de voorwand en 2 op de achterwand; 1 = het dichtst bij de kopwand van de doos. */
export const ARMEN = ["voor1", "voor2", "achter1", "achter2"] as const;
export type ArmNaam = (typeof ARMEN)[number];

export const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/** Is dit de basis zwenk (de tabel BASIS: de doos en twee zwenkbakken)? */
export const isZwenk = (o: Pick<Ontwerp, "modulair">): boolean => BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen === "zwenk";

/** ZN1, ZN3: het veld `modulair.zwenk` met de standaard voor wat ontbreekt (hb = 40, splitpen = 4). */
export function zwenkKeuze(o: Pick<Ontwerp, "modulair">): Required<Pick<Zwenk, "hb" | "splitpen">> {
  const k = o.modulair?.zwenk ?? {};
  // BO2: bij de werkwijze boren is de standaard van de splitpen 3
  return { hb: k.hb ?? ZWENK.hb, splitpen: werkwijze(o).splitpen };
}

/** ZN1–ZN3: de maten van de zwenkniveaus (alle in mm; "bekleed" = met het papier; hoeken in radialen). */
export interface ZwenkMaten {
  t: number;
  p: number;
  /** ts = t + 2p: een beklede wand. */
  ts: number;
  /** ZN1, H11.1: de doos: een bak van binnen Li × Wi × Hi. */
  doos: Bak;
  /** ZN1: de hoogte hb van een zwenkbak (karton: de wand B). */
  hb: number;
  /** ZN1, H11.1: één zwenkbak: Li = (de beklede lengte van de doos − c) ÷ 2 − 2p − 2t, naar beneden; Wi van de doos; Hi = hb − t. */
  bak: Bak;
  /** ZN1 (MR1): de hoogte van de ruimte van de bak: Hi − p. */
  hr: number;
  /** ZN1: tussen de beklede bakken: de beklede lengte van de doos − 2 × de beklede lengte van een bak (c en de afronding). */
  naad: number;
  /** ZN2 (V526): de eindstop: de bak rust open ten minste ts + 2 op de rand van de doos. */
  stop: number;
  /** ZN2 (V527): de hoogte tussen de draaipunten: 20 onder de rand van de doos + 20 boven de onderkant van de bak. */
  hoogte: number;
  /** ZN2: de armlengte hart op hart: √(hoogte² + ((de bak − de stop) ÷ 2)²), exact en naar beneden op 0,5. */
  armExact: number;
  arm: number;
  /** ZN2: de helft van de weg opzij: √(arm² − hoogte²). */
  half: number;
  /** ZN2: de bak gaat 2 × de helft opzij; zij rust open (de bak − opzij) op de rand. */
  opzij: number;
  rust: number;
  /** ZN2: de beginhoek van de arm (0 = plat naar het midden van de doos): asin(hoogte ÷ arm); de draai: 180° − 2 × de beginhoek. */
  beginhoek: number;
  draai: number;
  /** ZN2: halverwege gaat de bak (de armlengte − de hoogte) omhoog. */
  omhoog: number;
  /** ZN2: de afstand tussen de twee armen van een paar: e × sin(de beginhoek) ≥ 15 + 1, e naar boven op 0,5. */
  e: number;
  /** ZN2: de draaipunten in de doos, vanaf de beklede kopwand; in de bak (dicht), vanaf haar buiteneind. */
  inDoos: [number, number];
  inBak: [number, number];
  /** ZN2: het verste draaipunt van de bak blijft 12 van haar eind (`zwenkLengte`). */
  past: boolean;
  /** ZN2: de plaat van een arm: (de armlengte + 15) × 15, 3 lagen per arm; 8 armen, 24 platen. */
  armplaat: { lengte: number; breedte: number; lagen: number; dikte: number; armen: number; platen: number };
  /** ZN3 (V529): de splitpen: de doorsnee, het gat (+ 0,5), de lengte (de arm + de wand + 6, naar boven op 1) en het aantal (16). */
  splitpen: { doorsnee: number; gat: number; lengte: number; aantal: number; /** BO5: bij boren: het kleinste been dat past. */ nodig?: number };
  /** ZN3: wat de armen en de koppen per kant aan de breedte toevoegen: 3t + 2p + 1,5. */
  perKant: number;
  /** ZN1, ZN3: de beklede buitenmaat dicht: de lengte, de breedte met de armen en de koppen, de hoogte van doos en bak. */
  dicht: { lengte: number; breedte: number; hoogte: number };
  /** ZN2: de beklede lengte open: de doos + 2 × de weg opzij. */
  open: { lengte: number };
}

/** AK2: de invoer van de rekenfunctie van één armstel ketting: geen ontwerp. */
export interface ArmstelInvoer {
  /** De beklede lengte van de bak die aan het armstel hangt. */
  lengte: number;
  t: number;
  p: number;
  /** AK7: het aantal lagen grijsbord en de breedte van een arm; de doorsnee van de splitpen. */
  lagen: number;
  breedte: number;
  splitpen: number;
  /** BO2: de speling van het gat om de splitpen (ontbreekt: 0,5) en wat het been ten minste spreidt (ontbreekt: 6). */
  gatSpel?: number;
  spreiden?: number;
  /** BO5: het been van de splitpen als het een gegeven is (boren); ontbreekt: het been is een uitkomst (27.31). */
  been?: number;
  /** AK3, AK4 (koppeling/armplaats.ts): het armstel staat zoveel verder naar het midden, en zijn armen liggen zoveel verder van de wand; ontbreekt: 0. */
  schuif?: number;
  buiten?: number;
  /** AK2, AK6, ZO7: zoveel ligt het buiteneind van de bak dicht terug van de kopwand van haar ouder (een kortere bak op een bak); ontbreekt: 0. */
  terug?: number;
  /** ZO8 (onder een kap): de armen liggen binnen de wand van de ouder, met zoveel ruimte ertussen (`spleetTotWand`); de kop van de splitpen zit buiten op die wand. */
  spleet?: number;
}

/** AK1, AK2: de maten van één armstel ketting (4 armen, 8 splitpennen): de velden van `ZwenkMaten` die bij de armen horen. */
export type ArmstelMaten = Pick<ZwenkMaten, "stop" | "hoogte" | "armExact" | "arm" | "half" | "opzij" | "rust" | "beginhoek" | "draai" | "omhoog" | "e" | "inDoos" | "inBak" | "past" | "armplaat" | "splitpen" | "perKant">;

/**
 * AK1, AK2 (ZN2, ZN3): de maten van één armstel ketting uit de beklede lengte van haar bak en de velden van het armstel.
 * `inDoos` en `inBak` tellen vanaf het buiteneind van de bak (dicht gelijk met de beklede kopwand van de ouder, tenzij
 * `terug`). Geldt voor elke laag, met en zonder middenbak.
 */
export function armstelMaten(inv: ArmstelInvoer): ArmstelMaten {
  const { lengte, t, p } = inv;
  const ts = t + 2 * p;
  // ZN2 (V526): de eindstop ts + 2; (V527): de draaipunten 20 onder de rand en 20 boven de onderkant: 40 ertussen
  const stop = ts + ZWENK.stop;
  const hoogte = 2 * ZWENK.draai;
  // ZN2: de armlengte (hart op hart), naar beneden op 0,5
  // (AK6, ZO7: een bak die dicht `terug` ligt, moet zoveel verder opzij om open op dezelfde eindstop te rusten)
  const terug = inv.terug ?? 0;
  const armExact = Math.hypot(hoogte, (lengte + terug - stop) / 2);
  const arm = rondKarton(armExact, "in");
  const half = Math.sqrt(Math.max(0, arm * arm - hoogte * hoogte));
  const beginhoek = Math.asin(Math.min(1, hoogte / arm));
  // ZN2: e × sin(de beginhoek) ≥ 15 + 1, e naar boven op 0,5
  const e = rondKarton(r6((inv.breedte + ZWENK.armSpel) / Math.sin(beginhoek)), "om");
  // ZN2: de draaipunten: in de doos op 12 en 12 + e van de kopwand; in de bak (dicht) de helft verder
  const inDoos: [number, number] = [ZWENK.rand, ZWENK.rand + e];
  const inBak: [number, number] = [inDoos[0] + half, inDoos[1] + half];
  // AK3: het hele armstel schuift langs de wand: de armen, hun hoek en de weg blijven gelijk
  // (zonder verschuiving staat het eerste draaipunt 12 van de kopwand van de ouder, ook bij een bak die `terug` ligt)
  const schuif = (inv.schuif ?? 0) - terug;
  const langs = (u: readonly [number, number]): [number, number] => (schuif === 0 ? [u[0], u[1]] : [r6(u[0] + schuif), r6(u[1] + schuif)]);
  // ZN3: de arm bekleed (3t + 2p), de wand bekleed (t + 2p) en 6 om te spreiden, naar boven op 1
  const armDik = inv.lagen * t;
  // AK4: liggen de armen verder naar buiten, dan is de splitpen zoveel langer en telt de buitenmaat het mee
  const buiten = inv.buiten ?? 0;
  const perKant = inv.spleet !== undefined ? ZWENK.kop : armDik + 2 * p + ZWENK.kop + buiten;
  const nodig = Math.ceil(armDik + 2 * p + ts + buiten + (inv.spleet ?? 0) + (inv.spreiden ?? ZWENK.spreiden) - 1e-9);
  return {
    stop,
    hoogte,
    armExact,
    arm,
    half,
    opzij: 2 * half,
    rust: lengte + terug - 2 * half,
    beginhoek,
    draai: Math.PI - 2 * beginhoek,
    omhoog: arm - hoogte,
    e,
    inDoos: langs(inDoos),
    inBak: langs(inBak),
    past: inBak[1] - terug <= lengte - ZWENK.rand + 1e-9,
    armplaat: { lengte: arm + inv.breedte, breedte: inv.breedte, lagen: inv.lagen, dikte: armDik, armen: ARMEN.length, platen: ARMEN.length * inv.lagen },
    // ZN3: het been = de beklede arm + de beklede wand + spreiden, naar boven op 1; BO5: bij boren is het been een gegeven
    splitpen: { doorsnee: inv.splitpen, gat: inv.splitpen + (inv.gatSpel ?? ZWENK.gatSpel), lengte: inv.been ?? nodig, aantal: 2 * ARMEN.length, ...(inv.been !== undefined ? { nodig } : {}) },
    perKant,
  };
}

/**
 * 27.35, ZO5, AK6 (0.9.12): de hoogte van het geheel dicht en de lengte met alle lagen zwenkbakken open, bekleed. Een bak op
 * laag n ligt open de weg van haar eigen armen en die van alle bakken onder haar verder naar buiten. `links`: het linker eind open. Een trap
 * telt hier dicht: regels.ts telt haar weg erbij.
 */
export function maatVanLagen(rompen: readonly RompMaat[], t: number, p: number): { hoogte: number; open: number; links: number } {
  const weg = new Map<string, number>();
  let [links, rechts, hoogte, laagst] = [0, 0, 0, 0];
  // (de ouder staat vóór haar kinderen: de volgorde van de boom)
  for (const x of rompen) {
    const lengte = x.bak.bekleed.lengte;
    // (de weg opzij volgt alleen uit de lengte en de plaats van de bak, niet uit de velden van het armstel)
    const eigen = x.koppeling === "zwenk" && x.kant !== undefined ? x.kant * armstelMaten({ lengte, t, p, lagen: ZWENK.armLagen, breedte: ZWENK.armBreed, splitpen: ZWENK.splitpen, ...(x.terug ? { terug: x.terug } : {}) }).opzij : 0;
    const dx = eigen + (x.ouder !== undefined ? (weg.get(x.ouder) ?? 0) : 0);
    weg.set(x.naam, dx);
    links = Math.min(links, x.x + dx - lengte / 2);
    rechts = Math.max(rechts, x.x + dx + lengte / 2);
    hoogte = Math.max(hoogte, x.y + x.bak.bekleed.hoogte);
    laagst = Math.min(laagst, x.y); // (OB8: de romp onder de doos ligt op negatieve y)
  }
  return { hoogte: r6(hoogte - laagst), open: r6(rechts - links), links };
}

/**
 * ZN1–ZN3 (V525–V529): de maten van de zwenkniveaus uit de invoer (Li, Wi en Hi van de doos; hb en de doorsnee van de
 * splitpen uit het veld `zwenk`): de doos, één bak van de standaard (GG1) en haar armstel, met de armen en de splitpennen
 * van beide bakken samen. `Li` (optioneel): reken met een andere lengte van de doos (voor de kleinste doos).
 */
export function zwenkMaten(o: Ontwerp, Li = waarde(o, "Li")): ZwenkMaten {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const p = P;
  const ts = t + 2 * p;
  const keuze = zwenkKeuze(o);
  // ZN1, H11.1: de doos is de bouwsteen bak
  const doos = bouwBak(Li, waarde(o, "Wi"), waarde(o, "Hi"), t, p);
  // ZN1: de bak: Li = (de beklede lengte van de doos − c) ÷ 2 − 2p − 2t, naar beneden op 0,5; Wi = Wi van de doos; hb is
  // het karton van de wand B: Hi = hb − t
  const o2: Ontwerp = Li === waarde(o, "Li") ? o : { ...o, parameters: { ...o.parameters, Li: { waarde: Li, bron: "gebruiker", status: "vastgezet" } } };
  // 27.35, GG1, AK2 (0.9.12): met een opbouw: de eerste romp aan een armstel en haar armstel; het aantal armstellen uit de boom
  const w = werkwijze(o);
  const zwenkend = heeftOpbouw(o) ? rompMaten(o2).rompen.filter((x) => x.koppeling === "zwenk" && x.kant !== undefined) : undefined;
  const eerste = zwenkend?.[0];
  const maat = eerste ?? (zwenkend ? rompMaten(o2).rompen.find((x) => x.koppeling === "zwenk") : undefined) ?? zwenkBak(o2); // (alleen een trap: haar bakje)
  const stellen = zwenkend?.length ?? 2;
  const kp = eerste?.knoop?.koppeling;
  const stel = armstelKeuze(kp?.soort === "zwenk" ? opbouwVan(o).armstellen?.[kp.armstel] : undefined, { lagen: w.lagen, splitpen: keuze.splitpen });
  const bak = bouwBak(maat.Li, maat.Wi, maat.Hi, t, p);
  const lengte = bak.bekleed.lengte;
  const a = armstelMaten({ lengte, ...(eerste?.terug ? { terug: eerste.terug } : {}), t, p, lagen: stel.lagen, breedte: stel.breedte, splitpen: stel.splitpen, gatSpel: w.gatSpel, spreiden: w.spreiden, ...(w.been !== undefined ? { been: w.been } : {}) });
  const lagen = zwenkend ? maatVanLagen(rompMaten(o2).rompen, t, p) : undefined;
  return {
    t,
    p,
    ts,
    doos,
    hb: keuze.hb,
    bak,
    hr: maat.Hi - p,
    naad: r6(doos.bekleed.lengte - 2 * lengte),
    stop: a.stop,
    hoogte: a.hoogte,
    armExact: a.armExact,
    arm: a.arm,
    half: a.half,
    opzij: a.opzij,
    rust: a.rust,
    beginhoek: a.beginhoek,
    draai: a.draai,
    omhoog: a.omhoog,
    e: a.e,
    inDoos: a.inDoos,
    inBak: a.inBak,
    past: a.past,
    // ZN2: 8 armen, 24 platen; ZN3: 16 splitpennen (twee armstellen)
    armplaat: { ...a.armplaat, armen: stellen * a.armplaat.armen, platen: stellen * a.armplaat.platen },
    splitpen: { ...a.splitpen, aantal: stellen * a.splitpen.aantal },
    perKant: a.perKant,
    dicht: { lengte: doos.bekleed.lengte, breedte: r6(doos.bekleed.breedte + 2 * a.perKant), hoogte: lagen?.hoogte ?? r6(doos.bekleed.hoogte + bak.bekleed.hoogte) },
    open: { lengte: lagen?.open ?? r6(doos.bekleed.lengte + 4 * a.half) },
  };
}

/**
 * ZN2 (V528): de kleinste lengte Li van de doos waarbij de armen op de bak passen, op stappen van 0,5 (H1.1): de eerste
 * lengte boven de laatste die niet past (bij de standaard: 177,5).
 */
export function zwenkKleinsteLengte(o: Ontwerp): number {
  let fout = 0;
  for (let Li = 20; Li <= 400; Li += 0.5) if (!zwenkMaten(o, Li).past) fout = Li;
  return fout + 0.5;
}

/** ZN4: de plaats van een bak bij een hoek van de arm (radialen; 0 = plat naar het midden van de doos): opzij en omhoog vanaf dicht. */
export function zwenkPlaats(m: Pick<ZwenkMaten, "arm" | "beginhoek" | "hoogte">, hoek: number): { opzij: number; omhoog: number } {
  return { opzij: m.arm * (Math.cos(m.beginhoek) - Math.cos(hoek)), omhoog: m.arm * Math.sin(hoek) - m.hoogte };
}

/** ZN4: de afstand tussen de twee armen van een paar bij een hoek van de arm: e × sin(de hoek). */
export const armAfstand = (m: Pick<ZwenkMaten, "e">, hoek: number): number => m.e * Math.sin(hoek);

/**
 * ZN3 (0.9.6, stap D; V557, V577): de koppen van de splitpennen voor de 3D-weergave: per arm twee ronde koppen, buiten op
 * de arm, op zijn draaipunt in de doos en op dat in de bak (16 bij twee bakken). Een kop is een schijf van de doorsnee
 * van de splitpen + 4, 1,5 dik (ZN3: de kop telt 1,5 in de buitenmaat). Hij volgt de buitenste laag van zijn arm
 * (`volgt`): de kop ligt op een draaipunt en blijft daar in elke stand. De gaten liggen onder de koppen en worden niet
 * getekend. Geen karton en niet in `blokken`: de stuklijst, de buitenmaat en KB5 veranderen niet.
 */
export function splitpenBlokken(r: Pick<TemplateResultaat, "modulair" | "blokken">): Blok3D[] {
  const plan = r.modulair?.zwenk;
  if (!plan) return [];
  // 27.35, AT5 (0.9.12): de strips van een trap: een kop op elk draaipunt
  const armen = plan.bakken.flatMap((bak) => bak.armen.map((arm) => ({ scharnier: arm.scharnier, blokken: arm.blokken, doorsnee: bak.maten?.splitpen ?? plan.splitpen.doorsnee, wand: bak.maten?.wandvlak, punten: [{ waar: "doos", punt: arm.inDoos }, { waar: "bak", punt: arm.inBak }] })));
  const schijf = (straal: number, x: number, y: number): [number, number][] => Array.from({ length: 16 }, (_, i) => [x + straal * Math.cos((i * Math.PI) / 8), y + straal * Math.sin((i * Math.PI) / 8)] as [number, number]);
  const strips = (plan.trappen ?? []).flatMap((x) => x.strips.map((s) => ({ scharnier: s.scharnier, blokken: s.blokken, doorsnee: x.splitpen.doorsnee, wand: x.wandvlak, punten: s.punten.map((punt, i) => ({ waar: i === 0 ? "doos" : `bak${i}`, punt })) })));
  // 27.35, SA5: de twee koppen op de benen van het handvat van de kap
  const greep = plan.kap?.handvat;
  const opKap = (greep?.punten ?? []).map(([x, y, z], i): Blok3D => ({ ...prismaBlok(`${greep!.scharnier}.splitpen.${i + 1}`, SPLITPEN_CODE, GROEP_SPLITPEN, 1, schijf((greep!.splitpen.doorsnee + SPLITPEN_KOP_RAND) / 2, x, z), y, y + ZWENK.kop), materiaal: "papier", volgt: greep!.blokken.at(-1)! }));
  return [...opKap, ...[...armen, ...strips].flatMap((arm) => {
    // 27.35, AK7: met een eigen opbouw de splitpen van het armstel van deze bak
    const straal = (arm.doorsnee + SPLITPEN_KOP_RAND) / 2;
    const lagen = arm.blokken.flatMap((id) => r.blokken.filter((b) => b.id === id));
    if (!lagen.length) return [];
    // de buitenkant van de arm: voor op +z, achter op −z
    const voor = arm.punten[0]!.punt[2] >= 0 ? 1 : -1;
    const buiten = voor > 0 ? Math.max(...lagen.map((b) => b.max[2])) : Math.min(...lagen.map((b) => b.min[2]));
    const laag = lagen.find((b) => (voor > 0 ? b.max[2] : b.min[2]) === buiten) ?? lagen[lagen.length - 1]!;
    // (ZO8: onder een kap zit de kop van het punt in de ouder buiten op haar wand)
    const kop = (waar: string): [number, number] => { const z = waar === "doos" && arm.wand !== undefined ? voor * arm.wand : buiten; return voor > 0 ? [z, z + ZWENK.kop] : [z - ZWENK.kop, z]; };
    return arm.punten.map(({ waar, punt }): Blok3D => ({ ...prismaBlok(`${arm.scharnier}.splitpen.${waar}`, SPLITPEN_CODE, GROEP_SPLITPEN, 2, schijf(straal, punt[0], punt[1]), ...kop(waar)), materiaal: "papier", volgt: laag.id }));
  })];
}
