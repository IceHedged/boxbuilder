// H27, 27.35 BD1, BD4, OB6, FA9, FA10, BO4, BO5 (0.9.12, fase D): de bediening van de opbouw: de zuivere bewerkingen op
// het ontwerp achter het venster Opbouw. Een romp op de rand toevoegen (zone en koppeling), een romp weghalen, een titel
// geven, een voorbeeld kiezen, de werkwijze voor de gaten en het been van de splitpen. Elke bewerking geeft een nieuwe
// opbouw of een nieuw ontwerp; het gereedschap van de vorm (`pasOpbouw`) weigert wat niet kan. Geen DOM. Alle maten in mm.
import { ZWENK_SPLITPEN } from "../../kern/modulair/boom";
import type { Weigering } from "../../kern/modulair/gereedschap";
import { HANDVAT, type Handvat } from "../../kern/modulair/module/handvat";
import { metRompRuimte, rompRuimte } from "../../kern/modulair/rompen";
import { nieuwOntwerp, type Ontwerp } from "../../kern/ontwerp";
import { boomFouten, BOREN, heeftOpbouw, kinderenVan, metOpbouw, opbouwVan, ROMP_LINKS, ROMP_RECHTS, STANDAARD_OPBOUW, takVan, vrijeNaam, werkwijze, zonderRomp, type Knoop, type Opbouw, type Zone } from "./opbouw";
import { ARMSTEL, DOOS, rompMaten } from "./zones";

/** ZO1: de zones op de rand, in de volgorde van het scherm. */
export const ZONES: readonly Zone[] = ["links", "midden", "rechts", "heleRand"];
/** KL1–KL3: de koppelingen die fase D bouwt. Scharnier (KL4), de trap en meer lagen volgen in een latere fase. */
export type KoppelSoort = "vast" | "los" | "zwenk";
export const KOPPELINGEN: readonly KoppelSoort[] = ["vast", "los", "zwenk"];
/** GG3: een titel is ten hoogste zo lang (het schema van het bestand). */
export const TITEL_MAX = 60;

/**
 * Het gereedschap van de opbouw (naast de hoogte van de bakken en de splitpen). `opbouw`: de hele boom (GG4); null = de
 * standaard. `gaten`: BO4; null = aftekenen en prikken. `been`: BO5; null = de standaard. `voorbeeld`: FA10: het ontwerp
 * van een voorbeeld (uit de lijst van voorbeeld-opbouw.ts; het scherm geeft het mee, zo blijft dit bestand zonder kring).
 */
export interface OpbouwWijziging {
  opbouw?: Opbouw | null;
  gaten?: "boren" | null;
  been?: number | null;
  voorbeeld?: Ontwerp;
  /** MO3: de keuze handvat op een doorlopend schot van een romp op de rand; `keuze` null: het schot zonder handvat. */
  handvat?: { romp: string; keuze: Handvat | null };
}

const VELDEN = ["opbouw", "gaten", "been", "voorbeeld", "handvat"] as const;
/** Is dit een wijziging van de opbouw (en niet alleen van hb of de splitpen)? */
export const isOpbouwWijziging = (w: object): boolean => VELDEN.some((v) => v in w);

type Weiger = (code: string, waarden?: Weigering["waarden"]) => Weigering;

/** KL3, AK1 (voorlopig, fase D): een armstel ketting hangt op de doos aan een kopwand: de zone links of rechts. */
export const koppelingKan = (zone: Zone, koppeling: KoppelSoort): boolean => koppeling !== "zwenk" || zone === "links" || zone === "rechts";

/** OB5 (voorlopig): een vastgezette maat is ten minste zo groot (het bestand leest alleen een maat groter dan 0). */
export const MAAT_MIN = 1;
/** AK7, ZN3: het kader van de velden van een armstel: de lagen 2–4, de breedte 10–25, de splitpen 2–8. */
export const ARMSTEL_KADER = { lagen: { min: ARMSTEL.lagenMin, max: ARMSTEL.lagenMax }, breedte: { min: ARMSTEL.breedteMin, max: ARMSTEL.breedteMax }, splitpen: { min: ZWENK_SPLITPEN.min, max: ZWENK_SPLITPEN.max } } as const;

type Fout = { code: string; romp: string; waarden: Record<string, number | string> };

