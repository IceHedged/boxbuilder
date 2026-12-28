// H27, KP2–KP9 (bouwplan 0.8.7 HS10, uit modules.ts): de dekseltjes en kleppen, met hun linnen scharnier. Geen DOM.
import { binnen, vlak } from "../../bekleding/vlakken";
import { plaat } from "../../bouwstenen/karton";
import { schotDikte } from "../../bouwstenen/schotten";
import { blokTussen, prismaBlok, type Blok3D, type Vec3 } from "../../ruimte";
import { HALVE_MAAN, randMaan, type PlaatRand } from "../../bouwstenen/uitsparing";
import type { Plaat } from "../../bouwstenen/karton";
import { STROOK_PER_KANT, type LinnenScharnier } from "../../scharnieren";
import { type CelMaten, klepDikte } from "../cellen";
import { dekVulling, VULLING, type Kant } from "../boom";
import { dekGreep, knopMaat, LIPJE } from "../grepen";
import { type Steun, steunTs } from "../steun";
import { klepDeel, magneetRand } from "../../bouwstenen/magneet";
import { rondKarton } from "../../afronden";
import { moduleMagneet, voegHulpmiddelToe } from "./vanger";
import { knopBlok, lipjeBlokken, voegKnopToe } from "./greep";
import { steunRechthoek } from "./drager";
import { bovenGat, folieMaat, spiegelGat, vensterBlokken, vensterFout, vensterGat, vensterMinimum, vensterSplits } from "./venster";
import { spiegelBinnenGat, spiegelBlok, spiegelHulpmiddel, spiegelPlan, spiegelSoort, type SpiegelPlan } from "./acrylspiegel";
import { GROEP_DEK, GROEP_STEUN, type KlepPlaats, type KlepSoort, type KlepstopPlan, type ModuleDelen, TEGENOVER, letter } from "./gedeeld";
import { GELEIDER, KLEPSTOP, LINT, LUSJE_LINT, klepstopMaat, standaardLinten } from "../../bouwstenen/lint";
import { rondKarton as rond } from "../../afronden";
import { buitenwanden, naarPlaat, schuifKant, STROOK_MIN } from "../cellen";
import type { WandOpening } from "./gedeeld";

/** KP2, KP3, H27.25 (VZ1, SF1): het onderdeel en de code van elke soort dek die niet vast is. */
const NAAM: Record<KlepSoort["soort"], { id: string; code: string }> = { los: { id: "dekseltje", code: "DS" }, klep: { id: "klep", code: "KL" }, vals: { id: "valseBodem", code: "VB" }, schuif: { id: "schuifdeksel", code: "SH" } };
import type { KlepStop } from "../boom";

/** KP2–KP7 (bouwplan 0.8.6): een cel met een dekseltje of een klep, met de steunen van haar vak. */
export interface KlepCel {
  cel: CelMaten;
  vak: number;
  oorsprong: Vec3;
  gast: number;
  rect: { x: number; y: number; b: number; h: number };
  steunen: Steun[];
  /** MR1: de hoogte van de ruimte (van de beklede bodem tot de bovenrand van de wand). */
  Hr: number;
  /** H27.25, SF1, SF2: de netto maat van de ruimte (de schuifkant, de wand met de opening). */
  netto: { lengte: number; breedte: number };
}

/** BK3, DK9, KP6: de omslag van het buitenvel van een dek (de standaard van een vrije plaat). */
export const OMSLAG_DEK = 15;
/** 27.31, SI1 (0.9.6, V536): de code van de vulling (het blok in 3D en de regel onder Hulpmiddelen) en haar groep. */
export const VULLING_CODE = "vulling";
export const GROEP_VULLING = "vulling";

/** KP7: de draaias van een klep per scharnierzijde: de vrije rand gaat omhoog (rechterhand-regel). */
const KLEP_AS: Record<Kant, Vec3> = { achter: [-1, 0, 0], voor: [1, 0, 0], links: [0, 0, 1], rechts: [0, 0, -1] };

// H27.25, KT1, V330, V356: de vrije hoek van het deksel van de basis (K3, 105°) staat in de tabel BASIS (RP2, basis.ts).

/** KP7 (bouwplan 0.8.6): de klep draait van 0 tot ten minste 100°. */
export const KLEP_HOEK = (100 * Math.PI) / 180;

/**
 * KP7, KP8 (voorstel, open vraag na stap F): de hoek tot waar een klep vrij draait. Voorbij 90° kantelt de klep naar de
 * wand aan de scharnierzijde; ligt de bovenrand van de wand `H` boven de as (KP8: een klep met een knop onder een
 * deksel ligt knophoogte + 1 lager), dan rust de beklede klep (dikte `T`, spleet `g` tot de beklede wand) eerder tegen
 * die rand: g·cos δ − T = H·sin δ. Ten hoogste 100° (KP7), ten minste 90°; 1° marge voor de botscontrole (KB1).
 */
export function klepHoek(H: number, g: number, T: number): number {
  const R = Math.hypot(g, H);
  const delta = T < R ? Math.acos(T / R) - Math.atan2(H, g) : 0;
  const graden = Math.min(100, Math.max(90, 90 + (delta * 180) / Math.PI - 1));
  return (graden * Math.PI) / 180;
}

/**
 * H27.23, DI1, KP7 (V311): een dikke klep raakt bij het openen de steunen onder haar as. De as ligt p onder en p naast
 * het karton van de klep (KP7: langs de onderrand van de beklede klep); het karton van de steunen (de scharniersteun,
 * de steunen langs de zijkant) reikt tot p onder de as (de klep ligt op hun papier, DK10). De bovenhoek van het karton
 * aan de scharnierzijde (p naast, `td` + p boven de as) zakt voorbij 90° tot p onder de as bij
 * θ = 180° − atan2(td + p, p) + asin(p / R), met R = √((td + p)² + p²). Raakt de klep zo vóór 100°, dan draait zij tot
 * 1° daarvoor (de marge van klepHoek), ten minste 90°; anders tot 100° (KP7). Bij t = 2 (p = 0,2) raakt zij pas bij
 * 100,4°: de bestaande kleppen draaien tot 100° (DI6). Een klep van 2,5: 98,5° → 97,5°; van 3: 97,2° → 96,2°.
 */
export function klepSteunHoek(td: number, p: number): number {
  const R = Math.hypot(td + p, p);
  const raak = 180 - (Math.atan2(td + p, p) * 180) / Math.PI + (Math.asin(p / R) * 180) / Math.PI;
  const graden = raak < 100 ? Math.max(90, raak - 1) : 100;
  return (graden * Math.PI) / 180;
}

