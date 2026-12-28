// H17: bakkentoren (D1 met dak, D5 met deksel). Twee L-helften met één linnen scharnier in een hoek;
// elke bak zit in de hoek van één helft (BT1). Assen: x = Sx, z = Sy (−z = achter), y omhoog.
// BB8: een losse scharnierstrook ligt 10 mm op elke plaat
import { STROOK_PER_KANT } from "../scharnieren";
import { rondKarton } from "../afronden";
import { bouwBak, type Bak } from "../bouwstenen/bak";
import { plaat, polygoonPlaat, type Plaat } from "../bouwstenen/karton";
import { bouwSluiting } from "../bouwstenen/sluiting";
import { gelijkeIndeling } from "../bouwstenen/vakindeling";
import type { Ontwerp, Vakindeling } from "../ontwerp";
import { rechthoekPoly, type P2 } from "../polygoon";
import { deelPlaat } from "../deellijn";
import { standaardInstellingen } from "../ontwerp";
import { bakBinnen, bakBuiten, binnen, buiten, polyVlak, schuineRand, type Bekledingsvlak, type Blokzijde } from "../bekleding/vlakken";
import { rechthoekDeel, type PolyDeel } from "../bekleding/schuin";
import { blokTussen, prismaBlok, verschuif, type Blok3D, type Scharnier } from "../ruimte";
import { afgeleidOf, bakBlokken, bouwSegment, dikten, metCode, schotBlokken, voegSamen } from "./gemeen";
import type { SegmentResultaat, TemplateInfo, TemplateMelding, TemplateResultaat } from "./type";
import { gedeeld, groep, type Bouwplan, type OnderdeelDef } from "../bouwplan";

/** K3: grenzen van het aantal lagen. */
export const LAGEN = { min: 2, max: 12 } as const;
/** K3, M1: minimale binnenhoogte van een bak (vmin). */
const BAK_MIN = 20;
/** KB2: standaard maximale hoek van de scharnier. */
const OPEN = 120;

export type Helft = "A" | "B";

/** BT1, BT3: helft van laag i (1 = onder): oneven A, even B, tenzij de gebruiker het omwisselde. */
export function helftVan(o: Ontwerp, i: number): Helft {
  const eigen = o.parameters[`helft${i}`]?.waarde;
  if (eigen !== undefined) return eigen === 1 ? "B" : "A";
  return i % 2 === 1 ? "A" : "B";
}

export const EEN_VAK: Vakindeling = gelijkeIndeling("lengte", [1]);

/** Spiegel in z (scharnierhoek "voor", M9). */
export function spiegelZ(b: Blok3D): Blok3D {
  const uit: Blok3D = { ...b, min: [b.min[0], b.min[1], -b.max[2] + 0], max: [b.max[0], b.max[1], -b.min[2] + 0] };
  if (b.prisma) {
    const z = b.prisma.as === 1 ? 1 : b.prisma.as === 0 ? 1 : -1;
    uit.prisma = { as: b.prisma.as, punten: b.prisma.punten.map(([u, v]) => (z === 1 ? [u, -v + 0] : [u, v]) as [number, number]).reverse() };
  }
  return uit;
}

/**
 * H17.3 (K2, K3, BA1–BA7): de maten van de toren uit de invoer van H17.2: Sx, Sy, het aantal lagen, de bakhoogte hb, de
 * hoogte H en de afstanden vo, vb en v′. 27.31, TO1 (0.9.6): ook de basis toren van de modulaire doos rekent hiermee (de
 * ruimte van een torenbak volgt uit Ab, Db en hb); de formules staan alleen hier.
 */
