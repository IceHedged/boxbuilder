// H27, 27.35 HB5, HB7, AT1–AT6, BO17 (0.9.12, fase E): de beelden van een trap. (1) De stopnokken: op de voorwand en op de
// achterwand van de ouder, aan dezelfde korte kant. (2) De strips: prikken, elke strip rechtop met een splitpen door
// haar onderste gat, de benen. (3) Elk bakje: prikken, tussen de strips houden, de splitpennen, de benen, en de trap
// laten zakken. De strips staan rechtop tegen de stopnok (de open stand, AT4; FA24: zonder stopnok houdt de bouwer ze). Eén handeling per beeld (H25). Geen DOM.
// Alle maten in mm.
import type { Beeld } from "../../kern/instructie/handeling";
import { maal, middenVan, plus, verplaats } from "../../kern/instructie/geometrie";
import { Beelden, delenVan, g, naamOpTekening, opsomming, richtlijnen, zijvlakMet, zin, type ReceptContext } from "../../kern/instructie/recept";
import type { Samenvoeging } from "../../kern/onderdelen";
import { draaiMat, omhulling, transformeer, type Blok3D, type Vec3 } from "../../kern/ruimte";
import { standVan } from "../../kern/stand";
import { trapStapVan } from "./boorstap";
import { prikBeelden } from "./handleiding-boren";
import { met, schijf, VOOR } from "./handleiding-gereedschap";
import { benenOp, benenZin, draaipunten, naastDoos, splitpenSnede, spreiden, zichtbareKoppen } from "./handleiding-pennen";
import { GROEP_ARM, zwenkMaten, zwenkStand, type ZwenkPlan } from "./regels";

type Trap = NonNullable<ZwenkPlan["trappen"]>[number];
const KANTEN = [1, -1] as const;
/** De afstand waarop een losse splitpen voor de strip hangt (bij een korte doos dichterbij: de loep toont de pen en haar gat, BC25), en hoe hoog een bakje boven zijn plaats begint. */
const VOOR_PEN = 60;
export const voorPen = (doos: Blok3D[]): number => { const h = omhulling(doos); return Math.min(VOOR_PEN, Math.round(0.26 * (h.max[0] - h.min[0]))); };
const HOOG = 60;

export const naarKant = (b: Blok3D): 1 | -1 => (middenVan([b])[2] >= 0 ? 1 : -1);
export const voorVan = (c: Pick<ReceptContext, "r">, romp: string): string => { const plan = c.r.modulair!.zwenk!; return [...plan.bakken, ...(plan.anderen ?? [])].find((x) => x.romp === romp)?.voor ?? ""; };
/** De wanden van de bak van een romp; `voor` = haar voorvoegsel ("" = de doos). */
export const bakVan = (blokken: readonly Blok3D[], voor: string) => blokken.filter((b) => b.materiaal === "karton" && b.groep === "bak" && (voor === "" ? !b.id.includes("~") : b.id.startsWith(voor)));

/** De blokken van de voorwand (1) of de achterwand (−1) van een bak waar deze punten in liggen. */
export function wandBij(bak: readonly Blok3D[], naar: 1 | -1, punten: readonly Vec3[]): Blok3D[] {
  if (!bak.length) return [];
  const h = omhulling([...bak]);
  return bak.filter((b) => Math.abs((naar > 0 ? b.max[2] - h.max[2] : b.min[2] - h.min[2])) < 1e-6 && punten.some((q) => b.min[0] < q[0] && q[0] < b.max[0] && b.min[1] < q[1] && q[1] < b.max[1]));
}

export const doelOp = (wand: readonly Blok3D[], n: Vec3) => wand.flatMap((w) => { const index = zijvlakMet(w, n); return index === undefined ? [] : [{ blok: w.id, index }]; });

/** BC10: de strips die nog moeten, plat op de tafel rechts naast de doos, dwars (een strip is bijna zo lang als de doos: in haar verlengde werd het beeld te klein). */
export function dwarsNaast(strips: Blok3D[], doos: Blok3D[]): Blok3D[] {
  const plat = naastDoos(strips, doos).map((b) => transformeer(b, draaiMat([0, 0, 0], [0, 1, 0], Math.PI / 2)));
  const [h, o] = [omhulling(doos), omhulling(plat)];
  return verplaats(plat, [h.max[0] + 20 - o.min[0], h.min[1] - o.min[1], (h.min[2] + h.max[2]) / 2 - (o.min[2] + o.max[2]) / 2]);
}

