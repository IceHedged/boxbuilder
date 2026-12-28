// H25 (plan 0.8): de recepten zonder eigen hoofdstuk: karton snijden (LY8), sluiting en lusje (SU2, SU3: in 0.8.0
// W8 uitgebreid met sneden en lus; nu: plaatsen met lijm), scharnierstappen van een onderdeel (SN2) en "Klaar" (WS4).
// Geen DOM.
import { oudeSchotcode } from "../plaatnamen";
import { herzien } from "../herzien";
import { eigenBlokken, omdraaien, opTafel } from "../onderdelen";
import { omhulling, type Blok3D, type Vec3 } from "../ruimte";
import type { TemplateResultaat } from "../templates";
import { standBij, standVan, tafelHoeken, type Stand } from "../stand";
import { stapBlokken, context, werkstukBlokken } from "../handleiding";
import type { Beeld } from "./handeling";
import { afstandVan, baanVrij, contactVlakken, dot, eenheid, maal, middenVan, min, plus, verplaats, voorPunt, vrijeBaan } from "./geometrie";
import { Beelden, delenVan, g, isStrook, naamOpTekening, richtlijnen, zin, type ReceptContext } from "./recept";
import { scharnierBeelden } from "./scharnier";
import { BAND, sluitingPlaats, snedenTotRand } from "../sluiting3d";
import { LUSJE } from "../bouwstenen/lade";
import { SNEDE_SPELING } from "../bouwstenen/sluiting";
import { lidVan, opZijnKop } from "./samenvoegen";
import { lussenBeelden } from "./modulair";
import { vlakkenVan } from "../zicht";
import { GROEP_LUS } from "../modulair/modules";
import { doosDicht, inHelften, inLagen } from "../modulair/romp-los";
import { ladetorenStand } from "../modulair/ladetoren";
import { splitpenBlokken } from "../modulair/zwenk";

/** S4: het lijmvlak van het lipje op de plaat met de pen (≥ 25). */
const LIJMVLAK = 25;

/** S5a (besluit gebruiker, 3 dec 2026), BV3: een uiteinde van een band ligt 15 mm plat op de binnenkant van de plaat. */
export const UITEINDE = LUSJE.lijm;

/**
 * S5a, BV3, SU2b (plan 0.8.1, P6, O15): het uiteinde van een band aan de binnenkant van de plaat: van `van` op as
 * `as` 15 mm in de richting `teken`, plat op het vlak van de plaat dat van de band af ligt. Het uiteinde blijft
 * binnen de plaat.
 */
function uiteindeBinnen(id: string, band: Blok3D, plaat: Blok3D, as: 0 | 1 | 2, van: number, teken: 1 | -1, lengte: number = UITEINDE): Blok3D {
  const d = dunsteAs(plaat);
  const buiten = (band.min[d]! + band.max[d]!) / 2 >= (plaat.min[d]! + plaat.max[d]!) / 2 ? 1 : -1;
  const vlak = buiten > 0 ? plaat.min[d]! : plaat.max[d]!;
  const naar = Math.max(plaat.min[as]!, Math.min(plaat.max[as]!, van + teken * lengte));
  const min = [...band.min] as Blok3D["min"];
  const max = [...band.max] as Blok3D["max"];
  min[d] = Math.min(vlak, vlak - buiten * BAND);
  max[d] = Math.max(vlak, vlak - buiten * BAND);
  min[as] = Math.min(van, naar);
  max[as] = Math.max(van, naar);
  const { vorm: _vorm, sleep: _sleep, ...kaal } = band;
  void _vorm;
  void _sleep;
  return { ...kaal, id, min, max };
}

/** V777: het uiteinde van een band boven op de linnen stroken die op die kant van de plaat liggen. */
function opLinnen(eind: Blok3D, plaat: Blok3D, d: 0 | 1 | 2, rest: Blok3D[]): Blok3D {
  const kant = eind.min[d]! >= plaat.max[d]! - 1e-6 ? 1 : -1;
  const vlak = (z: Blok3D) => (kant > 0 ? z.max[d]! : -z.min[d]!);
  const stroken = rest.filter((z) => z.materiaal !== "karton" && z.volgt === plaat.id && vlak(z) > vlak(plaat) + 1e-6 && [0, 1, 2].every((i) => i === d || (z.min[i]! < eind.max[i]! - 0.01 && z.max[i]! > eind.min[i]! + 0.01)));
  const weg: Vec3 = [0, 0, 0];
  weg[d] = kant * Math.max(0, ...stroken.map((z) => vlak(z) - vlak(plaat)));
  return stroken.length ? verplaats([eind], weg)[0]! : eind;
}

/**
 * O-096-5, V599 (0.9.6, stap E): meer dan 60 kartondelen in een ladetoren (of haar losse romp): elk deel één keer op de tafel.
 * V609: ook in een zwenkdoos: 24 gelijke lagen van de armen (ZA) lieten geen code vrij (BC39).
 * V613 (stap F, matrix): de grens is 45 delen (was 60), en ook een gewone doos met een reeks van 4 of meer lades (LO3):
 * met 8 lades (tussen 45 en 60 delen) lagen er codes op elkaar. Een doos van vóór 0.9.6 heeft zo'n reeks niet (G22).
 * V908 (0.9.7, stap F, na STOP 2): ook boven 45 delen met genummerde schotten (SK1, SK2; V888): de toren van N49 heeft 96 delen
 * en de langere code paste niet meer op het schot van 4,5 × 2,5 mm op papier (3 × BC39).
 */
export function eenKeerOpTafel(c: Pick<ReceptContext, "r" | "o">): boolean {
  if (c.r.modulair?.zwenk) return true;
  return c.r.karton.reduce((n, d) => n + d.aantal, 0) > 45 && !!(c.r.modulair?.ladetoren || c.o.modulair?.losVan || (c.r.modulair?.ladeplanken?.length ?? 0) >= 4 || c.r.karton.some((d) => oudeSchotcode(d.code) !== d.code));
}

/** LY8: de kartondelen plat op de tafel, in de kartonkleur, met hun codes (zoals het snijoverzicht). */
export function kartonSnijden(c: ReceptContext): Beeld[] {
  const uit = new Beelden(c, "karton");
  const blokken: Blok3D[] = [];
  let x = 0;
  let z = 0;
  let rij = 0;
  const breed = 420;
  // LO3, V546, V599 (0.9.6, stap E; O-096-5, BC39): een ladetoren met veel lades heeft meer dan 45 delen (10 lades per romp:
  // 116). Met elk exemplaar op de tafel is geen code meer te lezen: dan ligt elk deel er één keer; het aantal staat in de
  // lijst ernaast en op het snijoverzicht. Tot en met 45 delen, en elke andere doos: elk exemplaar (HS25, G22)
  const eenKeer = eenKeerOpTafel(c);
  // HS25 (bouwplan 0.8.8, stap G; blinde lezer J-6): elk exemplaar van een deel ligt in het beeld, elk met zijn code
  for (const d of c.r.karton) {
    for (let i = 0; i < (eenKeer ? Math.min(1, d.aantal) : d.aantal); i++) {
      if (x > 0 && x + d.lengte > breed) {
        x = 0;
        z += rij + 15;
        rij = 0;
      }
      blokken.push({ id: i === 0 ? `snij:${d.code}` : `snij:${d.code}:${i + 1}`, code: d.code, groep: "los", materiaal: "karton", min: [x, 0, z], max: [x + d.lengte, c.t, z + d.breedte],
        // V961 (0.9.7, stap H; H-11; H19.1): een deel dat geen rechthoek is (een driehoek DD, de bodem van een veelhoek, KU met haar
        // uitsparing) ligt er met zijn eigen vorm, zoals op het snijoverzicht
        ...(d.vorm && herzien(c.r) ? { prisma: { as: 1 as const, punten: d.vorm.map(([u, v]): [number, number] => [x + u, z + v]) } } : {}) });
      x += d.lengte + 15;
      rij = Math.max(rij, d.breedte);
    }
  }
  uit.voeg({ soort: "snijden", zin: zin(eenKeer ? "beeld.snijdenEenKeer" : "beeld.snijden"), noemt: ["lid.delen"], delen: delenVan(blokken, () => "actie") /* N39: wat gesneden wordt */, symbolen: [{ soort: "snijden" }] });
  return uit.lijst;
}

/** SU2, SU3 (basis): de sluitingsdelen of de lusjes met lijm op hun plaats. */
export function opPlaats(c: ReceptContext): Beeld[] {
  const x = c.onderdelen.find((d) => d.id === c.stap.onderdeel);
  const uit = new Beelden(c, c.stap.onderdeel ?? c.stap.id);
  const ctx = { ...context(c.r), onderdelen: c.onderdelen, samenvoegingen: c.samenvoegingen, blokken: c.alle };
  const blokken = stapBlokken(c.r, { ...c.stap, aanzicht: { omgedraaid: false, stand: c.stap.aanzicht.stand } }, ctx);
  const ids = new Set(c.stap.nieuw);
  const actie = blokken.filter((b) => ids.has(b.id));
  const rest = blokken.filter((b) => !ids.has(b.id));
  if (actie.length === 0) return [];
  const naam = x ? lidVan(c, x.id) : "lid.bak";
  const baan = vrijeBaan(actie, rest);
  if ("fout" in baan) throw new Error(`HM2: ${baan.fout} (${c.stap.id})`);
  const begin = verplaats(actie, maal(baan.weg, baan.afstand));
  const contact = contactVlakken(actie, rest);
  const sleutel = c.stap.soort === "lusje" ? "beeld.lusje" : "beeld.sluitingLijm";
  const codes = [...new Set(actie.map((b) => b.code))];
  const b = uit.voeg({ soort: "plaatsen", zin: zin(sleutel, { actie: codes.join(", ") }, { gastheer: naam }), noemt: [...codes, naam], delen: [...delenVan(rest, (z) => (contact.some((k) => k.gastheer.blok === z.id) ? "gastheer" : "rest")), ...delenVan(begin, () => "actie")], symbolen: [{ soort: "lijm" }] });
  b.lijm = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
  b.beweging = { actie: actie.map((z) => z.id), richting: maal(baan.weg, -1), afstand: baan.afstand, begin: middenVan(begin), eind: middenVan(actie) };
  const r0 = maal(baan.weg, -1);
  const vp = voorPunt(begin, r0);
  b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, r0), vast: "begin" });
  b.richtlijnen = richtlijnen(begin, actie, maal(baan.weg, -1));
  uit.voeg({ soort: "aandrukken", zin: zin("beeld.sluitingAan", { actie: codes.join(", ") }), noemt: codes, delen: [...delenVan(rest, () => "rest"), ...delenVan(actie, () => "actie")], symbolen: [{ soort: "aandrukken" }] });
  return uit.lijst;
}

