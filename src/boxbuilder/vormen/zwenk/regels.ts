// H27, 27.31 ZN1–ZN4 (V525–V530; met RP1, RP3, RP4 en RP5; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): de basis
// zwenk, de zwenkniveaus: een doos (H11.1, invoer Li, Wi, Hi) met twee bakken erop, links en rechts. Elke bak hangt aan
// 4 armen (2 op de voorwand, 2 op de achterwand) en zwenkt over een boog naar buiten; zij blijft recht en komt op
// dezelfde hoogte uit, met haar bodem op de kopwand van de doos (de eindstop).
//
// Zo werkt de kern ermee: de doos en elke bak zijn een romp (RP1): een gewone modulaire doos met één ruimte, die de
// bestaande motor uitrekent (`rompOntwerp` geeft een zwenkbak haar eigen Li, Wi en Hi). Dit bestand rekent de maten
// (ZN1–ZN3), zet de bakken op de rand van de doos, bouwt de armen en de beweging (ZN4, RP3: de eerste arm is een
// scharnier, de bak is zijn kind met `recht`, de andere armen zijn kinderen van de bak met `recht`; fase 1 de bakken,
// fase 2 wat in de doos en in de bakken zit) en telt de stuklijst op (RP5). Zuivere functies, geen DOM.
import { karton, type Plaat } from "../../kern/bouwstenen/karton";
import { vlak } from "../../kern/bekleding/vlakken";
import type { Ontwerp } from "../../kern/ontwerp";
import { type Blok3D, type Ladebeweging, type Mat, type Scharnier, type Vec3 } from "../../kern/ruimte";
import { standInFasen, type Beweging, type Stand } from "../../kern/stand";
import { metCode, voegSamen } from "../../kern/templates/gemeen";
import type { Hulpmiddel, TemplateMelding, TemplateResultaat } from "../../kern/templates/type";
import { BASIS } from "../../kern/modulair/basis";
import { STANDAARD_MODULAIR, ZWENK, type Zwenk } from "../../kern/modulair/boom";
import type { RompDeel } from "../../kern/modulair/module/gedeeld";
import { ladeFase, onderDek, plaatsRomp, rompBakkenVan, voegBand, type GeplaatsteRomp, type LadetorenRomp } from "../../kern/modulair/romp-plaats";
import { alleRompen, naadWandenVan, rompenZonderPlaats, rompSoorten, ZWENK_LINKS, ZWENK_RECHTS, type RompSoort } from "../../kern/modulair/rompen";
import { armCode, ARM_VLAK, maatVanLagen, r6, SPLITPEN_CODE, ZWENK_LETTER, ZWENK_LETTER_RECHTS, ZWENKBAK, zwenkKleinsteLengte, zwenkMaten, type ZwenkMaten } from "./armstel";
import { losseRompBakken } from "./beeld";
import { kleinsteDoos, opbouwMeldingen, zwenkStellen } from "./controles";
import { zwenkFouten, zwenkLosseBakken } from "./fouten";
import { bouwKetting, type ZwenkArm } from "./koppeling/ketting";
import { bouwOnder, type OnderPlan } from "./koppeling/onder";
import { bouwHoeklinnen, type HoekPlan } from "./hoeklinnen";
import { montages, rompDeelId } from "./bouwplan";
import { armHulpmiddelen } from "./boorstap";
import { bouwSoorten, rompLetters, rompNaamVan, soortNaamVan, zwenkDiepte } from "./namen";
import { metRompModules } from "./modules";
import { heeftOpbouw, opbouwVan, werkwijze } from "./opbouw";
import { rompMaten } from "./zones";
import { bouwKap, isKapScharnier, kapTeLaag, kapTop, kapVan, type KapPlan } from "./schaal";
import { bouwTrappen, type TrapPlan } from "./trap-bouw";
import { trapFouten, trapKleinsteLengte, trapStellen } from "./trap-regels";

export type { ZwenkArm };

// 0.9.12, fase B: de maten (armstel.ts), de weigeringen (fouten.ts) en het bouwplan (bouwplan.ts) staan in eigen bestanden
export * from "./armstel";
export * from "./bouwplan";
export * from "./fouten";

/** Het gereedschap Zwenk (ZN1, ZN3): de hoogte van de bakken en de doorsnee van de splitpen; null = terug naar de standaard. */
export interface ZwenkWijziging {
  hb?: number | null;
  splitpen?: number | null;
}

/** ZN1, ZN3: het veld `modulair.zwenk` na een wijziging; een leeg veld verdwijnt uit het ontwerp (ontbreekt = de standaard). */
export function metZwenk(o: Ontwerp, w: ZwenkWijziging): Ontwerp {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const nu: Zwenk = { ...(m.zwenk ?? {}) };
  if (w.hb === null) delete nu.hb;
  else if (w.hb !== undefined) nu.hb = w.hb;
  if (w.splitpen === null) delete nu.splitpen;
  else if (w.splitpen !== undefined) nu.splitpen = w.splitpen;
  const { zwenk: _z, ...rest } = m;
  void _z;
  return { ...o, modulair: Object.keys(nu).length ? { ...rest, zwenk: nu } : rest };
}

