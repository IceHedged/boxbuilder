// KaftCraft: van kaft naar stukken: de borden (A, B, C …) en de uitslagen van papier, linnen, hoekjes, schutblad en
// kadogire (KC:KE2–KC:KE6). Een uitslag ligt zoals je de kaft van buiten ziet: y omlaag van kop naar staart; bij het
// achterplat ligt de rug rechts. Geen DOM. Alle maten in mm.
import { sneden } from "../../boxbuilder/kern/bouwstenen/relief";
import type { CricutDeel, Lijn, Materiaalgroep, Punt, Stuk } from "../../boxbuilder/kern/cricut";
import type { PapierRegel } from "../../boxbuilder/kern/papierbibliotheek";
import { voorraadVellen } from "../../boxbuilder/kern/papierlade";
import { vertaal, type Sleutel, type Taal } from "../../i18n";
import { kadogireVan, type Kaftmaten } from "./maten";
import type { Bordnaam } from "./omslag";
import { KANTEN, stofVan, type Kaftontwerp, type Kant, type Stofdeel } from "./ontwerp";
import type { Reliefstuk } from "./reliefvlakken";

/** KC:KE3: het linnen en de hoekjes lopen 5 door onder het papier. */
export const OVERLAP = 5;
/** KC:KE4: het schutblad is 3 kleiner aan elke kant. */
export const INSPRONG = 3;

export interface Bordstuk {
  code: string;
  kant: Kant;
  soort: Bordnaam;
  naam: string;
  /** Plaats op de kaft, vanaf de rug. */
  a: number;
  einde: number;
  b: number;
  h: number;
  dikte: number;
  /** KC:RL10: de letter op de tekening als het bord uit twee lagen bestaat. */
  teken?: string;
  relief?: Reliefstuk;
}
export interface Uitslag {
  contour: Punt[];
  vouw: Lijn[];
  b: number;
  h: number;
}
export interface Deelstuk extends Uitslag {
  code: string;
  naam: string;
  k: Stofdeel;
  /** Het nummer van het papier; null = nog geen papier gekozen. */
  mat: string | null;
  /** KC:KE6: de as langs de looprichting of het motief; null = vrij. */
  lr: "x" | "y" | null;
}
export interface Stukken {
  borden: Bordstuk[];
  delen: Deelstuk[];
  H: number;
}

const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
/** A … Z, AA, AB … */
const letter = (i: number) => (i < 26 ? "" : String.fromCharCode(64 + Math.floor(i / 26))) + String.fromCharCode(65 + (i % 26));
type SY = [number, number];

/** Veelhoek en vouwlijnen in maten van de kaft [s, y] (y vanaf de kop) → eigen assen, linksboven op 0,0. */
function uitslagVan(p: SY[], vouw: [SY, SY][], spiegel: boolean): Uitslag {
  const m = ([s, y]: SY): SY => [spiegel ? -s : s, y];
  const q = p.map(m);
  const x0 = Math.min(...q.map((v) => v[0]));
  const y0 = Math.min(...q.map((v) => v[1]));
  const P = (v: SY): Punt => ({ x: r4(m(v)[0] - x0), y: r4(m(v)[1] - y0) });
  const c = p.map(P);
  return {
    contour: spiegel ? [c[0]!, ...c.slice(1).reverse()] : c, // met de klok mee
    vouw: vouw.map(([a, b]) => ({ van: P(a), naar: P(b) })),
    b: r4(Math.max(...q.map((v) => v[0])) - x0),
    h: r4(Math.max(...q.map((v) => v[1])) - y0),
  };
}

/** KC:KE2: 45° op 1,5 × c + 0,5 van de hoek van het bord; hier langs de rand gemeten, naar boven op halve mm (H2.1). */
export const hoekmarge = (c: number) => Math.ceil((1.5 * c + 0.5) * Math.SQRT2 * 2 - 0.2) / 2;

