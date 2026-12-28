// H27, 27.29 FP3 (bouwplan 0.9, ronde 0.9.4 "lades", versie 0.9.5; V451): het recept "frontplaat passen". De lade staat
// dicht in de opening; de frontplaat wordt tegen de wand gehouden en gecontroleerd (rondom 3 over de opening), het
// front van de lade krijgt lijm, de frontplaat wordt erop gedrukt met de lade dicht en droogt onder gewicht. Eén
// handeling per beeld (MH1); geen reservebeeld (BC14). Geen DOM.
import { FRONTPLAAT_OVER } from "../modulair/cellen";
import type { Samenvoeging } from "../onderdelen";
import { omhulling, type Blok3D, type Vec3 } from "../ruimte";
import type { Beeld } from "./handeling";
import { afstandVan, contactVlakken, maal, middenVan, plus, verplaats, voorPunt } from "./geometrie";
import { delenVan, g, richtlijnen, zin, type Beelden, type ReceptContext } from "./recept";

/** De as van de kleinste maat van een blok (de dikte van een plaat). */
function dunsteAs(b: Blok3D): 0 | 1 | 2 {
  const m = [0, 1, 2].map((i) => b.max[i]! - b.min[i]!);
  return m.indexOf(Math.min(...m)) as 0 | 1 | 2;
}

/**
 * HM7 a: een deel dat wacht, ligt rechts naast het werkstuk (20 mm vrij), op de tafel. Stap F (MT53, BC2b): ligt het
 * front met de lijm rechts (`rechts`), dan niet rechts (daar zou de plaat het front afdekken). O-095-21 (0.9.7, stap C2;
 * V796): dan staat zij voor het werkstuk, tegen de linkerkant: links ernaast lag zij grotendeels achter de doos.
 */
function naast(delen: Blok3D[], werkstuk: Blok3D[], rechts = false): Blok3D[] {
  const hd = omhulling(delen);
  const hw = omhulling(werkstuk.length ? werkstuk : delen);
  return verplaats(delen, rechts ? [hw.min[0] - hd.min[0], hw.min[1] - hd.min[1], hw.max[2] + 20 - hd.min[2]] : [hw.max[0] + 20 - hd.min[0], hw.min[1] - hd.min[1], 0]);
}

