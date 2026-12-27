// H27.11 (MR20, MR23–MR25), bouwplan 0.8.5 MH2: de eigen beelden van de modulaire doos: "steun tegen de wand" (lijmvlak,
// richtlijnen, de maat van de hoogte), "bak op de steunen" (richtlijnen, de speling) en de lussen van een losse bak.
// Geen reservebeeld (BC14) en geen tweede weg naar een tekening (G6): de recepten leveren beelden als elk ander recept.
// Geen DOM.
import { GROEP_STEUN, LUS, type BakPlaats, type SteunPlaats } from "../modulair/modules";
import type { Samenvoeging } from "../onderdelen";
import { omhulling, type Blok3D, type Vec3 } from "../ruimte";
import { standVan, tafelHoeken } from "../stand";
import { dikten } from "../templates/gemeen";
import type { Beeld, BeeldPapier, BeeldSymbool, Richtlijn } from "./handeling";
import { CAMERAS, zichtNaSnijden } from "./camera";
import { vlakkenVan } from "../zicht";
import { afstandVan, baanVrij, contactVlakken, dot, maal, middenVan, plus, verplaats, voorPunt } from "./geometrie";
import { delenVan, g, herzien, richtlijnen, zin, type Beelden, type ReceptContext } from "./recept";
import { schotFlappen } from "./samenvoegen";

const OMLAAG: Vec3 = [0, -1, 0];
const OMHOOG: Vec3 = [0, 1, 0];

/** HM7 a: delen die wachten, liggen rechts naast het werkstuk (20 mm vrij), op de tafel. */
function naast(delen: Blok3D[], werkstuk: Blok3D[]): Blok3D[] {
  if (delen.length === 0) return [];
  const hd = omhulling(delen);
  const hw = omhulling(werkstuk.length ? werkstuk : delen);
  return verplaats(delen, [hw.max[0] + 20 - hd.min[0], hw.min[1] - hd.min[1], 0]);
}

/** HM7 c: het symbool drogen van de stap. */
const drogen = (c: ReceptContext): BeeldSymbool[] => (c.stap.drogen ? [{ soort: "drogen", tekst: c.stap.drogen.sleutel.startsWith("drogen.kort") ? "10 min" : "24 u" }] : []);

/** De as waarlangs een steun ligt: langs de achter- en voorwand (x) of langs de zijwanden (z). */
const langsX = (x: SteunPlaats) => x.zijde === "achter" || x.zijde === "voor";

/**
 * H27, MR23, MR25 (MR12): steunen plaatsen. Per ronde de steunen van één hoogte tegen één paar wanden, de hoge eerst:
 * a. lijm op de wand (of op de hogere steun), op de plaats van de steun; b. de steun recht van boven op de beklede
 * bodem, tegen de wand, met richtlijnen. Tot slot: aandrukken, met de maat van de hoogte.
 */
