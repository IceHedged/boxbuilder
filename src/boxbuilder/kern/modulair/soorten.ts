// H27 (bouwplan 0.8.5, stap G; plan AR3, AR4): de twee modules van de modulaire doos als `ModuleSoort`: de steunen
// van één vak (MR2, MR12, MR13) en de losse bak (MR4, MR5, MR19, MR20). Zij rekenen zelf niets uit: zij lezen wat de
// ene motor (`MODULAIR`, G6) voor een voorbeeld oplevert en geven het deel van de module terug, zodat het contract
// (AR3, `contractFouten`) het kan toetsen. Geen DOM.
import type { Ontwerp } from "../ontwerp";
import type { TemplateResultaat } from "../templates/type";
import { MODULAIR } from "./bouw";
import type { Dek, Deur, Kant } from "./boom";
import { doosMaten } from "./cellen";
import { GASTHEER, type ModuleSamen, type ModuleSoort, type ModuleUitvoer } from "./contract";
import { GROEP_LUS } from "./modules";
import { TEGENOVER } from "./module/gedeeld";
import { BAK_BEWEGING } from "./module/lade";
import { pasToe, type Gereedschap } from "./gereedschap";
import type { Uitsnede } from "../bouwstenen/inzet";
import { DEK_PAS } from "./pasregels";
import { voorbeeld } from "./voorbeelden";
import { STANDAARD_VOORWERPEN } from "../voorwerpen";

/** De parameter die de hoogte van een niveau draagt (MR18); eigenaar van de greep op een steun (ME3). */
export const MAAT_NIVEAU = "niveauhoogte";
/** De speling van een losse bak per zijde (MS1, MS2); vrij te geven (ME2). */
export const MAAT_SPELING = "speling";

interface Deel {
  r: TemplateResultaat;
  /** De ids van de onderdelen van deze module in dit ontwerp. */
  ids: string[];
}

/** AR3 (2)–(5): de blokken, onderdelen, samenvoegingen en vlakken van de onderdelen `ids`; elk ander onderdeel is de gastheer. */
function deelVan({ r, ids }: Deel, richting: (samen: string) => [number, number, number], plaat?: (samen: string) => string): Pick<ModuleUitvoer, "blokken" | "onderdelen" | "samen" | "bekleding"> {
  const plan = MODULAIR.bouwplan(r, r.bekleding);
  const onderdelen = plan.delen.filter((d) => ids.includes(d.id));
  const blokken = r.blokken.filter((b) => onderdelen.some((d) => d.bij(b)) || (b.groep === GROEP_LUS && ids.some((id) => r.modulair!.bakken.some((x) => x.id === id && x.exemplaren.some((e) => e.blokken.includes(b.id.slice("lus.".length)))))));
  const samen: ModuleSamen[] = plan.samen
    .filter((s) => ids.includes(s.delen.at(-1)!))
    .map((s) => {
      const delen = s.delen.map((d) => (ids.includes(d) ? d : GASTHEER));
      return { ...s, delen, richting: richting(s.id), fase: Object.fromEntries(delen.map((d) => [d, 6])), ...(plaat ? { plaat: plaat(s.id) } : {}) };
    });
  // de naam van een genummerd onderdeel staat in de teksten met "#" op de plaats van elk getal (i18n: `vertaal`)
  return { blokken, onderdelen: onderdelen.map((d) => ({ ...d, naam: `onderdeel.${d.id.replace(/\d+/g, "#")}`, bij: (b) => d.bij(b) || (b.groep === GROEP_LUS && blokken.includes(b) && d.id === ids.find((id) => r.modulair!.bakken.some((x) => x.id === id && x.exemplaren.some((e) => e.blokken.includes(b.id.slice("lus.".length)))))) })), samen, bekleding: r.bekleding.filter((v) => ids.some((id) => v.id === id || v.id.startsWith(`${id}.`))) };
}

/** MR23, DR5: de samenvoeging die een steunsoort plaatst: "steunenPlaatsen.bak.1" of (richels) "richelsPlaatsen.bak.1". */
const plaatsId = (s: { id: string; richel?: true }): string => `${s.richel ? "richelsPlaatsen" : "steunenPlaatsen"}.${s.id.slice(s.id.indexOf(".") + 1)}`;

/** MR18: de vastgezette of afgeleide hoogte van het niveau onder de eerste steun (de eigenaar van zijn greep). */
function steunUitvoer(o: Ontwerp): ModuleUitvoer {
  const r = MODULAIR.bereken(o);
  const soorten = r.modulair?.steunen ?? [];
  const codes = new Set(soorten.flatMap((s) => s.codes));
  // MR18: de hoogte van niveau 1 van het eerste vak met steunen
  const niveau1 = doosMaten(o).vakken.find((v) => v.niveaus.length > 1)?.niveaus[0]?.hoogte;
  const deel = deelVan(
    { r, ids: soorten.map((s) => s.id) },
    // MR23: de richting staat in de samenvoeging (naar de wand toe)
    (id) => soorten.find((s) => plaatsId(s) === id)!.exemplaren[0]![0]!.richting,
    // MR23: de wand: de lange wand (achter, voor) of de korte wand (links, rechts) van de gastheer
    (id) => (["achter", "voor"].includes(soorten.find((s) => plaatsId(s) === id)!.exemplaren[0]![0]!.zijde) ? "B" : "C"),
  );
  return {
    karton: r.karton.filter((d) => codes.has(d.code)),
    // MR2: de steun is p lager dan de vloer van zijn niveau; de hoogte van het niveau is de eigenaar (ME1)
    afgeleid: niveau1 === undefined ? {} : { [MAAT_NIVEAU]: niveau1 },
    ...deel,
    beweging: [],
    // ME3: één greep per vak: de bovenkant van de steun (as y), eigenaar: de hoogte van het niveau eronder
    grepen: soorten.map((s) => ({ blok: s.exemplaren[0]![0]!.blok, as: "y" as const, eigenaar: MAAT_NIVEAU })),
    maatlijnen: [],
    meldingen: r.meldingen.filter((m) => STEUN.meldingen.some((x) => x.code === m.code)),
  };
}

