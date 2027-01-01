// H27, 27.35 (0.9.12, hoofdstuk 8 van het plan; FA10, BO3): de voorbeelden met een eigen opbouw. Alleen gegevens: elk
// voorbeeld maakt een ontwerp uit het kale voorbeeld van de vorm. Nieuwe voorbeelden werken met boren (BO3). Zij staan
// buiten de basislijn van de meetlat tot de gebruiker ze goedkeurt (FA11).
import type { Sleutel } from "../../../i18n";
import { voorbeeldRomp } from "../../kern/modulair/voorbeeld-rompen";
import type { Ruimte } from "../../kern/modulair/boom";
import type { Ontwerp } from "../../kern/ontwerp";
import { zetEronder } from "./eronder";
import { metOpbouw, ROMP_LINKS, ROMP_RECHTS, STANDAARD_OPBOUW, vrijeNaam, type Opbouw } from "./opbouw";

/** FA10, FA37: een voorbeeld met een eigen opbouw: voor de tests en de matrix, en (SJABLONEN_OPBOUW) als sjabloon in de app. */
export interface VoorbeeldOpbouw {
  id: string;
  naam: Sleutel;
  ontwerp: () => Ontwerp;
}

/** Het kale voorbeeld van de vorm met andere binnenmaten van de doos, een andere hoogte van de bakken en een opbouw; BO3: boren. */
export function metMaten(maten: { Li: number; Wi: number; Hi: number; hb: number }, opbouw: Opbouw): Ontwerp {
  const kaal = voorbeeldRomp("zwenk");
  const p = kaal.parameters;
  const o: Ontwerp = {
    ...kaal,
    parameters: { ...p, Li: { ...p.Li!, waarde: maten.Li }, Wi: { ...p.Wi!, waarde: maten.Wi }, Hi: { ...p.Hi!, waarde: maten.Hi } },
    modulair: { ...kaal.modulair!, zwenk: { hb: maten.hb, gaten: "boren" } },
  };
  return metOpbouw(o, opbouw);
}

/** De standaardboom met een vaste middenbak (KL1, ZO3); `Li`: haar lengte vastgezet (ZO4; zonder: 56). */
function metMiddenbak(Li?: number): Opbouw {
  const ob = structuredClone(STANDAARD_OPBOUW) as Opbouw;
  ob.knopen.r1 = { plaats: { op: "midden" }, koppeling: { soort: "vast" }, ...(Li !== undefined ? { maten: { Li } } : {}) };
  return ob;
}

/** Eén rij met n gelijke vakken naast elkaar (langs de lengte). */
const rij = (n: number): Ruimte => ({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: Array.from({ length: n }, () => ({ aandeel: 1 })) }] }, inhoud: {} }) as Ruimte;
/** Twee rijen achter elkaar (een doorlopend schot over de lengte), elk met n vakken. */
const tweeRijen = (n: number): Ruimte => ({ vakindeling: { richting: "breedte", methode: "doorlopend", rijen: [0, 1].map(() => ({ aandeel: 1, vakken: Array.from({ length: n }, () => ({ aandeel: 1 })) })) }, inhoud: {} }) as Ruimte;
/** Het ontwerp met een andere indeling van de doos en van de rompen op de rand. */
function metRuimtes(o: Ontwerp, doos: Ruimte, rompen: Record<string, Ruimte>): Ontwerp {
  return { ...o, modulair: { ...o.modulair!, ruimte: doos, rompen: { ...(o.modulair!.rompen ?? {}), ...Object.fromEntries(Object.entries(rompen).map(([naam, ruimte]) => [naam, { ...(o.modulair!.rompen?.[naam] ?? {}), ruimte }])) } } };
}

/** Doos 6 zonder modules: de doos, de middenbak en de twee zwenkbakken, leeg (voor de tests van de opbouw zelf). */
export const doos6Kaal = (): Ontwerp => metMaten({ Li: 300, Wi: 150, Hi: 60, hb: 60 }, metMiddenbak());

/** Hoofdstuk 8: doos 6: een doos van 300 × 150 × 60 met een middenbak (56 lang) en twee zwenkbakken van 60 hoog. */
export const doos6 = (): Ontwerp =>
  metRuimtes(doos6Kaal(), rij(3), {
    // MO3: de middenbak met het handvatschot over de lengte en een dwarsschot
    r1: { ...tweeRijen(2), handvat: { schot: 0 } },
    [ROMP_LINKS]: rij(2),
    [ROMP_RECHTS]: rij(2),
  });

/** Hoofdstuk 8: doos 2: een doos van 320 × 140 × 70 met een middenbak van 76 lang en twee zwenkbakken van 60 hoog (FA20:
 * bij 45 had het lint van de klepstop te weinig ruimte, `klepstopLus`). */
