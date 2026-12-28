// H8: van vrij boetseren terug naar parameters. Het log (H8.1) wordt via de eigenaarstabel (H8.2)
// vertaald naar parameters (H8.3). Zuivere functies, geen DOM.
import { bewerk, verschuifSchot, STANDAARD_VAKREGELS } from "../bouwstenen/vakindeling";
import { berekenMaten } from "../maten";
import { standaardInstellingen, type Onderdeel, type Ontwerp, type Parameter, type Vakindeling, type Wijziging } from "../ontwerp";
import { oudeSchotcode } from "../plaatnamen";
import type { Blok3D } from "../ruimte";
import { berekenTemplate, type TemplateResultaat } from "../templates";
import { EIGENAARS, type As, type Eigenaarsregel } from "./eigenaars";
import { blokkenMetLog, dunsteAs } from "./log";

// H8.1: verschuivingen kleiner dan 0,25 tellen als 0.
export const DREMPEL = 0.25;

export type Keuze = "doorvoeren" | "uitzondering";

export type Voorstel =
  /** Regel 2: alle bepalende delen evenveel veranderd → parameter aanpassen, geen vraag. */
  | { soort: "consistent"; eigenaar: string; delta: number; onderdelen: string[] }
  /** Regel 3: een deel van de bepalende delen, of alleen volgende delen → Doorvoeren of Uitzondering. */
  | { soort: "lokaal"; eigenaar?: string; delta: number; onderdelen: string[]; keuzes: Keuze[]; nieuw?: Onderdeel; rij?: number }
  /** Regel 4: verschillend veranderd → grootste als Doorvoeren, de andere als Uitzondering. */
  | { soort: "tegenstrijdig"; eigenaar: string; delta: number; onderdelen: string[]; uitzonderingen: { onderdeel: string; afwijking: number }[] }
  /** Regel 5: verplaatst, nieuw, gelijmd of verwijderd → vrij onderdeel. */
  | { soort: "vrij"; onderdeel: string; reden: "verplaatst" | "toegevoegd" | "gelijmd" | "verwijderd"; nieuw?: Onderdeel }
  /** B3: diktegreep → alleen dit deel (Uitzondering) of t voor alles (Doorvoeren). */
  | { soort: "dikte"; onderdelen: string[]; waarde: number; keuzes: Keuze[] };

export interface Vrijmelding {
  code: string;
  waarden?: Record<string, number | string>;
}

export interface Vertaling {
  voorstellen: Voorstel[];
  /** H8.1: te klein om te tellen. */
  genegeerd: Wijziging[];
  /** Regel 6: regelcontrole na vertalen (alles doorgevoerd), waarschuwen, niet stil corrigeren. */
  meldingen: Vrijmelding[];
}

/** Context van de vertaling: template, huidige parameterwaarden en de onderdelen (blokken in 3D). */
export interface Context {
  template: string;
  parameters: Record<string, number>;
  blokken?: Blok3D[];
  /** Zonder blokken: aantal onderdelen per code (onderdeel-id = code + volgnummer). */
  aantallen?: Record<string, number>;
}

const PLUS: Record<string, As> = { rechts: "x", boven: "y", voor: "z" };
const MIN: Record<string, As> = { links: "x", onder: "y", achter: "z" };
const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

function codeVan(ctx: Context, id: string): string {
  const b = ctx.blokken?.find((x) => x.id === id);
  if (b) return b.code;
  return id.replace(/\d+[a-z]?$/, "") || id;
}

function idsVan(ctx: Context, codes: string[]): string[] {
  if (ctx.blokken) return ctx.blokken.filter((b) => codes.includes(oudeSchotcode(b.code))).map((b) => b.id);
  return codes.flatMap((c) => {
    const n = ctx.aantallen?.[c] ?? 1;
    return n === 1 ? [c] : Array.from({ length: n }, (_, i) => `${c}${i + 1}`);
  });
}