export function torenMaten(o: Ontwerp): { c: number; v: number; j: number; Ab: number; Db: number; dak: boolean; achter: boolean; nGevraagd: number; n: number; Sx: number; Sy: number; vo: number; vb: number; vTussen: number; hb: number; H: number } {
  const { t } = dikten(o);
  const c = afgeleidOf(o, "c", 1);
  const v = afgeleidOf(o, "v", 1);
  const j = afgeleidOf(o, "j", 1);
  const Ab = o.parameters.Ab!.waarde;
  const Db = o.parameters.Db!.waarde;
  const dak = (o.parameters.bovenkant?.waarde ?? 0) === 0;
  const achter = (o.parameters.scharnierhoek?.waarde ?? 0) === 0;
  // K3: 2 ≤ n ≤ 12; daarbuiten zet de app n op de grens
  const nGevraagd = Math.round(o.parameters.n!.waarde);
  const n = Math.min(LAGEN.max, Math.max(LAGEN.min, nGevraagd));

  // H17.3: Sx = Ab + c + 2t; Sy = Db + c + 2t
  const Sx = Ab + c + 2 * t;
  const Sy = Db + c + 2 * t;
  // K2, H17.3: totale hoogte vast (standaard) → hb volgt, naar beneden op 0,5; bakhoogte vast → H volgt
  const bakhoogteVast = (o.parameters.vast?.waarde ?? 0) === 1;
  // BA1–BA3 (plan 0.8.2, D): met dak drie afstanden: vo onder laag 1, vb boven laag n, v tussen twee bakken.
  // Schakelaar "beweegt mee" aan (ook als hij ontbreekt: bestand van 0.8.1 of ouder) = die afstand is v.
  // BA8: met deksel geen effect.
  const meeOnder = (o.parameters.meeOnder?.waarde ?? 1) === 1;
  const meeBoven = (o.parameters.meeBoven?.waarde ?? 1) === 1;
  let vo = dak ? (meeOnder ? v : (o.parameters.vo?.waarde ?? 1)) : 0;
  let vb = dak ? (meeBoven ? v : (o.parameters.vb?.waarde ?? 1)) : 0;
  let vTussen = v;
  // BA1: met dak H = 2t + n·hb + vo + vb + (n − 1)·v; met deksel H = n·hb + (n − 1)·v
  const rest = dak ? 2 * t + vo + vb + (n - 1) * v : (n - 1) * v;
  let hb: number;
  let H: number;
  if (bakhoogteVast) {
    // BA6: de onderste bak blijft op t + vo, de bovenste houdt vb tot het dak; H volgt
    hb = o.parameters.hb?.waarde ?? 30;
    H = rest + n * hb;
  } else {
    H = o.parameters.H?.waarde ?? 160;
    hb = rondKarton((H - rest) / n, "in");
    // BA5: de rest uit de afronding gaat naar een kant die meebeweegt: (a) boven, (b) onder, (c) beide vast →
    // gelijk over de n − 1 afstanden tussen de bakken. Met deksel (0.8.1): de rest blijft boven de bovenste bak.
    const over = H - rest - n * hb;
    if (dak && over > 1e-9) {
      if (meeBoven) vb += over;
      else if (meeOnder) vo += over;
      else vTussen = v + over / (n - 1);
    }
  }
  return { c, v, j, Ab, Db, dak, achter, nGevraagd, n, Sx, Sy, vo, vb, vTussen, hb, H };
}

/**
 * BT1, BA7 (H17.3): de plaats van bak i in de toren, vóór het spiegelen van M9: het midden van zijn bodem in x en z (de
 * beklede bak staat tegen de binnenkant van de twee wanden van zijn helft) en zijn onderkant y0. 27.31, TO1 (0.9.6): de
 * basis toren zet een bak met een eigen inhoud op deze plaats; een test houdt de plaats gelijk aan die van `bereken`.
 */
export function torenBakPlaats(o: Ontwerp, i: number): [number, number, number] {
  const { t, p } = dikten(o);
  const { Ab, Db, dak, Sx, Sy, vo, vTussen, hb } = torenMaten(o);
  const bak = bouwBak(Ab - 2 * t - 2 * p, Db - 2 * t - 2 * p, hb - t - p, t, p);
  const Lk = bak.karton.lengte / 2 + p;
  const Wk = bak.karton.breedte / 2 + p;
  const A = helftVan(o, i) === "A";
  return [A ? Sx / 2 - t - Lk : -Sx / 2 + t + Lk, (dak ? t + vo : 0) + (i - 1) * (hb + vTussen), A ? -Sy / 2 + t + Wk : Sy / 2 - t - Wk];
}

