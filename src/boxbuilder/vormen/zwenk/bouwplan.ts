// H27, 27.31 (OD4, AR2, RP5, ZN3; V601, V603): het bouwplan van de zwenkniveaus: de onderdelen en de samenvoegingen.
// Verplaatst uit regels.ts (0.9.12, fase B). Zuivere functies, geen DOM.
import type { Bouwplan, OnderdeelDef } from "../../kern/bouwplan";
import type { Blok3D } from "../../kern/ruimte";
import type { TemplateResultaat } from "../../kern/templates/type";
import { ZWENK_RECHTS } from "../../kern/modulair/rompen";
import { ARMEN_OP_DOOS, BAKKEN_OP_ARMEN, GROEP_ARM, ZWENKBAK } from "./armstel";

/**
 * OD4, AR2, RP5, ZN3 (stap E, V601, V603): de onderdelen en de samenvoegingen: de doos (soort bak) met alles wat erin
 * vastzit, haar ladeplanken en lades, de zwenkbak (soort bak, per bak een exemplaar) en de armen (soort plaat, per arm een
 * exemplaar). ZN3: eerst buiten bekleden, dan de armen met de splitpennen aan de doos, dan de doos binnen; dan de bakken
 * aan de armen, dan de bakken binnen.
 */
export function zwenkBouwplan(r: TemplateResultaat): Bouwplan {
  const voorvoegsels = (r.modulair?.zwenk?.bakken ?? []).map((x) => x.voor);
  const bakVan = (b: Blok3D) => voorvoegsels.find((v) => b.id.startsWith(v));
  const ladeVan = new Map((r.lades ?? []).flatMap((l) => l.blokken.map((b) => [b, l.id] as const)));
  const inLade = (b: Blok3D) => ladeVan.has(b.volgt ?? b.id);
  const arm = (b: Blok3D) => b.groep === GROEP_ARM;
  const legplank = (b: Blok3D) => b.groep === "legplank";
  const rest = (b: Blok3D) => !arm(b) && !legplank(b) && !inLade(b);
  // RP5 (V520, V554; V569): gelijke bakken zijn één onderdeel "Zwenkbak" (× 2); heeft de rechter bak een andere inhoud,
  // dan is zij een eigen soort: "Zwenkbak links" en "Zwenkbak rechts", elk met haar eigen blokken, codes (ZR) en vlakken
  const plan = r.modulair?.zwenk;
  const apart = !!plan && new Set(plan.bakken.map((x) => x.soort)).size > 1;
  const rechtsVoor = plan?.bakken.find((x) => x.romp === ZWENK_RECHTS)?.voor;
  const bakDelen: OnderdeelDef[] = apart
    ? [
        { id: ZWENKBAK, soort: "bak", bij: (b) => rest(b) && bakVan(b) !== undefined && bakVan(b) !== rechtsVoor, naam: "onderdeel.zwenkBakLinks", lid: "lid.zwenkBakLinks" },
        { id: ZWENK_RECHTS, soort: "bak", bij: (b) => rest(b) && bakVan(b) === rechtsVoor, naam: "onderdeel.zwenkBakRechts", lid: "lid.zwenkBakRechts" },
      ]
    : [{ id: ZWENKBAK, soort: "bak", bij: (b) => rest(b) && bakVan(b) !== undefined, exemplaar: (b) => bakVan(b) ?? "", naam: "onderdeel.zwenkBak", lid: "lid.zwenkBak" }];
  // (de ladeplanken en de lades vóór de zwenkbakken: zij zijn af als de bakken op de armen komen, V601)
  const delen: OnderdeelDef[] = [
    { id: "bak", soort: "bak", bij: (b) => rest(b) && bakVan(b) === undefined, naam: "onderdeel.zwenkDoos", lid: "lid.zwenkDoos" },
    { id: "legplank", soort: "legplank", bij: (b) => legplank(b) && !inLade(b), exemplaar: (b) => b.id, naam: "onderdeel.ladeplankBoven", lid: "lid.ladeplank" },
    { id: "lade", soort: "lade", bij: inLade, exemplaar: (b) => ladeVan.get(b.volgt ?? b.id) ?? "1" },
    ...bakDelen,
    { id: "arm", soort: "plaat", bij: arm, exemplaar: (b) => b.id.replace(/\.\d+$/, ""), naam: "onderdeel.zwenkArm", lid: "lid.zwenkArm" },
  ];
  const heeft = (d: OnderdeelDef) => r.blokken.some(d.bij);
  const deel = (id: string) => delen.find((d) => d.id === id)!;
  const bakIds = bakDelen.filter(heeft).map((d) => d.id);
  const metArmen = bakIds.length > 0 && heeft(deel("arm"));
  return {
    delen: delen.filter(heeft),
    samen: [
      ...(metArmen
        ? [
            // ZN3, V603: de armen op de beklede buitenkant van de doos; daarna pas haar binnenkant
            { id: ARMEN_OP_DOOS, delen: ["bak", "arm"], verbinding: "splitpen" as const, fase: { bak: 3, arm: 7 }, voor: { bak: 4 } },
            { id: BAKKEN_OP_ARMEN, delen: ["bak", "arm", ...bakIds], verbinding: "splitpen" as const, na: [ARMEN_OP_DOOS], fase: { bak: 7, arm: 7, ...Object.fromEntries(bakIds.map((id) => [id, 3])) }, voor: Object.fromEntries(bakIds.map((id) => [id, 4])) },
          ]
        : []),
      ...(heeft(deel("lade")) ? [{ id: "ladePassen", delen: ["bak", "lade"], verbinding: "schuif" as const, meetNa: true }] : []),
    ],
  };
}
