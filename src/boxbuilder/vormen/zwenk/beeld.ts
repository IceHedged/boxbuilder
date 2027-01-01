// H27, 27.31, ZN2, ZN4, RP3 en MU9 (0.9.7, stap D; V837, O-096-64 en O-096-68): wat er onder een open zwenkbak omhoog
// gaat, in de 3D-weergave ("Uit elkaar" en de schuif Alles). Een open zwenkbak rust op de rand van de doos en ligt (de
// rust − de beklede kopwand) over het vak ernaast (2,9 in het voorbeeld). Een losse bak of een inzet daar kan er alleen
// schuin uit (V630, antwoord 6a: toegestaan, met de melding `zwenkLosseBak`). 3D schuift recht omhoog en niet verder dan
// tot die zwenkbak, zoals een losse bak onder een bak van de toren (V581). Zuivere functies, geen DOM. Een doos zonder
// zwenkbakken: dezelfde uitkomst (G22).
import type { RompBak } from "../../kern/modulair/module/gedeeld";
import { omhulling, type Blok3D, type Ladebeweging, type Vec3 } from "../../kern/ruimte";
import type { Stand } from "../../kern/stand";
import type { TemplateResultaat } from "../../kern/templates/type";

type Doos = Pick<TemplateResultaat, "modulair" | "blokken" | "lades" | "scharnieren">;
type Kist = { min: Vec3; max: Vec3 };

const raakt = (a: Kist, b: Kist, as: 0 | 1 | 2): boolean => a.min[as] < b.max[as] - 1e-6 && b.min[as] < a.max[as] - 1e-6;

type Plan = NonNullable<NonNullable<Doos["modulair"]>["zwenk"]>;

/**
 * ZN2; 27.35, AK2, AK6, KL1 (0.9.12): hoe ver elke romp op de rand open naar buiten ligt (x, met teken). Een zwenkbak:
 * de weg opzij van haar eigen armstel (zonder opbouw: die van het plan), bij een bak op een bak opgeteld bij die van haar
 * ouder. Een romp zonder armen (vast of los) blijft staan, of gaat mee met de romp waar zij op staat.
 */
export function opzijPerRomp(plan: Plan): Map<string, number> {
  const ouder = new Map<string, string>([...plan.bakken.flatMap((b) => (b.maten ? [[b.romp, b.maten.ouder] as const] : [])), ...(plan.anderen ?? []).map((a) => [a.romp, a.ouder] as const)]);
  // (AT2: een bakje van een trap staat op de ouder; haar weg opzij telt al vanaf de ouder)
  const eigen = new Map(plan.bakken.map((b) => [b.romp, (b.kant === "links" ? -1 : 1) * (b.maten?.opzij ?? plan.opzij)]));
  const uit = new Map<string, number>();
  const van = (romp: string, diepte = 0): number => {
    if (uit.has(romp)) return uit.get(romp)!;
    const boven = ouder.get(romp);
    const dx = (eigen.get(romp) ?? 0) + (boven !== undefined && diepte < 8 ? van(boven, diepte + 1) : 0);
    uit.set(romp, dx);
    return dx;
  };
  for (const x of [...plan.bakken, ...(plan.anderen ?? [])]) van(x.romp);
  return uit;
}

/** De romp op de rand met dit voorvoegsel; "" (de doos) of een andere: geen. */
const rompMet = (plan: Plan, voor: string): { romp: string; voor: string } | undefined => (voor === "" ? undefined : [...plan.bakken, ...(plan.anderen ?? [])].find((b) => b.voor === voor));

/** AT2, AT4: hangt er boven dit bakje van een trap nog een bakje van dezelfde trap? Open blijft het erboven staan. */
const onderBakje = (plan: Plan, romp: string): boolean => {
  const eigen = plan.bakken.find((b) => b.romp === romp)?.trap;
  return !!eigen && plan.bakken.some((b) => b.trap?.armstel === eigen.armstel && b.trap.nr > eigen.nr);
};

/** ZO6, AT2: staat er een romp op de rand van deze romp, of hangt er een bakje van haar trap boven ("" = de doos: altijd)? */
const draagtIets = (plan: Plan, voor: string): boolean => {
  const romp = rompMet(plan, voor)?.romp;
  return voor === "" || (romp !== undefined && (plan.bakken.some((b) => b.maten?.ouder === romp) || (plan.anderen ?? []).some((a) => a.ouder === romp) || onderBakje(plan, romp)));
};

