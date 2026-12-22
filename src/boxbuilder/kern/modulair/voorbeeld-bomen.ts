// H27 (27.13), bouwplan 0.8.5, 3.5: de vier voorbeelden van de modulaire doos als gegevens (maten en boom).
// Alleen gegevens: geen import van de templates (bouw.ts leest dit bestand voor zijn presets).
import { gelijkeIndeling } from "../bouwstenen/vakindeling";
import type { Parameter, Sluiting } from "../ontwerp";
import type { Uitsnede } from "../bouwstenen/inzet";
import { leesSvgPad, svgVeelhoek } from "../svgpad";
import { legeRuimte, type Modulair } from "./boom";

const vast = (waarde: number): Parameter => ({ waarde, bron: "template", status: "vastgezet" });
/** VN2 (stap J): de vensters van de Doos met venster: het dek − 20 rondom (de klep 96 × 115). */
const VENSTER_A = { x: 20, y: 20, l: 56, b: 75, folie: true };
const VENSTER_B = { x: 20, y: 20, l: 56, b: 75 };

/**
 * Hotfix 0.9.1, SV11 g (MT55): de vorm van de kaart "Inzet met eigen vorm": een sleutel van 127 × 44 mm, zelf getekend
 * als SVG (dezelfde tekst staat in tests/fixtures/svg/sleutel.svg en docs/0.9.1/sleutel.svg). Hij gebruikt de commando's
 * M, H, V, Q, A en Z: de ring is een boog, de kraag twee kwadratische curven, de baard rechte lijnen met tanden van 6.
 */
export const SLEUTEL_SVG = {
  d: "M46.17 19 H54 Q58 13 62 19 H124 A6 6 0 0 1 124 31 H120 V44 H114 V38 H108 V44 H102 V38 H96 V31 H62 Q58 37 54 31 H46.17 A22 22 0 1 1 46.17 19 Z",
  width: "130mm",
  height: "50mm",
  viewBox: "0 0 130 50",
} as const;

/** SV5, SV6: de sleutel ingelezen en geplaatst zoals "Plaatsen" het doet (svgUitsnede): op zijn echte maat, in (x, y). */
function sleutel(): Uitsnede {
  const r = leesSvgPad(SLEUTEL_SVG);
  if (!r.ok) throw new Error(`SV11 g: de sleutel is geweigerd (${r.weigering.reden})`);
  const v = svgVeelhoek(r.waarde, r.waarde.breedte * (r.waarde.mmPerEenheid ?? 1));
  if (!v.ok) throw new Error(`SV11 g: de sleutel is geweigerd (${v.weigering.reden})`);
  // SV6: zoals "Plaatsen" in de editor (`svgUitsnede`; de test in h29-svgpad-uitvoer vergelijkt ze): in het midden
  // van het plateau van de Lege basisdoos (IZ3: 198 × 128), de punten op 0,01. Hier zonder import (alleen gegevens).
  const r2 = (n: number) => Math.round(n * 100) / 100 + 0;
  const p = v.waarde.punten;
  const maat = (i: 0 | 1) => r2(Math.max(...p.map((q) => q[i])) - Math.min(...p.map((q) => q[i])));
  return { vorm: "veelhoek", x: 99, y: 64, l: maat(0), b: maat(1), soort: "open", punten: p.map(([px, py]) => [r2(px), r2(py)] as [number, number]), naam: "Sleutel", bron: "svg" };
}

export interface Voorbeeld {
  /** De binnenmaat van de basisdoos. */
  invoer: { Li: number; Wi: number; Hi: number };
  modulair: Modulair;
  /** De kaart in het hoofdmenu (MU12); "Bak in bak" is alleen een test. */
  kaart: boolean;
  /** Bouwplan 0.9, MT55 (ronde 0.9.0): de sluiting van de basis magneet (PN1, MF1). Ontbreekt: de magneten van MG1. */
  sluiting?: Sluiting;
  /**
   * Bouwplan 0.9, MT55 (ronde 0.9.2; H27.23, TG2): de kale kanten met kraftpapier: het vlak krijgt geen papier en het
   * ontwerp de keuze "Tegenkasjeren" (`Ontwerp.tegenkasjeren`, V308).
   */
  tegenkasjeren?: string[];
}