export function steunenPlaatsen(c: ReceptContext, s: Samenvoeging, uit: Beelden, dicht: Blok3D[]): Beeld[] {
  const perId = new Map(dicht.map((b) => [b.id, b]));
  const soort = c.r.modulair?.steunen.find((x) => x.id === s.delen.at(-1));
  const alle = (soort ? soort.exemplaren.flat() : (s.steunen ?? [])).filter((x) => perId.has(x.blok));
  if (alle.length === 0) return [];
  const eigen = new Set(alle.map((x) => x.blok));
  const rest = dicht.filter((b) => !eigen.has(b.id));
  // DK4, K5 (stap L, eigen controle): steunen op een tussenbodem (ook onder de vloer van een eigen ruimte): de zin noemt
  // de tussenbodem, niet de bodem; de hoogte is de bovenkant boven die tussenbodem
  const tb = soort?.op || soort?.opDek ? "Tb" : "";
  const rondes: SteunPlaats[][] = [];
  for (const x of alle) {
    const r = rondes.find((q) => q[0]!.hoogte === x.hoogte && langsX(q[0]!) === langsX(x));
    if (r) r.push(x);
    else rondes.push([x]);
  }
  // MR12: de hoge steunen eerst: zij staan tegen de wand, de lagere daarbinnen
  rondes.sort((a, b) => b[0]!.hoogte - a[0]!.hoogte);
  const geplaatst: Blok3D[] = [];
  const alleFlappen: BeeldPapier[] = [];
  rondes.forEach((ronde, ri) => {
    const blokken = ronde.map((x) => perId.get(x.blok)!);
    const wachtend = rondes.slice(ri + 1).flat().map((x) => perId.get(x.blok)!);
    const vast = [...rest, ...geplaatst];
    // HM1, N40: het lijmvlak: het zijvlak van de wand (of van de hogere steun) waar de steun tegenaan komt
    const contact = ronde.flatMap((x) => contactVlakken([perId.get(x.blok)!], vast, false, 1).filter((k) => dot(k.normaal, x.richting) < -0.999));
    const doelIds = new Set(contact.map((k) => k.gastheer.blok));
    const opSteun = doelIds.size > 0 && [...doelIds].every((id) => eigen.has(id));
    const zijden = [...new Set(ronde.map((x) => x.zijde))];
    const wand = opSteun ? "wand.steunen" : `wand.${zijden.length === 1 ? zijden[0] : langsX(ronde[0]!) ? "achterVoor" : "linksRechts"}`;
    const code = [...new Set(blokken.map((b) => b.code))].join(", ");
    const meer = blokken.length > 1 ? "steunen" : "steun";
    const lijm = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
    const doel = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
    // MR2, H11.2 (SC6 c): de flappen van 8 mm aan de uiteinden komen op de wand of het schot ernaast, aan de vrije
    // zijde van de steun (aan de zijde van de wand is geen ruimte)
    const flappen = ronde.flatMap((x) => {
      const vrij = (langsX(x) ? x.richting[2] : x.richting[0]) > 0 ? "min" : "max";
      // MR12: een lagere steun komt met zijn kopse kant over de flap van de hoge steun. De flap ligt op het papier van
      // de wand, 0,1 mm buiten het eind van de steun (het recept van het schot tekent hem 0,3 mm erbinnen; daar staat
      // hier de lagere steun)
      const as = langsX(x) ? 0 : 2;
      return schotFlappen(c, [perId.get(x.blok)!])
        .filter((f) => f.id.endsWith(`:${vrij}`))
        .map((f) => ({ ...f, punten: f.punten.map((q): Vec3 => q.map((w, i) => (i === as ? w + (f.id.includes(":min:") ? -0.4 : 0.4) : w)) as Vec3) }));
    });
    alleFlappen.push(...flappen);
    const metFlap = flappen.length > 0 && herzien(c.r);
    // a. lijm op de wand; de steunen liggen ernaast
    const opzij = naast([...blokken, ...wachtend], vast);
    const a = uit.voeg({
      soort: "lijmen",
      // SC6 c, H11.2 (V782; PH-095-16): ook de flappen krijgen lijm; ze komen op de wanden ernaast
      zin: zin(`beeld.${meer}Lijm${metFlap ? "Flappen" : ""}`, { code }, { wand }),
      noemt: [wand, code],
      delen: [...delenVan(vast, (b) => (doelIds.has(b.id) ? "actie" : "rest")), ...delenVan(opzij, () => "rest")],
      symbolen: [{ soort: "lijm" }],
    });
    a.lijm = lijm;
    a.doel = doel;
    a.inBak = true;
    if (herzien(c.r)) {
      // N39 (V781; O-094-14): de contour om de plek van de lijm, niet om de hele wand (die las als lijm op de buitenkant)
      a.omtrekLijm = true;
      const schuif = opzij[0]!.min.map((w, i) => w - blokken[0]!.min[i]!) as Vec3;
      // (V428: wordt een steun laag afgesneden om de lijm te tonen, dan gaan haar flappen mee: zij horen bij die steun)
      const steunVan = (q: Vec3[]) => blokken.find((z) => q.some((v) => [0, 1, 2].every((i) => v[i]! >= z.min[i]! - 1 && v[i]! <= z.max[i]! + 1)))?.id;
      if (metFlap) a.papier = flappen.map((f) => ({ ...f, ...(steunVan(f.punten) ? { vastOp: `${steunVan(f.punten)}#0` } : {}), actie: false, lijm: true, punten: f.punten.map((q) => plus(q, schuif)) }));
    }
    // b. de steun recht van boven, tot op de beklede bodem (HM2: de baan is vrij)
    const d = afstandVan(blokken, vast, OMHOOG);
    const botst = baanVrij(blokken, vast, OMHOOG, d);
    if (botst) throw new Error(`HM2: geen vrije baan (${botst}) voor ${s.id}`);
    const begin = verplaats(blokken, maal(OMHOOG, d));
    const b = uit.voeg({
      soort: "plaatsen",
      zin: zin(`beeld.${meer}Plaats${tb}`, { code }, { wand }),
      noemt: [wand, code],
      delen: [...delenVan(vast, (z) => (doelIds.has(z.id) ? "gastheer" : "rest")), ...delenVan(naast(wachtend, vast), () => "rest"), ...delenVan(begin, () => "actie")],
    });
    b.beweging = { actie: blokken.map((z) => z.id), richting: OMLAAG, afstand: d, begin: middenVan(begin), eind: middenVan(blokken) };
    blokken.forEach((z, i) => {
      const vp = voorPunt([begin[i]!], OMLAAG);
      b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, OMLAAG), vast: "begin" });
      b.richtlijnen.push(...richtlijnen([begin[i]!], [z], OMLAAG));
    });
    b.lijm = lijm;
    b.doel = doel;
    b.inBak = true;
    // O5-1 (ronde 0.9.3, versie 0.9.4; O-093-12): haalt de steun in de camera van de groep geen 60 % als de geest afdekt
    // (BC2b), dan kiest dit beeld de camera op die meting, zoals V274 en V312 (alleen herzien, G22)
    if (herzien(c.r)) b.kiesZicht = true;
    // V428 (stap G, O-094-10): een lage steun (een door-plateau) tegen twee wanden: de schotten in een smal vak bedekken
    // elk minder dan 15 % van de achterwand, samen meer dan 40 %. Dan worden zij laag afgesneden tot het beeld 60 % haalt.
    if (herzien(c.r)) b.snijTotZicht = true;
    if (flappen.length) b.papier = flappen.map((f) => ({ ...f, ...(metFlap ? { lijm: true } : {}), punten: f.punten.map((q) => plus(q, maal(OMHOOG, d))) }));
    geplaatst.push(...blokken);
  });
  // c. aandrukken; MR25: de maat van de hoogte (de bovenkant van de steun boven de beklede bodem), per hoogte één maat
  const hoogten = [...new Set(alle.map((x) => x.hoogte))].sort((p, q) => q - p);
  const e = uit.voeg({
    soort: "aandrukken",
    zin: zin(`${hoogten.length > 1 ? "beeld.steunAanMeer" : "beeld.steunAan"}${tb}`, { h: hoogten.map(g).join(" / ") }),
    noemt: ["lid.steun"],
    delen: [...delenVan(rest, () => "rest"), ...delenVan(geplaatst, () => "actie")],
    symbolen: [{ soort: "aandrukken" }, ...drogen(c)],
  });
  hoogten.forEach((h, i) => {
    // (de steun tegen de achter- of de linkerwand: zijn binnenkant ligt naar de kijker)
    const x = alle.find((q) => q.hoogte === h && (q.zijde === "achter" || q.zijde === "links")) ?? alle.find((q) => q.hoogte === h)!;
    const z = perId.get(x.blok)!;
    // MH5 (blinde lezer): aan het eind van de steun dat de lezer ziet: links (steun achter of voor) of achter (steun
    // links of rechts); het andere eind staat achter een wand die naar de kijker toe staat
    const langs = (as: 0 | 2): number => (x.richting[as] === 0 ? z.min[as] : x.richting[as] > 0 ? z.min[as] : z.max[as]);
    const hoek: Vec3 = [langs(0), z.min[1], langs(2)];
    // (staan een hoge en een lage steun tegen elkaar, dan lagen beide maten op dezelfde lijn: de lagere schuift 20 langs de steun op en haar
    // maatlijn komt aan de andere kant, BC39)
    const opzij: Vec3 = [0, 0, 0];
    if (i > 0 && herzien(c.r)) {
      const as = z.max[0] - z.min[0] >= z.max[2] - z.min[2] ? 0 : 2;
      opzij[as] = hoek[as] === z.min[as] ? 1 : -1;
      hoek[as] += opzij[as] * Math.min(20 * i, 0.4 * (z.max[as] - z.min[as]));
    }
    e.maten.push({ van: hoek, naar: [hoek[0], z.max[1], hoek[2]], waarde: h, naam: "h", ...(i === 0 ? { hoofd: true } : opzij[0] || opzij[2] ? { opzij } : {}) });
  });
  e.inBak = true;
  if (alleFlappen.length) e.papier = alleFlappen;
  // G-14 (V781): de wrijfpijl ligt op elke steun, langs haar lengte (hij lag midden tussen de steunen, op de bodem)
  // (steunen in twee richtingen: midden op één steun per richting; vier pijlen duwden de codes tot 30 mm weg, HT3)
  const langsBreed = (y: Blok3D) => y.max[0] - y.min[0] >= y.max[2] - y.min[2];
  const tweeKanten = geplaatst.some(langsBreed) && geplaatst.some((y) => !langsBreed(y));
  const deel = tweeKanten ? 0 : 0.25;
  // (staat een lage steun tegen een hoge, dan drukt één pijl op de lage steun beide aan: met vier pijlen lag een maat op een pijl, BC39)
  const drukt = (z: Blok3D) => !geplaatst.some((q) => q.max[1] < z.max[1] - 1 && langsBreed(q) === langsBreed(z) && [0, 2].every((i) => q.min[i]! < z.max[i]! + 1.5 && q.max[i]! > z.min[i]! - 1.5));
  const pijlOp = geplaatst.filter(drukt).filter((z, i, l) => !tweeKanten || !l.slice(i + 1).some((y) => langsBreed(y) === langsBreed(z)));
  for (const z of herzien(c.r) ? pijlOp : []) {
    const m = middenVan([z]);
    const as = z.max[0] - z.min[0] >= z.max[2] - z.min[2] ? 0 : 2;
    const half = Math.min(15, (z.max[as]! - z.min[as]!) * 0.2);
    const plek = deel * (z.max[as]! - z.min[as]!);
    const op = (d: number): Vec3 => [m[0] + (as === 0 ? plek + d : 0), z.max[1] + 3, m[2] + (as === 2 ? plek + d : 0)];
    e.pijlen.push({ soort: "zigzag", van: op(-half), naar: op(half) });
  }
  if (!e.pijlen.length) {
    const top = omhulling(geplaatst);
    const m = middenVan(geplaatst);
    const bx = (top.max[0] - top.min[0]) * 0.2;
    e.pijlen.push({ soort: "zigzag", van: [m[0] - bx, top.max[1] + 6, m[2]], naar: [m[0] + bx, top.max[1] + 6, m[2]] });
  }
  return uit.lijst;
}

