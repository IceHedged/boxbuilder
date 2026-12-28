<script lang="ts">
  // Plan 0.7.2, deel G (FW1–FW8): het venster "Formaat wijzigen". Eén venster voor de Studio en de Bibliotheek.
  import { t } from "../../../i18n/taal.svelte";
  import { vul } from "../../../i18n";
  import { OntwerpFout } from "../../kern/ontwerp";
  import type { Patroon } from "../../kern/patroon";
  import { DIEPTE_MAX, DIEPTE_MIN, RUG_MAX, RUG_MIN, huidigeDiepte, kanVerdelen, maten, standaardMethode, wijzigFormaat, type FormaatOpties, type FormaatResultaat, type MethodeRug } from "../../kern/formaat";

  let {
    patroon,
    inPlaatsKan = true,
    voorbeeld,
    toepassen,
    sluit,
  }: {
    patroon: Patroon;
    /** Een patroon dat alleen te lezen is, kan alleen als kopie. */
    inPlaatsKan?: boolean;
    /** FW6: het resultaat als spook op het canvas (de Studio); null als er niets te tonen is. */
    voorbeeld?: (r: FormaatResultaat | null) => void;
    toepassen: (r: FormaatResultaat, kopie: boolean) => void | Promise<void>;
    sluit: () => void;
  } = $props();

  // svelte-ignore state_referenced_locally
  const m = maten(patroon);
  // svelte-ignore state_referenced_locally
  const nuDiepte = huidigeDiepte(patroon);
  // svelte-ignore state_referenced_locally
  const verdeelbaar = kanVerdelen(patroon);
  // svelte-ignore state_referenced_locally
  const maatNu = m[0]!;

  let rugKeuze = $state<string>("210");
  let rugEigen = $state(148);
  let diepte = $state(nuDiepte);
  let maat = $state(maatNu);
  let toevoegen = $state(false);
  // svelte-ignore state_referenced_locally
  let langsRug = $state<MethodeRug>(standaardMethode(patroon));
  let inDiepte = $state<"vast" | "schalen">("vast");
  // svelte-ignore state_referenced_locally
  let kopie = $state(true);

  const rug = $derived(rugKeuze === "eigen" ? Number(rugEigen) : Number(rugKeuze));
  const opties = $derived<FormaatOpties>({ rug, diepte: Number(diepte), langsRug, inDiepte, maat, toevoegen });
  const uitkomst = $derived.by((): { r: FormaatResultaat } | { fout: string } => {
    try {
      return { r: wijzigFormaat(patroon, opties) };
    } catch (e) {
      if (e instanceof OntwerpFout) return { fout: vul(t(`stab.melding.fout.${e.code}` as never), Object.fromEntries(Object.entries(e.waarden).map(([k, v]) => [k, String(v)]))) };
      return { fout: String((e as Error).message) };
    }
  });
  $effect(() => {
    voorbeeld?.("r" in uitkomst ? uitkomst.r : null);
  });
  $effect(() => () => voorbeeld?.(null));

  const afwijking = $derived("r" in uitkomst ? Math.round(uitkomst.r.afwijking * 100) / 100 : 0);
  const kopieVerplicht = $derived(!inPlaatsKan);

  function toets(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation();
      sluit();
    }
  }
</script>

<svelte:window onkeydowncapture={toets} />

