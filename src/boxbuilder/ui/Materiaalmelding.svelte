<script lang="ts">
  // H27.23, LP3, TG1, TG2 (bouwplan 0.9, ronde 0.9.1, versie 0.9.2): een melding over het materiaal met haar remedie
  // (AR10). Bij "Deze plaat kan krom trekken" is de remedie een knop: "Tegenkasjeren" zet de kale kant in
  // `Ontwerp.tegenkasjeren` (V308); de stuklijst krijgt dan het kraftpapier onder Hulpmiddelen. Eén stap Ongedaan maken.
  import { getal, vul, type Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { TemplateMelding } from "../kern/templates/type";
  import { staat } from "./staat.svelte";

  let { melding }: { melding: TemplateMelding } = $props();

  const waarden = $derived(Object.fromEntries(Object.entries(melding.waarden ?? {}).map(([k, v]) => [k, typeof v === "number" ? getal(taal.huidig, v) : v])));
  const vlak = $derived(melding.code === "kromTrekken" ? String(melding.waarden?.vlak ?? "") : "");

  function tegenkasjeren(): void {
    if (!vlak || staat.ontwerp.tegenkasjeren?.includes(vlak)) return;
    staat.ontwerp = { ...staat.ontwerp, tegenkasjeren: [...(staat.ontwerp.tegenkasjeren ?? []), vlak] };
  }
</script>

<span class="materiaal" data-melding={melding.code}>
  {vul(t(`melding.${melding.code}` as Sleutel), waarden)}
  {#if vlak}
    <button type="button" class="remedie" data-tegenkasjeren={vlak} onclick={tegenkasjeren}>{t("melding.kromTrekken.remedie")}</button>
  {:else}
    <span class="remedietekst">{t(`melding.${melding.code}.remedie` as Sleutel)}</span>
  {/if}
</span>

<style>
  .remedie {
    margin-left: 0.4em;
    font-size: 0.78rem;
  }
  .remedietekst {
    margin-left: 0.3em;
    color: var(--inkt-70);
  }
</style>
