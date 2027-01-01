// H25.5 (plan 0.8, HM1–HM9): samenvoegen. Het actiedeel = het nieuwe onderdeel met alles wat er al aan vastzit (HM3).
// De richting komt uit het contactvlak en een vrije baan (HM1, HM2), nooit uit middelpunten. Een kast met scharnieren
// ligt plat open (HM4). Met lijm drie beelden: lijm, erboven met richtlijnen en aanslagmaten, op zijn plaats (HM7).
// Een lade schuift vóór haar eigen vak in (HM4, HM6). Geen DOM.
import { GROEP_LUS, GROEP_KNOP } from "../modulair/modules";
import { frontplaatPassen } from "./frontplaat";
import { lidSleutel, opTafel, platteKast } from "../onderdelen";
import { draaiMat, EENHEID, hoekenVan, matRichting, omhulling, transformeer, type Blok3D, type Mat, type Vec3 } from "../ruimte";
import { standVan, tafelHoeken } from "../stand";
import { vlakkenVan } from "../zicht";
import { SCHOT_FLAP } from "../bekleding/vormen"; import { FLAP_ONDER_OMSLAG } from "../uitslag"; import { HANDVAT_CODE } from "../modulair/module/handvat";
import type { Beeld, BeeldMaat, BeeldPapier } from "./handeling";
import { afstandVan, baanVrij, contactVlakken, dot, maal, middenVan, plus, verplaats, voorPunt, vrijeBaan, type Contact } from "./geometrie";
import { Beelden, delenVan, g, herzien, naamOpTekening, nieuweVorm096, opsomming, richtlijnen, zin, zin as zinR, type ReceptContext } from "./recept";
import { bekleden } from "./bekleden";
import { scharnierBeelden } from "./scharnier";
import { bakPassen, dekPlaatsen, peilLijnen, richelsPlaatsen, steunenPlaatsen, stukVanStrook } from "./modulair";
import { DIKTEN } from "../modulair/boom";
import { MIDDEN_LADE } from "../../vormen/ladetoren/regels";
import { vormVan } from "../contract/vormen";
import { VORM_HANDLEIDINGEN } from "../contract/vormen-handleiding";
import { doosDicht, inHelften, inLagen, vanLaag } from "../modulair/romp-los";

/**
 * H11.2, SC6 c (plan 0.8.1, P3): de flappen van het schotpapier, haaks naar buiten aan beide einden van het schot. Bij
 * het plaatsen komen ze op de wanden. Alleen voor een schot waarvan het vel voorbij het karton steekt (2 × 8 mm).
 */
export function schotFlappen(c: ReceptContext, blokken: Blok3D[]): BeeldPapier[] {
  const uit: BeeldPapier[] = [];
  for (const v of c.vlakken.filter((x) => x.type === "schotpapier")) {
    const mat = c.materiaalVan(v.id, c.stap.nummer);
    if (!mat) continue;
    for (const b of hele(blokken.filter((z) => z.materiaal === "karton").map((z) => (z.stuk && z.code.startsWith(HANDVAT_CODE) ? { ...z, stuk: z.code } : z)))) { // (27.35, FA33: de lagen van een handvatschot samen zijn één schot)
      const s = v.extra?.schotten?.find((x) => x.code === b.code);
      const dx = b.max[0] - b.min[0];
      const dz = b.max[2] - b.min[2];
      const lang = dx >= dz ? 0 : 2;
      const dwars = lang === 0 ? 2 : 0;
      // (zoals `eindFlap` in de vouwreeks: het kraagvel van D3 is zo lang als het kraagdeel: geen flappen)
      // O-097-5 (0.9.7, stap C2; V755): de lengte van het schot is zijn liggende maat; de hoogte telt niet mee (het schot van de
      // Pennenbak is hoger dan lang en stond zonder flappen in het beeld, terwijl zijn vel ze heeft)
      if (!s || s.lengte < Math.max(dx, dz) + 2 * SCHOT_FLAP - 1) continue;
      // V885 (0.9.7, stap F): aan het eind bij de opening van een lade heeft het vel van een steun geen flap
      // V999 (0.9.7, STOP 3): en het vel van een schot geen flap aan de kant van de lade (een schot met een gat: het id van het hele schot)
      const heelId = (id: string | undefined) => c.r.blokken.find((z) => z.id === id)?.stuk ?? id;
      const plaats = s.exemplaren?.find((x) => v.blokken[x.zijde]?.id === b.id || heelId(v.blokken[x.zijde]?.id) === b.id);
      const zonder = plaats?.zonder;
      for (const eind of ["min", "max"] as const) {
        if (zonder === "beide" || zonder === (eind === "min" ? "begin" : "eind")) continue;
        for (const kant of ["min", "max"] as const) {
          if (plaats?.open?.some((x) => x.langs === lang && x.eind === eind && x.kant === kant)) continue;
          // (0,3 mm binnen het eind van het schot: het papier ligt óp de wand, niet erin)
          const l = b[eind][lang] + (eind === "min" ? 0.3 : -0.3);
          const d0 = b[kant][dwars];
          const d1 = d0 + (kant === "min" ? -SCHOT_FLAP : SCHOT_FLAP);
          const punt = (d: number, y: number): Vec3 => (lang === 0 ? [l, y, d] : [d, y, l]); const top = s.handvat ? b.min[1] + s.handvat.rand - FLAP_ONDER_OMSLAG : b.max[1]; // (27.35, FA33: flappen tot 1 onder de rand van de bak)
          uit.push({ id: `${s.code}:flap:${b.id}:${eind}:${kant}`, punten: [punt(d0, b.min[1]), punt(d1, b.min[1]), punt(d1, top), punt(d0, top)], materiaal: mat, actie: true, rol: "flap", vouw: [false, false, false, true] });
        }
      }
    }
  }
  return uit;
}

/**
 * V421 (ronde 0.9.4, stap F; H27.27): een schot met een vrij gat bestaat uit stukken (prisma's, `stuk` = het schot); de
 * flappen horen aan de einden van het hele schot: de stukken samen als één doos met het id van het schot.
 */
function hele(blokken: Blok3D[]): Blok3D[] {
  const vrij = new Set(blokken.filter((b) => b.stuk !== undefined && b.prisma).map((b) => b.stuk!));
  const uit = blokken.filter((b) => b.stuk === undefined || !vrij.has(b.stuk));
  for (const id of vrij) {
    const stukken = blokken.filter((b) => b.stuk === id);
    const { prisma: _p, ...eerste } = stukken[0]!;
    void _p;
    uit.push({ ...eerste, id, ...omhulling(stukken) });
  }
  return uit;
}

/**
 * LK1, GV3 (0.9.5): de mallen onder de ladeplanken (niet onder de bovenplaat), van onder naar boven: een strook grijsbord
 * op haar kant, 1 korter dan het vak aan elk eind, onder de voorrand (daar haal je haar eruit), met de maat van haar
 * hoogte midden op haar voorkant (aan een eind viel het getal buiten het kader). Een legplank van een ander recept: geen (G22).
 */
function ladeplankMallen(c: ReceptContext, planken: Blok3D[], naam: string): { blok: Blok3D; hoogte: number; maat: Beeld["maten"][number] }[] {
  if (naam === "lid.legplank" && c.gekanteld && herzien(c.r)) return legplankMallen(c, planken);
  // (LO1, V598, 0.9.6: ook de tussenbodem van het middendeel van de ladetoren)
  if (naam !== "lid.ladeplank" && naam !== "lid.ladetorenTussenbodem") return [];
  const t = c.t;
  return planken
    .flatMap((z) => {
      const lp = c.r.modulair?.ladeplanken?.find((x) => x.blok === z.id);
      if (!lp || lp.mal === undefined || lp.malLengte === undefined) return [];
      const kant = c.r.modulair?.lades?.flatMap((l) => l.exemplaren).find((e) => e.pad === lp.pad)?.kant ?? "voor";
      const as = kant === "voor" || kant === "achter" ? 2 : 0;
      const dwars = as === 2 ? 0 : 2;
      const min: Vec3 = [...z.min];
      const max: Vec3 = [...z.max];
      const midden = (z.min[dwars]! + z.max[dwars]!) / 2;
      [min[dwars], max[dwars]] = [midden - lp.malLengte / 2, midden + lp.malLengte / 2];
      if (kant === "voor" || kant === "rechts") min[as] = z.max[as]! - t;
      else max[as] = z.min[as]! + t;
      [min[1], max[1]] = [z.min[1] - lp.mal, z.min[1]];
      const blok: Blok3D = { id: `mal.${z.id}`, code: "", groep: "mal", materiaal: "karton", min, max };
      const hoek: Vec3 = [min[0], min[1], min[2]];
      hoek[as] = kant === "voor" || kant === "rechts" ? max[as]! : min[as]!;
      hoek[dwars] = midden;
      return [{ blok, hoogte: lp.mal, maat: { van: hoek, naar: [hoek[0], max[1], hoek[2]] as Vec3, waarde: lp.mal, naam: "m", hoofd: true } }];
    })
    .sort((a, b) => a.blok.min[1] - b.blok.min[1]);
}

/**
 * GV3, HM7 (0.9.7, stap C2; V822; O-095-12): de mallen van de legplanken van O5 en D2. De kast ligt op zijn rug: de mal ligt tussen
 * de bodem en de eerste plank en tussen elke twee planken, gelijk met de voorrand (nu de bovenkant). De hoogte is die van de mal in
 * de lijst met hulpmiddelen; wijkt de ruimte in het beeld daarvan af, dan komt er geen mal in het beeld.
 */
function legplankMallen(c: ReceptContext, planken: Blok3D[]): ReturnType<typeof ladeplankMallen> {
  const hoogten = new Set((c.r.hulpmiddelen ?? []).filter((h) => h.code === "mal").map((h) => h.breedte));
  // (de bodem ligt aan de kant van de grootste z)
  const rij = [...planken].sort((a, b) => b.min[2] - a.min[2]);
  const bodem = c.alle.filter((z) => z.groep === "kast" && z.max[2] - z.min[2] <= c.t + 1e-6 && z.min[2] >= rij[0]!.max[2]).sort((a, b) => a.min[2] - b.min[2])[0];
  if (!bodem) return [];
  return rij.flatMap((z, i) => {
    const onder = i ? rij[i - 1]! : bodem;
    const h = Math.round((onder.min[2] - z.max[2]) * 100) / 100;
    if (!hoogten.has(h)) return [];
    const min: Vec3 = [z.min[0] + 1, z.max[1] - c.t, z.max[2]];
    const max: Vec3 = [z.max[0] - 1, z.max[1], onder.min[2]];
    const x = (min[0] + max[0]) / 2;
    return [{ blok: { id: `mal.${z.id}`, code: "", groep: "mal", materiaal: "karton" as const, min, max }, hoogte: h, maat: { van: [x, max[1], max[2]] as Vec3, naar: [x, max[1], min[2]] as Vec3, waarde: h, naam: "m", hoofd: true } }];
  });
}

/** De naam van een onderdeel in een zin ("de bak"), als sleutel. */
export function lidVan(c: ReceptContext, id: string): string {
  const x = c.onderdelen.find((d) => d.id === id);
  return lidSleutel(x);
}

/** V928 (N39, V781): een lijmbaan smaller dan dit (mm) krijgt zelf de contour, niet de plaat waar zij op ligt. */
const SMALLE_BAAN = 5;