function bakUitvoer(o: Ontwerp): ModuleUitvoer {
  const r = MODULAIR.bereken(o);
  const soorten = r.modulair?.bakken ?? [];
  const codes = new Set(soorten.flatMap((b) => [b.codes.A, b.codes.B, b.codes.C]));
  const eerste = soorten[0]?.exemplaren[0];
  const deel = deelVan({ r, ids: soorten.map((b) => b.id) }, () => [0, -1, 0]);
  const eigen = new Set(deel.blokken.map((b) => b.id));
  return {
    karton: r.karton.filter((d) => codes.has(d.code)),
    afgeleid: eerste ? { [MAAT_SPELING]: Math.max(eerste.speling.lengte, eerste.speling.breedte) } : {},
    // MR24: de bak zakt recht in zijn cel
    ...deel,
    // MR19: de beweging van de schuifbak (schuifweg) komt met de bediening (stap I)
    // LN2, V445 (0.9.5): een bak met een lade gaat omhoog (`bak.<pad>`, volgorde 1), met alleen zijn eigen blokken
    beweging: schuiven(r, soorten.flatMap((b) => b.exemplaren.map((e) => `${BAK_BEWEGING}${e.pad}`))).map((w) => (w.soort === "schuif" ? { ...w, schuif: { ...w.schuif, blokken: w.schuif.blokken.filter((id) => eigen.has(id)) } } : w)),
    grepen: [],
    maatlijnen: [],
    meldingen: r.meldingen.filter((m) => LOSSE_BAK.meldingen.some((x) => x.code === m.code)),
  };
}

/** MS5, ME2 (bouwplan 0.8.6, MU21): de speling van een dekseltje of klep per zijde; vrij te geven. */
export const MAAT_DEKSPELING = "dekSpeling";
/** GP4, MU21: de doorsnee en de hoogte van de knop; vrij te geven. */
export const MAAT_KNOP = { doorsnee: "knopDoorsnee", hoogte: "knopHoogte" } as const;
/** MS8: de speling van een lade per zijde (sl, het materiaalprofiel). */
export const MAAT_LADESPELING = "ladeSpeling";

/** MR29: een schuif van een module; AR3 (6): binnen de module sluit zij als eerste (1). */
// LN2, B5 (0.9.5): een lade in een losse bak (`naBak`) schuift pas als de bak boven is: volgorde 2
const schuiven = (r: TemplateResultaat, ids: string[]): ModuleUitvoer["beweging"] => (r.lades ?? []).filter((l) => ids.includes(l.id)).map((schuif) => ({ soort: "schuif" as const, schuif, volgorde: schuif.naBak ? 2 : 1 }));

/** DK1–DK10 (bouwplan 0.8.6): de vaste dekken (tussenbodem, dichte bovenkant). */
function dekUitvoer(o: Ontwerp): ModuleUitvoer {
  const r = MODULAIR.bereken(o);
  const dekken = r.modulair?.dekken ?? [];
  const codes = new Set(dekken.map((d) => d.code));
  const deel = deelVan(
    { r, ids: dekken.map((d) => d.id) },
    // DK10: het dek zakt op zijn drager
    () => [0, -1, 0],
    // DK10: lijm op de bovenkant van de drager: de plaat is het karton van de drager
    (id) => {
      const d = dekken.find((x) => `dekPlaatsen.${x.id}` === id)!;
      const blok = d.dragers[0] ?? d.blok;
      return r.karton.map((k) => k.code).filter((c) => blok.startsWith(c)).sort((a, b) => b.length - a.length)[0] ?? d.code;
    },
  );
  return { karton: r.karton.filter((d) => codes.has(d.code)), afgeleid: {}, ...deel, beweging: [], grepen: [], maatlijnen: [], meldingen: [] };
}

