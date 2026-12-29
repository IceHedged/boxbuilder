<script lang="ts">
  // Plan UI-vernieuwing, 2.4: het venster Stap: alleen het vakje van één stap, groot (G6).
  import { t } from "../../../i18n/taal.svelte";
  import type { Analyse, Studio } from "./toestand.svelte";
  import Zwevend from "../../../gedeeld/ui/raam/Zwevend.svelte";
  import { getoondeStap, vakjeVan } from "./stapkeuze";

  let { studio, analyse, sluit, doorzichtig = true }: { studio: Studio; analyse: Analyse; sluit: () => void; doorzichtig?: boolean } = $props();
  const vakje = $derived((void studio.rev, vakjeVan(studio, analyse, getoondeStap(studio, analyse))));
</script>

<Zwevend sleutel="stap" titel={t("stab.ui.stap")} woord={vakje ? `${t("stab.ui.stap")} ${vakje.label}` : t("stab.ui.stap")} x={92} y={500} breedte={420} {doorzichtig} {sluit}>
  {#if vakje}
    <div class="vakje" data-stap={vakje.label}>{@html vakje.svg}</div>
  {:else}
    <p class="zacht">{t("stab.ui.geenStap")}</p>
  {/if}
</Zwevend>

<style>
  .vakje {
    padding: 8px;
  }
  .vakje :global(svg) {
    width: 100%;
    height: auto;
    /* IN2: het vakje van een stap is een vel (vaste kleuren uit teken/) */
    background: var(--vel);
  }
  .zacht {
    color: var(--inkt-70);
    padding: 8px;
    margin: 0;
    font-size: 12px;
  }
</style>
