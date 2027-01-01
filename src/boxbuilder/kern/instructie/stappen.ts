// H25 (plan 0.8, AR1): stap → beelden. handleidingStappen() blijft de bron voor de volgorde en de droogtijd; dit
// bestand kiest per stap het recept, geeft elk deel het materiaal uit de werkstukstaat (WS3) en vult de kolom
// "Nodig" (LY2). Camera, geest, schaal en loep komen daarna uit camera.ts. Geen DOM.
import { vormVan as basisVorm } from "../contract/vormen";
import { knipVanHoek } from "../bekleding/schuin";
import { LUSJE } from "../bouwstenen/lade";
import { isTorenBasis } from "../modulair/basis";
import { GROEP_VULLING } from "../modulair/module/klep";
import { etiketvakPlakken, voetjesPlakken, voetjeStrook } from "./sier";
import { plateauLagen, plateauPlaatsen } from "./plateau";
import { herzien } from "../herzien";
import { zetVouwsymbolen } from "./vouw";
import { noemAlleVellen } from "./velnamen";
import { nummerPijlen } from "./pijlnummers";
import { berekenPapier } from "../bekleding/papier";
import { toewijzing } from "../bekleding/toewijzing";
import { handleidingBlokken, LATER_GROEPEN, handleidingStappen, handleidingVlakken, isFrontplaat, stappenVanGeheel, vanLosseRomp, type HStap } from "../handleiding";
import { bakBlokken, inLagen, losseRompen } from "../modulair/romp-los";
import { stelSamen, type Samengesteld } from "./rompen";
import { standaardInstellingen, type Ontwerp } from "../ontwerp";
import { eigenBlokken, kantelen, kantelMat, lidSleutel, losDekselOpKop, naPlakken, omdraaien, onderdelenVan, openZijkant } from "../onderdelen";
import { matPunt, omhulling, transformeer, vormVan, type Blok3D, type Vec3 } from "../ruimte";
import { LINT } from "../bouwstenen/lint";
import type { TemplateResultaat } from "../templates";
import type { Hulpmiddel } from "../templates/type";
import { lusBandMaat, lusBandVan, sluitingPlaats, snedenTotRand } from "../sluiting3d";
import { malAantal } from "../modulair/module/ladeplank";
import { KIJK_MAT, projecteer, vlakkenVan } from "../zicht";
import { bekleden } from "./bekleden";
import { midden, papierBuitenKarton, stapelStroken, verplaats } from "./geometrie";
import { skeletBouwen } from "./bouwen";
import { doelZicht, eigenKarton, teZien, zichtbaarKarton } from "./raster";
import { pasCameraToe } from "./camera"; import { handvatHoeken } from "./handvat";
import { stapTekens } from "./tekens";
import { isProefZin, keerTeDoen, metHerhaling, nieuwBeeld, type Beeld, type BeeldDeel, type Beeldmodel, type Materiaal, type Nodig, type StapBeelden, type Tekst } from "./handeling";
import { plaatCode, plaatNamen } from "./scharnier";
import { kiesKleuren } from "./kleur";
import { magneetStap } from "./magneet";
import { vangerStap } from "./vanger";
import { vouwkartonVan } from "../vouwkarton";
import { inzetPlaatsen, inzetStap, inzetVan, kleurVan, vouwkartonKleur } from "./inzet";
import { eenKeerOpTafel, kartonSnijden, klaar, lusjeStap, scharnierStap, sluitingStap } from "./overig";
import { binnenpapierNaDrogen, boogPapierNaBekleden, gatPapierNaBekleden, openingenInKarton } from "./opening";
import { merkVerborgenLijm } from "./lijmrand";
import { Beelden, delenVan, g, kantelPijl, kantelTeken, lussenInBeeld, naamOpTekening, nieuweVorm096, zin, type Recept, type ReceptContext } from "./recept";
import { VORM_HANDLEIDINGEN } from "../contract/vormen-handleiding";
import { klepUitgeklapt, metWatVastzit, velOpTafel } from "./geheel";
import { klepStand, strookDrieOud } from "./bekleden";
import { samenvoegen } from "./samenvoegen";
import { greepStap } from "./greep";
import { lintBeelden, type LintEind } from "./klepstop";
import { GROEP_KNOP, GROEP_LIPJE, GROEP_LUS } from "../modulair/modules";
import { materiaalVan, metVastePanelen, vastePanelen, inzettenVanRompen, werkstukStaat, type Staat, type VastPaneel } from "./werkstuk";
import { KRAFT_KLEUR, KRAFT_RAND, tegenkasjerenKanten } from "../materiaal";
import type { Bekledingsvlak } from "../bekleding/vlakken";
import type { PapierPerVlak } from "../bekleding/papier";
import { SCHOT_FLAP } from "../bekleding/vormen";

/** H27.23, TG2: het id van de papiersoort "kraftpapier" in het ontwerp van de stap Tegenkasjeren (niet in het bestand). */
const KRAFT = "kraft";

/**
 * H27.23, TG2 (V308): de stap "Tegenkasjeren" gebruikt het recept van de plaat (BK3) met het kraftpapier als vel: de
 * kale kant krijgt een vel van de plaat min 2 rondom (omslag −2, zoals de spiegel van een dek) in de kleur van kraft.
 */
export function kraftVel(o: Ontwerp, r: TemplateResultaat, vlak: string): { papier: PapierPerVlak[]; vlakken: Bekledingsvlak[] } {
  const kant = tegenkasjerenKanten(o, r).find((k) => k.vlak === vlak);
  const metKraft = (v: Bekledingsvlak): Bekledingsvlak => {
    if (v.id !== vlak || !v.extra?.plaat || !kant) return v;
    const { inslag: _i, gat: _g, zonderOmslag: _z, ...plaat } = v.extra.plaat;
    // de plaat van het vlak kan al een binnenmaat zijn (de onderkant: de plaat min de spiegelrand): de omslag zo dat
    // het vel de maat van het karton min 2 rondom krijgt (V308: 198 × 128 → 194 × 124)
    const langs = Math.abs(plaat.lengte - kant.lengte) <= Math.abs(plaat.lengte - kant.breedte) ? kant.lengte : kant.breedte;
    return { ...v, extra: { ...v.extra, plaat: { ...plaat, omslag: (langs - 2 * KRAFT_RAND - plaat.lengte) / 2 } } };
  };
  const rK: TemplateResultaat = { ...r, bekleding: r.bekleding.map(metKraft) };
  const oK: Ontwerp = {
    ...o,
    papiersoorten: [...(o.papiersoorten ?? []), { id: KRAFT, naam: KRAFT, kleur: KRAFT_KLEUR, vellen: [] }],
    bekleding: [...(o.bekleding ?? []), { papier: KRAFT, vlakken: vlak, methode: "automatisch" }],
  };
  return { papier: berekenPapier(oK, rK), vlakken: handleidingVlakken(oK, rK) };
}

/** AR1: het recept per soort stap. */
const RECEPT: Record<HStap["soort"], Recept> = {
  // OP8 (stap I): na het snijoverzicht de platen met een gat of uitsparing
  karton: (c) => {
    const a = ((b) => [...b, ...handvatHoeken(c, b.length)])(kartonSnijden(c)); // (27.35, MO3: de ronde hoeken van een handvatschot)
    return [...a, ...openingenInKarton(c, a.length)];
  },
  // H27.27, BE5 (0.9.4): de lagen van een plateau op elkaar lijmen (instructie/plateau.ts)
  bouw: (c) => (c.stap.lagen ? plateauLagen(c) : skeletBouwen(c)),
  // OP6 (stap I): na het buitenvel het papier in elk gat insnijden en omvouwen; na het binnenvel (V93) het papier in
  // een gedeeltelijke opening na het drogen afsnijden
  bekleed: (c) => {
    const a = bekleden(c);
    // GP3, BK4 (stap K): een halve maan of duimuitsparing: het papier in de boog insnijden en omvouwen
    const gat = gatPapierNaBekleden(c, a);
    // V276, O-096-35 (0.9.7, stap C1; V670; BC2b): na de strook om drie wanden van een doos met één romp: ook het papier in een
    // gat insnijden en omvouwen kiest de camera waarin het gat te zien is (de camera van de stap volgt nu de strook)
    const v = c.stap.vlak ? c.vlakken.find((x) => x.id === c.stap.vlak) : undefined;
    if (v && strookDrieOud(c, v)) for (const b of gat) b.kiesZicht = true;
    return [...a, ...gat, ...boogPapierNaBekleden(c, a), ...binnenpapierNaDrogen(c, a)];
  },
  scharnieren: scharnierStap,
  // H28, MG10: de magneetstap is een stap van de soort sluiting met zijn eigen recept (instructie/magneet.ts)
  // MG22, MG25 (bouwplan 0.8.7): de ladevanger, per paar (instructie/vanger.ts)
  sluiting: (c) => (c.stap.vanger ? vangerStap(c) : c.stap.magneet ? magneetStap(c) : sluitingStap(c)),
  lusje: lusjeStap,
  // GP2, GP4 (bouwplan 0.8.6): het lipje en de knop (instructie/greep.ts)
  greep: greepStap,
  // H29, IZ10 (f), (g) (bouwplan 0.8.7): de inzet in zijn vak (instructie/inzet.ts)
  // H27.27, BE5 (0.9.4): het plateau in zijn vak (instructie/plateau.ts)
  samenvoegen: (c) => (c.stap.samenvoeging?.startsWith("inzetPlaatsen.") ? inzetPlaatsen(c) : c.stap.samenvoeging?.startsWith("plateauPlaatsen.") ? plateauPlaatsen(c) : c.stap.samenvoeging?.startsWith("etiketvakPlakken.") ? etiketvakPlakken(c) : c.stap.samenvoeging === "voetjesPlakken" ? voetjesPlakken(c) : samenvoegen(c)),
  klaar,
  // H29, IZ10 (bouwplan 0.8.7): de inzet van vouwkarton (instructie/inzet.ts)
  vouwkarton: inzetStap,
};


export interface BeeldmodelUit {
  model: Beeldmodel;
  staat: Staat[];
  stappen: HStap[];
  /** HM2 en andere harde fouten van de recepten (de export stopt, N45). */
  fouten: string[];
  /** RP5 (0.9.6, V585): bij een doos met meer rompen de delen van het model (het geheel en elke losse doos). */
  samengesteld?: Samengesteld;
}

/** V609 (0.9.6): met meer dan zoveel gelijke lades boven elkaar staat er in "lade passen" één code op de stapel. */
const VEEL_LADES = 9;

/** H25: het beeldmodel van een ontwerp (alle stappen, alle beelden). `camera: false` slaat camera.ts over. */
export function maakBeeldmodel(o: Ontwerp, r: TemplateResultaat, opties: { camera?: boolean; /** N52: false = alleen het eigen onderdeel van elke stap (om een recept los te testen). */ geheel?: boolean } = {}): BeeldmodelUit {
  const uit = ruwModel(o, r, opties);
  // HL8, PH-095-22 (V896): pas als alles samen is: de rompen (RP5) tellen mee in "× n"
  noemAlleVellen(uit.model.stappen);
  return uit;
}

function ruwModel(o: Ontwerp, r: TemplateResultaat, opties: { camera?: boolean; geheel?: boolean }): BeeldmodelUit {
  // H27.31, RP5 (V585; 0.9.6, stap E): een doos met meer rompen: het geheel en elke losse doos, samen één handleiding
  const los = losseRompen(o, r);
  if (!los.length) return modelVan(o, r, opties, handleidingStappen(o, r));
  const ruw = stappenVanGeheel(o, r);
  // (de stappen die de losse dozen bouwen: geen recept in het geheel, wel hun plaats in de staat van het werkstuk)
  const sla = new Set(ruw.filter((s) => vanLosseRomp(s, los)).map((s) => s.nummer));
  const g = modelVan(o, r, opties, ruw, sla);
  const geheel = { o, r, model: g.model, staat: g.staat, stappen: ruw, fouten: g.fouten };
  const rompen = los.map((deel) => {
    const u = ruwModel(deel.ontwerp, deel.r, opties);
    return { deel, uit: { o: deel.ontwerp, r: deel.r, model: u.model, staat: u.staat, stappen: u.stappen, fouten: u.fouten } };
  });
  return stelSamen(o, r, geheel, rompen);
}

/**
 * H27.31, LO1, V597, V618 (0.9.6): de helft van een linnen strook op een plaat waarvan het zijvlak al bekleed is, ligt onder
 * het papier: alleen wat buiten de plaat steekt (de spleet van het scharnier) is nog te zien.
 */
export function linnenOnderPapier(alle: Blok3D[], voor: Staat): Blok3D[] {
  const perId = new Map(alle.map((b) => [b.id, b]));
  return alle.flatMap((b) => {
    const plaat = b.groep.startsWith("scharnier-") && b.volgt ? perId.get(b.volgt) : undefined;
    if (!plaat) return [b];
    const dik = [0, 1, 2].map((i) => plaat.max[i]! - plaat.min[i]!);
    const d = dik.indexOf(Math.min(...dik)) as 0 | 1 | 2;
    const naar = (b.min[d] + b.max[d]) / 2 >= (plaat.min[d] + plaat.max[d]) / 2 ? 1 : -1;
    const zijvlak = vlakkenVan(plaat).find((v) => v.normaal[d]! * naar > 0.999);
    if (!zijvlak || materiaalVan(voor, plaat.id, zijvlak.index).soort === "karton") return [b];
    for (const i of ([0, 1, 2] as const).filter((k) => k !== d)) {
      if (b.min[i] < plaat.min[i] - 0.05) return [{ ...b, max: b.max.map((v, k) => (k === i ? plaat.min[i] : v)) as Vec3 }];
      if (b.max[i] > plaat.max[i] + 0.05) return [{ ...b, min: b.min.map((v, k) => (k === i ? plaat.max[i] : v)) as Vec3 }];
    }
    // (helemaal eronder: de strook blijft een deel van het werkstuk, BC3x, maar is niet te zien: een punt in de plaat)
    const erin = plaat.min.map((v, i) => Math.min(v + 0.5, plaat.max[i]!)) as Vec3;
    return [{ ...b, min: erin, max: [...erin] as Vec3 }];
  });
}

