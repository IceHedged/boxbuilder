// H27, 27.35 HB3, HB6, HB8, SA1–SA5, FA26 (0.9.12, fase F): de beelden van de kap. (1) De stroken linnen op de twee losse helften, op
// hun kale karton. (2) Een helft bekleden en de sluiting: de gedeelde beelden, met kortere namen en zonder de doos eronder. (3) De
// kap op de doos: beide helften dicht op de rand, dan de vrije helft van het linnen op de wanden. (4) Het handvat op de losse
// achterste helft: de stroken linnen aan de benen, door de sneden in het dak en binnen op het karton. Eén handeling per beeld (H25). Geen DOM. Alle maten in mm.
import type { VormHandleiding } from "../../kern/contract/vorm";
import type { Beeld, BeeldDeel, Materiaal } from "../../kern/instructie/handeling";
import { dot, maal, middenVan, plus, verplaats } from "../../kern/instructie/geometrie";
import { draaiBeeld } from "../../kern/instructie/geheel";
import { Beelden, delenVan, g, naamOpTekening, zijvlakMet, zin, type ReceptContext } from "../../kern/instructie/recept";
import { kantelen, opTafel, type Samenvoeging } from "../../kern/onderdelen";
import { blokTussen, draaiMat, matMaal, matPunt, omhulling, schuifMat, transformeer, type Blok3D, type Mat, type Vec3 } from "../../kern/ruimte";
import { vlakkenVan } from "../../kern/zicht";
import { zichtbareKoppen } from "./handleiding-pennen";
import { HANDVAT_DEEL, isKaphelft, KAP_LINNEN, SAMEN_KAP } from "./kapstappen";

const HOOG = 50;
const TIL = 12;
type Plan = NonNullable<NonNullable<NonNullable<ReceptContext["r"]["modulair"]>["zwenk"]>["kap"]>;
type Schaal = Plan["schalen"][number];
const blokkenVan = (s: Schaal): string[] => [s.blokken.wand, s.blokken.dak, ...s.blokken.kop];

/** HB6: de strook linnen van een helft: op haar lange wand, en het vrije deel voor de wand van de doos. */
function strookVan(c: Pick<ReceptContext, "r" | "alle">, s: Schaal): { opKap: Blok3D; opDoos: Blok3D; wand: string } | undefined {
  const sch = (c.r.linnenScharnieren ?? []).find((x) => x.platen.includes(s.blokken.wand));
  if (!sch) return undefined;
  const i = sch.platen.indexOf(s.blokken.wand);
  const blok = (k: number) => c.alle.find((b) => b.id === sch.stroken[k]!.id);
  const [opKap, opDoos] = [blok(i), blok(1 - i)];
  return opKap && opDoos ? { opKap, opDoos, wand: sch.platen[1 - i]! } : undefined;
}

/** FA26: de ids van het linnen van het handvat. */
const linnenVanHandvat = (c: Pick<ReceptContext, "r">): string[] => {
  const draai = c.r.modulair?.zwenk?.kap?.handvat?.scharnier;
  return draai === undefined ? [] : (c.r.linnenScharnieren ?? []).filter((x) => x.draai === draai).flatMap((x) => x.stroken.map((z) => z.id));
};

/** N34: een strook is linnen, in de kleur van zijn papiersoort. */
export function inLinnen(c: ReceptContext, delen: BeeldDeel[], ids: ReadonlySet<string>): BeeldDeel[] {
  const rol = c.materiaalVan("scharnier", c.stap.nummer);
  const l = c.o.papiersoorten?.find((x) => x.soort === "linnen");
  const m: Materiaal | undefined = rol?.soort === "linnen" ? rol : l ? { soort: "linnen", rol: l.id, kleur: l.kleur, vlak: "scharnier", stap: c.stap.nummer } : undefined;
  return m ? delen.map((d) => (ids.has(d.blok.id) ? { ...d, bekleed: vlakkenVan(d.blok).map((v) => ({ index: v.index, materiaal: m })) } : d)) : delen;
}

const zigzag = (b: Beeld, strook: Blok3D, n: Vec3): void => {
  const m = plus(middenVan([strook]), maal(n, 2));
  const l = (strook.max[0] - strook.min[0]) * 0.2;
  b.pijlen.push({ soort: "zigzag", van: plus(m, [-l, 0, 0]), naar: plus(m, [l, 0, 0]) });
};

