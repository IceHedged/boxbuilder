<script lang="ts">
  // Plan 0.7, S7, N10 (DA1–DA5): afdrukken op 100 % vanuit Export.
  import { t } from "../../../i18n/taal.svelte";
  import { vul } from "../../../i18n";
  import { afdrukHtml, controleerPapier, PAPIER, type AfdrukPagina, type Papier } from "../../export/afdrukken";
  import { letterCss } from "../../../gedeeld/pdf/letters";
  import { drukAf } from "./drukaf";

  import type { Sleutel } from "../../../i18n";
  // Plan 0.7.1, WK2: ook voor de wikkel: eigen lettertype (Sorts Mill Goudy), melding en vraag.
  let {
    paginas,
    titel,
    template,
    sluit,
    fontCss,
    fontFamily,
    honderd = "stab.da.honderd",
    vraag = "stab.da.vraag",
    hulp = "stab.da.hulp",
    sleutel = "bound.stab.papier",
  }: {
    paginas: AfdrukPagina[];
    titel: string;
    template: boolean;
    sluit: () => void;
    fontCss?: string;
    fontFamily?: string;
    honderd?: Sleutel;
    vraag?: Sleutel;
    hulp?: Sleutel;
    /** Bouwplan 0.8.4, EX5: Boxbuilder onthoudt zijn eigen papier voor de print (StabApp: standaard) */
    sleutel?: string;
  } = $props();

  // svelte-ignore state_referenced_locally
  const PAP = sleutel;
  const bewaard = globalThis.localStorage?.getItem(PAP);
  let papier = $state<Papier>(bewaard && bewaard in PAPIER ? (bewaard as Papier) : "A4");
  $effect(() => {
    globalThis.localStorage?.setItem(PAP, papier);
  });
  const controle = $derived(controleerPapier(paginas, papier));
  let stap = $state<"kiezen" | "vraag" | "uitleg">("kiezen");

  async function druk() {
    await drukAf(afdrukHtml(paginas, papier, fontCss ?? letterCss(), titel, fontFamily));
    // DA5: na een template: klopt de schaalbalk?
    if (template) stap = "vraag";
    else sluit();
  }
</script>

<div class="dialoog" role="dialog" aria-label={t("stab.da.titel")}>
  <div class="bound-venster">
    <h3>{t("stab.da.titel")}</h3>
    <p class="klein">{titel} · {vul(t(paginas.length === 1 ? "stab.da.pagina" : "stab.da.paginas"), { n: String(paginas.length) })}</p>
    {#if stap === "kiezen"}
      <label>{t("stab.da.papier")}
        <select bind:value={papier}>{#each Object.keys(PAPIER) as p (p)}<option value={p}>{p}</option>{/each}</select></label>
      {#if template}<p class="let" role="note">{t(honderd)}</p>{/if}
      {#if !controle.past}<p class="fout" role="status">{controle.advies ? vul(t("stab.da.pastNiet"), { papier: controle.advies }) : t("stab.da.pastNergens")}</p>{/if}
      <p class="klein">{t("stab.da.uitleg")}</p>
      <div class="knoppen"><button onclick={sluit}>{t("stab.annuleren")}</button><button class="primair" onclick={() => void druk()}>{t("stab.da.druk")}</button></div>
    {:else if stap === "vraag"}
      <p role="status">{t(vraag)}</p>
      <div class="knoppen"><button onclick={() => (stap = "uitleg")}>{t("stab.da.nee")}</button><button class="primair" onclick={sluit}>{t("stab.da.ja")}</button></div>
    {:else}
      <p role="status">{t(hulp)}</p>
      <div class="knoppen"><button onclick={() => (stap = "kiezen")}>{t("stab.da.opnieuw")}</button><button class="primair" onclick={sluit}>{t("stab.da.sluit")}</button></div>
    {/if}
  </div>
</div>

<style>
  .dialoog {
    position: fixed;
    inset: 0;
    /* TH7: de sluier is in donker zwart, niet een mengsel van inkt */
    background: var(--sluier-zwaar);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 20;
  }
  .dialoog > div {
    background: var(--papier);
    color: var(--inkt);
    /* TH7, TH9: haarlijn om het zwevende vlak; in licht doorzichtig (de vorm van het venster valt buiten besluit K1) */
    box-shadow: 0 0 0 1px var(--tip-rand);
    border-radius: 6px;
    padding: 1rem 1.2rem;
    width: min(30rem, 92vw);
  }
  h3 {
    margin: 0 0 0.3rem;
  }
  .klein {
    color: var(--inkt-70);
    font-size: 0.85rem;
  }
  .let {
    background: var(--balk);
    border-left: 3px solid var(--vermiljoen);
    padding: 0.3rem 0.5rem;
  }
  .fout {
    color: var(--inkt);
    border-left: 2px solid var(--vermiljoen);
    padding-left: 6px;
  }
  .knoppen {
    display: flex;
    justify-content: flex-end;
    gap: 0.4rem;
    margin-top: 0.6rem;
  }
</style>
