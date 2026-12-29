// H25.4 (plan 0.8, WS1–WS5): de werkstukstaat per stap. Welke delen bestaan en welke zijvlakken bekleed zijn, met
// welk papier. Eén bron (WS2): na een bekleedstap van vlak v zijn de zijvlakken van vlakIndexen(v) bekleed met het
// papier van v; na een scharnierstap zijn de stroken linnen; na de sluitingstap bestaan pen, lus en lipje. Geen DOM.
import { GROEP_FOLIE } from "../modulair/module/venster";
import { GROEP_VULLING } from "../modulair/module/klep";
import { linnenRanden, maanRanden, metMaanRanden } from "../modulair/maanrand";
import { GROEP_VOETJE } from "../modulair/sier";
import { GROEP_ACRYL } from "../modulair/module/acrylspiegel";
import { GROEP_KNOP, GROEP_LIPJE, GROEP_LUS } from "../modulair/modules";
import type { Bekledingsvlak } from "../bekleding/vlakken";
import { toewijzing } from "../bekleding/toewijzing";
import { handleidingBlokken, handleidingVlakken, type HStap } from "../handleiding";
import type { Ontwerp } from "../ontwerp";
import { herzien } from "../herzien";
import { onderdelenVan } from "../onderdelen";
import { lusjeBlokken, sluitingBlokken } from "../sluiting3d";
import type { TemplateResultaat } from "../templates";
import { MIDDEN_LADE } from "../../vormen/ladetoren/regels";
import { losseRompen } from "../modulair/romp-los";
import { matPunt, vormVan, type Blok3D, type Mat, type Vec3 } from "../ruimte";
import { vouwkartonVan } from "../vouwkarton";
import { vlakIndexen, vlakkenVan, type Vlak3 } from "../zicht";
import type { Beeld, BeeldPapier, Materiaal } from "./handeling";
import { normaalVan, vlakkenEenKeer } from "./raster";

export interface Staat {
  /** De staat ná deze stap (0 = vóór stap 1). */
  na: number;
  /** De blokken die bestaan (gesneden en gebouwd of gelijmd). */
  blokken: Set<string>;
  /** WS1: per zijvlak ("blok#index") het materiaal; ontbreekt = karton. */
  materiaal: Map<string, Exclude<Materiaal, { soort: "karton" }>>;
}

const sleutel = (blok: string, index: number) => `${blok}#${index}`;

/** WS1: het materiaal van een zijvlak in een staat. */
export function materiaalVan(s: Staat, blok: string, index: number): Materiaal {
  return s.materiaal.get(sleutel(blok, index)) ?? { soort: "karton" };
}

/** RP5 (0.9.6, stap E): de blokken van de inzetten in de rompen van een doos met meer rompen, met de kleur van hun vouwkarton. */
export function inzettenVanRompen(o: Ontwerp, r: TemplateResultaat): Map<string, string> {
  const ids = new Set(r.modulair?.rompDelen?.length ? r.blokken.map((b) => b.id) : []);
  return new Map(
    losseRompen(o, r).flatMap((d) =>
      (d.r.modulair?.inzetten ?? []).flatMap((z) =>
        z.exemplaren.flatMap((e) => [d.voor, ...(d.ook ?? [])].flatMap((v) => e.blokken.map((id) => v + id))).filter((id) => ids.has(id)).map((id): [string, string] => [id, vouwkartonVan(d.ontwerp, z.materiaal).kleur]),
      ),
    ),
  );
}

/**
 * WS1, WS2: de staat vóór en na elke stap. `uit[k]` = de staat na stap k (`uit[0]` vóór de eerste stap). De staat
 * vóór stap n is `uit[n − 1]`, na stap n `uit[n]` (WS3).
 */
