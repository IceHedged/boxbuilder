<script lang="ts">
  // H14: de effectieve stuklijst (F1): eigen maten met icoon en parametrische maat (E4), dikte (E6),
  // vrije delen in een eigen groep (E7), verwijderde delen doorgestreept (E8).
  import { getal, vul, type Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { Stuklijst } from "../kern/stuklijst";
  import { vormNaam } from "../kern/bouwstenen/karton";

  let { stuklijst, template, dikte }: { stuklijst: Stuklijst; template: string; dikte: number } = $props();

  const g = (w: number) => getal(taal.huidig, w);
  /** Naam van een deel; per template mag een code een eigen naam hebben (deel.<template>.<code>). */
  function naam(code: string, sleutel?: string): string {
    // HS9, V108 (bouwplan 0.8.7): de eigen naamsleutel van het deel gaat voor
    if (sleutel && t(sleutel as Sleutel) !== sleutel) return t(sleutel as Sleutel);
    const groep = template.startsWith("chitsu") ? "chitsu" : template;
    const eigen = `deel.${groep}.${code}`;
    const tekst = t(eigen as Sleutel);
    if (tekst !== eigen) return tekst;
    const gewoon = `deel.${code}`;
    const tekst2 = t(gewoon as Sleutel);
    return tekst2 === gewoon ? code : tekst2;
  }
  const groepen = $derived([
    { kop: null as string | null, regels: stuklijst.karton },
    ...(stuklijst.vrij.length ? [{ kop: t("stuklijst.vrij"), regels: stuklijst.vrij }] : []),
  ]);
</script>

<table data-testid="stuklijst">
  {#each groepen as groep, gi (gi)}
    <tbody>
      {#if groep.kop}
        <tr><th colspan="5" class="kop">{groep.kop}</th></tr>
      {/if}
      {#each groep.regels as d, i (i)}
        <tr class:doorgestreept={d.doorgestreept} class:eigen={d.eigenMaat} data-regel={d.label}>
          <th>
            {#if d.eigenMaat}<span class="icoon" data-tip={t("stuklijst.eigenMaat")}>◆</span>{/if}{d.label}
          </th>
          <td>{naam(d.code, d.naam)}</td>
          <td class="getal">{d.aantal}×</td>
          <td class="getal">
            {g(d.lengte)} × {g(d.breedte)}{#if d.vorm}<span class="vorm" data-vorm={vormNaam(d.vorm)}>&nbsp;({t(`vorm.${vormNaam(d.vorm)}` as Sleutel)})</span>{/if}{#if d.dikte !== dikte}<span class="dikte"> (t {g(d.dikte)})</span>{/if}
            {#if d.eigenMaat && d.parameter}
              <br /><span class="parameter">{vul(t("stuklijst.parameter"), { maat: `${g(d.parameter.lengte)} × ${g(d.parameter.breedte)}` })}</span>
            {/if}
          </td>
          <td>{#if d.meetNa}<span class="meetna" data-tip={t("resultaat.meetNa")}>⟲ {t("resultaat.meetNa")}</span>{/if}</td>
        </tr>
      {/each}
    </tbody>
  {/each}
</table>

<style>
  table {
    border-collapse: collapse;
    width: 100%;
    font-size: 0.82rem;
  }
  th {
    text-align: left;
    padding-right: 0.4rem;
    white-space: nowrap;
  }
  td {
    padding: 0.15rem 0.3rem;
  }
  .kop {
    font-size: 0.75rem;
    color: var(--inkt-55);
    font-weight: normal;
    padding-top: 0.6rem;
  }
  .getal {
    text-align: right;
    white-space: nowrap;
  }
  .icoon {
    color: var(--vermiljoen);
    margin-right: 0.15rem;
  }
  .parameter,
  .dikte {
    color: var(--inkt-55);
    font-size: 0.72rem;
  }
  .doorgestreept {
    text-decoration: line-through;
    color: var(--inkt-55);
  }
  .meetna {
    color: var(--vermiljoen);
    font-size: 0.75rem;
    white-space: nowrap;
  }
</style>
