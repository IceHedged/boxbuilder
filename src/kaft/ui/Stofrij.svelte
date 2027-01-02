<script lang="ts">
  // KaftCraft: het papier van één deel: staal (KC:KP5), naam, draaien en verschuiven.
  import Icoon from "../../gedeeld/ui/raam/Icoon.svelte";
  import { t } from "../../i18n/taal.svelte";
  import { KLEUREN } from "../drie-d/geometrie";
  import { GRENZEN, type Stofdeel } from "../kern/ontwerp";
  import Maatveld from "./Maatveld.svelte";
  import Staal from "./Staal.svelte";
  import type { Kaftstaat } from "./staat.svelte";

  let { k, deel }: { k: Kaftstaat; deel: Stofdeel } = $props();
  const ref = $derived(k.S.mat[deel]);
  const regel = $derived(k.regel(ref.id));
  const tip = $derived(t(k.penseel ? "kaft.penseel.leg" : "kaft.penseel.neem"));
  function klik() {
    if (k.penseel) k.verf(deel);
    else if (regel) k.pak(k.opDeel(deel));
  }
</script>

<div class="stof">
  <button type="button" class="vak" data-staal={deel} aria-label={`${tip}: ${k.naamVan(deel)}`} data-tip={tip} onclick={klik}><Staal {regel} kleur={KLEUREN.effen[deel]} /></button>
  <span class="naam">{regel?.naam ?? t("kaft.effen")}<small>{regel ? [regel.lade?.nummer, regel.categorie].filter(Boolean).join(" · ") : t("kaft.geenPapier")}</small></span>
</div>
{#if regel}
  <div class="rij">
    <span>{t("kaft.veld.draaien")}</span>
    <button type="button" class="gewoon" onclick={() => k.zetMat(deel, { draai: (ref.draai + 90) % 360 })}><Icoon naam="papier-draaien" maat={18} />{ref.draai}°</button>
  </div>
  <Maatveld id={`kaft-${deel}-dx`} label={t("kaft.veld.dx")} waarde={ref.dx} grens={GRENZEN.verschuif} zet={(dx) => k.zetMat(deel, { dx }, `${deel}.dx`)} />
  <Maatveld id={`kaft-${deel}-dy`} label={t("kaft.veld.dy")} waarde={ref.dy} grens={GRENZEN.verschuif} zet={(dy) => k.zetMat(deel, { dy }, `${deel}.dy`)} />
{/if}

<style>
  .stof {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr);
    gap: 10px;
    align-items: center;
    margin-bottom: 4px;
  }
  .vak {
    width: 44px;
    height: 44px;
    padding: 0;
    border: 1px solid var(--rand);
    border-radius: 3px;
    overflow: hidden;
  }
  .vak:hover {
    border-color: var(--inkt);
  }
  .vak:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 1px;
  }
  .naam {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  small {
    display: block;
    color: var(--inkt-70);
    font-size: 12px;
  }
  .rij {
    display: grid;
    grid-template-columns: 1fr 104px;
    align-items: center;
    gap: 8px;
    min-height: 28px;
  }
  .gewoon {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 28px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: none;
    color: inherit;
    font: inherit;
  }
  .gewoon:hover {
    border-color: var(--inkt);
    background: var(--hover);
  }
</style>
