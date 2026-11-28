<script lang="ts">
  // Plan 0.7: StabApp Studio, module van Bound: Bibliotheek (S5), Studio (S4) en Export (S6).
  import { onMount } from "svelte";
  import Taalkeuze from "../../gedeeld/Taalkeuze.svelte";
  import { t } from "../../i18n/taal.svelte";
  import { Bibliotheek, type Item } from "../bibliotheek/bibliotheek";
  import { stabMappen } from "../bibliotheek/tauri-bestanden";
  import Studio from "./studio/Studio.svelte";
  import { Studio as StudioToestand } from "./studio/toestand.svelte";
  import BibliotheekScherm from "./bibliotheek/BibliotheekScherm.svelte";
  import ExportScherm from "./export/ExportScherm.svelte";
  import { leesPatroon } from "../kern/patroon";
  import { Ontwerp } from "../kern/ontwerp";

  let { naarStart, startTekst }: { naarStart?: () => void; startTekst?: string } = $props();

  type Tab = "bibliotheek" | "studio" | "export";
  let tab = $state<Tab>("bibliotheek");
  let bib = $state.raw<Bibliotheek | null>(null);
  let motiefMap = $state<string>("");
  let stabapp = $state<string | null>(null);
  const studio = new StudioToestand(null);
  let exportItem = $state.raw<Item | null>(null);
  let exportTekst = $state<string | null>(null);

  onMount(async () => {
    const m = await stabMappen();
    bib = new Bibliotheek(m.fs, m.patronen);
    motiefMap = m.motieven;
    stabapp = m.stabapp;
    studio.bib = bib;
    // 3.1: een dubbelgeklikt patroonbestand opent in de Studio (eerst in de Bibliotheek gezet)
    // svelte-ignore state_referenced_locally
    if (startTekst) {
      const r = leesPatroon(startTekst);
      if (r.ok) {
        const it = await bib.importeer(startTekst);
        await studio.open(it);
        tab = "studio";
      }
    }
  });

  async function openInStudio(it: Item) {
    if (studio.gewijzigd && !globalThis.confirm?.(t("stab.studio.vraagOpslaan"))) return;
    await studio.open(it);
    studio.motiefPad = null;
    tab = "studio";
  }
  function naarExport(it: Item) {
    exportItem = it;
    exportTekst = null;
    tab = "export";
  }
  void Ontwerp;
</script>

<header>
  {#if naarStart}<button onclick={naarStart} title={t("start.terug")} aria-label={t("start.terug")}>{t("start.terugKort")}</button>{/if}
  <strong>{t("start.stab")}</strong>
  <div class="tabs" role="tablist">
    {#each ["bibliotheek", "studio", "export"] as const as k (k)}
      <button role="tab" aria-selected={tab === k} class:aan={tab === k} onclick={() => (tab = k)}>{t(`stab.tab.${k}`)}</button>
    {/each}
  </div>
  <span class="ruimte"></span>
  <Taalkeuze />
</header>
<main>
  {#if bib}
    <div class="paneel" class:verborgen={tab !== "bibliotheek"}>
      <BibliotheekScherm {bib} {motiefMap} {stabapp} {studio} open={openInStudio} {naarExport} openMotief={() => (tab = "studio")} actief={tab === "bibliotheek"} />
    </div>
    <div class="paneel" class:verborgen={tab !== "studio"}>
      <Studio {studio} {naarExport} actief={tab === "studio"} />
    </div>
    <div class="paneel" class:verborgen={tab !== "export"}>
      <ExportScherm {bib} item={exportItem} tekst={exportTekst} actief={tab === "export"} />
    </div>
  {/if}
</main>

<style>
  header {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.5rem 1rem;
    border-bottom: 1px solid #e2ddd3;
  }
  .tabs {
    display: flex;
    gap: 0.2rem;
  }
  .tabs button.aan {
    background: #3a3328;
    color: white;
  }
  .ruimte {
    flex: 1;
  }
  main {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .paneel {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .paneel > :global(*) {
    flex: 1;
    min-height: 0;
  }
  .verborgen {
    display: none;
  }
</style>
