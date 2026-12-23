// H27, MA8, MR18, MR9 (bouwplan 0.8.5 MD5, MK11): de kaders van de modulaire doos. Elk gereedschap toetst ze (MR22);
// een maat die een kader breekt, geeft een melding met een remedie. Geen DOM.
import { standaardInstellingen, type Ontwerp } from "../ontwerp";
import { alleRuimtes, KADERS, ladeIn, plateauIn, STANDAARD_MODULAIR, zonderDikteT } from "./boom";
import { dekselHoogte } from "../templates/o1-vakkenbak";
import { alleRuimteMaten, buitenwanden, deurSpleet, doosMaten, geleiderZijden, schuifKant, telNiveaus, wandZijde, type RuimteMaten } from "./cellen";
import { RICHEL_HOOGTE } from "./steun";
import { HALVE_MAAN } from "../bouwstenen/uitsparing";
import { OPENING } from "../bouwstenen/opening";
import { inzetKaders, type InzetKadercode } from "../bouwstenen/inzet";
import { vouwkartonVan } from "../vouwkarton";
import { klepSteunHoek, vrijeZijde } from "./module/klep";
import { BASIS, losDeksel } from "./basis";
import { dekGreep } from "./grepen";
import { vensterMinimum } from "./module/venster";
import { spiegelPlan, spiegelSoort } from "./module/acrylspiegel";
import { PLATEAU_REGELS, plateauTeHoog } from "./module/plateau";

/**
 * GP3, V86, H30 OP3 (bouwplan 0.8.6, stap K): de halve maan of duimuitsparing (straal r, midden in de bovenrand) past in
 * een plaat van lengte × hoogte: r kleiner dan de hoogte en ten minste 8 tot elke zijrand. Anders: de grootste straal.
 */
export function straalPast(lengte: number, hoogte: number, r: number): { past: boolean; max: number } {
  const max = Math.min(lengte / 2 - OPENING.rand, hoogte - 0.5);
  return { past: r <= lengte / 2 - OPENING.rand + 1e-9 && r < hoogte - 1e-9, max: Math.max(0, Math.floor(max * 2) / 2) };
}

/**
 * H27.27 (0.9.4, V377, V379): de kaders van de vrije vorm: het vrije gat (VV5, OP3, V366), de acrylspiegel (SPI1, V369),
 * en het plateau van grijsbord (BE1–BE3, V372). Elk een weigering met reden en remedie (AR10); bij openen een melding.
 * V391: de maat van het voorwerp (VM2, V375) is geen kader: alleen de weigering `voorwerpMaat` van de greep op een wand
 * (`zetDoosMaat`); als kader zou elk gereedschap dat de doos laat groeien weigeren.
 */
export type VrijeVormKadercode = "gatRand" | "gatKlein" | "gatDeur" | "gatVorm" | "gatPlaats" | "gatSluiting" | "spiegelRand" | "spiegelDek" | "spiegelVenster" | "spiegelKnop" | "plateauCel" | "plateauHoog" | "plateauLagen" | "plateauGat";

export type Kadercode = VrijeVormKadercode | "klepstopHoek" | "valsNiveau" | "schuifKant" | "valklepSchot" | "deurSchotKruis" | "deurSchotCel" | "deurLosseWand" | "losseWandKruis" | "losseWandSchot" | "losseWandDrager" | "bakken" | "vak" | "bakhoogte" | "niveaus" | "niveauhoogte" | "vast" | "richel" | "lussen" | "lade" | "ladeDeksel" | "klep" | "openingLaag" | "openingSmal" | "deurDeksel" | "straal" | "duimSamen" | InzetKadercode;

/** H27.25, VZ2 (V324): het geheime vak onder een valse bodem is standaard 15 en ten minste 8 hoog. */
export const VALS = { hoogte: 15 } as const;
export const VALS_MIN = 8;

/** H27, KP9 (bouwplan 0.8.6, voorstel V21): de kleinste zijde (karton) van een klep of dekseltje is ten minste 30. */
export const KLEP_KADER = 30;

