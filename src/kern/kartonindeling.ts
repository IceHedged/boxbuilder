// Plan 0.2, hoofdstuk 9 (T10): aftekentekening van de kartondelen. Kartondelen zijn rechthoeken of (H19.1) polygonen;
// R1–R8 blijven gelden. Rechte randen geven een gedeelde snee (R6): P-platen van O5, K1 = K3.
import { maakAftekening, type Aftekening } from "./aftekenen";
import type { Plaat } from "./bouwstenen/karton";
import { deelIn, rechteRanden, TUSSENRUIMTE, type VelMaat } from "./indeling";
import type { PapierDeel } from "./papier";
import { teSnijden, type Stukregel, type Stuklijst } from "./stuklijst";
import type { Uitslagdeel } from "./uitslag";

/** E3 (voorstel): standaard vel grijsbord 1000 × 700 (70 × 100 cm). */
export const GRIJSBORD: VelMaat = { breedte: 1000, hoogte: 700 };

function rechthoek(p: Plaat, label: string): PapierDeel {
  // H19.1, M11: een polygoon ligt met zijn omvattende rechthoek op het vel; de snijlijn is de polygoon
  const contour = p.vorm
    ? p.vorm.map(([x, y]) => ({ x, y }))
    : [
        { x: 0, y: 0 },
        { x: p.lengte, y: 0 },
        { x: p.lengte, y: p.breedte },
        { x: 0, y: p.breedte },
      ];
  const uitslag: Uitslagdeel = {
    naam: "plaat",
    laag: "karton",
    methode: "rechthoek",
    breedte: p.lengte,
    hoogte: p.breedte,
    contour,
    vouwlijnen: [],
    hulpvouwen: [],
    naDrogenSnijden: [],
    flappen: [],
    looprichting: null,
  };
  return {
    id: `karton:${label}`,
    laag: "karton",
    naam: p.code,
    label,
    b: p.lengte,
    h: p.breedte,
    looprichting: null,
    uitslag,
    randen: rechteRanden(contour, p.lengte, p.breedte),
  };
}

/** Label per exemplaar: blok-id als de regel gesplitst is (H14, G1), anders code + volgnummer. */
function labels(p: Plaat | Stukregel): string[] {
  const s = p as Partial<Stukregel>;
  if (s.blokken && s.blokken.length === p.aantal) return s.blokken;
  const naam = s.label ?? p.code;
  return Array.from({ length: p.aantal }, (_, i) => (p.aantal > 1 ? `${naam}${i + 1}` : naam));
}

/** Alle kartondelen (aantal uitgeschreven) op zo weinig mogelijk vellen grijsbord; één aftekening per vel. */
export function kartonAftekeningen(platen: (Plaat | Stukregel)[], vel: VelMaat = GRIJSBORD): Aftekening[] {
  const delen = platen.flatMap((p) => labels(p).map((label) => rechthoek(p, label)));
  if (delen.length === 0) return [];
  for (let n = 1; n <= 12; n++) {
    const vellen = Array.from({ length: n }, () => vel);
    const indeling = deelIn(delen, vellen, TUSSENRUIMTE);
    if (!indeling.gelukt) continue;
    const perId = new Map(delen.map((d) => [d.id, d]));
    return vellen
      .map((v, i) =>
        maakAftekening(
          v,
          indeling.plaatsingen.filter((p) => p.vel === i).map((p) => ({ deel: perId.get(p.id)!, x: p.x, y: p.y, b: p.b, h: p.h, gedraaid: p.gedraaid })),
        ),
      )
      .filter((a) => a.delen.length > 0);
  }
  return [];
}

// ------------------------------------------------------------------ H24 (plan 0.6): grijsbord in vellen

/** GB2: een formaat grijsbord: naam, maat, looprichting (standaard langs de lange zijde, N21) en voorraad. */
export interface Grijsbordformaat {
  naam: string;
  breedte: number;
  hoogte: number;
  /** N21: de looprichting loopt langs de lange zijde (standaard) of de korte. */
  looprichting?: "lang" | "kort";
  /** GB2: aantal vellen op voorraad (optioneel). */
  voorraad?: number;
}

/** GB1, N17: standaard vellen A5 en A4. */
export const STANDAARD_FORMATEN: readonly Grijsbordformaat[] = [
  { naam: "A5", breedte: 148, hoogte: 210 },
  { naam: "A4", breedte: 210, hoogte: 297 },
];

/** GB4: één vel van de indeling. */
export interface Grijsbordvel {
  naam: string;
  breedte: number;
  hoogte: number;
  aftekening: Aftekening;
}

export interface GrijsbordIndeling {
  vellen: Grijsbordvel[];
  /** GB1: "Groter vel nodig voor <code>". */
  meldingen: { code: "groter-vel"; waarden: { code: string } }[];
}

/** N21: de looprichting van een vel (lang = langs de lange zijde). */
function velMaat(f: Grijsbordformaat): VelMaat {
  const lang = f.hoogte >= f.breedte ? "hoogte" : "breedte";
  const kort = lang === "hoogte" ? "breedte" : "hoogte";
  return { breedte: f.breedte, hoogte: f.hoogte, looprichting: f.looprichting === "kort" ? kort : lang };
}

