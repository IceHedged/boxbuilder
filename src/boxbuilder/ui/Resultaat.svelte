<script lang="ts">
  // Berekende kartondelen en buitenmaten (H1, H4, H9.2). "Meet na" volgens H5 en A10.
  import { getal, vul, type Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { Blok, Maten, Rechthoek } from "../kern/maten";
  import type { UitslagMelding } from "../kern/uitslag";
  import type { Stuklijst as StuklijstData } from "../kern/stuklijst";
  import Stuklijst from "./Stuklijst.svelte";
  import Papierlijst from "./Papierlijst.svelte";
  import type { PapierPerVlak } from "../kern/bekleding/papier";

  let { maten, stuklijst, papier = [], uitslagMeldingen = [] }: { maten: Maten; stuklijst: StuklijstData; papier?: PapierPerVlak[]; uitslagMeldingen?: UitslagMelding[] } = $props();

  function uitslagTekst(m: UitslagMelding): string {
    const waarden: Record<string, string> = {};
    for (const [k, w] of Object.entries(m)) {
      if (typeof w === "number") waarden[k] = g(w);
      else if (k === "laag") waarden[k] = t(`uitslag.laag.${w}` as Sleutel);
      else if (k === "methode") waarden[k] = t(`uitslag.methode.${w}` as Sleutel);
      else waarden[k] = String(w);
    }
    return vul(t(`melding.${m.code}`), waarden);
  }

  const g = (w: number) => getal(taal.huidig, w);
  const r = (m: Rechthoek) => `${g(m.lengte)} × ${g(m.breedte)}`;
  const b = (m: Blok) => `${g(m.lengte)} × ${g(m.breedte)} × ${g(m.hoogte)}`;
</script>

<section>
  <h2>{t("paneel.resultaat")}</h2>
  <!-- H14, F1: de effectieve stuklijst -->
  <Stuklijst {stuklijst} template="kraagdoos" dikte={maten.instellingen.t} />
  {#each stuklijst.meldingen as m, i (i)}
    <p class="melding" role="status">⚠ {vul(t(`melding.${m.code}` as Sleutel), Object.fromEntries(Object.entries(m.waarden ?? {}).map(([k, v]) => [k, String(v)])))}</p>
  {/each}
  <table>
    <tbody>
      {#if maten.binnenbodem.plaat}
        <tr>
          <th></th>
          <td>{t("deel.binnenbodem")}</td>
          <td class="getal">1×</td>
          <td class="getal">{r(maten.binnenbodem.plaat)}</td>
          <td></td>
        </tr>
      {/if}
    </tbody>
  </table>
  <Papierlijst resultaten={papier} />
  <dl>
    <dt>{t("resultaat.buitenmaatBak")}</dt>
    <dd>{b(maten.buitenmaatBak)}</dd>
    <dt>{t("resultaat.nuttig")}</dt>
    <dd>{b(maten.nuttigeMaatKraag)}</dd>
    <dt>{t("resultaat.deksel")}</dt>
    <dd>{b(maten.buitenmaatDeksel)}</dd>
  </dl>
  {#each maten.meldingen as m, i (i)}
    <p class="melding" role="status">⚠ {vul(t(`melding.${m.code}`), { minimum: g(m.minimum) })}</p>
  {/each}
  {#each uitslagMeldingen as m, i (i)}
    <p class="melding" role="status">⚠ {uitslagTekst(m)}</p>
  {/each}
</section>

<style>
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--inkt-55);
    margin: 0 0 0.4rem;
  }
  table {
    border-collapse: collapse;
    font-size: 0.82rem;
    width: 100%;
  }
  th {
    text-align: left;
    width: 1.4rem;
  }
  td,
  th {
    padding: 0.15rem 0.3rem 0.15rem 0;
  }
  .getal {
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  dl {
    display: grid;
    grid-template-columns: auto auto;
    gap: 0.15rem 0.8rem;
    font-size: 0.82rem;
    margin: 0.6rem 0 0;
  }
  dt {
    color: var(--inkt-70);
  }
  dd {
    margin: 0;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .melding {
    font-size: 0.82rem;
    background: var(--verm-zacht);
    border-left: 3px solid var(--vermiljoen);
    padding: 0.35rem 0.5rem;
    margin: 0.6rem 0 0;
  }
</style>
