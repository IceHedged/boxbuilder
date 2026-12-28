// H25.6.1 (plan 0.8, RC1–RC3): het recept "skelet bouwen", uit de geometrie. De plaat met het grootste contact met
// de tafel ligt eerst (bodem); daarna de delen die de bodem raken, per code, langste eerst; daarna de delen die alleen
// wanden raken. Per code één beeld: lijm op de plaats en de wand(en) erop met richtlijnen; gelijke wanden samen.
// Laatste beeld: controleren met de winkelhaak. Geen DOM.
import { eigenBlokken, liggend, ondersteboven, ringOmVeelhoek } from "../onderdelen";
import { draaiMat, hoekenVan, omhulling, transformeer, type Blok3D } from "../ruimte";
import type { Beeld } from "./handeling";
import { vlakkenVan } from "../zicht";
import { contactVlakken, kruisMetInkeping, maal, middenVan, plus, verplaats, voorPunt, vrijeBaan } from "./geometrie";
import { Beelden, delenVan, g, herzien, isStrook, naamOpTekening, opsomming, richtlijnen, zin, type ReceptContext } from "./recept";

const opp = (b: Blok3D) => {
  const h = hoekenVan(b);
  const x = Math.max(...h.map((p) => p[0])) - Math.min(...h.map((p) => p[0]));
  const z = Math.max(...h.map((p) => p[2])) - Math.min(...h.map((p) => p[2]));
  return x * z;
};
const langste = (b: Blok3D) => {
  const h = hoekenVan(b);
  return Math.max(...[0, 1, 2].map((i) => Math.max(...h.map((p) => p[i]!)) - Math.min(...h.map((p) => p[i]!))));
};

/** RC1: de bouwvolgorde: bodem, dan per code de delen die het geplaatste raken (eerst de bodem), langste eerst. */
export function bouwvolgorde(blokken: Blok3D[]): Blok3D[][] {
  if (blokken.length === 0) return [];
  const laag = Math.min(...blokken.map((b) => Math.min(...hoekenVan(b).map((p) => p[1]))));
  const opTafel = blokken.filter((b) => Math.min(...hoekenVan(b).map((p) => p[1])) < laag + 0.05);
  const bodem = [...opTafel].sort((a, b) => opp(b) - opp(a))[0]!;
  // (H30, OP7: een bodem met een gat ligt met al zijn delen op de tafel)
  const eersteGroep = blokken.filter((b) => b === bodem || (bodem.stuk !== undefined && b.stuk === bodem.stuk));
  const groepen: Blok3D[][] = [eersteGroep];
  const geplaatst = new Set(eersteGroep.map((b) => b.id));
  let rest = blokken.filter((b) => !eersteGroep.includes(b));
  while (rest.length) {
    const hier = blokken.filter((b) => geplaatst.has(b.id));
    const bodemRaak = rest.filter((b) => contactVlakken([b], [bodem]).length > 0);
    const raak = bodemRaak.length ? bodemRaak : rest.filter((b) => contactVlakken([b], hier).length > 0);
    // RC1: eerst de wanden; een liggende plaat op de bodem (binnenbodem) ligt tussen de wanden en komt daarna
    const wanden = raak.filter((b) => !(liggend([b]) && bodemRaak.includes(b)));
    const kies = wanden.length ? wanden : raak.length ? raak : rest;
    // per code, langste eerst (RC1: B vóór C)
    const code = [...kies].sort((a, b) => langste(b) - langste(a) || a.code.localeCompare(b.code))[0]!.code;
    const eerst = rest.filter((b) => b.code === code && kies.includes(b));
    // H30, OP7 (bouwplan 0.8.6, stap M): een plaat met een gat is één plaat in delen (`stuk`): alle delen samen
    const stukken = new Set(eerst.map((b) => b.stuk).filter((s) => s !== undefined));
    const groep = rest.filter((b) => eerst.includes(b) || (b.stuk !== undefined && stukken.has(b.stuk)));
    groepen.push(groep);
    for (const b of groep) geplaatst.add(b.id);
    rest = rest.filter((b) => !groep.includes(b));
  }
  return groepen;
}

