// H25.14 (plan 0.9.10, KO1–KO13): de handleiding voor de Kobo: voorblad, de lijst "Leg klaar" en elke handeling op een eigen
// pagina, als SVG-tekst in beeldpunten. De tekeningen komen uit `beeldSvg` met een eigen set grijzen (KO8); A4 verandert niet.
// Een pagina wordt pas getekend bij `maak()`, zoals bij `handleidingLui`. Zonder DOM.
import { vertaal, vul, type Taal } from "../../i18n";
import { berekenPapier } from "../kern/bekleding/papier";
import { herzien } from "../kern/herzien";
import { nieuwBeeld, type Beeld, type Beeldmodel, type StapBeelden } from "../kern/instructie/handeling";
import { verplaats } from "../kern/instructie/geometrie";
import { tint } from "../kern/instructie/kleur";
import { openStand } from "../kern/instructie/overig";
import { maakBeeldmodel } from "../kern/instructie/stappen";
import { GROEP_INZET } from "../kern/modulair/module/inzet";
import type { Ontwerp } from "../kern/ontwerp";
import type { Blok3D, Vec3 } from "../kern/ruimte";
import { standVan, tafelHoeken } from "../kern/stand";
import { effectieveStuklijst } from "../kern/stuklijst";
import type { TemplateResultaat } from "../kern/templates";
import { berekenVouwkarton, vouwkartonVan } from "../kern/vouwkarton";
import { pasOnderdelenToe } from "../kern/vrij/vertaal";
import { inzetNaam, tekstenVan, uitslagdeelNaam, velNaam } from "../pdf/handleiding";
import { beeldSvg, type BeeldTeken } from "./beeld";
import { escape, frontplaatDikten, type HandleidingTeksten } from "./handleiding";
import { breekRegels, breedteVan, koboLijst, LIJST, soortVan, verdeelLijst, type GezetteRegel, type KoboSoort } from "./kobolijst";
import { koboBeelden, type KoboBeeld, type KoboStand } from "./kobokader";
import { tekenInstelling, zinTekst } from "./stapblad";

export type { KoboStand } from "./kobokader";

/** KO1: het scherm van de Kobo Aura Edition 2 (beeldpunten). Een liggende pagina is hier 1024 × 758 en draait bij het opslaan (KO12). */
export const KOBO_SCHERM: Readonly<Record<KoboStand, { b: number; h: number }>> = { staand: { b: 758, h: 1024 }, liggend: { b: 1024, h: 758 } };

export interface KoboPagina {
  titel: string;
  soort: "voorblad" | "lijst" | "handeling";
  /** Bij een handeling: het id van het beeld ("7d"). */
  beeld?: string;
  maak: () => string;
}

const RAND = 20;
/** KO9: de zin: 42 beeldpunten (5 mm). */
export const ZIN = { letter: 42, regel: 49 } as const;
const DROOG = { letter: 28, regel: 34 } as const;
const BALK = 58;

const n2 = (n: number) => String(Math.round(n * 100) / 100 + 0);
const tekst = (x: number, y: number, s: string, grootte: number, extra = "") => `<text x="${n2(x)}" y="${n2(y)}" font-family="sans-serif" font-size="${n2(grootte)}" ${extra}>${escape(s)}</text>`;
const VET = 'font-weight="bold"';
const MIDDEN = 'text-anchor="middle"';
const EIND = 'text-anchor="end"';

function blad(stand: KoboStand, titel: string, inhoud: string[]): string {
  const { b, h } = KOBO_SCHERM[stand];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}" viewBox="0 0 ${b} ${h}"><title>${escape(titel)}</title><rect width="${b}" height="${h}" fill="#ffffff"/>${inhoud.join("\n")}</svg>`;
}

// ---------------------------------------------------------------- KO8: grijs

/** KO8: papier: lichtgrijs, middengrijs, bijna wit; een vierde soort en verder: dezelfde grijzen met stippels (BT3). */
const PAPIERGRIJS = ["#e6e6e6", "#adadad", "#fcfcfc"] as const;
const GRIJS = { actie: "#000000", lijm: "#4a4a4a" } as const;

