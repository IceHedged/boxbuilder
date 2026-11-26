<script lang="ts">
  // Plan 0.2, 2.3: parameters van een template: invoer (bron "gebruiker") en afgeleid (vast te zetten, B2).
  import Getalveld from "./Getalveld.svelte";
  import { paramNaam } from "./namen";
  import { staat } from "./staat.svelte";
  import { t } from "../i18n/taal.svelte";
  import type { Sleutel } from "../i18n";
  import { standaardInstellingen } from "../kern/ontwerp";
  import { templateInfo, type TemplateResultaat } from "../kern/templates";

  let { resultaat }: { resultaat: TemplateResultaat } = $props();

  const o = $derived(staat.ontwerp);
  const info = $derived(templateInfo(o.template));

  function zet(naam: string, waarde: number | undefined) {
    if (waarde === undefined) return;
    o.parameters[naam] = { waarde, bron: "gebruiker", status: "vastgezet" };
  }

  // H11.7: extra invoer (aantal × dikte) mag leeg; leeg = de parameter weg
  function zetExtra(naam: string, waarde: number | undefined) {
    if (waarde === undefined) delete o.parameters[naam];
    else zet(naam, waarde);
  }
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
  <section>
    <h2>{t("paneel.maten")}</h2>
    {#each Object.keys(info.invoer) as naam (naam)}
      <Getalveld id={naam} label={paramNaam(o.template, naam)} waarde={o.parameters[naam]?.waarde}
        uit={naam === "T" && extraVol} onwijzig={(w) => zet(naam, w)} />
    {/each}
    {#each info.extra ?? [] as naam (naam)}
      <Getalveld id={naam} label={t(`param.${naam}` as Sleutel)} leegMag waarde={o.parameters[naam]?.waarde} onwijzig={(w) => zetExtra(naam, w)} />
    {/each}
  </section>

  {#if info.afgeleid.length > 0}
    <section>
      <h2>{t("paneel.afgeleid")}</h2>
      {#each info.afgeleid as naam (naam)}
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
  .vink {
    font-size: 0.8rem;
    color: #555;
    display: flex;
    gap: 0.35rem;
    align-items: center;
    justify-content: flex-end;
    margin-right: 2.2rem;
  }
</style>
