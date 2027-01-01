// H27, 27.31 (OD4, AR2, RP5, ZN3; V601, V603): het bouwplan van de zwenkniveaus: de onderdelen en de samenvoegingen.
// Verplaatst uit regels.ts (0.9.12, fase B). 27.35, OB7, HB1–HB5 (0.9.12): per soort romp één onderdeel en per ouder
// haar samenvoegingen, van onder naar boven. Zuivere functies, geen DOM.
import type { Bouwplan, OnderdeelDef, SamenDef } from "../../kern/bouwplan";
import { BASIS } from "../../kern/modulair/basis";
import type { Blok3D } from "../../kern/ruimte";
import type { TemplateResultaat } from "../../kern/templates/type";
import { ZWENK_LINKS } from "../../kern/modulair/rompen";
import { ARM_CODE, ARMEN_OP_DOOS, BAKKEN_OP_ARMEN, GROEP_ARM, ZWENKBAK } from "./armstel";
import type { ZwenkPlan } from "./regels";
import { HANDVAT_LINNEN } from "./schaal";
import { ARM_DEEL, armDeelVan, isNokDeel, naamMetNummer } from "./splitpennen";

/** KL1, HB3: een vaste romp op de rand van haar ouder lijmen; KL2: een losse romp op de rand zetten. */
export const VAST_OP_RAND = "vastOpRand";
export const LOS_OP_RAND = "losOpRand";

/** HB5, HB7: een trap: de stopnok op de wand lijmen, de strips op de ouder, dan elk bakje op de strips, van onder naar boven (de id van haar onderdeel erachter). */
export const NOK_OP_WAND = "nokOpWand";
export const STRIPS_OP_ROMP = "stripsOpRomp";
export const BAKJES_OP_STRIPS = "bakjesOpStrips";

/** HB3, HB6, SA3: de kap als laatste op de doos: met het linnen van haar scharnieren; FA26, FA29: daarvóór het handvat, met twee stroken linnen door het dak van de losse achterste helft. */
export const KAP_SCHARNIEREN = "kapScharnier";
export const HANDVAT_OP_KAP = "handvatOpKap";

const DOOS = BASIS.zwenk.segment;

/** RP5: de id van het onderdeel van een romp: de linker zwenkbak heet "zwenkbak" (27.31), elke andere romp naar haar naam. */
export const rompDeelId = (romp: string): string => (romp === ZWENK_LINKS ? ZWENKBAK : romp);

/** De id van een samenvoeging bij een ouder: bij de doos de naam van 27.31, bij een andere ouder met haar onderdeel erachter. */
const bij = (id: string, ouder: string): string => (ouder === DOOS ? id : `${id}.${ouder}`);

/**
 * HB3, HB5, FA21 (27.31: eerst buiten, dan de armen, dan binnen): de samenvoegingen van de opbouw, van onder naar boven.
 * Per ouder: eerst een stopnok (lijm), dan de armen of de strips op de ouder (splitpen); dan wordt de ouder binnen bekleed met
 * haar inhoud; dan de vaste rompen (lijm), dan de bakken op de armen, dan de losse rompen. Draagt de ouder geen armen,
 * dan is zij eerst helemaal af. `montage`: per romp met armen de samenvoeging die tussen haar buitenkant en haar binnenkant komt. `deel`: het onderdeel
 * van een romp (gelijke rompen: dat van de eerste). `armVan`: het onderdeel van de armen van een bak (AK7: per maat één).
 */