/** Het beeldmodel van één doos (bij meer rompen: het geheel; `sla` = de nummers van de stappen zonder recept, RP5). */
function modelVan(o: Ontwerp, r: TemplateResultaat, opties: { camera?: boolean; geheel?: boolean }, stappen: HStap[], sla?: Set<number>): BeeldmodelUit {
  const staat = werkstukStaat(o, r, stappen);
  const vlakken = handleidingVlakken(o, r);
  const { onderdelen: onderdelen0, samenvoegingen } = onderdelenVan(r, vlakken);
  // H27.31, SI2, SI3 (0.9.6): na het plakken horen het etiketvak en de voetjes bij het deel waar zij op zitten
  let onderdelen = onderdelen0;
  const papier = berekenPapier(o, r);
  const papierVan = toewijzing(o, vlakken);
  const soort = new Map((o.papiersoorten ?? []).map((p) => [p.id, p]));
  // SN4: een strook over een andere strook ligt erbovenop
  const alleHeel = stapelStroken(handleidingBlokken(r), r.linnenScharnieren ?? []);
  // BT1–BT3 (BB5): alleen het papier dat het ontwerp gebruikt
  // H29, IZ2 (bouwplan 0.8.7): ook de kleur van het vouwkarton van de inzetten (BT3: dicht bij karton → een patroon)
  const gebruikt = [...[...new Set(Object.values(papierVan).filter((x): x is string => !!x))].map((id) => soort.get(id)?.kleur).filter((k): k is string => !!k), ...(r.modulair?.inzetten ?? []).map((z) => vouwkartonKleur(o, z)), ...inzettenVanRompen(o, r).values(), ...(stappen.some((x) => x.kraft) ? [KRAFT_KLEUR] : [])];
  const kleuren = kiesKleuren(gebruikt);
  const fouten: string[] = [];
  // HM4, N52: de plaat van de kast per onderdeel, uit de samenvoegingen
  const vastePlaat = new Map(samenvoegingen.filter((s) => s.plaat).map((s) => [s.delen.at(-1)!, s.plaat!]));
  // HM3: per onderdeel wat er al aan vastzit (na elke samenvoeging bijgewerkt)
  const samen = new Map(onderdelen.map((x) => [x.id, new Set([x.id])]));
  const uit: StapBeelden[] = [];
  // KH2b: welke stap wil welk onderdeel gekanteld (op de achterkant), en welk onderdeel ligt nu al op zijn rug
  const samenKantel = (st: HStap) => {
    const sv = st.samenvoeging ? samenvoegingen.find((x) => x.id === st.samenvoeging) : undefined;
    const gast = sv && sv.verbinding !== "linnen" ? onderdelen.find((x) => x.id === sv.delen[0]) : undefined;
    const nieuwDeel = sv ? onderdelen.find((x) => x.id === sv.delen.at(-1)) : undefined;
    const open = gast?.soort === "romp" && (nieuwDeel?.soort === "legplank" || nieuwDeel?.soort === "schotten") ? openZijkant(eigenBlokken(r, gast)) : undefined;
    return open && gast && nieuwDeel && sv ? { sv, gast, nieuwDeel, open } : undefined;
  };
  const kantelDeel = (st: HStap): string | undefined => (st.aanzicht.kantel && st.onderdeel ? st.onderdeel : samenKantel(st)?.gast.id);
  const gebruiktDeel = (st: HStap, deel: string) => st.onderdeel === deel || (!!st.samenvoeging && !!samenvoegingen.find((x) => x.id === st.samenvoeging)?.delen.includes(deel));
  // KH2b (STOP 2): de kast blijft op zijn rug als de volgende stap met dit onderdeel hem ook gekanteld wil
  const blijftLiggen = (i: number, deel: string) => {
    const j = stappen.findIndex((st, k) => k > i && gebruiktDeel(st, deel));
    return j >= 0 && kantelDeel(stappen[j]!) === deel;
  };
  const enkel = enkelePlaten(alleHeel);
  const ligt = new Set<string>();
  let vast: VastPaneel[] = [];
  // V81, F-8 (blinde lezer F, stap M2): het lipje heet "lipje" in het eerste beeld waarin het af is: de eerste
  // samenvoeging na zijn stap (dan is ook de onderzijde bekleed). De blok-ids van de lipjes die nog wachten.
  const lipjes = new Set<string>();
  // V350 (KT1): de stap van elk bekledingsvlak (welk eind van een lint eerst onder het papier gaat)
  const vlakStap = new Map<string, number>();
  const trekkerOnder = alleHeel.find((b) => b.id.startsWith("trekker.") && b.id.endsWith(".onder"));
  let trekkerBedekt = false;
  for (const s of stappen) if (s.vlak && !vlakStap.has(s.vlak)) vlakStap.set(s.vlak, s.nummer);
  for (const stap of stappen) {
    // RP5 (V585): een stap die een losse doos bouwt: geen beeld in het geheel; wat zij samenvoegt, zit daarna vast
    if (sla?.has(stap.nummer)) {
      const sv = stap.samenvoeging ? samenvoegingen.find((x) => x.id === stap.samenvoeging) : undefined;
      if (sv) {
        const alleDelen = new Set(sv.delen.flatMap((d) => [...(samen.get(d) ?? [d])]));
        if (!sv.plakt) for (const d of alleDelen) samen.set(d, alleDelen);
        onderdelen = naPlakken(onderdelen, sv);
      }
      continue;
    }
    const index = stappen.indexOf(stap);
    const kd = kantelDeel(stap);
    const alGekanteld = !!kd && ligt.has(kd);
    const blijft = !!kd && blijftLiggen(index, kd);
    const voor = staat[stap.nummer - 1]!;
    // H27.23, TG2: de stap Tegenkasjeren: het kraftvel op de kale kant
    const kraft = stap.kraft && stap.vlak ? kraftVel(o, r, stap.vlak) : undefined;
    // H27.31, LO1, V597, V618 (0.9.6): het linnen van de ladetoren ligt onder het papier: waar de plaat al bekleed is, is het
    // niet meer te zien (alleen in de spleet). Elke andere doos blijft zoals zij was (G22)
    const alle = basisVorm(r).stukVoorStuk ? linnenOnderPapier(alleHeel, voor) : alleHeel;
    const c: ReceptContext = {
      o,
      r,
      stap,
      voor,
      onderdelen,
      samenvoegingen,
      alle,
      vlakken: kraft?.vlakken ?? vlakken,
      papier: kraft?.papier ?? papier,
      // H27.23, DI3: de eigen dikte van het deel dat deze stap bekleedt (een losse bak of een lade)
      t: vlakken.find((v) => v.id === stap.vlak)?.extra?.t ?? o.instellingen.t ?? 2,
      alGekanteld,
      samen,
      vlakStap,
      materiaalVan: (vlak, n) => {
        if (kraft && vlak === stap.vlak) return { soort: "papier", rol: KRAFT, kleur: KRAFT_KLEUR, vlak, stap: n };
        const rol = papierVan[vlak];
        const p = rol ? soort.get(rol) : undefined;
        return rol && p ? { soort: p.soort === "linnen" ? "linnen" : "papier", rol, kleur: p.kleur, vlak, stap: n } : undefined;
      },
    };
    let beelden: Beeld[];
    // KH2b (besluit gebruiker, STOP 2): een legplank of schot in een kast zetten: de kast (en wat erbij hoort) eerst op
    // zijn rug, de opening boven, zoals in een bak; daarna weer rechtop (tenzij de volgende stap hem gekanteld wil)
    const sk = samenKantel(stap);
    if (sk) {
      const { sv, gast, nieuwDeel, open } = sk;
      const rond = alle.filter((b) => gast.blokken.includes(b.id));
      const M = kantelMat(rond, alle, open);
      const gekanteld: ReceptContext = { ...c, gekanteld: true, alle: alle.map((b) => transformeer(b, M)), kantel: { M, rechtop: alle } };
      const naam = lidSleutel(gast);
      const ids = new Set(stap.zichtbaar);
      const voorKantel = alle.filter((b) => ids.has(b.id) && !nieuwDeel.blokken.includes(b.id));
      const k0 = new Beelden(c, `samen.${sv.id}`);
      const h = omhulling(voorKantel);
      if (!alGekanteld) {
        // BC10: de delen die er nog in moeten, liggen ernaast op de tafel
        const nog = alle.filter((b) => ids.has(b.id) && nieuwDeel.blokken.includes(b.id));
        const hn = nog.length ? omhulling(nog) : undefined;
        const ernaast = hn ? verplaats(nog, [h.max[0] + 20 - hn.min[0], -hn.min[1], 0]) : [];
        k0.voeg({ soort: "omdraaien", zin: zin("beeld.kantel", {}, { actie: naam }), noemt: [naam], delen: [...delenVan(voorKantel, () => "actie"), ...delenVan(ernaast, () => "rest")], symbolen: [{ soort: "omdraaien" }], pijlen: [kantelPijl(h, open)], ...(herzien(r) ? { kantel: kantelTeken(h, open) } : {}) });
      }
      try {
        const kern = RECEPT[stap.soort](gekanteld);
        const laatst = kern.at(-1);
        const terug: Beeld[] = [];
        if (laatst && !blijft) {
          // (V822: de mal van de legplanken is weg voordat de kast rechtop gaat)
          const heel = laatst.delen.filter((d) => d.blok.groep !== "mal");
          const recht = heel.map((d) => alle.find((q) => q.id === d.blok.id) ?? d.blok);
          const b = nieuwBeeld(stap.nummer, 0, { soort: "omdraaien", camera: "boven-voor-rechts", groep: laatst.groep, zin: zin("beeld.rechtop", {}, { actie: naam }), noemt: [naam] });
          b.delen = heel.map((d, i) => ({ ...d, rol: "actie" as const, geest: false, blok: recht[i]! }));
          b.symbolen = [{ soort: "omdraaien" }];
          b.pijlen = [kantelPijl(omhulling(recht), open, true)];
          if (herzien(r)) liggendRechtop(b, heel, open);
          terug.push(b);
        }
        beelden = [...k0.lijst, ...kern, ...terug];
      } catch (e) {
        fouten.push(`stap ${stap.nummer} (${stap.id}): ${(e as Error).message}`);
        beelden = [];
      }
    } else
    try {
      beelden = RECEPT[stap.soort](c);
    } catch (e) {
      fouten.push(`stap ${stap.nummer} (${stap.id}): ${(e as Error).message}`);
      beelden = [];
    }
    if (beelden.length === 0) beelden = reserve(c);
    // GV6, O-096-93 (6) (0.9.7, stap C2; V803): "Nodig" noemt een droogtijd en geen beeld had het teken (het bekleden): het
    // staat dan bij het laatste beeld van de stap dat geen proef is (een proefbeeld heeft alleen "controleer": K-3, HS22).
    // Bij de sluiting komt het drogen ná de proef (S8)
    // G-32 (0.9.7, stap G; V939; zoals V849): een stap die alleen losse platen klaarlegt, lijmt niets: geen teken
    if (stap.drogen && herzien(r) && !beelden.every((b) => LOS_NEERGELEGD.includes(b.zin.sleutel)) && !beelden.some((b) => b.symbolen.some((x) => x.soort === "drogen")))
      (beelden.filter((b) => b.zin.sleutel !== "beeld.kantel" && (b.soort !== "controleren" || /sluiting$/.test(stap.id))).at(-1) ?? beelden.at(-1)!).symbolen.push({ soort: "drogen", tekst: stap.drogen.sleutel.startsWith("drogen.kort") ? "10 min" : "24 u" });
    // H27.31, SI1, V608 (0.9.6): met de vulling erbij droogt het deel zonder gewicht: een eigen zin, en niet het teken
    // van drogen (dat toont een gewicht; W17: geen nieuw teken)
    if (stap.drogen?.sleutel.endsWith("Vulling"))
      for (const b of beelden) {
        b.symbolen = b.symbolen.filter((x) => x.soort !== "drogen");
        if (["beeld.klepAan", "beeld.aandrukken", "beeld.aandrukkenMeet", "beeld.voetjesDrukken", "beeld.etiketvakDrukken"].includes(b.zin.sleutel)) b.zin = { ...b.zin, sleutel: `${b.zin.sleutel}Vulling` };
      }
    // H27.31, LO3, V609 (0.9.6, stap E; O-096-5, BC39): meer dan 9 gelijke lades in één keer passen: per lade vier codes met een
    // lijn vielen over elkaar. Dan staat de code van de voorkant één keer op de stapel (BT13). Tot en met 9: zoals het was (G22)
    if (stap.samenvoeging?.startsWith("ladePassen"))
      for (const b of beelden) {
        const voorkant = b.delen.filter((d) => d.rol === "actie" && /^LV\d*$/.test(d.blok.code));
        const ids = new Set(voorkant.map((d) => d.blok.id));
        if (b.actieNaam || (c.r.lades ?? []).filter((l) => l.blokken.some((id) => ids.has(id))).length <= VEEL_LADES || new Set(voorkant.map((d) => d.blok.code)).size > 1) continue;
        b.actieNaam = { code: voorkant[0]!.blok.code };
        b.delen = b.delen.map((d) => { if (d.rol !== "actie") return d; const { code: _c, ...rest } = d; return rest; });
      }
    if (kraft) beelden = kraftBeelden(c, beelden);
    // BR5: papier nooit door karton (afronding van de uitslag)
    for (const b of beelden) papierBuitenKarton(b.papier, b.delen.filter((x) => x.blok.materiaal === "karton" && !x.blok.volgt).map((x) => x.blok));
    // OM1 (stap J, blinde lezer): "Draai om" alleen als het deel nog niet omgedraaid ligt. Liet de vorige stap het deel
    // omgedraaid (de klep na het lipje en de folie), dan niet opnieuw; een stap zonder eigen beeld "Draai om" (de folie
    // van een dek, na de bovenzijde) krijgt er een.
    const vorigeStap = stappen[stappen.indexOf(stap) - 1];
    // (V989, RC1: een los deksel is op zijn kop gebouwd en ligt dus al met de open kant boven)
    const deel = onderdelen.find((x) => x.id === stap.onderdeel);
    const opKopGebouwd = !!deel && vorigeStap?.onderdeel === deel.id && vorigeStap.soort === "bouw" && losDekselOpKop(r, deel);
    const alOm = opKopGebouwd || (!!vorigeStap?.aanzicht.omgedraaid && !!stap.onderdeel && vorigeStap.onderdeel === stap.onderdeel);
    // (V989, SI1: de vulling komt op de buitenkant van F: het deksel ligt na het bouwen op zijn kop, eerst "Draai het deksel om")
    const vullingOpDeksel = opKopGebouwd && stap.greep === "vulling" && !stap.aanzicht.omgedraaid;
    if (stap.aanzicht.omgedraaid && alOm && beelden.length > 1 && beelden[0]!.soort === "omdraaien" && beelden[0]!.zin.sleutel === "beeld.omdraaien") beelden = beelden.slice(1);
    else if (((stap.aanzicht.omgedraaid && !alOm) || vullingOpDeksel) && beelden[0] && beelden[0].soort !== "omdraaien") {
      const eerste = beelden[0];
      const recht = omdraaien(eerste.delen.map((y) => y.vol ?? y.blok));
      const ys = recht;
      const h = { min: [0, 1, 2].map((i) => Math.min(...ys.map((b) => b.min[i]!))), max: [0, 1, 2].map((i) => Math.max(...ys.map((b) => b.max[i]!))) };
      const m: [number, number, number] = [0, 1, 2].map((i) => (h.min[i]! + h.max[i]!) / 2) as [number, number, number];
      const naam = lidSleutel(stap.onderdeel ? onderdelen.find((x) => x.id === stap.onderdeel) : undefined);
      const b = nieuwBeeld(stap.nummer, 0, { soort: "omdraaien", camera: "boven-voor-rechts", groep: eerste.groep, zin: zin("beeld.omdraaien", {}, { actie: naam }), noemt: [naam] });
      // (de delen die in de stap pas komen, het lipje en de folie: niet in het beeld "Draai om")
      const nieuw = new Set(stap.nieuw);
      const later = (z: Blok3D) => nieuw.has(z.id) || (z.groep !== undefined && z.groep !== GROEP_VULLING && LATER_GROEPEN.includes(z.groep)); // (SI1, V608: de vulling zit al onder het buitenpapier)
      b.delen = eerste.delen.flatMap((x, i) => (later(x.blok) ? [] : [{ ...x, rol: "actie" as const, geest: false, blok: recht[i]! }]));
      b.symbolen = [{ soort: "omdraaien" }];
      b.pijlen = [{ soort: "draai", van: [h.min[0]!, m[1], h.max[2]! + 5], naar: [h.max[0]!, m[1], h.max[2]! + 5], tekst: "180°" }];
      beelden = [b, ...beelden];
    }
    // OM1, J-1 (stap J, blinde lezer): in een omgedraaide stap ligt het deel omgedraaid in elk beeld na "Draai om": de
    // kubus toont B onder (ook in de beelden van het bekleden)
    // (V989: ook bij het bouwen van een los deksel: het staat daar al op zijn kop)
    if (stap.soort === "bouw" && deel && losDekselOpKop(r, deel)) for (const b of beelden) b.omgedraaid = true;
    if (stap.aanzicht.omgedraaid) {
      let om = alOm;
      for (const b of beelden) {
        if (b.soort === "omdraaien") om = b.zin.sleutel === "beeld.omdraaien";
        else if (om) b.omgedraaid = true;
      }
    }
    // OM1: na het werk aan een omgedraaid deel: "Draai terug", als de volgende stap het deel niet omgedraaid wil
    const volgende = stappen[stappen.indexOf(stap) + 1];
    const laatste = beelden.at(-1);
    if (stap.aanzicht.omgedraaid && laatste && (beelden[0]?.soort === "omdraaien" || alOm) && !(volgende?.aanzicht.omgedraaid && volgende.onderdeel === stap.onderdeel)) {
      const gedraaid = omdraaien(laatste.delen.map((y) => y.blok));
      const terug = laatste.delen.map((x, i) => ({ ...x, rol: "actie" as const, geest: false, blok: gedraaid[i]! }));
      const ys = terug.map((x) => x.blok);
      const h = { min: [0, 1, 2].map((i) => Math.min(...ys.map((b) => b.min[i]!))), max: [0, 1, 2].map((i) => Math.max(...ys.map((b) => b.max[i]!))) };
      const m: [number, number, number] = [0, 1, 2].map((i) => (h.min[i]! + h.max[i]!) / 2) as [number, number, number];
      const naam = lidSleutel(stap.onderdeel ? onderdelen.find((x) => x.id === stap.onderdeel) : undefined);
      const b = nieuwBeeld(stap.nummer, beelden.length, { soort: "omdraaien", camera: "boven-voor-rechts", groep: laatste.groep, zin: zin("beeld.draaiTerug", {}, { actie: naam }), noemt: [naam] });
      b.delen = terug;
      b.symbolen = [{ soort: "omdraaien" }];
      b.pijlen = [{ soort: "draai", van: [h.min[0]!, m[1], h.max[2]! + 5], naar: [h.max[0]!, m[1], h.max[2]! + 5], tekst: "180°" }];
      beelden = [...beelden, b];
    }
    // V441 (PH-094-3): het omdraaien van een plateau (BE4, V431): de hoek van elke draaipijl buiten de boog. Op één plaats,
    // omdat "Draai om" uit het recept bekleden komt (KH2, OM1) en "Draai terug" uit OM1 hierboven. Alleen een plateau (G22)
    // G-29 (0.9.7, stap G; V938): bij elke kaart met `herzien`: "180°" stond in oranje op het donkere vlak van het deksel
    if (herzien(r) || (stap.onderdeel && r.modulair?.plateaus?.some((z) => z.id === stap.onderdeel)))
      for (const b of beelden) if (b.soort === "omdraaien") b.pijlen = b.pijlen.map((p) => (p.soort === "draai" ? { ...p, hoekBuiten: true as const } : p));
    // KH2b: na het werk aan een gekantelde kast: "Zet … weer rechtop", tenzij de volgende stap hem ook gekanteld wil
    const kantel = stap.aanzicht.kantel;
    const laatst = beelden.at(-1);
    if (kantel && laatst && !blijft) {
      // (een afgesneden wand is weer heel: KH5a)
      const recht = kantelen(laatst.delen.map((y) => y.vol ?? y.blok), kantel, true);
      const naam = lidSleutel(stap.onderdeel ? onderdelen.find((x) => x.id === stap.onderdeel) : undefined);
      const b = nieuwBeeld(stap.nummer, beelden.length, { soort: "omdraaien", camera: "boven-voor-rechts", groep: laatst.groep, zin: zin("beeld.rechtop", {}, { actie: naam }), noemt: [naam] });
      b.delen = laatst.delen.map(({ vol: _v, ...x }, i) => ({ ...x, rol: "actie" as const, geest: false, doorsnede: false, blok: recht[i]! }));
      b.symbolen = [{ soort: "omdraaien" }];
      b.pijlen = [kantelPijl(omhulling(recht), kantel, true)];
      // H27.31, LO1, V597 (0.9.6, stap E): het middendeel van de ladetoren: het papier dat deze stap plakte, gaat mee
      // rechtop (het leek weer kaal); de punten draaien als blokjes zonder maat mee met de platen. Alleen de ladetoren (G22)
      if (basisVorm(r).stukVoorStuk) {
        const punten = laatst.papier.flatMap((q) => q.punten).map((q): Blok3D => ({ id: "punt", code: "", groep: "", materiaal: "papier", min: q, max: q }));
        const mee = kantelen([...laatst.delen.map((y) => y.vol ?? y.blok), ...punten], kantel, true).slice(laatst.delen.length);
        let n = 0;
        b.papier = laatst.papier.map((q) => ({ id: q.id, materiaal: q.materiaal, kaal: true, ...(q.doel ? { doel: q.doel } : {}), punten: q.punten.map(() => mee[n++]!.min) }));
      }
      if (herzien(r)) {
        liggendRechtop(b, laatst.delen, kantel);
        if (b.papier.length) b.papier = b.papier.map((q, i) => ({ ...q, punten: laatst.papier[i]!.punten }));
      }
      beelden = [...beelden, b];
    }
    if (kd) {
      if (blijft) ligt.add(kd);
      else ligt.delete(kd);
    }
    // O-096-70 (0.9.7, stap C2; BC31, V816): een smalle klep staat niet op de rand van haar scharniersteun
    const uitgeklapt = new Set<Beeld>();
    const klepSoort = stap.vast?.length || stap.samenvoeging ? undefined : r.modulair?.kleppen?.find((k) => k.id === stap.onderdeel && k.scharniersteun);
    const klepPlaats = klepSoort?.exemplaren[0];
    if (klepPlaats?.scharniersteun) {
      const linnen = stappen.find((s) => s.onderdeel === stap.onderdeel && s.vlak === `${stap.onderdeel}.linnen`);
      const opSteun = stap.vlak === `${stap.onderdeel}.scharniersteun` ? beelden.find((b) => b.soort === "plaatsen") : undefined;
      beelden = beelden.map((b) => {
        const los = !linnen || stap.nummer < linnen.nummer || (stap === linnen && b.zin.sleutel === "beeld.omdraaien");
        const x = klepUitgeklapt(b, klepPlaats.blok, klepPlaats.scharniersteun!, los, opSteun);
        if (x !== b) uitgeklapt.add(x);
        return x;
      });
    }
    // O-096-79 (V903): "90°" ligt vrij van de lijnen van het teken (zoals V441)
    for (const b of beelden) if (b.kantel) b.pijlen = b.pijlen.map((p) => (p.soort === "draai" ? { ...p, hoekBuiten: true as const } : p));
    // HM3, N52: wat al aan het onderdeel vastzit, staat erbij, in de stand van het onderdeel
    // SU2a (plan 0.8.1, P6, O15): de lus op een plaat van een ander onderdeel: het recept toont al het hele werkstuk,
    // dicht. Een tweede stand zou de lus en zijn plaat uit elkaar halen.
    const eigenDeel = stap.onderdeel ? onderdelen.find((d) => d.id === stap.onderdeel) : undefined;
    const lusElders = stap.soort === "sluiting" && !!r.sluiting && !!eigenDeel && (!!basisVorm(r).sluitingOverNaad || !eigenDeel.blokken.includes(r.sluiting.lusOp)); // (V600: de naad van de ladetoren)
    if (opties.geheel !== false && !lusElders) {
      const stand = stap.soort === "bekleed" ? klepStand(r, vlakken.find((x) => x.id === stap.vlak)) : undefined;
      const eigenKarton = new Set(beelden.flatMap((b) => b.delen.map((d) => d.blok.id)));
      beelden = metWatVastzit(beelden, { stap, r, alle, onderdelen, samen, vastePlaat, ...(stand ? { stand } : {}) });
      // O-096-79 (V903): wat aan het gekantelde deel vastzit (de rompen naast het middendeel van de ladetoren), kantelt mee: het
      // teken en de pijl gelden voor het geheel
      if (herzien(r)) for (const b of beelden) if (b.kantel && stap.aanzicht.kantel && b.delen.some((d) => d.rol !== "actie")) kantelGeheel(b, stap.aanzicht.kantel);
      // G2-1 (0.9.7, stap G; V942): bij 180° ook: het deksel van D3 en klep MK van D7 zitten met linnen aan de doos vast, dus de hele doos gaat om
      // (alleen wat hier erbij kwam, omdat het vastzit; een los deel dat op de tafel wacht, draait niet mee)
      if (herzien(r)) for (const b of beelden) {
        const erbij = b.delen.filter((d) => d.blok.materiaal === "karton" && !eigenKarton.has(d.blok.id));
        if (erbij.length && ["beeld.omdraaien", "beeld.draaiTerug"].includes(b.zin.sleutel)) draaiGeheel(b, erbij.map((d) => d.blok.id), !!eigenDeel && AAN_DE_DOOS.includes(eigenDeel.soort));
      }
    }
    // O-097-10 (0.9.7, stap C2; V748): vanaf het binnenpapier van de klep ligt het gelijmde eind van de trekker eronder
    if (trekkerOnder && stap.fase === 6 && vlakken.find((x) => x.id === stap.vlak)?.blokken.some((z) => z.id === trekkerOnder.volgt)) trekkerBedekt = true;
    if (trekkerBedekt) for (const b of beelden) for (const d of b.delen) if (d.blok.id === trekkerOnder!.id) d.blok = inPlaat(d.blok);
    // N52 a, LO1 (V786; O-096-80): een vel op een zijkant van het middendeel van de ladetoren: de rompen dicht
    if (herzien(r)) beelden = VORM_HANDLEIDINGEN.find((x) => x.vorm === basisVorm(r))?.bekleed?.({ r, alle, stap }, beelden) ?? beelden;
    // BR4, N57 d: het platte vel met lijm ligt op de tafel, naast het werkstuk
    beelden = velOpTafel(beelden, uitgeklapt);
    // O-097-9 (0.9.7, stap C2; MR20, V812): ligt er in een beeld iets op een losse bak, dan liggen haar lussen plat
    if (r.modulair?.bakken.length) beelden = beelden.map((b) => lussenInBeeld(b, bakBlokken(r)));
    // OP7 (stap I): een plaat met een gat of uitsparing is één plaat uit meer blokken (`stuk`): haar code staat één keer
    // in het beeld, op het grootste blok
    for (const b of beelden) eenCodePerStuk(b);
    // HS22, V209 (bouwplan 0.8.8): elk proefbeeld heeft het symbool "controleer" rechtsboven, als eerste symbool; de
    // winkelhaak (haaks) en "aandrukken" horen niet bij een proef
    // (PN3, V279: op een kaart met `herzien` ook de proef van pen en lus)
    for (const b of beelden) if (isProefZin(b.zin.sleutel, herzien(r))) b.symbolen = [{ soort: "controleer" }, ...b.symbolen.filter((x) => x.soort !== "haaks" && x.soort !== "aandrukken" && x.soort !== "controleer")];
    const linnen = o.papiersoorten?.find((p) => p.soort === "linnen");
    const band: Exclude<Materiaal, { soort: "karton" }> | undefined = herzien(r) ? { soort: "linnen", rol: linnen?.id ?? "linnen", kleur: linnen?.kleur ?? "#9c8f7a", vlak: "", stap: stap.nummer } : undefined;
    // WS3: elk deel in de staat vóór de stap: de beklede zijvlakken in de kleur van hun papier
    for (const b of beelden) {
      for (const d of b.delen) {
        if (d.bekleed) continue;
        // LT5, MR20, GP2, S5, PH-092-13 (0.9.7, stap C1; V725): een lusje, lus of lipje is band (linnen), geen plaatje karton
        if (band && d.blok.materiaal !== "karton" && BAND_GROEPEN.includes(d.blok.groep)) {
          d.bekleed = vlakkenVan(d.blok).map((v) => ({ index: v.index, materiaal: band }));
          continue;
        }
        const bekleed = vlakkenVan(d.blok)
          .map((v) => ({ index: v.index, materiaal: materiaalVan(voor, d.blok.id, v.index) }))
          .filter((x) => x.materiaal.soort !== "karton");
        if (bekleed.length) d.bekleed = bekleed;
      }
    }
    // O7, WS5 (plan 0.8.1, P4): een geplakt paneel op een zijvlak zonder kleur (een omslag op een ander zijvlak) blijft
    // aan zijn blok, in elk later beeld
    for (const b of beelden) metVastePanelen(b, vast, herzien(r));
    vast = vastePanelen(vast, beelden, staat[stap.nummer] ?? voor, stap.nummer, herzien(r));
    // V359 (O-093-15): het lint van een klepstop in het beeld, vooraan in de stap waarin een eind vast gaat (na de vaste
    // panelen: het lint gaat niet als paneel mee naar latere beelden)
    const einden: LintEind[] = [];
    klepstopNotities(c, stap.vlak, einden);
    const bk = r.modulair?.klepstop;
    const dekselBlok = bk?.scharnier;
    if (stap.id === "samen.bakOpKast" && bk?.punten?.length && dekselBlok) {
      const sch = r.scharnieren?.find((x) => x.id === bk.scharnier);
      for (const l of bk.punten) einden.push({ blok: dekselBlok, punt: l.klep, ander: l.zijkant, ...(sch ? { as: { punt: sch.punt, richting: sch.as } } : {}), maat: { naam: "a", waarde: bk.a }, deel: naamOpTekening(alle, dekselBlok).replace(/^([A-Z]+\d+)[a-z]$/, "$1") });
    }
    const lintStof = einden.length ? o.papiersoorten?.find((p) => p.soort === "linnen") : undefined;
    if (lintStof) beelden = lintBeelden(beelden, einden, alle, { soort: "linnen", rol: lintStof.id, kleur: lintStof.kleur, vlak: stap.vlak ?? stap.id, stap: stap.nummer }, stap.nummer);
    // TS3b, O-096-33 (0.9.7, stap C1; V726): zin en beeld noemen een plaat gelijk (B1 en B2, of alleen SK)
    if (herzien(r)) for (const b of beelden) codeZoalsZin(b, alle, enkel);
    if (stap.greep === "lipje") for (const id of stap.nieuw) lipjes.add(id);
    else if (stap.samenvoeging && lipjes.size) {
      const eerste = beelden.find((b) => b.delen.some((d) => lipjes.has(d.blok.id) && !d.geest));
      const ids = eerste ? eerste.delen.filter((d) => lipjes.has(d.blok.id) && !d.geest).map((d) => d.blok.id) : [];
      if (eerste && ids.length) {
        // LI2 (paginacontrole 0.9.3, stap H): een lusje van lint heet "lusje", zoals in de zin (alleen nieuwe ontwerpen, G22)
        eerste.namen = [...(eerste.namen ?? []), { blokken: ids, rol: ids.some((id) => id.startsWith("lusjeLint.")) ? "lusje" : ids.some((id) => id.startsWith("trekker.")) ? "trekker" : "lipje" }];
        for (const id of ids) lipjes.delete(id);
      }
    }
    // O-096-96 j (V902): welke exemplaren van het herhaalde deel de beelden zelf al tonen (vóór `naPlakken`)
    const samenvoeging = stap.samenvoeging ? samenvoegingen.find((x) => x.id === stap.samenvoeging) : undefined;
    const herhaald = samenvoeging ? onderdelen.filter((d) => samenvoeging.delen.includes(d.id) && d.exemplaren.length === stap.herhaling) : onderdelen.filter((d) => d.id === stap.onderdeel);
    const exemplaren = samenvoeging?.plakt ? [samenvoeging.plakt.exemplaren.map((e) => e.blokken)] : herhaald.map((d) => d.exemplaren);
    if (stap.samenvoeging) {
      const s = samenvoegingen.find((x) => x.id === stap.samenvoeging);
      if (s) {
        const alleDelen = new Set(s.delen.flatMap((d) => [...(samen.get(d) ?? [d])]));
        if (!s.plakt) for (const d of alleDelen) samen.set(d, alleDelen);
        onderdelen = naPlakken(onderdelen, s);
      }
    }
    const x = stap.onderdeel ? onderdelen.find((d) => d.id === stap.onderdeel) : undefined;
    const nieuweStap: StapBeelden = {
      nummer: stap.nummer,
      id: stap.id,
      kop: stap.kop,
      ...(stap.nieuwOnderdeel && x ? { onderdeel: { sleutel: x.naam ?? `onderdeel.${x.id}` } } : {}),
      ...(stap.herhaling ? { herhaling: stap.herhaling } : {}),
      nodig: nodigVan(c, kraft?.papier ?? papier, beelden, stappen[stappen.indexOf(stap) + 1]?.id === "klaar", stappen.some((z) => z.magneet), !!samenvoeging && flappenNogDroog(samenvoeging.delen, beelden, uit)),
      beelden,
    };
    // HL8, O-096-96 j (V902): het teken "× n" in elk handelingsbeeld van een stap voor n gelijke delen (G22: `herzien`)
    if (herzien(r)) nieuweStap.beelden = metHerhaling(beelden, keerTeDoen(nieuweStap, exemplaren));
    uit.push(nieuweStap);
  }
  // HM3, FP3, PH-095-22 (0.9.7, stap C2; V809): de lade zat al in de doos voor haar frontplaat; in de stap met de knop of het lusje
  // staat zij los en leeg op de tafel. "Let op" zegt dat zij eruit moet, en alleen als er al een losse bak in zit: maak haar leeg
  for (const [i, st] of uit.entries()) {
    const [, romp, lade] = /^(.*~)?(lade\d*)\.(?:knop|lusje)$/.exec(st.id) ?? [];
    const front = `${romp ?? ""}samen.frontplaatPassen${lade === "lade" ? "" : `.${lade}`}`;
    if (!lade || !herzien(r) || !uit.slice(0, i).some((y) => y.id === front)) continue;
    const inDoos = uit.slice(0, i).find((y) => y.id === front.replace("frontplaatPassen", "ladePassen"));
    const losse = new Set(bakBlokken(r).flat());
    const vol = !!inDoos?.beelden.some((b) => b.delen.some((d) => d.rol === "actie" && losse.has(d.blok.id)));
    st.nodig.notities = [zin(vol ? "nodig.ladeEruitLeeg" : "nodig.ladeEruit"), ...(st.nodig.notities ?? [])];
  }
  const model: Beeldmodel = { kaart: o.naam, template: o.template, actiekleur: kleuren.actie, lijmkleur: kleuren.lijm, patroon: kleuren.patroon, stappen: uit };
  // TS3a: platen met dezelfde code in twee gelijke stroken heten op de tekening "DZ L" en "DZ R", zoals in de zin
  const namen = plaatNamen(r, alleHeel);
  // (alleen in de beelden van de stroken: elders noemt de zin het exemplaar, Z1 en Z2)
  if (namen.size) for (const st of uit) for (const b of st.beelden) if (/strook/i.test(b.zin.sleutel)) for (const d of b.delen) if (namen.has(d.blok.id) && d.code) d.code = namen.get(d.blok.id)!;
  // BT13 (plan 0.8.1, P7): een vel dat het actiedeel is, draagt zijn P-code op de tekening (de zin noemt "vel P4").
  // De code komt uit de zin van dit beeld of van het laatste beeld vóór dit beeld in dezelfde stap.
  for (const s of uit) {
    let code: string | undefined;
    for (const b of s.beelden) {
      const c = b.zin.waarden?.code ?? b.zin.vel;
      if (typeof c === "string" && /^P\d+$/.test(c)) code = c;
      if (b.actieNaam) continue;
      // de strook van een scharnier is een deel (geen vel): hij heet "strook"
      const acties = b.delen.filter((d) => d.rol === "actie");
      if (acties.length && acties.every((d) => d.blok.code === "scharnier")) b.actieNaam = { sleutel: "rolkort.strook" };
      if (b.actieNaam || !b.papier.some((p) => p.actie && !p.geest)) continue;
      if (/strook/i.test(b.zin.sleutel) && !b.zin.waarden?.code) b.actieNaam = { sleutel: "rolkort.strook" };
      else if (code) b.actieNaam = { code };
    }
  }
  // HS28 (bouwplan 0.8.8): nummers bij pijlen met een volgorde (pijlnummers.ts)
  for (const st of model.stappen) for (const b of st.beelden) nummerPijlen(b);
  // H25.13, VT1 (bouwplan 0.9, ronde 0.9.0; G22): het vouwsymbool, alleen op de kaarten met `herzien`
  const nieuwTeken = herzien(r);
  for (const st of model.stappen) for (const b of st.beelden) zetVouwsymbolen(b, nieuwTeken);
  if (opties.camera !== false) {
    pasCameraToe(model);
    for (const st of model.stappen)
      for (const b of st.beelden) {
        papierNaCamera(b);
        codeOpZichtbaarStuk(b);
        plaatUitZinOpVel(b);
        plaatVanVel(b);
        if (nieuwTeken) merkVerborgenLijm(b);
      }
  }
  for (const st of model.stappen) for (const b of st.beelden) delete b.plaatVanVel;
  return { model, staat, stappen, fouten };
}

