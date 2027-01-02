// KaftCraft, KC:KE1–KC:KE11: alles wat de export nodig heeft, zonder te tekenen. Cricut (H25.15) en grijsbord (H24) zijn
// die van Boxbuilder; alleen de bron van de delen is anders. Geen DOM, geen bestanden.
import { maakCricutVan, STANDAARD_KEUZES, type CricutMat, type CricutUitkomst, type Materiaalgroep } from "../../boxbuilder/kern/cricut";
import { grijsbordVellen, STANDAARD_FORMATEN, type Grijsbordvel } from "../../boxbuilder/kern/kartonindeling";
import type { PapierRegel } from "../../boxbuilder/kern/papierbibliotheek";
import type { Plaat } from "../../boxbuilder/kern/bouwstenen/karton";
import { getal, vertaal, vul, type Sleutel, type Taal } from "../../i18n";
import { titelVan } from "./doos";
import type { Kaftmaten } from "./maten";
import type { Exportkeuzes, Kaftontwerp } from "./ontwerp";
import type { Reliefstuk } from "./reliefvlakken";
import { cricutgroepen, maakStukken, type Bordstuk, type Stukken } from "./stukken";

export interface Bordvel extends Grijsbordvel {
  dikte: number;
}
export interface Grijsborduitvoer {
  vellen: Bordvel[];
  /** De borden die op geen A4 passen. */
  groter: string[];
  /** KC:KE8: niet elk bord past met de looprichting langs de rug; de indeling is nu vrij. */
  vrij: boolean;
  diktes: number;
}
/** KC:KE8: de borden op A5 en A4. Elke dikte heeft eigen vellen (KC:RL10). */
export function grijsborduitvoer(borden: readonly Bordstuk[], ex: Pick<Exportkeuzes, "formaat" | "langs" | "relief">): Grijsborduitvoer {
  const per = new Map<number, Bordstuk[]>();
  // een plaat met een vorm die de Cricut snijdt, staat niet in het snijplan
  for (const b of borden) if (!b.relief || ex.relief === "hand") per.set(b.dikte, [...(per.get(b.dikte) ?? []), b]);
  const uit: Grijsborduitvoer = { vellen: [], groter: [], vrij: false, diktes: per.size };
  const formaten = ex.formaat === "A4" ? STANDAARD_FORMATEN.filter((f) => f.naam === "A4") : STANDAARD_FORMATEN;
  for (const [dikte, l] of [...per].sort(([a], [b]) => b - a)) {
    const platen: Plaat[] = l.map((b) => ({ code: b.code, aantal: 1, lengte: b.b, breedte: b.h, exact: { lengte: b.b, breedte: b.h }, afronding: "overig", meetNa: false }));
    let u = grijsbordVellen(platen, formaten, ex.langs ? { looprichting: Object.fromEntries(l.map((b) => [`karton:${b.code}`, "y" as const])) } : {});
    if (ex.langs && u.meldingen.length) {
      const v = grijsbordVellen(platen, formaten);
      if (v.meldingen.length < u.meldingen.length) {
        u = v;
        uit.vrij = true;
      }
    }
    uit.vellen.push(...u.vellen.map((v) => ({ ...v, dikte })));
    uit.groter.push(...u.meldingen.map((q) => q.waarden.code));
  }
  return uit;
}

/** KC:KE10: één snijbestand in de map Cricut. */
export interface Snijbestand {
  naam: string;
  /** Voor de lijst: materiaal en mat. */
  kort: string;
  svg: string;
  keer: number;
  codes: string[];
}
export interface Uitvoermelding {
  code: "groterVel" | "vrijGrijsbord" | "kruist" | "dwars" | "geenMaat" | "pastNiet" | "tekort" | "afgekeurd";
  waarden?: Record<string, string>;
}
export interface Kaftuitvoer {
  st: Stukken;
  relief: readonly Reliefstuk[];
  grijsbord: Grijsborduitvoer;
  groepen: Materiaalgroep[];
  cricut: CricutUitkomst;
  bestanden: Snijbestand[];
  meldingen: Uitvoermelding[];
  /** De naam van het boek en de rug, zonder tekens die Windows weigert. */
  naam: string;
}

