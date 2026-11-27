<script lang="ts">
  // Plan 0.2, 2.3: parameters van een template: invoer (bron "gebruiker") en afgeleid (vast te zetten, B2).
  import Getalveld from "./Getalveld.svelte";
  import { paramNaam } from "./namen";
  import { staat } from "./staat.svelte";
  import { t } from "../../i18n/taal.svelte";
  import type { Sleutel } from "../../i18n";
  import { standaardInstellingen } from "../kern/ontwerp";
  import { templateInfo, type TemplateResultaat } from "../kern/templates";
  import { isAantal, veldSoort } from "../kern/velden";
  import { vulBekleding } from "../kern/bekleding/toewijzing";

  let { resultaat }: { resultaat: TemplateResultaat } = $props();

  const o = $derived(staat.ontwerp);
  const info = $derived(templateInfo(o.template));

  function zet(naam: string, waarde: number | undefined) {
    if (waarde === undefined) return;
    o.parameters[naam] = { waarde, bron: "gebruiker", status: "vastgezet" };
  }

  // H16.2: een keuze of schakelaar kan nieuwe vlakken geven (deksel, kraag); die krijgen de standaardtoewijzing
  function zetVorm(naam: string, waarde: number) {
    zet(naam, waarde);
    o.bekleding = vulBekleding(o).bekleding ?? [];
  }

  // H11.7: extra invoer (aantal × dikte) mag leeg; leeg = de parameter weg
  function zetExtra(naam: string, waarde: number | undefined) {
    if (waarde === undefined) delete o.parameters[naam];
    else zet(naam, waarde);
  }
  // H22: aantallen in een eigen groep "Aantal", boven de maten
  const invoerNamen = $derived([...Object.keys(info.invoer).map((naam) => ({ naam, extra: false })), ...(info.extra ?? []).map((naam) => ({ naam, extra: true }))]);
  const aantallen = $derived(invoerNamen.filter((v) => isAantal(o.template, v.naam)));
  const maten = $derived(invoerNamen.filter((v) => !isAantal(o.template, v.naam)));
  const extraVol = $derived((info.extra ?? []).length > 0 && (info.extra ?? []).every((n) => o.parameters[n] !== undefined));

  // B2: hs hoort bij het segment; de andere afgeleide parameters bij het ontwerp.
  function isVast(naam: string): boolean {
    if (naam === "hs") return Object.values(o.segmenten ?? {}).some((s) => s.schotHoogte?.status === "vastgezet");
    return o.parameters[naam]?.status === "vastgezet";
  }

  function zetAfgeleid(naam: string, waarde: number | undefined, vast = true) {
    const w = waarde ?? resultaat.afgeleid[naam] ?? 0;
    const par = vast
      ? { waarde: w, bron: "gebruiker" as const, status: "vastgezet" as const }
      : { waarde: w, bron: "template" as const, status: "afgeleid" as const };
    if (naam === "hs") {
      o.segmenten ??= {};
      for (const id of Object.keys(info.segmenten)) {
        o.segmenten[id] = { ...(o.segmenten[id] ?? {}), schotHoogte: par };
      }
    } else {
      o.parameters[naam] = par;
    }
  }
</script>