/** Alle borden en uitslagen. Zet ook de code van het bord in `relief`. */
export function maakStukken(S: Kaftontwerp, m: Kaftmaten, relief: readonly Reliefstuk[], taal: Taal): Stukken {
  const t = (k: string) => vertaal(taal, `kaft.stuk.${k}` as Sleutel);
  const o = S.ex.omslag;
  const c = m.c;
  const H = m.y1 - m.y0;
  const hm = hoekmarge(c);
  const borden: Bordstuk[] = [];
  const delen: Deelstuk[] = [];
  const tel: Record<string, number> = {};
  let nr = 0;
  // KC:KE6: "motief" = zoals in 3D (het beeld rechtop langs de rug, of een kwart gedraaid); "langs" = looprichting langs de rug
  const lr = (k: Stofdeel) => (S.ex.richting === "vrij" ? null : S.ex.richting === "langs" ? "y" : stofVan(S, k).draai % 180 ? "x" : "y");
  // KC:KE5
  const bij = (soort: "P" | "L" | "H" | "S" | "K", k: Stofdeel, naam: string, u: Uitslag) => {
    tel[soort] = (tel[soort] ?? 0) + 1;
    delen.push({ code: soort + tel[soort], naam, k, mat: stofVan(S, k).id, lr: lr(k), ...u });
  };
  for (const q of KANTEN) {
    const K = m.keten[q];
    const W = K[K.length - 1]!.b;
    const achter = q === "achter";
    const ls = m.linnen[q];
    const hk = m.hoek;
    for (const d of K) {
      if (d.kneep) continue;
      const code = letter(nr++);
      const bord: Bordstuk = { code, kant: q, soort: d.naam, naam: `${t(q)}, ${t(d.naam)}`, a: d.a, einde: d.b, b: r4(d.b - d.a), h: r4(H), dikte: c };
      const hier = relief.filter((x) => x.id === (d.naam === "plat" ? q : `${q}:${d.naam}`));
      for (const x of hier) x.code = code;
      const laag = hier.find((x) => !x.hoog);
      const hoog = hier.find((x) => x.hoog);
      const n = d.naam === "plat" ? t(q) : bord.naam;
      // KC:RL3, KC:RL10: verdiept: het bord bestaat uit twee lagen
      if (laag)
        borden.push(
          { ...bord, code: `${code}1`, naam: `${n}, ${t("onderlaag")}`, dikte: r4(c - laag.laag), teken: code },
          { ...bord, code: `${code}2`, naam: `${n}, ${t("bovenlaag")}`, dikte: laag.laag, relief: laag },
        );
      else borden.push(bord);
      // KC:RL13: verhoogd: het bord blijft heel en de vorm komt erop
      if (hoog) borden.push({ ...bord, code: `${code}V`, naam: `${n}, ${t("vorm")}`, dikte: hoog.laag, relief: hoog });
    }
    // de grote bekleding: aan de rug een omslag, of een rechte kant op het linnen (KC:KE3); aan de voorkant hoeken op 45°,
    // of vrij voor de hoekjes
    const x0 = ls || -o;
    const u = 2 * o - hm;
    const boven: SY[] = hk ? [[W - hk - o, -o], [W + o, hk + o]] : [[W + o - u, -o], [W + o, -o + u]];
    const links: SY[] = ls ? [[x0, -o]] : [[-o, -o + u], [-o + u, -o]];
    const om = (l: SY[]): SY[] => l.map(([s, y]): SY => [s, H - y]).reverse();
    const fx1 = hk ? W - hk : W + hm;
    const van = ls ? x0 : -hm;
    const vouw: [SY, SY][] = [[[van, 0], [fx1, 0]], [[van, H], [fx1, H]], [[W, hk || -hm], [W, H - (hk || -hm)]]];
    if (!ls) vouw.push([[0, -hm], [0, H + hm]]);
    bij("P", q, `${t(q)}, ${t("bekleding")}`, uitslagVan([...links, ...boven, ...om(boven), ...om(links)], vouw, achter));
    if (ls)
      bij("L", "strook", `${t(q)}, ${t("onder")}`, uitslagVan(
        [[-o, -o + u], [-o + u, -o], [ls + OVERLAP, -o], [ls + OVERLAP, H + o], [-o + u, H + o], [-o, H + o - u]],
        [[[-hm, 0], [ls + OVERLAP, 0]], [[-hm, H], [ls + OVERLAP, H]], [[0, -hm], [0, H + hm]]],
        achter,
      ));
    if (hk) {
      // een driehoek met omslag, en 5 overlap onder het papier
      const D = hk + Math.ceil(OVERLAP * Math.SQRT2 - 0.2);
      const p: SY[] = [[W - D - o, -o], [W + o - u, -o], [W + o, -o + u], [W + o, D + o]];
      const f: [SY, SY][] = [[[W - D, 0], [W + hm, 0]], [[W, -hm], [W, D]]];
      const z = ([s, y]: SY): SY => [s, H - y];
      bij("H", "hoek", `${t(q)}, ${t("hoekje")} ${t("kop")}`, uitslagVan(p, f, achter));
      bij("H", "hoek", `${t(q)}, ${t("hoekje")} ${t("staart")}`, uitslagVan(p.map(z).reverse(), f.map(([a, b]): [SY, SY] => [z(a), z(b)]), achter));
    }
    if (S.ex.schut) {
      const a = INSPRONG;
      bij("S", "schut", `${t(q)}, ${t("schutblad")}`, uitslagVan([[a, a], [W - a, a], [W - a, H - a], [a, H - a]], [], achter));
    }
  }
  if (S.kado) {
    const G = kadogireVan(S, m.H);
    const xs = G.P.map((q) => q[0]);
    const ys = G.P.map((q) => q[1]);
    const x0 = Math.min(...xs);
    const y0 = Math.min(...ys);
    const P = (x: number, y: number): Punt => ({ x: r4(x - x0), y: r4(y - y0) });
    const contour = G.P.map(([x, y]) => P(x, y));
    const opp = contour.reduce((s, q, i) => {
      const n = contour[(i + 1) % contour.length]!;
      return s + q.x * n.y - n.x * q.y;
    }, 0);
    if (opp < 0) contour.reverse();
    const u: Uitslag = { contour, vouw: G.vouw.map((v) => ({ van: P(v[0], v[1]), naar: P(v[2], v[3]) })), b: r4(Math.max(...xs) - x0), h: r4(Math.max(...ys) - y0) };
    for (const e of ["kop", "staart"]) bij("K", "kado", `${t("kadogire")} ${t(e)}`, u);
  }
  return { borden, delen, H: r4(H) };
}

