// Hoofdstuk 9, AZ4 (plan 0.6): de bewegingsboom van de 3D-weergave (scharnieren, lades, los deksel) als losse
// functies, zonder renderer. De weergave bouwt er haar model mee; de test OS1 vergelijkt hem met standVan.
import * as THREE from "three";
import { matPunt, rechteHoeken, scharnierHoeken, type Blok3D, type Ladebeweging, type Scharnier, type Vec3 } from "../kern/ruimte";
import { GROEP_ARM } from "../kern/contract/vormen";
import { dekselMaten, dekselPlaats, losDeksel, type DekselMaten } from "../kern/stand";

export interface Boom {
  scharnierGroepen: Map<string, { groep: THREE.Group; s: Scharnier }>;
  ladeGroepen: Map<string, { groep: THREE.Group; tegen?: THREE.Group; l: Ladebeweging }>;
  /** Het losse deksel (geen scharnieren): draaipunt, afstand opzij en hoogte (uit de kern). */
  deksel: { groep: THREE.Group; midden: THREE.Vector3; opzij: number; hoogte: number; optil: number; ids: Set<string> };
  /** Zet een blok (een groep met zijn midden als positie) in de goede groep. */
  plaats: (b: Blok3D, deel: THREE.Object3D) => void;
}

/** Hoofdstuk 9: elk scharnier is een draaipunt (THREE.Group) op zijn as; ouders eerst. Lades schuiven als groep. */
export function maakBoom(model: THREE.Group, deksel: THREE.Group, blokken: Blok3D[], beweging?: { scharnieren?: Scharnier[]; lades?: Ladebeweging[] }): Boom {
  const scharnierGroepen = new Map<string, { groep: THREE.Group; s: Scharnier }>();
  const ladeGroepen = new Map<string, { groep: THREE.Group; tegen?: THREE.Group; l: Ladebeweging }>();
  const scharnieren = beweging?.scharnieren ?? [];
  const blokNaarScharnier = new Map<string, Scharnier>();
  const gedaan = new Set<string>();
  while (gedaan.size < scharnieren.length) {
    const volgende = scharnieren.find((s) => !gedaan.has(s.id) && (!s.ouder || gedaan.has(s.ouder)));
    if (!volgende) break;
    gedaan.add(volgende.id);
    const groep = new THREE.Group();
    groep.name = `scharnier:${volgende.id}`;
    const ouder = volgende.ouder ? scharnierGroepen.get(volgende.ouder) : undefined;
    const basis = ouder ? ouder.s.punt : [0, 0, 0];
    groep.position.set(volgende.punt[0] - basis[0]!, volgende.punt[1] - basis[1]!, volgende.punt[2] - basis[2]!);
    (ouder ? ouder.groep : model).add(groep);
    scharnierGroepen.set(volgende.id, { groep, s: volgende });
    for (const b of volgende.blokken) blokNaarScharnier.set(b, volgende);
  }
  const blokNaarLade = new Map<string, THREE.Group>();
  const ladeInScharnier = new Map<string, Scharnier>();
  const lades = beweging?.lades ?? [];
  // LN2, V469 (0.9.5): een lade in een losse bak (`naBak`) hangt onder de groep van de bak: haar verschuiving stapelt op
  // die van de bak, zoals in standMatrices. Daarom eerst de andere bewegingen, dan de lades met `naBak`.
  for (const l of [...lades.filter((x) => !x.naBak), ...lades.filter((x) => x.naBak)]) {
    // 27.31, RP3 (b), LO2 (0.9.6, V518): een lade in een scharnier (de romp van de ladetoren) hangt onder de groep van
    // dat scharnier: zij schuift in de assen van haar romp en draait met de romp mee, zoals in standMatrices
    const inScharnier = l.inScharnier ? scharnierGroepen.get(l.inScharnier) : undefined;
    if (inScharnier) for (const b of l.blokken) ladeInScharnier.set(b, inScharnier.s);
    // LN2 met RP3 (b) (herstel na de controle): een lade in een losse bak in een romp hangt onder de groep van de bak (die
    // zelf onder het scharnier van de romp hangt): zij gaat eerst met de bak mee omhoog, zoals in standMatrices
    const ouder = (l.naBak ? ladeGroepen.get(l.naBak)?.groep : undefined) ?? inScharnier?.groep ?? model;
    const groep = new THREE.Group();
    groep.name = `lade:${l.id}`;
    ouder.add(groep);
    for (const b of l.blokken) blokNaarLade.set(b, groep);
    // 8.6 (D7): de tweede kap schuift dezelfde afstand de andere kant op
    let tegen: THREE.Group | undefined;
    if (l.tegen?.length) {
      tegen = new THREE.Group();
      tegen.name = `lade:${l.id}:tegen`;
      ouder.add(tegen);
      for (const b of l.tegen) blokNaarLade.set(b, tegen);
    }
    ladeGroepen.set(l.id, tegen ? { groep, tegen, l } : { groep, l });
  }
  // AZ4: het losse deksel uit de kern (zelfde draaipunt en afstand als het voorblad)
  const r = { blokken, ...(beweging?.scharnieren ? { scharnieren: beweging.scharnieren } : {}), ...(beweging?.lades ? { lades: beweging.lades } : {}) };
  const maten = dekselMaten(r);
  const ids = new Set(losDeksel(r));
  const midden = new THREE.Vector3(...(maten?.midden ?? [0, 0, 0]));
  const plaats = (b: Blok3D, deel: THREE.Object3D) => {
    const scharnier = blokNaarScharnier.get(b.volgt ?? b.id);
    const lade = blokNaarLade.get(b.volgt ?? b.id);
    const ladeScharnier = ladeInScharnier.get(b.volgt ?? b.id);
    if (lade && ladeScharnier) {
      // RP3 (b): de groep van de lade ligt in de groep van het scharnier (oorsprong = het punt van de as)
      deel.position.sub(new THREE.Vector3(...ladeScharnier.punt));
      lade.add(deel);
    } else if (scharnier) {
      deel.position.sub(new THREE.Vector3(...scharnier.punt));
      scharnierGroepen.get(scharnier.id)!.groep.add(deel);
    } else if (lade) {
      lade.add(deel);
    } else if (ids.has(b.volgt ?? b.id)) {
      deel.position.sub(midden);
      deksel.add(deel);
    } else {
      model.add(deel);
    }
  };
  return { scharnierGroepen, ladeGroepen, deksel: { groep: deksel, midden, opzij: maten?.opzij ?? 0, hoogte: maten?.hoogte ?? 0, optil: maten?.optil ?? 0, ids }, plaats };
}