/** AT4: de beklede linkerkant van de stopnok tot de beklede kopwand, en van haar rechterkant tot het hart van het eerste gat. */
export function nokMaten(trap: Trap, p: number): { hoek: number; gat: number } {
  return { hoek: trap.nok.rand, gat: trap.inOuder[0] - (trap.nok.rand + 2 * p + trap.nok.breedte) };
}

/** HB5, AT4: de stopnokken op de ouder; een andere lijmverbinding: undefined (de gedeelde beelden). */
export function nokSamen(c: ReceptContext, s: Samenvoeging, uit: Beelden, dicht: Blok3D[]): Beeld[] | undefined {
  const stap = trapStapVan(c.r, s.id);
  if (stap?.soort !== "nok") return undefined;
  const { trap } = stap;
  const { hoek, gat: tot } = nokMaten(trap, zwenkMaten(c.o).p);
  const ids = new Set(trap.nokken.flatMap((x) => x.blokken));
  const rest = dicht.filter((b) => !ids.has(b.id));
  const bak = bakVan(rest, voorVan(c, trap.ouder));
  const klaar: Blok3D[] = [];
  for (const [i, naar] of KANTEN.entries()) {
    const nok = dicht.filter((b) => ids.has(b.id) && naarKant(b) === naar);
    const later = dicht.filter((b) => ids.has(b.id) && naarKant(b) !== naar && !klaar.includes(b));
    const n: Vec3 = [0, 0, naar];
    const h = omhulling(nok);
    const midden: Vec3 = [(h.min[0] + h.max[0]) / 2, (h.min[1] + h.max[1]) / 2, naar > 0 ? h.min[2] : h.max[2]];
    const wand = wandBij(bak, naar, [midden]);
    const vlakZ = naar > 0 ? Math.max(...wand.map((b) => b.max[2])) : Math.min(...wand.map((b) => b.min[2]));
    const begin = verplaats(nok, maal(n, VOOR));
    // (de nok voor de andere kant ligt nog los naast de doos)
    const doos = omhulling(rest);
    const o = later.length ? omhulling(later) : undefined;
    const naast = o ? verplaats(later, [doos.max[0] + 20 - o.min[0], doos.min[1] - o.min[1], doos.max[2] - 30 - o.min[2]]) : [];
    const b = uit.voeg({
      soort: "plaatsen",
      zin: zin(`beeld.nokOpWand${i > 0 ? "Achter" : hoek < 0.5 ? "" : "Maat"}`, { wand: opsomming(wand.map((w) => naamOpTekening(c.alle, w.id))), code: trap.nokCode, a: g(hoek), gat: g(tot) }),
      noemt: [trap.nokCode],
      delen: [...delenVan([...rest, ...naast, ...klaar], (z) => (wand.includes(z) ? "gastheer" : "rest")), ...delenVan(begin, () => "actie")],
      symbolen: [...(i > 0 ? [{ soort: "halveSlag" as const }] : []), { soort: "lijm" }],
    });
    b.kijkOp = n;
    b.doel = doelOp(wand, n);
    b.lijm = b.doel.map((x) => ({ ...x, punten: [[h.min[0], h.min[1], vlakZ], [h.max[0], h.min[1], vlakZ], [h.max[0], h.max[1], vlakZ], [h.min[0], h.max[1], vlakZ]] as Vec3[] }));
    b.beweging = { actie: nok.map((x) => x.id), richting: maal(n, -1), afstand: VOOR, begin: middenVan(begin), eind: middenVan(nok) };
    b.pijlen.push({ soort: "recht", van: plus(midden, maal(n, VOOR)), naar: midden, vast: "eind" });
    b.richtlijnen = richtlijnen(begin, nok, maal(n, -1));
    // AT4, BO16: het eerste gat (onder het papier te voelen) met de maat vanaf de nok: zo ziet de bouwer welke kant links is
    const gat = trap.strips.map((x) => x.punten[0]!).filter((q) => (q[2] >= 0 ? 1 : -1) === naar).sort((p, q) => p[0] - q[0])[0];
    if (gat) {
      const q = met(gat, 2, vlakZ);
      b.delen.push(...delenVan([schijf("gat.0", q, 2, naar, trap.splitpen.gat)], () => "rest"));
      // (een lage nok: het gat zit onder haar onderkant; een hulplijn brengt haar zijkant naar de maat)
      if (i === 0 && hoek < 0.5 && q[1] < h.min[1]) b.richtlijnen.push({ van: [h.max[0], h.min[1], vlakZ], naar: [h.max[0], q[1], vlakZ] });
      if (i === 0 && hoek < 0.5) b.maten.push({ van: met(q, 0, q[0] - tot), naar: q, waarde: Math.round(tot * 10) / 10, naam: "gat", toon: true });
    }
    klaar.push(...nok);
  }
  const a = uit.voeg({ soort: "aandrukken", zin: zin("beeld.nokAan", { code: trap.nokCode }), noemt: [trap.nokCode], delen: [...delenVan(rest, () => "rest"), ...delenVan(klaar, () => "actie")], symbolen: [{ soort: "aandrukken" }, ...(c.stap.drogen ? [{ soort: "drogen" as const, tekst: "24 u" }] : [])] });
  a.kijkOp = [0, 0, 1];
  return uit.lijst;
}

