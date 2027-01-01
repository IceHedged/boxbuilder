// H27, 27.35 HB3, HB6, HB8, SA1–SA5, FA25, FA26 (0.9.12, fase F): de stappen van de kap: wat de handleiding van een doos met een kap
// aan de gedeelde stappen toevoegt of verandert. (1) De twee helften worden los gebouwd; dan komt op elk eerst de strook linnen,
// daarna worden zij buiten en binnen bekleed en krijgen zij de sluiting; pas dan komt de kap op de doos (voorlopig: los bekleden kan
// op de tafel; met de doos en de trap eraan niet). (2) De trap onder een kap: de strips en de stopnokken binnen in de doos, op vulringen.
// (3) De notities daarbij. Dit bestand hoort bij de lichte laag: geen import van de regels. Zuivere functies, geen DOM. Maten in mm.
import type { HStap, Tekst } from "../../kern/handleiding";
import { lus } from "../../kern/bouwstenen/sluiting";
import { P } from "../../kern/ontwerp";
import type { TemplateResultaat } from "../../kern/templates/type";

type Doos = Pick<TemplateResultaat, "modulair" | "blokken" | "karton" | "scharnieren" | "lades">;
type Stap = Omit<HStap, "nummer" | "aanzicht">;
type Trap = NonNullable<NonNullable<NonNullable<Doos["modulair"]>["zwenk"]>["trappen"]>[number];

/** HB3, HB6, SA5: de samenvoegingen van de kap (bouwplan.ts; de test houdt ze gelijk). */
export const SAMEN_KAP = { scharnier: "kapScharnier", handvat: "handvatOpKap" } as const;
/** HB6: de id en het recept van de stap met de stroken linnen op de twee losse helften. */
export const KAP_LINNEN = "kapLinnen";
/** FA26, SA5: het onderdeel van het handvat in het bouwplan. */
export const HANDVAT_DEEL = "beugel";
/** FA26 (voorlopig): een strook linnen per been, zo breed als het been: 20 op het been en 20 door het dak en erbinnen; de snede is 1 langer en 1 breed. */
export const HANDVAT_LINNEN = { breedte: 15, lijm: 20, snede: 16, spleet: 1 } as const;

const mm = (x: number) => String(Math.round(x * 10) / 10).replace(".", ",");
const kapVan = (r: Pick<Doos, "modulair">) => r.modulair?.zwenk?.kap;

/** SA1: is dit onderdeel een helft van de kap? */
export const isKaphelft = (r: Pick<Doos, "modulair">, onderdeel: string | undefined): boolean => onderdeel !== undefined && (kapVan(r)?.schalen ?? []).some((s) => s.romp === onderdeel);

/** SA1, H18.3: bekleedt dit vlak een helft van de kap, buiten of binnen (`bouwKap` geeft de namen)? */
export const isKapVlak = (r: Pick<Doos, "modulair">, vlak: string): boolean => (kapVan(r)?.schalen ?? []).some((s) => vlak.startsWith(`kap${s.rand === "voor" ? "Voor" : "Achter"}.`));

/** ZO8, FA25: ligt deze trap binnen de wand van haar ouder (onder een kap)? */
export const isTrapBinnen = (trap: Pick<Trap, "spleet"> | undefined): trap is Trap & { spleet: number } => trap?.spleet !== undefined;

/** SA4 (`bouwKap`): de lus zit op kap voor, het lipje met de pen op kap achter. */
const isMetLus = (r: Pick<Doos, "modulair">, onderdeel: string | undefined): boolean => kapVan(r)?.sluiting === "penLus" && kapVan(r)!.schalen[0].romp === onderdeel;

/** De dikte van één plaat karton: de dunste maat van de bodem van de doos. */
const dikte = (r: Pick<Doos, "blokken">): number => { const b = r.blokken.find((x) => x.groep === "bak" && x.materiaal === "karton" && !x.prisma)!; return Math.min(...[0, 1, 2].map((i) => b.max[i]! - b.min[i]!)); };

/** FA25, BO5: zoveel van elk been ligt plat op de strip: wat er na de wand, de vulring en de strip van over is. */
export const beenOpStrip = (r: Pick<Doos, "blokken">, trap: Trap & { spleet: number }): number => Math.round((trap.splitpen.lengte - (dikte(r) + 2 * P) - trap.spleet - (trap.strip.dikte + 2 * P)) * 10) / 10;

/** AT4, FA25: binnen gemeten: van de beklede korte wand tot de stopnok (de maten van de trap tellen vanaf de buitenkant). */
export const nokVanBinnen = (r: Pick<Doos, "blokken">, trap: Trap): number => Math.max(0, trap.nok.rand - dikte(r) - 2 * P);

