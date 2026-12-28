<script lang="ts">
  // Plan 0.9.8, LG4: een lege toestand (een lege bibliotheek, een lege lijst of een leeg zoekresultaat): het logo
  // (84 px, dekking 30 %), een regel in vet, een regel uitleg en, als er iets te doen is, de primaire knop.
  import Icoon from "./Icoon.svelte";
  import Logo from "./Logo.svelte";

  let {
    kop,
    uitleg,
    knop,
  }: {
    kop: string;
    uitleg: string;
    knop?: { naam: string; icoon?: string; doe: () => void };
  } = $props();
</script>

<!-- een <p>: alleen tekst, een beeld en een knop; de melding wordt voorgelezen (role="status") -->
<p class="leeg" role="status" data-leeg>
  <span class="beeld" aria-hidden="true"><Logo maat={84} soort="vol" /></span>
  <b>{kop}</b>
  <span class="uitleg">{uitleg}</span>
  {#if knop}
    <button type="button" class="primair" onclick={knop.doe}>{#if knop.icoon}<Icoon naam={knop.icoon} maat={16} />{/if}{knop.naam}</button>
  {/if}
</p>

<style>
  .leeg {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    margin: 0;
    padding: 48px 16px;
    text-align: center;
    color: var(--inkt);
    font-size: 13px;
  }
  .beeld {
    display: block;
    opacity: 0.3;
    margin-bottom: 10px;
    line-height: 0;
  }
  b {
    font-size: 15px;
  }
  .uitleg {
    color: var(--inkt-70);
    max-width: 44ch;
  }
  /* KL3, TH8: de primaire knop is een inktvlak met papieren tekst */
  .primair {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 14px;
    height: 28px;
    padding: 0 12px;
    border: 1px solid var(--inkt);
    border-radius: 3px;
    background: var(--inkt);
    color: var(--papier);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  .primair:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 2px;
  }
</style>