export function werkstukStaat(o: Ontwerp, r: TemplateResultaat, stappen: HStap[]): Staat[] {
  const vlakken = handleidingVlakken(o, r);
  const perVlak = new Map<string, Bekledingsvlak>(vlakken.map((v) => [v.id, v]));
  const papierVan = toewijzing(o, vlakken);
  const soortVan = new Map((o.papiersoorten ?? []).map((p) => [p.id, p]));
  const alle = handleidingBlokken(r);
  const perBlok = new Map(alle.map((b) => [b.id, b]));
  const { onderdelen, samenvoegingen } = onderdelenVan(r, vlakken);
  const stroken = new Map((r.linnenScharnieren ?? []).map((s) => [s.id, s.stroken.map((b) => b.id)]));
  const strookIds = new Set([...stroken.values()].flat());
  const sluiting = new Set(r.sluiting ? sluitingBlokken(r).map((b) => b.id) : []);
  const lusjes = new Set(lusjeBlokken(r).map((b) => b.id));
  // H27, MR20: de lussen van een losse bak bestaan na hun eigen stap (ná buiten bekleden); GP2, GP4: het lipje en de
  // knop van een dekseltje, klep of lade ook
  const lussen = new Set(alle.filter((b) => b.groep === GROEP_LUS).map((b) => b.id));
  // VN4 (bouwplan 0.8.7): de folie van een venster bestaat ook pas na haar stap; SPI2 (0.9.4): de acrylspiegel ook
  const grepen = new Set(alle.filter((b) => b.groep === GROEP_LIPJE || b.groep === GROEP_KNOP || b.groep === GROEP_FOLIE || b.groep === GROEP_ACRYL || b.groep === GROEP_VULLING).map((b) => b.id));
  const later = (id: string) => strookIds.has(id) || sluiting.has(id) || lusjes.has(id) || lussen.has(id) || grepen.has(id);

  let nu: Staat = { na: 0, blokken: new Set(), materiaal: new Map() };
  const uit: Staat[] = [nu];
  const wacht = new Set<string>();
  const vanRompen = inzettenVanRompen(o, r);
  for (const [k, s] of stappen.entries()) {
    const volgende = stappen[k + 1];
    const blokken = new Set(nu.blokken);
    const materiaal = new Map(nu.materiaal);
    // de kartondelen van een onderdeel bestaan vanaf zijn eerste stap (skelet, of snijden en bekleden in één stap)
    const delen = s.onderdeel ? [s.onderdeel] : [];
    for (const d of delen) for (const id of onderdelen.find((x) => x.id === d)?.blokken ?? []) if (!later(id) && !s.wacht?.includes(id)) blokken.add(id);
    // WS2: na een scharnierstap is de strook een blok met materiaal linnen
    for (const sid of s.scharnieren) {
      const sch = (r.linnenScharnieren ?? []).find((x) => x.id === sid);
      for (const id of stroken.get(sid) ?? []) {
        blokken.add(id);
        const b = perBlok.get(id);
        const rol = papierVan[sch?.vlak ?? ""] ?? (o.papiersoorten ?? []).find((p) => p.soort === "linnen")?.id ?? "linnen";
        const p = soortVan.get(rol);
        if (b) for (const v of vlakkenVan(b)) materiaal.set(sleutel(id, v.index), { soort: "linnen", rol, kleur: p?.kleur ?? "#9c8f7a", vlak: sch?.vlak ?? "", stap: s.nummer });
      }
      // H27.31, LO1, V626: de binnenstrook loopt ook over de voorrand van de zijwanden van het middendeel (ladetoren)
      const lv = sch?.zijde === "binnen" ? perVlak.get(sch.vlak ?? "") : undefined;
      const lrol = lv && papierVan[lv.id];
      if (lv && lrol) for (const [blok, randen] of linnenRanden(lv, alle)) if (sch!.platen.includes(blok)) for (const i of randen) materiaal.set(sleutel(blok, i), { soort: "linnen", rol: lrol, kleur: soortVan.get(lrol)?.kleur ?? "#9c8f7a", vlak: lv.id, stap: s.nummer });
    }
    // WS2: na de sluitingstap bestaan pen, lus en lipje; na de lusjestap de lusjes
    if (s.sluiting) for (const id of sluiting) blokken.add(id);
    // LC8 (bouwplan 0.8.6): de stap "lussen" van een losse bak maakt geen lusje van een lade (dat komt in de stap van
    // de lade); heeft het onderdeel eigen lusjesblokken, dan alleen die. Anders (de oude templates) alle, zoals eerst.
    if ((s.lusjes ?? 0) > 0 && !s.id.endsWith(".lussen")) {
      // B8 (0.9.5, herstel na de controle): het lusje ná frontplaat passen hoort bij de frontplaat: alleen dát lusje
      // (de lusjes van de andere lades komen in hun eigen stap)
      const eigen = (s.naFrontplaat ? s.nieuw : onderdelen.find((x) => x.id === s.onderdeel)?.blokken ?? []).filter((id) => lusjes.has(id));
      for (const id of eigen.length ? eigen : lusjes) blokken.add(id);
    }
    if (s.soort === "lusje" && s.onderdeel) for (const id of onderdelen.find((x) => x.id === s.onderdeel)?.blokken ?? []) if (lussen.has(id)) blokken.add(id);
    if (s.soort === "greep" && s.onderdeel) for (const id of onderdelen.find((x) => x.id === s.onderdeel)?.blokken ?? []) if (grepen.has(id) && perBlok.get(id)?.groep === s.greep) blokken.add(id);
    // H27.31, SI2, V607 (0.9.6, stap E): gekochte voetjes bestaan vanaf het plakken; een blokje heeft na zijn strook papier
    // om de vier zijden (het papier van de buitenkant van de doos)
    for (const e of s.samenvoeging ? (samenvoegingen.find((x) => x.id === s.samenvoeging)?.plakt?.exemplaren ?? []) : []) for (const id of e.blokken) blokken.add(id);
    const strook = s.greep === "voetjeStrook" ? papierVan["bak.buiten"] : undefined;
    if (strook) for (const b of alle.filter((x) => x.groep === GROEP_VOETJE)) for (const v of vlakkenVan(b)) if (Math.abs(v.normaal[1]) < 0.5) materiaal.set(sleutel(b.id, v.index), { soort: "papier", rol: strook, kleur: soortVan.get(strook)?.kleur ?? "", vlak: "bak.buiten", stap: s.nummer });
    // H29, IZ2 (bouwplan 0.8.7): na de vouwkartonstap bestaan alle exemplaren van de inzet, elk zijvlak in vouwkarton
    if (s.soort === "vouwkarton" && s.onderdeel) {
      const z = r.modulair?.inzetten?.find((x) => x.id === s.onderdeel);
      const kleur = vouwkartonVan(o, z?.materiaal).kleur;
      for (const id of (z?.exemplaren ?? []).flatMap((e) => e.blokken)) {
        blokken.add(id);
        const b = perBlok.get(id);
        if (b) for (const v of vlakkenVan(b)) materiaal.set(sleutel(id, v.index), { soort: "papier", rol: "vouwkarton", kleur, vlak: "", stap: s.nummer });
      }
    }
    // WS2: na een bekleedstap van vlak v zijn de zijvlakken van vlakIndexen(v) bekleed met het papier van v
    // (H27.31, ZN3, V601: een vlak van een romp die na haar montage pas binnen bekleed wordt, telt vanaf de stap na de montage)
    for (const id of [...(s.vlak && !s.vlakLater ? [s.vlak] : []), ...(s.af ?? [])]) {
      const v = perVlak.get(id);
      const rol = papierVan[id];
      const p = rol ? soortVan.get(rol) : undefined;
      if (v && rol && p) {
        for (const [blok, set] of vlakIndexen(v, alle)) {
          for (const i of set) materiaal.set(sleutel(blok, i), { soort: p.soort === "linnen" ? "linnen" : "papier", rol, kleur: p.kleur, vlak: v.id, stap: s.nummer });
        }
        // BB9, WS1, PH-095-20 (0.9.7, stap C1; V743): het ene binnenvel van de kast loopt over de spleten: het ligt ook op de
        // binnenstroken van de scharnieren. Zij hielden de kleur van het linnen, en de spleet leek na deze stap weer zonder papier
        const binnen = herzien(r) ? v.extra?.binnenVel : undefined;
        // V779 (0.9.7, stap C2; WS1, O-097-14): ook de platen van de kolom (de kopwanden en de kopkleppen van Chitsu B en C)
        const rij = binnen && [...binnen.rij, ...(binnen.kolom?.voor ?? []), ...(binnen.kolom?.na ?? [])].map((x) => x.code);
        if (rij) for (const sch of r.linnenScharnieren ?? []) {
          if (sch.zijde !== "binnen" || !sch.platen.every((x) => rij.includes(x))) continue;
          for (const b of sch.stroken) for (const x of vlakkenVan(b)) materiaal.set(sleutel(b.id, x.index), { soort: p.soort === "linnen" ? "linnen" : "papier", rol, kleur: p.kleur, vlak: v.id, stap: s.nummer });
        }
        // H27.31, LO1, V625: het buitenvel van een ladefront met een halve maan slaat ook om de randen en de boog (ladetoren)
        if (metMaanRanden(o)) for (const [blok, randen] of maanRanden(v, alle)) for (const i of randen) {
          if (!materiaal.has(sleutel(blok, i))) materiaal.set(sleutel(blok, i), { soort: p.soort === "linnen" ? "linnen" : "papier", rol, kleur: p.kleur, vlak: v.id, stap: s.nummer });
        }
        // H27.31, SI1, V608 (0.9.6, stap E): de vulling op de plaat zit na het bovenvel onder dat papier
        if (v.extra?.vulling ?? v.extra?.plaat?.vulling) for (const b of alle) {
          if (b.groep === GROEP_VULLING && b.volgt && v.blokken.some((z) => z.id === b.volgt)) for (const z of vlakkenVan(b)) materiaal.set(sleutel(b.id, z.index), { soort: p.soort === "linnen" ? "linnen" : "papier", rol, kleur: p.kleur, vlak: v.id, stap: s.nummer });
        }
        // BK2, WS1 (0.9.5, stap H; paginacontrole, O-095-20): het buitenvel van een lade zonder frontplaat dekt ook het front
        // (geen eigen stap). Bij twee gelijke lades ("× 2") bleef het front van de tweede grijs, ook in "Klaar". Alleen de
        // lades met een keuze van 0.9.5 (G22). RP5, LO1 (0.9.6, stap E): ook de lades van de tweede romp ("rompRechts~lade1")
        // en de lade onderin het middendeel; ZN1: elke lade van een doos met meer rompen
        // WS1, O-097-14 (0.9.7, stap C2; V757): elke lade van een kaart in de lijst HERZIEN (ook de gelijke lades van O5 en D6)
        const front = /^(?:[^~]+~|midden\.)?lade\d*\.buiten$/.test(v.id) ? perVlak.get(v.id.replace(/buiten$/, "front")) : undefined;
        if (front && (front.extra?.front?.tf ?? 0) === 0 && papierVan[front.id] === rol) {
          for (const [blok, set] of vlakIndexen(front, alle)) {
            if (!(r.lades ?? []).some((l) => (herzien(r) || l.vrijVanDeksel || l.naBak || l.id === MIDDEN_LADE || !!r.modulair?.rompDelen?.length) && l.blokken.includes(blok))) continue;
            for (const i of set) materiaal.set(sleutel(blok, i), { soort: p.soort === "linnen" ? "linnen" : "papier", rol, kleur: p.kleur, vlak: v.id, stap: s.nummer });
          }
        }
      }
    }
    // H27.31, ZN3, V601 (0.9.6, stap E): de inhoud van een romp die na haar montage komt, bestaat vanaf de stap die haar toont
    for (const id of s.wacht ?? []) wacht.add(id);
    if (wacht.size) for (const id of wacht) if (s.zichtbaar.includes(id)) { wacht.delete(id); blokken.add(id); } else blokken.delete(id);
    // H27.31, RP5 (0.9.6, stap E): de inzet van een romp is in haar losse doos van vouwkarton gemaakt; het geheel toont haar zo
    for (const [id, kleur] of vanRompen) {
      // (zij ligt erin vóór de volgende stap die haar in het geheel toont, zoals "Klaar" na de inzet in een zwenkbak)
      if (volgende?.zichtbaar.includes(id)) blokken.add(id);
      const b = blokken.has(id) ? perBlok.get(id) : undefined;
      if (b) for (const v of vlakkenVan(b)) materiaal.set(sleutel(id, v.index), { soort: "papier", rol: "vouwkarton", kleur, vlak: "", stap: s.nummer });
    }
    nu = { na: s.nummer, blokken, materiaal };
    uit.push(nu);
  }
  return uit;
}

