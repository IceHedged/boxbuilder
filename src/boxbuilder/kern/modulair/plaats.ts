// H27 (modulaire doos), bouwplan 0.8.5 stap I (MU1–MU13): wat de bediening van de kern nodig heeft, zonder DOM: de
// cel onder de muis (MU2, MU3, MU5), de geest vóór de klik (MU4), Vakken op een modulaire ruimte (MU1, MA7), slepen
// van een niveau (MU2, ME1), Uit elkaar (MU9), de maat van de gekozen cel (MU10) en de boom van Opbouw (MU8).
// Zuivere functies; elk gereedschap gaat door `pasToe` (MK4): er is geen tweede weg naar een ontwerp.
import type { Maatlijn } from "../maatlijnen";
import { standaardInstellingen, waarde, type Ontwerp, type Vakindeling } from "../ontwerp";
import type { LinnenScharnier } from "../scharnieren";
import type { Blok3D, Scharnier, Vec3 } from "../ruimte";
import { berekenTemplate } from "../templates";
import { vakregels } from "../templates/gemeen";
import type { TemplateResultaat } from "../templates/type";
import { controleer, vakRechthoeken, vakMaten, type Vakregels } from "../bouwstenen/vakindeling";
import { doosMaten, type CelMaten, type RuimteMaten } from "./cellen";
import { bakIn, FRONTPLAAT_DIKTE, inzetIn, ladeIn, plateauIn, niveausVan, SEGMENT_DOOS, STANDAARD_MODULAIR, type DekSoort, type DeurScharnier, type Kant, type ModuleMagneet, type Niveau, type Ruimte } from "./boom";
import type { Uitsnede, UitsnedeVorm } from "../bouwstenen/inzet";
import { isWeigering, pasToe, type Gereedschap, type Weigering } from "./gereedschap";
import { plaatsModule, type EigenModule } from "./eigen-module";
import { type BakPlaats, type ModulairPlan } from "./modules";
// B4 (0.9.5): LUCHT en inBak staan in module/gedeeld.ts (ook voor de beweging van een bak met een lade, LN2)
import { inBak, LUCHT, type RompBak } from "./module/gedeeld";
import { alsRijen, handvatMaten, metHandvatDikte } from "./module/handvat";
import { BAK_BEWEGING } from "./module/lade";
import { eersteRomp, laagVan, meerRompen, metRompRuimte, padInRomp, rompNamen, rompOntwerp, rompRuimte } from "./rompen";
import { ROMP_TEKEN, splitsRompPad } from "./boom";
import { vormVanOntwerp } from "../contract/vormen";
import { regelsVan } from "../contract/vormen-regels";

/** MU5: de cel om een cel in een bak (Alt + klik); een cel van de doos heeft er geen. */
export function ouderCel(pad: string): string | null {
  const i = pad.lastIndexOf("/");
  return i < 0 ? null : pad.slice(0, i);
}

/**
 * MU2, MU3, MU5: de cellen onder de muis op het punt (x, z), in de volgorde van de klik: de binnenste cel eerst, dan
 * de cel eromheen, dan de cel eronder. Per vak het bovenste niveau eerst (de straal van boven komt daar het eerst).
 */
export function cellenOnder(plan: Pick<ModulairPlan, "cellen">, x: number, z: number): string[] {
  const raak = plan.cellen.filter((c) => x >= c.min[0] && x <= c.max[0] && z >= c.min[2] && z <= c.max[2]);
  const onder = (ouder: string | null): string[] =>
    raak
      .filter((c) => ouderCel(c.pad) === ouder)
      .sort((a, b) => b.niveau - a.niveau)
      .flatMap((c) => [...onder(c.pad), c.pad]);
  return onder(null);
}

/** MU4 (MB1): wat een gereedschap zou veranderen: de blokken die erbij komen (of anders worden) en die weggaan. */
export interface Geest {
  ontwerp: Ontwerp;
  nieuw: Blok3D[];
  weg: string[];
}

const zelfde = (a: Blok3D, b: Blok3D): boolean => a.min.every((v, i) => Math.abs(v - b.min[i]!) < 1e-6) && a.max.every((v, i) => Math.abs(v - b.max[i]!) < 1e-6);

/**
 * MU4: de geest vóór de klik (MB1): het gereedschap op een kopie van het ontwerp; de blokken die anders zijn. Kan het
 * niet (MB2), dan de weigering met reden en remedie. Het ontwerp zelf verandert niet (`pasToe` is zuiver).
 */
