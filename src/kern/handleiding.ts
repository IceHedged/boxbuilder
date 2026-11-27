// H20 (plan 0.5, Y12; plan 0.6, Z1–Z5): de stappen van de handleiding. Vanaf 0.6 per onderdeel (BV1, OD1–OD4):
// elk onderdeel los gebouwd en bekleed in de vaste volgorde van BV2, daarna de samenvoegingen. Elke stap heeft een
// unieke kop (AZ5) en een aanzicht (AZ1–AZ3): welke blokken, in welke stand, uit welke kijkhoek. Eén bekleedstap per
// vlak (HL5), scharnieren (HL6), sluiting en lusjes (HL7), herhaling (HL8), dekkingstest (HL9), volgordetest (BV6).
// Geen DOM.
import type { Bekledingsvlak } from "./bekleding/vlakken";
import { alleVlakken, toewijzing } from "./bekleding/toewijzing";
import type { Ontwerp } from "./ontwerp";
import { alleBlokken, eigenBlokken, omdraaien, onderdelenVan, opTafel, vlakFase, type Onderdeel, type Samenvoeging } from "./onderdelen";
import { omhulling, schuifMat, transformeer, type Blok3D, type Vec3 } from "./ruimte";
import { lusjeBlokken, sluitingBlokken } from "./sluiting3d";
import { standVan, type Stand } from "./stand";
import type { TemplateResultaat } from "./templates";
import { kiesKijk, vlakIndexen, vlakkenVan, type Kijk, type Vlak3 } from "./zicht";

export type HStapSoort = "karton" | "bouw" | "bekleed" | "scharnieren" | "sluiting" | "lusje" | "samenvoegen" | "klaar";

/** Een tekst uit i18n: de sleutel, plaatshouders die zelf een sleutel zijn (`sleutels`) en vaste waarden. */
export interface Tekst {
  sleutel: string;
  sleutels?: Record<string, string>;
  waarden?: Record<string, string>;
}

/** H20.5: wat de tekening van een stap toont. */
export interface Aanzicht {
  onderdelen: string[];
  /** Per scharnier-id 0 … 1 (AZ2: eigen scharnieren open bij binnen bekleden); lades 0 … 1. */
  stand: Record<string, number>;
  kijk: Kijk;
  /** AZ3: 180° om de lengteas (deksel, klep, dekselbak binnen). */
  omgedraaid: boolean;
  /** AZ2: weggesneden blokken (doorsnede door de voorste wanden). */
  doorsnede?: string[];
  /** OD3: het nieuwe onderdeel staat verschoven (40 % van zijn maat) met een pijl naar zijn plaats. */
  verschuiving?: { blokken: string[]; d: Vec3 };
  /** AZ1: zichtbaar deel van het vlak of de nieuwe delen (0 … 1). */
  zicht: number;
}

export interface HStap {
  nummer: number;
  /** Uniek per stap: "bak.skelet", "bak.buiten:bak.buiten", "samen.bakOpKast" … */
  id: string;
  soort: HStapSoort;
  /** BV2: 1 skelet · 2 scharnieren onder papier · 3 buiten · 4 binnenscharnieren · 5 lusjes, lussen, pennen · 6 binnen · 7 front. */
  fase?: number;
  onderdeel?: string;
  samenvoeging?: string;
  /** HL10: eerste stap van een onderdeel (tussenkop "Onderdeel: …"). */
  nieuwOnderdeel?: boolean;
  /** AZ5: unieke kop. */
  kop: Tekst;
  uitleg: Tekst;
  /** De kartondelen die in deze stap gebouwd worden (HL9: elk deel in ten minste één bouwstap). */
  bouw: string[];
  /** Alle kartondelen waar de stap over gaat. */
  codes: string[];
  /** 6.1 (plan 0.6.1): bij een code die meer onderdelen delen (P: romp en legplanken) de eigen delen (P1, P4). */
  delen?: Record<string, string[]>;
  /** HL5: precies één bekledingsvlak per bekleedstap. */
  vlak?: string;
  /** HL6: de linnen scharnieren die in deze stap gemaakt worden. */
  scharnieren: string[];
  /** HL7: de sluiting (pen, lipje, lus). */
  sluiting?: boolean;
  /** HL7, BV3: het aantal lusjes (één per lade). */
  lusjes?: number;
  segment?: string;
  meetNa?: boolean;
  /** HL4: blok-ids in de tekening; `nieuw` in de accentkleur, de rest grijs. */
  zichtbaar: string[];
  nieuw: string[];
  /** HL8: herhaalde bouwsteen: de stap één keer, met "× n". */
  herhaling?: number;
  /** H20.9, GV6: droogtijd (kort: 10 min onder gewicht; lang: 24 uur), met het volgende onderdeel om aan te werken. */
  drogen?: Tekst;
  aanzicht: Aanzicht;
}

/** Alle blokken van de handleiding: de template, de sluiting, de lusjes en de stroken van de scharnieren. */
export function handleidingBlokken(r: TemplateResultaat): Blok3D[] {
  return alleBlokken(r);
}

/** De blokken van de template met sluiting en lusjes (zonder stroken), zoals de 3D-weergave ze toont. */
export function werkstukBlokken(r: TemplateResultaat): Blok3D[] {
  return [...r.blokken, ...(r.sluiting ? sluitingBlokken(r) : []), ...lusjeBlokken(r)];
}

/**
 * De vlakken van de handleiding (zonder vrije delen). N35, GV5 (plan 0.6.1): met "Bekleed alle bakken" uit worden de
 * bakken met hetzelfde papier (buiten en binnen) weer één vlak per kant, met het id van hun eerste bak: gelijke bakken
 * doen hun stappen samen (× n), een bak met een eigen papier krijgt een eigen reeks.
 */