/** KP2–KP7, GP2, GP4 (bouwplan 0.8.6): de dekseltjes en kleppen. */
function klepUitvoer(o: Ontwerp): ModuleUitvoer {
  const r = MODULAIR.bereken(o);
  const soorten = r.modulair?.kleppen ?? [];
  // H27.25, SF2: de geleiders boven een schuifdeksel horen bij de module
  const codes = new Set(soorten.flatMap((k) => [k.code, ...(k.scharniersteun ? [k.scharniersteun.code] : []), ...(k.geleiders ? [k.geleiders.code] : [])]));
  // de beweging heet naar de soort: dekseltje, klep, vals (VZ4) of schuif (SF4), met het pad van de cel
  const BEWEGING = { los: "dekseltje", klep: "klep", vals: "vals", schuif: "schuif" } as const;
  const bewegingIds = soorten.flatMap((k) => k.exemplaren.map((e) => `${BEWEGING[k.soort]}.${e.pad}`));
  const naarWand: Record<Kant, [number, number, number]> = { achter: [0, 0, -1], voor: [0, 0, 1], links: [-1, 0, 0], rechts: [1, 0, 0] };
  const soortVan = (id: string) => soorten.find((k) => id.endsWith(`.${k.id}`))!;
  // SF2, SF4: een schuifdeksel schuift van de schuifkant naar binnen; zijn geleiders liggen op de wanden langs die richting
  const schuifKant = (id: string) => (soortVan(id).soort === "schuif" ? soortVan(id).exemplaren[0]!.vrij : undefined);
  const deel = deelVan(
    { r, ids: soorten.flatMap((k) => [k.id, ...(k.geleiders ? [k.geleiders.id] : [])]) },
    // KP2: het dekseltje zakt in zijn cel; KP4: de scharniersteun van de klep gaat naar de wand toe
    (id) => (soortVan(id).soort === "klep" ? naarWand[soortVan(id).kant ?? "achter"] : schuifKant(id) && id.startsWith("schuifPassen.") ? naarWand[TEGENOVER[schuifKant(id)!]] : [0, -1, 0]),
    // KP4, MR23: de wand van de scharniersteun: de lange wand (achter, voor) of de korte wand (links, rechts)
    (id) => (schuifKant(id) ? (["links", "rechts"].includes(schuifKant(id)!) ? "B" : "C") : ["achter", "voor"].includes(soortVan(id).kant ?? "achter") ? "B" : "C"),
  );
  const eerste = soorten[0];
  const knop = soorten.find((k) => k.knop)?.knop;
  return {
    karton: r.karton.filter((d) => codes.has(d.code)),
    // MS5: de speling per zijde (de pasregel 1,0); GP4: de knop
    afgeleid: { ...(eerste ? { [MAAT_DEKSPELING]: DEK_PAS.dekseltje } : {}), ...(knop ? { [MAAT_KNOP.doorsnee]: knop.doorsnee, [MAAT_KNOP.hoogte]: knop.hoogte } : {}) },
    ...deel,
    // MR29: het dekseltje schuift, de klep draait; AR3 (6): binnen de module sluiten zij als eerste (in de motor heeft
    // de klep volgorde 0: vóór het deksel of de kast)
    beweging: [
      ...schuiven(r, bewegingIds),
      ...(r.scharnieren ?? []).filter((s) => bewegingIds.includes(s.id)).map((s) => ({ soort: "scharnier" as const, scharnier: { ...s, volgorde: s.volgorde + 1 } })),
    ],
    grepen: [],
    maatlijnen: [],
    meldingen: r.meldingen.filter((m) => KLEP.meldingen.some((x) => x.code === m.code)),
  };
}

/**
 * LR1 (a), B1 (0.9.5): de Sieradendoos met een ruimte in de lade, zoals de gebruiker het doet: een bakje in de cel van
 * de lade (de lade krijgt een ruimte), twee vakken (Vakken op de lade), een bakje in het tweede vak.
 */
function ladeMetRuimte(): Ontwerp {
  const stap = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
    const n = pasToe(o, g, pad);
    if ("reden" in n) throw new Error(`LR1: het voorbeeld wordt geweigerd: ${n.reden}`);
    return n;
  };
  const een = stap(voorbeeld("sieradendoos"), { soort: "bak" }, "0.0.0/0.0.0");
  return stap(stap(een, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "0.0.0"), { soort: "bak" }, "0.0.0/0.1.0");
}

/** LN1 (0.9.5): de Naaidoos met een niveau in de bak van vak 1 en een lade rechts daarin (de lade in een losse bak). */
function ladeInBak(): Ontwerp {
  let o = voorbeeld("naaidoos");
  for (const g of [{ soort: "niveau" }, { soort: "lade", kant: "rechts" }] as Gereedschap[]) {
    const n = pasToe(o, g, "0.0.1/0.0.0");
    if ("reden" in n) throw new Error(`LN1: het voorbeeld wordt geweigerd: ${n.reden}`);
    o = n;
  }
  return o;
}

/**
 * LK1–LK3 (0.9.5): de doos van LK1: de lege basisdoos van binnen 160 × 123 × 132, één vak, niveaus 44, 44 en de rest, 3
 * lades voor (de ladeplanken en de bovenplaat LG). LK2, V453: dezelfde lades als de Ladekast O5 (Bi 160, D 125, n 3,
 * Hk 42) met hetzelfde ladevak: LB1, LV1, LZ1 (3×, 6×, 6×) en de buitenmaat 164 × 127 × 134 (tests/h27-095-boven.test.ts).
 */
function ladesBovenElkaar(): Ontwerp {
  const leeg = voorbeeld("leeg");
  const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
  let o: Ontwerp = { ...leeg, parameters: { ...leeg.parameters, Li: par(160), Wi: par(123), Hi: par(132) } };
  const stappen: [Gereedschap, string][] = [
    [{ soort: "niveau" } as Gereedschap, "0.0.0"],
    [{ soort: "niveau" } as Gereedschap, "0.0.1"],
    [{ soort: "hoogte", waarde: 44 } as Gereedschap, "0.0.0"],
    [{ soort: "hoogte", waarde: 44 } as Gereedschap, "0.0.1"],
    ...["0.0.0", "0.0.1", "0.0.2"].map((pad): [Gereedschap, string] => [{ soort: "lade", kant: "voor" } as Gereedschap, pad]),
  ];
  for (const [g, pad] of stappen) {
    const n = pasToe(o, g, pad);
    if ("reden" in n) throw new Error(`LK1: het voorbeeld wordt geweigerd: ${n.reden}`);
    o = n;
  }
  return o;
}

/** FP1–FP3 (0.9.5): de Sieradendoos met een frontplaat (standaard 3) en een knop erop (GP4). */
function ladeMetFrontplaat(): Ontwerp {
  let o = voorbeeld("sieradendoos");
  for (const g of [{ soort: "frontplaat" }, { soort: "greep", greep: "knop" }] as Gereedschap[]) {
    const n = pasToe(o, g, "0.0.0");
    if ("reden" in n) throw new Error(`FP1: het voorbeeld wordt geweigerd: ${n.reden}`);
    o = n;
  }
  return o;
}

