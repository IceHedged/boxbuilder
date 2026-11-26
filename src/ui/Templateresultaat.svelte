<script lang="ts">
  // Stuklijst karton en buitenmaat van een template (H9.2, H11).
  import { getal, vul, type Sleutel } from "../i18n";
  import { taal, t } from "../i18n/taal.svelte";
  import type { TemplateResultaat } from "../kern/templates";

  let { resultaat }: { resultaat: TemplateResultaat } = $props();

  const g = (w: number) => getal(taal.huidig, w);
  const waarden = (w: Record<string, number | string> = {}) =>
    Object.fromEntries(Object.entries(w).map(([k, v]) => [k, typeof v === "number" ? g(v) : v]));
  const m = $derived(resultaat.buitenmaat);
</script>

<section>
  <h2>{t("paneel.resultaat")}</h2>
  <table>
    <tbody>
      {#each resultaat.karton as d, i (i)}
        <tr>
          <th>{d.code}</th>
          <td>{t(`deel.${d.code}` as Sleutel)}</td>
          <td class="getal">{d.aantal}×</td>
          <td class="getal">{g(d.lengte)} × {g(d.breedte)}</td>
        </tr>
      {/each}
    </tbody>
  </table>
  <dl>
    <dt>{t("resultaat.buitenmaat")}</dt>
    <dd>{g(m.lengte)} × {g(m.breedte)} × {g(m.hoogte)}</dd>
  </dl>
  {#each resultaat.meldingen as melding, i (i)}
    <p class="melding" role="status">⚠ {vul(t(`melding.${melding.code}` as Sleutel), waarden(melding.waarden))}</p>
  {/each}
  <p class="volgt">{t("resultaat.volgt")}</p>
</section>

<style>
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #6b6358;
    margin: 0 0 0.5rem;
  }
  table {
    border-collapse: collapse;
    width: 100%;
    font-size: 0.82rem;
  }
  th {
    text-align: left;
    padding-right: 0.4rem;
  }
  td {
    padding: 0.15rem 0.3rem;
  }
  .getal {
    text-align: right;
    white-space: nowrap;
  }
  dl {
    font-size: 0.82rem;
  }
  dt {
    color: #6b6358;
  }
  dd {
    margin: 0 0 0.4rem;
  }
  .melding {
    color: #8a4b00;
    font-size: 0.82rem;
  }
  .volgt {
    color: #888;
    font-size: 0.78rem;
  }
</style>
