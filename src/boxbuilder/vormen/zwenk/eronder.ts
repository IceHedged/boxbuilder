// H27, 27.35 OB8, MO5, FA2, FA19 (een gewoon lusje aan de lades) (0.9.12, fase E): "Zet eronder": een eerste romp onder de doos: een ladevak (één lade over de
// volle lengte naar voren) of een ladekast (rijen lades boven elkaar, 27.29). De doos en haar paden veranderen niet: de
// romp eronder staat in `modulair.rompen` onder een naam r1, r2, …, en `opbouw.onder` noemt haar. Dit bestand hoort bij de
// lichte laag: geen import van de regels. Zuivere functies, geen DOM. Alle maten in mm.
import { legeRuimte, type Niveau, type Romp, type Ruimte } from "../../kern/modulair/boom";
import type { Ontwerp } from "../../kern/ontwerp";
import type { Blok3D } from "../../kern/ruimte";
import type { TemplateResultaat } from "../../kern/templates/type";
import { metOpbouw, opbouwVan, vrijeNaam, type Knoop, type Opbouw } from "./opbouw";
import { DOOS, ONDER_HI } from "./zones";

/** OB8, BD6: wat er onder de doos kan: een ladevak of een ladekast. */
export type EronderSoort = "ladevak" | "ladekast";

/** MO5 (hoofdstuk 8 van het plan: doos 4 en 5): de hoogte Hi en het aantal rijen lades van elke soort. */
export const ERONDER: Readonly<Record<EronderSoort, { Hi: number; rijen: number }>> = { ladevak: { Hi: ONDER_HI, rijen: 1 }, ladekast: { Hi: 130, rijen: 3 } };

/**
 * MO5: de ruimte van de romp eronder: één vak over de volle lengte met `rijen` lades naar voren boven elkaar. LC2: boven elke
 * lade ligt een vast dek (bij één lade de dichte bovenkant, bij meer een ladeplank en bovenaan de bovenplaat, LK1); de
 * hoogten ontbreken: de rijen zijn even hoog (afgeleid).
 */
export function ladeRijen(rijen: number): Ruimte {
  const niveaus = Array.from({ length: rijen }, (_, i): Niveau => ({ ...(i > 0 ? { drager: "kort" as const } : {}), dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } }));
  return { ...legeRuimte(), inhoud: { "0.0": niveaus } };
}

/** GG2, MO5: heeft de romp onder de doos lades boven elkaar (een ladekast)? Anders heet zij ladevak. */
export function isLadekast(o: Pick<Ontwerp, "modulair">): boolean {
  const onder = opbouwVan(o).onder;
  const inhoud = onder !== undefined ? o.modulair?.rompen?.[onder]?.ruimte.inhoud : undefined;
  return Object.values(inhoud ?? {}).some((niveaus) => niveaus.filter((n) => n.module?.soort === "lade").length > 1);
}

/** Het ontwerp met andere rompen in `modulair.rompen`; een leeg veld verdwijnt (RP1). */
function metRompen(o: Ontwerp, rompen: Record<string, Romp>): Ontwerp {
  const { rompen: _r, ...rest } = o.modulair!;
  void _r;
  return { ...o, modulair: Object.keys(rompen).length ? { ...rest, rompen } : rest };
}

/**
 * OB8, FA2: het ontwerp met een nieuwe eerste romp onder de doos. De invoer, `modulair.ruimte` en elk pad van de doos
 * blijven gelijk; de doos krijgt een knoop met de koppeling vast op de hele rand en elke laag schuift één op. Staat er al een
 * romp onder, dan wordt die vervangen (haar naam en haar titel blijven). Komt een romp zo op laag 5, dan geeft
 * `boomFouten` `opbouwLaag` (de weigering van het gereedschap): deze functie weigert zelf niet.
 */
export function zetEronder(o: Ontwerp, soort: EronderSoort): Ontwerp {
  if (!o.modulair) return o;
  const ob = opbouwVan(o);
  const { Hi, rijen } = ERONDER[soort];
  const naam = ob.onder ?? vrijeNaam([...Object.keys(ob.knopen), ...Object.keys(o.modulair.rompen ?? {})], "r");
  const titel = ob.knopen[naam]?.titel;
  const vast: Knoop = { plaats: { op: "heleRand" }, koppeling: { soort: "vast" } };
  // OB5: de Hi van een ladevak is de standaard en staat er niet; die van een ladekast is vastgezet
  const knopen = { ...ob.knopen, [naam]: { ...vast, ...(titel !== undefined ? { titel } : {}), ...(Hi !== ONDER_HI ? { maten: { Hi } } : {}) }, [DOOS]: { ...vast, ouder: naam } };
  return metOpbouw(metRompen(o, { [naam]: { ruimte: ladeRijen(rijen) }, ...Object.fromEntries(Object.entries(o.modulair.rompen ?? {}).filter(([n]) => n !== naam)) }), { ...ob, knopen, onder: naam });
}

/** OB8, OB6: het ontwerp zonder de romp onder de doos: haar inhoud vervalt, de doos is weer de eerste romp. GG4: is de boom weer de standaard, dan verdwijnt het veld. */
export function haalEronderWeg(o: Ontwerp): Ontwerp {
  const ob = opbouwVan(o);
  if (ob.onder === undefined || !o.modulair) return o;
  const { onder, ...rest } = ob;
  const over = <T>(x: Record<string, T>, weg: readonly string[]) => Object.fromEntries(Object.entries(x).filter(([n]) => !weg.includes(n)));
  const na: Opbouw = { ...rest, knopen: over(ob.knopen, [onder, DOOS]) };
  return metOpbouw(metRompen(o, over(o.modulair.rompen ?? {}, [onder])), na);
}

/**
 * OB8, SI2 (de aansluiting `grondplaat`): de onderkant van de romp onder de doos, met haar bodem: daar staan de voetjes.
 * Geen romp eronder: undefined (de doos zelf). MO5: de bodem en de wanden C lopen tot de voorrand; de onderkant is de
 * omhulling van de hele romp, even groot als die van de doos.
 */
export function grondplaat(r: Pick<TemplateResultaat, "modulair" | "blokken">): { blok: Blok3D; min: [number, number]; max: [number, number] } | undefined {
  const onder = r.modulair?.zwenk?.onder;
  const bak = onder ? r.blokken.filter((b) => b.groep === "bak" && b.materiaal === "karton" && b.id.startsWith(onder.voor)) : [];
  const bodem = bak.find((b) => b.id === `${onder!.voor}A`);
  if (!bodem) return undefined;
  return { blok: bodem, min: [Math.min(...bak.map((b) => b.min[0])), Math.min(...bak.map((b) => b.min[2]))], max: [Math.max(...bak.map((b) => b.max[0])), Math.max(...bak.map((b) => b.max[2]))] };
}