/** H27, LC6 (bouwplan 0.8.6, voorstel V19): een lade is buiten (karton) ten minste 15 hoog en 30 breed. */
export const LADE_KADER = { hoogte: 15, lengte: 30 } as const;

export interface Kaderfout {
  code: Kadercode;
  /** Het pad van de cel (of van de ruimte: "" = de doos). */
  pad: string;
  waarden: Record<string, number>;
}

/** H27, MR18: de kleinste netto hoogte van een niveau: een bak met een binnenhoogte van 15 past erin (MA8 c). */
export const kleinsteNiveauhoogte = (t: number, p: number, bovenrand = 1.0): number => KADERS.bakhoogte + t + p + bovenrand;

/** H27, DR2 (bouwplan 0.8.6, voorstel): de cel onder een richel is ten minste 12 + 15 hoog: een bak van 15 past eronder. */
export const kleinsteCelOnderRichel = (): number => RICHEL_HOOGTE + KADERS.bakhoogte;

/** H27, MA8, MR18, MR9: alle plaatsen waar een ontwerp buiten de kaders valt. */
/** H27.25, DH4 (V326): de cel voor een deurtje in een schot is ten minste het deurtje + g + 5 diep. */
export const DEUR_SCHOT_RUIMTE = 5;

export function kaderFouten(o: Ontwerp, doos: RuimteMaten = doosMaten(o)): Kaderfout[] {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const vmin = o.instellingen.vmin ?? standaardInstellingen.vmin;
  const p = 0.2;
  const uit: Kaderfout[] = [];
  const eps = 1e-9;
  // H27.25, KT4, V318: de klepstop van de basis: ten hoogste de vrije hoek van K3 (105°; V356: ook bij de basis magneet)
  const mb = o.modulair ?? STANDAARD_MODULAIR;
  const bk = BASIS[mb.basis].klepstop;
  if (mb.klepstop?.hoek !== undefined && bk && mb.klepstop.hoek > bk.vrij + eps) uit.push({ code: "klepstopHoek", pad: "", waarden: { vak: 0, hoek: mb.klepstop.hoek, max: bk.vrij } });
  for (const r of alleRuimteMaten(doos)) {
    // MA8 (a): ten hoogste 3 bakken in elkaar
    if (r.diepte > KADERS.bakken) uit.push({ code: "bakken", pad: r.pad, waarden: { max: KADERS.bakken } });
    // H27.25, LW1 (V327, V331): een losse wand alleen bij de methode doorlopend; geen kort schot ertegen (één vak in de
    // rijen ernaast) en geen drager tegen de wand of tegen haar geleiders (aan de wanden aan haar einden)
    for (const i of r.bron.losseWanden ?? []) {
      if (i < 0 || i >= r.maten.rijen.length - 1) continue;
      const wand = i + 1;
      if (r.maten.methode !== "doorlopend") {
        uit.push({ code: "losseWandKruis", pad: r.pad, waarden: { wand } });
        continue;
      }
      if ([i, i + 1].some((ri) => r.maten.rijen[ri]!.vakken.length > 1)) uit.push({ code: "losseWandSchot", pad: r.pad, waarden: { wand } });
      const tegen = r.vakken.find((v) => {
        const zijden = [wandZijde(r.maten, v.rij, i), ...geleiderZijden(r.bron, r.maten, v)];
        return v.steunen.some((s) => zijden.includes(s.zijde));
      });
      if (tegen) uit.push({ code: "losseWandDrager", pad: tegen.niveaus[0]!.pad, waarden: { wand, vak: nummer(r, tegen.rij, tegen.vak) } });
    }
    for (const v of r.vakken) {
      // MA8 (b): elke zijde van een vak ≥ vmin (V4)
      if (Math.min(v.b, v.h) < vmin - eps) uit.push({ code: "vak", pad: v.niveaus[0]!.pad, waarden: { vak: nummer(r, v.rij, v.vak), maat: Math.min(v.b, v.h), vmin } });
      // MA8 (d): ten hoogste 3 niveaus per vak
      // LO3, V546 (0.9.6): de niveaus van één reeks lades boven elkaar tellen samen als één niveau
      if (v.niveaus.length > KADERS.niveaus && telNiveaus(v.niveaus) > KADERS.niveaus) uit.push({ code: "niveaus", pad: v.niveaus[0]!.pad, waarden: { vak: nummer(r, v.rij, v.vak), max: KADERS.niveaus } });
      // LR2, V448 (0.9.5): in de ruimte van een lade geven MR18 en MA8 (c) één melding per lade (`ladeInhoudMeldingen`)
      if (v.niveaus.length > 1 && !r.lade) {
        // H27.23 (Welke dikte): MR18 met de dikte van de losse bak in die cel
        // H27.25, VZ2: het geheime vak onder een valse bodem is ten minste 8 hoog (MR18 geldt daar niet)
        const min = (n: (typeof v.niveaus)[number]) => (n.bron.dek?.soort === "vals" ? VALS_MIN : kleinsteNiveauhoogte(n.bak?.bron.dikte ?? t, p));
        // LO3, V546, V548 (0.9.6): een niveau van een reeks lades boven elkaar houdt een lade, geen bak: zijn hoogte begrenst
        // alleen LC6 (de lade ten minste 15, hieronder); MR18 geldt daar niet (zes lades van 15 bij niveaus van 19)
        const laag = v.niveaus.filter((n) => !n.ladeGroep && (n.bron.dek?.soort === "vals" ? (n.hoogte ?? Infinity) : n.netto.hoogte) < min(n) - eps);
        const vast = v.niveaus.filter((n) => n.vastgezet);
        // MR9: twee vastgezette hoogten die samen niet passen: de app noemt beide
        const som = vast.reduce((s, n) => s + (n.hoogte ?? 0), 0);
        if (vast.length >= 2 && laag.some((n) => !n.vastgezet)) uit.push({ code: "vast", pad: vast[0]!.pad, waarden: { vak: nummer(r, v.rij, v.vak), a: vast[0]!.niveau + 1, ha: vast[0]!.hoogte!, b: vast[1]!.niveau + 1, hb: vast[1]!.hoogte!, som, Hr: r.Hr } });
        // MR18: de netto hoogte van elk niveau ≥ 15 + t + p + 1,0
        // (een bak die te laag is, meldt MA8 (c) hieronder: één oorzaak, één melding)
        else for (const n of laag.filter((x) => !(x.bak && x.bak.maten.Hi < KADERS.bakhoogte - eps))) uit.push({ code: "niveauhoogte", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1, hoogte: n.netto.hoogte, min: min(n) } });
      }
      // H27.27, BE1, V372, V387 (0.9.4): het plateau van grijsbord: alleen in een cel van de doos (niet in een losse bak
      // of een eigen ruimte), met een vloer (de bodem of een tussenbodem, zoals IZ12), niet in een vak met een valse
      // bodem, niet naast een losse wand en niet met een deurtje (voorstel bij V372: de aanslag DT5) (plateauCel; vóór valsNiveau: één oorzaak, één melding). Daarna BE2 (een bed
      // heeft ten minste 2 lagen), BE3 en V403 (het voorwerp ten hoogste Hc − 3; bij een bed met de echte bovenkant P) en OP3 (het gat ten minste 8 tot de rand)
      for (const n of v.niveaus) {
        const pl = plateauIn(n.bron);
        if (!pl) continue;
        const waarden = { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1 };
        const zonderVloer = n.niveau > 0 && !v.niveaus[n.niveau - 1]!.bron.dek;
        const vals = v.niveaus.some((x) => x.bron.dek?.soort === "vals");
        const losseWand = (r.bron.losseWanden ?? []).some((i) => v.rij === i || v.rij === i + 1);
        if (r.pad !== "" || n.bron.ruimte || n.bron.deur || zonderVloer || vals || losseWand || !n.plateau) uit.push({ code: "plateauCel", pad: n.pad, waarden });
        else if (pl.type === "bed" && pl.lagen < 2) uit.push({ code: "plateauLagen", pad: n.pad, waarden });
        // BE3, V403: bij een bed met de echte bovenkant P
        else if (plateauTeHoog(n.plateau.maten, eps)) uit.push({ code: "plateauHoog", pad: n.pad, waarden });
        else if (n.plateau.maten.gatRand !== undefined && n.plateau.maten.gatRand < PLATEAU_REGELS.rand - eps) uit.push({ code: "plateauGat", pad: n.pad, waarden });
      }
      // H27.25, VZ1, VZ4 (V324): een valse bodem ligt op niveau 1, met precies één niveau erboven; niveau 1 heeft geen
      // module (en geen deurtje), niveau 2 geen lade
      const valsOp = v.niveaus.findIndex((n) => n.bron.dek?.soort === "vals");
      if (valsOp >= 0) {
        const n0 = v.niveaus[0]!;
        if (valsOp !== 0 || v.niveaus.length !== 2 || n0.bron.module || n0.bron.ruimte || n0.bron.deur || ladeIn(v.niveaus[1]!.bron)) uit.push({ code: "valsNiveau", pad: v.niveaus[valsOp]!.pad, waarden: { vak: nummer(r, v.rij, v.vak) } });
      }
      // DR2: de cel onder een richel is ten minste 12 + 15 hoog; anders "Kies steunen"
      for (const n of v.niveaus.slice(1)) {
        const onder = v.niveaus[n.niveau - 1]!;
        if (n.dragerSoort === "richel" && onder.netto.hoogte < kleinsteCelOnderRichel() - eps) uit.push({ code: "richel", pad: onder.pad, waarden: { vak: nummer(r, v.rij, v.vak), hoogte: onder.netto.hoogte, min: kleinsteCelOnderRichel() } });
      }
      for (const n of v.niveaus) {
        // H27.27, VV5, OP3, V366, V379: de vrije gaten van de cel (cellen.ts); één melding per code en cel
        for (const code of new Set((n.gaten ?? []).flatMap((g) => (g.weigering ? [g.weigering] : [])))) uit.push({ code, pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1 } });
        // H27.27, SPI1, V369: de acrylspiegel van een klep of dekseltje: niet op een schuifdeksel, een vast dek of een valse
        // bodem (spiegelDek); niet met een venster (spiegelVenster); geen knop op een dekseltje (spiegelKnop); rondom 15
        // en 5 van het scharnier, het lipje, de knop en de magneet (spiegelRand, zoals VN2 en VN5)
        const sd = n.bron.dek;
        if (sd?.acrylspiegel) {
          const waarden = { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1 };
          const zijden = new Set(v.steunen.filter((s) => s.niveau === n.niveau + 1).map((s) => s.zijde as string));
          if (!spiegelSoort(sd)) uit.push({ code: "spiegelDek", pad: n.pad, waarden });
          else if (sd.venster) uit.push({ code: "spiegelVenster", pad: n.pad, waarden });
          else if (sd.soort === "los" && dekGreep(sd.greep) === "knop") uit.push({ code: "spiegelKnop", pad: n.pad, waarden });
          else if (n.dek && !spiegelPlan(sd.acrylspiegel, n.dek.plaat.lengte, n.dek.plaat.breedte, vensterMinimum(sd, vrijeZijde(sd.soort === "klep" ? (sd.kant ?? "achter") : undefined, zijden)))) uit.push({ code: "spiegelRand", pad: n.pad, waarden });
        }
        // MA8 (c): de binnenhoogte van een losse bak ≥ 15
        if (n.bak && !r.lade && n.bak.maten.Hi < KADERS.bakhoogte - eps) uit.push({ code: "bakhoogte", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1, hoogte: n.bak.maten.Hi, min: KADERS.bakhoogte } });
        // GP3, V86 (stap K): de duimuitsparing past in de korte wanden van de losse bak (OP3)
        if (n.bak?.bron.duim) {
          const b = n.bak.maten.bak;
          const wand = b.A.lengte >= b.A.breedte ? b.C : b.B;
          const straal = n.bak.bron.straal?.waarde ?? HALVE_MAAN;
          const s = straalPast(wand.lengte, wand.breedte, straal);
          if (!s.past) uit.push({ code: "straal", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1, straal, max: s.max } });
        }
        // MR20, V39 (bouwplan 0.8.6): de lussen steken 25 boven de rand; onder een vast dek raken zij het dek (MS3 = 1,0)
        if (n.bak?.bron.lussen && n.bron.dek?.soort === "vast" && n.dek) uit.push({ code: "lussen", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1 } });
        // H27.25, SF1 (V323): een schuifdeksel op het bovenste niveau van een vak van de doos, door een buitenwand die het
        // vak raakt; niet met de basis bak met deksel (MR28)
        if (n.bron.dek?.soort === "schuif") {
          const sk = schuifKant(n.bron.dek, r.netto);
          const md = o.modulair ?? STANDAARD_MODULAIR;
          // V344 (ronde 0.9.3; zoals LC1 a, MG19 bij de lade): niet naar achter bij de basis scharnier of magneet,
          // daar ligt de rug van de kast (K2)
          const rug = sk === "achter" && BASIS[md.basis].rug !== null;
          if (r.diepte > 0 || n.niveau !== v.niveaus.length - 1 || !buitenwanden(v, r.netto).some((w) => w.kant === sk) || losDeksel(md) || rug) uit.push({ code: "schuifKant", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak) } });
          // GP3, SF3, V360 (O-093-4): de duimuitsparing past in de rand aan de schuifkant (OP3: 8 tot elke hoek)
          const d = n.bron.dek;
          if (d.greep === "duim" && n.dek) {
            const pl = n.dek.plaat;
            const langs = sk === "links" || sk === "rechts";
            const straal = d.straal?.waarde ?? HALVE_MAAN;
            const s = straalPast(langs ? pl.breedte : pl.lengte, langs ? pl.lengte : pl.breedte, straal);
            if (!s.past) uit.push({ code: "straal", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1, straal, max: s.max } });
            // V361 (voorstel): geen magneet onder de rand met de duimuitsparing (het magneetvlak ligt midden onder die rand)
            // en geen venster (de plaat met de boog is één stuk, OP7)
            if (d.magneet || d.venster) uit.push({ code: "duimSamen", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak) } });
          }
        }
        // H27.25, KT4, V318: de hoek van de klepstop is ten hoogste de hoek tot waar de klep vrij draait
        const ks = n.bron.dek?.soort === "klep" ? n.bron.dek.klepstop : undefined;
        if (ks?.hoek !== undefined) {
          const vrij = Math.round(((klepSteunHoek(n.bron.dek!.dikte ?? t, p) * 180) / Math.PI) * 10) / 10;
          if (ks.hoek > vrij + eps) uit.push({ code: "klepstopHoek", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), hoek: ks.hoek, max: vrij } });
        }
        // KP9: de kleinste zijde (karton) van een klep of dekseltje ≥ 30
        if (n.dek && n.dek.soort !== "vast" && Math.min(n.dek.plaat.lengte, n.dek.plaat.breedte) < KLEP_KADER - eps) uit.push({ code: "klep", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), lengte: n.dek.plaat.lengte, breedte: n.dek.plaat.breedte, min: KLEP_KADER } });
        // H27.25, DH1, DH2, DH4, VL1 (V326, V333): een deurtje in een schot: alleen bij de methode doorlopend, niet als
        // valklep, niet in een losse wand; de cel ervoor is ten minste het deurtje + g + 5 diep
        const ds = n.bron.deur?.schot ? n.bron.deur : undefined;
        if (ds && r.pad === "") {
          const waarden = { vak: nummer(r, v.rij, v.vak) };
          const kortSchot = r.maten.richting === "lengte" ? ds.kant === "links" || ds.kant === "rechts" : ds.kant === "achter" || ds.kant === "voor";
          const ri = v.rij + (ds.kant === "rechts" || ds.kant === "voor" ? 1 : -1);
          if (r.maten.methode !== "doorlopend") uit.push({ code: "deurSchotKruis", pad: n.pad, waarden });
          else if (ds.scharnier === "onder" || ds.scharnier === "boven") uit.push({ code: "valklepSchot", pad: n.pad, waarden });
          else if (!kortSchot && r.bron.losseWanden?.includes(Math.min(v.rij, ri))) uit.push({ code: "deurLosseWand", pad: n.pad, waarden });
          else if (!n.deur?.schot) uit.push({ code: "deurSchotCel", pad: n.pad, waarden: { ...waarden, diepte: 0, min: DEUR_SCHOT_RUIMTE } });
          else {
            const min = n.deur.plaat.lengte + deurSpleet(ds.dikte ?? t) + DEUR_SCHOT_RUIMTE;
            if (n.deur.schot.diepte < min - eps) uit.push({ code: "deurSchotCel", pad: n.pad, waarden: { ...waarden, diepte: Math.round(n.deur.schot.diepte * 100) / 100, min } });
          }
        }
        if (n.deur && !n.deur.schot) {
          // DT2, H30, OP3: de opening van het deurtje is kleiner dan 20
          const dw = n.deur.weigering;
          if (dw) uit.push({ code: dw.reden.includes("Laag") ? "openingLaag" : "openingSmal", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1, ...(dw.waarden ?? {}) } });
          // DT1, LC1 (d), MR28 (V30): de opening ligt niet achter de rand van het deksel
          const m = o.modulair ?? STANDAARD_MODULAIR;
          if (losDeksel(m)) {
            const max = n.deur.wand.hoogte - (dekselHoogte(o) - t) - 1;
            if (n.deur.gebied.y1 > max + eps) uit.push({ code: "deurDeksel", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1, opening: n.deur.gebied.y1, max } });
          }
        }
        // IZ7, IZ8, IZ13, IZ15 (bouwplan 0.8.7): de kaders van de inzet in de cel; IZ8, V147: het eerste vel van het vouwkarton
        if (n.inzet) {
          const i = n.inzet;
          const opties = { ...(i.bron.speling ? { speling: i.bron.speling.waarde } : {}), ...(i.bron.hoogte?.status === "vastgezet" ? { hoogte: i.bron.hoogte.waarde } : {}) };
          const vel = vouwkartonVan(o, i.bron.materiaal).vellen[0];
          for (const f of inzetKaders(i.cel, opties, i.bron.uitsnedes, vel)) uit.push({ code: f.code, pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1, ...f.waarden } });
        }
        if (!n.lade) continue;
        // GP3, V86 (stap K): de halve maan past in het front van de lade (OP3)
        if (n.lade.bron.greep === "halveMaan") {
          const f = n.lade.maten.voorAchter;
          const straal = n.lade.bron.straal?.waarde ?? HALVE_MAAN;
          const s = straalPast(f.lengte, f.breedte, straal);
          if (!s.past) uit.push({ code: "straal", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1, straal, max: s.max } });
        }
        // H30, OP3 (stap I): de gedeeltelijke opening van de lade is kleiner dan 20
        const ow = n.lade.weigering;
        if (ow) uit.push({ code: ow.reden.includes("Laag") ? "openingLaag" : "openingSmal", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1, ...(ow.waarden ?? {}) } });
        // LC6: de lade (karton) ten minste 15 hoog en 30 breed
        const l = n.lade.maten;
        if (l.hoogte < LADE_KADER.hoogte - eps || l.lengte < LADE_KADER.lengte - eps) uit.push({ code: "lade", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1, lengte: l.lengte, hoogte: l.hoogte, minLengte: LADE_KADER.lengte, minHoogte: LADE_KADER.hoogte } });
        // MR28 (V30): bij de basis bak met deksel ligt de opening ten hoogste op (Hi + t) − (hd − t) − 1
        // LN1, V444 (0.9.5): niet in een losse bak (de bak is al uit de doos als de lade opent, LN2)
        const m = o.modulair ?? STANDAARD_MODULAIR;
        if (losDeksel(m) && !n.lade.bak) {
          const max = n.lade.wand.hoogte - (dekselHoogte(o) - t) - 1;
          if (n.lade.opening.z1 > max + eps) uit.push({ code: "ladeDeksel", pad: n.pad, waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1, opening: n.lade.opening.z1, max } });
        }
      }
    }
  }
  return uit;
}