/**
 * H27, KP2–KP7, GP1–GP4 (bouwplan 0.8.6): de dekseltjes en kleppen. Het karton (DK6, KP3) en de deksteunen (DK5, KP5,
 * KP8) komen uit cellen.ts. Een dekseltje ligt midden in zijn vak; een klep ligt aan de scharnierzijde op de spleet
 * g = t + 1 (H11.3; DI1: t = de dikste van klep en scharniersteun). Het dek ligt op de beklede deksteunen (hun bovenkant + 2p). Gelijke dekseltjes of kleppen zijn één
 * soort (× n). De scharniersteun (KP4) hoort bij de klep; het linnen ligt onder het papier van de onderzijde (KP6).
 */
export function bouwKleppen(cellen: KlepCel[], uit: ModuleDelen, gastId: (g: number) => string, t: number, p: number): void {
  if (cellen.length === 0) return;
  const ts = schotDikte(t, p);
  const deksteunen = (c: KlepCel) => c.steunen.filter((s) => s.niveau === c.cel.niveau + 1);
  const groepen: { sleutel: string; cellen: KlepCel[] }[] = [];
  for (const c of cellen) {
    const d = c.cel.bron.dek!;
    const pl = c.cel.dek!.plaat;
    const ks = deksteunen(c).find((s) => s.scharnier);
    // 27.31, SI1 (0.9.6): een gevuld dek is een eigen soort (alleen met vulling: de sleutel van elk ander dek blijft, G22)
    const sleutel = [d.soort, c.gast, pl.lengte, pl.breedte, dekGreep(d.greep), d.soort === "klep" ? (d.kant ?? "achter") : "", JSON.stringify(knopMaat(d.knop)), ks ? `${ks.lengte}×${ks.hoogte}×${!!ks.richel}` : "", JSON.stringify(d.magneet ?? null), JSON.stringify(d.venster ?? null), d.dikte ?? "", d.dragerDikte ?? "", JSON.stringify(d.klepstop ?? null), ...(d.greep === "duim" ? [d.straal?.waarde ?? HALVE_MAAN] : []), ...(d.acrylspiegel ? [JSON.stringify(d.acrylspiegel)] : []), ...(dekVulling(d) ? [`vulling${dekVulling(d)}`] : []), ...(c.cel.dek!.buiten ? ["buiten"] : [])].join("|");
    const g = groepen.find((x) => x.sleutel === sleutel);
    if (g) g.cellen.push(c);
    else groepen.push({ sleutel, cellen: [c] });
  }
  type Soort = KlepSoort["soort"];
  const aantal = Object.fromEntries((["los", "klep", "vals", "schuif"] as const).map((x) => [x, groepen.filter((g) => g.cellen[0]!.cel.bron.dek!.soort === x).length])) as Record<Soort, number>;
  const nr = { los: 0, klep: 0, vals: 0, schuif: 0, ks: 0, mv: 0 };
  for (const g of groepen) {
    const eerste = g.cellen[0]!;
    const bron = eerste.cel.bron.dek!;
    const soortNaam = bron.soort as Soort;
    const k = ++nr[soortNaam];
    // H27.25, VZ1, SF1: de valse bodem (VB) en het schuifdeksel (SH) zijn eigen onderdelen, zoals een dekseltje
    const id = `${NAAM[soortNaam].id}${aantal[soortNaam] > 1 ? k : ""}`;
    const code = `${NAAM[soortNaam].code}${k}`;
    // H27.25, VZ3, LI2: de valse bodem heeft geen lipje of knop; het lusje van lint is de enige greep
    const lusje = soortNaam === "vals";
    // H27.25, SF1: de schuifkant van een schuifdeksel; SF2: zijn geleiders boven (GE, karton)
    const sk = soortNaam === "schuif" ? schuifKant(bron, eerste.netto) : undefined;
    const geCode = `GE${k}`;
    const geIds: string[] = [];
    let geLengte = 0;
    const pl = eerste.cel.dek!.plaat;
    const L = pl.lengte;
    const B = pl.breedte;
    const n = g.cellen.length;
    const greep = dekGreep(bron.greep);
    const knop = greep === "knop" && bron.soort !== "vals" ? knopMaat(bron.knop) : undefined;
    // GP3, SF3, V360 (O-093-4): de duimuitsparing van een schuifdeksel, midden in de rand aan de schuifkant; past zij
    // niet (OP3), of met een magneet of een venster (V361), dan geen uitsparing: de kaderregel meldt het
    const duimStraal = greep === "duim" && sk && !bron.magneet && !bron.venster ? (bron.straal?.waarde ?? HALVE_MAAN) : undefined;
    const duimPlaat = duimStraal !== undefined && sk ? randMaanPlaat(plaat(code, L, B, "in"), duimStraal, sk) : undefined;
    const duim = duimPlaat && sk && duimStraal !== undefined ? { rand: sk, midden: sk === "voor" || sk === "achter" ? L / 2 : B / 2, straal: duimStraal } : undefined;
    const kant: Kant | undefined = bron.soort === "klep" ? (bron.kant ?? "achter") : undefined;
    const ks0 = deksteunen(eerste).find((s) => s.scharnier);
    const ksCode = ks0 ? `KS${++nr.ks}` : undefined;
    // H27.23, DI1, KP3: de eigen dikte van de klep (td) en van haar scharniersteun (V298); de spleet g = de dikste + 1
    const eigenDikte = bron.dikte;
    const td = eigenDikte ?? t;
    const spleet = klepDikte(bron, t) + 1;
    // 27.31, SI1 (0.9.6, V536): de vulling op de plaat, onder het buitenpapier: 5 binnen de rand, bij een klep 10 vrij
    // van de scharnierrand; 0 = niet gevuld (G22)
    const vul = dekVulling(bron);
    const vulRand = (z: Kant) => (z === kant ? VULLING.scharnier : VULLING.rand);
    const vulling = vul ? { dikte: vul, lengte: L - vulRand("links") - vulRand("rechts"), breedte: B - vulRand("achter") - vulRand("voor") } : undefined;
    const tsKs = ks0 ? steunTs(ks0, t, p) : ts;
    // KP4, BB8: de strook = de spleet tussen klep en scharniersteun (g − ts) + 2 × 10; lengte = de klep − 4
    const langsX = kant === "achter" || kant === "voor";
    const linnen = kant ? { breedte: spleet - tsKs + 2 * STROOK_PER_KANT, lengte: (langsX ? L : B) - 4 } : undefined;
    const soort: KlepSoort = {
      id,
      soort: bron.soort as KlepSoort["soort"],
      gastheer: gastId(eerste.gast),
      code,
      lengte: L,
      breedte: B,
      greep,
      ...(kant ? { kant } : {}),
      ...(ks0 && ksCode ? { scharniersteun: { code: ksCode, lengte: ks0.lengte, hoogte: ks0.hoogte, richel: !!ks0.richel, ...(ks0.richel ? { mal: ks0.voet } : {}) } } : {}),
      ...(linnen ? { linnen } : {}),
      ...(knop ? { knop } : {}),
      ...(duim ? { duim } : {}),
      exemplaren: [],
    };
    const plaatIds: string[] = [];
    const ksIds: string[] = [];
    // MG23: het magneetvlak en zijn steun (karton), per exemplaar
    const mvIds: string[] = [];
    const msIds: string[] = [];
    const mvCode = bron.magneet ? `MV${++nr.mv}` : undefined;
    const msCode = mvCode?.replace("MV", "MS");
    // VN1, VN2, VN5 (stap J): het venster, als het past (anders een melding en geen venster)
    let venster = bron.venster;
    // H27.27, SPI1 (0.9.4, V369): de acrylspiegel, als zij past (anders meldt het kader spiegelRand en is er geen); niet
    // samen met een venster (spiegelVenster)
    let spiegel: SpiegelPlan | undefined;
    // H27.25, KT1–KT4 (V316–V320): de klepstop, uit het eerste exemplaar (gelijke kleppen zijn één soort)
    const stop = kant && bron.klepstop && ks0 ? klepstopPlan(bron.klepstop, (vrijeHoek(eerste, kant, td, spleet, p) * 180) / Math.PI, langsX ? B : L, langsX ? L : B, kant, Math.min(...deksteunen(eerste).filter((s) => !s.scharnier).map((s) => s.hoogte), ks0.hoogte)) : undefined;
    if (stop) {
      soort.klepstop = stop;
      // KT4, V318: een hoek boven de vrije hoek weigert het kader (kaders.ts); de app rekent dan met de vrije hoek
      // KT3, V319: de lus hangt (L + b) ÷ 2 onder de as; ten minste 5 boven de vloer van de cel
      const asBoven = eerste.cel.dek!.basis + eerste.cel.dek!.top + p - eerste.cel.vloer;
      if (asBoven - (stop.L + stop.b) / 2 < KLEPSTOP.lus - 1e-9) uit.meldingen.push({ code: "klepstopLus", waarden: { code, lus: r6((stop.L + stop.b) / 2), as: r6(asBoven), min: KLEPSTOP.lus } });
    }
    g.cellen.forEach((c, e) => {
      const dm = c.cel.dek!;
      const o = c.oorsprong;
      const R = c.rect;
      const sp = dm.plaat.spleet;
      // KP3: een klep ligt aan de scharnierzijde op de spleet; anders (en langs het scharnier) midden in het vak
      // H27.25, SF3: een schuifdeksel ligt 1,0 van de wand tegenover de schuifkant (zoals een klep aan haar scharnierzijde)
      const pk = kant ?? (sk ? TEGENOVER[sk] : undefined);
      const x0 = pk === "links" ? R.x + sp.links + p : pk === "rechts" ? R.x + R.b - sp.rechts - p - L : R.x + (R.b - L) / 2;
      // LO1, V629 (0.9.6): loopt het dek voor door tot de voorrand (`metDekDoor`), dan ligt een dekseltje (en een klep met
      // haar scharnier links of rechts) met zijn karton p achter die rand, zoals het vaste dek van V623 (10); een klep met
      // haar scharnier achter blijft daar op haar spleet g liggen (H11.3)
      const z0 = pk === "achter" ? R.y + sp.achter + p : pk === "voor" ? R.y + R.h - sp.voor - p - B : dm.door !== undefined ? R.y + R.h + dm.door - p - B : R.y + (R.h - B) / 2;
      const X0 = o[0] + x0;
      const Z0 = o[2] + z0;
      const y0 = o[1] + dm.basis + dm.top + 2 * p;
      const blok = `${code}${letter(e)}`;
      // GP3, V360: met de duimuitsparing is de plaat een liggend prisma met de vorm van het karton (x vanaf links, y vanaf
      // de voorrand: z = de voorrand − y)
      const plaatBlok = duimPlaat?.vorm
        ? prismaBlok(blok, code, GROEP_DEK, 1, duimPlaat.vorm.map(([a, y]) => [X0 + a, Z0 + B - y] as [number, number]), y0, y0 + td)
        : blokTussen(blok, code, GROEP_DEK, [X0, y0, Z0], [X0 + L, y0 + td, Z0 + B]);
      // DK10, KP5: de deksteunen waarop het dek rust (de bovenkant van hun papier onder het papier van het dek)
      const dragers = uit.blokken
        .filter((z) => (z.groep === GROEP_STEUN || z.groep === "schot") && Math.abs(z.max[1] + 2 * p - y0) < 1e-6)
        .filter((z) => z.max[0] > X0 - p && z.min[0] < X0 + L + p && z.max[2] > Z0 - p && z.min[2] < Z0 + B + p)
        .map((z) => z.id);
      uit.blokken.push(plaatBlok);
      const blokken = [blok];
      // SI1: de vulling ligt óp de plaat (de plaat ligt zoveel lager, cellen.ts) en gaat met haar mee
      if (vulling) {
        const vb: Blok3D = { ...blokTussen(`vulling.${blok}`, VULLING_CODE, GROEP_VULLING, [X0 + vulRand("links"), y0 + td, Z0 + vulRand("achter")], [X0 + L - vulRand("rechts"), y0 + td + vulling.dikte, Z0 + B - vulRand("voor")]), materiaal: "papier", volgt: blok };
        uit.blokken.push(vb);
        blokken.push(vb.id);
      }
      const plaats: KlepPlaats = { pad: c.cel.pad, vak: c.vak, niveau: c.cel.niveau + 1, blok, blokken, dragers };
      // KP4: de scharniersteun, op de plaats van een steun aan de scharnierzijde (MR2, MR12)
      const ks = deksteunen(c).find((s) => s.scharnier);
      let ksBlok: Blok3D | undefined;
      if (ks && ksCode) {
        const [a, b, cz, dz] = steunRechthoek(ks, R, t, p);
        ksBlok = blokTussen(`${ksCode}${letter(e)}`, ksCode, GROEP_STEUN, [o[0] + a, o[1] + ks.basis + ks.voet, o[2] + cz], [o[0] + b, o[1] + ks.basis + ks.voet + ks.hoogte, o[2] + dz]);
        uit.blokken.push(ksBlok);
        ksIds.push(ksBlok.id);
        blokken.push(ksBlok.id);
        plaats.scharniersteun = ksBlok.id;
      }
      // GP2, KP3: het lipje in het midden van de vrije rand. Een klep: tegenover het scharnier. Een dekseltje: de eerste
      // rand (voor, rechts, achter, links) zonder deksteun.
      // SF3: de greep van een schuifdeksel ligt aan de schuifkant
      const vrij: Kant = sk ?? vrijeZijde(kant, new Set(deksteunen(c).map((s) => s.zijde)));
      plaats.vrij = vrij;
      if (venster && e === 0) {
        const fout = vensterFout(venster, L, B, vensterMinimum(bron, vrij));
        if (fout) {
          uit.meldingen.push({ code: `venster-${fout}`, waarden: { code } });
          venster = undefined;
        }
      }
      if (e === 0 && bron.acrylspiegel && !bron.venster && spiegelSoort(bron)) spiegel = spiegelPlan(bron.acrylspiegel, L, B, vensterMinimum(bron, vrij));
      if (lusje) {
        const ids = lipjeBlokken(plaatBlok, vrij, t, p, uit, "lusjeLint");
        blokken.push(...ids);
        plaats.lusje = ids[0]!;
      } else if (greep === "lipje") blokken.push(...lipjeBlokken(plaatBlok, vrij, t, p, uit));
      // MG23, V151, V154: het magneetvlak onder de vrije rand (klep: tegenover het scharnier; dekseltje: de rand met de greep)
      if (bron.magneet && mvCode && msCode) {
        const mv = magneetvlak(c, plaatBlok, vrij, dragers, uit.blokken, bron.magneet, y0, t, p);
        if (mv) {
          const vlakBlok = blokTussen(`${mvCode}${letter(e)}`, mvCode, GROEP_STEUN, mv.vlak.min, mv.vlak.max);
          const steunBlok = blokTussen(`${msCode}${letter(e)}`, msCode, GROEP_STEUN, mv.steun.min, mv.steun.max);
          uit.blokken.push(steunBlok, vlakBlok);
          mvIds.push(vlakBlok.id);
          msIds.push(steunBlok.id);
          plaats.magneet = { vlak: vlakBlok.id, steun: steunBlok.id, vrij };
          soort.magneet ??= { bron: bron.magneet, vlak: { id: `magneetvlak.${id}`, code: mvCode, lengte: mv.lengte, breedte: mv.breedte }, steun: { id: `magneetsteun.${id}`, code: msCode, lengte: mv.lengte, hoogte: mv.hoogte } };
        } else if (celHaaks(R, vrij) < MAGNEET_CEL - 1e-9) uit.meldingen.push({ code: "magneet-kort", waarden: { maat: r6(celHaaks(R, vrij)), minimum: MAGNEET_CEL } });
        else uit.meldingen.push({ code: "magneet-cel", waarden: {} });
      }
      // GP4: de knop op de bovenzijde: een dekseltje in het midden; een klep midden langs het scharnier, 15 van de vrije
      // rand (zoals de vrije lengte van het lipje)
      if (knop) {
        const mx = (X0 + X0 + L) / 2;
        const mz = (Z0 + Z0 + B) / 2;
        const afstand = LIPJE.vrij;
        const midden: [number, number] = !kant && !sk ? [mx, mz] : vrij === "voor" ? [mx, Z0 + B - afstand] : vrij === "achter" ? [mx, Z0 + afstand] : vrij === "rechts" ? [X0 + L - afstand, mz] : [X0 + afstand, mz];
        const kb = knopBlok(`knop.${blok}`, [midden[0], y0 + td + p, midden[1]], 1, 1, knop, blok);
        uit.blokken.push(kb);
        blokken.push(kb.id);
      }
      // H27.27, SPI3 (V370): de acrylspiegel hangt d onder de beklede onderkant van de plaat (y0 − p) en gaat met de plaat
      // mee (het scharnier, het dekseltje omhoog)
      if (spiegel) {
        const ab = spiegelBlok(`acrylspiegel.${blok}`, spiegel, X0, Z0 + B, y0 - p, blok);
        uit.blokken.push(ab);
        blokken.push(ab.id);
        plaats.acrylspiegel = ab.id;
      }
      if (kant && ksBlok && linnen) {
        // KP7: de as langs de onderrand van de klep aan de scharnierzijde (boven de scharniersteun)
        const as = KLEP_AS[kant];
        const punt: Vec3 = kant === "achter" ? [X0 + L / 2, y0 - p, Z0 - p] : kant === "voor" ? [X0 + L / 2, y0 - p, Z0 + B + p] : kant === "links" ? [X0 - p, y0 - p, Z0 + B / 2] : [X0 + L + p, y0 - p, Z0 + B / 2];
        const draai = `klep.${c.cel.pad}`;
        // KP7: tot 100°; KP8 (voorstel): een klep die lager ligt voor haar knop, tot zij tegen de bovenrand van de wand
        // rust (de wand: Hr boven de beklede bodem, met het papier over de rand)
        // H27.23, KP7 (V311): een dikke klep draait niet verder dan tot zij de steunen onder haar as raakt
        // H27.25, KT4: met een klepstop draait de klep tot de hoek waarop het lint spant
        const hoek = stop ? (stop.stopt * Math.PI) / 180 : vrijeHoek(c, kant, td, spleet, p);
        if (stop) plaats.linten = stop.zijden.map((z) => lintPunten(kant, z, [X0, y0, Z0], L, B, stop, p));
        uit.scharnieren.push({ id: draai, blokken: [blok], punt, as, hoek, volgorde: 0, module: true });
        // KP4: de strook linnen: 10 onder de klep (onder het papier van de onderzijde, KP6), de spleet, en 10 op de
        // binnenkant van de scharniersteun
        uit.linnenScharnieren.push(klepStrook(`${id}.scharnier${e ? `.${e + 1}` : ""}`, `${id}.linnen`, plaatBlok, ksBlok, kant, linnen, { punt, richting: as.map(Math.abs) as Vec3 }, draai, spleet - tsKs, p));
      } else if (sk) {
        // H27.25, SF4: het schuifdeksel schuift naar de schuifkant, over zijn hele lengte (zoals een lade, LC7)
        const richting: Vec3 = sk === "rechts" ? [1, 0, 0] : sk === "links" ? [-1, 0, 0] : sk === "voor" ? [0, 0, 1] : [0, 0, -1];
        uit.lades.push({ id: `schuif.${c.cel.pad}`, blokken: [...blokken], richting, afstand: sk === "links" || sk === "rechts" ? L : B, zonderLusje: true, naDeksel: true });
        // SF2 (V322): de geleiders boven: op elke deksteun langs de schuifrichting een strook van 5 hoog (dikte t, V328),
        // met haar bovenkant (beklede) gelijk met de bovenrand van de wand
        const top = o[1] + c.Hr - p;
        for (const st of deksteunen(c)) {
          const [a, b, cz, dz] = steunRechthoek({ ...st, dikte: undefined }, R, t, p);
          const gb = blokTussen(`${geCode}${letter(geIds.length)}`, geCode, GROEP_STEUN, [o[0] + a, top - GELEIDER.breedte, o[2] + cz], [o[0] + b, top, o[2] + dz]);
          uit.blokken.push(gb);
          geIds.push(gb.id);
          (plaats.geleiders ??= []).push(gb.id);
          geLengte = st.lengte;
        }
        // SF2: de wand aan de schuifkant is lager tot onder de sleuf: (de onderkant van de sleuf boven de vloer) + t, naar
        // beneden op 0,5 (een volle opening tot de bovenrand, HS4, HS16)
        if (e === 0) uit.plan.openingen = [...(uit.plan.openingen ?? []), schuifOpening(c, sk, dm.basis + dm.top + p, t, p)];
      } else {
        // KP2, MR29: een dekseltje gaat recht omhoog, na het deksel of de kast, tot boven de bovenrand van de wand
        // H27.25, VZ4: de valse bodem ook (na de module op niveau 2, die met haar mee omhoog gaat: valsMee in modules.ts)
        const boven = o[1] + c.Hr;
        uit.lades.push({ id: `${soortNaam === "vals" ? "vals" : "dekseltje"}.${c.cel.pad}`, blokken: [...blokken], richting: [0, 1, 0], afstand: boven - (y0 - p) + LIPJE.vrij, zonderLusje: true, naDeksel: true });
      }
      // VN6, OP7: met een venster is de plaat één stuk in delen (zonder naad), met de folie eronder; wat de plaat volgde
      // of noemde, volgt nu het deel waar het op ligt
      if (venster) {
        const { stukken, folie } = vensterBlokken(plaatBlok, venster);
        vensterSplits(uit, plaatBlok, stukken, folie);
        blokken.splice(0, 1, ...stukken.map((b) => b.id), ...(folie ? [folie.id] : []));
        plaatIds.push(...stukken.map((b) => b.id));
      } else plaatIds.push(blok);
      soort.exemplaren.push(plaats);
    });
    if (venster) soort.venster = venster;
    // SI1: de vulling in het plan en bij de hulpmiddelen ("Vulling 106,5 × 99,5 × 3")
    if (vulling) {
      soort.vulling = vulling;
      voegHulpmiddelToe(uit.hulpmiddelen, { code: VULLING_CODE, lengte: vulling.lengte, breedte: vulling.breedte, dikte: vulling.dikte, aantal: n });
    }
    if (spiegel) soort.acrylspiegel = { vorm: spiegel.vorm, dikte: spiegel.dikte };
    // DK6, KP3: het karton van het dek; KP4: de scharniersteun (MR2: lengte × hoogte)
    // H27.27, VV6: een venster met een vorm: het gat met de vorm (de stuklijst en de aftekentekening volgen de omtrek)
    uit.karton.push({ ...(duimPlaat ?? plaat(code, L, B, "in")), exact: pl.exact, aantal: n, ...(venster ? { gaten: [vensterGat(venster)] } : {}), ...(eigenDikte !== undefined ? { dikte: eigenDikte } : {}) });
    // H27.27, SPI3: de acrylspiegel bij de hulpmiddelen ("Acrylspiegel (vorm) l × b × d")
    if (spiegel) voegHulpmiddelToe(uit.hulpmiddelen, spiegelHulpmiddel(spiegel, n));
    // VN4: de folie bij de hulpmiddelen
    if (venster?.folie) uit.hulpmiddelen.push({ code: "folie", ...folieMaat(venster), aantal: n });
    if (ks0 && ksCode) uit.karton.push({ ...plaat(ksCode, ks0.lengte, ks0.hoogte, "in"), exact: { lengte: ks0.vrij, breedte: ks0.hoogte }, aantal: n, ...(ks0.dikte !== undefined ? { dikte: ks0.dikte } : {}) });
    // DK9, KP6: aan beide zijden bekleed (vrij-plaat, BK3): de bovenzijde met een omslag van 15; de onderzijde een spiegel
    // 2 binnen de rand, ná het linnen en het lipje (fase binnen)
    // V996 (0.9.7, stap H; STOP 3, vraag 7; O-097-62): elk dekseltje zijn eigen vel boven en onder (zoals de armen, V602), niet één vel
    // voor drie gelijke dekseltjes
    const perDekseltje = id.startsWith("dekseltje") && n > 1 ? { aantal: n, doel: plaatIds.map((b) => [b]) } : {};
    uit.bekleding.push(
      // LO1, V628 (0.9.6): sluit het dek een romp van de ladetoren van boven (`buiten`), dan krijgt het vel op de bovenkant
      // standaard het buitenpapier (`buitenpapier`; het recept van de plaat blijft)
      vlak(`${id}.boven`, "binnen", "vrij-plaat", { Lo: L, Wo: td, Ho: B }, plaatIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["boven", "links", "rechts", "achter", "voor"] })), "plaatBekleden", {
        randen: { boven: "omslag", onder: "omslag" },
        // H27.23, DI3: het recept rekent met de eigen dikte van de klep
        // 27.31, SI1 (0.9.6, V536): het buitenvel is rondom de dikte van de vulling groter: vel = de plaat + 2 × (de omslag + de vulling)
        extra: { ...(eerste.cel.dek!.buiten ? { buitenpapier: true as const } : {}), ...(eigenDikte !== undefined ? { t: eigenDikte } : {}), plaat: { lengte: L, breedte: B, ...(vulling ? { omslag: OMSLAG_DEK + vulling.dikte, vulling: vulling.dikte } : {}), ...(venster ? { gat: bovenGat(venster) } : {}), ...(duim ? { boog: duim } : {}), ...perDekseltje } },
      }),
      vlak(`${id}.onderzijde`, "binnen", "vrij-plaat", { Lo: L - 4, Wo: td, Ho: B - 4 }, plaatIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["onder"] })), "plaatBekleden", {
        // GP3, V360 (zoals VN3: 1 groter, vooraf uitgesneden): de spiegel ligt 2 binnen de rand; haar boog heeft het
        // midden op haar eigen rand (− 2) en de straal + 1: overal ten minste 1 ruimer dan de boog in het karton
        // H27.27, SPI2 (V367): het venster voor de acrylspiegel, 3 kleiner rondom; VV6: een venster met een vorm, 1 groter
        extra: { ...(eigenDikte !== undefined ? { t: eigenDikte } : {}), plaat: { lengte: L - 4, breedte: B - 4, omslag: 0, ...(venster ? { gat: spiegelGat(venster, 2) } : spiegel ? { gat: spiegelBinnenGat(spiegel, 2) } : {}), ...(duim ? { boog: { rand: duim.rand, midden: duim.midden - 2, straal: duim.straal + 1 } } : {}), ...perDekseltje } },
      }),
    );
    // KP4, MR2: de scharniersteun bekleed als een schot (H11.2), vóór hij op het linnen komt
    if (ks0 && ksCode) {
      uit.bekleding.push(
        vlak(`${id}.scharniersteun`, "schotten", "schotpapier", { Lo: ks0.lengte, Wo: tsKs, Ho: ks0.hoogte }, ksIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
          zichtbaar: "open",
          extra: { schotten: [{ code: ksCode, lengte: ks0.lengte + 2 * 8, breedte: 2 * ks0.hoogte + (ks0.dikte ?? t), ...(ks0.dikte !== undefined ? { rand: ks0.dikte } : {}), aantal: n, kops: true }] },
        }),
      );
      // DR4: een scharniersteun die een richel is, gaat op de mal (zoals de richels)
      if (ks0.richel) {
        const mal = uit.hulpmiddelen.find((h) => h.code === "mal" && h.breedte === ks0.voet);
        if (!mal) uit.hulpmiddelen.push({ code: "mal", lengte: ks0.lengte, breedte: ks0.voet, aantal: 1 });
        else mal.lengte = Math.min(mal.lengte, ks0.lengte);
      }
    }
    // KP4, KP6: de strook linnen van deze klep (× n) op de pagina Linnen; een eigen vlak per soort, zodat de stap
    // "klep en scharniersteun op het linnen" bij de klep hoort
    // H27.25, SF2, GL1: de geleiders boven (karton lengte × 5), bekleed als een steun (MR2)
    if (geIds.length) {
      uit.karton.push({ ...plaat(geCode, geLengte, GELEIDER.breedte, "in"), aantal: geIds.length });
      uit.bekleding.push(
        vlak(`${id}.geleiders`, "schotten", "schotpapier", { Lo: geLengte, Wo: ts, Ho: GELEIDER.breedte }, geIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["links", "rechts", "onder", "voor", "achter"] })), "schottenBekleden", {
          zichtbaar: "open",
          extra: { schotten: [{ code: geCode, lengte: geLengte + 2 * 8, breedte: 2 * GELEIDER.breedte + t, aantal: geIds.length }] },
        }),
      );
      soort.geleiders = { id: `geleider.${id}`, code: geCode, lengte: geLengte, breedte: GELEIDER.breedte, aantal: geIds.length };
    }
    // H27.25, LI1, V321: de linten van de klepstop in de stuklijst (band en lint): "lint 8 × (L + 2 × 20)", × het aantal
    if (stop) voegBandToe(uit, "klepstop", stop.lengte, LINT.breedte, stop.linten * n);
    if (linnen) uit.bekleding.push(vlak(`${id}.linnen`, "kast", "binnenlinnen", { Lo: 0, Wo: 0, Ho: 0 }, [], "plaatBekleden", { zichtbaar: "open", extra: { stroken: [{ code: `${id}.scharnier`, breedte: linnen.breedte, lengte: linnen.lengte, aantal: n }] } }));
    // GP2: het lipje (linnen 15 × 60) in de stuklijst; GP4: de knop bij de hulpmiddelen
    // H27.25, LI2: het lusje van lint (8 × 40) in de stuklijst
    if (lusje) voegBandToe(uit, "lusjeLint", LUSJE_LINT.lengte, LUSJE_LINT.breedte, n);
    else if (greep === "lipje") {
      const band = uit.band.find((b) => b.code === "lipje");
      if (band) band.aantal += n;
      else uit.band.push({ code: "lipje", lengte: LIPJE.lengte, breedte: LIPJE.breedte, aantal: n });
    }
    if (knop) voegKnopToe(uit, knop, n);
    // MG23: het magneetvlak en zijn steun (karton), elk bekleed als een steun (MR2): papier (lengte + 2 × 8) × (2 × breedte + t)
    const mg = soort.magneet;
    if (mg && mvIds.length === n) {
      uit.karton.push({ ...plaat(mg.vlak.code, mg.vlak.lengte, mg.vlak.breedte, "in"), aantal: n }, { ...plaat(mg.steun.code, mg.steun.lengte, mg.steun.hoogte, "in"), aantal: n });
      uit.bekleding.push(
        vlak(`${id}.magneetsteun`, "schotten", "schotpapier", { Lo: mg.steun.lengte, Wo: ts, Ho: mg.steun.hoogte }, msIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
          zichtbaar: "open",
          extra: { schotten: [{ code: mg.steun.code, lengte: mg.steun.lengte + 2 * 8, breedte: 2 * mg.steun.hoogte + t, aantal: n }] },
        }),
        vlak(`${id}.magneetvlak`, "schotten", "schotpapier", { Lo: mg.vlak.lengte, Wo: ts, Ho: mg.vlak.breedte }, mvIds.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "onder", "voor", "achter"] })), "schottenBekleden", {
          zichtbaar: "open",
          extra: { schotten: [{ code: mg.vlak.code, lengte: mg.vlak.lengte + 2 * 8, breedte: 2 * mg.vlak.breedte + t, aantal: n, eenHelft: true }] },
        }),
      );
    } else delete soort.magneet;
    (uit.plan.kleppen ??= []).push(soort);
  }
}

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/** KP7, KP8, V311: de hoek (radialen) tot waar een klep zonder klepstop vrij draait. */
function vrijeHoek(c: KlepCel, kant: Kant, td: number, spleet: number, p: number): number {
  const dm = c.cel.dek!;
  const y0 = c.oorsprong[1] + dm.basis + dm.top + 2 * p;
  void kant;
  // 27.31, SI1 (0.9.6): een gevulde klep is met haar vulling dikker (de plaat + de vulling rust tegen de rand van de wand)
  return Math.min(dm.verlaagd ? klepHoek(c.oorsprong[1] + c.Hr + p - (y0 - p), spleet, td + dekVulling(c.cel.bron.dek) + 2 * p) : KLEP_HOEK, klepSteunHoek(td, p));
}