/**
 * BD4, OB5, AK7: wat de bediening van een vastgezette maat en van een armstel weigert. Een maat onder 1: `opbouwMaatKlein`.
 * De breedte Wi: een romp aan een armstel is zo breed als haar ouder (de armen hangen aan de voorwand en de achterwand:
 * `opbouwMaatWi`); een andere romp is ten hoogste zo breed (`opbouwMaat`). Een veld van een armstel buiten zijn kader:
 * `opbouwArmstelMaat`.
 */
function maatFouten(o: Ontwerp): Fout[] {
  const ob = opbouwVan(o);
  const uit: Fout[] = [];
  const { rompen } = rompMaten(o);
  for (const r of rompen) {
    const k = r.knoop;
    if (!k || r.ouder === undefined || r.naam === DOOS) continue;
    for (const maat of ["Li", "Wi", "Hi"] as const) {
      const w = k.maten?.[maat];
      if (w !== undefined && !(Number.isFinite(w) && w >= MAAT_MIN)) uit.push({ code: "opbouwMaatKlein", romp: r.naam, waarden: { maat, waarde: String(w), min: MAAT_MIN } });
    }
    const Wi = k.maten?.Wi;
    const max = rompen.find((x) => x.naam === r.ouder)!.Wi - 2 * (r.inspringing?.lang ?? 0);
    if (Wi !== undefined && k.koppeling.soort === "zwenk" && Math.abs(Wi - max) > 1e-9) uit.push({ code: "opbouwMaatWi", romp: r.naam, waarden: { maat: "Wi", waarde: Wi, max } });
    else if (Wi !== undefined && Wi > max + 1e-9) uit.push({ code: "opbouwMaat", romp: r.naam, waarden: { maat: "Wi", waarde: Wi, max } });
    if (k.koppeling.soort !== "zwenk") continue;
    const a = ob.armstellen?.[k.koppeling.armstel];
    for (const veld of ["lagen", "breedte", "splitpen"] as const) {
      const w = a?.[veld];
      const { min, max: grootst } = ARMSTEL_KADER[veld];
      if (w !== undefined && !(Number.isFinite(w) && w >= min - 1e-9 && w <= grootst + 1e-9 && (veld !== "lagen" || Number.isInteger(w)))) uit.push({ code: "opbouwArmstelMaat", romp: r.naam, waarden: { maat: veld, waarde: String(w), min, max: grootst } });
    }
  }
  return uit;
}

/** De fouten van een boom die de bediening weigert: de boom zelf (OB2, OB3, KL3), de zones en de maten (ZO1, ZO9, OB5), de koppeling op haar plaats en de velden van BD4. */
function bedieningFouten(o: Ontwerp): { sleutel: string; code: string; waarden: Record<string, number | string> }[] {
  const ob = opbouwVan(o);
  const plaats = Object.entries(ob.knopen)
    .filter(([naam, k]) => naam !== ob.onder && (k.ouder ?? DOOS) === DOOS && "op" in k.plaats && k.koppeling.soort === "zwenk" && !koppelingKan(k.plaats.op, "zwenk"))
    .map(([romp]): Fout => ({ code: "opbouwPlaats", romp, waarden: {} }));
  // ZO4: een vastgezette maat onder haar kleinste waarde (de middenbak onder 30) is te klein, niet te groot
  const zones = rompMaten(o).fouten.map((f): Fout => (f.code === "opbouwMaat" && typeof f.waarden.min === "number" && Number(f.waarden.waarde) < f.waarden.min ? { ...f, code: "opbouwMaatKlein" } : f));
  // een andere waarde van dezelfde maat is een nieuwe fout: de sleutel noemt de maat en de waarde
  const alle: Fout[] = [...boomFouten(ob, DOOS), ...zones, ...plaats, ...maatFouten(o)];
  return alle.map((f) => ({ sleutel: `${f.code}|${f.romp}|${f.waarden.maat ?? ""}|${f.waarden.waarde ?? ""}`, code: f.code, waarden: f.waarden }));
}

/** MO3: het aantal doorlopende schotten van een ruimte: tussen elke twee rijen één (de keuze handvat staat op zo'n schot). */
export const doorlopendeSchotten = (o: Pick<Ontwerp, "modulair">, romp: string): number => {
  const v = rompRuimte(o, romp).vakindeling;
  return v.methode === "doorlopend" ? Math.max(0, v.rijen.length - 1) : 0;
};