// ------------------------------------------------------------------ O7, WS5 (plan 0.8.1, P4): de staat per paneel

/**
 * Een geplakt paneel dat niet op een gekleurd zijvlak ligt (een omslag op een ander zijvlak dan die van het vlak). Het
 * zit vast aan zijn blok: de punten staan in het eigen stelsel van het blok (vanaf zijn eigen min), zodat het paneel
 * in elke latere stand met het blok meegaat.
 */
export interface VastPaneel {
  paneel: BeeldPapier;
  blok: string;
  index: number;
  stap: number;
  lokaal: Vec3[];
  /** De maat van het blok in zijn eigen stelsel toen het paneel geplakt werd (`maatVan`). */
  maat: string;
}

/**
 * De maat van een blok in zijn eigen stelsel. Een recept legt een blok soms neer als een nieuwe doos met verwisselde
 * assen (een schot plat op tafel), zonder draaiing. Dan is het eigen stelsel een ander: de plaats van een paneel is daar
 * niet bekend. Zo'n blok krijgt zijn kleur uit de staat (WS3), niet van een paneel.
 */
export function maatVan(b: Blok3D): string {
  const v = vormVan(b);
  return [0, 1, 2].map((i) => (v.max[i]! - v.min[i]!).toFixed(2)).join("x");
}

