<script lang="ts">
  import { onMount } from "svelte";
  import { Weergave } from "../drie-d/weergave";
  import type { Blok3D } from "../drie-d/blokken";

  let {
    blokken,
    kleuren = {},
    dekselOpen,
  }: { blokken: Blok3D[]; kleuren?: Record<string, string>; dekselOpen: boolean } = $props();

  let houder: HTMLDivElement;
  let weergave = $state<Weergave | null>(null);

  onMount(() => {
    const w = new Weergave(houder);
    weergave = w;
    return () => w.vernietig();
  });

  // Li wijzigen → model wijzigt direct (bouwplan M3).
  $effect(() => {
    weergave?.toon(blokken, kleuren);
  });

  $effect(() => {
    weergave?.zetDeksel(dekselOpen);
  });
</script>

<div class="weergave" bind:this={houder} data-testid="weergave3d"></div>

<style>
  .weergave {
    width: 100%;
    height: 100%;
    min-height: 0;
    overflow: hidden;
  }
  .weergave :global(canvas) {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