/** LC1–LC9, GP1 (bouwplan 0.8.6): de lades in de cellen. */
function ladeUitvoer(o: Ontwerp): ModuleUitvoer {
  const r = MODULAIR.bereken(o);
  const soorten = r.modulair?.lades ?? [];
  // FP1 (0.9.5): ook de frontplaat (LF1 …), alleen als die er is
  const codes = new Set(soorten.flatMap((l) => [l.codes.B, l.codes.V, l.codes.Z, ...(l.codes.H ? [l.codes.H] : []), ...(l.codes.F ? [l.codes.F] : [])]));
  // LC1: de lade schuift door haar opening de cel in (tegen de kant in)
  const erin: Record<Kant, [number, number, number]> = { voor: [0, 0, -1], achter: [0, 0, 1], links: [1, 0, 0], rechts: [-1, 0, 0] };
  const knop = soorten.find((l) => l.knop)?.knop;
  const deel0 = deelVan({ r, ids: soorten.flatMap((l) => [l.id, ...(l.frontplaat ? [l.frontplaat.id] : [])]) }, (id) => erin[soorten.find((l) => id === `ladePassen${l.id === "lade" ? "" : `.${l.id}`}` || id.endsWith(`.${l.id}`))?.exemplaren[0]?.kant ?? soorten[0]!.exemplaren[0]!.kant]);
  // FP3 (0.9.5): frontplaat passen: de plaat wordt op het front van de lade gelijmd (de plaat LV of LH)
  const deel = { ...deel0, samen: deel0.samen.map((x) => (x.id.startsWith("frontplaatPassen") ? { ...x, plaat: soorten.find((l) => x.delen.includes(l.id))?.codes.V ?? soorten[0]!.codes.V } : x)) };
  const eigen = new Set(deel.blokken.map((b) => b.id));
  return {
    karton: r.karton.filter((d) => codes.has(d.code)),
    // MS8: de speling van de lade per zijde (sl)
    afgeleid: { ...(soorten.length ? { [MAAT_LADESPELING]: o.parameters.sl?.waarde ?? 1 } : {}), ...(knop ? { [MAAT_KNOP.doorsnee]: knop.doorsnee, [MAAT_KNOP.hoogte]: knop.hoogte } : {}) },
    ...deel,
    // LR3 (0.9.5): de inhoud van de ruimte van een lade (steunen, bakjes) schuift mee, maar hoort bij haar eigen module
    // (steun, losse bak): de beweging van de module lade noemt alleen haar eigen blokken (AR3 (6))
    beweging: schuiven(r, soorten.flatMap((l) => l.exemplaren.map((e) => e.pad))).map((w) => (w.soort === "schuif" ? { ...w, schuif: { ...w.schuif, blokken: w.schuif.blokken.filter((id) => eigen.has(id)) } } : w)),
    grepen: [],
    maatlijnen: [],
    meldingen: r.meldingen.filter((m) => LADE.meldingen.some((x) => x.code === m.code)),
  };
}

/** DT1–DT8, GP1 (bouwplan 0.8.6): de deurtjes in een buitenwand, met hun aanslag (DT5). */
function deurUitvoer(o: Ontwerp): ModuleUitvoer {
  const r = MODULAIR.bereken(o);
  const soorten = r.modulair?.deuren ?? [];
  const codes = new Set(soorten.flatMap((d) => [d.code, d.aanslag.code]));
  const draaien = soorten.flatMap((d) => d.exemplaren.map((e) => e.draai));
  const soortVan = (id: string) => soorten.find((d) => id.endsWith(`.${d.id}`))!;
  const kant = (id: string): Kant => soortVan(id).exemplaren[0]!.kant;
  // DT3: het deurtje komt van buiten in de opening; DT5: de aanslag van binnen tegen de wand
  const naarBinnen: Record<Kant, [number, number, number]> = { voor: [0, 0, -1], achter: [0, 0, 1], links: [1, 0, 0], rechts: [-1, 0, 0] };
  const naarWand: Record<Kant, [number, number, number]> = { voor: [0, 0, 1], achter: [0, 0, -1], links: [-1, 0, 0], rechts: [1, 0, 0] };
  const knop = soorten.find((d) => d.knop)?.knop;
  return {
    karton: r.karton.filter((d) => codes.has(d.code)),
    // GP4: de knop
    afgeleid: knop ? { [MAAT_KNOP.doorsnee]: knop.doorsnee, [MAAT_KNOP.hoogte]: knop.hoogte } : {},
    ...deelVan(
      { r, ids: soorten.flatMap((d) => [d.id, d.aanslag.id]) },
      (id) => (id.startsWith("aanslagPlaatsen.") ? naarWand : naarBinnen)[kant(id)],
      // DT4, DT5: de wand van de opening: de lange wand (voor, achter) of de korte wand (links, rechts)
      (id) => (["achter", "voor"].includes(kant(id)) ? "B" : "C"),
    ),
    // DT7, MR29: het deurtje draait naar buiten; AR3 (6): binnen de module sluit het als eerste
    beweging: (r.scharnieren ?? []).filter((s) => draaien.includes(s.id)).map((s) => ({ soort: "scharnier" as const, scharnier: { ...s, volgorde: s.volgorde + 1 } })),
    grepen: [],
    maatlijnen: [],
    meldingen: r.meldingen.filter((m) => DEURTJE.meldingen.some((x) => x.code === m.code)),
  };
}