/** Past een deel (in een van beide richtingen) op een vel? */
const past = (d: { b: number; h: number }, f: { breedte: number; hoogte: number }) => (d.b <= f.breedte + 1e-9 && d.h <= f.hoogte + 1e-9) || (d.h <= f.breedte + 1e-9 && d.b <= f.hoogte + 1e-9);

/**
 * H24, GB1–GB3: de kartondelen over vellen van de beschikbare formaten. Elk deel op het kleinste formaat waar het op
 * past (standaard A5, anders A4); doel 1: zo weinig mogelijk vellen (de grootste vellen eerst gevuld, de kleine
 * delen ook in hun restruimte); doel 2: kleine vellen eerst in de lijst. Past een deel op geen formaat: een melding
 * en een vel op maat (het grootste formaat waar het op past, anders de kleinste rechthoek om het deel).
 */
export function grijsbordVellen(platen: (Plaat | Stukregel)[], formaten: readonly Grijsbordformaat[] = STANDAARD_FORMATEN): GrijsbordIndeling {
  const delen = platen.flatMap((p) => labels(p).map((label) => rechthoek(p, label)));
  const meldingen: GrijsbordIndeling["meldingen"] = [];
  if (delen.length === 0) return { vellen: [], meldingen };
  const lijst = [...(formaten.length ? formaten : STANDAARD_FORMATEN)].sort((a, b) => a.breedte * a.hoogte - b.breedte * b.hoogte);
  const perId = new Map(delen.map((d) => [d.id, d]));
  // GB1: te groot voor elk formaat: een eigen vel op maat
  const opMaat = delen.filter((d) => !lijst.some((f) => past(d, f)));
  const gewoon = delen.filter((d) => !opMaat.includes(d));
  for (const d of opMaat) meldingen.push({ code: "groter-vel", waarden: { code: d.naam } });
  // het kleinste formaat per deel
  const klasse = (d: PapierDeel) => lijst.findIndex((f) => past(d, f));
  const aantallen = lijst.map(() => 0);
  // GB3: van het grootste formaat naar het kleinste: zo weinig vellen als nodig voor de delen die minstens dat formaat
  // nodig hebben (met de kleinere delen erbij in de restruimte)
  const vellenVan = (n: number[]) => lijst.flatMap((f, i) => Array.from({ length: n[i]! }, () => ({ f, v: velMaat(f) })));
  for (let i = lijst.length - 1; i >= 0; i--) {
    const nodig = gewoon.filter((d) => klasse(d) >= i);
    if (nodig.length === 0) continue;
    for (let k = 0; k <= 60; k++) {
      aantallen[i] = k;
      // de grote vellen eerst (in deelIn), zodat de grote delen daar komen
      const v = vellenVan(aantallen).reverse();
      if (v.length && deelIn(nodig, v.map((x) => x.v), TUSSENRUIMTE).gelukt) break;
    }
  }
  // de uiteindelijke indeling: grote vellen eerst gevuld, daarna in de lijst kleine vellen eerst (GB3, doel 2)
  const vellen = vellenVan(aantallen).reverse();
  const indeling = deelIn(gewoon, vellen.map((x) => x.v), TUSSENRUIMTE);
  const uit: Grijsbordvel[] = vellen
    .map((x, i) => ({
      naam: x.f.naam,
      breedte: x.f.breedte,
      hoogte: x.f.hoogte,
      aftekening: maakAftekening(x.v, indeling.plaatsingen.filter((p) => p.vel === i).map((p) => ({ deel: perId.get(p.id)!, x: p.x, y: p.y, b: p.b, h: p.h, gedraaid: p.gedraaid }))),
    }))
    .filter((v) => v.aftekening.delen.length > 0);
  for (const d of opMaat) {
    const groot = [...lijst].reverse().find((f) => past(d, f));
    const f = groot ?? { naam: "op maat", breedte: Math.ceil(d.b), hoogte: Math.ceil(d.h) };
    const v = { breedte: f.breedte, hoogte: f.hoogte };
    uit.push({ naam: f.naam, breedte: f.breedte, hoogte: f.hoogte, aftekening: maakAftekening(v, [{ deel: d, x: 0, y: 0, b: d.b, h: d.h, gedraaid: false }]) });
  }
  uit.sort((a, b) => a.breedte * a.hoogte - b.breedte * b.hoogte);
  return { vellen: uit, meldingen };
}

/** H14, E6, E7, H24: grijsbordindeling uit de effectieve stuklijst, één reeks vellen per dikte (dunste eerst). */
export function grijsbordPerDikte(s: Stuklijst, formaten: readonly Grijsbordformaat[] = STANDAARD_FORMATEN): { dikte: number; vellen: Grijsbordvel[]; aftekeningen: Aftekening[]; meldingen: GrijsbordIndeling["meldingen"] }[] {
  const delen = teSnijden(s);
  const dikten = [...new Set(delen.map((d) => d.dikte))].sort((a, b) => a - b);
  return dikten.map((dikte) => {
    const g = grijsbordVellen(delen.filter((d) => d.dikte === dikte), formaten);
    return { dikte, vellen: g.vellen, aftekeningen: g.vellen.map((v) => v.aftekening), meldingen: g.meldingen };
  });
}
