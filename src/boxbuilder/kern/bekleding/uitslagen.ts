// H15.3: de uitslag van elk bekledingsvlak: per vlaktype de mogelijke vormen, in de volgorde van de
// keuzelogica (H2). H15.6, F5: uitzonderingen. Zuiver, geen DOM. Alle maten in mm.
import { binnenKetens, STROOK_PER_KANT } from "../scharnieren";
import { rechteRanden, type TePlaatsen } from "../indeling";
import { standaardInstellingen, type Bekledingslaag, type Ontwerp } from "../ontwerp";
import { bakOpties, optiesVoorLaag, type Optie, type PapierDeel } from "../papier";
import { omhulling, type Blok3D } from "../ruimte";
import type { TemplateMelding } from "../templates/type";
import { bouwKastbekleding, bouwKruisLinnen, bouwVeelhoekStrook, F_MINIMUM, O_MINIMUM, omslagDeksel, vrijeHoekenKruis, type Uitslagdeel } from "../uitslag";
import type { OpenKant } from "../bouwstenen/schotten";
import { handvatvel } from "./handvatvel";
import type { Bekledingsvlak } from "./vlakken";
import { polygoonUitslag, type PolyDeel } from "./schuin";
import type { P2 } from "../polygoon";
import { vlakIdsVan as vlakIds } from "./toewijzing";
import {
  binnenKruis,
  binnenKruisMetArmen,
  armTotScharnier,
  ladeArmTotRand,
  binnenscharnier,
  opleg,
  plaatMetOmslag,
  rechthoekDeel,
  kraagvel,
  schotpapier,
  schotpapierUitstek,
  legplankPapier,
  veelhoekKraagPapier,
  spiegel,
  spiegelMetInslag,
  plaatMetVenster,
  plaatMetBoog,
  spiegelMetBoog,
  velMetOmtrek,
  spiegelMetVenster,
  binnenVelKeuzes,
  omtrekSneden,
  wand3,
  type OpenFlappen,
  type VelStuk,
  type Wandmaten,
} from "./vormen";

/** Wat een vlak nodig heeft buiten zichzelf. */
export interface VlakContext {
  t: number;
  o: number;
  f: number;
  /** H15.6: de blokken zoals ze nu zijn (met uitzonderingen, B5). */
  blokken?: Blok3D[];
  /** BK2: heeft lade.front een ander papier dan lade.buiten? */
  anderFrontpapier?: boolean;
}

export function contextVan(o: Ontwerp, blokken?: Blok3D[], anderFrontpapier?: boolean): VlakContext {
  return {
    t: o.instellingen.t ?? standaardInstellingen.t,
    o: o.instellingen.o ?? standaardInstellingen.o,
    f: o.instellingen.f ?? standaardInstellingen.f,
    ...(blokken ? { blokken } : {}),
    ...(anderFrontpapier !== undefined ? { anderFrontpapier } : {}),
  };
}

export interface VlakOpties {
  opties: Optie[];
  meldingen: TemplateMelding[];
}

function alsDeel(laag: string, u: Uitslagdeel, naam: string, vrij?: TePlaatsen["vrij"], idNaam = naam): PapierDeel {
  return {
    id: `${laag}:${idNaam}`,
    laag,
    naam,
    b: u.breedte,
    h: u.hoogte,
    looprichting: u.looprichting,
    uitslag: u,
    randen: rechteRanden(u.contour, u.breedte, u.hoogte),
    ...(vrij ? { vrij } : {}),
  };
}

/** Delen met dezelfde naam krijgen een volgnummer (zoals in papier.ts). */
function genummerd(laag: string, delen: Uitslagdeel[], voorvoegsel = ""): PapierDeel[] {
  const teller = new Map<string, number>();
  return delen.map((u) => {
    const n = (teller.get(u.naam) ?? 0) + 1;
    teller.set(u.naam, n);
    const dubbel = delen.filter((d) => d.naam === u.naam).length > 1;
    return alsDeel(laag, u, `${voorvoegsel}${dubbel ? `${u.naam}${n}` : u.naam}`);
  });
}

const enkel = (methode: Optie["methode"], delen: PapierDeel[], extra: Partial<Optie> = {}): Optie[] => [{ methode, verlaagd: false, delen, ...extra }];

/**
 * H15.6, F5: wandmaten van een bak met uitzonderingen. Kruis en band rekenen met de omvattende maat;
 * strook rondom en stuk per stuk met de eigen maat per wand. Geeft null als niets afwijkt.
 */
