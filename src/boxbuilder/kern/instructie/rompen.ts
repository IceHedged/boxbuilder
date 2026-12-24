// H27.31, RP5 (V585, V586; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap E): het beeldmodel van een doos met meer
// rompen. Een romp met eigen inhoud bouwt de lezer als een losse doos (`losseRompen`, kern/modulair/romp-los.ts): haar
// stappen en beelden komen uit het beeldmodel van die losse doos, met de bestaande recepten. Dit bestand zet ze op hun
// plaats in de reeks van het geheel en hernoemt wat de lezer ziet: de nummers van de stappen en de beelden, de codes
// van de kartondelen (B1 → BT1a: de code van het geheel, RP5) en de codes van de vellen (P4 → P14: de nummering van
// het geheel). Geen DOM.
import { berekenPapier } from "../bekleding/papier";
import { handleidingBlokken, metLosseRompen, type HStap, type StapBron } from "../handleiding";
import type { LosseRomp } from "../modulair/romp-los";
import type { Ontwerp } from "../ontwerp";
import type { TemplateResultaat } from "../templates";
import { letterVan, type Beeld, type Beeldmodel, type Materiaal, type Nodig, type StapBeelden, type Tekst } from "./handeling";
import { naamOpTekening } from "./recept";
import type { Staat } from "./werkstuk";

/** RP5 (V585): de delen van een samengesteld beeldmodel: het geheel en elke losse doos, elk met haar eigen stappen en staat. */
export interface ModelDeel {
  o: Ontwerp;
  r: TemplateResultaat;
  model: Beeldmodel;
  staat: Staat[];
  stappen: HStap[];
  fouten: string[];
}

export interface Samengesteld {
  geheel: ModelDeel;
  rompen: { deel: LosseRomp; uit: ModelDeel }[];
  /** Per stap van het samengestelde model (index = nummer − 1) waar zij vandaan komt. */
  bron: StapBron[];
}

/**
 * RP5: de naam van een kartondeel van de losse doos in het geheel. De code van het geheel draagt de letter van de romp
 * (B → BT1); een exemplaar krijgt de letter van het snijoverzicht (B1 → BT1a, B2 → BT1b; ST1a → ST1T1a).
 */
export function naamInGeheel(los: string, codeLos: string, codeGeheel: string): string {
  if (los === codeLos || !los.startsWith(codeLos)) return codeGeheel;
  const rest = los.slice(codeLos.length);
  return codeGeheel + (/^\d+$/.test(rest) && /\d$/.test(codeGeheel) ? letterVan(Number(rest) - 1) : rest);
}

/** RP5: de tabel van namen: van de losse doos (codes, namen op de tekening, P-codes van de vellen) naar het geheel. */
export function naamTabel(o: Ontwerp, r: TemplateResultaat, d: LosseRomp): Map<string, string> {
  const tabel = new Map<string, string>();
  const alle = handleidingBlokken(r);
  const perId = new Map(alle.map((b) => [b.id, b]));
  const los = handleidingBlokken(d.r);
  for (const b of los) {
    const g = perId.get(d.voor + b.id);
    if (!g || !b.code || !g.code || b.materiaal !== "karton") continue;
    if (!tabel.has(b.code)) tabel.set(b.code, g.code);
    const naam = naamOpTekening(los, b.id);
    const nieuw = naamInGeheel(naam, b.code, g.code);
    if (!tabel.has(naam)) tabel.set(naam, nieuw);
    // (een plaat uit twee stukken heet in de zin zonder haar stukletter: DE1a → DE1)
    const kaal = naam.replace(/^([A-Z]+\d+)[a-z]$/, "$1");
    if (!tabel.has(kaal)) tabel.set(kaal, naamInGeheel(kaal, b.code, g.code));
  }
  // de vellen: hetzelfde vlak (met het voorvoegsel van de romp), hetzelfde vel in de volgorde van de uitslag
  const geheel = new Map(berekenPapier(o, r).flatMap((x) => x.keuzes).map((k) => [k.laag as string, k]));
  for (const k of berekenPapier(d.ontwerp, d.r).flatMap((x) => x.keuzes)) {
    const gk = geheel.get(d.voor + k.laag);
    k.optie.delen.forEach((vel, i) => {
      const g = gk?.optie.delen[i]?.label;
      if (vel.label && g) tabel.set(vel.label, g);
    });
  }
  return tabel;
}

