<script lang="ts">
  // KaftCraft: een invoerveld voor een maat. Komma en punt mogen; pijltje omhoog en omlaag wijzigt één stap (KC:KB11).
  // Buiten de grenzen (KC:KR14) wordt de rand vermiljoen, met de reden in de tooltip; het ontwerp verandert dan niet.
  import { getal } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import Icoon from "../../gedeeld/ui/raam/Icoon.svelte";

  let {
    id,
    label,
    waarde,
    grens,
    zet,
    stap = 1,
    eenheid = "mm",
    auto = false,
    groot = false,
    icoon,
  }: {
    id: string;
    label: string;
    waarde: number;
    grens: readonly [number, number];
    zet: (v: number) => void;
    stap?: number;
    eenheid?: string;
    /** 0 = automatisch */
    auto?: boolean;
    /** de drie hoofdmaten van het boek */
    groot?: boolean;
    icoon?: string;
  } = $props();

  let tekst = $state("");
  let bezig = $state(false);
  let fout = $state(false);
  const mooi = (v: number) => getal(taal.huidig, v);
  $effect(() => {
    const nu = mooi(waarde);
    if (!bezig) {
      tekst = nu;
      fout = false;
    }
  });
  const reden = $derived(t("kaft.fout.maatInvoer", { min: mooi(grens[0]), max: mooi(grens[1]) }));

  function verwerk(s: string) {
    tekst = s;
    const v = Number(s.trim().replace(",", "."));
    fout = s.trim() === "" || !Number.isFinite(v) || v < grens[0] || v > grens[1];
    if (!fout) zet(v);
  }
  function toets(e: KeyboardEvent) {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const v = Math.round((waarde + (e.key === "ArrowUp" ? stap : -stap)) * 100) / 100;
    verwerk(mooi(Math.max(grens[0], Math.min(grens[1], v))));
  }
</script>

<label class="rij" class:groot for={id}>
  {#if icoon}<Icoon naam={icoon} maat={22} />{/if}
  <span>{label}{#if auto}<span class="hint">&nbsp;(0 = {t("kaft.auto")})</span>{/if}</span>
  <span class="veld" class:fout>
    <input {id} type="text" aria-label={label} inputmode="decimal" autocomplete="off" value={tekst} aria-invalid={fout} data-tip={fout ? reden : undefined}
      onfocus={() => (bezig = true)} onblur={() => { bezig = false; tekst = mooi(waarde); fout = false; }} oninput={(e) => verwerk(e.currentTarget.value)} onkeydown={toets} />
    <em>{eenheid}</em>
  </span>
</label>

<style>
  .rij {
    display: grid;
    grid-template-columns: 1fr 104px;
    align-items: center;
    gap: 8px;
    min-height: 28px;
  }
  .veld {
    display: flex;
    align-items: center;
    height: 28px;
    border: 1px solid var(--veld-rand);
    border-radius: 3px;
    background: var(--papier);
    padding-right: 8px;
  }
  .veld:focus-within {
    border-color: var(--inkt);
    box-shadow: 0 0 0 1px var(--inkt);
  }
  .veld.fout {
    border-color: var(--vermiljoen);
    box-shadow: 0 0 0 1px var(--vermiljoen);
  }
  input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: 0;
    background: none;
    outline: 0;
    padding: 0 5px;
    font: inherit;
    color: inherit;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  em {
    font-style: normal;
    font-size: 12px;
    color: var(--inkt-70);
  }
  .hint {
    font-size: 12px;
    color: var(--inkt-70);
  }
  .groot {
    grid-template-columns: 24px 1fr 116px;
    font-size: 14px;
  }
  .groot .veld {
    height: 36px;
    border-color: var(--inkt-55);
  }
  .groot input {
    font-size: 18px;
    font-weight: 700;
  }
</style>
