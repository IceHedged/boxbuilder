// H27, 27.35 GG2, OB7, HB9, FA3 (0.9.12; 27.31: de naam van een romp, de letters achter een code): de naam van elke romp
// van de opbouw voor de gebruiker en de letters achter de codes van haar kartondelen. De standaard (GG1): "Zwenkbak
// links", "Zwenkbak rechts", Z en ZR, zoals 27.31. Dit bestand hoort bij de lichte laag: geen import van de regels.
// Zuivere functies, geen DOM.
import type { Bouwplan } from "../../kern/bouwplan";
import type { RompNaam } from "../../kern/modulair/romp-bediening";
import type { Ontwerp } from "../../kern/ontwerp";
import type { TemplateResultaat } from "../../kern/templates/type";
import { isLadekast } from "./eronder";
import { lagenVan, opbouwVan, ROMP_LINKS, ROMP_RECHTS, type Knoop, type Opbouw } from "./opbouw";
import { naamMetNummer } from "./splitpennen";
import { DOOS } from "./zones";

/**
 * FA3: de letters per plaats in de boom. Een zwenkbak op laag 1: Z; een tweede soort op dezelfde plaats: de letter met R
 * (ZR). Een zwenkbak op een zwenkbak: ZB, ZC, ZD (voorlopig: het besluit van STOP 1 noemt Z2, Z3 en Z4, maar "AZ2" is
 * ook het tweede exemplaar van de bodem AZ op het grijsbord). Vast op de rand (de middenbak): ZM; los: ZL; de romp onder
 * de doos: ZO als ladevak, ZP als ladekast (voorlopig: de letter draagt de naam van de romp). De bakjes van een trap, van
 * onder naar boven: ZTA, ZTB, ZTC, ZTD (AT2, BO7, voorlopig: hun gaten zitten elk op een andere plaats, dus hun wanden zijn
 * verschillende platen). Een schaal van de kap: ZK (`KAP_LETTER`).
 */
export const ROMP_LETTER = { zwenk: ["Z", "ZB", "ZC", "ZD"], vast: "ZM", los: "ZL", onder: "ZO", ladekast: "ZP", trap: ["ZTA", "ZTB", "ZTC", "ZTD"], over: ["ZE", "ZF", "ZG", "ZH"] } as const;

/** FA3: de letters van een schaal; de schaal met het handvat heeft gaten in haar dak en daarom eigen codes (BO7). */
export const KAP_LETTER = { gewoon: "ZK", handvat: "ZKR" } as const;

/** AK3: het aantal zwenkkoppelingen van een romp tot de eerste romp (een zwenkbak op de doos: 1). */
export function zwenkDiepte(ob: Opbouw, romp: string): number {
  let n = 0;
  let nu: string | undefined = romp;
  for (let i = 0; nu !== undefined && nu !== DOOS && i < 16; i++) {
    const k: Knoop | undefined = ob.knopen[nu];
    if (!k) break;
    if (k.koppeling.soort === "zwenk") n++;
    nu = k.ouder ?? DOOS;
  }
  return n;
}

/** AT1: het hoeveelste bakje van onderen van een trap deze romp is (vanaf 1); geen bakje van een trap: undefined. */
function trapNummer(ob: Opbouw, romp: string): number | undefined {
  const armstel = (n: string) => { const k = ob.knopen[n]?.koppeling; return k?.soort === "zwenk" && ob.armstellen?.[k.armstel]?.soort === "trap" ? k.armstel : undefined; };
  const eigen = armstel(romp);
  return eigen === undefined ? undefined : Object.keys(ob.knopen).filter((n) => armstel(n) === eigen).indexOf(romp) + 1;
}

/**
 * AT2, BO7, BO8, HB9 (RP5): de soorten zoals de bouwer ze maakt. De bakjes van een trap zijn even groot, maar de draaipunten verspringen per
 * bakje langs de wand: elk bakje heeft zijn gaten op een andere plaats. Elk bakje is daarom een eigen soort, met eigen codes, eigen kruisjes
 * op het grijsbord en een eigen naam. (De controle "de bakjes zijn gelijk", AT1, gebruikt de soorten van RP5 zelf.)
 */
export function bouwSoorten<S extends { rompen: string[] }>(o: Pick<Ontwerp, "modulair">, soorten: readonly S[]): S[] {
  const ob = opbouwVan(o);
  return soorten.flatMap((s) => (s.rompen.length > 1 && trapNummer(ob, s.rompen[0]!) !== undefined ? s.rompen.map((n) => ({ ...s, rompen: [n] })) : [s]));
}