/** HB3, HB6: schikt de stappen van de kap. Geen kap: niets verandert. */
export function kapStappen(r: Doos, uit: Stap[]): void {
  const kap = kapVan(r);
  if (!kap) return;
  const [eerste, tweede] = kap.schalen.map((s) => s.romp) as [string, string];
  const bouw = (romp: string) => uit.findIndex((s) => s.onderdeel === romp && s.soort === "bouw");
  // SA1: de uitleg noemt de platen van deze kap (H18.3 heeft een zijwand en een halve voor- en achterwand)
  for (const s of kap.schalen) {
    const stap = uit[bouw(s.romp)];
    const code = (id: string) => r.blokken.find((b) => b.id === id)?.code ?? "";
    if (stap) stap.uitleg = { sleutel: "huitleg.kapBouwen", waarden: { wand: code(s.blokken.wand), dak: code(s.blokken.dak), kop: code(s.blokken.kop[0]) } };
  }
  // HB6 (20.6): eerst beide helften bouwen, dan het linnen op hun kale karton, dan pas hun papier
  const [i, j] = [bouw(eerste), bouw(tweede)];
  const op = uit.find((s) => s.samenvoeging === SAMEN_KAP.scharnier);
  if (i >= 0 && j > i && op) {
    const [na] = uit.splice(j, 1);
    uit.splice(i + 1, 0, na!);
    const { vlak, scharnieren } = op;
    // (niet het linnen van het handvat: dat komt in zijn eigen stap)
    const stroken = op.nieuw.filter((id) => scharnieren.includes(id.split(":")[0]!));
    uit.splice(i + 2, 0, {
      id: KAP_LINNEN, soort: "greep", vormstap: KAP_LINNEN, kop: { sleutel: "hkop.kapLinnen" }, uitleg: { sleutel: "huitleg.kapLinnen" }, bouw: [], codes: na!.codes,
      ...(vlak ? { vlak } : {}), scharnieren, zichtbaar: [...uit[i]!.zichtbaar, ...na!.zichtbaar, ...stroken], nieuw: stroken,
    });
    delete op.vlak;
    op.scharnieren = [];
  }
  // (BC10: het linnen blijft op elke helft te zien, ook zolang zij los is)
  const linnen = op ? op.zichtbaar.filter((id) => id.includes(":")) : [];
  for (const s of uit.slice(uit.findIndex((x) => x.id === KAP_LINNEN) + 1)) {
    // (FA29: het handvat komt op de losse achterste helft)
    const helft = s.samenvoeging === SAMEN_KAP.handvat ? kap.schalen[1] : kap.schalen.find((x) => x.romp === s.onderdeel);
    if (helft) s.zichtbaar = [...new Set([...s.zichtbaar, ...linnen.filter((id) => id.endsWith(`:${helft.blokken.wand}`))])];
  }
  for (const s of uit) {
    if (isKaphelft(r, s.onderdeel) && s.soort === "bekleed") s.uitleg = { sleutel: s.fase === 6 ? (isMetLus(r, s.onderdeel) ? "huitleg.kapBinnenSluiting" : "huitleg.kapBinnen") : "huitleg.kapBuiten" };
    else if (s.onderdeel === HANDVAT_DEEL && s.soort === "bouw") s.uitleg = { sleutel: "huitleg.kapHandvatLagen", waarden: { n: String(s.nieuw.length) } };
    // SA4: de sluiting loopt over de naad: zij hoort bij beide helften
    else if (s.sluiting) {
      s.kop = { sleutel: "hkop.kapSluiting" };
      s.uitleg = { sleutel: "huitleg.kapSluiting" };
    }
    if (s.soort === "klaar" && s.uitleg.sleutel.startsWith("huitleg.klaarTrap")) s.uitleg = { sleutel: s.uitleg.sleutel.replace("klaarTrap", "klaarKapTrap") };
  }
}

/** FA25: de kop blijft; de uitleg van de stopnok, de strips en het eerste bakje van een trap binnen in haar ouder. `ouder`: haar lid. */
export function trapBinnenUitleg(r: Doos, trap: Trap & { spleet: number }, soort: "nok" | "strips" | "bakjes", nr: number, s: Stap, ouder: string): void {
  const boren = r.modulair?.zwenk?.gaten === "boren";
  const nok = trap.nokken.length > 0;
  if (soort === "nok") {
    const a = nokVanBinnen(r, trap);
    s.uitleg = { sleutel: `samen.kapNok.uitleg${a < 0.5 ? "" : "Maat"}`, sleutels: { ouder }, waarden: { code: trap.nokCode, b: mm(trap.nok.breedte), a: mm(a), gat: mm(trap.inOuder[0] - trap.nok.rand - trap.nok.breedte - 2 * P) } };
  } else if (soort === "strips") {
    s.uitleg = { sleutel: `samen.kapStrips.uitleg${boren ? "Boren" : ""}`, sleutels: { ouder, steun: nok ? "samen.kapStrips.nok" : "samen.kapStrips.zonderNok" }, waarden: { n: String(trap.strips[0]!.punten.length) } };
  } else if (nr === 1) {
    s.uitleg = { ...s.uitleg, sleutel: `samen.kapBakje.uitleg${boren ? "Boren" : ""}${nok ? "" : "ZonderNok"}` };
  }
}

