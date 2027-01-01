// H27.31, ZN2–ZN4 (V603, V604; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap E): de recepten van de zwenkniveaus. (1) De
// aftekentekening van de draaipunten: de gaten van de splitpennen op de armen, op de voor- en de achterwand van de doos
// en van elke zwenkbak, met hun maten (ZN2), en het prikken (ZN3: door het beklede bord). (2) De armen met de
// splitpennen op de doos. (3) De zwenkbakken tussen de armen, de controle dat zij dicht precies op de rand van de doos
// liggen, en de proef van de beweging (ZN4). De bestaande beeldtaal: het merk, het kruisje van twee peillijnen, de
// maten, de halve slag. V530, V624 (W17: akkoord bij STOP 1): een stip met een ring op elk draaipunt en een inzet met de
// doorsnede van arm, wand en splitpen, daar waar de lezer ze nodig heeft. De splitpen is een getekend deel: zijn kop buiten op de arm, zijn benen
// plat binnen op de wand. Eén handeling per beeld (H25). Geen DOM. Alle maten in mm.
import { context, stapBlokken } from "../../kern/handleiding";
import type { VormHandleiding } from "../../kern/contract/vorm";
import { ZWENKDOOS } from ".";
import { ZWENK } from "../../kern/modulair/boom";
import { ARMEN_OP_DOOS, BAKJES_OP_STRIPS, GROEP_ARM, GROEP_SPLITPEN, splitpenBlokken, SPLITPEN_CODE, SPLITPEN_KOP_RAND, STRIPS_OP_ROMP, zwenkMaten, zwenkStand, type ZwenkArm } from "./regels";
import { kantelen, type Samenvoeging } from "../../kern/onderdelen";
import { blokTussen, inverseMat, omhulling, transformeer, type Blok3D, type Vec3 } from "../../kern/ruimte";
import { standVan } from "../../kern/stand";
import type { Beeld, BeeldMaat, SplitpenSnede } from "../../kern/instructie/handeling";
import { maal, middenVan, plus, verplaats } from "../../kern/instructie/geometrie";
import { kruis, met, priemen, schijf, VOOR } from "./handleiding-gereedschap";
export { PRIEM } from "./handleiding-gereedschap";
import { boorBeelden, prikBeelden } from "./handleiding-boren";
import { beweegBeelden } from "./handleiding-beweging";
import { BEWEEGSTAP, BOORGREEP } from "./boorstap";
import { bakkenBij, gatenBij, gatVan, isArmDeel, maatLijst } from "./splitpennen";
import { Beelden, delenVan, g, herzien, naamOpTekening, opsomming, richtlijnen, zijvlakMet, zin, type ReceptContext } from "../../kern/instructie/recept";

/** De afstand waarop een losse splitpen voor de arm hangt (de arm hangt er al). */
const VOOR_PEN = 60;
/** V624: de afstand waarop de splitpen los voor een arm hangt die zelf nog voor de wand hangt: ruim naast de stip en de pijl. */
const VOOR_ARM_PEN = 60;

/** BC22: een lijst van maten in de zin van een beeld zonder spaties ("3,2/5,2"). */
const kort = (s: string) => s.replaceAll(" / ", "/");

type Gat = { punt: Vec3; as: 0 | 2; naar: 1 | -1; /** AK7: de bak van haar arm, en de doorsnee. */ bak: string; d: number };

/** V442, G22: een maat die op 0,05 uitkomt, staat in het beeld zoals in de zin (op één decimaal). */
const getoond = (w: number): { getoond?: number } => (Math.abs(w * 10 - Math.round(w * 10)) > 1e-6 ? { getoond: Math.round(w * 10) / 10 } : {});