const dot3 = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** De omgekeerde van een starre matrix (draaiing en verschuiving). */
function omgekeerd(m: Mat): Mat {
  const t: Vec3 = [m[3], m[7], m[11]];
  const r: [Vec3, Vec3, Vec3] = [[m[0], m[4], m[8]], [m[1], m[5], m[9]], [m[2], m[6], m[10]]];
  return [r[0][0], r[0][1], r[0][2], -dot3(r[0], t), r[1][0], r[1][1], r[1][2], -dot3(r[1], t), r[2][0], r[2][1], r[2][2], -dot3(r[2], t)];
}

/** V881: de vlakken van een blok, één keer per blok zolang de aanroeper zijn lus over de vellen loopt (de blokken staan dan stil). */
function vlakkenInLus(): (b: Blok3D) => Vlak3[] {
  const al = new Map<Blok3D, Vlak3[]>();
  return (b) => {
    let v = al.get(b);
    if (!v) al.set(b, (v = vlakkenEenKeer(b)));
    return v;
  };
}

/** Ligt het punt (in het vlak) binnen de bolle rand, met 0,7 speling? */
function inVlak(c: Vec3, rand: readonly Vec3[], n: Vec3): boolean {
  const zij = rand.map((a, i) => {
    const b = rand[(i + 1) % rand.length]!;
    const [e, w]: Vec3[] = [[b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]];
    const l = Math.hypot(...e!) || 1;
    return (n[0] * (e![1] * w![2] - e![2] * w![1]) + n[1] * (e![2] * w![0] - e![0] * w![2]) + n[2] * (e![0] * w![1] - e![1] * w![0])) / l;
  });
  return zij.every((x) => x > -0.7) || zij.every((x) => x < 0.7);
}

