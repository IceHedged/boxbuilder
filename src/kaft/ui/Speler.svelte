<script lang="ts">
  // KaftCraft: de schuif van de kaft of de doos (KC:UI2): afspelen, de stand, en het woord erbij.
  import Knop from "../../gedeeld/ui/raam/Knop.svelte";
  import { t } from "../../i18n/taal.svelte";
  import { RAILS, type Kaftbeeld } from "./beeld.svelte";
  import type { Kaftstaat, Rail } from "./staat.svelte";

  let { k, beeld }: { k: Kaftstaat; beeld: Kaftbeeld } = $props();
  const rails = $derived(RAILS.filter((q) => beeld.railAan(q)));
  const naam = (q: Rail) => (q === "doos" ? t("kaft.doos.kop") : t(`kaft.zicht.${q}`));
  const woord = (q: Rail) => {
    const v = beeld.p[q];
    if (v < 0.02) return t("kaft.speler.dicht");
    return q !== "doos" && k.S.sch[q].soort === "notebook" && v > 0.97 ? t("kaft.speler.om") : t("kaft.speler.open");
  };
</script>

{#if rails.length}
  <div class="speler">
    {#each rails as q (q)}
      <div class="rail" data-rail={q}>
        <Knop icoon={beeld.speelt[q] ? "pauze" : "afspelen"} tip={`${t(beeld.speelt[q] ? "kaft.speler.pauze" : "kaft.speler.speel")}: ${naam(q)}`} maat={32} icoonMaat={18} onclick={() => beeld.speel(q)} />
        <span>{naam(q)}</span>
        <input type="range" min="0" max="1" step="0.002" value={beeld.p[q]} aria-label={`${t(q === "doos" ? "kaft.speler.standDoos" : "kaft.speler.stand")}: ${naam(q)}`} aria-valuetext={woord(q)}
          oninput={(e) => { beeld.speelt[q] = 0; beeld.zetStand(q, Number(e.currentTarget.value)); }} />
        <b>{woord(q)}</b>
      </div>
    {/each}
  </div>
{/if}

<style>
  .speler {
    position: absolute;
    left: 50%;
    bottom: 14px;
    transform: translateX(-50%);
    width: min(470px, calc(100% - 24px));
    box-sizing: border-box;
    padding: 3px 12px 3px 6px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: var(--papier);
    box-shadow: 0 4px 14px var(--schaduw);
  }
  .rail {
    display: grid;
    grid-template-columns: 32px 5.4em 1fr 6.4em;
    align-items: center;
    gap: 8px;
  }
  input {
    width: 100%;
    height: 32px;
    margin: 0;
    accent-color: var(--inkt);
  }
  b {
    text-align: right;
    white-space: nowrap;
  }
</style>