/**
 * O-096-79 (V903; vraag 10 i): "Zet … weer rechtop" toont het deel zoals het nu ligt, met de rand waar het om kantelt en de stand
 * erna in streepjes, zoals "Leg … op de achterkant". (Voorheen stond het deel in dit beeld al rechtop.) De pijl begint bij de
 * bovenrand aan de kant van de achterwand en gaat over het deel heen, naar de kant waar de onderrand is.
 */
function liggendRechtop(b: Beeld, liggend: Beeld["delen"], open: Vec3): void {
  b.delen = liggend.map(({ vol, ...x }) => ({ ...x, rol: "actie" as const, geest: false, doorsnede: false, blok: vol ?? x.blok }));
  const h = omhulling(b.delen.map((x) => x.blok));
  b.pijlen = [kantelPijl(h, [-open[0], 0, -open[2]])];
  b.kantel = kantelTeken(h, open, true);
}

/** O-096-79 (V903): het hele werkstuk van dit beeld kantelt: elke plaat is actiedeel, met het teken en de pijl van het geheel (het linnen van een scharnier gaat mee zoals het was: BC15). */
function kantelGeheel(b: Beeld, open: Vec3): void {
  for (const d of b.delen) if (d.blok.materiaal === "karton") d.rol = "actie";
  const h = omhulling(b.delen.map((d) => d.vol ?? d.blok));
  const rechtop = !!b.kantel!.rechtop;
  b.kantel = kantelTeken(h, open, rechtop);
  b.pijlen = [{ ...kantelPijl(h, rechtop ? [-open[0], 0, -open[2]] : open), hoekBuiten: true }];
}