/** Het zijvlak van een blok waar een paneel op ligt: elk punt binnen 0,7 mm van het vlak, het midden binnen zijn rand. */
export function vlakOnderPaneel(punten: Vec3[], delen: Beeld["delen"], vlakken: (b: Blok3D) => Vlak3[] = vlakkenEenKeer): { blok: Blok3D; index: number; normaal: Vec3; steun: Vec3; rand: Vec3[] } | undefined {
  const c = [0, 1, 2].map((i) => punten.reduce((a, q) => a + q[i]! / punten.length, 0)) as Vec3;
  const n = normaalVan(punten);
  let naast: ReturnType<typeof vlakOnderPaneel>;
  for (const d of delen) {
    const blok = d.vol ?? d.blok;
    for (const v of vlakken(blok)) {
      // (elk punt: een paneel dat schuin over een rand staat, ligt niet op het zijvlak)
      if (Math.abs(dot3(v.normaal, n)) < 0.99) continue;
      const h = dot3(v.normaal, v.punten[0]!);
      if (punten.some((q) => Math.abs(dot3(v.normaal, q) - h) > 0.7)) continue;
      if (!([0, 1, 2].every((i) => c[i]! >= Math.min(...v.punten.map((q) => q[i]!)) - 0.7 && c[i]! <= Math.max(...v.punten.map((q) => q[i]!)) + 0.7))) continue;
      const hier = { blok, index: v.index, normaal: v.normaal, steun: v.punten[0]!, rand: v.punten };
      // V979 (0.9.7, stap H): bij een gekanteld zijvlak (de klep van de Kubus staat open) is zijn omhulling groter dan het vlak: het papier op DV
      // telde dan bij de rand van T, die in hetzelfde vlak ligt. Een zijvlak met het midden binnen zijn rand gaat voor
      if (inVlak(c, v.punten, v.normaal)) return hier;
      naast ??= hier;
    }
  }
  return naast;
}