export function handleidingVlakken(o: Ontwerp, r: TemplateResultaat): Bekledingsvlak[] {
  const vlakken = alleVlakken(o, r).filter((v) => v.groep !== "vrij");
  if (!o.bakkenApart) return vlakken;
  const papier = toewijzing(o, vlakken);
  const nrs = [...new Set(vlakken.map((v) => /^bak(\d+)\.(buiten|binnen)$/.exec(v.id)?.[1]).filter((x): x is string => x !== undefined))].map(Number).sort((a, b) => a - b);
  if (nrs.length < 2) return vlakken;
  const sleutel = (i: number) => `${papier[`bak${i}.buiten`] ?? "-"}|${papier[`bak${i}.binnen`] ?? "-"}`;
  const groepen = new Map<string, number[]>();
  for (const i of nrs) groepen.set(sleutel(i), [...(groepen.get(sleutel(i)) ?? []), i]);
  const uit: Bekledingsvlak[] = [];
  const gedaan = new Set<string>();
  for (const v of vlakken) {
    const m = /^bak(\d+)\.(buiten|binnen)$/.exec(v.id);
    if (!m) {
      uit.push(v);
      continue;
    }
    if (gedaan.has(v.id)) continue;
    const groep = groepen.get(sleutel(Number(m[1])))!;
    const leden = groep.map((i) => vlakken.find((x) => x.id === `bak${i}.${m[2]}`)!).filter(Boolean);
    for (const x of leden) gedaan.add(x.id);
    uit.push({ ...v, id: `bak${groep[0]}.${m[2]}`, blokken: leden.flatMap((x) => x.blokken), extra: { ...v.extra, lades: leden.flatMap((x) => x.extra?.lades ?? []) } });
  }
  return uit;
}

/** H16.4: de vlakken met papier (een vlak zonder papier wordt niet bekleed en heeft geen bekleedstap). */
export function vlakkenMetPapier(o: Ontwerp, r: TemplateResultaat): Bekledingsvlak[] {
  const vlakken = handleidingVlakken(o, r);
  const papier = toewijzing(o, vlakken);
  return vlakken.filter((v) => {
    if (papier[v.id] === null || papier[v.id] === undefined) return false;
    // BK2: een front zonder frontplaat met het papier van de lade is al bekleed (geen opleg, geen eigen stap)
    if (v.type === "lade-front" && (v.extra?.front?.tf ?? 0) === 0 && papier[v.id] === papier[v.id.replace(/front$/, "buiten")]) return false;
    return true;
  });
}

// ------------------------------------------------------------------ teksten

/** Tekstsleutel van de uitleg bij het skelet, per template en onderdeel (de bestaande teksten van 0.5). */
function skeletUitleg(r: TemplateResultaat, o: Onderdeel): string {
  if (r.template === "d3" && (o.id === "bak" || o.id === "klep")) return "tstap.kubusBouwen.uitleg";
  if (o.soort === "romp") return r.template === "d6" ? "tstap.kokerBouwen.uitleg" : r.template === "o5" || r.template === "d2" ? "tstap.kastBouwen.uitleg" : "tstap.rompBouwen.uitleg";
  const vast: Partial<Record<Onderdeel["soort"], string>> = {
    helft: "tstap.helftBouwen.uitleg",
    deur: "tstap.deurenBouwen.uitleg",
    plaat: "huitleg.skelet.middendriehoek",
    schaal: "tstap.schalenBouwen.uitleg",
    kap: "tstap.kappenBouwen.uitleg",
    lade: "huitleg.skelet.lade",
    dekselbak: "huitleg.skelet.dekselbak",
    deksel: "huitleg.skelet.deksel",
    kraag: "huitleg.skelet.kraag",
    bak: "tstap.bakBouwen.uitleg",
  };
  return vast[o.soort] ?? "huitleg.skelet.algemeen";
}

/** H20.1, TX2: de eigenschappen van een onderdeel die een zin in de tekst bepalen. */
interface Eigenschappen {
  schotten: boolean;
  lusje: boolean;
  scharnieren: boolean;
  sluiting: boolean;
}

/**
 * H20.1, TX1–TX3 (plan 0.6.1): de tekst van een bekleedstap volgt uit stapsoort × vlaktype × onderdeel × eigenschappen.
 * Een zin over schotten, lusjes, scharnieren of de sluiting alleen als het onderdeel ze heeft; linnen over een spleet
 * is geen buitenbekleding; een kraag is geen schot.
 */
function bekleedUitleg(o: Onderdeel, v: Bekledingsvlak, fase: number, e: Eigenschappen): string {
  if (v.type === "kast-buiten") return "tstap.kastBekleden.uitleg";
  if (v.type === "kast-binnen" && o.soort === "kast") return "tstap.kastBinnen.uitleg";
  if (v.id === "kast.scharnieren") return "huitleg.binnenScharnier";
  if (v.type === "binnenlinnen") return "tstap.binnenlinnen.uitleg";
  // TX3: een linnen strook binnen een onderdeel (D7: de klep) is een scharnier, geen buitenkant
  if (fase === 4 || v.id === "scharnier") return "huitleg.linnenStrook";
  if (v.type === "veelhoek-kraag") return "huitleg.kraagMaken";
  if (o.soort === "kraag") return "huitleg.kraagBekleden";
  if (v.type === "schotpapier") return "tstap.schottenBekleden.uitleg";
  if (v.type === "lade-front") return "huitleg.front";
  if (fase === 6) {
    if ((o.soort === "bak" || o.soort === "romp") && e.schotten) return "tstap.bakBinnen.uitleg";
    if (e.lusje) return "huitleg.binnenNaLusje";
    if (e.sluiting) return "huitleg.binnenNaSluiting";
    if (e.scharnieren) return "huitleg.binnenNaScharnier";
    return o.soort === "bak" || o.soort === "romp" || o.soort === "helft" ? "huitleg.bakBinnen" : "huitleg.binnen";
  }
  return "huitleg.buiten";
}

// ------------------------------------------------------------------ planning (BV1, BV2, BV5, BV7)

type Taak = { soort: "fase"; o: string; f: number } | { soort: "samen"; s: Samenvoeging } | { soort: "sluiting"; delen: string[] };