/** De kant van een romp: de zone links of rechts van haar of van haar eerste voorouder met zo'n zone. */
function kantVan(ob: Opbouw, romp: string): "links" | "rechts" | undefined {
  let nu: string | undefined = romp;
  for (let i = 0; nu !== undefined && nu !== DOOS && i < 16; i++) {
    const k: Knoop | undefined = ob.knopen[nu];
    if (!k) return undefined;
    if ("op" in k.plaats && (k.plaats.op === "links" || k.plaats.op === "rechts")) return k.plaats.op;
    nu = k.ouder ?? DOOS;
  }
  return undefined;
}

/**
 * FA3, OB7 (27.31: gelijke rompen hebben dezelfde codes): de letter achter de codes van elke soort romp, in de volgorde
 * van de soorten; de doos (de eerste romp) heeft geen letter. Elke soort haar eigen letter.
 */
export function rompLetters(o: Pick<Ontwerp, "modulair">, soorten: readonly { rompen: readonly string[] }[]): Map<string, string> {
  const ob = opbouwVan(o);
  const uit = new Map<string, string>();
  const bezet = new Set<string>();
  for (const s of soorten) {
    const romp = s.rompen[0]!;
    if (s.rompen.includes(DOOS)) continue;
    const k = ob.knopen[romp];
    const eerste = romp === ob.onder ? (isLadekast(o) ? ROMP_LETTER.ladekast : ROMP_LETTER.onder) : k?.koppeling.soort === "los" ? ROMP_LETTER.los : k?.koppeling.soort === "vast" ? ROMP_LETTER.vast : trapNummer(ob, romp) !== undefined ? ROMP_LETTER.trap[Math.min(4, trapNummer(ob, romp)!) - 1]! : ROMP_LETTER.zwenk[Math.min(4, Math.max(1, zwenkDiepte(ob, romp))) - 1]!;
    const letter = [eerste, `${eerste}R`, ...ROMP_LETTER.over].find((x) => !bezet.has(x)) ?? `${eerste}R`;
    bezet.add(letter);
    for (const n of s.rompen) uit.set(n, letter);
  }
  return uit;
}

/** FA3: de patronen van de letters voor de naam van een deel (`Vorm.letters`): de langste eerst. */
export const LETTER_NAMEN: readonly (readonly [RegExp, string])[] = [
  [/^(.+)ZMR$/, "box.romp.middenbak"],
  [/^(.+)ZLR$/, "box.romp.losseBak"],
  [/^(.+)Z[BCD]R$/, "box.romp.zwenkBoven"],
  [/^(.+)ZT[A-D]R?$/, "box.romp.trapBakje"],
  [/^(.+)ZKR$/, "box.romp.kap"],
  [/^(.+)ZK$/, "box.romp.kap"],
  [/^(.+)ZR$/, "box.romp.zwenkRechts"],
  [/^(.+)ZM$/, "box.romp.middenbak"],
  [/^(.+)ZL$/, "box.romp.losseBak"],
  [/^(.+)ZO$/, "box.romp.onder"],
  [/^(.+)ZP$/, "box.romp.ladekast"],
  [/^(.+)Z[BCD]$/, "box.romp.zwenkBoven"],
  [/^(.+)Z[E-H]$/, "box.romp.bak"],
  [/^(.+)Z$/, "onderdeel.zwenkBak"],
];

/**
 * GG2, HB9 (27.31: de naam van een romp): de naam van een romp voor de gebruiker. Haar titel als zij die heeft; anders
 * afgeleid uit haar plaats en haar koppeling. De doos: undefined (de naam van altijd).
 */
export function rompNaamVan(o: Pick<Ontwerp, "modulair">, romp: string): RompNaam | undefined {
  if (romp === DOOS) return undefined;
  const ob = opbouwVan(o);
  const k = ob.knopen[romp];
  if (k?.titel) return { sleutel: "box.romp.titel", nummer: k.titel };
  if (romp === ob.onder) return { sleutel: isLadekast(o) ? "box.romp.ladekast" : "box.romp.onder" };
  // GG2: "Kap voor", "Kap achter"
  if (k?.soort === "schaal") return { sleutel: "rand" in k.plaats && k.plaats.rand === "voor" ? "box.romp.kapVoor" : "box.romp.kapAchter" };
  const trap = trapNummer(ob, romp);
  if (trap !== undefined) return { sleutel: "box.romp.trapBakjeNr", nummer: trap };
  const kant = kantVan(ob, romp);
  if (!k || k.koppeling.soort === "zwenk") {
    const diepte = k ? zwenkDiepte(ob, romp) : 1;
    // 27.31: de twee bakken van de standaard; een bak die er niet is (uit een bestand): zoals nu
    // (BD3: een bak die naar de andere kant verplaatst is, heet naar haar kant; haar naam in het bestand blijft, GG2)
    if (diepte <= 1) return { sleutel: kant === "links" || (kant === undefined && romp === ROMP_LINKS) ? "box.romp.zwenkLinks" : romp === ROMP_RECHTS || kant === "rechts" || !k ? "box.romp.zwenkRechts" : "box.romp.zwenkBak" };
    return { sleutel: kant === "links" ? "box.romp.zwenkLinksLaag" : kant === "rechts" ? "box.romp.zwenkRechtsLaag" : "box.romp.zwenkLaag", nummer: diepte };
  }
  const midden = "op" in k.plaats && k.plaats.op === "midden";
  if (k.koppeling.soort === "los") return { sleutel: kant === "links" ? "box.romp.losLinks" : kant === "rechts" ? "box.romp.losRechts" : "box.romp.losseBak" };
  if (midden) return { sleutel: "box.romp.middenbak" };
  return { sleutel: "box.romp.vasteBak", nummer: lagenVan(ob, DOOS).get(romp) ?? 1 };
}

