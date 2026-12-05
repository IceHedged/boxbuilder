<script lang="ts">
  // H9.2, plan 0.3 hoofdstuk 5: stuklijst papier per soort (oppervlak en aantal vellen); linnen is een
  // papiersoort (F3).
  import { getal, vul } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { PapierPerVlak } from "../kern/bekleding/papier";

  let { resultaten }: { resultaten: PapierPerVlak[] } = $props();
  const g = (n: number) => getal(taal.huidig, n);
  /** Oppervlak van de gekozen delen in cm² (hele cm²). */
  const oppervlak = (r: PapierPerVlak) => Math.ceil(r.keuzes.reduce((s, k) => s + k.optie.delen.reduce((x, d) => x + d.b * d.h, 0), 0) / 100);
  const gebruikt = $derived(resultaten.filter((r) => r.keuzes.length > 0));
</script>

{#if gebruikt.length > 0}
  <h3>{t("stuklijst.papier")}</h3>
  <table data-testid="papierlijst">
    <tbody>
      {#each gebruikt as r (r.papier.id)}
        <tr>
          <td><span class="stip" style:background={r.papier.kleur}></span>{r.papier.naam}{#if r.papier.soort === "linnen"} <span class="soort">({t("papier.soortLinnen")})</span>{/if}</td>
          <td class="getal">{vul(t("stuklijst.oppervlak"), { cm2: g(oppervlak(r)) })}</td>
          <td class="getal">
            {#if r.rol}
              {vul(t("stuklijst.rol"), { b: g(r.rol.breedte), cm: g(r.rol.lengteCm) })}
            {:else if r.status === "geen-maat"}
              {r.minimaleVelmaat ? vul(t("stuklijst.minVel"), { b: g(r.minimaleVelmaat.breedte), h: g(r.minimaleVelmaat.hoogte) }) : ""}
            {:else}
              {vul(t("stuklijst.vellen"), { n: String(r.vellen.length) })}
            {/if}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
{/if}

<style>
  h3 {
    font-size: 0.75rem;
    color: var(--inkt-55);
    margin: 0.8rem 0 0.3rem;
  }
  table {
    border-collapse: collapse;
    width: 100%;
    font-size: 0.8rem;
  }
  td {
    padding: 0.15rem 0.3rem;
  }
  .getal {
    text-align: right;
    white-space: nowrap;
  }
  .stip {
    display: inline-block;
    width: 0.65rem;
    height: 0.65rem;
    border-radius: 50%;
    border: 1px solid var(--rand);
    margin-right: 0.3rem;
  }
  .soort {
    color: var(--inkt-55);
  }
</style>