/** KC:RL10: de code van de plaat die een vorm draagt: B2 en BV bij de kaft, K3-2 en K3-V bij de doos. */
export const reliefcode = (q: Pick<Reliefstuk, "waar" | "code" | "hoog">) => q.code + (q.waar === "doos" ? "-" : "") + (q.hoog ? "V" : "2");
/** De sleutel van de groep delen zonder gekozen papier. */
export const ZONDER_PAPIER = "papier:";

/** KC:KE1, KC:KE7: per materiaal een groep voor de Cricut, met de stukken uit de Papierlade (PL10); linnen zonder voorraad = rol (PL6). */
export function cricutgroepen(st: Stukken, S: Kaftontwerp, relief: readonly Reliefstuk[], regel: (id: string) => PapierRegel | undefined, taal: Taal): Materiaalgroep[] {
  const papier = new Map<string, Materiaalgroep>();
  for (const d of st.delen) {
    const q = d.mat === null ? undefined : regel(d.mat);
    const sleutel = q ? `papier:${q.id}` : ZONDER_PAPIER;
    let g = papier.get(sleutel);
    if (!g) {
      const linnen = q?.soort === "linnen";
      // KC:KE6: bij "motief" ligt het beeld rechtop op het vel; anders telt de looprichting van het papier
      const vast: Pick<Stuk, "looprichting"> = S.ex.richting === "motief" ? { looprichting: "hoogte" } : q?.looprichting ? { looprichting: q.looprichting } : {};
      const voorraad = q ? voorraadVellen(q) : [];
      const stukken: Stuk[] = voorraad.length
        ? voorraad.map((v) => ({ breedte: v.breedte, hoogte: v.hoogte, aantal: v.aantal, ...vast }))
        : linnen
          ? [{ breedte: 304.8, hoogte: 609.6, aantal: Infinity, rol: true, ...vast }]
          : q && !q.lade?.velOnbekend
            ? [{ breedte: q.breedte, hoogte: q.hoogte, aantal: Infinity, ...vast }]
            : [];
      g = {
        sleutel, soort: linnen ? "linnen" : "papier", naam: q ? q.naam : vertaal(taal, "kaft.geenPapier" as Sleutel), delen: [], stukken, uitVoorraad: voorraad.length > 0,
        ...(stukken.length ? {} : { geenBestand: "geen-maat" as const }),
      };
      papier.set(sleutel, g);
    }
    g.delen.push({ id: d.code, code: d.code, contour: d.contour, vouwlijnen: d.vouw, naDrogenSnijden: [], sneden: [], methode: null, looprichting: d.lr });
  }
  const bord = new Map<number, CricutDeel[]>();
  const erbij = (dikte: number, b: { code: string; b: number; h: number }, s: Lijn[]) => {
    const contour: Punt[] = [{ x: 0, y: 0 }, { x: b.b, y: 0 }, { x: b.b, y: b.h }, { x: 0, y: b.h }];
    bord.set(dikte, [...(bord.get(dikte) ?? []), { id: `karton:${b.code}`, code: b.code, contour, vouwlijnen: [], naDrogenSnijden: [], sneden: s, methode: null, looprichting: S.ex.langs ? "y" : null }]);
  };
  // KC:RL10: een plaat met een vorm: de buitenrand en de vorm in één bestand
  for (const b of st.borden) if (S.ex.karton || (b.relief && S.ex.relief === "cricut")) erbij(b.dikte, b, b.relief ? sneden(b.relief.c, b.relief.plaat) : []);
  if (S.ex.relief === "cricut") for (const q of relief) if (q.waar === "doos") erbij(q.laag, { code: reliefcode(q), b: q.plaat.l, h: q.plaat.b }, sneden(q.c, q.plaat));
  const vellen = (delen: CricutDeel[]): Stuk[] => {
    // KC:RL11: een plaat die niet op A4 past: een vel A3
    const a3 = delen.some((d) => {
      const [p, q] = [d.contour[2]!.x, d.contour[2]!.y].sort((u, v) => u - v) as [number, number];
      return p > 190 || q > 277;
    });
    const maten = [...(S.ex.formaat === "A4" ? [[210, 297]] : [[148, 210], [210, 297]]), ...(a3 ? [[297, 420]] : [])] as [number, number][];
    return maten.map(([breedte, hoogte]) => ({ breedte, hoogte, aantal: Infinity, looprichting: "hoogte" }));
  };
  return [...papier.values(), ...[...bord].map(([dikte, delen]): Materiaalgroep => ({ sleutel: `grijsbord:${dikte}`, soort: "grijsbord", naam: "", dikte, uitVoorraad: false, stukken: vellen(delen), delen }))];
}