<div class="dialoog" role="dialog" aria-label={t("stab.studio.formaat.titel")}>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      if ("r" in uitkomst) void toepassen(uitkomst.r, kopie || kopieVerplicht);
    }}
  >
    <h3>{t("stab.studio.formaat.titel")}</h3>
    <p class="stil" data-formaat-huidig>{vul(t("stab.studio.formaat.huidig"), { rug: m.join(" / "), diepte: String(nuDiepte) })}</p>
    <label>{t("stab.studio.formaat.rug")}
      <select bind:value={rugKeuze} data-formaat-rug>
        <option value="210">210 mm</option>
        <option value="297">297 mm</option>
        <option value="eigen">{t("stab.studio.formaat.eigen")}</option>
      </select>
      {#if rugKeuze === "eigen"}<input type="number" min={RUG_MIN} max={RUG_MAX} step="0.1" bind:value={rugEigen} aria-label={t("stab.studio.formaat.eigen")} data-formaat-eigen /> mm{/if}
    </label>
    <label>{t("stab.studio.formaat.diepte")} <input type="number" min={DIEPTE_MIN} max={DIEPTE_MAX} step="0.1" bind:value={diepte} data-formaat-diepte /></label>
    {#if verdeelbaar && m.length > 1}
      <label>{t("stab.studio.formaat.maat")}
        <select bind:value={maat} disabled={toevoegen}>{#each m as x (x)}<option value={x}>{x} mm</option>{/each}</select>
      </label>
    {/if}
    {#if verdeelbaar}
      <label><input type="checkbox" bind:checked={toevoegen} data-formaat-toevoegen /> {t("stab.studio.formaat.toevoegen")}</label>
    {/if}
    <label>{t("stab.studio.formaat.langsRug")}
      <select bind:value={langsRug} data-formaat-methode>
        {#each ["verdelen", "schalen", "kop", "midden", "staart"] as x (x)}
          {#if x !== "verdelen" || verdeelbaar}<option value={x} disabled={verdeelbaar && x !== "verdelen"}>{t(`stab.studio.formaat.m.${x}` as never)}</option>{/if}
        {/each}
      </select>
    </label>
    <label>{t("stab.studio.formaat.inDiepte")}
      <select bind:value={inDiepte} data-formaat-indiepte disabled={verdeelbaar}>
        <option value="vast">{t("stab.studio.formaat.d.vast")}</option>
        <option value="schalen">{t("stab.studio.formaat.d.schalen")}</option>
      </select>
    </label>
    {#if "fout" in uitkomst}
      <p class="fout" role="alert" data-formaat-fout>{uitkomst.fout}</p>
    {:else}
      {#if afwijking > 0}<p class="stil" data-formaat-afwijking>{vul(t("stab.studio.formaat.afwijking"), { mm: String(afwijking) })}</p>{/if}
      {#if uitkomst.r.rood.size}<p class="fout" data-formaat-rood>{vul(t("stab.studio.formaat.rood"), { n: String(uitkomst.r.rood.size) })}</p>{/if}
    {/if}
    <label><input type="checkbox" checked={kopie || kopieVerplicht} disabled={kopieVerplicht} onchange={(e) => (kopie = e.currentTarget.checked)} data-formaat-kopie /> {t("stab.studio.formaat.kopie")}</label>
    <div class="knoppen">
      <button type="button" onclick={sluit}>{t("stab.annuleren")}</button>
      <button type="submit" class="primair" disabled={"fout" in uitkomst} data-formaat-toepassen>{t("stab.studio.formaat.toepassen")}</button>
    </div>
  </form>
</div>

<style>
  .dialoog {
    position: fixed;
    inset: 0;
    /* TH7: de sluier is in donker zwart, niet een mengsel van inkt */
    background: var(--sluier);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 20;
  }
  form {
    background: var(--papier);
    /* TH7, TH9: haarlijn om het zwevende vlak; in licht doorzichtig (voorlopig). Binnen de rand (inset): een
       doorzichtige schaduw buiten het vlak verandert in licht de kleur van een uitgeschakelde keuzelijst (1 van 255). */
    box-shadow: inset 0 0 0 1px var(--tip-rand);
    padding: 1rem 1.3rem;
    border-radius: 4px;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    width: min(30rem, 92vw);
  }
  h3 {
    margin: 0;
  }
  .stil {
    color: var(--inkt-70);
    font-size: 0.85rem;
    margin: 0;
  }
  .fout {
    color: var(--inkt);
    border-left: 2px solid var(--vermiljoen);
    padding-left: 6px;
    margin: 0;
  }
  .knoppen {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
  }
</style>