export const doos2 = (): Ontwerp =>
  metRuimtes(
    metMaten({ Li: 320, Wi: 140, Hi: 70, hb: 60 }, metMiddenbak(76)),
    // MO4: in het middelste vak (80) een lade naar voren, onder de middenbak
    { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1, vastMm: 80 }, { aandeel: 1 }] }] }, inhoud: { "0.1": [{ dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } }] } } as Ruimte,
    {
      r1: { ...tweeRijen(1), handvat: { schot: 0 } },
      // MO2, FA7: een klep op elke zwenkbak; de klepstop komt er vanzelf bij
      [ROMP_LINKS]: { ...rij(1), inhoud: { "0.0": [{ dek: { soort: "klep" } }] } } as Ruimte,
      [ROMP_RECHTS]: { ...rij(1), inhoud: { "0.0": [{ dek: { soort: "klep" } }] } } as Ruimte,
    },
  );

/**
 * Hoofdstuk 8, KL1–KL3: de doos met uitneembare bak: een doos van 240 × 150 × 60 met een vaste middenbak, links een
 * losse romp op de rand (zonder armen, KL2) en rechts een zwenkbak aan een armstel ketting.
 */
export const uitneembaar = (): Ontwerp =>
  metMaten({ Li: 240, Wi: 150, Hi: 60, hb: 40 }, {
    knopen: {
      r1: { plaats: { op: "midden" }, koppeling: { soort: "vast" } },
      r2: { plaats: { op: "links" }, koppeling: { soort: "los" } },
      [ROMP_RECHTS]: { plaats: { op: "rechts" }, koppeling: { soort: "zwenk", armstel: "a2" } },
    },
    armstellen: { a2: { soort: "ketting" } },
  });

/** OB8, MO5: een ladevak van 320 × 150 × 42 onder een doos van 320 × 150 × 40 met een middenbak en twee zwenkbakken van 40 hoog (doos 4, één laag). */
export const ladevakOnder = (): Ontwerp => zetEronder(metMaten({ Li: 320, Wi: 150, Hi: 40, hb: 40 }, metMiddenbak()), "ladevak");

/** OB8, MO5, LK1: een ladekast van 360 × 180 × 130 met 3 rijen lades onder een doos van 360 × 180 × 40, met dezelfde bakken (doos 5, één laag). */
export const ladekastOnder = (): Ontwerp => zetEronder(metMaten({ Li: 360, Wi: 180, Hi: 40, hb: 40 }, metMiddenbak()), "ladekast");
/**
 * Hoofdstuk 8, AT8, FA5: het proefstuk van de trap: een onderbak van 240 × 120 × 50 met één trap van 3 bakjes van 30 hoog,
 * zonder kap. De strips hebben 2 lagen en splitpennen van 3 (BO2).
 */
export const proefstukTrap = (): Ontwerp =>
  metMaten({ Li: 240, Wi: 120, Hi: 50, hb: 30 }, {
    knopen: Object.fromEntries(["r1", "r2", "r3"].map((n) => [n, { plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: "a1" } }])),
    armstellen: { a1: { soort: "trap" } },
  });

/**
 * Hoofdstuk 8, SA1–SA5, AT1: doos 1 en 3: een onderbak van 260 × 180 × 60 met een trap van 3 bakjes van 30 hoog onder een kap van twee
 * schalen, met het handvat en twee sluitingen (pen en lus). De strips liggen onder de kap binnen de wand van de onderbak: het been van de
 * splitpen gaat door de strip, een vulring en de wand en is daarom 15 in plaats van 12 (BO5).
 */
export const doos1 = (): Ontwerp => {
  const o = metMaten({ Li: 260, Wi: 180, Hi: 60, hb: 30 }, {
    knopen: {
      ...Object.fromEntries(["r1", "r2", "r3"].map((n) => [n, { plaats: { op: "heleRand" as const }, koppeling: { soort: "zwenk" as const, armstel: "a1" } }])),
      r4: { soort: "schaal", plaats: { rand: "voor" }, koppeling: { soort: "scharnier" } },
      r5: { soort: "schaal", plaats: { rand: "achter" }, koppeling: { soort: "scharnier" } },
    },
    armstellen: { a1: { soort: "trap" } },
    kap: { handvat: true },
  });
  return { ...o, modulair: { ...o.modulair!, zwenk: { ...o.modulair!.zwenk!, been: 15 } } };
};

/** Hoofdstuk 8: doos 4: een ladevak van 42 hoog met één lade onder de doos met een middenbak en 2 × 2 zwenkbakken (OB8, ZO6). */
export const doos4 = (): Ontwerp => zetEronder(doos4Boven(), "ladevak");

/** Hoofdstuk 8: doos 5: een ladekast van 130 hoog met 3 rijen lades onder de doos met een middenbak en 2 × 3 zwenkbakken: 5 lagen, 0 tot en met 4 (OB3, OB8, ZO7). */
export const doos5 = (): Ontwerp => zetEronder(doos5Boven(), "ladekast");

