<script lang="ts">
  // Bouwplan 0.8.4, GD1: de gedeelde basis van de optiezone in de werkbalk (plan UI-vernieuwing 2.2). Ze vult de
  // ruimte tussen de vaste zone en de primaire knop en loopt nooit door op een tweede regel (WB1). De inhoud
  // (per gereedschap of selectie) komt van de module.
  // 27.32, V580 (0.9.6, stap D; O-096-18): wat niet past, is te bereiken: het muiswiel schuift de zone opzij (altijd; het
  // beeld verandert niet). Met `pijlen` (de Studio van Boxbuilder bij een doos met meer rompen: de chips "Werken in"
  // vullen de zone) staan er twee pijlen zodra er iets buiten beeld valt.
  import type { Snippet } from "svelte";
  import { t } from "../../../i18n/taal.svelte";

  let { children, pijlen = false }: { children: Snippet; pijlen?: boolean } = $props();

  let zone = $state<HTMLDivElement>();
  let links = $state(false);
  let rechts = $state(false);
  function meet() {
    if (!zone) return;
    links = zone.scrollLeft > 1;
    rechts = zone.scrollLeft + zone.clientWidth < zone.scrollWidth - 1;
  }
  function wiel(e: WheelEvent) {
    if (!zone || zone.scrollWidth <= zone.clientWidth) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    zone.scrollLeft += d;
    e.preventDefault();
    meet();
  }
  function schuif(richting: 1 | -1) {
    if (!zone) return;
    zone.scrollLeft += richting * Math.max(120, zone.clientWidth * 0.7);
    meet();
  }
  $effect(() => {
    if (!zone || !pijlen) return;
    meet();
    // de inhoud volgt het gereedschap en de keuze: opnieuw meten als zij of de breedte verandert
    const kijk = new MutationObserver(meet);
    kijk.observe(zone, { childList: true, subtree: true, characterData: true });
    const maat = new ResizeObserver(meet);
    maat.observe(zone);
    return () => (kijk.disconnect(), maat.disconnect());
  });
</script>

{#if pijlen && links}<button type="button" class="pijl" data-optiezone-pijl="links" aria-label={t("raam.optiezone.links")} data-tip={t("raam.optiezone.links")} onclick={() => schuif(-1)}>‹</button>{/if}
<div class="zone" data-optiezone bind:this={zone} onwheel={wiel} onscroll={meet}>{@render children()}</div>
{#if pijlen && rechts}<button type="button" class="pijl" data-optiezone-pijl="rechts" aria-label={t("raam.optiezone.rechts")} data-tip={t("raam.optiezone.rechts")} onclick={() => schuif(1)}>›</button>{/if}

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
  .pijl {
    flex: none;
    height: 24px;
    width: 18px;
    padding: 0;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    border-radius: 2px;
    font: inherit;
    line-height: 1;
  }
</style>
