<script lang="ts">
  // Bouwplan 0.8.4, hoofdstuk 4 (mockup 1–3): het hoofdmenu van Boxbuilder. Rij 1 (RM1, RM3), de werkbalk per tab
  // (HM5), drie grote tabs (HM1), de inhoud (HM2–HM4) en de statusbalk (HM6).
  import { t } from "../../../i18n/taal.svelte";
  import { vul } from "../../../i18n";
  import Menubalk from "../../../gedeeld/ui/raam/Menubalk.svelte";
  import Knop from "../../../gedeeld/ui/raam/Knop.svelte";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";
  import Dialoog from "../../../gedeeld/ui/raam/Dialoog.svelte";
  import Dropdown from "../../../gedeeld/ui/raam/Dropdown.svelte";
  import Statusbalk from "../../../gedeeld/ui/raam/Statusbalk.svelte";
  import type { Menu, MenuRegel, Scherm } from "../../../gedeeld/ui/raam/menu";
  import { KAARTEN } from "../../kern/templates";
  import Papierbibliotheek from "../Papierbibliotheek.svelte";
  import { bib } from "../bibliotheekopslag.svelte";
  import type { PapierRegel } from "../../kern/papierbibliotheek";
  import { toonInVerkenner } from "../bestanden";
  import TemplatesTab from "./TemplatesTab.svelte";
  import OntwerpenTab from "./OntwerpenTab.svelte";
  import { dupliceer, hernoem, ontwerpen, verwijder, type OntwerpRegel } from "./ontwerpen.svelte";

  export type Tab = "templates" | "ontwerpen" | "papier";

  let {
    tab = $bindable(),
    actief,
    kiesScherm,
    naarStart,
    taalMenu,
    overBound,
    openTemplate,
    openRegel,
    importeer,
    opPalet,
  }: {
    tab: Tab;
    actief: boolean;
    kiesScherm: (s: Scherm) => void;
    naarStart?: () => void;
    taalMenu: MenuRegel;
    overBound: MenuRegel;
    openTemplate: (sleutel: string) => void;
    openRegel: (r: OntwerpRegel) => void;
    importeer: () => void;
    opPalet: (regels: PapierRegel[]) => void;
  } = $props();

  let gekozenTemplate = $state<string | null>(null);
  let gekozenOntwerp = $state<string | null>(null);
  let gekozenPapier = $state<string[]>([]);
  let zoek = $state("");
  let filter = $state<"alle" | "dozen" | "kasten">("alle");
  let sorteer = $state<"bewerkt" | "naam">("bewerkt");
  let sorteerOpen = $state(false);
  let naamVenster = $state<{ id: string; naam: string } | null>(null);
  let wegVenster = $state<OntwerpRegel | null>(null);

  const regels = $derived.by(() => {
    const z = zoek.trim().toLowerCase();
    const lijst = ontwerpen.regels.filter((r) => !z || r.naam.toLowerCase().includes(z));
    return sorteer === "naam" ? [...lijst].sort((a, b) => a.naam.localeCompare(b.naam)) : lijst;
  });
  const ontwerp = $derived(ontwerpen.regels.find((r) => r.id === gekozenOntwerp) ?? null);
  const kiesEerst = $derived(t("hoofdmenu.kiesEerst"));

  function open() {
    if (tab === "templates" && gekozenTemplate) openTemplate(gekozenTemplate);
    else if (tab === "ontwerpen" && ontwerp) openRegel(ontwerp);
  }
  function dupliceren() {
    if (ontwerp) gekozenOntwerp = dupliceer(ontwerp.id, t("hoofdmenu.kopie")) ?? gekozenOntwerp;
  }
  function hernoemen() {
    if (ontwerp) naamVenster = { id: ontwerp.id, naam: ontwerp.naam };
  }

  const TABS: { id: Tab; icoon: string }[] = [
    { id: "templates", icoon: "templates" },
    { id: "ontwerpen", icoon: "ontwerpen" },
    { id: "papier", icoon: "papier" },
  ];
  const sub = (id: Tab) =>
    id === "templates"
      ? vul(t("hoofdmenu.templatesSub"), { n: String(KAARTEN.length) })
      : id === "ontwerpen"
        ? vul(t("hoofdmenu.ontwerpenSub"), { n: String(ontwerpen.regels.length) })
        : vul(t("hoofdmenu.papierSub"), { n: String(bib.regels.length) });
  const aantal = $derived(
    tab === "templates"
      ? vul(t("hoofdmenu.aantal.templates"), { n: String(KAARTEN.length) })
      : tab === "ontwerpen"
        ? vul(t("hoofdmenu.aantal.ontwerpen"), { n: String(ontwerpen.regels.length) })
        : vul(t("hoofdmenu.aantal.papier"), { n: String(bib.regels.length) }),
  );

  // RM3: Bestand · Bewerken · Beeld · Help
  const menus = $derived<Menu[]>([
    {
      naam: t("box.menu.bestand"),
      regels: [
        { icoon: "new-document", naam: t("box.menu.nieuw"), toets: "Ctrl+N", doe: () => (tab = "templates") },
        { icoon: "map", naam: t("box.menu.openen"), toets: "Ctrl+O", doe: importeer },
        "-",
        ...(naarStart ? [{ icoon: "terug", naam: t("box.menu.terug"), doe: naarStart }] : []),
      ],
    },
    {
      naam: t("box.menu.bewerken"),
      regels: [
        { icoon: "studio", naam: t("hoofdmenu.openStudio"), toets: "Enter", doe: open, grijs: (tab === "templates" && gekozenTemplate) || (tab === "ontwerpen" && ontwerp) ? null : kiesEerst },
        { icoon: "copy", naam: t("hoofdmenu.dupliceren"), toets: "Ctrl+D", doe: dupliceren, grijs: tab === "ontwerpen" && ontwerp ? null : kiesEerst },
        { icoon: "rename", naam: t("hoofdmenu.hernoemen"), toets: "F2", doe: hernoemen, grijs: tab === "ontwerpen" && ontwerp ? null : kiesEerst },
        { icoon: "delete", naam: t("hoofdmenu.verwijderen"), toets: "Del", doe: () => (wegVenster = ontwerp), grijs: tab === "ontwerpen" && ontwerp ? null : kiesEerst },
        "-",
        { icoon: "find_in_folder", naam: t("hoofdmenu.tonenInMap"), doe: () => void toonInVerkenner(ontwerp?.pad ?? ""), grijs: tab === "ontwerpen" && ontwerp?.pad ? null : t("hoofdmenu.geenMap") },
      ],
    },
    {
      naam: t("box.menu.beeld"),
      regels: [
        ...TABS.map((x, i) => ({ icoon: x.icoon, naam: t(`hoofdmenu.${x.id}`), toets: String(i + 1), vink: tab === x.id, doe: () => (tab = x.id) })),
        "-",
        taalMenu,
      ],
    },
    { naam: t("box.menu.help"), regels: [overBound] },
  ]);

  function toets(e: KeyboardEvent) {
    if (!actief || naamVenster || wegVenster) return;
    const doel = e.target as HTMLElement | null;
    if (doel && (doel.tagName === "INPUT" || doel.tagName === "TEXTAREA" || doel.tagName === "SELECT" || doel.isContentEditable)) return;
    if (doel?.closest?.("[data-papiertab]")) return; // de papierbibliotheek heeft eigen toetsen (E, Del)
    const ctrl = e.ctrlKey || e.metaKey;
    if (!ctrl && !e.altKey && ["1", "2", "3"].includes(e.key)) tab = TABS[Number(e.key) - 1]!.id;
    else if (ctrl && (e.key === "n" || e.key === "N")) {
      e.preventDefault();
      tab = "templates";
    } else if (ctrl && (e.key === "o" || e.key === "O")) {
      e.preventDefault();
      importeer();
    } else if (tab === "ontwerpen" && ontwerp) {
      if (ctrl && (e.key === "d" || e.key === "D")) {
        e.preventDefault();
        dupliceren();
      } else if (e.key === "F2") {
        e.preventDefault();
        hernoemen();
      } else if (e.key === "Delete") wegVenster = ontwerp;
    }
  }
