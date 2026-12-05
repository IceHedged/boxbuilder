<script lang="ts">
  // Bouwplan 0.8.4, GD1: de gedeelde basis van de optiezone in de werkbalk (plan UI-vernieuwing 2.2). Ze vult de
  // ruimte tussen de vaste zone en de primaire knop en loopt nooit door op een tweede regel (WB1). De inhoud
  // (per gereedschap of selectie) komt van de module.
  import type { Snippet } from "svelte";

  let { children }: { children: Snippet } = $props();
</script>

<div class="zone" data-optiezone>{@render children()}</div>

<style>
  .zone {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 6px;
    overflow: hidden;
    white-space: nowrap;
    padding-left: 4px;
    font-variant-numeric: tabular-nums;
  }
</style>