/** SN2: de scharnierstappen van één onderdeel (kast plat, binnenscharnieren). */
export function scharnierStap(c: ReceptContext): Beeld[] {
  const x = c.onderdelen.find((d) => d.id === c.stap.onderdeel);
  const uit = new Beelden(c, c.stap.onderdeel ?? c.stap.id);
  const ids = new Set([...c.stap.zichtbaar, ...c.stap.nieuw]);
  let blokken = x ? eigenBlokken(c.r, x, c.alle).filter((b) => ids.has(b.id)) : standVan(c.r, 0, c.alle).filter((b) => ids.has(b.id));
  // V827 (0.9.7, stap C3; O-097-7; BC2b, N34): de stroken van een platte kast liggen aan de buitenkant, onder het papier. Zij
  // kwamen van onder tegen de platen en de platen dekten ze af. De platen liggen nu met de buitenkant boven
  if (herzien(c.r) && x?.soort === "kast") {
    const stroken = new Set((c.r.linnenScharnieren ?? []).filter((s) => c.stap.scharnieren.includes(s.id)).flatMap((s) => s.stroken.map((b) => b.id)));
    const [hs, hp] = [blokken.filter((b) => stroken.has(b.id)), blokken.filter((b) => b.materiaal === "karton" && !isStrook(b))];
    if (hs.length && hp.length && omhulling(hs).max[1] <= omhulling(hp).min[1] + 0.05) blokken = omdraaien(blokken);
  }
  return scharnierBeelden(c, blokken, c.stap.scharnieren, uit);
}

/**
 * H27.31, TO1, TO3 (0.9.6, stap E; V589): de open stand van de basis toren in het beeld "Klaar" en op het voorblad. Het
 * deksel is van de toren af: het staat naast de open toren op de tafel (niet erboven, waar een open klep van de
 * bovenste bak komt). Een lade die uitgeschoven de pen of de band van de sluiting zou raken, staat zo ver uit als vrij is.
 */
export function torenOpen(r: TemplateResultaat, lijst: Blok3D[], scharnieren?: Record<string, number>): Blok3D[] {
  const stand = { ...standBij(r, 1), ...(scharnieren ? { scharnieren } : {}) };
  const deksel = (r.lades ?? []).find((l) => l.id === "deksel");
  if (deksel) stand.lades = { ...stand.lades, deksel: 0 };
  const overlapt = (a: Blok3D, b: Blok3D) => [0, 1, 2].every((i) => Math.min(a.max[i]!, b.max[i]!) - Math.max(a.min[i]!, b.min[i]!) > 0.01);
  for (const l of (r.lades ?? []).filter((x) => x !== deksel)) {
    const uitschuif = stand.lades[l.id] ?? 0;
    for (let k = 10; k >= 0; k--) {
      stand.lades = { ...stand.lades, [l.id]: (uitschuif * k) / 10 };
      const nu = standVan(r, stand, lijst);
      const eigen = nu.filter((b) => l.blokken.includes(b.id) && b.materiaal === "karton");
      const band = nu.filter((b) => b.groep === "pen" || b.groep === "band");
      if (!band.some((p) => eigen.some((b) => overlapt(b, p)))) break;
    }
  }
  const blokken = standVan(r, stand, lijst);
  if (!deksel) return blokken;
  const van = new Set(deksel.blokken);
  const bij = (b: Blok3D) => van.has(b.id) || (b.volgt !== undefined && van.has(b.volgt));
  const rest = omhulling(blokken.filter((b) => !bij(b)));
  const d = omhulling(blokken.filter(bij));
  const weg: [number, number, number] = [rest.max[0] + 20 - d.min[0], rest.min[1] - d.min[1], rest.max[2] - d.max[2]];
  const naast = new Map(verplaats(blokken.filter(bij), weg).map((b) => [b.id, b]));
  return blokken.map((b) => naast.get(b.id) ?? b);
}

/**
 * H27.31, ZN4 (0.9.6, stap E; V601): de open stand van de zwenkniveaus in het beeld "Klaar" en op het voorblad: wat recht
 * omhoog uit zijn vak gaat (een inzet), blijft in de beelden liggen. De inzet in de doos gaat anders door de rand van de open
 * zwenkbakken, en een inzet in een zwenkbak zweeft erboven. Een doos zonder zwenkbakken: de stand van altijd (G22).
 */
export function openStand(r: TemplateResultaat): Stand {
  const stand = standBij(r, 1);
  if (!r.modulair?.zwenk) return stand;
  return { ...stand, lades: { ...stand.lades, ...Object.fromEntries((r.lades ?? []).filter((l) => l.richting[1] > 0).map((l) => [l.id, 0])) } };
}

/** WS4: "Klaar": de doos dicht en open, met al het papier en linnen in kleur. */
export function klaar(c: ReceptContext): Beeld[] {
  const uit = new Beelden(c, "klaar");
  // ZN3, V603, V619 (0.9.6): de koppen van de splitpennen horen bij het resultaat (een doos zonder zwenkbakken heeft ze niet)
  const w = [...werkstukBlokken(c.r), ...splitpenBlokken(c.r)];
  const ook = c.alle.filter((b) => isStrook(b) && c.voor.blokken.has(b.id));
  // WS4a (plan 0.8.1, P8): een bak zonder deksel, scharnier of lade kan niet dicht: "Klaar: de bak."
  const kanOpen = (c.r.scharnieren?.length ?? 0) > 0 || (c.r.lades?.length ?? 0) > 0 || w.some((b) => b.groep === "deksel");
  uit.voeg({ soort: "controleren", zin: zin(kanOpen ? "beeld.klaarDicht" : "beeld.klaarBak"), delen: delenVan(doosDicht(c.o, c.r, standVan(c.r, 0, [...w, ...ook])), () => "rest") });
  if (kanOpen) {
    // MR29, V119 (stap M, MT12): lades en deurtjes zijn onafhankelijk; een deurtje dat een uitgeschoven lade zou raken, blijft dicht
    const hoeken = tafelHoeken(c.r, c.alle);
    const open = () => standVan(c.r, { ...openStand(c.r), scharnieren: hoeken }, [...w, ...ook]);
    const ladeIds = new Set((c.r.lades ?? []).flatMap((l) => l.blokken));
    const overlapt = (a: Blok3D, b: Blok3D) => [0, 1, 2].every((i) => Math.min(a.max[i]!, b.max[i]!) - Math.max(a.min[i]!, b.min[i]!) > 0.01);
    const nu = open();
    for (const s of (c.r.scharnieren ?? []).filter((x) => x.id.startsWith("deurtje."))) {
      const deur = nu.filter((b) => s.blokken.includes(b.id) && b.materiaal === "karton");
      if (nu.some((b) => ladeIds.has(b.id) && b.materiaal === "karton" && deur.some((d) => overlapt(d, b)))) hoeken[s.id] = 0;
    }
    // H27.31, TO1, TO3 (0.9.6, stap E; V589): de basis toren (niet de Bakkentoren van vóór 0.9.6, G22)
    if (inHelften(c.o)) {
      uit.voeg({ soort: "controleren", zin: zin("beeld.klaarOpen"), delen: delenVan(torenOpen(c.r, [...w, ...ook], hoeken), () => "rest") });
      return uit.lijst;
    }
    uit.voeg({ soort: "controleren", zin: zin("beeld.klaarOpen"), delen: delenVan(open(), () => "rest") });
  }
  void omhulling;
  return uit.lijst;
}

/** V923 (S3, HS23): zo ver steekt een hartlijn voorbij de buitenste snede (mm in de wereld). */
const HARTLIJN_UIT = 3;

/** V922 (BT6): zo ver naast het midden van de band staat zijn pijl (mm in de wereld). */
const PIJL_NAAST_BAND = 18;

/** V923 (S3, HS23): per groep sneden (een lus, een lusje) één hartlijn door hun middens, haaks op de sneden. */
function hartlijnen(groep: string[], sneden: { van: Vec3; naar: Vec3 }[]): { van: Vec3; naar: Vec3 }[] {
  return [...new Set(groep)].flatMap((id) => {
    const m = sneden.filter((_, i) => groep[i] === id).map((x) => maal(plus(x.van, x.naar), 0.5));
    if (m.length < 2) return [];
    const u = eenheid(min(m[1]!, m[0]!));
    return [{ van: plus(m[0]!, maal(u, -HARTLIJN_UIT)), naar: plus(m[1]!, maal(u, HARTLIJN_UIT)) }];
  });
}

/** De as van de kleinste maat van een blok. */
function dunsteAs(b: Blok3D): 0 | 1 | 2 {
  const m = [0, 1, 2].map((i) => b.max[i]! - b.min[i]!);
  return m.indexOf(Math.min(...m)) as 0 | 1 | 2;
}

/**
 * B8, FP1 (0.9.5): het front van de lade achter de frontplaat: de plaat die tegen de binnenkant van de frontplaat ligt,
 * op de plaats van het lusje (de wand van de doos rond de opening raakt de frontplaat ook, maar niet daar).
 */
function frontAchter(plaat: Blok3D, lusje: Blok3D, rest: Blok3D[]): Blok3D | undefined {
  const d = dunsteAs(plaat);
  const buiten = (lusje.min[d]! + lusje.max[d]!) / 2 >= (plaat.min[d]! + plaat.max[d]!) / 2 ? 1 : -1;
  const vlak = buiten > 0 ? plaat.min[d]! : plaat.max[d]!;
  const m = middenVan([lusje]);
  const assen = ([0, 1, 2] as const).filter((i) => i !== d);
  return rest.find((b) => b !== plaat && dunsteAs(b) === d && Math.abs((buiten > 0 ? b.max[d]! : b.min[d]!) - vlak) < 0.6 && assen.every((i) => b.min[i]! < m[i]! && m[i]! < b.max[i]!));
}

/**
 * SU1: een snede als lijn op het zijvlak van de plaat: de voet van een poot (langs zijn langste vlakke as).
 * S5, BV3 (O-096-44, V663; 0.9.7, stap C1): de snede is de breedte van het band + 1: aan elk eind 0,5 voorbij het band.
 */