/** HB6 (20.6): op elke losse helft een strook linnen langs de onderrand van de lange wand: 10 op het kale karton, 10 steekt uit. De helft ligt met haar lange wand boven. */
export function kapLinnenBeelden(c: ReceptContext): Beeld[] {
  const uit = new Beelden(c, c.stap.id);
  const plan = c.r.modulair!.zwenk!.kap!;
  const s = plan.schalen[0];
  const strook = strookVan(c, s);
  if (!strook) return uit.lijst;
  const ids = new Set(blokkenVan(s));
  const helft = c.alle.filter((b) => ids.has(b.id));
  const alles = [...helft, strook.opKap, strook.opDoos];
  // (de buitenkant van de lange wand naar boven; de vrije rand naar de lezer)
  const liggend = opTafel(kantelen(alles, [0, 0, s.rand === "voor" ? 1 : -1]));
  const [schaal, linnen] = [liggend.slice(0, helft.length), liggend.slice(helft.length)];
  const wand = schaal.find((b) => b.id === s.blokken.wand)!;
  const top = wand.max[1];
  const stroken = new Set(linnen.map((b) => b.id));
  const code = naamOpTekening(c.alle, s.blokken.wand);
  const codes = [...new Set(plan.schalen.map((x) => naamOpTekening(c.alle, x.blokken.wand)))];
  const op = linnen[0]!;
  const vrij = linnen[1]!;
  const keer = { soort: "herhaal" as const, tekst: `× ${plan.schalen.length}` };
  const boven = verplaats(linnen, [0, TIL, 0]);
  const a = uit.voeg({
    soort: "lijmen",
    zin: zin("beeld.kapLinnenLijm", { code: codes.length === 1 ? code : codes.join("/"), m: g(op.max[2] - op.min[2]) }),
    noemt: ["rolkort.strook"],
    delen: inLinnen(c, [...delenVan(schaal, (b) => (b === wand ? "gastheer" : "rest")), ...delenVan(boven, (b) => (b.id === op.id ? "actie" : "rest"))], stroken),
    symbolen: [{ soort: "lijm" }, keer],
  });
  a.actieNaam = { sleutel: "rolkort.strook" };
  const index = zijvlakMet(wand, [0, 1, 0]);
  if (index !== undefined) {
    a.doel = [{ blok: wand.id, index }];
    a.lijm = [{ blok: wand.id, index, punten: [[op.min[0], top, op.min[2]], [op.max[0], top, op.min[2]], [op.max[0], top, op.max[2]], [op.min[0], top, op.max[2]]] }];
  }
  a.kijkOp = [0, 1, 0];
  a.beweging = { actie: linnen.map((b) => b.id), richting: [0, -1, 0], afstand: TIL, begin: middenVan(boven), eind: middenVan(linnen) };
  const m = middenVan(linnen);
  a.pijlen.push({ soort: "recht", van: plus(m, [0, TIL, 0]), naar: m, vast: "begin" });
  // de maten aan het eind van de strook: 10 op de wand, 10 vrij
  const x = op.max[0];
  for (const [i, h] of [op, vrij].entries()) a.maten.push({ van: [x, top, h.min[2]], naar: [x, top, h.max[2]], waarde: Math.round((h.max[2] - h.min[2]) * 10) / 10, naam: "strook", ...(i === 0 ? { hoofd: true } : {}), opzij: [1, 0, 0] });
  const b = uit.voeg({ soort: "aandrukken", zin: zin("beeld.kapLinnenAan", {}), noemt: ["rolkort.strook"], delen: inLinnen(c, [...delenVan(schaal, () => "rest"), ...delenVan(linnen, (x) => (x.id === op.id ? "actie" : "rest"))], stroken), symbolen: [{ soort: "aandrukken" }, keer] });
  b.actieNaam = { sleutel: "rolkort.strook" };
  b.kijkOp = [0, 1, 0];
  zigzag(b, op, [0, 1, 0]);
  return uit.lijst;
}

