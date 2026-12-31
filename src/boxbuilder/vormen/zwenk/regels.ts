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
import { blokTussen, draaiMat, transformeer, type Blok3D, type Ladebeweging, type Mat, type Scharnier, type Vec3 } from "../../kern/ruimte";
import { standInFasen, type Beweging, type Stand } from "../../kern/stand";
import { metCode, voegSamen } from "../../kern/templates/gemeen";
import type { Hulpmiddel, TemplateMelding, TemplateResultaat } from "../../kern/templates/type";
import { BASIS } from "../../kern/modulair/basis";
import { STANDAARD_MODULAIR, ZWENK, type Zwenk } from "../../kern/modulair/boom";
import type { RompDeel } from "../../kern/modulair/module/gedeeld";
import { ladeFase, onderDek, plaatsRomp, rompBakkenVan, voegBand, type GeplaatsteRomp, type LadetorenRomp } from "../../kern/modulair/romp-plaats";
import { alleRompen, rompenZonderPlaats, rompSoorten, ZWENK_LINKS, ZWENK_RECHTS, type RompSoort } from "../../kern/modulair/rompen";
import { ARM_CODE, ARM_VLAK, ARMEN, ARMEN_OP_DOOS, BAKKEN_OP_ARMEN, GROEP_ARM, r6, SPLITPEN_CODE, ZWENK_LETTER, ZWENK_LETTER_RECHTS, ZWENKBAK, zwenkKleinsteLengte, zwenkMaten, type ArmNaam, type ZwenkMaten } from "./armstel";
import { zwenkFouten, zwenkLosseBakken } from "./fouten";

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

/** ZN2: één arm in het plan: zijn scharnier, zijn blokken (3 lagen) en zijn twee draaipunten in de dichte stand. */
export interface ZwenkArm {
  naam: ArmNaam;
  scharnier: string;
  blokken: string[];
  /** Het draaipunt in de wand van de doos en dat in de wand van de bak (dicht), in de assen van de doos. */
  inDoos: Vec3;
  inBak: Vec3;
}

/** RP1, ZN1: een zwenkbak in het plan. */
export interface ZwenkBakPlan extends LadetorenRomp {
  kant: "links" | "rechts";
  armen: ZwenkArm[];
  /**
   * ZN4 (V567): de lades van deze bak die door haar wand aan de naad schuiven (naar de andere bak toe): zij kunnen alleen
   * open als de bakken uit zijn en doen in KB5 met de bakken dicht niet mee.
   */
  naadLades: string[];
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
}

const schuif = (d: Vec3): Mat => [1, 0, 0, d[0], 0, 1, 0, d[1], 0, 0, 1, d[2]];

/**
 * ZN1–ZN4 (V525–V530): de zwenkniveaus. `berekenRomp` rekent één romp uit als een modulaire doos met één ruimte (de motor
 * van bouw.ts); `voegHulpmiddel` telt gelijke hulpmiddelen op (MG4).
 */
