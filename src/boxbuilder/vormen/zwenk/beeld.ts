// H27, 27.31, ZN2, ZN4, RP3 en MU9 (0.9.7, stap D; V837, O-096-64 en O-096-68): wat er onder een open zwenkbak omhoog
// gaat, in de 3D-weergave ("Uit elkaar" en de schuif Alles). Een open zwenkbak rust op de rand van de doos en ligt (de
// rust − de beklede kopwand) over het vak ernaast (2,9 in het voorbeeld). Een losse bak of een inzet daar kan er alleen
// schuin uit (V630, antwoord 6a: toegestaan, met de melding `zwenkLosseBak`). 3D schuift recht omhoog en niet verder dan
// tot die zwenkbak, zoals een losse bak onder een bak van de toren (V581). Zuivere functies, geen DOM. Een doos zonder
// zwenkbakken: dezelfde uitkomst (G22).
import { omhulling, type Blok3D, type Ladebeweging, type Vec3 } from "../../kern/ruimte";
import type { Stand } from "../../kern/stand";
import type { TemplateResultaat } from "../../kern/templates/type";

type Doos = Pick<TemplateResultaat, "modulair" | "blokken" | "lades" | "scharnieren">;
type Kist = { min: Vec3; max: Vec3 };

const raakt = (a: Kist, b: Kist, as: 0 | 1 | 2): boolean => a.min[as] < b.max[as] - 1e-6 && b.min[as] < a.max[as] - 1e-6;

/** ZN2: het karton van elke zwenkbak in de open stand (`opzij` naar buiten; zij komt op dezelfde hoogte uit). */
function openBakken(r: Doos): Kist[] {
  const plan = r.modulair?.zwenk;
  return (plan?.bakken ?? []).flatMap((b) => {
    const karton = r.blokken.filter((x) => x.groep === "bak" && x.id.startsWith(b.voor));
    if (!karton.length) return [];
    const k = omhulling(karton);
    const dx = b.kant === "links" ? -plan!.opzij : plan!.opzij;
    return [{ min: [k.min[0] + dx, k.min[1], k.min[2]] as Vec3, max: [k.max[0] + dx, k.max[1], k.max[2]] as Vec3 }];
  });
}

/**
 * V837 (O-096-64): de onderkant van de open zwenkbak recht boven iets (`kist`) in de doos van de zwenkniveaus, of
 * undefined (niets erboven). `voor`: het voorvoegsel van de romp; alleen de doos zelf ("") ligt onder de zwenkbakken.
 */
export function zwenkPlafond(r: Doos, kist: Kist, voor: string | undefined): number | undefined {
  if (!r.modulair?.zwenk || (voor ?? "") !== "") return undefined;
  const boven = openBakken(r).filter((b) => raakt(b, kist, 0) && raakt(b, kist, 2) && b.min[1] >= kist.min[1]);
  return boven.length ? Math.min(...boven.map((b) => b.min[1])) : undefined;
}

/** Wat recht omhoog uit de doos van de zwenkniveaus beweegt (een inzet, een losse bak met een lade), met zijn omhulling. */
function omhoog(r: Doos): { l: Ladebeweging; kist: Kist }[] {
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  const bakken = r.modulair!.zwenk!.bakken.map((b) => b.voor);
  return (r.lades ?? []).flatMap((l) => {
    if (l.richting[1] < 0.5 || bakken.some((v) => l.id.startsWith(v))) return [];
    const blokken = l.blokken.map((id) => perId.get(id)).filter((b): b is Blok3D => b !== undefined);
    return blokken.length ? [{ l, kist: omhulling(blokken) }] : [];
  });
}

/**
 * V837 (O-096-64, O-096-68): de stand `s` van de schuif Alles (ook het openen onder Uit elkaar) voor de zwenkniveaus.
 * (1) Een lade door de wand aan de naad (`naadLades`, V567) schuift open over de doos. Gaat er in haar baan iets uit de
 * doos omhoog (een inzet; onder `uitElkaar` ook een losse bak), dan stopt zij ervoor. (2) Wat in de doos recht omhoog
 * gaat, stopt onder de open zwenkbak erboven. KB5 en de handleiding rekenen met `standBij` en veranderen niet.
 */
export function zwenkInBeeld(r: Doos, s: Stand, uitElkaar = false): Stand {
  const plan = r.modulair?.zwenk;
  if (!plan?.bakken.length || !r.lades?.length) return s;
  const op = omhoog(r);
  const lades = { ...s.lades };
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  // (1)
  // V846: wat onder een open zwenkbak ligt, stopt daar (2) en komt niet op de hoogte van de lade: het houdt haar niet tegen
  const stijgt = [...op.map((x) => x.kist), ...(uitElkaar ? (r.modulair?.rompBakken ?? []).filter((b) => b.voor === "") : [])].filter((k) => zwenkPlafond(r, k, "") === undefined);
  for (const bak of plan.bakken) {
    const naar = bak.kant === "links" ? 1 : -1;
    for (const l of r.lades.filter((x) => bak.naadLades.includes(x.id) && lades[x.id])) {
      const k = omhulling(l.blokken.flatMap((b) => perId.get(b) ?? []));
      const front = (naar > 0 ? k.max[0] : -k.min[0]) - plan.opzij;
      const ruimte = Math.min(Infinity, ...stijgt.filter((x) => raakt(x, k, 2)).map((x) => (naar > 0 ? x.min[0] : -x.max[0]) - front));
      lades[l.id] = Math.min(lades[l.id]!, Math.max(0, ruimte / l.afstand));
    }
  }
  // (2)
  for (const { l, kist } of op) {
    const plafond = zwenkPlafond(r, kist, "");
    if (plafond === undefined || !lades[l.id] || l.afstand <= 0) continue;
    const hoogst = Math.max(0, (plafond - kist.max[1]) / (l.afstand * l.richting[1]));
    if (lades[l.id]! <= hoogst) continue;
    lades[l.id] = hoogst;
    // LN2: een lade in een losse bak die niet boven de rand komt, blijft in die bak
    for (const x of r.lades) if (x.naBak === l.id) lades[x.id] = 0;
  }
  return { ...s, lades };
}
