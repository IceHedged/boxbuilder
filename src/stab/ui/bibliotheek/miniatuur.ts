// Plan UI-vernieuwing, 4.3: de miniatuur van een patroon in de Bibliotheek. Gaten, lijnen en omslagen (om de rug, om kop
// en staart, schuin naar een punt) in inkt, over de hele rugmaat; kleine gaten, zodat drukke patronen leesbaar blijven.
import { holesOf, type Instance } from "../../kern/patroon";

export function miniatuurSvg(inst: Instance, w = 200, h = 96): string {
  const H = holesOf(inst);
  const punten = [...H.values()];
  const rug = Number(inst.spine);
  const md = Math.max(...punten.map((p) => p[1]), 1);
  const k = Math.min((w - 20) / rug, (h - 22) / md);
  const ox = (w - rug * k) / 2;
  const rugY = h - 10;
  const X = (x: number) => (ox + x * k).toFixed(1);
  const Y = (d: number) => (rugY - d * k).toFixed(1);
  const lijn = 'stroke="var(--inkt)" stroke-width="1" fill="none"';
  const uit: string[] = [];
  uit.push(`<path d="M${X(0)} ${rugY}V${Y(md) }M${X(rug)} ${rugY}V${Y(md)}" stroke="var(--rand)"/>`);
  uit.push(`<line x1="${X(0)}" x2="${X(rug)}" y1="${rugY}" y2="${rugY}" stroke="var(--inkt)" stroke-width="1.2"/>`);
  for (const [a, b] of inst.lines) {
    const p = H.get(a);
    const q = H.get(b);
    if (p && q) uit.push(`<line x1="${X(p[0])}" y1="${Y(p[1])}" x2="${X(q[0])}" y2="${Y(q[1])}" ${lijn}/>`);
  }
  for (const o of inst.wraps ?? []) {
    const p = H.get(Math.trunc(o.hole));
    if (!p) continue;
    if (o.kind === "spine") uit.push(`<path d="M${X(p[0])} ${Y(p[1])}V${rugY + 4}" ${lijn}/>`);
    else if (o.kind === "head") uit.push(`<path d="M${X(p[0])} ${Y(p[1])}H${(ox - 4).toFixed(1)}" ${lijn}/>`);
    else if (o.kind === "tail") uit.push(`<path d="M${X(p[0])} ${Y(p[1])}H${(ox + rug * k + 4).toFixed(1)}" ${lijn}/>`);
    else if ((o.kind === "angled" || o.kind === "bridge") && o.point !== undefined) uit.push(`<path d="M${X(p[0])} ${Y(p[1])}L${X(Number(o.point))} ${rugY + 3}" ${lijn}/>`);
  }
  for (const p of punten) uit.push(`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="1.15" fill="var(--papier)" stroke="var(--inkt)" stroke-width="0.7"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${uit.join("")}</svg>`;
}
