// H25.14 (plan 0.9.10, KO2, KO11): de lijst "Leg klaar" van de handleiding voor de Kobo: karton; papier, linnen en vouwkarton;
// gereedschap. Hier staan de regels en hun verdeling over pagina's; kobopagina.ts tekent ze. Zonder DOM.
import { breedtePt, type Letter } from "../../gedeeld/lettertype/maten";
import { hulpmiddelRegel } from "../kern/bouwstenen/magneet";
import { plaatToevoeging } from "../kern/bouwstenen/opening";
import type { Beeldmodel } from "../kern/instructie/handeling";
import type { PapierResultaat } from "../kern/papier";
import { lusBandVan } from "../kern/sluiting3d";
import type { Stuklijst } from "../kern/stuklijst";
import type { TemplateResultaat } from "../kern/templates";
import { deelNaamVan, papierNaam, type HandleidingTeksten } from "./handleiding";
import { zinTekst } from "./stapblad";

/** Een vel papier, linnen of vouwkarton: zijn code (P7), naam en maat. */
export interface KoboVel {
  code: string;
  naam: string;
  maat: string;
}
/** Een soort papier met wat ervan nodig is ("2 vel(len)", "rol 1000 mm: 35 cm") en zijn vellen. */
export interface KoboSoort {
  naam: string;
  nodig: string;
  vellen: KoboVel[];
}
/** Een regel van de lijst. `kop` = een deel van de lijst, `soort` = een papiersoort. */
export type Lijstregel = { soort: "kop"; tekst: string } | { soort: "soort"; tekst: string; rechts: string } | { soort: "deel"; code: string; tekst: string; rechts: string } | { soort: "los"; tekst: string };

/** KO11: vellen na elkaar met dezelfde naam en maat op één regel: "P7–P9"; twee vellen: "P7, P8". */
export function voegVellenSamen(vellen: readonly KoboVel[]): KoboVel[] {
  const uit: { eerste: string; laatste: string; n: number; vel: KoboVel }[] = [];
  const nummer = (c: string) => /^(\D+)(\d+)$/.exec(c);
  for (const v of vellen) {
    const vorig = uit.at(-1);
    const [a, b] = [nummer(vorig?.laatste ?? ""), nummer(v.code)];
    if (vorig && vorig.vel.naam === v.naam && vorig.vel.maat === v.maat && a && b && a[1] === b[1] && Number(b[2]) === Number(a[2]) + 1) {
      vorig.laatste = v.code;
      vorig.n++;
    } else uit.push({ eerste: v.code, laatste: v.code, n: 1, vel: v });
  }
  return uit.map((x) => ({ ...x.vel, code: x.n === 1 ? x.eerste : x.n === 2 ? `${x.eerste}, ${x.laatste}` : `${x.eerste}–${x.laatste}` }));
}

/** De vellen van een papiersoort (elk vel één keer, op volgorde van hun nummer); `naam` geeft de naam van een vel. */
export function soortVan(x: PapierResultaat & { rol?: { breedte: number; lengteCm: number } }, tk: HandleidingTeksten, naam: (d: PapierResultaat["keuzes"][number]["optie"]["delen"][number]) => string): KoboSoort {
  const nr = (c: string) => Number(/\d+/.exec(c)?.[0] ?? 0);
  const vellen = x.keuzes
    .flatMap((k) => k.optie.delen.map((d) => ({ code: d.label ?? "", naam: naam(d), maat: `${tk.g(d.b)} × ${tk.g(d.h)}` })))
    .sort((a, b) => nr(a.code) - nr(b.code));
  const nodig =
    x.status === "past-niet"
      ? tk.t("status.past-niet")
      : x.rol
        ? tk.t("stuklijst.rol", { b: tk.g(x.rol.breedte), cm: tk.g(x.rol.lengteCm) })
        : x.status === "geen-maat"
          ? x.minimaleVelmaat
            ? tk.t("stuklijst.minVel", { b: tk.g(x.minimaleVelmaat.breedte), h: tk.g(x.minimaleVelmaat.hoogte) })
            : ""
          : tk.t("stuklijst.vellen", { n: String(x.vellen.length) });
  return { naam: papierNaam({ naam: x.papier.naam, linnen: x.papier.soort === "linnen" }, tk), nodig, vellen };
}

