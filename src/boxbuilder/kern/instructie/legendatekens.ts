// V904 (0.9.7, stap F; vraag 9 en 10; W17, HS21): de tekens die alleen in de legenda van de handleiding staan als de beelden
// ze gebruiken: a … h van `docs/0.9.7/schets/legenda-regels` en de twee nieuwe tekens (kantelen, lijm op een rand die je niet
// ziet). De legenda (teken/legenda.ts) en BC35 lezen deze ene lijst. Geen DOM.
import { hoekenVan, matPunt, type Vec3 } from "../ruimte";
import { KIJK_MAT, projecteer } from "../zicht";
import type { Beeld, Beeldmodel } from "./handeling";

/**
 * a zigzag · b geenNummer · c schaal · d kraft · e dun · f streepjes · g woord · h inkeping (de letters van vraag 9), en de tekens
 * van vraag 10: `kantel` (O-096-79) en `lijmrand` (PH-10).
 */
export type LegendaTeken = "zigzag" | "geenNummer" | "schaal" | "kraft" | "dun" | "streepjes" | "woord" | "inkeping" | "kantel" | "lijmrand";

/** e: smaller dan dit op papier (mm) valt een deel samen met zijn contour: een dunne lijn in de actiekleur. */
export const DUN = 1;
/** g: een grijs woord past pas op een stuk papier van deze maat (mm op papier; zoals de tekenlaag, BR1a). */
const woordPast = (w: number, h: number, a: number, letters: number): boolean => w > letters * 1.6 + 2 && h > 4 && a > 25;

type P2 = { x: number; y: number };

/** De kleinste en de grootste breedte van een vorm op papier (in alle richtingen, per 5°). */
function breedten(p: P2[]): [number, number] {
  let [klein, groot] = [Infinity, 0];
  for (let i = 0; i < 36; i++) {
    const [c, s] = [Math.cos((i * Math.PI) / 36), Math.sin((i * Math.PI) / 36)];
    let [a, b] = [Infinity, -Infinity];
    for (const q of p) {
      const d = q.x * c + q.y * s;
      a = Math.min(a, d);
      b = Math.max(b, d);
    }
    klein = Math.min(klein, b - a);
    groot = Math.max(groot, b - a);
  }
  return [klein, groot];
}

const opPapier = (b: Beeld, punten: readonly Vec3[]): P2[] => punten.map((p) => { const q = projecteer(matPunt(KIJK_MAT[b.camera], p)); return { x: q.x * (b.schaal ?? 1), y: q.y * (b.schaal ?? 1) }; });

/** e: een deel, of al het papier van de handeling (elke omslag apart), dat op papier een lijn is (langer dan 3 mm). */
function dunneLijn(b: Beeld): boolean {
  const dun = (punten: readonly Vec3[]): boolean => {
    const [klein, groot] = breedten(opPapier(b, punten));
    return klein < DUN && groot > 3;
  };
  if (b.delen.some((d) => d.rol === "actie" && !d.geest && dun(hoekenVan(d.blok)))) return true;
  const papier = b.papier.filter((p) => p.actie && !p.geest);
  return papier.length > 0 && papier.every((p) => dun(p.punten));
}

/** g: een woord op een stuk papier van dit beeld ("omslag", "op B"). */
function grijsWoord(b: Beeld): boolean {
  return b.papier.some((p) => {
    if (p.geest || p.code || p.vastOp || p.kaal || !(p.op || p.rol)) return false;
    const q = opPapier(b, p.punten);
    const a = Math.abs(q.reduce((s, x, i) => { const y = q[(i + 1) % q.length]!; return s + x.x * y.y - y.x * x.y; }, 0)) / 2;
    const [xs, ys] = [q.map((x) => x.x), q.map((x) => x.y)];
    return woordPast(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), a, p.op ? 3 + p.op.length : p.rol!.length);
  });
}

const GEBRUIKT: Record<LegendaTeken, (b: Beeld) => boolean> = {
  // BB6: de breuklijn van een afgebroken vel
  zigzag: (b) => b.papier.some((p) => !!p.breuk),
  // HS28: twee of meer pijlen zonder nummer in één beeld (bij één pijl is er geen volgorde)
  geenNummer: (b) => b.pijlen.filter((p) => p.nummer === undefined).length + (b.vouwen ?? []).filter((v) => v.nummer === undefined).length > 1,
  // SH1c: "Schaal 1:n" in het beeld
  schaal: (b) => !!b.eigenSchaal && !!b.schaal,
  // TG2: het vel van de stap Tegenkasjeren
  kraft: (b) => b.papier.some((p) => p.materiaal.rol === "kraft") || b.delen.some((d) => d.bekleed?.some((x) => x.materiaal.soort !== "karton" && x.materiaal.rol === "kraft")),
  dun: dunneLijn,
  // BT7, HM6: een richtlijn of snijlijn (niet de rillijn: die is donker) of een doelvak in streepjes
  streepjes: (b) => b.richtlijnen.some((r) => !r.ril) || !!b.vak || !!b.vakken?.length,
  woord: grijsWoord,
  // HS27a: de bodem van een ingesneden inkeping
  inkeping: (b) => b.delen.some((d) => d.blok.code === "inkeping" && !d.geest),
  kantel: (b) => !!b.kantel,
  lijmrand: (b) => b.lijm.some((l) => l.verborgen),
};
export const LEGENDA_TEKENS = Object.keys(GEBRUIKT) as LegendaTeken[];

/** V904: welke van deze tekens staan in de beelden van de handleiding? */
export function tekensInBeelden(model: Pick<Beeldmodel, "stappen">): LegendaTeken[] {
  const beelden = model.stappen.flatMap((s) => s.beelden);
  return LEGENDA_TEKENS.filter((t) => beelden.some(GEBRUIKT[t]));
}