function regelVoor(ctx: Context, id: string, as: As, soort: Eigenaarsregel["soort"]): Eigenaarsregel | undefined {
  const code = codeVan(ctx, id);
  return (EIGENAARS[ctx.template] ?? []).find(
    (r) => r.as === as && r.soort === soort && r.codes.includes(oudeSchotcode(code)) && (!r.ids || r.ids.includes(id)),
  );
}

interface Kandidaat {
  id: string;
  eigenaar?: string;
  bepalend: boolean;
  delta: number;
}

/** H8.3: vertaalt het log naar voorstellen (zonder regelcontrole). */
function vertaalKern(ctx: Context, log: Wijziging[]): Vertaling {
  const genegeerd = log.filter((w) => ["vlak", "verplaatst"].includes(w.soort ?? "vlak") && Math.abs(w.verschuiving) < DREMPEL);
  const telt = log.filter((w) => !genegeerd.includes(w));

  // H8.1: per onderdeel en as de maatverandering en de verplaatsing optellen
  const maat = new Map<string, number>();
  const plaats = new Map<string, number>();
  const sleutel = (id: string, as: As) => `${id}|${as}`;
  for (const w of telt) {
    const soort = w.soort ?? "vlak";
    if (soort === "vlak") {
      const plus = PLUS[w.vlak] === w.as;
      const min = MIN[w.vlak] === w.as;
      if (!plus && !min) continue;
      maat.set(sleutel(w.onderdeel, w.as), (maat.get(sleutel(w.onderdeel, w.as)) ?? 0) + (plus ? w.verschuiving : -w.verschuiving));
    } else if (soort === "verplaatst") {
      plaats.set(sleutel(w.onderdeel, w.as), (plaats.get(sleutel(w.onderdeel, w.as)) ?? 0) + w.verschuiving);
    }
  }

  const voorstellen: Voorstel[] = [];
  const kandidaten: Kandidaat[] = [];
  for (const [k, delta] of maat) {
    if (Math.abs(delta) < DREMPEL) continue;
    const [id, as] = k.split("|") as [string, As];
    const regel = regelVoor(ctx, id, as, "maat");
    if (!regel) {
      // geen eigenaar (bijv. alleen P3 breder): alleen een uitzondering is mogelijk (regel 3)
      voorstellen.push({ soort: "lokaal", delta: r6(delta), onderdelen: [id], keuzes: ["uitzondering"] });
      continue;
    }
    kandidaten.push({ id, eigenaar: regel.eigenaar, bepalend: regel.bepalend, delta: r6(delta * (regel.factor ?? 1)) });
  }
  for (const [k, delta] of plaats) {
    if (Math.abs(delta) < DREMPEL) continue;
    const [id, as] = k.split("|") as [string, As];
    const regel = regelVoor(ctx, id, as, "positie");
    if (!regel) {
      voorstellen.push({ soort: "vrij", onderdeel: id, reden: "verplaatst" });
      continue;
    }
    // een verplaatsing met een eigenaar (schot, legplank, ladefront, hulswand) is een parameterwijziging
    voorstellen.push({ soort: "consistent", eigenaar: regel.eigenaar, delta: r6(delta * (regel.factor ?? 1)), onderdelen: [id] });
  }

  // Regel 2, 3, 4 per eigenaar
  const perEigenaar = new Map<string, Kandidaat[]>();
  for (const k of kandidaten) perEigenaar.set(k.eigenaar!, [...(perEigenaar.get(k.eigenaar!) ?? []), k]);
  for (const [eigenaar, lijst] of perEigenaar) {
    const regels = (EIGENAARS[ctx.template] ?? []).filter((r) => r.eigenaar === eigenaar && r.bepalend && r.soort === "maat");
    const bepalend = [...new Set(regels.flatMap((r) => idsVan(ctx, r.codes)))];
    const deltas = [...new Set(lijst.map((k) => k.delta))];
    const onderdelen = lijst.map((k) => k.id);
    if (deltas.length > 1) {
      const grootste = lijst.reduce((a, b) => (Math.abs(b.delta) > Math.abs(a.delta) ? b : a)).delta;
      voorstellen.push({
        soort: "tegenstrijdig",
        eigenaar,
        delta: grootste,
        onderdelen: lijst.filter((k) => k.delta === grootste).map((k) => k.id),
        uitzonderingen: lijst.filter((k) => k.delta !== grootste).map((k) => ({ onderdeel: k.id, afwijking: r6(k.delta - grootste) })),
      });
    } else if (bepalend.length > 0 && bepalend.every((id) => onderdelen.includes(id))) {
      voorstellen.push({ soort: "consistent", eigenaar, delta: deltas[0]!, onderdelen });
    } else {
      voorstellen.push({ soort: "lokaal", eigenaar, delta: deltas[0]!, onderdelen, keuzes: ["doorvoeren", "uitzondering"] });
    }
  }

  // B3: diktegreep
  for (const w of telt.filter((x) => x.soort === "dikte" && x.dikte !== undefined)) {
    voorstellen.push({ soort: "dikte", onderdelen: [w.onderdeel], waarde: w.dikte!, keuzes: ["doorvoeren", "uitzondering"] });
  }
  // Regel 5: toegevoegd, gelijmd, verwijderd → vrij onderdeel (één voorstel per onderdeel)
  const vrij = new Set(voorstellen.filter((v) => v.soort === "vrij").map((v) => (v as { onderdeel: string }).onderdeel));
  for (const w of telt.filter((x) => x.soort === "toegevoegd" || x.soort === "gelijmd" || x.soort === "verwijderd")) {
    if (vrij.has(w.onderdeel)) continue;
    vrij.add(w.onderdeel);
    const nieuw = telt.find((x) => x.onderdeel === w.onderdeel && x.soort === "toegevoegd")?.nieuw;
    const rij = nieuw ? rijVoorNieuwSchot(ctx, nieuw) : undefined;
    if (nieuw && rij !== undefined) {
      // H8.2 O1: nieuw schot over een hele rij → Doorvoeren (vakindeling + 1 vak) of Uitzondering (vrij onderdeel)
      voorstellen.push({ soort: "lokaal", eigenaar: "vakindeling", delta: 1, onderdelen: [w.onderdeel], keuzes: ["doorvoeren", "uitzondering"], nieuw, rij });
    } else {
      voorstellen.push({ soort: "vrij", onderdeel: w.onderdeel, reden: (w.soort === "verwijderd" ? "verwijderd" : nieuw ? "toegevoegd" : "gelijmd"), ...(nieuw ? { nieuw } : {}) });
    }
  }

  return { voorstellen, genegeerd, meldingen: [] };
}

