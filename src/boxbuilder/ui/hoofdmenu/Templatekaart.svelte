<script lang="ts">
  // Bouwplan 0.8.4, HM2, hoofdstuk 9: een templatekaart. Tekening van 150 px hoog in WebGL (kaartrenderer.ts), alleen
  // de naam eronder (BB-B8; bij Ontwerpen één regel uitleg, HM3). Hover of focus: de animatie (TK3). Klik kiest,
  // dubbelklik of Enter opent. `kaal`: alleen het beeld; de naam staat dan in het aria-label (voor een schermlezer).
  import { onDestroy, onMount } from "svelte";
  import { Kaart } from "../kaartrenderer";
  import type { KaartModel } from "../kaartmodel";

  let {
    sleutel,
    naam,
    sub,
    model,
    kleurVan,
    gekozen = false,
    kaal = false,
    onkies,
    onopen,
    ...rest
  }: {
    sleutel: string;
    naam: string;
    sub?: string;
    model: () => KaartModel;
    kleurVan?: (blok: number, m: KaartModel) => string;
    gekozen?: boolean;
    /** alleen het beeld, zonder zichtbare naam */
    kaal?: boolean;
    onkies: () => void;
    onopen: () => void;
    [k: string]: unknown;
  } = $props();

  let canvas = $state<HTMLCanvasElement | null>(null);
  let kaart: Kaart | null = null;
  let waarnemer: ResizeObserver | null = null;

  onMount(() => {
    // de modellen één voor één (niet alle 19 in hetzelfde beeld)
    const id = setTimeout(() => {
      if (!canvas) return;
      const m = model();
      kaart = new Kaart(canvas, m, kleurVan ? (b) => kleurVan(b, m) : undefined);
      try {
        kaart.teken(0, 0);
      } catch {
        // geen WebGL: de kaart blijft leeg; geen luisteraar van het thema die achterblijft (IN4)
        kaart.stop();
        kaart = null;
        return;
      }
      waarnemer = new ResizeObserver(() => kaart?.teken());
      waarnemer.observe(canvas);
    }, 0);
    return () => clearTimeout(id);
  });
  onDestroy(() => {
    kaart?.stop();
    waarnemer?.disconnect();
  });
</script>

<button
  type="button"
  class="kaart"
  class:gekozen
  class:kaal
  aria-label={kaal ? naam : undefined}
  aria-pressed={gekozen}
  data-kaart={sleutel}
  onclick={onkies}
  ondblclick={onopen}
  onkeydown={(e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onkies();
      onopen();
    }
  }}
  onmouseenter={() => kaart?.speel()}
  onfocus={() => kaart?.speel()}
  onmouseleave={() => kaart?.laat()}
  onblur={() => kaart?.laat()}
  {...rest}
>
  <canvas bind:this={canvas} aria-hidden="true"></canvas>
  {#if !kaal}<span class="nm"><b>{naam}</b>{#if sub}<span>{sub}</span>{/if}</span>{/if}
</button>

<style>
  .kaart {
    border: 1px solid var(--rand);
    background: var(--papier);
    padding: 0;
    display: flex;
    flex-direction: column;
    text-align: left;
    border-radius: 3px;
    overflow: hidden;
    min-width: 214px;
    font: inherit;
    color: inherit;
  }
  .kaart:hover,
  .kaart:focus-visible {
    border-color: var(--inkt-55);
    outline: none;
  }
  .kaart.gekozen {
    outline: 2px solid var(--vermiljoen);
    outline-offset: -1px;
  }
  canvas {
    display: block;
    width: 100%;
    height: 150px;
    background: var(--balk);
    border-bottom: 1px solid var(--rand);
  }
  .kaal canvas {
    border-bottom: 0;
  }
  .nm {
    padding: 7px 10px 8px;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }
  .nm b {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .nm span {
    color: var(--inkt-70);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
</style>