/**
 * LR2, V448 (bouwplan 0.9, 0.9.5): de inhoud van een lade past niet: een niveau in de ruimte van de lade is lager dan
 * MR18 (15 + t + p + 1,0) of een bakje is binnen lager dan 15 (MA8 c). Eén melding per lade (niet per bakje of niveau),
 * met het vak en het niveau van de lade in haar gastheer; de remedie: de lade hoger maken (LC3). Geen weigering (AR10).
 */
export function ladeInhoudMeldingen(o: Ontwerp, doos: RuimteMaten = doosMaten(o)): { code: string; waarden: Record<string, number> }[] {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const p = 0.2;
  const eps = 1e-9;
  const uit: { code: string; waarden: Record<string, number> }[] = [];
  for (const r of alleRuimteMaten(doos))
    for (const v of r.vakken)
      for (const n of v.niveaus) {
        const lr = n.lade?.ruimte;
        if (!lr) continue;
        const past = lr.vakken.every((lv) =>
          lv.niveaus.every((c) => {
            // MA8 (c): een bakje is binnen ten minste 15 hoog
            if (c.bak && c.bak.maten.Hi < KADERS.bakhoogte - eps) return false;
            // MR18: elk niveau (als er meer dan één is) ten minste 15 + t + p + 1,0 (met de dikte van het bakje)
            return lv.niveaus.length < 2 || c.netto.hoogte >= kleinsteNiveauhoogte(c.bak?.bron.dikte ?? t, p) - eps;
          }),
        );
        if (!past) uit.push({ code: "ladeInhoud", waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1 } });
      }
  return uit;
}