function snedeOp(poot: Blok3D, plaat: Blok3D): { van: [number, number, number]; naar: [number, number, number] } {
  const d = dunsteAs(plaat);
  const vlak = Math.abs(poot.min[d]! - plaat.max[d]!) <= Math.abs(poot.max[d]! - plaat.min[d]!) ? plaat.max[d]! : plaat.min[d]!;
  const assen = ([0, 1, 2] as const).filter((i) => i !== d);
  const langs = assen.reduce((a, i) => (poot.max[i]! - poot.min[i]! > poot.max[a]! - poot.min[a]! ? i : a), assen[0]!);
  const m = [0, 1, 2].map((i) => (poot.min[i]! + poot.max[i]!) / 2) as [number, number, number];
  m[d] = vlak;
  const van = [...m] as [number, number, number];
  const naar = [...m] as [number, number, number];
  van[langs] = poot.min[langs]! - SNEDE_SPELING / 2;
  naar[langs] = poot.max[langs]! + SNEDE_SPELING / 2;
  return { van, naar };
}

/**
 * SU2 (W8): de sluiting in vijf handelingen: a. sneden aftekenen en snijden (afstand van de sneden, lengte van een
 * snede) · b. de band door de sneden (hoogte van de lus) · c. de band binnen vastlijmen · d. het lipje met de pen op
 * de andere plaat (lengte van het lipje) · e. proef: de lus over de pen. De maten komen uit `r.sluiting` en de
 * blokken (SU1).
 */