function metUitzonderingen(v: Bekledingsvlak, ctx: VlakContext): { Lo: number; Wo: number; Ho: number; wanden: Wandmaten; delen: string[] } | null {
  const w = v.extra?.wanden;
  if (!w || !ctx.blokken) return null;
  const perId = new Map(ctx.blokken.map((b) => [b.id, b]));
  const leden = v.blokken.map((z) => perId.get(z.id)).filter((b): b is Blok3D => b !== undefined);
  const afwijkend = leden.filter((b) => b.uitzondering).map((b) => b.id);
  if (afwijkend.length === 0) return null;
  // OP7 (stap I): een plaat met een gat of uitsparing bestaat uit blokken met `stuk` = het id van de plaat
  const maat = (id: string, as: 0 | 1 | 2) => {
    const b = perId.get(id);
    if (b) return b.max[as] - b.min[as];
    const st = ctx.blokken!.filter((x) => x.stuk === id);
    return st.length ? Math.max(...st.map((x) => x.max[as])) - Math.min(...st.map((x) => x.min[as])) : 0;
  };
  // H27.23, DI3: de eigen dikte van het deel (een losse bak of een lade)
  const t = v.extra?.t ?? ctx.t;
  // achter en voor: lengte langs x; links en rechts: langs z, met de dikte van de lange wanden erbij
  const wanden: Wandmaten = [maat(w.achter, 0), maat(w.rechts, 2) + 2 * t, maat(w.voor, 0), maat(w.links, 2) + 2 * t];
  const om = omhulling(leden);
  return {
    Lo: Math.max(v.maat.Lo, wanden[0], wanden[2]),
    Wo: Math.max(v.maat.Wo, wanden[1], wanden[3]),
    Ho: Math.max(v.maat.Ho, om.max[1] - om.min[1]),
    wanden,
    delen: afwijkend,
  };
}