/** Het karton van één romp op de rand, dicht. */
function kartonVan(r: Doos, voor: string): Kist | undefined {
  const karton = r.blokken.filter((x) => x.groep === "bak" && x.id.startsWith(voor));
  return karton.length ? omhulling(karton) : undefined;
}

/**
 * ZN2: het karton van elke zwenkbak in de open stand (`opzij` naar buiten; zij komt op dezelfde hoogte uit); 27.35, KL1,
 * KL2 (0.9.12): ook de rompen zonder armen, waar zij staan (een vaste middenbak boven een vak van de doos).
 */
function openBakken(r: Doos, voor = ""): Kist[] {
  const plan = r.modulair?.zwenk;
  if (!plan) return [];
  const opzij = opzijPerRomp(plan);
  // (27.35, ZO6: gezien vanuit een romp die zelf naar buiten ligt: haar eigen weg eraf, en zonder haar zelf)
  const eigen = rompMet(plan, voor)?.romp;
  const weg = eigen !== undefined ? (opzij.get(eigen) ?? 0) : 0;
  const hoog = (b: { romp: string }): number => { const x = plan.bakken.find((y) => y.romp === b.romp); return x?.trap ? (x.maten?.omhoog ?? 0) : 0; };
  const eigenHoog = eigen !== undefined ? hoog({ romp: eigen }) : 0;
  return [...plan.bakken, ...(plan.anderen ?? [])].flatMap((b) => {
    const k = b.romp === eigen ? undefined : kartonVan(r, b.voor);
    if (!k) return [];
    const dx = (opzij.get(b.romp) ?? 0) - weg;
    const dy = hoog(b) - eigenHoog; // 27.35, AT2 (0.9.12): een trap staat open hoger
    return [{ min: [k.min[0] + dx, k.min[1] + dy, k.min[2]] as Vec3, max: [k.max[0] + dx, k.max[1] + dy, k.max[2]] as Vec3 }];
  });
}

/** KL2: het voorvoegsel van de beweging van een losse romp onder "Uit elkaar" (geen lade en geen scharnier heeft deze id). */
export const ROMP_BEWEGING = "romp.";

/**
 * 27.35, KL2 (0.9.12; MU9): een losse romp op de rand komt onder "Uit elkaar" recht omhoog, los van haar ouder, tot haar
 * bodem boven de hoogste romp op die rand hangt. Per losse romp één extra bak voor `rompBakken`: alle blokken met haar
 * voorvoegsel gaan mee (ook een front en een knop), en wat er los in ligt, stijgt daarna verder. Geen losse romp: een
 * lege lijst. Voorlopig: zij stijgt alleen onder "Uit elkaar" (geen eigen schuif); een romp óp een losse romp blijft staan.
 */
export function losseRompBakken(plan: Plan, blokken: readonly Blok3D[]): RompBak[] {
  const anderen = plan.anderen ?? [];
  const top = (voor: string) => Math.max(0, ...blokken.filter((b) => b.groep === "bak" && b.id.startsWith(voor)).map((b) => b.max[1]));
  return anderen.flatMap((a): RompBak[] => {
    const eigen = blokken.filter((b) => b.id.startsWith(a.voor));
    if (a.koppeling !== "los" || !eigen.length) return [];
    const k = omhulling(eigen);
    const buren = [...plan.bakken.filter((b) => (b.maten?.ouder ?? a.ouder) === a.ouder), ...anderen.filter((b) => b.ouder === a.ouder)];
    return [{ pad: a.romp, min: k.min, max: k.max, voor: a.voor, rand: Math.max(...buren.map((b) => top(b.voor))), beweging: `${ROMP_BEWEGING}${a.romp}` }];
  });
}

/**
 * V837 (O-096-64): de onderkant van de open zwenkbak recht boven iets (`kist`) in de doos van de zwenkniveaus, of
 * undefined (niets erboven). `voor`: het voorvoegsel van de romp: de doos zelf (""), of (27.35, ZO6, 0.9.12) een bak waar
 * een andere bak op staat: wat erin ligt, stopt onder de open bak van de volgende laag.
 */
