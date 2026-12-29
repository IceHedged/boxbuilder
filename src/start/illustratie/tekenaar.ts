// Plan 0.9.8, hoofdstuk 5 (IL1–IL5): de tekenaar van de illustraties in het hoofdmenu. Geen bibliotheek (W7, N4).
// Bron: docs/0.9.8/mockup/bound-anim.js. Eén verzamelaar van driehoeken (vlakke kleur per vlak, IL1) met twee
// uitvoeren: WebGL (class Doek) en SVG (alsSvg, IL5: het stilstaande beeld als er geen WebGL is).
// TH5: deze code kent het thema niet. Zij leest papier, inkt en vermiljoen met themaKleur (IN4, IL2).
import { themaKleur } from "../../gedeeld/thema";

// ---------- vectoren ----------

export type V3 = readonly [number, number, number];
/** Een kleur als rood, groen, blauw (0 … 255). */
export type Kleur = V3;

export const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const min = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const maal = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const inp = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const uitp = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const lengte = (a: V3): number => Math.sqrt(inp(a, a));
export const eenheid = (a: V3): V3 => maal(a, 1 / (lengte(a) || 1));
export const meng = (a: number, b: number, t: number): number => a + (b - a) * t;
export const meng3 = (a: V3, b: V3, t: number): V3 => [meng(a[0], b[0], t), meng(a[1], b[1], t), meng(a[2], b[2], t)];
export const klem = (t: number): number => (t < 0 ? 0 : t > 1 ? 1 : t);
/** Zacht begin en zacht eind (0 … 1). */
export const zacht = (t: number): number => {
  const k = klem(t);
  return k * k * (3 - 2 * k);
};
/** Het deel van het stuk a … b dat op tijd t voorbij is (0 … 1). */
export const stuk = (t: number, a: number, b: number): number => klem((t - a) / (b - a));

// ---------- camera (evenwijdige projectie) ----------

export interface Camera {
  /** de kijkrichting, van het doel naar de kijker */
  n: V3;
  /** boven */
  u: V3;
  /** px per mm */
  zoom: number;
  /** het punt in het midden van het beeld */
  doel: V3;
}

export function camera(n: V3, boven: V3, zoom: number, doel: V3): Camera {
  const nn = eenheid(n);
  return { n: nn, u: eenheid(min(boven, maal(nn, inp(boven, nn)))), zoom, doel };
}

export function mengCamera(a: Camera, b: Camera, t: number): Camera {
  const n = eenheid(meng3(a.n, b.n, t));
  const u = meng3(a.u, b.u, t);
  return { n, u: eenheid(min(u, maal(n, inp(u, n)))), zoom: meng(a.zoom, b.zoom, t), doel: meng3(a.doel, b.doel, t) };
}

/** De schaal van de camera's: de illustratie is getekend voor een vlak van 600 × 340 px. */
export const BREEDTE = 600;
export const HOOGTE = 340;
export const schaalVan = (b: number, h: number): number => Math.min(b / BREEDTE, h / HOOGTE);

// ---------- kleuren (IL2) ----------

/** IL2: elke kleur van een illustratie is een mengsel van papier en inkt, of vermiljoen. */
export interface Palet {
  papier: Kleur;
  inkt: Kleur;
  vermiljoen: Kleur;
  /** IL3: de lichtste van papier en inkt; een vlak naar het licht mengt hierheen */
  hoog: Kleur;
  /** IL3: de diepste van papier en inkt; een vlak van het licht af mengt hierheen */
  diep: Kleur;
  /** het vlak achter de illustratie (inkt 4 %, de tint van --balk); een deel dat verdwijnt mengt hierheen */
  vlak: Kleur;
}

/** Het aandeel inkt in het vlak van de kaart (thema.css: --balk is inkt 4 %). */
const VLAK_INKT = 0.04;

function vanToken(naam: string): Kleur {
  const tekst = themaKleur(naam); // "#rrggbb"
  const deel = (i: number) => Number.parseInt(tekst.slice(i, i + 2), 16) || 0;
  return [deel(1), deel(3), deel(5)];
}

const helderheid = (k: Kleur): number => 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2];

/** IN4: het palet van nu. themaKleur bewaart de waarden tot de volgende wissel; dit kost dus niets per beeld. */
export function leesPalet(): Palet {
  const papier = vanToken("--papier");
  const inkt = vanToken("--inkt");
  const papierIsLicht = helderheid(papier) >= helderheid(inkt);
  return {
    papier,
    inkt,
    vermiljoen: vanToken("--vermiljoen"),
    hoog: papierIsLicht ? papier : inkt,
    diep: papierIsLicht ? inkt : papier,
    vlak: meng3(papier, inkt, VLAK_INKT),
  };
}