/** ZN2, ZN3, V604: de stap "gaten aftekenen en prikken" van de arm, de doos of een zwenkbak. */
export function splitpenGaten(c: ReceptContext): Beeld[] {
  const plan = c.r.modulair!.zwenk!;
  const uit = new Beelden(c, c.stap.onderdeel ?? c.stap.id);
  const ctx = { ...context(c.r), onderdelen: c.onderdelen, samenvoegingen: c.samenvoegingen, blokken: c.alle };
  // (OP7: de drie gelijmde lagen van een arm zijn één plaat, met één code)
  const blokken = stapBlokken(c.r, c.stap, ctx).map((b) => (b.groep === GROEP_ARM ? { ...b, stuk: b.id.replace(/\.\d+$/, "") } : b));
  const p = zwenkMaten(c.o).p;
  if (isArmDeel(c.stap.onderdeel)) {
    // 27.35, AK2, AK7 (0.9.12): de maten van het armstel van deze armen
    const bij = bakkenBij(c.r, c.stap.onderdeel!)[0]!;
    const gat = gatVan(plan, bij);
    const d = g(gat);
    const arm = bij.maten?.arm ?? plan.arm;
    // ZN2: 7,5 van het eind en midden op de breedte, hart op hart de armlengte; gemeten op de beklede arm
    const h = omhulling(blokken);
    const rand = (bij.maten?.breedte ?? ZWENK.armBreed) / 2;
    const midden = (h.min[2] + h.max[2]) / 2;
    const boven = blokken.filter((b) => b.max[1] > h.max[1] - 1e-6);
    const gaten: Vec3[] = [[h.min[0] + rand, h.max[1], midden], [h.max[0] - rand, h.max[1], midden]];
    const code = boven[0]!.code;
    const a = uit.voeg({ soort: "plaatsen", zin: zin("beeld.gatMerkArm", { code, a: g(rand + p), m: g(arm) }), noemt: [code], delen: [...delenVan(blokken, () => "gastheer"), ...delenVan(gaten.map((q, i) => schijf(`gat.${i}`, q, 1, 1, gat)), () => "actie")], symbolen: [{ soort: "merk" }] });
    a.actieNaam = { sleutel: "rolkort.gat" };
    a.maten.push({ van: gaten[0]!, naar: gaten[1]!, waarde: arm, naam: "m", hoofd: true }, { van: met(gaten[0]!, 0, h.min[0] - p), naar: gaten[0]!, waarde: rand + p, naam: "a" });
    for (const q of gaten) kruis(a, q, 1);
    a.doel = boven.flatMap((b) => { const index = zijvlakMet(b, [0, 1, 0]); return index === undefined ? [] : [{ blok: b.id, index }]; });
    const b = uit.voeg({ soort: "plaatsen", zin: zin(`beeld.gatPrikArm${bij.armen[0]!.blokken.length === 3 ? "" : "Lagen"}`, { code, d }), noemt: [code], delen: [...delenVan(blokken, () => "actie"), ...delenVan(gaten.map((q, i) => schijf(`gat.${i}`, q, 1, 1, gat)), () => "rest")] });
    for (const q of gaten) {
      kruis(b, q, 1);
      b.pijlen.push({ soort: "recht", van: plus(q, [0, VOOR, 0]), naar: q, vast: "eind" });
    }
    b.doel = a.doel;
    priemen(b, gaten, [0, 1, 0]);
    return uit.lijst;
  }
  // de wanden van de doos of van de (eerste) bak: per kant de gaten op de buitenkant
  const inDoos = c.stap.onderdeel === "bak";
  const bak = inDoos ? undefined : plan.bakken.find((x) => blokken.some((b) => b.id.startsWith(x.voor)))!;
  const vanBakken = inDoos ? plan.bakken : [bak!];
  const armen: (ZwenkArm & { bak: string; d: number })[] = vanBakken.flatMap((x) => x.armen.map((a) => ({ ...a, bak: x.romp, d: gatVan(plan, x) })));
  const d = maatLijst(gatenBij(c.r, c.stap.onderdeel ?? ""));
  const eerste = blokken[0]!;
  const oud = c.alle.find((b) => b.id === eerste.id)!;
  const schuif: Vec3 = [0, 1, 2].map((i) => eerste.min[i]! - oud.min[i]!) as Vec3;
  const h = omhulling(blokken.filter((b) => b.materiaal === "karton"));
  const wandVan = (naar: 1 | -1, y: number, x: number) => blokken.filter((b) => b.materiaal === "karton" && Math.abs((naar > 0 ? b.max[2] : b.min[2]) - (naar > 0 ? h.max[2] : h.min[2])) < 1e-6 && b.min[1] < y && b.max[1] > y && b.min[0] < x && b.max[0] > x)[0];
  const gaten: Gat[] = armen.map((a) => {
    const naar = a.inDoos[2] >= 0 ? (1 as const) : (-1 as const);
    const q = plus(inDoos ? a.inDoos : a.inBak, schuif);
    return { punt: met(q, 2, (naar > 0 ? h.max[2] : h.min[2]) + naar * p), as: 2, naar, bak: a.bak, d: a.d };
  });
  const maten = zwenkMaten(c.o);
  // 27.35, AK2 (0.9.12): per bak de afstand van haar gaten tot haar eind; bakken met dezelfde maten samen (27.31: één paar)
  const eindVan = (kant: "links" | "rechts") => (kant === "links" ? h.min[0] - p : h.max[0] + p);
  const afstanden = (x: (typeof vanBakken)[number]): [number, number] => {
    if (!x.maten) return inDoos ? maten.inDoos : maten.inBak;
    const xs = gaten.filter((q) => q.bak === x.romp && q.naar === gaten[0]!.naar).map((q) => Math.round(Math.abs(q.punt[0] - eindVan(x.kant)) * 1e4) / 1e4).sort((a, b) => a - b);
    return [xs[0]!, xs[1] ?? xs[0]!];
  };
  const groepen: { bakken: string[]; kant: "links" | "rechts"; x: [number, number] }[] = [];
  for (const x of vanBakken) {
    const af = afstanden(x);
    const al = groepen.find((y) => y.x.every((q, i) => Math.abs(q - af[i]!) < 0.05));
    if (al) al.bakken.push(x.romp);
    else groepen.push({ bakken: [x.romp], kant: x.kant, x: af });
  }
  const kanten = ([1, -1] as const).map((naar) => ({ naar, gaten: gaten.filter((q) => q.naar === naar) }));
  for (const [i, k0] of kanten.entries()) for (const gr of groepen) {
    const [x1, x2] = gr.x;
    const zinWaarden = { a: g(x1), b: g(x2), h: g(ZWENK.draai) };
    const k = { naar: k0.naar, gaten: k0.gaten.filter((q) => gr.bakken.includes(q.bak)) };
    const wand = wandVan(k.naar, k.gaten[0]!.punt[1], k.gaten[0]!.punt[0])!;
    const naam = naamOpTekening(c.alle, wand.id);
    // (de eerste arm van de linker kant: links op de wand; het paar aan het andere eind van de doos is het spiegelbeeld)
    const links = [...k.gaten].filter((q) => groepen.length === 1 || q.bak === gr.bakken[0]).sort((a, b) => a.punt[0] - b.punt[0]).slice(0, 2).map((x) => x.punt);
    const b = uit.voeg({
      soort: "plaatsen",
      // (AK2: één bak aan dit paar gaten: de zin noemt haar eind, niet "elke hoek"; op de achterwand, van buiten gezien, het andere)
      zin: zin(`beeld.gatMerk${inDoos ? `Doos${gr.bakken.length > 1 ? "" : (gr.kant === "links") === (i === 0) ? "Links" : "Rechts"}` : "Bak"}${i === 0 || (inDoos && gr.bakken.length === 1) ? "" : "Achter"}`, { wand: naam, ...zinWaarden }),
      noemt: [naam],
      delen: [...delenVan(blokken, (z) => (z === wand ? "gastheer" : "rest")), ...delenVan(k.gaten.map((q, j) => schijf(`gat.${j}`, q.punt, 2, k.naar, q.d)), () => "actie")],
      symbolen: [...(i > 0 ? [{ soort: "halveSlag" as const }] : []), { soort: "merk" }],
    });
    b.actieNaam = { sleutel: "rolkort.gat" };
    b.kijkOp = [0, 0, k.naar];
    const index = zijvlakMet(wand, [0, 0, k.naar]);
    if (index !== undefined) b.doel = [{ blok: wand.id, index }];
    for (const q of k.gaten) kruis(b, q.punt, 2);
    const eind = eindVan(inDoos && groepen.length === 1 && vanBakken.length > 1 ? "links" : gr.kant);
    const naarEind = [...links].sort((q, w) => Math.abs(q[0] - eind) - Math.abs(w[0] - eind));
    const hoogte: BeeldMaat = inDoos
      ? { van: naarEind[0]!, naar: met(naarEind[0]!, 1, naarEind[0]![1] + ZWENK.draai), waarde: ZWENK.draai, naam: "h", toon: true }
      : // (op het gat het verst van het eind: bij een hoge bak valt het getal anders op de rand van de loep, SH3b)
        // V636 (2) (blinde lezer G-2): de hoogte viel buiten de loep en was op papier korter dan 8 mm: zij stond nergens
        { van: met(naarEind[1]!, 1, naarEind[1]![1] - ZWENK.draai), naar: naarEind[1]!, waarde: ZWENK.draai, naam: "h", toon: true };
    // O-096-93 (1) (0.9.7, stap C2; V804): de twee maten van hetzelfde eind lagen op één lijn: de verste nu boven de gaten
    b.maten.push({ van: met(naarEind[1]!, 0, eind), naar: naarEind[1]!, waarde: x2, naam: "b", hoofd: true, ...(herzien(c.r) ? { opzij: [0, 1, 0] as Vec3 } : {}), ...getoond(x2) }, { van: met(naarEind[0]!, 0, eind), naar: naarEind[0]!, waarde: x1, naam: "a", ...getoond(x1) }, hoogte);
  }
  const voor = kanten[0]!;
  const wand = wandVan(1, voor.gaten[0]!.punt[1], voor.gaten[0]!.punt[0])!;
  const namen = opsomming(kanten.map((k) => naamOpTekening(c.alle, wandVan(k.naar, k.gaten[0]!.punt[1], k.gaten[0]!.punt[0])!.id)));
  const b = uit.voeg({ soort: "plaatsen", zin: zin("beeld.gatPrik", { d, n: String(gaten.length), wand: namen }), noemt: [naamOpTekening(c.alle, wand.id)], delen: [...delenVan(blokken, (z) => (z === wand ? "actie" : "rest")), ...delenVan(voor.gaten.map((q, j) => schijf(`gat.${j}`, q.punt, 2, 1, q.d)), () => "rest")] });
  b.kijkOp = [0, 0, 1];
  const index = zijvlakMet(wand, [0, 0, 1]);
  if (index !== undefined) b.doel = [{ blok: wand.id, index }];
  for (const q of voor.gaten) {
    kruis(b, q.punt, 2);
    b.pijlen.push({ soort: "recht", van: plus(q.punt, [0, 0, VOOR]), naar: q.punt, vast: "eind" });
  }
  priemen(b, voor.gaten.map((q) => q.punt), [0, 0, 1]);
  // V636 (3): het beeld toont de gaten van de voorwand; de zin noemt ze alle ("alle 8 gaten in B2 en B1"). De lezer prikte
  // er 4. Het teken "herhaal voor n gelijke delen" met het aantal wanden (W17: een bestaand teken)
  if (kanten.length > 1) b.symbolen.push({ soort: "herhaal", tekst: `× ${kanten.length}` });
  return uit.lijst;
}