export function samenvoegen(c: ReceptContext): Beeld[] {
  const s = c.samenvoegingen.find((x) => x.id === c.stap.samenvoeging)!;
  const uit = new Beelden(c, `samen.${s.id}`);
  const zicht = new Set(c.stap.zichtbaar);
  // de gesloten stand van het geheel (dicht, lades in)
  let dicht = standVan(c.r, { open: 0, lades: {}, deksel: 0 }, c.alle).filter((b) => zicht.has(b.id));
  // SN6, N50 (D7): een binnenstrook zonder 3D-strook (vlak "binnenscharnier"): het recept van de binnenstrook
  if (s.verbinding === "linnen" && s.scharnieren.length === 0 && c.stap.vlak) return bekleden(c);
  if (s.verbinding === "linnen") {
    // BB15: stroken tussen evenwijdige platen: eerst binnen (de deksel open, anders zit de strook verborgen), dan buiten
    const perId = new Map((c.r.linnenScharnieren ?? []).map((x) => [x.id, x]));
    const binnen = s.scharnieren.filter((id) => perId.get(id)?.evenwijdig && perId.get(id)?.zijde === "binnen");
    if (binnen.length) {
      const open = standVan(c.r, { open: 1, lades: {}, deksel: 0, scharnieren: tafelHoeken(c.r, c.alle) }, c.alle).filter((b) => zicht.has(b.id));
      scharnierBeelden(c, open, binnen, uit);
      return scharnierBeelden(c, dicht, s.scharnieren.filter((id) => !binnen.includes(id)), uit);
    }
    return scharnierBeelden(c, dicht, s.scharnieren, uit);
  }
  const eigen = VORM_HANDLEIDINGEN.find((x) => x.samen?.[s.verbinding])?.samen?.[s.verbinding]?.(c, s, uit, dicht); // de verbinding van een vorm (kern/contract)
  if (eigen) return eigen;
  // H27, MR25 (MH2): de eigen beelden van de modulaire doos: steun tegen de wand, bak op de steunen
  if (s.steunen) return steunenPlaatsen(c, s, uit, dicht);
  // H27, DR5 (bouwplan 0.8.6): richels op de mal
  if (s.richels) return richelsPlaatsen(c, s, uit, dicht);
  // H27, DK10 (bouwplan 0.8.6): plaat op de steunen
  // DK10, N49: staat een klep of deksel (aan een scharnier) dicht boven het vak, dan staat hij in deze stap open
  if (s.dek) return dekPlaatsen(c, s, uit, dicht, () => standVan(c.r, { open: 1, lades: {}, deksel: 0, scharnieren: tafelHoeken(c.r, c.alle) }, c.alle).filter((b) => zicht.has(b.id)));
  if (s.cel) return bakPassen(c, s, uit);
  // FP3 (0.9.5, V451): frontplaat passen
  if (s.frontplaat) return frontplaatPassen(c, s, uit, dicht);
  const nieuw = s.delen.at(-1)!;
  // HM3: wat al aan het nieuwe onderdeel vastzit, beweegt mee
  const mee = c.samen?.get(nieuw) ?? new Set([nieuw]);
  const actieIds = new Set([...[...mee].flatMap((d) => c.onderdelen.find((x) => x.id === d)?.blokken ?? []), ...(s.opRand ? dicht.filter((b) => (c.r.modulair?.rompDelen ?? []).some((d) => d.id === nieuw && d.voor !== "" && b.id.startsWith(d.voor))).map((b) => b.id) : [])]); // 27.35, HB2: een romp die af is, komt met alles wat erin zit
  let actie = dicht.filter((b) => actieIds.has(b.id));
  let rest = dicht.filter((b) => !actieIds.has(b.id));
  if (actie.length === 0) return [];
  // V918 (O-097-64 a, TS2): twee losse, liggende platen in één keer (BP van D7) heten "beide platen"
  const beide = lidVan(c, nieuw) === "lid.plaat" && losseStukken(actie).length === 2 && actie.every((z) => z.max[1] - z.min[1] < Math.min(z.max[0] - z.min[0], z.max[2] - z.min[2]));
  const naam = beide ? "lid.beidePlaten" : lidVan(c, nieuw);
  const dekselOpToren = inHelften(c.o) && s.id === "dekselPassen";
  // (V595: de lusjes van de lades in de dichte toren staan niet in het beeld)
  // 27.33, HZ4 (0.9.7, stap C1; V659): in "Deksel passen" liggen de lussen van een losse bak plat op de rand (MR20), in
  // elke modulaire doos en in de toren; zij staken door het deksel heen (O-096-38, PH-095-18)
  if (s.id === "dekselPassen") [dicht, rest] = [doosDicht(c.o, c.r, dicht, c.alle), doosDicht(c.o, c.r, rest, c.alle)];
  const gastNaam = dekselOpToren ? "lid.toren" : lidVan(c, s.delen[0]!);
  // H27.31, TO1, RP5 (0.9.6, stap E; V588): een toren met inhoud: alle bakken van de samenvoeging (de lege en die met
  // inhoud) gaan per laag de helften in, zoals in de Bakkentoren. Een bak met inhoud is dan al af (zijn losse doos).
  if (vormVan(c.r).bakkenPerLaag && (c.r.lagen?.length ?? 0) > 0 && c.onderdelen.find((x) => x.id === nieuw)?.soort === "bak") {
    const bakken = s.delen.map((d) => c.onderdelen.find((x) => x.id === d)).filter((x) => x?.soort === "bak");
    if (bakken.length) {
      // (V588: wat al in een bak zit, de legplank en de lade, gaat met haar mee)
      // (ook de schotten van een indeling per bak, die al in hun bak staan)
      const mee = new Set([...(c.r.modulair?.rompDelen ?? []).flatMap((d) => d.onderdelen), ...c.onderdelen.filter((x) => x.soort === "schotten").map((x) => x.id)]);
      return lagenVerlijmen(c, uit, new Set([...bakken, ...c.onderdelen.filter((x) => mee.has(x.id))].flatMap((x) => x!.blokken)), zicht);
    }
  }
  // 6.3, HM4: bakken in de helften van een bakkentoren: per laag, met de helften open
  // H27.31, TO3 (0.9.6, stap E; V588): in de basis toren gaan de schotten van een indeling per bak gewoon in hun bak
  // ("Zet de schotten in de bak"), niet "bak 2 in helft B" (de Bakkentoren van vóór 0.9.6 blijft zoals zij was, G22)
  const schotInBak = inHelften(c.o) && c.onderdelen.find((x) => x.id === nieuw)?.soort === "schotten";
  if (!schotInBak && (c.r.lagen?.length ?? 0) > 0 && actie.some((b) => /^L\d+/.test(b.id))) {
    // V910 (V895, HM4): een bak met een eigen papier is een eigen onderdeel: alle bakken van de samenvoeging gaan in dit recept de
    // helften in (bak 1 stond er al, zonder beeld "Lijm bak 1 in helft A")
    const bakken = c.onderdelen.filter((x) => x.soort === "bak" && s.delen.includes(x.id)).flatMap((x) => x.blokken);
    return lagenVerlijmen(c, uit, new Set([...actieIds, ...bakken]), zicht);
  }
  // HM4: een kast met scharnieren plat open op de tafel; het actiedeel volgt de plaat waar het op staat
  let plat: Map<string, Mat> | undefined;
  let actieOpKast: Blok3D[] = actie;
  const kast = c.onderdelen.find((x) => s.delen.includes(x.id) && x.soort === "kast" && !mee.has(x.id));
  let onderKlep: { weg: Vec3; afstand: number } | undefined;
  // N49 (besluit V16): hangt er al een deel aan een scharnier onder het papier (klep, deur, schaal) en staat dat dicht
  // in de weg van een inzet (schot, kraag, legplank), dan staat het in deze stap open
  if (!kast && !((c.r.lagen?.length ?? 0) > 0) && s.verbinding !== "schuif" && (c.r.scharnieren?.length ?? 0) > 0 && "fout" in vrijeBaan(actie, rest)) {
    // (een gekantelde kast: eerst rechtop openen, dan kantelen; de assen van de scharnieren staan rechtop)
    const open = standVan(c.r, { open: 1, lades: {}, deksel: 0, scharnieren: tafelHoeken(c.r, c.kantel?.rechtop ?? c.alle) }, c.kantel?.rechtop ?? c.alle)
      .map((b) => (c.kantel ? transformeer(b, c.kantel.M) : b))
      .filter((b) => zicht.has(b.id));
    const [a2, r2] = [open.filter((b) => actieIds.has(b.id)), open.filter((b) => !actieIds.has(b.id))];
    if (!("fout" in vrijeBaan(a2, r2))) [dicht, actie, rest] = [open, a2, r2];
    else {
      // de open klep hangt nog boven de bak (D3, scharnier aan de hoge wand): de inzet begint boven de bak en onder de
      // klep; de baan van daar naar beneden is vrij
      const draait = new Set((c.r.scharnieren ?? []).flatMap((x) => x.blokken));
      const vastR = r2.filter((b) => !draait.has(b.id) && !(b.volgt && draait.has(b.volgt)));
      // HM2: dezelfde kandidaten als vrijeBaan: omhoog, dan de normalen van de contactvlakken
      for (const weg of [[0, 1, 0] as Vec3, ...contactVlakken(a2, r2).map((k) => k.normaal)]) {
        const d = afstandVan(a2, vastR, weg);
        if (baanVrij(a2, r2, weg, d)) continue;
        [dicht, actie, rest] = [open, a2, r2];
        onderKlep = { weg, afstand: d };
        break;
      }
    }
  }
  // HM4: een blok volgt zijn plaat; een onderdeel op de kast (de romp, de bak) volgt de plaat waar het op staat
  const kastPlaten = kast ? dicht.filter((b) => kast.blokken.includes(b.id) && !b.volgt) : [];
  const plaatVan = new Map<string, string>();
  for (const o of c.onderdelen.filter((x) => x.id !== kast?.id)) {
    const blokken = dicht.filter((b) => o.blokken.includes(b.id));
    // HM4, N52: de plaat uit de samenvoeging ("romp op K1"); zonder: de plaat die het onderdeel raakt
    const vaste = c.samenvoegingen.find((x) => x.plaat && x.delen.at(-1) === o.id)?.plaat;
    const p = (vaste && kastPlaten.some((k) => k.id === vaste) ? vaste : undefined) ?? (blokken.length ? contactVlakken(blokken, kastPlaten)[0]?.gastheer.blok : undefined);
    if (p) for (const b of blokken) plaatVan.set(b.id, p);
  }
  // HM3, O18 (N52): een onderdeel dat geen plaat raakt (de schotten in de romp), volgt de plaat van het onderdeel
  // waar het aan vastzit
  for (const o of c.onderdelen.filter((x) => x.id !== kast?.id)) {
    const blokken = dicht.filter((b) => o.blokken.includes(b.id));
    if (blokken.length === 0 || blokken.some((b) => plaatVan.has(b.id))) continue;
    const vriend = [...(c.samen?.get(o.id) ?? [])].flatMap((id) => c.onderdelen.find((x) => x.id === id)?.blokken ?? []).find((id) => plaatVan.has(id));
    if (vriend) for (const b of blokken) plaatVan.set(b.id, plaatVan.get(vriend)!);
  }
  const matrixOpKast = (M: Map<string, Mat>, b: Blok3D): Mat => M.get(b.volgt ?? b.id) ?? M.get(plaatVan.get(b.id) ?? "") ?? EENHEID;
  if (kast && (c.r.scharnieren?.length ?? 0) > 0 && s.verbinding === "lijm") {
    plat = platteKast(rest.filter((b) => kast.blokken.includes(b.id)), c.r.linnenScharnieren ?? []);
    rest = rest.map((b) => transformeer(b, matrixOpKast(plat!, b)));
    actieOpKast = actie.map((b) => transformeer(b, matrixOpKast(plat!, b)));
  }
  const eind = plat ? actieOpKast : actie;
  // H27.31, TO1 (0.9.6, stap E; V593): het deksel van de basis toren gaat over de toren heen, niet "in een vak"
  if (s.verbinding === "schuif" && !dekselOpToren) {
    // HM4d (plan 0.8.1, P8): staat een deel aan een scharnier (dekselbak, klep, deur) dicht vóór het vak, dan staat
    // het in deze stap open: de lade schuift door geen plaat
    if (!plat && (c.r.scharnieren?.length ?? 0) > 0 && ladeGeblokkeerd(c, eind, rest)) {
      const open = standVan(c.r, { open: 1, lades: {}, deksel: 0, scharnieren: tafelHoeken(c.r, c.kantel?.rechtop ?? c.alle) }, c.kantel?.rechtop ?? c.alle)
        .map((b) => (c.kantel ? transformeer(b, c.kantel.M) : b))
        .filter((b) => zicht.has(b.id));
      const [a2, r2] = [open.filter((b) => actieIds.has(b.id)), open.filter((b) => !actieIds.has(b.id))];
      if (!ladeGeblokkeerd(c, a2, r2)) {
        const lijst = schuiven(c, uit, a2, r2, naam);
        if (lijst) return lijst;
      }
      // MG20 (bouwplan 0.8.7, stap G, matrix): de basis magneet: K4 hangt voor de opening van de lade. Staat met alles
      // open een deurtje of klep in de weg, dan alleen de kast open (de andere delen aan een scharnier blijven dicht)
      const kastOd = c.onderdelen.find((x) => x.soort === "kast");
      if (kastOd) {
        const hoeken = tafelHoeken(c.r, c.kantel?.rechtop ?? c.alle);
        const vanKast = Object.fromEntries(Object.entries(hoeken).filter(([id]) => (c.r.scharnieren ?? []).find((x) => x.id === id)?.blokken.some((b) => kastOd.blokken.includes(b))));
        if (Object.keys(vanKast).length) {
          const kastOpen = standVan(c.r, { open: 0, lades: {}, deksel: 0, scharnieren: vanKast }, c.kantel?.rechtop ?? c.alle)
            .map((b) => (c.kantel ? transformeer(b, c.kantel.M) : b))
            .filter((b) => zicht.has(b.id));
          const [a3, r3] = [kastOpen.filter((b) => actieIds.has(b.id)), kastOpen.filter((b) => !actieIds.has(b.id))];
          if (!ladeGeblokkeerd(c, a3, r3)) {
            const lijst = schuiven(c, uit, a3, r3, naam);
            if (lijst) return lijst;
          }
        }
      }
    }
    const lijst = schuiven(c, uit, eind, rest, naam);
    if (lijst) return lijst;
  }
  // HM2: geen vrije baan voor het hele actiedeel, maar bestaat het uit losse stukken (D2: de middendriehoek onder en
  // boven de romp), dan elk stuk apart, in de volgorde van onder naar boven
  // LK1, B10 (0.9.5, stap F): de ladeplank onder een strook komt door de opening (`open`, alleen dan)
  const heel = onderKlep ?? vrijeBaan(eind, rest, s.open);
  // (V766, 0.9.7: ook als er toevallig een baan is voor het geheel (D2 met karton van 2,5 en dikker, of 80 diep): komt een los stuk
  // van onderen, dan elk stuk apart; anders komen beide middendriehoeken in één keer, en de onderste ligt op de tafel)
  const stukken = "fout" in heel || (herzien(c.r) && s.verbinding === "lijm") ? losseStukken(eind) : [eind];
  const perStuk = "fout" in heel || (stukken.length > 1 && stukken.some((x) => vanOnder(x, rest)));
  const groepen = perStuk ? stukken : [eind];
  if ("fout" in heel && groepen.length < 2) throw new Error(`HM2: ${heel.fout} voor ${s.id}`);
  const geplaatst: Blok3D[] = [];
  for (const [gi, groep] of groepen.entries()) {
    const later = groepen.slice(gi + 1).flat();
    const restG = [...rest, ...geplaatst];
    // V766 (0.9.7, stap C2; HM1, HM2a, BC2b): komt een los stuk van onderen tegen het werkstuk (de middendriehoek onder de romp van
    // D2), dan gaat het werkstuk eerst om: de lijm, het plaatsen en het gewicht zijn dan boven. Op de tafel is de onderkant niet te
    // zien en kan er geen gewicht op. Om de as van voor naar achter (z): de voorkant blijft voor, zoals de kubus (BT11) toont
    if (herzien(c.r) && groepen.length > 1 && vanOnder(groep, restG)) {
      const om = opZijnKop([...restG, ...groep]);
      const [restO, groepO] = [om.slice(0, restG.length), om.slice(restG.length)];
      const draai = (sleutel: string, blokken: Blok3D[], naast: Blok3D[]) => {
        const h = omhulling(blokken);
        const y = (h.min[1] + h.max[1]) / 2;
        uit.voeg({ soort: "omdraaien", zin: zin(sleutel, {}, { actie: gastNaam }), noemt: [gastNaam], delen: [...delenVan(blokken, () => "actie"), ...delenVan(naast, () => "rest")], symbolen: [{ soort: "omdraaien" }], pijlen: [{ soort: "draai", van: [h.min[0], y, h.max[2] + 5], naar: [h.max[0], y, h.max[2] + 5], tekst: "180°" }] });
      };
      // (KD-L4: het beeld toont de stand vóór het draaien, zoals elk beeld "Draai om")
      draai("beeld.omdraaien", restG, klaarNaast([later, groepO], restG));
      const n = uit.lijst.length;
      plaatsGroep(groepO, restO, later.length ? opzij(later, [...restO, ...groepO]) : [], undefined, opsomming(groep.map((b) => b.id)));
      for (const b of uit.lijst.slice(n)) b.omgedraaid = true;
      geplaatst.push(...groep);
      draai("beeld.draaiTerug", [...restG, ...groep], later.length ? opzij(later, [...restG, ...groep]) : []);
      continue;
    }
    const wachtend = later.length ? opzij(later, [...restG, ...groep]) : [];
    plaatsGroep(groep, restG, wachtend, gi === 0 && !perStuk && !("fout" in heel) ? heel : undefined, groepen.length > 1 ? opsomming(groep.map((b) => b.id)) : undefined);
    geplaatst.push(...groep);
  }
  function plaatsGroep(eind: Blok3D[], rest: Blok3D[], wachtend: Blok3D[], vast?: { weg: Vec3; afstand: number }, stuk?: string): void {
    // HM2a, BC11: bij losse stukken noemt de zin de codes van het stuk (geen twee gelijke zinnen)
    const zin = (sleutel: string, w: Record<string, string | number> = {}, s: Record<string, string> = {}) => {
      if (!stuk) return zinR(sleutel, w, s);
      const { actie: _a, ...rest0 } = s;
      void _a;
      return zinR(sleutel, { ...w, actie: stuk }, rest0);
    };
    // LK1, GV3 (herstel na de controle van stap G, P2, G-11): de mal onder elke ladeplank, met haar hoogte in het beeld
    const mallen = ladeplankMallen(c, eind, naam);
    // (stap H, paginacontrole: komt de bovenplaat in hetzelfde beeld, dan noemt de zin haar ook; zij heeft geen mal)
    const metBoven = mallen.length > 0 && eind.some((z) => c.r.modulair?.ladeplanken?.some((lp) => lp.blok === z.id && lp.soort === "boven"));
    const leg = mallen.length > 0 && naam === "lid.legplank";
    const planken = leg ? (mallen.length > 1 ? "legplanken" : "legplank") : herzien(c.r) && mallen.length > 1 ? "ladeplanken" : "ladeplank";
    // O-096-76 (V784): de bovenplaat heeft dezelfde code als de ladeplanken (V452): haar naam staat erbij
    const bovenplaat = herzien(c.r) && metBoven ? eind.filter((z) => c.r.modulair?.ladeplanken?.some((lp) => lp.blok === z.id && lp.soort === "boven")).map((z) => ({ blokken: [z.id], rol: "bovenplaat" })) : [];
    const baan = vast ?? vrijeBaan(eind, rest, s.open);
    if ("fout" in baan) throw new Error(`HM2: ${baan.fout} voor ${s.id}`);
    const begin = verplaats(eind, maal(baan.weg, baan.afstand));
    const naar = maal(baan.weg, -1);
    // KP4 (bouwplan 0.8.6): een klep: de lijm op de rug van de scharniersteun (zoals de uitleg zegt), die tegen de wand
    // komt; geen aanslagmaat (de steun staat tegen de wand)
    const klepKs = s.klep?.scharniersteun?.code;
    // DT5 (bouwplan 0.8.6, stap J): een bekleed deel tegen een beklede wand (de aanslag van een deurtje) raakt het karton
    // niet: de spleet is het papier van beide (2p), zoals bij de scharniersteun van een klep (KP4). Zonder contact op
    // 0,1 mm zoekt een lijmverbinding eerst een strook waar het deel op ligt (het binnenlinnen van een ander deurtje op
    // dezelfde stijl: de lijm komt op het linnen), dan het contact op 1 mm: alleen tegen een wand (een staand vlak, niet
    // tegen wat scharniert, zoals het deurtje zelf) en alleen de grootste richting (zoals de klep, KP4).
    const strak = klepKs ? klepContact(eind, rest, klepKs) : contactVlakken(eind, rest);
    // KP3, KP4 (stap M, blinde lezer M, 014): de zin noemt de wand van de scharniersteun ("tegen de achterwand"), of het
    // schot als de steun daartegen staat; de lezer zocht de steun bij het schot
    const opSchot = strak.length > 0 && strak.every((k) => rest.find((z) => z.id === k.gastheer.blok)?.groep === "schot");
    // (zonder kant: het scharnier achter, de standaard, KP3)
    const klepWand = opSchot ? "wand.schot" : `wand.${s.klep?.kant ?? "achter"}`;
    const beweegt = new Set((c.r.scharnieren ?? []).flatMap((x) => x.blokken));
    const opStrook = () => {
      const l = contactVlakken(eind, rest, true);
      return l.length ? l : wandContact(eind, rest.filter((b) => !beweegt.has(b.id)));
    };
    // HM7, H4 (0.9.7, stap C2; V776; HZ2): een deel dat tussen vier wanden in de bak komt (de kraag): de lijm komt op de wanden
    // (de speling van het papier zit ertussen, dus geen contact op 0,1 mm), en de zin zegt "in", niet "op" (de uitleg van de stap)
    // (alleen een deel met staande wanden: een liggende plaat ligt op haar vlak, ook als zij rondom iets raakt: de middendriehoek van D2)
    const staand = eind.some((z) => z.max[1] - z.min[1] > Math.min(z.max[0] - z.min[0], z.max[2] - z.min[2]) + 0.5);
    const wandLijm = herzien(c.r) && s.verbinding === "lijm" && !klepKs && staand ? contactVlakken(eind, rest, false, 1.5).filter((k) => Math.abs(k.normaal[1]) < 0.5) : [];
    const tussenWanden = new Set(wandLijm.map((k) => k.normaal.map(Math.round).join())).size >= 4;
    // H4 (V849): de beklede binnenbodem van de Kraagdoos ligt plat op de bodem, tussen de vier wanden: "in", met de lijm op de
    // bodem; de 0,5 rondom is speling (de uitleg noemt haar), geen maat om op af te tekenen
    const inBodem = s.id === "binnenbodemInBak";
    const contact = tussenWanden ? wandLijm : strak.length || klepKs || s.verbinding !== "lijm" ? strak : opStrook();
    // DT5 (blinde lezer J): de aanslag van een deurtje: de maat is wat voor de opening uitsteekt (5), niet de afstand tot
    // de voorrand van de bak
    const deurAanslag = naam === "lid.aanslag" ? opening5(eind, rest.filter((b) => !beweegt.has(b.id))) : undefined;
    // (LO1, V598: de tussenbodem van de ladetoren ligt op zijn mal; de mal geeft de maat)
    // (V822: de legplank ligt op de achterwand: haar plaats volgt uit de mal, niet uit de dikte van die wand)
    const maten = klepKs || tussenWanden || inBodem || leg || naam === "lid.ladetorenTussenbodem" ? [] : deurAanslag ? [deurAanslag] : aanslagen(eind, rest, contact.map((k) => k.gastheer.blok), c.gekanteld);
    const lijm = s.verbinding === "lijm" || s.verbinding === "inzet";
    /** De rug van de scharniersteun (het contactvlak van het actiedeel) op deze blokken. */
    const rugOp = (blokken: Blok3D[]) =>
      contact.flatMap((k) => {
        const z = blokken.find((x) => x.id === k.actie.blok);
        const v = z ? vlakkenVan(z).find((f) => f.index === k.actie.index) : undefined;
        return z && v ? [{ blok: z.id, index: v.index, punten: v.punten }] : [];
      });
    if (lijm && s.verbinding === "lijm" && klepKs) {
      // V77 (besluit na stap F, stap M2): naast de doos in dezelfde stand als in het plaatsbeeld (een halve slag leek een
      // kwart slag); de rug met de lijm is dan van achteren te zien: de camera waarin het doel te zien is (KH4a)
      const naast = opzij([...eind, ...wachtend], rest);
      const a = uit.voeg({ soort: "lijmen", zin: zin("beeld.klepLijm", { code: klepKs }), noemt: [klepKs], delen: [...delenVan(rest, () => "rest"), ...delenVan(naast, () => "actie")], symbolen: [{ soort: "lijm" }] });
      a.lijm = rugOp(naast);
      a.doel = a.lijm.map((l) => ({ blok: l.blok, index: l.index }));
      a.vanBinnen = true;
      // V77 (stap M2): van achteren gezien: de camera kijkt op de rug (D-3, kijkNaar)
      const rug = a.lijm[0] ? naast.find((z) => z.id === a.lijm[0]!.blok) : undefined;
      a.kijkOp = (rug && vlakkenVan(rug).find((f) => f.index === a.lijm[0]!.index)?.normaal) ?? [0, 0, -1];
    } else if (lijm && s.verbinding === "lijm") {
      // HM7 a: lijm op het contactvlak van de gastheer; N39: het deel dat de lijm krijgt is het actiedeel (W10, punt 3)
      // MG23 (bouwplan 0.8.7, blinde lezer K-1, besluit STOP 3): het magneetvlak ligt op zijn steun, met het papier van
      // beide ertussen (geen contact op 0,1 mm). De lijm komt op de bovenkant van de magneetsteun, niet op de smalle
      // strook tegen de wand: het contact op 1 mm met een vlak dat naar boven wijst. De steun is het actiedeel (N39,
      // BC21); de contour dekt in het beeld de strook van 2 mm af: daarom de loep (BC25: zij toont het actiedeel).
      const opSteun = s.id.startsWith("magneetvlakPlaatsen.") || s.opRand /* 27.35, KL1: de bodem op de rand, met het papier van beide ertussen */ ? contactVlakken(eind, rest, false, 1).filter((k) => k.normaal[1] > 0.999) : [];
      const lijmOp = opSteun.length ? opSteun : contact;
      const a = uit.voeg({ soort: "lijmen", zin: zin("beeld.lijmOp", {}, { gastheer: gastNaam, actie: naam }), noemt: [gastNaam, naam], delen: [...delenVan(rest, (b) => (lijmOp.some((k) => k.gastheer.blok === b.id) ? "actie" : "rest")), ...delenVan(stuk && herzien(c.r) ? klaarNaast([wachtend, eind], rest) : opzij([...eind, ...wachtend], rest), () => "rest")], symbolen: [{ soort: "lijm" }] });
      a.lijm = lijmOp.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: opSteun.length ? overlapRechthoek(k.actie.punten, k.gastheer.punten) : tussenWanden ? opGastheer(k) : lijmOpVlak(k) }));
      a.doel = lijmOp.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
      // N39, V781, V928 (0.9.7, stap G, blinde lezer G-28): een smalle lijmbaan (de wanden van de dekselbak op K3) heeft de contour om de
      // lijm: om de hele plaat was hij even breed als de baan, en bedekte hij haar (alleen op een liggende plaat: een baan op een wand
      // kan achter een deel liggen en heeft dan de streeplijn van PH-10)
      const smalleBaan = (q: Vec3[]) => { const h = [0, 1, 2].map((i) => Math.max(...q.map((p) => p[i]!)) - Math.min(...q.map((p) => p[i]!))).sort((x, y) => y - x); return h[1]! < SMALLE_BAAN; };
      if (herzien(c.r) && !opSteun.length && a.lijm.length && lijmOp.every((k) => k.normaal[1] > 0.999) && a.lijm.every((l) => l.punten && smalleBaan(l.punten))) a.omtrekLijm = true;
      // K-1: de bovenkant van de steun is 2 mm breed: een loep op een stuk van 6 mm van de eerste lijmstrook
      if (opSteun.length && a.lijm[0]?.punten) a.loepPunten = stukVan(a.lijm[0].punten, 6);
      // V914 (N39, N40, V781): op de smalle bovenrand van wanden (de platen BP van D7): de contour om de lijm en een loep op een stuk
      // ervan, zoals bij het dek op zijn steunen (D-5): op de schaal van het beeld is een rand van 2 mm bijna niet te zien (een magneetsteun heeft
      // hierboven al haar eigen loep: K-1)
      const lang = (q: Vec3[]) => Math.max(...q.map((p, i) => Math.hypot(...plus(p, maal(q[(i + 1) % q.length]!, -1)))));
      const strook = a.lijm.map((l) => l.punten ?? []).filter((q) => q.length === 4).sort((p, q) => lang(q) - lang(p))[0];
      const smal = (q: Vec3[]) => q.length === 4 && Math.min(Math.hypot(...plus(q[1]!, maal(q[0]!, -1))), Math.hypot(...plus(q[2]!, maal(q[1]!, -1)))) < SMALLE_BAAN;
      if (herzien(c.r) && !opSteun.length && strook && lijmOp.every((k) => k.normaal[1] > 0.999) && a.lijm.every((l) => smal(l.punten ?? [])) && eind.every((z) => z.max[1] - z.min[1] < 5)) {
        Object.assign(a, { omtrekLijm: true, loepPunten: stukVanStrook(strook, 10), loepAantal: a.lijm.length });
      }
      // DT5, KH5a (MR25): de lijm voor de aanslag komt binnen in de bak, tegen de wand: een wand die hem bedekt, is laag
      // afgesneden, zoals bij een steun
      if (herzien(c.r) && (!strak.length || tussenWanden)) Object.assign(a, { inBak: true, vanBinnen: true });
      // V354 (blinde lezer 0.9.3; SF2): de geleiders van een schuifdeksel komen binnen tegen de wand: de lijm
      // ligt op de binnenkant, dus ook van binnen gezien (eerst zag de lezer de buitenkant van de wand)
      if (s.id.startsWith("geleidersPlaatsen.")) {
        Object.assign(a, { inBak: true, vanBinnen: true });
        const l = a.lijm[0];
        const z = l ? rest.find((x) => x.id === l.blok) : undefined;
        const n = z && l ? vlakkenVan(z).find((f) => f.index === l.index)?.normaal : undefined;
        if (n) a.kijkOp = n;
      }
    }
    // LK1, GV3, HM7 a (V783; 0.9.7, stap C2; PH-095-7): de lijm van een ladeplank komt op haar randen tegen de wanden: een
    // eigen beeld ervoor, met één plank (elke plank is gelijk) en een loep op de lijm op haar rand
    // (V855; O-097-17: ook bij de legplanken van een ladekast; de uitleg noemt die lijm)
    if (herzien(c.r) && mallen.length) plankLijm(eind, rest, naam);
    // HM7 b: erboven, richtlijnen, pijl, aanslagmaten
    // (TS3, BC12; 0.9.7, stap C2; V823: een schot met flappen dat korter is dan de bak: de zin noemt de maat tot de voorrand)
    // H11.2, SC6 c: de flappen van het schotpapier gaan mee met het schot en komen op de wanden
    const flappen = s.verbinding === "inzet" ? schotFlappen(c, eind) : [];
    const voor = maten.find((m) => m.naam === "voor");
    const achter = maten.find((m) => m.naam === "achter");
    // V913 (HM4, HM8): op een plaat van de open kast noemt de zin de randen (de spleet en de buitenrand), niet voor en achter: in de
    // dichte doos ligt K3 omgekeerd. De zin noemt de code van de plaat (TS3)
    const opKast = plat && (voor || achter) ? spleetVan(rest, contact.map((k) => k.gastheer.blok), kast!.blokken) : undefined;
    const kastPlaat = opKast ? naamOpTekening(c.alle, opKast.plaat) : "";
    const zinOpKast = () => {
      const [spleet, rand] = opKast!.voor ? [voor, achter] : [achter, voor];
      return zin(`beeld.plaats${spleet ? "Spleet" : ""}${rand ? "Rand" : ""}`, { plaat: kastPlaat, ...(spleet ? { spleet: g(spleet.waarde) } : {}), ...(rand ? { rand: g(rand.waarde) } : {}) }, { actie: naam });
    };
    const b = uit.voeg({
      soort: "plaatsen",
      zin: klepKs ? zin("beeld.klepPlaats", {}, { actie: naam, wand: klepWand }) : deurAanslag ? zin(s.delen[0]?.startsWith("schotten.") ? "beeld.aanslagPlaatsSchot" : "beeld.aanslagPlaats", { m: g(deurAanslag.waarde), code: eind[0]?.code ?? "" }) : tussenWanden || inBodem ? zin("beeld.inzet", {}, { actie: naam, gastheer: gastNaam }) : s.verbinding === "inzet" ? (achter ? zin("beeld.inzetAchter", { achter: g(achter.waarde) }, { actie: naam, gastheer: gastNaam }) : voor && flappen.length && herzien(c.r) ? zin("beeld.inzetFlappenVoor", { voor: g(voor.waarde) }, { actie: naam, gastheer: gastNaam }) : zin(flappen.length ? (herzien(c.r) ? "beeld.inzetFlappenLijm" : "beeld.inzetFlappen") : "beeld.inzet", flappen.length ? { f: g(SCHOT_FLAP) } : {}, { actie: naam, gastheer: gastNaam })) : opKast ? zinOpKast() : voor && achter ? zin("beeld.plaatsVoorAchter", { voor: g(voor.waarde), achter: g(achter.waarde) }, { actie: naam, gastheer: gastNaam }) : voor ? zin(herzien(c.r) && rest.some((z) => /^D[ZV]/.test(z.code)) ? "beeld.plaatsVoorDeur" /* V973 (0.9.7, stap H; H-23): de maat loopt tot de voorkant van de dichte deuren; met de romp ligt MD gelijk */ : "beeld.plaatsVoor", { voor: g(voor.waarde) }, { actie: naam, gastheer: gastNaam }) : achter ? zin("beeld.plaatsAchter", { achter: g(achter.waarde) }, { actie: naam, gastheer: gastNaam }) : zin("beeld.plaats", {}, { actie: naam, gastheer: gastNaam }),
      noemt: [naam, gastNaam],
      delen: [...delenVan(rest, (z) => (contact.some((k) => k.gastheer.blok === z.id) ? "gastheer" : "rest")), ...delenVan(wachtend, () => "rest"), ...delenVan(begin, () => "actie")],
      maten,
    });
    // G2-5 (0.9.7, stap G; V948): op een plaat van de open kast staat de spleet altijd in de loep en de buitenrand in het beeld zelf, op elke
    // kaart gelijk (bij de dekselbak van O3 stonden zij andersom: de 2 werd aan de buitenrand gelezen)
    const spleetMaat = opKast && herzien(c.r) ? (opKast.voor ? voor : achter) : undefined;
    if (spleetMaat) for (const m of b.maten) if (m === spleetMaat) Object.assign(m, { hoofd: true, blijftHoofd: true }); else delete m.hoofd;
    if (kastPlaat) b.codeNaast = [kastPlaat];
    // HS6, V125 (bouwplan 0.8.7): de scharniersteun ligt achter de klep; haar code staat er toch (naast de plaat)
    if (klepKs) b.codeNaast = [klepKs];
    // HS18 (blinde lezer F, stap F; zoals V125): de aanslag van een deurtje heeft altijd zijn code (AS1) in het beeld
    const aanslagCode = deurAanslag ? eind[0]?.code : undefined;
    if (aanslagCode) b.codeNaast = [aanslagCode];
    if (flappen.length) b.papier = flappen.map((p) => ({ ...p, ...(herzien(c.r) ? { lijm: true } : {}), punten: p.punten.map((q) => plus(q, maal(baan.weg, baan.afstand))) }));
    // SC6 c, H11.2 (V782; 0.9.7, stap C2; PH-095-16): de lijm op de flappen: in de zin, met arcering en met het teken
    if (flappen.length && herzien(c.r)) b.symbolen.push({ soort: "lijm" });
    // V43, D-7 (blinde lezer D, stap M2): schotten in een bak: dezelfde delen als bij aandrukken (de wanden laag
    // afgesneden, MR25), en de maat tot de wand als het schot niet in het midden van zijn vak staat
    if (herzien(c.r) && s.verbinding === "inzet") {
      b.snedeAls = "volgende";
      const wm = maten.length ? undefined : wandMaat(eind, rest);
      if (wm) {
        b.maten.push(wm);
        // TS3, BC12, O-097-5 (0.9.7, stap C2; V755): de zin noemt de maat tot de wand die in het beeld staat. (Staat er al een
        // schot, dan kan de maat van dat schot af gaan: dan blijft de zin zoals zij was)
        // (gaan er meer schotten tegelijk in, dan geldt de maat voor het schot dat het dichtst bij de wand komt: het eerste)
        const meer = new Set(eind.filter((z) => z.materiaal === "karton").map((z) => z.stuk ?? z.id)).size > 1;
        if (!rest.some((x) => x.groep === "schot")) b.zin = zin(meer ? "beeld.inzetEersteWand" : flappen.length ? "beeld.inzetFlappenWand" : "beeld.inzetWand", { w: g(wm.waarde) }, { actie: naam, gastheer: gastNaam });
      }
    }
    b.beweging = { actie: eind.map((z) => z.id), richting: naar, afstand: baan.afstand, begin: middenVan(begin), eind: middenVan(eind) };
    const vp = voorPunt(begin, naar);
    b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, naar), vast: "begin" });
    b.richtlijnen = richtlijnen(begin, eind, naar);
    // V915 (BT7, HS23): het deel hangt nog boven zijn plaats: de voetlijn toont waar het komt, en de maten tot de rand eindigen erop
    // (V947, L11-2: per los stuk; één rechthoek om drie losse steunen toonde geen enkele plaats)
    // (wat al in de bak staat, een schot of een inzet, raakt de gastheer niet en heeft er dus geen voetlijn)
    const laag = omhulling(eind).min[1];
    if (voor || achter) b.richtlijnen.push(...(herzien(c.r) ? losseStukken(eind).filter((x) => omhulling(x).min[1] < laag + 0.5) : [eind]).flatMap(voetlijn));
    // O-096-76 (V784): elke plank haar eigen pijl; de pijlen staan verspreid over de voorrand (geen nummer: BC40, HS28)
    if (herzien(c.r) && mallen.length && begin.length > 1) {
      const breed = Math.abs(naar[0]) > Math.abs(naar[2]) ? 2 : 0;
      b.pijlen = [...begin].sort((p, q) => p.min[1] - q.min[1]).map((z, i) => { const v = voorPunt([z], naar); v[breed] = z.min[breed] + ((z.max[breed] - z.min[breed]) * (i + 1)) / (begin.length + 1); return { soort: "recht" as const, van: v, naar: plus(v, naar), vast: "begin" as const }; });
    }
    if (mallen.length) {
      // (de mal staat al op de bodem; een plank die op een andere ladeplank komt, krijgt haar mal in het volgende beeld)
      // O-096-76 (V784): meer planken: de zin noemt het aantal planken en het aantal mallen (één onder elke plank)
      if (planken === "ladeplanken" || planken === "legplanken") b.noemt = [...(b.noemt ?? []), `rolkort.${planken}`];
      b.zin = zin(`beeld.${planken}OpMal${metBoven ? "Boven" : ""}`, { n: mallen.length, m: [...new Set(mallen.map((m) => g(m.hoogte)))].join(" / ") }, { actie: naam });
      // (V822, KH4: de mal ligt vóór de plank: deze beelden kiezen elk hun camera; "Zet … weer rechtop" toont de voorkant, zoals eerst)
      if (leg) Object.assign(b, { kiesZicht: true, buitenGroep: true });
      const eerste = mallen[0]!;
      b.delen.push(...delenVan([eerste.blok], () => "rest"));
      // (slot van stap G, blinde lezer G-29: de lezer kende het grijze strookje niet: het heeft nu zijn naam)
      b.namen = [...(b.namen ?? []), { blokken: [eerste.blok.id], rol: "mal" }, ...bovenplaat];
      // (komt de plank door de opening, dan dekt zij de voorkant van de mal af: de maat staat in het volgende beeld)
      // (O-096-76, V784: bij meer dan 4 platen lag de loep van die maat over de bovenste planken: de maat staat in de zin en in
      // het volgende beeld)
      if (Math.abs(baan.weg[1]) > 0.9 && eind.length <= 4) b.maten.push(eerste.maat);
      // V618 (nakijken): het beeld van het aandrukken kiest zijn eigen camera (achter het middendeel): zijn sneden horen niet in
      // dit beeld, anders ontbreken de achterwand en een zijwand die hier niets bedekken
      if (naam === "lid.ladetorenTussenbodem") delete b.snedeAls;
    }
    // HS23, BC37 (bouwplan 0.8.8; V233): de maat tot de wand begint op de plaats van het schot op de vloer; het
    // schot hangt erboven: een peillijn op de vloer (10 mm, dwars op de maat) waar het schot komt
    const wm = b.maten.find((x) => x.naam === "wand");
    if (wm) {
      const he = omhulling(eind);
      const eindAs = [0, 2].find((k) => Math.abs(wm.van[k]! - wm.naar[k]!) > 1e-9) ?? 0;
      const opSchot = [wm.van, wm.naar].find((q) => Math.abs(q[eindAs]! - he.min[eindAs]!) < 1e-6 || Math.abs(q[eindAs]! - he.max[eindAs]!) < 1e-6);
      // V916 (BT7): over de hele lengte van het schot (was 10 mm: een los streepje op de vloer)
      const langs = eindAs === 0 ? 2 : 0;
      if (opSchot) b.richtlijnen.push({ van: opSchot.map((w, i) => (i === langs ? he.min[langs]! : w)) as Vec3, naar: opSchot.map((w, i) => (i === langs ? he.max[langs]! : w)) as Vec3 });
    }
    // N39, N40, SC6 (0.9.7, stap C2; V772): de schotten in een bak van de Bakkentoren worden gelijmd (de tekst van de stap: "Lijm
    // eerst de doorlopende schotten"): de lijm op de bodem en de wanden (over het papier heen: 1,5 mm), met het kwastje, zoals het
    // beeld van de lagen het gaf. De modulaire toren blijft zoals zij is (V588)
    if (schotInBak && !inLagen(c.o)) {
      b.lijm = contactVlakken(eind, rest, "alle", 1.5).map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: lijmOpVlak(k) }));
      if (b.lijm.length) b.symbolen.push({ soort: "lijm" });
    }
    if (lijm && s.verbinding === "lijm") b.lijm = klepKs ? rugOp(begin) : tussenWanden ? [] : contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: lijmOpVlak(k) }));
    // HM7 c: op zijn plaats, aandrukken, drogen
    // HM7: schuiven zonder lijm (een deksel passen): c. op zijn plaats, zonder aandrukken en drogen
    if (s.verbinding === "schuif") {
      const op = uit.voeg({ soort: "schuiven", zin: dekselOpToren ? zin("beeld.zitOpToren", {}, { actie: naam }) : zin("beeld.zitOp", {}, { actie: naam, gastheer: gastNaam }), noemt: [naam], delen: [...delenVan(rest, () => "rest"), ...delenVan(wachtend, () => "rest"), ...delenVan(eind, () => "actie")], ...(c.stap.meetNa ? { symbolen: [{ soort: "meetNa" as const }] } : {}) });
      if (herzien(c.r)) {
        // BT6 (BC23): de handeling: het deel zit op zijn plaats (een pijl die op het deel eindigt, zoals bij een losse bak)
        const rug = voorPunt(eind, maal(naar, -1));
        op.pijlen.push({ soort: "recht", van: plus(rug, maal(naar, -1)), naar: rug, vast: "eind" });
      }
      return;
    }
    // H27, DR6 (bouwplan 0.8.6, hoofdstuk 7): dragende schotten: de zin en de maat noemen de hoogte (= de steun)
    const dragend = s.celRuimte ? c.r.modulair?.celRuimtes?.find((x) => x.segment === s.celRuimte && x.dragend) : undefined;
    // V917 (GV3, V822): legplanken op hun mallen: gewicht en drogen, niet wrijven (geen zigzagpijl en geen teken "aandrukken")
    const gewicht = leg && planken === "legplanken";
    // N39 (V785; 0.9.7, stap C2; O-096-73): alleen de scharniersteun is dan het actiedeel; met de klep mee in de actiekleur was
    // de steun niet van de klep te onderscheiden
    // KP4 (blinde lezer F): bij een klep druk je de scharniersteun tegen de wand, niet de klep (die ligt los)
    const cc = uit.voeg({ soort: "aandrukken", zin: klepKs ? zin("beeld.klepAan", { code: klepKs }, { wand: klepWand }) : dragend ? zin("beeld.schottenAanHoogte", { h: g(dragend.hs) }, { actie: naam }) : zin("beeld.aandrukken", {}, { actie: naam }), noemt: [klepKs ?? naam], delen: [...delenVan(rest, () => "rest"), ...delenVan(wachtend, () => "rest"), ...delenVan(eind, (z) => (!klepKs || !herzien(c.r) || z.id.startsWith(klepKs) ? "actie" : "rest"))], symbolen: [...(gewicht ? [] : [{ soort: "aandrukken" as const }]), ...(c.stap.drogen ? [{ soort: "drogen" as const, tekst: c.stap.drogen.sleutel.startsWith("drogen.kort") ? "10 min" : "24 u" }] : [])] });
    // HS6, V125 (blinde lezer B, 27c): ook bij het aandrukken noemt de zin de scharniersteun; haar code staat er
    if (klepKs) cc.codeNaast = [klepKs];
    // V274 (bouwplan 0.9, MT53): de klep zit met haar scharniersteun in de cel. Is zij in de camera van de groep geen
    // 60 % te zien als de geest afdekt (BC2b), dan kiest het beeld de camera waarin dat wel zo is (camera.ts).
    if (klepKs && herzien(c.r)) Object.assign(cc, { kiesCamera: true, actieTerug: eind.filter((z) => !z.id.startsWith(klepKs)).map((z) => z.id) });
    if (aanslagCode) cc.codeNaast = [aanslagCode];
    if (flappen.length) cc.papier = flappen;
    // G2-4 (0.9.7, stap G; V949): de punt van MD1 (D2) wijst naar de voorrand; die lag achter in het beeld, naast een naad die op haar leek:
    // de camera kijkt tegen die rand aan, in dit beeld (met de maat) en in het beeld ervoor
    const punt = maten.find((m) => m.inVolgende);
    if (herzien(c.r) && punt) b.kijkOp = cc.kijkOp = [0, 0, punt.naam === "voor" ? 1 : -1];
    // KH5a (BC2b), H27 MR25: schotten aandrukken gebeurt binnen in de bak: een wand die de schotten bedekt (2 × 2
    // vakken), is laag afgesneden in plaats van doorzichtig, zoals bij een steun en een losse bak
    // KP4 (bouwplan 0.8.6): een klep aandrukken ook (de scharniersteun zit in de cel, tegen de wand)
    // DT5: de aanslag van een deurtje ook (de lijm op het contact op 1 mm, binnen tegen de wand)
    if (herzien(c.r) && (s.verbinding === "inzet" || s.klep || (s.verbinding === "lijm" && !strak.length))) cc.inBak = true;
    if (herzien(c.r) && s.verbinding === "lijm" && !strak.length && !klepKs) cc.vanBinnen = true;
    if (mallen.length) {
      cc.delen.push(...delenVan(mallen.map((m) => m.blok), () => "rest"));
      if (leg) Object.assign(cc, { kiesZicht: true, buitenGroep: true });
      // LO3, V546 (0.9.6), BC39: met meer dan 2 mallen (4 of meer lades boven elkaar) krijgt alleen de onderste mal haar
      // naam: de namen van veel mallen boven elkaar vallen over elkaar en over de randen. Tot en met 2: zoals het was (G22)
      cc.namen = [...(cc.namen ?? []), ...(mallen.length > 2 ? mallen.slice(0, 1) : mallen).map((m) => ({ blokken: [m.blok.id], rol: "mal" })), ...bovenplaat];
      // LO1, V598 (0.9.6), BC2b: de tussenbodem zit diep in het middendeel: de camera waarin zij het best te zien is
      if (naam === "lid.ladetorenTussenbodem") Object.assign(cc, { kiesCamera: true, inBak: true, snijTotZicht: true });
      // V618 (nakijken): die camera staat achter het middendeel: de maat van de mal staat aan haar eind bij de wand die laag is
      // afgesneden (midden op haar voorkant viel zij achter de tussenbodem, en liep de maat in beeld over het bovenvlak)
      if (naam === "lid.ladetorenTussenbodem") for (const m of mallen) m.maat = { ...m.maat, van: [m.blok.min[0], m.blok.min[1], m.blok.min[2]], naar: [m.blok.min[0], m.blok.max[1], m.blok.min[2]] };
      cc.maten.push(...mallen.map((m) => m.maat));
      if (planken === "ladeplanken" || planken === "legplanken") cc.noemt = [...(cc.noemt ?? []), `rolkort.${planken}`];
      cc.zin = zin(`beeld.${planken}Aan${metBoven ? "Boven" : ""}`, { n: mallen.length, m: [...new Set(mallen.map((m) => g(m.hoogte)))].join(" / ") }, { actie: naam });
    }
    const top = middenVan(eind);
    const h = omhulling(eind);
    if (dragend) {
      // (aan het linker- of achtereind van het eerste schot, zoals de maat van een steun: daar kijkt de lezer)
      const z = eind[0]!;
      const langsX = z.max[0] - z.min[0] >= z.max[2] - z.min[2];
      const hoek: Vec3 = langsX ? [z.min[0], z.min[1], (z.min[2] + z.max[2]) / 2] : [(z.min[0] + z.max[0]) / 2, z.min[1], z.min[2]];
      cc.maten.push({ van: hoek, naar: [hoek[0], z.max[1], hoek[2]], waarde: dragend.hs, naam: "h", hoofd: true });
    }
    // V77 (besluit na stap F, stap M2; KP4, blinde lezer F): bij een klep druk je de scharniersteun tegen de wand: een
    // rechte pijl op zijn hoogte, loodrecht op de wand, met de punt op de binnenkant van de steun
    const ks = klepKs ? eind.find((z) => z.id.startsWith(klepKs)) : undefined;
    if (ks) {
      const m = middenVan([ks]);
      const rug = contact.map((k) => (k.actie.blok === ks.id ? vlakkenVan(ks).find((f) => f.index === k.actie.index) : undefined)).find((f) => f !== undefined);
      // (naar de wand: de normaal van de rug; zonder contact naar de achterwand, KP3)
      const n: Vec3 = rug ? rug.normaal : [0, 0, -1];
      const as = [0, 1, 2].reduce((a, i) => (Math.abs(n[i]!) > Math.abs(n[a]!) ? i : a), 0);
      const punt: Vec3 = [m[0], m[1], m[2]];
      punt[as] = n[as]! > 0 ? ks.min[as]! : ks.max[as]!;
      cc.pijlen.push({ soort: "recht", van: plus(punt, maal(n, -15)), naar: punt, vast: "eind" });
      return;
    }
    if (gewicht) return;
    // V918 (BT6): losse platen in één beeld (de twee platen BP van D7): op elke plaat een pijl; het midden van samen ligt ertussen
    for (const stuk0 of beide ? losseStukken(eind) : [eind]) {
      const hs = omhulling(stuk0);
      const m = beide ? middenVan(stuk0) : top;
      const bx = (hs.max[0] - hs.min[0]) * 0.2;
      cc.pijlen.push({ soort: "zigzag", van: [m[0] - bx, hs.max[1] + 6, m[2]], naar: [m[0] + bx, hs.max[1] + 6, m[2]] });
    }
  }
  /** LK1, GV3 (V783): "smeer lijm op de zijkanten en de achterkant": de onderste plank van de groep, naast de doos. */
  function plankLijm(eind0: Blok3D[], rest: Blok3D[], naam: string): void {
    // V855 (O-097-17): een legplank staat in deze stap op haar kant (de kast ligt op zijn rug, V516); naast de kast ligt zij plat,
    // zoals een ladeplank: een kwartslag terug, met de lijm op de randen die tegen de wanden en de achterwand komen
    const m0 = eind0[0]!.vorm?.matrix;
    const op = m0 ? matRichting(m0, [0, 1, 0]) : ([0, 1, 0] as Vec3);
    const terug = Math.abs(op[1]) > 0.999 ? EENHEID : draaiMat([0, 0, 0], [1, 0, 0], Math.sign(op[2]) * (-Math.PI / 2));
    const vlak = (n: Vec3): Vec3 => matRichting(terug, n).map((v) => Math.round(v * 1e6) / 1e6) as Vec3;
    const eind = terug === EENHEID ? eind0 : eind0.map((z) => transformeer(z, terug));
    const plank = [...eind].sort((p, q) => p.min[1] - q.min[1])[0]!;
    const contact = contactVlakken([eind0[eind.indexOf(plank)]!], rest, false, 1).map((k) => ({ normaal: vlak(k.normaal) })).filter((k) => Math.abs(k.normaal[1]) < 1e-6);
    if (!contact.length) return;
    // (de andere planken liggen eronder op de tafel, BC10; de bovenste is het actiedeel)
    const eronder = eind.filter((z) => z !== plank);
    const dikte = (z: Blok3D) => z.max[1] - z.min[1];
    const tafel = opzij([plank], rest)[0]!;
    const naast = verplaats([tafel], [0, eronder.reduce((n, z) => n + dikte(z), 0), 0])[0]!;
    let y = tafel.min[1];
    const stapel = eronder.flatMap((z) => {
      const op = verplaats([z], [(tafel.min[0] + tafel.max[0] - z.min[0] - z.max[0]) / 2, y - z.min[1], (tafel.min[2] + tafel.max[2] - z.min[2] - z.max[2]) / 2]);
      y += dikte(z);
      return op;
    });
    // (de normaal van de rand van de plank: tegen die van de wand in)
    const normalen = contact.reduce<Vec3[]>((l, k) => (l.some((n) => dot(n, k.normaal) < -0.999) ? l : [...l, maal(k.normaal, -1)]), []);
    // (de achterkant: de richting zonder tegenhanger, zoals de rand tegenover de opening)
    const achter = normalen.filter((n) => !normalen.some((m) => dot(m, n) < -0.999));
    const sleutel = normalen.length === 3 ? "" : "Rondom";
    const a = uit.voeg({
      soort: "lijmen",
      zin: eind.length > 1 && naam === "lid.legplank" && !sleutel ? zinR("beeld.legplankLijmElk") : eind.length > 1 ? zinR(`beeld.plankLijmElk${sleutel}`, { code: plank.code }) : zinR(`beeld.plankLijm${sleutel}`, {}, { actie: naam }),
      // (V855: de bodem en de bovenkant van de kast hebben ook de code P: de zin zegt "legplanken")
      noemt: [eind.length === 1 ? naam : naam === "lid.legplank" && !sleutel ? "rolkort.legplanken" : plank.code],
      delen: [...delenVan([...rest, ...stapel], () => "rest"), ...delenVan([naast], () => "actie")],
      symbolen: [{ soort: "lijm" }],
    });
    a.lijm = vlakkenVan(naast).filter((f) => normalen.some((n) => dot(n, f.normaal) > 0.999)).map((f) => ({ blok: naast.id, index: f.index, punten: f.punten }));
    a.omtrekLijm = true;
    // (de lezer ziet de achterkant met één zijkant: daar ligt de lijm; de loep toont hun hoek)
    a.vanBinnen = true;
    a.kijkOp = achter[0] ?? normalen[0]!;
    const rand = a.lijm.find((l) => dot(vlakkenVan(naast).find((f) => f.index === l.index)!.normaal, a.kijkOp!) > 0.999);
    if (rand?.punten) a.loepPunten = stukVanStrook(rand.punten, 10);
  }
  // HM4, 6.3: na het plaatsen op een platte kast: de kast dichtklappen; met een tweede scharnierlaag (de deksel
  // aan de rug) eerst een tussenbeeld op 90° (de rug rechtop, de deksel in het verlengde), dan helemaal dicht
  if (plat) {
    const kastIds = kast!.blokken;
    const tussenM = platteKast(dicht.filter((b) => kastIds.includes(b.id)), c.r.linnenScharnieren ?? [], 1);
    const tussen = dicht.filter((b) => !actieIds.has(b.id)).map((b) => transformeer(b, matrixOpKast(tussenM, b)));
    const tussenActie = actie.map((b) => transformeer(b, matrixOpKast(tussenM, b)));
    const anders = (a: Blok3D[], b: Blok3D[]) => a.some((x, i) => x.min.some((v, k) => Math.abs(v - b[i]!.min[k]!) > 0.01) || x.max.some((v, k) => Math.abs(v - b[i]!.max[k]!) > 0.01));
    const dichtRest = dicht.filter((b) => !actieIds.has(b.id));
    // (elke stand: de rest en het actiedeel, in dezelfde volgorde)
    const [s0, s1, s2] = [[...rest, ...eind], [...tussen, ...tussenActie], [...dichtRest, ...actie]];
    const standen = anders(s1, s0) && anders(s1, s2) ? [s0, s1, s2] : [s0, s2];
    for (let i = 0; i + 1 < standen.length; i++) {
      const [van0, naar0] = [standen[i]!, standen[i + 1]!];
      const beweegt = naar0.filter((z, j) => anders([z], [van0[j]!])).map((z) => z.id);
      const half = standen.length === 3 && i === 0;
      const d = uit.voeg({ soort: "dichtklappen", zin: zin(half ? "beeld.klapHalf" : "beeld.klapDicht", {}, { actie: lidVan(c, kast!.id) }), noemt: [lidVan(c, kast!.id)], delen: delenVan(naar0, (z) => (beweegt.includes(z.id) ? "actie" : "rest")) });
      const van = middenVan(van0.filter((z) => beweegt.includes(z.id)));
      const naar2 = middenVan(naar0.filter((z) => beweegt.includes(z.id)));
      d.pijlen.push({ soort: "boog", van, naar: naar2, via: plus(maal(plus(van, naar2), 0.5), [0, Math.hypot(van[0] - naar2[0], van[2] - naar2[2]) * 0.4, 0]) });
    }
  }
  return uit.lijst;
}