/** IL2: papier met een aandeel inkt (0 = papier, 1 = inkt). */
export const tint = (p: Palet, aandeelInkt: number): Kleur => meng3(p.papier, p.inkt, aandeelInkt);

// ---------- het licht (IL3: de percentages staan hier, op één plaats) ----------

/** IL3: het licht komt van linksboven (in de ruimte van de camera: x naar rechts, y omhoog, z naar de kijker). */
const LICHTRICHTING: V3 = eenheid([-0.3, 0.52, 0.8]);
/** IL3: boven deze waarde van "vlak naar het licht" wordt een vlak lichter, eronder dieper. */
const LICHT_DREMPEL = 0.62;
/** IL3: een vlak naar het licht wordt tot 42 % lichter gemengd. */
const LICHT_OP = 0.42;
/** IL3: een vlak van het licht af wordt tot 50 % dieper gemengd. */
const LICHT_AF = 0.5;

// ---------- de verzamelaar ----------

const PER_PUNT = 6; // x, y, z, rood, groen, blauw
const PER_DRIEHOEK = 3 * PER_PUNT;

/**
 * Verzamelt de driehoeken van één beeld, in de ruimte van de camera (x en y in px vanaf het midden, z naar de kijker),
 * elk met zijn berekende kleur (IL1: één kleur per vlak).
 */
export class Tekenaar {
  /** 0 = gewoon, 1 = opgegaan in het vlak van de kaart (een deel dat verschijnt of verdwijnt) */
  fade = 0;
  palet: Palet = leesPalet();
  private cam: Camera = camera([0, 0, 1], [0, 1, 0], 1, [0, 0, 0]);
  private rechts: V3 = [1, 0, 0];
  private buf = new Float32Array(PER_DRIEHOEK * 1024);
  private n = 0;

  begin(c: Camera, palet: Palet = leesPalet()): void {
    this.cam = c;
    this.rechts = uitp(c.u, c.n);
    this.palet = palet;
    this.n = 0;
    this.fade = 0;
  }

  private naarCamera(p: V3): V3 {
    const d = min(p, this.cam.doel);
    const z = this.cam.zoom;
    return [inp(d, this.rechts) * z, inp(d, this.cam.u) * z, inp(d, this.cam.n)];
  }

  /** Of een vlak met deze normaal (naar buiten) naar de kijker gekeerd is. Zo niet, dan is het bij een dicht blok niet te zien. */
  ziet(normaal: V3): boolean {
    return inp(normaal, this.cam.n) > 0;
  }

  /** Eén driehoek. `vlak`: zonder licht (een draad, een regel, een gat). */
  tri(a: V3, b: V3, c: V3, kleur: Kleur, vlak = false): void {
    const A = this.naarCamera(a);
    const B = this.naarCamera(b);
    const C = this.naarCamera(c);
    let k = kleur;
    if (!vlak) {
      // IL3: de normaal in mm (x en y terug van px naar mm), naar de kijker gekeerd
      const z = this.cam.zoom;
      let nm = eenheid(uitp([(B[0] - A[0]) / z, (B[1] - A[1]) / z, B[2] - A[2]], [(C[0] - A[0]) / z, (C[1] - A[1]) / z, C[2] - A[2]]));
      if (nm[2] < 0) nm = maal(nm, -1);
      const licht = Math.max(0, inp(nm, LICHTRICHTING)) - LICHT_DREMPEL;
      k = licht > 0 ? meng3(k, this.palet.hoog, licht * LICHT_OP) : meng3(k, this.palet.diep, -licht * LICHT_AF);
    }
    if (this.fade > 0) k = meng3(k, this.palet.vlak, this.fade);
    if (this.n + PER_DRIEHOEK > this.buf.length) {
      const groter = new Float32Array(this.buf.length * 2);
      groter.set(this.buf);
      this.buf = groter;
    }
    const f = this.buf;
    let i = this.n;
    for (const P of [A, B, C]) {
      f[i++] = P[0];
      f[i++] = P[1];
      f[i++] = P[2];
      f[i++] = k[0] / 255;
      f[i++] = k[1] / 255;
      f[i++] = k[2] / 255;
    }
    this.n = i;
  }

  quad(a: V3, b: V3, c: V3, d: V3, kleur: Kleur, vlak = false): void {
    this.tri(a, b, c, kleur, vlak);
    this.tri(a, c, d, kleur, vlak);
  }

