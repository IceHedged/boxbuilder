// H25.15, stap 1: verzamelen (CI2, CI3, CI12). De export leest wat de kern al maakt; hij berekent geen uitslag opnieuw
// en verandert geen maat. Geen DOM, geen bijwerkingen. De papierlade blijft buiten beeld (4.4, PL8).
import { berekenPapier } from "../bekleding/papier";
import type { Gat, Inkeping } from "../bouwstenen/karton";
import { BOOG_VV2, omtrekVan } from "../bouwstenen/vorm";
import { vormVanOntwerp } from "../contract/vormen";
import { grijsbordKeuze, plaatLabels, type Grijsbordformaat } from "../kartonindeling";
import type { Ontwerp, Papiersoort } from "../ontwerp";
import type { PapierResultaat } from "../papier";
import { kartonLooprichting } from "../plaatnamen";
import { effectieveStuklijst, teSnijden, type Stukregel } from "../stuklijst";
import type { TemplateResultaat } from "../templates/type";
import { berekenVouwkarton } from "../vouwkarton";
import { inVeelhoek } from "./meetkunde";
import { MAT, type CricutDeel, type Lijn, type Materiaalgroep, type Punt, type Stuk } from "./soorten";

/** CM2, PL6: een rol, of de standaardbaan van linnen, telt als stukken van 304,8 × 609,6. */
const ROLSTUK: Stuk = { breedte: MAT.groot.raster.b, hoogte: MAT.groot.raster.h, aantal: Infinity, rol: true };

/** CM1: de vellen zoals zij in het ontwerp staan. */
const velStukken = (p: Papiersoort): Stuk[] =>
  p.vellen.map((v) => ({ breedte: v.breedte, hoogte: v.hoogte, aantal: v.aantal, ...(v.looprichting ? { looprichting: v.looprichting } : {}) }));

/** CI2, CI12: de delen van één papiersoort, met de lijsten van de uitslag zelf (niets gekopieerd, niets veranderd). */
function delenVan(x: PapierResultaat): CricutDeel[] {
  const uit: CricutDeel[] = [];
  for (const k of x.keuzes)
    for (const d of k.optie.delen) {
      const u = d.uitslag;
      if (!u) continue;
      uit.push({ id: d.id, code: d.label ?? d.naam, contour: u.contour, vouwlijnen: u.vouwlijnen, naDrogenSnijden: u.naDrogenSnijden, sneden: u.sneden ?? [], methode: u.methode, looprichting: d.looprichting });
    }
  return uit;
}

/** Besluit 1: een papiersoort die op geen vel past, heeft geen delen: zij wordt als geheel gemeld. */
const pastNiet = (x: PapierResultaat): boolean => x.status === "past-niet" && x.keuzes.length === 0;

/** CI2, CM1, PL6, PL10: papier en linnen, in de volgorde van `berekenPapier`. */
function papierGroepen(ontwerp: Ontwerp, resultaat: TemplateResultaat): Materiaalgroep[] {
  const uit: Materiaalgroep[] = [];
  for (const x of berekenPapier(ontwerp, resultaat)) {
    const delen = delenVan(x);
    if (delen.length === 0 && x.vlakken.length === 0) continue;
    const p = x.papier;
    const linnen = p.soort === "linnen";
    // PL6: linnen zonder vel is een rol of de standaardbaan (CM2); papier zonder vel heeft geen maat
    const stukken = linnen && p.vellen.length === 0 ? [{ ...ROLSTUK }] : velStukken(p);
    const geen = pastNiet(x) ? "past-niet" : !linnen && p.vellen.length === 0 ? "geen-maat" : undefined;
    uit.push({
      sleutel: `papier:${p.id}`,
      soort: linnen ? "linnen" : "papier",
      naam: p.naam,
      delen: geen === "past-niet" ? [] : delen,
      stukken,
      // PL10: de vellen zijn de echte stukken uit de papierlade
      uitVoorraad: p.uitVoorraad === true,
      ...(geen ? { geenBestand: geen } : {}),
    });
  }
  return uit;
}

/** CI12, CM1: het vouwkarton van de inzetten (VK1 …), op de vellen van `vouwkartonVan` (in `x.papier`). */
function vouwkartonGroepen(ontwerp: Ontwerp, resultaat: TemplateResultaat): Materiaalgroep[] {
  return berekenVouwkarton(ontwerp, resultaat).map((x): Materiaalgroep => {
    const geen = pastNiet(x) ? "past-niet" : x.papier.vellen.length === 0 ? "geen-maat" : undefined;
    return {
      sleutel: `vouwkarton:${x.papier.id}`,
      soort: "vouwkarton",
      naam: x.papier.naam,
      delen: delenVan(x).map((d) => (d.naDrogenSnijden.length ? { ...d, naDrogenSnijden: [] } : d)),
      stukken: velStukken(x.papier),
      uitVoorraad: x.papier.uitVoorraad === true,
      ...(geen ? { geenBestand: geen } : {}),
    };
  });
}

/** Een gesloten ring van lijnstukjes in de volgorde van de omtrek; het laatste sluit op het eerste. */
function ring(punten: readonly Punt[]): Lijn[] {
  return punten.map((van, i) => ({ van, naar: punten[(i + 1) % punten.length]! }));
}

/**
 * H30, OP5, VV2: de snijlijn van een gat of sleuf in de assen van de contour (y omlaag). Een gat meet y vanaf de
 * onderrand; een veelhoekplaat ligt zoals haar vorm (zoals `gatenOpVel` van de aftekentekening).
 */
