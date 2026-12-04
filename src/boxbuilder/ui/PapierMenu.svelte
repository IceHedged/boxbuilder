<script lang="ts">
  // H26, PB13 (plan 0.8.2, E2): "+ Papier toevoegen" opent een klein menu met twee regels: "Nieuw papier (kleur)" (het
  // gedrag van voor 0.8.2) en "Uit de bibliotheek…". Popup onder de knop (plaats.ts); Esc of een klik buiten sluit hem.
  import { t } from "../../i18n/taal.svelte";
  import { plaats } from "../../gedeeld/ui/plaats";

  let { onkleur, onbibliotheek, sluit }: { onkleur: () => void; onbibliotheek: () => void; sluit: () => void } = $props();
  let el = $state<HTMLElement | null>(null);
</script>

<svelte:window
  onpointerdown={(e) => {
    if (el && !el.contains(e.target as Node) && !el.parentElement?.contains(e.target as Node)) sluit();
  }}
  onkeydowncapture={(e) => {
    if (e.key === "Escape") {
      e.stopImmediatePropagation();
      e.preventDefault();
      sluit();
    }
  }}
/>

<span class="menu" role="menu" data-testid="papier-menu" bind:this={el} use:plaats>
  <button type="button" role="menuitem" onclick={() => { sluit(); onkleur(); }}>{t("papier.nieuwKleur")}</button>
  <button type="button" role="menuitem" onclick={() => { sluit(); onbibliotheek(); }}>{t("papier.uitBibliotheek")}</button>
</span>

<style>
  .menu {
    position: fixed;
    z-index: 1000;
    display: flex;
    flex-direction: column;
    min-width: 12rem;
    padding: 4px 0;
    background: var(--papier);
    color: var(--inkt);
    border: 1px solid var(--rand);
    box-shadow: 0 6px 18px var(--schaduw);
    font-size: 13px;
  }
  button {
    text-align: left;
    border: none;
    background: none;
    padding: 6px 12px;
    font: inherit;
    color: inherit;
    border-radius: 0;
  }
  button:hover,
  button:focus-visible {
    background: var(--hover);
  }
</style>
