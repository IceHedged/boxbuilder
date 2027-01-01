// H27, 27.35 ZO8, FA25, HB5, HB7, AT4, BO17 (0.9.12, fase F): de beelden van een trap onder een kap. De stopnokken en de strips zitten
// BINNEN in de ouder: de kap staat op haar rand, in hetzelfde vlak als de wand. Van buiten naar binnen: de kop van de splitpen, de
// wand, de vulring, de strip, de benen (plat op de strip, niet op de wand). De ouder is dan al helemaal bekleed. De bakjes komen
// daarna zoals bij elke trap (handleiding-trap.ts); alleen het eerste bakje rust los op twee stroken restkarton: het is smaller
// dan de doos en ligt dus niet op haar rand. Geen DOM. Alle maten in mm.
import type { Beeld } from "../../kern/instructie/handeling";
import { maal, middenVan, plus, verplaats } from "../../kern/instructie/geometrie";
import { Beelden, delenVan, g, naamOpTekening, opsomming, richtlijnen, zin, type ReceptContext } from "../../kern/instructie/recept";
import type { Samenvoeging } from "../../kern/onderdelen";
import { blokTussen, omhulling, type Blok3D, type Vec3 } from "../../kern/ruimte";
import { standVan } from "../../kern/stand";
import { trapStapVan } from "./boorstap";
import { prikBeelden } from "./handleiding-boren";
import { met, schijf, VOOR } from "./handleiding-gereedschap";
import { draaipunten, zichtbareKoppen } from "./handleiding-pennen";
import { bakVan, doelOp, dwarsNaast, naarKant, trapSamen, voorPen, voorVan, wandBij } from "./handleiding-trap";
import { beenOpStrip, isTrapBinnen, nokVanBinnen } from "./kapstappen";
import { GROEP_SPLITPEN, SPLITPEN_CODE, zwenkMaten, zwenkStand } from "./regels";

/** De volgorde: eerst de achterwand (van voren gezien links de stopnok), dan de voorwand. */
const KANTEN = [-1, 1] as const;
/** FA25: twee stroken restkarton onder het eerste bakje: hun breedte, en hun afstand tot de korte wanden. */
const STEUN = { breed: 14, rand: 5 } as const;

/** HB5, HB7, FA25: de stopnokken, de strips of het eerste bakje van een trap onder een kap; een andere stap: undefined. */
export function trapBinnen(c: ReceptContext, s: Samenvoeging, uit: Beelden, dicht: Blok3D[]): Beeld[] | undefined {
  const stap = trapStapVan(c.r, s.id);
  if (!stap || !isTrapBinnen(stap.trap)) return undefined;
  if (stap.soort === "nok") return nokBinnen(c, stap.trap, uit, dicht);
  if (stap.soort === "strips") return stripsBinnen(c, stap.trap, uit, dicht);
  return stap.nr === 1 ? metSteun(trapSamen(c, s, uit, dicht)) : undefined;
}
type Trap = NonNullable<ReturnType<typeof trapStapVan>>["trap"] & { spleet: number };

const binnenKijk = (b: Beeld, naar: 1 | -1): void => { Object.assign(b, { vanBinnen: true, inBak: true }); b.kijkOp = [0, 0, -naar]; };
/** De binnenkant van een wand van de ouder (z). */
const binnenvlak = (wand: readonly Blok3D[], naar: 1 | -1): number => (naar > 0 ? Math.min(...wand.map((b) => b.min[2])) : Math.max(...wand.map((b) => b.max[2])));

