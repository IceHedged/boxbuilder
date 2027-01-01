// H27, 27.35 FA36 (0.9.12): de beelden van de stroken linnen onder een vaste bak met een handvat. De doos ligt op haar lange achterwand en de
// lezer kijkt door haar bodem naar binnen (die is laag afgesneden): zo zijn de wand en de onderkant van de bak allebei te zien.
// (a) De strook met lijm in de hoek; (b) aandrukken. Eén handeling per beeld (H25). Geen DOM. Alle maten in mm.
import type { Beeld, BeeldDeel } from "../../kern/instructie/handeling";
import { maal, middenVan, plus, verplaats } from "../../kern/instructie/geometrie";
import { Beelden, delenVan, g, naamOpTekening, zijvlakMet, zin, type ReceptContext } from "../../kern/instructie/recept";
import { draaiMat, omhulling, schuifMat, transformeer, type Blok3D, type Vec3 } from "../../kern/ruimte";
import { inLinnen } from "./handleiding-kap";
import { zichtbareKoppen } from "./handleiding-pennen";
import { hoekenVan } from "./hoekstap";

/** De strook hangt zo ver van de hoek: vooral naar de lezer toe (in de schuine tekening lijkt schuin omhoog anders een schuif langs de wand). */
const WEG: Vec3 = [0, 6, 34];
/** KH5a: zo hoog blijft de bodem van de doos staan. */
const REST = 6;

