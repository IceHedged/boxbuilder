// Bouwplan 0.8.5, stap A (A1–A5; G1; plan AR8): de referentie van een kaart als JSON in tests/referenties/<kaart>.json.
// Inhoud: de stuklijst (karton, papier, linnen, band, hulpmiddelen, met maten), de buitenmaat, de meldingen, de
// stappenlijst (id, soort, fase, kop en uitleg als tekst in het Nederlands), per stap de beelden (soort, zin, camera,
// id's van de delen met hun rol) en een samenvatting van het hele beeldmodel (hash over de genormaliseerde JSON).
// Getallen op 0,01; sleutels gesorteerd. Geen vergelijking van pixels (les S22).
//
// Schrijven (alleen bij een wijziging die het bouwplan noemt, A5; noem het bestand in de changelog, W4):
//   REFERENTIES=schrijf ZWAAR=1 npx vitest run tests/referenties.zwaar.test.ts
// Vergelijken: npm test (stuklijst en stappenlijst) en ZWAAR=1 npx vitest run tests/referenties (alles).
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { handleidingStappen, type HStap } from "../src/boxbuilder/kern/handleiding";
import type { Beeld, Tekst } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { pasOnderdelenToe } from "../src/boxbuilder/kern/vrij/vertaal";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { kaarten08, kaarten085, kaarten097 } from "../tests/helpers/kaarten-08";

export const REFERENTIE_MAP = "tests/referenties";

type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

export interface ReferentieBeeld {
  id: string;
  soort: string;
  zin: string;
  camera: Json;
  /** Per rol de blok-ids ("actie", "gastheer", "rest"); een geest staat ook onder "geest". */
  delen: Record<string, string[]>;
}

export interface ReferentieStap {
  nummer: number;
  id: string;
  soort: string;
  fase?: number;
  kop: string;
  uitleg: string;
  herhaling?: number;
  drogen?: string;
  beelden?: ReferentieBeeld[];
}

export interface Referentie {
  kaart: string;
  template: string;
  buitenmaat: Json;
  afgeleid: Json;
  stuklijst: { karton: Json; vrij: Json; papier: Json; linnen: Json; scharnieren: Json; band: Json; hulpmiddelen: Json; sluiting: Json };
  meldingen: Json;
  stappen: ReferentieStap[];
  /** A3: samenvatting van het hele beeldmodel. */
  beeldmodel?: { hash: string; stappen: number; beelden: number; fouten: string[] };
}

/**
 * A2: de 19 kaarten van KAARTEN met hun standaardmaten en de fixtures van tests/fixtures/0.8/. Bouwplan 0.8.5 (3.5,
 * MM12; stap L, na het akkoord bij STOP 2): daarna de vijf referenties van 0.8.5 (`kaarten085`). Bouwplan 0.9.7 (stap
 * C3): daarna de vijf omgezette kaarten (`kaarten097`).
 */
export function referentieKaarten(): { naam: string; o: Ontwerp }[] {
  return [...kaarten08(), ...kaarten085(), ...kaarten097()];
}

/** A1: getallen op 0,01 (geen −0), sleutels gesorteerd, geen undefined; lijsten houden hun volgorde. */
export function normaliseer(x: unknown): Json {
  if (x === null || x === undefined) return null;
  if (typeof x === "number") return Number.isFinite(x) ? Math.round(x * 100) / 100 + 0 : String(x);
  if (typeof x === "string" || typeof x === "boolean") return x;
  if (Array.isArray(x)) return x.map(normaliseer);
  if (x instanceof Set) return [...x].map(normaliseer);
  if (x instanceof Map) return normaliseer(Object.fromEntries(x));
  if (typeof x === "object") {
    const uit: { [k: string]: Json } = {};
    for (const k of Object.keys(x as object).sort()) {
      const v = (x as Record<string, unknown>)[k];
      if (v !== undefined && typeof v !== "function") uit[k] = normaliseer(v);
    }
    return uit;
  }
  return String(x);
}

/** Het resultaat zoals de export het gebruikt: de template, met de blokken zoals in 3D (H8.7, VB1). */
function resultaten(o: Ontwerp): { parametrisch: TemplateResultaat; r: TemplateResultaat } {
  const parametrisch = berekenTemplate(o);
  return { parametrisch, r: o.onderdelen ? { ...parametrisch, blokken: pasOnderdelenToe(parametrisch.blokken, o.onderdelen) } : parametrisch };
}

const tk = teksten("nl");
const tekst = (t: Tekst | HStap["kop"] | undefined): string => (t ? zinTekst(tk, t as Tekst) : "");

function stapVan(s: HStap): ReferentieStap {
  return {
    nummer: s.nummer,
    id: s.id,
    soort: s.soort,
    ...(s.fase !== undefined ? { fase: s.fase } : {}),
    kop: tekst(s.kop),
    uitleg: tekst(s.uitleg),
    ...(s.herhaling ? { herhaling: s.herhaling } : {}),
    ...(s.drogen ? { drogen: tekst(s.drogen) } : {}),
  };
}

function beeldVan(b: Beeld): ReferentieBeeld {
  const delen: Record<string, string[]> = {};
  for (const d of b.delen) {
    (delen[d.rol] ??= []).push(d.blok.id);
    if (d.geest) (delen.geest ??= []).push(d.blok.id);
  }
  return {
    id: b.id,
    soort: b.soort,
    zin: tekst(b.zin),
    camera: normaliseer({ kijk: b.camera, ...(b.omgedraaid ? { omgedraaid: true } : {}), ...(b.vanAchter ? { vanAchter: true } : {}), ...(b.vanBinnen ? { vanBinnen: true } : {}) }),
    delen,
  };
}