/** HB5, AT4, FA25: de stopnokken binnen tegen de achterwand en de voorwand, met een knijper over de rand. */
function nokBinnen(c: ReceptContext, trap: Trap, uit: Beelden, dicht: Blok3D[]): Beeld[] {
  const ids = new Set(trap.nokken.flatMap((x) => x.blokken));
  const rest = dicht.filter((b) => !ids.has(b.id));
  const bak = bakVan(rest, voorVan(c, trap.ouder));
  const hoek = nokVanBinnen(c.r, trap);
  const tot = trap.inOuder[0] - trap.nok.rand - trap.nok.breedte - 2 * zwenkMaten(c.o).p;
  const klaar: Blok3D[] = [];
  for (const [i, naar] of KANTEN.entries()) {
    const nok = dicht.filter((b) => ids.has(b.id) && naarKant(b) === naar);
    const later = dicht.filter((b) => ids.has(b.id) && naarKant(b) !== naar && !klaar.includes(b));
    const n: Vec3 = [0, 0, naar];
    const h = omhulling(nok);
    const midden: Vec3 = [(h.min[0] + h.max[0]) / 2, (h.min[1] + h.max[1]) / 2, naar > 0 ? h.max[2] : h.min[2]];
    const wand = wandBij(bak, naar, [midden]);
    const z = binnenvlak(wand, naar);
    const begin = verplaats(nok, maal(n, -VOOR));
    const doos = omhulling(rest);
    const o = later.length ? omhulling(later) : undefined;
    const naast = o ? verplaats(later, [doos.max[0] + 20 - o.min[0], doos.min[1] - o.min[1], doos.max[2] - 30 - o.min[2]]) : [];
    const b = uit.voeg({
      soort: "plaatsen",
      zin: zin(`beeld.nokBinnen${i > 0 ? "Ander" : hoek < 0.5 ? "" : "Maat"}`, { wand: opsomming(wand.map((w) => naamOpTekening(c.alle, w.id))), code: trap.nokCode, a: g(hoek), gat: g(tot) }),
      noemt: [trap.nokCode],
      delen: [...delenVan([...rest, ...naast, ...klaar], (x) => (wand.includes(x) ? "gastheer" : "rest")), ...delenVan(begin, () => "actie")],
      symbolen: [...(i > 0 ? [{ soort: "halveSlag" as const }] : []), { soort: "lijm" }],
    });
    binnenKijk(b, naar);
    b.doel = doelOp(wand, maal(n, -1));
    b.lijm = b.doel.map((x) => ({ ...x, punten: [[h.min[0], h.min[1], z], [h.max[0], h.min[1], z], [h.max[0], h.max[1], z], [h.min[0], h.max[1], z]] as Vec3[] }));
    b.beweging = { actie: nok.map((x) => x.id), richting: n, afstand: VOOR, begin: middenVan(begin), eind: middenVan(nok) };
    b.pijlen.push({ soort: "recht", van: plus(midden, maal(n, -VOOR)), naar: midden, vast: "eind" });
    b.richtlijnen = richtlijnen(begin, nok, n);
    // (AT4: het eerste gat met de maat vanaf de nok: zo ziet de bouwer welke kant links is)
    const gat = trap.strips.map((x) => x.punten[0]!).filter((q) => (q[2] >= 0 ? 1 : -1) === naar).sort((p, q) => p[0] - q[0])[0];
    if (gat) {
      const q = met(gat, 2, z);
      b.delen.push(...delenVan([schijf("gat.0", q, 2, naar > 0 ? -1 : 1, trap.splitpen.gat)], () => "rest"));
      // (een lage nok: het gat zit onder haar onderkant; een hulplijn brengt haar zijkant naar de maat)
      if (i === 0 && hoek < 0.5 && q[1] < h.min[1]) b.richtlijnen.push({ van: [h.max[0], h.min[1], z], naar: [h.max[0], q[1], z] });
      if (i === 0 && hoek < 0.5) b.maten.push({ van: met(q, 0, q[0] - tot), naar: q, waarde: Math.round(tot * 10) / 10, naam: "gat", toon: true });
    }
    klaar.push(...nok);
  }
  const a = uit.voeg({ soort: "aandrukken", zin: zin("beeld.nokAan", { code: trap.nokCode }), noemt: [trap.nokCode], delen: [...delenVan(rest, () => "rest"), ...delenVan(klaar, () => "actie")], symbolen: [{ soort: "aandrukken" }, ...(c.stap.drogen ? [{ soort: "drogen" as const, tekst: "24 u" }] : [])] });
  a.kijkOp = [0, 0, 1];
  return uit.lijst;
}