/** Hoofdstuk 9: schuif "open – dicht"; SZ5: met een vaste hoek (radialen) staat elke klep op die hoek. */
export function zetScharnieren(boom: Pick<Boom, "scharnierGroepen">, stand: number, vasteHoek: number | null = null, per?: Record<string, number>): void {
  const hoeken = scharnierHoeken([...boom.scharnierGroepen.values()].map((x) => x.s), stand);
  // AZ4, MR29: de stand per scharnier uit standBij (eerst het deksel, dan de kleppen van modules), zoals standMatrices
  for (const [id, f] of Object.entries(per ?? {})) {
    const s = boom.scharnierGroepen.get(id)?.s;
    if (s) hoeken[id] = s.hoek * f;
  }
  const lijst = [...boom.scharnierGroepen.values()].map((x) => x.s);
  const vrij = Object.fromEntries(lijst.map((s) => [s.id, vasteHoek !== null ? Math.sign(s.hoek) * Math.min(Math.abs(s.hoek), vasteHoek) : (hoeken[s.id] ?? 0)]));
  // 27.31, RP3 (c), ZN4 (0.9.6, V518): een recht scharnier heeft altijd min de hoek van zijn ouder, zoals standMatrices
  const eind = rechteHoeken(lijst, vrij);
  for (const { groep, s } of boom.scharnierGroepen.values()) {
    groep.setRotationFromAxisAngle(new THREE.Vector3(...s.as), eind[s.id] ?? 0);
  }
}

/** Hoofdstuk 9: een lade schuift uit (0 = dicht, 1 = uit). */
export function zetLadeGroep(x: { groep: THREE.Group; tegen?: THREE.Group; l: Ladebeweging }, stand: number): void {
  x.groep.position.set(...(x.l.richting.map((r) => r * x.l.afstand * stand) as [number, number, number]));
  x.tegen?.position.set(...(x.l.richting.map((r) => -r * x.l.afstand * stand) as [number, number, number]));
}

/** DW4, TK9: het losse deksel bij stand f (0 … 1), met de plaats en de hoek uit de kern (dekselPlaats). */
export function zetDekselGroep(d: Boom["deksel"], f: number): void {
  const m: DekselMaten = { midden: [d.midden.x, d.midden.y, d.midden.z], opzij: d.opzij, hoogte: d.hoogte, optil: d.optil };
  const { plaats, hoek } = dekselPlaats(m, f);
  d.groep.position.set(...plaats);
  d.groep.rotation.z = hoek;
}

/**
 * ZN2 (0.9.6, stap D; V577): een arm van de zwenkniveaus staat schuin: 3D tekent zijn echte doos (`vorm`, AZ7), niet de
 * omvattende doos: haar maat, haar midden in de wereld en haar draaiing (dichte stand). Alleen de armen: elk ander blok
 * (ook een ander blok met een vorm) blijft zoals het was: null (G22).
 */
export function eigenDoos(b: Blok3D): { maat: Vec3; midden: Vec3; draai: THREE.Quaternion } | null {
  const v = b.vorm;
  if (!v || b.groep !== GROEP_ARM || v.prisma) return null;
  const m = v.matrix;
  return {
    maat: [v.max[0] - v.min[0], v.max[1] - v.min[1], v.max[2] - v.min[2]],
    midden: matPunt(m, [(v.min[0] + v.max[0]) / 2, (v.min[1] + v.max[1]) / 2, (v.min[2] + v.max[2]) / 2]),
    draai: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(m[0], m[1], m[2], 0, m[4], m[5], m[6], 0, m[8], m[9], m[10], 0, 0, 0, 0, 1)),
  };
}
