<script lang="ts">
  // Plan 0.7.4, C1–C6: na een geslaagde export een kleine melding naast de knop Exporteren: "Map openen in Verkenner?"
  // met één knop. Dezelfde popup-techniek als de dropdowns (A2), zodat de melding boven het voorbeeld ligt. Geen
  // automatische sluiting op tijd; wel met Esc, een klik buiten de melding of een nieuwe export (de ouder haalt hem weg).
  import { t } from "../../../i18n/taal.svelte";
  import { plaats } from "../raam/plaats";

  let { open, sluit }: { open: () => void; sluit: () => void } = $props();
  let el = $state<HTMLElement | null>(null);
</script>

<svelte:window
  onpointerdown={(e) => {
    if (el && !el.contains(e.target as Node)) sluit();
  }}
  onkeydowncapture={(e) => {
    if (e.key === "Escape") {
      e.stopImmediatePropagation();
      e.preventDefault();
      sluit();
    }
  }}
/>

<span class="melding" role="status" data-open-map bind:this={el} use:plaats={{ rechts: true }}>
  <span>{t("export.open_folder.ask")}</span>
  <button
    type="button"
    onclick={() => {
      open(); // C3: de map in Verkenner met het eerste nieuwe bestand gekozen
      sluit();
    }}>{t("export.open_folder.button")}</button
  >
</span>

<style>
  .melding {
    position: fixed;
    z-index: 1000;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 10px 8px 12px;
    background: var(--papier);
    color: var(--inkt);
    border: 1px solid var(--rand);
    box-shadow: 0 6px 18px var(--schaduw);
    font-size: 13px;
    white-space: nowrap;
  }
  button {
    height: 26px;
    padding: 0 12px;
    border: 1px solid var(--inkt);
    background: var(--inkt);
    color: var(--papier);
    font: inherit;
  }
</style>
