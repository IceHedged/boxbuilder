<script lang="ts">
  // Bouwplan 0.8.4, EX4: het voorbeeld van het exportscherm: één pagina, zo groot als past, met bladeren.
  import { t } from "../../../i18n/taal.svelte";
  import Knop from "../../../gedeeld/ui/raam/Knop.svelte";

  let {
    beeld,
    titel,
    staand,
    leeg,
    pagina,
    aantal,
    blader,
  }: {
    /** de blob-URL van de pagina; null = geen pagina, dan staat `leeg` er */
    beeld: string | null;
    titel: string;
    staand: boolean;
    leeg: string;
    pagina: number;
    aantal: number;
    blader: (stap: number) => void;
  } = $props();
</script>

<div class="voorbeeld" data-voorbeeld>
  {#if beeld}
    <div class="pagina"><img src={beeld} alt={titel} class:staand /></div>
  {:else}
    <div class="pagina leeg"><p class="zacht">{leeg}</p></div>
  {/if}
  <div class="bladeren">
    <Knop icoon="vorige" tip={t("box.e.vorige")} maat={26} grijs={pagina > 0 ? null : t("box.e.eerstePagina")} onclick={() => blader(-1)} />
    <span class="tekst" data-paginanummer>{#if aantal}<b>{Math.min(pagina, aantal - 1) + 1}</b> / {aantal} · {titel}{:else}–{/if}</span>
    <Knop icoon="volgende" tip={t("box.e.volgende")} maat={26} grijs={pagina < aantal - 1 ? null : t("box.e.laatstePagina")} onclick={() => blader(1)} />
  </div>
</div>

<style>
  .voorbeeld {
    min-height: 0;
    display: grid;
    grid-template-rows: 1fr auto;
    background: var(--werkvlak);
  }
  .pagina {
    position: relative;
    min-height: 0;
    overflow: hidden;
  }
  .pagina.leeg {
    display: grid;
    place-items: center;
  }
  /* de pagina past in het vak (EX4): midden, zo groot als kan */
  .pagina img {
    position: absolute;
    inset: 0;
    margin: auto;
    max-width: calc(100% - 32px);
    max-height: calc(100% - 32px);
    /* IN2: een pagina van de handleiding is een vel: altijd licht */
    background: var(--vel);
    box-shadow: 0 2px 10px var(--schaduw-18);
    display: block;
  }
  .bladeren {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 6px;
    border-top: 1px solid var(--rand);
    background: var(--balk);
  }
  .bladeren .tekst {
    min-width: 280px;
    max-width: 60vw;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  .zacht {
    color: var(--inkt-55);
  }
</style>