export function geest(o: Ontwerp, g: Gereedschap, pad: string): Geest | Weigering {
  const na = pasToe(o, g, pad);
  if (isWeigering(na)) return na;
  return geestTussen(o, na);
}

/**
 * MU4, EG2 (0.9.6, stap D; V579): de geest tussen twee ontwerpen: de blokken van `na` die nieuw of anders zijn, en de
 * ids van de blokken van `o` die weg zijn. Voor elk gereedschap (`geest`) en voor een eigen module (`moduleGeest`).
 */
export function geestTussen(o: Ontwerp, na: Ontwerp): Geest {
  const oud = new Map(berekenTemplate(o).blokken.map((b) => [b.id, b]));
  const nieuw = berekenTemplate(na).blokken;
  const ids = new Set(nieuw.map((b) => b.id));
  return { ontwerp: na, nieuw: nieuw.filter((b) => !oud.has(b.id) || !zelfde(oud.get(b.id)!, b)), weg: [...oud.keys()].filter((id) => !ids.has(id)) };
}

/**
 * 27.31, EG2 (V534, V579): de geest van een eigen module vóór de klik: `plaatsModule` op een kopie; de blokken die
 * anders zijn (ook het vaste dek dat een lade op de cel eronder zet, LC2). Kan het niet: de weigering (reden en remedie).
 */
export function moduleGeest(o: Ontwerp, module: EigenModule, pad: string): Geest | Weigering {
  const na = plaatsModule(o, module, pad);
  if (isWeigering(na)) return na;
  return geestTussen(o, na);
}

/**
 * H12, V4 (C3): de regels voor de vakken van een segment (een romp, of een cel daarin): die van de instellingen, of 27.35, FA23 (0.9.12)
 * de eigen verhouding die de vorm aan deze romp geeft. `eigen`: de vorm gaf haar.
 */
export function vakregelsVan(o: Ontwerp, segment: string): Vakregels & { eigen: boolean } {
  const romp = splitsRompPad(segment).romp ?? (meerRompen(o) && rompNamen(o).includes(segment) ? segment : eersteRomp(o));
  const eigen = o.template === "modulair" ? vormVanOntwerp(o).vakregels?.(o, romp) : undefined;
  return { ...vakregels(o), ...eigen, eigen: eigen !== undefined };
}

/**
 * 27.35, FA23, MO3 (0.9.12): past deze indeling ook in een romp met een handvat? Haar handvatschot is dikker dan een gewoon schot: een kaart
 * van het paneel Vakken die daardoor een te smal vak geeft, toont het paneel niet. Zonder handvat: altijd waar.
 */
export function pastMetHandvat(o: Ontwerp, segment: string, vakindeling: Vakindeling, netto: { lengte: number; breedte: number }, ts: number): boolean {
  const handvat = o.template === "modulair" && meerRompen(o) && rompNamen(o).includes(segment) ? rompRuimte(o, segment).handvat : undefined;
  if (!handvat) return true;
  // (één rij wordt als rijen gebouwd: `indelingInRomp`)
  const vi = alsRijen(vakindeling) ?? vakindeling;
  const dik = metHandvatDikte({ vakindeling: vi, handvat: { ...handvat, schot: Math.min(handvat.schot, vi.rijen.length - 2) } }, o.instellingen.t ?? standaardInstellingen.t);
  return !controleer(dik.vakindeling, netto, ts, vakregelsVan(o, segment)).length;
}

/**
 * RP1: een nieuwe vakindeling voor de ruimte van een romp. 27.35, MO3, FA22 (0.9.12): heeft zij een handvat en is de nieuwe indeling
 * één rij met schotten van wand tot wand, dan draait het handvat mee: dezelfde vakken als rijen (`alsRijen`). Had elke rij één vak, dan
 * houdt de inhoud haar nummer; anders blijft de inhoud van de eerste rij in haar vak ("0.2" wordt "2.0").
 */
