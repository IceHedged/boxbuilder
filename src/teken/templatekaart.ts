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