/** H15.3: de mogelijke vormen van één vlak, met meldingen (F5). */
export function optiesVoorVlak(v: Bekledingsvlak, instelling: Pick<Bekledingslaag, "methode" | "o" | "f">, ctx: VlakContext): VlakOpties {
  const meldingen: TemplateMelding[] = [];
  // H27.23, DI3: de eigen dikte van het deel (een losse bak of een lade)
  const t = v.extra?.t ?? ctx.t;
  const o = instelling.o ?? v.extra?.o ?? ctx.o;
  const f = instelling.f ?? ctx.f;
  const laag = v.id;
  const kraag = v.extra?.laag && v.extra.maten ? { laag: v.extra.laag, maten: v.extra.maten } : null;

  switch (v.type) {
    case "kraag":
    case "binnenbodem":
    case "binnen-deksel":
      // H4: de bestaande lagen van de kraagdoos
      return { opties: optiesVoorLaag(kraag!.laag, kraag!.maten, instelling), meldingen };

    case "bak-buiten":
    case "bak-buiten-zonder-bodem":
    case "deksel-buiten": {
      const u = metUitzonderingen(v, ctx);
      const lades = v.extra?.lades;
      if (!u && kraag) return { opties: optiesVoorLaag(kraag.laag, kraag.maten, instelling), meldingen };
      // K13 (vervangt F5): een uitzondering zet de automatische keuze (kruis, band) op stuk per stuk, met
      // een melding; kiest de gebruiker zelf kruis of band, dan geldt de grootste maat (oude F5)
      let methode = instelling.methode;
      const vrijeKeuze = methode === "automatisch" && v.randen.onder !== "verborgen" && !v.openingen?.length;
      if (u && vrijeKeuze) {
        methode = "stuk";
        meldingen.push({ code: "methode-stuk-uitzondering", waarden: { deel: u.delen.join(", ") } });
      } else if (u && (methode === "kruis" || methode === "band" || methode === "automatisch")) {
        meldingen.push({ code: "bekleding-grootste-maat", waarden: { deel: u.delen.join(", ") } });
      }
      const deksel = v.type === "deksel-buiten" && kraag;
      const oV = deksel ? omslagDeksel(kraag.maten) : o;
      const invoer = {
        t,
        o: oV,
        oMin: deksel ? oV : Math.min(oV, O_MINIMUM),
        f,
        fMin: Math.min(f, F_MINIMUM),
        methode,
        ...(u ? { wanden: u.wanden } : {}),
        ...(v.randen.onder === "verborgen" ? { onder: "verborgen" as const } : {}),
        ...(v.openingen?.length ? { openingen: v.openingen } : {}),
        ...(v.extra?.scharnierOnder && !u ? { scharnierOnder: v.extra.scharnierOnder } : {}),
        // LO1, V597 (0.9.6): de scharnierranden van de ladetoren (N54)
        ...(v.extra?.scharnierBoven && !u ? { scharnierBoven: v.extra.scharnierBoven } : {}),
        ...(v.extra?.scharnierHoek ? { scharnierHoek: v.extra.scharnierHoek } : {}),
        ...(v.extra?.klep ? { klep: { breedte: v.extra.klep.breedte, lengte: v.extra.klep.lengte, omslag: v.extra.klep.omslag } } : {}),
      };
      const laagNaam = kraag?.laag ?? laag;
      if (lades && lades.length > 1) {
        // G2: alle lades van O5 samen; per vorm de delen van elke lade
        const perLade = lades.map((l) => bakOpties(laagNaam, { lengte: l.lengte, breedte: l.diepte, hoogte: l.hoogte }, invoer));
        const opties = perLade[0]!.map((eerste, i) => ({
          ...eerste,
          delen: perLade.flatMap((lijst, li) => (lijst[i]?.delen ?? []).map((d) => ({ ...d, id: `${d.id}:${li + 1}`, naam: `${d.naam} (${li + 1})`, ...(lades[li]!.blokken ? { doel: lades[li]!.blokken } : {}) }))),
        }));
        return { opties, meldingen };
      }
      const blok = u ? { lengte: u.Lo, breedte: u.Wo, hoogte: u.Ho } : { lengte: v.maat.Lo, breedte: v.maat.Wo, hoogte: v.maat.Ho };
      return { opties: bakOpties(laagNaam, blok, invoer), meldingen };
    }

    case "wand-3": {
      const { Lo: Ld, Wo: Wd, Ho: Hd } = v.maat;
      return { opties: enkel("strook", [alsDeel(laag, wand3(laag, Ld, Wd, Hd, t, o), "wand3")], { o }), meldingen };
    }

    case "binnen-kruis": {
      const lades = v.extra?.lades;
      const maten = lades && lades.length > 1 ? lades.map((l) => ({ Li: l.lengte, Wi: l.diepte, Hi: l.hoogte })) : [{ Li: v.maat.Lo, Wi: v.maat.Wo, Hi: v.maat.Ho }];
      const delen = maten.map((m, i) => {
        // V93 (stap I): de gedeeltelijke openingen van de doos (niet bij een kruis per lade)
        // BV3, O-096-50 (0.9.7, stap C1; V662, V679): een lage lade met een lusje: de arm op de voorwand tot 2 van de rand
        // N49, V625, O-096-55 (0.9.7, V686): `armTotRand`: de arm op een lange wand met linnen (D7: B1) tot 2 van de rand
        const lusje = lades?.[i]?.lusje;
        const totRand = lusje && !v.extra?.zonderArm && ladeArmTotRand(m.Hi, o, lusje.tot);
        const kruis = binnenKruis(laag, m.Li, m.Wi, m.Hi, o, f, v.extra?.zonderArm, v.openingen?.length && maten.length === 1 ? { openingen: v.openingen, t } : undefined, totRand || v.extra?.armTotRand ? ["voor"] : v.extra?.totScharnier?.kanten);
        const u0: Uitslagdeel = totRand ? { ...kruis, lusjeArm: "voor" } : kruis;
        const armen = binnenKruisMetArmen(m.Hi, o);
        // H27.27, SPI2, V385 (0.9.4): het venster voor de acrylspiegel in de bodem van het binnenvel van het deksel F (de
        // bodem ligt op A … A + Li × A … A + Wi; de voorrand onder, zoals de arm voor), vooraf uitgesneden
        const sg = maten.length === 1 && !v.extra?.zonderArm ? v.extra?.spiegelGat : undefined;
        const A = armen ? m.Hi - o + 2 : 0;
        const u = sg ? { ...u0, sneden: [...(u0.sneden ?? []), ...omtrekSneden(sg.omtrek, (x, y) => [A + x, A + m.Wi - y])] } : u0;
        const hoeken = v.extra?.zonderArm || !armen ? undefined : vrijeHoekenKruis(m.Li, m.Wi, { Ho: m.Hi - o + 2, t: 0, o: 0, f, omslag: false }, v.extra?.totScharnier ? armTotScharnier(m.Hi) : undefined);
        // BR1, N56: het kruis van lade i komt in lade i (een lade met een eigen hoogte heeft een eigen vel)
        const doel = lades && lades.length > 1 ? lades[i]?.blokken : undefined;
        return { ...alsDeel(laag, u, maten.length > 1 ? `kruis (${i + 1})` : "kruis", hoeken), ...(doel ? { doel } : {}) };
      });
      return { opties: enkel("kruis", delen, { f }), meldingen };
    }

    case "kast-buiten": {
      const x = v.extra!;
      const g = x.g ?? t + 1;
      // N10, CH3: hoeken 45° met hoekmarge hm = 1,5 × t + 0,5 (alle kast- en platenrij-bekleding)
      const hm = x.hm ?? 1.5 * t + 0.5;
      // CH2: met kopkleppen een kruis in één stuk
      const delen: Uitslagdeel[] = (x.stukken ?? []).map((s) => ({
        ...(s.kolom && s.kolomBreedte ? bouwKruisLinnen(laag, s.rij, s.lengte, s.kolom, s.kolomBreedte, g, hm) : bouwKastbekleding(laag, s.rij, s.lengte, g, 15, s.spleten, hm)),
        naam: s.naam,
      }));
      // H2.1: binnenscharnieren zijn altijd van linnen (F3): ze horen bij het linnen van de kast.
      // N3: een vaste hoek krijgt een hoekversterking van 2 × 15 (breedte uit de lijst, SZ6); BB8: strook g + 2 × 10
      // BB12: een keten over een middelste plaat zonder binnenbekleding is één strook (10 · g · plaat · g · 10)
      const rij0 = x.stukken?.[0];
      for (const keten of binnenKetens(x.scharnieren?.aantal ?? 0, (rij0?.rij.length ?? 0) || (x.scharnieren?.aantal ?? 0) + 1, new Set(x.scharnieren?.doorlopend ?? []))) {
        const i = keten[0]!;
        if (keten.length === 1) delen.push(binnenscharnier(laag, x.scharnieren!.lengte, (x.scharnieren!.breedtes?.[i] ?? g + 2 * STROOK_PER_KANT) - 2 * STROOK_PER_KANT));
        else delen.push(binnenscharnier(laag, x.scharnieren!.lengte, keten.reduce((s, k) => s + (rij0?.spleten?.[k] ?? g), 0) + keten.slice(1).reduce((s, k) => s + (rij0?.rij[k] ?? 0), 0)));
      }
      for (const l of x.linnenDelen ?? []) for (let i = 0; i < l.aantal; i++) delen.push(rechthoekDeel(laag, l.code, l.lengte, l.breedte));
      return { opties: enkel("kast", genummerd(laag, delen)), meldingen };
    }

    case "veelhoek-buiten": {
      // VH8: strook rondom (n · ao + 15) met V-inkepingen boven en onder bij elke hoek; de plaat als polygoon (BK4)
      const x = v.extra!.veelhoek!;
      const strook = { ...bouwVeelhoekStrook(laag, x.n, x.zijde, x.hoogte, x.boven, x.onder), naam: "strook" as const };
      const plaat = polygoonUitslag(laag, { naam: "plaat", punten: x.plaat, omslag: x.plaat.map(() => x.plaatOmslag), aantal: 1 }, t);
      return { opties: enkel("strook", [alsDeel(laag, strook, "strook"), alsDeel(laag, plaat, "plaat")]), meldingen };
    }

    case "binnenlinnen": {
      // CH4: één strook per dunne plaat, over de plaat en beide spleten, 15 op de buurplaten
      const delen: PapierDeel[] = [];
      for (const s of v.extra?.stroken ?? []) {
        for (let i = 0; i < s.aantal; i++) delen.push(alsDeel(laag, { ...rechthoekDeel(laag, "binnenlinnen", s.lengte, s.breedte), naam: "binnenlinnen" }, s.aantal > 1 ? `${s.code}${i + 1}` : s.code));
      }
      return { opties: enkel("rechthoek", delen), meldingen };
    }

    case "kast-binnen": {
      // BB9: één vel over alle platen en spleten; past het niet, dan stukken met de naad in een spleet
      // H27.27, SPI2, V385 (0.9.4): het venster voor de acrylspiegel van K3, vooraf uitgesneden
      const sg = v.extra?.spiegelGat;
      if (v.extra?.binnenVel) {
        const spec = v.extra.binnenVel;
        const opties: Optie[] = binnenVelKeuzes(laag, spec, t).map((stukken) => ({ methode: "rechthoek", verlaagd: false, delen: stukken.map((s) => alsDeel(laag, sg ? velMetSpiegelGat(s, spec.rij, sg) : s.uitslag, String(s.uitslag.naam))) }));
        return { opties, meldingen };
      }
      const delen: PapierDeel[] = [];
      for (const p of v.extra?.platen ?? []) {
        // (de spiegel 2 binnen de rand: de lengte langs x, de voorrand onder; zoals spiegelMetVenster)
        const sp = spiegel(laag, p.lengte, p.breedte);
        const u = sg && sg.code === p.code ? { ...sp, sneden: [...(sp.sneden ?? []), ...omtrekSneden(sg.omtrek, (x, y) => [x - 2, p.breedte - 2 - y])] } : sp;
        for (let i = 0; i < p.aantal; i++) delen.push(alsDeel(laag, u, p.aantal > 1 ? `${p.code}.${i + 1}` : p.code));
      }
      return { opties: enkel("rechthoek", delen), meldingen };
    }

    case "schotpapier": {
      const delen: PapierDeel[] = [];
      // V888: de naam volgt de code van de stuklijst (SK2.1); het id (looprichting in een bestand) blijft zoals het was
      const naam = (code: string, n: number, i: number) => (n > 1 ? `${code}.${i + 1}` : code);
      for (const s of v.extra?.schotten ?? []) {
        for (let i = 0; i < s.aantal; i++) {
          const x = s.exemplaren?.[i];
          delen.push({ ...alsDeel(laag, s.handvat ? handvatvel(laag, { ...s, handvat: s.handvat }, s.rand ?? t) /* 27.35, FA33 */ : s.flappen === false ? kraagvel(laag, s.lengte, s.breedte, s.rand ?? t, s.binnenKorter ?? 0) : s.uitstek ? schotpapierUitstek(laag, s.lengte, s.breedte, s.rand ?? t, s.uitstek) : schotpapier(laag, s.lengte, s.breedte, s.rand ?? t, x?.zonder, s.eenHelft ? { begin: 0, eind: 0, plaats: "boven" } : opHetVel(x?.open), s.kops), naam(s.code, s.aantal, i), undefined, naam(s.was ?? s.code, s.aantal, i)), ...(s.code.includes(".") ? { plaatCode: s.code } : {}), ...(x ? { doel: x.stukken ?? [v.blokken[x.zijde]!.id] } : {}) });
        }
      }
      return { opties: enkel("rechthoek", delen), meldingen };
    }

    case "veelhoek-kraag": {
      // VK1–VK3 (plan 0.6.1): één strook om alle kraagdelen
      const k = v.extra!.veelhoekKraag!;
      return { opties: enkel("strook", [alsDeel(laag, veelhoekKraagPapier(laag, k.n, k.w, k.g, k.kh, k.t), "kraag")]), meldingen };
    }

    case "legplank": {
      // 6.1 (plan 0.6.1): één vel om elke legplank
      const l = v.extra!.legplank!;
      // LK1, V443 (0.9.5, stap H): het vel van een ladeplank heet daarnaar, niet "legplank" (de plank van O5)
      // LO1, V628 (0.9.6): het vel van de bovenplaat van een romp van de ladetoren heet "bovenplaat"
      const naam = l.boven ? "bovenplaat" : l.lade ? "ladeplank" : "legplank";
      const delen: PapierDeel[] = [];
      for (let i = 0; i < l.aantal; i++) delen.push(alsDeel(laag, legplankPapier(laag, l.lengte, l.diepte, l.t, naam), l.aantal > 1 ? `${naam}.${i + 1}` : naam));
      return { opties: enkel("rechthoek", delen), meldingen };
    }

    case "lade-front": {
      const fr = v.extra!.front!;
      const lades = v.extra?.lades ?? [{ lengte: fr.lengte, diepte: 0, hoogte: fr.hoogte }];
      // BK2: met frontplaat apart bekleden (omslag 12, hoek 45°); zonder frontplaat een opleg (front − 1
      // rondom), alleen als het papier anders is dan dat van lade.buiten
      if (fr.tf === 0 && !ctx.anderFrontpapier) return { opties: enkel("rechthoek", []), meldingen };
      // FP3 (0.9.5, stap H): het vel van de frontplaat heet daarnaar, niet naar het front van de lade
      const naam = fr.frontplaat ? "frontplaat" : "front";
      const delen = lades.map((l, i) => {
        const u = fr.tf > 0 ? plaatMetOmslag(laag, naam, l.lengte, l.hoogte, 12, fr.tf) : opleg(laag, l.lengte, l.hoogte, fr.boog);
        const doel = "front" in l && l.front ? [l.front] : undefined;
        return { ...alsDeel(laag, u, lades.length > 1 ? `${naam} (${i + 1})` : naam), ...(doel ? { doel } : {}) };
      });
      return { opties: enkel("rechthoek", delen), meldingen };
    }

    case "polygoon": {
      // H19.4, BK4: elk deel met zijn omslag per rand; inkepingen op de bissectrice, bogen om de 10°
      const delen: PapierDeel[] = [];
      for (const p of v.extra?.polygonen ?? []) {
        // H18.1 "2×, gespiegeld", H17.7 (STOP 2): van gelijke delen is elk tweede het spiegelbeeld (dak en bodem, links en
        // rechts: van buiten gezien gespiegeld; sierpapier heeft één goede kant)
        for (let i = 0; i < p.aantal; i++) delen.push({ ...alsDeel(laag, polygoonUitslag(laag, i % 2 === 1 ? gespiegeld(p) : p, t), p.aantal > 1 ? `${p.naam}.${i + 1}` : p.naam), ...(p.doel?.[i] ? { doel: p.doel[i]! } : {}) });
      }
      return { opties: enkel("stuk", delen), meldingen };
    }

    case "vrij-plaat": {
      const p = v.extra!.plaat!;
      // V55 (stap I): een spiegel met een inslag om de rand bij de opening
      if (p.inslag) return { opties: enkel("rechthoek", [alsDeel(laag, spiegelMetInslag(laag, p.lengte, p.breedte, p.inslag), "spiegel")]), meldingen };
      const omslag = p.omslag ?? 15;
      let deel = plaatMetOmslag(laag, "plaat", p.lengte, p.breedte, omslag, v.maat.Ho || t, p.zonderOmslag);
      // VN3 (bouwplan 0.8.7): het venster: in het bovenvel de flappen van OP6; in de spiegel (omslag 0) een uitgesneden gat
      // H27.28, BE4, V383 (0.9.4): het gat van een plateau: de flap gaat om de diepte (bed) of om n × t (door); zonder diepte G22
      if (p.gat) deel = omslag > 0 ? (p.gat.diepte !== undefined ? plaatMetVenster(deel, p.gat, p.lengte, p.breedte, omslag, p.gat.diepte, o, p.gat.zonderRand) : plaatMetVenster(deel, p.gat, p.lengte, p.breedte, omslag, t, omslag)) : spiegelMetVenster(deel, p.gat, p.breedte);
      // GP3, SF3, V360 (O-093-4): de duimuitsparing van een schuifdeksel: in het bovenvel de boog met de flappen van BK4;
      // in de spiegel een vooraf uitgesneden boog
      if (p.boog) deel = omslag > 0 ? plaatMetBoog(deel, p.boog, p.lengte, p.breedte, omslag, t) : spiegelMetBoog(deel, p.boog, p.lengte, p.breedte);
      // H27.28, BE4 (0.9.4): een vel zonder omslag met een eigen vorm (het bedvel): de contour is de omtrek
      if (p.omtrek && omslag === 0) deel = velMetOmtrek(deel, p.omtrek, p.breedte);
      // H27.31, ZN2, V602 (0.9.6): n gelijke platen (de armen): n gelijke vellen, elk met zijn eigen plaat
      if ((p.aantal ?? 1) > 1) return { opties: enkel("rechthoek", Array.from({ length: p.aantal! }, (_, i) => ({ ...alsDeel(laag, deel, `plaat (${i + 1})`), ...(p.doel?.[i] ? { doel: p.doel[i]! } : {}) }))), meldingen };
      return { opties: enkel("rechthoek", [alsDeel(laag, deel, "plaat")]), meldingen };
    }
  }
}

