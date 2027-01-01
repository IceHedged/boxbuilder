// De vorm zwenkdoos (H27.31, ZN1–ZN4), de lichte laag van het register (kern/contract/vorm.ts): alles wat de gedeelde code
// van de zwenkdoos vraagt en waar de regels (regels.ts) niet voor nodig zijn. Geen DOM.
import { rondKarton } from "../../kern/afronden";
import { bouwBak } from "../../kern/bouwstenen/bak";
import type { Vorm } from "../../kern/contract/vorm";
import { BASIS } from "../../kern/modulair/basis";
import { ZWENK } from "../../kern/modulair/boom";
import { P, standaardInstellingen, waarde, type Ontwerp } from "../../kern/ontwerp";
import { dichteWanden, etiketBedekt, ietsOpRand, naadWanden, soortSleutel } from "./afleiding";
import { boorgaten } from "./boorgaten";
import { schikStappen, splitpenVan, stapNodig } from "./boorstap";
import { isKaphelft, isKapVlak } from "./kapstappen";
import { grondplaat } from "./eronder";
import { groepNaam, LETTER_NAMEN, rompNaamVan } from "./namen";
import { heeftOpbouw, opbouwVan, trapLeden, trapVan } from "./opbouw";
import { bakkenBij, gatenBij, isArmDeel, isNokDeel, isStripDeel, maatLijst } from "./splitpennen";
import { rompNotities } from "./rompnotities";
import { rompVakregels } from "./vakregels";
import { bakNamen, rompMaat } from "./zones";

/** ZN2: de groep van de blokken van een arm (3D tekent een arm in zijn echte, schuine vorm: `Blok3D.vorm`). */
export const GROEP_ARM = "arm";
/** RP1, ZN1 (0.9.6): de namen van de twee zwenkbakken in het veld `rompen`. */
export const ZWENK_LINKS = "zwenkLinks";
export const ZWENK_RECHTS = "zwenkRechts";

/**
 * ZN1 (V525), H11.1: de binnenmaten van het karton van een zwenkbak, uit de invoer van de doos (Li, Wi, Hi): de bakken
 * zijn samen zo lang en precies zo breed als de doos. Li = (de beklede lengte van de doos − c) ÷ 2 − 2p − 2t, naar
 * beneden op 0,5 (H1.1: de bakken passen óp de doos); Wi = Wi van de doos; Hi = hb − t (hb is het karton van de wand B).
 * `o` is het hele ontwerp (niet het ontwerp gezien vanuit een zwenkbak).
 */
export function zwenkBak(o: Ontwerp): { Li: number; Wi: number; Hi: number } {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const doos = bouwBak(waarde(o, "Li"), waarde(o, "Wi"), waarde(o, "Hi"), t, P);
  const hb = o.modulair?.zwenk?.hb ?? ZWENK.hb;
  return { Li: rondKarton((doos.bekleed.lengte - ZWENK.c) / 2 - 2 * P - 2 * t, "in"), Wi: waarde(o, "Wi"), Hi: hb - t };
}

