<script lang="ts">
  // Bouwplan 0.8.4, GD1: de gedeelde basis van de statusbalk (plan UI-vernieuwing 2.5, SB1–SB7). Vaste hoogte (24 px),
  // vakken naast elkaar met een dunne lijn, getallen met vaste breedte. De inhoud (de vakken) komt van de module.
  import type { Snippet } from "svelte";

  let { children, ...rest }: { children: Snippet; [k: string]: unknown } = $props();
</script>

<div class="statusbalk" {...rest}>{@render children()}</div>

<style>
  .statusbalk {
    display: flex;
    align-items: stretch;
    height: 24px;
    flex: none;
    background: var(--balk);
    border-top: 1px solid var(--rand);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    min-width: 0;
  }
  .statusbalk > :global(div) {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 0 9px;
    border-right: 1px solid var(--rand);
    flex: none;
  }
  .statusbalk > :global(:last-child) {
    border-right: 0;
  }
</style>