/**
 * H27.25, KT1, KT2, V316–V320: de klepstop van een klep. `vrij` (graden): de vrije hoek; `diepte`: de klep haaks op de
 * as; `breedte`: langs het scharnier (KT1: 2 linten boven 150); `vlak`: de hoogte van het vlak onder de as (de
 * deksteun). Eén lint links bij een scharnier achter of voor, achter bij links of rechts (V320); twee: beide zijden.
 */
export function klepstopPlan(keuze: KlepStop, vrij: number, diepte: number, breedte: number, kant: Kant, vlak: number): KlepstopPlan {
  const m = klepstopMaat(keuze.hoek, vrij, diepte, vlak);
  const linten = keuze.linten ?? standaardLinten(breedte);
  const zijden: Kant[] = kant === "achter" || kant === "voor" ? ["links", "rechts"] : ["achter", "voor"];
  return { hoek: m.hoek, a: m.a, b: m.b, c: m.c, L: m.L, lengte: m.lengte, stopt: m.stopt, linten, zijden: zijden.slice(0, linten) };
}

/** LI1, V321: een band in de stuklijst; gelijke banden (code en maat) tellen op. */
export function voegBandToe(uit: Pick<ModuleDelen, "band">, code: string, lengte: number, breedte: number, aantal: number): void {
  const b = uit.band.find((x) => x.code === code && x.lengte === lengte && x.breedte === breedte);
  if (b) b.aantal += aantal;
  else uit.band.push({ code, lengte, breedte, aantal });
}