function indelingInRomp(o: Ontwerp, romp: string, vakindeling: Vakindeling): Ontwerp | Weigering {
  const zet = (v: Vakindeling) => pasToe(o, { soort: "indeling", vakindeling: v }, padInRomp(o, romp, ""));
  const { handvat, vakindeling: oud } = rompRuimte(o, romp);
  const rijen = handvat && alsRijen(vakindeling);
  if (!rijen) return zet(vakindeling);
  if (oud.rijen.every((r) => r.vakken.length === 1)) return zet(rijen);
  const na = zet(vakindeling);
  const eigen = rompOntwerp(o, romp);
  // (te smal voor een greepgat aan die kant, `handvatSmal`: het handvat vervalt)
  if (isWeigering(na) || !handvatMaten(waarde(eigen, rijen.richting === "lengte" ? "Li" : "Wi")).past) return na;
  const ruimte = rompRuimte(na, romp);
  const inhoud = Object.fromEntries(Object.entries(ruimte.inhoud).map(([k, v]) => [k.split(".").reverse().join("."), v]));
  return metRompRuimte(na, romp, { ...ruimte, vakindeling: rijen, inhoud, handvat: { ...handvat, schot: Math.min(handvat.schot, rijen.rijen.length - 2) } });
}

/**
 * MU1, MA7: een nieuwe vakindeling voor een segment. Bij een modulaire doos staat de vakindeling in de boom (het
 * segment "bak" = de ruimte van de doos; anders het pad van de cel met de bak); de inhoud verhuist mee (MA4) en de
 * kaders gelden (MR22). Bij elke andere template staat zij in `segmenten` (H12, ongewijzigd).
 */
export function zetVakindeling(o: Ontwerp, segment: string, nieuw: Vakindeling): Ontwerp | Weigering {
  // 27.35, MO3: de indeling van het resultaat heeft bij een handvatschot een afgeleid veld: dat hoort niet in het ontwerp
  const vakindeling = nieuw.rijen.some((r) => "schotDikker" in r) ? { ...nieuw, rijen: nieuw.rijen.map(({ schotDikker: _d, ...rij }) => rij) } : nieuw;
  // RP1 (0.9.6, stap D; V574): in een doos met meer rompen is het segment van een romp haar naam ("laag1", "laag2",
  // "zwenkLinks"): het pad van haar ruimte ("" voor de eerste, anders "laag2~"). Eén romp: zoals altijd (G22)
  if (o.template === "modulair" && meerRompen(o) && rompNamen(o).includes(segment)) return indelingInRomp(o, segment, vakindeling);
  if (o.template === "modulair") return pasToe(o, { soort: "indeling", vakindeling }, segment === SEGMENT_DOOS ? "" : segment);
  return { ...o, segmenten: { ...(o.segmenten ?? {}), [segment]: { ...(o.segmenten?.[segment] ?? {}), vakindeling } } };
}

/**
 * H17.2, K6 ("kopiëren naar alle lagen"; 27.33 V652, V831; 0.9.7, stap D): de vakindeling van één bak van de modulaire
 * toren naar alle bakken, zoals "Naar alle lagen" van de Bakkentoren. Elke bak gaat door hetzelfde gereedschap als het
 * paneel Vakken (`zetVakindeling`): de inhoud verhuist mee met zijn vak (MA4) en de kaders gelden. Weigert één bak, dan
 * verandert er niets: de weigering met het nummer van die bak. Een bak die de vakindeling al heeft, blijft zoals hij is.
 */
export function vakkenNaarAlleLagen(o: Ontwerp, romp: string): Ontwerp | { bak: number; weigering: Weigering } {
  const vakindeling = rompRuimte(o, romp).vakindeling;
  let uit = o;
  for (const naam of rompNamen(o)) {
    if (JSON.stringify(rompRuimte(o, naam).vakindeling) === JSON.stringify(vakindeling)) continue;
    const na = zetVakindeling(uit, naam, structuredClone(vakindeling));
    if (isWeigering(na)) return { bak: laagVan(naam) ?? 0, weigering: na };
    uit = na;
  }
  return uit;
}

/**
 * MU2, ME1: slepen aan een steun: de hoogte van het niveau eronder (cel `pad`), van `start` met `delta` mm. Stap 1 mm
 * (MR18: een hoogte is een heel getal); Alt = fijn: 0,5. De hoogte is daarna vastgezet. Buiten de kaders: geweigerd.
 */
export function sleepNiveau(o: Ontwerp, pad: string, start: number, delta: number, fijn: boolean): Ontwerp | Weigering {
  const per = fijn ? 2 : 1;
  return pasToe(o, { soort: "hoogte", waarde: Math.round((start + delta) * per) / per }, pad);
}

/**
 * ME1, ME3, DR8 (bouwplan 0.8.6): de eigenaar van de greep op een blok: de cel waarvan de hoogte verandert als de
 * gebruiker de bovenkant sleept. Een steun en een richel: het niveau eronder. Een dragend schot (DR6): de cel met de
 * eigen ruimte (dezelfde hoogte als die van de steun). Elk ander blok heeft geen greep: null.
 */
