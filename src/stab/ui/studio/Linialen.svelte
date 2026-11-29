<script lang="ts">
  // Plan 0.7.2, deel I (MM2–MM8): twee linialen aan de rand van het canvas, in mm.
  // Ze liggen als overlay op de rand van het canvas (pointer-events: none): aan- of uitzetten verandert de plaats
  // en de schaal van het canvas niet (MM7, VF1). De streepjes komen uit liniaal.ts.
  import { t } from "../../../i18n/taal.svelte";
  import type { Streep } from "./liniaal";

  let {
    rug,
    diepte,
    rugHorizontaal,
    breedte,
    hoogte,
    rugCursor = null,
    diepteCursor = null,
    rugBand = null,
    diepteBand = null,
  }: {
    /** Streepjes langs de rug (kop → staart) en in de bindingsdiepte, met hun plaats in px. */
    rug: Streep[];
    diepte: Streep[];
    /** Normaal ligt de rug horizontaal (liniaal boven); bij Rechtop verticaal (liniaal links). */
    rugHorizontaal: boolean;
    breedte: number;
    hoogte: number;
    /** MM6: plaats van de cursor (px langs de as) en het bereik van de selectie (px). */
    rugCursor?: number | null;
    diepteCursor?: number | null;
    rugBand?: [number, number] | null;
    diepteBand?: [number, number] | null;
  } = $props();

  /** Dikte van een liniaal in px. */
  const D = 18;
  const LENGTE = { kort: 3, middel: 6, lang: 9 } as const;
  // de liniaal boven loopt horizontaal, die links verticaal
  const boven = $derived(rugHorizontaal ? rug : diepte);
  const links = $derived(rugHorizontaal ? diepte : rug);
  const bovenNaam = $derived(rugHorizontaal ? "rug" : "diepte");
  const linksNaam = $derived(rugHorizontaal ? "diepte" : "rug");
  const bovenCursor = $derived(rugHorizontaal ? rugCursor : diepteCursor);
  const linksCursor = $derived(rugHorizontaal ? diepteCursor : rugCursor);
  const bovenBand = $derived(rugHorizontaal ? rugBand : diepteBand);
  const linksBand = $derived(rugHorizontaal ? diepteBand : rugBand);
</script>

<svg class="liniaal" width={breedte} height={hoogte} aria-hidden="true" data-linialen>
  <g data-liniaal={bovenNaam} aria-label={t(`stab.studio.mm.${bovenNaam}` as never)}>
    <rect class="bg" x="0" y="0" width={breedte} height={D} />
    {#if bovenBand}<rect class="band" x={Math.min(...bovenBand)} y="0" width={Math.abs(bovenBand[1] - bovenBand[0])} height={D} data-band={bovenNaam} />{/if}
    {#each boven as s (s.mm)}
      <line class="streep" x1={s.pos} y1={D} x2={s.pos} y2={D - LENGTE[s.soort]} data-streep={`${bovenNaam}-${s.mm}`} data-soort={s.soort} />
      {#if s.label !== null}<text class="getal" x={s.pos + 2} y="8" data-getal={`${bovenNaam}-${s.mm}`}>{s.label}</text>{/if}
    {/each}
    {#if bovenCursor !== null}<line class="cursor" x1={bovenCursor} y1="0" x2={bovenCursor} y2={D} data-cursor={bovenNaam} />{/if}
  </g>
  <g data-liniaal={linksNaam} aria-label={t(`stab.studio.mm.${linksNaam}` as never)}>
    <rect class="bg" x="0" y="0" width={D} height={hoogte} />
    {#if linksBand}<rect class="band" x="0" y={Math.min(...linksBand)} width={D} height={Math.abs(linksBand[1] - linksBand[0])} data-band={linksNaam} />{/if}
    {#each links as s (s.mm)}
      <line class="streep" x1={D} y1={s.pos} x2={D - LENGTE[s.soort]} y2={s.pos} data-streep={`${linksNaam}-${s.mm}`} data-soort={s.soort} />
      {#if s.label !== null}<text class="getal" transform={`translate(8 ${s.pos - 2}) rotate(-90)`} data-getal={`${linksNaam}-${s.mm}`}>{s.label}</text>{/if}
    {/each}
    {#if linksCursor !== null}<line class="cursor" x1="0" y1={linksCursor} x2={D} y2={linksCursor} data-cursor={linksNaam} />{/if}
  </g>
</svg>

<style>
  /* MM8: kleuren als variabelen; elke liniaal heeft een eigen achtergrond, dus de tekst is leesbaar in licht en donker. */
  .liniaal {
    --liniaal-bg: rgba(250, 248, 244, 0.94);
    --liniaal-streep: #4a3f2f;
    --liniaal-tekst: #3a3328;
    --liniaal-accent: #c0602a;
    position: absolute;
    left: 0;
    top: 0;
    pointer-events: none;
    z-index: 3;
  }
  :global(:root[data-thema="donker"]) .liniaal {
    --liniaal-bg: rgba(38, 34, 28, 0.94);
    --liniaal-streep: #cfc6b4;
    --liniaal-tekst: #ece6da;
    --liniaal-accent: #e8935a;
  }
  @media (prefers-color-scheme: dark) {
    :global(:root:not([data-thema="licht"])) .liniaal {
      --liniaal-bg: rgba(38, 34, 28, 0.94);
      --liniaal-streep: #cfc6b4;
      --liniaal-tekst: #ece6da;
      --liniaal-accent: #e8935a;
    }
  }
  .bg {
    fill: var(--liniaal-bg);
  }
  .band {
    fill: var(--liniaal-accent);
    opacity: 0.28;
  }
  .streep {
    stroke: var(--liniaal-streep);
    stroke-width: 1;
  }
  .getal {
    fill: var(--liniaal-tekst);
    font-size: 9px;
    font-variant-numeric: tabular-nums;
  }
  .cursor {
    stroke: var(--liniaal-accent);
    stroke-width: 1.5;
  }
</style>
