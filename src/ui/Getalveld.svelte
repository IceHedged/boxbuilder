<script lang="ts">
  // Invoerveld voor een maat in mm. Accepteert komma en punt als decimaalteken.
  import { taal } from "../i18n/taal.svelte";
  import { getal } from "../i18n";

  interface Props {
    label: string;
    waarde: number | undefined;
    /** Kleinste toegestane waarde; met "groter" moet de waarde er echt boven liggen. */
    min?: number;
    groter?: boolean;
    leegMag?: boolean;
    uit?: boolean;
    id: string;
    onwijzig: (waarde: number | undefined) => void;
  }

  let { label, waarde, min = 0, groter = true, leegMag = false, uit = false, id, onwijzig }: Props =
    $props();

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
    const geldig = Number.isFinite(n) && (groter ? n > min : n >= min);
    fout = !geldig;
    if (geldig) onwijzig(n);
  }
</script>

<label class="veld" class:fout for={id}>
  <span>{label}</span>
  <input
    {id}
    type="text"
    inputmode="decimal"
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
  <span class="eenheid">mm</span>
</label>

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
  .eenheid {
    color: #999;
    font-size: 0.75rem;
  }
</style>
