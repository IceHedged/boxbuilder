<script lang="ts">
  // Invoerveld voor een maat in mm, een aantal of een hoek (H22). Accepteert komma en punt als decimaalteken.
  // Een aantal: alleen hele getallen, knoppen − / +, eenheid als woord (nooit "mm").
  import { taal } from "../../i18n/taal.svelte";
  import { getal } from "../../i18n";
  import { t } from "../../i18n/taal.svelte";
  import type { Eenheid, VeldSoort } from "../kern/velden";

  interface Props {
    label: string;
    waarde: number | undefined;
    /** Kleinste toegestane waarde; met "groter" moet de waarde er echt boven liggen. */
    min?: number;
    groter?: boolean;
    leegMag?: boolean;
    uit?: boolean;
    id: string;
    /** H22: maat (standaard), aantal of hoek. */
    soort?: VeldSoort;
    eenheid?: Eenheid;
    /** Grootste toegestane waarde (aantal). */
    max?: number;
    onwijzig: (waarde: number | undefined) => void;
  }

  let { label, waarde, min = 0, groter = true, leegMag = false, uit = false, id, soort = "maat", eenheid, max, onwijzig }: Props =
    $props();

  const isAantal = $derived(soort === "aantal");
  const eenheidTekst = $derived(eenheid ? t(`eenheid.${eenheid}`) : soort === "hoek" ? "°" : "mm");

  const opmaak = (w: number | undefined) => (w === undefined ? "" : getal(taal.huidig, w));

  let tekst = $state("");
  let fout = $state(false);
  let bezig = $state(false);

  // Volg de waarde van buiten, behalve tijdens typen.
  $effect(() => {
    const nieuw = opmaak(waarde);
    if (!bezig) {
      tekst = nieuw;
      fout = false;
    }
  });

  function verwerk(invoer: string) {
    tekst = invoer;
    const schoon = invoer.trim().replace(",", ".");
    if (schoon === "") {
      fout = !leegMag;
      if (leegMag) onwijzig(undefined);
      return;
    }
    const n = Number(schoon);
    // H22: een aantal is een heel getal
    const geldig = Number.isFinite(n) && (groter ? n > min : n >= min) && (!isAantal || Number.isInteger(n)) && (max === undefined || n <= max);
    fout = !geldig;
    if (geldig) onwijzig(n);
  }
</script>

{#snippet invoer()}
  <input
    {id}
    type="text"
    inputmode={isAantal ? "numeric" : "decimal"}
    autocomplete="off"
    disabled={uit}
    value={tekst}
    aria-invalid={fout}
    onfocus={() => (bezig = true)}
    onblur={() => {
      bezig = false;
      if (!fout) tekst = opmaak(waarde);
    }}
    oninput={(e) => verwerk(e.currentTarget.value)}
  />
{/snippet}

<div class="veld" class:fout class:aantal={isAantal} data-soort={soort}>
  <label for={id}>{label}</label>
  {#if isAantal}
    <span class="stapper">
      <button type="button" title={t("veld.minder")} disabled={uit || waarde === undefined || (groter ? waarde - 1 <= min : waarde - 1 < min)}
        onclick={() => waarde !== undefined && onwijzig(waarde - 1)}>−</button>
      {@render invoer()}
      <button type="button" title={t("veld.meer")} disabled={uit || waarde === undefined || (max !== undefined && waarde + 1 > max)}
        onclick={() => waarde !== undefined && onwijzig(waarde + 1)}>+</button>
    </span>
  {:else}
    {@render invoer()}
  {/if}
  <span class="eenheid">{eenheidTekst}</span>
</div>

<style>
  .veld {
    display: grid;
    grid-template-columns: 1fr 5.5rem 1.8rem;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.85rem;
  }
  input {
    font: inherit;
    text-align: right;
    padding: 0.2rem 0.35rem;
    border: 1px solid #cfc8ba;
    border-radius: 3px;
    background: white;
  }
  input:disabled {
    background: #f0ede6;
    color: #777;
  }
  .fout input {
    border-color: #c0392b;
    background: #fdf0ee;
  }
  .veld.aantal {
    grid-template-columns: 1fr 7.5rem 3.2rem;
  }
  .stapper {
    display: grid;
    grid-template-columns: 1.6rem 1fr 1.6rem;
    gap: 0.15rem;
  }
  .stapper input {
    min-width: 0;
    text-align: center;
  }
  .stapper button {
    font: inherit;
    padding: 0;
    border: 1px solid #cfc8ba;
    border-radius: 3px;
    background: #f7f4ee;
    cursor: pointer;
  }
  .eenheid {
    color: #999;
    font-size: 0.75rem;
  }
</style>