/** H8.2 O1: ligt een nieuw kort schot over een hele rij? Geeft de rij (of undefined). */
function rijVoorNieuwSchot(ctx: Context, nieuw: Onderdeel): number | undefined {
  if (oudeSchotcode(nieuw.code) !== "SK" || !ctx.blokken) return undefined;
  const wand = ctx.blokken.filter((b) => b.code === "A")[0];
  if (!wand) return undefined;
  const schotten = ctx.blokken.filter((b) => oudeSchotcode(b.code) === "SL").map((b) => (b.min[2] + b.max[2]) / 2).sort((a, b) => a - b);
  const z0 = nieuw.positie.z;
  const z1 = z0 + nieuw.breedte;
  const grenzen = [wand.min[2], ...schotten, wand.max[2]];
  for (let i = 0; i < grenzen.length - 1; i++) {
    if (Math.abs(z0 - grenzen[i]!) <= 3 && Math.abs(z1 - grenzen[i + 1]!) <= 3) return i;
  }
  return undefined;
}

// ---------------------------------------------------------------- toepassen

/** Huidige waarde van een parameter: eigen waarde, anders de afgeleide of berekende waarde. */
function huidig(o: Ontwerp, naam: string): number {
  const eigen = o.parameters[naam]?.waarde;
  if (eigen !== undefined) return eigen;
  if (o.template === "kraagdoos") {
    const m = berekenMaten(o);
    const uit: Record<string, number> = { hd: m.hd, u: m.u, s: m.s };
    if (uit[naam] !== undefined) return uit[naam]!;
  }
  const r = berekenTemplate(o);
  if (naam === "hs") return Object.values(r.segmenten)[0]?.hs ?? 0;
  if (r.afgeleid[naam] !== undefined) return r.afgeleid[naam]!;
  if (/^Hk\d+$/.test(naam)) return o.parameters.Hk?.waarde ?? 0;
  if (naam === "T" && o.parameters.aantal && o.parameters.dikte) return o.parameters.aantal.waarde * o.parameters.dikte.waarde;
  throw new Error(`parameter ${naam} onbekend`);
}

