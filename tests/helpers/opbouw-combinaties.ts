// 27.35 (0.9.12, fase E): combinaties van de onderdelen van de opbouw die apart gebouwd zijn (lagen, een romp onder de doos, de
// trap), als proefontwerpen voor opbouw-combinaties.test.ts en opbouw-combinaties.zwaar.test.ts.
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { ladeRijen, zetEronder } from "../../src/boxbuilder/vormen/zwenk/eronder";
import { metOpbouw, opbouwVan, STANDAARD_OPBOUW, type Armstel, type Knoop, type Opbouw, type Zone } from "../../src/boxbuilder/vormen/zwenk/opbouw";
import { doos1, doos4, doos5, metLagen, metMaten, proefstukTrap, uitneembaar } from "../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

/** Het ontwerp met een andere boom. */
export function metBoom(o: Ontwerp, wijzig: (ob: Opbouw) => void): Ontwerp {
  const ob = structuredClone(opbouwVan(o)) as Opbouw;
  wijzig(ob);
  return metOpbouw(o, ob);
}
const knoop = (op: Zone, koppeling: Knoop["koppeling"], rest: Partial<Knoop> = {}): Knoop => ({ ...rest, plaats: { op }, koppeling });
const aan = (armstel: string): Knoop["koppeling"] => ({ soort: "zwenk", armstel });
const VAST = { soort: "vast" } as const;
const LOS = { soort: "los" } as const;
const kettingen = (...namen: string[]): Record<string, Armstel> => Object.fromEntries(namen.map((n) => [n, { soort: "ketting", breedte: 12 }]));
const doos = (Li: number, ob: Opbouw, Hi = 50, hb = 40): Ontwerp => metMaten({ Li, Wi: 120, Hi, hb }, ob);
/** n bakjes van een trap op een romp (ontbreekt: de doos): r11, r12, … aan het armstel a9. */
const bakjes = (n: number, ouder?: string): Record<string, Knoop> => Object.fromEntries(Array.from({ length: n }, (_, i) => [`r${i + 11}`, knoop("heleRand", aan("a9"), { ...(ouder ? { ouder } : {}), maten: { Hi: 28 } })]));
const TRAP: Record<string, Armstel> = { a9: { soort: "trap" } };
/** Zonder boren: aftekenen en prikken. */
function prikken(o: Ontwerp): Ontwerp {
  const uit = structuredClone(o);
  delete uit.modulair!.zwenk!.gaten;
  return uit;
}
/** Andere hoogten Hi van een paar rompen. */
const metHi = (o: Ontwerp, hoogten: Record<string, number>): Ontwerp => metBoom(o, (ob) => { for (const [n, Hi] of Object.entries(hoogten)) ob.knopen[n]!.maten = { ...ob.knopen[n]!.maten, Hi }; });
/** Doos 5 met vier rijen lades in haar ladekast; `Hi`: haar hoogte. */
function vierRijen(Hi?: number): Ontwerp {
  const o = structuredClone(doos5());
  const onder = opbouwVan(o).onder!;
  o.modulair!.rompen![onder] = { ruimte: ladeRijen(4) };
  return Hi === undefined ? o : metHi(o, { [onder]: Hi });
}
const middenTrap = (Hi?: number): Opbouw => ({ knopen: { ...structuredClone(STANDAARD_OPBOUW.knopen), r9: knoop("midden", VAST, { maten: { Li: 230, ...(Hi ? { Hi } : {}) } }), ...bakjes(2, "r9") }, armstellen: { ...kettingen("a1", "a2"), ...TRAP } });
const losLinks = (midden: boolean): Opbouw => ({ knopen: { ...(midden ? { r5: knoop("midden", VAST) } : {}), zwenkLinks: knoop("links", LOS), zwenkRechts: knoop("rechts", aan("a1")), r1: knoop("heleRand", aan("a2"), { ouder: "zwenkRechts" }) }, armstellen: kettingen("a1", "a2") });
const opLinks = (koppeling: Knoop["koppeling"]): Opbouw => ({ knopen: { zwenkLinks: knoop("links", koppeling), zwenkRechts: knoop("rechts", aan("a1")), r1: knoop("heleRand", aan("a2"), { ouder: "zwenkLinks" }) }, armstellen: kettingen("a1", "a2") });
const metT = (o: Ontwerp, t: number): Ontwerp => ({ ...o, instellingen: { ...o.instellingen, t } });

