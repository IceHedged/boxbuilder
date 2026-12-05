// Plan 0.2, 2.4: kleine isometrische tekening van een template voor de templatekeuze.
import { hoekenVan, type Blok3D } from "../kern/ruimte";
import { standVan, type Beweging } from "../kern/stand";
import { tafereelSvg } from "./tafereel";
import { pasIn, vanBlok3D, vlakkenSvg, vlakkenVanBlokken } from "./isometrie";

// H6: grijsbord grijs; het deksel iets lichter zodat het opvalt.
export const KLEUR: Record<string, string> = { deksel: "#c9c4b8", schot: "#b9b2a4" };
/** De kleur van een blok op de templatekaart (grijsbord grijs; deksel en schotten lichter). */
export const kleurVanGroep = (groep: string): string => KLEUR[groep] ?? "#a8a49a";

export function templatekaartSvg(blokken: Blok3D[], breedte = 160, hoogte = 110): string {
  const vlakken = vlakkenVanBlokken(blokken.map((b) => vanBlok3D(b, kleurVanGroep(b.groep))));
  const P = pasIn(vlakken, { x: 0, y: 0, b: breedte, h: hoogte }, 6);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breedte} ${hoogte}" width="${breedte}" height="${hoogte}">${vlakkenSvg(vlakken, P)}</svg>`;
}

/** H8.4: 3D voor en na: "voor" grijs, "na" als oranje schaduw erover. */
export function voorNaSvg(voor: Blok3D[], na: Blok3D[], breedte = 300, hoogte = 180): string {
  const vVoor = vlakkenVanBlokken(voor.map((b) => vanBlok3D(b, "#c9c6be")));
  const vNa = vlakkenVanBlokken(na.map((b) => vanBlok3D(b, "#d9822b"))).map((v) => ({ ...v, dekking: 0.35, rand: "#a0581a" }));
  const P = pasIn([...vVoor, ...vNa], { x: 0, y: 0, b: breedte, h: hoogte }, 6);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breedte} ${hoogte}" width="${breedte}" height="${hoogte}">${vlakkenSvg(vVoor, P)}${vlakkenSvg(vNa, P)}</svg>`;
}

/**
 * TK2, TK3 (plan 0.6): de frames van de beweging dicht → open van een kaart (n + 1 frames, t = 0 … 1), uit de kern
 * (standVan, AZ4): deksels omhoog, kleppen en deuren draaien, lades 60 % uit, D7 eerst de kappen. Eén vaste schaal
 * voor alle frames (geen verspringen).
 */
export function templatekaartFrames(r: Beweging, n = 24, breedte = 160, hoogte = 110): string[] {
  const standen = Array.from({ length: n + 1 }, (_, i) => standVan(r, i / n));
  const alle = standen.flatMap((b) => b.flatMap(hoekenVan));
  return standen.map((blokken) => {
    const t = tafereelSvg(
      blokken.map((b) => ({ blok: b, kleur: kleurVanGroep(b.groep) })),
      "boven-voor-rechts",
      { x: 0, y: 0, b: breedte, h: hoogte },
      { codes: false, marge: 6, extraPunten: alle },
    );
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breedte} ${hoogte}" width="${breedte}" height="${hoogte}">${t.svg}</svg>`;
  });
}