const gebruiker = (waarde: number): Parameter => ({ waarde: r6(waarde), bron: "gebruiker", status: "vastgezet" });

function zetParameter(o: Ontwerp, naam: string, delta: number, vooraf?: { segmenten: Record<string, { hs: number }>; blokken: Blok3D[]; ids: string[] }): void {
  if (naam === "hs") {
    // H8.2 O1: hs is een parameter van het segment. VB6 (plan 0.6.1): de hoogte van vóór de wijzigingen (niet na een
    // eerder doorgevoerde Hb) en alleen het segment van de verschoven schotten
    const segmenten = vooraf ? new Set(vooraf.ids.map((id) => vooraf.blokken.find((b) => b.id === id)?.segment).filter((s): s is string => !!s)) : undefined;
    for (const id of Object.keys(vooraf?.segmenten ?? berekenTemplate(o).segmenten)) {
      if (segmenten && segmenten.size > 0 && !segmenten.has(id)) continue;
      const nu = vooraf?.segmenten[id]?.hs ?? berekenTemplate(o).segmenten[id]?.hs ?? 0;
      o.segmenten = { ...(o.segmenten ?? {}), [id]: { ...(o.segmenten?.[id] ?? {}), schotHoogte: gebruiker(nu + delta) } } as Ontwerp["segmenten"];
    }
    return;
  }
  const waarde = huidig(o, naam) + delta;
  if (naam === "T") {
    // H11.7: inhoud T; aantal × dikte vervalt dan
    delete o.parameters.aantal;
    delete o.parameters.dikte;
  }
  // Regel 8: een wijziging van een afgeleide parameter zet die vast
  o.parameters[naam] = gebruiker(waarde);
}

/** H8.2 O1: een schot verplaatst → vakindeling (dezelfde rekenregel als het paneel "Vakken", test 30). */
function zetVakindeling(o: Ontwerp, blokId: string, delta: number, ctx: Context): void {
  const b = ctx.blokken?.find((x) => x.id === blokId);
  if (!b?.greep || !b.segment) return;
  const r = berekenTemplate(o);
  const seg = r.segmenten[b.segment]!;
  const regels = { vmin: o.instellingen.vmin ?? STANDAARD_VAKREGELS.vmin, vmax: o.instellingen.vmax ?? STANDAARD_VAKREGELS.vmax };
  const res = verschuifSchot(seg.vakindeling, seg.netto, seg.maten.ts, regels, b.greep, delta);
  o.segmenten![b.segment] = { ...o.segmenten![b.segment], vakindeling: res.vakindeling };
}