/**
 * MO3: het ontwerp met de keuze handvat op een doorlopend schot van een romp op de rand, of (null) zonder. Geweigerd:
 * een doos met de standaardopbouw (de kern bouwt het handvatschot alleen in een eigen opbouw: `handvatOpbouw`), een romp
 * die niet op de rand staat (`opbouwPlaats`), een schot dat er niet is (`handvatSchot`) en een uitsteek buiten 25 tot en
 * met 80 (`handvatUitsteek`). Een bak die te smal is of iets op haar rand heeft: de controles (`handvatSmal`, `handvatRand`).
 */
function metHandvatKeuze(o: Ontwerp, romp: string, keuze: Handvat | null, weiger: Weiger): Ontwerp | Weigering {
  const ruimte = rompRuimte(o, romp);
  const { handvat: _h, ...kaal } = ruimte;
  void _h;
  if (keuze === null) return ruimte.handvat ? metRompRuimte(o, romp, kaal) : o;
  if (!heeftOpbouw(o)) return weiger("handvatOpbouw");
  const ob = opbouwVan(o);
  const k = ob.knopen[romp];
  if (!k || romp === ob.onder || romp === DOOS || !("op" in k.plaats)) return weiger("opbouwPlaats");
  const n = doorlopendeSchotten(o, romp);
  if (!(Number.isInteger(keuze.schot) && keuze.schot >= 0 && keuze.schot < n)) return weiger("handvatSchot");
  const u = keuze.uitsteek;
  if (u !== undefined && !(Number.isFinite(u) && u >= HANDVAT.uitsteekMin && u <= HANDVAT.uitsteekMax)) return weiger("handvatUitsteek", { uitsteek: String(u), min: HANDVAT.uitsteekMin, max: HANDVAT.uitsteekMax });
  return metRompRuimte(o, romp, { ...kaal, handvat: { schot: keuze.schot, ...(u !== undefined ? { uitsteek: u } : {}) } });
}

/** Het veld `modulair.zwenk` met andere velden; undefined haalt een veld weg; een leeg veld verdwijnt (ontbreekt = de standaard). */
function metVelden(o: Ontwerp, velden: { gaten?: "boren" | undefined; been?: number | undefined }): Ontwerp {
  if (!o.modulair) return o;
  const { zwenk, ...rest } = o.modulair;
  const nu = Object.fromEntries(Object.entries({ ...(zwenk ?? {}), ...velden }).filter(([, v]) => v !== undefined));
  return { ...o, modulair: Object.keys(nu).length ? { ...rest, zwenk: nu } : rest };
}

/** OB6, GG2: het ontwerp zonder de inhoud van elke romp die uit de boom verdween of er nieuw in kwam: een nieuwe romp begint leeg. */
function zonderInhoud(o: Ontwerp, voor: Opbouw, na: Opbouw): Ontwerp {
  const rompen = o.modulair?.rompen;
  if (!rompen) return o;
  const weg = Object.keys(rompen).filter((n) => (n in voor.knopen) !== (n in na.knopen));
  if (!weg.length) return o;
  const over = Object.fromEntries(Object.entries(rompen).filter(([n]) => !weg.includes(n)));
  const { rompen: _r, ...rest } = o.modulair!;
  void _r;
  return { ...o, modulair: Object.keys(over).length ? { ...rest, rompen: over } : rest };
}

/**
 * BD1, OB6, BO4, BO5, FA10: het gereedschap van de opbouw. Een weigering verandert niets (FA9: zij staat bij de muis).
 * Alleen een NIEUWE fout van de boom weigert: wat al in het ontwerp zat, houdt een andere wijziging niet tegen.
 */
export function pasOpbouw(o: Ontwerp, w: OpbouwWijziging, weiger: Weiger): Ontwerp | Weigering {
  // FA10: een voorbeeld vervangt het ontwerp (één stap Ongedaan maken)
  if (w.voorbeeld !== undefined) {
    return w.voorbeeld.modulair?.basis === o.modulair?.basis ? w.voorbeeld : weiger("opbouwVoorbeeld");
  }
  let uit = o;
  // BO4: de werkwijze; de standaarden van BO2 volgen uit het veld (`werkwijze`), een vastgezette waarde blijft staan
  if (w.gaten !== undefined) uit = metVelden(uit, { gaten: w.gaten ?? undefined });
  // BO5: het been van de splitpen: 8 tot en met 25
  if (w.been !== undefined) {
    if (w.been !== null && !(Number.isFinite(w.been) && w.been >= BOREN.beenMin && w.been <= BOREN.beenMax)) return weiger("opbouwBeen", { been: String(w.been), min: BOREN.beenMin, max: BOREN.beenMax });
    uit = metVelden(uit, { been: w.been ?? undefined });
  }
  if (w.opbouw !== undefined) {
    const voor = opbouwVan(o);
    const na = w.opbouw ?? STANDAARD_OPBOUW;
    // GG4: de hele boom in het veld, of geen veld als zij de standaard is
    uit = zonderInhoud(metOpbouw(uit, na), voor, na);
    const oud = new Set(bedieningFouten(o).map((f) => f.sleutel));
    const nieuw = bedieningFouten(uit).find((f) => !oud.has(f.sleutel));
    if (nieuw) return weiger(nieuw.code, nieuw.waarden);
  }
  // MO3: de keuze handvat staat in de ruimte van de romp (`modulair.rompen[naam].ruimte.handvat`)
  if (w.handvat !== undefined) return metHandvatKeuze(uit, w.handvat.romp, w.handvat.keuze, weiger);
  return uit;
}