/** KO2, KO11: alle regels van de lijst, op volgorde. */
export function koboLijst(r: TemplateResultaat, stuklijst: Stuklijst, soorten: readonly KoboSoort[], model: Beeldmodel, tk: HandleidingTeksten): Lijstregel[] {
  const g = tk.g;
  const uit: Lijstregel[] = [];
  const delen = [...stuklijst.karton, ...stuklijst.vrij].filter((d) => d.aantal > 0 && !d.doorgestreept);
  const dikten = [...new Set(delen.map((d) => d.dikte))].sort((a, b) => b - a);
  for (const dikte of dikten) {
    uit.push({ soort: "kop", tekst: `${tk.t("nodig.karton")} · ${tk.t("nodig.dikte", { d: g(dikte) })}` });
    for (const d of delen.filter((x) => x.dikte === dikte)) {
      const opening = plaatToevoeging(d);
      const vorm = opening
        ? ` ${tk.t(opening.sleutel, Object.fromEntries(Object.entries(opening.waarden ?? {}).map(([k, v]) => [k, typeof v === "number" ? g(v) : tk.t(v)])))}`
        : d.vorm
          ? ` (${tk.t(`vorm.${d.vorm.length === 3 ? "driehoek" : d.vorm.length === 4 ? "vierhoek" : "veelhoek"}`)})`
          : "";
      uit.push({ soort: "deel", code: d.label, tekst: `${deelNaamVan(tk, r.template, d.code, d.naam)}${vorm}`, rechts: `${d.aantal > 1 ? `${d.aantal}× ` : ""}${g(d.lengte)} × ${g(d.breedte)}` });
    }
  }
  if (soorten.length) {
    uit.push({ soort: "kop", tekst: tk.t("kobo.papier") });
    for (const s of soorten) {
      uit.push({ soort: "soort", tekst: s.naam, rechts: s.nodig });
      for (const v of voegVellenSamen(s.vellen)) uit.push({ soort: "deel", code: v.code, tekst: v.naam, rechts: v.maat });
    }
  }
  // het gereedschap uit de stappen, elk één keer, en daarna wat er verder in de doos komt (zoals op het voorblad van de PDF).
  // Iets met een maat (een mal, een magneet, een lipje) is geen gereedschap: het staat bij de tweede groep, met het hele aantal
  const hulp = [...new Set(model.stappen.flatMap((s) => s.nodig.hulp.filter((h) => h.waarden?.maat === undefined).map((h) => zinTekst(tk, h))))];
  const overig: string[] = [];
  if (r.sluiting) {
    const s = r.sluiting;
    const band = lusBandVan(r);
    overig.push(`${tk.t(band === undefined ? "sluiting.delen" : "sluiting.delenBand", { pen: `${g(s.pen.lengte)} × ${g(s.pen.breedte)}`, lipje: `${g(s.lipje.lengte)} × ${g(s.lipje.breedte)}`, lus: band === undefined ? g(s.lus.breedte) : `${g(band)} × ${g(s.lus.breedte)}` }).replace(/\.$/, "")} (${s.posities.length}×)`);
  }
  for (const b of r.band ?? []) overig.push(`${tk.t(`band.${b.code}`)}${b.bij ? ` (${b.bij.join(", ")})` : ""}: ${b.aantal}× ${g(b.lengte)} × ${g(b.breedte)}`);
  for (const h of r.hulpmiddelen ?? []) overig.push(hulpmiddelRegel(h, tk));
  const los = [...hulp, ...overig.filter((x) => !hulp.includes(x))];
  if (los.length) uit.push({ soort: "kop", tekst: tk.t("kobo.gereedschap") }, ...los.map((x) => ({ soort: "los" as const, tekst: x })));
  return uit;
}

// ---------------------------------------------------------------- tekst zetten

/** De breedte van een tekst in Libron, in dezelfde eenheid als `grootte`. */
export const breedteVan = (tekst: string, grootte: number, letter: Letter = "Libron"): number => breedtePt(tekst.replaceAll("\u00a0", " "), letter, grootte);

/** KO9: geen regeleinde tussen een getal en zijn eenheid, om een maalteken, of tussen "vel" en "P2". */
export const houdSamen = (s: string): string =>
  s
    .replace(/ × /g, "\u00a0×\u00a0")
    .replace(/× (?=\d)/g, "×\u00a0")
    .replace(/(\d) (mm|cm|cm²|g|u|h|uur|hours?|minuten|minutes|min)(?![\p{L}])/gu, "$1\u00a0$2")
    .replace(/\b(vel|vellen|sheet|sheets) (?=[A-Z]+\d)/gi, "$1\u00a0");