export function sluitingStap(c: ReceptContext): Beeld[] {
  const s = c.r.sluiting;
  if (!s || c.stap.soort !== "sluiting") return opPlaats(c);
  const uit = new Beelden(c, c.stap.onderdeel ?? c.stap.id);
  const ctx = { ...context(c.r), onderdelen: c.onderdelen, samenvoegingen: c.samenvoegingen, blokken: c.alle };
  let blokken = stapBlokken(c.r, { ...c.stap, aanzicht: { omgedraaid: false, stand: c.stap.aanzicht.stand } }, ctx);
  const ids = new Set(c.stap.nieuw);
  /** Het hele werkstuk dat al bestaat, dicht (voor de proef, en voor een lus op een ander onderdeel). */
  const heelDicht = () => standVan(c.r, { open: 0, lades: {}, deksel: 0 }, c.alle).filter((b) => (c.voor.blokken.has(b.id) || ids.has(b.id)) && (b.materiaal === "karton" || ids.has(b.id) || b.volgt));
  // H28.12, PN3 (bouwplan 0.9, ronde 0.9.0; S10): op de Magneetdoos zit de lus op de voorwand van de bak en het lipje op
  // K4 van de kast, en de bak zit nog niet vast. De beelden a–c tonen de bak alleen (rechtop op de tafel); beeld d toont
  // de kast plat; de proef (e) toont de bak los in de kast, dicht.
  // H27.31, LO1, V600 (0.9.6, stap E): de sluiting over de naad van de ladetoren: de lus op de voorwand van de linker romp
  // en het lipje op die van de rechter. De rompen zitten al aan het middendeel (HM3): in de beelden a–d staan zij open,
  // met de lege rompen naar de lezer; de proef (e) toont de ladetoren dicht
  const naad = !!c.r.modulair?.ladetoren;
  const heelOpen = () => standVan(c.r, { ...ladetorenStand(c.r, "open"), deksel: 0 }, c.alle).filter((b) => (c.voor.blokken.has(b.id) || ids.has(b.id)) && (b.materiaal === "karton" || ids.has(b.id) || b.volgt));
  const lusDeel = s.bron === "lus" && !blokken.some((b) => b.id === s.lusOp) ? c.onderdelen.find((d) => d.blokken.includes(s.lusOp)) : undefined;
  let lusBlokken = blokken;
  if (lusDeel) {
    const eigen = new Set(lusDeel.blokken);
    lusBlokken = opTafel(heelDicht().filter((b) => eigen.has(b.id) || (ids.has(b.id) && b.code === "lus")));
    blokken = blokken.filter((b) => b.code !== "lus");
  } else if (naad) {
    blokken = opTafel(heelOpen());
    lusBlokken = blokken;
  } else if (!blokken.some((b) => b.id === s.lusOp)) {
    // SU2: de lus zit op een plaat van een ander onderdeel (bakkentoren: WB1 van helft B, al met helft A verbonden):
    // dan het hele werkstuk dat al bestaat, dicht
    blokken = heelDicht();
    lusBlokken = blokken;
  }
  /** De groep (schaal, camera) van de beelden met de lus: het onderdeel met de lus (PN3) of dat van de stap. */
  const lusGroep = lusDeel ? { groep: lusDeel.id, werkstuk: lusDeel.id } : {};
  // `rest`: wat er in de beelden met de lus (a–c) al staat; `restPen`: wat er in het beeld met het lipje (d) staat
  const rest = lusBlokken.filter((b) => !ids.has(b.id));
  const restPen = lusDeel ? blokken.filter((b) => !ids.has(b.id)) : rest;
  const lus = lusBlokken.filter((b) => ids.has(b.id) && b.code === "lus");
  const lip = blokken.filter((b) => ids.has(b.id) && (b.code === "lipje" || b.code === "pen"));
  /** De lus in het beeld met het lipje: alleen als de lus in datzelfde tafereel staat. */
  const lusBijPen = lusDeel ? [] : lus;
  const plaat = rest.find((b) => b.id === s.lusOp);
  const penPlaat = restPen.find((b) => b.id === s.penAan);
  if (!lus.length || !lip.length || !plaat || !penPlaat) return opPlaats(c);
  const poten = lus.filter((b) => /[ab]$/.test(b.id));
  const sneden = poten.map((p) => snedeOp(p, plaat));
  const n = s.posities.length;
  // LO1, V600, V618: de afstand van de eerste snede tot de rand bij de naad, en de naam van de romp bij de wand (beide
  // rompen dragen dezelfde code)
  // O-096-74 (5) (0.9.7, stap C2; V800): die afstand staat in elke doos in het beeld, niet alleen in de ladetoren
  const tot = snedenTotRand(c.r);
  // S3, F7, O-6 (V800): de plaats van de eerste lus van het eind van de rand, op 0,5 zoals in "Let op": in de zin en in het beeld
  const vanEind = sluitingPlaats(c.r)?.eind;
  const halve = (v: number) => Math.round(v * 2) / 2;
  // (loopt die maat in het beeld omhoog, zoals bij de Bakkentoren, dan telt zij van onder en boven, niet van opzij)
  const omhoog = !!sneden[0] && Math.abs(eenheidVan(sneden[0].van, sneden[0].naar)[1]) > 0.5;
  const linkerRomp = naad ? [{ blokken: [plaat.id], rol: "rompLinks" }] : [];
  const rechterRomp = naad ? [{ blokken: [penPlaat.id], rol: "rompRechts" }] : [];
  // V878 (0.9.7, stap E): in een toren hebben beide helften een plaat WL en WK: de zin noemt de helft
  const helftVan = (id: string) => c.onderdelen.find((x) => x.soort === "helft" && x.blokken.includes(id))?.id;
  const lusHelft = helftVan(s.lusOp);
  // a. sneden aftekenen en snijden
  const a = uit.voeg({ ...lusGroep, soort: "snijden", zin: zin(naad ? "beeld.snedenLinks" : vanEind !== undefined ? (omhoog ? (lusHelft ? "beeld.snedenPlaatsHelft" : "beeld.snedenPlaatsHoog") : "beeld.snedenPlaats") : lusHelft ? "beeld.snedenHelft" : "beeld.sneden", { n: 2 * n, l: g(s.lus.snedeLengte), a: g(s.lus.afstandSneden), plaat: plaat.code, ...(!naad && vanEind !== undefined ? { p: g(halve(vanEind)) } : {}), ...(naad && tot ? { r: g(tot.sneden[0]) } : {}) }, ...(lusHelft && (omhoog || vanEind === undefined) ? [{ helft: `${omhoog && vanEind !== undefined ? "onderdeel" : "lid"}.${lusHelft}` }] : [])), noemt: [plaat.code], delen: delenVan(rest, (z) => (z.id === s.lusOp ? "actie" : "rest")), symbolen: [{ soort: "snijden" }, { soort: "meetNa" }] }); // N39: de plaat waarin gesneden wordt; S7, SU2f: de plaats van de lus is een "meet na"-maat
  a.richtlijnen = sneden;
  // S3, BT7, V923 (0.9.7, stap G, blinde lezer G-8): een korte hartlijn dwars door het midden van de twee sneden van elke lus:
  // daar eindigt de maat van opzij; zij wijst ook het tweede paar aan, dat tussen de randen van een smalle plaat wegviel
  if (herzien(c.r)) a.middenlijnen = hartlijnen(poten.map((x) => x.id.slice(0, -1)), sneden);
  // SU2g, V877 (0.9.7, stap E): de zin telt alle sneden (2 per lus); een teken "× n" ernaast vroeg er n keer zo veel
  if (sneden.length >= 2) {
    const [s0, s1] = sneden as [(typeof sneden)[0], (typeof sneden)[0]];
    const m0 = middenVan([{ ...plaat, min: s0.van, max: s0.naar }]);
    const m1 = middenVan([{ ...plaat, min: s1.van, max: s1.naar }]);
    const langs = eenheidVan(s0.van, s0.naar);
    a.maten.push({ van: m0, naar: m1, waarde: Math.round(s.lus.afstandSneden * 10) / 10, naam: "a", hoofd: true, opzij: langs });
    a.maten.push({ van: s0.van, naar: s0.naar, waarde: Math.round(s.lus.snedeLengte * 10) / 10, naam: "l", opzij: eenheidVan(m0, m1) });
  }
  // S3, F7, O-6 (0.9.7, stap C2; V800): de plaats van de eerste lus langs de rand staat ook in het beeld (was: alleen in "Let op")
  if (vanEind !== undefined && sneden[0]) {
    const m = middenVan([{ ...plaat, min: sneden[0].van, max: sneden[0].naar }]);
    const langs = eenheidVan(sneden[0].van, sneden[0].naar);
    const as = ([0, 1, 2] as const).find((i) => Math.abs(langs[i]!) > 0.5)!;
    const eind: Vec3 = [...m];
    eind[as] = m[as] + (m[as] < (plaat.min[as] + plaat.max[as]) / 2 ? -vanEind : vanEind);
    a.maten.push({ van: eind, naar: m, waarde: Math.round(vanEind * 10) / 10, getoond: halve(vanEind), naam: "p", toon: true, opzij: eenheidVan(...([sneden[0], sneden[1] ?? sneden[0]].map((x) => middenVan([{ ...plaat, min: x.van, max: x.naar }])) as [Vec3, Vec3])) });
  }
  if (tot && sneden[0]) {
    // (de rand van de plaat bij de naad, op de hoogte van de eerste lus: de rand het dichtst bij de sneden)
    const bij = sneden.slice(0, 2).map((x) => middenVan([{ ...plaat, min: x.van, max: x.naar }]));
    const as = ([0, 1, 2] as const).find((i) => Math.abs(bij[0]![i]! - (bij[1] ?? bij[0]!)[i]!) > 1)!;
    const afstand = (p: Vec3, r: number) => Math.abs(p[as] - r);
    const [rand, m] = [plaat.min[as], plaat.max[as]].flatMap((r) => bij.map((p) => [r, p] as const)).sort((x, y) => afstand(x[1], x[0]) - afstand(y[1], y[0]))[0]!;
    const opRand: Vec3 = [...m];
    opRand[as] = rand;
    a.maten.push({ van: opRand, naar: m, waarde: tot.sneden[0], naam: "r", opzij: eenheidVan(sneden[0].van, sneden[0].naar) });
    if (naad) a.namen = linkerRomp;
  }
  // b. de band door de sneden
  // KH2, OM1, V922 (0.9.7, stap G, blinde lezer G-7): ligt de plaat met de sneden plat met de binnenkant boven (de kast van de
  // Chitsu en van O4), dan komt de band van onderen. De kast gaat daarom eerst om: de lus staat boven, haar uiteinden wijzen naar de
  // sneden. In het beeld kwam de band van boven, op zijn kop, en leek hij op het linnen te liggen
  const boog = lus.find((z) => !/[ab]$/.test(z.id));
  const om = herzien(c.r) && !!boog && dunsteAs(plaat) === 1 && middenAs(boog, 1) < middenAs(plaat, 1);
  const draai = (sleutel: string, z: Blok3D[]) => {
    const h = omhulling(z);
    const y = (h.min[1] + h.max[1]) / 2;
    const naam = lidVan(c, lusDeel?.id ?? c.stap.onderdeel ?? "");
    // (de linnen stroken liggen al vast: zij gaan mee, maar zijn hier niet het deel dat de lezer legt (BC15); hun bovenkant telt wel mee
    // als deel van de kast)
    const beeld = uit.voeg({ ...lusGroep, soort: "omdraaien", zin: zin(sleutel, {}, { actie: naam }), noemt: [naam], delen: delenVan(z, (x) => (isStrook(x) ? "rest" : "actie")), symbolen: [{ soort: "omdraaien" }], pijlen: [{ soort: "draai", van: [h.min[0], y, h.max[2] + 5], naar: [h.max[0], y, h.max[2] + 5], tekst: "180°" }] });
    beeld.doel = z.filter(isStrook).flatMap((x) => vlakkenVan(x).filter((f) => f.normaal[1] > 0.999).map((f) => ({ blok: x.id, index: f.index })));
  };
  if (om) draai("beeld.omdraaien", rest);
  // (zonder het lipje en de pen: die komen later, en staken na het draaien door de tafel)
  const inB = om ? opZijnKop([...rest, ...lus]) : [...rest, ...lus];
  const restB = inB.slice(0, rest.length);
  const lusB = inB.slice(rest.length);
  const plaatB = restB[rest.indexOf(plaat)]!;
  const potenB = poten.map((z) => lusB[lus.indexOf(z)]!);
  const snedenB = om ? potenB.map((x) => snedeOp(x, plaatB)) : sneden;
  const baan0 = vrijeBaan(lusB, restB);
  if ("fout" in baan0) throw new Error(`HM2: ${baan0.fout} (${c.stap.id})`);
  // SU2e (plan 0.8.1, P7, blinde lezer ronde 3): de band komt haaks op de plaat, van de kant waar de lus blijft staan
  // (van de poten naar de boog), op de afstand van HM5; niet van ver langs de rand van de plaat. Alleen als die baan
  // vrij is (HM2)
  const boog0 = lusB.filter((z) => !/[ab]$/.test(z.id));
  const haaks = boog0.length && potenB.length ? asRichting(dunsteAs(plaat), middenVan(boog0), middenVan(potenB)) : undefined;
  const baan = haaksOfVrij(lusB, restB, haaks, baan0);
  const begin = verplaats(lusB, maal(baan.weg, baan.afstand));
  const b = uit.voeg({ ...lusGroep, soort: "plaatsen", zin: zin("beeld.lusDoor", { h: g(s.lus.hoogte) }), noemt: ["lus"], delen: [...delenVan(restB, (z) => (z.id === s.lusOp ? "gastheer" : "rest")), ...delenVan(begin, () => "actie")] });
  if (om) b.omgedraaid = true;
  b.richtlijnen = snedenB;
  b.actieNaam = { sleutel: "rolkort.band" }; // BT13
  b.beweging = { actie: lusB.map((z) => z.id), richting: maal(baan.weg, -1), afstand: baan.afstand, begin: middenVan(begin), eind: middenVan(lusB) };
  if (herzien(c.r)) {
    // V922: een pijl per lus, naast de band, aan de kant van het midden van de plaat: op de band bedekte hij de band en de sneden.
    // De loep toont één lus met haar twee sneden, en vergroot ten hoogste 7 keer (V618: bij 20 keer was alleen de band te zien)
    const lussen = [...new Set(potenB.map((x) => x.id.slice(0, -1)))];
    for (const id of lussen) {
      const vb = voorPunt(begin.filter((z) => z.id.startsWith(id)), maal(baan.weg, -1));
      const langs = eenheidVan(snedenB[0]!.van, snedenB[0]!.naar);
      const naast = maal(langs, dot(langs, min(middenVan([plaatB]), vb)) >= 0 ? PIJL_NAAST_BAND : -PIJL_NAAST_BAND);
      const van = plus(vb, naast);
      b.pijlen.push({ soort: "recht", van, naar: plus(van, maal(baan.weg, -baan.afstand)), vast: "eind" });
    }
    b.loepDelen = begin.filter((z) => z.id.startsWith(lussen[0]!)).map((z) => z.id);
    b.loepPunten = snedenB.filter((_, i) => potenB[i]!.id.startsWith(lussen[0]!)).flatMap((x) => [x.van, x.naar]);
    b.loepMax = 7;
    b.kijkOp = baan.weg;
  } else {
    const vb = voorPunt(begin, maal(baan.weg, -1));
    b.pijlen.push({ soort: "recht", van: vb, naar: plus(vb, maal(baan.weg, -1)), vast: "begin" });
  }
  // V618: de loep toont de lus met de wand eromheen (16 keer groter was alleen de band te zien)
  if (naad) Object.assign(b, { namen: linkerRomp, loepMax: 7 });
  if (om) draai("beeld.draaiTerug", inB);
  // c. binnen vastlijmen
  // SU2b (O15): de uiteinden van de band liggen aan de binnenkant, elk 15 mm van zijn snede af (S5a); het beeld
  // toont de binnenkant (KH4b)
  const einden = poten.map((p) => {
    const d0 = dunsteAs(plaat);
    const ander = poten.find((q) => q !== p && q.id.slice(0, -1) === p.id.slice(0, -1)) ?? p; // de andere poot van dezelfde lus
    const as = ([0, 1, 2] as const).filter((i) => i !== d0).reduce((x, i) => (Math.abs(middenAs(p, i) - middenAs(ander, i)) > Math.abs(middenAs(p, x) - middenAs(ander, x)) ? i : x));
    const eind = uiteindeBinnen(`${p.id}-eind`, p, plaat, as, middenAs(p, as), middenAs(p, as) >= middenAs(ander, as) ? 1 : -1);
    // V777 (0.9.7, stap C2; SU2b, BC2b): ligt er al binnenlinnen op de plaat (de kast van de Chitsu, stap 3), dan komen de uiteinden
    // op dat linnen; zij lagen eronder en waren in geen enkel beeld te zien
    return herzien(c.r) ? opLinnen(eind, plaat, d0, rest) : eind;
  });
  // PN3 (0.9.0, V260): op de bak van de Magneetdoos zit de lus laag op de voorwand; van achter gezien dekt de zijwand de
  // uiteinden van de lus ernaast af (BC2b). Dan zijn de uiteinden van één lus het actiedeel, met "× n" (zoals SU2g)
  const eenLus = (!!lusDeel || naad) && n > 1;
  const eersteLus = poten[0]?.id.slice(0, -1);
  const actieEind = (z: Blok3D) => !eenLus || z.id.startsWith(`${eersteLus}`);
  const cc = uit.voeg({ ...lusGroep, soort: "lijmen", zin: zin("beeld.lusVast"), noemt: ["lus"], delen: [...delenVan(rest, (z) => (z.id === s.lusOp ? "gastheer" : "rest")), ...delenVan(lus.map((z) => ({ ...z })), () => "rest"), ...delenVan(einden, (z) => (actieEind(z) ? "actie" : "rest"))], symbolen: [{ soort: "lijm" }, { soort: "aandrukken" }, ...(eenLus ? [{ soort: "herhaal" as const, tekst: `× ${n}` }] : [])] });
  cc.vanBinnen = true;
  cc.actieNaam = { sleutel: "rolkort.band" }; // BT13
  if (naad) cc.namen = linkerRomp;
  // V922 (G-7): de loep toont de twee uiteinden van één lus (de vier samen waren blokjes op 2:1), met de sneden waar zij uit
  // komen; de plaat met de sneden heeft altijd haar code (HS6)
  if (herzien(c.r) && eersteLus) {
    cc.loepDelen = einden.filter((z) => z.id.startsWith(eersteLus)).map((z) => z.id);
    cc.codeNaast = [plaat.code];
    // (de sneden op de binnenkant van de plaat; als blokjes zonder maat, zodat zij met de open helften meedraaien)
    const dp = dunsteAs(plaat);
    const binnen = (q: Vec3): Vec3 => { const w: Vec3 = [...q]; w[dp] = Math.abs(q[dp] - plaat.min[dp]) < Math.abs(q[dp] - plaat.max[dp]) ? plaat.max[dp] : plaat.min[dp]; return w; };
    const punt = sneden.flatMap((x) => [x.van, x.naar]).map((q): Blok3D => { const w = binnen(q); return { id: "snede", code: "", groep: "", materiaal: "papier", volgt: plaat.id, min: w, max: w }; });
    const staat = inHelften(c.o) && !lusDeel ? standVan(c.r, { open: 1, lades: {}, deksel: 0, scharnieren: tafelHoeken(c.r, c.alle) }, [...rest, ...punt]).slice(rest.length) : punt;
    cc.richtlijnen = sneden.map((_, i) => ({ van: middenVan([staat[2 * i]!]), naar: middenVan([staat[2 * i + 1]!]) }));
  }
  // N40: lijm op de plaat, onder de uiteinden
  const onderEind = herzien(c.r) ? [plaat, ...rest.filter((z) => z.materiaal !== "karton" && z.volgt === plaat.id)] : [plaat];
  cc.lijm = contactVlakken(einden, onderEind, "alle", 0.5).map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
  // H27.31, TO3 (0.9.6, stap E; V591): de basis toren (niet de Bakkentoren van vóór 0.9.6, G22): de helften staan in dit
  // beeld open, zodat de lezer de binnenkant van de wand met de uiteinden ziet (dicht dekten de andere wanden ze af, BC2b)
  if (inHelften(c.o) && !lusDeel) {
    const los = cc.delen.map((d) => d.blok);
    const open = standVan(c.r, { open: 1, lades: {}, deksel: 0, scharnieren: tafelHoeken(c.r, c.alle) }, los.map((z) => (z.id.endsWith("-eind") && !z.volgt ? { ...z, volgt: plaat.id } : z)));
    const M = new Map(open.map((z, i) => [los[i]!, z]));
    cc.delen = cc.delen.map((d) => ({ ...d, blok: M.get(d.blok) ?? d.blok, geest: false }));
    const plaatOpen = open.find((z) => z.id === plaat.id) ?? plaat;
    cc.lijm = contactVlakken(open.filter((z) => z.id.endsWith("-eind")), [plaatOpen], "alle", 0.5).map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
    cc.kiesCamera = true;
    // (0.9.7, stap C2; V772: dit beeld telt niet mee voor de camera van de groep: bij een hoge Bakkentoren sprong de camera van
    // de hele helft anders naar de buitenkant van WK, V675. De modulaire toren blijft zoals zij is)
    if (!inLagen(c.o)) cc.buitenGroep = true;
  }
  if (boog) {
    const d = dunsteAs(plaat);
    const boogB = lusB[lus.indexOf(boog)]!;
    const top = [0, 1, 2].map((i) => (boogB.min[i]! + boogB.max[i]!) / 2) as [number, number, number];
    const voet = [...top] as [number, number, number];
    voet[d] = snedeOp(potenB[0] ?? boogB, plaatB).van[d];
    const opz: [number, number, number] = [0, 0, 0];
    opz[([0, 1, 2] as const).find((i) => i !== d && boogB.max[i]! - boogB.min[i]! > 1)!] = 1;
    // SU2c (plan 0.8.1, P7, blinde lezer): de maat staat op de lus zoals hij in dit beeld getekend is (vóór de
    // sneden), niet op de eindplaats aan de andere kant van de plaat
    const weg = maal(baan.weg, baan.afstand);
    b.maten.push({ van: plus(voet, weg), naar: plus(top, weg), waarde: Math.round(s.lus.hoogte * 10) / 10, naam: "h", hoofd: true, opzij: opz });
  }
  void cc;
  // d. het lipje met de pen op de andere plaat
  const lipje = lip.find((z) => z.code === "lipje")!;
  const la = ([0, 1, 2] as const).reduce((x, i) => (lipje.max[i]! - lipje.min[i]! > lipje.max[x]! - lipje.min[x]! ? i : x), 0 as 0 | 1 | 2);
  const ll = lipje.max[la]! - lipje.min[la]!;
  let lipD = lip;
  let contact = contactVlakken(lip, restPen, "alle", 1.5);
  // S4, BV4, SU1 (STOP 2): het lipje heeft een lijmvlak van ≥ 25 op de plaat met de pen (binnen, onder het
  // binnenpapier). Raakt het vrije deel de plaat niet (o4: het lipje steekt voorbij de rand van K4), dan ligt het in
  // dit beeld op de plaat, met een lijmdeel van 25 vanaf de rand; de lijm komt op de plaat
  // PN3, V279 (bouwplan 0.9, stap G, blinde lezer G-3): raakt het vrije deel alleen de snijkant van de plaat (de
  // Magneetdoos: 0,6 × 8 mm), dan is dat geen lijmvlak: ook dan ligt het lipje met een lijmdeel van 25 op de plaat
  // (alleen op een kaart met `herzien`, G22)
  const vlakVan = (pts: [number, number, number][]) => {
    const e = [0, 1, 2].map((i) => Math.max(...pts.map((q) => q[i]!)) - Math.min(...pts.map((q) => q[i]!))).sort((x, y) => y - x);
    return e[0]! * e[1]!;
  };
  const alleenSnijkant = herzien(c.r) && contact.length > 0 && contact.every((k) => vlakVan(k.actie.punten as [number, number, number][]) < 25);
  // V921 (0.9.7, stap G, blinde lezer G-4): valt de plaat met de pen haaks over de plaat met de lus (P3 van de Chitsu, WK van helft A
  // van de Bakkentoren), dan ligt het vrije deel tegen de rand van die plaat of tegen de plaat met de lus. Dat is geen lijmvlak: het beeld
  // toonde de lijm op de verkeerde plaats. Het lipje ligt dan met 25 aan de binnenkant (BV4, S4a) en steekt recht over de rand uit
  const penDik = dunsteAs(penPlaat);
  const haaksOver = herzien(c.r) && la === penDik;
  let beeldD = [...restPen, ...lusBijPen];
  /** De lijn van de maten langs het eerste lipje: het eind op de plaat, de rand van de plaat, het vrije eind; en de richting van de hulplijnen. */
  let lijnD: { binnen: Vec3; rand: Vec3; vrij: Vec3; opzij: Vec3 } | undefined;
  let wegD: Vec3 | undefined;
  if (haaksOver) {
    const pen0 = lip.find((z) => z.code === "pen")!;
    const wx = ([0, 1, 2] as const).filter((i) => i !== penDik).reduce((x, i) => (pen0.max[i]! - pen0.min[i]! > pen0.max[x]! - pen0.min[x]! ? i : x));
    const ex = ([0, 1, 2] as const).find((i) => i !== penDik && i !== wx)!;
    const heel = omhulling(restPen.filter((z) => z.materiaal === "karton"));
    // de binnenkant: plat op de tafel de bovenkant, anders de kant naar het midden van de doos
    const r = penDik === 1 || (heel.min[penDik]! + heel.max[penDik]!) / 2 > middenAs(penPlaat, penDik) ? 1 : -1;
    const vlak = r > 0 ? penPlaat.max[penDik]! : penPlaat.min[penDik]!;
    const k = Math.abs(middenAs(lipje, ex) - penPlaat.max[ex]!) < Math.abs(middenAs(lipje, ex) - penPlaat.min[ex]!) ? 1 : -1;
    const rand = k > 0 ? penPlaat.max[ex]! : penPlaat.min[ex]!;
    const blok = (z: Blok3D, id: string, w0: number, w1: number, e0: number, e1: number, d0: number, d1: number): Blok3D => {
      const { vorm: _vorm, ...kaal } = z;
      void _vorm;
      const [a0, a1] = [[0, 0, 0], [0, 0, 0]] as [Vec3, Vec3];
      for (const [i, p, q] of [[wx, w0, w1], [ex, rand + k * e0, rand + k * e1], [penDik, vlak + r * d0, vlak + r * d1]] as const) [a0[i], a1[i]] = [Math.min(p, q), Math.max(p, q)];
      return { ...kaal, id, volgt: penPlaat.id, min: a0, max: a1 };
    };
    // (de pen op het lipje, zo ver van het vrije eind als in de gesloten doos, V894)
    const eindPen = Math.min(pen0.min[la]! - lipje.min[la]!, lipje.max[la]! - pen0.max[la]!);
    const breedPen = pen0.max[la]! - pen0.min[la]!;
    const [dLip, dPen] = [([0, 1, 2] as const).find((i) => i !== la && i !== wx)!].flatMap((i) => [lipje.max[i]! - lipje.min[i]!, pen0.max[i]! - pen0.min[i]!]) as [number, number];
    const plat = lip.flatMap((z) => (z.code === "pen" ? [blok(z, z.id, z.min[wx]!, z.max[wx]!, ll - eindPen - breedPen, ll - eindPen, dLip, dLip + dPen)] : [blok(z, z.id, z.min[wx]!, z.max[wx]!, 0, ll, 0, dLip), blok(z, `${z.id}-lijmvlak`, z.min[wx]!, z.max[wx]!, -LIJMVLAK, 0, 0, dLip)]));
    // de maten als blokjes zonder maat: zij draaien mee met de plaat
    const wm = middenAs(plat.find((z) => z.id === lipje.id)!, wx);
    const punt = (id: string, e: number, w: number): Blok3D => blok(lipje, id, w, w, e, e, dLip / 2, dLip / 2);
    const punten = [punt("binnen", -LIJMVLAK, wm), punt("rand", 0, wm), punt("vrij", ll, wm), punt("opzij", 0, wm + 1)];
    let alles = [...restPen, ...lusBijPen, ...plat, ...punten];
    // H17, V591: staat de plaat rechtop in een helft (de Bakkentoren), dan staan de helften open, zoals bij het vastlijmen van de band:
    // dicht is de binnenkant van de wand niet te zien
    if (penDik !== 1 && inHelften(c.o)) alles = standVan(c.r, { open: 1, lades: {}, deksel: 0, scharnieren: tafelHoeken(c.r, c.alle) }, alles);
    beeldD = alles.slice(0, restPen.length + lusBijPen.length);
    lipD = alles.slice(beeldD.length, beeldD.length + plat.length);
    const [pb, pr, pv, po] = alles.slice(-punten.length).map((z) => middenVan([z])) as [Vec3, Vec3, Vec3, Vec3];
    lijnD = { binnen: pb, rand: pr, vrij: pv, opzij: eenheid(min(po, pr)) };
    contact = contactVlakken(lipD.filter((z) => z.id.endsWith("-lijmvlak")), beeldD.filter((z) => z.id === penPlaat.id), "alle", 0.5);
    wegD = contact[0]?.gastheer.normaal;
  } else if (contact.length === 0 || alleenSnijkant) {
    const dp = dunsteAs(penPlaat);
    // (de kast ligt plat met de binnenkant boven: het lipje en de pen, die in de lus op de andere plaat haakt, liggen
    // aan de binnenkant)
    const boven = dp === 1 || (lipje.min[dp]! + lipje.max[dp]!) / 2 >= (penPlaat.min[dp]! + penPlaat.max[dp]!) / 2;
    const vlak = boven ? penPlaat.max[dp]! : penPlaat.min[dp]!;
    const r = boven ? 1 : -1;
    const naar = (z: Blok3D, onder: number): Blok3D[] => {
      const d: [number, number, number] = [0, 0, 0];
      d[dp] = boven ? onder - z.min[dp]! : onder - z.max[dp]!;
      return verplaats([z], d);
    };
    const lipjes = lip.filter((z) => z.code === "lipje").flatMap((z) => naar(z, vlak));
    const dikte = Math.max(...lipjes.map((z) => z.max[dp]! - z.min[dp]!));
    const gezakt = [...lipjes, ...lip.filter((z) => z.code !== "lipje").flatMap((z) => naar(z, vlak + r * dikte))];
    const delen = gezakt.filter((z) => z.code === "lipje").map((lj): Blok3D => {
      const mid = (lj.min[la]! + lj.max[la]!) / 2;
      const rand = Math.abs(penPlaat.min[la]! - mid) < Math.abs(penPlaat.max[la]! - mid) ? penPlaat.min[la]! : penPlaat.max[la]!;
      const naarBinnen = rand === penPlaat.min[la]! ? 1 : -1;
      // (een rechte doos: zonder de vorm van het plat gelegde blok)
      const { vorm: _vorm, ...kaal } = lj;
      void _vorm;
      const min = [...lj.min] as Blok3D["min"];
      const max = [...lj.max] as Blok3D["max"];
      min[la] = Math.min(rand, rand + naarBinnen * LIJMVLAK);
      max[la] = Math.max(rand, rand + naarBinnen * LIJMVLAK);
      return { ...kaal, id: `${lj.id}-lijmvlak`, min, max };
    });
    lipD = [...gezakt, ...delen];
    contact = contactVlakken(lipD, restPen, "alle", 1.5);
  }
  const baan20 = vrijeBaan(lipD, beeldD);
  if ("fout" in baan20) throw new Error(`HM2: ${baan20.fout} (${c.stap.id})`);
  // SU2e: ook het lipje komt haaks op de plaat met de pen, van de kant waar het ligt
  const haaks2 = asRichting(dunsteAs(penPlaat), middenVan(lipD), middenVan([penPlaat]));
  // (V921: in de open helft haaks op de gedraaide wand, 15 ervoor (HM5) als die baan vrij is)
  const baan2 = wegD && !baanVrij(lipD, beeldD, wegD, 15) ? { weg: wegD, afstand: 15 } : haaksOfVrij(lipD, beeldD, haaks2, baan20);
  const begin2 = verplaats(lipD, maal(baan2.weg, baan2.afstand));
  // (V600: de wanden van twee gelijke rompen dragen dezelfde code; de zin noemt de romp erbij)
  // F7, S4 (0.9.7, stap C2; V799): de zin noemt het deel op de plaat en het vrije deel ("het lipje is 24" las als een afstand)
  const penNaam = naad ? penPlaat.code : naamOpTekening(c.alle, s.penAan);
  // V878 (0.9.7, stap E): in een toren hebben beide helften een plaat WK: de zin noemt de helft met de pen
  const penHelft = helftVan(s.penAan);
  if (herzien(c.r)) penOpLipje(uit, `${c.stap.onderdeel ?? c.stap.id}.pen`, lipje, lip.filter((z) => z.code === "pen"), la, ll + LIJMVLAK, n);
  const dd = uit.voeg({ soort: "plaatsen", zin: zin(naad ? "beeld.lipjePenRechts" : penHelft ? "beeld.lipjePenHelft" : "beeld.lipjePen", { v: g(LIJMVLAK), l: g(ll), plaat: penNaam }, ...(penHelft ? [{ helft: `onderdeel.${penHelft}` }] : [])), noemt: ["lipje", penNaam], delen: [...delenVan(beeldD.slice(0, restPen.length), (z) => (contact.some((k) => k.gastheer.blok === z.id) ? "gastheer" : "rest")), ...delenVan(beeldD.slice(restPen.length), () => "rest"), ...delenVan(begin2, () => "actie")], symbolen: [{ soort: "lijm" }] });
  dd.actieNaam = { sleutel: "rolkort.lipje" }; // BT13
  dd.lijm = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
  dd.beweging = { actie: lipD.map((z) => z.id), richting: maal(baan2.weg, -1), afstand: baan2.afstand, begin: middenVan(begin2), eind: middenVan(lipD) };
  // V921 (G-4): een pijl per lipje, boven zijn lijmvlak (één pijl tussen de twee lipjes wees naar de tafel ernaast)
  const perLipje = herzien(c.r) ? lip.filter((z) => z.code === "lipje").map((z) => begin2.filter((x) => x.id === `${z.id}-lijmvlak`)).filter((z) => z.length) : [];
  for (const deel of perLipje.length ? perLipje : [begin2]) {
    const vd = voorPunt(deel, maal(baan2.weg, -1));
    dd.pijlen.push({ soort: "recht", van: vd, naar: plus(vd, maal(baan2.weg, -1)), vast: "begin" });
  }
  // V921, D-3: de camera kijkt tegen de kant van de plaat aan waar het lipje op komt
  if (herzien(c.r)) dd.kijkOp = baan2.weg;
  if (haaksOver && penDik !== 1) Object.assign(dd, { kiesZicht: true, buitenGroep: true });
  dd.richtlijnen = richtlijnen(begin2, lipD, maal(baan2.weg, -1));
  // (de maat op het lipje zoals het in dit beeld ligt)
  const lipM = lipD.find((z) => z.code === "lipje" && !z.id.endsWith("-lijmvlak"))!;
  const lv = [0, 1, 2].map((i) => (lipM.min[i]! + lipM.max[i]!) / 2) as [number, number, number];
  const ln = [...lv] as [number, number, number];
  lv[la] = lipM.min[la]!;
  ln[la] = lipM.max[la]!;
  const dl = dunsteAs(lipje);
  const oz: [number, number, number] = [0, 0, 0];
  oz[([0, 1, 2] as const).find((i) => i !== la && i !== dl)!] = 1;
  if (herzien(c.r)) {
    // V921 (S4, SH3b): beide maten uit de zin liggen in één lijn langs het lipje zoals het in dit beeld hangt: 25 boven de plaat en het
    // vrije deel voorbij de rand. De ene maat van eerst las als een afstand van de rand naar binnen
    const vast = lipD.find((z) => z.id === `${lipM.id}-lijmvlak`);
    const [rand, vrij] = vast && middenAs(vast, la) > lv[la] ? [ln, lv] : [lv, ln];
    const binnen: Vec3 = [...rand];
    binnen[la] = rand[la] + Math.sign(rand[la] - vrij[la]) * LIJMVLAK;
    const x = lijnD ?? { binnen, rand, vrij, opzij: oz };
    const op = (p: Vec3) => plus(p, maal(baan2.weg, baan2.afstand));
    dd.maten.push({ van: op(x.binnen), naar: op(x.rand), waarde: LIJMVLAK, naam: "lijmvlak", opzij: x.opzij });
    dd.maten.push({ van: op(x.rand), naar: op(x.vrij), waarde: Math.round(ll * 10) / 10, naam: "lipje", hoofd: true, opzij: x.opzij });
    // (de loep toont het hele eerste lipje, met beide maten)
    dd.loepDelen = begin2.filter((z) => z.id === lipM.id || z.id === `${lipM.id}-lijmvlak`).map((z) => z.id);
    dd.loepPunten = [op(x.binnen), op(x.vrij)];
  } else dd.maten.push({ van: lv, naar: ln, waarde: Math.round(ll * 10) / 10, naam: "lipje", hoofd: true, opzij: oz });
  // PN3, V279 (bouwplan 0.9, stap G, blinde lezer G-3): de pen heeft haar naam (de zin noemt haar; zij heeft geen code)
  if (herzien(c.r)) dd.namen = [...(dd.namen ?? []), { blokken: begin2.filter((z) => z.code === "pen").map((z) => z.id), rol: "pen" }];
  if (naad) dd.namen = [...(dd.namen ?? []), ...rechterRomp];
  // e. proef: de lus over de pen
  // e. de proef in de stand dicht (de lus over de pen)
  // (PN3: de bak los in de kast, met wat er al aan vastzit (HM3). Een onderdeel dat klaar is en nog los ligt (een klep,
  // een lade, een schot), staat er niet in: het zit nog niet op zijn plaats.)
  const vast = new Set([c.stap.onderdeel, lusDeel?.id].flatMap((id) => (id ? [...(c.samen?.get(id) ?? [id])] : [])).flatMap((id) => c.onderdelen.find((x) => x.id === id)?.blokken ?? []));
  const zicht = new Set([...(lusDeel ? heelDicht().filter((z) => ids.has(z.id) || vast.has(z.id) || (z.volgt !== undefined && vast.has(z.volgt))) : blokken).map((z) => z.id)]);
  const dicht = standVan(c.r, { open: 0, lades: {}, deksel: 0 }, c.alle).filter((z) => zicht.has(z.id));
  // SU2f (plan 0.8.1, P7, blinde lezer ronde 3): de proef staat in een andere stand (dicht) dan de beelden a–d; zij
  // heeft haar eigen groep en dus haar eigen camera (KH1): de camera waarin de sluiting te zien is
  const proef = uit.voeg({ soort: "controleren", groep: `${c.stap.onderdeel ?? c.stap.id}.proef`, zin: zin(naad ? "beeld.sluitProefNaad" : "beeld.sluitProef"), noemt: ["lus"], delen: delenVan(dicht, (z) => (ids.has(z.id) ? "actie" : "rest")) });
  // SU2d (plan 0.8.1, P7, blinde lezer): de proef toont de handeling: per lus een pijl van buiten naar de boog van de
  // lus, loodrecht op de plaat (de lus gaat over de pen)
  for (const bg of dicht.filter((z) => z.code === "lus" && !/[ab]$/.test(z.id))) {
    const pt = dicht.filter((z) => z.code === "lus" && z.id !== bg.id && z.id.startsWith(bg.id));
    if (!pt.length) continue;
    const mb = middenVan([bg]);
    const mp = middenVan(pt);
    const n = eenheidVan(mp, mb);
    proef.pijlen.push({ soort: "recht", van: plus(mb, n), naar: mb, vast: "eind" });
    // SH3h (plan 0.8.1, P7, blinde lezer ronde 4): de loep staat op de eerste lus met zijn pen en lipje (binnen 20 mm);
    // de lussen liggen uit elkaar en zijn samen te groot voor een loep
    proef.loepDelen ??= [bg.id, ...pt.map((z) => z.id), ...dicht.filter((z) => (z.code === "pen" || z.code === "lipje") && ids.has(z.id) && Math.hypot(...middenVan([z]).map((v, i) => v - mb[i]!)) < 20).map((z) => z.id)];
  }
  // PN3, V279 (stap G, blinde lezer G-3): de proef noemt de lus en de pen; beide hebben in het beeld hun naam
  if (herzien(c.r)) {
    const bij = new Set(proef.loepDelen ?? dicht.map((z) => z.id));
    const van = (code: string) => dicht.filter((z) => z.code === code && bij.has(z.id)).map((z) => z.id);
    proef.namen = [...(proef.namen ?? []), ...(["lus", "pen"] as const).filter((x) => van(x).length).map((x) => ({ blokken: van(x), rol: x }))];
  }
  if (naad) proef.namen = [...(proef.namen ?? []), ...linkerRomp, ...rechterRomp];
  return uit.lijst;
}