/** KO8: per papierkleur van het beeldmodel een grijs; `patroon` = de grijzen met stippels. */
export function koboGrijzen(m: Pick<Beeldmodel, "stappen">, soorten: readonly { kleur: string; soort?: string }[]): { van: Map<string, string>; patroon: Set<string> } {
  const papier = new Set(soorten.filter((p) => p.soort !== "vouwkarton").map((p) => p.kleur.toLowerCase()));
  const gebruikt = new Set<string>();
  for (const b of m.stappen.flatMap((s) => s.beelden)) {
    for (const x of [...b.papier.map((p) => p.materiaal), ...b.delen.flatMap((d) => (d.bekleed ?? []).map((k) => k.materiaal))]) if (x.soort !== "karton") gebruikt.add(x.kleur.toLowerCase());
  }
  const van = new Map<string, string>();
  const patroon = new Set<string>();
  // de volgorde van het palet: dezelfde soort heeft op elke pagina hetzelfde grijs
  [...papier].filter((k) => gebruikt.has(k)).forEach((k, i) => {
    const grijs = PAPIERGRIJS[i % PAPIERGRIJS.length]!;
    // een ronde verder een fractie donkerder, zodat het patroon alleen bij die soort hoort
    const kleur = i < PAPIERGRIJS.length ? grijs : tint(grijs, 1 - 0.01 * Math.floor(i / PAPIERGRIJS.length));
    if (i >= PAPIERGRIJS.length) patroon.add(kleur);
    van.set(k, kleur);
  });
  return { van, patroon };
}

/** KO8: elke tekst in een tekening is zwart met een witte rand van 0,4 mm; de witte rand die `beeldSvg` zelf tekent, blijft.
 * Een tekst met een eigen rand (de verborgen letter op de kubus) houdt hem: twee keer `stroke` is geen geldige SVG. */