/**
 * LR3, B1 (bouwplan 0.9, 0.9.5): een lade met een ruimte én een vakindeling (LC5), bijvoorbeeld uit een bestand (het
 * bestand opent, geen refine): één melding `ladeVakindeling` per lade, met het vak en het niveau van de lade in haar
 * gastheer. De lade rekent met de vakken van haar ruimte; het gereedschap weigert tot één van beide weg is. Zonder zo'n
 * lade: niets (en geen `doosMaten`).
 */
export function ladeVakindelingMeldingen(o: Ontwerp): { code: string; waarden: Record<string, number> }[] {
  const m = o.modulair;
  if (!m || !alleRuimtes(m).some((r) => r.lade?.ruimte && r.lade.vakindeling)) return [];
  const uit: { code: string; waarden: Record<string, number> }[] = [];
  for (const r of alleRuimteMaten(doosMaten(o)))
    for (const v of r.vakken)
      for (const n of v.niveaus)
        if (n.lade?.bron.ruimte && n.lade.bron.vakindeling) uit.push({ code: "ladeVakindeling", waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1 } });
  return uit;
}

/**
 * HS9, V110 (bouwplan 0.8.7, voorlopig V140): wat de boog van een halve maan of duimuitsparing nog raakt, als melding
 * (geen weigering): (a) een schot in de losse bak dat de korte wand onder de duimuitsparing raakt (zijn vlak ligt
 * binnen de straal van het midden); (b) de arm van het binnenkruis: die eindigt o − 2 onder de bovenrand (2 onder de
 * omslag); een straal groter dan o − 2 snijdt in de arm, die geen boog heeft.
 */