/**
 * KT1, KT3: de punten van een lint in de dichte stand. Op de klep: a van de as, onder de plaat, 4 van de rand aan de
 * zijde van het lint (het midden van het lint van 8). Op de zijkant: b onder de as en c vóór de as (recht onder het
 * punt op de klep, V316), tegen de deksteun.
 */
function lintPunten(kant: Kant, zijde: Kant, hoek: Vec3, L: number, B: number, s: KlepstopPlan, p: number): { klep: Vec3; zijkant: Vec3 } {
  const [X0, y0, Z0] = hoek;
  const asY = y0 - p;
  const half = LINT.breedte / 2;
  // langs de as: de plaats van het lint (bij de rand aan zijn zijde); haaks: a van de as de klep in
  const langs = zijde === "links" ? X0 + half : zijde === "rechts" ? X0 + L - half : zijde === "achter" ? Z0 + half : Z0 + B - half;
  const zijkant = zijde === "links" ? X0 - 1 - p : zijde === "rechts" ? X0 + L + 1 + p : zijde === "achter" ? Z0 - 1 - p : Z0 + B + 1 + p;
  const haaks = kant === "achter" ? Z0 - p + s.a : kant === "voor" ? Z0 + B + p - s.a : kant === "links" ? X0 - p + s.a : X0 + L + p - s.a;
  const langsX = kant === "achter" || kant === "voor";
  const punt = (y: number, l: number): Vec3 => (langsX ? [r6(l), r6(y), r6(haaks)] : [r6(haaks), r6(y), r6(l)]);
  return { klep: punt(y0, langs), zijkant: punt(asY - s.b, zijkant) };
}