/**
 * H27, DK10 (bouwplan 0.8.6, hoofdstuk 7): "plaat op de steunen", zoals "bak op de steunen". a. lijm op de bovenkant van
 * de drager (steunen, richels of dragende schotten); het beklede dek ligt ernaast. b. het dek recht van boven op de
 * drager, met richtlijnen. c. aandrukken.
 */
/** DK10, V42 (bouwplan 0.8.6): de lijmzin van "plaat op de steunen" naar de soort drager. */
function dragerZin(c: ReceptContext, dragers: string[]): { zin: string; lid: string } {
  const soorten = new Set(dragers.map((id) => {
    const b = c.r.blokken.find((x) => x.id === id);
    return b?.groep === "schot" ? "schotten" : (c.r.modulair?.steunen.find((x) => x.exemplaren.flat().some((e) => e.blok === id))?.richel ? "richels" : "steunen");
  }));
  const [soort] = [...soorten];
  if (soorten.size !== 1 || soort === "steunen") return { zin: "beeld.dekLijm", lid: "lid.steun" };
  // HS7, V865 (0.9.7, stap E): één dragend schot (zijn stukken tellen als één): "de bovenkant van het schot"
  if (soort === "schotten" && new Set(dragers.map((id) => c.r.blokken.find((x) => x.id === id)?.stuk ?? id.replace(/-g\d+$/, ""))).size === 1) return { zin: "beeld.dekLijmSchot", lid: "lid.schot" };
  return soort === "richels" ? { zin: "beeld.dekLijmRichels", lid: "lid.richels" } : { zin: "beeld.dekLijmSchotten", lid: "lid.schotten" };
}