/** Een veilige bestandsnaam. */
export const bestandsnaam = (s: string) => s.replace(/[\\/:*?"<>|&#%{}$!'@+`=]/g, " ").replace(/\s+/g, " ").trim() || "kaft";
export function matnaam(m: CricutMat, taal: Taal): string {
  return vul(vertaal(taal, "cricut.matNaam"), { n: String(m.nummer), mat: vertaal(taal, m.indeling.mat === "klein" ? "cricut.klein" : "cricut.groot") });
}

export function berekenUitvoer(S: Kaftontwerp, m: Kaftmaten, relief: Reliefstuk[], regel: (id: string) => PapierRegel | undefined, taal: Taal): Kaftuitvoer {
  const st = maakStukken(S, m, relief, taal);
  const grijsbord = grijsborduitvoer(st.borden, S.ex);
  const groepen = cricutgroepen(st, S, relief, regel, taal);
  const materialen = Object.fromEntries(groepen.map((q) => [q.sleutel, { mat: S.ex.mat, rand: S.ex.rand }]));
  const cricut = maakCricutVan(groepen, { ...STANDAARD_KEUZES, grijsbord: true, materialen }, (g) =>
    g.soort === "grijsbord" ? vul(vertaal(taal, "cricut.grijsbord" as Sleutel), { dikte: getal(taal, g.dikte ?? 0) }) : g.naam,
  );
  const meldingen: Uitvoermelding[] = grijsbord.groter.map((code) => ({ code: "groterVel", waarden: { deel: code } }));
  if (grijsbord.vrij) meldingen.push({ code: "vrijGrijsbord" });
  // één melding per vlak, ook als het een verdiept en een verhoogd deel heeft
  relief.forEach((q, i) => {
    if (q.kruist && relief.findIndex((w) => w.id === q.id) === i) meldingen.push({ code: "kruist", waarden: { naam: q.naam } });
  });
  // KC:KE6: de bekende looprichting loopt dwars op de rug
  if (S.ex.richting === "motief")
    for (const g of groepen) {
      const l = g.soort === "grijsbord" ? undefined : regel(g.sleutel.slice("papier:".length))?.looprichting;
      if (l && g.delen.some((d) => (d.looprichting === "y") !== (l === "hoogte"))) meldingen.push({ code: "dwars", waarden: { naam: g.naam } });
    }
  for (const q of cricut.materialen) {
    if (q.groep.geenBestand) meldingen.push({ code: "geenMaat", waarden: { naam: q.naam } });
    if (q.pastNiet.length) meldingen.push({ code: "pastNiet", waarden: { naam: q.naam, delen: q.pastNiet.map((p) => p.code).join(", ") } });
    if (q.tekort) meldingen.push({ code: "tekort", waarden: { naam: q.naam, delen: q.tekort.codes.join(", ") } });
    if (q.matten.some((x) => !x.controle.goed)) meldingen.push({ code: "afgekeurd", waarden: { naam: q.naam } });
  }
  const naam = bestandsnaam(`${titelVan(S)} ${m.H}`);
  const bestanden: Snijbestand[] = [];
  for (const q of cricut.materialen)
    for (const x of q.matten) {
      if (!x.controle.goed) continue; // een afgekeurd bestand komt niet in de map
      const kaal = bestandsnaam(`${naam} – Cricut – ${q.naam} – ${matnaam(x, taal)}`);
      let n = kaal;
      for (let i = 2; bestanden.some((b) => b.naam.toLowerCase() === `${n}.svg`.toLowerCase()); i++) n = `${kaal} ${i}`;
      bestanden.push({ naam: `${n}.svg`, kort: `${q.naam} – ${matnaam(x, taal)}`, svg: x.svg, keer: x.keer, codes: x.codes.flat() });
    }
  return { st, relief, grijsbord, groepen, cricut, bestanden, meldingen, naam };
}