/**
 * ZN3: de lengte van elk been dat binnen plat tegen de wand ligt. 27.35, BO5 (0.9.12): bij boren is het been een gegeven:
 * wat er na de beklede arm en de beklede wand van over is (been 12, 2 lagen, t = 2: 12 − 4,4 − 2,4 = 5,2).
 */
function spreiden(c: Pick<ReceptContext, "o">, lagen?: number): number {
  const m = zwenkMaten(c.o);
  if (c.o.modulair?.zwenk?.gaten !== "boren") return ZWENK.spreiden;
  return Math.round((m.splitpen.lengte - ((lagen ?? m.armplaat.lagen) * m.t + 2 * m.p) - (m.t + 2 * m.p)) * 10) / 10;
}

/** ZN3: de benen van een splitpen zijn 1 dik getekend. */
const BEEN_DIK = 1;

/**
 * ZN3, ZN4, V530, V624: de doorsnede door het hart van een splitpen, van buiten naar binnen: de kop, de beklede arm (drie
 * lagen), de wand met haar buitenpapier, de benen. Het binnenpapier komt er pas in de volgende stap over (V601).
 */
export function splitpenSnede(c: Pick<ReceptContext, "o">): SplitpenSnede {
  const m = zwenkMaten(c.o);
  const karton = (van: "arm" | "wand") => ({ soort: "karton" as const, van, dik: m.t });
  const papier = (van: "arm" | "wand") => ({ soort: "papier" as const, van, dik: m.p });
  return {
    lagen: [{ soort: "kop", dik: ZWENK.kop }, papier("arm"), ...Array.from({ length: m.armplaat.lagen }, () => karton("arm")), papier("arm"), papier("wand"), karton("wand"), { soort: "benen", dik: BEEN_DIK }],
    kop: m.splitpen.doorsnee + SPLITPEN_KOP_RAND,
    pen: m.splitpen.doorsnee,
    gat: m.splitpen.gat,
    been: spreiden(c),
    eind: m.armplaat.breedte / 2 + m.p,
  };
}