export function zwenkPlafond(r: Doos, kist: Kist, voor: string | undefined): number | undefined {
  if (!r.modulair?.zwenk || !draagtIets(r.modulair.zwenk, voor ?? "")) return undefined;
  const boven = openBakken(r, voor ?? "").filter((b) => raakt(b, kist, 0) && raakt(b, kist, 2) && b.min[1] >= kist.min[1]);
  return boven.length ? Math.min(...boven.map((b) => b.min[1])) : undefined;
}

/** Wat recht omhoog uit de doos of (ZO6) uit een bak met een bak erop beweegt (een inzet, een losse bak met een lade), met zijn omhulling en zijn romp. */
function omhoog(r: Doos): { l: Ladebeweging; kist: Kist; voor: string }[] {
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  // (27.35: niet wat in een romp zit waar niets op staat; OB8: en niet wat in de romp onder de doos zit: haar bovenkant is dicht)
  const plan = r.modulair!.zwenk!;
  const bakken = [...plan.bakken, ...(plan.anderen ?? []), ...(plan.onder ? [plan.onder] : [])].map((b) => b.voor);
  return (r.lades ?? []).flatMap((l) => {
    const voor = bakken.find((v) => l.id.startsWith(v)) ?? "";
    if (l.richting[1] < 0.5 || !draagtIets(plan, voor)) return [];
    const blokken = l.blokken.map((id) => perId.get(id)).filter((b): b is Blok3D => b !== undefined);
    return blokken.length ? [{ l, kist: omhulling(blokken), voor }] : [];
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
  if (!plan || (!plan.bakken.length && !plan.anderen?.length) || !r.lades?.length) return s;
  const op = omhoog(r);
  const lades = { ...s.lades };
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  // (1)
  // V846: wat onder een open zwenkbak ligt, stopt daar (2) en komt niet op de hoogte van de lade: het houdt haar niet tegen
  // 27.35, AK2 (0.9.12): de weg opzij van het armstel van deze bak
  const opzij = opzijPerRomp(plan);
  // (ZO6: ook wat uit de bak eronder omhoog gaat, waar die bak open ligt)
  const stijgt = [...op.map((x) => ({ ...x.kist, voor: x.voor })), ...(uitElkaar ? (r.modulair?.rompBakken ?? []).filter((b) => !b.beweging.startsWith(ROMP_BEWEGING) && draagtIets(plan, b.voor)) : [])]
    .filter((k) => zwenkPlafond(r, k, k.voor) === undefined)
    .map((k) => {
      const dx = opzij.get(rompMet(plan, k.voor)?.romp ?? "") ?? 0;
      return { voor: k.voor, min: [k.min[0] + dx, k.min[1], k.min[2]] as Vec3, max: [k.max[0] + dx, k.max[1], k.max[2]] as Vec3 };
    });
  for (const bak of plan.bakken) {
    const naar = bak.kant === "links" ? 1 : -1;
    const uit = Math.abs(opzij.get(bak.romp) ?? plan.opzij);
    for (const l of r.lades.filter((x) => bak.naadLades.includes(x.id) && lades[x.id])) {
      const k = omhulling(l.blokken.flatMap((b) => perId.get(b) ?? []));
      const front = (naar > 0 ? k.max[0] : -k.min[0]) - uit;
      const ruimte = Math.min(Infinity, ...stijgt.filter((x) => x.voor !== bak.voor && raakt(x, k, 2)).map((x) => (naar > 0 ? x.min[0] : -x.max[0]) - front));
      lades[l.id] = Math.min(lades[l.id]!, Math.max(0, ruimte / l.afstand));
    }
  }
  // (2)
  for (const { l, kist, voor } of op) {
    const plafond = zwenkPlafond(r, kist, voor);
    if (plafond === undefined || !lades[l.id] || l.afstand <= 0) continue;
    const hoogst = Math.max(0, (plafond - kist.max[1]) / (l.afstand * l.richting[1]));
    if (lades[l.id]! <= hoogst) continue;
    lades[l.id] = hoogst;
    // LN2: een lade in een losse bak die niet boven de rand komt, blijft in die bak
    for (const x of r.lades) if (x.naBak === l.id) lades[x.id] = 0;
  }
  return { ...s, lades };
}
