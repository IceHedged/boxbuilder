// H1, H11.2, H14 (0.9.7, stap F; STOP 2, vraag 4 en 8): de namen van platen die pas vaststaan als alle maten er zijn.
// - V883: "Lange wand" en "Korte wand" volgen de lengte van de plaat. De codes, de maten en de volgorde blijven: een bak
//   waarvan C langer is dan B houdt B en C, maar B heet dan "Korte wand" en C "Lange wand".
// - V888: schotten met een andere maat hebben elk een eigen nummer (SK1, SK2), in de stuklijst, op het vel en in het beeld.
// Geen DOM. De id's van blokken en vellen veranderen niet: zij staan in bestanden (`onderdelen`, `looprichting`).
import { vormVanOntwerp } from "./contract/vormen";
import { vertaal, type Sleutel } from "../../i18n";
import type { Plaat } from "./bouwstenen/karton";
import { stukNaam } from "./kartonindeling";
import type { Ontwerp } from "./ontwerp";
import { ROMP_LETTERS } from "./rompletters";
import type { Blok3D } from "./ruimte";
import type { TemplateResultaat } from "./templates/type";

/** De codes van twee wanden om dezelfde bodem: de eerste loopt over de kopse kanten van de tweede (H1). */
const PAREN: readonly [string, string][] = [["MB", "MC"], ["WL", "WK"], ["B", "C"], ["G", "H"], ["D", "E"]];
/** RP5: de letters van een romp achter een code (MB1T2, B1ZR). */
const LETTERS = new RegExp(`^(.+?)(${ROMP_LETTERS})$`);
const VERSCHIL = 0.05;

/** De code van de wand ernaast (MB1 → MC1, CZ → BZ), en of dit de eerste van het paar is; geen wand van een paar: undefined. */
export function wandPaar(code: string): { ander: string; eerste: boolean } | undefined {
  for (const [a, b] of PAREN) for (const [van, naar, eerste] of [[a, b, true], [b, a, false]] as const) {
    const m = new RegExp(`^${van}(\\d*(?:${ROMP_LETTERS})?)$`).exec(code);
    if (m) return { ander: naar + m[1]!, eerste };
  }
  return undefined;
}

const lengteVan = (karton: readonly Plaat[], code: string): number => Math.max(0, ...karton.filter((p) => p.code === code).map((p) => p.lengte));

/** V883: is de plaat met deze code de korte wand van haar paar? Even lang: de tweede (C, H, WK). Geen paar: undefined. */
export function isKorteWand(karton: readonly Plaat[], code: string): boolean | undefined {
  const paar = wandPaar(code);
  if (!paar || !lengteVan(karton, code) || !lengteVan(karton, paar.ander)) return undefined;
  const d = lengteVan(karton, code) - lengteVan(karton, paar.ander);
  return Math.abs(d) < VERSCHIL ? !paar.eerste : d < 0;
}

/** De tekstsleutel van een code zoals de stuklijst haar leest (HS9; de volgorde van `deelNaamVan` en `rompnamen`). */
function naamSleutel(o: Ontwerp, code: string): string | undefined {
  const toren = o.template === "modulair" && !!o.modulair && !!vormVanOntwerp(o).deelNamenVan;
  const groep = o.template.startsWith("chitsu") ? "chitsu" : o.template;
  const kaal = o.template === "modulair" ? LETTERS.exec(code)?.[1] : undefined;
  const sleutels = [code, ...(kaal ? [kaal] : [])].flatMap((c) => [...(toren && c === code ? [`deel.bakkentoren.${c}`] : []), `deel.${groep}.${c}`, `deel.${c}`, ...(o.template === "modulair" ? [`deel.bakkentoren.${c}`] : [])]);
  return sleutels.find((s) => vertaal("nl", s as Sleutel) !== s);
}

/** V883: is het tweede deel van een paar langer, dan wisselen de twee namen ("Lange wand …" en "Korte wand …"). */
export function wandNamen(o: Ontwerp, r: TemplateResultaat): TemplateResultaat {
  const naam = new Map<string, string>();
  for (const p of r.karton) {
    const paar = wandPaar(p.code);
    if (!paar?.eerste || p.naam || !isKorteWand(r.karton, p.code) || r.karton.some((q) => q.code === paar.ander && q.naam)) continue;
    const [lang, kort] = [naamSleutel(o, p.code), naamSleutel(o, paar.ander)];
    // (alleen een naam die een lengte noemt: "Voorwand dekselbak" blijft)
    if (!lang || !kort || !vertaal("nl", lang as Sleutel).startsWith("Lange ") || !vertaal("nl", kort as Sleutel).startsWith("Korte ")) continue;
    naam.set(p.code, kort).set(paar.ander, lang);
  }
  return naam.size ? { ...r, karton: r.karton.map((p) => (naam.has(p.code) ? { ...p, naam: naam.get(p.code)! } : p)) } : r;
}

/**
 * V888: de code van vóór de nummering (SK2 → SK): in een bestand (`onderdelen`, `looprichting`) staat die. V998 (0.9.7, stap H;
 * O-097-61): ook MK1.2 → MK1 en MK1.2T2 → MK1T2.
 */
export const oudeSchotcode = (code: string): string => (/^S[KL]\d+$/.test(code) ? code.slice(0, 2) : code.replace(/^([MC][KL]\d+)\.\d+(?=\D|$)/, "$1"));