export function greepEigenaar(r: Pick<TemplateResultaat, "modulair" | "blokken">, blok: string): string | null {
  const plan = r.modulair;
  if (!plan) return null;
  for (const s of plan.steunen) for (const ex of s.exemplaren) for (const p of ex) if (p.blok === blok) return p.eigenaar;
  const b = r.blokken.find((x) => x.id === blok);
  const cel = b?.segment ? plan.celRuimtes?.find((c) => c.segment === b.segment && c.dragend) : undefined;
  return cel && b!.groep === "schot" ? cel.segment : null;
}

/** ME1, DR8: alle grepen van een resultaat: blok → eigenaar (steunen, richels en dragende schotten). */
export function grepen(r: Pick<TemplateResultaat, "modulair" | "blokken">): Map<string, string> {
  const uit = new Map<string, string>();
  for (const b of r.blokken) {
    const e = greepEigenaar(r, b.id);
    if (e !== null) uit.set(b.id, e);
  }
  return uit;
}


/** V838: ligt het midden van het blok in het karton van de bak? */
const middenIn = (b: Blok3D, bak: { min: Vec3; max: Vec3 }): boolean => [0, 1, 2].every((i) => (b.min[i]! + b.max[i]!) / 2 > bak.min[i]! && (b.min[i]! + b.max[i]!) / 2 < bak.max[i]!);

/**
 * Per losse bak (exemplaar): hoe ver hij stijgt ten opzichte van zijn gastheer, en wat er met hem meegaat. H27.25, LW2
 * (bouwplan 0.9, 0.9.3): ook per losse wand: zij stijgt uit haar sleuven (met haar lusje), zoals een bak.
 */
function banen(r: Pick<TemplateResultaat, "modulair" | "blokken" | "lades">): { weg: number; bevat: (b: Blok3D) => boolean; eigen?: true }[] {
  const plan = r.modulair;
  if (!plan) return [];
  // MU9 (0.9.6, stap D; V577): bij meer rompen de losse bakken van elke romp (`rompBakken`); één romp: zoals altijd (G22)
  const rompBakken = plan.rompBakken ?? [];
  const alle: (Pick<BakPlaats, "pad" | "min" | "max"> & Partial<RompBak>)[] = [...plan.bakken.flatMap((b) => b.exemplaren), ...rompBakken];
  // een blok van een andere romp gaat niet mee (de bakken van de toren en de zwenkbakken liggen boven elkaar)
  const vanRomp = (b: Blok3D, voor: string | undefined) => voor === undefined || (voor === "" ? !b.id.includes(ROMP_TEKEN) : b.id.startsWith(voor));
  // LW2: de wand, haar lusje en haar geleiders gaan mee met de bak waarin zij staan
  const wanden = (plan.losseWanden ?? []).flatMap((s) => s.exemplaren);
  const wandIds = new Set(wanden.flatMap((e) => [...e.blokken, ...e.geleiders]));
  // de bovenrand van de basisdoos: de hoogste wand van de bak (zonder kast en deksel: die gaan open)
  const randDoos = Math.max(0, ...r.blokken.filter((b) => b.groep === "bak").map((b) => b.max[1]));
  const bakken = alle.map((bak) => {
    const ouder = ouderCel(bak.pad);
    const gast = ouder === null ? undefined : alle.find((x) => x.pad === ouder);
    // MU9: de bak stijgt langs zijn eigen baan (recht omhoog, MR24) tot zijn bodem boven de rand van zijn gastheer hangt
    // LN2, B6 (0.9.5): een bak met een lade neemt die lade mee (`naBak`); hij heeft een eigen beweging (`eigen`)
    const lade = new Set((r.lades ?? []).filter((l) => l.naBak === (bak.beweging ?? `${BAK_BEWEGING}${bak.pad}`)).flatMap((l) => l.blokken));
    const vrij = (gast ? gast.max[1] : (bak.rand ?? randDoos)) - bak.min[1] + LUCHT;
    // TO2 (c) (0.9.6, stap D; V581): hangt er een bak van de toren boven de romp, dan stijgt de bak tot daar, niet erin
    // ZN2, V630 (0.9.7, stap D; V837, O-096-64): in de doos van de zwenkniveaus is dat een open zwenkbak op de rand
    const plafond = bak.plafond ?? (gast ? undefined : regelsVan(r).plafond?.(r, bak, bak.voor));
    const weg = plafond === undefined ? vrij : Math.max(0, Math.min(vrij, plafond - bak.max[1]));
    // MU9 (0.9.7, stap D; V838): ook een module die in de bak ligt en zelf beweegt (een inzet, een dekseltje, een klep,
    // een deurtje) gaat met de bak mee, en het losse dekseltje dat op de bak ligt (het gaat eerst af, dan komt de bak)
    const dek = new Set((r.lades ?? []).filter((l) => l.id === (bak.beweging ?? `${BAK_BEWEGING}${bak.pad}`).replace(BAK_BEWEGING, "dekseltje.")).flatMap((l) => l.blokken));
    const bevat = (b: Blok3D) => (vanRomp(b, bak.voor) && (inBak(b, bak, wandIds) || middenIn(b, bak))) || dek.has(b.id);
    if (lade.size) return { weg, bevat: (b: Blok3D) => bevat(b) || lade.has(b.id), eigen: true as const };
    return { weg, bevat };
  });
  const losse = wanden.flatMap((e) => {
    const wand = r.blokken.find((b) => b.id === e.blok);
    if (!wand) return [];
    // LW2: recht omhoog (de lade van de wand, MR24) tot haar onderkant boven de rand van haar gastheer hangt
    const gast = alle.filter((bak) => inBak(wand, bak, wandIds)).reduce<(typeof alle)[number] | undefined>((a, x) => (!a || x.min[1] > a.min[1] ? x : a), undefined);
    const ids = new Set(e.blokken);
    return [{ weg: (gast ? gast.max[1] : randDoos) - wand.min[1] + LUCHT, bevat: (b: Blok3D) => ids.has(b.id) }];
  });
  return [...bakken, ...losse];
}


