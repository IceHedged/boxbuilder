// Plan 0.7, S3, K3: tekeningen zijn SVG. Eén SVG toont in de app en gaat in de PDF.
// Dezelfde tekenopdrachten als de ReportLab-canvas van StabApp (jsb/template.py, Frame): coördinaten in mm,
// y omhoog vanaf de onderkant van de pagina; de SVG zelf heeft y omlaag (viewBox in mm).
import { breedtePt, MM, type Letter } from "../../gedeeld/lettertype/maten";
import { Box } from "./labels";

export type Kleur = string;
export const ZWART = "#000000";
export const WIT = "#ffffff";
export const GRIJS = "#737373"; // Color(0.45, 0.45, 0.45)
export const LICHT = "#bfbfbf"; // Color(0.75, 0.75, 0.75)
export const DRAAD = "#b8860b"; // draadgoud van het afgewerkte patroon
export const RAND = "#6b6b6b"; // rugrand van het afgewerkte patroon

const n3 = (v: number) => {
  const r = Math.round(v * 1000) / 1000;
  return Object.is(r, -0) ? "0" : String(r);
};
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const letterAttr = (l: Letter) =>
  `font-family="Libron"${l.includes("Bold") ? ' font-weight="bold"' : ""}${l.includes("Italic") ? ' font-style="italic"' : ""}`;

/** Een pagina: verzamelt SVG-elementen. Breedte en hoogte in mm. */
export class Pagina {
  delen: string[] = [];
  defs: string[] = [];
  private teller = 0;
  constructor(
    public breedte: number,
    public hoogte: number,
  ) {}
  /** y omhoog (mm) → y omlaag (SVG). */
  Y(y: number): number {
    return this.hoogte - y;
  }
  svg(extra = ""): string {
    const defs = this.defs.length ? `<defs>${this.defs.join("")}</defs>` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.breedte}mm" height="${this.hoogte}mm" viewBox="0 0 ${this.breedte} ${this.hoogte}"${extra}>${defs}${this.delen.join("")}</svg>`;
  }
  lijn(x1: number, y1: number, x2: number, y2: number, w: number, kleur: Kleur = ZWART, dash?: number[], kap?: "round") {
    this.delen.push(
      `<line x1="${n3(x1)}" y1="${n3(this.Y(y1))}" x2="${n3(x2)}" y2="${n3(this.Y(y2))}" stroke="${kleur}" stroke-width="${n3(w)}"${dash ? ` stroke-dasharray="${dash.map(n3).join(" ")}"` : ""}${kap ? ` stroke-linecap="${kap}"` : ""}/>`,
    );
  }
  cirkel(x: number, y: number, r: number, vul: Kleur | null, lijn: Kleur | null, w = 0) {
    this.delen.push(
      `<circle cx="${n3(x)}" cy="${n3(this.Y(y))}" r="${n3(r)}" fill="${vul ?? "none"}"${lijn ? ` stroke="${lijn}" stroke-width="${n3(w)}"` : ""}/>`,
    );
  }
  pad(punten: [number, number][], vul: Kleur | null, lijn: Kleur | null = null, w = 0, dicht = true) {
    const d = punten.map(([x, y], i) => `${i ? "L" : "M"}${n3(x)} ${n3(this.Y(y))}`).join("") + (dicht ? "Z" : "");
    this.delen.push(`<path d="${d}" fill="${vul ?? "none"}"${lijn ? ` stroke="${lijn}" stroke-width="${n3(w)}"` : ""}/>`);
  }
  rechthoek(x: number, y: number, b: number, h: number, vul: Kleur | null, lijn: Kleur | null = null, w = 0, dash?: number[]) {
    this.delen.push(
      `<rect x="${n3(x)}" y="${n3(this.Y(y + h))}" width="${n3(b)}" height="${n3(h)}" fill="${vul ?? "none"}"${lijn ? ` stroke="${lijn}" stroke-width="${n3(w)}"` : ""}${dash ? ` stroke-dasharray="${dash.map(n3).join(" ")}"` : ""}/>`,
    );
  }
  /** Tekst met de basislijn op (x, y), links uitgelijnd (we rekenen de breedte zelf: geen DOM nodig). */
  tekst(x: number, y: number, s: string, grootte: number, l: Letter = "Libron", kleur: Kleur = ZWART, rot = 0, extra = "") {
    const ys = this.Y(y);
    const tr = rot ? ` transform="rotate(${n3(-rot)} ${n3(x)} ${n3(ys)})"` : "";
    this.delen.push(
      `<text x="${n3(x)}" y="${n3(ys)}" ${letterAttr(l)} font-size="${n3(grootte / MM)}"${kleur !== ZWART ? ` fill="${kleur}"` : ""}${tr}${extra} xml:space="preserve">${esc(s)}</text>`,
    );
  }
  /** Tekent f binnen een uitsnede (SVG-element(en) in paginacoördinaten, y omlaag). */
  knip(vorm: string, f: () => void) {
    const id = `k${++this.teller}`;
    this.defs.push(`<clipPath id="${id}">${vorm}</clipPath>`);
    this.delen.push(`<g clip-path="url(#${id})">`);
    f();
    this.delen.push("</g>");
  }
  /** Ruwe SVG toevoegen (al in paginacoördinaten). */
  ruw(s: string) {
    this.delen.push(s);
  }
  /** Een groep met een eigen (data-)attribuut, voor tests en het voorbeeld in de app. */
  groep(attr: string, f: () => void) {
    this.delen.push(`<g ${attr}>`);
    f();
    this.delen.push("</g>");
  }
}