/** BV7: de volgorde volgt uit de onderdelen, de fases van BV2 en de samenvoegingen. */
function plan(onderdelen: Onderdeel[], samen: Samenvoeging[], sluiting: string[]): Taak[] {
  const idx = new Map(onderdelen.map((o, i) => [o.id, i]));
  const taken: { taak: Taak; sleutel: string; na: string[]; prio: [number, number] }[] = [];
  const fk = (o: string, f: number) => `${o}#${f}`;
  for (const o of onderdelen) {
    for (let f = 1; f <= 7; f++) taken.push({ taak: { soort: "fase", o: o.id, f }, sleutel: fk(o.id, f), na: f > 1 ? [fk(o.id, f - 1)] : [], prio: [idx.get(o.id)!, f] });
  }
  for (const s of samen) {
    const na = s.delen.map((d) => fk(d, s.fase?.[d] ?? 7));
    taken.push({ taak: { soort: "samen", s }, sleutel: `samen#${s.id}`, na, prio: [Math.max(...s.delen.map((d) => idx.get(d) ?? 0)), 7.5] });
    for (const [o, f] of Object.entries(s.voor ?? {})) taken.find((t) => t.sleutel === fk(o, f))?.na.push(`samen#${s.id}`);
  }
  // SC3, N24: schotten plaatsen vóór elke andere samenvoeging met de gastheer (op de kast, in de romp, in de toren);
  // 6.6: in een bak met een kraag komen de schotten ná de kraag (de schothoogte hangt van de kraag af)
  for (const s of samen.filter((x) => x.eerst)) {
    const gastheer = s.delen[0]!;
    for (const t of taken) if (t.taak.soort === "samen" && t.taak.s !== s && !t.taak.s.eerst && t.taak.s.delen.includes(gastheer)) t.na.push(`samen#${s.id}`);
    if (s.id.startsWith("schottenPlaatsen")) {
      for (const k of samen.filter((x) => x.eerst && x !== s && x.delen[0] === gastheer && !x.id.startsWith("schottenPlaatsen"))) taken.find((t) => t.sleutel === `samen#${s.id}`)!.na.push(`samen#${k.id}`);
    }
  }
  // BV4: lus en pen ná buiten (fase 4 klaar) en vóór binnen (fase 6) van elk onderdeel met een deel van de sluiting
  if (sluiting.length) {
    taken.push({ taak: { soort: "sluiting", delen: sluiting }, sleutel: "sluiting", na: sluiting.map((o) => fk(o, 4)), prio: [Math.max(...sluiting.map((o) => idx.get(o) ?? 0)), 5] });
    for (const o of sluiting) taken.find((t) => t.sleutel === fk(o, 6))!.na.push("sluiting");
  }
  const klaar = new Set<string>();
  const uit: Taak[] = [];
  while (klaar.size < taken.length) {
    const klaarVoor = taken.filter((t) => !klaar.has(t.sleutel) && t.na.every((n) => klaar.has(n) || !taken.some((x) => x.sleutel === n)));
    if (klaarVoor.length === 0) throw new Error(`BV: kring in de bouwvolgorde: ${taken.filter((t) => !klaar.has(t.sleutel)).map((t) => `${t.sleutel} na ${t.na.filter((n) => !klaar.has(n)).join("+")}`).join("; ")}`);
    klaarVoor.sort((a, b) => a.prio[0] - b.prio[0] || a.prio[1] - b.prio[1]);
    const t = klaarVoor[0]!;
    klaar.add(t.sleutel);
    uit.push(t.taak);
  }
  return uit;
}

// ------------------------------------------------------------------ stappen

/**
 * H20 (plan 0.6): de stappen van een ontwerp. Karton snijden → per onderdeel skelet, scharnieren onder papier,
 * buiten, binnenscharnieren, lusjes en sluiting, binnen, front (BV2) → samenvoegingen waar ze klaar voor zijn → Klaar.
 */