/** HM7 a: het actiedeel wacht naast de gastheer (rechts, 20 mm vrij), zodat de lijm te zien is. */
/**
 * KP4, MR2 (bouwplan 0.8.6): de lijm van een klep: alleen de scharniersteun, en alleen tegen de wand of het schot (de
 * grootste rug; de spleet is het papier van beide). Niet de klep op de steunen, niet de steun op de bodem.
 */
/**
 * DT5, V23: wat de aanslag voor de opening uitsteekt: het deel van de aanslag (langs de wand) waar geen karton van de
 * wand achter zit. De maatlijn bovenaan, op het vlak tegen de wand.
 */
function opening5(eind: Blok3D[], rest: Blok3D[]): BeeldMaat | undefined {
  const k = wandContact(eind, rest.filter((b) => b.materiaal === "karton"));
  if (!k.length) return undefined;
  const n = k[0]!.normaal;
  const as = Math.abs(n[2]) > 0.5 ? 0 : 2;
  const ha = omhulling(eind);
  const hw = omhulling(rest.filter((b) => k.some((x) => x.gastheer.blok === b.id)));
  const [laag, hoog] = [hw.min[as]! - ha.min[as]!, ha.max[as]! - hw.max[as]!];
  if (Math.max(laag, hoog) < 0.05) return undefined;
  const vlak = k[0]!.actie.punten[0]!;
  const punt = (w: number): Vec3 => [as === 0 ? w : vlak[0], ha.max[1], as === 2 ? w : vlak[2]];
  const [van, naar] = hoog >= laag ? [hw.max[as]!, ha.max[as]!] : [ha.min[as]!, hw.min[as]!];
  return { van: punt(van), naar: punt(naar), waarde: Math.round(Math.max(laag, hoog) * 10) / 10, naam: "aanslag", hoofd: true };
}