/** HB6: het linnen op de lange wand ligt onder haar buitenpapier zodra dat erop zit: het ligt dan in het beeld in de plaat. */
function onderPapier(delen: BeeldDeel[], opKap: ReadonlyMap<string, string>): BeeldDeel[] {
  return delen.map((d) => {
    const wand = delen.find((x) => x.blok.id === opKap.get(d.blok.id))?.blok;
    if (!wand) return d;
    const vlak = vlakkenVan(d.blok).map((v) => ({ n: v.normaal, opp: oppervlak(v.punten) })).sort((a, b) => b.opp - a.opp)[0]!;
    const naar = plus(middenVan([wand]), maal(middenVan([d.blok]), -1));
    return { ...d, blok: verplaats([d.blok], maal(vlak.n, dot(vlak.n, naar) >= 0 ? 1 : -1))[0]! };
  });
}
const oppervlak = (p: readonly Vec3[]): number => Math.hypot(...plus(p[1]!, maal(p[0]!, -1))) * Math.hypot(...plus(p[2]!, maal(p[1]!, -1)));

/** SA4: de zinnen en de kijkrichting van een sluitingsbeeld met alleen de twee helften van de kap op de tafel. */
function sluitingLos(b: Beeld, Q: Mat, delen: BeeldDeel[]): Beeld {
  const p = (x: Vec3) => matPunt(Q, x);
  const uit = draaiBeeld({ ...b, delen }, Q, new Set(delen.map((d) => d.blok.id)));
  if (b.loepPunten) uit.loepPunten = b.loepPunten.map(p);
  if (b.middenlijnen) uit.middenlijnen = b.middenlijnen.map((x) => ({ ...x, van: p(x.van), naar: p(x.naar) }));
  if (b.zin.sleutel === "beeld.sluitProef") uit.zin = { ...b.zin, sleutel: "beeld.proefBewegingSluiting" };
  return uit;
}

/** SA5: het vel om het handvat: eerst de rand tussen de benen, dan de andere; de gelijmde lagen zijn één bord. */
function handvatBekleed(beelden: Beeld[], ids: readonly string[]): Beeld[] {
  return beelden.map((b) => {
    const lagen = b.delen.filter((d) => ids.includes(d.blok.id));
    const sleutel = b.zin.sleutel === "beeld.omslagBoven" ? "beeld.handvatOmslag" : b.soort === "vouwen" ? "beeld.handvatOmslagBinnen" : b.zin.sleutel;
    const uit = { ...b, zin: { ...b.zin, sleutel } };
    if (lagen.length < 2) return uit;
    const h = omhulling(lagen.map((d) => d.blok));
    const blok = { ...lagen[0]!.blok, min: h.min, max: h.max };
    return { ...uit, delen: [...b.delen.filter((d) => !lagen.includes(d)), { ...lagen[0]!, blok, stukken: [...ids] }] };
  });
}

/**
 * HB6, SA4, SA5: de gedeelde beelden van de kap (de aansluiting `bekleed`, na elk recept). Een losse helft bekleden: de kop noemt al
 * welke helft het is; de zin zegt kort "deze helft" (15 woorden). De sluiting: de twee helften staan dicht tegen elkaar op de tafel,
 * zonder de doos en de trap; de uiteinden van de band vastlijmen gebeurt op haar kop, met de binnenkant boven.
 */