/** HB7, AT4, FA25: de strips binnen in de ouder: per wand een ring en een strip tegen de binnenkant, de splitpen van buiten, de benen op de strip. */
function stripsBinnen(c: ReceptContext, trap: Trap, uit: Beelden, dicht: Blok3D[]): Beeld[] {
  const koppen = zichtbareKoppen(c, dicht);
  const er = new Set([...dicht, ...koppen].map((b) => b.id));
  const open = standVan(c.r, zwenkStand(c.r, "open", trap.rompen[0]!), [...c.alle, ...koppen]).filter((b) => er.has(b.id));
  const stripIds = new Set(trap.strips.flatMap((x) => x.blokken));
  const vanHier = open.filter((b) => b.id.endsWith(".splitpen.doos") && trap.strips.some((x) => b.id.startsWith(`${x.scharnier}.splitpen.`)));
  const alVast = open.filter((b) => koppen.some((k) => k.id === b.id) && !vanHier.includes(b));
  const strips = open.filter((b) => stripIds.has(b.id));
  const basis = open.filter((b) => !vanHier.includes(b) && !alVast.includes(b) && !stripIds.has(b.id));
  const bak = bakVan(basis, voorVan(c, trap.ouder));
  const punten = (naar: 1 | -1) => trap.strips.map((x) => x.punten[0]!).filter((q) => (q[2] >= 0 ? 1 : -1) === naar);
  const wanden = (naar: 1 | -1) => wandBij(bak, naar, punten(naar));
  const naam = (w: Blok3D[]) => opsomming(w.map((x) => naamOpTekening(c.alle, x.id)));
  const { p } = zwenkMaten(c.o);
  const d = trap.splitpen.doorsnee;
  /** ZO8: de vulringen: vierkante plaatjes tussen de binnenkant van de wand en de strip, bij elk gat. */
  const ringen = (naar: 1 | -1): Blok3D[] => {
    const z = binnenvlak(wanden(naar), naar);
    const half = trap.strip.breedte / 2;
    return punten(naar).map((q, i) => ({ ...blokTussen(`ring.${naar}.${i}`, "", GROEP_SPLITPEN, [q[0] - half, q[1] - half, naar * (Math.abs(z) - p - trap.spleet)], [q[0] + half, q[1] + half, naar * (Math.abs(z) - p)]), materiaal: "papier" as const }));
  };
  /** BO5: de benen plat op de strip, aan de kant van het midden van de doos. */
  const benen = (naar: 1 | -1): Blok3D[] => {
    const l = beenOpStrip(c.r, trap);
    return punten(naar).map((q, i) => { const z = Math.abs(q[2]) - trap.strip.dikte / 2 - p; return { ...blokTussen(`benen.doos.${naar}.${i}`, SPLITPEN_CODE, GROEP_SPLITPEN, [q[0] - l, q[1] - d / 2, naar * (z - 1)], [q[0] + l, q[1] + d / 2, naar * z]), materiaal: "papier" as const }; });
  };
  const namen = opsomming(([1, -1] as const).flatMap((naar) => wanden(naar).map((w) => naamOpTekening(c.alle, w.id))));
  // (a) BO17, FA25: van buiten naar binnen prikken, door het binnenpapier; bij boren ook elke strip
  const plat = dwarsNaast(dicht.filter((b) => stripIds.has(b.id)), basis);
  const boren = c.r.modulair!.zwenk!.gaten === "boren";
  prikBeelden(c, uit, [...basis, ...alVast], wanden(1), punten(1), namen, { plat, code: trap.stripCode, codes: [trap.stripCode], aantal: trap.strips.length, langs: trap.strips[0]!.punten.map((_, i) => trap.strip.breedte / 2 + i * trap.d) }, true);
  if (!boren) uit.lijst.splice(1);
  const ver = voorPen(bak);
  const klaar: Blok3D[] = [...alVast];
  for (const [i, naar] of KANTEN.entries()) {
    const n: Vec3 = [0, 0, naar];
    const wand = wanden(naar);
    const mijn = (b: Blok3D) => naarKant(b) === naar;
    const [stripHier, pennen, ring, been] = [strips.filter(mijn), vanHier.filter(mijn), ringen(naar), benen(naar)];
    const later = i === 0 ? dwarsNaast(dicht.filter((b) => stripIds.has(b.id) && !mijn(b)), basis) : [];
    const om = i > 0 ? [{ soort: "halveSlag" as const }] : [];
    // (b) de ring en de strip binnen tegen de wand, de strip rechtop
    const nieuw = [...stripHier, ...ring];
    const begin = verplaats(nieuw, maal(n, -VOOR));
    const b = uit.voeg({
      soort: "plaatsen",
      zin: zin(`beeld.stripBinnen${i > 0 ? "Ander" : ""}`, { arm: trap.stripCode, wand: naam(wand) }),
      noemt: [trap.stripCode],
      delen: [...delenVan([...basis, ...later, ...klaar], (x) => (wand.includes(x) ? "gastheer" : "rest")), ...delenVan(begin, () => "actie")],
      symbolen: om,
    });
    binnenKijk(b, naar);
    b.doel = doelOp(wand, maal(n, -1));
    b.namen = [{ blokken: ring.map((x) => x.id), rol: "vulring" }];
    b.loepDelen = ring.map((x) => x.id);
    b.beweging = { actie: nieuw.map((x) => x.id), richting: n, afstand: VOOR, begin: middenVan(begin), eind: middenVan(nieuw) };
    for (const q of ring) { const m = met(middenVan([q]), 2, naar > 0 ? q.max[2] : q.min[2]); b.pijlen.push({ soort: "recht", van: plus(m, maal(n, -VOOR)), naar: m, vast: "eind" }); }
    // (c) ZN3: de splitpen van buiten door de wand, de ring en het onderste gat
    const q = uit.voeg({
      soort: "plaatsen",
      zin: zin("beeld.stripPenBuiten", { wand: naam(wand) }),
      noemt: ["rolkort.splitpen"],
      delen: [...delenVan([...basis, ...later, ...klaar, ...nieuw], (x) => (wand.includes(x) ? "gastheer" : "rest")), ...delenVan(verplaats(pennen, maal(n, ver)), () => "actie")],
      symbolen: i === 0 ? [{ soort: "halveSlag" }] : [],
    });
    q.kijkOp = n;
    q.doel = doelOp(wand, n);
    q.actieNaam = { sleutel: "rolkort.splitpen" };
    q.draaipunten = draaipunten([...alVast, ...pennen], naar);
    const pen1 = [...pennen].sort((x, y) => (middenVan([y])[0] - middenVan([x])[0]) * naar)[0]!;
    q.loepDelen = [pen1.id];
    q.loepPunten = draaipunten([pen1], naar);
    q.beweging = { actie: pennen.map((x) => x.id), richting: maal(n, -1), afstand: ver, begin: middenVan(verplaats(pennen, maal(n, ver))), eind: middenVan(pennen) };
    for (const x of pennen) q.pijlen.push({ soort: "recht", van: plus(middenVan([x]), maal(n, ver)), naar: middenVan([x]), vast: "eind" });
    // (d) BO5: binnen de benen plat op de strip
    const a = uit.voeg({
      soort: "aandrukken",
      zin: i === 0 ? zin("beeld.benenOpStrip", { l: g(beenOpStrip(c.r, trap)) }) : zin("beeld.benenOpStripAnder"),
      noemt: ["rolkort.splitpen"],
      delen: [...delenVan([...basis, ...later, ...klaar, ...nieuw, ...pennen], () => "rest"), ...delenVan(been, () => "actie")],
      symbolen: [{ soort: "halveSlag" }, { soort: "aandrukken" }],
    });
    Object.assign(a, { elkDeelInZicht: true });
    binnenKijk(a, naar);
    a.actieNaam = { sleutel: "rolkort.splitpen" };
    for (const x of been) { const m = met(middenVan([x]), 2, naar > 0 ? x.min[2] : x.max[2]); a.pijlen.push({ soort: "recht", van: plus(m, maal(n, -20)), naar: m, vast: "eind" }); }
    klaar.push(...nieuw, ...pennen, ...been);
  }
  return uit.lijst;
}