  /** De punten van dit beeld: per punt x, y, z, rood, groen, blauw (kleur 0 … 1). */
  get punten(): Float32Array {
    return this.buf.subarray(0, this.n);
  }

  get aantalDriehoeken(): number {
    return this.n / PER_DRIEHOEK;
  }
}

// ---------- hulpvormen ----------

/** Een eigen assenstelsel voor een deel dat draait of schuift. */
export interface Stelsel {
  o: V3;
  ex: V3;
  ey: V3;
  ez: V3;
}
export const WERELD: Stelsel = { o: [0, 0, 0], ex: [1, 0, 0], ey: [0, 1, 0], ez: [0, 0, 1] };

export const punt = (F: Stelsel, x: number, y: number, z: number): V3 => [
  F.o[0] + F.ex[0] * x + F.ey[0] * y + F.ez[0] * z,
  F.o[1] + F.ex[1] * x + F.ey[1] * y + F.ez[1] * z,
  F.o[2] + F.ex[2] * x + F.ey[2] * y + F.ez[2] * z,
];

export type Zijde = "nx" | "px" | "ny" | "py" | "nz" | "pz";
/** Eén kleur voor het hele blok, of een kleur voor alle zijden met een andere voor enkele. */
export type Blokkleur = Kleur | ({ alle: Kleur } & Partial<Record<Zijde, Kleur>>);

export function blok(R: Tekenaar, F: Stelsel, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: Blokkleur): void {
  const g = (z: Zijde): Kleur => ("alle" in c ? (c[z] ?? c.alle) : c);
  const P = (x: number, y: number, z: number) => punt(F, x, y, z);
  // een dicht blok: een zijde die van de kijker af gekeerd is, zit achter de andere zijden en wordt niet getekend
  if (R.ziet(maal(F.ex, -1))) R.quad(P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1), P(x0, y0, z1), g("nx"));
  if (R.ziet(F.ex)) R.quad(P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1), g("px"));
  if (R.ziet(maal(F.ey, -1))) R.quad(P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), g("ny"));
  if (R.ziet(F.ey)) R.quad(P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1), g("py"));
  if (R.ziet(maal(F.ez, -1))) R.quad(P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), g("nz"));
  if (R.ziet(F.ez)) R.quad(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), g("pz"));
}

const SCHIJF_DELEN = 14;
export function schijf(R: Tekenaar, c: V3, a1: V3, a2: V3, r: number, kleur: Kleur, vlak = false): void {
  let vorig = plus(c, maal(a1, r));
  for (let i = 1; i <= SCHIJF_DELEN; i++) {
    const a = (i / SCHIJF_DELEN) * Math.PI * 2;
    const p = plus(c, plus(maal(a1, Math.cos(a) * r), maal(a2, Math.sin(a) * r)));
    R.tri(c, vorig, p, kleur, vlak);
    vorig = p;
  }
}

// ---------- uitvoer 1: WebGL ----------

const HOEKPUNTEN = "attribute vec3 p;attribute vec3 c;uniform vec3 s;varying vec3 v;void main(){v=c;gl_Position=vec4(p.x*s.x,p.y*s.y,-p.z*s.z,1.0);}";
const BEELDPUNTEN = "precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.0);}";
/** De diepte van de ruimte (mm voor en achter het doel van de camera). */
const DIEPTE = 1500;
const MAX_PIXELVERHOUDING = 2.5;