/** RP1, ZN1: een zwenkbak in het plan. */
export interface ZwenkBakPlan extends LadetorenRomp {
  kant: "links" | "rechts";
  armen: ZwenkArm[];
  /** 27.35, AT1 (0.9.12): een bakje van een trap (`plan.trappen`), het hoeveelste van onderen; `armen` is dan leeg. In `maten` is `omhoog` dan de hoogte open. */
  trap?: { armstel: string; nr: number };
  /**
   * ZN4 (V567): de lades van deze bak die door haar wand aan de naad schuiven (naar de andere bak toe): zij kunnen alleen
   * open als de bakken uit zijn en doen in KB5 met de bakken dicht niet mee.
   */
  naadLades: string[];
  /** 27.35, AK2 (0.9.12): met een opbouw: de maten van het armstel van deze bak, haar laag en haar ouder; ontbreekt: die van het plan. */
  maten?: { arm: number; e: number; opzij: number; rust: number; omhoog: number; lagen: number; breedte: number; splitpen: number; gat: number; laag: number; ouder: string; /** ZN3, BO5: het been van de splitpen. */ been: number; /** AK3: zoveel verder naar het midden in de wand; AK4: de armen zoveel verder van de wand; ontbreekt: 0. */ schuif?: number; buiten?: number };
}

/** ZN1–ZN4, RP3, RP5: de berekende gegevens van de zwenkniveaus in het plan (`TemplateResultaat.modulair.zwenk`). */
export interface ZwenkPlan {
  /** ZN1: de bak bekleed (lengte × breedte × hoogte), haar netto ruimte en Hr, en de naad tussen de bakken. */
  bak: { lengte: number; breedte: number; hoogte: number; netto: { lengte: number; breedte: number }; hr: number };
  naad: number;
  /** ZN2: de armlengte, e, de weg opzij, de rust op de rand en hoe ver de bak halverwege omhoog gaat. */
  arm: number;
  e: number;
  opzij: number;
  rust: number;
  omhoog: number;
  /** ZN2, ZN4: de hoek van de arm dicht, de draai en de hoek open, in graden. */
  beginhoek: number;
  draai: number;
  eindhoek: number;
  /** ZN3: de splitpen en het gat. */
  splitpen: ZwenkMaten["splitpen"];
  /** ZN1, ZN3: de beklede buitenmaat dicht en de beklede lengte open. */
  dicht: ZwenkMaten["dicht"];
  open: ZwenkMaten["open"];
  /** ZN2 (V528): de kleinste lengte van de doos. */
  kleinsteLengte: number;
  /** De bakken (leeg als zij niet gebouwd zijn: `zwenkLengte` of `zwenkHoogte`). */
  bakken: ZwenkBakPlan[];
  /** RP5 (V520): de soorten: de doos, en de bakken (gelijke bakken samen, × 2). */
  soorten: RompSoort[];
  /** 27.35, KL1, KL2 (0.9.12): de rompen zonder armen (vast of los op de rand); ontbreekt: geen. */
  anderen?: (LadetorenRomp & { koppeling: "vast" | "los"; ouder: string; beweegt: boolean; naadLades?: string[] })[];
  /** 27.35, OB8 (0.9.12): de romp onder de doos (een ladevak of een ladekast), op negatieve y; ontbreekt: geen. */
  onder?: OnderPlan;
  /** 27.35, AT1–AT6 (0.9.12): de trappen; ontbreekt: geen. */
  trappen?: TrapPlan[];
  /** 27.35, SA1–SA5 (0.9.12): de kap van twee schalen; ontbreekt: geen. */
  kap?: KapPlan;
  /** 27.35, FA36 (0.9.12): de stroken linnen onder een vaste bak met een handvat; ontbreekt: geen (de hoek is niet vrij, of geen handvat). */
  hoeklinnen?: HoekPlan[];
  /** 27.35, BO1 (0.9.12): de werkwijze boren; ontbreekt: aftekenen en prikken. */
  gaten?: "boren";
  /** 27.35, OB2, HB2 (0.9.12): een eigen opbouw: de doos heeft haar bouwplan ook als er niets op haar rand gebouwd is; ontbreekt: de standaard. */
  eigen?: true;
}

/** VG1: een beweging van `lades` die geen lade is: een dek, een plateau, een inzet of een losse bak gaat omhoog of eraf. */
const GEEN_LADE = /^(?:[^~]*~)?(?:plateau|inzet|bak|dekseltje|schuif|vals)\./;

const schuif = (d: Vec3): Mat => [1, 0, 0, d[0], 0, 1, 0, d[1], 0, 0, 1, d[2]];

/** ZN2, AT7: passen de armen, de draaipunten en de trappen? Anders worden de bakken aan een armstel gemeld en niet gebouwd. */
export const bakkenPassen = (o: Ontwerp, fouten = zwenkFouten(o)): boolean => !fouten.some((f) => f.code === "zwenkLengte" || f.code === "zwenkHoogte" || f.code.startsWith("armstelPlaats")) && !(heeftOpbouw(o) && zwenkStellen(o).some((s) => !s.a.past)) && !trapFouten(o).length;

/**
 * ZN1–ZN4 (V525–V530): de zwenkniveaus. `berekenRomp` rekent één romp uit als een modulaire doos met één ruimte (de motor
 * van bouw.ts); `voegHulpmiddel` telt gelijke hulpmiddelen op (MG4).
 */