/**
 * S4, O-096-96 d (V894; antwoord 13a iii van STOP 2): de pen komt met lijm dwars op het lipje, vóór het lipje op de plaat
 * gaat. Het lipje ligt plat op de tafel, in zijn hele lengte (het vrije deel en het lijmvlak); de pen komt van boven, zo ver
 * van het vrije eind als in de gesloten doos. Geen maat verandert; bij meer sluitingen één paar met "× n" (HL8).
 */
function penOpLipje(uit: Beelden, groep: string, lipje: Blok3D, pennen: Blok3D[], as: 0 | 1 | 2, lengte: number, n: number): void {
  const mid = middenVan([lipje]);
  const pen = pennen.reduce((a, z) => (Math.hypot(...middenVan([z]).map((v, i) => v - mid[i]!)) < Math.hypot(...middenVan([a]).map((v, i) => v - mid[i]!)) ? z : a));
  const eind = Math.min(pen.min[as] - lipje.min[as], lipje.max[as] - pen.max[as]);
  const maat = (z: Blok3D) => [0, 1, 2].filter((i) => i !== as).map((i) => z.max[i]! - z.min[i]!).sort((a, b) => a - b) as [number, number];
  const [dun, breed] = maat(lipje);
  const [dik, lang] = maat(pen);
  const plat = (z: Blok3D, min: Vec3, max: Vec3): Blok3D => {
    const { vorm: _vorm, volgt: _volgt, ...kaal } = z;
    void _vorm;
    void _volgt;
    return { ...kaal, min, max };
  };
  const strook = plat(lipje, [0, 0, -breed / 2], [lengte, dun, breed / 2]);
  const x = lengte - eind - (pen.max[as] - pen.min[as]);
  const op = plat(pen, [x, dun, -lang / 2], [lengte - eind, dun + dik, lang / 2]);
  const boven = verplaats([op], [0, 15, 0]);
  const b = uit.voeg({ soort: "plaatsen", groep, zin: zin("beeld.penOpLipje", { e: g(eind) }), noemt: ["pen", "lipje"], delen: [...delenVan([strook], () => "gastheer"), ...delenVan(boven, () => "actie")], symbolen: [{ soort: "lijm" }, ...(n > 1 ? [{ soort: "herhaal" as const, tekst: `× ${n}` }] : [])] });
  b.actieNaam = { sleutel: "rolkort.pen" }; // BT13
  b.namen = [{ blokken: [strook.id], rol: "lipje" }];
  // V909 (N40): lijm alleen op het raakvlak: de onderkant van de pen steekt aan twee kanten voorbij het lipje uit
  const opLipje = (p: Vec3): Vec3 => [p[0], p[1], Math.max(-breed / 2, Math.min(breed / 2, p[2]))];
  b.lijm = contactVlakken([op], [strook], "alle", 0.5).map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten.map(opLipje) }));
  b.beweging = { actie: [op.id], richting: [0, -1, 0], afstand: 15, begin: middenVan(boven), eind: middenVan([op]) };
  const v = voorPunt(boven, [0, -1, 0]);
  b.pijlen.push({ soort: "recht", van: v, naar: plus(v, [0, -1, 0]), vast: "begin" });
  b.richtlijnen = richtlijnen(boven, [op], [0, -1, 0]);
  b.maten.push({ van: [lengte - eind, dun, breed / 2], naar: [lengte, dun, breed / 2], waarde: Math.round(eind * 10) / 10, naam: "eind", hoofd: true, opzij: [0, 0, 1] });
  b.buitenGroep = true;
  // BC10, BC30: het werkstuk van dit beeld is het losse lipje met de pen, niet de doos
  b.werkstuk = "lipje";
}