/** Het canvas van één illustratie. De achtergrond blijft doorzichtig: het vlak van de kaart (CSS) is zichtbaar. */
export class Doek {
  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gl: WebGLRenderingContext,
    private readonly programma: WebGLProgram,
    private readonly schaal: WebGLUniformLocation | null,
    private readonly buffer: WebGLBuffer | null,
  ) {}

  /** null = deze browser heeft geen WebGL (IL5: de kaart toont dan het SVG-beeld). */
  static maak(canvas: HTMLCanvasElement): Doek | null {
    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl", { antialias: true, alpha: true });
    } catch {
      gl = null;
    }
    if (!gl) return null;
    const g = gl;
    const deel = (soort: number, bron: string): WebGLShader | null => {
      const s = g.createShader(soort);
      if (!s) return null;
      g.shaderSource(s, bron);
      g.compileShader(s);
      return s;
    };
    const p = g.createProgram();
    const hoek = deel(g.VERTEX_SHADER, HOEKPUNTEN);
    const beeld = deel(g.FRAGMENT_SHADER, BEELDPUNTEN);
    if (!p || !hoek || !beeld) return null;
    g.attachShader(p, hoek);
    g.attachShader(p, beeld);
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
    g.useProgram(p);
    const buffer = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buffer);
    const ap = g.getAttribLocation(p, "p");
    const ac = g.getAttribLocation(p, "c");
    g.enableVertexAttribArray(ap);
    g.enableVertexAttribArray(ac);
    g.vertexAttribPointer(ap, 3, g.FLOAT, false, PER_PUNT * 4, 0);
    g.vertexAttribPointer(ac, 3, g.FLOAT, false, PER_PUNT * 4, 12);
    g.enable(g.DEPTH_TEST);
    g.depthFunc(g.LEQUAL);
    return new Doek(canvas, g, p, g.getUniformLocation(p, "s"), buffer);
  }

  /** De maat van het vlak in CSS-px. */
  maat(): [number, number] {
    return [this.canvas.clientWidth || BREEDTE, this.canvas.clientHeight || HOOGTE];
  }

  teken(R: Tekenaar): void {
    const gl = this.gl;
    const cv = this.canvas;
    const [b, h] = this.maat();
    const dpr = Math.min(globalThis.devicePixelRatio || 1, MAX_PIXELVERHOUDING);
    const B = Math.round(b * dpr);
    const H = Math.round(h * dpr);
    if (cv.width !== B || cv.height !== H) {
      cv.width = B;
      cv.height = H;
    }
    gl.viewport(0, 0, B, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(this.schaal, 2 / b, 2 / h, 1 / DIEPTE);
    const punten = R.punten;
    gl.bufferData(gl.ARRAY_BUFFER, punten, gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLES, 0, punten.length / PER_PUNT);
  }

  vernietig(): void {
    this.gl.deleteBuffer(this.buffer);
    this.gl.deleteProgram(this.programma);
  }
}

// ---------- uitvoer 2: SVG (IL5) ----------

interface Veelhoek {
  p: V3[];
  kleur: string;
}
interface Knoop {
  /** het vlak: normaal en afstand */
  n: V3;
  d: number;
  /** de veelhoeken in dit vlak, in de volgorde van tekenen (de latere ligt boven, zoals in WebGL) */
  eigen: Veelhoek[];
  voor: Knoop | null;
  achter: Knoop | null;
}

/** mm: dunner dan de dunste laag van een illustratie (0,06 mm) */
const VLAK_EPS = 1e-3;

const zestien = (x: number): string =>
  Math.round(klem(x) * 255)
    .toString(16)
    .padStart(2, "0");

function splits(v: Veelhoek, n: V3, d: number, afstand: number[]): [Veelhoek | null, Veelhoek | null] {
  const voor: V3[] = [];
  const achter: V3[] = [];
  const m = v.p.length;
  for (let i = 0; i < m; i++) {
    const a = v.p[i]!;
    const b = v.p[(i + 1) % m]!;
    const da = afstand[i]!;
    const db = afstand[(i + 1) % m]!;
    if (da >= -VLAK_EPS) voor.push(a);
    if (da <= VLAK_EPS) achter.push(a);
    if ((da > VLAK_EPS && db < -VLAK_EPS) || (da < -VLAK_EPS && db > VLAK_EPS)) {
      const s = meng3(a, b, da / (da - db));
      voor.push(s);
      achter.push(s);
    }
  }
  return [voor.length >= 3 ? { p: voor, kleur: v.kleur } : null, achter.length >= 3 ? { p: achter, kleur: v.kleur } : null];
}

/** Een boom van vlakken: daarmee staan de veelhoeken exact van achter naar voor, ook een dunne laag op een groot vlak. */
/** De normaal van een veelhoek uit al zijn punten (ook goed als de eerste drie op één lijn liggen). */
function normaalVan(p: V3[]): V3 {
  let x = 0;
  let y = 0;
  let z = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!;
    const b = p[(i + 1) % p.length]!;
    x += (a[1] - b[1]) * (a[2] + b[2]);
    y += (a[2] - b[2]) * (a[0] + b[0]);
    z += (a[0] - b[0]) * (a[1] + b[1]);
  }
  return eenheid([x, y, z]);
}