/** Het deel van twee liggende rechthoeken (y gelijk, zijden langs x en z) dat zij delen. */
function overlapRechthoek(a: Vec3[], b: Vec3[]): Vec3[] {
  const grens = (as: 0 | 2, f: (...n: number[]) => number, g: (...n: number[]) => number) => g(f(...a.map((p) => p[as])), f(...b.map((p) => p[as])));
  const [x0, x1, z0, z1] = [grens(0, Math.min, Math.max), grens(0, Math.max, Math.min), grens(2, Math.min, Math.max), grens(2, Math.max, Math.min)];
  const y = b[0]![1];
  return [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
}

/** V776: het lijmvlak op een staande wand: het vlak van het actiedeel, geknipt op het vlak van de gastheer. */
function opGastheer(k: Contact): Vec3[] {
  const b = k.gastheer.punten;
  return k.actie.punten.map((p) => p.map((w, i) => Math.min(Math.max(w, Math.min(...b.map((q) => q[i]!))), Math.max(...b.map((q) => q[i]!)))) as Vec3);
}

/**
 * N40 (V914): het lijmvlak: het vlak van het actiedeel, afgesneden op de omtrek van het vlak van de gastheer (ook een driehoek):
 * waar geen karton ligt, komt geen lijm. Ligt het er al helemaal op, dan blijft het zoals het was.
 */
export function lijmOpVlak(k: Pick<Contact, "actie" | "gastheer" | "normaal">): Vec3[] {
  const n = k.normaal;
  const om = k.gastheer.punten;
  const kruis = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const tot = (p: Vec3, q: Vec3): Vec3 => plus(q, maal(p, -1));
  const midden = maal(om.reduce<Vec3>((s, p) => plus(s, p), [0, 0, 0]), 1 / om.length);
  // (per rand van de gastheer: de richting naar binnen, in het vlak)
  const randen = om.flatMap((p, i) => {
    const r = kruis(n, tot(p, om[(i + 1) % om.length]!));
    const l = Math.hypot(...r);
    return l < 1e-9 ? [] : [{ p, r: maal(r, (dot(r, tot(p, midden)) < 0 ? -1 : 1) / l) }];
  });
  // (een vlak met een inham: niet zo af te snijden; dan zoals het was)
  if (randen.some((x) => om.some((q) => dot(x.r, tot(x.p, q)) < -0.01))) return k.actie.punten;
  if (k.actie.punten.every((q) => randen.every((x) => dot(x.r, tot(x.p, q)) > -0.05))) return k.actie.punten;
  const op = dot(n, om[0]!);
  let uit = k.actie.punten.map((q): Vec3 => plus(q, maal(n, op - dot(n, q))));
  for (const x of randen) {
    uit = uit.flatMap((a, i) => {
      const b = uit[(i + 1) % uit.length]!;
      const [da, db] = [dot(x.r, tot(x.p, a)), dot(x.r, tot(x.p, b))];
      const snij = da > 1e-9 !== db > 1e-9 && Math.abs(da - db) > 1e-9 ? [plus(a, maal(tot(a, b), da / (da - db)))] : [];
      return [...(da > 1e-9 ? [a] : []), ...snij];
    });
  }
  return uit.length >= 3 ? uit : k.actie.punten;
}

/** Het middelste stuk van `lengte` mm van een liggende strook, langs haar lange zijde. */
function stukVan(strook: Vec3[], lengte: number): Vec3[] {
  const as = Math.max(...strook.map((p) => p[0])) - Math.min(...strook.map((p) => p[0])) > Math.max(...strook.map((p) => p[2])) - Math.min(...strook.map((p) => p[2])) ? 0 : 2;
  const m = (Math.min(...strook.map((p) => p[as]!)) + Math.max(...strook.map((p) => p[as]!))) / 2;
  return strook.map((p) => p.map((w, i) => (i === as ? m + Math.sign(w - m) * Math.min(Math.abs(w - m), lengte / 2) : w)) as Vec3);
}

/** DT5: het contact op 1 mm tegen staande vlakken, in de richting met de grootste oppervlakte. */
function wandContact(eind: Blok3D[], rest: Blok3D[]) {
  const alle = contactVlakken(eind, rest, false, 1).filter((k) => Math.abs(k.normaal[1]) < 1e-6);
  const som = (n: Vec3) => alle.filter((k) => dot(k.normaal, n) > 0.999).reduce((x, k) => x + k.oppervlak, 0);
  const beste = alle.reduce<Contact | undefined>((x, k) => (!x || som(k.normaal) > som(x.normaal) ? k : x), undefined);
  return beste ? alle.filter((k) => dot(k.normaal, beste.normaal) > 0.999) : [];
}

function klepContact(eind: Blok3D[], rest: Blok3D[], code: string) {
  const alle = contactVlakken(eind.filter((z) => z.code === code), rest, false, 1).filter((k) => Math.abs(k.normaal[1]) < 1e-6);
  const som = (n: Vec3) => alle.filter((k) => dot(k.normaal, n) > 0.999).reduce((x, k) => x + k.oppervlak, 0);
  const beste = alle.reduce<Contact | undefined>((x, k) => (!x || som(k.normaal) > som(x.normaal) ? k : x), undefined);
  return beste ? alle.filter((k) => dot(k.normaal, beste.normaal) > 0.999) : [];
}

/** V766 (BT10): losse stukken klaar op de tafel naast het werkstuk, elk op de tafel en 20 mm uit elkaar. */
function klaarNaast(stukken: Blok3D[][], rest: Blok3D[]): Blok3D[] {
  const uit: Blok3D[] = [];
  for (const stuk of stukken) if (stuk.length) uit.push(...opzij(stuk, uit.length ? [...rest, ...uit] : rest));
  return uit;
}

function opzij(actie: Blok3D[], rest: Blok3D[]): Blok3D[] {
  const ha = omhulling(actie);
  const hr = omhulling(rest.length ? rest : actie);
  return verplaats(actie, [hr.max[0] + 20 - ha.min[0], hr.min[1] - ha.min[1], 0]);
}

/**
 * V43, D-7 (blinde lezer D, stap M2): staat een schot niet in het midden tussen de twee evenwijdige wanden (of schotten)
 * die tot op de vloer komen, dan de maat tot de dichtste, op de vloer, midden langs het schot. Anders undefined.
 */
export function wandMaat(actie: Blok3D[], rest: Blok3D[]): BeeldMaat | undefined {
  const h = omhulling(actie);
  const as = h.max[0] - h.min[0] <= h.max[2] - h.min[2] ? 0 : 2;
  const ander = as === 0 ? 2 : 0;
  const y = h.min[1];
  const ernaast = (b: Blok3D) => Math.min(b.max[ander], h.max[ander]) - Math.max(b.min[ander], h.min[ander]) > 1 && b.min[1] <= y + 1 && b.max[1] > y + 1;
  const laag = rest.filter((b) => ernaast(b) && b.max[as] <= h.min[as] + 0.05).map((b) => h.min[as] - b.max[as]);
  const hoog = rest.filter((b) => ernaast(b) && b.min[as] >= h.max[as] - 0.05).map((b) => b.min[as] - h.max[as]);
  if (!laag.length || !hoog.length) return undefined;
  const [dl, dh] = [Math.min(...laag), Math.min(...hoog)];
  if (Math.abs(dl - dh) <= 1) return undefined;
  const plek = (f: number) => {
    const m = h.min[ander] + (h.max[ander] - h.min[ander]) * f;
    const punt = (w: number): Vec3 => {
      const q: Vec3 = [0, y, 0];
      q[as] = w;
      q[ander] = m;
      return q;
    };
    return dl < dh ? { van: punt(h.min[as] - dl), naar: punt(h.min[as]) } : { van: punt(h.max[as]), naar: punt(h.max[as] + dh) };
  };
  // V916: bij het eind van het schot dat de lezer het best ziet (in het midden viel het eind achter de wand of op een hulplijn)
  return { ...plek(0.5), waarde: Math.round(Math.min(dl, dh) * 10) / 10, naam: "wand", hoofd: true, einden: [plek(0.88), plek(0.12)] };
}

/** V915 (BT7): de omtrek van een deel op zijn plaats: van één plaat haar onderkant (ook een driehoek), anders de rechthoek eromheen. */
function voetlijn(eind: Blok3D[]): Beeld["richtlijnen"] {
  const h = omhulling(eind);
  const y = h.min[1];
  const onder = eind.length === 1 ? vlakkenVan(eind[0]!).find((v) => v.normaal[1] < -0.999)?.punten : undefined;
  const p: Vec3[] = onder ?? [[h.min[0], y, h.min[2]], [h.max[0], y, h.min[2]], [h.max[0], y, h.max[2]], [h.min[0], y, h.max[2]]];
  return p.map((van, i) => ({ van, naar: p[(i + 1) % p.length]! }));
}

/** V913: op welke plaat van de open kast het deel komt, en of haar spleet aan de voorkant (+z) ligt; undefined bij geen of twee spleten. */
function spleetVan(rest: Blok3D[], gastheer: string[], kast: string[]): { plaat: string; voor: boolean } | undefined {
  const ids = [...new Set(gastheer)];
  const plaat = ids.length === 1 && kast.includes(ids[0]!) ? rest.find((b) => b.id === ids[0]) : undefined;
  if (!plaat) return undefined;
  const p = omhulling([plaat]);
  const buren = rest.filter((b) => kast.includes(b.id) && !b.volgt && b.materiaal === "karton" && b !== plaat).map((b) => omhulling([b])).filter((b) => b.min[0] < p.max[0] && b.max[0] > p.min[0]);
  const voor = buren.some((b) => b.min[2] >= p.max[2] - 0.05);
  const achter = buren.some((b) => b.max[2] <= p.min[2] + 0.05);
  return voor === achter ? undefined : { plaat: plaat.id, voor };
}

/** HM8: aanslagmaten: de afstand van het actiedeel tot de randen van de gastheer (voor, achter, links, rechts). */
function aanslagen(actie: Blok3D[], rest: Blok3D[], gastheer: string[], gekanteld = false): BeeldMaat[] {
  const g0 = rest.filter((b) => gastheer.includes(b.id));
  if (g0.length === 0) return [];
  const ha = omhulling(actie);
  const hg = omhulling(g0);
  const y = ha.min[1];
  const uit: BeeldMaat[] = [];
  const voor = hg.max[2] - ha.max[2];
  const achter = ha.min[2] - hg.min[2];
  // (V916: het midden van wat aan die kant ligt: bij een driehoek de punt, niet het midden van haar omhulling)
  const hoeken = actie.flatMap(hoekenVan);
  const midX = (z: number) => {
    const x = hoeken.filter((p) => Math.abs(p[2] - z) < 0.05).map((p) => p[0]);
    return x.length ? (Math.min(...x) + Math.max(...x)) / 2 : (ha.min[0] + ha.max[0]) / 2;
  };
  // V915 (V636 (2)): de plaatsen bij de twee einden, voor een maat die buiten de loep in het beeld zelf staat (camera.ts, `zetLoep`)
  const naast = (z: number, van: number, naar: number) => {
    const x = hoeken.filter((p) => Math.abs(p[2] - z) < 0.05).map((p) => p[0]);
    const [a, b] = [Math.min(...x), Math.max(...x)];
    return x.length && b - a > 20 ? [0.9, 0.1].map((f): { van: Vec3; naar: Vec3 } => ({ van: [a + (b - a) * f, y, van], naar: [a + (b - a) * f, y, naar] })) : [];
  };
  const maat = (z: number, van: number, naar: number, waarde: number, naam: string) => {
    const x = midX(z);
    const buiten = naast(z, van, naar);
    // V916 (SH3g): alleen de punt van een driehoek ligt aan die kant (MD1 van D2): de maat staat in het volgende beeld, op de bovenkant
    const breed = hoeken.filter((p) => Math.abs(p[2] - z) < 0.05).map((p) => p[0]);
    const punt = Math.max(...breed) - Math.min(...breed) < 20 && ha.max[0] - ha.min[0] >= 20;
    uit.push({ van: [x, y, van], naar: [x, y, naar], waarde: Math.round(waarde * 10) / 10, naam, ...(buiten.length ? { buitenLoep: buiten } : {}), ...(punt ? { inVolgende: { van: [x, ha.max[1], van], naar: [x, ha.max[1], naar] } } : {}) });
  };
  // KH2d (plan 0.8.1, P8): ligt de kast op zijn rug, dan loopt z langs de hoogte van de kast: de afstand langs z is
  // de hoogte van een vak, geen afstand tot de voor- of achterrand (d2 klein: "22 mm van de achterrand")
  if (!gekanteld && voor > 0.05 && voor < 30) maat(ha.max[2], ha.max[2], hg.max[2], voor, "voor");
  if (!gekanteld && achter > 0.05 && achter < 30) maat(ha.min[2], hg.min[2], ha.min[2], achter, "achter");
  // KH2b: de kast ligt op zijn rug: de afstand tot de achterwand is de hoogte boven de onderrand van de wanden
  const onder = ha.min[1] - hg.min[1];
  const mz = (ha.min[2] + ha.max[2]) / 2;
  if (gekanteld && onder > 0.05 && onder < 30) uit.push({ van: [ha.max[0], hg.min[1], mz], naar: [ha.max[0], ha.min[1], mz], waarde: Math.round(onder * 10) / 10, naam: "achter" });
  if (uit.length) uit[0]!.hoofd = true;
  void dot;
  return uit;
}

/**
 * HM4, HM6: lades vóór hun eigen vak, op de as van het vak; daarna helemaal in. Elke lade (en de tweede kap van D7,
 * `tegen`) in haar eigen richting; lades met dezelfde richting in één beeld. Zonder lade: undefined (gewoon plaatsen).
 */
function schuiven(c: ReceptContext, uit: Beelden, actie: Blok3D[], rest: Blok3D[], naam: string): Beeld[] | undefined {
  const inActie = new Set(actie.map((b) => b.id));
  const lades = (c.r.lades ?? []).filter((l) => [...l.blokken, ...(l.tegen ?? [])].some((id) => inActie.has(id)));
  if (lades.length === 0) return undefined;
  const delen: { blokken: Blok3D[]; r: Vec3; nr: string }[] = [];
  // LC8 (bouwplan 0.8.6): een lade in een cel van de modulaire doos (id = het pad van haar cel) heet naar haar vak (TS4)
  const celLade = (id: string) => c.r.modulair?.lades?.flatMap((x) => x.exemplaren).find((e) => e.pad === id);
  // KP2 (bouwplan 0.8.6): een dekseltje (beweging `dekseltje.<pad>`) ook; het wordt op de deksteunen gelegd, niet geschoven
  const celDekseltje = (id: string) => c.r.modulair?.kleppen?.flatMap((x) => x.exemplaren).find((e) => `dekseltje.${e.pad}` === id);
  // V336 (ronde 0.9.3): een valse bodem wordt op haar steunen gelegd (VZ2, zoals een dekseltje); een
  // schuifdeksel en een losse wand heten naar hun soort; het vak is dat van de cel (TS4), niet een getal uit het id
  const celKlep = (id: string) => c.r.modulair?.kleppen?.flatMap((x) => x.exemplaren).find((e) => `vals.${e.pad}` === id || `schuif.${e.pad}` === id);
  const vals = lades.every((l) => l.id.startsWith("vals."));
  const losseWand = lades.every((l) => l.id.startsWith("losseWand."));
  const dekseltjes = lades.every((l) => celDekseltje(l.id)) || vals;
  const kappen = lades.every((l) => l.tegen?.length);
  const wie = dekseltjes && !vals ? "lid.dekseltje" : naam;
  // LN1 (0.9.5): een lade in een losse bak schuift in een vak van die bak: de zin noemt de bak
  const gastIn = lades.map((l) => c.r.modulair?.lades?.find((x) => x.exemplaren.some((e) => e.pad === l.id))?.gastheer).find((x) => x && x !== "bak");
  const inBak = (sleutel: string) => (gastIn ? `${sleutel}In` : sleutel);
  // LK1, V443 (0.9.5, stap H; paginacontrole): bij lades boven elkaar aan dezelfde kant is "vak 1" niet genoeg: de zin noemt
  // ook het niveau, zoals het venster ("vak 1 · niveau 2"). Andere lades: zoals het was (G22)
  const exemplaren = (c.r.modulair?.lades ?? []).flatMap((x) => x.exemplaren.map((e) => ({ ...e, gast: x.gastheer })));
  const niveauVan = (blokken: Blok3D[]): string | undefined => {
    const hier = lades.filter((l) => l.vrijVanDeksel && blokken.some((b) => l.blokken.includes(b.id))).flatMap((l) => exemplaren.filter((e) => e.pad === l.id));
    if (!hier.some((e) => exemplaren.some((y) => y.vak === e.vak && y.kant === e.kant && y.gast === e.gast && y.niveau !== e.niveau))) return undefined;
    // LO3, V546 (0.9.6), TS1, BC22: met een vrij aantal lades boven elkaar: de niveaus op getal (10 na 9), en vier of
    // meer op een rij als een reeks ("1–7", zoals "B1–B4"): de zin blijft binnen 15 woorden. Tot en met 3: zoals het was
    const nrs = [...new Set(hier.map((e) => e.niveau))].sort((a, b) => a - b);
    const delen: string[] = [];
    for (let i = 0; i < nrs.length; ) {
      let j = i + 1;
      while (j < nrs.length && nrs[j] === nrs[j - 1]! + 1) j++;
      if (j - i >= 4) delen.push(`${nrs[i]}–${nrs[j - 1]}`);
      else delen.push(...nrs.slice(i, j).map(String));
      i = j;
    }
    return opsomming(delen);
  };
  // LO1, V598 (0.9.6): de lade onderin het middendeel van de ladetoren zit in geen cel: de zin noemt het middendeel
  const inMidden = lades.every((l) => l.id === MIDDEN_LADE);
  const metNiveau = (sleutel: string, nr: string, blokken: Blok3D[]): [string, Record<string, string>] => {
    if (inMidden) return [`${sleutel}Midden`, {}];
    const niveau = gastIn ? undefined : niveauVan(blokken);
    return niveau ? [`${sleutel}Niveau`, { nr, niveau }] : [inBak(sleutel), { nr }];
  };
  const metGast = (s: Record<string, string>) => (gastIn ? { ...s, gastheer: `gastheer.${gastIn}` } : s);
  const [leg, ligt] = vals ? ["beeld.valsLeg", "beeld.valsLigt"] : losseWand ? ["beeld.losseWandZak", "beeld.losseWandStaat"] : ["beeld.dekseltjeLeg", "beeld.dekseltjeLigt"];
  lades.forEach((l, i) => {
    const vak = celLade(l.id) ?? celDekseltje(l.id) ?? celKlep(l.id);
    const nr = vak ? String(vak.vak) : l.id.replace(/\D+/g, "") || String(i + 1);
    delen.push({ blokken: actie.filter((b) => l.blokken.includes(b.id)), r: l.richting, nr: l.tegen?.length ? "1" : nr });
    if (l.tegen?.length) delen.push({ blokken: actie.filter((b) => l.tegen!.includes(b.id)), r: maal(l.richting, -1), nr: "2" });
  });
  // wat bij geen lade hoort (een lusje), gaat mee met de lade die het raakt
  const raakt = (a: Blok3D, b: Blok3D) => [0, 1, 2].every((i) => a.max[i]! >= b.min[i]! - 0.05 && b.max[i]! >= a.min[i]! - 0.05);
  for (const b of actie.filter((x) => !delen.some((dl) => dl.blokken.includes(x)))) (delen.find((dl) => dl.blokken.some((x) => raakt(x, b))) ?? delen[0]!).blokken.push(b);
  // lades met dezelfde richting samen
  const groepen: { blokken: Blok3D[]; r: Vec3; nrs: string[] }[] = [];
  for (const dl of delen.filter((x) => x.blokken.length)) {
    const g0 = groepen.find((x) => dot(x.r, dl.r) > 0.999);
    if (g0) {
      g0.blokken.push(...dl.blokken);
      g0.nrs.push(dl.nr);
    } else groepen.push({ blokken: [...dl.blokken], r: dl.r, nrs: [dl.nr] });
  }
  const voorVan = groepen.map((gr) => {
    const h = omhulling(gr.blokken);
    const diepte = Math.abs(gr.r[0]) * (h.max[0] - h.min[0]) + Math.abs(gr.r[1]) * (h.max[1] - h.min[1]) + Math.abs(gr.r[2]) * (h.max[2] - h.min[2]);
    return { d: diepte + 15, voor: verplaats(gr.blokken, maal(gr.r, diepte + 15)) };
  });
  groepen.forEach((gr, i) => {
    const { d, voor } = voorVan[i]!;
    const nr = opsomming(gr.nrs);
    // de lades die al in zitten, staan in hun vak; de lades die nog komen, vóór hun vak
    const andere = groepen.flatMap((x, j) => (j < i ? x.blokken : j > i ? voorVan[j]!.voor : []));
    // V919 (H18.5, N15): een kap gaat over de doos heen, niet in een vak: een eigen zin en geen opening
    if (kappen) {
      const a = uit.voeg({ soort: "schuiven", zin: zin(gr.r[0] < 0 ? "beeld.kapLinks" : "beeld.kapRechts"), noemt: ["kap"], delen: [...delenVan(rest, () => "gastheer"), ...delenVan(andere, () => "rest"), ...delenVan(voor, () => "actie")] });
      a.beweging = { actie: gr.blokken.map((b) => b.id), richting: maal(gr.r, -1), afstand: d, begin: middenVan(voor), eind: middenVan(gr.blokken) };
      a.richtlijnen = richtlijnen(voor, gr.blokken, maal(gr.r, -1));
      const vl = voorPunt(voor, maal(gr.r, -1));
      a.pijlen.push({ soort: "recht", van: vl, naar: plus(vl, maal(gr.r, -1)), vast: "begin" });
      return;
    }
    const voorZin: [string, Record<string, string>] = dekseltjes || losseWand ? [leg!, { nr }] : metNiveau("beeld.schuifVoor", nr, gr.blokken);
    const a = uit.voeg({ soort: "schuiven", zin: zin(...voorZin, metGast({ actie: wie })), noemt: [wie], delen: [...delenVan(rest, () => "gastheer"), ...delenVan(andere, () => "rest"), ...delenVan(voor, () => "actie")], ...(losseWand ? {} : { vak: { punten: vakVoor(gr.blokken, gr.r), nummer: nr } }) });
    a.beweging = { actie: gr.blokken.map((b) => b.id), richting: maal(gr.r, -1), afstand: d, begin: middenVan(voor), eind: middenVan(gr.blokken) };
    // V336, MR25 (KH5a): een valse bodem en een losse wand gaan diep in hun vak: de wanden die ze bedekken, zijn laag afgesneden
    if (vals || losseWand) Object.assign(a, { inBak: true, vanBinnen: true });
    // HS6, V126 (bouwplan 0.8.7, blinde lezer M, 017): de deksteunen waarop het dekseltje komt, zijn onder het dekseltje
    // gestippeld te zien (hun bovenkant raakt de onderkant van het dekseltje)
    if (dekseltjes) {
      // (tot 1 mm eronder: papier en lijm)
      const onder = (z: Blok3D) => gr.blokken.some((x) => z.max[1] <= x.min[1] + 0.05 && z.max[1] >= x.min[1] - 1 && z.max[0] > x.min[0] + 0.05 && x.max[0] > z.min[0] + 0.05 && z.max[2] > x.min[2] + 0.05 && x.max[2] > z.min[2] + 0.05);
      for (const dl of a.delen) if (dl.rol !== "actie" && onder(dl.blok)) dl.doorzien = true;
    }
    // LC8 (bouwplan 0.8.6, blinde lezer E-7): de bekleding van de lade in een cel blijft te zien (KH5)
    // HS8, V57 (bouwplan 0.8.7): ook bij "lade passen" in de oudere templates
    if (inMidden || lades.some((l) => celLade(l.id)) || c.stap.samenvoeging?.startsWith("ladePassen")) a.papierMetActie = true;
    // V81, F-6 (blinde lezer F, stap M2): meer dekseltjes in één beeld: elk dekseltje zijn eigen doelvak met zijn nummer
    const eigen = dekseltjes ? delen.filter((dl) => dl.blokken.length && dot(dl.r, gr.r) > 0.999) : [];
    if (eigen.length > 1) {
      const [eerste, ...verder] = eigen.map((dl) => ({ punten: vakVoor(dl.blokken, gr.r), nummer: dl.nr }));
      a.vak = eerste;
      a.vakken = verder;
    }
    const vl = voorPunt(voor, maal(gr.r, -1));
    a.pijlen.push({ soort: "recht", van: vl, naar: plus(vl, maal(gr.r, -1)), vast: "begin" });
  });
  const nrs = groepen.flatMap((x) => x.nrs);
  const alle = opsomming(nrs);
  // LC8 (bouwplan 0.8.6, BC2b): een lade in de opening van een cel zit helemaal in de doos; wat je dan ziet en doet,
  // is het front (met het lusje). Per richting een beeld "helemaal in" en een beeld "loopt vrij" (half uit, zo verschilt
  // het van "helemaal in", BC11), met het front als actiedeel en zijn voorkant als doel (het papier erop hoort erbij).
  // Het front moet te zien zijn als de geest afdekt; anders komt er een beeld van achter bij (KH4).
  // HZ1, LC8 (0.9.7, stap C2; V758): ook "lade passen" van een oude kaart in de lijst HERZIEN (O3, O4, O5, D6): de lade zit
  // helemaal in de doos; alleen het front is te zien, en het laatste beeld controleert of zij loopt
  const oudeKaart = herzien(c.r) && !c.r.modulair && !!c.stap.samenvoeging?.startsWith("ladePassen");
  if (inMidden || lades.some((l) => celLade(l.id)) || oudeKaart) {
    groepen.forEach((gr, i) => {
      // Stap G (0.9.5, blinde lezer G-1; LN1, LC8): bij een lade met een nieuwe keuze van 0.9.5 stond de pijl op het lusje,
      // met een eigen contour: het las als "breng het lusje aan". Het lusje is dan geen actiedeel en de pijl duwt naast
      // het lusje tegen het front. Andere lades: zoals het was (G22)
      const isLusje = (b: Blok3D) => b.id.startsWith("lusje-");
      // V636 (1) (0.9.6, stap G, blinde lezer G-1): ook elke lade met een lusje in de toren, de zwenkdoos en de ladetoren (nieuwe vormen, ook hun losse rompen)
      const vorm096 = nieuweVorm096(c);
      // (V758: ook bij een oude kaart in de lijst HERZIEN)
      const nieuwe = gr.blokken.some(isLusje) && (vorm096 || oudeKaart || lades.some((l) => (l.vrijVanDeksel || l.naBak) && gr.blokken.some((b) => l.blokken.includes(b.id))));
      const front = new Set(frontBlokken(gr.blokken, gr.r).filter((b) => !nieuwe || !isLusje(b)).map((b) => b.id));
      const inLosseBak = lades.some((l) => l.naBak && gr.blokken.some((b) => l.blokken.includes(b.id)));
      const pijlOp = (blokken: Blok3D[]): Vec3 => {
        if (!nieuwe) return voorPunt(blokken, gr.r);
        const plaat = blokken.filter((b) => front.has(b.id));
        const h = omhulling(plaat);
        const dwars = [0, 2].find((i) => Math.abs(gr.r[i]!) < 0.5)!;
        const p = voorPunt(plaat, gr.r);
        p[dwars] = p[dwars]! + (h.max[dwars]! - h.min[dwars]!) / 4;
        return p;
      };
      const voorkant = (blokken: Blok3D[]) => blokken.filter((b) => front.has(b.id)).flatMap((b) => vlakkenVan(b).filter((f) => dot(f.normaal, gr.r) > 0.999).map((f) => ({ blok: b.id, index: f.index })));
      const rol = (b: Blok3D) => (front.has(b.id) ? "actie" : "rest");
      const andere = groepen.flatMap((x, j) => (j < i ? x.blokken : j > i ? voorVan[j]!.voor : []));
      const nr = opsomming(gr.nrs);
      const half = verplaats(gr.blokken, maal(gr.r, (voorVan[i]!.d - 15) / 2));
      // Slot van stap G (blinde lezer G-27): in een losse bak las de dichte lade als een los front. Zij steekt nog een stuk
      // uit (de zijden en de bodem zijn te zien) en de pijl duwt haar erin. Andere lades: zoals het was
      // (LO1, V598, 0.9.6: de lade onderin het middendeel ook: de open romp staat ernaast)
      const inVak = inLosseBak || inMidden ? verplaats(gr.blokken, maal(gr.r, Math.min(40, (voorVan[i]!.d - 15) / 3))) : gr.blokken;
      // LO1, V623 (0.9.6): in de ladetoren ligt het front van een lade met een lusje terug: de zin en het beeld zeggen hoever
      // (de uitleg van een stap staat niet op de pagina)
      // LO1, GP4, V628 (0.9.6; antwoord 3a bij STOP 2, O-096-47): ook de lade onderin het middendeel met een knop: haar front
      // ligt 9,5 achter de voorrand van het middendeel (V582), zodat de knop achter de dichte rompen blijft
      const terug = inMidden ? vormVan(c.r).ladeTerug?.(c.r) : (c.r.modulair?.lades ?? []).find((x) => x.exemplaren.some((e) => lades.some((l) => l.id === e.pad)))?.maten.terug;
      // (V770: drie of vier lades in één beeld, O5 en D2: de zin zegt "ze", niet "de lade")
      const samen = oudeKaart && gr.nrs.length > 1;
      const [sleutel, waarden] = metNiveau(terug ? "beeld.schuifTerug" : samen ? "beeld.schuifAlle" : "beeld.schuif", nr, gr.blokken);
      const inBeeld = uit.voeg({ soort: "schuiven", zin: zin(sleutel, terug ? { ...waarden, r: g(terug) } : waarden, metGast({ actie: wie })), noemt: [wie], delen: [...delenVan(rest, () => "rest"), ...delenVan(andere, () => "rest"), ...delenVan(inVak, rol)], ...(c.stap.meetNa && !inLosseBak ? { symbolen: [{ soort: "meetNa" as const }] } : {}) });
      inBeeld.doel = voorkant(inVak);
      inBeeld.zonderGeest = true;
      if (terug) {
        // (de maat ligt op de bovenrand van het bovenste front: van het front tot de voorrand van de wanden C)
        const k = [0, 1, 2].find((i) => Math.abs(gr.r[i]!) > 0.5)!;
        const dwars = k === 0 ? 2 : 0;
        const hoogste = inVak.filter((b) => front.has(b.id) && !isLusje(b)).sort((x, y) => y.max[1] - x.max[1])[0]!;
        const van: Vec3 = [...(gr.r[k]! > 0 ? hoogste.max : hoogste.min)];
        van[1] = hoogste.max[1];
        van[dwars] = hoogste.max[dwars];
        const naar: Vec3 = [...van];
        naar[k] = van[k]! + gr.r[k]! * terug;
        inBeeld.maten.push({ van, naar, waarde: terug, naam: "r", hoofd: true, opzij: [0, 1, 0] });
      }
      const f0 = pijlOp(inVak);
      inBeeld.pijlen.push({ soort: "recht", van: plus(f0, gr.r), naar: f0, vast: "eind" });
      const loopt = uit.voeg({ soort: "schuiven", zin: samen ? zin("beeld.ladesLopen") : zin(...metNiveau("beeld.ladeLoopt", nr, gr.blokken), metGast({ actie: wie })), noemt: [wie], delen: [...delenVan(rest, () => "rest"), ...delenVan(andere, () => "rest"), ...delenVan(half, rol)] });
      loopt.doel = voorkant(half);
      // LO1, V598 (0.9.6), BC2b: een open romp staat naast het front: hij is laag afgesneden (MR20)
      if (inMidden) for (const x of [inBeeld, loopt]) Object.assign(x, { inBak: true, snijTotZicht: true });
      loopt.zonderGeest = true;
      const f1 = pijlOp(half);
      loopt.pijlen.push({ soort: "heenEnTerug", van: f1, naar: plus(f1, gr.r) });
      // Stap G, tweede lezing (G-10, G-13): bij een lade in een losse bak (LN1) lazen de lussen van de bak en het lusje als
      // vulstrookjes om de speling te meten. Zij hebben nu hun naam, en "meet na" staat niet bij "helemaal in" (er is geen
      // maat; het beeld erna is de controle). Andere lades: zoals het was (G22)
      if (inLosseBak) for (const b of [inBeeld, loopt]) {
        const ids = (test: (z: Blok3D) => boolean) => b.delen.filter((d) => test(d.blok)).map((d) => d.blok.id);
        const lussen = ids((z) => z.groep === GROEP_LUS);
        const lusje = ids(isLusje);
        b.namen = [...(lussen.length ? [{ blokken: lussen, rol: "lus" }] : []), ...(lusje.length ? [{ blokken: lusje, rol: "lusje" }] : [])];
      }
    });
    // V758: gaan de lades naar meer dan één kant (de molenwiek, D6), dan komt elke lade eerst helemaal in haar vak vóór de
    // volgende begint, en kijkt de camera in alle drie de beelden tegen haar front aan (D-3)
    if (oudeKaart && groepen.length > 1) {
      const n = uit.lijst.length - 3 * groepen.length;
      const [voor, na] = [uit.lijst.slice(n, n + groepen.length), uit.lijst.slice(n + groepen.length)];
      groepen.forEach((gr, i) => [voor[i]!, na[2 * i]!, na[2 * i + 1]!].forEach((b) => (b.kijkOp = gr.r)));
      uit.lijst.splice(n, 3 * groepen.length, ...voor.flatMap((b, i) => [b, na[2 * i]!, na[2 * i + 1]!]));
    }
    return uit.lijst;
  }
  // V357 (PH-093-2): het klaar-beeld van een valse bodem en een losse wand (0.9.3) toont geen handeling meer: geen pijl
  // en geen actiecontour (een beeld "controleren", zoals WS4). Het doel (de bovenkant) houdt de camera en de geesten
  // (KH5a) zoals ze waren. HM6b geldt hier niet. Sinds 0.9.7 (stap C2; V806) ook het dekseltje: "Klaar" met een pijl
  // las als nog een handeling.
  const klaarLos = vals || losseWand || (dekseltjes && herzien(c.r));
  const inBeeld = uit.voeg({ soort: klaarLos ? "controleren" : "schuiven", zin: dekseltjes || losseWand ? zin(ligt, { nr: alle }, { actie: wie }) : kappen ? zin("beeld.kappenRaken") : nrs.length > 1 ? zin("beeld.schuifAlle", { nr: alle }, { actie: wie }) : zin("beeld.schuif", { nr: alle }, { actie: wie }), noemt: [kappen ? "kappen" : wie], delen: [...delenVan(rest, () => "rest"), ...delenVan(actie, () => (klaarLos ? "rest" : "actie"))], ...(c.stap.meetNa ? { symbolen: [{ soort: "meetNa" as const }] } : {}) });
  if (vals || losseWand) Object.assign(inBeeld, { inBak: true, vanBinnen: true });
  if (klaarLos) {
    inBeeld.doel = actie.flatMap((b) => vlakkenVan(b).filter((f) => f.normaal[1] > 0.999).map((f) => ({ blok: b.id, index: f.index })));
    return uit.lijst;
  }
  // HM6b (plan 0.8.1, P7, blinde lezer): het beeld "helemaal in" toont de handeling: per richting een pijl die op het
  // front van de lade eindigt, in de richting van het vak
  for (const gr of groepen) {
    const front = voorPunt(gr.blokken, gr.r);
    inBeeld.pijlen.push({ soort: "recht", van: plus(front, gr.r), naar: front, vast: "eind" });
  }
  return uit.lijst;
}

/**
 * LC8 (bouwplan 0.8.6): het front van een lade: de dunne plaat (≤ 3 mm in de richting `r`) die het verst in die
 * richting ligt, met het lusje. Zonder zo'n plaat: de hele lade. H27.23, DI1 (V311): een lade met een eigen dikte heeft
 * een front tot de grootste dikte van DIKTEN (4 mm); de grens is die dikte, zodat ook dat front het actiedeel is.
 */
export function frontBlokken(blokken: Blok3D[], r: Vec3): Blok3D[] {
  const proj = (b: Blok3D) => {
    const h = omhulling([b]);
    return { voor: Math.max(dot(h.min, r), dot(h.max, r)), dikte: Math.abs(dot([h.max[0] - h.min[0], h.max[1] - h.min[1], h.max[2] - h.min[2]], r)) };
  };
  // (GP4, bouwplan 0.8.6: de knop op het front hoort bij het front, zoals het lusje)
  const lusje = blokken.filter((b) => b.id.startsWith("lusje-") || b.groep === GROEP_KNOP);
  const romp = blokken.filter((b) => !lusje.includes(b));
  if (!romp.length) return blokken;
  const verst = Math.max(...romp.map((b) => proj(b).voor));
  const plaat = romp.filter((b) => proj(b).voor >= verst - 0.05 && proj(b).dikte <= Math.max(3, ...DIKTEN) + 1e-9);
  return plaat.length ? [...plaat, ...lusje] : blokken;
}

/** HM4d: raakt een lade op haar weg van vóór het vak naar haar plaats een ander blok? */
function ladeGeblokkeerd(c: ReceptContext, actie: Blok3D[], rest: Blok3D[]): boolean {
  const inActie = new Set(actie.map((b) => b.id));
  for (const l of c.r.lades ?? []) {
    for (const [ids, r] of [[l.blokken, l.richting], [l.tegen ?? [], maal(l.richting, -1)]] as [string[], Vec3][]) {
      const blokken = actie.filter((b) => ids.includes(b.id));
      if (blokken.length === 0 || !ids.some((id) => inActie.has(id))) continue;
      const h = omhulling(blokken);
      const diepte = Math.abs(r[0]) * (h.max[0] - h.min[0]) + Math.abs(r[1]) * (h.max[1] - h.min[1]) + Math.abs(r[2]) * (h.max[2] - h.min[2]);
      if (baanVrij(blokken, rest, r, diepte + 15)) return true;
    }
  }
  return false;
}

/** HM6: het vak: de voorkant van de lade in haar eindstand (een rechthoek loodrecht op de richting). */
function vakVoor(actie: Blok3D[], r: Vec3): Vec3[] {
  const h = omhulling(actie);
  const as = [0, 1, 2].reduce((a, i) => (Math.abs(r[i]!) > Math.abs(r[a]!) ? i : a), 0);
  const w = r[as]! > 0 ? h.max[as]! : h.min[as]!;
  const [u, v] = [0, 1, 2].filter((i) => i !== as) as [number, number];
  const p = (a: number, b: number): Vec3 => {
    const q: Vec3 = [0, 0, 0];
    q[as] = w;
    q[u] = a;
    q[v] = b;
    return q;
  };
  return [p(h.min[u]!, h.min[v]!), p(h.max[u]!, h.min[v]!), p(h.max[u]!, h.max[v]!), p(h.min[u]!, h.max[v]!)];
}

/**
 * 6.3 (bakkentoren, D5): bakken verlijmen per laag. De helften staan open (HM4); elke bak komt van boven of van de
 * open kant van zijn helft (HM2: vrije baan), in de volgorde van de lagen; eindstand = de hoogte uit `r.lagen` (y0).
 */
function lagenVerlijmen(c: ReceptContext, uit: Beelden, actieIds: Set<string>, zicht: Set<string>): Beeld[] {
  // H27.31, TO1 (0.9.6, stap E; V588): alleen de helften staan open; een klep of een deurtje ín een bak blijft dicht
  const inBak = Object.fromEntries((vormVan(c.r).scharnierenInRomp?.(c.r) ?? []).flatMap((voor) => (c.r.scharnieren ?? []).filter((q) => q.id.startsWith(voor)).map((q) => [q.id, 0])));
  const open = standVan(c.r, { open: 1, lades: {}, deksel: 0, scharnieren: { ...tafelHoeken(c.r, c.alle), ...inBak } }, c.alle).filter((b) => zicht.has(b.id));
  const lagen = [...(c.r.lagen ?? [])].sort((a, b) => a.y0 - b.y0);
  const geplaatst = new Set<string>();
  for (const laag of lagen) {
    const ids = new Set([...actieIds].filter((id) => vanLaag(laag.i, id)));
    const eind = open.filter((b) => ids.has(b.id));
    if (eind.length === 0) continue;
    let rest = open.filter((b) => !actieIds.has(b.id) || geplaatst.has(b.id));
    // HM2: de open kant van de helft: horizontaal van het midden van haar wanden naar het midden van de bak
    const helftIds = new Set(c.onderdelen.find((x) => x.id === `helft${laag.helft}`)?.blokken ?? []);
    // (de platen van karton; geen pen, lipje of strook)
    const wanden = rest.filter((z) => helftIds.has(z.id) && z.materiaal === "karton" && !z.volgt && Math.max(z.max[0] - z.min[0], z.max[2] - z.min[2]) >= 20 && z.max[1] - z.min[1] > Math.max(z.max[0] - z.min[0], z.max[2] - z.min[2]));
    // (het gemiddelde van de middens van de wanden, niet het midden van hun omhulling)
    const mw = wanden.length ? wanden.map((z) => middenVan([z])).reduce<Vec3>((a, p) => plus(a, maal(p, 1 / wanden.length)), [0, 0, 0]) : middenVan(eind);
    const mb = middenVan(eind);
    const som: Vec3 = [mb[0] - mw[0], 0, mb[2] - mw[2]];
    // daarna: van elke wand af (de bak glijdt langs de andere wand naar buiten)
    const vanWand = wanden.map((z): Vec3 => {
      const m = middenVan([z]);
      const dun = (z.max[0] - z.min[0]) < (z.max[2] - z.min[2]) ? 0 : 2;
      const v: Vec3 = [0, 0, 0];
      v[dun] = Math.sign(mb[dun]! - m[dun]!) || 1;
      return v;
    });
    // tot slot: horizontale richtingen om de open kant heen (stappen van 5°, de dichtste bij de open kant eerst)
    const basis = Math.atan2(som[2], som[0]);
    const rond = Array.from({ length: 36 }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (5 * Math.PI) / 180).slice(1).map((h): Vec3 => [Math.cos(basis + h), 0, Math.sin(basis + h)]);
    // HM2b (plan 0.8.1, P7, O5): het lipje met de pen en de lus zijn van linnen band: zij buigen opzij en sluiten de
    // baan van een bak niet af (bakkentoren-groot: de pen hangt voor de open kant van helft A, op de hoogte van laag 3)
    // Eerst een baan die ook de band vrij laat; alleen als die er niet is, telt de band niet mee.
    const hinder = rest.filter((z) => z.groep !== "band" && z.groep !== "pen");
    const kandidaten = [...(Math.hypot(...som) > 1e-6 ? [som] : []), ...vanWand, ...rond];
    let metBand = vrijeBaan(eind, rest, kandidaten);
    // O5, TO3, V614 (0.9.6, stap F): hangt de pen in de basis toren voor de hele open kant, dan buigt hij in dit beeld
    // opzij: de pen en zijn lipje een halve slag om de buitenrand van hun wand; de zin zegt het
    const opzijGebogen = "fout" in metBand && inHelften(c.o) ? pennenOpzij(rest, helftIds, middenVan(eind)) : undefined;
    if (opzijGebogen) {
      const b2 = vrijeBaan(eind, opzijGebogen, kandidaten);
      if (!("fout" in b2)) [metBand, rest] = [b2, opzijGebogen];
    }
    const buig = rest === opzijGebogen;
    const baan = "fout" in metBand ? vrijeBaan(eind, hinder, kandidaten) : metBand;
    if ("fout" in baan) throw new Error(`HM2: ${baan.fout} voor laag ${laag.i}`);
    const begin = verplaats(eind, maal(baan.weg, baan.afstand));
    const naar = maal(baan.weg, -1);
    // H17.5: de bak zit met speling in zijn helft; het lijmvlak is de wand of bodem die hij (bijna) raakt
    const contact = contactVlakken(eind, rest, false, 1.5);
    // HS7, V864 (0.9.7, stap E): de naam van de helft als sleutel, zodat het Engels "half A" zegt (was "into helft A")
    const helft = `lid.helft${laag.helft}`;
    // BC10: de bakken die nog komen, staan als stapel naast het werkstuk (rechts, 20 mm vrij)
    const wachtend = stapelNaast(herzien(c.r), [...rest, ...begin], lagen.filter((x) => x.y0 > laag.y0).map((x) => open.filter((z) => actieIds.has(z.id) && vanLaag(x.i, z.id))));
    // HM4e (plan 0.8.1, P8): een bak die niet op de tafel staat, hangt aan de wanden van zijn helft. De zin en een
    // maat noemen de hoogte van zijn onderkant boven de tafel (de onderrand van de wanden).
    // (de helften staan gedraaid: de hoeken in de wereld, niet de omhulling van het blok)
    const hoeken = eind.filter((z) => z.materiaal === "karton").flatMap(hoekenVan);
    const onder = Math.min(...hoeken.map((p) => p[1]));
    const tafel = Math.min(...(wanden.length ? wanden : rest).flatMap(hoekenVan).map((p) => p[1]));
    // (een bak die op een plaat of op een andere bak rust, heeft geen maat nodig)
    const rust = contact.some((k) => k.normaal[1] > 0.5);
    const hoog = rust ? 0 : Math.round((onder - tafel) * 10) / 10;
    const b = uit.voeg({
      soort: "plaatsen",
      zin: hoog > 0.5 ? zin(buig ? "beeld.laagInHoogPen" : "beeld.laagInHoog", { n: laag.i, h: g(hoog) }, { helft }) : zin(buig ? "beeld.laagInPen" : "beeld.laagIn", { n: laag.i }, { helft }),
      noemt: [helft],
      delen: [...delenVan(rest, (z) => (contact.some((k) => k.gastheer.blok === z.id) ? "gastheer" : "rest")), ...delenVan(wachtend, () => "rest"), ...delenVan(begin, () => "actie")],
      symbolen: [{ soort: "lijm" }],
    });
    // O-096-74 (3), BC38 (V895; antwoord 13a iv van STOP 2): de andere bakken heten in dit beeld "bak 1", "bak 3", met het
    // nummer uit de zin, in plaats van de code van elke plaat; de bak van dit beeld en de helften houden hun codes
    if (herzien(c.r)) {
      const andere = lagen.filter((x) => x.i !== laag.i).map((x) => ({ i: x.i, ids: new Set(b.delen.filter((d) => d.rol !== "actie" && actieIds.has(d.blok.id) && vanLaag(x.i, d.blok.id)).map((d) => d.blok.id)) })).filter((x) => x.ids.size);
      b.delen = b.delen.map((d) => {
        if (!andere.some((x) => x.ids.has(d.blok.id))) return d;
        const { code: _code, ...zonder } = d;
        void _code;
        return zonder;
      });
      // V914 (vult V895 aan): ook de bak van dit beeld heeft haar naam uit de zin; haar codes blijven staan
      b.namen = [...(b.namen ?? []), { blokken: eind.map((z) => z.id), rol: "bakNr", nr: laag.i }, ...andere.map((x) => ({ blokken: [...x.ids], rol: "bakNr", nr: x.i }))];
    }
    b.lijm = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: lijmOpVlak(k) }));
    b.beweging = { actie: eind.map((z) => z.id), richting: naar, afstand: baan.afstand, begin: middenVan(begin), eind: middenVan(eind) };
    const vp = voorPunt(begin, naar);
    b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, naar), vast: "begin" });
    b.richtlijnen = richtlijnen(begin, eind, naar);
    // (de maat staat op de hoek van de bak die het verst van de wanden van zijn helft ligt: de open kant)
    if (hoog > 0.5) {
      const ver = (p: Vec3) => Math.hypot(p[0] - mw[0], p[2] - mw[2]);
      // V916 (HM4e, HS23): de maat staat op de wand van de helft, van de tafel tot de onderkant van de lijmbaan, aan haar open eind
      const banen = b.lijm.flatMap((l, i) => (Math.abs(contact[i]!.normaal[1]) < 0.5 ? (l.punten ?? []).filter((p) => Math.abs(p[1] - onder) < 0.05).map((p) => ({ van: [p[0], tafel, p[2]] as Vec3, naar: p, normaal: contact[i]!.normaal })) : []));
      banen.sort((p, q) => ver(q.naar) - ver(p.naar));
      if (banen.length) b.maten.push({ van: banen[0]!.van, naar: banen[0]!.naar, waarde: hoog, naam: "hoog", hoofd: true, einden: banen });
      else {
      const hoek = hoeken.filter((p) => p[1] < onder + 0.05).reduce((a, p) => (ver(p) > ver(a) ? p : a));
      b.maten.push({ van: [hoek[0], tafel, hoek[2]], naar: [hoek[0], onder, hoek[2]], waarde: hoog, naam: "hoog", hoofd: true });
      // HS23, BC37 (bouwplan 0.8.8; V233): de maat begint op de tafel, waar geen rand is: een korte peillijn op de tafel
      b.richtlijnen.push(...peilLijnen([[hoek[0], tafel, hoek[2]]], 0));
      // H27.31, TO3 (0.9.6, stap E; V591): de basis toren (niet de Bakkentoren van vóór 0.9.6, G22): ook het einde van de
      // maat ligt op een lijn: waar de onderkant van de bak komt (de bak zelf staat in dit beeld nog naast de helft, BC37)
      if (inHelften(c.o)) b.richtlijnen.push(...peilLijnen([[hoek[0], onder, hoek[2]]], 0));
      }
    }
    for (const id of ids) geplaatst.add(id);
  }
  uit.voeg({ soort: "aandrukken", zin: zin("beeld.lagenAan", {}), noemt: ["bakken"], delen: delenVan(open, (z) => (actieIds.has(z.id) ? "actie" : "rest")), symbolen: [{ soort: "aandrukken" }, ...(c.stap.drogen ? [{ soort: "drogen" as const, tekst: c.stap.drogen.sleutel.startsWith("drogen.kort") ? "10 min" : "24 u" }] : [])] });
  return uit.lijst;
}