</script>

<svelte:window onkeydown={toets} />

<div class="scherm">
  <Menubalk {menus} scherm="bibliotheek" {kiesScherm} {naarStart} schermNaam={(s) => t(`box.scherm.${s}`)}>
    {#snippet titel()}<b>{t("start.boxbuilder")}</b>{/snippet}
  </Menubalk>

  <!-- HM5: de werkbalk per tab, rechts de primaire knop -->
  <div class="werkbalk" role="toolbar" aria-label={t("hoofdmenu.titel")}>
    {#if tab === "papier"}
      <span class="ruimte"></span>
      <button type="button" class="primair" disabled={!gekozenPapier.length} title={t("hoofdmenu.opPaletTip")}
        onclick={() => opPalet(bib.regels.filter((r) => gekozenPapier.includes(r.id)))}><Icoon naam="penseel" maat={16} />{t("hoofdmenu.opPalet")}</button>
    {:else}
      <Knop icoon="new-document" tip={tab === "templates" ? `${t("hoofdmenu.nieuw")} (Enter)` : `${t("box.menu.nieuw")} (Ctrl+N)`}
        grijs={tab === "templates" && !gekozenTemplate ? kiesEerst : null} onclick={() => (tab === "templates" ? open() : (tab = "templates"))} />
      <Knop icoon="import" tip={t("hoofdmenu.importeren")} onclick={importeer} />
      {#if tab === "ontwerpen"}
        <span class="streep"></span>
        <Knop icoon="studio" tip={`${t("hoofdmenu.openStudio")} (Enter)`} grijs={ontwerp ? null : kiesEerst} onclick={open} />
        <Knop icoon="copy" tip={`${t("hoofdmenu.dupliceren")} (Ctrl+D)`} grijs={ontwerp ? null : kiesEerst} onclick={dupliceren} />
        <Knop icoon="rename" tip={`${t("hoofdmenu.hernoemen")} (F2)`} grijs={ontwerp ? null : kiesEerst} onclick={hernoemen} />
        <Knop icoon="delete" tip={`${t("hoofdmenu.verwijderen")} (Del)`} grijs={ontwerp ? null : kiesEerst} onclick={() => (wegVenster = ontwerp)} />
        <Knop icoon="find_in_folder" tip={t("hoofdmenu.tonenInMap")} grijs={ontwerp?.pad ? null : t("hoofdmenu.geenMap")} onclick={() => void toonInVerkenner(ontwerp?.pad ?? "")} />
      {/if}
      <span class="streep"></span>
      <label class="zoekveld"><Icoon naam="zoeken" maat={16} /><input type="search" bind:value={zoek} placeholder={t("hoofdmenu.zoeken")} aria-label={t("hoofdmenu.zoeken")} /></label>
      {#if tab === "templates"}
        <div class="chips" role="group">
          {#each [["alle", t("hoofdmenu.alle")], ["dozen", t("hoofdmenu.groep.dozen")], ["kasten", t("hoofdmenu.groep.kasten")]] as const as [id, naam] (id)}
            <button type="button" aria-pressed={filter === id} onclick={() => (filter = id)}>{naam}</button>
          {/each}
        </div>
      {:else}
        <span class="uitklap">
          <button type="button" class="tknop" aria-haspopup="true" aria-expanded={sorteerOpen} aria-label={t("hoofdmenu.sorteren")}
            data-tip={`${t("hoofdmenu.sorteren")}: ${t(`hoofdmenu.sort.${sorteer}`)}`} onclick={() => (sorteerOpen = !sorteerOpen)}><Icoon naam="sorteren" maat={16} /><span class="pijl">▾</span></button>
          {#if sorteerOpen}
            <Dropdown sluit={() => (sorteerOpen = false)} regels={(["bewerkt", "naam"] as const).map((s) => ({ naam: t(`hoofdmenu.sort.${s}`), vink: sorteer === s, doe: () => (sorteer = s) }))} />
          {/if}
        </span>
      {/if}
      <span class="ruimte"></span>
      <button type="button" class="primair" disabled={tab === "templates" ? !gekozenTemplate : !ontwerp} onclick={open}><Icoon naam="studio" maat={16} />{t("hoofdmenu.openen")}</button>
    {/if}
  </div>

  <div class="hm">
    <!-- HM1: drie tabs als grote knoppen -->
    <div class="hmtabs" role="tablist" aria-label={t("hoofdmenu.titel")}>
      {#each TABS as x (x.id)}
        <button type="button" class="hmtab" role="tab" aria-selected={tab === x.id} onclick={() => (tab = x.id)}>
          <Icoon naam={x.icoon} maat={34} />
          <span class="tekst"><b>{t(`hoofdmenu.${x.id}`)}</b><span>{sub(x.id)}</span></span>
        </button>
      {/each}
    </div>
    <div class="hmlijf" class:papier={tab === "papier"}>
      {#if tab === "templates"}
        <TemplatesTab {zoek} {filter} bind:gekozen={gekozenTemplate} onopen={openTemplate} />
      {:else if tab === "ontwerpen"}
        <OntwerpenTab {regels} bind:gekozen={gekozenOntwerp} onopen={openRegel} />
      {:else}
        <!-- HM4: de papierbibliotheek als tab (geen venster) -->
        <Papierbibliotheek stand="beheer" ingebed bind:gekozen={gekozenPapier} onsluit={() => {}} />
      {/if}
    </div>
  </div>

  <!-- HM6: hulptekst, aantal, map -->
  <Statusbalk>
    <div class="hulp">{t(`hoofdmenu.hulp.${tab}`)}</div>
    <div>{aantal}</div>
    <div>{tab === "ontwerpen" && ontwerp?.pad ? ontwerp.pad : t("hoofdmenu.map")}</div>
  </Statusbalk>
</div>

{#if naamVenster}
  {@const nv = naamVenster}
  <Dialoog titel={t("hoofdmenu.hernoemen")} primair={t("hoofdmenu.hernoemen")} kan={!!nv.naam.trim()}
    doe={() => { hernoem(nv.id, nv.naam); naamVenster = null; }} sluit={() => (naamVenster = null)}>
    <label class="veld">{t("hoofdmenu.nieuweNaam")} <input bind:value={nv.naam} /></label>
  </Dialoog>
{/if}
{#if wegVenster}
  {@const w = wegVenster}
  <Dialoog titel={t("hoofdmenu.verwijderen")} primair={t("hoofdmenu.verwijderen")}
    doe={() => { verwijder(w.id); if (gekozenOntwerp === w.id) gekozenOntwerp = null; wegVenster = null; }} sluit={() => (wegVenster = null)}>
    <p>{vul(t("hoofdmenu.verwijderVraag"), { naam: w.naam })}</p>
  </Dialoog>
{/if}

<style>
  .scherm {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    background: var(--papier);
    color: var(--inkt);
    font-size: 13px;
  }
  .werkbalk {
    display: flex;
    align-items: center;
    gap: 2px;
    height: 36px;
    flex: none;
    padding: 0 6px;
    background: var(--balk);
    border-bottom: 1px solid var(--rand);
    white-space: nowrap;
  }
  .streep {
    width: 1px;
    height: 18px;
    background: var(--rand);
    margin: 0 5px;
  }
  .ruimte {
    flex: 1;
  }
  .zoekveld {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 26px;
    border: 1px solid var(--rand);
    background: var(--papier);
    padding: 0 8px;
    width: 220px;
    color: var(--inkt-70);
  }
  .zoekveld input {
    border: 0;
    background: transparent;
    font: inherit;
    color: var(--inkt);
    flex: 1;
    min-width: 0;
    outline: none;
    padding: 0;
  }
  .chips {
    display: flex;
    gap: 4px;
    margin-left: 8px;
  }
  .chips button,
  .tknop {
    height: 26px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    padding: 0 10px;
    font: inherit;
    font-size: 12px;
    border-radius: 13px;
  }
  .tknop {
    border-radius: 0;
    border-color: transparent;
    background: transparent;
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 0 6px;
  }
  .tknop:hover {
    background: var(--hover);
  }
  .chips button[aria-pressed="true"] {
    background: var(--inkt);
    color: var(--papier);
    border-color: var(--inkt);
  }
  .uitklap {
    position: relative;
  }
  .primair {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 26px;
    padding: 0 12px;
    border: 1px solid var(--inkt);
    background: var(--inkt);
    color: var(--papier);
    font: inherit;
    font-size: 13px;
    border-radius: 0;
  }
  .primair:disabled {
    background: var(--papier);
    color: var(--inkt-55);
    border-color: var(--rand);
  }
  .hm {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-rows: auto 1fr;
  }
  .hmtabs {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    padding: 16px 20px 14px;
    border-bottom: 1px solid var(--rand);
    background: var(--balk);
  }
  .hmtab {
    display: flex;
    align-items: center;
    gap: 14px;
    height: 72px;
    padding: 0 18px;
    border: 1px solid var(--rand);
    border-radius: 4px;
    background: var(--papier);
    color: var(--inkt);
    text-align: left;
    position: relative;
    font: inherit;
  }
  .hmtab:hover {
    background: var(--hover);
  }
  .hmtab .tekst {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .hmtab b {
    font-size: 18px;
  }
  .hmtab .tekst span {
    color: var(--inkt-70);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .hmtab[aria-selected="true"] {
    background: var(--inkt);
    color: var(--papier);
    border-color: var(--inkt);
  }
  .hmtab[aria-selected="true"] .tekst span {
    color: color-mix(in oklab, var(--papier) 75%, var(--inkt));
  }
  .hmtab[aria-selected="true"]::after {
    content: "";
    position: absolute;
    left: 14px;
    right: 14px;
    bottom: -1px;
    height: 3px;
    background: var(--vermiljoen);
  }
  .hmtab:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 2px;
  }
  .hmlijf {
    overflow: auto;
    padding: 4px 20px 24px;
    min-height: 0;
  }
  .hmlijf.papier {
    padding: 0;
    display: flex;
    flex-direction: column;
  }
  .hulp {
    flex: 1;
  }
  .veld {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
</style>
