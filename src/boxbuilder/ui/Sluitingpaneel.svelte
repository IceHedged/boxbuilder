<script lang="ts">
  // H13, SG4–SG6 (plan 0.5, Y4): paneel "Sluiting": de plaats van elke sluiting en elk lusje, met een slotje als
  // de plaats versleept (vastgezet) is; "Automatisch" = terug naar S3 (of het midden van het front).
  import { staat } from "./staat.svelte";
  import { getal } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { TemplateResultaat } from "../kern/templates";

  let { resultaat, symmetrie = $bindable(true) }: { resultaat: TemplateResultaat; symmetrie?: boolean } = $props();

  const o = $derived(staat.ontwerp);
  const g = (w: number) => getal(taal.huidig, Math.round(w * 10) / 10);
  const s = $derived(resultaat.sluiting);
  const lades = $derived((resultaat.lades ?? []).filter((l) => l.id !== "deksel"));

  function automatisch() {
    if (o.sluiting) delete o.sluiting.posities;
  }
  function lusjeAutomatisch(id: string) {
    if (!o.lusjes) return;
    delete o.lusjes[id];
    if (Object.keys(o.lusjes).length === 0) delete o.lusjes;
  }
</script>

{#if s || Object.keys(o.lusjes ?? {}).length > 0}
  <section class="sluiting" data-testid="sluitingpaneel">
    <h2>{t("sluitingpaneel.titel")}</h2>
    {#if s}
      <p class="plaatsen" data-testid="sluiting-plaatsen">
        {#if s.vastgezet}<span title={t("sluitingpaneel.vast")} data-testid="sluiting-slot">🔒</span>{/if}
        {t("sluitingpaneel.plaatsen")}: {s.posities.map(g).join(", ")} mm
      </p>
      <label class="vink"><input type="checkbox" bind:checked={symmetrie} /> {t("sluitingpaneel.symmetrie")}</label>
      {#if s.vastgezet}<button class="klein" onclick={automatisch}>{t("sluitingpaneel.automatisch")}</button>{/if}
      <p class="uitleg">{t("sluitingpaneel.uitleg")}</p>
    {/if}
    {#each lades.filter((l) => o.lusjes?.[l.id] !== undefined) as l (l.id)}
      <p class="plaatsen">🔒 {t("sluitingpaneel.lusje")} {l.id}: {g(o.lusjes![l.id]!)} mm
        <button class="klein" onclick={() => lusjeAutomatisch(l.id)}>{t("sluitingpaneel.automatisch")}</button></p>
    {/each}
  </section>
{/if}

<style>
  .sluiting {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    font-size: 0.85rem;
  }
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #6b6358;
    margin: 0 0 0.2rem;
  }
  .plaatsen {
    margin: 0;
  }
  .uitleg {
    margin: 0;
    font-size: 0.75rem;
    color: #888;
  }
  .vink {
    font-size: 0.8rem;
    color: #555;
  }
  .klein {
    font-size: 0.75rem;
    align-self: flex-start;
  }
</style>