/** A1 zonder beeldmodel: stuklijst, buitenmaat, meldingen en stappenlijst (snel: geen maakBeeldmodel). */
export function referentieLicht(o: Ontwerp, klaar = resultaten(o)): Referentie {
  const { parametrisch, r } = klaar;
  const stuklijst = effectieveStuklijst(o, parametrisch);
  const papier = berekenPapier(o, parametrisch);
  const zonderBlokken = <T extends { blokken?: unknown }>({ blokken: _b, ...rest }: T) => rest;
  const uit: Referentie = {
    kaart: o.naam,
    template: o.template,
    buitenmaat: normaliseer(r.buitenmaat),
    afgeleid: normaliseer(r.afgeleid),
    stuklijst: {
      karton: normaliseer(stuklijst.karton.map(zonderBlokken)),
      vrij: normaliseer(stuklijst.vrij.map(zonderBlokken)),
      papier: normaliseer(
        papier.map((x) => ({
          id: x.papier.id,
          naam: x.papier.naam,
          soort: x.papier.soort,
          status: x.status,
          vellen: x.vellen.length,
          ...(x.rol ? { rol: x.rol } : {}),
          ...(x.minimaleVelmaat ? { minimaleVelmaat: x.minimaleVelmaat } : {}),
          vlakken: x.vlakken,
          delen: x.keuzes.flatMap((k) => k.optie.delen.map((d) => ({ laag: k.laag, methode: k.optie.methode, naam: d.naam, ...(d.label ? { label: d.label } : {}), b: d.b, h: d.h }))),
        })),
      ),
      linnen: normaliseer(r.linnen ?? []),
      scharnieren: normaliseer((r.linnenScharnieren ?? []).map((s) => ({ id: s.id, zijde: s.zijde, vlak: s.vlak, platen: s.platen, breedte: s.breedte, lengte: s.lengte }))),
      band: normaliseer(r.band ?? []),
      hulpmiddelen: normaliseer(r.hulpmiddelen ?? []),
      sluiting: normaliseer(r.sluiting ?? null),
    },
    meldingen: normaliseer({ template: r.meldingen, stuklijst: stuklijst.meldingen, papier: papier.flatMap((x) => x.meldingen.map((m) => ({ papier: x.papier.id, ...m }))) }),
    stappen: handleidingStappen(o, r).map(stapVan),
  };
  return JSON.parse(JSON.stringify(uit)) as Referentie;
}

/** A3: hash (sha256, eerste 16 tekens) over de genormaliseerde JSON van het hele beeldmodel. */
export function beeldmodelHash(model: unknown): string {
  return createHash("sha256").update(JSON.stringify(normaliseer(model))).digest("hex").slice(0, 16);
}

/** A1, A3: de hele referentie, met de beelden per stap en de samenvatting van het beeldmodel. */
export function referentieVan(o: Ontwerp): Referentie {
  const klaar = resultaten(o);
  const licht = referentieLicht(o, klaar);
  const { model, fouten } = maakBeeldmodel(o, klaar.r);
  const perStap = new Map(model.stappen.map((s) => [s.nummer, s.beelden.map(beeldVan)]));
  const uit: Referentie = {
    ...licht,
    stappen: licht.stappen.map((s) => ({ ...s, beelden: perStap.get(s.nummer) ?? [] })),
    beeldmodel: { hash: beeldmodelHash(model), stappen: model.stappen.length, beelden: model.stappen.reduce((n, s) => n + s.beelden.length, 0), fouten },
  };
  return JSON.parse(JSON.stringify(uit)) as Referentie;
}

/** A4: de referentie zonder wat het beeldmodel nodig heeft (de snelle test vergelijkt de rest). */
export function zonderBeelden(ref: Referentie): Referentie {
  const { beeldmodel: _b, ...rest } = ref;
  return { ...rest, stappen: ref.stappen.map(({ beelden: _x, ...s }) => s) };
}

/** JSON met inspringing; een lijst van alleen getallen of teksten staat op één regel (een leesbare diff). */
function alsTekst(x: Json, diep = 0): string {
  const in1 = " ".repeat(diep + 1);
  const in0 = " ".repeat(diep);
  if (Array.isArray(x)) {
    if (x.length === 0) return "[]";
    if (x.every((v) => v === null || typeof v !== "object")) return `[${x.map((v) => JSON.stringify(v)).join(", ")}]`;
    return `[\n${x.map((v) => in1 + alsTekst(v, diep + 1)).join(",\n")}\n${in0}]`;
  }
  if (x !== null && typeof x === "object") {
    const k = Object.keys(x);
    if (k.length === 0) return "{}";
    return `{\n${k.map((n) => `${in1}${JSON.stringify(n)}: ${alsTekst(x[n]!, diep + 1)}`).join(",\n")}\n${in0}}`;
  }
  return JSON.stringify(x);
}

const padVan = (naam: string) => `${REFERENTIE_MAP}/${naam}.json`;

export function leesReferentie(naam: string): Referentie {
  return JSON.parse(readFileSync(padVan(naam), "utf8")) as Referentie;
}

export function schrijfReferentie(naam: string, ref: Referentie): string {
  mkdirSync(REFERENTIE_MAP, { recursive: true });
  // de vaste volgorde van de velden van Referentie blijft; daarbinnen zijn de sleutels gesorteerd (normaliseer)
  writeFileSync(padVan(naam), alsTekst(ref as unknown as Json) + "\n");
  return padVan(naam);
}