function bereken(o: Ontwerp): TemplateResultaat {
  return berekenBakkentoren(o);
}

const GEEN_LAGEN: ReadonlySet<number> = new Set();

/**
 * H17: de Bakkentoren. 27.31, TO1, RP5 (0.9.6, stap C): `zonder` = de lagen waarvan de basis toren de bak zelf bouwt
 * (een bak met een eigen inhoud is een eigen soort, met eigen codes en eigen vlakken): hun bak, hun schotten en hun
 * deel van de vlakken van de bakken vervallen hier; hun plaats (`lagen`) en hun segment blijven. Zonder `zonder` is
 * dit de Bakkentoren van altijd (G22, TO3).
 */
export function berekenBakkentoren(o: Ontwerp, zonder: ReadonlySet<number> = GEEN_LAGEN): TemplateResultaat {
  const { t, p } = dikten(o);
  const meldingen: TemplateMelding[] = [];
  const { c: _c, v, j, Ab, Db, dak, achter, nGevraagd, n, Sx, Sy, vo, vb, vTussen, hb, H } = torenMaten(o);
  void _c;
  if (n !== nGevraagd) meldingen.push({ code: "lagen-grens", waarden: { n, min: LAGEN.min, max: LAGEN.max } });
  // K3, M1: binnenhoogte hb − t < 20 → waarschuwing
  if (hb - t < BAK_MIN) meldingen.push({ code: "bak-te-laag", waarden: { hb, binnen: hb - t, min: BAK_MIN } });

  const X = Sx / 2;
  const Z = Sy / 2;
  const blokken: Blok3D[] = [];
  const inB: string[] = [];
  // H17.1, L3: per helft een lange wand Sx × H en een korte wand (Sy − 2t) × H (stompe hoeken)
  const WL = plaat("WL", Sx, H, "overig", 2);
  const WK = plaat("WK", Sy - 2 * t, H, "overig", 2);
  blokken.push(
    blokTussen("WA1", "WL", "helft", [-X, 0, -Z], [X, H, -Z + t]),
    blokTussen("WA2", "WK", "helft", [X - t, 0, -Z + t], [X, H, Z - t]),
    blokTussen("WB1", "WL", "helft", [-X, 0, Z - t], [X, H, Z]),
    blokTussen("WB2", "WK", "helft", [-X, 0, -Z + t], [-X + t, H, Z - t]),
  );
  inB.push("WB1", "WB2");
  const karton: Plaat[] = [WL, WK];

  // H17.3, H19.3: bodem- en daldriehoek binnen de wanden, schuine zijde j/2 terug van de diagonaal
  let driehoeken: Record<Helft, P2[]> | null = null;
  if (dak) {
    const binnen = rechthoekPoly(-X + t, -Z + t, X - t, Z - t);
    const diag: [P2, P2] = [
      [-X, -Z],
      [X, Z],
    ];
    const deel = deelPlaat(binnen, diag[0], diag[1], j);
    const driehoek = { A: deel.rechts, B: deel.links };
    driehoeken = driehoek;
    karton.push(polygoonPlaat("DD", driehoek.A, "in", 4));
    for (const h of ["A", "B"] as const) {
      blokken.push(prismaBlok(`D${h}1`, "DD", "helft", 1, driehoek[h], 0, t), prismaBlok(`D${h}2`, "DD", "helft", 1, driehoek[h], H - t, H));
    }
    inB.push("DB1", "DB2");
  }

  // BT1: bak laag i in de hoek van zijn helft; bouwsteen bak met Li = Ab − 2t − 2p (H17.3)
  const bak: Bak = bouwBak(Ab - 2 * t - 2 * p, Db - 2 * t - 2 * p, hb - t - p, t, p);
  // RP5 (0.9.6): alleen de bakken die de toren hier zelf bouwt (alle, tenzij de basis toren er een overneemt)
  const nBak = n - [...zonder].filter((i) => i >= 1 && i <= n).length;
  if (nBak > 0) karton.push(metCode("A", { ...bak.A, aantal: nBak }), metCode("B", { ...bak.B, aantal: 2 * nBak }), metCode("C", { ...bak.C, aantal: 2 * nBak }));
  const segmenten: Record<string, SegmentResultaat> = {};
  const lagen: { i: number; helft: Helft; y0: number }[] = [];
  for (let i = 1; i <= n; i++) {
    const helft = helftVan(o, i);
    // BA7 (H17.3): onderkant met dak z = t + vo + (i − 1)(hb + v′), v′ = echte afstand tussen de bakken (BA5);
    // met deksel z = (i − 1)(hb + v)
    const y0 = (dak ? t + vo : 0) + (i - 1) * (hb + vTussen);
    lagen.push({ i, helft, y0 });
    // de beklede bak (karton + p) staat tegen de binnenkant van beide wanden
    const Lk = bak.karton.lengte / 2 + p;
    const Wk = bak.karton.breedte / 2 + p;
    const bx = helft === "A" ? X - t - Lk : -X + t + Lk;
    const bz = helft === "A" ? -Z + t + Wk : Z - t - Wk;
    const id = `laag${i}`;
    // K6: elke bak is een segment
    const seg = bouwSegment(o, id, EEN_VAK, bak.netto, bak.B.breedte - t, y0 + t + p);
    segmenten[id] = seg.segment;
    // RP5 (0.9.6): een bak met een eigen inhoud bouwt de basis toren zelf, op deze plaats
    if (zonder.has(i)) continue;
    meldingen.push(...seg.meldingen);
    karton.push(...seg.schotten.lang, ...seg.schotten.kort);
    const delen = verschuif([...bakBlokken(bak, t, y0, 0, `bak${i}`, id), ...schotBlokken(seg.segment, t, id)], [bx, 0, bz]).map((b) => ({
      ...b,
      id: `L${i}${b.id}`,
    }));
    blokken.push(...delen);
    if (helft === "B") inB.push(...delen.map((b) => b.id));
  }

  // H17.3: deksel (D5): dekselbak binnen (Sx + sd) × (Sy + sd), sd standaard 1,5; hd = 0,45 H naar beneden op 1,
  // vast te zetten (plan 0.5, 8.4); grens hd ≤ H, waarschuwing bij hd < 15
  // BA10: vo, vb en v′ (vTussen) in afgeleid (met dak)
  const afgeleid: Record<string, number> = { Sx, Sy, hb, H, ...(dak ? { vo, vb, vTussen } : {}) };
  const dekselIds: string[] = [];
  let buitenmaat = { lengte: Sx, breedte: Sy, hoogte: H };
  if (!dak) {
    const hd = Math.min(H, afgeleidOf(o, "hd", Math.floor(0.45 * H + 1e-9)));
    const sd = o.parameters.sd?.waarde ?? 1.5;
    if (hd < 15) meldingen.push({ code: "deksel-te-laag", waarden: { hd } });
    const deksel = bouwBak(Sx + sd, Sy + sd, hd, t, p);
    afgeleid.hd = hd;
    afgeleid.sd = sd;
    karton.push(metCode("F", deksel.A), metCode("G", deksel.B), metCode("H", deksel.C));
    // het deksel ligt omgekeerd op de toren: bovenkant van de bodem op H + t
    const dek = bakBlokken(deksel, t, 0, 0, "deksel").map((b) => ({
      ...b,
      id: `K${b.id}`,
      code: b.code === "A" ? "F" : b.code === "B" ? "G" : "H",
      min: [b.min[0], H + t - b.max[1], b.min[2]] as [number, number, number],
      max: [b.max[0], H + t - b.min[1], b.max[2]] as [number, number, number],
    }));
    blokken.push(...dek);
    dekselIds.push(...dek.map((b) => b.id));
    buitenmaat = { lengte: deksel.karton.lengte, breedte: deksel.karton.breedte, hoogte: H + t };
  }

  // H17.1: helft B draait om de buitenribbe van de scharnierhoek (achter: −Sx/2, −Sy/2), weg van A
  let scharnieren: Scharnier[] = [{ id: "helftB", blokken: inB, punt: [-X, 0, -Z], as: [0, -1, 0], hoek: (OPEN * Math.PI) / 180, volgorde: 1 }];
  let alle = blokken;
  if (!achter) {
    // M9: scharnierhoek voor = spiegelbeeld in z
    alle = blokken.map(spiegelZ);
    scharnieren = scharnieren.map((s) => ({ ...s, punt: [s.punt[0], s.punt[1], -s.punt[2] + 0], as: [0, 1, 0] }));
  }

  // H17.7: bekledingsvlakken (H15) met polygonen en omslag 10 om de open diagonale rand (K8)
  const om = o.instellingen.o ?? standaardInstellingen.o;
  const binnenH = H - (dak ? 2 * t : 0);
  const bekleding: Bekledingsvlak[] = [];
  for (const h of ["A", "B"] as const) {
    // H17.7, H3 (STOP 2): een strook om de twee wanden, met een vouw en verstekinkepingen op de buitenhoek (gezien van
    // de lijmkant eerst WL, dan WK; scharnierhoek voor is het spiegelbeeld, M9)
    // N54 (besluit V18): aan de scharnierrand geen omslag: het linnen zit ervoor; het vel stopt op de rand
    // (de strook van helft A eindigt rechts op de open rand en links op de scharnierrand; helft B andersom; met de
    // scharnierhoek voor het spiegelbeeld, M9). De open rand houdt zijn omslag van 10 (K8).
    const rand: [number, number] = (h === "A") === achter ? [10, 0] : [0, 10];
    // BR1, N56: elk vel met zijn platen (W1 = WL, W2 = WK, D1 en D2 = bodem en dak van de helft)
    const delen: PolyDeel[] = [{ ...rechthoekDeel("wanden", Sx + Sy - t, H, [om, rand[0]!, om, rand[1]!]), knikken: [achter ? Sx : Sy - t], doel: [[`W${h}1`, `W${h}2`]] }];
    if (driehoeken) delen.push({ naam: "driehoek", punten: driehoeken[h], omslag: schuineRand(driehoeken[h]), aantal: 2, doel: [[`D${h}1`], [`D${h}2`]] });
    const ids = [`W${h}1`, `W${h}2`, ...(dak ? [`D${h}1`, `D${h}2`] : [])];
    bekleding.push(polyVlak(`helft${h}.buiten`, "buiten", delen, buiten(...ids), "helftBekleden"));
  }
  const eigenLagen = zonder.size ? lagen.filter((l) => !zonder.has(l.i)) : lagen;
  const bakIds = eigenLagen.flatMap((l) => ["A", "B1", "B2", "C1", "C2"].map((x) => `L${l.i}${x}`));
  // TO1 (N35) met RP5 (0.9.6): bouwt de basis toren een bak zelf, dan houdt elke overgebleven bak zijn eigen nummer
  // (`nr`): het vlak bak4.buiten is dan van bak 4, niet van de vierde bak die over is. Zonder zo'n bak: geen veld (G22)
  const nr = (l: { i: number }) => (zonder.size ? { nr: l.i } : {});
  const alleBakken = eigenLagen.map((l) => ({ lengte: bak.karton.lengte, diepte: bak.karton.breedte, hoogte: bak.karton.hoogte, ...nr(l) }));
  // H15.7, BZ3: de bodem van elke bak expliciet: binnen = boven, buiten = onder (de bak staat rechtop in zijn helft)
  const bakZijden = (zijde: "buiten" | "binnen"): Blokzijde[] =>
    bakIds.map((id) => (/A$/.test(id) ? { id, zijde, alleen: [zijde === "binnen" ? "boven" : "onder"] } : { id, zijde }));
  if (eigenLagen.length)
    bekleding.push(
      { ...bakBuiten(bak), blokken: bakZijden("buiten"), extra: { lades: alleBakken } },
      bakBinnen(bak.A.lengte, bak.A.breedte, bak.B.breedte - t, bakZijden("binnen"), "bakBinnen", "bak.binnen", { lades: eigenLagen.map((l) => ({ lengte: bak.A.lengte, diepte: bak.A.breedte, hoogte: bak.B.breedte - t, ...nr(l) })) }),
    );
  // F6c, 6.5 (plan 0.6.1): de binnenkant van een helft = de wanden en (D1) de binnenzijde van dak en bodem; polygonen
  // met spiegel − 2 rondom (H19.4)
  for (const h of ["A", "B"] as const) {
    const delen: PolyDeel[] = [{ ...rechthoekDeel("WL", Sx - t, binnenH, [-2, -2, -2, -2]), doel: [[`W${h}1`]] }, { ...rechthoekDeel("WK", Sy - 2 * t, binnenH, [-2, -2, -2, -2]), doel: [[`W${h}2`]] }];
    if (dak && driehoeken) delen.push({ naam: "driehoek", punten: driehoeken[h], omslag: driehoeken[h].map(() => -2), aantal: 2, doel: [[`D${h}1`], [`D${h}2`]] });
    bekleding.push(polyVlak(`helft${h}.binnen`, "binnen", delen, binnen(`W${h}1`, `W${h}2`, ...(dak ? [`D${h}1`, `D${h}2`] : [])), "helftBinnen", { zichtbaar: "open" }));
  }
  if (!dak && dekselIds.length) {
    const deksel = bouwBak(Sx + afgeleid.sd!, Sy + afgeleid.sd!, afgeleid.hd!, t, p);
    const ids = ["KA", "KB1", "KB2", "KC1", "KC2"];
    bekleding.push(
      { ...bakBuiten(deksel, { id: "deksel.buiten", stap: "dekselBouwen" }), blokken: buiten(...ids) },
      bakBinnen(deksel.A.lengte, deksel.A.breedte, afgeleid.hd!, binnen(...ids), "dekselBouwen", "deksel.binnen"),
    );
  }
  // M8: linnen scharnier over de volle hoogte, buiten op de scharnierhoek
  bekleding.push(polyVlak("scharnier", "kast", [rechthoekDeel("scharnier", 2 * STROOK_PER_KANT + t, H, [0, 0, 0, 0])], [], "scharnierMaken"));

  // K7, H17.5: D1 pen met lus bij de open hoek (pen op de korte wand van A, lus op de lange wand van B)
  const sluiting = dak ? bouwSluiting({ penAan: "WA2", lusOp: "WB1", rand: H, afstand: 12, ...(o.sluiting ? { ontwerp: o.sluiting } : {}) }) : undefined;

  return {
    template: "bakkentoren",
    karton: voegSamen(karton),
    bekleding,
    blokken: alle,
    buitenmaat,
    afgeleid,
    segmenten,
    meldingen,
    scharnieren,
    // M10: het deksel (D5) gaat bij openen recht omhoog
    ...(dekselIds.length ? { lades: [{ id: "deksel", blokken: dekselIds, richting: [0, 1, 0] as [number, number, number], afstand: (afgeleid.hd ?? 0) + 30 }] } : {}),
    botsing: true,
    lagen,
    ...(sluiting ? { sluiting } : {}),
  };
}

