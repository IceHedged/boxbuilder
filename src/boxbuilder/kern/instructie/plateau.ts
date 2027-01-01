// H27.27, BE5 (0.9.4): het recept "lagen lijmen" van een plateau. De lagen liggen op de tafel zoals in de stap. Per laag
// vanaf de tweede: (a) de lijm op de bovenkant van de laag eronder, buiten het gat; (b) de laag erop, de randen en de
// gaten gelijk. Tot slot aandrukken en drogen onder gewicht. En "plateau plaatsen": het beklede plateau recht van boven
// in de cel, op de steunen of de vloer (BE5). Eén handeling per beeld (H25). Geen DOM. Alle maten in mm.
import { context, stapBlokken } from "../handleiding";
import { kantelen } from "../onderdelen";
import { omhulling, type Blok3D, type Vec3 } from "../ruimte";
import { standVan, tafelHoeken } from "../stand";
import type { Beeld } from "./handeling";
import { afstandVan, baanVrij, contactVlakken, middenVan, plus, verplaats, voorPunt } from "./geometrie";
import { Beelden, delenVan, richtlijnen, zin, type ReceptContext } from "./recept";

/** De afstand waarop de volgende laag boven de vorige hangt (zoals de acrylspiegel, SPI2). */
const HOOG = 20;

/** Het nummer van de laag uit het id (`plateau.laag2-v4` → 2). */
// (ZN2, V602, 0.9.6: de drie lagen van een arm: "ZA.voor1.2" → 2)
// (SI2, V607, 0.9.6: de drie lagen van een voetje: "VJ1a" zit tegen de doos; het blokje staat zoals in de doos: c onder)
// (27.35, MO3, 0.9.12: de twee lagen van het handvatschot: "HV1.2-v3" → 2)
const laagVan = (b: Blok3D) => b.groep === "schot" ? Number(/\.(\d+)-v\d+$/.exec(b.id)?.[1] ?? 0) : b.groep === "voetje" ? "cba".indexOf(b.id.at(-1)!) + 1 : Number((b.groep === "arm" ? /\.(\d+)$/ : /\.laag(\d+)/).exec(b.id)?.[1] ?? 0);

export function plateauLagen(c: ReceptContext): Beeld[] {
  const uit = new Beelden(c, c.stap.onderdeel ?? c.stap.id);
  const ctx = { ...context(c.r), onderdelen: c.onderdelen, samenvoegingen: c.samenvoegingen, blokken: c.alle };
  const staand = stapBlokken(c.r, c.stap, ctx);
  // 27.35, MO3 (0.9.12): het handvatschot staat in de bak rechtop; op de tafel liggen zijn lagen plat op elkaar
  const schot = staand[0]?.groep === "schot";
  const h = omhulling(staand);
  const blokken = schot ? kantelen(staand, h.max[0] - h.min[0] < h.max[2] - h.min[2] ? [1, 0, 0] : [0, 0, 1]) : staand;
  const lagen = new Map<number, Blok3D[]>();
  for (const b of blokken) if (laagVan(b) > 0) lagen.set(laagVan(b), [...(lagen.get(laagVan(b)) ?? []), b]);
  const nrs = [...lagen.keys()].sort((a, b) => a - b);
  // 27.35, FA25 (0.9.12): ligt laag 1 in dit deel boven (een blokje dat van binnen tegen een wand komt), dan telt de bouwer van onder af
  const hoogte = (n: number) => middenVan(lagen.get(n)!)[1];
  if (nrs.length > 1 && hoogte(nrs[0]!) > hoogte(nrs.at(-1)!) + 1e-6) nrs.reverse();
  if (nrs.length < 2) throw new Error(`BE5: de stap ${c.stap.id} heeft geen lagen om te lijmen`);
  // ZN2, V602 (0.9.6): een arm heeft geen gat als de lagen gelijmd worden: eigen zinnen; hij ligt gekanteld (`vorm`)
  const arm = blokken[0]?.groep === "arm";
  const zinnen = arm || blokken[0]?.groep === "voetje" ? { lijm: "beeld.armLaagLijm", leggen: "beeld.armLaagLeggen" } : { lijm: "beeld.plateauLaagLijm", leggen: "beeld.plateauLaagLeggen" };
  const op = (b: Blok3D, d: number): Blok3D => arm || schot ? verplaats([b], [0, d, 0])[0]! : ({ ...b, min: [b.min[0], b.min[1] + d, b.min[2]] as Vec3, max: [b.max[0], b.max[1] + d, b.max[2]] as Vec3 });
  for (let i = 1; i < nrs.length; i++) {
    const onder = nrs.slice(0, i).flatMap((n) => lagen.get(n)!);
    const vorige = lagen.get(nrs[i - 1]!)!;
    const nieuw = lagen.get(nrs[i]!)!;
    const codeOnder = vorige[0]!.code;
    const code = nieuw[0]!.code;
    // a. de lijm op de bovenkant van de laag eronder, waar de nieuwe laag komt (buiten het gat)
    const contact = contactVlakken(nieuw, vorige, "alle", 0.5);
    const a = uit.voeg({
      soort: "lijmen",
      zin: zin(zinnen.lijm, { code: codeOnder, n: String(i) }),
      noemt: [codeOnder],
      delen: delenVan(onder, (z) => (vorige.includes(z) ? "actie" : "rest")),
      symbolen: [{ soort: "lijm" }],
    });
    a.lijm = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
    a.doel = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
    // b. de laag erop: recht omlaag, de randen en de gaten gelijk
    const b = uit.voeg({
      soort: "plaatsen",
      zin: zin(zinnen.leggen, { code, n: String(i + 1) }),
      noemt: [code],
      delen: [...delenVan(onder, (z) => (vorige.includes(z) ? "gastheer" : "rest")), ...delenVan(nieuw.map((z) => op(z, HOOG)), () => "actie")],
      symbolen: [{ soort: "aandrukken" }],
    });
    const m = middenVan(nieuw);
    b.pijlen.push({ soort: "recht", van: [m[0], m[1] + HOOG, m[2]], naar: m, vast: "eind" });
  }
  // c. aandrukken en drogen onder gewicht (BE5)
  // V636 (5) (0.9.6, stap G, blinde lezer G-5): bij de arm en het voetje (nieuw in 0.9.6) staat het teken "drogen onder gewicht"
  // met de tijd in het beeld; de lezer las alleen "aandrukken". De lagen van een plateau: zoals het was (G22)
  const droog = (arm || schot || blokken[0]?.groep === "voetje") && c.stap.drogen ? [{ soort: "drogen" as const, tekst: c.stap.drogen.sleutel.startsWith("drogen.kort") ? "10 min" : "24 u" }] : [];
  uit.voeg({ soort: "controleren", zin: zin("beeld.plateauDrogen", {}), noemt: [], delen: delenVan(nrs.flatMap((n) => lagen.get(n)!), () => "rest"), symbolen: [{ soort: "aandrukken" }, ...droog] });
  return uit.lijst;
}