/**
 * GP2, KP3, V154: de vrije rand van een klep (tegenover het scharnier) of een dekseltje (de rand met de greep: de eerste
 * zijde, voor, rechts, achter, links, zonder deksteun).
 */
export function vrijeZijde(kant: Kant | undefined, deksteunZijden: ReadonlySet<string>): Kant {
  return kant ? TEGENOVER[kant] : ((["voor", "rechts", "achter", "links"] as const).find((z) => !deksteunZijden.has(z)) ?? "voor");
}
/** MG23: een cel die haaks op de vrije rand korter is dan 60, krijgt geen magneet. */
export const MAGNEET_CEL = 60;
/** De as langs een zijde (x voor voor en achter, z voor links en rechts) en het teken naar buiten. */
const langs = (k: Kant): { a: 0 | 2; h: 0 | 2; s: 1 | -1 } => (k === "voor" ? { a: 0, h: 2, s: 1 } : k === "achter" ? { a: 0, h: 2, s: -1 } : k === "rechts" ? { a: 2, h: 0, s: 1 } : { a: 2, h: 0, s: -1 });

/** MG23: de maat van de cel haaks op de vrije rand. */
export const celHaaks = (rect: { b: number; h: number }, vrij: Kant): number => (langs(vrij).a === 0 ? rect.h : rect.b);