/** FP3 (V451): frontplaat passen: controleren, lijm op het front, aandrukken met de lade dicht en drogen onder gewicht. */
export function frontplaatPassen(c: ReceptContext, s: Samenvoeging, uit: Beelden, dicht: Blok3D[]): Beeld[] {
  const plaatIds = new Set(c.onderdelen.find((x) => x.id === s.delen.at(-1))?.blokken ?? []);
  const ladeIds = new Set(c.onderdelen.find((x) => x.id === s.delen[0])?.blokken ?? []);
  // B8: alleen de plaat zelf is het actiedeel; wat haar volgt (het lusje) komt pas na deze stap (herstel na de controle)
  const actie = dicht.filter((b) => plaatIds.has(b.id) && !b.volgt);
  const rest = dicht.filter((b) => !plaatIds.has(b.id));
  if (actie.length === 0) return [];
  const codes = [...new Set(actie.map((b) => b.code))].join(", ");
  // FP1: de frontplaat ligt vóór de wand: de richting van de wand naar buiten (haaks op de plaat)
  const plaat = actie[0]!;
  const d = dunsteAs(plaat);
  const lade = rest.filter((b) => ladeIds.has(b.id));
  const weg: Vec3 = [0, 0, 0];
  weg[d] = middenVan([plaat])[d]! >= middenVan(lade.length ? lade : rest)[d]! ? 1 : -1;
  // het front van de lade: wat de frontplaat raakt en van de lade is (de wand rond de opening krijgt geen lijm)
  const front = contactVlakken(actie, lade, false, 0.5).filter((k) => Math.abs(k.normaal[d]!) > 0.999);
  const frontIds = new Set(front.map((k) => k.gastheer.blok));
  // a. de lade dicht in de opening; de frontplaat tegen de wand: de maat controleren (FP2: rondom 3 over de opening)
  // (de zin van FP3 staat letterlijk in de uitleg van de stap; het beeld noemt de plaat, BC12, en past in 2 regels, BC22)
  // (herstel na de controle van stap G, P1, G-13: de lezer zag de plaat al op haar plaats en las "de lade loopt". De plaat
  // hangt los voor de wand, met een pijl en richtlijnen naar haar plaats, en de maat staat in het beeld. Een opening zo
  // breed als de wand (vol): de plaat stopt aan het eind van de wand (FP2, V466: bij links en rechts binnen de voor- en
  // achterwand), dus niet rondom 3: dan is de maat de hoogte vanaf de onderrand (0,5 alleen in de zin: te klein voor een maatlijn))
  // (stap G, blinde lezer G-7: 36, zodat het front met de lijm boven de plaat te zien blijft, met zijn code)
  const afstand = Math.max(36, afstandVan(actie, rest, weg));
  const voor = verplaats(actie, maal(weg, afstand));
  const naar = maal(weg, -1);
  const langs = d === 0 ? 2 : 0;
  const bak = omhulling(c.alle.filter((z) => z.groep === "bak" && z.materiaal === "karton"));
  const vol = plaat.min[langs]! - bak.min[langs]! < c.t + 1 && bak.max[langs]! - plaat.max[langs]! < c.t + 1;
  const voet = Math.round((plaat.min[1] - bak.min[1]) * 10) / 10;
  const a = uit.voeg({ soort: "controleren", zin: vol ? zin("beeld.frontplaatMaatVol", { code: codes, m: g(voet) }) : zin("beeld.frontplaatMaat", { code: codes }), noemt: [codes], delen: [...delenVan(rest, () => "rest"), ...delenVan(voor, () => "actie")], symbolen: [{ soort: "controleer" }] });
  a.beweging = { actie: actie.map((z) => z.id), richting: naar, afstand, begin: middenVan(voor), eind: middenVan(actie) };
  const pa = voorPunt(voor, naar);
  a.pijlen.push({ soort: "recht", van: pa, naar: plus(pa, naar), vast: "begin" });
  a.richtlijnen.push(...richtlijnen(voor, actie, naar));
  // (de maat ligt op de wand, op de plaats van de plaat: 3 van de rand van de plaat tot de opening, of de voet)
  const opWand: Vec3 = [...plaat.min];
  opWand[d] = weg[d]! > 0 ? plaat.min[d]! : plaat.max[d]!;
  const tot: Vec3 = [...opWand];
  if (vol) opWand[1] = bak.min[1];
  else {
    // (slot van stap G, blinde lezer G-30: aan de onderrand hing de plaat voor de maat, en de loep toonde alleen blauw. De
    // maat ligt nu op de bovenhoek van de opening: de kijker staat hoger (KH1), de plaat dekt haar daar niet af)
    opWand[1] = plaat.max[1] - FRONTPLAAT_OVER;
    tot[1] = opWand[1];
    tot[langs] = tot[langs]! + FRONTPLAAT_OVER;
  }
  if (!vol || voet >= 1) a.maten.push({ van: opWand, naar: tot, waarde: vol ? voet : FRONTPLAAT_OVER, naam: vol ? "m" : "over", hoofd: true });
  a.kiesZicht = true;
  // b. lijm op het front van de lade; de frontplaat ligt ervoor, van de wand af
  // (de frontplaat wacht naast de doos, HM7 a: zij dekt het front niet af; bij een front rechts ervoor, V796)
  const frontCodes = [...new Set(rest.filter((z) => frontIds.has(z.id)).map((z) => z.code))].join(", ");
  const b = uit.voeg({ soort: "lijmen", zin: zin("beeld.frontplaatLijm", { front: frontCodes }), noemt: [frontCodes], delen: [...delenVan(rest, (z) => (frontIds.has(z.id) ? "actie" : "rest")), ...delenVan(naast(actie, rest, weg[0] > 0), () => "rest")], symbolen: [{ soort: "lijm" }] });
  b.lijm = front.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
  b.doel = front.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
  b.kiesZicht = true;
  const tegenover = d === 0 ? (weg[0] > 0 ? "links" : "rechts") : weg[2] > 0 ? "achter" : "voor";
  // c. de frontplaat erop drukken met de lade dicht; drogen onder gewicht
  const cc = uit.voeg({
    soort: "aandrukken",
    // V712 (0.9.7, stap C1; O-095-16, PH-095-10; voorlopig): "onder gewicht" kan niet op een staande plaat: de doos ligt op de
    // kant tegenover de frontplaat, dan ligt de frontplaat boven
    zin: zin("beeld.frontplaatDrukken", { code: codes }, { kant: `doosKant.${tegenover}` }),
    noemt: [codes],
    delen: [...delenVan(rest, (z) => (frontIds.has(z.id) ? "gastheer" : "rest")), ...delenVan(voor, () => "actie")],
    symbolen: [{ soort: "aandrukken" }, ...(c.stap.drogen ? [{ soort: "drogen" as const, tekst: c.stap.drogen.sleutel.startsWith("drogen.kort") ? "10 min" : "24 u" }] : [])],
  });
  cc.beweging = { actie: actie.map((z) => z.id), richting: naar, afstand, begin: middenVan(voor), eind: middenVan(actie) };
  const vp = voorPunt(voor, naar);
  cc.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, naar), vast: "begin" });
  cc.richtlijnen.push(...richtlijnen(voor, actie, naar));
  cc.lijm = b.lijm;
  cc.doel = b.doel;
  cc.kiesZicht = true;
  return uit.lijst;
}