/** V942: de soorten onderdelen die aan een scharnier aan de doos zitten: draait zo'n deel om, dan heet het geheel "de doos". */
const AAN_DE_DOOS: readonly string[] = ["deksel", "dekselbak", "klep", "deur"];

/** V942 (G2-1, zoals V903): wat aan het omgedraaide deel vastzit, draait mee; de boog gaat over het geheel. */
function draaiGeheel(b: Beeld, erbij: string[], doos: boolean): void {
  for (const d of b.delen) if (erbij.includes(d.blok.id)) d.rol = "actie";
  const h = omhulling(b.delen.filter((d) => d.rol === "actie").map((d) => d.vol ?? d.blok));
  const m = (h.min[1] + h.max[1]) / 2;
  b.pijlen = b.pijlen.map((p) => (p.soort === "draai" ? { ...p, van: [h.min[0], m, h.max[2] + 5], naar: [h.max[0], m, h.max[2] + 5] } : p));
  if (!doos) return;
  b.zin = { ...b.zin, sleutels: { ...b.zin.sleutels, actie: "lid.doos" } };
  b.noemt = ["lid.doos"];
}

/** G-32 (V939): de zinnen van een plaat die los op de tafel komt; daar is niets gelijmd. */
const LOS_NEERGELEGD: readonly string[] = ["beeld.bodemOpTafel", "beeld.losDeel"];

/** V789 (O-3): de flappen van een vel dat in zijn geheel beweegt, worden actiedeel nadat de camera gekozen is. */
function papierNaCamera(b: Beeld): void {
  if (!b.papier.some((p) => p.actieNaCamera)) return;
  const eerst = b.papier.map(({ actieNaCamera: _a, ...p }) => p);
  b.papier = b.papier.map(({ actieNaCamera, ...p }) => (actieNaCamera ? { ...p, actie: true } : p));
  // (BC2: ligt het vel in deze camera voor een groot deel achter een wand, dan blijft alleen het middenpaneel actiedeel)
  if (doelZicht(b, (v) => v.actie === true, false) < 0.6) b.papier = eerst;
}

/** TG2 (V308): de eigen zinnen van de stap Tegenkasjeren (het vel heet "kraftpapier", geen P-code). */
// (V734: ook als het vel van onder komt)
const KRAFT_ZIN: Record<string, string> = { "beeld.velNaast": "beeld.kraftNaast", "beeld.velLijm": "beeld.kraftLijm", "beeld.velOpPlaat": "beeld.tegenkasjeren", "beeld.velOnderPlaat": "beeld.tegenkasjeren" };