/**
 * MG23, V151 (bouwplan 0.8.7): het magneetvlak onder de vrije rand van een klep of dekseltje, op een eigen steun tegen de
 * wand (of het schot) aan die zijde. Langs de rand: tussen de beklede deksteunen aan de zijden ernaast, − 2p (het papier
 * op de kopse kanten), naar beneden op 0,5, in het midden. Breedte = (grootste maat + 10) + de spleet tussen het karton
 * van de klep en dat van het vlak, naar boven op 0,5. De bovenkant op de hoogte van de deksteunen. De steun: de deksteun
 * − ts, naar beneden op 0,5 (DK3), op de vloerplaat. Geen vlak als de cel haaks op de vrije rand korter is dan 60.
 */
function magneetvlak(c: KlepCel, klep: Blok3D, vrij: Kant, dragers: string[], blokken: readonly Blok3D[], mm: NonNullable<KlepCel["cel"]["bron"]["dek"]>["magneet"] & object, y0: number, t: number, p: number): { vlak: { min: Vec3; max: Vec3 }; steun: { min: Vec3; max: Vec3 }; lengte: number; breedte: number; hoogte: number } | undefined {
  const R = c.rect;
  const o = c.oorsprong;
  const dm = c.cel.dek!;
  if (celHaaks(R, vrij) < MAGNEET_CEL - 1e-9) return undefined;
  // V181 (voorlopig): het vlak en zijn steun staan in een lege cel (geen module, geen eigen ruimte)
  if (c.cel.bron.module || c.cel.bron.ruimte) return undefined;
  const ts = schotDikte(t, p);
  const { a, h, s } = langs(vrij);
  const oa = a === 0 ? o[0] + R.x : o[2] + R.y;
  let lo = oa;
  let hi = oa + (a === 0 ? R.b : R.h);
  const grens = h === 2 ? o[2] + R.y + (s > 0 ? R.h : 0) : o[0] + R.x + (s > 0 ? R.b : 0);
  // de deksteunen aan de zijden ernaast (dun langs a) begrenzen het vlak
  for (const id of dragers) {
    const d = blokken.find((b) => b.id === id);
    if (!d || d.max[a] - d.min[a] > 3 * t) continue;
    if ((d.min[a] + d.max[a]) / 2 < (lo + hi) / 2) lo = Math.max(lo, d.max[a] + p);
    else hi = Math.min(hi, d.min[a] - p);
  }
  const m = moduleMagneet(mm);
  const afstand = Math.max(magneetRand(m), magneetRand(klepDeel(m)));
  const rand = s > 0 ? klep.max[h] : klep.min[h];
  const vlakRand = grens - s * p;
  const spleet = s * (vlakRand - rand);
  const lengte = rondKarton(hi - lo - 2 * p, "in");
  const breedte = rondKarton(2 * afstand + spleet, "om");
  const hoogte = rondKarton(dm.top - ts, "in");
  const midden = (lo + hi) / 2;
  const top = y0 - 2 * p;
  const vloer = o[1] + dm.basis;
  const kader = (y: [number, number], diep: number): { min: Vec3; max: Vec3 } => {
    const min: Vec3 = [0, y[0], 0];
    const max: Vec3 = [0, y[1], 0];
    min[a] = r6(midden - lengte / 2);
    max[a] = r6(midden + lengte / 2);
    min[h] = r6(Math.min(vlakRand, vlakRand - s * diep));
    max[h] = r6(Math.max(vlakRand, vlakRand - s * diep));
    return { min, max };
  };
  const vlak = kader([r6(top - t), r6(top)], breedte);
  const steun = kader([r6(vloer), r6(vloer + hoogte)], t);
  // V181 (voorlopig): de steun staat op de vloer van de cel; staat daar al iets (een steun of richel van een lager
  // niveau, een bak), dan is er geen plaats
  // (het lipje, papier, ligt tussen de klep en het vlak: V182, voorlopig)
  const raakt = (k: { min: Vec3; max: Vec3 }) => blokken.some((b) => b.materiaal !== "papier" && [0, 1, 2].every((i) => Math.min(k.max[i]!, b.max[i]!) - Math.max(k.min[i]!, b.min[i]!) > 0.01));
  if (raakt(vlak) || raakt(steun)) return undefined;
  return { vlak, steun, lengte, breedte, hoogte };
}