export function bouwZwenk(o: Ontwerp, berekenRomp: (o: Ontwerp, romp?: string) => TemplateResultaat, voegHulpmiddel: (lijst: Hulpmiddel[], h: Hulpmiddel) => void): TemplateResultaat {
  // 27.35, MO2, MO3 (0.9.12): met een opbouw: de klepstop en het handvatschot van een romp
  berekenRomp = metRompModules(o, berekenRomp);
  const maten = zwenkMaten(o);
  const { t, p, doos, bak } = maten;
  const rompen = alleRompen(o);
  const soorten = bouwSoorten(o, rompSoorten(o)); // (AT2, BO8: elk bakje van een trap apart)
  const fouten = zwenkFouten(o);
  // ZN2 (V528; MR22: een maat die een kader breekt, gaat door met een melding): passen de armen niet (`zwenkLengte`) of
  // de draaipunten niet (`zwenkHoogte`), dan worden de bakken en de armen gemeld en NIET gebouwd: de doos staat er alleen
  const metBakken = bakkenPassen(o, fouten);
  const doosR = berekenRomp(rompen[0]!.ontwerp);
  const meldingen: TemplateMelding[] = [];
  const gezien = new Set<string>();
  // RP5, MR22 (stap D, V581): een melding van een romp (de doos, een zwenkbak) noemt haar romp (`romp`); een gelijke
  // melding van een andere romp staat er één keer, met beide rompen
  const perMelding = new Map<string, TemplateMelding>();
  const meld = (lijst: TemplateMelding[], romp?: string) => {
    for (const x of lijst) {
      const k = JSON.stringify(x);
      const al = perMelding.get(k);
      if (al && romp !== undefined && al.rompen && !al.rompen.includes(romp)) al.rompen.push(romp);
      if (!gezien.has(k)) {
        const nieuw: TemplateMelding = romp !== undefined ? { ...x, rompen: [romp] } : x;
        perMelding.set(k, nieuw);
        meldingen.push(nieuw);
      }
      gezien.add(k);
    }
  };
  // (27.35, AK1: met een eigen opbouw per romp; 0 = geen bak aan een armstel volgt de lengte van de doos)
  const kleinsteLengte = heeftOpbouw(o) ? Math.max(kleinsteDoos(o) ?? 0, ...trapStellen(o).map((s) => trapKleinsteLengte(o, s))) : zwenkKleinsteLengte(o);
  const graden = (rad: number) => (rad * 180) / Math.PI;
  const plan: ZwenkPlan = {
    bak: { lengte: r6(bak.bekleed.lengte), breedte: r6(bak.bekleed.breedte), hoogte: r6(bak.bekleed.hoogte), netto: { lengte: r6(bak.netto.lengte), breedte: r6(bak.netto.breedte) }, hr: r6(maten.hr) },
    naad: maten.naad,
    arm: maten.arm,
    e: maten.e,
    opzij: maten.opzij,
    rust: maten.rust,
    omhoog: maten.omhoog,
    beginhoek: graden(maten.beginhoek),
    draai: graden(maten.draai),
    eindhoek: graden(Math.PI - maten.beginhoek),
    splitpen: maten.splitpen,
    dicht: maten.dicht,
    open: maten.open,
    kleinsteLengte,
    bakken: [],
    soorten,
    ...(werkwijze(o).boren ? { gaten: "boren" as const } : {}),
    ...(heeftOpbouw(o) ? { eigen: true as const } : {}),
  };
  const eind = (r: TemplateResultaat): TemplateResultaat => {
    // ZN2 (V556; V571): de melding van `zwenkHoogte` zegt welk deel te laag is: een eigen tekst voor de bak en de doos
    // (27.35, AK7: zo ook de lagen en de breedte van een armstel)
    // 27.35, PA1 (0.9.12): een fout van de opbouw staat bij haar romp
    for (const f of fouten) meld([{ code: `zwenk-${f.code}${f.code === "zwenkHoogte" ? (f.waarden.deel === "doos" ? "Doos" : "Bak") : f.code === "opbouwArmstelMaat" ? (f.waarden.maat === "lagen" ? "Lagen" : "Breedte") : f.waarden.deel === "bak" ? "Bak" : ""}`, waarden: f.waarden }], f.romp);
    // V630 (6a): een losse bak of een inzet onder de open zwenkbak: toegestaan en gemeld (één keer, ook bij meer vakken)
    if (metBakken) meld(zwenkLosseBakken(o).map((f) => ({ code: f.bak ? "zwenk-zwenkLosseBakBak" : "zwenk-zwenkLosseBak", waarden: { over: f.over } })));
    // 27.35, BO5, VG1, KA1 (0.9.12): de meldingen van de opbouw: het been van de splitpen, de volgorde, het kantelen
    if (metBakken) for (const x of opbouwMeldingen(o, r)) meld([x.melding], x.romp);
    // RP1, RP6: een romp zonder plaats (een naam van een andere basis, uit een bestand): bewaard, niet gebouwd, gemeld
    meld(rompenZonderPlaats(o).map((naam) => ({ code: "romp-zonder-plaats", waarden: { romp: naam } })));
    return { ...r, meldingen };
  };
  if (!metBakken) {
    meld(doosR.meldingen, rompen[0]!.romp);
    return eind({ ...doosR, modulair: { ...(doosR.modulair ?? { bakken: [], steunen: [], cellen: [] }), zwenk: plan } });
  }

  // ---- de assen: die van de doos (x = de lengte, 0 = het midden; y omhoog, 0 = de onderkant; z = de breedte, +z voor)
  const Wk = doos.karton.breedte;
  // ZN1: de bak ligt met haar bodem op de beklede rand van de doos; ZN2: de draaipunten 20 eronder en 20 erboven
  const yRand = doos.bekleed.hoogte;
  const eigen = heeftOpbouw(o);
  const vast: NonNullable<ZwenkPlan["anderen"]> = [];
  const armBlokken: Blok3D[] = [];
  const armScharnieren: Scharnier[] = [];
  const geplaatst: GeplaatsteRomp[] = [];
  // 27.35, OB2, ZO1–ZO9 (0.9.12): de maten en de plaats van elke romp komen uit de boom (de standaard: 27.31)
  const ob = opbouwVan(o);
  const afgeleid = new Map(rompMaten(o).rompen.map((x) => [x.naam, x]));
  const stellen = new Map(zwenkStellen(o).map((x) => [x.romp, x]));
  const wijze = werkwijze(o);
  // FA3, OB7: elke soort romp haar letter (de standaard: Z, en ZR als de rechter bak anders is)
  const letters = rompLetters(o, soorten);
  // VG1, RP3 (a): een zwenkbak op laag n opent in fase n; wat in de rompen zit, in de fase daarna (de standaard: 1 en 2)
  // 27.35, VG1, BN3: met een kap opent zij in fase 1, al het andere een fase later
  const kapFase = kapVan(o) ? 1 : 0;
  const inhoudFase = Math.max(1, ...rompen.slice(1).map((x) => kapFase + zwenkDiepte(ob, x.romp))) + 1;
  const opties = inhoudFase === 2 ? {} : { fase: inhoudFase };
  /** BN2: het scharnier van de eerste voorouder die beweegt (een zwenkbak): daar gaat de romp mee. */
  const beweegt = (naam: string | undefined): string | undefined => {
    for (let nu = naam !== undefined ? afgeleid.get(naam) : undefined; nu; nu = nu.ouder !== undefined ? afgeleid.get(nu.ouder) : undefined) if (nu.koppeling === "zwenk") return nu.naam;
    return undefined;
  };
  const armGroepen: { lengte: number; breedte: number; lagen: number; splitpen: ZwenkMaten["splitpen"]; armen: ZwenkArm[] }[] = [];
  const ringen: Hulpmiddel[] = [];
  const pennen: { pen: ZwenkMaten["splitpen"]; aantal: number }[] = [];
  const vulring = (ruimte: number, breedte: number, aantal: number): Hulpmiddel => ({ code: "vulring", lengte: Math.max(1, Math.round(ruimte / t)), breedte, aantal, regel: "hulpmiddel.regel.vulring" });
  let perKant = 0;
  for (const x of rompen.slice(1)) {
    const maat = afgeleid.get(x.romp);
    const ouder = maat?.ouder !== undefined ? afgeleid.get(maat.ouder) : undefined;
    const kp = maat?.knoop?.koppeling;
    if (!maat || !ouder || !kp || (kp.soort === "zwenk" && ob.armstellen?.[kp.armstel]?.soort === "trap")) continue; // (een trap: hieronder)
    const matrix = schuif([maat.x, maat.y, 0]);
    const soort = soorten.findIndex((y) => y.rompen.includes(x.romp));
    const letter = letters.get(x.romp) ?? ZWENK_LETTER;
    const draagt = beweegt(maat.ouder);
    if (kp.soort !== "zwenk" || maat.kant === undefined || maat.eind === undefined) {
      // KL1, KL2: vast of los op de rand: geen armen. Op een romp die beweegt, gaat zij mee (een scharnier zonder hoek)
      const info: LadetorenRomp = { romp: x.romp, voor: x.voor, scharnier: x.romp, matrix, soort };
      const g = plaatsRomp(berekenRomp(x.ontwerp, x.romp), info, { punt: [0, 0, 0], as: [0, 0, 1], hoek: 0, ...(draagt !== undefined ? { ouder: draagt } : {}), volgorde: 1, fase: inhoudFase }, letter, draagt !== undefined ? opties : { ...opties, vast: true });
      geplaatst.push(g);
      // ZN4 (een lade aan de naad); 27.35, KL1: een lade door een wand waar een zwenkbak vlak voor staat, kan alleen open
      // als die bak uit is: zij doet in KB5 met de bakken dicht niet mee (zoals de lade aan de naad van een zwenkbak)
      const naad = naadWandenVan(o, x.romp);
      const zwenkBuur = (naar: number) => [...afgeleid.values()].some((b) => b.ouder === maat.ouder && b.koppeling === "zwenk" && Math.sign(b.x - maat.x) === naar) || draagt !== undefined;
      const naadLades = g.lades.filter((l) => Math.abs(l.richting[0]) > 0.5 && naad.includes(l.richting[0] < 0 ? "links" : "rechts") && zwenkBuur(Math.sign(l.richting[0])) && !l.id.startsWith(`${x.voor}schuif.`)).map((l) => l.id);
      vast.push({ ...info, koppeling: kp.soort === "los" ? "los" : "vast", ouder: ouder.naam, beweegt: draagt !== undefined, ...(naadLades.length ? { naadLades } : {}) });
      continue;
    }
    const kant = maat.kant < 0 ? ("links" as const) : ("rechts" as const);
    // KL3, AK2: de armen van deze romp, uit de beklede lengte van haar bak en de velden van haar armstel
    // (BO2, AK7: zonder eigen waarde de standaard van het ontwerp; AK3, AK4: met haar plaats in de wand van een bak)
    const { keuze, a, schuif: verschuiving, buiten } = stellen.get(x.romp)!;
    const ketting = bouwKetting({ romp: x.romp, voor: x.voor, maat, a, keuze, t, p, fase: kapFase + zwenkDiepte(ob, x.romp), ...(draagt !== undefined ? { ouderScharnier: draagt } : {}), ...(buiten ? { buiten } : {}) });
    armBlokken.push(...ketting.blokken);
    armScharnieren.push(...ketting.scharnieren);
    const armen = ketting.armen;
    const groep = armGroepen.find((y) => y.lengte === a.armplaat.lengte && y.breedte === a.armplaat.breedte && y.lagen === a.armplaat.lagen && y.splitpen.doorsnee === a.splitpen.doorsnee);
    if (groep) groep.armen.push(...armen);
    else armGroepen.push({ lengte: a.armplaat.lengte, breedte: a.armplaat.breedte, lagen: a.armplaat.lagen, splitpen: a.splitpen, armen: [...armen] });
    pennen.push({ pen: a.splitpen, aantal: 2 * armen.length });
    // AK4, HB9 (voorlopig): armen die verder naar buiten liggen: bij elke splitpen een vulring van plaatjes grijsbord, zo dik als de arm eronder
    if (buiten) ringen.push(vulring(buiten, keuze.breedte, 2 * armen.length));
    perKant = Math.max(perKant, a.perKant);
    const s = maat.kant;
    const info: ZwenkBakPlan = { romp: x.romp, voor: x.voor, scharnier: x.romp, matrix, soort, kant, armen, naadLades: [], ...(eigen ? { maten: { arm: a.arm, e: a.e, opzij: a.opzij, rust: a.rust, omhoog: a.omhoog, lagen: keuze.lagen, breedte: keuze.breedte, splitpen: a.splitpen.doorsnee, gat: a.splitpen.gat, laag: zwenkDiepte(ob, x.romp), ouder: ouder.naam, been: a.splitpen.lengte, ...(verschuiving ? { schuif: verschuiving } : {}), ...(buiten ? { buiten } : {}) } } : {}) };
    // ZN4, RP3 (c): de bak is het kind van de eerste arm met de tegengestelde hoek (`recht`): zij blijft recht
    const g = plaatsRomp(berekenRomp(x.ontwerp, x.romp), info, ketting.bak, letter, opties);
    // ZN4 (V567): de naad ligt voor de linker bak op +x, voor de rechter op −x
    // (een schuifdeksel is geen lade: het is daar geweigerd, `zwenkNaadWand`, en doet uit een bestand wel mee)
    info.naadLades = g.lades.filter((l) => l.richting[0] * -s > 0.5 && !l.id.startsWith(`${x.voor}schuif.`)).map((l) => l.id);
    geplaatst.push(g);
    plan.bakken.push(info);
  }
  if (vast.length) plan.anderen = vast;
  // 27.35, AT1–AT6 (0.9.12, fase E): de trappen: de bakjes, de strips en de stopnokken
  const trap = bouwTrappen(o, { bereken: (n) => berekenRomp(rompen.find((x) => x.romp === n)!.ontwerp, n), voor: (n) => rompen.find((x) => x.romp === n)!.voor, letter: (n) => letters.get(n) ?? ZWENK_LETTER, soort: (n) => soorten.findIndex((y) => y.rompen.includes(n)), opties, fase: 1 + kapFase });
  if (trap.plannen.length) [plan.trappen, plan.splitpen] = [trap.plannen, { ...plan.splitpen, aantal: trap.plannen.reduce((n, x) => n + x.splitpen.aantal, plan.splitpen.aantal) }];
  // AT2, AT4: open ligt bakje i een i-voud van de weg opzij verder naar links
  if (trap.plannen.length) {
    const { links } = maatVanLagen([...afgeleid.values()], t, p);
    const eind = Math.min(links, ...trap.bakken.map((x) => afgeleid.get(x.romp)!).map((x, i) => x.x - x.bak.bekleed.lengte / 2 - trap.bakken[i]!.maten.opzij));
    plan.open = { ...plan.open, lengte: r6(plan.open.lengte + links - eind) };
  }
  plan.bakken.push(...trap.bakken);
  geplaatst.push(...trap.geplaatst);
  armBlokken.push(...trap.blokken);
  armScharnieren.push(...trap.scharnieren);
  perKant = Math.max(perKant, trap.perKant);
  // AK4, AK7: de breedte met de dikste arm en de armen die verder naar buiten liggen
  if (eigen) plan.dicht = { ...plan.dicht, breedte: r6(doos.bekleed.breedte + 2 * perKant) };
  // 27.35, OB8, MO5 (0.9.12): de romp onder de doos: vast, zonder armen (koppeling/onder.ts)
  const onder = bouwOnder(o, rompen, afgeleid, soorten.findIndex((y) => y.rompen.includes(ob.onder ?? "")), letters.get(ob.onder ?? "") ?? "", opties, berekenRomp);
  if (onder) {
    geplaatst.push(onder.g);
    plan.onder = onder.info;
  }
  // ZO8, FA25 (voorlopig): onder een kap liggen de strips van een trap binnen de wand van de doos: een vulring ertussen bij elke splitpen in de doos
  for (const x of trap.plannen) if (x.spleet !== undefined) ringen.push(vulring(x.spleet, x.strip.breedte, x.strips.length));
  // 27.35, SA1–SA5 (0.9.12, fase F): de kap over alles wat op de rand staat (schaal.ts)
  const erop = [...doosR.blokken, ...geplaatst.flatMap((g) => g.blokken), ...armBlokken];
  const kap = bouwKap(o, doosR.blokken, erop, inhoudFase);
  if (kap) {
    plan.kap = kap.plan;
    plan.dicht = { ...plan.dicht, hoogte: r6(kapTop(kap.plan, t) + (onder?.info.hoogte ?? 0)) };
    fouten.push(...kapTeLaag(o, erop).map((f) => ({ ...f, pad: "" })));
  }
  // 27.35, FA36 (0.9.12): de stroken linnen in de hoek onder een vaste bak met een handvat (hoeklinnen.ts)
  const hoek = bouwHoeklinnen(o, plan, erop);
  if (hoek.plan.length) plan.hoeklinnen = hoek.plan;
  const zwenkend = new Set(plan.bakken.map((x) => x.romp));
  const gelijk = soorten.filter((s) => s.rompen.some((n) => zwenkend.has(n))).length === 1;

  // ---- RP3 (a): fase 1 de bakken; fase 2 wat in de doos zit (en in de bakken: `plaatsRomp`); een lade in een losse bak fase 3
  // (V567, V568: wat onder een dek ligt dat beweegt, een fase later: `onderDek`)
  const later = onderDek(doosR);
  const doosScharnieren = (doosR.scharnieren ?? []).map((s): Scharnier => ({ ...s, fase: inhoudFase + (later.get(s.id) ?? 0) }));
  const doosLades = (doosR.lades ?? []).map((l): Ladebeweging => ({ ...l, fase: ladeFase(l, inhoudFase, later) }));
  meld(doosR.meldingen, rompen[0]!.romp);
  for (const g of geplaatst) meld(g.r.meldingen, g.info.romp);

  // MU9 (stap D, V577): de losse bakken van de doos en van de zwenkbakken, voor "Uit elkaar"
  // 27.35, KL2 (0.9.12): ook elke losse romp op de rand: zij komt onder "Uit elkaar" los van haar ouder
  const rompBakken = [...rompBakkenVan(doosR, schuif([0, 0, 0]), "", ""), ...geplaatst.flatMap((g) => g.bakken), ...losseRompBakken(plan, geplaatst.flatMap((g) => g.blokken))];

  // ---- ZN2: de armen in de stuklijst: 3 platen per arm; ZN3: de splitpennen onder Hulpmiddelen
  // 27.35, AK7 (0.9.12): armstellen met een andere lengte, breedte, splitpen (BO8: een ander gat) of een ander aantal lagen: een eigen regel (ZA, ZAB, …)
  const armKarton: Plaat[] = armGroepen.map((g, i) => metCode(armCode(i), karton(g.lengte, g.breedte, "overig", g.armen.length * g.lagen)));
  const armCodeVan = new Map(armGroepen.flatMap((g, i) => (i === 0 ? [] : g.armen.flatMap((a) => a.blokken.map((id) => [id, armCode(i)] as const)))));
  const armBlokkenUit = armCodeVan.size ? armBlokken.map((b) => (armCodeVan.has(b.id) ? { ...b, code: armCodeVan.get(b.id)! } : b)) : armBlokken;
  const hulpmiddelen: Hulpmiddel[] = [];
  for (const h of [...(doosR.hulpmiddelen ?? []), ...geplaatst.flatMap((g) => g.r.hulpmiddelen ?? [])]) voegHulpmiddel(hulpmiddelen, { ...h });
  // (27.35, BO6, AK7: per doorsnee en lengte één regel splitpennen; bij boren ook een boor per gatmaat en één priem)
  const penregels = new Map<string, { pen: ZwenkMaten["splitpen"]; aantal: number }>();
  for (const { pen, aantal } of [...pennen, ...trap.plannen.map((x) => ({ pen: x.splitpen, aantal: x.splitpen.aantal }))]) {
    const k = `${pen.doorsnee}|${pen.lengte}`;
    penregels.set(k, { pen, aantal: (penregels.get(k)?.aantal ?? 0) + aantal });
  }
  const armHulp = [...penregels.values()].map((x) => armHulpmiddelen(x.pen, x.aantal, wijze.boren));
  for (const h of [0, 1, 2].flatMap((i) => armHulp.flatMap((x) => x[i] ?? []))) if (!hulpmiddelen.some((y) => y.code === h.code && y.breedte === h.breedte && y.lengte === h.lengte)) hulpmiddelen.push(h);
  for (const ring of ringen) {
    const al = hulpmiddelen.find((h) => h.code === ring.code && h.lengte === ring.lengte && h.breedte === ring.breedte);
    if (al) al.aantal += ring.aantal;
    else hulpmiddelen.push(ring);
  }
  // ZN2, V602 (stap E): de bekleding van de armen: één vel per arm om de drie lagen heen. De omslag is de dikte van de arm
  // en dan tot 0,5 voor het midden van de binnenkant: de twee lange flappen raken elkaar bijna en dekken de binnenkant
  // (die tegen de wand ligt); een los vel op de binnenkant is niet nodig
  // H3, BK2, V886 (0.9.7, stap F; vraag 7; vervangt V669): de knip van 45° zoals bij een frontplaat: de dikte van de arm × √2 (bij 6 dik: 8,5)
  const RANDEN = ["boven", "onder", "links", "rechts"] as const;
  const armVlakken = armGroepen.map((g, n) => {
    const armDik = g.lagen * t;
    const doel = g.armen.map((a) => a.blokken);
    return vlak(n === 0 ? ARM_VLAK : `${ARM_VLAK}${n + 1}`, "buiten", "vrij-plaat", { Lo: g.lengte, Wo: g.breedte, Ho: armDik }, g.armen.flatMap((a) => a.blokken.map((id, i) => {
      // PZ3 (stap F): de binnenste laag heeft ook haar kant tegen de wand: de twee flappen dekken die (V602)
      const [weg, naarWand] = a.naam.startsWith("voor") ? (["voor", "achter"] as const) : (["achter", "voor"] as const);
      return { id, zijde: "buiten" as const, alleen: [...(i === 0 ? [naarWand] : []), ...(i === g.lagen - 1 ? [weg] : []), ...RANDEN] };
    })), "plaatBekleden", {
      randen: { boven: "omslag", onder: "omslag" },
      extra: { t: armDik, plaat: { lengte: g.lengte, breedte: g.breedte, omslag: r6(armDik + g.breedte / 2 - 0.5), aantal: doel.length, doel } },
    });
  });
  // RP5, V585, V601 (stap E): de doos en elke soort zwenkbak zijn in de handleiding een losse doos; eerst hun buitenkant,
  // dan de armen (ZN3), dan de binnenkant en de inhoud
  // 27.35, OB7, HB2, HB3 (0.9.12): per soort romp één losse doos; haar montage uit de tabel van het bouwplan
  const { montage } = montages(plan);
  const perRomp = new Map(geplaatst.map((g) => [g.info.romp, g]));
  const rompDelen: RompDeel[] = [
    { id: BASIS.zwenk.segment, romp: rompen[0]!.romp, voor: "", aantal: 1, naam: { sleutel: "onderdeel.zwenkDoos" }, onderdelen: [BASIS.zwenk.segment, "legplank", "lade"], samen: ["ladePassen"], ...(montage.get(rompen[0]!.romp) !== undefined ? { montage: montage.get(rompen[0]!.romp)! } : {}) },
    ...soorten.flatMap((s): RompDeel[] => {
      const leden = s.rompen.flatMap((n) => perRomp.get(n) ?? []);
      const x = leden[0];
      if (!x) return [];
      const id = rompDeelId(x.info.romp);
      const naam = !eigen ? undefined : leden.length > 1 ? soortNaamVan(o, x.info.romp) : rompNaamVan(o, x.info.romp);
      return [{
        id,
        romp: x.info.romp,
        voor: x.info.voor,
        aantal: leden.length,
        ...(leden.length > 1 ? { ook: leden.slice(1).map((y) => y.info.voor) } : {}),
        naam: !eigen || naam?.sleutel === "box.romp.zwenkBak" ? { sleutel: gelijk || leden.length > 1 ? "onderdeel.zwenkBak" : x.info.romp === ZWENK_LINKS ? "onderdeel.zwenkBakLinks" : "onderdeel.zwenkBakRechts" } : { sleutel: naam?.sleutel ?? "box.romp.doos", ...(naam?.nummer !== undefined ? { waarden: { n: String(naam.nummer) } } : {}) },
        onderdelen: [id, "legplank", "lade"],
        samen: ["ladePassen"],
        ...(montage.get(x.info.romp) !== undefined ? { montage: montage.get(x.info.romp)! } : {}),
      }];
    }),
  ];
  const band = voegBand([doosR.band ?? [], ...geplaatst.map((g) => g.r.band ?? []), kap?.band ?? []]);
  const vangers = [...(doosR.vangers ?? []), ...geplaatst.flatMap((g) => g.vangers)];
  const vouwkarton = [...(doosR.vouwkarton ?? []), ...geplaatst.flatMap((g) => g.r.vouwkarton ?? [])];
  const linnenScharnieren = [...(doosR.linnenScharnieren ?? []), ...geplaatst.flatMap((g) => g.linnenScharnieren), ...(kap?.linnen ?? []), ...hoek.linnen];
  // 27.35, VG1 (0.9.12): met een eigen opbouw: eerst de kleppen en wat eruit gaat, dan de lades: een lade opent na de laatste
  // klep of het laatste deurtje. Een lade aan de naad houdt haar fase: KB5 toetst haar kruiselings met wat dan opent (V632)
  const naadLades = new Set([...plan.bakken, ...vast].flatMap((x) => x.naadLades ?? []));
  const klepFasen = [...doosScharnieren, ...geplaatst.flatMap((g) => g.scharnieren)].filter((s) => !s.recht && s.hoek !== 0).map((s) => s.fase ?? 1);
  const naKleppen = eigen && klepFasen.length ? Math.max(...klepFasen) - inhoudFase + 1 : 0;
  const lades = [...doosLades, ...geplaatst.flatMap((g) => g.lades)].map((l): Ladebeweging => (naKleppen && !naadLades.has(l.id) && !GEEN_LADE.test(l.id) ? { ...l, fase: (l.fase ?? inhoudFase) + naKleppen } : l));
  // PA1, MR22: een vastgezette Li die te lang is (uit een bestand: gemeld, `opbouwMaat`), steekt voorbij de doos: de buitenmaat telt haar mee
  const eindX = (s: -1 | 1) => [...afgeleid.values()].map((x) => x.x + (s * x.bak.karton.lengte) / 2);
  return eind({
    ...doosR,
    // RP5 (V520, V554): de doos, dan de bakken (gelijke bakken: één set met × 2, de codes met Z), dan de armen
    karton: [...doosR.karton, ...voegSamen(geplaatst.flatMap((g) => g.r.karton)), ...armKarton, ...trap.karton, ...(kap ? voegSamen(kap.karton) : [])],
    blokken: [...doosR.blokken, ...geplaatst.flatMap((g) => g.blokken), ...armBlokkenUit, ...(kap?.blokken ?? [])],
    bekleding: [...doosR.bekleding, ...geplaatst.flatMap((g) => g.r.bekleding), ...armVlakken, ...trap.vlakken, ...(kap?.vlakken ?? []), ...hoek.vlakken],
    // de buitenmaat van het karton, dicht (zoals elke template; de beklede maat van ZN1 en ZN3 staat in het plan)
    // ZN3 (V529; herstel na de volledigheidscontrole, V571): "de buitenmaat van de doos telt de armen en de koppen mee:
    // per kant 3t + 2p + 1,5": het karton 154 + 2 × 7,9 = 169,8 (bekleed 170,2). Het scherm en het voorblad lezen deze
    // maat; zonder de koppen (166,8) paste de doos niet in de ruimte die zij noemden
    // 27.35 (0.9.12): met een opbouw: de hoogste romp (met haar handvatschot, MO3), de dikste arm, en in de lengte
    // een brede arm die voorbij de kopwand steekt (AK7: het draaipunt blijft 12 van de kopwand, ZN2)
    buitenmaat: { lengte: eigen ? r6(Math.max(doos.karton.lengte / 2, ...eindX(1), ...armBlokken.map((b) => b.max[0])) - Math.min(-doos.karton.lengte / 2, ...eindX(-1), ...armBlokken.map((b) => b.min[0]))) : doos.karton.lengte, breedte: r6(Wk + 2 * (eigen ? perKant : maten.perKant)), hoogte: eigen ? r6((onder?.info.hoogte ?? 0) + Math.max(doos.karton.hoogte, ...[...afgeleid.values()].map((x) => x.y + x.bak.bekleed.hoogte - p), ...geplaatst.flatMap((g) => g.blokken.filter((b) => b.groep === "schot").map((b) => b.max[1])), ...trap.blokken.map((b) => b.max[1]), ...(kap?.blokken ?? []).map((b) => b.max[1]))) : r6(yRand + bak.karton.hoogte) },
    segmenten: Object.assign({}, doosR.segmenten, ...geplaatst.map((g) => g.r.segmenten)) as TemplateResultaat["segmenten"],
    meldingen,
    scharnieren: [...(kap?.scharnieren ?? []), ...armScharnieren.filter((s) => !s.recht), ...geplaatst.filter((g) => zwenkend.has(g.info.romp) || vast.some((v) => v.romp === g.info.romp && v.beweegt)).map((g) => g.scharnier), ...armScharnieren.filter((s) => s.recht), ...doosScharnieren, ...geplaatst.flatMap((g) => g.scharnieren), ...(kap?.handvat ?? [])],
    ...(kap?.sluiting ? { sluiting: kap.sluiting } : {}),
    ...(lades.length ? { lades } : {}),
    ...(band.length ? { band } : {}),
    hulpmiddelen,
    ...(vangers.length ? { vangers } : {}),
    ...(vouwkarton.length ? { vouwkarton } : {}),
    ...(linnenScharnieren.length ? { linnenScharnieren } : {}),
    modulair: { bakken: [], steunen: [], cellen: [...(doosR.modulair?.cellen ?? []), ...geplaatst.flatMap((g) => g.cellen)], zwenk: plan, rompDelen, ...(rompBakken.length ? { rompBakken } : {}) },
  });
}

