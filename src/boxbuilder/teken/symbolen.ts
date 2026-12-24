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

/** HT5 (H25.13, 0.9.0): de tijd naast het symbool "drogen": 1 mm lucht; de breedte van de tekst (schreefloos, 0,55 × de grootte per teken). */
export const DROGEN_TEKST = { lucht: 1, breedte: (tekst: string, s: number): number => tekst.length * Math.max(2.8, s * 0.26) * 0.55 };

/** H27.31, ZN4, V530, V624 (W17: akkoord bij STOP 1): het draaipunt: een stip met een ring; de straal van de ring op papier (mm). */
export const DRAAIPUNT_STRAAL = 1.1;
export function draaipuntSvg(x: number, y: number, r = DRAAIPUNT_STRAAL): string {
  return `<g data-draaipunt="1"><circle cx="${n3(x)}" cy="${n3(y)}" r="${n3(r * 1.3)}" fill="#ffffff"/><circle cx="${n3(x)}" cy="${n3(y)}" r="${n3(r)}" fill="#ffffff" stroke="#222" stroke-width="${n3(r * 0.28)}"/><circle cx="${n3(x)}" cy="${n3(y)}" r="${n3(r * 0.45)}" fill="#222"/></g>`;
}

/** 3.3: één symbool. `naast` (HT5): de tekst van "drogen" rechts van het symbool in plaats van eronder. */
export function symboolSvg(soort: SymboolSoort, x: number, y: number, s: number, k: SymboolKleuren, tekst?: string, naast = false): string {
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
      return `<g data-symbool="omdraaien"><path d="M${n3(cx - r)} ${n3(cy)} A${n3(r)} ${n3(r)} 0 1 1 ${n3(cx + r * 0.2)} ${n3(cy + r * 0.98)}" fill="none" stroke="${zw}" stroke-width="${n3(d)}"/>${punt([cx - r, cy + 0.01], [0, 1], s * 0.16, zw)}</g>`; // W10: zonder "180°" (te klein voor 2,8 mm; de draaipijl in het beeld noemt het)
    }
    case "drogen": {
      const r = s * 0.24;
      const cx = X(0.3);
      const cy = Y(0.32);
      const klok = `<circle cx="${n3(cx)}" cy="${n3(cy)}" r="${n3(r)}" fill="none" stroke="${zw}" stroke-width="${n3(d)}"/>${lijn([[cx, cy - r * 0.7], [cx, cy], [cx + r * 0.55, cy]], zw, d)}`;
      const gewicht = `<path d="M${n3(X(0.58))} ${n3(Y(0.55))} L${n3(X(0.92))} ${n3(Y(0.55))} L${n3(X(1))} ${n3(Y(0.72))} L${n3(X(0.5))} ${n3(Y(0.72))} Z" fill="${zw}"/>`;
      // HT5 (H25.13, 0.9.0): de tijd rechts van het symbool, 1 mm ernaast, met het midden van de tekst op het midden
      // van het symbool: zij ligt niet over de klok en niet over het gewicht
      if (tekst && naast) {
        const grootte = Math.max(2.8, s * 0.26);
        return `<g data-symbool="drogen">${klok}${gewicht}<text x="${n3(X(1) + DROGEN_TEKST.lucht)}" y="${n3(Y(0.5) + 0.36 * grootte)}" font-family="sans-serif" font-size="${n3(grootte)}" text-anchor="start" fill="${zw}" data-tijd="naast">${tekst}</text></g>`;
      }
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
      // H25.2.3 (bouwplan 0.8.7, blinde lezer H-1, besluit STOP 3): een liniaal met maatstreepjes en een vinkje erboven.
      // Was een ronde pijl: die las als "omdraaien".
      const liniaal = `<rect x="${n3(X(0.04))}" y="${n3(Y(0.56))}" width="${n3(s * 0.92)}" height="${n3(s * 0.34)}" fill="#f1dfc0" stroke="${zw}" stroke-width="${n3(d * 0.8)}"/>`;
      const streepjes = [0.2, 0.35, 0.5, 0.65, 0.8].map((f, i) => lijn([[X(f), Y(0.56)], [X(f), Y(i % 2 ? 0.68 : 0.74)]], zw, d * 0.6)).join("");
      const vink = lijn([[X(0.3), Y(0.24)], [X(0.46), Y(0.42)], [X(0.78), Y(0.06)]], zw, d * 1.4);
      return `<g data-symbool="meetNa">${liniaal}${streepjes}${vink}</g>`;
    }
    case "geest":
      return `<g data-symbool="geest"><path d="M${n3(X(0.05))} ${n3(Y(0.5))} Q${n3(X(0.5))} ${n3(Y(0.1))} ${n3(X(0.95))} ${n3(Y(0.5))} Q${n3(X(0.5))} ${n3(Y(0.9))} ${n3(X(0.05))} ${n3(Y(0.5))} Z" fill="none" stroke="${zw}" stroke-width="${n3(d)}"/><circle cx="${n3(X(0.5))}" cy="${n3(Y(0.5))}" r="${n3(s * 0.12)}" fill="${zw}"/>${lijn([[X(0.05), Y(0.92)], [X(0.95), Y(0.92)]], zw, d * 0.7, ` stroke-dasharray="${n3(s * 0.08)} ${n3(s * 0.06)}"`)}</g>`;
    case "merk": {
      // bouwplan 0.8.6, MH9: een potlood (schuin, punt linksonder) en een stip: een teken zetten, niets plaatsen
      const g = (inhoud: string) => `<g transform="translate(${n3(X(0.52))} ${n3(Y(0.46))}) rotate(-45) scale(${n3(s / 10)})">${inhoud}</g>`;
      const hout = `<path d="M-1 -4.6 L1 -4.6 L1 2 L-1 2 Z" fill="#e8b84a" stroke="${zw}" stroke-width="0.2"/><path d="M-1 -4.6 L1 -4.6 L1 -5.6 L-1 -5.6 Z" fill="#d98c8c" stroke="${zw}" stroke-width="0.2"/>`;
      const punt = `<path d="M-1 2 L1 2 L0 4.6 Z" fill="#f1dfc0" stroke="${zw}" stroke-width="0.2"/><path d="M-0.38 3.6 L0.38 3.6 L0 4.6 Z" fill="${zw}"/>`;
      return `<g data-symbool="merk">${g(hout + punt)}<circle cx="${n3(X(0.16))}" cy="${n3(Y(0.86))}" r="${n3(s * 0.08)}" fill="${zw}"/></g>`;
    }
    case "halveSlag": {
      // bouwplan 0.8.6, MH9: een staande as (streeplijn) met een halve ellips eromheen en een punt: een halve slag om
      // de verticale as. Verschilt van "omdraaien" (een cirkel: op de kop).
      const cx = X(0.5);
      const rx = s * 0.4;
      const ry = s * 0.14;
      const cy = Y(0.58);
      const as = lijn([[cx, Y(0.08)], [cx, Y(0.95)]], zw, d * 0.8, ` stroke-dasharray="${n3(s * 0.08)} ${n3(s * 0.06)}"`);
      return `<g data-symbool="halveSlag">${as}<path d="M${n3(cx - rx)} ${n3(cy)} A${n3(rx)} ${n3(ry)} 0 0 0 ${n3(cx + rx)} ${n3(cy)}" fill="none" stroke="${zw}" stroke-width="${n3(d)}"/>${punt([cx + rx, cy - 0.01], [0, -1], s * 0.16, zw)}</g>`;
    }
    case "ril": {
      // H29, IZ10 (bouwplan 0.8.7): een vouwbeen (schuin, de punt linksonder) op een gestreepte rillijn: rillen
      const g = (inhoud: string) => `<g transform="translate(${n3(X(0.56))} ${n3(Y(0.42))}) rotate(-40) scale(${n3(s / 10)})">${inhoud}</g>`;
      const been = `<path d="M-0.9 -4.8 L0.9 -4.8 L0.9 2.6 Q0 4.6 -0.9 2.6 Z" fill="#efe6d2" stroke="${zw}" stroke-width="0.22"/>`;
      const rillijn = lijn([[X(0.04), Y(0.9)], [X(0.96), Y(0.9)]], zw, d * 0.8, ` stroke-dasharray="${n3(s * 0.1)} ${n3(s * 0.06)}"`);
      return `<g data-symbool="ril">${rillijn}${g(been)}</g>`;
    }
    case "controleer": {
      // HS22 (bouwplan 0.8.8, K8, schets symbool-controleer): een vinkje in een cirkel. De cirkel heeft een straal van
      // 0,4 × de maat en een lijn van 0,07; het vinkje is 1,4 keer zo dik. De winkelhaak blijft "haaks".
      const cirkel = `<circle cx="${n3(X(0.5))}" cy="${n3(Y(0.5))}" r="${n3(s * 0.4)}" fill="none" stroke="${zw}" stroke-width="${n3(d)}"/>`;
      const vink = lijn([[X(0.31), Y(0.52)], [X(0.45), Y(0.66)], [X(0.7), Y(0.36)]], zw, d * 1.4);
      return `<g data-symbool="controleer">${cirkel}${vink}</g>`;
    }
    case "draaipunt":
      // H27.31, ZN4, V530, V624 (W17: akkoord bij STOP 1): een stip met een ring, zoals in de beelden
      return `<g data-symbool="draaipunt">${draaipuntSvg(X(0.5), Y(0.5), s * 0.3)}</g>`;
    case "doorsnede": {
      // V624: een cirkel met een kleine doorsnede: de kop, een dik en een dun deel, de splitpen en de benen
      const vak = (fx: number, fy: number, fb: number, fh: number, vul: string) => `<rect x="${n3(X(fx))}" y="${n3(Y(fy))}" width="${n3(fb * s)}" height="${n3(fh * s)}" fill="${vul}" stroke="${zw}" stroke-width="${n3(d * 0.4)}"/>`;
      return `<g data-symbool="doorsnede">${vak(0.1, 0.3, 0.8, 0.26, "#e2dfd8")}${vak(0.06, 0.56, 0.88, 0.13, "#b9b5ab")}<path d="M${n3(X(0.32))} ${n3(Y(0.25))} h${n3(s * 0.36)} M${n3(X(0.5))} ${n3(Y(0.25))} V${n3(Y(0.74))}" stroke="${zw}" stroke-width="${n3(s * 0.09)}" fill="none"/><path d="M${n3(X(0.27))} ${n3(Y(0.74))} h${n3(s * 0.46)}" stroke="${k.actie}" stroke-width="${n3(s * 0.09)}" fill="none"/><circle cx="${n3(X(0.5))}" cy="${n3(Y(0.5))}" r="${n3(s * 0.48)}" fill="none" stroke="${zw}" stroke-width="${n3(d * 0.7)}"/></g>`;
    }
    case "herhaal":
      return `<g data-symbool="herhaal"><text x="${n3(X(0.5))}" y="${n3(Y(0.68))}" font-family="sans-serif" font-size="${n3(s * 0.5)}" text-anchor="middle" font-weight="bold" fill="${zw}">${tekst ?? "× n"}</text></g>`;
  }
}