/** Patroon-mm → pagina-mm, met oorsprong (ox, oy) in pagina-mm en schaal s (Frame in template.py). */
export class Frame {
  constructor(
    public p: Pagina,
    public ox: number,
    public oy: number,
    public s = 1.0,
  ) {}
  P(x: number, y: number): [number, number] {
    return [this.ox + x * this.s, this.oy + y * this.s];
  }
  line(p: [number, number], q: [number, number], w = 0.3, kleur: Kleur = ZWART, dash?: number[]) {
    const [x1, y1] = this.P(p[0], p[1]);
    const [x2, y2] = this.P(q[0], q[1]);
    this.p.lijn(x1, y1, x2, y2, w, kleur, dash);
  }
  dot(x: number, y: number, r = 0.5, kleur: Kleur = ZWART) {
    const [X, Y] = this.P(x, y);
    this.p.cirkel(X, Y, r * this.s, kleur, null);
  }
  /** Ring: de lijndikte is in punten (zoals in de Python-versie: setLineWidth(w) zonder × MM). */
  ring(x: number, y: number, r = 1.0, w = 0.3, kleur: Kleur = ZWART) {
    const [X, Y] = this.P(x, y);
    this.p.cirkel(X, Y, r * this.s, null, kleur, w / MM);
  }
  tri(x: number, y: number, size = 1.8) {
    const [X, Y] = this.P(x, y);
    const s = size * this.s;
    this.p.pad(
      [
        [X - s, Y - s * 0.3],
        [X + s, Y - s * 0.3],
        [X, Y + s * 1.2],
      ],
      GRIJS,
    );
  }
  /** (x, y) in patroon-mm is het ankerpunt. anchor: sw, s, se, nw, n, ne, w, e, c. Geeft het vak in patroon-mm. */
  text(x: number, y: number, s: string, size = 8, font: Letter = "Libron", anchor = "sw", kleur: Kleur = ZWART, rot = 0): Box {
    const w = breedtePt(s, font, size);
    const h = size * 0.7;
    const [X, Y] = this.P(x, y);
    const hor = ["sw", "nw", "w"].includes(anchor) ? "w" : ["se", "ne", "e"].includes(anchor) ? "e" : "c";
    const ver = ["sw", "s", "se"].includes(anchor) ? "s" : ["nw", "n", "ne"].includes(anchor) ? "n" : "c";
    const dx = { w: 0, c: -w / 2, e: -w }[hor];
    const dy = { s: 0, c: -h / 2, n: -h }[ver];
    // ReportLab: translate(X, Y); rotate(rot); drawString(dx, dy)
    const r = (rot * Math.PI) / 180;
    const bx = X + (dx * Math.cos(r) - dy * Math.sin(r)) / MM;
    const by = Y + (dx * Math.sin(r) + dy * Math.cos(r)) / MM;
    this.p.tekst(bx, by, s, size, font, kleur, rot);
    return new Box(x + dx / MM / this.s, y + dy / MM / this.s, w / MM / this.s, h / MM / this.s);
  }
  textBox(x: number, y: number, s: string, size = 8, font: Letter = "Libron", tag = "t", anchor = "sw", rot = 0): Box {
    let b = this.text(x, y, s, size, font, anchor, ZWART, rot);
    b.tag = tag;
    if (rot === 90) b = new Box(x - b.h, y, b.h, b.w, tag);
    return b;
  }
  /** Pijl als lijnen (Libron heeft geen pijlteken). (x, y) = staart, patroon-mm. */
  arrow(x: number, y: number, length = 4.0, direction = 1, w = 0.3) {
    const x2 = x + direction * length;
    this.line([x, y], [x2, y], w);
    this.line([x2, y], [x2 - direction * 1.2, y + 0.8], w);
    this.line([x2, y], [x2 - direction * 1.2, y - 0.8], w);
  }
  crosshair(x: number, y: number, a = 2.5) {
    this.line([x - a, y], [x + a, y], 0.2);
    this.line([x, y - a], [x, y + a], 0.2);
    this.dot(x, y, 0.45);
  }
  holeCircle(x: number, y: number, r = 0.8) {
    const [X, Y] = this.P(x, y);
    this.p.cirkel(X, Y, r * this.s, WIT, ZWART, 0.3);
  }
}

/** Afbreken van een tekst op een breedte in mm (template.py _wrap_text). */
export function wrapText(s: string, breedte: number, grootte: number, l: Letter = "Libron"): string[] {
  const regels: string[] = [];
  let cur = "";
  for (const w of s.split(/\s+/).filter(Boolean)) {
    const t = (cur + " " + w).trim();
    if (breedtePt(t, l, grootte) / MM > breedte && cur) {
      regels.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) regels.push(cur);
  return regels;
}
