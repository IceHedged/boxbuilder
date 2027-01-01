<script module lang="ts">
  /** De open dialogen, van onder naar boven: alleen de bovenste reageert op Esc en Enter. */
  const stapel: symbol[] = [];
</script>

<script lang="ts">
  // Plan UI-vernieuwing, 4.5 (DL1–DL4): titel links boven, sluiten rechts boven; velden in twee kolommen;
  // knoppen rechts onder: Annuleren (rand) en de primaire knop (inktvlak). Enter = primair, Esc = annuleren.
  import { onMount, type Snippet } from "svelte";
  import { t } from "../../../i18n/taal.svelte";
  import Knop from "./Knop.svelte";

  let {
    titel,
    sluit,
    primair,
    doe,
    kan = true,
    breedte = 440,
    annuleren = true,
    links,
    children,
  }: {
    titel: string;
    sluit: () => void;
    /** tekst van de primaire knop (leeg: alleen Sluiten) */
    primair?: string;
    doe?: () => void;
    kan?: boolean;
    breedte?: number;
    annuleren?: boolean;
    links?: Snippet;
    children: Snippet;
  } = $props();

  const id = Symbol("dialoog");
  let el = $state<HTMLDivElement | null>(null);
  onMount(() => {
    stapel.push(id);
    // de focus naar het eerste veld (of de dialoog zelf), zodat de toetsen hier terechtkomen
    const veld = el?.querySelector<HTMLElement>(".lijf input:not([type=hidden]), .lijf select, .lijf textarea");
    (veld ?? el)?.focus();
    return () => {
      const i = stapel.indexOf(id);
      if (i >= 0) stapel.splice(i, 1);
    };
  });
  /** DL4: Esc = annuleren, Enter = primair; alleen de bovenste dialoog, en niets gaat door naar het scherm eronder. */
  function toets(e: KeyboardEvent) {
    if (stapel[stapel.length - 1] !== id) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopImmediatePropagation();
      sluit();
    } else if (e.key === "Enter" && doe && kan && !(e.target instanceof HTMLTextAreaElement) && !(e.target instanceof HTMLButtonElement) && !(e.target instanceof HTMLSelectElement)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      doe();
    }
  }
  /** Een klik op de sluier haalt de focus niet weg: de toetsen blijven van de dialoog en gaan niet naar het scherm eronder. */
  function houdFocus(e: MouseEvent) {
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    if (!el?.contains(document.activeElement)) el?.focus();
  }
</script>

<svelte:window onkeydowncapture={toets} />

<div class="achter" role="presentation" onmousedown={houdFocus}>
  <div class="dialoog" role="dialog" aria-label={titel} tabindex="-1" style={`width:min(${breedte}px, calc(100vw - 32px))`} bind:this={el}>
    <div class="kop">
      <b>{titel}</b>
      <Knop icoon="sluiten" tip={`${t("knop.sluiten")} (Esc)`} maat={24} icoonMaat={14} onclick={sluit} />
    </div>
    <div class="lijf">{@render children()}</div>
    <div class="voet">
      {#if links}{@render links()}<span class="ruimte"></span>{/if}
      {#if annuleren && primair}<button type="button" class="dknop" onclick={sluit}>{t("stab.annuleren")}</button>{/if}
      {#if primair}
        <button type="button" class="dknop primair" disabled={!kan} onclick={() => doe?.()}>{primair}</button>
      {:else}
        <button type="button" class="dknop primair" onclick={sluit}>{t("knop.sluiten")}</button>
      {/if}
    </div>
  </div>
</div>

<style>
  .achter {
    position: fixed;
    inset: 0;
    z-index: 200;
    display: grid;
    place-items: center;
    /* TH7: in donker is inkt licht; --sluier is in licht inkt 18 % en in donker zwart */
    background: var(--sluier);
  }
  .dialoog {
    background: var(--papier);
    color: var(--inkt);
    border: 1px solid var(--rand);
    box-shadow: 0 8px 26px var(--schaduw);
    max-height: calc(100vh - 48px);
    display: flex;
    flex-direction: column;
    font: 13px/1.35 var(--letter);
  }
  .kop {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 10px 8px 16px;
  }
  .kop b {
    font-size: 14px;
  }
  .lijf {
    padding: 4px 16px 12px;
    overflow: auto;
    min-height: 0;
  }
  /* DL2: velden in twee kolommen; label rechts uitgelijnd */
  .lijf :global(.velden) {
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    gap: 8px 12px;
    align-items: center;
  }
  .lijf :global(.velden > label),
  .lijf :global(.velden > .label) {
    text-align: right;
    color: var(--inkt-70);
  }
  .lijf :global(.vol) {
    grid-column: 1 / -1;
  }
  .lijf :global(input:not([type="checkbox"]):not([type="radio"]):not([type="range"])),
  .lijf :global(select),
  .lijf :global(textarea) {
    font: inherit;
    color: var(--inkt);
    background: var(--papier);
    /* CT2 (voorlopig): in licht --rand, zoals het was (TH9) */
    border: 1px solid var(--veld-rand);
    border-radius: 2px;
    min-height: 24px;
    padding: 0 6px;
  }
  .lijf :global(input[type="range"]),
  .lijf :global(input[type="checkbox"]),
  .lijf :global(input[type="radio"]) {
    accent-color: var(--inkt);
  }
  .voet {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 10px 16px 14px;
    border-top: 1px solid var(--rand);
  }
  .ruimte {
    flex: 1;
  }
  .dknop {
    height: 28px;
    padding: 0 14px;
    border: 1px solid var(--inkt-55);
    background: var(--papier);
    color: var(--inkt);
    border-radius: 3px;
    font: inherit;
  }
  .dknop.primair {
    background: var(--inkt);
    color: var(--papier);
    border-color: var(--inkt);
    font-weight: 700;
  }
  .dknop:disabled {
    opacity: 0.45;
  }
</style>