/** ZO1: de zones van een ouder: is de zone vrij? De hele rand sluit links, midden en rechts uit, en andersom. */
export function zoneKeuzes(o: Pick<Ontwerp, "modulair">, ouder: string = DOOS): { zone: Zone; vrij: boolean }[] {
  const ob = opbouwVan(o);
  const bezet = new Set(kinderenVan(ob, ouder, DOOS).flatMap((n) => ("op" in ob.knopen[n]!.plaats ? [ob.knopen[n]!.plaats.op] : [])));
  const iets = bezet.size > 0;
  return ZONES.map((zone) => ({ zone, vrij: zone === "heleRand" ? !iets : !bezet.has(zone) && !bezet.has("heleRand") }));
}

const andereKant = (zone: Zone): Zone | undefined => (zone === "links" ? "rechts" : zone === "rechts" ? "links" : undefined);

/**
 * GG1, FA3: de knopen met een romp op links vóór de romp op rechts van dezelfde ouder; de rest houdt haar volgorde. De
 * volgorde bepaalt de letters (de eerste soort Z, de tweede ZR = "Zwenkbak rechts"): zonder kreeg na verplaatsen de
 * linker bak de letter van de rechter.
 */
export function linksEerst(knopen: Record<string, Knoop>): Record<string, Knoop> {
  const rij = Object.entries(knopen);
  const op = (k: Knoop, zone: Zone) => "op" in k.plaats && k.plaats.op === zone;
  for (const [naam, k] of [...rij].filter(([, x]) => op(x, "links"))) {
    const i = rij.findIndex(([, x]) => op(x, "rechts") && (x.ouder ?? DOOS) === (k.ouder ?? DOOS));
    const j = rij.findIndex(([n]) => n === naam);
    if (i >= 0 && i < j) rij.splice(i, 0, ...rij.splice(j, 1));
  }
  return Object.fromEntries(rij);
}

/**
 * BD1: de opbouw met een nieuwe romp op een zone van de rand van de doos. GG2: de romp op links of rechts van de doos
 * heet `zwenkLinks` of `zwenkRechts` als die naam vrij is; elke andere romp `r1`, `r2`, … Een koppeling zwenk krijgt een
 * nieuw armstel ketting (AK7: met de standaarden). BD5: links en rechts met dezelfde koppeling zijn gekoppeld.
 */
export function voegRomp(o: Pick<Ontwerp, "modulair">, wat: { zone: Zone; koppeling: KoppelSoort }): { opbouw: Opbouw; naam: string } {
  const ob = opbouwVan(o);
  const bezet = [...Object.keys(ob.knopen), ...Object.keys(o.modulair?.rompen ?? {}), ...(ob.onder !== undefined ? [ob.onder] : [])];
  const vast = wat.zone === "links" ? ROMP_LINKS : wat.zone === "rechts" ? ROMP_RECHTS : undefined;
  const naam = vast !== undefined && !(vast in ob.knopen) ? vast : vrijeNaam(bezet, "r");
  const armstel = wat.koppeling === "zwenk" ? vrijeNaam(Object.keys(ob.armstellen ?? {}), "a") : undefined;
  const knopen: Record<string, Knoop> = { ...ob.knopen };
  const kant = andereKant(wat.zone);
  const paar = Object.keys(knopen).find((n) => {
    const k = knopen[n]!;
    return kant !== undefined && (k.ouder ?? DOOS) === DOOS && "op" in k.plaats && k.plaats.op === kant && k.koppeling.soort === wat.koppeling && k.gelijkAan === undefined;
  });
  const knoop: Knoop = { plaats: { op: wat.zone }, koppeling: armstel !== undefined ? { soort: "zwenk", armstel } : { soort: wat.koppeling as "vast" | "los" }, ...(paar !== undefined ? { gelijkAan: paar } : {}) };
  if (paar !== undefined) knopen[paar] = { ...knopen[paar]!, gelijkAan: naam };
  // de volgorde van het veld is de volgorde van de boom: links vóór rechts, zoals de standaard (GG1)
  const alle = linksEerst(naam === ROMP_LINKS ? { [naam]: knoop, ...knopen } : { ...knopen, [naam]: knoop });
  const armstellen = armstel !== undefined ? Object.fromEntries(Object.entries({ ...(ob.armstellen ?? {}), [armstel]: { soort: "ketting" as const } }).sort(([a], [b]) => Number(a.slice(1)) - Number(b.slice(1)))) : ob.armstellen;
  return { opbouw: { ...ob, knopen: alle, ...(armstellen ? { armstellen } : {}) }, naam };
}