export function montages(plan: Pick<ZwenkPlan, "bakken" | "anderen" | "soorten" | "onder" | "trappen" | "hoeklinnen">, armVan: (romp: string) => string = () => ARM_DEEL): { samen: SamenDef[]; montage: Map<string, string>; deel: (romp: string) => string } {
  const leden = [...plan.bakken.map((b) => ({ romp: b.romp, ouder: b.maten?.ouder ?? DOOS, soort: b.soort, koppeling: b.trap ? ("trap" as const) : ("zwenk" as const) })), ...(plan.anderen ?? []).map((a) => ({ romp: a.romp, ouder: a.ouder, soort: a.soort, koppeling: a.koppeling }))];
  const eerste = new Map<number, string>();
  for (const l of leden) if (!eerste.has(l.soort)) eerste.set(l.soort, l.romp);
  const deel = (romp: string): string => {
    const l = leden.find((x) => x.romp === romp);
    return l ? rompDeelId(eerste.get(l.soort)!) : DOOS;
  };
  // KL2, HB3: een losse romp komt pas op haar plaats na alles wat vast of aan armen zit, op elke laag. Wat op een losse romp staat, komt daarna:
  // `los` telt de losse rompen van een onderdeel tot de doos
  const los = (d: string): number => { const l = leden.find((x) => deel(x.romp) === d); return l ? los(deel(l.ouder)) + (l.koppeling === "los" ? 1 : 0) : 0; };
  const ouders = [DOOS, ...leden.map((l) => deel(l.romp))].filter((x, i, alle) => alle.indexOf(x) === i).sort((a, b) => los(a) - los(b));
  const wacht: SamenDef[] = [];
  const zetLos = () => { const na = samen.at(-1)?.id; for (const s of wacht) if (na !== undefined && !s.na?.includes(na)) s.na = [...(s.na ?? []), na]; samen.push(...wacht.splice(0)); };
  const samen: SamenDef[] = [];
  const montage = new Map<string, string>();
  /** De samenvoeging waarmee een onderdeel zelf op haar ouder kwam. */
  const gehangen = new Map<string, string>();
  // OB8, HB1, HB3: eerst de doos op de romp eronder lijmen; de romp eronder is dan al helemaal af. Draagt de doos armen, dan is zij alleen buiten
  // bekleed (haar binnenpapier dekt de benen van de splitpennen, zoals hieronder bij `vast`)
  if (plan.onder) {
    const armen = leden.some((l) => (l.koppeling === "zwenk" || l.koppeling === "trap") && deel(l.ouder) === DOOS);
    samen.push({ id: `${VAST_OP_RAND}.${DOOS}`, delen: [rompDeelId(plan.onder.romp), DOOS], verbinding: "lijm", opRand: true, ...(armen ? { fase: { [DOOS]: 3 }, voor: { [DOOS]: 4 } } : {}) });
    gehangen.set(DOOS, `${VAST_OP_RAND}.${DOOS}`);
  }
  for (const [i, ouder] of ouders.entries()) {
    if (i > 0 && los(ouder) > los(ouders[i - 1]!)) zetLos();
    const kinderen = leden.filter((l) => deel(l.ouder) === ouder);
    const uniek = (k: (typeof leden)[number]["koppeling"]) => kinderen.filter((l) => l.koppeling === k).map((l) => deel(l.romp)).filter((x, i, alle) => alle.indexOf(x) === i);
    const eerder = gehangen.has(ouder) ? [gehangen.get(ouder)!] : [];
    const na = eerder.length ? { na: eerder } : {};
    const draagt = (d: string) => leden.some((l) => (l.koppeling === "zwenk" || l.koppeling === "trap") && deel(l.ouder) === d);
    // FA21: de stopnok en de armen (of de strips) komen nu op de ouder; wat op haar rand of aan haar armen komt, wacht tot na de vaste rompen
    const bakIds = uniek("zwenk");
    const erop: SamenDef[] = [];
    let laatste: string | undefined;
    if (bakIds.length) {
      const opDoos = bij(ARMEN_OP_DOOS, ouder);
      const opArmen = bij(BAKKEN_OP_ARMEN, ouder);
      // ZN3, V603: de armen op de beklede buitenkant van de ouder; daarna pas haar binnenkant
      const armen = [...new Set(kinderen.filter((l) => l.koppeling === "zwenk").map((l) => armVan(l.romp)))].sort();
      const af = Object.fromEntries(armen.map((id) => [id, 7]));
      samen.push({ id: opDoos, delen: [ouder, ...armen], verbinding: "splitpen" as const, ...na, fase: { [ouder]: 3, ...af }, voor: { [ouder]: 4 } });
      erop.push({ id: opArmen, delen: [ouder, ...armen, ...bakIds], verbinding: "splitpen" as const, na: [opDoos], fase: { [ouder]: 7, ...af, ...Object.fromEntries(bakIds.map((id) => [id, 3])) }, voor: Object.fromEntries(bakIds.map((id) => [id, 4])) });
      for (const id of bakIds) gehangen.set(id, opArmen);
      laatste = opDoos;
    }
    // HB5, HB7: een trap: de stopnok vóór de strips, op de beklede buitenkant van de ouder; dan de strips; dan de bakjes
    const trapIds = uniek("trap");
    const trap = (plan.trappen ?? []).find((x) => deel(x.ouder) === ouder);
    if (trapIds.length && trap) {
      const [nok, strip] = [armDeelVan(trap.nokCode), armDeelVan(trap.stripCode)];
      // ZO8, FA25 (fase F): onder een kap zitten de nokken en de strips BINNEN in de ouder: zij is dan eerst helemaal af, ook binnen
      const binnen = trap.spleet !== undefined;
      const klaarOuder = { fase: { [ouder]: binnen ? 7 : 3 }, ...(binnen ? {} : { voor: { [ouder]: 4 } }) };
      const [opWand, opRomp] = [NOK_OP_WAND, STRIPS_OP_ROMP].map((x) => bij(x, ouder)) as [string, string];
      // (FA24: zonder stopnok meteen de strips)
      if (trap.nokken.length) samen.push({ id: opWand, delen: [ouder, nok], verbinding: "lijm" as const, ...na, ...klaarOuder });
      samen.push({ id: opRomp, delen: [ouder, strip], verbinding: "splitpen" as const, ...(trap.nokken.length ? { na: [opWand] } : na), ...klaarOuder, fase: { ...klaarOuder.fase, [strip]: 7 } });
      // HB7: de bakjes één voor één, van onder naar boven. Het bakje eronder is dan al helemaal af (buiten, splitpennen, binnen en haar
      // inhoud): met het volgende bakje erboven is er geen plaats meer om haar binnen te bekleden
      trapIds.forEach((id, i) => {
        const al = trapIds.slice(0, i);
        const eigen = `${BAKJES_OP_STRIPS}.${id}`;
        erop.push({ id: eigen, delen: [ouder, strip, ...al, id], verbinding: "splitpen" as const, na: [i === 0 ? opRomp : `${BAKJES_OP_STRIPS}.${al.at(-1)!}`], fase: { [ouder]: 7, [strip]: 7, ...Object.fromEntries(al.map((x) => [x, 7])), [id]: 3 }, voor: { [id]: 4 } });
        gehangen.set(id, eigen);
      });
      laatste ??= opRomp;
    }
    // KL1, HB5, FA21: dan is de ouder binnen bekleed, met haar inhoud; nu de vaste rompen op haar rand (de middenbak), vóór de bakken op de armen
    // HB2: een romp die zelf geen armen draagt, is dan al helemaal af (buiten, binnen en haar inhoud); een romp met armen wacht na
    // haar buitenkant op de splitpennen (27.31, zwenkniveaus: het binnenpapier dekt de benen)
    const opOuder = laatste !== undefined ? [laatste] : eerder;
    // FA36: de stroken linnen in de hoek onder een bak met een handvat horen bij die samenvoeging; hoekstap.ts geeft ze een eigen stap erna
    const hoekVan = (v: string) => { const h = plan.hoeklinnen?.find((x) => deel(x.romp) === v); return h ? { vlak: h.vlak } : {}; };
    const vast = uniek("vast").map((v): SamenDef => ({ id: `${VAST_OP_RAND}.${v}`, delen: [ouder, v], verbinding: "lijm", opRand: true, ...hoekVan(v), ...(opOuder.length ? { na: opOuder } : {}), ...(draagt(v) ? { fase: { [v]: 3 }, voor: { [v]: 4 } } : {}) }));
    for (const s of vast) gehangen.set(s.delen[1]!, s.id);
    samen.push(...vast, ...erop.map((s, i) => (i === 0 && vast.length ? { ...s, na: [...(s.na ?? []), ...vast.map((v) => v.id)] } : s)));
    // KL2, HB3: de losse rompen na alles wat vast of aan armen zit
    const eropOfVast = [...vast.map((s) => s.id), ...erop.map((s) => s.id).slice(-1)];
    const naAlles = eropOfVast.length ? eropOfVast : eerder;
    for (const v of uniek("los")) {
      const id = `${LOS_OP_RAND}.${v}`;
      wacht.push({ id, delen: [ouder, v], verbinding: "schuif", ...(draagt(v) ? { fase: { [v]: 3 }, voor: { [v]: 4 } } : {}), ...(naAlles.length ? { na: naAlles } : {}) });
      gehangen.set(v, id);
    }
    // HB3: de splitpennen door de wand van de ouder komen tussen haar buitenkant en haar binnenkant
    // (FA25: een ouder met alleen een trap binnen in haar was al helemaal af)
    if (laatste !== undefined && !(trap?.spleet !== undefined && !bakIds.length)) for (const l of [{ romp: ouder === DOOS ? DOOS : undefined }, ...leden.map((x) => ({ romp: deel(x.romp) === ouder ? x.romp : undefined }))]) if (l.romp !== undefined) montage.set(l.romp, laatste);
  }
  zetLos();
  // een zwenkbak die niets draagt: de samenvoeging waarmee zij zelf aan de armen kwam (ook daar steken benen door de wand).
  // HB2: een vaste of losse romp zonder armen wacht nergens op
  for (const l of leden) if ((l.koppeling === "zwenk" || l.koppeling === "trap") && !montage.has(l.romp) && gehangen.has(deel(l.romp))) montage.set(l.romp, gehangen.get(deel(l.romp))!);
  return { samen, montage, deel };
}