/**
 * O7: het deel van een paneel binnen de rand van een zijvlak (een rechthoek, een driehoek, een veelhoek). Papier dat buiten het zijvlak steekt, zit
 * niet aan dat zijvlak vast: het blijft niet in de latere beelden.
 */
export function binnenRand(punten: Vec3[], rand: Vec3[], normaal: Vec3): Vec3[] {
  const c = [0, 1, 2].map((i) => rand.reduce((a, q) => a + q[i]! / rand.length, 0)) as Vec3;
  let p = punten;
  for (let i = 0; i < rand.length; i++) {
    const a = rand[i]!;
    const b = rand[(i + 1) % rand.length]!;
    const e: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    // de richting in het vlak, loodrecht op de rand, naar binnen
    let n: Vec3 = [normaal[1] * e[2] - normaal[2] * e[1], normaal[2] * e[0] - normaal[0] * e[2], normaal[0] * e[1] - normaal[1] * e[0]];
    if (dot3(n, c) - dot3(n, a) < 0) n = [-n[0], -n[1], -n[2]];
    const h = dot3(n, a);
    // (een zijvlak met een inspringende hoek: niet knippen langs deze rand)
    if (rand.some((q) => dot3(n, q) - h < -1e-6)) continue;
    const uit: Vec3[] = [];
    for (let j = 0; j < p.length; j++) {
      const q = p[j]!;
      const r = p[(j + 1) % p.length]!;
      const dq = dot3(n, q) - h;
      const dr = dot3(n, r) - h;
      if (dq >= -1e-9) uit.push(q);
      if (dq >= -1e-9 !== dr >= -1e-9) {
        const s = dq / (dq - dr);
        uit.push([q[0] + (r[0] - q[0]) * s, q[1] + (r[1] - q[1]) * s, q[2] + (r[2] - q[2]) * s]);
      }
    }
    p = uit;
    if (p.length < 3) return [];
  }
  return p;
}

/** Het laatste beeld van een stap waarin papier ligt (niet van achter): daar zijn de vellen van de stap geplakt. */
export const eindBeeld = (beelden: Beeld[]): Beeld | undefined => [...beelden].reverse().find((b) => !b.fout && !b.vanAchter && b.papier.some((p) => !p.geest));

/** De punten van een vast paneel in de wereld, op zijn blok in de stand van een beeld. */
const opBlok = (x: VastPaneel, blok: Blok3D, lokaal = x.lokaal): Vec3[] => {
  const vorm = vormVan(blok);
  return lokaal.map((q) => matPunt(vorm.matrix, [q[0] + vorm.min[0], q[1] + vorm.min[1], q[2] + vorm.min[2]]));
};

/**
 * PH-095-17 (0.9.7, stap C1; V742): wat er van een geplakt paneel te zien blijft als een nieuw vel op hetzelfde zijvlak ligt:
 * het deel voorbij de rand van dat vel (de bovenrand boven het binnenvel, H15.3). Smaller dan 5 mm: niets
 * (de 2 mm linnen om het binnenvel van een kast).
 */
