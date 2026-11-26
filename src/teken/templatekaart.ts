// Plan 0.2, 2.4: kleine isometrische tekening van een template voor de templatekeuze.
import type { Blok3D } from "../kern/ruimte";
import { pasIn, vanBlok3D, vlakkenSvg, vlakkenVanBlokken } from "./isometrie";

// H6: grijsbord grijs; het deksel iets lichter zodat het opvalt.
const KLEUR: Record<string, string> = { deksel: "#c9c4b8", schot: "#b9b2a4" };

export function templatekaartSvg(blokken: Blok3D[], breedte = 160, hoogte = 110): string {
  const vlakken = vlakkenVanBlokken(blokken.map((b) => vanBlok3D(b, KLEUR[b.groep] ?? "#a8a49a")));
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