export const kapBekleed: NonNullable<VormHandleiding["bekleed"]> = (c, alleBeelden) => {
  const kap = c.r.modulair?.zwenk?.kap;
  if (!kap) return alleBeelden;
  const { stap } = c;
  // FA26, FA29: een snede van 1 breed heeft geen flappen: het papier wordt pas bij het handvat doorgesneden
  const beelden = isKaphelft(c.r, stap.onderdeel) && stap.soort === "bekleed" ? alleBeelden.filter((b) => !/^beeld\.papier(Insnijden|Omvouwen)/.test(b.zin.sleutel)) : alleBeelden;
  // het linnen: kaal karton tot het eerste vel (dat van de lange wand) eromheen zit
  const opKap = new Map(kap.schalen.flatMap((s) => { const x = strookVan(c, s); return x ? [[x.opKap.id, s.blokken.wand] as const] : []; }));
  const bekleden = isKaphelft(c.r, stap.onderdeel) && stap.soort === "bekleed";
  const code = (b: Beeld) => String(b.zin.waarden?.code ?? b.zin.vel ?? "");
  const tweede = beelden.findIndex((b) => code(b) !== "" && code(b) !== code(beelden[0]!));
  const vanaf = stap.vormstap === KAP_LINNEN ? Infinity : bekleden && stap.fase === 3 ? (tweede < 0 ? Infinity : tweede) : 0;
  const uit = beelden.map((b, i) => (i >= vanaf ? { ...b, delen: onderPapier(b.delen, opKap) } : b));
  if (stap.soort === "bekleed" && kap.handvat && stap.onderdeel === HANDVAT_DEEL) return handvatBekleed(uit, kap.handvat.blokken);
  const namen = ["lid.kapVoor", "lid.kapAchter"];
  // (FA29: het linnen van het handvat zit er al; het gaat bij het omdraaien mee met de helft)
  const greepLinnen = new Set(linnenVanHandvat(c));
  if (bekleden) return uit.map((b) => ({ ...b, delen: b.delen.map((d) => (greepLinnen.has(d.blok.id) ? { ...d, rol: "rest" as const } : d)) })).map((b) => (namen.includes(b.zin.sleutels?.actie ?? "") ? { ...b, zin: { ...b.zin, sleutels: { ...b.zin.sleutels, actie: "lid.kapDeel" } }, noemt: b.noemt?.map((x) => (namen.includes(x) ? "lid.kapDeel" : x)) ?? [] } : b));
  if (!stap.sluiting) return uit;
  // (FA29: het handvat zit al op de achterste helft)
  const greep = kap.handvat?.blokken ?? [];
  const metGreep = (s: Schaal) => [...blokkenVan(s), ...(s === kap.schalen[1] ? greep : [])];
  const mag = new Set(kap.schalen.flatMap(metGreep));
  const bij = new Map([...opKap, ...linnenVanHandvat(c).map((id) => [id, kap.schalen[1].blokken.dak] as const)]);
  const eigen = new Set(c.r.blokken.map((b) => b.id));
  return uit.map((b) => {
    if (!b.delen.some((d) => mag.has(d.blok.id))) return b; // (de pen op het lipje: los op de tafel)
    const helft = b.zin.sleutel === "beeld.lusVast" ? kap.schalen.find((s) => s.blokken.dak === c.r.sluiting?.lusOp) : undefined;
    const toon = new Set(helft ? metGreep(helft) : mag);
    const ander = b.delen.filter((d) => { const van = bij.get(d.blok.id) ?? d.blok.id; return mag.has(van) && !toon.has(van); });
    // (de doos, de trap en haar papier weg; de band, de lus en de pen blijven, ook het linnen van de getoonde helft)
    const delen = b.delen.filter((d) => toon.has(d.blok.id) || (!eigen.has(d.blok.id) && (!helft || !bij.has(d.blok.id) || toon.has(bij.get(d.blok.id)!))));
    const h = omhulling(delen.filter((d) => toon.has(d.blok.id)).map((d) => d.vol ?? d.blok));
    const opTafelMat = schuifMat([0, -h.min[1], 0]);
    if (!helft) return sluitingLos(b, opTafelMat, delen);
    // op haar kop: een halve slag om de lengte-as; het dak ligt op de tafel
    const midden: Vec3 = [(h.min[0] + h.max[0]) / 2, (h.min[1] + h.max[1]) / 2, (h.min[2] + h.max[2]) / 2];
    const { vanBinnen: _v, ...x } = sluitingLos(b, matMaal(opTafelMat, draaiMat(midden, [1, 0, 0], Math.PI)), delen.map((d) => ({ ...d, geest: false })));
    void _v;
    // (de andere helft wacht erachter, zoals zij stond)
    const [hx, ha] = [omhulling(x.delen.filter((d) => toon.has(d.blok.id)).map((d) => d.blok)), omhulling(ander.map((d) => d.vol ?? d.blok))];
    const weg: Vec3 = [0, -ha.min[1], hx.min[2] - 40 - ha.max[2]];
    return { ...x, delen: [...x.delen, ...ander.map(({ vol, doorsnede: _d, ...d }) => { void _d; return { ...d, rol: "rest" as const, geest: false, blok: verplaats([vol ?? d.blok], weg)[0]! }; })], omgedraaid: true };
  });
};

