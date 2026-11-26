<script lang="ts">
  // Stuklijst karton en buitenmaat van een template (H9.2, H11).
  import { getal, vul, type Sleutel } from "../i18n";
  import { taal, t } from "../i18n/taal.svelte";
  import type { TemplateResultaat } from "../kern/templates";
  import type { Stuklijst as StuklijstData } from "../kern/stuklijst";
  import Stuklijst from "./Stuklijst.svelte";

  let { resultaat, stuklijst, dikte }: { resultaat: TemplateResultaat; stuklijst: StuklijstData; dikte: number } = $props();

  const g = (w: number) => getal(taal.huidig, w);
  const waarden = (w: Record<string, number | string> = {}) =>
    Object.fromEntries(Object.entries(w).map(([k, v]) => [k, typeof v === "number" ? g(v) : v]));
  const m = $derived(resultaat.buitenmaat);
  /** Naam van een deel; per template mag een code een eigen naam hebben (deel.<template>.<code>). */
  function naam(code: string): string {
    const groep = resultaat.template.startsWith("chitsu") ? "chitsu" : resultaat.template;
    const eigen = `deel.${groep}.${code}`;
    const tekst = t(eigen as Sleutel);
    return tekst === eigen ? t(`deel.${code}` as Sleutel) : tekst;
  }
</script>

<section>
  <h2>{t("paneel.resultaat")}</h2>
  <!-- H14, F1: de effectieve stuklijst -->
  <Stuklijst {stuklijst} template={resultaat.template} {dikte} />
  {#each stuklijst.meldingen as melding, i (i)}
    <p class="melding" role="status">⚠ {vul(t(`melding.${melding.code}` as Sleutel), waarden(melding.waarden))}</p>
  {/each}
  {#if resultaat.linnen?.length}
    <h3>{t("resultaat.linnen")}</h3>
    <table>
      <tbody>
        {#each resultaat.linnen as l, i (i)}
          <tr>
            <td>{t(`linnen.${l.code}` as Sleutel)}</td>
            <td class="getal">{l.aantal}×</td>
            <td class="getal">{g(l.lengte)} × {g(l.breedte)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  {/if}
  {#if resultaat.sluiting}
    {@const s = resultaat.sluiting}
    <h3>{t("resultaat.sluiting")}</h3>
    <p class="sluiting">
      {vul(t("sluiting.regel"), { n: String(s.posities.length), pen: s.penAan, lus: s.lusOp, vrij: g(s.vrijeLengte) })}<br />
      {vul(t("sluiting.delen"), { pen: `${g(s.pen.lengte)} × ${g(s.pen.breedte)}`, lipje: `${g(s.lipje.lengte)} × ${g(s.lipje.breedte)}`, lus: g(s.lus.breedte) })}
    </p>
  {/if}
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
  h3 {
    font-size: 0.75rem;
    color: #6b6358;
    margin: 0.8rem 0 0.3rem;
  }
  .sluiting {
    font-size: 0.8rem;
    margin: 0;
  }
  .volgt {
    color: #888;
    font-size: 0.78rem;
  }
</style>
