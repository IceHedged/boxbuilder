// H8.2: eigenaarstabellen per template. Elke regel koppelt een maatwijziging (of verplaatsing) van een
// onderdeel langs een as aan één parameter: de eigenaar. Bepalende delen tellen voor vertaalregel 2 en 3;
// volgende delen rekenen mee bij doorvoeren. Assen: x = lengte, y = hoogte, z = breedte (diepte).

export type As = "x" | "y" | "z";

export interface Eigenaarsregel {
  /** Codes van de onderdelen (A, B, K3 …). */
  codes: string[];
  /** Alleen deze onderdelen (id), bijv. de voorkant van de lade (LV2). */
  ids?: string[];
  as: As;
  /** "maat": het onderdeel wordt groter of kleiner; "positie": het onderdeel verschuift zonder maatwijziging. */
  soort: "maat" | "positie";
  /** De parameter, of een bijzondere eigenaar: "vakindeling" (schot), "legplank" (O5). */
  eigenaar: string;
  bepalend: boolean;
  /** Verandering van de parameter per mm verandering van het onderdeel (standaard 1). */
  factor?: number;
}

const m = (codes: string[], as: As, eigenaar: string, bepalend = true, factor?: number): Eigenaarsregel => ({
  codes,
  as,
  soort: "maat",
  eigenaar,
  bepalend,
  ...(factor !== undefined ? { factor } : {}),
});
const pos = (codes: string[], as: As, eigenaar: string, factor?: number, ids?: string[]): Eigenaarsregel => ({
  codes,
  as,
  soort: "positie",
  eigenaar,
  bepalend: true,
  ...(factor !== undefined ? { factor } : {}),
  ...(ids ? { ids } : {}),
});

/** Regels voor bak en schotten, gedeeld door de kraagdoos, O1 en O2 (H8.2). */
const BAK = [m(["A", "B"], "x", "Li"), m(["A", "C"], "z", "Wi"), m(["B", "C"], "y", "Hi")];
const SCHOTTEN = [m(["SL", "SK"], "y", "hs"), pos(["SL", "SK"], "x", "vakindeling"), pos(["SL", "SK"], "z", "vakindeling")];

export const EIGENAARS: Record<string, Eigenaarsregel[]> = {
  // H8.2 doosje met kraag (Li, Wi, Hi, t, u, s, hd)
  kraagdoos: [
    ...BAK,
    m(["D", "F", "G"], "x", "Li", false),
    m(["E", "F", "H"], "z", "Wi", false),
    m(["D", "E"], "y", "u"),
    m(["G", "H"], "y", "hd"),
  ],
  // H8.2 deksel over bak (Li, Wi, Hi, t, hd, s)
  dekselOverBak: [...BAK, m(["F", "G"], "x", "Li", false), m(["F", "H"], "z", "Wi", false), m(["G", "H"], "y", "hd"), pos(["G", "H"], "z", "s")],
  // H8.2 scharnierdoos / cassette (Li, Wi, Hi, t, hd, g): bak en deksel samen bepalend
  scharnierdoos: [m(["A", "B", "F", "G"], "x", "Li"), m(["A", "C", "F", "H"], "z", "Wi"), m(["B", "C"], "y", "Hi"), m(["G", "H"], "y", "hd")],
  // H8.2 lade / schuifdoos (Li, Wi, Hi, t, s, hl): HU = hulswand
  lade: [...BAK, m(["HU"], "x", "hl"), pos(["HU"], "z", "s")],
  // H8.2 O1 vakkenbak (Li, Wi, Hi, t, vakindeling)
  o1: [...BAK, ...SCHOTTEN],
  // H8.2 O2 scharnierdoos (Li, Wi, Hi, t, uk, g): bak bepalend; K1 en K3 samen voor uk
  o2: [...BAK, ...SCHOTTEN, m(["K1", "K3"], "z", "uk"), m(["K1", "K3"], "x", "uk", true, 0.5), m(["K2"], "y", "Hi", false)],
  // H8.2 O3 clamshell (Li, Wi, Hb, Hk, c, t)
  o3: [
    m(["A", "T"], "x", "Li"),
    m(["A", "T"], "z", "Wi"),
    m(["RA", "RZ"], "y", "Hb"),
    m(["G", "H"], "y", "Hd"),
    pos(["T"], "y", "Hk"),
    ...SCHOTTEN,
  ],
  // H8.2 O4 kabinet (Li, Wi, Hb, Hk, r, naadhoogte, t)
  o4: [
    m(["A", "T"], "x", "Li"),
    m(["A", "T"], "z", "Wi"),
    m(["RA", "RZ"], "y", "Hb"),
    m(["K0"], "y", "naad"),
    pos(["LV"], "z", "r", -1, ["LV2"]),
    pos(["T"], "y", "Hk"),
    ...SCHOTTEN,
  ],
  // H8.2 O5 ladekast (Bi, D, Hk per lade, t)
  o5: [m(["P"], "x", "Bi"), m(["Z", "P"], "z", "D"), pos(["P"], "y", "legplank")],
  // H8.2 chitsu A, B, C (W, H, T, t, g); "alleen P3 breder" heeft geen eigenaar (regel 3: uitzondering)
  chitsuA: [m(["P2"], "x", "W"), m(["P1"], "x", "W", false), m(["P1", "P2", "P3"], "z", "H"), m(["S1", "S2"], "y", "T")],
  chitsuB: [m(["P2"], "x", "W"), m(["P1"], "x", "W", false), m(["P1", "P2", "P3"], "z", "H"), m(["S1", "S2"], "y", "T")],
  chitsuC: [m(["P2"], "x", "W"), m(["P1"], "x", "W", false), m(["P1", "P2", "P3"], "z", "H"), m(["S1", "S2"], "y", "T")],
  // Plan 0.4: vrij boetseren heeft (nog) geen eigenaars voor de nieuwe templates; elke wijziging is een uitzondering
  bakkentoren: [],
  d2: [],
  d3: [],
  d4: [],
  d6: [],
  d7: [],
};
