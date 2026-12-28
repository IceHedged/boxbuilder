<script lang="ts">
  // Plan UI-vernieuwing, 2.1 (MB1–MB5): rij 1. Terug naar het startvenster en "Bound", de menu's van het scherm,
  // in het midden de titel, rechts de schermkeuze (icoon en woord) en de vensterschakelaars. Vaste hoogte (VF2).
  // Plan 0.9.8: LG2 het logo links van "Bound" (in plaats van de pijl); HM1 het hoofdmenu van Bound gebruikt dezelfde
  // balk zonder schermkeuze en met het versienummer rechts.
  import type { Snippet } from "svelte";
  import { t } from "../../../i18n/taal.svelte";
  import Icoon from "./Icoon.svelte";
  import Dropdown from "./Dropdown.svelte";
  import Logo from "./Logo.svelte";
  import type { Menu, Scherm } from "./menu";

  let {
    menus,
    titel,
    scherm,
    kiesScherm,
    naarStart,
    rechts,
    versie,
    schermNaam = (s: Scherm) => t(`stab.tab.${s}`),
  }: {
    menus: Menu[];
    titel?: Snippet;
    /** HM1: zonder scherm en kiesScherm is er geen schermkeuze (het hoofdmenu van Bound) */
    scherm?: Scherm;
    kiesScherm?: (s: Scherm) => void;
    naarStart?: () => void;
    rechts?: Snippet;
    /** HM1: het versienummer rechts in de balk */
    versie?: string;
    /** Bouwplan 0.8.4, RM1: Boxbuilder noemt de bibliotheek "Hoofdmenu" */
    schermNaam?: (s: Scherm) => string;
  } = $props();

  let open = $state<string | null>(null);
  const sluit = () => (open = null);
  const SCHERMEN: [Scherm, string][] = [
    ["bibliotheek", "library"],
    ["studio", "studio"],
    ["export", "check-export"],
  ];
</script>

<svelte:window
  onpointerdown={(e) => {
    if (open && !(e.target as HTMLElement).closest?.(".menubalk .menu")) sluit();
  }}
  onkeydowncapture={(e) => {
    // Esc sluit het menu en gaat niet door naar het scherm (dat zou de selectie wissen)
    if (open && e.key === "Escape") {
      e.stopImmediatePropagation();
      e.preventDefault();
      sluit();
    }
  }}
/>

<div class="menubalk">
  {#if naarStart}
    <button type="button" class="terug" onclick={naarStart} aria-label={t("start.terug")} data-tip={t("start.terug")}><Logo maat={22} soort="klein" />Bound</button>
  {:else}
    <span class="terug"><Logo maat={22} soort="klein" />Bound</span>
  {/if}
  <div class="menus" role="menubar">
    {#each menus as m (m.naam)}
      <div class="menu">
        <button
          type="button"
          role="menuitem"
          aria-haspopup="true"
          aria-expanded={open === m.naam}
          onclick={() => (open = open === m.naam ? null : m.naam)}
          onmouseenter={() => {
            if (open && open !== m.naam) open = m.naam; // DM7: daarna met hover naar het buurmenu
          }}>{m.naam}</button
        >
        {#if open === m.naam}<Dropdown regels={m.regels} {sluit} />{/if}
      </div>
    {/each}
  </div>
  <div class="titel">{@render titel?.()}</div>
  {#if scherm && kiesScherm}
    <div class="schermen" role="tablist">
      {#each SCHERMEN as [s, i] (s)}
        <button type="button" role="tab" aria-selected={scherm === s} onclick={() => kiesScherm(s)}><Icoon naam={i} maat={16} />{schermNaam(s)}</button>
      {/each}
    </div>
  {/if}
  {#if rechts}<span class="streep"></span><div class="rechts">{@render rechts()}</div>{/if}
  {#if versie}<span class="versie" data-versie>{versie}</span>{/if}
</div>

<style>
  .menubalk {
    display: flex;
    align-items: stretch;
    height: 30px;
    flex: none;
    background: var(--balk);
    border-bottom: 1px solid var(--rand);
    color: var(--inkt);
    font-size: 13px;
    min-width: 0;
    position: relative;
    z-index: 50;
  }
  .terug {
    display: flex;
    align-items: center;
    gap: 6px;
    /* TH9: het logo (22 px) is 6 px breder dan het oude icoon (16 px); de knop blijft even breed, zodat de rest van de balk in licht gelijk blijft */
    padding: 0 7px 0 5px;
    border: 0;
    background: transparent;
    font-weight: 700;
    color: inherit;
    font-size: 13px;
  }
  button {
    font: inherit;
    color: inherit;
  }
  .menus {
    display: flex;
  }
  .menu {
    position: relative;
    display: flex;
  }
  .menu > button {
    border: 0;
    background: transparent;
    padding: 0 9px;
  }
  button.terug:hover,
  .menu > button:hover,
  .menu > button[aria-expanded="true"] {
    background: var(--hover);
  }
  .titel {
    flex: 1;
    min-width: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 7px;
    font-size: 14px;
    white-space: nowrap;
    overflow: hidden;
  }
  .schermen {
    display: flex;
    align-items: stretch;
  }
  .schermen button {
    display: flex;
    align-items: center;
    gap: 6px;
    border: 0;
    background: transparent;
    padding: 0 10px;
    position: relative;
  }
  .schermen button:hover {
    background: var(--hover);
  }
  .schermen button[aria-selected="true"] {
    font-weight: 700;
  }
  /* KL3: vermiljoen alleen als streep van 2 px onder de actieve tab */
  .schermen button[aria-selected="true"]::after {
    content: "";
    position: absolute;
    left: 6px;
    right: 6px;
    bottom: 0;
    height: 2px;
    background: var(--vermiljoen);
  }
  .streep {
    width: 1px;
    height: 18px;
    align-self: center;
    background: var(--rand);
    margin: 0 5px;
  }
  .rechts {
    display: flex;
    align-items: center;
    gap: 2px;
    padding-right: 6px;
  }
  /* HM1: het versienummer, rustig (--inkt-70 haalt 4,5 : 1 op de balk) */
  .versie {
    align-self: center;
    padding: 0 10px 0 6px;
    color: var(--inkt-70);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  button:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: -2px;
  }
</style>