/**
 * MU9: Uit elkaar (f van 0 tot 1): elke losse bak stijgt langs zijn eigen baan; een bak in een bak stijgt mee met
 * zijn ouder en daarna verder. De basisdoos blijft staan (zijn kast of deksel opent met `standBij`, in de app).
 */
export function uitElkaar(r: Pick<TemplateResultaat, "modulair" | "blokken" | "lades">, blokken: Blok3D[], f: number): Blok3D[] {
  const lijst = banen(r);
  if (f <= 0 || lijst.length === 0) return blokken;
  const origineel = new Map(r.blokken.map((b) => [b.id, b]));
  return blokken.map((b) => {
    // een blok dat een ander volgt (een lus), staat waar zijn wand staat
    const bron = origineel.get(b.volgt ?? b.id) ?? origineel.get(b.id) ?? b;
    const mee = lijst.filter((x) => x.bevat(bron));
    const vol = mee.reduce((s, x) => s + x.weg * f, 0);
    // LN2, B6 (0.9.5): een bak die al met zijn eigen beweging omhoog is, gaat niet nog eens omhoog (geen dubbele lift)
    const al = mee.some((x) => x.eigen) ? Math.max(0, (origineel.get(b.id) ? b.min[1] - origineel.get(b.id)!.min[1] : 0)) : 0;
    const dy = al ? Math.max(0, vol - al) : vol;
    if (dy === 0) return b;
    const op = (v: Vec3): Vec3 => [v[0], v[1] + dy, v[2]];
    return { ...b, min: op(b.min), max: op(b.max) };
  });
}

/**
 * MU9 (0.9.7, stap D; V838): de scharnieren onder Uit elkaar (f van 0 tot 1): de as van een klep of een deurtje in een
 * losse bak gaat met die bak mee omhoog. Niets in een bak: dezelfde lijst (G22).
 */
export function uitElkaarScharnieren(r: Pick<TemplateResultaat, "modulair" | "blokken" | "lades" | "scharnieren">, f: number): Scharnier[] | undefined {
  const stijging = scharnierStijging(r, f);
  if (!stijging.size) return r.scharnieren;
  return r.scharnieren!.map((s) => (stijging.has(s.id) ? { ...s, punt: omhoog(s.punt, stijging.get(s.id)!) } : s));
}

const omhoog = (v: Vec3, dy: number): Vec3 => [v[0], v[1] + dy, v[2]];

