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
      // 3.3a (STOP 1): een platte kwast (steel, metalen bus, haren met lijm), schuin, en een lijmstreek eronder
      const g = (inhoud: string) => `<g transform="translate(${n3(X(0.58))} ${n3(Y(0.4))}) rotate(40) scale(${n3(s / 10)})">${inhoud}</g>`;
      const steel = `<path d="M-0.9 -6 Q-0.9 -6.8 0 -6.8 Q0.9 -6.8 0.9 -6 L0.75 -1.2 L-0.75 -1.2 Z" fill="#7a5230" stroke="${zw}" stroke-width="0.2"/>`;
      const bus = `<rect x="-1.15" y="-1.4" width="2.3" height="1.9" fill="#b8bcc2" stroke="${zw}" stroke-width="0.2"/><path d="M-1.15 -0.6 h2.3" stroke="${zw}" stroke-width="0.12"/>`;
      const haren = `<path d="M-1.15 0.5 L1.15 0.5 L1.5 3.2 L-1.5 3.2 Z" fill="#e8dcc0" stroke="${zw}" stroke-width="0.2"/><path d="M-1.5 2.4 L1.5 2.4 L1.5 3.2 L-1.5 3.2 Z" fill="${k.lijm}"/>`;
      const streek = `<path d="M${n3(X(0.06))} ${n3(Y(0.93))} Q${n3(X(0.3))} ${n3(Y(0.78))} ${n3(X(0.62))} ${n3(Y(0.86))}" stroke="${k.lijm}" stroke-width="${n3(s * 0.1)}" stroke-linecap="round" fill="none"/>`;
      return `<g data-symbool="lijm">${streek}${g(steel + bus + haren)}</g>`;
    }
    case "aandrukken": {
      // BT6a: rechte aanloop, zigzag, rechte uitloop; de punt op de as
      return `<g data-symbool="aandrukken">${[0.3, 0.72]
        .map((f) => {
          const z = zigzag([X(0.22), Y(f)], [X(0.68), Y(f)], 2, s * 0.08);
          return lijn([[X(0.04), Y(f)], ...z, [X(0.8), Y(f)]], zw, d) + punt([X(0.96), Y(f)], [1, 0], s * 0.18, zw);
        })
        .join("")}</g>`;
    }
    case "omdraaien": {
      const r = s * 0.36;
      const cx = X(0.5);
      const cy = Y(0.5);
      return `<g data-symbool="omdraaien"><path d="M${n3(cx - r)} ${n3(cy)} A${n3(r)} ${n3(r)} 0 1 1 ${n3(cx + r * 0.2)} ${n3(cy + r * 0.98)}" fill="none" stroke="${zw}" stroke-width="${n3(d)}"/>${punt([cx - r, cy + 0.01], [0, 1], s * 0.16, zw)}<text x="${n3(cx)}" y="${n3(cy + s * 0.1)}" font-family="sans-serif" font-size="${n3(Math.max(2.8, s * 0.28))}" text-anchor="middle" fill="${zw}">180°</text></g>`;
    }
    case "drogen": {
      const r = s * 0.24;
      const cx = X(0.3);
      const cy = Y(0.32);
      const klok = `<circle cx="${n3(cx)}" cy="${n3(cy)}" r="${n3(r)}" fill="none" stroke="${zw}" stroke-width="${n3(d)}"/>${lijn([[cx, cy - r * 0.7], [cx, cy], [cx + r * 0.55, cy]], zw, d)}`;
      const gewicht = `<path d="M${n3(X(0.58))} ${n3(Y(0.55))} L${n3(X(0.92))} ${n3(Y(0.55))} L${n3(X(1))} ${n3(Y(0.72))} L${n3(X(0.5))} ${n3(Y(0.72))} Z" fill="${zw}"/>`;
      return `<g data-symbool="drogen">${klok}${gewicht}${tekst ? `<text x="${n3(X(0.5))}" y="${n3(Y(1.02))}" font-family="sans-serif" font-size="${n3(Math.max(2.8, s * 0.26))}" text-anchor="middle" fill="${zw}">${tekst}</text>` : ""}</g>`;
    }
    case "snijden": {
      // 3.3a (STOP 1): een hobbymes (silhouet): ribbelige greep, klembus, schuin lemmet
      const g = (inhoud: string) => `<g transform="translate(${n3(X(0.5))} ${n3(Y(0.5))}) rotate(-40) scale(${n3(s / 10)})">${inhoud}</g>`;
      const greep = `<rect x="-5" y="-0.8" width="5.6" height="1.6" rx="0.6" fill="${zw}"/>` + [-4.2, -3.4, -2.6, -1.8, -1].map((x) => `<path d="M${x} -0.8 v1.6" stroke="#777" stroke-width="0.18"/>`).join("");
      const bus = `<path d="M0.6 -0.9 L2 -0.55 L2 0.55 L0.6 0.9 Z" fill="#b8bcc2" stroke="${zw}" stroke-width="0.15"/>`;
      const lemmet = `<path d="M2 -0.45 L5.2 -0.45 L3.2 0.55 L2 0.55 Z" fill="#e6e8eb" stroke="${zw}" stroke-width="0.18" stroke-linejoin="round"/>`;
      return `<g data-symbool="snijden">${g(greep + bus + lemmet)}</g>`;
    }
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
