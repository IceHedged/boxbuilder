// KaftCraft, KC:RL10, KC:RL11, KC:RL13: per vlak met reliëf een blad met de snijmal op ware grootte en de werkstappen.
import type { Exportkeuzes } from "../kern/ontwerp";
import type { Reliefstuk } from "../kern/reliefvlakken";
import { reliefcode } from "../kern/stukken";
import { BLAUW, breed, GRIJS, INKT, lijn, maakBlad, Pen, r3, regelsVan, tekst, vak, type Blad } from "./blad";

export type Vertaler = (sleutel: string, waarden?: Record<string, string | number>) => string;

/** De werkstappen: met de Cricut of met de hand, verdiept of verhoogd. */
export function malstappen(q: Reliefstuk, relief: Exportkeuzes["relief"], t: Vertaler, g: (v: number) => string): string[] {
  const hand = relief === "hand";
  const v = reliefcode(q);
  const o = q.hoog ? q.code : `${q.code}${q.waar === "doos" ? "-" : ""}1`;
  const maat = { l: g(q.plaat.l), b: g(q.plaat.b) };
  const e = g(q.laag);
  if (q.hoog)
    return [
      ...(hand ? [t("mal.h1", { v, o, e, ...maat }), t("mal.s2h", { v })] : [t("mal.s2c", { v, e })]),
      t("mal.h3", { o, v }), t("mal.h4", { o, n: q.stukken }), t("mal.s5"), t("mal.h6"),
    ];
  return [
    t(hand ? "mal.s1h" : "mal.s1c", { o, v, e, d: g(q.dikte - q.laag), ...maat }),
    t(hand ? "mal.s2h" : "mal.s2c", { v, e }),
    t("mal.s3", { o, v }),
    ...(q.eilanden ? [t("mal.s4", { n: q.eilanden })] : []),
    t("mal.s5"), t("mal.s6"),
    ...(q.waar === "doos" ? [t("mal.doos", { c: q.code })] : []),
  ];
}

export function mal(q: Reliefstuk, relief: Exportkeuzes["relief"], boek: string, t: Vertaler, g: (v: number) => string): Blad {
  const v = reliefcode(q);
  const onder = q.hoog ? q.code : `${q.code}${q.waar === "doos" ? "-" : ""}1`;
  const titel = t("mal.titel", { n: q.naam, c: `${onder} + ${v}` });
  const { l, b } = q.plaat;
  const stappen = malstappen(q, relief, t, g);
  const y0 = 31;
  let s = tekst(12, y0, t(q.hoog ? "mal.hoog" : "mal.laag"), 3.2) + tekst(12, y0 + 5, t("mal.stukken", { n: q.stukken + q.eilanden }), 3.2);
  // y omlaag, vanaf het midden van de plaat
  const punten = q.c.flat();
  const [x1, x2] = [Math.min(...punten.map((p) => p[0])), Math.max(...punten.map((p) => p[0]))];
  const [y1, y2] = [Math.min(...punten.map((p) => -p[1])), Math.max(...punten.map((p) => -p[1]))];
  const top = 40;
  const stapruimte = stappen.reduce((n, r) => n + regelsVan(r, 180, 3.1) * 4.34 + 0.5, 0);
  const ruim = 287 - stapruimte - 6 - top;
  const heel = l <= 186 && b <= ruim;
  const [w, h] = [x2 - x1, y2 - y1];
  // past ook de vorm niet, dan tekent het blad haar kleiner en zegt dat: het snijbestand heeft de ware grootte
  const k = heel ? 1 : Math.min(1, 186 / w, (ruim - 14) / h);
  const cx = 105;
  const cy = top + (heel ? b / 2 : (h * k) / 2) + 1;
  const [mx, my] = heel ? [0, 0] : [(x1 + x2) / 2, (y1 + y2) / 2];
  const X = (x: number) => cx + (x - mx) * k;
  const Y = (y: number) => cy + (y - my) * k;
  if (heel) s += vak(X(-l / 2), Y(-b / 2), l, b, "#ffffff");
  const pad = q.c.map((c) => `M${c.map(([x, y]) => `${r3(X(x))} ${r3(Y(-y))}`).join("L")}Z`).join("");
  s += `<path d="${pad}" fill="#dfe6ee" fill-rule="evenodd" stroke="${INKT}" stroke-width="0.25"/>`;
  const links = x1 + l / 2;
  const boven = y1 + b / 2;
  if (heel) {
    // de afstand van de vorm tot elke rand
    const maat = (ax: number, ay: number, bx: number, by: number, waarde: number) => {
      if (waarde < 1) return "";
      const lang = breed(g(waarde), 2.8);
      const [hx, hy] = [(ax + bx) / 2, (ay + by) / 2];
      const liggend = ay === by;
      const op = waarde > lang + 2 ? vak(hx - lang / 2 - 0.8, hy - 1.9, lang + 1.6, 3.8, "#ffffff", "none", 0) + tekst(hx, hy + 1, g(waarde), 2.8, { anker: "middle", kleur: BLAUW }) : liggend ? tekst(hx, hy - 1, g(waarde), 2.8, { anker: "middle", kleur: BLAUW }) : tekst(hx + 2, hy, g(waarde), 2.8, { kleur: BLAUW });
      return lijn(ax, ay, bx, by, BLAUW, 0.25, "1.5 1") + op;
    };
    const ym = Y((y1 + y2) / 2);
    const xm = X((x1 + x2) / 2);
    s += maat(X(-l / 2), ym, X(x1), ym, links) + maat(X(x2), ym, X(l / 2), ym, l / 2 - x2) + maat(xm, Y(-b / 2), xm, Y(y1), boven) + maat(xm, Y(y2), xm, Y(b / 2), b / 2 - y2);
  }
  const pen = new Pen(cy + (heel ? b / 2 : (h * k) / 2) + 6);
  if (!heel) {
    pen.alinea(12, t("mal.deels", { x: g(links), y: g(boven) }), 186, 3.1, { vet: true });
    if (k < 1) pen.alinea(12, t("mal.kleiner", { p: Math.round(k * 100) }), 186, 3.1, { vet: true });
    pen.y += 1;
  }
  stappen.forEach((r, i) => {
    pen.svg += tekst(12, pen.y, `${i + 1}.`, 3.1);
    pen.alinea(18, r, 180, 3.1);
    pen.y += 0.5;
  });
  // de controlelijn: gemeten op papier is zij 50 mm
  s += pen.svg + lijn(148, y0 + 4, 198, y0 + 4, INKT, 0.3) + lijn(148, y0 + 2.5, 148, y0 + 5.5) + lijn(198, y0 + 2.5, 198, y0 + 5.5) + tekst(198, y0 + 1.6, t("mal.blok"), 2.6, { anker: "end", kleur: GRIJS });
  return maakBlad(titel, boek, "relief", s);
}