/** Een tekst in regels van ten hoogste `breedte`, met de echte breedte van de letters. */
export function breekRegels(tekst: string, breedte: number, grootte: number, letter: Letter = "Libron"): string[] {
  const uit: string[] = [];
  let regel = "";
  for (const woord of houdSamen(tekst).split(" ").filter(Boolean)) {
    const met = regel ? `${regel} ${woord}` : woord;
    if (regel && breedteVan(met, grootte, letter) > breedte) {
      uit.push(regel);
      regel = woord;
    } else regel = met;
  }
  if (regel) uit.push(regel);
  return uit.map((x) => x.replaceAll("\u00a0", " "));
}

/** Een gezette regel: de regel van de lijst met zijn tekst in stukken, en zijn hoogte in tekstregels. */
export interface GezetteRegel {
  regel: Lijstregel;
  tekst: string[];
  /** De codes in stukken (een lange reeks codes loopt door). */
  code: string[];
  /** De maat staat op een eigen regel als zij niet naast de tekst past. */
  rechtsOnder: boolean;
  hoogte: number;
}

/** De maten van de lijst (beeldpunten). De letter wordt nooit kleiner (KO11). */
export const LIJST = { letter: 28, regel: 37, kop: 32, kopHoogte: 1.5, code: 142, gat: 14 } as const;

export function zetRegel(x: Lijstregel, breedte: number): GezetteRegel {
  if (x.soort === "kop") {
    const tekst = breekRegels(x.tekst, breedte, LIJST.kop, "Libron-Bold");
    return { regel: x, tekst, code: [], rechtsOnder: false, hoogte: tekst.length - 1 + LIJST.kopHoogte };
  }
  if (x.soort === "los") {
    const tekst = breekRegels(x.tekst, breedte, LIJST.letter);
    return { regel: x, tekst, code: [], rechtsOnder: false, hoogte: tekst.length };
  }
  const vet = x.soort === "soort" ? "Libron-Bold" : "Libron";
  const links = x.soort === "deel" ? LIJST.code : 0;
  const maat = x.rechts ? breedteVan(x.rechts, LIJST.letter) + LIJST.gat : 0;
  const naast = breekRegels(x.tekst, breedte - links - maat, LIJST.letter, vet);
  // past de tekst niet naast de maat (meer dan twee regels, of een te lang woord), dan de maat op een eigen regel
  const rechtsOnder = naast.length > 2 || naast.some((r) => breedteVan(r, LIJST.letter, vet) > breedte - links - maat);
  const tekst = rechtsOnder ? breekRegels(x.tekst, breedte - links, LIJST.letter, vet) : naast;
  const code = x.soort === "deel" ? breekRegels(x.code, LIJST.code - LIJST.gat / 2, LIJST.letter, "Libron-Bold") : [];
  return { regel: x, tekst, code, rechtsOnder, hoogte: Math.max(tekst.length + (rechtsOnder && x.rechts ? 1 : 0), code.length) };
}

/**
 * KO11: de regels over pagina's van `hoogte` tekstregels. Een kopje staat nooit onderaan zonder een regel eronder; loopt een
 * papiersoort (of het karton) door, dan staat het kopje op de volgende pagina nog eens.
 */
export function verdeelLijst(regels: readonly Lijstregel[], breedte: number, hoogte: number): GezetteRegel[][] {
  const gezet = regels.map((r) => zetRegel(r, breedte));
  const uit: GezetteRegel[][] = [];
  let pagina: GezetteRegel[] = [];
  let vol = 0;
  let kop: GezetteRegel | undefined;
  let soort: GezetteRegel | undefined;
  const isKop = (g: GezetteRegel) => g.regel.soort === "kop" || g.regel.soort === "soort";
  gezet.forEach((g, i) => {
    // een kopje neemt de regels mee die erbij moeten staan: het volgende kopje en de eerste gewone regel
    let nodig = g.hoogte;
    for (let j = i; isKop(gezet[j]!) && gezet[j + 1]; j++) nodig += gezet[j + 1]!.hoogte;
    if (pagina.length && vol + nodig > hoogte) {
      uit.push(pagina);
      pagina = [];
      vol = 0;
      const opnieuw = g.regel.soort === "kop" ? [] : g.regel.soort === "soort" ? [kop] : [kop, soort];
      for (const k of opnieuw) if (k) {
        pagina.push(k);
        vol += k.hoogte;
      }
    }
    if (g.regel.soort === "kop") {
      kop = g;
      soort = undefined;
    } else if (g.regel.soort === "soort") soort = g;
    pagina.push(g);
    vol += g.hoogte;
  });
  if (pagina.length) uit.push(pagina);
  return uit;
}
