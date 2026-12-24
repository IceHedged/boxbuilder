<script lang="ts">
  // Invoerveld voor een maat in mm, een aantal of een hoek (H22). Accepteert komma en punt als decimaalteken.
  // Een aantal: alleen hele getallen, knoppen − / +, eenheid als woord (nooit "mm").
  // Bouwplan 0.8.4, EV5: icoon van het begrip (20 px), het woord, het getal met eenheid in het veld, rechts `slot` of `ruler`;
  // de oude naam en de letter in de tooltip. EV6: pijl ↑↓ = 1, Shift = 10, Alt = 0,1; muiswiel met focus; een som mag;
  // fout = rand en icoon in vermiljoen, reden in de tooltip. EV7: nagemeten = regel "gemeten [ ] mm" onder het veld en een stip.
  import { taal } from "../../i18n/taal.svelte";
  import { getal } from "../../i18n";
  import { t } from "../../i18n/taal.svelte";
  import Icoon from "../../gedeeld/ui/raam/Icoon.svelte";
  import { rekenSom } from "./som";
  import { leesGetal, stapGetal, type Getalregels } from "./getalregels";
  import { foutTekst } from "./getalfout";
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
    /** EV5: icoon van het begrip, de tooltip (oude naam en letter) en het begrip (data-begrip, BG9). */
    icoon?: string;
    tip?: string;
    begrip?: string;
    /** EV5: berekend (slot dicht), vrij (zelf ingevuld, slot open) of alleen lezen; met onslot een knop. */
    slot?: "berekend" | "vrij" | "alleen";
    onslot?: () => void;
    /** EV7: nameten; de gemeten waarde en wat ermee moet gebeuren. */
    meet?: { waarde: number | undefined; onwijzig: (w: number | undefined) => void };
    onwijzig: (waarde: number | undefined) => void;
    /**
     * MB2 (0.9.6, stap D; V580): de waarde is van buiten geweigerd (een gereedschap van de kern): het veld is rood, de
     * reden met de remedie staat in de tooltip, en bij het verlaten van het veld komt de waarde van het ontwerp terug.
     */
    weigering?: string | undefined;
    /** RP6 (0.9.6, stap D; V581): een lang label breekt over twee regels in plaats van af te kappen ("Hoogte zwenkbakken"). */
    heel?: boolean;
  }

  let {
    label,
    waarde,
    min = 0,
    groter = true,
    leegMag = false,
    uit = false,
    id,
    soort = "maat",
    eenheid,
    max,
    icoon,
    tip,
    begrip,
    heel = false,
    slot,
    onslot,
    meet,
    onwijzig,
    weigering,
  }: Props = $props();

  const isAantal = $derived(soort === "aantal");
  const eenheidTekst = $derived(eenheid ? t(`eenheid.${eenheid}`) : soort === "hoek" ? "°" : "mm");

  const opmaak = (w: number | undefined) => (w === undefined ? "" : getal(taal.huidig, w));

  let tekst = $state("");
  let reden = $state("");
  let bezig = $state(false);
  // de weigering van buiten kleurt het veld zolang de geweigerde waarde erin staat (tijdens het typen)
  const fout = $derived(reden !== "" || (!!weigering && bezig));
  let meetOpen = $state(false);

  // Volg de waarde van buiten, behalve tijdens typen.
  $effect(() => {
    const nieuw = opmaak(waarde);
    if (!bezig) {
      tekst = nieuw;
      reden = "";
    }
  });

  /** EV6: de regels van dit veld (gedeeld met het veld op het model, MO4) */
  const regels = $derived<Getalregels>({ soort, min, groter, max, leegMag });

  function verwerk(invoer: string) {
    tekst = invoer;
    // EV6: een som mag (120+2*3)
    const r = leesGetal(invoer, regels);
    if ("fout" in r) {
      reden = foutTekst(r);
      return;
    }
    reden = "";
    if (r.waarde !== undefined || leegMag) onwijzig(r.waarde);
  }

  /** EV6: een stap omhoog of omlaag (pijltjes, muiswiel); afgerond op 0,1. */
  function stap(richting: 1 | -1, e: { shiftKey: boolean; altKey: boolean }) {
    const basis = rekenSom(tekst) ?? waarde;
    if (basis === undefined) return;
    const n = stapGetal(basis, richting, e, regels);
    if (n === null) return;
    reden = "";
    tekst = opmaak(n);
    onwijzig(n);
  }

  function toets(e: KeyboardEvent) {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    stap(e.key === "ArrowUp" ? 1 : -1, e);
  }

  /** EV6: muiswiel alleen met focus (anders scrolt het venster gewoon). */
  function wiel(el: HTMLInputElement) {
    const op = (e: WheelEvent) => {
      if (document.activeElement !== el || e.deltaY === 0) return;
      e.preventDefault();
      stap(e.deltaY < 0 ? 1 : -1, e);
    };
    el.addEventListener("wheel", op, { passive: false });
    return { destroy: () => el.removeEventListener("wheel", op) };
  }

  const slotTip = $derived(slot === "berekend" ? t("bb.slot.berekend") : slot === "vrij" ? t("bb.slot.vrij") : t("bb.slot.alleenLezen"));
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
      if (reden === "") tekst = opmaak(waarde);
    }}
    oninput={(e) => verwerk(e.currentTarget.value)}
    onkeydown={toets}
    use:wiel
  />
{/snippet}