const WOORD = /[A-Z][A-Za-z]*\d*[a-z]?(?![A-Za-z0-9])/g;

/** Elke naam uit de tabel in een tekst ("B1 en B2" → "BT1a en BT1b"); andere woorden blijven. */
function vertaal(tabel: Map<string, string>, s: string): string {
  return s.replace(WOORD, (m, i: number) => (i > 0 && /[A-Za-z0-9]/.test(s[i - 1]!) ? m : tabel.get(m) ?? m));
}

function tekst(tabel: Map<string, string>, t: Tekst): Tekst {
  return {
    ...t,
    ...(t.waarden ? { waarden: Object.fromEntries(Object.entries(t.waarden).map(([k, v]) => [k, typeof v === "string" ? vertaal(tabel, v) : v])) } : {}),
    ...(t.vel ? { vel: tabel.get(t.vel) ?? t.vel } : {}),
  };
}

/** RP5 (V585): één stap van de losse doos in het geheel: het nieuwe nummer, de romp in de kop, de namen van het geheel. */
function hernoem(s: StapBeelden, nummer: number, d: LosseRomp, tabel: Map<string, string>, nummers: Map<number, number>, h: HStap): StapBeelden {
  const naam = (x: string) => tabel.get(x) ?? x;
  const mat = <M extends Materiaal>(m: M): M => (m.soort === "karton" ? m : { ...m, vlak: d.voor + m.vlak, stap: nummers.get(m.stap) ?? m.stap });
  const nodig: Nodig = {
    ...s.nodig,
    karton: s.nodig.karton.map((k) => ({ ...k, code: naam(k.code), aantal: k.aantal * d.aantal })),
    papier: s.nodig.papier.map((p) => ({ ...p, codes: p.codes.map((c) => vertaal(tabel, c)) })),
    ...(s.nodig.notities ? { notities: s.nodig.notities.map((t) => tekst(tabel, t)) } : {}),
  };
  const beelden = s.beelden.map((b): Beeld => ({
    ...b,
    id: `${nummer}${b.letter}`,
    delen: b.delen.map((x) => ({
      ...x,
      blok: x.blok.code && tabel.has(x.blok.code) && x.blok.materiaal === "karton" ? { ...x.blok, code: naam(x.blok.code) } : x.blok,
      ...(x.code ? { code: naam(x.code) } : {}),
      ...(x.vol && x.vol.code && tabel.has(x.vol.code) && x.vol.materiaal === "karton" ? { vol: { ...x.vol, code: naam(x.vol.code) } } : {}),
      ...(x.bekleed ? { bekleed: x.bekleed.map((y) => ({ ...y, materiaal: mat(y.materiaal) })) } : {}),
    })),
    papier: b.papier.map((p) => ({ ...p, materiaal: mat(p.materiaal), ...(p.code ? { code: naam(p.code) } : {}) })),
    ...(b.codeNaast ? { codeNaast: b.codeNaast.map(naam) } : {}),
    ...(b.actieNaam?.code ? { actieNaam: { ...b.actieNaam, code: naam(b.actieNaam.code) } } : {}),
    ...(b.noemt ? { noemt: b.noemt.map((x) => vertaal(tabel, x)) } : {}),
    maten: b.maten.map((m) => (m.tegen ? { ...m, tegen: vertaal(tabel, m.tegen) } : m)),
    zin: tekst(tabel, b.zin),
  }));
  const herhaling = (s.herhaling ?? 1) * d.aantal;
  return { ...s, nummer, id: h.id, kop: { ...tekst(tabel, s.kop), ...(h.kop.voor ? { voor: h.kop.voor as Tekst } : {}) }, ...(herhaling > 1 ? { herhaling } : {}), romp: { id: d.id, voor: d.voor }, nodig, beelden };
}