export const VOORBEELDEN_OPBOUW: VoorbeeldOpbouw[] = [
  { id: "doos6", naam: "opbouw.voorbeeld.doos6", ontwerp: doos6 },
  { id: "doos2", naam: "opbouw.voorbeeld.doos2", ontwerp: doos2 },
  { id: "uitneembaar", naam: "opbouw.voorbeeld.uitneembaar", ontwerp: uitneembaar },
  { id: "doos4", naam: "opbouw.voorbeeld.doos4", ontwerp: doos4 },
  { id: "doos5", naam: "opbouw.voorbeeld.doos5", ontwerp: doos5 },
  { id: "proefstuk", naam: "opbouw.voorbeeld.proefstuk", ontwerp: proefstukTrap },
  { id: "doos1", naam: "opbouw.voorbeeld.doos1", ontwerp: doos1 },
];

/** FA37: de zes sjablonen van het scherm Sjablonen, in volgorde: elk voorbeeld zonder het proefstuk van de trap (dat blijft voor de tests en de matrix). */
export const SJABLONEN_OPBOUW: VoorbeeldOpbouw[] = VOORBEELDEN_OPBOUW.filter((v) => v.ontwerp !== proefstukTrap);

/**
 * ZO6, ZO7: de opbouw met nog `extra` lagen zwenkbakken op elke zwenkbak van de doos, elk aan een eigen armstel ketting.
 * `korter`: zoveel korter dan de bak eronder. `breedte` (AK7): de breedte van alle armen; ontbreekt: 15. De namen (GG2), na een
 * middenbak r1: r2 links en r3 rechts op laag 2, r4 en r5 op laag 3.
 */
export function metLagen(ob: Opbouw, extra: number, korter = 0, breedte?: number): Opbouw {
  const uit = structuredClone(ob) as Opbouw;
  let onder = [ROMP_LINKS, ROMP_RECHTS];
  for (let laag = 0; laag < extra; laag++) {
    onder = onder.map((ouder) => {
      const naam = vrijeNaam(Object.keys(uit.knopen), "r");
      const armstel = vrijeNaam(Object.keys(uit.armstellen ?? {}), "a");
      uit.knopen[naam] = { ouder, plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel }, ...(korter ? { korter } : {}) };
      uit.armstellen = { ...uit.armstellen, [armstel]: { soort: "ketting" } };
      return naam;
    });
    // BD5: links en rechts zijn ook per laag gekoppeld
    const [links, rechts] = onder as [string, string];
    uit.knopen[links]!.gelijkAan = rechts;
    uit.knopen[rechts]!.gelijkAan = links;
  }
  if (breedte !== undefined) for (const a of Object.values(uit.armstellen ?? {})) a.breedte = breedte;
  return uit;
}

/**
 * AK4, BO5 (voorlopig): de armen zijn 14 breed in doos 4 en 12 in doos 5. Met de standaard 15 raakt de hoek van een arm van
 * laag 1 net een arm van laag 2: die armen liggen dan 4,4 verder naar buiten en vragen een been van 17. Met deze breedte
 * liggen alle armen in één vlak en is het been van 12 (BO2) lang genoeg.
 */
const ARM_DOOS4 = 14;
const ARM_DOOS5 = 12;
const metKlep = (n: number): Ruimte => ({ ...rij(n), inhoud: Object.fromEntries(Array.from({ length: n }, (_, i) => [`0.${i}`, [{ dek: { soort: "klep" } }]])) }) as Ruimte;

/**
 * Hoofdstuk 8, ZO6: doos 4 zonder het ladevak eronder: een doos van 320 × 150 × 40 op voetjes met een vaste middenbak en
 * 2 × 2 zwenkbakken van 40 hoog; de bovenste met een klep (MO2).
 */
export function doos4Boven(): Ontwerp {
  const o = metRuimtes(metMaten({ Li: 320, Wi: 150, Hi: 40, hb: 40 }, metLagen(metMiddenbak(), 1, 0, ARM_DOOS4)), rij(3), { r2: metKlep(1), r3: metKlep(1) });
  return { ...o, modulair: { ...o.modulair!, voetjes: { soort: "blokjes" } } };
}

/**
 * Hoofdstuk 8, ZO7: doos 5 zonder de ladekast eronder: een doos van 360 × 180 × 40 met een vaste middenbak met een
 * dekseltje en 2 × 3 zwenkbakken van 40 hoog; elke hogere bak 15 korter dan de bak eronder, elk met vakken.
 */
export const doos5Boven = (): Ontwerp =>
  metRuimtes(metMaten({ Li: 360, Wi: 180, Hi: 40, hb: 40 }, metLagen(metMiddenbak(), 2, 15, ARM_DOOS5)), rij(3), {
    r1: { ...rij(1), inhoud: { "0.0": [{ dek: { soort: "los" } }] } } as Ruimte,
    ...Object.fromEntries([ROMP_LINKS, ROMP_RECHTS].map((n) => [n, tweeRijen(3)])),
    ...Object.fromEntries(["r2", "r3"].map((n) => [n, tweeRijen(2)])),
    ...Object.fromEntries(["r4", "r5"].map((n) => [n, rij(2)])),
  });