/** HB3, HB6, FA26: de kap op de doos, of het handvat op de losse achterste helft; een andere lijmverbinding: undefined. */
export function kapSamen(c: ReceptContext, s: Samenvoeging, uit: Beelden, dicht: Blok3D[]): Beeld[] | undefined {
  if (!c.r.modulair?.zwenk?.kap) return undefined;
  return s.id === SAMEN_KAP.scharnier ? opDeDoos(c, uit, dicht) : s.id === SAMEN_KAP.handvat ? handvatDoorDak(c, uit, dicht) : undefined;
}

/** HB3, SA3, KL4: beide helften dicht op de rand van de doos; dan voor en achter de vrije 10 mm linnen op de wand. */
function opDeDoos(c: ReceptContext, uit: Beelden, dicht: Blok3D[]): Beeld[] {
  const plan = c.r.modulair!.zwenk!.kap!;
  const kapIds = new Set([...plan.schalen.flatMap(blokkenVan), ...(plan.handvat?.blokken ?? [])]);
  const volgt = (b: Blok3D) => kapIds.has(b.id) || (b.volgt !== undefined && kapIds.has(b.volgt));
  const stroken = plan.schalen.flatMap((s) => { const x = strookVan(c, s); return x ? [{ s, ...x }] : []; });
  const linnen = stroken.flatMap((x) => [x.opKap, x.opDoos]);
  const ids = new Set(linnen.map((b) => b.id));
  const kap = [...dicht.filter((b) => volgt(b) && !ids.has(b.id)), ...linnen];
  const doos = [...dicht.filter((b) => !volgt(b) && !ids.has(b.id)), ...zichtbareKoppen(c, dicht).filter((k) => k.groep !== undefined && !kapIds.has(k.volgt ?? ""))];
  // (het deel op de kap ligt al onder haar papier)
  const onder = new Set([...stroken.map((x) => x.opKap.id), ...linnenVanHandvat(c)]);
  // (het vrije linnen hangt aan de kap en gaat mee omlaag)
  const begin = verplaats(kap, [0, HOOG, 0]).map((b) => { const x = stroken.find((y) => y.opDoos.id === b.id); return x ? { ...b, volgt: x.s.blokken.wand } : b; });
  const a = uit.voeg({ soort: "plaatsen", zin: zin("beeld.kapOpDoos"), noemt: ["helften"], delen: inLinnen(c, [...delenVan(doos, () => "rest"), ...delenVan(begin, (b) => (onder.has(b.id) ? "rest" : "actie"))], ids) });
  a.beweging = { actie: kap.map((b) => b.id), richting: [0, -1, 0], afstand: HOOG, begin: middenVan(begin), eind: middenVan(kap) };
  const h = omhulling(begin);
  const punt: Vec3 = [(h.min[0] + h.max[0]) / 2, Math.min(...begin.filter((b) => kapIds.has(b.id)).map((b) => b.min[1])), h.max[2]];
  a.pijlen.push({ soort: "recht", van: punt, naar: plus(punt, [0, -1, 0]), vast: "begin" });
  for (const [i, x] of stroken.entries()) {
    const naar = x.s.rand === "voor" ? 1 : -1;
    const n: Vec3 = [0, 0, naar];
    const wand = doos.find((b) => b.id === x.wand)!;
    const b = uit.voeg({
      soort: "lijmen",
      zin: zin(`beeld.kapLinnenDoos${i > 0 ? "Achter" : ""}`, { wand: naamOpTekening(c.alle, x.wand), m: g(x.opDoos.max[1] - x.opDoos.min[1]) }),
      noemt: ["rolkort.strook"],
      delen: inLinnen(c, [...delenVan([...doos, ...kap.filter((y) => y.id !== x.opDoos.id)], (y) => (y === wand ? "gastheer" : "rest")), ...delenVan(verplaats([x.opDoos], maal(n, TIL)), () => "actie")], ids),
      symbolen: [...(i > 0 ? [{ soort: "halveSlag" as const }] : []), { soort: "lijm" }, { soort: "aandrukken" }],
    });
    b.actieNaam = { sleutel: "rolkort.strook" };
    b.kijkOp = n;
    const index = zijvlakMet(wand, n);
    const z = naar > 0 ? wand.max[2] : wand.min[2];
    const o = x.opDoos;
    if (index !== undefined) {
      b.doel = [{ blok: wand.id, index }];
      b.lijm = [{ blok: wand.id, index, punten: [[o.min[0], o.min[1], z], [o.max[0], o.min[1], z], [o.max[0], o.max[1], z], [o.min[0], o.max[1], z]] }];
    }
    b.beweging = { actie: [o.id], richting: maal(n, -1), afstand: TIL, begin: middenVan(verplaats([o], maal(n, TIL))), eind: middenVan([o]) };
    const m = middenVan([o]);
    b.pijlen.push({ soort: "recht", van: plus(m, maal(n, TIL)), naar: m, vast: "begin" });
  }
  return uit.lijst;
}