/** ZN4, V530, V624: het hart van elke kop aan de kant van de kijker (op haar buitenkant): daar staat de stip met de ring. */
const draaipunten = (koppen: Blok3D[], naar: 1 | -1): Vec3[] =>
  koppen.flatMap((k) => { const m = middenVan([k]); return m[2] * naar > 0 ? [met(m, 2, naar > 0 ? k.max[2] : k.min[2])] : []; });

/** ZN3: de benen van een splitpen, binnen plat tegen de wand: twee stroken in elkaars verlengde, zo breed als de pen. */
function benen(c: ReceptContext, waar: "doos" | "bak"): Blok3D[] {
  const m = zwenkMaten(c.o);
  const z = m.doos.karton.breedte / 2 - m.t;
  const half = m.splitpen.doorsnee / 2;
  return c.r.modulair!.zwenk!.bakken.flatMap((bak) =>
    bak.armen.map((a) => {
      const naar = a.inDoos[2] >= 0 ? 1 : -1;
      const [x, y] = waar === "doos" ? a.inDoos : a.inBak;
      return { ...blokTussen(`${a.scharnier}.benen.${waar}`, SPLITPEN_CODE, GROEP_SPLITPEN, [x - spreiden(c), y - half, naar * (z - BEEN_DIK)], [x + spreiden(c), y + half, naar * z]), materiaal: "papier" as const };
    }),
  );
}

