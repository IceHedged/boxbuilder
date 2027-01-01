// H27, 27.35 HB3, HB6, HB8, SA1–SA5, FA26 (0.9.12, fase F): de beelden van de kap. (1) De stroken linnen op de twee losse helften, op
// hun kale karton. (2) Een helft bekleden en de sluiting: de gedeelde beelden, met kortere namen en zonder de doos eronder. (3) De
// kap op de doos: beide helften dicht op de rand, dan de vrije helft van het linnen op de wanden. (4) Het handvat: de stroken linnen
// aan de benen, dan op het dak. Eén handeling per beeld (H25). Geen DOM. Alle maten in mm.
import type { VormHandleiding } from "../../kern/contract/vorm";
import type { Beeld, BeeldDeel, Materiaal } from "../../kern/instructie/handeling";
import { dot, maal, middenVan, plus, verplaats } from "../../kern/instructie/geometrie";
import { draaiBeeld } from "../../kern/instructie/geheel";
import { Beelden, delenVan, g, naamOpTekening, zijvlakMet, zin, type ReceptContext } from "../../kern/instructie/recept";
import { kantelen, opTafel, type Samenvoeging } from "../../kern/onderdelen";
import { blokTussen, draaiMat, matMaal, matPunt, omhulling, schuifMat, transformeer, type Blok3D, type Mat, type Vec3 } from "../../kern/ruimte";
import { vlakkenVan } from "../../kern/zicht";
import { zichtbareKoppen } from "./handleiding-pennen";
import { HANDVAT_DEEL, HANDVAT_LINNEN, isKaphelft, KAP_LINNEN, SAMEN_KAP } from "./kapstappen";
import { BEUGEL } from "./schaal";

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