/** V838, V846: hoe ver elk scharnier in een losse bak onder Uit elkaar (f van 0 tot 1) met die bak stijgt; niets: een lege lijst. */
function scharnierStijging(r: Pick<TemplateResultaat, "modulair" | "blokken" | "lades" | "scharnieren">, f: number): Map<string, number> {
  const uit = new Map<string, number>();
  const lijst = f > 0 && r.scharnieren?.length ? banen(r) : [];
  if (!lijst.length) return uit;
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  for (const s of r.scharnieren!) {
    const eigen = s.blokken.flatMap((id) => perId.get(id) ?? []);
    const dy = eigen.length ? lijst.filter((x) => eigen.every((b) => x.bevat(b))).reduce((a, x) => a + x.weg * f, 0) : 0;
    if (dy) uit.set(s.id, dy);
  }
  return uit;
}

/**
 * MU9, KT1, H21 (0.9.7, stap D; V846): wat aan zo'n scharnier vastzit en geen blok van het model is, gaat ook mee: de linten van
 * een klepstop en de stroken en de as van een linnen scharnier. Geen scharnier in een losse bak: dezelfde lijsten (G22).
 */
export function uitElkaarBanden<L extends { draai: string; klep: Vec3; zijkant: Vec3 }>(r: Pick<TemplateResultaat, "modulair" | "blokken" | "lades" | "scharnieren">, linten: L[], linnen: LinnenScharnier[], f: number): { linten: L[]; linnen: LinnenScharnier[] } {
  const stijging = scharnierStijging(r, f);
  if (!stijging.size) return { linten, linnen };
  const op = (b: Blok3D, dy: number): Blok3D => ({ ...b, min: omhoog(b.min, dy), max: omhoog(b.max, dy) });
  return {
    linten: linten.map((l) => (stijging.has(l.draai) ? { ...l, klep: omhoog(l.klep, stijging.get(l.draai)!), zijkant: omhoog(l.zijkant, stijging.get(l.draai)!) } : l)),
    linnen: linnen.map((s) => {
      const dy = s.draai ? stijging.get(s.draai) : undefined;
      return dy ? { ...s, as: { ...s.as, punt: omhoog(s.as.punt, dy) }, stroken: [op(s.stroken[0], dy), op(s.stroken[1], dy)] } : s;
    }),
  };
}

/** MU9: de grootste weg van "Uit elkaar" (0 = er is niets om uit elkaar te halen: de schuif is grijs). */
export function uitElkaarWeg(r: Pick<TemplateResultaat, "modulair" | "blokken" | "lades">): number {
  return Math.max(0, ...banen(r).map((x) => x.weg));
}

/** MU10: de netto maat van de gekozen cel als maatlijnen op het model: lengte, breedte en hoogte (MR1). */
export function celMaten(r: Pick<TemplateResultaat, "modulair">, pad: string): Maatlijn[] {
  const c = r.modulair?.cellen.find((x) => x.pad === pad);
  if (!c) return [];
  const [x0, y0, z0] = c.min;
  const [x1, y1, z1] = c.max;
  return [
    { naam: "cel.lengte", waarde: x1 - x0, van: [x0, y1, z1], naar: [x1, y1, z1] },
    { naam: "cel.breedte", waarde: z1 - z0, van: [x1, y1, z0], naar: [x1, y1, z1] },
    { naam: "cel.hoogte", waarde: y1 - y0, van: [x1, y0, z1], naar: [x1, y1, z1] },
  ];
}

/** MU6, MU10: de maten van een cel (netto maat, hoogte van het niveau, drager, losse bak), waar zij ook ligt. */
export function celMaat(o: Ontwerp, pad: string): CelMaten | undefined {
  const zoek = (rm: RuimteMaten): CelMaten | undefined => {
    for (const v of rm.vakken)
      for (const n of v.niveaus) {
        if (n.pad === pad) return n;
        // LR1, LR3 (0.9.5): ook een cel in de ruimte van een lade
        const binnen = pad.startsWith(`${n.pad}/`) ? (n.bak?.ruimte ?? n.lade?.ruimte) : undefined;
        const dieper = binnen ? zoek(binnen) : undefined;
        if (dieper) return dieper;
      }
    return undefined;
  };
  return zoek(doosMaten(o));
}