/** BC10: de armen die nog moeten, plat op de tafel naast de doos (rechts, 20 vrij), hun buitenkant boven. */
function naastDoos(armen: Blok3D[], doos: Blok3D[]): Blok3D[] {
  const h = omhulling(doos);
  const groepen = new Map<string, Blok3D[]>();
  for (const b of armen) groepen.set(b.id.replace(/\.\d+$/, ""), [...(groepen.get(b.id.replace(/\.\d+$/, "")) ?? []), b]);
  return [...groepen.values()].flatMap((lagen, i) => {
    const plat = kantelen(lagen.map((b) => transformeer(b, inverseMat(lagen[0]!.vorm!.matrix))), [0, 0, lagen[0]!.min[2] >= 0 ? 1 : -1]);
    const o = omhulling(plat);
    return verplaats(plat, [h.max[0] + 20 - o.min[0], h.min[1] - o.min[1], h.min[2] + i * 2 * ZWENK.armBreed - o.min[2]]);
  });
}

/** 27.35, HB7 (0.9.12, voorlopig): een trap: één beeld per stap; de beelden met de strip rechtop volgen bij de handleiding van de trap. */
function trapSamen(c: ReceptContext, s: Samenvoeging, uit: Beelden, dicht: Blok3D[]): Beeld[] {
  const nieuw = new Set(c.stap.nieuw);
  const strips = s.id.startsWith(STRIPS_OP_ROMP);
  const lid = strips ? "lid.trapStrip" : "lid.trapBakje";
  uit.voeg({ soort: "plaatsen", zin: zin(strips ? "beeld.trapStrips" : "beeld.trapBakjes", {}, { actie: lid }), noemt: [lid], delen: delenVan([...dicht, ...splitpenBlokken(c.r).filter((k) => !strips || k.id.endsWith(".doos"))], (b) => (nieuw.has(b.id) ? "actie" : "rest")) });
  return uit.lijst;
}

