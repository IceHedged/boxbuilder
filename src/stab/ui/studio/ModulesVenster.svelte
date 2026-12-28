<script lang="ts">
  // Plan UI-vernieuwing, 2.4: het venster Modules (plan 0.7, G4): naam, aantal gaten, slepen om te ordenen, oplichten,
  // hernoemen en verwijderen met iconen; onderaan een veld en de knop "Module van selectie". Geen hulptekst.
  import { t } from "../../../i18n/taal.svelte";
  import type { Studio } from "./toestand.svelte";
  import Zwevend from "../../../gedeeld/ui/raam/Zwevend.svelte";
  import Knop from "../../../gedeeld/ui/raam/Knop.svelte";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";

  let { studio, sluit, vraag, doorzichtig = true }: { studio: Studio; sluit: () => void; vraag: (tekst: string, standaard: string) => Promise<string | null>; doorzichtig?: boolean } = $props();
  const d = $derived((void studio.rev, studio.ontwerp));
  let naam = $state("");
  let licht = $state<number | null>(null);
  let sleep: number | null = null;
  function licht_op(i: number) {
    licht = licht === i ? null : i;
    if (licht !== null && d) studio.selectie = { gaten: d.modules()[licht]?.holes ?? [], lijnen: [], omslagen: [], punten: [], kruising: null };
  }
</script>

<Zwevend sleutel="modules" titel={t("stab.p.modules")} woord={t("stab.p.modules")} x={400} y={8} breedte={320} {doorzichtig} {sluit}>
  <ol class="lijst" data-tip={t("stab.p.modulesHint")}>
    {#each d?.modules() ?? [] as m, i (i)}
      <li
        draggable="true"
        class:licht={licht === i}
        ondragstart={() => (sleep = i)}
        ondragover={(e) => e.preventDefault()}
        ondrop={() => {
          if (sleep !== null && sleep !== i) {
            const [a, b] = [sleep, i];
            studio.doe("module", (o) => o.verplaatsModule(a, b));
          }
          sleep = null;
        }}
      >
        <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true">{#each [2, 6, 10] as gy (gy)}{#each [2, 7] as gx (gx)}<circle cx={gx} cy={gy} r="1.1" fill="var(--inkt-55)" />{/each}{/each}</svg>
        <button type="button" class="naam" onclick={() => licht_op(i)}>{m.name}</button>
        <span class="zacht">{m.holes.length}</span>
        <Knop icoon="rename" tip={t("stab.p.hernoem")} maat={22} icoonMaat={14} onclick={async () => { const n = await vraag(t("stab.p.moduleNaam"), m.name); if (n) studio.doe("module", (o) => o.hernoemModule(i, n)); }} />
        <Knop icoon="delete" tip={t("stab.p.verwijder")} maat={22} icoonMaat={14} onclick={() => studio.doe("module", (o) => o.verwijderModule(i))} />
      </li>
    {/each}
  </ol>
  <div class="bodem">
    <input bind:value={naam} placeholder={t("stab.p.moduleNaam")} aria-label={t("stab.p.moduleNaam")} />
    <button type="button" class="tknop" disabled={!studio.selectie.gaten.length} data-tip={studio.selectie.gaten.length ? undefined : t("stab.ui.kiesEerst")}
      onclick={() => { if (studio.doe("module", (o) => o.voegModuleToe(naam, studio.selectie.gaten))) naam = ""; }}><Icoon naam="modules" maat={16} />{t("stab.ui.moduleVanSelectie")}</button>
  </div>
</Zwevend>

<style>
  .lijst {
    list-style: none;
    margin: 0;
    padding: 4px 0;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  li {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 1px 6px 1px 8px;
  }
  li:hover {
    background: var(--hover);
  }
  li.licht {
    background: var(--verm-zacht);
    box-shadow: inset 2px 0 var(--vermiljoen);
  }
  .naam {
    flex: 1;
    border: 0;
    background: none;
    font: inherit;
    color: inherit;
    text-align: left;
    padding: 2px 0;
  }
  .zacht {
    color: var(--inkt-70);
  }
  .bodem {
    border-top: 1px solid var(--rand);
    padding: 6px 8px;
    display: flex;
    gap: 6px;
  }
  .bodem input {
    flex: 1;
    min-width: 0;
    height: 24px;
    /* CT2: de rand van een veld; in licht zoals het was (TH9) */
    border: 1px solid var(--veld-rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
    padding: 0 6px;
  }
  .tknop {
    height: 24px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
    padding: 0 7px;
  }
  .tknop:disabled {
    color: var(--inkt-30);
  }
</style>
