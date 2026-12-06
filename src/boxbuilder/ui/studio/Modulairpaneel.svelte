<script lang="ts">
  // H27, bouwplan 0.8.5 MU6: de groepen Basisdoos, Cel en Losse bak in Eigenschappen. Elke wijziging gaat door
  // `pasToe` (MK4, via `doe`): een weigering toont reden en remedie en verandert niets (MB2).
  import Getalveld from "../Getalveld.svelte";
  import { staat } from "../staat.svelte";
  import { t } from "../../../i18n/taal.svelte";
  import { begripVeld } from "../namen";
  import { DRAGERS, STANDAARD_MODULAIR } from "../../kern/modulair/boom";
  import { celMaat } from "../../kern/modulair/plaats";
  import { draagvlakVan } from "../../kern/modulair/cellen";
  import { MAAT_NIVEAU, MAAT_SPELING } from "../../kern/modulair/soorten";
  import type { Gereedschap } from "../../kern/modulair/gereedschap";

  let { deel, cel, doe }: { deel: "basisdoos" | "cel" | "lossebak"; cel: string | null; doe: (g: Gereedschap, pad: string, naam: string) => boolean } = $props();

  const o = $derived(staat.ontwerp);
  const m = $derived(o.modulair ?? STANDAARD_MODULAIR);
  const maat = $derived(cel ? celMaat(o, cel) : undefined);
  const bak = $derived(maat?.bak);
  // bouwplan 0.8.6, B3 (MU22, besluit V2): het draagvlak per steun; verschilt het per zijde, dan het kleinste
  const draagvlak = $derived(cel ? draagvlakVan(o, cel) : []);
  const hoogte = $derived(begripVeld("modulair", MAAT_NIVEAU));
  const speling = $derived(begripVeld("modulair", MAAT_SPELING));
</script>

{#if deel === "basisdoos"}
  <!-- MA2: de soort van de basisdoos; MR15: de schakelaar Deksel bij basis bak -->
  <div class="rij" role="group" aria-label={t("bb.groep.basisdoos")}>
    {#each ["bak", "scharnier"] as const as b (b)}
      <button type="button" class="chip" data-basis={b} aria-pressed={m.basis === b} onclick={() => doe({ soort: "basis", basis: b }, "", t("bb.groep.basisdoos"))}>{t(`box.cel.basis.${b}`)}</button>
    {/each}
  </div>
  {#if m.basis === "bak"}
    <label class="vink"><input type="checkbox" data-eg-deksel checked={!!m.deksel} onchange={(e) => doe({ soort: "deksel", aan: e.currentTarget.checked }, "", t("box.cel.deksel"))} />{t("box.cel.deksel")}</label>
  {/if}
{:else if deel === "cel" && cel && maat}
  <!-- MR1: de netto maat van de cel (berekend); MR18, ME1: de hoogte van het niveau; MR13: de drager -->
  <Getalveld id="cel-lengte" label={t("bb.begrip.lengte")} icoon="b-x" waarde={maat.netto.lengte} slot="alleen" uit onwijzig={() => {}} />
  <Getalveld id="cel-breedte" label={t("bb.begrip.breedte")} icoon="b-z" waarde={maat.netto.breedte} slot="alleen" uit onwijzig={() => {}} />
  <Getalveld id="cel-hoogte" label={t("bb.begrip.hoogte")} icoon="b-y" waarde={maat.netto.hoogte} slot="alleen" uit onwijzig={() => {}} />
  {#if maat.hoogte !== undefined}
    {@const pad = cel}
    {@const h = maat.hoogte}
    <Getalveld id="cel-niveauhoogte" label={hoogte.label} icoon={hoogte.icoon} tip={hoogte.tip} begrip={hoogte.begrip} waarde={h}
      slot={maat.vastgezet ? "vrij" : "berekend"} onslot={() => doe({ soort: "hoogte", waarde: maat.vastgezet ? null : h }, pad, hoogte.label)}
      onwijzig={(w) => w !== undefined && doe({ soort: "hoogte", waarde: w }, pad, hoogte.label)} />
  {:else}
    <p class="uitleg">{t("weiger.hoogteBoven.reden")}</p>
  {/if}
  {#if maat.niveau > 0}
    {@const pad = cel}
    <div class="rij" role="group" aria-label={t("box.cel.drager")}>
      <span class="woord">{t("box.cel.drager")}</span>
      {#each DRAGERS as d (d)}
        <button type="button" class="chip" data-eg-drager={d} aria-pressed={(maat.drager ?? "kort") === d} onclick={() => doe({ soort: "drager", drager: d }, pad, t("box.cel.drager"))}>{t(`box.cel.drager.${d}`)}</button>
      {/each}
    </div>
  {/if}
  {#if draagvlak.length}
    <Getalveld id="cel-draagvlak" label={t("box.cel.draagvlak")} tip={t("box.cel.draagvlak.tip")} icoon={speling.icoon} waarde={Math.round(Math.min(...draagvlak.map((x) => x.mm)) * 100) / 100} slot="alleen" uit onwijzig={() => {}} />
  {/if}
{:else if deel === "lossebak" && cel && bak}
  {@const pad = cel}
  {@const vast = bak.bron.speling?.status === "vastgezet"}
  <!-- MR20: lussen; MR19: schuifbak; MS4, ME2: de speling per zijde (de pasregel, of vastgezet) -->
  <label class="vink"><input type="checkbox" data-eg-lussen checked={!!bak.bron.lussen} onchange={(e) => doe({ soort: "lussen", aan: e.currentTarget.checked }, pad, t("box.cel.lussen"))} />{t("box.cel.lussen")}</label>
  <label class="vink"><input type="checkbox" data-eg-schuif checked={!!bak.bron.schuif} onchange={(e) => doe({ soort: "schuif", aan: e.currentTarget.checked }, pad, t("box.opbouw.schuifbak"))} />{t("box.opbouw.schuifbak")}</label>
  <Getalveld id="bak-speling" label={speling.label} icoon={speling.icoon} tip={speling.tip} begrip={speling.begrip} waarde={vast ? bak.bron.speling!.waarde : bak.maten.speling.lengte}
    slot={vast ? "vrij" : "berekend"} onslot={() => doe({ soort: "speling", waarde: vast ? null : bak.maten.speling.lengte }, pad, speling.label)}
    onwijzig={(w) => w !== undefined && doe({ soort: "speling", waarde: w }, pad, speling.label)} />
{/if}

<style>
  .rij {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    align-items: center;
    padding: 2px 0;
  }
  .woord {
    color: var(--inkt-55);
    margin-right: 4px;
  }
  .chip {
    padding: 2px 8px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
    cursor: pointer;
  }
  .chip[aria-pressed="true"] {
    background: var(--inkt);
    color: var(--papier);
    border-color: var(--inkt);
  }
  .vink {
    display: flex;
    gap: 6px;
    align-items: center;
    padding: 2px 0;
  }
  .uitleg {
    margin: 2px 0;
    color: var(--inkt-55);
    font-size: 0.85em;
  }
</style>