export const ZWENKDOOS: Vorm = {
  rompen: "zwenk",
  inResultaat: (r) => !!r.modulair?.zwenk,
  // ZN1 (0.9.6): de doos (`modulair.ruimte`, het segment "bak") en de twee bakken erop; 27.35, GG1, GG2 (0.9.12): de
  // bakken van de boom, in haar volgorde (de standaard: zwenkLinks en zwenkRechts)
  rompNamen: (o, segment) => [segment, ...bakNamen(opbouwVan(o))],
  // 27.35, BO3, FA20 (0.9.12): een nieuwe Zwenkdoos van de kaart begint met boren; de kaart zelf (ZWENK_KAART) en een bestand krijgen het veld niet
  nieuweKaart: (o) => (o.modulair ? { ...o, modulair: { ...o.modulair, zwenk: { ...o.modulair.zwenk, gaten: "boren" } } } : o),
  // ZN1; 27.35, OB5 (0.9.12): de maten uit de ouder en de plaats (de standaard: `zwenkBak`)
  eigenMaat: (o, romp) => rompMaat(o, romp),
  // 27.35, ET3 (0.9.12): de dichte wanden uit de boom (de standaard: de voorwand en de achterwand van elke romp)
  dichteWanden,
  naadWanden,
  soortSleutel,
  ietsOpRand,
  // 27.35, FA23 (0.9.12): in een romp op de rand van een opbouw mag een vak 1 : 10 zijn
  vakregels: rompVakregels,
  // 27.35, AT1 (0.9.12): de bakjes van een trap zijn gelijk: wat in het ene komt, komt in elk bakje
  gelijkeInhoud: (o, romp) => trapLeden(opbouwVan(o), romp),
  etiketBedekt: (o, romp) => etiketBedekt(o, romp ?? BASIS.zwenk.segment),
  // 27.35, VG1, BN3 (0.9.12): de kap gaat altijd eerst open; haar schuif heet "Kap voor" of "Kap achter"
  eerstOpen: (r) => { const kap = r.modulair?.zwenk?.kap; return kap ? [...kap.schalen.map((s) => s.scharnier), ...(kap.handvat ? [kap.handvat.scharnier] : [])] : []; },
  rompVanScharnier: (o, id) => { const romp = /^(.+)\.kap$/.exec(id)?.[1]; return romp !== undefined && opbouwVan(o).knopen[romp]?.soort === "schaal" ? romp : undefined; },
  // 27.35, BD7, AT1 (0.9.12): één schuif beweegt alle bakjes van een trap: zij heet "Trap"
  schuifRomp: (o, id) => (trapVan(opbouwVan(o), id.split(".")[0]!) !== undefined ? { sleutel: "box.opbouwb.trap" } : undefined),
  rompPlaatsen: (r) => [...(r.modulair?.zwenk?.bakken ?? []), ...(r.modulair?.zwenk?.anderen ?? []), ...(r.modulair?.zwenk?.onder ? [r.modulair.zwenk.onder] : [])],
  // 27.31, SI2; 27.35, OB8 (0.9.12): de voetjes staan onder de eerste romp
  grondplaat,
  // 27.31; 27.35, GG2, HB9 (0.9.12): de titel van de romp, of een naam uit haar plaats en haar koppeling
  rompNaam: rompNaamVan,
  // V552, V554: twee gelijke zwenkbakken zijn één soort (× 2)
  gelijkeRompen: "onderdeel.zwenkBak",
  // 27.35, HB9 (0.9.12): de bakken van een hogere laag met hun laag; OB8: de voetjes heten naar de romp eronder
  groepNaam,
  rompVanBlok: (o, code) => (code === "VJ" ? opbouwVan(o).onder : undefined),
  // V592; 27.35, HB9 (0.9.12): de codes van een opbouw (HVZM1, SKZM1) zijn breder dan de kolom van het controleblok
  codesMeten: heeftOpbouw,
  // 27.31 (ZR, Z); 27.35, FA3 (0.9.12): de letters van de andere rompen van de opbouw
  letters: LETTER_NAMEN as Vorm["letters"] & {},
  // (27.35: ook de rompen zonder armen op de rand: wat erin zit, wordt ook met de zwenkbakken dicht getoetst; OB8: ook de lades van de romp onder de doos)
  zwenkendeBakken: (r) => [...(r.modulair?.zwenk?.bakken ?? []), ...(r.modulair?.zwenk?.anderen ?? []), ...(r.modulair?.zwenk?.onder ? [r.modulair.zwenk.onder] : [])],
  // H27.31, ZN2, DI1, V602 (0.9.6, stap E): een arm: drie platen grijsbord op elkaar lijmen
  lagenUitleg: (onderdeel) => (isStripDeel(onderdeel) ? "huitleg.stripLagen" : isArmDeel(onderdeel) ? "huitleg.armLagen" : isNokDeel(onderdeel) ? "huitleg.nokLagen" : undefined),
  gatenUitleg(r, onderdeel) {
    const plan = r.modulair?.zwenk;
    // 27.35, BO15, B13 (0.9.12): bij boren zijn de gaten er al vóór het bouwen: geen stap "aftekenen en prikken"
    if (!plan?.bakken.length || plan.gaten === "boren") return undefined;
    // 27.35, KL1, KL2: een romp zonder armen (vast of los op de rand) die zelf niets draagt, heeft geen gaten
    const romp = (r.modulair?.rompDelen ?? []).find((d) => d.id === onderdeel)?.romp;
    if ((plan.anderen ?? []).some((a) => a.romp === romp) && !plan.bakken.some((b) => b.maten?.ouder === romp)) return undefined;
    // 27.35, AK7 (0.9.12): de gaten van de armstellen bij dit onderdeel; een ander aantal lagen of één zwenkbak: een eigen zin
    const alle = bakkenBij(r, onderdeel);
    if (!alle.length || isNokDeel(onderdeel)) return undefined;
    // 27.35, HB7, AT6 (0.9.12, fase E): een strip van een trap heeft een gat per romp; AT2, AT5: per trap twee gaten in elke wand
    const strip = isStripDeel(onderdeel) ? plan.trappen?.find((t) => alle.some((b) => t.rompen.includes(b.romp))) : undefined;
    if (strip) return { sleutel: "huitleg.splitpengat.strip", waarden: { d: maatLijst(gatenBij(r, onderdeel)), n: String(strip.strips[0]!.punten.length) } };
    const bakken = alle.filter((b) => !b.trap);
    // (gelijke bakken: de gaten van één ervan; op de doos: alle bakken op de doos)
    const opOuder = onderdeel === "bak" ? bakken : bakken.filter((b) => b.maten?.ouder === (romp ?? "") || b.romp === romp);
    const trapParen = new Set(alle.flatMap((b) => (b.trap ? [b.romp === romp ? `${b.trap.armstel}.zelf` : b.trap.armstel] : []))).size;
    const perWand = opOuder.reduce((n, b) => n + b.armen.length / 2, 0) + 2 * trapParen;
    if (trapParen || (onderdeel !== "bak" && !isArmDeel(onderdeel) && perWand > 2)) return { sleutel: "huitleg.splitpengat.doosAantal", waarden: { d: maatLijst(gatenBij(r, onderdeel)), n: String(perWand) } };
    const wat = isArmDeel(onderdeel) ? ((bakken[0]?.armen[0]?.blokken.length ?? 3) === 3 ? "arm" : "armLagen") : onderdeel === "bak" ? (perWand === 4 ? "doos" : "doosAantal") : plan.bakken.length === 1 ? "bakEen" : "bak";
    return { sleutel: `huitleg.splitpengat.${wat}`, waarden: { d: maatLijst(gatenBij(r, onderdeel)), ...(wat === "doosAantal" ? { n: String(perWand) } : {}) } };
  },
  // (27.35, HB3, BO6: met een samenvoeging het aantal van die stap; bij boren de regel met doorsnee en been)
  splitpen: splitpenVan,
  // 27.35, HB6 (0.9.12): een helft van de kap is bij het bekleden nog los: binnen bekleden op haar dak
  opKop: isKaphelft,
  // 27.35, SA1, N54 (0.9.12): de vellen van de kap liggen elk op één plaat van een helft
  schaalVlak: isKapVlak,
  // 27.35, HB3, HB5, HB9, BO14–BO17 (0.9.12): de stappen van de opbouw en van de werkwijze boren
  stappen: schikStappen,
  stapNodig,
  // 27.31 (de bouwvolgorde); 27.35, BO16 (0.9.12): de notities bij een stap van een losse romp
  rompNotities,
  // 27.35, BO7, BO8 (0.9.12): bij de werkwijze boren: de boorgaten per kartondeel, uit de draaipunten
  boorgaten,
  // V609: 24 gelijke lagen van de armen (ZA) lieten geen code vrij (BC39)
  eenKeerOpTafel: "altijd",
  maatNamen: { hb: "box.zwenk.hb", splitpen: "box.zwenk.splitpen" },
  binnenGroep: "box.romp.doos",
  // ZN2 (0.9.6, stap D; V580): de doos te kort of te laag voor de armen
  kaderMelding: /^zwenk-zwenk(Lengte|Hoogte)/,
  // H27.31, ZN4 (0.9.6, stap E; V601): wat recht omhoog uit zijn vak gaat (een inzet), blijft in de beelden liggen. De inzet
  // in de doos gaat anders door de rand van de open zwenkbakken, en een inzet in een zwenkbak zweeft erboven
  openStand: (r, stand) => ({ ...stand, lades: { ...stand.lades, ...Object.fromEntries((r.lades ?? []).filter((l) => l.richting[1] > 0).map((l) => [l.id, 0])) } }),
};