/**
 * FA26, FA29, SA5: het handvat op de losse achterste helft, na haar buitenpapier: (a) een strook linnen op de onderkant van elk been; (b) de helft
 * op haar dak: het papier in de twee sneden doorsnijden, van binnen; (c) de stroken van boven door de sneden, het handvat rechtop;
 * (d) weer op haar dak: de stroken binnen van de naad af op het karton lijmen; (e) de proef: plat en omhoog.
 */
function handvatDoorDak(c: ReceptContext, uit: Beelden, dicht: Blok3D[]): Beeld[] {
  const plan = c.r.modulair!.zwenk!.kap!;
  const hv = plan.handvat;
  const sch = (c.r.scharnieren ?? []).find((x) => x.id === hv?.scharnier);
  const linnen = (c.r.linnenScharnieren ?? []).filter((x) => x.draai === hv?.scharnier);
  if (!hv || !sch || !linnen.length) return uit.lijst;
  const eigen = new Set(hv.blokken);
  const vast = new Set(linnen.flatMap((x) => x.stroken.map((z) => z.id)));
  const omlaag = -Math.min(...dicht.filter((b) => b.materiaal === "karton").map((b) => b.min[1]));
  const los = (l: Blok3D[]) => verplaats(l, [0, omlaag, 0]);
  // (het linnen van het grote scharnier: de helft op de lange wand ligt al onder haar buitenpapier, `onderPapier`)
  const wandStrook = strookVan(c, plan.schalen[1]);
  const plat = los(dicht.filter((b) => eigen.has(b.id)));
  const schaal = los(dicht.filter((b) => !eigen.has(b.id) && !vast.has(b.id)));
  const dak = schaal.find((b) => b.id === plan.schalen[1].blokken.dak)!;
  const [aanBeen, binnen] = [0, 1].map((i) => los(linnen.map((x) => x.stroken[i as 0 | 1])));
  const ids = new Set([...vast, ...(wandStrook ? [wandStrook.opKap.id, wandStrook.opDoos.id] : [])]);
  const { breedte, lijm } = hv.strook;
  const y = sch.punt[1] + omlaag;
  const z = sch.punt[2];
  const benen = hv.punten.map((p) => p[0]);
  const DIK = 0.4;
  const stuk = (id: string, x: number, [y0, y1]: [number, number], [z0, z1]: [number, number]): Blok3D => ({ ...blokTussen(id, "", "linnenstrook", [x - breedte / 2, y0, z0], [x + breedte / 2, y1, z1]), materiaal: "papier" as const });
  const code = naamOpTekening(c.alle, hv.blokken[0]!);
  // op haar dak: een halve slag om de lengte-as, de binnenkant boven
  const opDak = (l: Blok3D[], mee: Blok3D[] = l): Blok3D[] => {
    const h = omhulling(mee);
    const Q = draaiMat([0, (h.min[1] + h.max[1]) / 2, (h.min[2] + h.max[2]) / 2], [1, 0, 0], Math.PI);
    const laag = Math.min(...mee.map((b) => transformeer(b, Q).min[1]));
    return l.map((b) => transformeer(transformeer(b, Q), schuifMat([0, -laag, 0])));
  };
  const recht = (q: Blok3D, hoog: number): Vec3[] => [[q.min[0], hoog, q.min[2]], [q.max[0], hoog, q.min[2]], [q.max[0], hoog, q.max[2]], [q.min[0], hoog, q.max[2]]];
  const bovenvlak = (b: Blok3D) => zijvlakMet(b, [0, 1, 0]) ?? vlakkenVan(b).find((v) => v.normaal[1] > 0.999)?.index;
  // (a) het handvat op zijn kop op de tafel, de stroken aan het eind van de benen; de andere helft steekt uit
  const vrij = benen.map((x, i) => stuk(`handvatlinnen.${i}`, x, [y - DIK, y], [z, z + lijm]));
  const gedraaid = opDak([...plat, ...aanBeen!, ...vrij], plat);
  const [hvOm, strOm] = [gedraaid.slice(0, plat.length), gedraaid.slice(plat.length)];
  const boven = [...hvOm].sort((p, q) => q.max[1] - p.max[1])[0]!;
  for (const b of vrij) ids.add(b.id);
  const a = uit.voeg({
    soort: "lijmen",
    zin: zin("beeld.handvatLinnen", { code, l: g(lijm) }),
    noemt: [code],
    delen: inLinnen(c, [...delenVan(hvOm, (b) => (b === boven ? "gastheer" : "rest")), ...delenVan(verplaats(strOm, [0, TIL, 0]), () => "actie")], ids),
    symbolen: [{ soort: "lijm" }, { soort: "aandrukken" }],
  });
  a.werkstuk = "beugel";
  a.omgedraaid = true;
  a.kijkOp = [0, 1, 0];
  const index = bovenvlak(boven);
  for (const q of strOm.slice(0, aanBeen!.length)) {
    if (index !== undefined) a.lijm.push({ blok: boven.id, index, punten: recht(q, boven.max[1]) });
    const m = middenVan([q]);
    a.pijlen.push({ soort: "recht", van: plus(m, [0, TIL, 0]), naar: m, vast: "eind" });
  }
  if (index !== undefined) a.doel = [{ blok: boven.id, index }];
  a.beweging = { actie: strOm.map((b) => b.id), richting: [0, -1, 0], afstand: TIL, begin: plus(middenVan(strOm), [0, TIL, 0]), eind: middenVan(strOm) };
  // (b) de helft op haar dak: het papier in de sneden; de rand aan de naad ligt open
  const sneden = los(hv.sneden.map((s, i) => blokTussen(`snede.${i}`, "", "snede", [dak.min[0] + s.x, dak.min[1] - omlaag - 0.3, dak.max[2] - s.y - s.b], [dak.min[0] + s.x + s.l, dak.min[1] - omlaag, dak.max[2] - s.y])).map((b) => ({ ...b, materiaal: "papier" as const })));
  const kaal = opDak([...schaal, ...sneden], schaal);
  const [schaalOm, snedeOm] = [kaal.slice(0, schaal.length), kaal.slice(schaal.length)];
  const dakOm = schaalOm.find((b) => b.id === dak.id)!;
  const dakCode = naamOpTekening(c.alle, dak.id);
  const s = uit.voeg({
    soort: "snijden",
    zin: zin("beeld.handvatSnede", { dak: dakCode, l: g(hv.sneden[0]!.l), m: g(hv.sneden[0]!.y) }),
    noemt: [dakCode],
    delen: inLinnen(c, [...delenVan(schaalOm, (b) => (b === dakOm ? "gastheer" : "rest")), ...delenVan(snedeOm, () => "actie")], ids),
    symbolen: [{ soort: "halveSlag" }, { soort: "snijden" }],
  });
  s.omgedraaid = true;
  s.kijkOp = [0, 1, 0];
  const top = dakOm.max[1];
  // (na de halve slag ligt de naad aan de andere kant)
  const naad = Math.abs(snedeOm[0]!.min[2] - dakOm.min[2]) < Math.abs(snedeOm[0]!.max[2] - dakOm.max[2]) ? dakOm.min[2] : dakOm.max[2];
  const rand = (q: Blok3D) => (naad === dakOm.min[2] ? q.min[2] : q.max[2]);
  for (const q of snedeOm) s.richtlijnen.push({ van: [q.min[0], top, rand(q)], naar: [q.max[0], top, rand(q)] });
  const eerste = snedeOm[0]!;
  s.maten.push({ van: [eerste.min[0], top, rand(eerste)], naar: [eerste.max[0], top, rand(eerste)], waarde: hv.sneden[0]!.l, naam: "l", hoofd: true, opzij: [0, 0, naad === dakOm.min[2] ? 1 : -1] });
  s.maten.push({ van: [eerste.max[0], top, naad], naar: [eerste.max[0], top, rand(eerste)], waarde: hv.sneden[0]!.y, naam: "m", opzij: [1, 0, 0] });
  // (c) de helft staat op haar wanden; het handvat rechtop, de stroken recht omlaag door de sneden
  const M = draaiMat([0, y, z], sch.as, sch.hoek);
  const rechtop = [...plat, ...aanBeen!].map((b) => transformeer(b, M));
  const door = benen.map((x, i) => stuk(`handvatlinnen.${i}`, x, [y - lijm, y], [z - DIK, z]));
  const staand = [...rechtop, ...door];
  const begin = verplaats(staand, [0, HOOG, 0]);
  const b = uit.voeg({
    soort: "plaatsen",
    zin: zin("beeld.handvatOpDak", { code }),
    noemt: [code],
    delen: inLinnen(c, [...delenVan(schaal, (x) => (x === dak ? "gastheer" : "rest")), ...delenVan(sneden.map((q) => verplaats([q], [0, dak.max[1] - dak.min[1] + 0.5, 0])[0]!), () => "rest"), ...delenVan(begin, () => "actie")], ids),
    symbolen: [{ soort: "halveSlag" }],
  });
  b.beweging = { actie: staand.map((x) => x.id), richting: [0, -1, 0], afstand: HOOG, begin: middenVan(begin), eind: middenVan(staand) };
  for (const q of verplaats(door, [0, HOOG, 0])) b.pijlen.push({ soort: "recht", van: [middenVan([q])[0], q.min[1], middenVan([q])[2]], naar: [middenVan([q])[0], dak.max[1], middenVan([q])[2]], vast: "eind" });
  // (d) weer op haar dak, het handvat plat eronder: de stroken binnen op het karton, van de naad af
  const samen = [...schaal, ...plat, ...aanBeen!, ...binnen!];
  const om = opDak(samen);
  const van = (l: Blok3D[]) => l.map((x) => om.find((q) => q.id === x.id)!);
  const dakD = van([dak])[0]!;
  const eind = van(binnen!);
  const d = uit.voeg({
    soort: "lijmen",
    zin: zin("beeld.handvatBinnen", { l: g(hv.strook.binnen) }),
    noemt: ["rolkort.strook"],
    delen: inLinnen(c, om.map((q) => delenVan([q], () => (q === dakD ? "gastheer" : eind.includes(q) ? "actie" : "rest"))[0]!), ids),
    symbolen: [{ soort: "halveSlag" }, { soort: "lijm" }, { soort: "aandrukken" }],
  });
  d.actieNaam = { sleutel: "rolkort.strook" };
  d.omgedraaid = true;
  d.kijkOp = [0, 1, 0];
  const di = bovenvlak(dakD);
  if (di !== undefined) {
    d.doel = [{ blok: dakD.id, index: di }];
    for (const q of eind) d.lijm.push({ blok: dakD.id, index: di, punten: recht(q, dakD.max[1]) });
  }
  const e0 = eind[0]!;
  d.maten.push({ van: [e0.max[0], e0.max[1], e0.min[2]], naar: [e0.max[0], e0.max[1], e0.max[2]], waarde: hv.strook.binnen, naam: "l", hoofd: true, opzij: [1, 0, 0] });
  // (e) SA5: de proef na het drogen: plat op het dak en omhoog
  const pr = uit.voeg({ soort: "controleren", zin: zin("beeld.proefBewegingHandvat", { code }), noemt: [code], delen: inLinnen(c, [...delenVan(schaal, () => "rest"), ...delenVan([...aanBeen!, ...binnen!], () => "rest"), ...delenVan(plat, () => "actie")], ids), symbolen: [{ soort: "halveSlag" }, { soort: "controleer" }] });
  const [hp, hr] = [omhulling(plat), omhulling(rechtop)];
  const naar: Vec3 = [0, hp.max[1], hp.min[2]];
  pr.pijlen.push({ soort: "boog", van: [0, hr.max[1], (hr.min[2] + hr.max[2]) / 2], naar, via: matPunt(draaiMat([0, y, z], sch.as, sch.hoek / 2), naar) });
  return uit.lijst;
}