export function straalMeldingen(o: Ontwerp, doos: RuimteMaten = doosMaten(o)): { code: string; waarden: Record<string, number> }[] {
  const om = o.instellingen.o ?? standaardInstellingen.o;
  const uit: { code: string; waarden: Record<string, number> }[] = [];
  const eps = 1e-9;
  const kruis = (r: RuimteMaten, v: { rij: number; vak: number }, n: { niveau: number }, straal: number) => {
    if (straal > om - 2 + eps) uit.push({ code: "kader-straalKruis", waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1, straal, max: om - 2 } });
  };
  for (const r of alleRuimteMaten(doos)) {
    for (const v of r.vakken) {
      for (const n of v.niveaus) {
        if (n.lade?.bron.greep === "halveMaan") kruis(r, v, n, n.lade.bron.straal?.waarde ?? HALVE_MAAN);
        if (!n.bak?.bron.duim) continue;
        const straal = n.bak.bron.straal?.waarde ?? HALVE_MAAN;
        kruis(r, v, n, straal);
        // (a) de korte wand: B (achter, voor: langs x) of C (links, rechts: langs y), zoals de bak (modules.ts)
        const b = n.bak.maten.bak;
        const kortB = !(b.A.lengte >= b.A.breedte);
        const rm = n.bak.ruimte;
        const L = rm.netto.lengte;
        const W = rm.netto.breedte;
        const midden = kortB ? L / 2 : W / 2;
        const randen = rm.vakken.flatMap((iv) => {
          const aanWand = kortB ? iv.y < eps || iv.y + iv.h > W - eps : iv.x < eps || iv.x + iv.b > L - eps;
          if (!aanWand) return [];
          const [a, z, eind] = kortB ? [iv.x, iv.x + iv.b, L] : [iv.y, iv.y + iv.h, W];
          return [a, z].filter((e) => e > eps && e < eind - eps);
        });
        if (!randen.length) continue;
        const afstand = Math.min(...randen.map((e) => Math.abs(e - midden)));
        if (straal >= afstand - eps) uit.push({ code: "kader-straalSchot", waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1, straal, max: Math.max(0, Math.ceil(afstand * 2 - eps) / 2 - 0.5) } });
      }
    }
  }
  return uit;
}