/**
 * H27.23, TG2 (V308): de beelden van het recept van de plaat met het kraftpapier als vel krijgen hun eigen zin en de
 * naam "kraftpapier" (geen P-code: het vel staat niet in de papierlijst, maar onder Hulpmiddelen); het laatste beeld het
 * symbool "drogen" (onder een gewicht, "Je hebt nodig": Gewicht).
 */
function kraftBeelden(c: ReceptContext, beelden: Beeld[]): Beeld[] {
  const laag = c.vlakken.find((v) => v.id === c.stap.vlak)?.extra?.laag ?? c.stap.vlak;
  const labels = new Set(c.papier.flatMap((x) => x.keuzes).filter((k) => k.laag === laag).flatMap((k) => k.optie.delen.map((d) => d.label ?? "")).filter((x) => x));
  return beelden.map((b, i) => {
    const code = b.zin.waarden?.code;
    const eigen = typeof code === "string" && labels.has(code) ? KRAFT_ZIN[b.zin.sleutel] : undefined;
    const { code: _c, ...waarden } = b.zin.waarden ?? {};
    return {
      ...b,
      ...(eigen ? { zin: { ...b.zin, sleutel: eigen, waarden } } : {}),
      ...(b.actieNaam?.code && labels.has(b.actieNaam.code) ? { actieNaam: { sleutel: "rolkort.kraft" } } : {}),
      ...(i === beelden.length - 1 && !b.symbolen.some((x) => x.soort === "drogen") ? { symbolen: [...b.symbolen, { soort: "drogen" as const, tekst: "10 min" }] } : {}),
    };
  });
}

/** Een stap zonder recept-beeld (mag niet voorkomen; de beeldcontrole meldt het): het werkstuk van de stap. */
function reserve(c: ReceptContext): Beeld[] {
  const uit = new Beelden(c, c.stap.onderdeel ?? c.stap.samenvoeging ?? c.stap.id);
  const ids = new Set(c.stap.zichtbaar);
  uit.voeg({ soort: "controleren", zin: c.stap.uitleg as Tekst, delen: delenVan(c.alle.filter((b) => ids.has(b.id)), () => "rest") });
  return uit.lijst;
}

/** LY2: wat de lezer nodig heeft: kartondelen, papier en linnen, hulpmiddelen, droogtijd. */
/**
 * H27.25, KT1, V320 (V343): de linten van een klepstop in de handleiding, als regel onder "Let op", in de stap
 * die het vlak bekleedt waar een eind onder het papier komt. Een klep (V320): eerst de zijkant (de deksteun, het schot of
 * de wand, vóór zijn bekleden), dan de klep in de cel, dan het losse eind op de klep, onder haar onderzijde. Een valklep
 * (het deurtje zit al in de wand): eerst de klep, onder haar binnenzijde; het losse eind op de zijkant.
 */
function klepstopNotities(c: ReceptContext, vlakId: string | undefined, einden?: LintEind[]): Tekst[] {
  const m = c.r.modulair;
  const vlak = vlakId ? c.r.bekleding.find((v) => v.id === vlakId) : undefined;
  if (!m || !vlak) return [];
  const ids = new Set(vlak.blokken.map((b) => b.id));
  const uit: Tekst[] = [];
  type Soort = { klepstop?: { a: number; lengte: number }; exemplaren: { blok: string; pad?: string; draai?: string; linten?: { klep: Vec3; zijkant: Vec3 }[] }[] };
  // V349: de klepstop van het deksel van de basis scharnier: het eind op de wand van de bak, vóór binnen bekleden
  const bk = m.klepstop?.punten?.length ? [{ k: { klepstop: m.klepstop, exemplaren: [{ blok: m.klepstop.scharnier, linten: m.klepstop.punten }] } as Soort, zijkantEerst: true, basis: true }] : [];
  const soorten = [...((m.kleppen ?? []) as Soort[]).map((k) => ({ k, zijkantEerst: true, basis: false })), ...((m.deuren ?? []) as Soort[]).map((k) => ({ k, zijkantEerst: false, basis: false })), ...bk];
  for (const { k, zijkantEerst, basis } of soorten) {
    const ks = k.klepstop;
    for (const e of k.exemplaren) {
      if (!ks || !e.linten?.length) continue;
      // V359 (O-093-15): de as van het scharnier (een klep: `klep.<pad>`; een deurtje: zijn `draai`; de basis: K3)
      const asId = basis ? m.klepstop?.scharnier : zijkantEerst ? `klep.${e.pad}` : e.draai;
      const sch = c.r.scharnieren?.find((x) => x.id === asId);
      // PH-093-1 (V359): de klep heet zoals op de tekening ("op DE1", niet "op de klep")
      const klep = naamOpTekening(c.alle, e.blok).replace(/^([A-Z]+\d+)[a-z]$/, "$1");
      const opKlep = (i: number) => einden?.push({ blok: e.blok, punt: e.linten![i]!.klep, ander: e.linten![i]!.zijkant, ...(sch ? { as: { punt: sch.punt, richting: sch.as } } : {}), maat: { naam: "a", waarde: ks.a }, deel: klep });
      // de gastheer van het eind op de zijkant: het dichtstbijzijnde karton (niet de klep zelf)
      const gast = e.linten.map((l) => {
        const afstand = (b: Blok3D) => Math.hypot(...([0, 1, 2] as const).map((i) => Math.max(0, b.min[i] - l.zijkant[i], l.zijkant[i] - b.max[i])));
        const b = c.alle.filter((x) => x.materiaal === "karton" && x.id !== e.blok).sort((x, y) => afstand(x) - afstand(y))[0];
        return b ? { b, h: Math.round((b.max[1] - l.zijkant[1]) * 2) / 2 } : undefined;
      });
      const maat = `${g(LINT.breedte)} × ${g(ks.lengte)}`;
      const n = String(e.linten.length);
      // V350 (blinde lezer 0.9.3; KT1): bij een valklep gaat het eind dat het eerst bekleed wordt het eerst
      // vast; een schot wordt bekleed vóór het deurtje, dan komt het eind op het schot eerst
      const klepVlak = c.r.bekleding.find((v) => /\.(onderzijde|binnen)$/.test(v.id) && v.blokken.some((b) => b.id === e.blok));
      const klepNr = klepVlak ? c.vlakStap?.get(klepVlak.id) : undefined;
      const gastNr = gast.map((x) => {
        const v = x && c.r.bekleding.find((w) => w.blokken.some((b) => b.id === x.b.id && b.zijde === "binnen")) || (x && c.r.bekleding.find((w) => w.blokken.some((b) => b.id === x.b.id)));
        return v ? c.vlakStap?.get(v.id) : undefined;
      });
      const zijkantVoor = (i: number) => zijkantEerst || (klepNr !== undefined && gastNr[i] !== undefined && gastNr[i]! < klepNr);
      if (!basis && /\.(onderzijde|binnen)$/.test(vlak.id) && ids.has(e.blok)) {
        // V348: de klep komt pas als laatste aan de beurt, in de doos: de doos ligt op de kant van het scharnier
        if (zijkantEerst) {
          uit.push(zin("klepstop.doosOpScharnier"), zin("klepstop.lintKlepLos", { l: g(LINT.lijm), klep, a: g(ks.a) }));
          e.linten.forEach((_, i) => opKlep(i));
        } else {
          const later = gast.filter((_, i) => !zijkantVoor(i)).length;
          if (later) uit.push(zin("klepstop.lintKlep", { n: String(later), maat, l: g(LINT.lijm), klep, a: g(ks.a) }), zin("klepstop.lintLos"));
          if (later < e.linten.length) uit.push(zin("klepstop.lintKlepLos", { l: g(LINT.lijm), klep, a: g(ks.a) }));
          e.linten.forEach((_, i) => opKlep(i));
        }
      }
      for (const [i, x] of gast.entries()) {
        if (!x || !ids.has(x.b.id)) continue;
        // V350 (blinde lezer 0.9.3; KT1): het eind gaat onder het papier van de kant die naar de cel kijkt:
        // niet bij de buitenkant als een ander vlak de binnenkant van dat karton bekleedt
        const zijde = vlak.blokken.find((b) => b.id === x.b.id)?.zijde;
        if (zijde === "buiten" && c.r.bekleding.some((v) => v !== vlak && v.blokken.some((b) => b.id === x.b.id && b.zijde === "binnen"))) continue;
        // V353 (blinde lezer 0.9.3): de naam zoals op het beeld: een exemplaar (ST1a) heet daar met zijn code (ST1)
        const deel = naamOpTekening(c.alle, x.b.id).replace(/^([A-Z]+\d+)[a-z]$/, "$1");
        if (zijkantVoor(i)) uit.push(zin("klepstop.lintZijkantEerst", { n: "1", maat, l: g(LINT.lijm), deel, h: g(x.h) }), zin("klepstop.lintLos"));
        else uit.push(zin("klepstop.lintZijkant", { deel, l: g(LINT.lijm), h: g(x.h) }));
        einden?.push({ blok: x.b.id, punt: e.linten[i]!.zijkant, ander: e.linten[i]!.klep, maat: { naam: "h", waarde: x.h }, deel });
      }
    }
  }
  // V350: "het andere eind blijft los" één keer, aan het eind
  const los = uit.filter((z) => z.sleutel === "klepstop.lintLos");
  return los.length > 1 ? [...uit.filter((z) => z.sleutel !== "klepstop.lintLos"), los[0]!] : uit;
}

/** Een maat van een vel in de kolom "Nodig": op 0,1 mm, met een komma ("56,5 × 128"). */
const velMaat = (d: { b: number; h: number }) => `${String(Math.round(d.b * 10) / 10).replace(".", ",")} × ${String(Math.round(d.h * 10) / 10).replace(".", ",")}`;

/** LY2, V701 (O-095-28, PH-093-6): vellen met verschillende maten krijgen elk hun regel, in de volgorde van de codes. */
function perMaat<D extends { b: number; h: number }>(delen: readonly D[]): { maat: string; delen: D[] }[] {
  const uit = new Map<string, D[]>();
  for (const d of delen) uit.set(velMaat(d), [...(uit.get(velMaat(d)) ?? []), d]);
  return [...uit].map(([maat, ds]) => ({ maat, delen: ds }));
}

/**
 * LY2, V701 (O-096-91, O-9): de vellen van losse stroken voor een scharnier, met hun papiersoort. De stroken staan in de
 * stuklijst onder hun eigen vlak of (de kast) bij het linnen van de buitenkant; zij worden op hun maat gevonden, elk vel
 * één keer. Een strook zonder vel in de stuklijst geeft geen code.
 */
function velVanStrook(papier: ReceptContext["papier"]): (x: { id: string; vlak: string; breedte: number; lengte: number }) => { code: string; soort: ReceptContext["papier"][number]["papier"] } | undefined {
  const gelijk = (a: number, b: number) => Math.abs(a - b) < 0.06;
  const vrij = papier.flatMap((p) => p.keuzes.flatMap((k) => k.optie.delen.map((d) => ({ d, laag: k.laag, soort: p.papier }))));
  const gebruikt = new Set<unknown>();
  return (x) => {
    const past = vrij.filter((v) => !gebruikt.has(v.d) && v.d.label && ((gelijk(v.d.b, x.breedte) && gelijk(v.d.h, x.lengte)) || (gelijk(v.d.b, x.lengte) && gelijk(v.d.h, x.breedte))));
    // eerst het vlak van de strook zelf, dan een ander vlak van scharnieren of linnen
    const vel = past.find((v) => v.laag === x.vlak) ?? past.find((v) => v.soort.soort === "linnen" && /scharnier|strook|linnen/i.test(`${v.laag} ${v.d.naam}`));
    if (!vel) return undefined;
    gebruikt.add(vel.d);
    return { code: vel.d.label!, soort: vel.soort };
  };
}

/**
 * V983, V1000 (0.9.7, STOP 3, antwoord 10; H11.2, SC6 c): de flappen van een schot, steun, richel, aanslag, geleider, magneetsteun of
 * magneetvlak blijven bij het bekleden droog. Zegt geen zin bij het plaatsen dat zij lijm krijgen, dan staat het onder "Let op".
 */
function flappenNogDroog(delen: readonly string[], beelden: readonly Beeld[], eerder: readonly StapBeelden[]): boolean {
  if (beelden.some((b) => /Flappen/.test(b.zin.sleutel))) return false;
  return delen.slice(1).some((d) => eerder.some((y) => y.id.startsWith(`${d}.`) && y.id.includes(":") && y.beelden.some((b) => b.zin.sleutel.startsWith("beeld.schotFlappen"))));
}

/**
 * LY2 (H25.8): de kolom "Nodig" van een stap. V702 (0.9.7, stap C1; PH-095-2, O-096-78): het gereedschap volgt uit de tekens
 * van de beelden (`stapTekens`): wat de lezer in een beeld doet, staat er met zijn gereedschap, en niets anders. Wat in de doos
 * blijft (pen, lipje, band, splitpennen, magneten, vulling …), staat onder "Onderdelen".
 */