/** H27.25, DH1: de Lege basisdoos met 2 vakken (2 : 1); het deurtje van vak 2 in het schot links, het draait in vak 1. */
const metDeurInSchot = (): Ontwerp => {
  const o = voorbeeld("leeg");
  return { ...o, modulair: { ...o.modulair!, ruimte: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 2 }, { aandeel: 1 }] }] }, inhoud: { "0.1": [{ dek: { soort: "vast" }, deur: { kant: "links", scharnier: "links", schot: true } }] } } } };
};

/** Een ander deurtje op één niveau van een voorbeeld (de Doos met luikjes met het scharnier rechts en een knop). */
const metDeur = (o: Ontwerp, sleutel: string, deur: Deur): Ontwerp => {
  const m = o.modulair!;
  const vak = m.ruimte.inhoud[sleutel]!;
  return { ...o, modulair: { ...m, ruimte: { ...m.ruimte, inhoud: { ...m.ruimte.inhoud, [sleutel]: vak.map((n, i) => (i === 0 ? { ...n, deur } : n)) } } } };
};

/** Een ander dek op één niveau van een voorbeeld (de Theedoos met een klep, MU16). */
const metDek = (o: Ontwerp, sleutel: string, dek: Dek): Ontwerp => {
  const m = o.modulair!;
  return { ...o, modulair: { ...m, ruimte: { ...m.ruimte, inhoud: { ...m.ruimte.inhoud, [sleutel]: [{ dek }] } } } };
};

/** Een voorbeeld dat een kader breekt (MR22): de app meldt het, met de remedie. */
const metNiveau1 = (o: Ontwerp, hoogte: number): Ontwerp => {
  const m = o.modulair!;
  const sleutel = Object.keys(m.ruimte.inhoud)[0]!;
  const vak = m.ruimte.inhoud[sleutel]!;
  return { ...o, modulair: { ...m, ruimte: { ...m.ruimte, inhoud: { ...m.ruimte.inhoud, [sleutel]: vak.map((n, i) => (i === 0 ? { ...n, hoogte: { waarde: hoogte, bron: "gebruiker" as const, status: "vastgezet" as const } } : n)) } } } };
};

/** H27, MR2, MR12, MR13, MR21, MR23: de steunen van één vak. */
export const STEUN: ModuleSoort<Ontwerp> = {
  id: "steun",
  naam: "module.steun",
  bereken: steunUitvoer,
  voorbeelden: [voorbeeld("naaidoos"), voorbeeld("schrijfdoos"), metNiveau1(voorbeeld("naaidoos"), 90)],
  begrippen: { [MAAT_NIVEAU]: { begrip: "hoogte", plaats: "binnen" } },
  teksten: ["beeld.steunLijm", "beeld.steunenLijm", "beeld.steunLijmFlappen", "beeld.steunenLijmFlappen", "beeld.steunPlaats", "beeld.steunenPlaats", "beeld.steunAan", "beeld.steunAanMeer", "beeld.steunFlappen",
    // DK4, K5 (bouwplan 0.8.6, stap L): steunen op een tussenbodem
    "beeld.steunPlaatsTb", "beeld.steunenPlaatsTb", "beeld.steunAanTb", "beeld.steunAanMeerTb", "huitleg.steunenBekleden", "huitleg.steunenBekledenLade",
    // DR2, DR5 (bouwplan 0.8.6): de richel
    "beeld.richelFlappen", "huitleg.richelsBekleden", "beeld.malPlaats", "beeld.richelOpMal", "beeld.richelsOpMal", "beeld.malWeg"],
  meldingen: [
    { code: "kader-niveaus", remedie: "weiger.niveaus.remedie" },
    { code: "kader-niveauhoogte", remedie: "weiger.niveauhoogte.remedie" },
    { code: "kader-vast", remedie: "melding.kader-vast.remedie" },
    // DR2 (bouwplan 0.8.6): de cel onder een richel is te laag
    { code: "kader-richel", remedie: "weiger.richel.remedie" },
    // H27.23, DI2, V303 (bouwplan 0.9, 0.9.2): een dikkere drager maakt de cel eronder smaller
    { code: "dikteCel", remedie: "melding.dikteCel.remedie" },
  ],
  tests: ["tests/h27-modulair.test.ts", "tests/h27-modules.test.ts"],
};

/** H27, MR4, MR5, MR16, MR19, MR20, MR21, MR24: de losse bak (ook de schuifbak en de bak in een bak). */
export const LOSSE_BAK: ModuleSoort<Ontwerp> = {
  id: "losseBak",
  naam: "module.losseBak",
  bereken: bakUitvoer,
  voorbeelden: [voorbeeld("naaidoos"), voorbeeld("schrijfdoos"), voorbeeld("bakInBak"), metNiveau1(voorbeeld("naaidoos"), 82), ladeInBak()],
  begrippen: { [MAAT_SPELING]: { begrip: "speling", plaats: "binnen" } },
  teksten: ["beeld.bakOpSteunen", "beeld.bakInVak", "beeld.bakPast", "beeld.schuifbakPast", "beeld.lusLijm", "beeld.lusLijmVolgende", "beeld.lusAan"],
  meldingen: [
    { code: "kader-bakken", remedie: "weiger.bakken.remedie" },
    { code: "kader-bakhoogte", remedie: "weiger.bakhoogte.remedie" },
    { code: "kader-vak", remedie: "weiger.vak.remedie" },
    // DR7 (bouwplan 0.8.6): een bak alleen op dragende schotten
    { code: "kantelen", remedie: "melding.kantelen.remedie" },
    // MR20, V39 (bouwplan 0.8.6): lussen onder een vast dek
    { code: "kader-lussen", remedie: "melding.kader-lussen.remedie" },
  ],
  tests: ["tests/h27-modulair.test.ts", "tests/h27-modules.test.ts", "tests/h27-095-bak.test.ts"],
};

