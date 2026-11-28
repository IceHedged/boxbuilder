// Plan 0.7, S7, N9 (4.9): "Alles voor het atelier": per maat template, handleiding (met voorblad), stappenblad (de
// gekozen kolommen), reeks, patroonbestand en een overzichtsblad van één pagina (EB1, EB3); in een map of als zip (EB2).
import { zipSync } from "fflate";
import { vertaal, vul, type Sleutel } from "../../i18n";
import type { Patroon } from "../kern/patroon";
import { proefUitkomst, proevenVan } from "../kern/naaiproef";
import { Pagina } from "../teken/svg";
import { bereid, exporteer, type Makers, type Opties, type Schrijver, type Uitkomst, type Voorbereid } from "./export";

/** EB2: `<naam> – atelier – <maat>`. */
export const bundelMap = (naam: string, maat: number) => `${naam} – atelier – ${maat}`;
export const overzichtNaam = (naam: string, maat: number, lang: "en" | "nl") => `${naam}_${lang === "nl" ? "overzicht" : "overview"}_${maat}.pdf`;

/** EB1: de keuzes van Export, met de vaste inhoud van de bundel. */
export function bundelOpties(o: Opties, maat: number): Opties {
  return { ...o, sizes: [maat], template: true, sequence: true, guide: true, front: true, steps: true, cols: o.cols.length ? o.cols : [2], diagram: false, pattern: true };
}

/** EB2: alles in één zip, in een map met de naam van de bundel. */
export function zipSchrijver(map: string): { schrijver: Schrijver; klaar: () => Uint8Array } {
  const bestanden: Record<string, Uint8Array> = {};
  return {
    schrijver: {
      tekst: async (n, t) => void (bestanden[`${map}/${n}`] = new TextEncoder().encode(t)),
      binair: async (n, d) => void (bestanden[`${map}/${n}`] = d),
    },
    klaar: () => zipSync(bestanden, { level: 6 }),
  };
}

export interface BundelUitkomst extends Uitkomst {
  voorbereid: Map<number, Voorbereid>;
}

/** EB1–EB3 voor één maat. De bestanden in de volgorde van Export, het overzichtsblad als laatste. */
export async function exporteerBundel(
  p: Patroon,
  maat: number,
  o: Opties,
  schrijf: Schrijver,
  maak: Makers,
  voortgang?: Parameters<typeof exporteer>[4],
  annuleren?: () => boolean,
): Promise<BundelUitkomst> {
  const bo = bundelOpties(o, maat);
  // het aantal pagina's per PDF (voor de lijst op het overzichtsblad)
  const paginas: number[] = [];
  const telMaker: Makers = {
    pdf: async (ps, titel, bron) => {
      paginas.push(ps.length);
      return maak.pdf(ps, titel, bron);
    },
    png: maak.png,
    wikkel: maak.wikkel && (async (inst, size) => {
      paginas.push(1); // WK1: de wikkel is één pagina op het overzichtsblad
      return maak.wikkel!(inst, size);
    }),
  };
  const lijst: { naam: string; paginas: number | null }[] = [];
  const telSchrijver: Schrijver = {
    tekst: async (n, t) => {
      lijst.push({ naam: n, paginas: null });
      await schrijf.tekst(n, t);
    },
    binair: async (n, d) => {
      lijst.push({ naam: n, paginas: n.endsWith(".pdf") ? (paginas.shift() ?? null) : null });
      await schrijf.binair(n, d);
    },
  };
  const res = (await exporteer(p, bo, telSchrijver, telMaker, voortgang, annuleren)) as BundelUitkomst;
  res.voorbereid = new Map();
  if (res.fout || res.geannuleerd) return res;
  try {
    const v = bereid(p, maat, bo);
    res.voorbereid.set(maat, v);
    const naam = overzichtNaam(p.name, maat, bo.lang);
    lijst.push({ naam, paginas: 1 });
    const svg = overzichtSvg(p, maat, bo, v, lijst);
    await schrijf.binair(naam, await maak.pdf([{ svg, formaat: "staand" }], vertaal(bo.lang, "stab.bundel.titel"), null));
    res.bestanden.push(naam);
  } catch (e) {
    res.fout = String((e as Error)?.message ?? e);
  }
  return res;
}

/** EB3: het overzichtsblad (A4 staand): titel, rugmaat, dikte, gaten, draad (en de staarten bij een verborgen knoop),
 * de bestanden met hun aantal pagina's en de laatste naaiproef (N4) van deze maat. */
export function overzichtSvg(p: Patroon, maat: number, o: Opties, v: Voorbereid, lijst: { naam: string; paginas: number | null }[]): string {
  const L = o.lang;
  const tt = (k: string, w: Record<string, string | number> = {}) =>
    vul(vertaal(L, `stab.bundel.${k}` as Sleutel), Object.fromEntries(Object.entries(w).map(([a, b]) => [a, String(b)])));
  const getal = (x: number) => (L === "nl" ? String(x).replace(".", ",") : String(x));
  const pg = new Pagina(210, 297);
  let y = 297 - 25;
  const regel = (s: string, grootte = 11, letter: "Libron" | "Libron-Bold" | "Libron-Italic" = "Libron", stap = 6.5) => {
    pg.tekst(20, y, s, grootte, letter);
    y -= stap;
  };
  regel(tt("titel"), 10, "Libron-Italic", 9);
  regel(String(p.title ?? p.name), 22, "Libron-Bold", 13);
  const d = v.thread;
  regel(tt("rug", { mm: maat }));
  regel(tt("dikte", { mm: getal(d.block_mm) }) + (d.assumed ? ` ${tt("aangenomen")}` : ""));
  regel(tt("gaten", { n: Object.keys(v.inst.holes).length }));
  regel(tt("draad", { cm: d.cut_cm }), 13, "Libron-Bold", 7.5);
  if (d.hidden_knot) regel(tt("staarten", { start: getal(d.params.START_TAIL), eind: getal(d.params.END_TAIL) }));
  regel(tt("nodig"), 10, "Libron-Italic", 12);
  regel(tt("bestanden"), 12, "Libron-Bold", 7);
  for (const b of lijst) regel(b.paginas === null ? b.naam : `${b.naam} · ${tt(b.paginas === 1 ? "pagina" : "paginas", { n: b.paginas })}`, 10, "Libron", 5.5);
  const proeven = proevenVan(p).filter((x) => x.size === maat);
  const laatste = proeven.at(-1);
  if (laatste) {
    y -= 6;
    regel(tt("proefKop"), 12, "Libron-Bold", 7);
    try {
      const u = proefUitkomst(p, laatste, o.marges);
      regel(tt("proef", { datum: laatste.date, gebruikt: getal(u.gebruikt), berekend: getal(u.berekend), pct: getal(u.verschilPct) }), 10);
    } catch {
      regel(laatste.date, 10);
    }
  }
  return pg.svg();
}