function nodigVan(c: ReceptContext, papier: ReceptContext["papier"], beelden: readonly Beeld[], voorKlaar = false, metMagneetstap = false, flappenDroog = false): Nodig {
  const tekens = stapTekens(beelden);
  const s = c.stap;
  const r0 = c.r;
  // LO1, V628, V635 (0.9.6; O-096-69 (1)): een stap die alleen de platen van haar eigen vlak bekleedt (`aantalVlak`: de
  // ladeplanken, de bovenplaat), noemt het karton van dat vlak met dat aantal: niet alle platen van het onderdeel in de
  // eerste stap en geen in de tweede
  const eigenVlak = s.soort === "bekleed" && s.aantalVlak !== undefined && s.vlak !== undefined ? new Set((c.vlakken.find((v) => v.id === s.vlak)?.blokken ?? []).map((b) => c.alle.find((x) => x.id === b.id)?.code)) : undefined;
  const codes = eigenVlak ? s.codes.filter((x) => eigenVlak.has(x)) : s.soort === "karton" ? s.codes : s.bouw;
  // H27.23, DI4, V314 (blinde lezer 0.9.2, G-1): een deel met een eigen dikte noemt haar ("3 mm dik")
  const karton = c.r.karton
    .filter((d) => codes.includes(d.code) && d.aantal > 0)
    .map((d) => ({ code: d.code, naam: { sleutel: d.naam ?? `deel.${c.r.template}.${d.code}`, sleutels: {} } as Tekst, aantal: eigenVlak ? s.aantalVlak! : (s.delen?.[d.code]?.length ?? d.aantal), maat: `${String(d.lengte).replace(".", ",")} × ${String(d.breedte).replace(".", ",")}`, ...(d.dikte !== undefined && d.dikte !== (c.o.instellingen.t ?? standaardInstellingen.t) ? { dikte: d.dikte } : {}), ...(d.vorm ? { vorm: d.vorm } : {}), ...(d.gaten?.length ? { gaten: d.gaten } : {}) })); // V703 (O-9): de ware vorm
  const uitPapier: Nodig["papier"] = [];
  // H27.23, TG2 (V308): het kraftpapier staat onder Hulpmiddelen (niet in de papierlijst): "Kraftpapier 194 × 124"
  const kraft = s.kraft && s.vlak ? papier.flatMap((x) => x.keuzes).find((k) => k.laag === (c.vlakken.find((v) => v.id === s.vlak)?.extra?.laag ?? s.vlak))?.optie.delen[0] : undefined;
  if (s.vlak && !s.kraft) {
    const m = c.materiaalVan(s.vlak, s.nummer);
    // H16.3: de kraagdoos houdt zijn laag-ids in de papierkeuzes
    // O-097-11, LY2 (0.9.7, V774): gelijke bakken in één stap (× n): de vellen van al die bakken, niet alleen van de eerste
    const extra = c.vlakken.find((v) => v.id === s.vlak)?.extra;
    const lagen: string[] = extra?.samen ?? [extra?.laag ?? s.vlak];
    const keuzes = lagen.flatMap((laag) => papier.flatMap((x) => x.keuzes).find((k) => k.laag === laag) ?? []);
    const naam = c.o.papiersoorten?.find((p) => p.id === m?.rol)?.naam ?? "";
    // V701 (PH-13): de stroken van het binnenscharnier staan in de stuklijst bij het linnen van de kast, maar zij horen bij hun
    // eigen stap: "kast bekleden" gebruikt alleen het grote vel
    const alle = keuzes.flatMap((k) => k.optie.delen);
    const eigen = alle.filter((d) => !/^scharnier/.test(d.naam));
    const delen = eigen.length ? eigen : alle;
    const linnen = m?.soort === "linnen" ? { linnen: true } : {};
    if (m && !delen.length) uitPapier.push({ naam, kleur: m.kleur, codes: [], ...linnen });
    if (m) for (const x of perMaat(delen)) uitPapier.push({ naam, kleur: m.kleur, codes: x.delen.map((d) => d.label ?? "").filter((y) => y), maat: x.maat, ...linnen });
  }
  if (s.scharnieren.length && s.soort !== "bekleed") {
    const l = c.o.papiersoorten?.find((p) => p.soort === "linnen");
    // SN2, W9: de stroken met hun platen en hun maat (een doorlopende strook één keer, BB12)
    const stroken = (r0.linnenScharnieren ?? []).filter((x) => s.scharnieren.includes(x.id) && (x.apart || !x.strook) && !x.vast);
    if (l && stroken.length) {
      const naamVan = (x: (typeof stroken)[number]) => x.platen.map((id) => plaatCode(c.r, c.alle, id)).join("–");
      // V701 (O-096-91): de zin noemt de strook met haar platen ("strook C L–NC L"), het snijvel met haar code (P50): hier
      // staan zij samen, een regel per maat (V636 (7), nu bij elke doos). Het papier is dat van het vel in de stuklijst
      const vel = velVanStrook(papier);
      const metVel = stroken.map((x) => ({ x, vel: vel(x), maat: `${g(x.breedte)} × ${g(x.lengte)}` }));
      // G-18 (0.9.7, stap G; V931): een doorlopende strook heet zoals in de zin ("K1–K2–K3", BB12), en twee stroken op dezelfde naad
      // heten "binnen" en "buiten", ook zoals in de zin
      const keten = (x: (typeof stroken)[number]) => {
        const vel = x.stroken[0].vel;
        const groep = herzien(c.r) && vel ? (r0.linnenScharnieren ?? []).filter((y) => y.stroken[0].vel === vel && s.scharnieren.includes(y.id)) : [];
        return groep.length > 1 ? [groep[0]!.platen[0], ...groep.map((y) => y.platen[1])].map((id) => plaatCode(c.r, c.alle, id)).join("–") : naamVan(x);
      };
      const zijde = (x: (typeof stroken)[number]) => (herzien(c.r) && stroken.some((y) => y.zijde !== x.zijde && naamVan(y) === naamVan(x)) ? x.zijde : undefined);
      const codes = new Set(metVel.map((y) => y.vel?.code));
      // W10 (STOP 2): het linnen van deze stap één keer: de stroken vervangen het vel van het scharniervlak
      for (let i = uitPapier.length - 1; i >= 0; i--) if (uitPapier[i]!.linnen || uitPapier[i]!.codes.some((y) => codes.has(y))) uitPapier.splice(i, 1);
      for (const [maat, kant] of new Map(metVel.map((y) => [`${y.maat} ${zijde(y.x)}`, [y.maat, zijde(y.x)] as const])).values()) {
        const hier = metVel.filter((y) => y.maat === maat && zijde(y.x) === kant);
        const soort = hier.find((y) => y.vel)?.vel!.soort ?? l;
        uitPapier.push({ naam: soort.naam, kleur: soort.kleur, codes: hier.flatMap((y) => (y.vel ? [y.vel.code] : [])), strook: hier.map((y) => keten(y.x)), ...(kant ? { zijde: kant } : {}), ...(soort.soort === "linnen" ? { linnen: true } : {}), maat });
      }
    }
  }
  // H27.31, SI2, V607 (0.9.6): de stroken voor de voetjes, uit een rest van het papier van de buitenkant
  if (s.greep === "voetjeStrook") {
    const m = c.materiaalVan("bak.buiten", s.nummer);
    const v = r0.modulair!.voetjes!;
    if (m) uitPapier.push({ naam: c.o.papiersoorten?.find((p) => p.id === m.rol)?.naam ?? "", kleur: m.kleur, codes: [`${v.plaatsen.length} ×`], maat: `${g(voetjeStrook(v).lengte)} × ${g(v.hoogte)}`, ...(m.soort === "linnen" ? { linnen: true } : {}) });
  }
  const hulp: Tekst[] = [];
  /** V702: wat in deze stap aan de doos komt en geen karton of papier is; `n` is het aantal in deze stap. */
  const onderdelen: Tekst[] = [];
  const keer = s.herhaling ?? 1;
  const nieuw = c.alle.filter((b) => s.nieuw.includes(b.id));
  const maatVan = (b: Blok3D) => [0, 1, 2].map((i) => b.max[i]! - b.min[i]!) as [number, number, number];

  // H29, IZ2, IZ10 (bouwplan 0.8.7): het vel vouwkarton van de inzet, met de maat van de uitslag
  const inzet = s.soort === "vouwkarton" ? inzetVan(c) : undefined;
  if (inzet) uitPapier.push({ naam: vouwkartonVan(c.o, inzet.materiaal).naam, kleur: kleurVan(c, inzet), codes: [inzet.code], maat: `${g(inzet.uitslag.lengte)} × ${g(inzet.uitslag.breedte)}`, vouwkarton: true });

  // --- Onderdelen
  // H13, S5a, V600, V618: de sluiting: pen, lipje (S4: het vrije deel en het lijmvlak; PH-7) en het band voor de lus. V702
  // (F7): bij elke doos met een sluiting, niet alleen over een naad (toren, ladetoren)
  if (s.soort === "sluiting" && !s.magneet && !s.vanger && r0.sluiting) {
    const sl = r0.sluiting;
    const n = String(sl.posities.length);
    const band = lusBandMaat(r0);
    onderdelen.push(
      zin("hulp.sluitPen", { n, maat: `${g(sl.pen.lengte)} × ${g(sl.pen.breedte)}` }),
      zin("hulp.sluitLipje", { n, maat: `${g(sl.lipje.lengte)} × ${g(sl.lipje.breedte)}`, vrij: g(sl.vrijeLengte), lijm: g(sl.lipje.lengte - sl.vrijeLengte) }),
      ...(band === undefined ? [] : [zin("hulp.sluitLus", { n, maat: `${g(band)} × ${g(sl.lus.breedte)}` })]),
    );
  }
  // ZN3, V603: de splitpennen, met hun aantal in deze stap (de helft op de doos, de helft op de bakken)
  if (c.samenvoegingen.find((x) => x.id === s.samenvoeging)?.verbinding === "splitpen") {
    const pen = basisVorm(r0).splitpen!(r0, s.samenvoeging);
    for (const q of pen.soorten ?? [{ ...pen, aantal: pen.inStap ?? pen.aantal / 2 }] /* 27.35, AK7: per maat */) onderdelen.push(pen.been ? zin("hulp.splitpenBeen", { n: String(q.aantal), d: g(q.doorsnee), l: g(q.lengte) }) : zin("hulp.splitpen", { n: String(q.aantal), maat: `${g(q.doorsnee)} × ${g(q.lengte)}` }));
  }
  // H27.31, SI2: de voetjes, gekocht (met hun maat) of gemaakt (V619)
  const voet = s.samenvoeging === "voetjesPlakken" ? r0.modulair?.voetjes : undefined;
  if (voet) onderdelen.push(voet.soort === "blokjes" ? zin("hulp.voetjesVJ", { n: String(voet.plaatsen.length) }) : zin("hulp.voetjes", { n: String(voet.plaatsen.length), maat: `Ø ${g(voet.zijde)} × ${g(voet.hoogte)}` }));
  if (s.soort === "greep") {
    // GP4 (bouwplan 0.8.6), V702 (PH-095-2): de knop met zijn doorsnee en hoogte, zoals in de stuklijst
    const knop = s.greep === GROEP_KNOP ? (r0.hulpmiddelen ?? []).find((h) => h.code === "knop") : undefined;
    if (knop) onderdelen.push(zin("hulp.knop", { n: String(keer), maat: `Ø ${g(knop.lengte)} × ${g(knop.breedte)}` }));
    // LI1, V702 (PH-095-2): het band van het lipje, of het lint van een lusje
    if (s.greep === "lipje") {
      const lint = nieuw.some((b) => b.id.startsWith("lusjeLint."));
      const trekker = nieuw.some((b) => b.id.startsWith("trekker."));
      const band = (r0.band ?? []).find((b) => b.code === (trekker ? "trekker" : lint ? "lusjeLint" : "lipje"));
      if (band) onderdelen.push(zin(trekker ? "hulp.trekker" : lint ? "hulp.lusjeLint" : "hulp.lipje", { n: String(keer), maat: `${g(band.lengte)} × ${g(band.breedte)}` }));
    }
    const plat = nieuw[0];
    // VN4 (bouwplan 0.8.7): de folie van het venster met haar maat (PH-095-2)
    if (s.greep === "folie" && plat) {
      const [l, b] = maatVan(plat).sort((x, y) => y - x);
      // (de volgorde van de maten zoals in de stuklijst)
      const h = (r0.hulpmiddelen ?? []).find((x) => x.code === "folie" && Math.abs(x.lengte - b!) < 0.06 && Math.abs(x.breedte - l!) < 0.06);
      if (h) onderdelen.push(zin("hulp.folie", { maat: `${g(h.lengte)} × ${g(h.breedte)}` }));
      else onderdelen.push(zin("hulp.folie", { maat: `${g(l!)} × ${g(b!)}` }));
    }
    // H27.31, SI1, V608 (0.9.6): de vulling met haar maat
    if (s.greep === "vulling" && plat) {
      const [l, h, b] = maatVan(plat);
      onderdelen.push(zin("hulp.vulling", { maat: `${g(l)} × ${g(b)} × ${g(h)}` }));
    }
    // H27.27, SPI2, SPI3 (0.9.4): de stap van de acrylspiegel noemt haar maat (l × b × d, zoals de stuklijst)
    if (s.greep === "acrylspiegel" && plat) {
      const m = maatVan(plat);
      const d = m.indexOf(Math.min(...m));
      const [l, b] = m.filter((_, i) => i !== d);
      onderdelen.push(zin("hulp.acrylspiegel", { maat: `${g(l!)} × ${g(b!)} × ${g(m[d]!)}` }));
    }
  }
  if (s.soort === "lusje") {
    // LT5, BV3, V623 (0.9.6), O-096-51 (V681): elke stap met het lusje van een lade noemt het band, met de maat uit de stuklijst
    // (LT5: 2 × 25 + 2 × 15 = 80 lang, 6 breed; het korte lusje van de ladetoren heeft zijn eigen lengte)
    const lade = (r0.lades ?? []).find((l) => s.nieuw.includes(`lusje-${l.id}`));
    const band = (r0.band ?? []).find((x) => x.code === "lusje");
    if (lade) onderdelen.push(zin("hulp.lusje", { maat: `${g(lade.lusje?.lengte ?? band?.lengte ?? 2 * LUSJE.vrij + 2 * LUSJE.lijm)} × ${g(band?.breedte ?? LUSJE.breedte)}` }));
    // MR20, V702 (PH-095-2): de lussen van een losse bak
    const lus = lade ? undefined : (r0.band ?? []).find((x) => x.code === "lus");
    if (lus) onderdelen.push(zin("hulp.sluitLus", { n: String(nieuw.filter((b) => b.id.startsWith("lus.")).length * keer), maat: `${g(lus.lengte)} × ${g(lus.breedte)}` }));
  }
  // H28, MG4, MG10: de magneten (en staalplaatjes, MG3) uit de stuklijst
  if (s.magneet || s.vanger) {
    // MG25 (bouwplan 0.8.7): de stap van een ladevanger is één paar: 2 magneten (of 1 magneet en 1 staalplaatje)
    const v = s.vanger ? r0.vangers?.[s.vanger.index] : undefined;
    const lijst: Hulpmiddel[] = v
      ? v.staal
        ? [{ code: "magneet", lengte: v.l, breedte: v.b, aantal: 1, dikte: v.d, vorm: v.vorm }, { code: "staal", lengte: v.staal.l, breedte: v.staal.b, aantal: 1, dikte: v.staal.d, vorm: v.vorm }]
        : [{ code: "magneet", lengte: v.l, breedte: v.b, aantal: 2, dikte: v.d, vorm: v.vorm }]
      : (r0.hulpmiddelen ?? []);
    for (const h of lijst) {
      // MF3 (0.9.0): de stroken magneetfolie, met lengte × breedte
      if (h.code === "magneetfolie" && !v) {
        onderdelen.push(zin("hulp.magneetfolie", { n: String(h.aantal), maat: `${g(h.lengte)} × ${g(h.breedte)}` }, { naam: `hulpmiddel.magneetfolie${h.zelfklevend ? "Zelfklevend" : ""}.${h.aantal === 1 ? "een" : "meer"}` }));
        continue;
      }
      if (h.code !== "magneet" && h.code !== "staal") continue;
      const maat = h.vorm === "schijf" ? `Ø ${g(h.lengte)} × ${g(h.dikte ?? 0)}` : `${g(h.lengte)} × ${g(h.breedte)} × ${g(h.dikte ?? 0)}`;
      onderdelen.push(zin(`hulp.${h.code}`, { n: String(h.aantal), maat }, { naam: `hulpmiddel.${h.code}.${h.aantal === 1 ? "een" : "meer"}`, ...(h.code === "magneet" ? { vorm: `magneet.vorm.${h.vorm ?? "blok"}` } : {}) }));
    }
  }
  if (kraft) onderdelen.push(zin("hulp.kraft", { maat: `${g(kraft.b)} × ${g(kraft.h)}` }));
  // KT1, V702 (PH-095-2): het lint van een klepstop, in de stap waarin zijn eerste eind vastgaat (V350)
  const klepstop = klepstopNotities(c, s.vlak);
  for (const z of klepstop) if (z.sleutel === "klepstop.lintKlep" || z.sleutel === "klepstop.lintZijkantEerst") onderdelen.push(zin("hulp.klepstop", { n: String(z.waarden!.n), maat: String(z.waarden!.maat) }));

  // --- Hulpmiddelen
  // V702: lijm bij het teken "lijm" of een droogtijd. Zo hoeft een stap zonder lijm (een lade of een losse bak in zijn vak,
  // LC8, HS8; het deksel op de toren, V593; de splitpennen, ZN3) niet meer apart genoemd te worden
  if (s.drogen || tekens.lijm) hulp.push(zin("hulp.lijm"));
  // S7, GP4, MG4, ZN3, SI2 (V619): aftekenen (het teken "merk") en meten met "meet na" vóór het snijden
  if (tekens.aftekenen || voet || s.greep === GROEP_KNOP || s.greep === "splitpengat") hulp.push(zin("hulp.meetlat"));
  /* 27.35, AK7: de gaten van de armstellen bij dit onderdeel */ const gatMaat = () => { const q = basisVorm(r0).splitpen!(r0, s.onderdeel); return q.gatTekst ?? g(q.gat); }; // GP4: het gat voor de knop; ZN3, V604: de gaten van de splitpennen, met hun wijdte (O-096-78)
  if (s.greep === GROEP_KNOP) hulp.push(zin("hulp.priem"));
  if (s.greep === "splitpengat") hulp.push(zin("hulp.priemWijd", { d: gatMaat() })); const vanVorm = basisVorm(r0).stapNodig?.(r0, s); hulp.push(...(vanVorm?.hulp ?? [])); // 27.35, BO6: de boor, de priem of schroefpons
  // MF3: de stroken magneetfolie worden op maat gesneden (de maat staat onder Onderdelen)
  const folieStroken = !!s.magneet && r0.magneet?.paar === "folie";
  // V963 (0.9.7, stap H; H-6; H3, H6): een strook met overmaat ("na drogen snijden" op het vel): het bijsnijden stond in geen stap
  const buitenvlak = herzien(c.r) && s.soort === "bekleed" && s.vlak ? c.vlakken.find((v) => v.id === s.vlak && v.groep !== "binnen") : undefined;
  const overmaat = !!buitenvlak && papier.flatMap((x) => x.keuzes).some((k) => k.laag === (buitenvlak.extra?.laag ?? buitenvlak.id) && k.optie.delen.some((d) => (d.uitslag?.naam === "strook" || d.uitslag?.naam === "wand3") && d.uitslag.naDrogenSnijden.length > 0));
  // V964 (H-10; BV3, LT4): de gleuf voor het lusje hoort bij "lade bouwen": daar staat dus ook het mes
  const gleuf = s.uitleg.sleutel === "huitleg.skelet.lade" || s.uitleg.sleutel === "huitleg.skelet.ladeGleufHoogte";
  // V965 (H-12; H18.4, M6): de halve inkepingen in de kruisschotten van de D6
  const kruis = herzien(c.r) && !c.r.modulair && s.bouw.includes("KS") ? c.r.karton.find((d) => d.code === "KS") : undefined;
  // V993 (H18.4, O-097-83): de knippen in de omslag van bodem en top van de D6
  const knipVellen = s.soort === "bekleed" && s.vlak ? papier.flatMap((x) => x.keuzes).filter((k) => k.laag === s.vlak).flatMap((k) => k.optie.delen).filter((d) => d.uitslag?.overgangen) : [];
  if (tekens.snijden || folieStroken || overmaat || gleuf || kruis) hulp.push(zin("hulp.mes"));
  // V966 (H-17): "schuur de randen haaks" en "schuur zo nodig …": het schuurpapier staat erbij
  if (herzien(c.r) && /^(huitleg\.skelet\.(plaat|klepPlaat|frontplaat)|samen\.dekselPassen\.uitleg.*)$/.test(s.uitleg.sleutel)) hulp.push(zin("hulp.schuurpapier"));
  // V702 (PH-095-2): "Knip de hoeken af", "Knip de inkepingen": de schaar (BK2, FP3)
  if (tekens.knippen || knipVellen.length) hulp.push(zin("hulp.schaar"));
  if (s.soort === "bekleed" || s.soort === "scharnieren" || s.scharnieren.length || inzet || (folieStroken && r0.magneet!.opPapier)) hulp.push(zin("hulp.vouwbeen"));
  if (tekens.haaks) hulp.push(zin("hulp.winkelhaak"));
  if (s.drogen && !s.drogen.sleutel.endsWith("Vulling")) hulp.push(zin("hulp.gewicht"));
  // LK1, GV3 (0.9.5): legplanken plaatsen in de modulaire doos: de mal met haar maat (uit de hulpmiddelen; O5 blijft, G22)
  for (const h of c.samenvoegingen.find((x) => x.id === s.samenvoeging)?.mallen ?? []) {
    // V618: in een romp van een doos met meer rompen drogen de ladeplanken tegelijk: een mal per plank
    const n = c.o.modulair?.losVan === undefined ? 1 : malAantal(r0.modulair?.ladeplanken ?? [], h);
    hulp.push(zin(n > 1 ? "hulp.malMaten" : "hulp.malMaat", { ...(n > 1 ? { n: String(n) } : {}), maat: `${g(h.lengte)} × ${g(h.breedte)}` }));
  }
  // X11, H17.5, H19.4, H13 (W9): wat de oude stappagina als regel had, staat nu onder "Let op"
  const r = c.r;
  const a = r.afgeleid;
  const notities: Tekst[] = [];

  if (overmaat) notities.push(zin("nodig.naDrogen"));
  if (kruis) notities.push(zin("nodig.kruisInkeping", { een: "KS1", twee: "KS2", b: g(c.t + 0.3), d: g(Math.min(kruis.lengte, kruis.breedte) / 2) }));
  const knipU = knipVellen[0]?.uitslag;
  if (knipU) notities.push(zin("nodig.knipOvergang", { m: g(knipVanHoek(knipU, knipU.overgangen![0]!)?.maat ?? 0), t: g(c.t) }));
  // V967 (0.9.7, stap H; H-14; H28, MG4, MG8): waar de magneten (of de folie, het staal) na het bekleden komen: de bak is dan aan twee kanten
  // gelijk, en K4 past ook omgekeerd
  // (V984: is er geen stap "magneten", melding `magneet-opening` (V811), dan is er geen pijl en zijn er geen magneten om naar te wijzen)
  const mg = metMagneetstap && r.magneet && !r.magneet.opPapier ? r.magneet : undefined;
  if (mg && herzien(r)) {
    const naamMg = (id: string) => naamOpTekening(c.alle, id);
    const paar = (r.linnenScharnieren ?? []).find((x) => x.platen.includes(mg.klep));
    const buur = paar?.platen.find((z) => z !== mg.klep);
    const rug = buur ? (r.linnenScharnieren ?? []).flatMap((x) => x.platen).find((z) => z === "K2") : undefined;
    const soort = mg.paar === "folie" ? ".folie" : "";
    // V977 (0.9.7, stap H, herstel na de nakijker; vervangt het merk van V967): een merk op de wand verdwijnt onder het papier. De pijl staat op de
    // onderkant van de bodem: daar blijft het midden kaal (de omslag is 15, H3), en zij is na het lijmen op K1 niet te zien. Een kruisvel of een los
    // vel voor de bodem (H2) dekt de pijl: dan komt hij opnieuw, op dat papier
    const bakBuiten = s.vlak && c.vlakken.find((v) => v.id === s.vlak)?.id === "bak.buiten" ? papier.flatMap((x) => x.keuzes).filter((k) => k.laag === "bak.buiten").flatMap((k) => k.optie.delen) : [];
    if (rug && bakBuiten.some((d) => d.uitslag?.naam === "kruis" || d.uitslag?.naam === "bodem")) {
      notities.push(zin(`magneet.merkOpnieuw`, { wand: naamMg(mg.wand) }));
      if (!hulp.some((h) => h.sleutel === "hulp.meetlat")) hulp.push(zin("hulp.potlood"));
    }
    if (rug && s.magneet) notities.push(zin(`magneet.merkWand${soort}`, { wand: naamMg(mg.wand) }));
    if (buur && s.vlak && c.vlakken.find((v) => v.id === s.vlak)?.type === "kast-buiten") notities.push(zin(`magneet.klepLigt${soort}`, { klep: naamMg(mg.klep), buur: naamMg(buur) }));
    if (rug && s.id === "samen.bakOpKast") notities.push(zin(`magneet.wandVoor${soort}`, { wand: naamMg(mg.wand), rug }));
  }
  if (flappenDroog) notities.push(zin("nodig.flappenDroog", { f: g(SCHOT_FLAP) })); // (V983, V1000)
  // V999 (0.9.7, STOP 3, antwoord 9; H11.2): een schot naast een lade heeft aan die kant geen flap: "Let op" zegt het bij het bekleden en bij
  // het plaatsen (dan ziet de lezer welke kant bij de lade hoort)
  const schotVlakken = c.vlakken.filter((v) => v.extra?.schotten?.some((x) => x.exemplaren?.some((e) => e.open || (e.zonder && c.alle.find((z) => z.id === v.blokken[e.zijde]?.id)?.groep === "schot"))));
  if (schotVlakken.some((v) => (s.vlak === v.id && s.soort === "bekleed") || (s.id.startsWith("samen.schottenPlaatsen") && v.blokken.some((z) => s.nieuw.includes(z.id))))) notities.push(zin("nodig.flapBijLade"));
  // V968 (0.9.7, stap H; H-15; BV3, O-096-50): het binnenvel van een lade met één hogere kant (V679): die hoort bij het lusje
  const lusjeKant = herzien(r) && s.vlak ? c.vlakken.find((v) => v.id === s.vlak) : undefined;
  if (lusjeKant && papier.flatMap((x) => x.keuzes).some((k) => k.laag === (lusjeKant.extra?.laag ?? lusjeKant.id) && k.optie.delen.some((d) => d.uitslag?.lusjeArm))) {
    const wand = (lusjeKant.extra?.lades ?? []).find((l) => l.lusje)?.lusje?.voorwand;
    if (wand) notities.push(zin("nodig.hogeKant", { wand: c.alle.find((b) => b.id === wand)?.code ?? wand }));
  }
  if (s.id === "samen.bakkenVerlijmen" && r.lagen) for (const l of r.lagen) notities.push(zin("handleiding.laag", { i: String(l.i), helft: l.helft, z: g(l.y0) }));
  if (r.template === "d3" && s.id === "bak.skelet" && a.a !== undefined && a.b !== undefined) notities.push(a.hoek !== undefined ? zin("handleiding.deellijnHoek", { a: g(a.a), b: g(a.b), hoek: g(Math.round(a.hoek * 10) / 10) }) : zin("handleiding.deellijnVoor", { a: g(a.a), b: g(a.b) }));
  if (s.id === "deur.skelet" && a.S !== undefined) notities.push(zin("handleiding.deellijnBoven", { s: g(a.S), l: g(a.PL ?? 0), r: g(a.PR ?? 0) }));
  // H17.2; V844 (0.9.7, stap C3): ook bij de modulaire toren (een omgezette Bakkentoren verliest de notitie niet).
  // V893 (O-097-46): niet bij een toren met een los deksel (D5): zij heeft geen bodem- en daldriehoek
  if (s.id === "helftA.skelet" && (r.template === "bakkentoren" || isTorenBasis(c.o.modulair)) && !(herzien(r) && a.hd !== undefined)) notities.push(zin("handleiding.diagonaal"));
  if (s.soort === "sluiting" && r.sluiting) {
    const sl = r.sluiting;
    const naam = (id: string) => naamOpTekening(c.alle, id);
    const plaatsen = sl.posities.map((p) => g(Math.round(p * 2) / 2)).join("; "); // V869 (0.9.7, stap E): een puntkomma, want "61,5, 139,5" leest niet
    // LO1, V600, V618: beide rompen dragen dezelfde code op de tekening ("C"): de regel noemt de romp erbij
    if (basisVorm(r).sluitingOverNaad) notities.push(zin("sluiting.regelNaad", { n: String(sl.posities.length), pen: c.alle.find((b) => b.id === sl.penAan)!.code, lus: c.alle.find((b) => b.id === sl.lusOp)!.code, vrij: g(sl.vrijeLengte) }));
    // V716 (0.9.7, stap C1; O-096-96 p): de vrije lengte in mm
    else notities.push(zin("sluiting.regel", { n: String(sl.posities.length), pen: naam(sl.penAan), lus: naam(sl.lusOp), vrij: g(sl.vrijeLengte) }));
    // V618: van welke kant de plaats telt, en waar de sneden komen (V600: het midden van de lus 12 uit de rand)
    const rand = lusBandVan(r0) !== undefined ? snedenTotRand(r) : undefined;
    if (rand) notities.push(zin("sluiting.plaatsNaad", { posities: plaatsen }), zin("sluiting.sneden", { a: g(rand.sneden[0]), b: g(rand.sneden[1]), lus: c.alle.find((b) => b.id === sl.lusOp)!.code }));
    // V702 (O-6): van welke rand de plaats telt (S3)
    else {
      const p = sluitingPlaats(r);
      if (p) notities.push(zin(p.sleutel, { posities: p.sleutel === "sluiting.plaatsEind" ? g(Math.round(p.eind! * 2) / 2) : plaatsen }));
    }
  }
  notities.push(...klepstop);
  // H18.3, M5, O-097-10 (0.9.7, stap C2; V763): het lint van de Vleugelkubus, in de laatste stap vóór "Klaar" (de schalen zijn
  // dan bekleed, of blijven kaal): onder de middenbak gelijmd, met de maat uit de stuklijst
  const lintD4 = voorKlaar ? (r0.band ?? []).find((b) => b.code === "lint") : undefined;
  if (lintD4) {
    onderdelen.push(zin("hulp.lintSluiting", { n: String(lintD4.aantal), maat: `${g(lintD4.lengte)} × ${g(lintD4.breedte)}` }));
    notities.push(zin("sluiting.lintD4"));
  }
  // ZN3, V702 (O-096-78): de gaten prikken: in welke delen, hoeveel en hoe wijd (uit de zinnen van deze stap)
  notities.push(...(vanVorm?.notities ?? [])); if (s.greep === "splitpengat") for (const b of beelden) {
    const w = b.zin.waarden ?? {};
    if (b.zin.sleutel === "beeld.gatPrik") notities.push(zin("nodig.gaten", { n: String(w.n), delen: String(w.wand), d: gatMaat() }));
    if (b.zin.sleutel === "beeld.gatPrikArm") notities.push(zin("nodig.gaten", { n: "2", delen: String(w.code), d: gatMaat() }));
  }
  // V349: het losse eind van het lint van de basis scharnier op het deksel, als de bak in de kast staat
  const bk = r.modulair?.klepstop;
  if (s.id === "samen.bakOpKast" && bk?.punten?.length) notities.push(zin("klepstop.lintDeksel", { l: g(LINT.lijm), a: g(bk.a) }));
  const segment = s.segment && s.soort === "samenvoegen" ? r.segmenten[s.segment] : undefined;
  const vak = segment ? { maten: segment.maten as unknown, netto: { lengte: segment.netto.lengte, breedte: segment.netto.breedte }, n: 0 } : undefined;
  return { karton, papier: uitPapier, ...(onderdelen.length ? { onderdelen } : {}), hulp, ...(s.drogen ? { drogen: s.drogen as Tekst } : {}), ...(notities.length ? { notities } : {}), ...(vak ? { vakdiagram: vak } : {}), ...(s.soort === "karton" && eenKeerOpTafel(c) ? { kort: true as const } : {}) };
}