const middenAs = (b: Blok3D, i: number): number => (b.min[i]! + b.max[i]!) / 2;

/** SU2e: de baan haaks op de plaat als zij vrij is (HM2) en de gevonden baan een andere richting heeft; anders de gevonden baan. */
function haaksOfVrij(actie: Blok3D[], rest: Blok3D[], haaks: [number, number, number] | undefined, baan: { weg: [number, number, number]; afstand: number }): { weg: [number, number, number]; afstand: number } {
  if (!haaks || Math.abs(dot(haaks, baan.weg)) > 0.99) return baan;
  const d = afstandVan(actie, rest, haaks);
  return baanVrij(actie, rest, haaks, d) ? baan : { weg: haaks, afstand: d };
}

/** De eenheidsrichting langs as `as`: van `vanaf` naar de kant waar `kant` ligt. */
function asRichting(as: 0 | 1 | 2, kant: [number, number, number], vanaf: [number, number, number]): [number, number, number] {
  const r: [number, number, number] = [0, 0, 0];
  r[as] = kant[as] >= vanaf[as] ? 1 : -1;
  return r;
}

function eenheidVan(a: [number, number, number], b: [number, number, number]): [number, number, number] {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l = Math.hypot(...d) || 1;
  return [d[0]! / l, d[1]! / l, d[2]! / l];
}