/** H27, DK1–DK10 (bouwplan 0.8.6): het vaste dek: de tussenbodem en de dichte bovenkant. */
export const DEK: ModuleSoort<Ontwerp> = {
  id: "dek",
  naam: "module.dek",
  bereken: dekUitvoer,
  voorbeelden: [voorbeeld("sieradendoos"), metDek(voorbeeld("naaidoos"), "0.1", { soort: "vast" })],
  begrippen: {},
  teksten: ["beeld.dekLijm", "beeld.dekLijmRichels", "beeld.dekLijmSchotten", "beeld.dekLijmSchot", "samen.dekPlaatsen.uitlegTussen"],
  meldingen: [],
  tests: ["tests/h27-dek.test.ts", "tests/h27-bediening-g.test.ts"],
};

/** H27, LC1–LC9, GP1, GP4 (bouwplan 0.8.6): de lade in een cel (met lusje, halve maan of knop). */
export const LADE: ModuleSoort<Ontwerp> = {
  id: "lade",
  naam: "module.lade",
  bereken: ladeUitvoer,
  // LR1–LR3 (0.9.5): de Sieradendoos met een ruimte in de lade: twee vakken, in elk vak een bakje (LR1 a)
  // FP1–FP3 (0.9.5): de Sieradendoos met een frontplaat en een knop
  // LK1–LK3 (0.9.5): 3 lades boven elkaar aan de voorkant (ladeplanken en bovenplaat LG)
  voorbeelden: [voorbeeld("sieradendoos"), ladeMetRuimte(), ladeMetFrontplaat(), ladeInBak(), ladesBovenElkaar()],
  begrippen: { [MAAT_LADESPELING]: { begrip: "speling", plaats: "binnen" }, [MAAT_KNOP.doorsnee]: { begrip: "lengte" }, [MAAT_KNOP.hoogte]: { begrip: "y" } },
  teksten: ["beeld.ladeLoopt", "beeld.lusje", "beeld.lusjeDoor", "beeld.lusjeSnede", "beeld.lusjeVast", "beeld.knop"],
  meldingen: [
    { code: "kader-lade", remedie: "melding.kader-lade.remedie" },
    { code: "kader-ladeDeksel", remedie: "melding.kader-ladeDeksel.remedie" },
    // LR2, V448 (0.9.5): de inhoud van de lade past niet (één melding per lade)
    { code: "ladeInhoud", remedie: "melding.ladeInhoud.remedie" },
    // LR3, B1 (0.9.5): een ruimte én een vakindeling op één lade (uit een bestand)
    { code: "ladeVakindeling", remedie: "melding.ladeVakindeling.remedie" },
  ],
  tests: ["tests/h27-lade.test.ts", "tests/h27-bediening-g.test.ts", "tests/h27-095-ruimte.test.ts", "tests/h27-095-frontplaat.test.ts", "tests/h27-095-bak.test.ts", "tests/h27-095-boven.test.ts"],
};

/** H27, KP1–KP9, GP2, GP4 (bouwplan 0.8.6): het dekseltje en de klep (met lipje of knop). */
export const KLEP: ModuleSoort<Ontwerp> = {
  id: "klep",
  naam: "module.klep",
  bereken: klepUitvoer,
  // H27.25: met een klepstop (KT1), een valse bodem (VZ1) en een schuifdeksel (SF1)
  voorbeelden: [voorbeeld("theedoos"), metDek(voorbeeld("theedoos"), "0.1", { soort: "klep", greep: "knop" }), metDek(voorbeeld("luikjes"), "0.0", { soort: "klep", kant: "achter", klepstop: {} }), metDek(voorbeeld("leeg"), "0.0", { soort: "schuif" })],
  begrippen: { [MAAT_DEKSPELING]: { begrip: "speling", plaats: "binnen" }, [MAAT_KNOP.doorsnee]: { begrip: "lengte" }, [MAAT_KNOP.hoogte]: { begrip: "y" } },
  teksten: ["beeld.dekseltjeLeg", "beeld.dekseltjeLigt", "beeld.klepLijm", "beeld.klepPlaats", "beeld.klepAan", "beeld.lipjeLijm", "beeld.lipjePen", "beeld.knop", "beeld.vouwOverOnderrand"],
  meldingen: [
    { code: "kader-klep", remedie: "melding.kader-klep.remedie" },
    // H27.25, KT3, KT4, VZ1, SF1
    { code: "klepstopLus", remedie: "melding.klepstopLus.remedie" },
    { code: "kader-klepstopHoek", remedie: "melding.kader-klepstopHoek.remedie" },
    { code: "kader-valsNiveau", remedie: "melding.kader-valsNiveau.remedie" },
    { code: "kader-schuifKant", remedie: "melding.kader-schuifKant.remedie" },
  ],
  tests: ["tests/h27-klep.test.ts", "tests/h27-greep-f.test.ts", "tests/h27-beeld-f.test.ts", "tests/h27-bediening-g.test.ts"],
};

