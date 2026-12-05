<script lang="ts" module>
  import type { Maat } from "../kern/maatlijnen";

  export interface ToonMaat {
    maat: Maat;
    actief: boolean;
    tekst: string;
  }
</script>

<script lang="ts">
  // Bouwplan 0.8.4, 6.7 (MO2, MO3, MO5): de maatlijnen als SVG-laag over het canvas, boven het model (geen
  // diepte-test). Het actieve veld in vermiljoen, de andere (Maten tonen) in inkt; pijlpunten en een label met
  // het getal. MO4: dubbelklik op een label met een veld = typen op het model (`onbewerk`). De laag rekent bij elk beeld opnieuw (`versie`), zodat de lijnen camera, zoom en open en dicht volgen.
  import { isPunt } from "../kern/maatlijnen";

  let {
    maten,
    naarScherm,
    versie,
    bewerkbaar = () => false,
    onbewerk,
  }: {
    maten: ToonMaat[];
    /** MO4: kan deze maat op het model getypt worden (er is een veld voor) */
    bewerkbaar?: (naam: string) => boolean;
    /** MO4: dubbelklik op het label; de plaats is het midden van het label, in px binnen de laag */
    onbewerk?: (naam: string, x: number, y: number) => void;
    naarScherm: (punten: { p: [number, number, number]; volgt?: string }[]) => ({ x: number; y: number } | null)[];
    versie: number;
  } = $props();

  let laag: SVGSVGElement | undefined = $state();
  /** MO4: dubbelklik op een label: het midden van het label, ten opzichte van de laag */
  function dubbel(naam: string, e: MouseEvent) {
    if (!onbewerk || !laag) return;
    e.preventDefault();
    e.stopPropagation();
    const l = (e.currentTarget as Element).getBoundingClientRect();
    const v = laag.getBoundingClientRect();
    onbewerk(naam, l.left + l.width / 2 - v.left, l.top + l.height / 2 - v.top);
  }

  interface Getekend {
    sleutel: string;
    actief: boolean;
    tekst: string;
    van: { x: number; y: number };
    naar?: { x: number; y: number };
  }

  const getekend = $derived.by((): Getekend[] => {
    void versie;
    const uit: Getekend[] = [];
    // de actieve maat als laatste: hij ligt boven de andere
    for (const m of [...maten].sort((a, b) => Number(a.actief) - Number(b.actief))) {
      const volgt = m.maat.volgt ? { volgt: m.maat.volgt } : {};
      if (isPunt(m.maat)) {
        const [p] = naarScherm([{ p: m.maat.punt, ...volgt }]);
        if (p) uit.push({ sleutel: m.maat.naam, actief: m.actief, tekst: m.tekst, van: p });
        continue;
      }
      const [van, naar] = naarScherm([
        { p: m.maat.van, ...volgt },
        { p: m.maat.naar, ...volgt },
      ]);
      if (van && naar) uit.push({ sleutel: m.maat.naam, actief: m.actief, tekst: m.tekst, van, naar });
    }
    return uit;
  });
</script>

<svg class="maatlaag" aria-hidden="true" data-maatlaag bind:this={laag}>
  <defs>
    {#each [["inkt", "var(--inkt)"], ["vermiljoen", "var(--vermiljoen)"]] as [n, kleur] (n)}
      <marker id={`maatpijl-${n}`} viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
        <path d="M0,1 L10,5 L0,9 z" style={`fill:${kleur}`} />
      </marker>
    {/each}
  </defs>
  {#each getekend as g (g.sleutel)}
    <g class="maat" class:actief={g.actief} data-maatlijn={g.sleutel} data-actief={g.actief ? "" : undefined}>
      {#if g.naar}
        <line x1={g.van.x} y1={g.van.y} x2={g.naar.x} y2={g.naar.y} marker-start={`url(#maatpijl-${g.actief ? "vermiljoen" : "inkt"})`} marker-end={`url(#maatpijl-${g.actief ? "vermiljoen" : "inkt"})`} />
        <text x={(g.van.x + g.naar.x) / 2} y={(g.van.y + g.naar.y) / 2 - 6} role="presentation" class:bewerk={bewerkbaar(g.sleutel)} ondblclick={(e) => bewerkbaar(g.sleutel) && dubbel(g.sleutel, e)}>{g.tekst}</text>
      {:else}
        <circle cx={g.van.x} cy={g.van.y} r="4" />
        <text x={g.van.x} y={g.van.y - 9} role="presentation" class:bewerk={bewerkbaar(g.sleutel)} ondblclick={(e) => bewerkbaar(g.sleutel) && dubbel(g.sleutel, e)}>{g.tekst}</text>
      {/if}
    </g>
  {/each}
</svg>

<style>
  .maatlaag {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    overflow: visible;
  }
  .maat {
    color: var(--inkt);
  }
  .maat.actief {
    color: var(--vermiljoen);
  }
  line {
    stroke: currentColor;
    stroke-width: 1.25;
  }
  .actief line {
    stroke-width: 1.75;
  }
  circle {
    fill: currentColor;
  }
  text {
    fill: currentColor;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    text-anchor: middle;
    paint-order: stroke;
    stroke: var(--papier);
    stroke-width: 3px;
    stroke-linejoin: round;
  }
  .actief text {
    font-weight: 600;
  }
  /* MO4: een label met een veld vangt de muis (dubbelklik = typen op het model); de rest van de laag niet */
  text.bewerk {
    pointer-events: auto;
    cursor: text;
  }
</style>
