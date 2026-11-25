<script lang="ts">
  import { talen, isTaal } from "../i18n";
  import { taal, zetTaal, t } from "../i18n/taal.svelte";
</script>

<label class="taalkeuze">
  {t("taal.kies")}
  <select
    value={taal.huidig}
    onchange={(e) => {
      const waarde = e.currentTarget.value;
      if (isTaal(waarde)) zetTaal(waarde);
    }}
  >
    {#each talen as code (code)}
      <option value={code}>{t(`taal.${code}`)}</option>
    {/each}
  </select>
</label>

<style>
  .taalkeuze {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    font-size: 0.9rem;
  }
</style>