/** Een boom van vlakken: daarmee staan de veelhoeken exact van achter naar voor, ook een dunne laag op een groot vlak. */
function bouwBoom(alle: Veelhoek[]): Knoop | null {
  const lijst = alle.filter((v) => oppervlak(v.p) >= KLEINSTE_VLAK); // een splinter is niet te zien en geeft geen vlak
  const eerste = lijst[0];
  if (!eerste) return null;
  const n = normaalVan(eerste.p);
  const d = inp(n, eerste.p[0]!);
  const eigen: Veelhoek[] = [eerste];
  const voor: Veelhoek[] = [];
  const achter: Veelhoek[] = [];
  for (let i = 1; i < lijst.length; i++) {
    const v = lijst[i]!;
    const afstand = v.p.map((q) => inp(n, q) - d);
    const hoogste = Math.max(...afstand);
    const laagste = Math.min(...afstand);
    if (laagste >= -VLAK_EPS && hoogste <= VLAK_EPS) eigen.push(v);
    else if (laagste >= -VLAK_EPS) voor.push(v);
    else if (hoogste <= VLAK_EPS) achter.push(v);
    else {
      const [a, b] = splits(v, n, d, afstand);
      if (a) voor.push(a);
      if (b) achter.push(b);
    }
  }
  return { n, d, eigen, voor: bouwBoom(voor), achter: bouwBoom(achter) };
}

function vanAchterNaarVoor(k: Knoop | null, uit: Veelhoek[]): void {
  if (!k) return;
  // de kijker staat op +z: wijst de normaal naar de kijker, dan ligt "achter" het verst weg
  const [ver, dichtbij] = k.n[2] > 0 ? [k.achter, k.voor] : [k.voor, k.achter];
  vanAchterNaarVoor(ver, uit);
  for (const v of k.eigen) uit.push(v);
  vanAchterNaarVoor(dichtbij, uit);
}

const oppervlak = (p: V3[]): number => {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!;
    const b = p[(i + 1) % p.length]!;
    s += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(s) / 2;
};

/** px²: een kleiner vlak is niet te zien */
const KLEINSTE_VLAK = 0.02;
/** px: een dunne rand in de eigen kleur dicht de naad tussen twee vlakken van dezelfde kleur */
const NAAD = 0.7;

/**
 * IL5: het beeld van de tekenaar als SVG: dezelfde driehoeken, geprojecteerd en van achter naar voor gesorteerd,
 * elk als <polygon> met de berekende kleur. Sier: aria-hidden.
 */
export function alsSvg(R: Tekenaar, breedte = BREEDTE, hoogte = HOOGTE): string {
  const f = R.punten;
  const lijst: Veelhoek[] = [];
  const zelfde = (a: V3, b: V3) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  let vorige: Veelhoek | null = null;
  for (let i = 0; i + PER_DRIEHOEK <= f.length; i += PER_DRIEHOEK) {
    const p: V3[] = [0, 1, 2].map((j) => [f[i + j * PER_PUNT]!, f[i + j * PER_PUNT + 1]!, f[i + j * PER_PUNT + 2]!] as V3);
    const kleur = "#" + zestien(f[i + 3]!) + zestien(f[i + 4]!) + zestien(f[i + 5]!);
    // een vierhoek of een schijf komt als een waaier van driehoeken om één punt: die worden weer één veelhoek (geen naad)
    if (vorige && vorige.kleur === kleur && zelfde(vorige.p[0]!, p[0]!) && zelfde(vorige.p[vorige.p.length - 1]!, p[1]!)) {
      vorige.p.push(p[2]!);
      continue;
    }
    vorige = { p, kleur };
    lijst.push(vorige);
  }
  for (const v of lijst) {
    // een hele schijf: het middelpunt en het dubbele punt op de rand vervallen
    if (v.p.length > 4 && zelfde(v.p[1]!, v.p[v.p.length - 1]!)) v.p = v.p.slice(2);
  }
  const gesorteerd: Veelhoek[] = [];
  vanAchterNaarVoor(bouwBoom(lijst), gesorteerd);
  const getal = (x: number) => String(Math.round(x * 10) / 10);
  const delen: string[] = [];
  let kleur = "";
  for (const v of gesorteerd) {
    if (v.kleur !== kleur) {
      if (kleur) delen.push("</g>");
      kleur = v.kleur;
      delen.push(`<g fill="${kleur}" stroke="${kleur}">`);
    }
    delen.push(`<polygon points="${v.p.map((q) => `${getal(breedte / 2 + q[0])},${getal(hoogte / 2 - q[1])}`).join(" ")}"/>`);
  }
  if (kleur) delen.push("</g>");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breedte} ${hoogte}" aria-hidden="true" focusable="false" ` +
    `stroke-width="${NAAD}" stroke-linejoin="round">${delen.join("")}</svg>`
  );
}