/** HB7, AT4: de strips op de ouder, en elk bakje op de strips, met de strips rechtop tegen de stopnok. */
export function trapSamen(c: ReceptContext, s: Samenvoeging, uit: Beelden, dicht: Blok3D[]): Beeld[] {
  const stap = trapStapVan(c.r, s.id);
  if (!stap) return uit.lijst;
  const { trap } = stap;
  const nr = stap.nr ?? 0;
  const boren = c.r.modulair!.zwenk!.gaten === "boren";
  const maat = c.r.modulair!.zwenk!.bakken.find((x) => x.romp === trap.rompen[0])?.maten;
  const d = trap.splitpen.doorsnee;
  // de open stand van alleen deze trap (AT4): de blokken en de koppen die er al zijn
  const koppen = zichtbareKoppen(c, dicht);
  const er = new Set([...dicht, ...koppen].map((b) => b.id));
  const open = standVan(c.r, zwenkStand(c.r, "open", trap.rompen[0]!), [...c.alle, ...koppen]).filter((b) => er.has(b.id));
  const stripIds = new Set(trap.strips.flatMap((x) => x.blokken));
  const waar = nr === 0 ? "doos" : `bak${nr}`;
  const vanHier = open.filter((b) => b.id.endsWith(`.splitpen.${waar}`) && trap.strips.some((x) => b.id.startsWith(`${x.scharnier}.splitpen.`)));
  const alVast = open.filter((b) => koppen.some((k) => k.id === b.id) && !vanHier.includes(b));
  const strips = open.filter((b) => stripIds.has(b.id));
  const voor = nr === 0 ? "" : voorVan(c, trap.rompen[nr - 1]!);
  const bakje = nr === 0 ? [] : open.filter((b) => b.groep !== GROEP_ARM && b.id.startsWith(voor));
  const basis = open.filter((b) => !vanHier.includes(b) && !alVast.includes(b) && !stripIds.has(b.id) && !bakje.includes(b));
  // zo ver staat het bakje open van zijn plaats dicht; de gaten van deze stap in de wand, dicht en open
  const dichtBakje = nr === 0 ? [] : dicht.filter((b) => b.groep !== GROEP_ARM && b.id.startsWith(voor));
  const weg: Vec3 = nr === 0 ? [0, 0, 0] : plus(middenVan(bakje), maal(middenVan(dichtBakje), -1));
  const puntenDicht = (naar: 1 | -1) => trap.strips.map((x) => x.punten[nr]!).filter((q) => (q[2] >= 0 ? 1 : -1) === naar);
  const punten = (naar: 1 | -1) => puntenDicht(naar).map((q) => plus(q, weg));
  const wanden = (naar: 1 | -1) => wandBij(nr === 0 ? bakVan(basis, voorVan(c, trap.ouder)) : bakVan(bakje, voor), naar, punten(naar));
  const naam = (w: Blok3D[]) => opsomming(w.map((x) => naamOpTekening(c.alle, x.id)));
  const namen = opsomming(KANTEN.flatMap((naar) => wanden(naar).map((w) => naamOpTekening(c.alle, w.id))));
  const actieLid = nr === 0 ? "lid.trapStrip" : "lid.trapBakje";
  const pen = "rolkort.splitpen";

  // (a) BO17: bij boren eerst prikken door het papier: de wand van binnen naar buiten; bij de strips ook elke strip
  if (boren) {
    const plat = nr === 0 ? dwarsNaast(dicht.filter((b) => stripIds.has(b.id)), basis) : [];
    const toneel = nr === 0 ? [...basis, ...alVast] : dichtBakje;
    const achter = nr === 0 ? wanden(-1) : wandBij(bakVan(dichtBakje, voor), -1, puntenDicht(-1));
    prikBeelden(c, uit, toneel, achter, puntenDicht(-1), namen, nr === 0 ? { plat, code: trap.stripCode, codes: [trap.stripCode], aantal: trap.strips.length, langs: trap.strips[0]!.punten.map((_, i) => trap.strip.breedte / 2 + i * trap.d) } : undefined);
    // (het bakje ligt nog los op de tafel: niet het werkstuk van deze stap)
    if (nr > 0) for (const b of uit.lijst) b.werkstuk = s.delen.at(-1)!;
  }

  // (b) HB7: het bakje recht omlaag tussen de strips; de hoogte boven de rand eronder
  if (nr > 0) {
    const rest = [...basis, ...strips, ...alVast];
    const begin = verplaats(bakje, [0, HOOG, 0]);
    const onder = nr === 1 ? bakVan(basis, voorVan(c, trap.ouder)) : bakVan(basis, voorVan(c, trap.rompen[nr - 2]!));
    const [ho, hb] = [omhulling(onder), omhulling(bakje)];
    const b = uit.voeg({ soort: "plaatsen", zin: zin("beeld.trapHoud", { h: g(trap.omhoog) }, { actie: actieLid }), noemt: [actieLid], delen: [...delenVan(rest, () => "rest"), ...delenVan(begin, () => "actie")] });
    b.beweging = { actie: bakje.map((x) => x.id), richting: [0, -1, 0], afstand: HOOG, begin: middenVan(begin), eind: middenVan(bakje) };
    const hv = omhulling(begin);
    const punt: Vec3 = [(hv.min[0] + hv.max[0]) / 2, hv.min[1], hv.max[2]];
    b.pijlen.push({ soort: "recht", van: punt, naar: plus(punt, [0, -1, 0]), vast: "begin" });
    b.richtlijnen.push(...richtlijnen(begin, bakje, [0, -1, 0]));
    // (op de rechterkant van het bakje, waar geen strip staat)
    const x = Math.min(ho.max[0], hb.max[0]) - 10;
    b.maten.push({ van: [x, ho.max[1], ho.max[2]], naar: [x, hb.min[1], ho.max[2]], waarde: Math.round(trap.omhoog * 10) / 10, naam: "h", hoofd: true });
    b.doel = onder.filter((z) => z.max[1] > ho.max[1] - 1).flatMap((z) => { const index = zijvlakMet(z, [0, 1, 0]); return index === undefined ? [] : [{ blok: z.id, index }]; });
  }

  // (c) ZN3: de splitpennen van buiten: eerst aan de voorkant, dan aan de achterkant
  const ver = voorPen(bakVan(basis, voorVan(c, trap.ouder)));
  for (const [i, naar] of KANTEN.entries()) {
    const n: Vec3 = [0, 0, naar];
    const mijn = (b: Blok3D) => naarKant(b) === naar;
    const pennen = vanHier.filter(mijn);
    const stripHier = strips.filter(mijn);
    const wand = wanden(naar);
    const klaar = [...alVast, ...(i > 0 ? vanHier.filter((b) => !mijn(b)) : [])];
    const anders = nr > 0 ? strips : i > 0 ? strips.filter((b) => !mijn(b)) : dwarsNaast(dicht.filter((b) => stripIds.has(b.id) && !mijn(b)), basis);
    const rest = [...basis, ...bakje, ...anders, ...klaar];
    const begin = [...(nr === 0 ? stripHier : []), ...verplaats(pennen, maal(n, ver))];
    const b = uit.voeg({
      soort: "plaatsen",
      zin: zin(`beeld.trapPen${nr === 0 ? "Strip" : "Bakje"}${i === 0 ? "" : "Achter"}`, { arm: trap.stripCode, wand: naam(wand), k: String(nr + 1) }),
      noemt: nr === 0 ? [trap.stripCode] : [pen],
      delen: [...delenVan(rest, (z) => (wand.includes(z) ? "gastheer" : "rest")), ...delenVan(begin, () => "actie")],
      symbolen: i > 0 ? [{ soort: "halveSlag" }] : [],
    });
    b.kijkOp = n;
    b.doel = doelOp(wand, n);
    b.draaipunten = draaipunten([...alVast, ...pennen], naar);
    if (nr === 0) b.namen = [{ blokken: pennen.map((x) => x.id), rol: "splitpen" }];
    else {
      // (ZO8: onder een kap staan de strips binnen en staan er al koppen op de doos: de naam alleen bij het eerste bakje, daarna is er geen plaats, BC39)
      if (nr === 1 || trap.spleet === undefined) b.actieNaam = { sleutel: pen };
      const pen1 = [...pennen].sort((p, q) => (middenVan([q])[0] - middenVan([p])[0]) * naar)[0]!;
      b.loepDelen = [pen1.id];
      b.loepPunten = draaipunten([pen1], naar);
    }
    b.beweging = { actie: pennen.map((x) => x.id), richting: maal(n, -1), afstand: ver, begin: middenVan(verplaats(pennen, maal(n, ver))), eind: middenVan(pennen) };
    for (const q of pennen) b.pijlen.push({ soort: "recht", van: plus(middenVan([q]), maal(n, ver)), naar: middenVan([q]), vast: "eind" });
  }

  // (d) ZN3: binnen de benen plat
  const benen = (naar: 1 | -1) => puntenDicht(naar).map((q, i) => verplaats([benenOp(c, `benen.${waar}.${naar}.${i}`, q, d)], weg)[0]!);
  for (const [i, naar] of ([-1, 1] as const).entries()) {
    const mijn = benen(naar);
    const b = uit.voeg({
      soort: "aandrukken",
      zin: zin(benenZin(true, i > 0), i === 0 ? { l: g(spreiden(c, maat)) } : {}),
      noemt: [pen],
      delen: [...delenVan([...basis, ...bakje, ...strips, ...alVast, ...vanHier, ...(i > 0 ? benen(-1) : [])], () => "rest"), ...delenVan(mijn, () => "actie")],
      symbolen: [...(i > 0 ? [{ soort: "halveSlag" as const }] : []), { soort: "aandrukken" }],
    });
    // (de naam alleen in het eerste beeld: in het tweede is het vol met de codes van elk bakje, BC39)
    if (i === 0) b.actieNaam = { sleutel: pen };
    Object.assign(b, { vanBinnen: true, elkDeelInZicht: true, inBak: true });
    b.kijkOp = [0, 0, -naar];
    if (i === 0) Object.assign(b, { inzet: "doorsnede", snede: splitpenSnede(c, maat, true) });
    for (const q of mijn) {
      const m = middenVan([q]);
      const z = naar < 0 ? q.max[2] : q.min[2];
      b.pijlen.push({ soort: "recht", van: [m[0], m[1], z - naar * 20], naar: [m[0], m[1], z], vast: "eind" });
    }
  }
  if (nr === 0) return uit.lijst;

  // (e) AT2: de trap laten zakken: dicht ligt het bakje recht op de rand eronder (zo komt het papier binnen)
  const z = uit.voeg({ soort: "controleren", zin: zin("beeld.proefBewegingZak", {}, { actie: actieLid }), noemt: [actieLid], delen: delenVan([...dicht, ...koppen], (x) => (dichtBakje.includes(x) ? "actie" : "rest")), symbolen: [{ soort: "controleer" }] });
  z.kijkOp = [0, 0, 1];
  z.draaipunten = draaipunten(koppen, 1);
  const hoogste = (l: Blok3D[]): Vec3 => { const h = omhulling(l); return [(h.min[0] + h.max[0]) / 2, h.max[1] + 4, 0]; };
  const [van, naar] = [hoogste(bakje), hoogste(dichtBakje)];
  z.pijlen.push({ soort: "boog", van, naar, via: [(van[0] + naar[0]) / 2, Math.max(van[1], naar[1]) + 12, 0] });
  return uit.lijst;
}