export function skeletBouwen(c: ReceptContext): Beeld[] {
  const x = c.onderdelen.find((d) => d.id === c.stap.onderdeel)!;
  const ids = new Set(c.stap.nieuw);
  // de kartondelen van het eerste exemplaar, in het eigen assenstelsel (OD2)
  // (elk blok één keer: een blok kan in de lijst van het werkstuk twee keer staan, D3: DZR)
  const blokken: Blok3D[] = [...new Map(eigenBlokken(c.r, x, c.alle).filter((b) => ids.has(b.id) && b.materiaal === "karton" && !isStrook(b)).map((b) => [b.id, b])).values()];
  const al0 = eigenBlokken(c.r, x, c.alle).filter((b) => !ids.has(b.id) && c.voor.blokken.has(b.id));
  // RC1: hangt het onderdeel in het model ondersteboven (o3a: de buitenbak, de grootste liggende plaat boven), dan
  // wordt het rechtop gebouwd: 180° om de x-as
  const om = ondersteboven(blokken) ? draaiMat(middenVan(blokken), [1, 0, 0], Math.PI) : undefined;
  if (om) blokken.splice(0, blokken.length, ...blokken.map((b) => transformeer(b, om)));
  const al = om ? al0.map((b) => transformeer(b, om)) : al0;
  // BC31 (bouwplan 0.8.6, stap J): één staande plaat die op haar rand geen 100 mm² heeft (een klein deurtje), ligt plat
  const enkel = blokken.length === 1 && al.length === 0 ? blokken[0]! : undefined;
  if (enkel && !liggend([enkel])) {
    const m = [0, 1, 2].map((i) => enkel.max[i]! - enkel.min[i]!);
    if (m[0]! * m[2]! < 100) {
      const plat = transformeer(enkel, draaiMat(middenVan([enkel]), m[2]! <= m[0]! ? [1, 0, 0] : [0, 0, 1], Math.PI / 2));
      blokken[0] = transformeer(plat, [1, 0, 0, 0, 0, 1, 0, enkel.min[1]! - plat.min[1]!, 0, 0, 1, 0]);
    }
  }
  const uit = new Beelden(c, x.id);
  const groepen = bouwvolgorde(blokken);
  const geplaatst: Blok3D[] = [...al];
  let gelijmd = false;
  // RC1b (plan 0.8.1, P6, O16): in elkaar grijpen als een kruis met inkepingen (BC3b) is ook vastzitten
  const kruisMet = (groep: Blok3D[]) => geplaatst.filter((p) => groep.some((q) => kruisMetInkeping(p, q)));
  const doe = (groep: Blok3D[], i: number) => {
    const namen = groep.map((b) => b.id);
    // TS3 (W10, STOP 2): de zin noemt de delen zoals de tekening: het id als dat met de code begint (B1), anders de code
    // (bakkentoren: WA2 heet WK op de tekening)
    const toon = (ids: string[]) => [...new Set(ids.map((id) => naamOpTekening(c.alle, id)))];
    const genoemd = toon(namen);
    if (i === 0) {
      // een staande plaat (een kraag of een helft zonder bodem) staat rechtop op de tafel
      const b = uit.voeg({ soort: "plaatsen", zin: zin(liggend(groep) ? "beeld.bodemOpTafel" : "beeld.wandOpTafel", { actie: opsomming(genoemd) }), noemt: genoemd, delen: [...delenVan(geplaatst, () => "rest"), ...delenVan(groep, () => "actie")] });
      if (herzien(c.r)) b.neerleggen = true; // O-093-14, BT6 (V897): het deel ligt op de tafel: geen pijl
      else {
        // BT6a: de pijl eindigt op het doel (de bodem ligt al op zijn plaats)
        const top = voorPunt(groep, [0, 1, 0]);
        b.pijlen.push({ soort: "recht", van: [top[0], top[1] + 10, top[2]], naar: top, vast: "eind" });
      }
      geplaatst.push(...groep);
      return;
    }
    const contact0 = contactVlakken(groep, geplaatst);
    // RC1b: het tweede schot van een kruis schuift van boven in de inkeping van het eerste (H12.6); geen lijm
    const kruis = contact0.length === 0 ? kruisMet(groep) : [];
    if (kruis.length) {
      const h = omhulling(groep);
      const hoog = h.max[1] - h.min[1] + 10;
      const begin = verplaats(groep, [0, hoog, 0]);
      const b = uit.voeg({
        soort: "plaatsen",
        zin: zin("beeld.kruisSchuif", { actie: opsomming(genoemd), gastheer: opsomming(toon(kruis.map((p) => p.id))) }),
        noemt: genoemd,
        delen: [...delenVan(geplaatst, (z) => (kruis.includes(z) ? "gastheer" : "rest")), ...delenVan(begin, () => "actie")],
      });
      b.beweging = { actie: namen, richting: [0, -1, 0], afstand: hoog, begin: middenVan(begin), eind: middenVan(groep) };
      for (const x of begin) {
        const vp = voorPunt([x], [0, -1, 0]);
        b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, [0, -1, 0]), vast: "begin" });
      }
      b.richtlijnen = richtlijnen(begin, groep, [0, -1, 0]);
      geplaatst.push(...groep);
      return;
    }
    // RC1: een los deel (raakt niets van het geplaatste; D2: de tweede plaat van de middendriehoek) wordt niet
    // gelijmd: het ligt klaar naast het werkstuk en komt later op zijn plaats
    if (contact0.length === 0) {
      const hg = omhulling(geplaatst.length ? geplaatst : groep);
      const hl = omhulling(groep);
      const los = verplaats(groep, [hg.max[0] + 20 - hl.min[0], hg.min[1] - hl.min[1], hg.min[2] - hl.min[2]]);
      const b = uit.voeg({ soort: "plaatsen", zin: zin("beeld.losDeel", { actie: opsomming(genoemd) }), noemt: genoemd, delen: [...delenVan(geplaatst, () => "rest"), ...delenVan(los, () => "actie")] });
      // V767, O-093-14 (V897): ook dit deel leg je op de tafel: geen pijl, zoals bij het eerste deel
      if (herzien(c.r)) b.neerleggen = true;
      geplaatst.push(...los);
      return;
    }
    gelijmd = true;
    // RC2, HM2: de wand komt van boven (de eerste vrije baan); de lijm op de plaats waar hij het geplaatste raakt
    const baan0 = vrijeBaan(groep, geplaatst);
    if ("fout" in baan0) throw new Error(`RC2, HM2: ${baan0.fout} voor ${namen.join(", ")} (${c.stap.id})`);
    const contact = contactVlakken(groep, geplaatst);
    const gastheer = [...new Set(contact.map((k) => k.gastheer.blok))];
    // RC2a (plan 0.8.1, P8): een liggende plaat die alleen met haar randen tegen staande wanden komt en niet op de
    // bodem ligt (de tussenbodem T), zakt tussen de wanden. De zin zegt dat (kort: hij noemt de wanden niet) en noemt de diepte onder de bovenrand;
    // het beeld toont die maat. De plaat begint ten minste 15 mm boven de wanden (zij lijkt anders een deksel).
    const hg = omhulling(geplaatst);
    const hp = omhulling(groep);
    const diep = Math.round((hg.max[1] - hp.max[1]) * 10) / 10;
    const ertussen = liggend(groep) && baan0.weg[1] > 0.999 && contact.every((k) => Math.abs(k.normaal[1]) < 0.5) && hp.min[1] > hg.min[1] + 0.5;
    // V951 (0.9.7, stap H; H-2): ligt de plaat met de bovenkant gelijk met de wanden (de daldriehoek DD, de top P4 van O5 en D2), dan
    // komt zij ook tussen de wanden; de zin zei "plat op WL en WK" en de lezer legde haar erbovenop
    const tussen = ertussen && diep > 0.5;
    const gelijk = ertussen && !tussen && herzien(c.r);
    const baan = tussen || gelijk ? { weg: baan0.weg, afstand: Math.max(baan0.afstand, hg.max[1] - hp.min[1] + 15) } : baan0;
    const begin = verplaats(groep, maal(baan.weg, baan.afstand));
    // V58, E-1 (blinde lezer E, stap M2): een staande wand die niet tot op de vloer komt (de wandstrook boven een
    // opening): de maat van de opening eronder, van de vloer tot zijn onderkant, aan zijn linker voorhoek in zijn
    // eindstand (zoals de maat van een steun); de zin noemt haar. Alleen de modulaire doos (G1: de oude kaarten blijven)
    const onder = geplaatst.filter((z) => z.max[1] <= hp.min[1] + 0.05 && [0, 2].every((i) => Math.min(z.max[i]!, hp.max[i]!) - Math.max(z.min[i]!, hp.min[i]!) > 0.5));
    const vloer = onder.length ? Math.max(...onder.map((z) => z.max[1])) : Math.min(hg.min[1], 0);
    // (0.9.7, stap C2; V769: staat de wand gelijk met de onderkant van een bodem die ook onderaan ligt, dan is er geen opening: het
    // skelet van D2 staat bij karton van 3 en 4 mm boven de vloer van het beeld, en de zin noemde "2 mm boven de vloer")
    const opBodem = geplaatst.some((z) => liggend([z]) && Math.abs(z.min[1] - hg.min[1]) < 0.05 && Math.abs(z.min[1] - hp.min[1]) < 0.05);
    const open = herzien(c.r) && !liggend(groep) && !tussen && !opBodem ? Math.round((hp.min[1] - vloer) * 10) / 10 : 0;
    const hoog = open > 0.5 ? "Boven" : "";
    // V718 (0.9.7, stap C1; O-091-2 nr. 3): staat de wand naast een liggende plaat (de bodem), met de onderkant gelijk, dan zegt
    // de zin "tegen de rand van A": de wanden komen om de bodem, niet erop
    const naastBodem = gastheer.length === 1 && geplaatst.some((z) => z.id === gastheer[0] && liggend([z]) && Math.abs(z.min[1] - hp.min[1]) < 0.05);
    // V952 (0.9.7, stap H; H-1; RC2): komt de wand met zijn vlakke kant tegen de kopse randen van wat er staat (B1 en B2 om A, D2 tegen
    // E1 en E2), dan ligt de lijm op die randen en noemt de zin die randen, zoals het beeld; "de zijranden van B1" raken daar niets
    const plat = contact.every((k) => k.actie.punten.length >= 4 && vlakMaat(k.actie.punten) > 0.5 * Math.max(...groep.filter((z) => z.id === k.actie.blok).flatMap((z) => vlakkenVan(z).map((v) => vlakMaat(v.punten)))));
    // HS7, V866 (0.9.7, stap E): twee wanden met dezelfde code (G en G van het deksel van een toren) zijn ook meervoud: "de
    // zijranden van G … zet ze" (was "de zijrand van G … zet hem", bij een beeld met twee wanden)
    const meer = new Set(groep.map((z) => z.stuk ?? z.id.replace(/-g\d+$/, ""))).size > 1; // (de stukken "-g1", "-g2" van een schot met een opening zijn één schot)
    const b = uit.voeg({
      soort: "plaatsen",
      // een liggende plaat (binnenbodem, deksel) wordt plat gelijmd, een wand op zijn onderrand
      // een wand die alleen tegen een andere wand komt (geen contact van boven: kraag, helft zonder bodem): "tegen"
      zin: tussen ? zin("beeld.plaatTussen", { actie: opsomming(genoemd), d: g(diep) }) : gelijk ? zin("beeld.plaatTussenGelijk", { actie: opsomming(genoemd), gastheer: opsomming(toon(gastheer)) }) : liggend(groep) ? zin("beeld.plaatOp", { actie: opsomming(genoemd), gastheer: opsomming(toon(gastheer)) }) : contact.every((k) => Math.abs(k.normaal[1]) < 0.5) ? plat && !(naastBodem && !hoog) ? zin(`beeld.wandTegenRanden${hoog}`, { actie: opsomming(genoemd), gastheer: opsomming(toon(gastheer)), ...(hoog ? { o: g(open) } : {}) }) : zin(`${meer ? "beeld.wandenTegen" : "beeld.wandTegen"}${hoog || (naastBodem ? (new Set(genoemd).size > 3 ? "RandKort" /* TS1, BC22 (0.9.7, V747): met vier codes ten hoogste 15 woorden */ : "Rand") : "")}`, { actie: opsomming(genoemd), gastheer: opsomming(toon(gastheer)), ...(hoog ? { o: g(open) } : {}) }) : zin(meer ? "beeld.wandenOp" : "beeld.wandOp", { actie: opsomming(genoemd), gastheer: opsomming(toon(gastheer)) }),
      noemt: genoemd,
      delen: [...delenVan(geplaatst, (z) => (gastheer.includes(z.id) ? "gastheer" : "rest")), ...delenVan(begin, () => "actie")],
      symbolen: [{ soort: "lijm" }],
    });
    b.lijm = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: lijmVlak(k) }));
    b.doel = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
    // KH5a, BC2b (0.9.7, stap C2; V775; HZ2): een liggende plaat die tussen de staande wanden op de bodem komt (de binnenbodem
    // van de Kraagdoos): de wanden ervoor zijn laag afgesneden, zoals binnen in een bak (MR20); doorzichtig dekten zij de lijm af
    if (herzien(c.r) && liggend(groep) && !tussen && geplaatst.some((z) => !liggend([z]) && z.max[1] > hp.max[1] + 0.5) && [0, 2].every((i) => hp.min[i]! > hg.min[i]! + 0.5 && hp.max[i]! < hg.max[i]! - 0.5)) b.inBak = true;
    const w = maal(baan.weg, -1);
    b.beweging = { actie: namen, richting: w, afstand: baan.afstand, begin: middenVan(begin), eind: middenVan(groep) };
    // BT6a: de pijl begint aan de voorkant van het actiedeel en heeft een vaste lengte
    // één pijl per deel (BT6: de pijl begint aan het actiedeel)
    for (const x of begin) {
      const vp = voorPunt([x], w);
      b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, w), vast: "begin" });
    }
    b.richtlijnen = richtlijnen(begin, groep, w);
    // RC2a: de diepte onder de bovenrand, op de buitenhoek vooraan (daar is zij te zien; de plaat hangt er nog boven)
    // (HS23, BC37 (V853; O-097-37): is de wand op die hoek lager gemaakt, een plaat uit de vrije modus, dan aan de staande rand
    // die er het dichtst bij ligt en tot de bovenrand loopt; anders begint de maat in de lucht)
    if (tussen) {
      const rand = geplaatst.filter((z) => z.max[1] > hg.max[1] - 0.05 && z.min[1] < hp.max[1] + 0.05).map((z) => [z.max[0], z.max[2]] as const)
        .sort((p, q) => Math.hypot(p[0] - hg.max[0], p[1] - hg.max[2]) - Math.hypot(q[0] - hg.max[0], q[1] - hg.max[2]))[0] ?? [hg.max[0], hg.max[2]];
      b.maten.push({ van: [rand[0], hg.max[1], rand[1]], naar: [rand[0], hp.max[1], rand[1]], waarde: diep, naam: "diep", hoofd: true });
    }
    // V58, E-1: de maat van de opening, aan de kant van de wand die op zijn plaats komt waar een getekende rand staat: het vlak dat
    // tegen de zijwanden komt (BC37, 0.9.7, stap C2: het voorvlak van de wand lag bij karton van 3 en 4 mm los in de lucht)
    if (hoog && !b.maten.length) b.maten.push({ van: [hp.min[0], vloer, hp.min[2]], naar: [hp.min[0], hp.min[1], hp.min[2]], waarde: open, naam: "opening", hoofd: true });
    geplaatst.push(...groep);
  };
  // RC1b (O16): een groep die nog niets raakt, wacht tot een latere groep geplaatst is (een kleine kraag: de tweede
  // lange wand raakt alleen de korte wanden). Raakt geen enkele groep iets, dan blijft de volgorde van RC1.
  const wachtrij = [...groepen];
  for (let i = 0; wachtrij.length; i++) {
    const k = i === 0 ? 0 : Math.max(0, wachtrij.findIndex((x) => contactVlakken(x, geplaatst).length > 0 || kruisMet(x).length > 0));
    doe(wachtrij.splice(k, 1)[0]!, i);
  }
  // V752 (H18.6): bij een veelhoek zijn de hoeken tussen de wanden niet haaks, wel die tussen wand en bodem
  // RC2: laatste beeld: haaks controleren (alleen als er iets gelijmd is)
  if (gelijmd) uit.voeg({ soort: "controleren", zin: zin(ringOmVeelhoek(geplaatst) ? "beeld.haaksOpBodem" : "beeld.haaks"), delen: delenVan(geplaatst, () => "rest"), symbolen: [{ soort: "haaks" }, ...(c.stap.drogen ? [{ soort: "drogen" as const, tekst: "10 min" }] : [])] });
  return uit.lijst;
}