/**
 * KP4 (bouwplan 0.8.6): de strook linnen van een klep: 10 op de onderzijde van de klep vanaf de scharnierrand, over de
 * spleet, en 10 op de binnenkant van de scharniersteun vanaf zijn bovenkant. Lengte = de klep − 4, midden langs de as.
 */
function klepStrook(id: string, vlakId: string, klep: Blok3D, steun: Blok3D, kant: Kant, maat: { breedte: number; lengte: number }, as: { punt: Vec3; richting: Vec3 }, draai: string, spleet: number, p: number): LinnenScharnier {
  const D = 0.4;
  const langsX = kant === "achter" || kant === "voor";
  const lg = langsX ? 0 : 2;
  const dw = langsX ? 2 : 0;
  const m = (klep.min[lg] + klep.max[lg]) / 2;
  const naarBinnen = kant === "achter" || kant === "links" ? 1 : -1;
  const rand = naarBinnen > 0 ? klep.min[dw] : klep.max[dw];
  const op = STROOK_PER_KANT;
  // op de klep: onder de plaat, vanaf de rand (+ de helft van de spleet over de rand) 10 de klep in
  const kMin: Vec3 = [0, klep.min[1] - D, 0];
  const kMax: Vec3 = [0, klep.min[1], 0];
  kMin[lg] = m - maat.lengte / 2;
  kMax[lg] = m + maat.lengte / 2;
  const k0 = rand - naarBinnen * (p + spleet / 2);
  const k1 = rand + naarBinnen * op;
  kMin[dw] = Math.min(k0, k1);
  kMax[dw] = Math.max(k0, k1);
  // op de scharniersteun: de binnenkant (naar de cel), de bovenste 10; op het karton, zoals op de klep (het papier van de
  // steun is in 3D geen blok; BC15, SN5: de strook ligt binnen 0,1 op zijn plaat)
  const binnen = naarBinnen > 0 ? steun.max[dw] : steun.min[dw];
  const sMin: Vec3 = [0, steun.max[1] - op, 0];
  const sMax: Vec3 = [0, steun.max[1] + p, 0];
  sMin[lg] = m - maat.lengte / 2;
  sMax[lg] = m + maat.lengte / 2;
  sMin[dw] = Math.min(binnen, binnen + naarBinnen * D);
  sMax[dw] = Math.max(binnen, binnen + naarBinnen * D);
  const strook = (sid: string, min: Vec3, max: Vec3, volgt: string): Blok3D => ({ id: sid, code: "scharnier", groep: "scharnier-binnen", materiaal: "papier", min, max, volgt });
  return {
    id,
    platen: [klep.id, steun.id],
    zijde: "binnen",
    breedte: maat.breedte,
    lengte: maat.lengte,
    apart: true,
    vlak: vlakId,
    stap: "plaatBekleden",
    as,
    draai,
    spleet,
    stroken: [strook(`${id}:a`, kMin, kMax, klep.id), strook(`${id}:b`, sMin, sMax, steun.id)],
  };
}