// ---- fase F: de kap
const schaalOp = (rand: "voor" | "achter"): Knoop => ({ soort: "schaal", plaats: { rand }, koppeling: { soort: "scharnier" } });
const KAP: Opbouw["knopen"] = { r21: schaalOp("voor"), r22: schaalOp("achter") };
/** Een doos van 300 × 180 × 60 met een kap over deze rompen. */
const metKap = (knopen: Opbouw["knopen"], rest: Omit<Opbouw, "knopen"> = {}): Ontwerp => metMaten({ Li: 300, Wi: 180, Hi: 60, hb: 40 }, { ...rest, knopen: { ...knopen, ...KAP } });
const MIDDEN: Opbouw["knopen"] = { r1: knoop("midden", VAST), r2: knoop("links", LOS), r3: knoop("rechts", LOS) };
const metVoetjes = (o: Ontwerp): Ontwerp => ({ ...o, modulair: { ...o.modulair!, voetjes: { soort: "blokjes" } } });
const metBeen = (o: Ontwerp, been: number): Ontwerp => ({ ...o, modulair: { ...o.modulair!, zwenk: { ...o.modulair!.zwenk!, been } } });
/** Twee lagen zwenkbakken op een vaste bak met een kap erover (FA32: geweigerd). */
const lagenOnderKap = (): Ontwerp => metKap(metLagen({ knopen: { r8: knoop("heleRand", VAST), zwenkLinks: knoop("links", aan("a1"), { ouder: "r8" }), zwenkRechts: knoop("rechts", aan("a2"), { ouder: "r8" }) }, armstellen: kettingen("a1", "a2") }, 1).knopen, { armstellen: kettingen("a1", "a2", "a3", "a4"), kap: { handvat: true } });
/** FA32: een vaste of een losse bak op de doos onder een kap: geweigerd (`kapBak`), de kap wordt niet gebouwd. */
export const KAP_GEWEIGERD: { naam: string; maak: () => Ontwerp }[] = [
  { naam: "een middenbak tussen twee losse rompen, met een ladevak eronder", maak: () => zetEronder(metKap(MIDDEN, { kap: { handvat: true } }), "ladevak") },
  { naam: "een middenbak tussen twee losse rompen, met een ladekast eronder", maak: () => zetEronder(metKap(MIDDEN), "ladekast") },
  { naam: "een vaste middenbak", maak: () => metKap({ r1: knoop("midden", VAST) }) },
  { naam: "een losse romp op de hele rand", maak: () => metKap({ r1: knoop("heleRand", LOS) }, { kap: { handvat: true } }) },
  { naam: "een vaste romp op de hele rand", maak: () => metKap({ r1: knoop("heleRand", VAST) }) },
  { naam: "twee lagen zwenkbakken op een vaste bak", maak: lagenOnderKap },
  { naam: "een middenbak tussen twee losse rompen, met voetjes", maak: () => metVoetjes(metKap(MIDDEN)) },
  { naam: "een losse middenbak, karton van 3 dik", maak: () => metT(metKap({ r1: knoop("midden", LOS) }, { kap: { handvat: true } }), 3) },
];
/** FA20, FA32, SA1–SA7: de kap met wat eronder en eraan kan: een trap, of niets op de rand. */
export const KAP_COMBINATIES: { naam: string; bakken: number; maak: () => Ontwerp }[] = [
  { naam: "een kap op een lege rand, met een ladevak eronder", bakken: 0, maak: () => zetEronder(metKap({}, { kap: { handvat: true } }), "ladevak") },
  { naam: "een kap op een lege rand, met een ladekast eronder", bakken: 0, maak: () => zetEronder(metKap({}), "ladekast") },
  { naam: "doos 1 met een ladevak eronder", bakken: 3, maak: () => zetEronder(doos1(), "ladevak") },
  { naam: "doos 1 met een ladekast eronder", bakken: 3, maak: () => zetEronder(doos1(), "ladekast") },
  { naam: "een kap met voetjes", bakken: 0, maak: () => metVoetjes(metKap({})) },
  { naam: "doos 1 met voetjes", bakken: 3, maak: () => metVoetjes(doos1()) },
  { naam: "doos 1 met een lint in plaats van pen en lus", bakken: 3, maak: () => metBoom(doos1(), (ob) => void (ob.kap = { sluiting: "lint", handvat: true })) },
  { naam: "doos 1 met één sluiting, zonder handvat", bakken: 3, maak: () => metBoom(doos1(), (ob) => void (ob.kap = { aantal: 1 })) },
  { naam: "doos 1 zonder stopnok", bakken: 3, maak: () => metBoom(doos1(), (ob) => void (ob.armstellen!.a1!.nok = false)) },
  { naam: "doos 1, karton van 1,5 dik", bakken: 3, maak: () => metT(doos1(), 1.5) },
  { naam: "doos 1, karton van 3 dik", bakken: 3, maak: () => metBeen(metT(doos1(), 3), 20) },
  { naam: "doos 1, aftekenen en prikken", bakken: 3, maak: () => prikken(doos1()) },
  { naam: "een kap op een lege rand, karton van 3 dik", bakken: 0, maak: () => metT(metKap({}, { kap: { handvat: true } }), 3) },
];