<div class="veld" class:fout class:heel class:aantal={isAantal} class:metIcoon={icoon !== undefined} data-soort={soort} data-begrip={begrip} data-tip={tip}>
  {#if icoon !== undefined}<span class="ic"><Icoon naam={icoon} maat={20} /></span>{/if}
  <label for={id}>{label}{#if meet?.waarde !== undefined}<span class="stip" data-nagemeten data-tip={t("bb.nagemeten")}></span>{/if}</label>
  {#if isAantal}
    <span class="stapper">
      <button type="button" data-tip={t("veld.minder")} disabled={uit || waarde === undefined || (groter ? waarde - 1 <= min : waarde - 1 < min)}
        onclick={() => waarde !== undefined && onwijzig(waarde - 1)}>−</button>
      {@render invoer()}
      <button type="button" data-tip={t("veld.meer")} disabled={uit || waarde === undefined || (max !== undefined && waarde + 1 > max)}
        onclick={() => waarde !== undefined && onwijzig(waarde + 1)}>+</button>
    </span>
    <span class="eenheid">{eenheidTekst}</span>
  {:else}
    <span class="vak">
      {@render invoer()}
      <span class="eenheid">{eenheidTekst}</span>
    </span>
  {/if}
  <span class="na">
    {#if fout}
      <span data-fout data-tip={reden || weigering}><Icoon naam="fout" maat={14} accent /></span>
    {:else if slot && onslot}
      <button type="button" class="klein" class:open={slot === "vrij"} aria-label={slotTip} data-tip={slotTip} aria-pressed={slot === "vrij"} onclick={onslot}><Icoon naam="slot" maat={14} /></button>
    {:else if slot}
      <span class="klein" data-tip={slotTip}><Icoon naam="slot" maat={14} /></span>
    {:else if meet}
      <button type="button" class="klein" aria-label={t("bb.meet")} data-tip={t("bb.meet")} aria-expanded={meetOpen} onclick={() => (meetOpen = !meetOpen)}><Icoon naam="ruler" maat={14} /></button>
    {/if}
  </span>
</div>
{#if meet && (meetOpen || meet.waarde !== undefined)}
  <!-- EV7: de gemeten maat onder het veld -->
  <div class="gemeten" class:metIcoon={icoon !== undefined}>
    <label for={`${id}-gemeten`}>{t("bb.gemeten")}</label>
    <span class="vak">
      <input id={`${id}-gemeten`} type="text" inputmode="decimal" autocomplete="off" value={opmaak(meet.waarde)}
        oninput={(e) => {
          const v = e.currentTarget.value.trim();
          const n = v === "" ? undefined : rekenSom(v);
          if (n !== null && (n === undefined || n > 0)) meet.onwijzig(n);
        }} />
      <span class="eenheid">mm</span>
    </span>
    <span></span>
  </div>
{/if}

<style>
  .veld,
  .gemeten {
    display: grid;
    grid-template-columns: 1fr 96px 18px;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    min-height: 26px;
  }
  .veld.metIcoon,
  .gemeten.metIcoon {
    grid-template-columns: 20px 1fr 96px 18px;
  }
  .gemeten.metIcoon label {
    grid-column: 2;
  }
  .gemeten label {
    color: var(--inkt-70);
    padding-left: 12px;
  }
  .ic {
    color: var(--inkt-70);
    line-height: 0;
  }
  label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .veld.heel label {
    white-space: normal;
    overflow: visible;
    line-height: 1.15;
  }
  .vak {
    display: flex;
    align-items: center;
    height: 24px;
    border: 1px solid var(--rand);
    border-radius: 2px;
    background: var(--papier);
    padding-right: 5px;
  }
  .vak:focus-within {
    border-color: var(--inkt);
  }
  .vak input {
    flex: 1;
    min-width: 0;
    border: 0;
    background: transparent;
    outline: none;
  }
  input {
    font: inherit;
    color: inherit;
    text-align: right;
    padding: 0 4px;
    font-variant-numeric: tabular-nums;
  }
  .vak:has(input:disabled) {
    background: var(--balk);
    color: var(--inkt-70);
  }
  .fout .vak {
    border-color: var(--vermiljoen);
  }
  .veld.aantal {
    grid-template-columns: 1fr 96px auto 18px;
  }
  .veld.aantal.metIcoon {
    grid-template-columns: 20px 1fr 96px auto 18px;
  }
  .stapper {
    display: grid;
    grid-template-columns: 22px 1fr 22px;
    gap: 2px;
    height: 24px;
  }
  .stapper input {
    min-width: 0;
    text-align: center;
    border: 1px solid var(--rand);
    border-radius: 2px;
    background: var(--papier);
  }
  .fout .stapper input {
    border-color: var(--vermiljoen);
  }
  .stapper button {
    font: inherit;
    padding: 0;
    border: 1px solid var(--rand);
    border-radius: 2px;
    background: var(--balk);
    color: inherit;
    cursor: pointer;
  }
  .eenheid {
    color: var(--inkt-55);
    font-size: 11px;
  }
  .na {
    display: grid;
    place-items: center;
    width: 18px;
    height: 18px;
  }
  .klein {
    display: grid;
    place-items: center;
    width: 18px;
    height: 18px;
    border: 0;
    padding: 0;
    background: transparent;
    color: var(--inkt-55);
    border-radius: 2px;
  }
  button.klein:hover {
    background: var(--hover);
    color: var(--inkt);
  }
  .klein.open {
    color: var(--vermiljoen);
  }
  .stip {
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--vermiljoen);
    margin-left: 5px;
    vertical-align: middle;
  }
</style>
