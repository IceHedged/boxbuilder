<script lang="ts">
  // Plan UI-vernieuwing, U9: een melding als toast rechtsonder, boven de statusbalk. Een toast verschuift niets.
  // Info verdwijnt na 4 s; een waarschuwing of fout blijft tot je hem sluit. Een actie ("Fix") staat als knop erin.
  import { t } from "../../../i18n/taal.svelte";
  import Icoon from "./Icoon.svelte";
  import Knop from "./Knop.svelte";

  let {
    soort,
    tekst,
    actie,
    sluit,
  }: { soort: "info" | "waarschuwing" | "fout"; tekst: string; actie?: { naam: string; doe: () => void }; sluit: () => void } = $props();

  $effect(() => {
    void tekst;
    if (soort !== "info") return;
    const id = setTimeout(sluit, 4000);
    return () => clearTimeout(id);
  });
</script>

<div class="toast" class:fout={soort === "fout"} data-toast>
  {#if soort === "info"}<Icoon naam="goed" maat={18} />{:else}<Icoon naam={soort} maat={18} accent />{/if}
  <span class="tekst" role="status">{tekst}</span>
  {#if actie}<button type="button" class="actie" onclick={() => { actie.doe(); sluit(); }}>{actie.naam}</button>{/if}
  <Knop icoon="sluiten" tip={t("knop.sluiten")} maat={24} icoonMaat={14} onclick={sluit} />
</div>

<style>
  .toast {
    position: absolute;
    right: 14px;
    bottom: 12px;
    z-index: 30;
    background: var(--papier);
    color: var(--inkt);
    border: 1px solid var(--rand);
    box-shadow: 0 6px 18px var(--schaduw);
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 6px 6px 12px;
    max-width: min(520px, calc(100% - 28px));
    font-size: 13px;
  }
  .toast.fout {
    background: var(--verm-zacht);
  }
  .tekst {
    flex: 1;
    min-width: 0;
  }
  .actie {
    height: 26px;
    padding: 0 12px;
    border: 1px solid var(--inkt-55);
    background: var(--papier);
    color: var(--inkt);
    border-radius: 3px;
    font: inherit;
  }
</style>