/** V998: de code van een schot in een losse bak (MK, ML) of in een vakindeling binnen een cel (CK, CL), met de letters van een romp (RP5). */
const SCHOT_BINNEN = new RegExp(`^([MC][KL]\\d+)(${ROMP_LETTERS})?$`);
/** V888, V998: de code van maat i (0, 1 …): SK → SK1; MK1 → MK1.1 (MK1a is al de naam van een exemplaar), met de letters erachter. */
const nummerCode = (code: string, i: number): string => {
  const m = SCHOT_BINNEN.exec(code);
  return m ? `${m[1]}.${i + 1}${m[2] ?? ""}` : `${code}${i + 1}`;
};

/** LP1, V888: de looprichting van een plaat; een schot met een eigen nummer leest ook de keuze van vóór de nummering. */
export const kartonLooprichting = <T>(keuzes: Record<string, T> | undefined, code: string): T | undefined => keuzes?.[`karton:${code}`] ?? keuzes?.[`karton:${oudeSchotcode(code)}`];

/** LP1, V996: de looprichting van een vel; een vel per dekseltje ("dekseltje.boven:plaat (2)") leest ook de keuze van het ene vel van vroeger. */
export const velLooprichting = <T>(keuzes: Record<string, T> | undefined, id: string): T | undefined => keuzes?.[id] ?? keuzes?.[id.replace(/^((?:.*~)?dekseltje\d*\.\w+:plaat) \(\d+\)$/, "$1")];

const maten = (b: Blok3D) => [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]].sort((a, c) => c - a);
const maat = (p: Plaat) => `${p.lengte}|${p.breedte}|${p.dikte ?? ""}`;

/**
 * V888 (H11.2, SC4; O-097-52): schotten met dezelfde code en een andere maat krijgen elk een nummer, in de volgorde van de
 * stuklijst. Eén maat: de code blijft SK (het minste verschil: V726). Een exemplaar heet SK1a, SK1b (`Blok3D.toon`).
 */
export function schotNummers(r: TemplateResultaat): TemplateResultaat {
  let uit = r;
  // V998 (0.9.7, stap H; STOP 3, vraag 15; O-097-61): ook de schotten in een losse bak en in een vakindeling binnen een cel
  for (const code of new Set(["SL", "SK", ...r.karton.map((p) => p.code).filter((c) => SCHOT_BINNEN.test(c) && r.blokken.some((b) => b.code === c && b.groep === "schot"))])) {
    const platen = r.karton.filter((p) => p.code === code);
    const soorten = [...new Set(platen.map(maat))];
    if (soorten.length < 2) continue;
    const nieuw = (p: Plaat) => nummerCode(code, soorten.indexOf(maat(p)));
    const naam = SCHOT_BINNEN.test(code) ? `deel.modulair.${SCHOT_BINNEN.exec(code)![1]}` : `deel.${code}`;
    const eigen = r.blokken.filter((b) => b.code === code && b.materiaal === "karton");
    // het blok bij zijn plaat (het karton is op 0,5 naar beneden afgerond, H1.1); een plaat met een gat is meer blokken (`stuk`)
    const plaatVan = new Map<string, Plaat>();
    for (const stuk of new Set(eigen.map((b) => b.stuk ?? b.id))) {
      const groep = eigen.filter((b) => (b.stuk ?? b.id) === stuk);
      const [min, max] = [0, 1].map((k) => [0, 1, 2].map((i) => (k ? Math.max : Math.min)(...groep.map((b) => (k ? b.max : b.min)[i]!)))) as [number[], number[]];
      const m = maten({ min, max } as unknown as Blok3D);
      const af = (p: Plaat) => { const [l, h] = [Math.max(p.exact.lengte, p.exact.breedte), Math.min(p.exact.lengte, p.exact.breedte)]; return Math.abs(l - m[0]!) + Math.abs(h - m[1]!); };
      const p = [...platen].sort((a, b) => af(a) - af(b))[0]!;
      if (af(p) < 1) for (const b of groep) plaatVan.set(b.id, p);
    }
    const papierPlaat = (s: { lengte: number; breedte: number; rand?: number }, t: number) => {
      const af = (p: Plaat) => Math.abs(p.lengte + 16 - s.lengte) + Math.abs(2 * p.breedte + (s.rand ?? p.dikte ?? t) - s.breedte);
      const p = [...platen].sort((a, b) => af(a) - af(b))[0]!;
      return af(p) < 3 ? p : undefined;
    };
    const vellen = r.bekleding.flatMap((v) => (v.extra?.schotten ?? []).filter((s) => s.code === code).map((s) => papierPlaat(s, v.maat.Wo)));
    // elk blok en elk vel hoort bij één maat; anders blijft de code zoals hij was
    if (eigen.some((b) => !plaatVan.has(b.id)) || vellen.some((p) => !p)) continue;
    const toon = new Map<string, string>();
    for (const [i] of soorten.entries()) {
      const stukken = [...new Set(eigen.filter((b) => maat(plaatVan.get(b.id)!) === soorten[i]).map((b) => b.stuk ?? b.id))];
      stukken.forEach((s, j) => toon.set(s, `${nummerCode(code, i)}${stukken.length > 1 ? stukNaam(j) : ""}`));
    }
    uit = {
      ...uit,
      karton: uit.karton.map((p) => (p.code === code ? { ...p, code: nieuw(p), naam: p.naam ?? naam } : p)),
      blokken: uit.blokken.map((b) => (plaatVan.has(b.id) ? { ...b, code: nieuw(plaatVan.get(b.id)!), toon: toon.get(b.stuk ?? b.id)! } : b)),
      bekleding: uit.bekleding.map((v) => (v.extra?.schotten?.some((s) => s.code === code) ? { ...v, extra: { ...v.extra, schotten: v.extra.schotten.map((s) => (s.code === code ? { ...s, code: nieuw(papierPlaat(s, v.maat.Wo)!), was: code } : s)) } } : v)),
    };
  }
  return uit;
}