/** FA25, BO16, BO17: wat een stap van een trap binnen in haar ouder nog nodig heeft: de vulringen, en de steun onder het eerste bakje. */
export function trapBinnenNotities(r: Doos, trap: Trap & { spleet: number }, soort: "nok" | "strips" | "bakjes", nr: number): Tekst[] {
  if (soort === "strips") return [{ sleutel: "nodig.kapVulring", waarden: { n: String(trap.strips.length), lagen: String(Math.max(1, Math.round(trap.spleet / dikte(r)))), b: mm(trap.strip.breedte), d: mm(trap.splitpen.gat) } }, { sleutel: "nodig.lichtDraaien" }];
  // (ZO8: met bakje 2 erop dragen de bakjes elkaar; met de stroken er nog onder staat de trap te hoog voor de kap)
  return soort === "bakjes" && nr <= 2 ? [{ sleutel: nr === 1 ? "nodig.kapSteun" : "nodig.kapSteunWeg" }] : [];
}

/** BO16, BO17, FA25: bij het binnen bekleden van de ouder van zo'n trap: eerst de gaten open, want haar binnenpapier komt vóór de strips. */
export function voorBinnenpapier(r: Doos, romp: string): Tekst[] {
  const trap = r.modulair?.zwenk?.gaten === "boren" ? (r.modulair.zwenk.trappen ?? []).find((x) => isTrapBinnen(x) && x.ouder === romp) : undefined;
  return trap ? [{ sleutel: "zwenk.notitie.kapGatenEerst", waarden: { n: String(trap.strips.length) } }] : [];
}

/** HB6, FA26, SA4: wat de stappen van de kap nodig hebben. */
export function kapNodig(r: Doos, s: Pick<HStap, "id" | "vormstap" | "samenvoeging" | "soort"> & Partial<Pick<HStap, "onderdeel" | "fase">>): { hulp?: Tekst[]; notities?: Tekst[] } | undefined {
  const kap = kapVan(r);
  if (!kap) return undefined;
  if (s.vormstap === KAP_LINNEN) return { hulp: [{ sleutel: "hulp.potlood" }], notities: [{ sleutel: "nodig.kapLinnenVrij" }] };
  if (s.samenvoeging === SAMEN_KAP.scharnier) return { hulp: [{ sleutel: "hulp.vouwbeen" }], notities: [{ sleutel: "nodig.kapDichtDrogen" }] };
  if (s.samenvoeging === SAMEN_KAP.handvat) return { notities: [{ sleutel: "nodig.kapHandvatLinnen", waarden: { b: mm(HANDVAT_LINNEN.breedte), l: mm(2 * HANDVAT_LINNEN.lijm) } }, { sleutel: `nodig.kapTillen${kap.sluiting === "lint" ? "Lint" : ""}` }] };
  if (s.soort === "bekleed" && s.onderdeel === HANDVAT_DEEL) return { notities: [{ sleutel: "nodig.kapHandvatHoek" }] };
  const helft = kap.schalen.find((x) => x.romp === s.onderdeel);
  const notities = helft ? helftNotities(r, kap, helft, s) : [];
  return notities.length ? { notities } : undefined;
}

/** SA1, SA4, FA26, FA29: wat de bouwer moet weten bij het bouwen en het bekleden van één losse helft van de kap. */
function helftNotities(r: Doos, kap: NonNullable<ReturnType<typeof kapVan>>, helft: (typeof kap)["schalen"][number], s: Partial<Pick<HStap, "soort" | "fase">>): Tekst[] {
  const code = (id: string) => r.blokken.find((b) => b.id === id)?.code ?? "";
  const greep = helft === kap.schalen[1] ? kap.handvat : undefined;
  if (s.soort === "bouw") {
    // SA1, SA2: een halve kopwand is soms bijna vierkant: welke maat staat rechtop?
    const kop = r.karton.find((k) => k.code === code(helft.blokken.kop[0]));
    return [
      ...(kop ? [{ sleutel: "nodig.kapKopwand", waarden: { code: kop.code, h: mm(kop.breedte), d: mm(kop.lengte) } }] : []),
      // FA26: de sneden in het dak achter komen bij de naad
      ...(greep ? [{ sleutel: "nodig.kapSneden", waarden: { dak: code(helft.blokken.dak), m: mm(greep.sneden[0]!.y) } }] : []),
    ];
  }
  if (s.soort !== "bekleed") return [];
  // BR1, K8: de twee vellen van de kopwanden zijn elkaars spiegelbeeld
  if (s.fase !== 6) return [{ sleutel: "nodig.kapSpiegel" }];
  // BV4, S8: de sluiting gaat vóór het binnenpapier (dat dekt de uiteinden van de lus). De helft ligt daarna op haar dak: wat er al op zit, krijgt een steun
  const met = kap.sluiting === "penLus";
  const hoog = lus().hoogte;
  return [
    ...(greep ? [{ sleutel: "nodig.kapHandvatOnder", waarden: { n: String(greep.blokken.length) } }] : []),
    ...(met ? [isMetLus(r, helft.romp) ? { sleutel: "nodig.kapLusOnder", waarden: { h: mm(hoog), n: String(Math.ceil(hoog / dikte(r) - 1e-9)) } } : { sleutel: "nodig.kapPenVrij" }] : []),
  ];
}