const zwarteTekst = (svg: string): string => svg.replace(/<text (?![^>]*(?:data-witte-rand|fill="#ffffff"| stroke="))([^>]*?)fill="[^"]*"/g, '<text $1fill="#000000" stroke="#ffffff" stroke-width="0.8" stroke-linejoin="round" paint-order="stroke"');

function inGrijs(b: Beeld, van: Map<string, string>): Beeld {
  const kleur = <M extends { kleur: string }>(m: M): M => ({ ...m, kleur: van.get(m.kleur.toLowerCase()) ?? m.kleur });
  return {
    ...b,
    papier: b.papier.map((p) => ({ ...p, materiaal: kleur(p.materiaal) })),
    delen: b.delen.map((d) => (d.bekleed ? { ...d, bekleed: d.bekleed.map((x) => (x.materiaal.soort === "karton" ? x : { ...x, materiaal: kleur(x.materiaal) })) } : d)),
  };
}

// ---------------------------------------------------------------- KO4: de doos op het voorblad

/**
 * KO4 (KZ5a): het laatste beeld van de stap "Klaar", zonder codes, namen en tekens. IZ14 tekent een inzet in de open stand boven
 * zijn vak; hier ligt hij op zijn plaats.
 */
export function koboDoos(r: TemplateResultaat, m: Beeldmodel): Beeld | undefined {
  const bron = m.stappen.at(-1)?.beelden.at(-1);
  if (!bron) return undefined;
  const terug = new Map<string, Vec3>();
  const open = openStand(r);
  const vol = { ...open, scharnieren: tafelHoeken(r, r.blokken) };
  for (const l of r.lades ?? []) {
    const eigen = r.blokken.filter((b) => l.blokken.includes(b.id));
    if (!eigen.length || !eigen.every((b) => b.groep === GROEP_INZET)) continue;
    // het verschil tussen de inzet omhoog en in zijn vak, in de open stand van de rest (een lade, een romp)
    const [hoog] = standVan(r, vol, [eigen[0]!]);
    const [laag] = standVan(r, { ...vol, lades: { ...vol.lades, [l.id]: 0 } }, [eigen[0]!]);
    const weg = [0, 1, 2].map((i) => laag!.min[i]! - hoog!.min[i]!) as Vec3;
    for (const b of eigen) terug.set(b.id, weg);
  }
  const schuif = (b: Blok3D): Blok3D => {
    const w = terug.get(b.id);
    if (!w) return b;
    return verplaats([b], w)[0]!;
  };
  return nieuwBeeld(0, 0, {
    soort: "controleren",
    camera: bron.camera,
    groep: "voorblad",
    zin: { sleutel: "" },
    delen: bron.delen.map(({ code: _, ...d }) => ({ ...d, rol: "rest" as const, geest: false, blok: schuif(d.blok) })),
    papier: bron.papier.map(({ rol: _r, op: _o, code: _c, ...p }) => ({ ...p, kaal: true, actie: false })),
  });
}

// ---------------------------------------------------------------- de pagina's

/** De tekst van een zin op de Kobo: "Karton snijden" verwijst naar de lijst vooraan (KO9). */
export function koboZin(tk: HandleidingTeksten, b: Beeld): string {
  const sleutel = `kobo.zin.${b.zin.sleutel}`;
  return tk.t(sleutel) !== sleutel ? tk.t(sleutel) : zinTekst(tk, b.zin);
}

/** KO10: de droogtijd staat bij het beeld met het symbool "drogen"; heeft de stap dat symbool niet, dan bij het laatste beeld. */
export function droogBij(s: StapBeelden, i: number): boolean {
  if (!s.nodig.drogen) return false;
  const met = s.beelden.map((b) => b.symbolen.some((x) => x.soort === "drogen"));
  return met.includes(true) ? met[i]! : i === s.beelden.length - 1;
}

/** De grootste letter uit `maten` waarmee de tekst in `regels` regels past. */
function pasLetter(s: string, breedte: number, regels: number, maten: readonly number[], letter: "Libron" | "Libron-Bold" = "Libron-Bold"): { regels: string[]; grootte: number } {
  let uit = { regels: [s], grootte: maten.at(-1)! };
  for (const m of maten) {
    uit = { regels: breekRegels(s, breedte, m, letter), grootte: m };
    if (uit.regels.length <= regels && uit.regels.every((r) => breedteVan(r, m, letter) <= breedte)) return uit;
  }
  return uit;
}

/** De indeling van een handeling (KO5, KO12): waar de tekening, de zin en de balk staan. */
export const INDELING: Readonly<Record<KoboStand, { kop: number; tekening: { x: number; y: number; b: number }; zin: { x: number; y: number; b: number; h: number } }>> = {
  staand: { kop: 92, tekening: { x: 0, y: 92, b: 758 }, zin: { x: RAND, y: 744, b: 758 - 2 * RAND, h: 1024 - BALK - 744 } },
  liggend: { kop: 84, tekening: { x: 0, y: 100, b: 650 }, zin: { x: 660, y: 100, b: 1024 - 660 - RAND, h: 758 - BALK - 100 } },
};

/** De zin van een handeling met de droogtijd eronder, gezet; `past` = alles staat boven de balk en binnen de kolom. */
export function zetZin(tk: HandleidingTeksten, s: StapBeelden, i: number, stand: KoboStand): { zin: string[]; droog: string[]; past: boolean } {
  const vak = INDELING[stand].zin;
  const zin = breekRegels(koboZin(tk, s.beelden[i]!), vak.b, ZIN.letter);
  const droog = droogBij(s, i) ? breekRegels(zinTekst(tk, s.nodig.drogen!), vak.b, DROOG.letter) : [];
  const hoogte = zin.length * ZIN.regel + (droog.length ? 6 + droog.length * DROOG.regel : 0);
  return { zin, droog, past: hoogte <= vak.h && zin.every((r) => breedteVan(r, ZIN.letter) <= vak.b) && droog.every((r) => breedteVan(r, DROOG.letter) <= vak.b) };
}

/** De kop van een stap: ten hoogste twee regels naast het nummer en de plaats in de stap. */
export function zetKop(tk: HandleidingTeksten, s: StapBeelden, stand: KoboStand): { regels: string[]; grootte: number; past: boolean } {
  const b = KOBO_SCHERM[stand].b - 2 * RAND - 82 - 86;
  const titel = zinTekst(tk, s.kop) + (s.herhaling ? ` (× ${s.herhaling})` : "");
  const uit = pasLetter(titel, b, 2, [36, 34, 32, 30, 28, 26]);
  return { ...uit, past: uit.regels.length <= 2 && uit.regels.every((r) => breedteVan(r, uit.grootte, "Libron-Bold") <= b) };
}

export interface KoboHandleiding {
  paginas: KoboPagina[];
  model: Beeldmodel;
  tk: HandleidingTeksten;
  /** Per stap de beelden in hun kader (KO6, KO7); pas berekend als een pagina ze vraagt. */
  beelden: (stap: number) => KoboBeeld[];
  lijst: GezetteRegel[][];
}

/** KO2: het beeldmodel en de lijst; het duurste deel, voor staand en liggend samen één keer. */
export interface KoboBron {
  naam: string;
  r: TemplateResultaat;
  model: Beeldmodel;
  tk: HandleidingTeksten;
  lijst: ReturnType<typeof koboLijst>;
  grijs: ReturnType<typeof koboGrijzen>;
}

export function koboBron(ontwerp: Ontwerp, parametrisch: TemplateResultaat, taal: Taal): KoboBron {
  // OD1, SC-d: zoals de PDF: geen handleiding met ontbrekende stappen
  const fout = parametrisch.meldingen.find((m) => m.code === "blok-zonder-onderdeel");
  if (fout) throw new Error(vul(vertaal(taal, "melding.blok-zonder-onderdeel"), { blokken: String(fout.waarden?.blokken ?? "") }));
  // H8.7, VB1: de blokken zoals in 3D
  const r: TemplateResultaat = ontwerp.onderdelen ? { ...parametrisch, blokken: pasOnderdelenToe(parametrisch.blokken, ontwerp.onderdelen) } : parametrisch;
  // KO13: de taal van de export
  const tk = tekstenVan(taal, ontwerp, parametrisch);
  const { model, fouten } = maakBeeldmodel(ontwerp, r);
  if (fouten.length) throw new Error(fouten.join("\n"));
  const papier = berekenPapier(ontwerp, parametrisch).filter((x) => x.keuzes.length > 0 || x.status === "past-niet");
  const nieuw = herzien(ontwerp);
  const soorten: KoboSoort[] = [...papier.filter((x) => x.papier.soort !== "linnen"), ...papier.filter((x) => x.papier.soort === "linnen")].map((x) => soortVan(x, tk, (d) => `${velNaam(tk, d)} – ${uitslagdeelNaam(tk, d, nieuw)}`));
  for (const x of berekenVouwkarton(ontwerp, r)) {
    soorten.push({
      naam: x.papier.naam,
      nodig: x.status === "past-niet" ? tk.t("status.past-niet") : tk.t("stuklijst.vellen", { n: String(x.vellen.length) }),
      vellen: (r.vouwkarton ?? [])
        .filter((d) => vouwkartonVan(ontwerp, d.materiaal) === x.papier)
        .map((d) => ({ code: d.code, naam: tk.rompen ? tk.rompen.vlak(d.id, (id) => inzetNaam(tk, id)) : inzetNaam(tk, d.id), maat: `${d.aantal > 1 ? `${d.aantal}× ` : ""}${tk.g(d.uitslag.lengte)} × ${tk.g(d.uitslag.breedte)}` })),
    });
  }
  return { naam: ontwerp.naam, r, model, tk, lijst: koboLijst(r, effectieveStuklijst(ontwerp, parametrisch), soorten, model, tk), grijs: koboGrijzen(model, ontwerp.papiersoorten ?? []) };
}

/** KO2: de pagina's: voorblad, "Leg klaar", daarna elke handeling. */
export function koboHandleiding(bron: KoboBron, stand: KoboStand): KoboHandleiding {
  const { model, tk, r, naam } = bron;
  const { b: B, h: H } = KOBO_SCHERM[stand];
  // KO8: actie en lijm in het grijs van de Kobo
  const instelling = (kader: BeeldTeken["kader"]): BeeldTeken => ({ ...tekenInstelling(model, tk, kader), actie: GRIJS.actie, lijm: GRIJS.lijm, patroon: bron.grijs.patroon });
  const klaar = new Map<number, KoboBeeld[]>();
  const beelden = (i: number): KoboBeeld[] => {
    let k = klaar.get(i);
    if (!k) klaar.set(i, (k = koboBeelden(model, model.stappen[i]!, tk, stand)));
    return k;
  };
  const totaal = model.stappen.reduce((n, s) => n + s.beelden.length, 0);

  // KO3: het voorblad
  const voorblad = (): string => {
    const uit: string[] = [];
    const titel = pasLetter(naam, B - 2 * RAND, stand === "staand" ? 3 : 2, [68, 60, 52, 46, 40, 34, 28]);
    let y = 24;
    for (const x of titel.regels) uit.push(tekst(B / 2, (y += titel.grootte * 1.12), x, titel.grootte, `${VET} ${MIDDEN}`));
    const m = r.buitenmaat;
    const dikten = frontplaatDikten(r);
    const maat = pasLetter(`${tk.t("resultaat.buitenmaat")}: ${tk.g(m.lengte)} × ${tk.g(m.breedte)} × ${tk.g(m.hoogte)} mm${dikten.length ? tk.t("voorblad.frontplaat", { dikte: dikten.map(tk.g).join(" / ") }) : ""}`, B - 2 * RAND, 2, [32, 28, 26], "Libron");
    y += 12;
    for (const x of maat.regels) uit.push(tekst(B / 2, (y += maat.grootte * 1.25), x, maat.grootte, MIDDEN));
    const onder = H - 34;
    uit.push(tekst(B / 2, onder, tk.t("kobo.aantallen", { stappen: String(model.stappen.length), handelingen: String(totaal) }), 32, MIDDEN));
    const doos = koboDoos(r, model);
    if (doos) {
      const vak = { x: RAND, y: y + 24, b: B - 2 * RAND, h: onder - 48 - (y + 24) };
      // op 10 beeldpunten per mm, zoals de andere tekeningen: dan zijn de lijnen even dik
      const s = 10;
      uit.push(`<g data-doos="1" transform="translate(${n2(vak.x)} ${n2(vak.y)}) scale(${s})">${beeldSvg(inGrijs(doos, bron.grijs.van), { ...instelling({ x: 0, y: 0, b: vak.b / s, h: vak.h / s }), letter: false, klein: true })}</g>`);
    }
    return blad(stand, naam, uit);
  };

  // KO11: de lijst
  const breedte = B - 2 * RAND;
  const lijst = verdeelLijst(bron.lijst, breedte, Math.floor((H - 86 - 24) / LIJST.regel));
  const lijstblad = (n: number): string => {
    const uit: string[] = [tekst(RAND, 54, tk.t("kobo.legKlaar"), 42, VET), `<path d="M${RAND} 72 H${B - RAND}" stroke="#000000" stroke-width="2"/>`];
    if (lijst.length > 1) uit.push(tekst(B - RAND, 52, tk.t("kobo.vanLijst", { n: String(n + 1), totaal: String(lijst.length) }), 28, EIND));
    let y = 76;
    for (const g of lijst[n]!) {
      const x = g.regel;
      if (x.soort === "kop") {
        y += LIJST.regel * (LIJST.kopHoogte - 1);
        for (const t of g.tekst) uit.push(tekst(RAND, (y += LIJST.regel), t, LIJST.kop, VET));
        continue;
      }
      const begin = y;
      const links = RAND + (x.soort === "deel" ? LIJST.code : 0);
      g.code.forEach((t, i) => uit.push(tekst(RAND, begin + LIJST.regel * (i + 1), t, LIJST.letter, VET)));
      g.tekst.forEach((t, i) => uit.push(tekst(links, begin + LIJST.regel * (i + 1), t, LIJST.letter, x.soort === "soort" ? VET : "")));
      if (x.soort !== "los" && x.rechts) uit.push(tekst(B - RAND, begin + LIJST.regel * (g.rechtsOnder ? g.tekst.length + 1 : 1), x.rechts, LIJST.letter, EIND));
      if (x.soort === "soort") uit.push(`<path d="M${RAND} ${n2(begin + g.hoogte * LIJST.regel + 7)} H${B - RAND}" stroke="#888888" stroke-width="1.5"/>`);
      y = begin + g.hoogte * LIJST.regel;
    }
    return blad(stand, tk.t("kobo.legKlaar"), uit);
  };

  // KO5: een handeling
  const handeling = (si: number, i: number, nr: number): string => {
    const s = model.stappen[si]!;
    const plek = INDELING[stand];
    const uit: string[] = [];
    // boven: het stapnummer, de kop en de plaats in de stap
    uit.push(`<rect x="${RAND}" y="16" width="66" height="60" fill="#000000"/>`, tekst(RAND + 33, 61, String(s.nummer), s.nummer > 99 ? 32 : 42, `${VET} ${MIDDEN} fill="#ffffff"`));
    const kop = zetKop(tk, s, stand);
    const lh = kop.grootte * 1.14;
    kop.regels.forEach((t, k) => uit.push(tekst(RAND + 82, 46 + kop.grootte * 0.35 - ((kop.regels.length - 1) * lh) / 2 + k * lh, t, kop.grootte, VET)));
    uit.push(tekst(B - RAND, 57, `${i + 1}/${s.beelden.length}`, 32, EIND));
    // midden: de tekening, vergroot tot de breedte van haar vak
    const k = beelden(si)[i]!;
    const f = plek.tekening.b / k.kader.b;
    uit.push(`<g data-tekening="${k.beeld.id}" transform="translate(${plek.tekening.x} ${plek.tekening.y}) scale(${Math.round(f * 1e4) / 1e4})">${zwarteTekst(beeldSvg(inGrijs(k.beeld, bron.grijs.van), instelling(k.kader)))}</g>`);
    // de zin, met de droogtijd eronder (KO9, KO10)
    const z = zetZin(tk, s, i, stand);
    let y = plek.zin.y - 6;
    for (const t of z.zin) uit.push(tekst(plek.zin.x, (y += ZIN.regel), t, ZIN.letter, 'data-zin="1"'));
    if (z.droog.length) y += 6;
    for (const t of z.droog) uit.push(tekst(plek.zin.x, (y += DROOG.regel), t, DROOG.letter));
    // onder: één vak per stap, "9 van 62" en "nog 53"
    const n = model.stappen.length;
    const gat = n > 40 ? 2 : 4;
    const vak = (B - 2 * RAND - (n - 1) * gat) / n;
    for (let j = 0; j < n; j++) uit.push(`<rect x="${n2(RAND + j * (vak + gat))}" y="${H - BALK + 6}" width="${n2(vak)}" height="12" fill="${j < si ? "#8c8c8c" : j === si ? "#000000" : "#ffffff"}" stroke="#000000" stroke-width="1.5"/>`);
    uit.push(tekst(RAND, H - 10, tk.t("kobo.van", { n: String(nr), totaal: String(totaal) }), 26), tekst(B - RAND, H - 10, tk.t("kobo.nog", { n: String(totaal - nr) }), 26, EIND));
    return blad(stand, `${s.nummer}. ${zinTekst(tk, s.kop)}`, uit);
  };

  const paginas: KoboPagina[] = [
    { titel: naam, soort: "voorblad", maak: voorblad },
    ...lijst.map((_, n): KoboPagina => ({ titel: tk.t("kobo.legKlaar"), soort: "lijst", maak: () => lijstblad(n) })),
  ];
  let nr = 0;
  model.stappen.forEach((s, si) =>
    s.beelden.forEach((b, i) => {
      const n = ++nr;
      paginas.push({ titel: `${s.nummer}. ${zinTekst(tk, s.kop)}`, soort: "handeling", beeld: b.id, maak: () => handeling(si, i, n) });
    }),
  );
  return { paginas, model, tk, beelden, lijst };
}