export { RECEPT };

/**
 * HS25 (bouwplan 0.8.8, blinde lezer J-5): de code van een plaat uit meer blokken (OP7) staat op het blok dat in de
 * camera van het beeld het meest te zien is (karton, zonder papier en geesten; BC38), niet op het grootste blok: dat kan
 * achter de rest liggen (de plaat in "gat snijden", de inzet, een steun met een uitsparing).
 */
/**
 * V440 (PH-094-2; W10, V434, HS25 K-7, BR1a): "Leg vel … op PV1": is de plaat uit de zin een laag van een plateau en is
 * zij in het beeld helemaal een geest (BE5, KH5), dan draagt het vel haar code: het rollabel "plaat PV1", of de code alleen
 * als dat niet past (HS25). Ook het vel op de onderkant van een door (PG1). Alleen de lagen van een plateau (groep
 * "plateau", 0.9.4); is de plaat te zien, dan verandert niets (G22).
 */
function plaatUitZinOpVel(b: Beeld): void {
  if (b.zin.sleutel !== "beeld.velOpPlaat" && b.zin.sleutel !== "beeld.velOnderPlaat") return;
  const plaat = b.zin.waarden?.plaat;
  if (typeof plaat !== "string") return;
  const lagen = b.delen.filter((d) => d.blok.groep === "plateau" && d.blok.code === plaat);
  if (!lagen.length || lagen.some((d) => !d.geest)) return;
  b.papier = b.papier.map((p) => {
    if (!p.actie || !p.kaal || p.geest || p.rol !== "plaat") return p;
    // de code die de tekening bij "plaat" zet (de eerste kartonplaat van het doel) moet de plaat uit de zin zijn
    const code = b.delen.find((d) => d.blok.materiaal === "karton" && p.doel?.includes(d.blok.id) && d.blok.code)?.blok.code;
    if (code !== plaat) return p;
    const { kaal: _kaal, ...rest } = p;
    return rest;
  });
}

