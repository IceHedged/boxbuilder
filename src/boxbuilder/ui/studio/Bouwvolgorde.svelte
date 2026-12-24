<script lang="ts">
  // H27, bouwplan 0.8.5 MU8: het venster Bouwvolgorde: de stappen van `handleidingStappen` (dezelfde bron als de
  // handleiding, G6), met het onderdeel en de verbinding. Alleen lezen.
  import type { Ontwerp } from "../../kern/ontwerp";
  import type { TemplateResultaat } from "../../kern/templates/type";
  import { handleidingStappen, handleidingVlakken, type HStap } from "../../kern/handleiding";
  import { losseRompen } from "../../kern/modulair/romp-los";
  import { onderdelenVan } from "../../kern/onderdelen";
  import { tekstVan } from "../../teken/handleiding";
  import { taal, t } from "../../../i18n/taal.svelte";
  import { getal, vertaal, vul, type Sleutel } from "../../../i18n";

  let { ontwerp, resultaat }: { ontwerp: Ontwerp; resultaat: TemplateResultaat } = $props();

  const tk = $derived({
    t: (sleutel: string, waarden?: Record<string, string>) => vul(vertaal(taal.huidig, sleutel as Sleutel), waarden ?? {}),
    g: (n: number) => getal(taal.huidig, n),
  });
  const verbindingen = (o: Ontwerp, r: TemplateResultaat) => new Map(onderdelenVan(r, handleidingVlakken(o, r)).samenvoegingen.map((s) => [s.id, s.verbinding]));
  // RP5 (V585; 0.9.6, stap E): een stap van een romp met eigen inhoud hoort bij de samenvoegingen van haar losse doos
  const verbinding = $derived(new Map([["", verbindingen(ontwerp, resultaat)] as const, ...losseRompen(ontwerp, resultaat).map((d) => [d.id, verbindingen(d.ontwerp, d.r)] as const)]));
  const verbindingVan = (s: HStap) => (s.samenvoeging ? verbinding.get(s.romp ?? "")?.get(s.samenvoeging) : undefined);
  const stappen = $derived(handleidingStappen(ontwerp, resultaat));
</script>

<ol class="volgorde" data-bouwvolgorde>
  {#each stappen as s (s.id)}
    <li class:kop={s.nieuwOnderdeel} data-stap={s.id}>
      <span class="nr">{s.nummer}</span>
      <span class="tekst">{tekstVan(tk, s.kop)}</span>
      {#if verbindingVan(s)}<span class="label">{t(`box.volgorde.${verbindingVan(s)!}`)}</span>{/if}
    </li>
  {/each}
</ol>

<style>
  .volgorde {
    list-style: none;
    margin: 0;
    padding: 0;
    max-height: 46vh;
    overflow: auto;
  }
  li {
    display: grid;
    grid-template-columns: 2.2em 1fr auto;
    gap: 6px;
    align-items: baseline;
    padding: 2px 0;
  }
  li.kop {
    border-top: 1px solid var(--rand);
    margin-top: 4px;
    padding-top: 6px;
  }
  li.kop:first-child {
    border-top: 0;
    margin-top: 0;
  }
  .nr {
    color: var(--inkt-55);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .label {
    color: var(--inkt-55);
    font-size: 0.85em;
  }
</style>