/** H27, DT1–DT8, GP1 (bouwplan 0.8.6): het deurtje in een buitenwand, met lipje of knop en zijn aanslag. */
export const DEURTJE: ModuleSoort<Ontwerp> = {
  id: "deurtje",
  naam: "module.deurtje",
  bereken: deurUitvoer,
  // H27.25: een valklep onder (VL1, VL2) en een deurtje in een schot (DH1)
  voorbeelden: [voorbeeld("luikjes"), metDeur(voorbeeld("luikjes"), "0.2", { kant: "voor", scharnier: "rechts", greep: "knop" }), metDeur(voorbeeld("luikjes"), "0.2", { kant: "voor", scharnier: "onder" }), metDeurInSchot()],
  begrippen: { [MAAT_KNOP.doorsnee]: { begrip: "lengte" }, [MAAT_KNOP.hoogte]: { begrip: "y" } },
  teksten: ["huitleg.deurtjeBuiten", "huitleg.deurtjeBinnen", "huitleg.aanslagBekleden", "beeld.lipjeLijm", "beeld.lipjePen", "beeld.knop"],
  meldingen: [
    { code: "kader-openingLaag", remedie: "weiger.openingLaag.remedie" },
    { code: "kader-openingSmal", remedie: "weiger.openingSmal.remedie" },
    { code: "kader-deurDeksel", remedie: "melding.kader-deurDeksel.remedie" },
    // H27.25, VL1, VL2, DH2, DH4
    { code: "klepValt", remedie: "melding.klepValt.remedie" },
    { code: "klepstopLus", remedie: "melding.klepstopLus.remedie" },
    { code: "kader-valklepSchot", remedie: "melding.kader-valklepSchot.remedie" },
    { code: "kader-deurSchotKruis", remedie: "melding.kader-deurSchotKruis.remedie" },
    { code: "kader-deurSchotCel", remedie: "melding.kader-deurSchotCel.remedie" },
    { code: "kader-deurLosseWand", remedie: "melding.kader-deurLosseWand.remedie" },
  ],
  tests: ["tests/h27-deurtje.test.ts", "tests/h27-bediening-g.test.ts"],
};

/** H27.25, LW1–LW4 (V330): de losse tussenwand met haar geleiders; zij gaat recht omhoog uit de doos (LW3). */
function losseWandUitvoer(o: Ontwerp): ModuleUitvoer {
  const r = MODULAIR.bereken(o);
  const soorten = r.modulair?.losseWanden ?? [];
  const codes = new Set(soorten.flatMap((w) => [w.code, w.geleiders.code]));
  const blok = (id: string) => r.blokken.find((b) => b.id === id);
  // de wanden met de geleiders: aan de einden van de losse wand (richting lengte: links en rechts, C; breedte: B)
  const plaat = (samen: string) => {
    const w = soorten.find((x) => samen.endsWith(`.${x.id}`))!;
    const b = blok(w.exemplaren[0]!.blok)!;
    return b.max[0] - b.min[0] > b.max[2] - b.min[2] ? "C" : "B";
  };
  return {
    karton: r.karton.filter((k) => codes.has(k.code)),
    afgeleid: {},
    // GL1: de geleiders gaan tegen de wand; LW3: de wand zakt van boven in de sleuven
    ...deelVan({ r, ids: soorten.flatMap((w) => [w.id, w.geleiders.id]) }, (id) => (id.startsWith("losseWandPassen.") ? [0, -1, 0] : plaat(id) === "C" ? [-1, 0, 0] : [0, 0, -1]), plaat),
    beweging: (r.lades ?? []).filter((l) => l.id.startsWith("losseWand.")).map((l) => ({ soort: "schuif" as const, schuif: l, volgorde: 1 })),
    grepen: [],
    maatlijnen: [],
    meldingen: r.meldingen.filter((m) => LOSSE_WAND.meldingen.some((x) => x.code === m.code)),
  };
}

/** De Lege basisdoos met 2 rijen en de losse wand ertussen (LW1). */
const metLosseWand = (richting: "lengte" | "breedte"): Ontwerp => {
  const o = voorbeeld("leeg");
  return { ...o, modulair: { ...o.modulair!, ruimte: { vakindeling: { richting, methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: {}, losseWanden: [0] } } };
};

/** H27.25, LW1–LW4 (V330): de losse tussenwand. */
export const LOSSE_WAND: ModuleSoort<Ontwerp> = {
  id: "losseWand",
  naam: "module.losseWand",
  bereken: losseWandUitvoer,
  voorbeelden: [metLosseWand("lengte"), metLosseWand("breedte")],
  begrippen: {},
  teksten: ["band.lusjeLint"],
  meldingen: [
    { code: "kader-losseWandKruis", remedie: "melding.kader-losseWandKruis.remedie" },
    { code: "kader-losseWandSchot", remedie: "melding.kader-losseWandSchot.remedie" },
    { code: "kader-losseWandDrager", remedie: "melding.kader-losseWandDrager.remedie" },
  ],
  tests: ["tests/h27-093-kern.test.ts"],
};

/** MD18 (bouwplan 0.8.7): de hoogte en de speling van een inzet; vrij te geven. */
export const MAAT_INZET = { hoogte: "inzetHoogte", speling: "inzetSpeling" } as const;

/** Een voorbeeld met een gereedschap op een cel (zoals de gebruiker het doet, MU34). */
const metGereedschap = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const n = pasToe(o, g, pad);
  if ("reden" in n) throw new Error(`H29: het voorbeeld wordt geweigerd: ${n.reden}`);
  return n;
};
const FLES: Uitsnede = { vorm: "rechthoek", x: 99, y: 64, l: 122, b: 42, soort: "open" };

/** H29, IZ1, IZ3, IZ9, IZ14, IZ16 (bouwplan 0.8.7): de inzetten. AR3 (1): geen karton, wel vouwkarton. */
function inzetUitvoer(o: Ontwerp): ModuleUitvoer {
  const r = MODULAIR.bereken(o);
  const soorten = r.modulair?.inzetten ?? [];
  const eerste = soorten[0];
  // IZ14: de inzet gaat recht omhoog uit de cel; erin: recht omlaag
  const deel = deelVan({ r, ids: soorten.map((z) => z.id) }, () => [0, -1, 0]);
  return {
    karton: [],
    vouwkarton: r.vouwkarton ?? [],
    afgeleid: eerste ? { [MAAT_INZET.hoogte]: eerste.maten.hoogte, [MAAT_INZET.speling]: eerste.maten.speling } : {},
    ...deel,
    beweging: [],
    grepen: [],
    maatlijnen: [],
    meldingen: r.meldingen.filter((m) => INZET.meldingen.some((x) => x.code === m.code)),
  };
}