/**
 * G-13, G-21, BR1a, BT12, HS25 (0.9.7, stap G; V929): "tegen WK", "naar wand B1", "tegen de wand": de plaat waar het papier op komt, is
 * in deze camera een geest of ligt achter het papier, en had dan geen code; de lezer zocht een andere plaat met die code. Het
 * papier noemt haar ("op WK", zoals een paneel dat nog los is), of, als dat er niet op past, de geest houdt haar code
 * (`codeGeest`, V745). Is de plaat te zien, dan verandert er niets.
 */
function plaatVanVel(b: Beeld): void {
  const ids = b.plaatVanVel;
  if (!ids?.length || b.schaal === undefined) return;
  const zicht = zichtbaarKarton(b);
  const eigen = eigenKarton(b);
  const zien = (d: BeeldDeel) => !d.geest && teZien(zicht.get(d.blok.id) ?? 0, eigen.get(d.blok.id) ?? 0);
  const gehad = new Set<string>();
  const plek = (p: Vec3) => projecteer(matPunt(KIJK_MAT[b.camera], p));
  for (const id of ids) {
    const d = b.delen.find((x) => x.blok.id === id);
    const code = d?.code ?? d?.blok.code;
    if (!d || !code || zien(d)) continue;
    // (OP7: een plaat uit meer blokken is één plaat: haar code staat één keer)
    const stuk = d.blok.stuk;
    if (stuk && (gehad.has(stuk) || b.delen.some((x) => x.blok.stuk === stuk && zien(x)))) continue;
    if (stuk) gehad.add(stuk);
    // het grootste paneel van het actiedeel dat op deze plaat ligt
    const af = (p: Vec3) => Math.hypot(...[0, 1, 2].map((i) => Math.max(d.blok.min[i]! - p[i]!, 0, p[i]! - d.blok.max[i]!)));
    const opPapier = (q: readonly Vec3[]) => {
      const p = q.map(plek);
      const [xs, ys] = [p.map((x) => x.x * b.schaal!), p.map((x) => x.y * b.schaal!)];
      return { opp: Math.abs(xs.reduce((s, x, i) => s + x * ys[(i + 1) % ys.length]! - xs[(i + 1) % xs.length]! * ys[i]!, 0)) / 2, b: Math.max(...xs) - Math.min(...xs) };
    };
    const paneel = b.papier.filter((p) => p.actie && !p.geest && !p.vastOp && !p.code && af(midden(p.punten)) < 5).map((p) => ({ p, m: opPapier(p.punten) })).sort((x, y) => y.m.opp - x.m.opp)[0];
    // (2,8 hoog en een regel erboven voor de naam van het vel: BT12, H25.8; op het smalle stuk van een klep staat die naam al)
    if (paneel && b.zin.sleutel !== "beeld.vouwOpKlep" && paneel.m.opp / paneel.m.b > 7 && paneel.m.b > 2.8 * 0.6 * (code.length + 3) + 0.5) {
      const { kaal: _k, ...rest } = paneel.p;
      b.papier = b.papier.map((p) => (p === paneel.p ? { ...rest, op: code } : p));
    } else if (d.geest) b.codeGeest = [...new Set([...(b.codeGeest ?? []), id])];
  }
}

function codeOpZichtbaarStuk(b: Beeld): void {
  const stukken = new Map<string, BeeldDeel[]>();
  for (const d of b.delen) if (d.blok.stuk && d.blok.materiaal === "karton") stukken.set(d.blok.stuk, [...(stukken.get(d.blok.stuk) ?? []), d]);
  const metCode = [...stukken.values()].filter((ds) => ds.length > 1 && ds.some((d) => d.code));
  if (!metCode.length || b.schaal === undefined) return;
  const opp = zichtbaarKarton(b);
  const eigen = eigenKarton(b);
  const zien = (d: BeeldDeel) => !d.geest && teZien(opp.get(d.blok.id) ?? 0, eigen.get(d.blok.id) ?? 0);
  for (const ds of metCode) {
    const nu = ds.find((d) => d.code)!;
    // alleen als het blok met de code niet te zien is (zoals BC38); anders blijft de code waar zij was (G15)
    if (zien(nu)) continue;
    const code = nu.code!;
    // een geest draagt geen code (HS25): het blok van het stuk dat te zien is, met het meeste oppervlak
    const beste = ds.filter(zien).reduce<BeeldDeel | undefined>((a, d) => (!a || (opp.get(d.blok.id) ?? 0) > (opp.get(a.blok.id) ?? 0) ? d : a), undefined);
    if (!beste) continue;
    // V847: een nieuw deel in dit beeld, niet hetzelfde object wijzigen: twee beelden na elkaar kunnen dezelfde delen
    // hebben, en het volgende beeld (een andere camera) zette de code dan ook hier op een ander blok
    const weg = new Set(ds);
    b.delen = b.delen.map((d) => {
      if (!weg.has(d)) return d;
      const { code: _code, ...rest } = d;
      return d === beste ? { ...rest, code } : rest;
    });
  }
}

/**
 * TS3b, O-096-33, PH-092-8, PH-8 (V726): zin en beeld noemen een plaat gelijk. Is er één plaat met die code, dan noemt de
 * zin alleen de code (SK, niet SK1); zijn het er meer, dan toont het beeld het volgnummer dat de zin noemt (B1 en B2).
 */
function codeZoalsZin(b: Beeld, alle: readonly Blok3D[], enkel: ReadonlyMap<string, string>): void {
  const waarden = Object.entries(b.zin.waarden ?? {});
  const codes = /[A-Za-z]+\d[\w.]*/g;
  const kort = (w: string) => w.replace(codes, (x) => enkel.get(x) ?? x);
  if (waarden.some(([, w]) => kort(String(w)) !== String(w))) {
    b.zin = { ...b.zin, waarden: Object.fromEntries(waarden.map(([k, w]) => [k, typeof w === "string" ? kort(w) : w])) as Record<string, string> };
    if (b.noemt) b.noemt = b.noemt.map(kort);
  }
  const genoemd = new Set(Object.values(b.zin.waarden ?? {}).flatMap((w) => String(w).match(codes) ?? []));
  // (stap C2; V751) een reeks in de zin ("B1–B8") noemt ook de platen ertussen: alle platen van de reeks krijgen hun nummer
  for (const w of Object.values(b.zin.waarden ?? {})) for (const [, code, van, , tot] of String(w).matchAll(/([A-Za-z]+)(\d+)–([A-Za-z]*)(\d+)/g)) {
    for (let i = Number(van); i <= Number(tot); i++) genoemd.add(`${code}${i}`);
  }
  // V761 (0.9.7, stap C2; TS3b): "vel P1" is het vel, niet plaat P1 (O5): een plaat krijgt dan geen volgnummer
  for (const p of b.papier) if (p.actie || p.lijm) genoemd.delete(p.id.split(":")[0]!);
  for (const d of b.delen) {
    if (!d.code || d.blok.materiaal !== "karton") continue;
    const naam = naamOpTekening(alle, d.blok.id);
    if (naam !== d.code && genoemd.has(naam)) d.code = naam;
  }
}

/** O-097-10: het gelijmde eind van de trekker in de dikte van de klep (0,05 onder het vlak): het papier ligt eroverheen. */
export function inPlaat(b: Blok3D): Blok3D {
  const { vorm: _v, ...rest } = b;
  void _v;
  const v = vormVan(b);
  const y = v.max[1] - v.min[1] + 0.05;
  return transformeer({ ...rest, min: [v.min[0], v.min[1] + y, v.min[2]], max: [v.max[0], v.max[1] + y, v.max[2]] }, v.matrix);
}

/** TS3b: de naam met volgnummer van elke plaat die de enige is met haar code (SK1 → SK). */
function enkelePlaten(alle: readonly Blok3D[]): Map<string, string> {
  const per = new Map<string, Set<string>>();
  const karton = alle.filter((b) => b.materiaal === "karton" && b.code);
  for (const b of karton) per.set(b.code, (per.get(b.code) ?? new Set()).add(b.stuk ?? b.id));
  return new Map(karton.filter((b) => per.get(b.code)!.size === 1).map((b): [string, string] => [naamOpTekening(alle, b.id), b.code]).filter(([naam, code]) => naam !== code));
}

/** De groepen van de blokken van band: het lusje van een lade en de sluiting, de lus van een losse bak, het lipje. */
const BAND_GROEPEN: readonly string[] = ["band", GROEP_LUS, GROEP_LIPJE];

/** OP7 (stap I): van de blokken van één plaat (`stuk`) draagt alleen het grootste de code. */
function eenCodePerStuk(b: Beeld): void {
  const maat = (z: Blok3D) => (z.max[0] - z.min[0]) * (z.max[1] - z.min[1]) * (z.max[2] - z.min[2]);
  const grootste = new Map<string, Blok3D>();
  for (const d of b.delen) if (d.code && d.blok.stuk && (!grootste.has(d.blok.stuk) || maat(d.blok) > maat(grootste.get(d.blok.stuk)!))) grootste.set(d.blok.stuk, d.blok);
  for (const d of b.delen) if (d.code && d.blok.stuk && grootste.get(d.blok.stuk) !== d.blok) delete d.code;
}