function gatRing(g: Gat, p: Pick<Stukregel, "breedte" | "vorm">): Lijn[] {
  const V = (y: number) => (p.vorm ? y : p.breedte - y);
  const vrij = g.vorm && g.vorm.vorm !== "rechthoek" ? g.vorm : undefined;
  const omtrek: [number, number][] = g.omtrek?.length
    ? g.omtrek
    : vrij
      ? omtrekVan(vrij, BOOG_VV2)
      : [
          [g.x, g.y],
          [g.x + g.l, g.y],
          [g.x + g.l, g.y + g.b],
          [g.x, g.y + g.b],
        ];
  return ring(omtrek.map(([x, y]) => ({ x, y: V(y) })));
}

/** MG9, MG22: heeft dit exemplaar een inkeping (niet door de plaat)? Zelfde keuze als `inkepingenOpVel`. */
const metInkeping = (p: Stukregel, code: string, i: number): boolean =>
  (p.inkepingen ?? []).some((k: Inkeping) => !(k.blok && k.blok !== code) && !(k.exemplaar !== undefined && p.aantal > 1 && i !== k.exemplaar));

/** N21: de looprichting van een vel grijsbord: "lang" (standaard) = langs de lange zijde, "kort" = de andere. */
function grijsbordStuk(f: Grijsbordformaat): Stuk {
  const lang = f.hoogte >= f.breedte ? "hoogte" : "breedte";
  const kort = lang === "hoogte" ? "breedte" : "hoogte";
  // GB2: zonder voorraad is er geen grens bekend
  return { breedte: f.breedte, hoogte: f.hoogte, aantal: typeof f.voorraad === "number" ? f.voorraad : Infinity, looprichting: f.looprichting === "kort" ? kort : lang };
}

/** CI3, CI6: de kartondelen van de stuklijst, één groep per dikte (oplopend), op de vellen van de bestaande indeling. */
function grijsbordGroepen(ontwerp: Ontwerp, resultaat: TemplateResultaat): Materiaalgroep[] {
  const regels = teSnijden(effectieveStuklijst(ontwerp, resultaat));
  const { formaten, instelling } = grijsbordKeuze(ontwerp.grijsbord, ontwerp.template, ontwerp.looprichting);
  const dikten = [...new Set(regels.map((p) => p.dikte))].sort((a, b) => a - b);
  // 27.35, BO8, BO12: de boorgaten van de vorm, per code van een kartondeel; undefined: geen boren, alles zoals altijd
  const boor = vormVanOntwerp(ontwerp).boorgaten?.(resultaat);
  return dikten.map((dikte): Materiaalgroep => {
    const delen: CricutDeel[] = [];
    const handwerk: string[] = [];
    const boorgaten: NonNullable<Materiaalgroep["boorgaten"]> = {};
    for (const p of regels.filter((x) => x.dikte === dikte)) {
      // H19.1: een veelhoek is de snijlijn; anders de rechthoek lengte × breedte (uitsparingen staan al in de vorm)
      const contour: Punt[] = p.vorm
        ? p.vorm.map(([x, y]) => ({ x, y }))
        : [
            { x: 0, y: 0 },
            { x: p.lengte, y: 0 },
            { x: p.lengte, y: p.breedte },
            { x: 0, y: p.breedte },
          ];
      // LP1: karton is vrij, tenzij de gebruiker het deel vastzette; de keuze zoals de bestaande indeling haar leest (CI3)
      const w = kartonLooprichting(instelling.looprichting, p.code);
      const looprichting = w === "x" || w === "y" ? w : null;
      // besluit 4: de gaten door de plaat snijdt de Cricut
      const gaten = (p.gaten ?? []).flatMap((g) => gatRing(g, p));
      // 27.35, BO10: een boorgat is geen snijlijn. Het meet y vanaf de onderrand, zoals een gat (`gatRing`); een gat
      // buiten de plaat (een deel met een eigen maat in de stuklijst) vervalt.
      const boren = (boor?.[p.code] ?? []).map((g) => ({ x: g.x, y: p.vorm ? g.y : p.breedte - g.y, d: g.d })).filter((g) => inVeelhoek(g, contour));
      plaatLabels(p, instelling.stukLetter).forEach((code, i) => {
        // V994: de sleuf van dit exemplaar is een snijlijn, zoals een gat
        const sleuven = (p.sleuven?.[code] ?? []).flatMap((g) => gatRing(g, p));
        // CR11: grijsbord krijgt geen rillijnen
        delen.push({ id: `karton:${code}`, code, contour, vouwlijnen: [], naDrogenSnijden: [], sneden: sleuven.length ? [...gaten, ...sleuven] : gaten, methode: null, looprichting });
        // besluit 4: een inkeping blijft handwerk
        if (metInkeping(p, code, i)) handwerk.push(code);
        // BO10: elk exemplaar krijgt zijn kruisjes, ook beide lagen van een arm
        if (boren.length) boorgaten[`karton:${code}`] = boren;
      });
    }
    return { sleutel: `grijsbord:${dikte}`, soort: "grijsbord", naam: "", dikte, delen, stukken: formaten.map(grijsbordStuk), uitVoorraad: false, ...(handwerk.length ? { handwerk } : {}), ...(Object.keys(boorgaten).length ? { boorgaten } : {}) };
  });
}

/**
 * Stap 1: alle delen van het ontwerp per materiaal. Eerst papier en linnen (CI2), dan vouwkarton (CI12), dan grijsbord
 * per dikte (CI3; niet met `opties.grijsbord === false`).
 */
export function verzamel(ontwerp: Ontwerp, resultaat: TemplateResultaat, opties?: { grijsbord?: boolean }): Materiaalgroep[] {
  return [...papierGroepen(ontwerp, resultaat), ...vouwkartonGroepen(ontwerp, resultaat), ...(opties?.grijsbord === false ? [] : grijsbordGroepen(ontwerp, resultaat))];
}