/** De standaarduitslag van een vlak (eerste vorm van de keuzelogica), voor het uitslagen-scherm. */
export function uitslagVanVlak(v: Bekledingsvlak, instelling: Pick<Bekledingslaag, "methode" | "o" | "f">, ctx: VlakContext): { optie: Optie | undefined; meldingen: TemplateMelding[] } {
  const r = optiesVoorVlak(v, instelling, ctx);
  return { optie: r.opties[0], meldingen: r.meldingen };
}


/** Plan 0.3, hoofdstuk 5 (uitslagen-scherm): per vlak de vormen (de eerste van elke methode) en meldingen. */
export interface VlakUitslag {
  vlak: Bekledingsvlak;
  papier: string | null;
  opties: Optie[];
  meldingen: TemplateMelding[];
}

export function uitslagenPerVlak(ontwerp: Ontwerp, vlakken: Bekledingsvlak[], blokken: Blok3D[]): VlakUitslag[] {
  const laag = (id: string) => (ontwerp.bekleding ?? []).filter((b) => b.vlakken === id || vlakIds(b.vlakken).includes(id)).at(-1);
  const papier = (id: string) => laag(id)?.papier ?? null;
  const ctx = contextVan(ontwerp, blokken, papier("lade.front") !== papier("lade.buiten"));
  return vlakken.map((v) => {
    const l = laag(v.id);
    // BK2, K14: het front vergelijkt met de buitenkant van dezelfde lade
    const eigen = v.type === "lade-front" ? { ...ctx, anderFrontpapier: papier(v.id) !== papier(v.id.replace(/front$/, "buiten")) } : ctx;
    const r = optiesVoorVlak(v, l ?? { methode: "automatisch" }, eigen);
    const gezien = new Set<string>();
    const opties = r.opties.filter((o) => !o.verlaagd && o.delen.length > 0 && !gezien.has(o.methode) && gezien.add(o.methode));
    return { vlak: v, papier: l?.papier ?? null, opties, meldingen: r.meldingen };
  });
}