/** MU8: een knoop van het venster Opbouw. Een klik op een niveau of een bak kiest de cel (`pad`). */
export interface OpbouwKnoop {
  soort: "doos" | "vak" | "niveau" | "bak" | "lade" | "deur" | "dek" | "inzet" | "uitsnede" | "magneet" | "venster" | "wand" | "plateau" | "gat" | "acrylspiegel" | "frontplaat" | "ladeplank";
  /** TS4: het nummer van het vak of van het niveau, vanaf 1. */
  nummer?: number;
  pad?: string;
  /** MR19 */
  schuif?: boolean;
  /** MU24 (bouwplan 0.8.6): de kant van een lade (LC1) of een deurtje (DT1). */
  kant?: Kant;
  /** MU24, stap J: de scharnierzijde van een deurtje (DT1, van buiten gezien). */
  scharnier?: DeurScharnier;
  /** MU24: de greep van een lade, deurtje, dekseltje of klep (GP1). */
  greep?: string;
  /** MU24: de soort van een dek (DK1, KP1) en of het een tussenbodem is. */
  dek?: DekSoort;
  tussen?: boolean;
  /** MU44 (bouwplan 0.8.7): de vorm en de soort van een uitsnede van de inzet; het voorwerp (MU38). */
  vorm?: UitsnedeVorm;
  uitsnede?: Uitsnede["soort"];
  voorwerp?: string;
  /** MU44 (stap J): de magneet op een module (MD24: de maat en het paar) en de folie van een venster (VN4). */
  magneet?: { vorm: "blok" | "schijf"; l: number; b: number; d: number; paar: "magneet" | "staal" };
  folie?: boolean;
  /** H27.27 (0.9.4): het plateau (bed of door, de lagen), een vrij gat in een schot (`kant` en `schot`). */
  plateau?: { type: "bed" | "door"; lagen: number };
  schot?: boolean;
  /** FP1 (0.9.5): de dikte van de frontplaat van een lade (standaard 3). */
  dikte?: number;
  /** LK1, B10 (0.9.5): onder een lade van een groep boven elkaar een ladeplank (`tussen`) of de bovenplaat (`boven`). */
  plank?: "tussen" | "boven";
  kinderen: OpbouwKnoop[];
}

/** MU24 (bouwplan 0.8.6): de module (bak of lade), het deurtje en het dek van een niveau, in die volgorde (MR30). */
function inhoudVan(n: Niveau, pad: string, bovenste: boolean, planken: ReadonlyMap<string, "tussen" | "boven">): OpbouwKnoop[] {
  const bak = bakIn(n);
  const lade = ladeIn(n);
  const uit: OpbouwKnoop[] = [];
  if (bak) uit.push({ soort: "bak", pad, schuif: !!bak.schuif, kinderen: [...wandenVan(bak.ruimte, pad), ...vakkenVan(bak.ruimte, `${pad}/`, planken)] });
  // FP1, LR1 (0.9.5): onder de lade haar frontplaat (met de dikte) en de vakken van haar ruimte (zoals een bak)
  const frontplaat: OpbouwKnoop[] = lade?.frontplaat ? [{ soort: "frontplaat", pad, dikte: lade.frontplaat.dikte ?? FRONTPLAAT_DIKTE, kinderen: [] }] : [];
  if (lade) uit.push({ soort: "lade", pad, kant: lade.kant, greep: lade.greep ?? "lusje", kinderen: [...magneetKnoop(lade.vanger, pad), ...frontplaat, ...(lade.ruimte ? vakkenVan(lade.ruimte, `${pad}/`, planken) : [])] });
  // MU44 (bouwplan 0.8.7): de inzet met haar uitsnedes
  const inzet = inzetIn(n);
  if (inzet) uit.push({ soort: "inzet", pad, kinderen: inzet.uitsnedes.map((u) => ({ soort: "uitsnede", pad, vorm: u.vorm, uitsnede: u.soort, ...(u.voorwerp ? { voorwerp: u.voorwerp.naam } : {}), kinderen: [] })) });
  // H27.27, BE1 (0.9.4): het plateau met het voorwerp van zijn gat
  const pl = plateauIn(n);
  if (pl) uit.push({ soort: "plateau", pad, plateau: { type: pl.type, lagen: pl.lagen }, ...(pl.uitsnede?.voorwerp ? { voorwerp: pl.uitsnede.voorwerp.naam } : {}), kinderen: [] });
  // GP1: een deurtje heeft een greep (standaard het lipje)
  if (n.deur) uit.push({ soort: "deur", pad, kant: n.deur.kant, scharnier: n.deur.scharnier, greep: n.deur.greep ?? "lipje", kinderen: magneetKnoop(n.deur.magneet, pad) });
  // GP1: een dekseltje of klep heeft een greep (standaard het lipje, K8); een vast dek niet
  // MU44 (bouwplan 0.8.7, stap J): onder het dek de magneet (MG23) en het venster (VN1, met de folie VN4)
  // LK1, B10 (0.9.5): een lade van een groep boven elkaar: de ladeplank of de bovenplaat in plaats van het dek
  const plank = planken.get(pad);
  if (plank) uit.push({ soort: "ladeplank", pad, plank, kinderen: [] });
  else if (n.dek) {
    const venster: OpbouwKnoop[] = n.dek.venster ? [{ soort: "venster", pad, ...(n.dek.venster.folie ? { folie: true } : {}), kinderen: [] }] : [];
    // H27.27, SPI1 (0.9.4): de acrylspiegel onder de klep of het dekseltje
    if (n.dek.acrylspiegel) venster.push({ soort: "acrylspiegel", pad, kinderen: [] });
    uit.push({ soort: "dek", pad, dek: n.dek.soort, tussen: !bovenste, ...(n.dek.soort !== "vast" ? { greep: n.dek.greep ?? "lipje" } : {}), kinderen: [...magneetKnoop(n.dek.magneet, pad), ...venster] });
  }
  // H27.27, VV5 (0.9.4): de vrije gaten van de cel, met hun wand of schot
  for (const g of n.gaten ?? []) uit.push({ soort: "gat", pad, kant: g.kant, ...(g.schot ? { schot: true } : {}), vorm: g.vorm.vorm, kinderen: [] });
  return uit;
}

