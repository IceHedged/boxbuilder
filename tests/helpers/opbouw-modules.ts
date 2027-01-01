// 27.35 MO1 (0.9.12, hoofdstuk 10 van het plan, matrix): de modules in een romp van een ontwerp met een opbouw: elke module die het
// gereedschap aanneemt, geeft een doos zonder rood; een weigering heeft een reden en een remedie. Gedeeld door de twee zware
// bestanden van MO1 (opbouw-modules-voorbeelden en opbouw-modules-lagen).
import { kb5Van, overlapDiepte } from "../../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../../src/boxbuilder/kern/invarianten";
import { pasToe, type Gereedschap, type Weigering } from "../../src/boxbuilder/kern/modulair/gereedschap";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { standVan } from "../../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../../src/boxbuilder/kern/templates/type";
import { zwenkInBeeld } from "../../src/boxbuilder/vormen/zwenk/beeld";
import { zwenkStand } from "../../src/boxbuilder/vormen/zwenk/regels";
import { blokkenZonderPlaat, codeFouten, doorElkaar, gatFouten, penFouten, STANDEN_OPBOUW } from "./matrix-opbouw";

export const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const dek = (d: Record<string, unknown>): Gereedschap => ({ soort: "dek", dek: d }) as unknown as Gereedschap;
const ruimteVan = (cel: string) => cel.replace(/0\.0\.0$/, "");
/** De modules (en de grepen van de opbouw van een ruimte), elk als een keten van gereedschappen op een cel. */
export const MODULES: [string, (cel: string) => [Gereedschap, string][]][] = [
  ["klep", (c) => [[dek({ soort: "klep" }), c]]],
  ["dekseltje", (c) => [[dek({ soort: "los" }), c]]],
  ["schuifdeksel", (c) => [[dek({ soort: "schuif" }), c]]],
  ["lade voor", (c) => [[{ soort: "lade", kant: "voor" }, c]]],
  ["lade links", (c) => [[{ soort: "lade", kant: "links" }, c]]],
  ["lade rechts", (c) => [[{ soort: "lade", kant: "rechts" }, c]]],
  ["deurtje voor", (c) => [[{ soort: "deur", kant: "voor" }, c]]],
  ["plateau", (c) => [[{ soort: "plateau" }, c]]],
  ["losse bak", (c) => [[{ soort: "bak" }, c]]],
  ["inzet", (c) => [[{ soort: "inzet" }, c]]],
  ["niveau", (c) => [[{ soort: "niveau" }, c]]],
  ["vakken", (c) => [[{ soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, c.replace(/0\.0\.0$/, "")]]],
  // (een losse wand staat tussen twee rijen: eerst de indeling van de ruimte)
  ...(["lengte", "breedte"] as const).map((richting): (typeof MODULES)[number] => [`losse wand ${richting}`, (c) => [[{ soort: "indeling", vakindeling: { richting, methode: "doorlopend", rijen: [0, 1].map(() => ({ aandeel: 1, vakken: [{ aandeel: 1 }] })) } } as unknown as Gereedschap, ruimteVan(c)], [{ soort: "losseWand", wand: 0, aan: true }, ruimteVan(c)]]]),
];

/** O-096-64, AK6, AT2: de schuif Alles in 3D (en het openen onder Uit elkaar): wat omhoog gaat, stopt onder de open bak erboven. */
function beeldFouten(r: TemplateResultaat): string[] {
  const rompVan = (id: string) => (id.includes("~") ? id.slice(0, id.indexOf("~")) : "");
  const karton = standVan(r, zwenkInBeeld(r, zwenkStand(r, "allesOpen"))).filter((b) => b.materiaal === "karton");
  const beweegt = new Set((r.lades ?? []).flatMap((l) => l.blokken));
  return karton.filter((a) => beweegt.has(a.id)).flatMap((a) => karton.filter((b) => rompVan(b.id) !== rompVan(a.id) && overlapDiepte(a, b) > 0).map((b) => `in beeld: ${a.id} door ${b.id}`));
}

/** Alles wat een ontwerp met een module moet doorstaan. */
export function moduleRood(x: Ontwerp): string[] {
  const r = berekenTemplate(x);
  return [...invarianten(r).map((f) => `${f.code} ${f.fout}`), ...blokkenZonderPlaat(r).map((b) => `geen plaat: ${b}`), ...STANDEN_OPBOUW.flatMap((s) => doorElkaar(r, s)), ...(kb5Van(r) ?? []).map((b) => `KB5 ${b.a} en ${b.b} (${b.deel})`), ...beeldFouten(r), ...gatFouten(r), ...codeFouten(r), ...penFouten(r)];
}

/** De voorvoegsels van alle rompen van een ontwerp: de doos (""), de zwenkbakken en de bakjes, de vaste en losse rompen, de romp onder de doos. */
export function alleVoorvoegsels(o: Ontwerp): string[] {
  const plan = berekenTemplate(o).modulair!.zwenk!;
  return ["", ...[...plan.bakken, ...(plan.anderen ?? []), ...(plan.onder ? [plan.onder] : [])].map((x) => x.voor)];
}

/** MO1: elke module in de cel 0.0.0 van deze rompen. `rood`: wat niet klopt; `uit`: per romp en module "ja" of de reden van de weigering. */
export function modulesIn(basis: Ontwerp, rompen: readonly string[]): { rood: string[]; aanvaard: number; geweigerd: number; uit: Record<string, string> } {
  const rood: string[] = [];
  const uit: Record<string, string> = {};
  for (const romp of rompen) {
    for (const [naam, keten] of MODULES) {
      let x: Ontwerp | Weigering = basis;
      for (const [g, pad] of keten(`${romp}0.0.0`)) {
        x = pasToe(x, g, pad);
        if (isWeigering(x)) break;
      }
      const id = `${romp}${naam}`;
      if (isWeigering(x)) {
        if (!x.reden || !x.remedie) rood.push(`${id}: een weigering zonder reden`);
        uit[id] = x.reden;
        continue;
      }
      uit[id] = "ja";
      const fout = moduleRood(x);
      if (fout.length) rood.push(`${id}: ${fout.slice(0, 3).join("; ")}`);
    }
  }
  const aanvaard = Object.values(uit).filter((v) => v === "ja").length;
  return { rood, aanvaard, geweigerd: Object.keys(uit).length - aanvaard, uit };
}