/** N34: een strook is linnen, in de kleur van zijn papiersoort. */
function inLinnen(c: ReceptContext, delen: BeeldDeel[], ids: ReadonlySet<string>): BeeldDeel[] {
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
export const kapBekleed: NonNullable<VormHandleiding["bekleed"]> = (c, beelden) => {
  const kap = c.r.modulair?.zwenk?.kap;
  if (!kap) return beelden;
  const { stap } = c;
  // het linnen: kaal karton tot het eerste vel (dat van de lange wand) eromheen zit
  const opKap = new Map(kap.schalen.flatMap((s) => { const x = strookVan(c, s); return x ? [[x.opKap.id, s.blokken.wand] as const] : []; }));
  const bekleden = isKaphelft(c.r, stap.onderdeel) && stap.soort === "bekleed";
  const code = (b: Beeld) => String(b.zin.waarden?.code ?? b.zin.vel ?? "");
  const tweede = beelden.findIndex((b) => code(b) !== "" && code(b) !== code(beelden[0]!));
  const vanaf = stap.vormstap === KAP_LINNEN ? Infinity : bekleden && stap.fase === 3 ? (tweede < 0 ? Infinity : tweede) : 0;
  const uit = beelden.map((b, i) => (i >= vanaf ? { ...b, delen: onderPapier(b.delen, opKap) } : b));
  if (stap.soort === "bekleed" && kap.handvat && stap.onderdeel === HANDVAT_DEEL) return handvatBekleed(uit, kap.handvat.blokken);
  const namen = ["lid.kapVoor", "lid.kapAchter"];
  if (bekleden) return uit.map((b) => (namen.includes(b.zin.sleutels?.actie ?? "") ? { ...b, zin: { ...b.zin, sleutels: { ...b.zin.sleutels, actie: "lid.kapDeel" } }, noemt: b.noemt?.map((x) => (namen.includes(x) ? "lid.kapDeel" : x)) ?? [] } : b));
  if (!stap.sluiting) return uit;
  const mag = new Set(kap.schalen.flatMap(blokkenVan));
  const eigen = new Set(c.r.blokken.map((b) => b.id));
  return uit.map((b) => {
    if (!b.delen.some((d) => mag.has(d.blok.id))) return b; // (de pen op het lipje: los op de tafel)
    const helft = b.zin.sleutel === "beeld.lusVast" ? kap.schalen.find((s) => s.blokken.dak === c.r.sluiting?.lusOp) : undefined;
    const toon = new Set(helft ? blokkenVan(helft) : mag);
    const ander = b.delen.filter((d) => { const bij = opKap.get(d.blok.id) ?? d.blok.id; return mag.has(bij) && !toon.has(bij); });
    // (de doos, de trap en haar papier weg; de band, de lus en de pen blijven, ook het linnen van de getoonde helft)
    const delen = b.delen.filter((d) => toon.has(d.blok.id) || (!eigen.has(d.blok.id) && (!helft || !opKap.has(d.blok.id) || toon.has(opKap.get(d.blok.id)!))));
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

/** HB3, HB6, FA26: de kap op de doos, of het handvat op de kap; een andere lijmverbinding: undefined. */
export function kapSamen(c: ReceptContext, s: Samenvoeging, uit: Beelden, dicht: Blok3D[]): Beeld[] | undefined {
  if (!c.r.modulair?.zwenk?.kap) return undefined;
  return s.id === SAMEN_KAP.scharnier ? opDeDoos(c, uit, dicht) : s.id === SAMEN_KAP.handvat ? handvatOpDak(c, uit, dicht) : undefined;
}

/** HB3, SA3, KL4: beide helften dicht op de rand van de doos; dan voor en achter de vrije 10 mm linnen op de wand. */
function opDeDoos(c: ReceptContext, uit: Beelden, dicht: Blok3D[]): Beeld[] {
  const plan = c.r.modulair!.zwenk!.kap!;
  const kapIds = new Set(plan.schalen.flatMap(blokkenVan));
  const volgt = (b: Blok3D) => kapIds.has(b.id) || (b.volgt !== undefined && kapIds.has(b.volgt));
  const stroken = plan.schalen.flatMap((s) => { const x = strookVan(c, s); return x ? [{ s, ...x }] : []; });
  const linnen = stroken.flatMap((x) => [x.opKap, x.opDoos]);
  const ids = new Set(linnen.map((b) => b.id));
  const kap = [...dicht.filter((b) => volgt(b) && !ids.has(b.id)), ...linnen];
  const doos = [...dicht.filter((b) => !volgt(b) && !ids.has(b.id)), ...zichtbareKoppen(c, dicht).filter((k) => k.groep !== undefined && !kapIds.has(k.volgt ?? ""))];
  // (het deel op de kap ligt al onder haar papier)
  const onder = new Set(stroken.map((x) => x.opKap.id));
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

/** FA26, SA5: de stroken linnen aan de onderkant van de benen, dan het handvat rechtop op het dak achter, dan de proef: plat en omhoog. */
function handvatOpDak(c: ReceptContext, uit: Beelden, dicht: Blok3D[]): Beeld[] {
  const plan = c.r.modulair!.zwenk!.kap!;
  const hv = plan.handvat;
  const sch = (c.r.scharnieren ?? []).find((x) => x.id === hv?.scharnier);
  if (!hv || !sch) return uit.lijst;
  const ids = new Set(hv.blokken);
  const plat = dicht.filter((b) => ids.has(b.id));
  const rest = [...dicht.filter((b) => !ids.has(b.id)), ...zichtbareKoppen(c, dicht.filter((b) => !ids.has(b.id)))];
  const dak = rest.find((b) => b.id === plan.schalen[1].blokken.dak)!;
  const h = omhulling(plat);
  const { breedte, lijm } = HANDVAT_LINNEN;
  const [, y, z] = sch.punt;
  // de twee delen van elke strook: op de onderkant van het been, en het deel voor het dak (dicht ligt het eronder, dubbel gevouwen)
  const benen = [h.min[0] + BEUGEL.been / 2, h.max[0] - BEUGEL.been / 2];
  const DIK = 0.3;
  const stuk = (id: string, x: number, z0: number, z1: number, y0: number): Blok3D => ({ ...blokTussen(id, "", "linnenstrook", [x - breedte / 2, y0, z0], [x + breedte / 2, y0 + DIK, z1]), materiaal: "papier" as const });
  const code = naamOpTekening(c.alle, hv.blokken[0]!);
  // (a) op de tafel: het handvat op zijn kop, de stroken aan het eind van de benen; de helft steekt uit
  const opBeen = benen.map((x, i) => stuk(`handvatlinnen.${i}.been`, x, z - lijm, z, y - DIK));
  const vrij = benen.map((x, i) => stuk(`handvatlinnen.${i}.dak`, x, z, z + lijm, y - DIK));
  const Q = draaiMat([0, (h.min[1] + h.max[1]) / 2, (h.min[2] + h.max[2]) / 2], [1, 0, 0], Math.PI);
  const om = [...plat, ...opBeen, ...vrij].map((b) => transformeer(b, Q));
  const o = omhulling(om.slice(0, plat.length));
  const ligt = om.map((b) => transformeer(b, schuifMat([0, -o.min[1], 0])));
  const [hvOm, linnenOm] = [ligt.slice(0, plat.length), ligt.slice(plat.length)];
  const stroken = new Set([...opBeen, ...vrij].map((b) => b.id));
  const boven = [...hvOm].sort((p, q) => q.max[1] - p.max[1])[0]!;
  const a = uit.voeg({
    soort: "lijmen",
    zin: zin("beeld.handvatLinnen", { code, l: g(lijm) }),
    noemt: [code],
    delen: inLinnen(c, [...delenVan(hvOm, (b) => (b === boven ? "gastheer" : "rest")), ...delenVan(verplaats(linnenOm, [0, TIL, 0]), () => "actie")], stroken),
    symbolen: [{ soort: "lijm" }, { soort: "aandrukken" }],
  });
  a.werkstuk = "beugel";
  a.omgedraaid = true;
  a.kijkOp = [0, 1, 0];
  const top = boven.max[1];
  const index = zijvlakMet(boven, [0, 1, 0]) ?? vlakkenVan(boven).find((v) => v.normaal[1] > 0.999)?.index;
  for (const q of linnenOm.slice(0, 2)) {
    if (index !== undefined) a.lijm.push({ blok: boven.id, index, punten: [[q.min[0], top, q.min[2]], [q.max[0], top, q.min[2]], [q.max[0], top, q.max[2]], [q.min[0], top, q.max[2]]] });
    const m = middenVan([q]);
    a.pijlen.push({ soort: "recht", van: plus(m, [0, TIL, 0]), naar: m, vast: "eind" });
  }
  if (index !== undefined) a.doel = [{ blok: boven.id, index }];
  a.beweging = { actie: [...stroken], richting: [0, -1, 0], afstand: TIL, begin: plus(middenVan(linnenOm), [0, TIL, 0]), eind: middenVan(linnenOm) };
  // (b) rechtop op het dak: de onderkant van het handvat naar achteren; het vrije linnen plat op het dak, naar achteren
  const M = draaiMat([0, y, z], sch.as, sch.hoek);
  const staat = [...plat, ...opBeen].map((b) => transformeer(b, M));
  const opDak = benen.map((x, i) => stuk(`handvatlinnen.${i}.dak`, x, z - lijm, z, dak.max[1] + 0.2));
  const rechtop = [...staat, ...opDak];
  const begin = verplaats(rechtop, [0, HOOG, 0]);
  const b = uit.voeg({
    soort: "lijmen",
    zin: zin("beeld.handvatOpDak", { code, m: g(Math.abs(z - dak.max[2])) }),
    noemt: [code],
    delen: inLinnen(c, [...delenVan(rest, (x) => (x === dak ? "gastheer" : "rest")), ...delenVan(begin, () => "actie")], stroken),
    symbolen: [{ soort: "lijm" }, { soort: "aandrukken" }],
  });
  const di = zijvlakMet(dak, [0, 1, 0]);
  if (di !== undefined) {
    b.doel = [{ blok: dak.id, index: di }];
    for (const q of opDak) b.lijm.push({ blok: dak.id, index: di, punten: [[q.min[0], dak.max[1], q.min[2]], [q.max[0], dak.max[1], q.min[2]], [q.max[0], dak.max[1], q.max[2]], [q.min[0], dak.max[1], q.max[2]]] });
  }
  b.loepMax = 7;
  b.beweging = { actie: rechtop.map((x) => x.id), richting: [0, -1, 0], afstand: HOOG, begin: middenVan(begin), eind: middenVan(rechtop) };
  const punt: Vec3 = [0, omhulling(begin).max[1], middenVan(begin)[2]];
  b.pijlen.push({ soort: "recht", van: punt, naar: plus(punt, [0, -1, 0]), vast: "begin" });
  b.maten.push({ van: [benen[1]!, dak.max[1], z], naar: [benen[1]!, dak.max[1], dak.max[2]], waarde: Math.round(Math.abs(z - dak.max[2]) * 10) / 10, naam: "m", hoofd: true });
  // (c) SA5: de proef: plat op het dak; het linnen vouwt dubbel onder de benen
  const p = uit.voeg({ soort: "controleren", zin: zin("beeld.proefBewegingHandvat", { code }), noemt: [code], delen: [...delenVan(rest, () => "rest"), ...delenVan(plat, () => "actie")], symbolen: [{ soort: "controleer" }] });
  const hr = omhulling(staat);
  const van: Vec3 = [0, hr.max[1], (hr.min[2] + hr.max[2]) / 2];
  const naar: Vec3 = [0, h.max[1], h.min[2]];
  p.pijlen.push({ soort: "boog", van, naar, via: matPunt(draaiMat([0, y, z], sch.as, sch.hoek / 2), naar) });
  return uit.lijst;
}
