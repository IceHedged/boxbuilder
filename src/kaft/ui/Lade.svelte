<script lang="ts">
  // KaftCraft: links het palet: de papieren van dit ontwerp, de gum, en alle papieren uit de Papierlade en de
  // papierbibliotheek (KC:GA1), of de garens. Een klik pakt het penseel (KC:KB20, KC:KP1, KC:KP2).
  import { getal } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import { bib } from "../../boxbuilder/ui/bibliotheekopslag.svelte";
  import type { PapierRegel } from "../../boxbuilder/kern/papierbibliotheek";
  import Icoon from "../../gedeeld/ui/raam/Icoon.svelte";
  import Staal from "./Staal.svelte";
  import type { Filter, Kaftstaat } from "./staat.svelte";

  let { k, sleep }: { k: Kaftstaat; sleep: (id: string | null) => void } = $props();
  const garen = $derived(k.filter === "garen");
  const FILTERS: [Filter, string][] = [["alles", "alles"], ["papier", "papierSoort"], ["linnen", "linnen"], ["origami", "origami"], ["garen", "garen"]];
  const filters = $derived(FILTERS.filter(([f]) => f !== "garen" || k.blik !== "doos"));
  const isOrigami = (r: PapierRegel) => /origami/i.test(r.categorie ?? "");
  const soortVan = (r: PapierRegel): Filter => (r.soort === "linnen" ? "linnen" : isOrigami(r) ? "origami" : "papier");
  const materialen = $derived(bib.regels.filter((r) => r.soort !== "vouwkarton"));
  const groepen = $derived.by(() => {
    const z = k.zoek.trim().toLowerCase();
    const per = new Map<string, PapierRegel[]>();
    for (const r of materialen) {
      if (k.filter !== "alles" && soortVan(r) !== k.filter) continue;
      if (z && !`${r.naam} ${r.categorie ?? ""} ${r.lade?.nummer ?? ""}`.toLowerCase().includes(z)) continue;
      const g = r.categorie ?? (r.soort === "linnen" ? t("kaft.lade.linnen") : t("kaft.lade.overig"));
      per.set(g, [...(per.get(g) ?? []), r]);
    }
    // linnen eerst
    const linnen = (l: PapierRegel[]) => (l.every((r) => r.soort === "linnen") ? 0 : 1);
    return [...per].sort(([, a], [, b]) => linnen(a) - linnen(b));
  });
  const aan = (soort: "stof" | "garen", id: string) => k.penseel?.soort === soort && k.penseel.id === id;
</script>