/** V614 (0.9.6): de pennen van een helft met hun lipje een halve slag om de buitenrand van hun wand gebogen. */
function pennenOpzij(rest: Blok3D[], helft: ReadonlySet<string>, mb: Vec3): Blok3D[] | undefined {
  const uit = rest.map((z) => {
    const nr = /^(?:pen|lipje)(\d+)$/.exec(z.id)?.[1];
    const lip = nr && z.volgt && helft.has(z.volgt) ? rest.find((q) => q.id === `lipje${nr}`) : undefined;
    if (!lip) return z;
    // de hoek van het lipje die het verst van de bak ligt: daar zit het aan de wand
    const ver = (q: Vec3) => Math.hypot(q[0] - mb[0], q[2] - mb[2]);
    const as = hoekenVan(lip).reduce((a, q) => (ver(q) > ver(a) ? q : a));
    return transformeer(z, draaiMat(as, [0, 1, 0], Math.PI));
  });
  return uit.some((z, i) => z !== rest[i]) ? uit : undefined;
}

/** BC10: groepen (bakken) op elkaar gestapeld op de tafel, rechts naast `naast` (20 mm vrij). */
function stapelNaast(los: boolean, naast: Blok3D[], groepen: Blok3D[][]): Blok3D[] {
  const hn = omhulling(naast);
  const uit: Blok3D[] = [];
  let y = hn.min[1];
  for (const g0 of groepen.filter((x) => x.length)) {
    const h = omhulling(g0);
    // V914 (BC10): zo ver opzij dat de stapel op papier naast het werkstuk staat, niet erachter: ook haar eigen diepte erbij
    uit.push(...verplaats(g0, [hn.max[0] + (los ? Math.max(20, 6 + h.max[2] - h.min[2]) : 20) - h.min[0], y - h.min[1], hn.min[2] - h.min[2]]));
    y += h.max[1] - h.min[1] + 1;
  }
  return uit;
}

