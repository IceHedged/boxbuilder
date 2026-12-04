<script lang="ts">
  // Plan UI-vernieuwing, 2.4: het venster Controles. De problemen (gevuld bolletje) en waarschuwingen (open driehoek),
  // een klik kiest het onderdeel op het canvas (G2). Geen hulptekst. In de motiefmodus de motiefregels (H6).
  import { t } from "../../../i18n/taal.svelte";
  import type { Analyse, Studio } from "./toestand.svelte";
  import Zwevend from "../../../gedeeld/ui/raam/Zwevend.svelte";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";
  import { regel } from "./regeltaal";

  let { studio, analyse, sluit, doorzichtig = true }: { studio: Studio; analyse: Analyse; sluit: () => void; doorzichtig?: boolean } = $props();
</script>

<Zwevend sleutel="controles" titel={t("stab.p.controles")} woord={t("stab.p.controles")} x={8} y={8} rechts breedte={360} {doorzichtig} {sluit}>
  <ul class="lijst" role="list">
    {#if analyse.motiefRegels}
      {#each analyse.motiefRegels as r (r)}<li><Icoon naam="fout" maat={14} accent /><span>{regel(r)}</span></li>{/each}
      {#if !analyse.motiefRegels.length}<li><Icoon naam="goed" maat={14} /><span>{t("stab.p.alleRegels")}</span></li>{/if}
    {:else if studio.ontwerp}
      {#if !analyse.problemen.length && !analyse.waarschuwingen.length && analyse.naaibaar}<li><Icoon naam="goed" maat={14} /><span>{t("stab.p.geslaagd")}</span></li>{/if}
      {#each analyse.problemen as r (r)}
        <li><button type="button" data-tip={t("stab.ui.kiesOpCanvas")} onclick={() => studio.selecteerUitTekst(r)}><Icoon naam="fout" maat={14} accent /><span>{regel(r)}</span></button></li>
      {/each}
      {#each analyse.waarschuwingen as r (r)}
        <li><button type="button" data-tip={t("stab.ui.kiesOpCanvas")} onclick={() => studio.selecteerUitTekst(r)}><Icoon naam="waarschuwing" maat={14} accent /><span>{regel(r)}</span></button></li>
      {/each}
    {/if}
  </ul>
</Zwevend>

<style>
  .lijst {
    list-style: none;
    margin: 0;
    padding: 4px 0;
    font-size: 12px;
  }
  li {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    padding: 3px 8px;
  }
  li button {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    border: 0;
    background: none;
    font: inherit;
    color: inherit;
    text-align: left;
    padding: 0;
    width: 100%;
  }
  li:hover {
    background: var(--hover);
  }
</style>