<aside class="lade" data-lade>
  <div class="kop">
    <h2><Icoon naam={garen ? "rope" : "papier"} maat={18} />{t(garen ? "kaft.lade.garen" : "kaft.lade.papier")}</h2>
    <p>{t("kaft.lade.inOntwerp")}</p>
    <div class="palet" role="toolbar" aria-label={t("kaft.lade.inOntwerp")}>
      {#each k.gebruikt as r, i (r.id)}
        <button type="button" aria-pressed={aan("stof", r.id)} aria-label={r.naam} data-tip={`${r.naam} (${i + 1})`} data-gebruikt={r.id} onclick={() => k.pak({ soort: "stof", id: r.id })}><Staal regel={r} /></button>
      {/each}
      <button type="button" aria-pressed={k.penseel?.soort === "gum"} aria-label={t("kaft.penseel.gum")} data-tip={`${t("kaft.penseel.gum")} (0)`} onclick={() => k.pak({ soort: "gum" })}><Icoon naam="eraser" maat={18} /></button>
    </div>
  </div>
  {#if !garen}<label class="zoek"><Icoon naam="zoeken" maat={16} /><input type="search" placeholder={t("kaft.lade.zoek")} aria-label={t("kaft.lade.zoek")} bind:value={k.zoek} /></label>{/if}
  <div class="chips">{#each filters as [f, naam] (f)}<button type="button" aria-pressed={k.filter === f} onclick={() => (k.filter = f)}>{t(`kaft.lade.${naam}` as never)}</button>{/each}</div>
  <div class="stapel">
    {#if garen}
      {#each k.garens as g (g.id)}
        <button type="button" class="garen" aria-pressed={aan("garen", g.id)} data-garen={g.id} onclick={() => k.pak({ soort: "garen", id: g.id })}>
          <span class="draad" style:background-image={`url("${g.beeld}")`}></span>
          <span>{g.naam}<small>{getal(taal.huidig, g.dikte)} mm{g.twijn ? ` · ${g.twijn === "vlecht" ? t("kaft.veld.vlecht") : g.twijn}` : ""}</small></span>
        </button>
      {/each}
    {:else}
      {#each groepen as [naam, l] (naam)}
        <h3>{naam}</h3>
        {#each l as r (r.id)}
          <button type="button" class="stuk" draggable="true" aria-pressed={aan("stof", r.id)} aria-label={r.naam} data-tip={r.naam} data-stof={r.id}
            onclick={() => k.pak({ soort: "stof", id: r.id })}
            ondragstart={(e) => { e.dataTransfer?.setData("text/plain", r.id); sleep(r.id); }} ondragend={() => sleep(null)}><Staal regel={r} /></button>
        {/each}
      {:else}
        <p class="leeg">{t(materialen.length ? "kaft.lade.niets" : "kaft.lade.leeg")}</p>
      {/each}
    {/if}
  </div>
</aside>

<style>
  .lade {
    display: grid;
    grid-template-rows: auto auto auto minmax(0, 1fr);
    min-height: 0;
    border-right: 1px solid var(--rand);
    background: var(--papier);
  }
  .kop {
    display: grid;
    gap: 2px;
    padding: 12px 12px 8px;
  }
  h2 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-size: 15px;
  }
  .kop p {
    margin: 0;
    font-size: 12px;
    color: var(--inkt-70);
  }
  .palet {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding-top: 4px;
  }
  .palet button {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    padding: 0;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: var(--papier);
    color: inherit;
    overflow: hidden;
  }
  button:hover {
    border-color: var(--inkt);
  }
  button:focus-visible {
    outline: 2px solid var(--inkt);
    outline-offset: 1px;
  }
  .palet button[aria-pressed="true"],
  .stuk[aria-pressed="true"],
  .garen[aria-pressed="true"] {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 1px;
  }
  .zoek {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 30px;
    margin: 0 12px 8px;
    padding: 0 8px;
    border: 1px solid var(--veld-rand);
    border-radius: 3px;
  }
  .zoek:focus-within {
    border-color: var(--inkt);
  }
  .zoek input {
    width: 100%;
    border: 0;
    outline: 0;
    background: none;
    color: inherit;
    font: inherit;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    padding: 0 12px 10px;
    border-bottom: 1px solid var(--rand);
  }
  .chips button {
    height: 26px;
    padding: 0 8px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 12px;
  }
  .chips button:hover {
    background: var(--hover);
  }
  .chips button[aria-pressed="true"] {
    background: var(--inkt);
    color: var(--papier);
    border-color: var(--inkt);
  }
  .stapel {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-auto-rows: max-content;
    align-content: start;
    gap: 8px;
    padding: 10px 12px 16px;
    overflow: auto;
  }
  h3 {
    grid-column: 1 / -1;
    margin: 6px 0 0;
    font-size: 12px;
    font-weight: 400;
    color: var(--inkt-70);
  }
  .stuk {
    aspect-ratio: 1;
    padding: 0;
    border: 1px solid var(--rand);
    border-radius: 2px;
    background: var(--balk);
    overflow: hidden;
  }
  .garen {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: 92px 1fr;
    gap: 10px;
    align-items: center;
    padding: 0;
    border: 1px solid var(--rand);
    border-radius: 2px;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
  }
  .draad {
    height: 46px;
    background-size: 46px auto;
  }
  small {
    display: block;
    font-size: 12px;
    color: var(--inkt-70);
  }
  .leeg {
    grid-column: 1 / -1;
    margin: 8px 0;
    color: var(--inkt-70);
  }
</style>