/** N40: het lijmvlak: de overlap van het zijvlak van het actiedeel op het zijvlak van de gastheer. */
function lijmVlak(k: ReturnType<typeof contactVlakken>[number]): [number, number, number][] {
  // het zijvlak van het actiedeel ligt in het vlak van de gastheer; neem zijn hoeken, op de gastheer geknipt
  const n = k.gastheer.normaal;
  const lo = [0, 1, 2].map((i) => Math.min(...k.gastheer.punten.map((p) => p[i]!)));
  const hi = [0, 1, 2].map((i) => Math.max(...k.gastheer.punten.map((p) => p[i]!)));
  const c = (p: [number, number, number]) => p.map((v, i) => (Math.abs(n[i]!) > 0.9 ? v : Math.max(lo[i]!, Math.min(hi[i]!, v)))) as [number, number, number];
  return k.actie.punten.map((p) => c(p));
}

/** Het oppervlak van een vlak in de ruimte. */
function vlakMaat(p: readonly (readonly number[])[]): number {
  const s = [0, 0, 0];
  for (let i = 1; i + 1 < p.length; i++) {
    const [a, b] = [p[i]!.map((x, k) => x - p[0]![k]!), p[i + 1]!.map((x, k) => x - p[0]![k]!)] as [number[], number[]];
    s[0]! += a[1]! * b[2]! - a[2]! * b[1]!;
    s[1]! += a[2]! * b[0]! - a[0]! * b[2]!;
    s[2]! += a[0]! * b[1]! - a[1]! * b[0]!;
  }
  return Math.hypot(...s) / 2;
}