/**
 * OB7, HB9 (27.31: gelijke bakken zijn één onderdeel "Zwenkbak"): de naam van een soort met meer dan één romp, zonder
 * haar kant: "Zwenkbak", "Zwenkbak, laag 2", "Losse bak". Een titel gaat voor.
 */
export function soortNaamVan(o: Pick<Ontwerp, "modulair">, romp: string): RompNaam {
  const ob = opbouwVan(o);
  const k = ob.knopen[romp];
  if (k?.titel) return { sleutel: "box.romp.titel", nummer: k.titel };
  if (romp === ob.onder) return rompNaamVan(o, romp)!;
  if (k?.koppeling.soort === "los") return { sleutel: "box.romp.losseBak" };
  if (k?.koppeling.soort === "vast") return { sleutel: "box.romp.vasteBak", nummer: lagenVan(ob, DOOS).get(romp) ?? 1 };
  if (trapNummer(ob, romp) !== undefined) return { sleutel: "box.romp.trapBakje" };
  const diepte = zwenkDiepte(ob, romp);
  return diepte > 1 ? { sleutel: "box.romp.zwenkLaag", nummer: diepte } : { sleutel: "box.romp.zwenkBak" };
}

/** AK7, HB9: armen van een andere maat heten naar hun code: "Arm (ZAB)". `arm.2` is het onderdeel van de tweede maat (`armDeelVan`). */
export function metArmSoorten(plan: Bouwplan): Bouwplan {
  const soort = (id: string) => /^arm\.(\d+)$/.exec(id)?.[1];
  return { ...plan, delen: plan.delen.map((d) => (soort(d.id) !== undefined ? { ...d, naam: `onderdeel.zwenkArm${String.fromCharCode(64 + Number(soort(d.id)))}` } : d)) };
}

/** HB9 (de aansluiting `groepNaam`): zwenkbakken van dezelfde hogere laag: "Zwenkbak, laag 2"; elke andere groep: de naam van altijd. */
export function groepNaam(o: Pick<Ontwerp, "modulair">, rompen: readonly string[]): string | undefined {
  const namen = new Set(rompen.filter((n) => n !== DOOS).map((n) => soortNaamVan(o, n)).map((n) => (n.sleutel === "box.romp.zwenkLaag" ? naamMetNummer({ sleutel: n.sleutel, waarden: { n: String(n.nummer) } }) : "")));
  return namen.size === 1 && !rompen.includes(DOOS) ? [...namen][0] || undefined : undefined;
}

/**
 * BO2, AK7 (27.31, armen en draaipunten: 3 lagen): de naam van de armplaat noemt het aantal lagen uit het ontwerp: bij boren 2, of
 * wat het armstel zegt. Drie lagen en de code ZA: de naam van altijd (`deel.ZA`), het resultaat verandert niet.
 */
export function metArmNamen(r: TemplateResultaat): TemplateResultaat {
  const lagen = new Map<string, number>();
  for (const a of (r.modulair?.zwenk?.bakken ?? []).flatMap((b) => b.armen)) {
    const code = r.blokken.find((b) => b.id === a.blokken[0])?.code;
    if (code !== undefined && !lagen.has(code)) lagen.set(code, a.blokken.length);
  }
  const naam = (code: string): string | undefined => {
    const n = lagen.get(code);
    return n === undefined || (n === 3 && code === "ZA") ? undefined : n === 3 ? "deel.ZA" : `deel.ZA.lagen${n}`;
  };
  return r.karton.some((k) => naam(k.code) !== undefined) ? { ...r, karton: r.karton.map((k) => (naam(k.code) !== undefined ? { ...k, naam: naam(k.code)! } : k)) } : r;
}