export function buitenVel(punten: Vec3[], vellen: Vec3[][]): Vec3[] {
  let p = punten;
  for (const q of vellen) {
    const n = normaalVan(q);
    const c = [0, 1, 2].map((i) => q.reduce((a, x) => a + x[i]! / q.length, 0)) as Vec3;
    let beste: Vec3[] = [];
    let groot = 0;
    let kanten = 0;
    for (let i = 0; i < q.length; i++) {
      const a = q[i]!;
      const b = q[(i + 1) % q.length]!;
      const e: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(...e);
      if (l < 1e-6) continue;
      let r: Vec3 = [(n[1] * e[2] - n[2] * e[1]) / l, (n[2] * e[0] - n[0] * e[2]) / l, (n[0] * e[1] - n[1] * e[0]) / l];
      if (dot3(r, c) > dot3(r, a)) r = [-r[0], -r[1], -r[2]];
      const h = dot3(r, a);
      const uit: Vec3[] = [];
      for (let j = 0; j < p.length; j++) {
        const x = p[j]!;
        const y = p[(j + 1) % p.length]!;
        const [dx, dy] = [dot3(r, x) - h, dot3(r, y) - h];
        if (dx >= -1e-9) uit.push(x);
        if (dx >= -1e-9 !== dy >= -1e-9) {
          const s = dx / (dx - dy);
          uit.push([x[0] + (y[0] - x[0]) * s, x[1] + (y[1] - x[1]) * s, x[2] + (y[2] - x[2]) * s]);
        }
      }
      // (hoe ver het stuk voorbij deze rand steekt)
      if (uit.length < 3 || Math.max(...uit.map((x) => dot3(r, x) - h)) < 5) continue;
      kanten++;
      const opp = oppervlak3(uit);
      if (opp > groot) [beste, groot] = [uit, opp];
    }
    // (steekt het voorbij meer randen uit, zoals om een smalle flap in de hoek, dan is de rest geen strook: het paneel blijft heel, en
    // het nieuwe vel is erover getekend)
    if (kanten > 1) continue;
    p = beste;
    if (p.length < 3) return [];
  }
  return p;
}

const oppervlak3 = (p: Vec3[]): number => {
  const s: Vec3 = [0, 0, 0];
  for (let i = 1; i + 1 < p.length; i++) {
    const a: Vec3 = [p[i]![0] - p[0]![0], p[i]![1] - p[0]![1], p[i]![2] - p[0]![2]];
    const b: Vec3 = [p[i + 1]![0] - p[0]![0], p[i + 1]![1] - p[0]![1], p[i + 1]![2] - p[0]![2]];
    s[0] += a[1] * b[2] - a[2] * b[1];
    s[1] += a[2] * b[0] - a[0] * b[2];
    s[2] += a[0] * b[1] - a[1] * b[0];
  }
  return Math.hypot(...s) / 2;
};

/** De vellen van dit beeld per zijvlak ("blok#index"); zonder `vastOp` (het papier van een eerdere stap). */
function vellenOpVlak(b: Beeld, vlakken = vlakkenInLus()): Map<string, Vec3[][]> {
  const uit = new Map<string, Vec3[][]>();
  for (const p of b.papier) {
    if (p.vastOp || p.punten.length < 3) continue;
    const v = vlakOnderPaneel(p.punten, b.delen, vlakken);
    if (v) uit.set(sleutel(v.blok.id, v.index), [...(uit.get(sleutel(v.blok.id, v.index)) ?? []), p.punten]);
  }
  return uit;
}

/**
 * O7: de panelen die na deze stap vast blijven zitten: de oude (tot een stap hun zijvlak bekleedt) en de nieuwe van deze stap.
 * `rand` (PH-095-17, V742; de kaarten met `herzien`): bedekt het nieuwe vel een oud paneel niet helemaal, dan blijft de rest te zien.
 */