/** OB6: wat vervalt als deze romp weggaat: zijzelf en alles wat aan haar hangt. */
export const vervalt = (o: Pick<Ontwerp, "modulair">, romp: string): string[] => takVan(opbouwVan(o), romp, DOOS);

/** OB6: vervalt er een armstel mee? Alleen als een romp die vervalt, aan armen hangt (koppeling zwenk). */
export const vervaltArmstel = (o: Pick<Ontwerp, "modulair">, romp: string): boolean => vervalt(o, romp).some((n) => opbouwVan(o).knopen[n]?.koppeling.soort === "zwenk");

/**
 * FA10: een voorbeeld als nieuw ontwerp in de taal van de app: het heet naar het voorbeeld (de titel, het voorblad en de
 * naam van het bestand) en de papiersoorten hebben hun naam in die taal (zoals elk nieuw ontwerp).
 */
export const voorbeeldIn = (o: Ontwerp, naam: string, taal: Ontwerp["taal"]): Ontwerp => ({ ...o, naam, taal, papiersoorten: nieuwOntwerp(taal).papiersoorten ?? [] });

/** OB6: de opbouw zonder een romp, haar kinderen en haar armstel; BD5: geen romp volgt nog een romp die er niet meer is. */
export function haalWeg(o: Pick<Ontwerp, "modulair">, romp: string): Opbouw {
  const na = zonderRomp(opbouwVan(o), romp, DOOS);
  const knopen = Object.fromEntries(
    Object.entries(na.knopen).map(([n, k]) => {
      if (k.gelijkAan === undefined || k.gelijkAan in na.knopen) return [n, k];
      const { gelijkAan: _g, ...rest } = k;
      void _g;
      return [n, rest];
    }),
  );
  return { ...na, knopen };
}

/** BD4, GG2: de opbouw met een titel voor een romp; een lege titel: de afgeleide naam. */
export function metTitel(o: Pick<Ontwerp, "modulair">, romp: string, titel: string): Opbouw {
  const ob = opbouwVan(o);
  const k = ob.knopen[romp];
  if (!k) return ob;
  const { titel: _t, ...rest } = k;
  void _t;
  const schoon = titel.trim().slice(0, TITEL_MAX);
  return { ...ob, knopen: { ...ob.knopen, [romp]: schoon ? { ...rest, titel: schoon } : rest } };
}

/** Eén romp van de boom voor het venster Opbouw. */
export interface RompRij {
  naam: string;
  titel: string;
  zone?: Zone;
  koppeling: Knoop["koppeling"]["soort"];
}

/** BD1, BD4, BO4, BO5: wat het venster Opbouw toont: de rompen op de rand van de doos, de vrije zones, de werkwijze en het been. */
export function opbouwStand(o: Pick<Ontwerp, "modulair">): { rompen: RompRij[]; zones: { zone: Zone; vrij: boolean }[]; boren: boolean; been: { waarde: number; vrij: boolean; min: number; max: number } } {
  const ob = opbouwVan(o);
  const rompen = kinderenVan(ob, DOOS, DOOS).map((naam) => {
    const k = ob.knopen[naam]!;
    return { naam, titel: k.titel ?? "", ...("op" in k.plaats ? { zone: k.plaats.op } : {}), koppeling: k.koppeling.soort };
  });
  const w = werkwijze(o);
  return { rompen, zones: zoneKeuzes(o), boren: w.boren, been: { waarde: w.been ?? BOREN.been, vrij: o.modulair?.zwenk?.been !== undefined, min: BOREN.beenMin, max: BOREN.beenMax } };
}