<div class="paneel">
  {#snippet veld(v: { naam: string; extra: boolean })}
    {@const soort = veldSoort(o.template, v.naam)}
    {#if v.extra}
      <Getalveld id={v.naam} label={t(`param.${v.naam}` as Sleutel)} leegMag soort={soort.soort} eenheid={soort.eenheid}
        min={soort.soort === "aantal" ? 1 : 0} groter={soort.soort !== "aantal"} waarde={o.parameters[v.naam]?.waarde} onwijzig={(w) => zetExtra(v.naam, w)} />
    {:else}
      <Getalveld id={v.naam} label={paramNaam(o.template, v.naam)} waarde={o.parameters[v.naam]?.waarde} soort={soort.soort} eenheid={soort.eenheid}
        min={soort.soort === "aantal" ? 1 : 0} groter={soort.soort !== "aantal"} uit={(v.naam === "T" && extraVol) || (o.template === "d7" && (v.naam === "e" || v.naam === "ov") && o.parameters.heleKlep?.waarde === 1)} onwijzig={(w) => zet(v.naam, w)} />
    {/if}
  {/snippet}

  {#if aantallen.length > 0}
    <section data-testid="groep-aantal">
      <h2>{t("paneel.aantal")}</h2>
      {#each aantallen as v (v.naam)}{@render veld(v)}{/each}
    </section>
  {/if}

  <section>
    <h2>{t("paneel.maten")}</h2>
    {#each maten as v (v.naam)}{@render veld(v)}{/each}
  </section>

  {#if Object.keys(info.keuzes ?? {}).length > 0}
    <!-- plan 0.5, 8.7 (N8): keuzes (bijv. bovenkant en hoekmethode van de veelhoekbak); de parameter is de index -->
    <section data-testid="keuzes">
      {#each Object.entries(info.keuzes ?? {}) as [naam, opties] (naam)}
        <label class="keuze">
          <span>{t(`keuze.${naam}` as Sleutel)}</span>
          <select value={o.parameters[naam]?.waarde ?? 0} onchange={(e) => zetVorm(naam, Number(e.currentTarget.value))}>
            {#each opties as optie, i (optie)}<option value={i}>{t(`keuze.${naam}.${optie}` as Sleutel)}</option>{/each}
          </select>
        </label>
      {/each}
    </section>
  {/if}

  {#if (info.schakelaars ?? []).length > 0}
    <!-- plan 0.5, 8.3: schakelaars (bijv. O1 "Heeft deksel") -->
    <section data-testid="schakelaars">
      {#each info.schakelaars ?? [] as naam (naam)}
        <label class="schakelaar">
          <input type="checkbox" checked={(o.parameters[naam]?.waarde ?? info.schakelaarStandaard?.[naam] ?? 0) === 1} onchange={(e) => zetVorm(naam, e.currentTarget.checked ? 1 : 0)} />
          {t(`schakelaar.${naam}` as Sleutel)}
        </label>
      {/each}
    </section>
  {/if}

  {#if info.afgeleid.some((n) => resultaat.afgeleid[n] !== undefined)}
    <section>
      <h2>{t("paneel.afgeleid")}</h2>
      <!-- alleen de afgeleide maten die de template nu heeft (O1: hd alleen met deksel) -->
      {#each info.afgeleid.filter((n) => resultaat.afgeleid[n] !== undefined) as naam (naam)}
        <Getalveld id={naam} label={paramNaam(o.template, naam)} waarde={resultaat.afgeleid[naam]} uit={!isVast(naam)}
          onwijzig={(w) => zetAfgeleid(naam, w)} />
        <label class="vink">
          <input type="checkbox" checked={isVast(naam)} onchange={(e) => zetAfgeleid(naam, undefined, e.currentTarget.checked)} />
          {t("param.vast")}
        </label>
      {/each}
    </section>
  {/if}

  <section>
    <h2>{t("paneel.instellingen")}</h2>
    <Getalveld id="t" label={t("inst.t")} waarde={o.instellingen.t ?? standaardInstellingen.t}
      onwijzig={(w) => w !== undefined && (o.instellingen.t = w)} />
  </section>
</div>

<style>
  .paneel {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  section {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #6b6358;
    margin: 0 0 0.2rem;
  }
  .schakelaar {
    font-size: 0.85rem;
    display: flex;
    gap: 0.4rem;
    align-items: center;
  }
  .vink {
    font-size: 0.8rem;
    color: #555;
    display: flex;
    gap: 0.35rem;
    align-items: center;
    justify-content: flex-end;
    margin-right: 2.2rem;
  }
  .keuze {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    margin: 0.25rem 0;
  }
</style>