/** ZN4: de standen van de zwenkniveaus: dicht, halverwege (de armen loodrecht), open (de bakken uit, de rest dicht) en alles open. */
export type ZwenkStand = "dicht" | "half" | "open" | "allesOpen";

/**
 * ZN4, RP3: de stand van de beweging voor een stand van de zwenkniveaus. `bak` (de naam van de romp): alleen die bak
 * beweegt; zonder: beide.
 */
export function zwenkStand(r: Pick<Beweging, "scharnieren" | "lades">, stand: ZwenkStand, bak?: string): Stand {
  const dicht = standInFasen(r, 0);
  if (stand === "dicht") return dicht;
  // 27.35, VG1 (0.9.12): alle lagen zwenkbakken (de fasen van de armen); de standaard: fase 1
  const fasen = Math.max(1, ...(r.scharnieren ?? []).filter((x) => x.id.includes(".arm.")).map((x) => x.fase ?? 1));
  // VG1: halverwege staan de bakken half open en de kap al helemaal
  const kap = (r.scharnieren ?? []).some((x) => isKapScharnier(x.id));
  const s = stand === "allesOpen" ? standInFasen(r, 1) : standInFasen(r, 0, Array.from({ length: Math.max(1, fasen) }, (_, i) => (stand === "half" && !(kap && i === 0) ? 0.5 : 1)));
  if (bak === undefined) return s;
  // één bak: het vrije scharnier van de andere bak (haar eerste arm) blijft dicht
  const ander = (r.scharnieren ?? []).filter((x) => (x.fase ?? 1) <= Math.max(1, fasen) && !x.recht && !isKapScharnier(x.id) && !x.id.startsWith(`${bak}.`)).map((x) => x.id);
  return { ...s, scharnieren: { ...s.scharnieren, ...Object.fromEntries(ander.map((id) => [id, 0])) } };
}