/** H8.2 O5: legplank i omhoog → lade eronder groter, lade erboven kleiner; de kast blijft gelijk. */
function zetLegplank(o: Ontwerp, blokId: string, delta: number): void {
  const i = Number(/^P(\d+)$/.exec(blokId)?.[1] ?? 0) - 1; // P1 = bodem (0), P2 = eerste legplank (1)
  const n = Math.round(o.parameters.n?.waarde ?? 0);
  if (i === n) {
    // H8.2 O5: de top bepaalt alleen de bovenste lade
    o.parameters[`Hk${n}`] = gebruiker(huidig(o, `Hk${n}`) + delta);
    return;
  }
  if (i < 1 || i > n) return;
  o.parameters[`Hk${i}`] = gebruiker(huidig(o, `Hk${i}`) + delta);
  o.parameters[`Hk${i + 1}`] = gebruiker(huidig(o, `Hk${i + 1}`) - delta);
}

function blokVan(ctx: Context, id: string): Blok3D | undefined {
  return ctx.blokken?.find((b) => b.id === id);
}

/** B5: uitzondering: dit onderdeel houdt zijn eigen maat (maat langs x = lengte, z = breedte, y = dikte). */
function uitzondering(o: Ontwerp, ctx: Context, id: string, as: As | undefined, delta: number): void {
  const b = blokVan(ctx, id);
  if (!b) return;
  const maat = { x: b.max[0] - b.min[0], y: b.max[1] - b.min[1], z: b.max[2] - b.min[2] };
  if (as) maat[as] += delta;
  o.onderdelen ??= {};
  o.onderdelen[id] = {
    code: b.code,
    lengte: r6(maat.x),
    breedte: r6(maat.z),
    dikte: r6(maat.y),
    positie: { x: b.min[0], y: b.min[1], z: b.min[2] },
    rotatie: { x: 0, y: 0, z: 0 },
    status: "uitzondering",
  };
}

/** Context uit een ontwerp. */
export function contextVan(o: Ontwerp): Context {
  const r = berekenTemplate(o);
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const parameters: Record<string, number> = { t };
  for (const [k, p] of Object.entries(o.parameters)) if (p) parameters[k] = p.waarde;
  return { template: o.template, parameters, blokken: r.blokken };
}

/** As van de maatwijziging van een onderdeel in het log (voor de uitzondering). */
function asVan(log: Wijziging[], id: string): As | undefined {
  return log.find((w) => w.onderdeel === id && (w.soort ?? "vlak") === "vlak")?.as;
}

/**
 * H8.4 "Parameters aanpassen": voert de voorstellen door. Consistent en verplaatsingen altijd;
 * lokaal en dikte volgens de keuze (standaard Doorvoeren); tegenstrijdig: Doorvoeren + Uitzonderingen.
 * Het log wordt gewist (B4); uitzonderingen en vrije onderdelen komen in `onderdelen` (B5).
 */