export function dekPlaatsen(c: ReceptContext, s: Samenvoeging, uit: Beelden, gesloten: Blok3D[], openStand?: () => Blok3D[]): Beeld[] {
  const d = s.dek!;
  // VN6, OP7 (bouwplan 0.8.7): een dek met een venster is stukken (en de folie): samen het dek
  const eigen = new Set(d.blokken ?? [d.blok]);
  const isDek = (b: Blok3D) => eigen.has(b.id);
  // N49: is de baan in de gesloten stand niet vrij (een klep of deksel dicht boven het vak), dan staat die open
  const vrijIn = (model: Blok3D[]) => {
    const p = model.filter(isDek);
    const r = model.filter((b) => !isDek(b));
    return p.length > 0 && !baanVrij(p, r, OMHOOG, afstandVan(p, r, OMHOOG));
  };
  const dicht = !vrijIn(gesloten) && openStand && vrijIn(openStand()) ? openStand() : gesloten;
  const dek = dicht.filter(isDek);
  if (dek.length === 0) return [];
  const rest = dicht.filter((b) => !isDek(b));
  // het lijmvlak: de bovenkant van de drager onder het dek
  const contact = contactVlakken(dek, rest, false, 1).filter((k) => k.normaal[1] > 0.999 && d.dragers.includes(k.gastheer.blok));
  // HM1: het lijmvlak is de bovenkant van elke drager, binnen de omtrek van het dek (niet de hele onderkant van het dek)
  const perId = new Map(rest.map((b) => [b.id, b]));
  const h = omhulling(dek);
  const lijm = contact.map((k) => {
    const z = perId.get(k.gastheer.blok)!;
    const y = k.actie.punten[0]![1];
    const [x0, x1, z0, z1] = [Math.max(z.min[0], h.min[0]), Math.min(z.max[0], h.max[0]), Math.max(z.min[2], h.min[2]), Math.min(z.max[2], h.max[2])];
    const punten: Vec3[] = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
    return { blok: k.gastheer.blok, index: k.gastheer.index, punten };
  });
  const doel = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
  const draagIds = new Set(d.dragers);
  const naam = d.tussen ? "lid.tussenbodem" : "lid.dek";
  // a. lijm op de bovenkant van de drager; het dek ligt rechts naast de doos
  const soortZin = dragerZin(c, d.dragers);
  const a = uit.voeg({
    soort: "lijmen",
    // DK10, V42: de zin noemt de soort drager (steunen, richels of dragende schotten)
    zin: zin(soortZin.zin, {}, { actie: naam }),
    noemt: [soortZin.lid],
    delen: [...delenVan(rest, (b) => (draagIds.has(b.id) ? "actie" : "rest")), ...delenVan(naast(dek, rest), () => "rest")],
    symbolen: [{ soort: "lijm" }],
  });
  a.lijm = lijm;
  a.doel = doel;
  a.inBak = true;
  // H27.23 (V312): de lijm op de drager: zoals V274 de camera waarin de drager 60 % te zien is als de geest afdekt
  if (herzien(c.r)) a.kiesZicht = true;
  // D-5 (V781; N39, N40, HS27c): de bovenkant van een steun of richel is zo smal als haar dikte: de contour om de lijm zelf, en
  // een loep op een stuk van de eerste strook, waar de arcering te zien is, met "× n"
  if (herzien(c.r) && lijm.length) {
    a.omtrekLijm = true;
    a.loepPunten = stukVanStrook(lijm[0]!.punten, 10);
    a.loepAantal = lijm.length;
  }
  // HS1 (bouwplan 0.8.7, V122): dekt een module in de cel de drager af (in een camera minder dan 60 % te zien, ook na
  // het afsnijden van de wanden, MR20; de camera van de groep ligt nog niet vast), dan ligt de lijm op de onderkant van
  // het dek, langs de rand: het dek ligt omgedraaid naast de doos. Alleen op steunen (HS1); richels en schotten houden hun
  // zin (DK10, V42)
  if (lijm.length && soortZin.zin === "beeld.dekLijm" && CAMERAS.some((k) => zichtNaSnijden(a, k) < 0.6)) {
    const omgedraaid = naast(dek, rest);
    const plaat = omgedraaid.find(isDek)!;
    const boven = vlakkenVan(plaat).find((f) => f.normaal[1] > 0.999)!;
    const dx = plaat.min[0] - h.min[0];
    // omdraaien om de lengteas: voor en achter wisselen
    const spiegel = (z: number) => h.min[2] + h.max[2] - z;
    delete a.omtrekLijm;
    a.zin = zin("beeld.dekLijmOnder", {}, { actie: naam });
    a.noemt = [naam];
    a.delen = [...delenVan(rest, () => "rest"), ...delenVan(omgedraaid, () => "actie")];
    a.symbolen = [{ soort: "omdraaien" }, { soort: "lijm" }];
    a.lijm = lijm.map((l) => ({ blok: plaat.id, index: boven.index, punten: l.punten.map((q): Vec3 => [q[0] + dx, plaat.max[1], spiegel(q[2])]) }));
    a.doel = [{ blok: plaat.id, index: boven.index }];
    a.inBak = false;
    // HS27c (bouwplan 0.8.8, blinde lezer B-6; V231): de lijm langs de randen is smal (de dikte van een
    // steun) en valt weg onder de rand van het dek. Een loep op een stuk van de eerste strook toont de arcering, zoals op
    // een vel, met "× n" (K-1, bouwplan 0.8.7: de loep op een stuk van een smalle lijmstrook)
    const eerste = a.lijm[0]?.punten;
    if (eerste && eerste.length === 4) {
      a.loepPunten = stukVanStrook(eerste, 10);
      a.loepAantal = a.lijm.length;
    }
  }
  // b. het dek recht van boven op de drager (HM2: de baan is vrij)
  const afstand = afstandVan(dek, rest, OMHOOG);
  const botst = baanVrij(dek, rest, OMHOOG, afstand);
  if (botst) throw new Error(`HM2: geen vrije baan (${botst}) voor ${s.id}`);
  const begin = verplaats(dek, maal(OMHOOG, afstand));
  const b = uit.voeg({
    soort: "plaatsen",
    zin: zin("beeld.plaatOpSteunen", { code: d.code }, { actie: naam }),
    noemt: [naam, d.code],
    delen: [...delenVan(rest, (z) => (draagIds.has(z.id) ? "gastheer" : "rest")), ...delenVan(begin, () => "actie")],
  });
  b.beweging = { actie: [...eigen], richting: OMLAAG, afstand, begin: middenVan(begin), eind: middenVan(dek) };
  const vp = voorPunt(begin, OMLAAG);
  b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, OMLAAG), vast: "begin" });
  b.richtlijnen.push(...richtlijnen(begin, dek, OMLAAG));
  b.lijm = lijm;
  b.doel = doel;
  b.inBak = true;
  // c. aandrukken
  const e = uit.voeg({
    soort: "aandrukken",
    zin: zin("beeld.plaatAan", {}, { actie: naam }),
    noemt: [naam],
    delen: [...delenVan(rest, () => "rest"), ...delenVan(dek, () => "actie")],
    symbolen: [{ soort: "aandrukken" }, ...drogen(c)],
  });
  e.inBak = true;
  const top = omhulling(dek);
  const m = middenVan(dek);
  const bx = (top.max[0] - top.min[0]) * 0.2;
  e.pijlen.push({ soort: "zigzag", van: [m[0] - bx, top.max[1] + 6, m[2]], naar: [m[0] + bx, top.max[1] + 6, m[2]] });
  return uit.lijst;
}

/**
 * H27, DR5 (bouwplan 0.8.6, DR2, DR4): richels plaatsen, per wand (de wand die de samenvoeging noemt, niet uit het
 * contact geraden): a. de mal op de vloer tegen de wand, met de maat van de mal; b. lijm op de wand en de richel van
 * boven op de mal, tegen de wand (lijmvlak, richtlijnen, de maat van de mal); c. de mal weg, van de wand af, als de
 * lijm pakt (HM9). De mal is een hulpmiddel (DR4): hij staat alleen in deze beelden, niet in het model.
 */