/**
 * H27.23, DI2, V303 (bouwplan 0.9, 0.9.2): een drager die dikker is dan t groeit naar de cel toe; de cel eronder wordt
 * smaller. Een melding (geen weigering) per cel, met de maat die het meest veranderde: "De steunen in vak {vak} zijn
 * {dikte} mm dik: de cel eronder is {mm} mm smaller ({nu} in plaats van {was})." Een dunnere drager: geen melding.
 */
export function dikteMeldingen(o: Ontwerp, doos: RuimteMaten = doosMaten(o)): { code: string; waarden: Record<string, number> }[] {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const dik = (veld: string, w: unknown) => veld === "dragerDikte" && typeof w === "number" && w > t;
  const ruimte = zonderDikteT(m.ruimte, t, dik);
  if (ruimte === m.ruimte) return [];
  const was = alleRuimteMaten(doosMaten({ ...o, modulair: { ...m, ruimte } }));
  const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;
  const uit: { code: string; waarden: Record<string, number> }[] = [];
  alleRuimteMaten(doos).forEach((r, i) => {
    const rw = was[i];
    if (!rw) return;
    r.vakken.forEach((v, vi) => {
      v.niveaus.forEach((n, ni) => {
        const nw = rw.vakken[vi]?.niveaus[ni];
        if (!nw) return;
        // de dikste drager boven deze cel: de dragers van de niveaus erboven en de deksteunen van het dek erboven
        const dikten = v.niveaus.flatMap((x) => [...(x.niveau > n.niveau ? [x.bron.dragerDikte] : []), ...(x.niveau >= n.niveau ? [x.bron.dek?.dragerDikte] : [])]).filter((d): d is number => d !== undefined && d > t);
        if (!dikten.length) return;
        const verschil = (["breedte", "lengte"] as const).map((as) => ({ as, mm: r6(nw.netto[as] - n.netto[as]) })).sort((a, b) => b.mm - a.mm)[0]!;
        if (verschil.mm <= 1e-9) return;
        uit.push({ code: "dikteCel", waarden: { vak: nummer(r, v.rij, v.vak), niveau: n.niveau + 1, dikte: Math.max(...dikten), mm: verschil.mm, nu: r6(n.netto[verschil.as]), was: r6(nw.netto[verschil.as]) } });
      });
    });
  });
  return uit;
}

/** TS4: het nummer van een vak voor de gebruiker: geteld per rij, vanaf 1. */
export function nummer(r: Pick<RuimteMaten, "maten">, rij: number, vak: number): number {
  return r.maten.rijen.slice(0, rij).reduce((s, x) => s + x.vakken.length, 0) + vak + 1;
}

/** De sleutel van een kaderfout, om twee lijsten te vergelijken. */
export const kaderSleutel = (f: Kaderfout): string => `${f.code}@${f.pad}`;