export function handleidingStappen(o: Ontwerp, r: TemplateResultaat): HStap[] {
  const vlakkenAlle = handleidingVlakken(o, r);
  const metPapier = new Set(vlakkenMetPapier(o, r).map((v) => v.id));
  const { onderdelen, samenvoegingen } = onderdelenVan(r, vlakkenAlle);
  const perVlak = new Map(vlakkenAlle.map((v) => [v.id, v]));
  const blokken = alleBlokken(r);
  const perBlok = new Map(blokken.map((b) => [b.id, b]));
  const kartonCodes = new Set(r.karton.map((d) => d.code));
  const scharnierPer = new Map((r.linnenScharnieren ?? []).map((s) => [s.id, s]));
  const vanBlok = new Map<string, string>();
  for (const x of onderdelen) for (const b of x.blokken) vanBlok.set(b, x.id);
  const sluitingIds = r.sluiting ? sluitingBlokken(r).map((b) => b.id) : [];
  const sluitingDelen = [...new Set(sluitingIds.map((id) => vanBlok.get(id)).filter((x): x is string => x !== undefined))];
  const lusjes = lusjeBlokken(r);
  const uit: Omit<HStap, "nummer" | "aanzicht">[] = [];
  const kaal = (b: Blok3D) => b.materiaal === "karton" && !b.volgt && !sluitingIds.includes(b.id);
  const codesVan = (x: Onderdeel) => [...new Set(x.blokken.map((id) => perBlok.get(id)!).filter(kaal).map((b) => b.code))].filter((c) => kartonCodes.has(c));
  // per onderdeel: wat al gedaan is (stroken, lusjes en sluiting verschijnen pas na hun stap)
  const gedaanStroken = new Set<string>();
  let sluitingGedaan = false;
  let lusjeGedaan = false;
  const gebouwd = new Set<string>();
  const begonnen = new Set<string>();
  const geheel = new Set<string>();

  uit.push({ id: "karton", soort: "karton", kop: { sleutel: "tstap.karton.kop" }, uitleg: { sleutel: "tstap.karton.uitleg" }, bouw: [], codes: [...kartonCodes], scharnieren: [], zichtbaar: [], nieuw: [] });

  const zichtbaarVan = (x: Onderdeel) => {
    const eerste = new Set(x.exemplaren[0] ?? x.blokken);
    return x.blokken.filter((id) => {
      if (!eerste.has(id)) return false;
      const b = perBlok.get(id)!;
      if (b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen") return gedaanStroken.has(id.split(":")[0]!);
      if (sluitingIds.includes(id)) return sluitingGedaan;
      if (lusjes.some((l) => l.id === id)) return lusjeGedaan;
      return true;
    });
  };
  const strokenVan = (ids: string[]) => ids.flatMap((id) => scharnierPer.get(id)?.stroken.map((s) => s.id) ?? []);

  const stap = (x: Onderdeel, f: number, s: Omit<HStap, "nummer" | "aanzicht" | "onderdeel" | "fase" | "zichtbaar" | "herhaling">) => {
    const eerste = !begonnen.has(x.id);
    begonnen.add(x.id);
    for (const id of s.scharnieren) gedaanStroken.add(id);
    uit.push({ ...s, onderdeel: x.id, fase: f, zichtbaar: zichtbaarVan(x), ...(x.herhaling ? { herhaling: x.herhaling } : {}), ...(eerste ? { nieuwOnderdeel: true } : {}) });
  };
  const naam = (x: Onderdeel) => ({ onderdeel: x.naam ?? `onderdeel.${x.id}` });

  for (const taak of plan(onderdelen, samenvoegingen, sluitingDelen)) {
    if (taak.soort === "sluiting") {
      sluitingGedaan = true;
      const x = onderdelen.find((d) => d.id === vanBlok.get(sluitingIds[0]!))!;
      stap(x, 5, { id: `${x.id}.sluiting`, soort: "sluiting", kop: { sleutel: "hkop.sluiting", sleutels: naam(x) }, uitleg: { sleutel: "tstap.sluiting.uitleg" }, bouw: [], codes: [], scharnieren: [], sluiting: true, nieuw: sluitingIds });
      continue;
    }
    if (taak.soort === "samen") {
      const s = taak.s;
      for (const d of s.delen) geheel.add(d);
      for (const id of s.scharnieren) gedaanStroken.add(id);
      const nieuwDeel = onderdelen.find((d) => d.id === s.delen.at(-1))!;
      // SC5: schotten plaatsen: de gastheer alleen (het exemplaar met de eerste schotten), met de schotten
      const inzet = s.eerst && nieuwDeel.gastheer;
      const gastheer = inzet ? onderdelen.find((d) => d.id === nieuwDeel.gastheer!.id) : undefined;
      const delenVan = inzet
        ? [...(gastheer!.exemplaren[nieuwDeel.gastheer!.exemplaren[0] ?? 0] ?? gastheer!.blokken), ...(nieuwDeel.exemplaren[0] ?? nieuwDeel.blokken)]
        : [...geheel].flatMap((d) => onderdelen.find((x) => x.id === d)!.blokken);
      const zichtbaar = delenVan.filter((id) => {
        const b = perBlok.get(id)!;
        if (b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen") return gedaanStroken.has(id.split(":")[0]!);
        if (sluitingIds.includes(id)) return sluitingGedaan;
        if (lusjes.some((l) => l.id === id)) return lusjeGedaan;
        return true;
      });
      const vlak = s.vlak && metPapier.has(s.vlak) ? s.vlak : undefined;
      uit.push({
        id: `samen.${s.id}`,
        soort: "samenvoegen",
        samenvoeging: s.id,
        kop: s.kop ?? { sleutel: `samen.${s.id}.kop` },
        uitleg: s.uitleg ?? { sleutel: `samen.${s.id}.uitleg` },
        bouw: [],
        codes: [...new Set(s.delen.flatMap((d) => codesVan(onderdelen.find((x) => x.id === d)!)))],
        ...(vlak ? { vlak } : {}),
        scharnieren: s.scharnieren,
        zichtbaar,
        nieuw: s.verbinding === "linnen" ? strokenVan(s.scharnieren) : nieuwDeel.blokken.filter((id) => zichtbaar.includes(id)),
        ...(s.segment ? { segment: s.segment } : {}),
        ...(s.meetNa ? { meetNa: true } : {}),
        ...(nieuwDeel.herhaling && s.verbinding !== "linnen" ? { herhaling: nieuwDeel.herhaling } : {}),
        // SC5: de gastheer is nog los (niet op de kast, niet in de romp)
      });
      continue;
    }
    const x = onderdelen.find((d) => d.id === taak.o)!;
    const f = taak.f;
    const vlakken = x.vlakken.map((id) => perVlak.get(id)!).filter((v) => metPapier.has(v.id));
    // TX2: wat dit onderdeel heeft
    const eig: Eigenschappen = {
      schotten: onderdelen.some((d) => d.gastheer?.id === x.id),
      lusje: x.soort === "lade" && lusjes.length > 0,
      scharnieren: x.scharnieren.some((id) => scharnierPer.get(id)?.zijde === "binnen"),
      sluiting: sluitingDelen.includes(x.id),
    };
    const vanFase = (n: number) => vlakken.filter((v) => (vlakFase(v) === 7 ? 7 : vlakFase(v)) === n);
    const codes = codesVan(x);
    // een kast, schotten en legplanken: snijden en bekleden in één stap (geen skelet)
    // VK5 (plan 0.6.1): de kraag van de veelhoekbak wordt op het papier gemaakt: één stap "Kraag maken en bekleden"
    const opPapier = x.soort === "kraag" && vlakken.some((v) => v.type === "veelhoek-kraag");
    const samen = (x.soort === "kast" || x.soort === "schotten" || x.soort === "legplank" || opPapier) && vanFase(3).length > 0;
    const eigen = x.scharnieren.map((id) => scharnierPer.get(id)!).filter(Boolean);
    const vlakKop = (v: Bekledingsvlak, basis: string, n: number) =>
      n > 1 ? { sleutel: `${basis}Vlak`, sleutels: { ...naam(x), vlak: `vlak.${v.id}` } } : { sleutel: basis, sleutels: naam(x) };
    if (f === 1 && !samen) {
      const nieuw = (x.exemplaren[0] ?? x.blokken).filter((id) => kaal(perBlok.get(id)!));
      for (const c of codes) gebouwd.add(c);
      stap(x, 1, { id: `${x.id}.skelet`, soort: "bouw", kop: { sleutel: "hkop.skelet", sleutels: naam(x) }, uitleg: { sleutel: skeletUitleg(r, x), ...(x.soort === "lade" && lusjes.length ? { waarden: {} } : {}) }, bouw: codes, codes, scharnieren: [], nieuw });
    }
    if (f === 2) {
      // BV5: scharnieren die onder het papier liggen (N22: buitenstroken onder sierpapier); en buitenscharnieren
      // van een vlak zonder papier
      const onder = eigen.filter((s) => s.zijde === "buiten" && (s.onderPapier || !metPapier.has(s.vlak))).map((s) => s.id);
      if (onder.length) stap(x, 2, { id: `${x.id}.onderScharnier`, soort: "scharnieren", kop: { sleutel: "hkop.onderScharnier", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.onderScharnier" }, bouw: [], codes: [], scharnieren: onder, nieuw: strokenVan(onder) });
    }
    if (f === 3 || f === 6 || f === 7) {
      const lijst = vanFase(f);
      const omgedraaid = f === 6 && (x.soort === "deksel" || x.soort === "dekselbak");
      lijst.forEach((v, i) => {
        const bouw = samen && f === 3 && i === 0 ? codes : [];
        for (const c of bouw) gebouwd.add(c);
        const hier = eigen.filter((s) => s.vlak === v.id && s.zijde === "buiten" && !s.onderPapier).map((s) => s.id);
        const basis = v.type === "veelhoek-kraag" ? "hkop.kraagMaken" : f === 3 ? "hkop.buiten" : f === 7 ? "hkop.front" : omgedraaid ? "hkop.binnenOm" : "hkop.binnen";
        stap(x, f, {
          id: `${x.id}.${f === 3 ? "buiten" : f === 7 ? "front" : "binnen"}:${v.id}`,
          soort: "bekleed",
          kop: vlakKop(v, basis, lijst.length),
          uitleg: { sleutel: bekleedUitleg(x, v, f, eig) },
          bouw,
          codes,
          vlak: v.id,
          scharnieren: hier,
          nieuw: bouw.length ? (x.exemplaren[0] ?? x.blokken).filter((id) => kaal(perBlok.get(id)!)) : [],
        });
      });
    }
    if (f === 4) {
      for (const v of vanFase(4)) {
        // N34: de buitenstroken van "kast.scharnieren" zijn al gelijmd (fase 2, onder het papier)
        const hier = eigen.filter((s) => s.vlak === v.id && (s.zijde === "binnen" || !s.onderPapier)).map((s) => s.id);
        stap(x, 4, { id: `${x.id}.binnenlinnen:${v.id}`, soort: "bekleed", kop: { sleutel: "hkop.binnenlinnen", sleutels: naam(x) }, uitleg: { sleutel: bekleedUitleg(x, v, 4, eig) }, bouw: [], codes, vlak: v.id, scharnieren: hier, nieuw: strokenVan(hier) });
      }
      const gedaan = new Set(uit.flatMap((s) => s.scharnieren));
      const binnen = eigen.filter((s) => !gedaan.has(s.id)).map((s) => s.id);
      if (binnen.length) stap(x, 4, { id: `${x.id}.binnenScharnier`, soort: "scharnieren", kop: { sleutel: "hkop.binnenScharnier", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.binnenScharnier" }, bouw: [], codes: [], scharnieren: binnen, nieuw: strokenVan(binnen) });
    }
    if (f === 5 && x.soort === "lade" && lusjes.length) {
      lusjeGedaan = true;
      // BV3: lusje ná buiten, vóór binnen
      stap(x, 5, { id: `${x.id}.lusje`, soort: "lusje", kop: { sleutel: "hkop.lusje", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.lusje" }, bouw: [], codes: [], scharnieren: [], lusjes: lusjes.length, nieuw: lusjes.filter((l) => (x.exemplaren[0] ?? []).includes(l.id)).map((l) => l.id) });
    }
    // een onderdeel zonder skelet- en bekleedstap (bijv. een kast zonder papier): toch een bouwstap (HL9)
    if (f === 7 && codes.some((c) => !gebouwd.has(c))) {
      const rest = codes.filter((c) => !gebouwd.has(c));
      for (const c of rest) gebouwd.add(c);
      stap(x, 7, { id: `${x.id}.skelet`, soort: "bouw", kop: { sleutel: "hkop.skelet", sleutels: naam(x) }, uitleg: { sleutel: skeletUitleg(r, x) }, bouw: rest, codes, scharnieren: [], nieuw: (x.exemplaren[0] ?? x.blokken).filter((id) => kaal(perBlok.get(id)!)) });
    }
  }
  // HL6: scharnieren die nergens gemaakt worden, in een eigen stap vóór "Klaar"
  const gedaan = new Set(uit.flatMap((s) => s.scharnieren));
  const rest = (r.linnenScharnieren ?? []).filter((s) => !gedaan.has(s.id)).map((s) => s.id);
  if (rest.length) uit.push({ id: "scharnieren", soort: "scharnieren", kop: { sleutel: "tstap.scharnieren.kop" }, uitleg: { sleutel: "tstap.scharnieren.uitleg" }, bouw: [], codes: [], scharnieren: rest, zichtbaar: blokken.map((b) => b.id), nieuw: strokenVan(rest) });
  const open = (r.scharnieren?.length ?? 0) > 0 || (r.lades?.length ?? 0) > 0;
  uit.push({ id: open ? "klaar" : "drogen", soort: "klaar", kop: { sleutel: "tstap.klaar.kop" }, uitleg: { sleutel: r.template === "chitsu" ? "tstap.drogenOpen.uitleg" : "tstap.drogen.uitleg" }, bouw: [], codes: [], scharnieren: [], zichtbaar: blokken.map((b) => b.id), nieuw: [] });
  // 6.1: een code die bij meer onderdelen hoort (P van de ladekast): per stap de eigen delen
  const codeOnderdelen = new Map<string, Set<string>>();
  for (const x of onderdelen) for (const id of x.blokken) {
    const b = perBlok.get(id)!;
    if (!kaal(b)) continue;
    codeOnderdelen.set(b.code, (codeOnderdelen.get(b.code) ?? new Set()).add(x.id));
  }
  for (const s of uit) {
    const x = s.onderdeel ? onderdelen.find((d) => d.id === s.onderdeel) : undefined;
    if (!x || s.bouw.length === 0) continue;
    const gedeeld = s.bouw.filter((c) => (codeOnderdelen.get(c)?.size ?? 0) > 1);
    if (gedeeld.length) s.delen = Object.fromEntries(gedeeld.map((c) => [c, x.blokken.filter((id) => perBlok.get(id)!.code === c && kaal(perBlok.get(id)!))]));
  }
  // H20.9, GV6: droogtijd per stap; na een lange droogtijd: "ga intussen verder met <onderdeel>"
  uit.forEach((s, i) => {
    if (s.soort === "karton" || s.soort === "klaar") return;
    const sv = s.samenvoeging ? samenvoegingen.find((x) => x.id === s.samenvoeging) : undefined;
    if (sv && sv.verbinding === "schuif") return;
    const lang = (sv?.verbinding === "lijm") || (s.vlak !== undefined && perVlak.get(s.vlak)?.type === "kast-buiten");
    if (!lang) {
      s.drogen = { sleutel: "drogen.kort" };
      return;
    }
    const hier = s.onderdeel ?? sv?.delen.at(-1);
    const volgende = uit.slice(i + 1).find((x) => x.onderdeel && x.onderdeel !== hier);
    const x = volgende ? onderdelen.find((d) => d.id === volgende.onderdeel) : undefined;
    s.drogen = x ? { sleutel: "drogen.langVerder", sleutels: { onderdeel: x.naam ?? `onderdeel.${x.id}` } } : { sleutel: "drogen.lang" };
  });
  const omnummer = uit.map((s, i) => ({ nummer: i + 1, ...s }));
  return omnummer.map((s) => ({ ...s, aanzicht: aanzichtVan(o, r, s, onderdelen, samenvoegingen, vlakkenAlle) }));
}

// ------------------------------------------------------------------ aanzicht (AZ1–AZ3, OD2, OD3)

/** AZ2: de scharnieren die helemaal binnen een onderdeel liggen (de klep van de binnendoos van D7). */
function eigenDraaiing(r: TemplateResultaat, x: Onderdeel): string[] {
  const ids = new Set(x.blokken);
  return (r.scharnieren ?? []).filter((s) => s.blokken.every((b) => ids.has(b)) && x.blokken.some((b) => !s.blokken.includes(b) && !b.includes(":"))).map((s) => s.id);
}

/** De stand van een samenvoeging: kasten en deuren open zodat de delen te zien zijn, een lade half in de romp. */
function samenStand(r: TemplateResultaat, s: Samenvoeging): Stand {
  const open = s.verbinding === "linnen" ? 0.5 : (r.scharnieren?.length ?? 0) > 0 ? 1 : 0;
  const lades = Object.fromEntries((r.lades ?? []).map((l) => [l.id, s.id === "ladePassen" ? 0.5 : s.id === "kappenSchuiven" ? 1 : 0]));
  return { open, lades, deksel: 0 };
}

/**
 * De blokken van een stap zoals de tekening ze toont (OD2: een onderdeel los in zijn eigen assenstelsel; OD3: een
 * samenvoeging in het geheel, het nieuwe onderdeel verschoven). Zonder kijkdraaiing.
 */
export function stapBlokken(r: TemplateResultaat, stap: Pick<HStap, "soort" | "onderdeel" | "samenvoeging" | "zichtbaar" | "fase"> & { aanzicht?: Pick<Aanzicht, "omgedraaid" | "stand" | "doorsnede" | "verschuiving"> }, ctx = context(r)): Blok3D[] {
  const zicht = new Set(stap.zichtbaar);
  if (stap.onderdeel) {
    const x = ctx.onderdelen.find((d) => d.id === stap.onderdeel)!;
    const stand = stap.aanzicht?.stand ?? {};
    const scharnieren = Object.keys(stand).filter((id) => (r.scharnieren ?? []).some((s) => s.id === id));
    const basis = scharnieren.length ? standVan(r, { open: 0, lades: {}, deksel: 0, scharnieren: stand }, ctx.blokken) : ctx.blokken;
    let b = eigenBlokken(r, x, basis).filter((z) => zicht.has(z.id) && !(stap.aanzicht?.doorsnede ?? []).includes(z.id));
    // SC4: schotten bekleden: één schot per soort (SL, SK), los en plat op de tafel, naast elkaar; geen samengesteld kruis
    if (x.soort === "schotten" && stap.fase === 3) return platteSchotten(b);
    if (stap.aanzicht?.omgedraaid) b = omdraaien(b);
    return opTafel(b);
  }
  if (stap.samenvoeging) {
    const s = ctx.samenvoegingen.find((x) => x.id === stap.samenvoeging)!;
    let b = standVan(r, samenStand(r, s), ctx.blokken).filter((z) => zicht.has(z.id));
    const v = stap.aanzicht?.verschuiving;
    if (v) {
      const ids = new Set(v.blokken);
      b = b.map((z) => (ids.has(z.id) ? transformeer(z, schuifMat(v.d)) : z));
    }
    return b;
  }
  return ctx.blokken.filter((z) => zicht.has(z.id));
}

/** SC4: van elke soort schot (code) het eerste, plat (de dikte omhoog), naast elkaar met 15 ertussen. */
function platteSchotten(blokken: Blok3D[]): Blok3D[] {
  const uit: Blok3D[] = [];
  let z = 0;
  for (const code of [...new Set(blokken.map((b) => b.code))]) {
    const b = blokken.find((x) => x.code === code)!;
    const m = [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]].sort((p, q) => q - p);
    const vorm = { min: [0, 0, z] as Vec3, max: [m[0]!, m[2]!, z + m[1]!] as Vec3 };
    const { vorm: _weg, ...rest } = b;
    void _weg;
    uit.push({ ...rest, ...vorm });
    z += m[1]! + 15;
  }
  return uit;
}

/** Gedeelde gegevens voor de aanzichten van één ontwerp. */
export function context(r: TemplateResultaat, bekleding: Bekledingsvlak[] = r.bekleding) {
  const { onderdelen, samenvoegingen } = onderdelenVan(r, bekleding);
  return { onderdelen, samenvoegingen, blokken: alleBlokken(r) };
}

/** OD3: richting en afstand (40 % van zijn maat) waarover het nieuwe onderdeel van zijn plaats staat. */
function verschuivingVan(r: TemplateResultaat, s: Samenvoeging, blokken: Blok3D[], nieuw: string[]): Vec3 | undefined {
  if (s.verbinding === "linnen" || nieuw.length === 0) return undefined;
  const ids = new Set(nieuw);
  const n = blokken.filter((b) => ids.has(b.id));
  const rest = blokken.filter((b) => !ids.has(b.id));
  if (n.length === 0) return undefined;
  const hn = omhulling(n);
  let d: Vec3 = [0, 1, 0];
  const lade = (r.lades ?? []).find((l) => l.blokken.some((b) => ids.has(b)));
  if (lade && s.verbinding === "schuif" && lade.id !== "deksel") d = [...lade.richting];
  else if (s.verbinding === "lijm" && rest.length) {
    const hr = omhulling(rest);
    const c = [0, 1, 2].map((i) => (hn.min[i]! + hn.max[i]! - hr.min[i]! - hr.max[i]!) / 2) as Vec3;
    const l = Math.hypot(...c);
    if (l > 1e-6) d = [c[0] / l, c[1] / l, c[2] / l];
  }
  const maat = Math.abs(d[0]) * (hn.max[0] - hn.min[0]) + Math.abs(d[1]) * (hn.max[1] - hn.min[1]) + Math.abs(d[2]) * (hn.max[2] - hn.min[2]);
  const f = 0.4 * maat;
  return [d[0] * f, d[1] * f, d[2] * f];
}

/**
 * AZ2: mogelijke doorsneden: de buitenste wand(en) aan één kant (+x, +z, +y, −x, −z) of twee kanten (+x en +z)
 * weglaten. Een wand is een plaat die dun is langs die as en in het buitenste kwart ligt.
 */
function doorsneden(blokken: Blok3D[]): Set<string>[] {
  const h = omhulling(blokken);
  const kant = (as: 0 | 1 | 2, plus: boolean) =>
    blokken.filter((b) => {
      if (b.materiaal !== "karton") return false;
      const m = [0, 1, 2].map((i) => b.max[i]! - b.min[i]!);
      if (m[as]! > Math.min(...m) + 1e-6) return false;
      const c = (b.min[as]! + b.max[as]!) / 2;
      const l = h.max[as]! - h.min[as]!;
      return plus ? c > h.max[as]! - l / 4 : c < h.min[as]! + l / 4;
    }).map((b) => b.id);
  const sets = [kant(0, true), kant(2, true), kant(1, true), kant(0, false), kant(2, false), [...kant(0, true), ...kant(2, true)], [...kant(1, true), ...kant(2, true)], [...kant(0, true), ...kant(1, true)], [...kant(0, true), ...kant(1, true), ...kant(2, true)]];
  return sets.filter((s) => s.length > 0 && s.length < blokken.length).map((s) => new Set(s));
}



/** AZ1–AZ3: het aanzicht van een stap. */
function aanzichtVan(o: Ontwerp, r: TemplateResultaat, stap: Omit<HStap, "aanzicht">, onderdelen: Onderdeel[], samen: Samenvoeging[], vlakken: Bekledingsvlak[]): Aanzicht {
  const ctx = { onderdelen, samenvoegingen: samen, blokken: alleBlokken(r) };
  const x = stap.onderdeel ? onderdelen.find((d) => d.id === stap.onderdeel) : undefined;
  const s = stap.samenvoeging ? samen.find((d) => d.id === stap.samenvoeging) : undefined;
  const binnen = stap.fase === 6 || stap.fase === 7;
  const stand: Record<string, number> = {};
  // AZ2: binnen bekleden: de eigen scharnieren van het onderdeel open
  if (x && binnen) for (const id of eigenDraaiing(r, x)) stand[id] = 1;
  const omgedraaid = !!x && stap.fase === 6 && (x.soort === "deksel" || x.soort === "dekselbak");
  let verschuiving: Aanzicht["verschuiving"];
  if (s) {
    const blokken = stapBlokken(r, { ...stap, aanzicht: { omgedraaid: false, stand } }, ctx);
    const nieuweDelen = onderdelen.find((d) => d.id === s.delen.at(-1))!.blokken;
    const d = verschuivingVan(r, s, blokken, nieuweDelen);
    if (d) verschuiving = { blokken: nieuweDelen, d };
  }
  const basis = { onderdelen: x ? [x.id] : s ? [...s.delen] : [], stand, omgedraaid, ...(verschuiving ? { verschuiving } : {}) };
  if (stap.soort === "karton" || stap.soort === "klaar") return { ...basis, kijk: "boven-voor-rechts", zicht: 1 };
  const blokken = stapBlokken(r, { ...stap, aanzicht: basis }, ctx);
  // het doel: de zijden van het vlak, anders de nieuwe delen (alle zijden)
  const vlak = stap.vlak ? vlakken.find((v) => v.id === stap.vlak) : undefined;
  const zijden = vlak ? vlakIndexen(vlak, ctx.blokken) : undefined;
  const nieuw = new Set(stap.nieuw);
  const metZijden = zijden !== undefined && zijden.size > 0;
  // het doel: de zijden van het vlak (en de nieuwe linnen stroken); zonder vlak de nieuwe delen
  const strookIds = new Set(blokken.filter((b) => b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen").map((b) => b.id));
  const doel = (v: Vlak3) => (metZijden ? (nieuw.has(v.blok) && strookIds.has(v.blok)) || (zijden!.get(v.blok)?.has(v.index) ?? false) : nieuw.has(v.blok));
  // AZ1: voorkeur van boven (een bekleedstap buiten mag van onder als de bodem het grootste deel is)
  const vanBoven: Kijk[] = ["boven-voor-rechts", "boven-voor-links", "boven-achter-rechts", "boven-achter-links"];
  const voorkeur: Kijk[] = binnen || stap.soort !== "bekleed" ? vanBoven : ["boven-voor-rechts"];
  // de dunne linnen stroken dekken het vlak niet af (ze liggen erop); alleen als ze zelf nieuw zijn tellen ze
  const strook = (b: Blok3D) => b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen";
  const vlakkenVanStap = (b: Blok3D[]) => b.filter((z) => !strook(z) || nieuw.has(z.id)).flatMap(vlakkenVan);
  let keuze = kiesKijk(vlakkenVanStap(blokken), doel, voorkeur);
  let doorsnede: string[] | undefined;
  // AZ2: binnen nog < 40 % zichtbaar: een doorsnede door de voorste wanden (de blokken aan de kant van de kijker)
  if (binnen && keuze.zicht < 0.4 && metZijden) {
    for (const weg of doorsneden(blokken)) {
      const rest = blokken.filter((b) => !weg.has(b.id));
      const k = kiesKijk(vlakkenVanStap(rest), doel, voorkeur);
      if (k.zicht > keuze.zicht + 0.02) {
        keuze = k;
        doorsnede = [...weg];
      }
    }
  }
  void o;
  return { ...basis, kijk: keuze.kijk, zicht: keuze.zicht, ...(doorsnede ? { doorsnede } : {}) };
}

// ------------------------------------------------------------------ HL9 en BV6

/**
 * HL9: dekkingstest. Elk kartondeel in ten minste één bouwstap; elk bekledingsvlak met papier in precies één stap;
 * elk scharnier, de sluiting en elk lusje in een stap; alleen "Klaar" toont het eindresultaat; de laatste stap is
 * Klaar. Geeft elk ontbrekend item als tekst (leeg = gedekt).
 */
export function dekking(o: Ontwerp, r: TemplateResultaat, stappen: HStap[] = handleidingStappen(o, r)): string[] {
  const fouten: string[] = [];
  const gebouwd = new Set(stappen.flatMap((s) => s.bouw));
  for (const d of r.karton) if (!gebouwd.has(d.code)) fouten.push(`karton ${d.code} in geen bouwstap`);
  for (const v of vlakkenMetPapier(o, r)) {
    const n = stappen.filter((s) => s.vlak === v.id).length;
    if (n !== 1) fouten.push(`vlak ${v.id} in ${n} bekleedstappen`);
  }
  const scharnieren = new Set(stappen.flatMap((s) => s.scharnieren));
  for (const x of r.linnenScharnieren ?? []) if (!scharnieren.has(x.id)) fouten.push(`scharnier ${x.id} in geen stap`);
  if (r.sluiting && !stappen.some((s) => s.sluiting)) fouten.push("sluiting in geen stap");
  if (lusjeBlokken(r).length > 0 && !stappen.some((s) => (s.lusjes ?? 0) > 0)) fouten.push("lusje in geen stap");
  for (const s of stappen) {
    if (s.soort === "klaar" || s.soort === "karton") continue;
    const focus = s.nieuw.length > 0 || s.vlak !== undefined || s.scharnieren.length > 0 || s.sluiting || s.soort === "samenvoegen" || (s.lusjes ?? 0) > 0;
    if (!focus) fouten.push(`stap ${s.nummer} (${s.id}) toont alleen het eindresultaat`);
  }
  if (stappen.at(-1)?.soort !== "klaar") fouten.push("de laatste stap is niet Klaar");
  return fouten;
}

/**
 * BV6: volgordetest. Per onderdeel lopen de fases van BV2 op; elk lusje, elke sluiting en elk binnenscharnier ligt
 * tussen buiten en binnen bekleden van zijn onderdeel; elk scharnier onder het papier vóór buiten bekleden; een
 * samenvoeging komt na de onderdelen die erin samenkomen. Geeft elke fout als tekst.
 */
export function volgordeFouten(o: Ontwerp, r: TemplateResultaat, stappen: HStap[] = handleidingStappen(o, r)): string[] {
  const fouten: string[] = [];
  const { onderdelen, samenvoegingen } = onderdelenVan(r, handleidingVlakken(o, r));
  for (const x of onderdelen) {
    const eigen = stappen.filter((s) => s.onderdeel === x.id);
    eigen.forEach((s, i) => {
      const vorige = eigen[i - 1];
      if (vorige && (vorige.fase ?? 0) > (s.fase ?? 0)) fouten.push(`${x.id}: stap ${s.nummer} (fase ${s.fase}) na stap ${vorige.nummer} (fase ${vorige.fase})`);
    });
    const buiten = eigen.filter((s) => s.fase === 3).map((s) => s.nummer);
    const binnen = eigen.filter((s) => s.fase === 6).map((s) => s.nummer);
    const laatsteBuiten = buiten.length ? Math.max(...buiten) : -Infinity;
    const eersteBinnen = binnen.length ? Math.min(...binnen) : Infinity;
    for (const s of eigen.filter((z) => z.soort === "lusje" || z.soort === "sluiting" || z.fase === 4)) {
      if (!(s.nummer > laatsteBuiten && s.nummer < eersteBinnen)) fouten.push(`${x.id}: ${s.id} (stap ${s.nummer}) niet tussen buiten en binnen bekleden`);
    }
    for (const s of eigen.filter((z) => z.fase === 2)) {
      if (buiten.length && s.nummer > Math.min(...buiten)) fouten.push(`${x.id}: scharnier onder papier (stap ${s.nummer}) na buiten bekleden`);
    }
  }
  for (const s of stappen.filter((z) => z.samenvoeging)) {
    const sv = samenvoegingen.find((x) => x.id === s.samenvoeging)!;
    for (const d of sv.delen) {
      const nodig = sv.fase?.[d] ?? 7;
      const laatste = stappen.filter((z) => z.onderdeel === d && (z.fase ?? 0) <= nodig).map((z) => z.nummer);
      if (laatste.length && Math.max(...laatste) > s.nummer) fouten.push(`samenvoeging ${sv.id} (stap ${s.nummer}) vóór ${d} klaar is`);
    }
    for (const [d, f] of Object.entries(sv.voor ?? {})) {
      const later = stappen.filter((z) => z.onderdeel === d && (z.fase ?? 0) >= f).map((z) => z.nummer);
      if (later.length && Math.min(...later) < s.nummer) fouten.push(`samenvoeging ${sv.id} (stap ${s.nummer}) na fase ${f} van ${d}`);
    }
  }
  return fouten;
}

/** GV2: een samenvoeging die een inzet plaatst (schotten, kraag, legplank, tussenbodem). */
export function isInzet(s: Samenvoeging, onderdelen: Onderdeel[]): boolean {
  const nieuw = onderdelen.find((d) => d.id === s.delen.at(-1));
  return s.verbinding === "inzet" || nieuw?.soort === "kraag" || nieuw?.soort === "schotten" || nieuw?.id === "legplank";
}

/**
 * H20.9, GV9 (plan 0.6.1): volgordetest naast BV6. GV1: geen binnen bekleden van een gastheer ná het plaatsen van een
 * inzet erin; GV2: een inzet is helemaal klaar (bekleed) vóór hij geplaatst wordt; GV4: een inzet komt in de gastheer
 * vóór de gastheer met iets anders samengevoegd wordt (behalve "meet na"); GV5: een herhaald onderdeel doet elke stap
 * × n; GV8: een onderdeel wordt na een samenvoeging niet opnieuw opgepakt. Geeft elke fout als tekst.
 */
export function gvFouten(o: Ontwerp, r: TemplateResultaat, stappen: HStap[] = handleidingStappen(o, r)): string[] {
  const fouten: string[] = [];
  const { onderdelen, samenvoegingen } = onderdelenVan(r, handleidingVlakken(o, r));
  const stapVan = (id: string) => stappen.find((s) => s.samenvoeging === id);
  for (const sv of samenvoegingen) {
    const s = stapVan(sv.id);
    if (!s) continue;
    if (isInzet(sv, onderdelen)) {
      const gastheer = sv.delen[0]!;
      const inzet = sv.delen.at(-1)!;
      for (const x of stappen.filter((z) => z.onderdeel === gastheer && z.fase === 6 && z.nummer > s.nummer)) fouten.push(`GV1: ${gastheer} binnen bekleden (stap ${x.nummer}) na ${sv.id} (stap ${s.nummer})`);
      for (const x of stappen.filter((z) => z.onderdeel === inzet && z.nummer > s.nummer)) fouten.push(`GV2: ${inzet} stap ${x.nummer} na het plaatsen (stap ${s.nummer})`);
      for (const ander of samenvoegingen.filter((a) => a !== sv && !a.meetNa && a.delen.includes(gastheer) && !isInzet(a, onderdelen))) {
        const a = stapVan(ander.id);
        if (a && a.nummer < s.nummer) fouten.push(`GV4: ${ander.id} (stap ${a.nummer}) vóór ${sv.id} (stap ${s.nummer})`);
      }
    }
    // BV5: een scharnier onder het papier (`voor`) komt bewust vóór de verdere fases van zijn onderdelen
    for (const d of sv.voor ? [] : sv.delen) {
      for (const x of stappen.filter((z) => z.onderdeel === d && z.nummer > s.nummer)) fouten.push(`GV8: ${d} stap ${x.nummer} na ${sv.id} (stap ${s.nummer})`);
    }
  }
  for (const x of onderdelen.filter((d) => (d.herhaling ?? 1) > 1)) {
    for (const s of stappen.filter((z) => z.onderdeel === x.id && z.herhaling !== x.herhaling)) fouten.push(`GV5: ${x.id} stap ${s.nummer} zonder × ${x.herhaling}`);
  }
  return fouten;
}
