// N52 a, LO1 (V786; 0.9.7, stap C2; O-096-80): "Middendeel buiten bekleden" van de ladetoren. Een romp staat open voor de
// zijkant NC van het middendeel. Hij staat al zo ver open als zijn scharnier toelaat (90°, V551) en zit in de weg van het werk:
// N52 a zegt "dan dicht". Een beeld vóór het vel klapt de rompen dicht (over de open voorkant van het middendeel, dat op zijn
// rug ligt), een beeld erna klapt ze weer open. Geen DOM.
import { ROMP_SCHARNIER } from "../../kern/modulair/ladetoren";
import { draaiMat, omhulling, transformeer, type Blok3D, type Vec3 } from "../../kern/ruimte";
import { letterVan, nieuwBeeld, type Beeld } from "../../kern/instructie/handeling";
import { maal, middenVan, plus } from "../../kern/instructie/geometrie";
import { delenVan, zin, type ReceptContext } from "../../kern/instructie/recept";

export function rompenDicht(c: Pick<ReceptContext, "r" | "alle" | "stap">, beelden: Beeld[]): Beeld[] {
  const rompen = Object.values(ROMP_SCHARNIER).flatMap((id) => (c.r.scharnieren ?? []).filter((x) => x.id === id));
  // (een klep in een romp heeft haar eigen scharnier en staat niet in dat van de romp: zij hoort bij de romp waar zij in ligt)
  const los = c.alle.filter((b) => (c.r.scharnieren ?? []).some((x) => !rompen.includes(x) && x.blokken.includes(b.id)));
  const erin = new Map(rompen.flatMap((x) => {
    const h = omhulling(c.alle.filter((b) => x.blokken.includes(b.id)));
    return los.filter((b) => middenVan([b]).every((v, i) => v > h.min[i]! && v < h.max[i]!)).map((b): [string, typeof x] => [b.id, x]);
  }));
  // het vel op een zijkant: een plaat die dun is van links naar rechts, buiten de rompen
  const opZijkant = beelden.findIndex((b) => b.zin.sleutel === "beeld.velOpPlaat" && b.delen.some(({ blok }) => blok.code === b.zin.waarden?.plaat && !rompVan(blok) && blok.max[0] - blok.min[0] < Math.min(blok.max[1] - blok.min[1], blok.max[2] - blok.min[2])));
  if (opZijkant < 1) return beelden;
  const code = beelden[opZijkant]!.zin.waarden!.code;
  const hoort = (b: Beeld) => b.zin.vel === code || b.zin.waarden?.code === code;
  let [van, tot] = [opZijkant, opZijkant + 1];
  while (van > 0 && hoort(beelden[van - 1]!)) van--;
  while (tot < beelden.length && hoort(beelden[tot]!)) tot++;
  const vel = beelden.slice(van, tot);
  const open = (b: Beeld) => b.delen.map((d) => d.blok);
  const midden = open(vel[0]!).filter((b) => !rompVan(b) && b.materiaal === "karton");
  if (!midden.length || !open(vel[0]!).some(rompVan)) return beelden;
  // de as van elk scharnier: rechtop voor de voorrand van NC, met het papier ertussen; nu ligt het middendeel op zijn rug
  const ids = new Set(midden.map((b) => b.id));
  const voorrand = omhulling(c.alle.filter((b) => ids.has(b.id))).max[2];
  const M = new Map(rompen.map((x) => [x.id, draaiMat([x.punt[0], omhulling(midden).max[1] + x.punt[2] - voorrand, 0], [0, 0, 1], (Math.sign(x.punt[0]) * Math.PI) / 2)]));
  const sluit = (b: Blok3D): Blok3D => { const x = rompVan(b); return x ? transformeer(b, M.get(x.id)!) : b; };
  const klap = (dicht: boolean): Beeld => {
    const bij = dicht ? vel[0]! : vel.at(-1)!;
    const b = nieuwBeeld(c.stap.nummer, 0, {
      soort: "dichtklappen",
      camera: bij.camera,
      groep: bij.groep,
      zin: zin(dicht ? "beeld.rompenDicht" : "beeld.rompenOpen"),
      noemt: ["lid.ladetorenRompen"],
      delen: delenVan(open(bij).map((x) => (dicht ? sluit(x) : x)), (x) => (rompVan(x) ? "actie" : "rest")),
      // (het papier dat al op het middendeel zit; na het vel ook dat vel)
      papier: bij.papier.filter((q) => !q.geest && !(dicht && q.actie)).map(({ actie: _a, lijm: _l, ...q }) => { void _a; void _l; return { ...q, kaal: true }; }),
      ...(bij.papierVolgt ? { papierVolgt: true as const } : {}),
    });
    for (const x of rompen) {
      const los = open(bij).filter((q) => rompVan(q) === x && q.materiaal === "karton");
      if (!los.length) continue;
      const [uitgeklapt, erop] = [middenVan(los), middenVan(los.map(sluit))];
      const [begin, eind] = dicht ? [uitgeklapt, erop] : [erop, uitgeklapt];
      const buiten: Vec3 = [Math.sign(x.punt[0]) * 20, 20, 0];
      b.pijlen.push({ soort: "boog", van: begin, naar: eind, via: plus(maal(plus(begin, eind), 0.5), buiten) });
    }
    return b;
  };
  const metDicht = vel.map((b) => ({ ...b, delen: b.delen.map((d) => ({ ...d, blok: sluit(d.blok), ...(d.vol ? { vol: sluit(d.vol) } : {}) })) }));
  return [...beelden.slice(0, van), klap(true), ...metDicht, klap(false), ...beelden.slice(tot)].map((b, i) => ({ ...b, id: `${c.stap.nummer}${letterVan(i)}`, letter: letterVan(i) }));

  function rompVan(b: Blok3D) {
    return rompen.find((x) => [b.id, b.volgt].some((id) => id !== undefined && (x.blokken.includes(id) || erin.get(id) === x)));
  }
}