export function bouwZwenk(o: Ontwerp, berekenRomp: (o: Ontwerp, romp?: string) => TemplateResultaat, voegHulpmiddel: (lijst: Hulpmiddel[], h: Hulpmiddel) => void): TemplateResultaat {
  const maten = zwenkMaten(o);
  const { t, p, doos, bak } = maten;
  const rompen = alleRompen(o);
  const soorten = rompSoorten(o);
  const fouten = zwenkFouten(o);
  // ZN2 (V528; MR22: een maat die een kader breekt, gaat door met een melding): passen de armen niet (`zwenkLengte`) of
  // de draaipunten niet (`zwenkHoogte`), dan worden de bakken en de armen gemeld en NIET gebouwd: de doos staat er alleen
  const metBakken = !fouten.some((f) => f.code === "zwenkLengte" || f.code === "zwenkHoogte");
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
  const kleinsteLengte = zwenkKleinsteLengte(o);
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
  };
  const eind = (r: TemplateResultaat): TemplateResultaat => {
    // ZN2 (V556; V571): de melding van `zwenkHoogte` zegt welk deel te laag is: een eigen tekst voor de bak en de doos
    meld(fouten.map((f) => ({ code: `zwenk-${f.code}${f.code === "zwenkHoogte" ? (f.waarden.deel === "doos" ? "Doos" : "Bak") : ""}`, waarden: f.waarden })));
    // V630 (6a): een losse bak of een inzet onder de open zwenkbak: toegestaan en gemeld (één keer, ook bij meer vakken)
    if (metBakken) meld(zwenkLosseBakken(o).map((f) => ({ code: "zwenk-zwenkLosseBak", waarden: { over: f.over } })));
    // RP1, RP6: een romp zonder plaats (een naam van een andere basis, uit een bestand): bewaard, niet gebouwd, gemeld
    meld(rompenZonderPlaats(o).map((naam) => ({ code: "romp-zonder-plaats", waarden: { romp: naam } })));
    return { ...r, meldingen };
  };
  if (!metBakken) {
    meld(doosR.meldingen, rompen[0]!.romp);
    return eind({ ...doosR, modulair: { ...(doosR.modulair ?? { bakken: [], steunen: [], cellen: [] }), zwenk: plan } });
  }

  // ---- de assen: die van de doos (x = de lengte, 0 = het midden; y omhoog, 0 = de onderkant; z = de breedte, +z voor)
  const Lb = doos.bekleed.lengte;
  const Wk = doos.karton.breedte;
  // ZN1: de bak ligt met haar bodem op de beklede rand van de doos; ZN2: de draaipunten 20 eronder en 20 erboven
  const yRand = doos.bekleed.hoogte;
  const yDoos = yRand - ZWENK.draai;
  const yBak = yRand + ZWENK.draai;
  const gelijk = soorten.filter((s) => s.rompen.includes(ZWENK_LINKS) || s.rompen.includes(ZWENK_RECHTS)).length === 1;
  const armBlokken: Blok3D[] = [];
  const armScharnieren: Scharnier[] = [];
  const geplaatst: GeplaatsteRomp[] = [];
  for (const [i, x] of rompen.slice(1).entries()) {
    const kant = x.romp === ZWENK_LINKS ? ("links" as const) : ("rechts" as const);
    // links ligt de kopwand van de doos op −x en zwenkt de bak naar −x; rechts gespiegeld
    const s = kant === "links" ? -1 : 1;
    // ZN1: het buiteneind van de beklede bak gelijk met de beklede kopwand van de doos
    const matrix = schuif([r6(s * (Lb / 2 - bak.bekleed.lengte / 2)), yRand, 0]);
    // ZN4: de arm draait om de as door de wand (z); links tegen de klok in van voren gezien (+z), rechts met de klok mee
    const as: Vec3 = [0, 0, -s];
    const xDoos = (j: 0 | 1) => s * (Lb / 2 - maten.inDoos[j]);
    // (niet afgerond: de bak komt open precies op dezelfde hoogte uit)
    const xBak = (j: 0 | 1) => s * (Lb / 2 - maten.inBak[j]);
    const armen: ZwenkArm[] = [];
    const bakScharnier = x.romp;
    const eersteArm = `${x.romp}.arm.${ARMEN[0]}`;
    for (const naam of ARMEN) {
      const j = naam.endsWith("1") ? 0 : 1;
      const voor = naam.startsWith("voor") ? 1 : -1;
      // ZN2, ZN3: de arm ligt buiten op de beklede wand: het papier van de wand (p), het papier van de arm (p), dan 3 lagen
      const z0 = Wk / 2 + 2 * p;
      const inDoos: Vec3 = [xDoos(j), yDoos, r6(voor * (z0 + (ZWENK.armLagen * t) / 2))];
      const inBak: Vec3 = [xBak(j), yBak, inDoos[2]];
      // ZN2: de plaat (de armlengte + 15) × 15 met rechte einden, 7,5 voorbij elk draaipunt; eerst plat naar het midden
      // van de doos (de hoek 0), dan om het draaipunt in de doos naar de beginhoek
      const naarMidden = -s;
      const stand = draaiMat([inDoos[0], inDoos[1], 0], as, maten.beginhoek);
      const blokken: string[] = [];
      for (let laag = 0; laag < ZWENK.armLagen; laag++) {
        const id = `${x.voor}${ARM_CODE}.${naam}.${laag + 1}`;
        const a: Vec3 = [inDoos[0] - (naarMidden * ZWENK.armBreed) / 2, yDoos - ZWENK.armBreed / 2, voor * (z0 + laag * t)];
        const b: Vec3 = [inDoos[0] + naarMidden * (maten.arm + ZWENK.armBreed / 2), yDoos + ZWENK.armBreed / 2, voor * (z0 + (laag + 1) * t)];
        armBlokken.push(transformeer(blokTussen(id, ARM_CODE, GROEP_ARM, a, b), stand));
        blokken.push(id);
      }
      const eerste = naam === ARMEN[0];
      const scharnier = `${x.romp}.arm.${naam}`;
      // ZN4, RP3 (c): de eerste arm is het vrije scharnier (om zijn draaipunt in de doos); elke andere arm hangt aan de
      // bak (om zijn draaipunt in de bak) met `recht`: min de hoek van de bak = de hoek van de eerste arm
      armScharnieren.push(
        eerste
          ? { id: scharnier, blokken, punt: inDoos, as, hoek: maten.draai, volgorde: 1, fase: 1 }
          : { id: scharnier, blokken, punt: inBak, as, hoek: maten.draai, ouder: bakScharnier, volgorde: 1, fase: 1, recht: true },
      );
      armen.push({ naam, scharnier, blokken, inDoos, inBak });
    }
    const info: ZwenkBakPlan = { romp: x.romp, voor: x.voor, scharnier: bakScharnier, matrix, soort: soorten.findIndex((y) => y.rompen.includes(x.romp)), kant, armen, naadLades: [] };
    // ZN4, RP3 (c): de bak is het kind van de eerste arm met de tegengestelde hoek (`recht`): zij blijft recht
    const g = plaatsRomp(berekenRomp(x.ontwerp, x.romp), info, { punt: armen[0]!.inBak, as, hoek: -maten.draai, ouder: eersteArm, volgorde: 1, fase: 1, recht: true }, gelijk || i === 0 ? ZWENK_LETTER : ZWENK_LETTER_RECHTS);
    // ZN4 (V567): de naad ligt voor de linker bak op +x, voor de rechter op −x
    // (een schuifdeksel is geen lade: het is daar geweigerd, `zwenkNaadWand`, en doet uit een bestand wel mee)
    info.naadLades = g.lades.filter((l) => l.richting[0] * -s > 0.5 && !l.id.startsWith(`${x.voor}schuif.`)).map((l) => l.id);
    geplaatst.push(g);
    plan.bakken.push(info);
  }

  // ---- RP3 (a): fase 1 de bakken; fase 2 wat in de doos zit (en in de bakken: `plaatsRomp`); een lade in een losse bak fase 3
  // (V567, V568: wat onder een dek ligt dat beweegt, een fase later: `onderDek`)
  const later = onderDek(doosR);
  const doosScharnieren = (doosR.scharnieren ?? []).map((s): Scharnier => ({ ...s, fase: 2 + (later.get(s.id) ?? 0) }));
  const doosLades = (doosR.lades ?? []).map((l): Ladebeweging => ({ ...l, fase: ladeFase(l, 2, later) }));
  meld(doosR.meldingen, rompen[0]!.romp);
  for (const g of geplaatst) meld(g.r.meldingen, g.info.romp);

  // MU9 (stap D, V577): de losse bakken van de doos en van de zwenkbakken, voor "Uit elkaar"
  const rompBakken = [...rompBakkenVan(doosR, schuif([0, 0, 0]), "", ""), ...geplaatst.flatMap((g) => g.bakken)];

  // ---- ZN2: de armen in de stuklijst: 3 platen per arm; ZN3: de splitpennen onder Hulpmiddelen
  const armKarton: Plaat = metCode(ARM_CODE, karton(maten.armplaat.lengte, maten.armplaat.breedte, "overig", maten.armplaat.platen));
  const hulpmiddelen: Hulpmiddel[] = [];
  for (const h of [...(doosR.hulpmiddelen ?? []), ...geplaatst.flatMap((g) => g.r.hulpmiddelen ?? [])]) voegHulpmiddel(hulpmiddelen, { ...h });
  hulpmiddelen.push({ code: SPLITPEN_CODE, lengte: maten.splitpen.lengte, breedte: maten.splitpen.doorsnee, aantal: maten.splitpen.aantal });
  // ZN2, V602 (stap E): de bekleding van de armen: één vel per arm om de drie lagen heen. De omslag is de dikte van de arm
  // en dan tot 0,5 voor het midden van de binnenkant: de twee lange flappen raken elkaar bijna en dekken de binnenkant
  // (die tegen de wand ligt); een los vel op de binnenkant is niet nodig
  // H3, BK2, V886 (0.9.7, stap F; vraag 7; vervangt V669): de knip van 45° zoals bij een frontplaat: de dikte van de arm × √2 (bij 6 dik: 8,5)
  const armen = plan.bakken.flatMap((x) => x.armen.map((a) => a.blokken));
  const armDik = ZWENK.armLagen * t;
  const RANDEN = ["boven", "onder", "links", "rechts"] as const;
  const armVlak = vlak(ARM_VLAK, "buiten", "vrij-plaat", { Lo: maten.armplaat.lengte, Wo: maten.armplaat.breedte, Ho: armDik }, plan.bakken.flatMap((x) => x.armen.flatMap((a) => a.blokken.map((id, i) => {
    // PZ3 (stap F): de binnenste laag heeft ook haar kant tegen de wand: de twee flappen dekken die (V602)
    const [weg, naarWand] = a.naam.startsWith("voor") ? (["voor", "achter"] as const) : (["achter", "voor"] as const);
    return { id, zijde: "buiten" as const, alleen: [...(i === 0 ? [naarWand] : []), ...(i === ZWENK.armLagen - 1 ? [weg] : []), ...RANDEN] };
  }))), "plaatBekleden", {
    randen: { boven: "omslag", onder: "omslag" },
    extra: { t: armDik, plaat: { lengte: maten.armplaat.lengte, breedte: maten.armplaat.breedte, omslag: r6(armDik + maten.armplaat.breedte / 2 - 0.5), aantal: armen.length, doel: armen } },
  });
  // RP5, V585, V601 (stap E): de doos en elke soort zwenkbak zijn in de handleiding een losse doos; eerst hun buitenkant,
  // dan de armen (ZN3), dan de binnenkant en de inhoud
  const rompDelen: RompDeel[] = [
    { id: BASIS.zwenk.segment, romp: rompen[0]!.romp, voor: "", aantal: 1, naam: { sleutel: "onderdeel.zwenkDoos" }, onderdelen: [BASIS.zwenk.segment, "legplank", "lade"], samen: ["ladePassen"], montage: ARMEN_OP_DOOS },
    ...geplaatst.filter((_, i) => i === 0 || !gelijk).map((x, i): RompDeel => ({
      id: i === 0 ? ZWENKBAK : ZWENK_RECHTS,
      romp: x.info.romp,
      voor: x.info.voor,
      aantal: gelijk ? geplaatst.length : 1,
      ...(gelijk ? { ook: geplaatst.slice(1).map((y) => y.info.voor) } : {}),
      naam: { sleutel: gelijk ? "onderdeel.zwenkBak" : i === 0 ? "onderdeel.zwenkBakLinks" : "onderdeel.zwenkBakRechts" },
      onderdelen: [i === 0 ? ZWENKBAK : ZWENK_RECHTS, "legplank", "lade"],
      samen: ["ladePassen"],
      montage: BAKKEN_OP_ARMEN,
    })),
  ];
  const band = voegBand([doosR.band ?? [], ...geplaatst.map((g) => g.r.band ?? [])]);
  const vangers = [...(doosR.vangers ?? []), ...geplaatst.flatMap((g) => g.vangers)];
  const vouwkarton = [...(doosR.vouwkarton ?? []), ...geplaatst.flatMap((g) => g.r.vouwkarton ?? [])];
  const linnenScharnieren = [...(doosR.linnenScharnieren ?? []), ...geplaatst.flatMap((g) => g.linnenScharnieren)];
  const lades = [...doosLades, ...geplaatst.flatMap((g) => g.lades)];
  return eind({
    ...doosR,
    // RP5 (V520, V554): de doos, dan de bakken (gelijke bakken: één set met × 2, de codes met Z), dan de armen
    karton: [...doosR.karton, ...voegSamen(geplaatst.flatMap((g) => g.r.karton)), armKarton],
    blokken: [...doosR.blokken, ...geplaatst.flatMap((g) => g.blokken), ...armBlokken],
    bekleding: [...doosR.bekleding, ...geplaatst.flatMap((g) => g.r.bekleding), armVlak],
    // de buitenmaat van het karton, dicht (zoals elke template; de beklede maat van ZN1 en ZN3 staat in het plan)
    // ZN3 (V529; herstel na de volledigheidscontrole, V571): "de buitenmaat van de doos telt de armen en de koppen mee:
    // per kant 3t + 2p + 1,5": het karton 154 + 2 × 7,9 = 169,8 (bekleed 170,2). Het scherm en het voorblad lezen deze
    // maat; zonder de koppen (166,8) paste de doos niet in de ruimte die zij noemden
    buitenmaat: { lengte: doos.karton.lengte, breedte: r6(Wk + 2 * maten.perKant), hoogte: r6(yRand + bak.karton.hoogte) },
    segmenten: Object.assign({}, doosR.segmenten, ...geplaatst.map((g) => g.r.segmenten)) as TemplateResultaat["segmenten"],
    meldingen,
    scharnieren: [...armScharnieren.filter((s) => !s.ouder), ...geplaatst.map((g) => g.scharnier), ...armScharnieren.filter((s) => s.ouder), ...doosScharnieren, ...geplaatst.flatMap((g) => g.scharnieren)],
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
  const s = stand === "allesOpen" ? standInFasen(r, 1) : standInFasen(r, 0, [stand === "half" ? 0.5 : 1]);
  if (bak === undefined) return s;
  // één bak: het vrije scharnier van de andere bak (haar eerste arm) blijft dicht
  const ander = (r.scharnieren ?? []).filter((x) => (x.fase ?? 1) === 1 && !x.recht && !x.id.startsWith(`${bak}.`)).map((x) => x.id);
  return { ...s, scharnieren: { ...s.scharnieren, ...Object.fromEntries(ander.map((id) => [id, 0])) } };
}