/** H18.1, H19.4: het spiegelbeeld van een polygoondeel (x gespiegeld; polygoonUitslag zet de draairichting terug). */
function gespiegeld(p: PolyDeel): PolyDeel {
  const X = Math.max(...p.punten.map((q) => q[0])) + Math.min(...p.punten.map((q) => q[0]));
  return { ...p, punten: p.punten.map(([x, y]) => [X - x, y] as P2), ...(p.knikken ? { knikken: p.knikken.map((k) => X - k) } : {}), ...(p.knippen ? { knippen: p.knippen.map(([x, y]) => [X - x, y] as P2) } : {}) };
}

/**
 * V999 (0.9.7, STOP 3, antwoord 9; H11.2): waar het vel van een schot geen flap heeft, van de doos naar het vel. De helft y < hs van het vel
 * komt op de kant "max" van het schot. Het vel is getekend met de lijmkant naar de lezer (V190), dus zoals in het eerste beeld van het
 * bekleden: langs x van de doos loopt het vel van min naar max, langs z van max naar min.
 */
export function opHetVel(open: readonly OpenKant[] | undefined): OpenFlappen {
  const uit: OpenFlappen = open?.length ? { plaats: open } : {};
  for (const o of open ?? []) {
    const begin = (o.eind === "min") === (o.langs === 0);
    uit[begin ? "begin" : "eind"] = o.kant === "max" ? 0 : 1;
  }
  return uit;
}

/**
 * H27.27, SPI2, V385 (0.9.4): het venster voor de acrylspiegel in het deel K3 van het gedeelde binnenvel (BB9). In het
 * vel loopt de rij van de platen langs x (de breedte van elke plaat), de lengte langs y (2 binnen de rand). K3 begint aan
 * zijn scharnierrand (achter, naast K2): een punt y vanaf de voorrand ligt op x0 + (breedte − y); x vanaf links op y − 2.
 */
function velMetSpiegelGat(s: VelStuk, rij: readonly { code: string; breedte: number }[], sg: { code?: string; omtrek: [number, number][] }): Uitslagdeel {
  const deel = s.rij.find((x) => x.code !== null && x.code === sg.code);
  const plaat = rij.find((x) => x.code === sg.code);
  if (!deel || !plaat) return s.uitslag;
  const B = plaat.breedte;
  return { ...s.uitslag, sneden: [...(s.uitslag.sneden ?? []), ...omtrekSneden(sg.omtrek, (x, y) => [deel.x0 + B - y, s.y0 + x - 2])] };
}