/** FA36: de twee beelden; "× 2": dezelfde handeling aan de andere lange wand (en onder een gelijke bak). */
export function hoekBeelden(c: ReceptContext): Beeld[] {
  const uit = new Beelden(c, c.stap.id);
  const hoeken = hoekenVan(c.r, c.stap.vlak);
  // (de strook achter: de doos ligt op die wand)
  const sch = (c.r.linnenScharnieren ?? []).find((x) => x.id === hoeken[0]?.stroken[1]);
  if (!sch) return uit.lijst;
  const zicht = new Set(c.stap.zichtbaar);
  const ander = new Set(c.stap.nieuw);
  const mijn = new Set(sch.stroken.map((b) => b.id));
  // (een lage inzet of een plateau staat anders voor de hoek)
  const eronder = new Set(hoeken.flatMap((h) => h.eronder ?? []));
  const staand = c.alle.filter((b) => zicht.has(b.id) && !eronder.has(b.id) && (!ander.has(b.id) || mijn.has(b.id)));
  const alles = [...staand, ...zichtbareKoppen(c, staand)];
  const Q = draaiMat([0, 0, 0], [1, 0, 0], -Math.PI / 2);
  // (de bodem van de ouder, en de romp onder de doos (OB8), zijn laag afgesneden op hun eigen assen: hun zijvlakken houden zo hun papier)
  const ouder = hoeken[0]!.ouder;
  const grond = staand.find((b) => b.id === (c.r.blokken.some((x) => x.id === `${ouder}~A`) ? `${ouder}~A` : "A"))!;
  const onder = ouder === "bak" ? c.r.modulair?.zwenk?.onder?.voor : undefined;
  const weg = new Set(staand.filter((b) => b === grond || (onder !== undefined && (b.volgt ?? b.id).startsWith(onder))).map((b) => b.id));
  const hoog = Math.min(...staand.filter((b) => weg.has(b.id)).map((b) => b.min[2])) + REST;
  const gedraaid = alles.map((b) => transformeer(b, Q));
  const laag = schuifMat([0, -omhulling(gedraaid).min[1], 0]);
  const liggend = gedraaid.map((b) => transformeer(b, laag));
  const linnen = liggend.filter((b) => mijn.has(b.id));
  const doos = liggend.filter((b) => !mijn.has(b.id));
  const [opWand, onderBak] = sch.stroken.map((s) => linnen.find((b) => b.id === s.id)!) as [Blok3D, Blok3D];
  const [wand, bodem] = sch.platen.map((id) => doos.find((b) => b.id === id)!) as [Blok3D, Blok3D];
  // de wand ligt onder (+y), de onderkant van de bak staat erachter (+z, naar de lezer)
  const [nw, nb]: [Vec3, Vec3] = [[0, 1, 0], [0, 0, 1]];
  const boven = verplaats(linnen, WEG);
  const opLiggend = (b: Blok3D) => transformeer(transformeer(b, Q), laag);
  const heel = new Map(staand.map((b) => [b.id, b]));
  const open = (l: BeeldDeel[]) => l.flatMap((d): BeeldDeel[] => {
    const b = weg.has(d.blok.id) ? heel.get(d.blok.id)! : undefined;
    if (!b || b.max[2] <= hoog) return [d];
    return b.min[2] >= hoog || b.prisma ? [] : [{ ...d, vol: d.blok, blok: opLiggend({ ...b, max: [b.max[0], b.max[1], hoog] }), doorsnede: true }];
  });
  // (koos de gebruiker papier voor de stroken, dan geeft het recept hun kleur)
  const inSoort = (l: BeeldDeel[]) => (hoeken[0]!.soort === "linnen" ? inLinnen(c, l, mijn) : l);
  const keer = { soort: "herhaal" as const, tekst: `× ${2 * hoeken.length}` };
  const rol = (b: Blok3D) => (b === wand || b === bodem ? "gastheer" : "rest");
  const a = uit.voeg({
    soort: "lijmen",
    zin: zin("beeld.hoekLinnenLijm", { wand: naamOpTekening(c.alle, wand.id), bodem: naamOpTekening(c.alle, bodem.id), k: g(hoeken[0]!.kant) }),
    noemt: ["rolkort.strook"],
    delen: inSoort([...open(delenVan(doos, rol)), ...delenVan(boven, () => "actie")]),
    symbolen: [{ soort: "lijm" }, keer],
  });
  for (const [blok, op, n] of [[wand, opWand, nw], [bodem, onderBak, nb]] as const) {
    const index = zijvlakMet(blok, n);
    if (index === undefined) continue;
    const { min, max } = op;
    const [y, z] = [blok.max[1], blok.max[2]];
    a.doel = [...(a.doel ?? []), { blok: blok.id, index }];
    a.lijm.push({ blok: blok.id, index, punten: n === nw ? [[min[0], y, min[2]], [max[0], y, min[2]], [max[0], y, max[2]], [min[0], y, max[2]]] : [[min[0], min[1], z], [max[0], min[1], z], [max[0], max[1], z], [min[0], max[1], z]] });
  }
  const m = middenVan(linnen);
  a.beweging = { actie: linnen.map((b) => b.id), richting: maal(WEG, -1 / Math.hypot(...WEG)), afstand: Math.hypot(...WEG), begin: plus(m, WEG), eind: m };
  a.pijlen.push({ soort: "recht", van: plus(m, WEG), naar: m, vast: "begin" });
  const x = opWand.max[0];
  a.maten.push({ van: [x, opWand.max[1], opWand.min[2]], naar: [x, opWand.max[1], opWand.max[2]], waarde: hoeken[0]!.kant, naam: "k", hoofd: true, opzij: [1, 0, 0] });
  a.maten.push({ van: [x, onderBak.min[1], onderBak.max[2]], naar: [x, onderBak.max[1], onderBak.max[2]], waarde: hoeken[0]!.kant, naam: "k", opzij: [1, 0, 0] });
  const b = uit.voeg({
    soort: "aandrukken",
    zin: zin("beeld.hoekLinnenAan"),
    noemt: ["rolkort.strook"],
    delen: inSoort([...open(delenVan(doos, rol)), ...delenVan(linnen, () => "actie")]),
    symbolen: [{ soort: "aandrukken" }, keer],
  });
  const l = (x - opWand.min[0]) * 0.2;
  for (const q of [plus(middenVan([opWand]), [0, 1, 0]), plus(middenVan([onderBak]), [0, 0, 1])]) b.pijlen.push({ soort: "zigzag", van: plus(q, [-l, 0, 0]), naar: plus(q, [l, 0, 0]) });
  for (const y of [a, b]) {
    y.actieNaam = { sleutel: "rolkort.strook" };
    y.kijkOp = nb;
    y.inBak = true;
    y.snijTotZicht = "gedraaid";
  }
  return uit.lijst;
}