export function pasToe(o: Ontwerp, v: Vertaling, keuzes: Record<number, Keuze> = {}): Ontwerp {
  const n: Ontwerp = JSON.parse(JSON.stringify(o)) as Ontwerp;
  const ctx = contextVan(o);
  const log = o.wijzigingslog ?? [];
  const segmentenVooraf = berekenTemplate(o).segmenten;
  v.voorstellen.forEach((vs, i) => {
    const keuze = keuzes[i] ?? (vs.soort === "lokaal" ? vs.keuzes[0] : "doorvoeren");
    switch (vs.soort) {
      case "consistent":
      case "tegenstrijdig":
        if (vs.eigenaar === "vakindeling") zetVakindeling(n, vs.onderdelen[0]!, vs.delta, ctx);
        else if (vs.eigenaar === "legplank") zetLegplank(n, vs.onderdelen[0]!, vs.delta);
        else zetParameter(n, vs.eigenaar, vs.delta, { segmenten: segmentenVooraf, blokken: ctx.blokken ?? [], ids: vs.onderdelen });
        if (vs.soort === "tegenstrijdig") {
          for (const u of vs.uitzonderingen) uitzondering(n, ctx, u.onderdeel, asVan(log, u.onderdeel), vs.delta + u.afwijking);
        }
        break;
      case "lokaal":
        if (keuze === "doorvoeren" && vs.eigenaar === "vakindeling" && vs.rij !== undefined) {
          const id = Object.keys(n.segmenten ?? {})[0];
          if (id) n.segmenten![id] = { ...n.segmenten![id], vakindeling: bewerk(n.segmenten![id]!.vakindeling as Vakindeling, { soort: "vak-erbij", rij: vs.rij }) };
        } else if (keuze === "doorvoeren" && vs.eigenaar) {
          zetParameter(n, vs.eigenaar, vs.delta, { segmenten: segmentenVooraf, blokken: ctx.blokken ?? [], ids: vs.onderdelen });
        } else if (vs.nieuw) {
          n.onderdelen = { ...(n.onderdelen ?? {}), [vs.onderdelen[0]!]: { ...vs.nieuw, status: "vrij" } };
        } else {
          for (const id of vs.onderdelen) uitzondering(n, ctx, id, asVan(log, id), vs.delta);
        }
        break;
      case "dikte":
        // B3: dikte groeit naar buiten, de binnenmaat blijft
        if (keuze === "doorvoeren") n.instellingen.t = vs.waarde;
        else {
          // B3, H14 E2: de dikte groeit langs de dikte-as van het blok (bij een wand niet in de hoogte)
          for (const id of vs.onderdelen) {
            const b = blokVan(ctx, id);
            const as = b ? (["x", "y", "z"] as const)[dunsteAs(b)] : "y";
            uitzondering(n, ctx, id, as, vs.waarde - (n.instellingen.t ?? standaardInstellingen.t));
          }
        }
        break;
      case "vrij": {
        const b = blokVan(ctx, vs.onderdeel);
        const d = (as: As) => log.filter((w) => w.onderdeel === vs.onderdeel && w.soort === "verplaatst" && w.as === as).reduce((s, w) => s + w.verschuiving, 0);
        const deel: Onderdeel | undefined = vs.nieuw
          ? { ...vs.nieuw, status: "vrij" }
          : b
            ? {
                code: b.code,
                lengte: r6(b.max[0] - b.min[0]),
                breedte: r6(b.max[2] - b.min[2]),
                dikte: r6(b.max[1] - b.min[1]),
                positie: { x: r6(b.min[0] + d("x")), y: r6(b.min[1] + d("y")), z: r6(b.min[2] + d("z")) },
                rotatie: { x: 0, y: 0, z: 0 },
                status: "vrij",
              }
            : undefined;
        // H14, E8: een verwijderd deel wordt bewaard met status "verwijderd" (een nieuw deel verdwijnt gewoon)
        if (deel && vs.reden !== "verwijderd") n.onderdelen = { ...(n.onderdelen ?? {}), [vs.onderdeel]: deel };
        else if (deel && b && !vs.nieuw) n.onderdelen = { ...(n.onderdelen ?? {}), [vs.onderdeel]: { ...deel, status: "verwijderd" } };
        else if (n.onderdelen?.[vs.onderdeel]) delete n.onderdelen[vs.onderdeel];
        break;
      }
    }
  });
  delete n.wijzigingslog;
  n.modus = "parametrisch";
  return n;
}

/** H8.4 "Vorm terugzetten": parameters blijven, het log wordt gewist; vrije onderdelen blijven bestaan. */
export function zetTerug(o: Ontwerp): Ontwerp {
  const n: Ontwerp = JSON.parse(JSON.stringify(o)) as Ontwerp;
  delete n.wijzigingslog;
  n.modus = "parametrisch";
  return n;
}