const OMHOOG: Vec3 = [0, 1, 0];
const OMLAAG: Vec3 = [0, -1, 0];

/**
 * H27.27, BE5 (0.9.4): het plateau op de steunen (of de vloer): recht van boven in de cel, zonder lijm (zoals de inzet,
 * IZ10 f). Het doel: de bovenkant van de steunen of de vloer onder het plateau.
 */
export function plateauPlaatsen(c: ReceptContext): Beeld[] {
  const id = c.samenvoegingen.find((x) => x.id === c.stap.samenvoeging)?.delen.at(-1);
  const z = c.r.modulair?.plateaus?.find((x) => x.id === id);
  if (!z) throw new Error(`BE5: geen plateau bij de stap ${c.stap.id}`);
  const uit = new Beelden(c, `samen.plateauPlaatsen.${z.id}`);
  const zicht = new Set(c.stap.zichtbaar);
  // een scharnierdoos ligt open op de tafel (zoals "inzet plaatsen")
  const hangt = (c.r.scharnieren ?? []).some((x) => !x.module);
  const stand = standVan(c.r, hangt ? { open: 1, lades: {}, deksel: 0, scharnieren: tafelHoeken(c.r, c.alle) } : { open: 0, lades: {}, deksel: 0 }, c.alle).filter((b) => zicht.has(b.id));
  const ids = new Set(z.exemplaren.flatMap((e) => e.blokken));
  const actie = stand.filter((b) => ids.has(b.id));
  const rest = stand.filter((b) => !ids.has(b.id));
  if (actie.length === 0) return [];
  const d = afstandVan(actie, rest, OMHOOG);
  const botst = baanVrij(actie, rest, OMHOOG, d);
  if (botst) throw new Error(`HM2: geen vrije baan (${botst}) voor plateau plaatsen ${z.id}`);
  const begin = actie.map((b) => ({ ...b, min: plus(b.min, [0, d, 0]), max: plus(b.max, [0, d, 0]) }));
  const vak = [...new Set(z.exemplaren.map((e) => e.vak))].join(", ");
  const f = uit.voeg({
    soort: "plaatsen",
    // (HS20: de zin noemt de codes van de lagen)
    zin: zin(z.exemplaren.length > 1 ? "beeld.plateauInVakken" : "beeld.plateauInVak", { vak, codes: [z.codes.vol, z.codes.gat].filter((x): x is string => !!x).join(" + ") }, { actie: "lid.plateau" }),
    noemt: [],
    delen: [...delenVan(rest, () => "rest"), ...delenVan(begin, () => "actie")],
  });
  f.beweging = { actie: actie.map((b) => b.id), richting: OMLAAG, afstand: d, begin: middenVan(begin), eind: middenVan(actie) };
  // het doel: de steunen (of de vloer) onder het plateau
  const rust = contactVlakken(actie, rest, false, 1).filter((k) => k.normaal[1] > 0.5);
  f.doel = rust.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
  f.inBak = true;
  for (const e of z.exemplaren) {
    const boven = begin.filter((b) => e.blokken.includes(b.id));
    const op = actie.filter((b) => e.blokken.includes(b.id));
    const vp = voorPunt(boven, OMLAAG);
    f.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, OMLAAG), vast: "begin" });
    f.richtlijnen.push(...richtlijnen(boven, op, OMLAAG));
  }
  f.actieNaam = { sleutel: "lid.plateau" };
  return uit.lijst;
}