/** Stap G (0.9.5, blinde lezer G-2): zo ver hangt het lusje van het front, met de pijl ertussen (nieuwe keuzes van 0.9.5). */
const LUSJE_LOS = 28;
/** V636 (1) (0.9.6, blinde lezer G-1): zo ver voor de snede stopt de pijl van het lusje in de nieuwe vormen: de snede blijft te zien. */
export const LUSJE_VOOR_SNEDE = 4;
/** V637 (2) (0.9.6, blinde lezer G-11): zo ver voor de snede staat het midden van de loep van "steek het lusje door de snede". */
export const LUSJE_LOEP = 12;

/**
 * SU3 (W8): het lusje van een lade: a. de snede in het front aftekenen en snijden (plaats vanaf de rand) · b. het
 * lusje door de snede · c. aan de binnenkant vastlijmen.
 */
export function lusjeStap(c: ReceptContext): Beeld[] {
  const uit = new Beelden(c, c.stap.onderdeel ?? c.stap.id);
  const ctx = { ...context(c.r), onderdelen: c.onderdelen, samenvoegingen: c.samenvoegingen, blokken: c.alle };
  const blokken = stapBlokken(c.r, { ...c.stap, aanzicht: { omgedraaid: false, stand: c.stap.aanzicht.stand } }, ctx);
  const ids = new Set(c.stap.nieuw);
  const actie = blokken.filter((b) => ids.has(b.id));
  const rest = blokken.filter((b) => !ids.has(b.id));
  // H27, MR20: de lussen van een losse bak liggen op de binnenkant van de korte wanden (geen snede)
  if (actie.length && actie.every((b) => b.groep === GROEP_LUS)) return lussenBeelden(uit, actie, rest);
  const front0 = actie[0]?.volgt ? rest.find((b) => b.id === actie[0]!.volgt) : undefined;
  if (actie.length === 0 || !front0) return opPlaats(c);
  // B8, FP1, LT4 (0.9.5): met een frontplaat volgt het lusje de frontplaat; de gleuf gaat door de frontplaat en door het
  // front van de lade erachter, en de uiteinden komen binnen op het front (niet tussen frontplaat en front)
  const plaat = c.stap.naFrontplaat ? front0 : undefined;
  const front = (plaat && frontAchter(plaat, actie[0]!, rest)) || front0;
  // (de snede en haar maten op de frontplaat: het front ligt erachter, de gleuf loopt recht door)
  const buitenst = plaat ?? front;
  const sneden = actie.map((l) => snedeOp(l, buitenst));
  // de plaats van de snede: van de rand van het front tot het midden van de snede, langs de snede
  const s0 = sneden[0]!;
  const langs = eenheidVan(s0.van, s0.naar);
  const asL = langs.findIndex((v) => Math.abs(v) > 0.9) as 0 | 1 | 2;
  const mid = s0.van.map((v, i) => (v + s0.naar[i]!) / 2) as [number, number, number];
  const rand = [...mid] as [number, number, number];
  rand[asL] = buitenst.min[asL]!;
  const plaats = mid[asL]! - buitenst.min[asL]!;
  const l = Math.hypot(s0.naar[0] - s0.van[0], s0.naar[1] - s0.van[1], s0.naar[2] - s0.van[2]);
  // V474, V636 (1) (0.9.5 en 0.9.6): de lezer ziet de snede en het lusje van buiten, met het lusje ruim voor het front en de hoogte van de
  // snede in zin en beeld. Eerst alleen bij de nieuwe keuzes van 0.9.5 en de nieuwe vormen van 0.9.6.
  // V924 (0.9.7, stap G, blinde lezer G-6): nu bij elke herziene kaart (O3, O4, O5, D2, D6 en de dozen met één romp): in het beeld
  // van vóór G-1 en G-11 was de snede niet te zien, en leek het lusje onder de wand door te gaan
  const vanBuiten = herzien(c.r);
  // Stap G (0.9.5, blinde lezer G-2): bij de gleuf door frontplaat en front ook de hoogte: van de onderrand van de plaat.
  // (aan het begin van de gleuf: zij sluit aan op de lengte, dus de loep toont een kleine hoogte mee, SH3b)
  const onder = [...s0.van] as [number, number, number];
  onder[1] = buitenst.min[1];
  const hoogOp = mid[1] - onder[1];
  const op: [number, number, number] = [0, 1, 0];
  // (tweede lezing, O-095-15: ook bij een lade zonder frontplaat met een andere nieuwe keuze van 0.9.5; andere lades niet, G22)
  // LO1, V623 (0.9.6): in de ladetoren: het korte lusje, met zijn echte maten; de snede zit niet altijd op de halve hoogte
  const kort = (c.r.lades ?? []).find((x) => x.lusje && x.blokken.includes(front0.id))?.lusje;
  // V711 (0.9.7, stap C1; O-095-15): voortaan bij elke liggende snede: ook een lade van voor 0.9.5 noemt de hoogte
  const metHoogte = asL !== 1;
  const a =
    plaat && plaat !== front
      ? uit.voeg({ soort: "snijden", zin: zin("beeld.lusjeSnedeFrontplaat", { l: g(l), p: g(plaats), o: g(hoogOp), plaat: plaat.code, front: front.code }), noemt: [plaat.code, front.code], delen: delenVan(rest, (z) => (z.id === front.id || z.id === plaat.id ? "actie" : "rest")), symbolen: [{ soort: "snijden" }] })
      : uit.voeg({ soort: "snijden", zin: metHoogte ? zin("beeld.lusjeSnedeHoogte", { l: g(l), p: g(plaats), o: g(hoogOp), front: front.code }) : zin("beeld.lusjeSnede", { l: g(l), p: g(plaats), front: front.code }), noemt: [front.code], delen: delenVan(rest, (z) => (z.id === front.id ? "actie" : "rest")), symbolen: [{ soort: "snijden" }] }); // N39
  a.richtlijnen = sneden;
  // SU3c (plan 0.8.1, P7, blinde lezer ronde 4): de lengte van de snede staat in het beeld (zij stond alleen in de zin).
  // Zij is de hoofdmaat: de loep staat op de snede. De plaats vanaf de rand is een gewone maat in het beeld zelf.
  a.maten.push({ van: s0.van, naar: s0.naar, waarde: Math.round(l * 10) / 10, naam: "l", hoofd: true, opzij: metHoogte ? maal(op, -1) : op }); // (met de hoogte erbij onder de gleuf: boven viel het getal buiten de loep)
  a.maten.push({ van: rand, naar: mid, waarde: Math.round(plaats * 10) / 10, naam: "p", opzij: op });
  // V923 (G-8, HS23): een korte hartlijn door het midden van de snede: daar eindigt de maat van opzij
  if (herzien(c.r) && metHoogte) a.middenlijnen = [{ van: plus(mid, maal(op, -HARTLIJN_UIT)), naar: plus(mid, maal(op, HARTLIJN_UIT)) }];
  if (metHoogte) a.maten.push({ van: onder, naar: s0.van, waarde: Math.round(hoogOp * 10) / 10, naam: "o", opzij: maal(langs, -1) });
  const baan0 = vrijeBaan(actie, rest);
  if ("fout" in baan0) throw new Error(`HM2: ${baan0.fout} (${c.stap.id})`);
  // SU3d (plan 0.8.1, P7, blinde lezer ronde 4; als SU2e): het lusje komt haaks op het front, van de kant waar het
  // blijft uitsteken; niet van boven langs de wand. Alleen als die baan vrij is (HM2)
  const baan = haaksOfVrij(actie, rest, asRichting(dunsteAs(front), middenVan(actie), middenVan([front])), baan0);
  // Stap G (0.9.5, blinde lezer G-2, LT4, B8): de pijl bedekte de gleuf, en het lusje hing vlak voor het front: het las als
  // "onder het front". Bij de nieuwe keuzes hangt het verder van het front, en de pijl eindigt op de gleuf.
  const ver = vanBuiten && baan.afstand < LUSJE_LOS && !baanVrij(actie, rest, baan.weg, LUSJE_LOS) ? LUSJE_LOS : baan.afstand;
  const begin = verplaats(actie, maal(baan.weg, ver));
  // SU3d: het lusje hangt buiten het front. Dit beeld heeft zijn eigen groep en dus zijn eigen camera (KH1): de camera
  // waarin het lusje te zien is. De camera van de andere beelden van de lade verandert niet.
  const b = uit.voeg({ soort: "plaatsen", groep: `${c.stap.onderdeel ?? c.stap.id}.lusje`, zin: kort ? zin("beeld.lusjeDoorKort", { l: g(kort.lengte), v: g(Math.round(kort.buiten)) }) : zin("beeld.lusjeDoor", { v: g(LUSJE.vrij) }), noemt: ["lusje"], delen: [...delenVan(rest, (z) => (z.id === front.id || z.id === plaat?.id ? "gastheer" : "rest")), ...delenVan(begin, () => "actie")] });
  b.richtlijnen = sneden;
  b.actieNaam = { sleutel: "rolkort.lusje" }; // BT13
  // V474 (0.9.5, stap E; BC2b): een lade van een LK-groep (lades boven elkaar, LK1): de camera waarin het lusje te zien is
  // als de geest afdekt (V312, `kiesZicht`); een lange lade achter liet het lusje achter haar front. Andere lades: zoals het was (G22)
  // Herstel na de controle van stap F (MT53): ook een lade met de andere nieuwe keuzes van 0.9.5 (een frontplaat, een
  // ruimte in de lade, LK1: `vrijVanDeksel`; een lade in een losse bak, LN1: `naBak`)
  // Stap G (blinde lezer G-2): de gleuf en het lusje van buiten gezien; een front achter toonde de gleuf van binnen, en
  // de pijl liep over de bovenrand
  if (vanBuiten) {
    a.kijkOp = baan.weg;
    // Tweede lezing (O-095-15; g2-013): het bekleedpapier van het front hoort bij het doel en blijft dicht; het front stond
    // kaal en grijs in het beeld. Alleen een lade in een losse bak: bij een LK-groep verandert anders de camera van de lade
    // V637 (4) (0.9.6, stap G, tweede lezing van de blinde lezer, G-13): ook in de nieuwe vormen: het front stond grijs met het teken
    // "doorzichtig" ("is de wand doorzichtig of zonder papier?")
    a.papierMetActie = true;
    a.doel = vlakkenVan(buitenst).filter((f) => dot(f.normaal, baan.weg) > 0.999).map((f) => ({ blok: buitenst.id, index: f.index }));
    b.kijkOp = baan.weg;
    b.kiesZicht = true;
  }
  b.beweging = { actie: actie.map((z) => z.id), richting: maal(baan.weg, -1), afstand: ver, begin: middenVan(begin), eind: middenVan(actie) };
  const vp = voorPunt(begin, maal(baan.weg, -1));
  if (vanBuiten) {
    // V636 (1): de punt van de pijl bedekte de snede van 6 mm: in de nieuwe vormen stopt hij er 4 mm voor
    b.pijlen.push({ soort: "recht", van: vp, naar: plus(mid, maal(baan.weg, LUSJE_VOOR_SNEDE)), vast: "eind" });
    // (de loep toont het lusje en de gleuf)
    b.loepDelen = begin.map((z) => z.id);
    b.loepPunten = sneden.flatMap((s) => [s.van, s.naar]);
    // V637 (2) (0.9.6, stap G, tweede lezing van de blinde lezer, G-11): de loep stond op het midden van lusje en snede
    // samen: bij een lang lusje viel de snede op de rand of erbuiten ("de sleuf is niet te zien, ook niet in de loep").
    // In de nieuwe vormen staat de loep op de snede zelf, een stukje naar het lusje toe: de snede, de punt van de pijl
    // en het begin van het lusje
    b.loepMidden = plus(mid, maal(baan.weg, LUSJE_LOEP));
  } else b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, maal(baan.weg, -1)), vast: "begin" });
  // SU2b (O15), BV3: de twee uiteinden van het lusje liggen aan de binnenkant van het front, 15 mm naar boven en
  // 15 mm naar beneden vanaf de snede; het beeld toont de binnenkant (KH4b)
  const df = dunsteAs(front);
  const asE = ([0, 1, 2] as const).find((i) => i !== df && i !== asL)!;
  const einden = actie.flatMap((lj) => ([-1, 1] as const).map((k) => uiteindeBinnen(`${lj.id}-eind-${k < 0 ? "a" : "b"}`, lj, front, asE, middenAs(lj, asE), k, kort ? (k < 0 ? kort.onder : kort.boven) : UITEINDE)));
  const vastBeeld = uit.voeg({ soort: "lijmen", zin: kort ? zin("beeld.lusjeVastKort", { b: g(kort.boven), o: g(kort.onder) }) : zin("beeld.lusjeVast"), noemt: ["lusje"], delen: [...delenVan(rest, (z) => (z.id === front.id ? "gastheer" : "rest")), ...delenVan(actie, () => "rest"), ...delenVan(einden, () => "actie")], symbolen: [{ soort: "lijm" }, { soort: "aandrukken" }] });
  vastBeeld.vanBinnen = true;
  // V623: de lijmeinden met hun maat; SH3h: de loep toont ze allebei (bij 15 en 15 stond zij op het bovenste alleen, en sneed zij
  // dat af)
  if (kort) {
    vastBeeld.loepDelen = einden.map((z) => z.id);
    const [onder0, boven0] = einden as [Blok3D, Blok3D];
    for (const [e, waarde, naam] of [[boven0, kort.boven, "b"], [onder0, kort.onder, "o"]] as const) {
      const [van, naar] = [middenVan([e]), middenVan([e])];
      van[asE] = e.min[asE];
      naar[asE] = e.max[asE];
      vastBeeld.maten.push({ van, naar, waarde, naam, opzij: langs, ...(naam === "b" ? { hoofd: true } : {}) });
    }
  }
  vastBeeld.actieNaam = { sleutel: "rolkort.lusje" }; // BT13
  // herstel na de controle van stap F (MT53, BC2b): bij een lade met de nieuwe keuzes (B8: het lusje ná frontplaat
  // passen, dus ná de schotten en bakjes van LR1) wordt een schot dat de uiteinden bedekt laag afgesneden (V428)
  if (vanBuiten) vastBeeld.snijTotZicht = true;
  // N40: lijm op het front, onder de uiteinden
  vastBeeld.lijm = contactVlakken(einden, [front], "alle", 0.5).map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
  return uit.lijst;
}
