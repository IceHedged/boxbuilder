<script lang="ts">
  // Plan 0.7.4, B3–B6: het statusicoon van een patroon. Een klik opent een klein venster (popup, zoals A2) met twee
  // regels: concept en genaaid. Geen titel, geen knoppen. De huidige status is gemarkeerd (inkt 8 %).
  import { t } from "../../../i18n/taal.svelte";
  import { vul } from "../../../i18n";
  import { STATUSSEN } from "../../bibliotheek/bibliotheek";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";
  import { plaats } from "../../../gedeeld/ui/plaats";

  let { status, titel, kies }: { status: string; titel: string; kies: (s: string) => void } = $props();
  const STATUS_ICOON: Record<string, string> = { sewn: "needle", draft: "notities" };
  let open = $state(false);
  let wortel = $state<HTMLElement | null>(null);

  const label = (s: string) => t(`status.${s}` as never);
  /** B6: een klik op het icoon opent het patroon niet en verandert de selectie niet. */
  function klik(e: Event) {
    e.stopPropagation();
    e.preventDefault();
    open = !open;
  }
  function toets(e: KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") klik(e);
  }
</script>

<svelte:window
  onpointerdown={(e) => {
    if (open && !wortel?.contains(e.target as Node)) open = false; // B5: een klik buiten het venster: geen wijziging
  }}
  onkeydowncapture={(e) => {
    if (open && e.key === "Escape") {
      e.stopImmediatePropagation();
      e.preventDefault();
      open = false;
    }
  }}
/>

<span class="status" bind:this={wortel} role="button" tabindex="0" aria-haspopup="true" aria-expanded={open} aria-label={vul(t("stab.b.statusKies"), { titel })} data-tip={`${t("stab.b.status")}: ${label(status)}`} data-status={status} onclick={klik} ondblclick={(e) => e.stopPropagation()} onkeydown={toets}>
  <Icoon naam={STATUS_ICOON[status] ?? "notities"} maat={16} />
  {#if open}
    <span class="popup" role="menu" use:plaats={{ rechts: true }}>
      {#each STATUSSEN as s (s)}
        <button
          type="button"
          role="menuitemradio"
          aria-checked={s === status}
          class:nu={s === status}
          data-status-keuze={s}
          onclick={(e) => {
            e.stopPropagation();
            open = false;
            if (s !== status) kies(s); // B5
          }}><Icoon naam={STATUS_ICOON[s] ?? "notities"} maat={16} />{label(s)}</button
        >
      {/each}
    </span>
  {/if}
</span>

<style>
  .status {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    position: relative;
  }
  .popup {
    position: fixed;
    z-index: 1000;
    display: flex;
    flex-direction: column;
    min-width: 140px;
    padding: 4px 0;
    background: var(--papier);
    color: var(--inkt);
    border: 1px solid var(--rand);
    box-shadow: 0 6px 18px var(--schaduw);
    font-size: 13px;
    cursor: default;
  }
  button {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 26px;
    padding: 0 12px 0 8px;
    border: 0;
    background: transparent;
    font: inherit;
    color: inherit;
    text-align: left;
    white-space: nowrap;
  }
  button:hover {
    background: var(--hover);
  }
  button.nu {
    background: color-mix(in oklab, var(--inkt) 8%, transparent); /* B4 */
  }
</style>