export function richelsPlaatsen(c: ReceptContext, s: Samenvoeging, uit: Beelden, dicht: Blok3D[]): Beeld[] {
  const perId = new Map(dicht.map((b) => [b.id, b]));
  const soort = c.r.modulair?.steunen.find((x) => x.id === s.delen.at(-1));
  const alle = (soort ? soort.exemplaren.flat() : (s.richels ?? [])).filter((x) => perId.has(x.blok));
  if (alle.length === 0) return [];
  const eigen = new Set(alle.map((x) => x.blok));
  const rest = dicht.filter((b) => !eigen.has(b.id));
  // DR5: één ronde per wand (en per hoogte van de mal), in de volgorde van de samenvoeging (eerst de korte zijden)
  const rondes: SteunPlaats[][] = [];
  for (const x of alle) {
    const r = rondes.find((q) => q[0]!.zijde === x.zijde && q[0]!.mal === x.mal);
    if (r) r.push(x);
    else rondes.push([x]);
  }
  const geplaatst: Blok3D[] = [];
  rondes.forEach((ronde, ri) => {
    const blokken = ronde.map((x) => perId.get(x.blok)!);
    const wachtend = rondes.slice(ri + 1).flat().map((x) => perId.get(x.blok)!);
    const vast = [...rest, ...geplaatst];
    const x0 = ronde[0]!;
    const mal = x0.mal!;
    const wand = `wand.${x0.zijde}`;
    const code = [...new Set(blokken.map((b) => b.code))].join(", ");
    // DR4: de mal staat onder elke richel van deze ronde, op de vloerplaat, tegen de wand: zo lang als de richel en t dik
    const mallen: Blok3D[] = blokken.map((b) => ({ id: `mal.${b.id}`, code: "", groep: "mal", materiaal: "karton", min: [b.min[0], b.min[1] - mal, b.min[2]], max: [b.max[0], b.min[1], b.max[2]] }));
    const naarWand = x0.richting;
    // V43, D-3 (blinde lezer D, stap M2): de lezer kijkt tegen de binnenkant van de wand (bij de voorwand van achter)
    const kijkOp = naarWand.map((v) => -v + 0) as Vec3;
    // a. de mal op de vloer, tegen de wand (van boven); de richels liggen ernaast
    const da = afstandVan(mallen, vast, OMHOOG);
    const botstA = baanVrij(mallen, vast, OMHOOG, da);
    if (botstA) throw new Error(`HM2: geen vrije baan (${botstA}) voor de mal van ${s.id}`);
    const beginA = verplaats(mallen, maal(OMHOOG, da));
    const a = uit.voeg({
      soort: "plaatsen",
      zin: zin("beeld.malPlaats", { m: g(mal) }, { wand }),
      noemt: [wand, "rolkort.mal"],
      delen: [...delenVan(vast, () => "rest"), ...delenVan(naast([...blokken, ...wachtend], vast), () => "rest"), ...delenVan(beginA, () => "actie")],
    });
    a.actieNaam = { sleutel: "rolkort.mal" };
    a.beweging = { actie: mallen.map((z) => z.id), richting: OMLAAG, afstand: da, begin: middenVan(beginA), eind: middenVan(mallen) };
    mallen.forEach((z, i) => {
      const vp = voorPunt([beginA[i]!], OMLAAG);
      a.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, OMLAAG), vast: "begin" });
      a.richtlijnen.push(...richtlijnen([beginA[i]!], [z], OMLAAG));
    });
    a.inBak = true;
    a.kijkOp = kijkOp;
    a.maten.push(malMaat(x0, mallen[0]!, mal));
    // b. lijm op de wand, waar de richel komt; de richel van boven op de mal, tegen de wand (HM1, N40: het lijmvlak)
    const metMal = [...vast, ...mallen];
    const contact = ronde.flatMap((x) => contactVlakken([perId.get(x.blok)!], vast, false, 1).filter((k) => dot(k.normaal, x.richting) < -0.999));
    const lijm = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
    const db = afstandVan(blokken, metMal, OMHOOG);
    const botstB = baanVrij(blokken, metMal, OMHOOG, db);
    if (botstB) throw new Error(`HM2: geen vrije baan (${botstB}) voor ${s.id}`);
    const beginB = verplaats(blokken, maal(OMHOOG, db));
    const doelIds = new Set(contact.map((k) => k.gastheer.blok));
    const b = uit.voeg({
      soort: "plaatsen",
      zin: zin(blokken.length > 1 ? "beeld.richelsOpMal" : "beeld.richelOpMal", { code }, { wand }),
      noemt: [wand, code],
      delen: [...delenVan(vast, (z) => (doelIds.has(z.id) ? "gastheer" : "rest")), ...delenVan(mallen, () => "rest"), ...delenVan(naast(wachtend, vast), () => "rest"), ...delenVan(beginB, () => "actie")],
      // V43, D-4 (blinde lezer D, stap M2): het droogteken bij de lijm, niet bij "mal weg"
      symbolen: [{ soort: "lijm" }, ...drogen(c)],
    });
    b.kijkOp = kijkOp;
    b.beweging = { actie: blokken.map((z) => z.id), richting: OMLAAG, afstand: db, begin: middenVan(beginB), eind: middenVan(blokken) };
    blokken.forEach((z, i) => {
      const vp = voorPunt([beginB[i]!], OMLAAG);
      b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, OMLAAG), vast: "begin" });
      b.richtlijnen.push(...richtlijnen([beginB[i]!], [z], OMLAAG));
    });
    b.lijm = lijm;
    b.doel = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
    b.inBak = true;
    b.maten.push(malMaat(x0, mallen[0]!, mal));
    geplaatst.push(...blokken);
    // c. HM9: de mal weg, van de wand af, als de lijm pakt
    const weg: Vec3 = maal(naarWand, -1);
    const dc = 30;
    const ver = verplaats(mallen, maal(weg, dc));
    const e = uit.voeg({
      soort: "schuiven",
      zin: zin("beeld.malWeg", {}, { wand }),
      noemt: ["rolkort.mal"],
      delen: [...delenVan([...rest, ...geplaatst], (z) => (eigen.has(z.id) && blokken.includes(z) ? "gastheer" : "rest")), ...delenVan(naast(wachtend, vast), () => "rest"), ...delenVan(ver, () => "actie")],
    });
    e.kijkOp = kijkOp;
    e.actieNaam = { sleutel: "rolkort.mal" };
    e.beweging = { actie: mallen.map((z) => z.id), richting: weg, afstand: dc, begin: middenVan(mallen), eind: middenVan(ver) };
    // MH10 (blinde lezer D): de pijl begint aan de mal en wijst van de wand af; de richtlijnen tonen waar hij stond
    const vp = voorPunt(ver, weg);
    e.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, weg), vast: "begin" });
    e.richtlijnen.push(...richtlijnen(ver, mallen, maal(weg, -1)));
    e.inBak = true;
  });
  return uit.lijst;
}

/** DR4, DR5: de maat van de mal: van de vloerplaat tot de onderkant van de richel, aan het eind dat de lezer ziet. */
function malMaat(x: SteunPlaats, mal: Blok3D, h: number): Beeld["maten"][number] {
  // (zoals de steun: aan het eind van de mal dat de lezer ziet: links (achter of voor) of achter (links of rechts))
  const langs = (as: 0 | 2): number => (x.richting[as] === 0 ? mal.min[as] : x.richting[as] > 0 ? mal.min[as] : mal.max[as]);
  const hoek: Vec3 = [langs(0), mal.min[1], langs(2)];
  return { van: hoek, naar: [hoek[0], mal.max[1], hoek[2]], waarde: h, naam: "m", hoofd: true };
}

/**
 * H27, MR24, HM3: wat in een bak zit en meegaat als hij in zijn cel komt: zijn schotten, zijn steunen en zijn eigen bakken;
 * KP4, DK10 (stap M, MT12): ook zijn kleppen, dekseltjes en dekken (die zitten er al in).
 */
