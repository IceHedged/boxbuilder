// H25.2.3 (plan 0.8, 3.3): de vaste set symbolen. Geen ander symbool zonder een regel in H25. Elk symbool past in
// een vierkant van `s` mm met de linkerbovenhoek op (x, y). Zonder DOM: geeft SVG-tekst.
import type { SymboolSoort } from "../kern/instructie/handeling";

const n3 = (n: number) => String(Math.round(n * 1000) / 1000 + 0);

export interface SymboolKleuren {
  actie: string;
  lijm: string;
}

function lijn(punten: [number, number][], kleur: string, dikte: number, extra = ""): string {
  return `<path d="${punten.map((p, i) => `${i ? "L" : "M"}${n3(p[0])} ${n3(p[1])}`).join(" ")}" fill="none" stroke="${kleur}" stroke-width="${n3(dikte)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
}

/** Een gevulde pijlpunt in p, wijzend in richting (dx, dy). */
export function punt(p: [number, number], d: [number, number], grootte: number, kleur: string): string {
  const l = Math.hypot(d[0], d[1]) || 1;
  const u = [d[0] / l, d[1] / l];
  const a: [number, number] = [p[0] - u[0]! * grootte + u[1]! * grootte * 0.45, p[1] - u[1]! * grootte - u[0]! * grootte * 0.45];
  const b: [number, number] = [p[0] - u[0]! * grootte - u[1]! * grootte * 0.45, p[1] - u[1]! * grootte + u[0]! * grootte * 0.45];
  return `<path d="M${n3(p[0])} ${n3(p[1])} L${n3(a[0])} ${n3(a[1])} L${n3(b[0])} ${n3(b[1])} Z" fill="${kleur}"/>`;
}

/** Een zigzag van a naar b met `n` tanden (BT6: aandrukken, wrijven). */
export function zigzag(a: [number, number], b: [number, number], n: number, hoogte: number): [number, number][] {
  const d = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(d[0]!, d[1]!) || 1;
  const nrm = [-d[1]! / l, d[0]! / l];
  const uit: [number, number][] = [a];
  for (let i = 1; i < 2 * n; i++) {
    const t = i / (2 * n);
    const s = i % 2 ? hoogte : -hoogte;
    uit.push([a[0] + d[0]! * t + nrm[0]! * s, a[1] + d[1]! * t + nrm[1]! * s]);
  }
  uit.push(b);
  return uit;
}

/** 3.3: één symbool. */
export function symboolSvg(soort: SymboolSoort, x: number, y: number, s: number, k: SymboolKleuren, tekst?: string): string {
  const X = (f: number) => x + f * s;
  const Y = (f: number) => y + f * s;
  const d = s * 0.07;
  const zw = "#222";
  switch (soort) {
    case "lijm": {
      // penseel met arcering eronder
      const steel = lijn([[X(0.62), Y(0.05)], [X(0.42), Y(0.45)]], zw, d * 1.4);
      const haar = `<path d="M${n3(X(0.36))} ${n3(Y(0.4))} L${n3(X(0.5))} ${n3(Y(0.48))} L${n3(X(0.34))} ${n3(Y(0.7))} Z" fill="${zw}"/>`;
      const veeg = [0.18, 0.34, 0.5, 0.66].map((f) => lijn([[X(f), Y(0.95)], [X(f + 0.16), Y(0.79)]], k.lijm, d)).join("");
      return `<g data-symbool="lijm">${steel}${haar}<rect x="${n3(X(0.1))}" y="${n3(Y(0.78))}" width="${n3(s * 0.8)}" height="${n3(s * 0.18)}" fill="none" stroke="${k.lijm}" stroke-width="${n3(d * 0.7)}"/>${veeg}</g>`;
    }
    case "aandrukken":
      return `<g data-symbool="aandrukken">${[0.3, 0.7]
        .map((f) => {
          const z = zigzag([X(0.08), Y(f)], [X(0.8), Y(f)], 3, s * 0.08);
          return lijn(z, zw, d) + punt([X(0.95), Y(f)], [1, 0], s * 0.18, zw);
        })
        .join("")}</g>`;
    case "omdraaien": {
      const r = s * 0.36;
      const cx = X(0.5);
      const cy = Y(0.5);
      return `<g data-symbool="omdraaien"><path d="M${n3(cx - r)} ${n3(cy)} A${n3(r)} ${n3(r)} 0 1 1 ${n3(cx + r * 0.2)} ${n3(cy + r * 0.98)}" fill="none" stroke="${zw}" stroke-width="${n3(d)}"/>${punt([cx - r, cy + 0.01], [0, 1], s * 0.16, zw)}<text x="${n3(cx)}" y="${n3(cy + s * 0.1)}" font-family="sans-serif" font-size="${n3(s * 0.28)}" text-anchor="middle" fill="${zw}">180°</text></g>`;
    }
    case "drogen": {
      const r = s * 0.24;
      const cx = X(0.3);
      const cy = Y(0.32);
      const klok = `<circle cx="${n3(cx)}" cy="${n3(cy)}" r="${n3(r)}" fill="none" stroke="${zw}" stroke-width="${n3(d)}"/>${lijn([[cx, cy - r * 0.7], [cx, cy], [cx + r * 0.55, cy]], zw, d)}`;
      const gewicht = `<path d="M${n3(X(0.58))} ${n3(Y(0.55))} L${n3(X(0.92))} ${n3(Y(0.55))} L${n3(X(1))} ${n3(Y(0.72))} L${n3(X(0.5))} ${n3(Y(0.72))} Z" fill="${zw}"/>`;
      return `<g data-symbool="drogen">${klok}${gewicht}${tekst ? `<text x="${n3(X(0.5))}" y="${n3(Y(1.02))}" font-family="sans-serif" font-size="${n3(s * 0.26)}" text-anchor="middle" fill="${zw}">${tekst}</text>` : ""}</g>`;
    }
    case "snijden":
      return `<g data-symbool="snijden"><path d="M${n3(X(0.1))} ${n3(Y(0.85))} L${n3(X(0.55))} ${n3(Y(0.4))} L${n3(X(0.68))} ${n3(Y(0.52))} Z" fill="#9aa0a6" stroke="${zw}" stroke-width="${n3(d * 0.6)}"/>${lijn([[X(0.6), Y(0.45)], [X(0.92), Y(0.13)]], zw, d * 2.2)}</g>`;
    case "haaks":
      return `<g data-symbool="haaks">${lijn([[X(0.15), Y(0.1)], [X(0.15), Y(0.85)], [X(0.9), Y(0.85)]], zw, d * 2.2)}${lijn([[X(0.15), Y(0.65)], [X(0.35), Y(0.65)], [X(0.35), Y(0.85)]], zw, d * 0.7)}</g>`;
    case "meetNa": {
      const r = s * 0.34;
      const cx = X(0.5);
      const cy = Y(0.5);
      return `<g data-symbool="meetNa"><path d="M${n3(cx + r)} ${n3(cy)} A${n3(r)} ${n3(r)} 0 1 0 ${n3(cx)} ${n3(cy + r)}" fill="none" stroke="${zw}" stroke-width="${n3(d)}"/>${punt([cx + r, cy + 0.02], [0, 1], s * 0.16, zw)}</g>`;
    }
    case "geest":
      return `<g data-symbool="geest"><path d="M${n3(X(0.05))} ${n3(Y(0.5))} Q${n3(X(0.5))} ${n3(Y(0.1))} ${n3(X(0.95))} ${n3(Y(0.5))} Q${n3(X(0.5))} ${n3(Y(0.9))} ${n3(X(0.05))} ${n3(Y(0.5))} Z" fill="none" stroke="${zw}" stroke-width="${n3(d)}"/><circle cx="${n3(X(0.5))}" cy="${n3(Y(0.5))}" r="${n3(s * 0.12)}" fill="${zw}"/>${lijn([[X(0.05), Y(0.92)], [X(0.95), Y(0.92)]], zw, d * 0.7, ` stroke-dasharray="${n3(s * 0.08)} ${n3(s * 0.06)}"`)}</g>`;
    case "herhaal":
      return `<g data-symbool="herhaal"><text x="${n3(X(0.5))}" y="${n3(Y(0.68))}" font-family="sans-serif" font-size="${n3(s * 0.5)}" text-anchor="middle" font-weight="bold" fill="${zw}">${tekst ?? "× n"}</text></g>`;
  }
}
