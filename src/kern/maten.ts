// Rekenkern maten voor het doosje met kraag (H1, H4).
// Geen bijwerkingen, geen DOM (bouwplan H1). Alle maten in mm.
import { rondKarton, type Afronding } from "./afronden";
import {
  P,
  standaardInstellingen,
  standaardParameters,
  type Binnenbodem,
  type Instellingen,
  type Ontwerp,
  waarde,
} from "./ontwerp";

export type DeelCode = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H";

export interface Rechthoek {
  lengte: number;
  breedte: number;
}

export interface Blok extends Rechthoek {
  hoogte: number;
}

/** Een kartondeel. Bij wanden en kraagplaten is "breedte" de hoogte. */
export interface KartonDeel extends Rechthoek {
  code: DeelCode;
  aantal: number;
  /** Maat vóór afronden (H1.1). */
  exact: Rechthoek;
  afronding: Afronding;
  /** H5, A10: maat pas bekend na meten op het werkstuk. */
  meetNa: boolean;
}

export type Melding = {
  code: "hd-onder-minimum";
  /** H8.2: hd < u + 1 + t → deksel rust op de kraag. */
  hd: number;
  minimum: number;
};

export interface Maten {
  instellingen: Instellingen;
  p: number;
  k: number;
  db: number;
  u: number;
  s: number;
  delen: Record<DeelCode, KartonDeel>;
  buitenmaatBak: Blok;
  /** Binnenmaat na bekleden bij de bovenrand; nagemeten als die is ingevoerd. */
  Lb: number;
  Wb: number;
  binnenbodem: { soort: Binnenbodem; plaat?: KartonDeelZonderCode; papier: Rechthoek };
  kraagpapier: { D: Rechthoek; E: Rechthoek };
  /** H4: papier op de buitenzijde van de kraag: 20 mm, minstens u + 5. */
  kraagBuitenzijde: number;
  /** Werkelijke uitsteek: bovenkant kraag boven de bovenkant van de wand (na afronden). */
  uitsteekWerkelijk: number;
  nuttigeMaatKraag: Blok;
  kraagBuitenVerwacht: Rechthoek;
  /** Werkelijke buitenmaat kraag: nagemeten, anders verwacht. */
  kraagBuiten: Rechthoek;
  hd: number;
  binnenhoogteDeksel: number;
  buitenmaatDeksel: Blok;
  meldingen: Melding[];
}

export type KartonDeelZonderCode = Omit<KartonDeel, "code">;

function karton(
  lengte: number,
  breedte: number,
  afronding: Afronding,
  aantal: number,
  meetNa = false,
): KartonDeelZonderCode {
  return {
    aantal,
    lengte: rondKarton(lengte, afronding),
    breedte: rondKarton(breedte, afronding),
    exact: { lengte, breedte },
    afronding,
    meetNa,
  };
}

function deel(code: DeelCode, d: KartonDeelZonderCode): KartonDeel {
  return { code, ...d };
}