export function inhoudVan(c: Pick<ReceptContext, "samen" | "samenvoegingen">, bak: string): Set<string> {
  const uit = new Set<string>();
  const loop = (id: string) => {
    for (const d of c.samen?.get(id) ?? [id]) {
      if (uit.has(d)) continue;
      uit.add(d);
      for (const k of c.samenvoegingen.filter((x) => (x.cel || x.klep || x.dek) && x.delen[0] === d)) loop(k.delen.at(-1)!);
    }
  };
  loop(bak);
  return uit;
}

/** De naam van een losse bak in een zin: "de losse bak", "losse bak 2"; meer exemplaren: "de losse bakken". */
const bakNaam = (id: string, meer: boolean) => `${meer ? "leden" : "lid"}.${id}`;

/**
 * H27, MR24, MR25: een losse bak passen. De bak is helemaal klaar (ook zijn eigen bakken, HM3) en de doos staat open.
 * a. de bak zakt recht in zijn vak, tot op de steunen (niveau 2 en hoger) of op de bodem, met richtlijnen;
 * b. hij past zonder klemmen: de maat van de speling (MS1). Een schuifbak (MR19) schuift over de steunen heen en terug.
 */
export function bakPassen(c: ReceptContext, s: Samenvoeging, uit: Beelden): Beeld[] {
  const zicht = new Set(c.stap.zichtbaar);
  // MR24: een scharnierdoos ligt open op de tafel (HM4): de bak komt van boven. KP4 (stap M, MT12): alleen een scharnier
  // van de doos zelf; de klep van een module (MR29) blijft dicht, ook een klep in de losse bak (die gaat dicht mee)
  const hangt = (c.r.scharnieren ?? []).some((x) => !x.module);
  const stand = standVan(c.r, hangt ? { open: 1, lades: {}, deksel: 0, scharnieren: tafelHoeken(c.r, c.alle) } : { open: 0, lades: {}, deksel: 0 }, c.alle).filter((b) => zicht.has(b.id));
  const bakId = s.delen.at(-1)!;
  const meeIds = new Set([...inhoudVan(c, bakId)].flatMap((d) => c.onderdelen.find((x) => x.id === d)?.blokken ?? []));
  const plaatsen = (s.cel ?? []).filter((e) => e.blokken.some((id) => zicht.has(id)));
  if (plaatsen.length === 0) return [];
  // HM3: per exemplaar de bak met wat erin zit (binnen zijn omtrek)
  const groepen = plaatsen.map((e) => {
    const bak = stand.filter((b) => e.blokken.includes(b.id));
    const h = omhulling(bak);
    const erin = (b: Blok3D) => b.min[0] >= h.min[0] - 0.5 && b.max[0] <= h.max[0] + 0.5 && b.min[2] >= h.min[2] - 0.5 && b.max[2] <= h.max[2] + 0.5 && b.min[1] >= h.min[1] - 0.5;
    return { e, bak, h, blokken: stand.filter((b) => meeIds.has(b.id) && erin(b)) };
  });
  const actie = groepen.flatMap((x) => x.blokken);
  const actieIds = new Set(actie.map((b) => b.id));
  const rest = stand.filter((b) => !actieIds.has(b.id));
  const eerste = plaatsen[0]!;
  const meer = plaatsen.length > 1;
  const naam = bakNaam(bakId, meer);
  const gastheer = `gastheer.${s.delen[0]}`;
  // het vlak waar de bak op rust: de bovenkant van de steunen of de bodem
  const rust = contactVlakken(groepen.flatMap((x) => x.bak), rest, false, 1).filter((k) => k.normaal[1] > 0.5);
  const rustIds = new Set(rust.map((k) => k.gastheer.blok));
  // MH5 (blinde lezer), MR24: een steun die deze bak niet draagt (de bak staat ertussen op de bodem, of zij hoort bij
  // een ander niveau), heeft in dit beeld geen code: met de code ernaast leest de lezer "tot op de steunen"
  const restDelen = () =>
    delenVan(rest, (z) => (rustIds.has(z.id) ? "gastheer" : "rest")).map((x) => {
      if (x.blok.groep !== GROEP_STEUN || rustIds.has(x.blok.id)) return x;
      const { code: _c, ...zonder } = x;
      void _c;
      return zonder;
    });
  const d = afstandVan(actie, rest, OMHOOG);
  const botst = baanVrij(actie, rest, OMHOOG, d);
  if (botst) throw new Error(`HM2: geen vrije baan (${botst}) voor ${s.id}`);
  const begin = verplaats(actie, maal(OMHOOG, d));
  // DR6, DR7 (bouwplan 0.8.6, hoofdstuk 7): "bak op de schotten"
  const op = eerste.opSchotten === "alleen" ? "OpSchotten" : eerste.opSchotten ? "OpSteunenSchotten" : eerste.opSteunen ? "OpSteunen" : "InVak";
  const a = uit.voeg({
    soort: "plaatsen",
    zin: meer ? zin(`beeld.bakken${op}`, {}, { actie: naam }) : eerste.enigVak ? zin(`beeld.bak${op}In`, {}, { actie: naam, gastheer }) : zin(`beeld.bak${op}`, { vak: eerste.vak }, { actie: naam }),
    noemt: [naam],
    delen: [...restDelen(), ...delenVan(begin, () => "actie")],
  });
  a.beweging = { actie: actie.map((z) => z.id), richting: OMLAAG, afstand: d, begin: middenVan(begin), eind: middenVan(actie) };
  // KH4, HM6: een bak op de bodem van één van meer vakken: het doel is de opening van zijn vak (een streeplijn op de
  // rand van de schotten, met het nummer van het vak), niet de hele bodem van de doos. De bodem van een smal, diep vak
  // is ook in het echt niet te zien; de bodems van de andere vakken horen niet bij deze handeling.
  const inVakOpBodem = !eerste.opSteunen && !eerste.enigVak;
  if (!inVakOpBodem) a.doel = rust.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
  else if (!meer) {
    const hb = groepen[0]!.h;
    const [sx, sz] = [eerste.speling.lengte, eerste.speling.breedte];
    const om = rest.filter((z) => z.max[1] > hb.min[1] + 1 && z.min[0] <= hb.max[0] + 3 && z.max[0] >= hb.min[0] - 3 && z.min[2] <= hb.max[2] + 3 && z.max[2] >= hb.min[2] - 3);
    const y = Math.max(hb.min[1], ...om.map((z) => z.max[1]));
    a.vak = { punten: [[hb.min[0] - sx, y, hb.min[2] - sz], [hb.max[0] + sx, y, hb.min[2] - sz], [hb.max[0] + sx, y, hb.max[2] + sz], [hb.min[0] - sx, y, hb.max[2] + sz]], nummer: String(eerste.vak) };
  }
  a.inBak = true;
  for (const x of groepen) {
    const boven = verplaats(x.bak, maal(OMHOOG, d));
    const vp = voorPunt(boven, OMLAAG);
    a.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, OMLAAG), vast: "begin" });
    a.richtlijnen.push(...richtlijnen(boven, x.bak, OMLAAG));
  }
  const { p } = dikten(c.o);
  const rond = (n: number) => Math.round(n * 10) / 10;
  const meetNa: BeeldSymbool[] = c.stap.meetNa ? [{ soort: "meetNa" }] : [];
  const h = groepen[0]!.h;
  const mx = (h.min[0] + h.max[0]) / 2;
  const mz = (h.min[2] + h.max[2]) / 2;
  if (eerste.schuif) {
    // MR19: de schuifbak schuift over de steunen naar de andere kant van zijn cel: de maat van de speling dwars
    const as = eerste.schuif.as === "lengte" ? 0 : 2;
    const weg: Vec3 = [0, 0, 0];
    weg[as] = 1;
    const ver = verplaats(actie, maal(weg, eerste.schuif.weg));
    const sp = rond(eerste.schuif.as === "lengte" ? eerste.speling.breedte : eerste.speling.lengte);
    const b = uit.voeg({ soort: "schuiven", zin: zin("beeld.schuifbakPast", { s: g(sp) }, { actie: naam }), noemt: [naam], delen: [...restDelen(), ...delenVan(ver, () => "actie")], symbolen: meetNa });
    b.beweging = { actie: actie.map((z) => z.id), richting: weg, afstand: eerste.schuif.weg, begin: middenVan(actie), eind: middenVan(ver) };
    b.inBak = true;
    const voor = voorPunt(verplaats(groepen[0]!.bak, maal(weg, eerste.schuif.weg)), weg);
    // bouwplan 0.8.6, MH9 (blinde lezer, punt 11): heen en terug is één dubbele pijl, aan de voorkant van de bak
    b.pijlen.push({ soort: "heenEnTerug", van: voor, naar: plus(voor, weg) });
    const hv = omhulling(verplaats(groepen[0]!.bak, maal(weg, eerste.schuif.weg)));
    // (de speling dwars op de schuifrichting, aan de achter- of de linkerkant: daar kijkt de lezer in de spleet)
    const van: Vec3 = as === 0 ? [(hv.min[0] + hv.max[0]) / 2, hv.max[1], hv.min[2] - p - sp] : [hv.min[0] - p - sp, hv.max[1], (hv.min[2] + hv.max[2]) / 2];
    const naar: Vec3 = as === 0 ? [van[0], hv.max[1], hv.min[2] - p] : [hv.min[0] - p, hv.max[1], van[2]];
    // MH5 (blinde lezer): dezelfde speling aan de overkant, voor een camera die van de andere kant kijkt (camera.ts)
    const over = { van: (as === 0 ? [van[0], hv.max[1], hv.max[2] + p + sp] : [hv.max[0] + p + sp, hv.max[1], van[2]]) as Vec3, naar: (as === 0 ? [van[0], hv.max[1], hv.max[2] + p] : [hv.max[0] + p, hv.max[1], van[2]]) as Vec3 };
    b.maten.push({ van, naar, waarde: sp, naam: "s", hoofd: true, overkant: over });
    b.richtlijnen.push(...peilLijnen([van, over.van], as === 0 ? 0 : 2));
    return uit.lijst;
  }
  // b. de bak past: MS1, de speling per zijde (na het afronden; langs de lengte en langs de breedte)
  const sl = rond(eerste.speling.lengte);
  const sb = rond(eerste.speling.breedte);
  const b = uit.voeg({
    soort: "schuiven",
    zin: sl === sb ? zin(meer ? "beeld.bakkenPassen" : "beeld.bakPast", { s: g(sl) }, { actie: naam }) : zin(meer ? "beeld.bakkenPassen2" : "beeld.bakPast2", { s: g(sl), s2: g(sb) }, { actie: naam }),
    noemt: [naam],
    delen: [...restDelen(), ...delenVan(actie, () => "actie")],
    symbolen: meetNa,
  });
  b.inBak = true;
  // H27.23 (V312): is de bak in de camera van de groep geen 60 % te zien als de geest afdekt (BC2b), dan kiest dit
  // beeld de camera waarin dat wel zo is (zoals V274; een beeld dat 60 % haalt, verandert niet)
  if (herzien(c.r)) b.kiesZicht = true;
  // (aan de linkerkant en aan de achterkant: daar kijkt de lezer van boven in de spleet)
  // (MH5: in een camera van de andere kant aan de rechterkant en aan de voorkant: `overkant`, camera.ts)
  b.maten.push({ van: [h.min[0] - p - sl, h.max[1], mz], naar: [h.min[0] - p, h.max[1], mz], waarde: sl, naam: "s", hoofd: true, overkant: { van: [h.max[0] + p + sl, h.max[1], mz], naar: [h.max[0] + p, h.max[1], mz] } });
  if (sl !== sb) b.maten.push({ van: [mx, h.max[1], h.min[2] - p - sb], naar: [mx, h.max[1], h.min[2] - p], waarde: sb, naam: "s2", overkant: { van: [mx, h.max[1], h.max[2] + p + sb], naar: [mx, h.max[1], h.max[2] + p] } });
  b.richtlijnen.push(...peilLijnen([[h.min[0] - p - sl, h.max[1], mz], [h.max[0] + p + sl, h.max[1], mz]], 2), ...(sl !== sb ? peilLijnen([[mx, h.max[1], h.min[2] - p - sb], [mx, h.max[1], h.max[2] + p + sb]], 0) : []));
  // BT6: de handeling: de bak zit op zijn plaats (een pijl die op de bak eindigt)
  for (const x of groepen) {
    const top: Vec3 = [(x.h.min[0] + x.h.max[0]) / 2, x.h.max[1], (x.h.min[2] + x.h.max[2]) / 2];
    b.pijlen.push({ soort: "recht", van: plus(top, OMHOOG), naar: top, vast: "eind" });
  }
  return uit.lijst;
}

