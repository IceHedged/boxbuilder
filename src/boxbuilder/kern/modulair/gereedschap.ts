// H27, MR22 (bouwplan 0.8.5 MK4, MU2–MU4, MT3): `pasToe(ontwerp, gereedschap, pad)` is een zuivere functie. Uitkomst: het
// nieuwe ontwerp, of een weigering met een reden en een remedie als tekstsleutels (AR10). Geen stille correctie: een
// gereedschap dat een kader van MA8 zou breken, verandert niets. Geen DOM.
import { bewerk, type Bewerking } from "../bouwstenen/vakindeling";
import type { Ontwerp, Parameter, Vakindeling } from "../ontwerp";
import { celOp, herindeel, KADERS, legeRuimte, ruimteOp, STANDAARD_MODULAIR, wijzigNiveaus, wijzigRuimte, type Drager, type LosseBak, type Modulair, type Niveau } from "./boom";
import { kaderFouten, kaderSleutel, type Kadercode } from "./kaders";

/** MU1–MU3, MU6, MU7: de gereedschappen en de keuzes van de optiezone en van Eigenschappen. */
export type Gereedschap =
  /** MU2: een nieuw niveau boven op het vak van de cel, met steunen aan de korte zijden. */
  | { soort: "niveau" }
  /** MU3: een losse bak in de cel. */
  | { soort: "bak"; schuif?: boolean }
  /** Gum (E): eerst de bak uit de cel; een lege cel op het bovenste niveau: het niveau. */
  | { soort: "gum" }
  /** Vakken (W) op een ruimte: `pad` = "" (de doos) of het pad van de cel met de bak. */
  | { soort: "vakken"; bewerking: Bewerking }
  | { soort: "indeling"; vakindeling: Vakindeling }
  /** MR13: de drager van het niveau van de cel. */
  | { soort: "drager"; drager: Drager }
  /** ME1, ME2: de hoogte van het niveau van de cel vastzetten; null = vrijgeven (berekend). */
  | { soort: "hoogte"; waarde: number | null }
  /** MR19, MR20, MS4: de losse bak in de cel. */
  | { soort: "schuif"; aan: boolean }
  | { soort: "lussen"; aan: boolean }
  | { soort: "speling"; waarde: number | null }
  /** MR15, MA2: de basisdoos. */
  | { soort: "deksel"; aan: boolean }
  | { soort: "basis"; basis: Modulair["basis"] };

/** MR22: een weigering: de sleutels van de reden en de remedie (nl.json en en.json), met hun waarden. */
export interface Weigering {
  reden: string;
  remedie: string;
  waarden?: Record<string, string | number>;
}

const weiger = (code: string, waarden?: Weigering["waarden"]): Weigering => ({ reden: `weiger.${code}.reden`, remedie: `weiger.${code}.remedie`, ...(waarden ? { waarden } : {}) });

export const isWeigering = (x: object): x is Weigering => "reden" in x && "remedie" in x;

const vast = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });

/** Een andere bak in de cel op `pad`. */
function wijzigBak(m: Modulair, pad: string, f: (bak: LosseBak) => LosseBak): Modulair {
  return wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i && n.module ? { ...n, module: f(n.module) } : n)));
}

/** De kaders die een weigering geven, met hun tekst (MA8, MR18). */
const KADER_WEIGERING: Record<Kadercode, string> = { bakken: "bakken", vak: "vak", bakhoogte: "bakhoogte", niveaus: "niveaus", niveauhoogte: "niveauhoogte", vast: "niveauhoogte" };

/**
 * H27, MR22, MK4: past een gereedschap toe op de cel (of de ruimte) op `pad`. Geeft het nieuwe ontwerp terug; het
 * origineel blijft gelijk. Kan het niet, dan een weigering met reden en remedie; het ontwerp verandert dan niet.
 */