/** Regel 6: regelcontrole na vertalen (alles doorgevoerd). Waarschuwen, niet stil corrigeren. */
function regelcontrole(o: Ontwerp, v: Vertaling, ctx: Context): Vrijmelding[] {
  const uit: Vrijmelding[] = [];
  if (v.voorstellen.some((x) => x.soort === "vrij" && ["D", "E"].includes(codeVan(ctx, x.onderdeel)))) {
    uit.push({ code: "kraag-niet-gesloten" });
  }
  const na = pasToe(o, v);
  if (o.template === "kraagdoos") {
    const m = berekenMaten(na);
    const minimum = m.u + 1 + m.instellingen.t;
    if (m.hd < minimum) uit.push({ code: "hd-onder-minimum", waarden: { hd: m.hd, minimum } });
    else if (m.hd > minimum) uit.push({ code: "meer-ruimte-boven-kraag", waarden: { hd: m.hd, minimum } });
  } else {
    for (const melding of berekenTemplate(na).meldingen) uit.push(melding);
  }
  return uit;
}

/** Regel 6 voor templates zonder rekenkern in 0.2 (deksel over bak, scharnierdoos, lade): H8.2. */
function regelcontroleContext(ctx: Context, v: Vertaling): Vrijmelding[] {
  const p = { ...ctx.parameters };
  for (const vs of v.voorstellen) {
    if ((vs.soort === "consistent" || vs.soort === "tegenstrijdig" || vs.soort === "lokaal") && vs.eigenaar && p[vs.eigenaar] !== undefined) {
      p[vs.eigenaar] = p[vs.eigenaar]! + vs.delta;
    }
  }
  const uit: Vrijmelding[] = [];
  const t = p.t ?? 2;
  if (ctx.template === "dekselOverBak" && p.hd !== undefined && p.Hi !== undefined && p.hd - t > p.Hi + t) uit.push({ code: "deksel-hoger-dan-bak" });
  if (ctx.template === "lade") {
    if (p.hl !== undefined && p.Li !== undefined && p.hl < 0.8 * p.Li) uit.push({ code: "huls-te-kort" });
    if (p.s !== undefined && p.s < 0.5) uit.push({ code: "lade-klemt" });
  }
  return uit;
}

/** H8.3 voor een ontwerp: context uit het ontwerp, regelcontrole na vertalen. */
export function vertaalOntwerp(o: Ontwerp, log: Wijziging[] = o.wijzigingslog ?? []): Vertaling {
  const ctx = contextVan(o);
  const v = vertaalKern(ctx, log);
  return { ...v, meldingen: regelcontrole({ ...o, wijzigingslog: log }, v, ctx) };
}

/** H8.3 voor een context zonder ontwerp (deksel over bak, scharnierdoos, lade uit H8.2), met regelcontrole. */
export function vertaal(ctx: Context, log: Wijziging[]): Vertaling {
  const v = vertaalKern(ctx, log);
  return { ...v, meldingen: regelcontroleContext(ctx, v) };
}

/**
 * B5: uitzonderingen en vrije onderdelen in 3D: een uitzondering houdt zijn eigen maat (gemarkeerd),
 * een vrij onderdeel staat los van de parameters.
 */
export function pasOnderdelenToe(blokken: Blok3D[], onderdelen: Record<string, Onderdeel> | undefined): Blok3D[] {
  if (!onderdelen) return blokken;
  // H14, E8: een verwijderd deel staat niet meer in 3D
  const uit = blokken.filter((b) => onderdelen[b.id]?.status !== "verwijderd").map((b) => {
    const o = onderdelen[b.id];
    if (!o) return b;
    // de uitzondering houdt haar maat; ze blijft op haar plaats aan de min-kant van het deel
    const min = o.status === "vrij" ? ([o.positie.x, o.positie.y, o.positie.z] as Blok3D["min"]) : b.min;
    return {
      ...b,
      min,
      max: [min[0] + o.lengte, min[1] + o.dikte, min[2] + o.breedte] as Blok3D["max"],
      ...(o.status === "uitzondering" ? { uitzondering: true } : { vrij: true }),
    };
  });
  for (const [id, o] of Object.entries(onderdelen)) {
    if (blokken.some((b) => b.id === id) || o.status === "verwijderd") continue;
    uit.push({
      id,
      code: o.code,
      groep: "vrij",
      materiaal: "karton",
      min: [o.positie.x, o.positie.y, o.positie.z],
      max: [o.positie.x + o.lengte, o.positie.y + o.dikte, o.positie.z + o.breedte],
      vrij: true,
    });
  }
  return uit;
}

