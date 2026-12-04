// Bouwplan 0.8.4, X1: een snelle controle op geldige XML in een SVG-tekst: elk element heeft elk attribuut één keer
// ("Attribute font-size redefined"), en de tags sluiten in de goede volgorde.
const TAG = /<(\/?)([A-Za-z][\w:.-]*)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g;
const ATTR = /([\w:.-]+)\s*=\s*(?:"[^"]*"|'[^']*')/g;

/** De fouten in een SVG-tekst (leeg = geldig voor deze controle). */
export function geenDubbeleAttributen(svg: string): string[] {
  const fouten: string[] = [];
  const open: string[] = [];
  const zonderCommentaar = svg.replace(/<!--[\s\S]*?-->/g, "").replace(/<\?[\s\S]*?\?>/g, "").replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "");
  for (const m of zonderCommentaar.matchAll(TAG)) {
    const [, sluit, naam, attrs, leeg] = m;
    if (sluit) {
      const boven = open.pop();
      if (boven !== naam) fouten.push(`</${naam}> sluit <${boven ?? "–"}>`);
      continue;
    }
    const gezien = new Set<string>();
    for (const a of attrs!.matchAll(ATTR)) {
      if (gezien.has(a[1]!)) fouten.push(`<${naam}> heeft ${a[1]} twee keer`);
      gezien.add(a[1]!);
    }
    if (!leeg) open.push(naam!);
  }
  if (open.length) fouten.push(`niet gesloten: ${open.join(", ")}`);
  return fouten;
}