/**
 * H27, MR20: de lussen van een losse bak: van band, dubbel gevouwen, in het midden van de korte wanden aan de
 * binnenkant. Per lus één beeld (elke wand in de camera waarin haar binnenkant te zien is, KH4b): de uiteinden 15 mm
 * op de wand, met lijm; de maat staat in het beeld. Tot slot aandrukken: de lus steekt 25 mm boven de rand uit.
 */
export function lussenBeelden(uit: Beelden, lussen: Blok3D[], rest: Blok3D[]): Beeld[] {
  const wandVan = (l: Blok3D) => rest.find((w) => w.id === l.volgt);
  const rand = (l: Blok3D) => wandVan(l)?.max[1] ?? l.min[1] + LUS.lijm;
  lussen.forEach((lus, i) => {
    const wand = wandVan(lus);
    // N40: lijm op de wand, onder de uiteinden (niet boven de rand)
    const contact = wand ? contactVlakken([lus], [wand], "alle", 0.5) : [];
    const m = middenVan([lus]);
    // 27.33, HZ4, B-5 (0.9.7, stap C1; V660, V684, antwoord 8a): de lus staat in het lijmbeeld opgetild, recht boven haar
    // plaats, aan het begin van haar pijl. Zij lag al op de wand en bedekte de lijm; nu ligt de arcering op de wand vrij
    // (N40). Geen loep en geen nieuw teken. HM5: de afstand, met de lus 5 boven de rand van haar wand.
    const optil = wand ? afstandVan([lus], [wand], OMHOOG) : 0;
    const begin = verplaats([lus], maal(OMHOOG, optil));
    const a = uit.voeg({
      soort: "lijmen",
      zin: i === 0 ? zin("beeld.lusLijm", { l: g(LUS.lijm), wand: wand?.code ?? "" }) : zin("beeld.lusLijmVolgende", { l: g(LUS.lijm), wand: wand?.code ?? "" }),
      noemt: ["rolkort.lus"],
      delen: [...delenVan(rest, (z) => (z === wand ? "gastheer" : "rest")), ...delenVan(lussen.slice(0, i), () => "rest"), ...delenVan(begin, () => "actie")],
      // MH5 (blinde lezer): de tweede lus zit op de wand ertegenover; de bak heeft een halve slag om de staande as
      // gedraaid (de camera van KH4b). Bouwplan 0.8.6, MH9 (blinde lezer, punt 7): het symbool "halve slag", niet
      // "omdraaien" (dat is op de kop).
      symbolen: [...(i > 0 ? [{ soort: "halveSlag" as const }] : []), { soort: "lijm" }],
    });
    a.vanBinnen = true;
    // KH5a (BC2b): een wand van de bak die de lus bedekt, is laag afgesneden in plaats van doorzichtig
    a.inBak = true;
    a.actieNaam = { sleutel: "rolkort.lus" };
    a.lijm = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten.map((q): Vec3 => [q[0], Math.min(q[1], rand(lus)), q[2]]) }));
    a.doel = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
    if (optil > 0) {
      // BT6, BT6a (B-5, V660): de handeling: de lus recht omlaag naar de lijm op de wand; de pijl begint aan de lus
      a.beweging = { actie: [lus.id], richting: OMLAAG, afstand: optil, begin: middenVan(begin), eind: m };
      const vp = voorPunt(begin, OMLAAG);
      a.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, OMLAAG), vast: "begin" });
      // SH3, V637 (2): de loep van dit beeld (zij was er al: de lus is een klein detail) blijft op de plaats van de lijm
      // staan, met de maat van 15: daar is nu de arcering te zien, met het uiteinde van de lus erboven
      a.loepMidden = [m[0], rand(lus) - LUS.lijm / 2, m[2]];
    } else {
      // BT6: zonder wand in het beeld: het uiteinde op de wand (een pijl die op de lus eindigt, van binnen uit)
      const naarWand: Vec3 = contact[0] ? maal(contact[0].normaal, -1) : OMLAAG;
      const punt: Vec3 = [m[0], rand(lus) - LUS.lijm / 2, m[2]];
      a.pijlen.push({ soort: "recht", van: plus(punt, maal(naarWand, -1)), naar: punt, vast: "eind" });
    }
    a.maten.push({ van: [m[0], rand(lus) - LUS.lijm, m[2]], naar: [m[0], rand(lus), m[2]], waarde: LUS.lijm, naam: "l", hoofd: true });
  });
  const eerste = lussen[0]!;
  const m = middenVan([eerste]);
  const b = uit.voeg({
    soort: "aandrukken",
    zin: zin("beeld.lusAan", { h: g(LUS.vrij) }),
    noemt: ["rolkort.lus"],
    delen: [...delenVan(rest, (z) => (lussen.some((l) => l.volgt === z.id) ? "gastheer" : "rest")), ...delenVan(lussen, () => "actie")],
    symbolen: [{ soort: "aandrukken" }],
  });
  b.actieNaam = { sleutel: "rolkort.lus" };
  b.maten.push({ van: [m[0], rand(eerste), m[2]], naar: [m[0], rand(eerste) + LUS.vrij, m[2]], waarde: LUS.vrij, naam: "h", hoofd: true });
  return uit.lijst;
}