export function pasToe(o: Ontwerp, g: Gereedschap, pad: string): Ontwerp | Weigering {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  let nieuw: Modulair;
  switch (g.soort) {
    case "deksel":
      // MR15: het deksel hoort bij de basis bak
      if (m.basis !== "bak") return weiger("deksel");
      nieuw = { ...m, deksel: g.aan };
      break;
    case "basis": {
      const { deksel: _d, ...rest } = m;
      void _d;
      nieuw = g.basis === "bak" ? { ...m, basis: "bak" } : { ...rest, basis: "scharnier" };
      break;
    }
    case "vakken":
    case "indeling": {
      const ruimte = ruimteOp(m, pad);
      if (!ruimte) return weiger("cel");
      const indeling = g.soort === "vakken" ? bewerk(ruimte.vakindeling, g.bewerking) : g.vakindeling;
      // MA4: de inhoud verhuist mee met zijn vak
      nieuw = wijzigRuimte(m, pad, (r) => herindeel(r, indeling, g.soort === "vakken" ? g.bewerking : undefined).ruimte);
      break;
    }
    default: {
      const cel = celOp(m, pad);
      if (!cel) return weiger("cel");
      const bak = cel.niveau.module;
      switch (g.soort) {
        case "niveau":
          // MA8 (d)
          if (cel.niveaus.length >= KADERS.niveaus) return weiger("niveaus", { max: KADERS.niveaus });
          // MU2: een nieuw niveau bovenop, drager kort (B10); het niveau eronder krijgt een afgeleide hoogte (MR18)
          nieuw = wijzigNiveaus(m, pad, (niveaus) => [...niveaus, { drager: "kort" }]);
          break;
        case "bak":
          if (bak) return weiger("celVol");
          // MA8 (a)
          if (cel.bakken + 1 > KADERS.bakken) return weiger("bakken", { max: KADERS.bakken });
          // MR20: lussen aan; bij een schuifbak standaard uit
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, module: { soort: "bak", ...(g.schuif ? { schuif: true, lussen: false } : { lussen: true }), ruimte: legeRuimte() } } : n)));
          break;
        case "gum":
          if (bak) {
            nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? zonder(n, "module") : n)));
          } else if (cel.niveaus.length > 1 && cel.stap.niveau === cel.niveaus.length - 1) {
            // het bovenste niveau weg: het niveau eronder is nu het bovenste en heeft geen hoogte (MA5)
            nieuw = wijzigNiveaus(m, pad, (niveaus) => niveaus.slice(0, -1).map((n, j, alle) => (j === alle.length - 1 ? zonder(n, "hoogte") : n)));
          } else return weiger(cel.niveaus.length > 1 ? "gumNiveau" : "gum");
          break;
        case "drager":
          // MA5: niveau 1 ligt op de bodem
          if (cel.stap.niveau === 0) return weiger("drager");
          // MR19: een schuifbak rust altijd op steunen aan de lange zijden
          if (bak?.schuif && g.drager !== "lang") return weiger("dragerSchuif");
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? { ...n, drager: g.drager } : n)));
          break;
        case "hoogte":
          // MA5: het bovenste niveau krijgt de rest
          if (cel.stap.niveau === cel.niveaus.length - 1) return weiger("hoogteBoven");
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i ? (g.waarde === null ? zonder(n, "hoogte") : { ...n, hoogte: vast(g.waarde) }) : n)));
          break;
        case "schuif":
          if (!bak) return weiger("geenBak");
          // MR19: drager lang; MR20: bij een schuifbak staan de lussen standaard uit
          nieuw = wijzigNiveaus(m, pad, (niveaus, i) => niveaus.map((n, j) => (j === i && n.module ? { ...n, ...(g.aan && j > 0 ? { drager: "lang" as const } : {}), module: { ...n.module, schuif: g.aan, ...(g.aan ? { lussen: false } : {}) } } : n)));
          break;
        case "lussen":
          if (!bak) return weiger("geenBak");
          nieuw = wijzigBak(m, pad, (b) => ({ ...b, lussen: g.aan }));
          break;
        case "speling":
          if (!bak) return weiger("geenBak");
          nieuw = wijzigBak(m, pad, (b) => (g.waarde === null ? zonder(b, "speling") : { ...b, speling: vast(g.waarde) }));
          break;
      }
    }
  }
  const uit: Ontwerp = { ...o, modulair: nieuw };
  // MR22: een gereedschap dat een kader breekt, wordt geweigerd. Een kader dat al gebroken was (door een maat), telt niet.
  const al = new Set(kaderFouten(o).map(kaderSleutel));
  const fout = kaderFouten(uit).find((f) => !al.has(kaderSleutel(f)));
  if (fout) return weiger(KADER_WEIGERING[fout.code], fout.waarden);
  return uit;
}

function zonder<T extends object, K extends keyof T>(x: T, sleutel: K): T {
  const { [sleutel]: _weg, ...rest } = x;
  void _weg;
  return rest as T;
}

/** MU4 (MB1): de cel waarop een gereedschap werkt, voor de geest en de weigering vóór de klik. */
export function kanToepassen(o: Ontwerp, g: Gereedschap, pad: string): Weigering | undefined {
  const uit = pasToe(o, g, pad);
  return isWeigering(uit) ? uit : undefined;
}

export type { Niveau };

/**
 * Bouwplan 0.8.6, B6 (MU20, O9): wat de gum in de cel `pad` weghaalt, voor de statusbalk; dezelfde volgorde als `pasToe`
 * (eerst de bak, dan het bovenste niveau). null: de gum weigert hier.
 */
export function gumDoel(o: Ontwerp, pad: string): "bak" | "niveau" | null {
  const cel = celOp(o.modulair ?? STANDAARD_MODULAIR, pad);
  if (!cel) return null;
  if (cel.niveau.module) return "bak";
  return cel.niveaus.length > 1 && cel.stap.niveau === cel.niveaus.length - 1 ? "niveau" : null;
}