export function vastePanelen(oud: VastPaneel[], beelden: Beeld[], na: Staat, stap: number, rand = false): VastPaneel[] {
  const eind = eindBeeld(beelden);
  const vellen = rand && eind ? vellenOpVlak(eind) : undefined;
  let uit = oud.flatMap((x): VastPaneel[] => {
    if ((na.materiaal.get(sleutel(x.blok, x.index))?.stap ?? 0) < stap) return [x];
    const op = vellen?.get(sleutel(x.blok, x.index));
    const blok = op && eind!.delen.map((d) => d.vol ?? d.blok).find((z) => z.id === x.blok);
    if (!blok || maatVan(blok) !== x.maat) return [];
    const vorm = vormVan(blok);
    const terug = omgekeerd(vorm.matrix);
    const rest = buitenVel(opBlok(x, blok), op!);
    return rest.length < 3 ? [] : [{ ...x, paneel: { ...x.paneel, rand: true }, lokaal: rest.map((q) => matPunt(terug, q)).map((e): Vec3 => [e[0] - vorm.min[0], e[1] - vorm.min[1], e[2] - vorm.min[2]]) }];
  });
  if (!eind) return uit;
  // (een vel dat in deze stap verder gevouwen is: de nieuwe stand van een paneel vervangt de oude)
  const opnieuw = new Set(eind.papier.filter((p) => !p.vastOp).map((p) => p.id));
  uit = uit.filter((x) => !opnieuw.has(x.paneel.id));
  const vlakken = vlakkenInLus();
  for (const p of eind.papier) {
    if (p.vastOp || p.geest || p.punten.length < 3) continue;
    const v = vlakOnderPaneel(p.punten, eind.delen, vlakken);
    if (!v || na.materiaal.has(sleutel(v.blok.id, v.index))) continue;
    const vorm = vormVan(v.blok);
    const terug = omgekeerd(vorm.matrix);
    const { actie: _a, opActie: _o, lijm: _l, doel: _d, doelEen: _e, breuk: _b, ...rest } = p;
    void [_a, _l, _d, _e, _b];
    // (exact op het zijvlak: het paneel lag er tot 0,7 mm vanaf; karton dat er later tegenaan komt, ligt ertegen, niet erin)
    const opVlak = (q: Vec3): Vec3 => { const d = dot3(v.normaal, q) - dot3(v.normaal, v.steun); return [q[0] - v.normaal[0] * d, q[1] - v.normaal[1] * d, q[2] - v.normaal[2] * d]; };
    const binnen = binnenRand(p.punten.map(opVlak), v.rand, v.normaal);
    if (binnen.length < 3) continue;
    uit.push({ paneel: { ...rest, vastOp: sleutel(v.blok.id, v.index) }, blok: v.blok.id, index: v.index, stap, maat: maatVan(v.blok), lokaal: binnen.map((q0) => { const e = matPunt(terug, opVlak(q0)); return [e[0] - vorm.min[0], e[1] - vorm.min[1], e[2] - vorm.min[2]] as Vec3; }) });
  }
  return uit;
}

/** De zijvlakken ("blok#index") waar in dit beeld papier op ligt. */
export function gedekteVlakken(b: Beeld, vlakken = vlakkenInLus()): Set<string> {
  const uit = new Set<string>();
  for (const p of b.papier) {
    // (ook een doorzichtig vel: het ligt er)
    if (p.punten.length < 3) continue;
    const v = vlakOnderPaneel(p.punten, b.delen, vlakken);
    if (v) uit.add(sleutel(v.blok.id, v.index));
  }
  return uit;
}

/** O7, WS5: zet de vaste panelen in een beeld, op hun blok in de stand van dit beeld (alleen op een vol getekend, heel blok). */
export function metVastePanelen(b: Beeld, vast: VastPaneel[], rand = false): void {
  if (!vast.length || b.fout) return;
  const ids = new Set(b.papier.map((p) => p.id));
  // (een vel van dit beeld dat op hetzelfde zijvlak ligt, dekt het oude paneel af: het nieuwe vel ligt erover)
  const vlakken = vlakkenInLus();
  const gedekt = gedekteVlakken(b, vlakken);
  // (PH-095-17, V742: wat er voorbij het nieuwe vel uitsteekt, blijft te zien: de bovenrand boven het binnenvel)
  const vellen = rand ? vellenOpVlak(b, vlakken) : undefined;
  const oud: BeeldPapier[] = [];
  for (const x of vast) {
    const dekt = gedekt.has(sleutel(x.blok, x.index));
    if (ids.has(x.paneel.id) || (dekt && !vellen)) continue;
    const d = b.delen.find((y) => y.blok.id === x.blok);
    if (!d || d.geest || d.doorsnede || maatVan(d.blok) !== x.maat) continue;
    const punten = dekt ? buitenVel(opBlok(x, d.blok), vellen!.get(sleutel(x.blok, x.index)) ?? []) : opBlok(x, d.blok);
    if (punten.length >= 3) oud.push({ ...x.paneel, punten, ...(dekt ? { rand: true as const } : {}) });
  }
  // (ouder papier ligt onder: de vellen van dit beeld zijn later getekend)
  if (oud.length) b.papier = [...oud, ...b.papier];
}