/** ZN3, ZN4, V603: "armen op de doos" en "zwenkbakken op de armen". */
export function zwenkSamen(c: ReceptContext, s: Samenvoeging, uit: Beelden, dicht: Blok3D[]): Beeld[] {
  const plan = c.r.modulair!.zwenk!;
  if ([STRIPS_OP_ROMP, BAKJES_OP_STRIPS].some((x) => s.id === x || s.id.startsWith(`${x}.`))) return trapSamen(c, s, uit, dicht);
  const koppen = splitpenBlokken(c.r);
  // (27.35, HB3: de armen op een andere ouder dan de doos heten "armenOpDoos.<ouder>")
  const opDoos = s.id === ARMEN_OP_DOOS || s.id.startsWith(`${ARMEN_OP_DOOS}.`);
  const waar = opDoos ? "doos" : "bak";
  // 27.35, AK2, AK7 (0.9.12): de bakken van deze stap, elk met de maten van haar armstel
  const onder = plan.bakken;
  const vanHier = koppen.filter((k) => k.id.endsWith(`.${waar}`));
  const alVast = opDoos ? [] : [...koppen.filter((k) => k.id.endsWith(".doos"))];
  const benenHier = benen(c, waar);
  const armen = dicht.filter((b) => b.groep === GROEP_ARM);
  const doosBak = dicht.filter((b) => b.groep !== GROEP_ARM);
  const naarKant = (b: Blok3D) => (middenVan([b])[2] >= 0 ? 1 : -1);
  const armCodes = [...new Set(armen.map((b) => b.code))];
  const codeArm = armCodes.join("/"); // (BC22: kort: "ZA/ZA2")
  const pen = "rolkort.splitpen";
  const wanden = (naar: 1 | -1) => plan.bakken.flatMap((x) => x.armen).filter((a) => (a.inDoos[2] >= 0 ? 1 : -1) === naar).map((a) => (opDoos ? a.inDoos : a.inBak));
  const wandVan = (naar: 1 | -1) => {
    const h = omhulling(doosBak.filter((b) => b.materiaal === "karton"));
    return doosBak.filter((b) => b.materiaal === "karton" && Math.abs((naar > 0 ? b.max[2] : b.min[2]) - (naar > 0 ? h.max[2] : h.min[2])) < 1e-6 && wanden(naar).some((q) => b.min[0] < q[0] && q[0] < b.max[0] && b.min[1] < q[1] && q[1] < b.max[1]));
  };
  const bakDelen = s.delen.slice(1).filter((id) => !isArmDeel(id));
  const lidBak = bakDelen.length > 1 || (c.onderdelen.find((x) => x.id === s.delen.at(-1))?.herhaling ?? 1) > 1 ? "lid.zwenkBakken" : "lid.zwenkBak";
  const een = lidBak === "lid.zwenkBak" ? "Een" : ""; // 27.35, HB9 (0.9.12): één bak: de controlezinnen in het enkelvoud
  // 27.35, BO17 (0.9.12): bij boren eerst prikken door het papier: de wand van binnen naar buiten, dan de armen
  if (plan.gaten === "boren") {
    const namen = opsomming(([1, -1] as const).flatMap((naar) => wandVan(naar).map((w) => naamOpTekening(c.alle, w.id))));
    const plat = opDoos ? naastDoos(armen, doosBak) : [];
    prikBeelden(c, uit, opDoos ? doosBak : dicht, wandVan(-1), wanden(-1), namen, opDoos ? { plat, code: codeArm, codes: armCodes, aantal: new Set(armen.map((b) => b.id.replace(/\.\d+$/, ""))).size } : undefined);
  }
  if (!opDoos) {
    // (a) ZN1: de bakken recht omlaag tussen de armen, met hun bodem op de rand van de doos
    const actieIds = new Set(bakDelen.flatMap((d) => c.onderdelen.find((x) => x.id === d)?.blokken ?? []));
    const actie = doosBak.filter((b) => actieIds.has(b.id));
    const rest = [...dicht.filter((b) => !actieIds.has(b.id)), ...alVast];
    const hoog = 60;
    const begin = verplaats(actie, [0, hoog, 0]);
    const a = uit.voeg({ soort: "plaatsen", zin: zin("beeld.zwenkOpRand", {}, { actie: lidBak }), noemt: [lidBak], delen: [...delenVan(rest, () => "rest"), ...delenVan(begin, () => "actie")] });
    a.beweging = { actie: actie.map((b) => b.id), richting: [0, -1, 0], afstand: hoog, begin: middenVan(begin), eind: middenVan(actie) };
    for (const x of plan.bakken) {
      const [van, naar] = [begin.filter((b) => b.id.startsWith(x.voor)), actie.filter((b) => b.id.startsWith(x.voor))];
      const h = omhulling(van);
      const punt: Vec3 = [(h.min[0] + h.max[0]) / 2, h.min[1], h.max[2]];
      a.pijlen.push({ soort: "recht", van: punt, naar: plus(punt, [0, -1, 0]), vast: "begin" });
      a.richtlijnen.push(...richtlijnen(van, naar, [0, -1, 0]));
    }
    a.doel = doosBak.filter((b) => !actieIds.has(b.id) && b.materiaal === "karton").flatMap((b) => { const index = b.max[1] > omhulling(rest.filter((z) => z.groep !== GROEP_ARM && z.groep !== GROEP_SPLITPEN)).max[1] - 1 ? zijvlakMet(b, [0, 1, 0]) : undefined; return index === undefined ? [] : [{ blok: b.id, index }]; });
  }
  // (b) ZN3: de splitpennen: eerst de voorkant, dan de achterkant
  for (const [i, naar] of ([1, -1] as const).entries()) {
    const n: Vec3 = [0, 0, naar];
    const mijn = (b: Blok3D) => naarKant(b) === naar;
    // V787 (0.9.7, stap C2; O-096-81; ZN3): de armen liggen al op hun plaats tegen de wand; alleen de splitpen hangt ervoor.
    // Een arm die 25 voor de wand hing, lag op papier naast de hoek van de doos en leek bij wand C te horen
    const voorArm = herzien(c.r) ? 0 : VOOR;
    const VER = opDoos ? VOOR : VOOR_PEN;
    const armenHier = armen.filter(mijn);
    const pennen = vanHier.filter(mijn);
    const wand = wandVan(naar);
    // op de doos komen de armen met hun pen; op de armen zitten de bakken al ertussen: alleen de pennen
    const actieE = opDoos ? [...armenHier, ...pennen] : pennen;
    const klaar = [...alVast, ...(i > 0 ? vanHier.filter((b) => !mijn(b)) : [])];
    // (BC10: de armen van de achterkant liggen nog plat naast de doos)
    const later = opDoos && i === 0 ? naastDoos(armen.filter((b) => !mijn(b)), doosBak) : [];
    const rest = [...doosBak, ...later, ...(opDoos ? (i > 0 ? armen.filter((b) => !mijn(b)) : []) : armen), ...klaar];
    const begin = opDoos ? [...verplaats(armenHier, maal(n, voorArm)), ...verplaats(pennen, maal(n, voorArm + VOOR_ARM_PEN))] : verplaats(pennen, maal(n, VER));
    const b = uit.voeg({
      soort: "plaatsen",
      zin: zin(`beeld.zwenkPen${opDoos ? "Doos" : "Bak"}${i === 0 ? "" : "Achter"}`, { arm: codeArm, wand: opsomming(wand.map((w) => naamOpTekening(c.alle, w.id))) }, opDoos ? undefined : { actie: lidBak }),
      noemt: opDoos ? armCodes : [pen],
      delen: [...delenVan(rest, (z) => (wand.includes(z) ? "gastheer" : "rest")), ...delenVan(begin, () => "actie")],
      symbolen: i > 0 ? [{ soort: "halveSlag" }] : [],
    });
    b.kijkOp = n;
    // ZN4, V624: de arm draait om deze punten: op de doos het gat in elke arm die komt, op de bakken de plaats van elke pen
    // en de pennen die al vastzitten. De pen die nog onderweg is, hangt er los voor, zonder stip en met zijn naam
    b.draaipunten = draaipunten(opDoos ? verplaats(pennen, maal(n, voorArm)) : [...alVast, ...pennen], naar);
    // V626: de loep toont één losse pen met zijn stip en zijn pijl (de pen die op papier het meest rechts ligt), niet vier
    // losse pennen naast de stip van een andere arm
    if (!opDoos) {
      const pen1 = [...pennen].sort((p, q) => (middenVan([q])[0] - middenVan([p])[0]) * naar)[0]!;
      b.loepDelen = [pen1.id];
      b.loepPunten = draaipunten([pen1], naar);
    }
    if (opDoos) b.namen = [{ blokken: pennen.map((x) => x.id), rol: "splitpen" }];
    else b.actieNaam = { sleutel: pen };
    b.doel = wand.flatMap((w) => { const index = zijvlakMet(w, n); return index === undefined ? [] : [{ blok: w.id, index }]; });
    b.beweging = opDoos && !voorArm ? { actie: pennen.map((x) => x.id), richting: maal(n, -1), afstand: VOOR_ARM_PEN, begin: middenVan(begin.slice(armenHier.length)), eind: middenVan(pennen) } : { actie: (opDoos ? armenHier : actieE).map((x) => x.id), richting: maal(n, -1), afstand: VER, begin: middenVan(opDoos ? begin.slice(0, armenHier.length) : begin), eind: middenVan(opDoos ? armenHier : actieE) };
    for (const q of pennen) {
      const m = middenVan([q]);
      // (op de doos gaat de pen eerst in het gat van zijn arm)
      b.pijlen.push({ soort: "recht", van: plus(m, maal(n, opDoos ? voorArm + VOOR_ARM_PEN : VER)), naar: opDoos ? plus(m, maal(n, voorArm)) : m, vast: "eind" });
    }
  }
  // (c) ZN3: binnen de benen plat
  const klaar = [...alVast, ...vanHier];
  for (const [i, naar] of ([-1, 1] as const).entries()) {
    const mijn = benenHier.filter((b) => naarKant(b) === naar);
    const binnen = uit.voeg({
      soort: "aandrukken",
      zin: zin(i === 0 ? "beeld.zwenkBenen" : "beeld.zwenkBenenAnder", i === 0 ? { l: kort(maatLijst(onder.map((x) => spreiden(c, x.maten?.lagen)))) } : {}),
      noemt: [pen],
      delen: [...delenVan([...dicht, ...klaar, ...(i > 0 ? benenHier.filter((b) => !mijn.includes(b)) : [])], () => "rest"), ...delenVan(mijn, () => "actie")],
      symbolen: [...(i > 0 ? [{ soort: "halveSlag" as const }] : []), { soort: "aandrukken" }],
    });
    binnen.actieNaam = { sleutel: pen };
    binnen.vanBinnen = true;
    // V626: elk paar benen is te zien, ook een smal paar in de hoek achter een zijwand (splitpen 2)
    binnen.elkDeelInZicht = true;
    binnen.inBak = true;
    // (de lezer kijkt over de voorste wand heen op de binnenkant van de wand erachter)
    binnen.kijkOp = [0, 0, -naar];
    // ZN3, V624: één keer per stap: wat zit er op de as van de splitpen, en in welke volgorde
    if (i === 0) {
      binnen.inzet = "doorsnede";
      binnen.snede = splitpenSnede(c);
    }
    for (const q of mijn) {
      const m = middenVan([q]);
      const vlakZ = naar < 0 ? q.max[2] : q.min[2];
      binnen.pijlen.push({ soort: "recht", van: [m[0], m[1], vlakZ - naar * 20], naar: [m[0], m[1], vlakZ], vast: "eind" });
    }
  }
  if (opDoos) return uit.lijst;
  // (d) ZN1: de controle: dicht ligt elke bak precies op de rand van de doos
  const bakIds = new Set(bakDelen.flatMap((d) => c.onderdelen.find((x) => x.id === d)?.blokken ?? []));
  const dichtBeeld = uit.voeg({ soort: "controleren", zin: zin(`beeld.zwenkDicht${een}`, {}, { actie: lidBak }), noemt: [lidBak], delen: delenVan([...dicht, ...klaar], (z) => (bakIds.has(z.id) ? "actie" : "rest")), symbolen: [{ soort: "controleer" }] });
  for (const x of plan.bakken) {
    const h = omhulling(dicht.filter((b) => bakIds.has(b.id) && b.id.startsWith(x.voor)));
    const top: Vec3 = [(h.min[0] + h.max[0]) / 2, h.max[1], h.max[2]];
    dichtBeeld.pijlen.push({ soort: "recht", van: plus(top, [0, 20, 0]), naar: top, vast: "eind" });
  }
  // (e) ZN4: de proef: elke bak zwenkt naar buiten, blijft recht en rust op de rand
  const zicht = new Set(c.stap.zichtbaar);
  const stand = zwenkStand(c.r, "open");
  const open = standVan(c.r, stand, [...c.alle, ...koppen]).filter((b) => zicht.has(b.id) || b.groep === GROEP_SPLITPEN);
  // V713 (0.9.7, stap C1; O-096-93; ZN2–ZN4): de bodem van elke zwenkbak ligt open recht, nog plan.rust op de rand
  const p = uit.voeg({ soort: "controleren", zin: zin(`beeld.zwenkOpen${een}`, { r: kort(maatLijst(onder.map((x) => Math.round((x.maten?.rust ?? plan.rust) * 10) / 10))) }, { actie: lidBak }), noemt: [lidBak], delen: delenVan(open, (z) => (bakIds.has(z.id) ? "actie" : "rest")), symbolen: [{ soort: "controleer" }] });
  // ZN4, V624: de proef: elke bak draait om deze punten
  p.draaipunten = draaipunten(open.filter((b) => b.groep === GROEP_SPLITPEN), 1);
  for (const x of plan.bakken) {
    const mid = (l: Blok3D[]) => { const h = omhulling(l.filter((b) => bakIds.has(b.id) && b.id.startsWith(x.voor))); return [(h.min[0] + h.max[0]) / 2, h.max[1] + 4, 0] as Vec3; };
    const [van, naar] = [mid(dicht), mid(open)];
    p.pijlen.push({ soort: "boog", van, naar, via: [(van[0] + naar[0]) / 2, Math.max(van[1], naar[1]) + (x.maten?.omhoog ?? plan.omhoog), 0] });
  }
  return uit.lijst;
}

/** Wat de gedeelde code van de recepten van de zwenkdoos vraagt (kern/contract/vorm.ts). */
export const ZWENK_HANDLEIDING: VormHandleiding = {
  vorm: ZWENKDOOS,
  // H27.31, ZN3, V603 (0.9.6, stap E): de armen en de bakken van de zwenkniveaus, met splitpennen
  samen: { splitpen: zwenkSamen },
  // H27.31, ZN3, V604 (0.9.6, stap E): de gaten van de splitpennen
  // 27.35, BO15, BO18 (0.9.12): de stap "boren": de delen plat met hun kruisjes en de boor; HB8: de beweging controleren
  greep: { splitpengat: splitpenGaten, [BOORGREEP]: boorBeelden, [BEWEEGSTAP]: beweegBeelden },
};
