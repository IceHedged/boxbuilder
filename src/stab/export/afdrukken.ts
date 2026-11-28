// Plan 0.7, S7, N10 (4.10): direct afdrukken op 100 %. Bound drukt dezelfde SVG-pagina's af als in de PDF (K3), in een
// HTML-document met de paginamaat in mm en marge 0: zo staat de afdruk op werkelijke grootte en niet "passend gemaakt"
// (DA2). Elke pagina krijgt zijn eigen richting (benoemde CSS-pagina's). DA4: past een pagina niet op het gekozen
// papier, dan een waarschuwing met het papier dat wel past.

export type Papier = "A4" | "A3" | "Letter";
/** Breedte × hoogte in mm, staand. */
export const PAPIER: Record<Papier, [number, number]> = { A4: [210, 297], A3: [297, 420], Letter: [215.9, 279.4] };

export interface AfdrukPagina {
  svg: string;
  formaat: "staand" | "liggend";
}

/** De maat van een pagina (mm): A4 staand of liggend, zoals de PDF. */
export const paginaMaat = (p: AfdrukPagina): [number, number] => (p.formaat === "staand" ? [210, 297] : [297, 210]);

/** DA4: past elke pagina op het papier (in de eigen richting, of gedraaid)? Zo niet: het kleinste papier dat past. */
export function controleerPapier(paginas: AfdrukPagina[], papier: Papier): { past: boolean; advies: Papier | null } {
  const past = (pp: Papier) =>
    paginas.every((p) => {
      const [w, h] = paginaMaat(p);
      const [W, H] = PAPIER[pp];
      const t = 0.5;
      return (w <= W + t && h <= H + t) || (w <= H + t && h <= W + t);
    });
  if (past(papier)) return { past: true, advies: null };
  const advies = (["A4", "Letter", "A3"] as Papier[]).find(past) ?? null;
  return { past: false, advies };
}

/** DA2: het HTML-document om af te drukken. `fontCss`: de @font-face-regels van Libron (en de reserve). */
export function afdrukHtml(paginas: AfdrukPagina[], papier: Papier, fontCss: string, titel = "Bound", fontFamily = "Libron, DejaVuSans, sans-serif"): string {
  const [W, H] = PAPIER[papier];
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const delen = paginas
    .map((p) => {
      const [w, h] = paginaMaat(p);
      return `<div class="pagina ${p.formaat}" style="width:${w}mm;height:${h}mm">${p.svg.replace(/<svg /, '<svg width="100%" height="100%" ')}</div>`;
    })
    .join("\n");
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(titel)}</title><style>
${fontCss}
@page { size: ${W}mm ${H}mm; margin: 0; }
@page staand { size: ${W}mm ${H}mm; margin: 0; }
@page liggend { size: ${H}mm ${W}mm; margin: 0; }
html, body { margin: 0; padding: 0; }
.pagina { overflow: hidden; break-after: page; }
.pagina:last-child { break-after: auto; }
.staand { page: staand; }
.liggend { page: liggend; }
svg text { font-family: ${fontFamily}; }
</style></head><body>
${delen}
</body></html>`;
}