/** V766: het stuk komt recht van onderen op zijn plaats. */
function vanOnder(groep: Blok3D[], rest: Blok3D[]): boolean {
  const baan = vrijeBaan(groep, rest);
  return !("fout" in baan) && baan.weg[1] < -0.999;
}

/** V766: 180° om de as van voor naar achter (z), daarna weer op de tafel. */
export function opZijnKop(blokken: Blok3D[]): Blok3D[] {
  const m = draaiMat(middenVan(blokken), [0, 0, 1], Math.PI);
  return opTafel(blokken.map((b) => transformeer(b, m)));
}

/** HM2: de losse stukken van een actiedeel (blokken die elkaar raken, horen bij hetzelfde stuk), van onder naar boven. */
function losseStukken(blokken: Blok3D[]): Blok3D[][] {
  const raakt = (a: Blok3D, b: Blok3D) => [0, 1, 2].every((i) => a.max[i]! >= b.min[i]! - 0.05 && b.max[i]! >= a.min[i]! - 0.05);
  const stukken: Blok3D[][] = [];
  for (const b of blokken) {
    const bij = stukken.filter((s) => s.some((x) => raakt(x, b)));
    const samen = [...bij.flat(), b];
    for (const s of bij) stukken.splice(stukken.indexOf(s), 1);
    stukken.push(samen);
  }
  return stukken.sort((a, b) => omhulling(a).min[1] - omhulling(b).min[1]);
}