/** H17.2: standaard D1: Ab = Db = 117, n = 5, dak, H = 160. 27.31, RP6 (0.9.6): ook de standaard van de basis toren. */
export const BAKKENTOREN_INVOER = { Ab: 117, Db: 117, n: 5, H: 160 } as const;
/** BA3, B1 (plan 0.8.2): een nieuw ontwerp: onderste en bovenste bak blijven op hun plaats, vo = vb = 1. */
export const BAKKENTOREN_NIEUW = { meeOnder: 0, meeBoven: 0, vo: 1, vb: 1 } as const;

export const BAKKENTOREN: TemplateInfo = {
  id: "bakkentoren",
  // H17.2: standaard D1: Ab = Db = 117, n = 5, dak, H = 160
  invoer: { ...BAKKENTOREN_INVOER },
  afgeleid: [],
  segmenten: {},
  // BA3, B1 (plan 0.8.2): een nieuw ontwerp: onderste en bovenste bak blijven op hun plaats, vo = vb = 1
  nieuw: { ...BAKKENTOREN_NIEUW },
  presets: [
    { id: "d1", parameters: {} },
    // BT-e: D5: Ab = Db = 124, n = 2, deksel, hb = 62 (bakhoogte vast)
    { id: "d5", parameters: { Ab: 124, Db: 124, n: 2, bovenkant: 1, vast: 1, hb: 62 } },
  ],
  bereken,
  bouwplan,
};

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van deze template, in de volgorde van BV1. */
function bouwplan(r: TemplateResultaat, bekleding: Bekledingsvlak[]): Bouwplan {
  const { heeft } = gedeeld(r);
  // N35, GV5 (plan 0.6.1): met "Bekleed alle bakken" uit zijn bakken met een eigen papier een eigen onderdeel
  // (eigen reeks); bakken met hetzelfde papier blijven samen (× n). De groepen volgen uit de vlakken bakN.buiten.
  const groepen = bekleding
    .filter((v) => /^bak\d+\.buiten$/.test(v.id))
    // TO1 (N35) met RP5 (0.9.6): bouwt de basis toren een bak zelf, dan telt het exemplaar op volgorde en de groep van
    // de blokken op het nummer van de bak: lees dan het nummer uit het blok (L4A → bak4). Zonder zo'n bak: zoals altijd
    .map((v) => ({ nr: Number(/^bak(\d+)/.exec(v.id)![1]), lagen: new Set(v.blokken.map((z) => (r.modulair?.toren ? (/^L(\d+)/.exec(z.id) ? `bak${/^L(\d+)/.exec(z.id)![1]}` : undefined) : z.exemplaar)).filter((x): x is string => !!x)) }));
  const bakDefs: OnderdeelDef[] =
    groepen.length > 1
      ? groepen.map((g, i) => ({
          id: i === 0 ? "bak" : `bak${g.nr}`,
          soort: "bak" as const,
          bij: (b: Blok3D) => g.lagen.has(b.groep),
          exemplaar: (b: Blok3D) => b.groep,
          // TS4: een exemplaar heet "Bak 2" (ook als er meer bakken met dit papier zijn: de stap zegt × n)
          ...(i > 0 || g.lagen.size === 1 ? { naam: `onderdeel.bakNr.${g.nr}` } : {}),
        }))
      : [{ id: "bak", soort: "bak", bij: (b) => /^bak\d+$/.test(b.groep), exemplaar: (b) => b.groep }];
  const delen: OnderdeelDef[] = [
    { id: "helftA", soort: "helft", bij: (b) => b.groep === "helft" && /^[WD]A/.test(b.id) },
    { id: "helftB", soort: "helft", bij: (b) => b.groep === "helft" && /^[WD]B/.test(b.id) },
    ...bakDefs,
    ...(heeft("deksel") ? [{ id: "deksel", soort: "deksel" as const, bij: groep("deksel") }] : []),
  ];
  // O-096-74 (6), BB8 (V899): de breedte van de strook voor de uitleg: 10 op elke helft en de dikte van het karton
  const strook = r.linnenScharnieren?.find((x) => x.vlak === "scharnier");
  const getal = (x: number) => String(Math.round(x * 10) / 10).replace(".", ",");
  return {
    delen,
    samen: [
      // H17.5 (N28, H20.9), BV5: het linnen scharnier over de volle hoogte komt op het kale karton, na het skelet (fase 1)
      // en vóór de buitenbekleding (fase 3) van de helften
      { id: "helftenScharnier", delen: ["helftA", "helftB"], verbinding: "linnen", vlak: "scharnier", fase: { helftA: 1, helftB: 1 }, voor: { helftA: 3, helftB: 3 }, ...(strook ? { uitleg: { sleutel: "samen.helftenScharnier.uitleg", waarden: { b: getal(strook.breedte), v: getal(STROOK_PER_KANT), d: getal(strook.breedte - 2 * STROOK_PER_KANT) } } } : {}) },
      // N28, GV1 (plan 0.6.1, correctie van plan 0.6, 6.9): de helften binnen bekleed vóór de bakken erin komen
      { id: "bakkenVerlijmen", delen: ["helftA", "helftB", ...bakDefs.map((d) => d.id)], verbinding: "lijm" },
      ...(heeft("deksel") ? [{ id: "dekselPassen", delen: ["helftA", "helftB", ...bakDefs.map((d) => d.id), "deksel"], verbinding: "schuif" as const }] : []),
    ],
  };
}
