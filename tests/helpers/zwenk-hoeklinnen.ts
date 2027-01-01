// 27.35 FA36 (0.9.12): de ontwerpen van tests/vormen/zwenk/opbouw-hoeklinnen(.zwaar).test.ts: een vaste bak met een handvat op een doos waarvan de
// hoek onder die bak vrij is, of juist niet.
import { gelijkeIndeling } from "../../src/boxbuilder/kern/bouwstenen/vakindeling";
import type { Ruimte } from "../../src/boxbuilder/kern/modulair/boom";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { zetEronder } from "../../src/boxbuilder/vormen/zwenk/eronder";
import { doos6, metLagen, metMaten } from "../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { HANDVAT_RUIMTE, metMiddenbak } from "./zwenk-modules";

const metDoos = (o: Ontwerp, ruimte: Ruimte): Ontwerp => ({ ...o, modulair: { ...o.modulair!, ruimte } });
export const vakken = (n: number, inhoud: Ruimte["inhoud"] = {}): Ruimte => ({ vakindeling: gelijkeIndeling("lengte", [n]), inhoud });
const metHandvat = (o: Ontwerp, doos: Ruimte): Ontwerp => ({ ...metDoos(o, doos), modulair: { ...metDoos(o, doos).modulair!, rompen: { ...(o.modulair!.rompen ?? {}), r1: { ruimte: HANDVAT_RUIMTE } } } });
/** Een gevouwen inzet (van papier, niet van karton) in het vak onder de bak. */
const metInzet = (hoogte: number): Ruimte["inhoud"] => ({ "0.1": [{ module: { soort: "inzet", hoogte: { waarde: hoogte, bron: "gebruiker", status: "vastgezet" }, uitsnedes: [] } }] });

/** Met stroken: de lengte van elke strook. */
export const MET_STROKEN: Record<string, [() => Ontwerp, number]> = {
  "doos 6": [doos6, 56],
  "een romp van 110 op een doos zonder schotten": [() => metHandvat(metMaten({ Li: 340, Wi: 150, Hi: 60, hb: 60 }, metMiddenbak(110)), vakken(1)), 110],
  "karton van 3": [() => ({ ...doos6(), instellingen: { ...doos6().instellingen, t: 3 } }), 56],
  "een lage gevouwen inzet onder de bak": [() => metDoos(doos6(), vakken(3, metInzet(30))), 56],
  "een ladevak eronder": [() => zetEronder(doos6(), "ladevak"), 56],
  "twee lagen zwenkbakken": [() => metHandvat(metMaten({ Li: 320, Wi: 150, Hi: 40, hb: 40 }, metLagen(metMiddenbak(), 1, 0, 14)), vakken(3)), 56],
};
/** Zonder stroken: er staat iets in de hoek. */
export const ZONDER_STROKEN: Record<string, () => Ontwerp> = {
  "een schot onder het midden van de bak": () => metDoos(doos6(), vakken(2)),
  "een langere romp boven twee schotten": () => metHandvat(metMaten({ Li: 340, Wi: 150, Hi: 60, hb: 60 }, metMiddenbak(130)), vakken(3)),
  "een dichte bovenkant op het middelste vak": () => metDoos(doos6(), vakken(3, { "0.1": [{ dek: { soort: "vast" } }] })),
  "een gevouwen inzet van 55 hoog onder de bak": () => metDoos(doos6(), vakken(3, metInzet(55))),
  "een lade naar voren": () => metDoos(doos6(), vakken(3, { "0.1": [{ dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } }] })),
};