/** H29 (bouwplan 0.8.7): de gevouwen inzet. `proef` tot stap F (MU34–MU45). */
export const INZET: ModuleSoort<Ontwerp> = {
  id: "inzet",
  naam: "module.inzet",
  bereken: inzetUitvoer,
  voorbeelden: [
    metGereedschap(voorbeeld("leeg"), { soort: "inzet" }, "0.0.0"),
    metGereedschap(metGereedschap(voorbeeld("leeg"), { soort: "inzet" }, "0.0.0"), { soort: "uitsnedes", uitsnedes: [FLES] }, "0.0.0"),
  ],
  begrippen: { [MAAT_INZET.hoogte]: { begrip: "hoogte", plaats: "binnen" }, [MAAT_INZET.speling]: { begrip: "speling", plaats: "binnen" } },
  teksten: ["hkop.inzet", "huitleg.inzet", "beeld.inzetOmtrek", "beeld.inzetUitsnede", "beeld.inzetUitsnedes", "beeld.inzetRillen", "beeld.inzetLippen", "beeld.inzetVouwen", "beeld.inzetLijmlippen", "beeld.inzetOmdraaien", "beeld.inzetInVak", "beeld.inzetInVakken", "beeld.inzetControle", "beeld.inzetVoorwerp", "beeld.inzetVoorwerpen", "rolkort.inzet", "rolkort.voorwerp", "rolkort.lijmlip", "symbool.ril", "stuklijst.vouwkarton", "stuklijst.vouwkartonDeel", "legenda.vouwkarton"],
  meldingen: (["inzetPlateau", "inzetLaag", "inzetHoog", "inzetVoorwerp", "inzetRand", "inzetOverlap", "inzetAfstand", "inzetStraal", "inzetVel", "inzetLooprichting", "inzetSmal"] as const).map((c) => ({ code: `kader-${c}`, remedie: `melding.kader-${c}.remedie` })),
  tests: ["tests/h29-inzet.test.ts", "tests/h29-inzet-module.test.ts"],
};

/** H27.27, BE3 (0.9.4): de speling rond het voorwerp en de bovenkant van het plateau; vrij te geven (B15). */
export const MAAT_PLATEAU = { speling: "plateauSpeling", hoogte: "plateauHoogte" } as const;

/**
 * H27.27, BE1–BE5 (0.9.4): het plateau van grijsbord in een cel, op steunen rondom (de steunen zijn van de module steun:
 * hun samenvoeging gaat vooraf). Het plateau gaat recht omhoog uit de cel; erin: recht omlaag (los, zoals de inzet).
 */
function plateauUitvoer(o: Ontwerp): ModuleUitvoer {
  const r = MODULAIR.bereken(o);
  const soorten = r.modulair?.plateaus ?? [];
  const eerste = soorten[0];
  const codes = new Set(soorten.flatMap((z) => [z.codes.vol, z.codes.gat].filter((c): c is string => !!c)));
  return {
    karton: r.karton.filter((k) => codes.has(k.code)),
    afgeleid: eerste ? { [MAAT_PLATEAU.speling]: eerste.maten.speling, [MAAT_PLATEAU.hoogte]: eerste.maten.P } : {},
    ...deelVan({ r, ids: soorten.map((z) => z.id) }, () => [0, -1, 0]),
    beweging: (r.lades ?? []).filter((l) => l.id.startsWith("plateau.")).map((l) => ({ soort: "schuif" as const, schuif: l, volgorde: 1 })),
    grepen: [],
    maatlijnen: [],
    meldingen: r.meldingen.filter((m) => PLATEAU.meldingen.some((x) => x.code === m.code)),
  };
}

/** De Naaidoos, vak 2, met een plateau met het flesje (het voorbeeld van 27.27). */
const metPlateau = (type: "bed" | "door", lagen: 1 | 2 | 3): Ontwerp => metGereedschap(voorbeeld("naaidoos"), { soort: "plateau", type, lagen, voorwerp: STANDAARD_VOORWERPEN[0]! }, "0.1.0");

/** H27.27, BE1–BE5 (0.9.4): het plateau van grijsbord met een bed of een gat door. `proef` tot de bediening klaar is (stap D). */
export const PLATEAU: ModuleSoort<Ontwerp> = {
  id: "plateau",
  naam: "module.plateau",
  bereken: plateauUitvoer,
  voorbeelden: [metPlateau("bed", 3), metPlateau("door", 3), metPlateau("door", 1)],
  begrippen: { [MAAT_PLATEAU.speling]: { begrip: "speling", plaats: "binnen" }, [MAAT_PLATEAU.hoogte]: { begrip: "hoogte", plaats: "binnen" } },
  teksten: ["lid.plateau", "deel.modulair.PV#", "deel.modulair.PG#", "vlak.plateau.boven", "vlak.plateau.bedvel", "vlak.plateau.onderzijde"],
  meldingen: (["plateauCel", "plateauHoog", "plateauLagen", "plateauGat"] as const).map((c) => ({ code: `kader-${c}`, remedie: `melding.kader-${c}.remedie` })),
  tests: ["tests/h27-094-plateau.test.ts"],
};