export type { BakPlaats };

/**
 * HS23 (bouwplan 0.8.8, blinde lezer; V233): de speling begint op de binnenkant van de wand, op de hoogte van de bovenrand
 * van de bak; daar is geen rand van een deel. Een korte peillijn (10 mm, langs de wand, as `langs`) op die hoogte geeft
 * het begin van de maat een getekende lijn, aan beide kanten (de camera kiest de kant, MH5).
 */
/** HS27c: een stuk van `lengte` mm aan het eind van een smalle strook (vier punten, de korte zijde eerst of tweede). */
export function stukVanStrook(p: Vec3[], lengte: number): Vec3[] {
  const l = (a: Vec3, b: Vec3) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  // (de korte zijde a–b; de lange zijde b–c)
  const k = l(p[0]!, p[1]!) <= l(p[1]!, p[2]!) ? 0 : 1;
  const [a, b, c] = [p[k]!, p[k + 1]!, p[(k + 2) % 4]!];
  const lang = l(b, c);
  const f = Math.min(1, lengte / Math.max(lang, 1e-9));
  const u: Vec3 = [(c[0] - b[0]) * f, (c[1] - b[1]) * f, (c[2] - b[2]) * f];
  return [a, b, [b[0] + u[0], b[1] + u[1], b[2] + u[2]], [a[0] + u[0], a[1] + u[1], a[2] + u[2]]];
}

export function peilLijnen(punten: Vec3[], langs: 0 | 2): Richtlijn[] {
  return punten.map((p) => {
    const [a, b] = [[...p] as Vec3, [...p] as Vec3];
    a[langs] -= 5;
    b[langs] += 5;
    return { van: a, naar: b };
  });
}