/** FA25: het eerste bakje ligt met de trap dicht op twee stroken restkarton, dwars over de rand van de doos, links en rechts naast de strips. */
function metSteun(beelden: Beeld[]): Beeld[] {
  const z = beelden.at(-1);
  if (z?.zin.sleutel !== "beeld.proefBewegingZak") return beelden;
  z.zin = { ...z.zin, sleutel: "beeld.proefBewegingZakSteun" };
  const bakje = new Set(z.delen.filter((x) => x.rol === "actie").map((x) => x.blok.id));
  const karton = z.delen.map((x) => x.blok).filter((b) => b.materiaal === "karton" && b.groep === "bak" && !bakje.has(b.id));
  const doos = omhulling(karton);
  const dik = Math.min(...karton.map((b) => b.max[1] - b.min[1]));
  const y = Math.max(...karton.map((b) => b.max[1])) + 0.4;
  const strook = (i: number, x: number): Blok3D => blokTussen(`steun.${i}`, "", "steunstrook", [x, y, doos.min[2] - 10], [x + STEUN.breed, y + dik, doos.max[2] + 10]);
  const stroken = [strook(0, doos.min[0] + STEUN.rand), strook(1, doos.max[0] - STEUN.rand - STEUN.breed)];
  const op = Math.max(0, y + dik - Math.min(...z.delen.filter((x) => bakje.has(x.blok.id)).map((x) => x.blok.min[1]))) + 0.1;
  z.delen = z.delen.map((x) => (bakje.has(x.blok.id) || (x.blok.groep === GROEP_SPLITPEN && /\.bak1$/.test(x.blok.id)) ? { ...x, blok: verplaats([x.blok], [0, op, 0])[0]! } : x));
  z.delen.push(...delenVan(stroken, () => "rest"));
  z.namen = [...(z.namen ?? []), { blokken: [stroken[1]!.id], rol: "restkarton" }];
  return beelden;
}