/** Een stap van het geheel met haar nieuwe nummer (de beelden en de kleur van het papier dragen het nummer van de stap). */
function hernummer(s: StapBeelden, nummer: number, nummers: Map<number, number>): StapBeelden {
  if (s.nummer === nummer && [...nummers].every(([a, b]) => a === b)) return s;
  const mat = <M extends Materiaal>(m: M): M => (m.soort === "karton" ? m : { ...m, stap: nummers.get(m.stap) ?? m.stap });
  return {
    ...s,
    nummer,
    beelden: s.beelden.map((b) => ({
      ...b,
      id: `${nummer}${b.letter}`,
      delen: b.delen.map((x) => (x.bekleed ? { ...x, bekleed: x.bekleed.map((y) => ({ ...y, materiaal: mat(y.materiaal) })) } : x)),
      papier: b.papier.map((p) => ({ ...p, materiaal: mat(p.materiaal) })),
    })),
  };
}

/**
 * RP5 (V585, V586): het beeldmodel van het geheel en dat van elke losse doos samen tot één handleiding. `geheel` is het
 * model van het geheel zonder de stappen die de losse dozen bouwen (zie `metLosseRompen`).
 */
export function stelSamen(o: Ontwerp, r: TemplateResultaat, geheel: ModelDeel, rompen: { deel: LosseRomp; uit: ModelDeel }[]): { model: Beeldmodel; stappen: HStap[]; staat: Staat[]; fouten: string[]; samengesteld: Samengesteld } {
  const { stappen, bron } = metLosseRompen(geheel.stappen, rompen.map((x) => x.deel));
  // per bron het nieuwe nummer van elke stap
  const nummers = [new Map<number, number>(), ...rompen.map(() => new Map<number, number>())];
  bron.forEach((b, i) => nummers[b.romp === undefined ? 0 : b.romp + 1]!.set(b.nummer, i + 1));
  // (het papier dat de losse doos al draagt, houdt in het geheel het nummer van de stap die het plakte)
  const tabellen = rompen.map((x) => naamTabel(o, r, x.deel));
  const uit: StapBeelden[] = [];
  bron.forEach((b, i) => {
    if (b.romp === undefined) {
      const s = geheel.model.stappen.find((x) => x.nummer === b.nummer);
      if (s) uit.push(hernummer(s, i + 1, nummers[0]!));
    } else {
      const s = rompen[b.romp]!.uit.model.stappen.find((x) => x.nummer === b.nummer);
      if (s) uit.push(hernoem(s, i + 1, rompen[b.romp]!.deel, tabellen[b.romp]!, nummers[b.romp + 1]!, stappen[i]!));
    }
  });
  const her = (tekst: string, n: Map<number, number>, naam?: string) => (naam ? `${naam}: ` : "") + tekst.replace(/\b(stap|beeld) (\d+)/g, (m, w: string, k: string) => (n.has(Number(k)) ? `${w} ${n.get(Number(k))}` : m));
  const fouten = [...geheel.fouten.map((f) => her(f, nummers[0]!)), ...rompen.flatMap((x, i) => x.uit.fouten.map((f) => her(f, nummers[i + 1]!, x.deel.romp)))];
  // de staat na elke stap: die van het geheel (een stap van een losse doos: de staat van het geheel vóór haar romp)
  let laatste = geheel.staat[0]!;
  const staat: Staat[] = [laatste];
  bron.forEach((b, i) => {
    if (b.romp === undefined) laatste = geheel.staat[b.nummer] ?? laatste;
    staat.push({ ...laatste, na: i + 1 });
  });
  return { model: { ...geheel.model, stappen: uit }, stappen, staat, fouten, samengesteld: { geheel, rompen, bron } };
}

/** RP5: de fouten van een controle op één deel, met de nummers van de samengestelde handleiding. */
export function metNummers(tekst: string, s: Samengesteld, romp?: number): string {
  const n = new Map<number, number>();
  s.bron.forEach((b, i) => {
    if (b.romp === romp) n.set(b.nummer, i + 1);
  });
  return tekst.replace(/\b(stap|beeld) (\d+)/g, (m, w: string, k: string) => (n.has(Number(k)) ? `${w} ${n.get(Number(k))}` : `${w} ${k} (${romp === undefined ? "geheel" : s.rompen[romp]!.deel.romp}, niet in de handleiding)`));
}