/** HB9: het lid bij de naam van een soort romp ("de zwenkbak"). */
const LID: Record<string, string> = { "onderdeel.zwenkBak": "lid.zwenkBak", "onderdeel.zwenkBakLinks": "lid.zwenkBakLinks", "onderdeel.zwenkBakRechts": "lid.zwenkBakRechts", "box.romp.trapBakje": "lid.trapBakje", "box.romp.trapBakjeNr": "lid.trapBakje", "box.romp.zwenkBak": "lid.zwenkBak", "box.romp.zwenkLaag": "lid.zwenkBak", "box.romp.zwenkLinksLaag": "lid.zwenkBak", "box.romp.zwenkRechtsLaag": "lid.zwenkBak" };

/**
 * OD4, AR2, RP5, ZN3 (stap E, V601, V603): de onderdelen en de samenvoegingen: de doos (soort bak) met alles wat erin
 * vastzit, haar ladeplanken en lades, de zwenkbak (soort bak, per bak een exemplaar) en de armen (soort plaat, per arm een
 * exemplaar). ZN3: eerst buiten bekleden, dan de armen met de splitpennen aan de doos, dan de doos binnen; dan de bakken
 * aan de armen, dan de bakken binnen.
 */
export function zwenkBouwplan(r: TemplateResultaat): Bouwplan {
  const plan = r.modulair?.zwenk;
  // RP5 (V520, V554; V569): gelijke bakken zijn één onderdeel "Zwenkbak" (× 2); heeft de rechter bak een andere inhoud,
  // dan is zij een eigen soort: "Zwenkbak links" en "Zwenkbak rechts", elk met haar eigen blokken, codes (ZR) en vlakken
  // 27.35, OB7 (0.9.12): elke soort romp van de opbouw is zo een onderdeel (`rompDelen`, zonder de doos)
  const soorten = (r.modulair?.rompDelen ?? []).filter((d) => d.voor !== "");
  const voorvoegsels = soorten.flatMap((d) => [d.voor, ...(d.ook ?? [])]);
  const bakVan = (b: Blok3D) => voorvoegsels.find((v) => b.id.startsWith(v));
  const ladeVan = new Map((r.lades ?? []).flatMap((l) => l.blokken.map((b) => [b, l.id] as const)));
  const inLade = (b: Blok3D) => ladeVan.has(b.volgt ?? b.id);
  const arm = (b: Blok3D) => b.groep === GROEP_ARM;
  const armCodes = [...new Set(r.blokken.filter(arm).map((b) => b.code))].sort();
  // AT4, AT6: de strips en de nokken van een trap hebben hun eigen naam; de armen heten als voorheen
  const zaCodes = armCodes.filter((c) => c.startsWith(ARM_CODE));
  const naamVan = (code: string) => (!zaCodes.includes(code) ? (isNokDeel(armDeelVan(code)) ? "onderdeel.trapNok" : "onderdeel.trapStrip") : zaCodes.length === 1 ? "onderdeel.zwenkArm" : code === zaCodes[0] ? "onderdeel.zwenkArmEerste" : `onderdeel.zwenkArm${/\d+$/.exec(code)?.[0] ?? ""}`);
  const codeVan = new Map(r.blokken.map((b) => [b.id, b.code]));
  const legplank = (b: Blok3D) => b.groep === "legplank";
  const kapIds = new Set(r.blokken.filter((b) => b.groep === "schaal" || b.groep === "beugel").map((b) => b.id));
  const rest = (b: Blok3D) => !kapIds.has(b.id) && !arm(b) && !legplank(b) && !inLade(b);
  const bakDelen: OnderdeelDef[] = soorten.map((d) => {
    const eigen = new Set([d.voor, ...(d.ook ?? [])]);
    // (een titel van de gebruiker is geen sleutel: de tekst zelf)
    const naam = d.naam.sleutel === "box.romp.titel" ? (d.naam.waarden?.n ?? d.romp) : naamMetNummer(d.naam);
    return { id: d.id, soort: "bak", bij: (b) => rest(b) && eigen.has(bakVan(b) ?? ""), ...(d.aantal > 1 ? { exemplaar: (b: Blok3D) => bakVan(b) ?? "" } : {}), naam, lid: LID[d.naam.sleutel] ?? (d.romp === plan?.onder?.romp ? "lid.rompOnder" : "lid.rompOpRand") };
  });
  // (de ladeplanken en de lades vóór de zwenkbakken: zij zijn af als de bakken op de armen komen, V601)
  // (OB8, HB1: de romp onder de doos is laag 0: haar onderdeel eerst)
  const isOnder = (d: OnderdeelDef) => plan?.onder !== undefined && d.id === rompDeelId(plan.onder.romp);
  const delen: OnderdeelDef[] = [
    ...bakDelen.filter(isOnder),
    { id: "bak", soort: "bak", bij: (b) => rest(b) && bakVan(b) === undefined, naam: "onderdeel.zwenkDoos", lid: "lid.zwenkDoos" },
    { id: "legplank", soort: "legplank", bij: (b) => legplank(b) && !inLade(b), exemplaar: (b) => b.id, naam: "onderdeel.ladeplankBoven", lid: "lid.ladeplank" },
    { id: "lade", soort: "lade", bij: inLade, exemplaar: (b) => ladeVan.get(b.volgt ?? b.id) ?? "1" },
    ...bakDelen.filter((d) => !isOnder(d)),
    // AK7: armen van een andere maat (ZA2) zijn een eigen onderdeel, met hun eigen aantal
    ...armCodes.map((code): OnderdeelDef => ({ id: armDeelVan(code), soort: "plaat", bij: (b) => arm(b) && b.code === code, exemplaar: (b) => b.id.replace(/\.\d+$/, ""), naam: naamVan(code), lid: isNokDeel(armDeelVan(code)) ? "lid.trapNok" : armDeelVan(code).startsWith(`${ARM_DEEL}.strip`) ? "lid.trapStrip" : "lid.zwenkArm" })),
  ];
  // SA1, SA5: elke schaal en het handvat zijn een eigen onderdeel
  const schalen = plan?.kap?.schalen ?? [];
  for (const s of schalen) {
    const ids = new Set([s.blokken.wand, s.blokken.dak, ...s.blokken.kop]);
    delen.push({ id: s.romp, soort: "schaal", bij: (b) => ids.has(b.id), naam: s.rand === "voor" ? "box.romp.kapVoor" : "box.romp.kapAchter", lid: s.rand === "voor" ? "lid.kapVoor" : "lid.kapAchter" });
  }
  if (plan?.kap?.handvat) delen.push({ id: "beugel", soort: "plaat", bij: (b) => b.groep === "beugel", naam: "onderdeel.kapHandvat", lid: "lid.kapHandvat" });
  const heeft = (d: OnderdeelDef) => r.blokken.some(d.bij);
  const deel = (id: string) => delen.find((d) => d.id === id)!;
  const aanwezig = new Set(delen.filter(heeft).map((d) => d.id));
  const samen = plan ? montages(plan, (romp) => armDeelVan(codeVan.get(plan.bakken.find((b) => b.romp === romp)?.armen[0]?.blokken[0] ?? "") ?? "")).samen.filter((s) => s.delen.every((id) => aanwezig.has(id))) : [];
  // HB3: de kap na alle rompen op de doos. HB6 (voorlopig): de twee helften zijn dan al af: het linnen zit op hun kale karton, onder hun papier
  // (een eigen stap, kapstappen.ts). Hier komt alleen de vrije helft van het linnen op de wand van de doos. SA4: de sluiting zit er dan al op
  // FA26, FA29: het handvat komt op de losse achterste helft: na haar buitenbekleding (fase 3) en vóór de sluiting en haar binnenbekleding, die het linnen dekt
  const kap: SamenDef[] = !schalen.length ? [] : [
    { id: KAP_SCHARNIEREN, delen: ["bak", ...schalen.map((s) => s.romp)], verbinding: "lijm", vlak: "scharnier", ...(samen.length ? { na: [samen.at(-1)!.id] } : {}), fase: { bak: 7, ...Object.fromEntries(schalen.map((s) => [s.romp, 7])) } },
    ...(plan?.kap?.handvat ? [{ id: HANDVAT_OP_KAP, delen: [schalen[1]!.romp, "beugel"], verbinding: "lijm" as const, vlak: HANDVAT_LINNEN, fase: { [schalen[1]!.romp]: 3, beugel: 7 }, voor: { [schalen[1]!.romp]: 4 } }] : []),
  ];
  return {
    delen: delen.filter(heeft),
    samen: [...samen, ...kap, ...(heeft(deel("lade")) ? [{ id: "ladePassen", delen: ["bak", "lade"], verbinding: "schuif" as const, meetNa: true }] : [])],
  };
}