/**
 * H8.7, VB2 (plan 0.6.1): "Exporteren zoals in 3D": elk blok dat het open log verandert, wordt een uitzondering met
 * de maat en plaats uit 3D; een nieuw deel wordt een vrij onderdeel, een verwijderd deel blijft verwijderd. Het log
 * is daarna leeg (het ontwerp is parametrisch met uitzonderingen). Maten langs x, y, z = lengte, dikte, breedte (B5).
 */
export function zoalsIn3D(o: Ontwerp): Ontwerp {
  const log = o.wijzigingslog ?? [];
  if (log.length === 0) return o;
  const n: Ontwerp = JSON.parse(JSON.stringify(o)) as Ontwerp;
  const voor = pasOnderdelenToe(berekenTemplate(o).blokken, o.onderdelen);
  const na = blokkenMetLog(voor, log);
  const perId = new Map(voor.map((b) => [b.id, b]));
  const onderdelen: Record<string, Onderdeel> = { ...(n.onderdelen ?? {}) };
  for (const b of na) {
    const oud = perId.get(b.id);
    const zelfde = oud && [0, 1, 2].every((i) => Math.abs(oud.min[i]! - b.min[i]!) < 1e-6 && Math.abs(oud.max[i]! - b.max[i]!) < 1e-6);
    if (zelfde) continue;
    onderdelen[b.id] = {
      code: b.code,
      lengte: r6(b.max[0] - b.min[0]),
      dikte: r6(b.max[1] - b.min[1]),
      breedte: r6(b.max[2] - b.min[2]),
      positie: { x: r6(b.min[0]), y: r6(b.min[1]), z: r6(b.min[2]) },
      rotatie: { x: 0, y: 0, z: 0 },
      status: oud ? "uitzondering" : "vrij",
    };
  }
  for (const b of voor) if (!na.some((x) => x.id === b.id)) onderdelen[b.id] = { ...(onderdelen[b.id] ?? { code: b.code, lengte: r6(b.max[0] - b.min[0]), dikte: r6(b.max[1] - b.min[1]), breedte: r6(b.max[2] - b.min[2]), positie: { x: r6(b.min[0]), y: r6(b.min[1]), z: r6(b.min[2]) }, rotatie: { x: 0, y: 0, z: 0 } }), status: "verwijderd" };
  n.onderdelen = onderdelen;
  delete n.wijzigingslog;
  n.modus = "parametrisch";
  return n;
}

/**
 * H8.7, VB1, N31 (plan 0.6.1): één effectief ontwerp: template(parameters) → uitzonderingen en vrije onderdelen → het
 * open log. Een open log telt mee als uitzonderingen (zoals in 3D), zodat stuklijst, handleiding, papier, grijsbord,
 * vakdiagram en voorblad hetzelfde tonen als de 3D-weergave.
 */
export function effectiefOntwerp(o: Ontwerp): Ontwerp {
  return (o.wijzigingslog ?? []).length > 0 ? zoalsIn3D(o) : o;
}

/** VB1: het resultaat van het effectieve ontwerp, met de blokken zoals in 3D (uitzonderingen en vrije delen). */
export function effectiefResultaat(o: Ontwerp): TemplateResultaat {
  const e = effectiefOntwerp(o);
  const r = berekenTemplate(e);
  return { ...r, blokken: pasOnderdelenToe(r.blokken, e.onderdelen) };
}