/** Elke combinatie wordt gebouwd; `bakken`: het aantal rompen dat zwenkt. */
export const COMBINATIES: { naam: string; bakken: number; maak: () => Ontwerp }[] = [
  { naam: "een trap op een doos met een ladekast eronder", bakken: 3, maak: () => zetEronder(proefstukTrap(), "ladekast") },
  { naam: "een trap van 4 bakjes op een doos met een ladevak eronder", bakken: 4, maak: () => zetEronder(doos(300, { knopen: bakjes(4), armstellen: TRAP }), "ladevak") },
  { naam: "een trap op een middenbak tussen twee zwenkbakken", bakken: 4, maak: () => doos(520, middenTrap(50), 60) },
  { naam: "een trap op een middenbak naast twee lagen, met een ladekast eronder", bakken: 6, maak: () => zetEronder(doos(560, metLagen(middenTrap(), 1, 0, 12), 60), "ladekast") },
  { naam: "een trap op een vaste bak op de hele rand", bakken: 3, maak: () => doos(300, { knopen: { r8: knoop("heleRand", VAST), ...bakjes(3, "r8") }, armstellen: TRAP }) },
  { naam: "een trap, karton van 3 dik", bakken: 3, maak: () => metT(doos(300, { knopen: bakjes(3), armstellen: TRAP }), 3) },
  { naam: "twee lagen zonder middenbak", bakken: 4, maak: () => doos(300, metLagen(STANDAARD_OPBOUW, 1)) },
  { naam: "een losse bak links met twee lagen rechts", bakken: 2, maak: () => doos(320, losLinks(false)) },
  { naam: "een losse bak links en een middenbak met twee lagen rechts", bakken: 2, maak: () => doos(360, losLinks(true)) },
  { naam: "een zwenkbak op een losse bak", bakken: 2, maak: () => doos(360, opLinks(LOS)) },
  { naam: "een zwenkbak op een vaste bak links", bakken: 2, maak: () => doos(360, opLinks(VAST)) },
  { naam: "twee lagen op een vaste bak op de hele rand", bakken: 4, maak: () => doos(300, metLagen({ knopen: { r8: knoop("heleRand", VAST), zwenkLinks: knoop("links", aan("a1"), { ouder: "r8" }), zwenkRechts: knoop("rechts", aan("a2"), { ouder: "r8" }) }, armstellen: kettingen("a1", "a2") }, 1, 0, 12)) },
  { naam: "doos 4 met laag 2 korter vastgezet", bakken: 4, maak: () => metBoom(doos4(), (ob) => { for (const n of ["r2", "r3"]) ob.knopen[n]!.maten = { Li: 110 }; }) },
  { naam: "doos 4 met laag 2 links korter vastgezet, rechts niet", bakken: 4, maak: () => metBoom(doos4(), (ob) => void (ob.knopen.r2!.maten = { Li: 110 })) },
  { naam: "doos 4 met laag 2 links los en smaller vastgezet (Wi 130)", bakken: 3, maak: () => metBoom(doos4(), (ob) => { ob.knopen.r2 = { ...ob.knopen.r2!, koppeling: LOS, maten: { Wi: 130 } }; delete ob.armstellen!.a3; }) },
  { naam: "drie lagen, aftekenen en prikken", bakken: 6, maak: () => prikken(doos(360, metLagen(STANDAARD_OPBOUW, 2))) },
  { naam: "doos 5, aftekenen en prikken", bakken: 6, maak: () => prikken(doos5()) },
  { naam: "het proefstuk op een ladevak, aftekenen en prikken", bakken: 3, maak: () => prikken(zetEronder(proefstukTrap(), "ladevak")) },
  { naam: "doos 4 met een middenbak lager dan laag 1", bakken: 4, maak: () => metHi(doos4(), { r1: 25 }) },
  { naam: "doos 4 met een middenbak lager dan laag 2", bakken: 4, maak: () => metHi(doos4(), { r1: 60 }) },
  { naam: "doos 4 met een lage middenbak en een losse bak daarop", bakken: 4, maak: () => metBoom(metHi(doos4(), { r1: 40 }), (ob) => void (ob.knopen.r9 = knoop("heleRand", LOS, { ouder: "r1" }))) },
  { naam: "doos 4 met laag 1 hoger dan laag 2", bakken: 4, maak: () => metHi(doos4(), { zwenkLinks: 60, zwenkRechts: 60 }) },
  { naam: "doos 4 met laag 2 hoger dan laag 1", bakken: 4, maak: () => metHi(doos4(), { r2: 60, r3: 60 }) },
  { naam: "doos 4 met links een andere hoogte dan rechts", bakken: 4, maak: () => metHi(doos4(), { zwenkLinks: 60 }) },
  { naam: "doos 5 met per laag een andere hoogte", bakken: 6, maak: () => metHi(doos5(), { zwenkLinks: 60, zwenkRechts: 60, r2: 45, r3: 45 }) },
  { naam: "doos 5 met een vierde rij lades, even hoog", bakken: 6, maak: () => vierRijen() },
  { naam: "doos 5 met een vierde rij lades, 170 hoog", bakken: 6, maak: () => vierRijen(170) },
  { naam: "doos 5 met per laag een ander armstel", bakken: 6, maak: () => metBoom(doos5(), (ob) => { ob.armstellen!.a1!.breedte = 10; ob.armstellen!.a3!.lagen = 3; ob.armstellen!.a5!.splitpen = 4; }) },
  { naam: "doos 5, karton van 1,5 dik", bakken: 6, maak: () => metT(doos5(), 1.5) },
  { naam: "uitneembaar met een ladevak eronder", bakken: 1, maak: () => zetEronder(uitneembaar(), "ladevak") },
  ...KAP_COMBINATIES,
];