/** MU44 (bouwplan 0.8.7): de magneet op een module (de ladevanger, de klep, het dekseltje, het deurtje), of niets. */
function magneetKnoop(m: ModuleMagneet | undefined, pad: string): OpbouwKnoop[] {
  return m ? [{ soort: "magneet", pad, magneet: { ...m.magneet, paar: m.paar }, kinderen: [] }] : [];
}

function vakkenVan(ruimte: Ruimte, voor: string, planken: ReadonlyMap<string, "tussen" | "boven">): OpbouwKnoop[] {
  // alleen de volgorde en de sleutels van de vakken tellen: de maat doet er hier niet toe
  const vakken = vakRechthoeken(vakMaten(ruimte.vakindeling, { lengte: 1000, breedte: 1000 }, 0));
  return vakken.map((v, i): OpbouwKnoop => ({
    soort: "vak",
    nummer: i + 1,
    kinderen: niveausVan(ruimte, v.rij, v.vak).map((n, j, alle): OpbouwKnoop => {
      const pad = `${voor}${v.rij}.${v.vak}.${j}`;
      return { soort: "niveau", nummer: j + 1, pad, kinderen: inhoudVan(n, pad, j === alle.length - 1, planken) };
    }),
  }));
}

/** MU8: de boom van een modulair ontwerp: doos → vak → niveau → bak → vak → … */
export function opbouwBoom(o: Ontwerp): OpbouwKnoop {
  const ruimte = (o.modulair ?? STANDAARD_MODULAIR).ruimte;
  return { soort: "doos", kinderen: [...wandenVan(ruimte, undefined), ...vakkenVan(ruimte, "", ladePlanken(o))] };
}

/**
 * LK1, V452, B9, B10 (bouwplan 0.9, 0.9.5): per lade van een groep boven elkaar de plank erboven: "tussen" (ladeplank LG)
 * of "boven" (de bovenplaat). Alleen een vak van de doos met ten minste twee lades kan een groep hebben; anders wordt er
 * niets gerekend (snelheid: geen doosMaten, G22).
 */
export function ladePlanken(o: Ontwerp): Map<string, "tussen" | "boven"> {
  const uit = new Map<string, "tussen" | "boven">();
  const ruimte = (o.modulair ?? STANDAARD_MODULAIR).ruimte;
  if (!Object.values(ruimte.inhoud).some((ns) => ns.filter((n) => ladeIn(n)).length > 1)) return uit;
  for (const v of doosMaten(o).vakken) for (const n of v.niveaus) if (n.ladeGroep?.plank) uit.set(n.pad, n.ladeGroep.plank);
  return uit;
}

/**
 * H27.25, LW1 (O-093-7, stap G): de losse wanden van een ruimte, vóór haar vakken; het nummer is dat van de chip
 * "Schot n" (het schot vanaf 1). Een klik kiest de doos of de losse bak, waar de chip staat.
 */
function wandenVan(ruimte: Ruimte, pad: string | undefined): OpbouwKnoop[] {
  return [...(ruimte.losseWanden ?? [])].sort((a, b) => a - b).map((i) => ({ soort: "wand", nummer: i + 1, ...(pad !== undefined ? { pad } : {}), kinderen: [] }));
}
