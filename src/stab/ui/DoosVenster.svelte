<script lang="ts" module>
  /** KC:KS8: de keuze van het menu: de clamshell, of chitsu A (B en C staan daarna in KaftCraft, KC:KB26). */
  export type Boekdoos = "clamshell" | "chitsuA";
</script>

<script lang="ts">
  // KC:KS2 (0.9.17): het keuzemenu "Ontwerp kaft en doos": twee templatekaarten van Boxbuilder (TK1–TK14) op de maat van
  // dit boek. Eén klik of Enter kiest. Hetzelfde menu staat in KaftCraft. (Tot 0.9.17 stond hier de vraag naar de breedte.)
  import { onMount } from "svelte";
  import Knop from "../../gedeeld/ui/raam/Knop.svelte";
  import { t, taal } from "../../i18n/taal.svelte";
  import { getal } from "../../i18n";
  import { berekenTemplate } from "../../boxbuilder/kern/templates";
  import Templatekaart from "../../boxbuilder/ui/hoofdmenu/Templatekaart.svelte";
  import { kaartModel } from "../../boxbuilder/ui/kaartmodel";
  import { DOOSSOORTEN, doosVoorBoek } from "../../koppeling/boekdoos";

  let { boek, kies, sluit }: { boek: { titel: string; maat: number; breedte: number; dikte: number }; kies: (doos: Boekdoos) => void; sluit: () => void } = $props();
  const g = (v: number) => getal(taal.huidig, v);
  let el = $state<HTMLDivElement | null>(null);
  let gekozen = false;
  onMount(() => el?.focus());

  /** KC:KS2: een dubbelklik mag niet twee keer openen, en de tweede klik mag niet op het scherm eronder vallen. */
  function doe(doos: Boekdoos) {
    if (gekozen) return;
    gekozen = true;
    const vang = (e: Event) => {
      e.stopPropagation();
      e.preventDefault();
    };
    for (const s of ["pointerdown", "pointerup", "click", "dblclick"]) window.addEventListener(s, vang, true);
    setTimeout(() => {
      for (const s of ["pointerdown", "pointerup", "click", "dblclick"]) window.removeEventListener(s, vang, true);
    }, 350);
    kies(doos);
  }
</script>

<svelte:window
  onkeydowncapture={(e) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopImmediatePropagation();
    sluit();
  }}
/>

<div class="achter" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) sluit(); }}>
  <div class="keuze" role="dialog" aria-modal="true" aria-label={t("kaft.keuze.titel")} tabindex="-1" bind:this={el}>
    <header><b>{t("kaft.keuze.titel")}</b><Knop icoon="sluiten" tip={`${t("knop.sluiten")} (Esc)`} maat={24} icoonMaat={14} onclick={sluit} /></header>
    <p>{t("kaft.keuze.boek", { titel: boek.titel, h: g(boek.maat), b: g(boek.breedte), d: g(boek.dikte) })}</p>
    <div class="kaarten">
      {#each DOOSSOORTEN as s (s)}
        <Templatekaart sleutel={s} naam={t(`kaft.doos.${s}`)} model={() => kaartModel(berekenTemplate(doosVoorBoek({ ...boek, patroon: "" }, s, taal.huidig)))}
          onkies={() => doe(s === "clamshell" ? "clamshell" : "chitsuA")} onopen={() => {}} />
      {/each}
    </div>
  </div>
</div>

<style>
  .achter {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: grid;
    place-items: center;
    /* TH7: de sluier is in donker zwart, niet een mengsel van inkt */
    background: var(--sluier);
  }
  .keuze {
    width: min(620px, calc(100vw - 24px));
    background: var(--papier);
    color: var(--inkt);
    border: 1px solid var(--rand);
    box-shadow: 0 8px 26px var(--schaduw);
    outline: 0;
    font-size: 13px;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 8px 8px 16px;
    font-size: 15px;
    background: var(--balk);
    border-bottom: 1px solid var(--rand);
  }
  p {
    margin: 12px 16px 10px;
  }
  .kaarten {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(214px, 1fr));
    gap: 12px;
    padding: 0 16px 16px;
  }
</style>