/** De losse bak van de Naaidoos: lussen aan (MR20). */
const naaidoos = (bak: Modulair["ruimte"]): Modulair => ({
  basis: "scharnier",
  ruimte: {
    vakindeling: gelijkeIndeling("lengte", [2]),
    // vak 1: niveau 1 van 48, niveau 2 met een losse bak met lussen
    inhoud: { "0.0": [{ hoogte: vast(48) }, { drager: "kort", module: { soort: "bak", lussen: true, ruimte: bak } }] },
  },
});

export const VOORBEELDEN = {
  /** Lege basisdoos: bak 200 × 130 × 70, één vak. */
  leeg: { invoer: { Li: 200, Wi: 130, Hi: 70 }, modulair: { basis: "bak", ruimte: legeRuimte() }, kaart: true },
  /** Naaidoos: scharnierdoos 240 × 150 × 100, 2 vakken. */
  naaidoos: { invoer: { Li: 240, Wi: 150, Hi: 100 }, modulair: naaidoos(legeRuimte()), kaart: true },
  /** Schrijfdoos: scharnierdoos 280 × 120 × 70, één vak, niveau 1 van 36 (V13), op niveau 2 een schuifbak met 2 vakken. */
  schrijfdoos: {
    invoer: { Li: 280, Wi: 120, Hi: 70 },
    modulair: {
      basis: "scharnier",
      ruimte: { vakindeling: gelijkeIndeling("lengte", [1]), inhoud: { "0.0": [{ hoogte: vast(36) }, { drager: "lang", module: { soort: "bak", schuif: true, lussen: false, ruimte: legeRuimte(gelijkeIndeling("lengte", [2])) } }] } },
    },
    kaart: true,
  },
  /** Bak in bak (alleen test): de Naaidoos, met in de losse bak 2 rijen en in één vak een kleinere bak met 2 vakken. */
  bakInBak: {
    invoer: { Li: 240, Wi: 150, Hi: 100 },
    modulair: naaidoos({ vakindeling: gelijkeIndeling("lengte", [1, 1]), inhoud: { "1.0": [{ module: { soort: "bak", lussen: false, ruimte: legeRuimte(gelijkeIndeling("lengte", [2])) } }] } }),
    kaart: false,
  },
  /**
   * Sieradendoos (bouwplan 0.8.6, MU26, K9, V34): scharnierdoos 260 × 160 × 110, één vak; niveau 1 van 42 met een lade
   * voor (LC1–LC9, greep lusje) onder een tussenbodem; niveau 2 een losse bak met 3 vakken. Een kaart sinds stap G.
   */
  sieradendoos: {
    invoer: { Li: 260, Wi: 160, Hi: 110 },
    modulair: {
      basis: "scharnier",
      ruimte: {
        vakindeling: gelijkeIndeling("lengte", [1]),
        inhoud: { "0.0": [{ hoogte: vast(42), module: { soort: "lade", kant: "voor" }, dek: { soort: "vast" } }, { module: { soort: "bak", lussen: true, ruimte: legeRuimte(gelijkeIndeling("lengte", [3])) } }] },
      },
    },
    kaart: true,
  },
  /**
   * Theedoos (bouwplan 0.8.6, MU26, K9, V34): bak met deksel 240 × 90 × 70; 3 vakken naast elkaar, elk met een
   * dekseltje met lipje (KP2, GP2). Een kaart sinds stap G.
   */
  theedoos: {
    invoer: { Li: 240, Wi: 90, Hi: 70 },
    modulair: {
      basis: "bak",
      deksel: true,
      ruimte: { vakindeling: gelijkeIndeling("lengte", [3]), inhoud: { "0.0": [{ dek: { soort: "los" } }], "0.1": [{ dek: { soort: "los" } }], "0.2": [{ dek: { soort: "los" } }] } },
    },
    kaart: true,
  },
  /**
   * Doos met luikjes (bouwplan 0.8.6, MU26, K4, K9, V35, V90): bak 240 × 90 × 70 zonder deksel, 3 vakken; vak 1 een klep
   * (scharnier achter, KP3), vak 2 open, vak 3 een dichte bovenkant op steunen links en rechts (drager lang) met een
   * deurtje voor, scharnier links (DT1–DT8). Een kaart sinds stap J.
   */
  luikjes: {
    invoer: { Li: 240, Wi: 90, Hi: 70 },
    modulair: {
      basis: "bak",
      ruimte: {
        vakindeling: gelijkeIndeling("lengte", [3]),
        inhoud: { "0.0": [{ dek: { soort: "klep" } }], "0.2": [{ dek: { soort: "vast", drager: "lang" }, deur: { kant: "voor", scharnier: "links" } }] },
      },
    },
    kaart: true,
  },
  /**
   * Ladedoos (bouwplan 0.8.6, MU26, K5, K9, V90; img/0.8.5/modulair_d1.jpg): bak 240 × 150 × 80 zonder deksel, één vak;
   * niveau 1 van 30 met een lade voor onder een tussenbodem; niveau 2 een cel met een eigen ruimte van drie vakken
   * (1 : 1 : 2, MR27): vak 1 en 2 open, vak 3 een lade rechts onder een dichte bovenkant (LC1, LC2). Een kaart sinds stap L.
   */
  ladedoos: {
    invoer: { Li: 240, Wi: 150, Hi: 80 },
    modulair: {
      basis: "bak",
      ruimte: {
        vakindeling: gelijkeIndeling("lengte", [1]),
        inhoud: {
          "0.0": [
            { hoogte: vast(30), dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } },
            {
              ruimte: {
                vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }, { aandeel: 2 }] }] },
                inhoud: { "0.2": [{ dek: { soort: "vast" }, module: { soort: "lade", kant: "rechts" } }] },
              },
            },
          ],
        },
      },
    },
    kaart: true,
  },
  /**
   * Magneetdoos met inzet (bouwplan 0.8.7, stap G; regeldocument 28.10, 29.8; img/0.8.5/magneetdoos.jpg): basis magneet
   * 200 × 110 × 70, één vak, een inzet met het flesje (120 × 40 × 24, op zijn kant) in het midden: uitsnede afgerond
   * 122 × 42 met lippen en de vingeruitsparing (IZ5, IZ6, IZ8).
   */
  magneetInzet: {
    invoer: { Li: 200, Wi: 110, Hi: 70 },
    modulair: {
      basis: "magneet",
      ruimte: {
        vakindeling: gelijkeIndeling("lengte", [1]),
        inhoud: {
          "0.0": [
            {
              module: {
                soort: "inzet",
                uitsnedes: [{ vorm: "afgerond", x: 99, y: 54, l: 122, b: 42, soort: "lippen", vinger: true, voorwerp: { id: "flesje", naam: "Flesje", vorm: "afgerond", l: 120, b: 40, h: 24 }, speling: 1 }],
              },
            },
          ],
        },
      },
    },
    kaart: true,
  },
  /**
   * Magneetdoos met lade (bouwplan 0.8.7, stap G; regeldocument 28.10): basis magneet 200 × 110 × 70, één vak; niveau 1
   * van 30 met een lade voor (lusje) onder een tussenbodem; niveau 2 leeg. De magneten liggen boven de opening (MG20).
   */
  magneetLade: {
    invoer: { Li: 200, Wi: 110, Hi: 70 },
    modulair: {
      basis: "magneet",
      ruimte: {
        vakindeling: gelijkeIndeling("lengte", [1]),
        inhoud: { "0.0": [{ hoogte: vast(30), dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } }, {}] },
      },
    },
    kaart: true,
  },
  /**
   * Sieradendoos met ladevanger (bouwplan 0.8.7, stap H, MG22): de Sieradendoos met een ladevanger (2 paren, blok 10 ×
   * 10 × 1,5) op de lade. Geen kaart (MG26: de Sieradendoos zelf heeft geen magneet); het voorbeeld voor de PDF.
   */
  sieradendoosVanger: {
    invoer: { Li: 260, Wi: 160, Hi: 110 },
    modulair: {
      basis: "scharnier",
      ruimte: {
        vakindeling: gelijkeIndeling("lengte", [1]),
        inhoud: {
          "0.0": [
            { hoogte: vast(42), module: { soort: "lade", kant: "voor", vanger: { magneet: { vorm: "blok", l: 10, b: 10, d: 1.5 }, paar: "magneet" } }, dek: { soort: "vast" } },
            { module: { soort: "bak", lussen: true, ruimte: legeRuimte(gelijkeIndeling("lengte", [3])) } },
          ],
        },
      },
    },
    kaart: false,
  },
  /**
   * Theedoos met magneten (bouwplan 0.8.7, stap I, MG23, V154): de Theedoos met een magneet onder de vrije rand (de rand
   * met het lipje) van elk dekseltje: een magneetvlak op een eigen steun. Geen kaart (MG26); het voorbeeld voor de PDF.
   */
  theedoosMagneet: {
    invoer: { Li: 240, Wi: 90, Hi: 70 },
    modulair: {
      basis: "bak",
      deksel: true,
      ruimte: {
        vakindeling: gelijkeIndeling("lengte", [3]),
        inhoud: {
          "0.0": [{ dek: { soort: "los", magneet: { magneet: { vorm: "blok", l: 10, b: 10, d: 1.5 }, paar: "magneet" } } }],
          "0.1": [{ dek: { soort: "los", magneet: { magneet: { vorm: "blok", l: 10, b: 10, d: 1.5 }, paar: "magneet" } } }],
          "0.2": [{ dek: { soort: "los", magneet: { magneet: { vorm: "blok", l: 10, b: 10, d: 1.5 }, paar: "magneet" } } }],
        },
      },
    },
    kaart: false,
  },
  /**
   * Doos met luikjes met een magneet op het deurtje (bouwplan 0.8.7, stap I, MG24, V152): de Doos met luikjes; de aanslag
   * van het deurtje krijgt een uitstek met de magneet. Geen kaart (MG26); het voorbeeld voor de PDF.
   */
  luikjesMagneet: {
    invoer: { Li: 240, Wi: 90, Hi: 70 },
    modulair: {
      basis: "bak",
      ruimte: {
        vakindeling: gelijkeIndeling("lengte", [3]),
        inhoud: { "0.0": [{ dek: { soort: "klep" } }], "0.2": [{ dek: { soort: "vast", drager: "lang" }, deur: { kant: "voor", scharnier: "links", magneet: { magneet: { vorm: "blok", l: 10, b: 10, d: 1.5 }, paar: "magneet" } } }] },
      },
    },
    kaart: false,
  },
  /**
   * Doos met venster (bouwplan 0.8.7, stap J, MU46; regeldocument 30.3): bak met deksel 200 × 120 × 60, twee vakken,
   * elk met een klep met een venster (VN2: het dek − 20 rondom); vak 1 met folie (VN4), vak 2 een open gat.
   */
  venster: {
    invoer: { Li: 200, Wi: 120, Hi: 60 },
    modulair: {
      basis: "bak",
      deksel: true,
      ruimte: {
        vakindeling: gelijkeIndeling("lengte", [2]),
        inhoud: { "0.0": [{ dek: { soort: "klep", venster: VENSTER_A } }], "0.1": [{ dek: { soort: "klep", venster: VENSTER_B } }] },
      },
    },
    kaart: true,
  },
  /**
   * Magneetdoos met pen en lus (bouwplan 0.9, ronde 0.9.0, MT55; regeldocument 28.12, PN1–PN3): basis magneet
   * 200 × 110 × 70, twee vakken. De sluiting is pen en lus (H13): 2 pennen aan een lipje op K4, 2 lussen door de
   * voorwand; geen magneten, geen inkeping.
   */
  magneetPen: {
    invoer: { Li: 200, Wi: 110, Hi: 70 },
    modulair: { basis: "magneet", ruimte: legeRuimte(gelijkeIndeling("lengte", [2])) },
    sluiting: { aantal: "auto", penLengte: 30, soort: "pen" },
    kaart: true,
  },
  /**
   * Magneetdoos met magneetfolie (bouwplan 0.9, ronde 0.9.0, MT55; regeldocument 28.13, MF1–MF3): basis magneet
   * 200 × 110 × 70, één vak. De sluiting is een paar stroken magneetfolie (10 breed, 0,5 dik) onder het papier.
   */
  magneetFolie: {
    invoer: { Li: 200, Wi: 110, Hi: 70 },
    modulair: { basis: "magneet", ruimte: legeRuimte() },
    sluiting: { aantal: "auto", penLengte: 30, soort: "magneet", magneet: { vorm: "blok", l: 10, b: 10, d: 0.5, paar: "folie", symmetrisch: true } },
    kaart: true,
  },
  /**
   * Inzet met eigen vorm (hotfix 0.9.1, SV11 g, MT55; regeldocument 29.9): de Lege basisdoos (bak 200 × 130 × 70, één
   * vak) met een inzet; de uitsnede is een ingelezen SVG-pad (de sleutel, SLEUTEL_SVG), open (K10), in het midden van het
   * plateau (198 × 128: 99, 64).
   */
  inzetEigen: {
    invoer: { Li: 200, Wi: 130, Hi: 70 },
    modulair: { basis: "bak", ruimte: { vakindeling: gelijkeIndeling("lengte", [1]), inhoud: { "0.0": [{ module: { soort: "inzet", uitsnedes: [sleutel()] } }] } } },
    kaart: true,
  },
  /**
   * Doos met eigen dikten (bouwplan 0.9, ronde 0.9.2, MT55; regeldocument 27.23, DI1–DI3, TG1, TG2): bak 240 × 150 × 100,
   * twee vakken. Vak 1: niveau 1 van 48, op niveau 2 een losse bak van grijsbord 1,5 (DI3: de buitenmaat volgt de cel,
   * de binnenmaat groeit). Vak 2: niveau 1 van 48 met een lade voor onder een tussenbodem van 3 (DK3, DI2: de bovenkant
   * blijft), alleen boven bekleed; de kale onderkant krijgt kraftpapier (TG2).
   */
  materiaal: {
    invoer: { Li: 240, Wi: 150, Hi: 100 },
    modulair: {
      basis: "bak",
      ruimte: {
        vakindeling: gelijkeIndeling("lengte", [2]),
        inhoud: {
          "0.0": [{ hoogte: vast(48) }, { drager: "kort", module: { soort: "bak", lussen: false, dikte: 1.5, ruimte: legeRuimte() } }],
          "0.1": [{ hoogte: vast(48), module: { soort: "lade", kant: "voor" }, dek: { soort: "vast", dikte: 3 } }, {}],
        },
      },
    },
    tegenkasjeren: ["tussenbodem.bak.2.1.onder"],
    kaart: true,
  },
  /**
   * Doos met klepstop, valklep en geheim vak (bouwplan 0.9, ronde 0.9.2, versie 0.9.3, MT55; regeldocument 27.25): de
   * Doos met luikjes (240 × 90 × 70, drie vakken). Vak 1: de klep met een klepstop (KT1: 1 lint, 100°). Vak 2: een valse
   * bodem op 20 (VZ1–VZ4) met het geheime vak eronder. Vak 3: het deurtje als valklep onder (VL1, VL2: 2 linten, 90°).
   */
  dekDeurWand: {
    invoer: { Li: 240, Wi: 90, Hi: 60 },
    modulair: {
      basis: "bak",
      ruimte: {
        vakindeling: gelijkeIndeling("lengte", [3]),
        inhoud: {
          "0.0": [{ dek: { soort: "klep", klepstop: {} } }],
          "0.1": [{ hoogte: vast(20), dek: { soort: "vals" } }, {}],
          "0.2": [{ deur: { kant: "voor", scharnier: "onder" } }],
        },
      },
    },
    kaart: true,
  },
  /**
   * Doos met grijpgat, bed en acrylspiegel (bouwplan 0.9, ronde 0.9.3, versie 0.9.4, MT55; regeldocument 27.27, V423):
   * de bak met deksel (200 × 130 × 60, drie vakken). Het deksel heeft een acrylspiegel (SPI1, standaard: het deksel − 20
   * rondom). In het schot tussen vak 1 en vak 2 een rond grijpgat van 20 (VV5). Vak 3: een plateau met een bed van twee
   * lagen (BE1, BE2) voor een doosje van 36 × 24 × 15 (de vorm van het voorwerp, VV1; BE3: speling 1). Het bed is een
   * rechthoek: met een ovaal bed kwam de kaart boven 1500 ms (V423, O-094-11).
   */
  vrijeVorm: {
    invoer: { Li: 200, Wi: 130, Hi: 60 },
    modulair: {
      basis: "bak",
      deksel: true,
      acrylspiegel: {},
      ruimte: {
        vakindeling: gelijkeIndeling("lengte", [3]),
        inhoud: {
          "0.0": [{ gaten: [{ kant: "rechts", schot: true, vorm: { vorm: "cirkel", x: 64.8, y: 29.9, l: 20, b: 20 } }] }],
          "0.2": [
            {
              module: {
                soort: "plateau",
                type: "bed",
                lagen: 2,
                uitsnede: { vorm: "rechthoek", x: 31.25, y: 63.5, l: 38, b: 26, soort: "open", voorwerp: { id: "doosje", naam: "Doosje", vorm: "rechthoek", l: 36, b: 24, h: 15 }, speling: 1, draai: 90 },
              },
            },
          ],
        },
      },
    },
    kaart: true,
  },
  /**
   * Ladekastje met frontplaten (bouwplan 0.9, ronde 0.9.4 "lades", versie 0.9.5, MT55; regeldocument 27.29): een bak
   * zonder deksel, 210 × 150 × 100, één vak met twee niveaus van 50 en twee lades voor boven elkaar (LK1: één opening,
   * de ladeplank LG ertussen; B10: de bovenste lade is het bovenste niveau, dus de bovenplaat ligt gelijk met de rand).
   * Elke lade heeft een frontplaat (FP1, dikte 3) met een knop (GP4, FP3). De bovenste lade heeft een ruimte (LR1, LR3):
   * twee vakken (1 : 2) met een schot, in het smalle vak een bakje (LR2: ten minste 15 hoog) met een duimuitsparing.
   * Voor het gereedschap van de boekbinder: het bakje voor naalden en garen, het brede vak voor vouwbeen en priem.
   * RS2: met drie lades van 42 (200 × 150 × 126) duurde de kaart 1757 ms (mediaan van drie metingen; grens 1500). De
   * maat 210 (niet 200): in de maat klein van de matrix (160 × 120 × 80) gaf de LK-groep BC3 in "bak buiten bekleden".
   */
  ladekastje: {
    invoer: { Li: 210, Wi: 150, Hi: 100 },
    modulair: {
      basis: "bak",
      ruimte: {
        vakindeling: gelijkeIndeling("lengte", [1]),
        inhoud: {
          "0.0": [
            { hoogte: vast(50), dek: { soort: "vast" }, module: { soort: "lade", kant: "voor", greep: "knop", frontplaat: {} } },
            {
              drager: "kort",
              dek: { soort: "vast" },
              module: {
                soort: "lade",
                kant: "voor",
                greep: "knop",
                frontplaat: {},
                ruimte: {
                  vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 2 }] }] },
                  inhoud: { "0.0": [{ module: { soort: "bak", lussen: false, duim: true, ruimte: legeRuimte() } }] },
                },
              },
            },
          ],
        },
      },
    },
    kaart: true,
  },
} satisfies Record<string, Voorbeeld>;

export type VoorbeeldNaam = keyof typeof VOORBEELDEN;