/**
 * H27.25, SF2 (V322): de opening in de wand aan de schuifkant: van (de onderkant van de sleuf boven de vloer) + t, naar
 * beneden op 0,5, tot de bovenrand. Beslaat het vak die hele wand: een volle opening (de wand wordt een strook onder,
 * HS4); anders een uitsparing over de breedte van het vak (HS16).
 */
function schuifOpening(c: KlepCel, kant: Kant, sleuf: number, t: number, p: number): WandOpening {
  const langsY = kant === "voor" || kant === "achter";
  const wand = { lengte: langsY ? c.netto.lengte + 2 * p + 2 * t : c.netto.breedte + 2 * p, hoogte: c.Hr + p + t };
  const laag = rond(sleuf + t, "in");
  const R = c.rect;
  const vol = buitenwanden(R, c.netto).find((w) => w.kant === kant)?.vol ?? false;
  if (vol) return { kant, pad: c.cel.pad, z0: laag, z1: wand.hoogte, wand, strookOnder: laag, strookBoven: 0, soort: "vol" };
  const naar = naarPlaat(kant, { lengte: c.netto.lengte, breedte: c.netto.breedte }, t, p);
  const [u0, u1] = langsY ? [R.x, R.x + R.b] : [R.y, R.y + R.h];
  // V355 (paginacontrole 0.9.3; HS4): een strook naast de uitsparing smaller dan 8 breekt; zij vervalt en de
  // uitsparing loopt tot het eind van de wand (de cel begint p na de plaat: eerst bleef 0,2 staan)
  const [a, b] = [Math.min(naar(u0), naar(u1)), Math.max(naar(u0), naar(u1))];
  const gebied = { x0: a < STROOK_MIN ? 0 : a, x1: wand.lengte - b < STROOK_MIN ? wand.lengte : b, y0: laag, y1: wand.hoogte };
  return { kant, pad: c.cel.pad, z0: laag, z1: wand.hoogte, wand, strookOnder: 0, strookBoven: 0, soort: "uitsparing", gebied };
}

/** GP3, SF3, V360: het karton van het schuifdeksel met de duimuitsparing; past zij niet (OP3), dan undefined (kaders.ts meldt het). */
function randMaanPlaat(p: Plaat, straal: number, rand: PlaatRand): Plaat | undefined {
  try {
    return randMaan(p, straal, rand);
  } catch {
    return undefined;
  }
}