export function berekenMaten(ontwerp: Ontwerp): Maten {
  const ins: Instellingen = { ...standaardInstellingen, ...ontwerp.instellingen };
  const { t, l, sk } = ins;
  const p = P; // H7: p vast 0,2
  const par = ontwerp.parameters;
  const Li = waarde(ontwerp, "Li");
  const Wi = waarde(ontwerp, "Wi");
  const Hi = waarde(ontwerp, "Hi");
  // H8.2: een nagemeten uitsteek is parameter u met bron "nagemeten"; deksel rekent mee.
  const u = par.u?.waarde ?? standaardParameters.u;
  const s = par.s?.waarde ?? standaardParameters.s;
  const nagemeten = ontwerp.nagemeten ?? {};

  // H1, A2: k = t + 2p
  const k = t + 2 * p;
  // H1, H4, A6: db karton = t + 2p, papier = p
  const db = ins.binnenbodem === "karton" ? t + 2 * p : p;

  // H1: opbouw onderbak; wanden óm de bodem, lange wanden over de kopse kanten.
  const A = deel("A", karton(Li, Wi, "overig", 1));
  const B = deel("B", karton(Li + 2 * t, Hi + t, "overig", 2));
  const C = deel("C", karton(A.breedte, Hi + t, "overig", 2));
  // H1: elk volgend deel rekent met de werkelijke maat van het vorige.
  const HiWerkelijk = B.breedte - t;
  const buitenmaatBak: Blok = {
    lengte: B.lengte,
    breedte: C.lengte + 2 * t,
    hoogte: B.breedte,
  };

  // H1, A2: binnenmaat na bekleden bij de bovenrand; H4: nagemeten gaat voor.
  const Lb = nagemeten.binnenmaatBak?.lengte ?? A.lengte - 2 * p - 2 * l;
  const Wb = nagemeten.binnenmaatBak?.breedte ?? A.breedte - 2 * p - 2 * l;

  // H4, A6: binnenbodem, keuze karton of papier.
  const binnenbodem: Maten["binnenbodem"] =
    ins.binnenbodem === "karton"
      ? (() => {
          // H4: plaat Li − 1 × Wi − 1; ligt ín de bak.
          const plaat = karton(A.lengte - 1, A.breedte - 1, "in", 1);
          // H4: papier = plaat + 2 × (t + 8), omslag onder de plaat.
          const papier = {
            lengte: plaat.lengte + 2 * (t + 8),
            breedte: plaat.breedte + 2 * (t + 8),
          };
          return { soort: "karton" as const, plaat, papier };
        })()
      : // H4: alleen papier, Li − 1 × Wi − 1, direct op de bodem.
        { soort: "papier" as const, papier: { lengte: A.lengte - 1, breedte: A.breedte - 1 } };

  // H4: kraaghoogte = Hi + u − db (kraag staat op de binnenbodem); kraag past ín de bak.
  const kraaghoogte = HiWerkelijk + u - db;
  // H4: D = Lb − 0,5
  const D = deel("D", karton(Lb - 0.5, kraaghoogte, "in", 2, true));
  // H4, A2: E = Wb − 2k − sk (past tussen beide D)
  const E = deel("E", karton(Wb - 2 * k - sk, kraaghoogte, "in", 2, true));

  // H4, A5: papierhoogte = hoogte kraagplaat + t + 20 (20 ≥ u + 5); D krijgt 2 × 3 flap.
  const kraagBuitenzijde = Math.max(20, u + 5);
  const uitsteekWerkelijk = db + D.breedte - HiWerkelijk;
  const kraagpapier = {
    D: { lengte: D.lengte + 2 * 3, breedte: D.breedte + t + kraagBuitenzijde },
    E: { lengte: E.lengte, breedte: E.breedte + t + kraagBuitenzijde },
  };

  // H1: nuttige binnenmaat kraag = (Lb − 2k) × (Wb − 2k − sk), hoogte Hi − db.
  const nuttigeMaatKraag: Blok = {
    lengte: Lb - 2 * k,
    breedte: E.lengte,
    hoogte: HiWerkelijk - db,
  };

  // H4: verwachte buitenmaat kraag = lengte D + 2p, breedte E + 2k.
  const kraagBuitenVerwacht: Rechthoek = {
    lengte: D.lengte + 2 * p,
    breedte: E.lengte + 2 * k,
  };
  const kraagBuiten: Rechthoek = {
    lengte: nagemeten.kraagBuiten?.lengte ?? kraagBuitenVerwacht.lengte,
    breedte: nagemeten.kraagBuiten?.breedte ?? kraagBuitenVerwacht.breedte,
  };

  // H4, A3: F = buitenmaat kraag + s + 4p; deksel past óm de kraag.
  const F = deel(
    "F",
    karton(kraagBuiten.lengte + s + 4 * p, kraagBuiten.breedte + s + 4 * p, "om", 1, true),
  );

  // H4, B2: hd = u + 1 + t (afgeleid), of eigen waarde (vastgezet).
  const hdMinimum = u + 1 + t;
  const hdPar = par.hd;
  const hdInvoer = hdPar && hdPar.status === "vastgezet" ? hdPar.waarde : hdMinimum;

  // H4: G = (F-lengte + 2t) × hd, H = F-breedte × hd; deksel past óm.
  const G = deel("G", karton(F.lengte + 2 * t, hdInvoer, "om", 2, true));
  const H = deel("H", karton(F.breedte, hdInvoer, "om", 2, true));
  const hd = G.breedte;

  const meldingen: Melding[] = [];
  // H8.2: waarschuwing als hd < u + 1 + t (deksel rust op de kraag).
  if (hd < hdMinimum) {
    meldingen.push({ code: "hd-onder-minimum", hd, minimum: hdMinimum });
  }

  return {
    instellingen: ins,
    p,
    k,
    db,
    u,
    s,
    delen: { A, B, C, D, E, F, G, H },
    buitenmaatBak,
    Lb,
    Wb,
    binnenbodem,
    kraagpapier,
    kraagBuitenzijde,
    uitsteekWerkelijk,
    nuttigeMaatKraag,
    kraagBuitenVerwacht,
    kraagBuiten,
    hd,
    // H4: deksel rust op de buitenwand; binnenhoogte deksel = hd − t (= u + 1).
    binnenhoogteDeksel: hd - t,
    buitenmaatDeksel: { lengte: G.lengte, breedte: H.lengte + 2 * t, hoogte: hd },
    meldingen,
  };
}
