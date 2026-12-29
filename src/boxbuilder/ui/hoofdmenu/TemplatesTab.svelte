<script lang="ts">
  // Bouwplan 0.8.4, HM2: twee groepen (BB-B7) met kop en aantal; kaarten met alleen de naam (BB-B8). Vervangt het
  // venster Templatekeuze.
  import { vul, type Sleutel } from "../../../i18n";
  import { t } from "../../../i18n/taal.svelte";
  import Templatekaart from "./Templatekaart.svelte";
  import LegeToestand from "../../../gedeeld/ui/raam/LegeToestand.svelte";
  import { GROEPEN, kaartVan } from "./groepen";
  import { modelVanKaart } from "./modellen";

  let {
    zoek,
    filter,
    gekozen = $bindable(),
    onopen,
  }: { zoek: string; filter: "alle" | "dozen" | "kasten" | "modulair"; gekozen: string | null; onopen: (sleutel: string) => void } = $props();

  const naamVan = (s: string) => t((kaartVan(s)?.naam ?? s) as Sleutel);
  const groepen = $derived(
    GROEPEN.filter((g) => filter === "alle" || g.id === filter)
      .map((g) => ({ ...g, zichtbaar: g.kaarten.filter((s) => !zoek.trim() || naamVan(s).toLowerCase().includes(zoek.trim().toLowerCase())) }))
      .filter((g) => g.zichtbaar.length),
  );
</script>

{#each groepen as g (g.id)}
  <section data-groep={g.id}>
    <h3>{t(g.naam)} <span class="tel">{g.kaarten.length}</span></h3>
    <div class="kaarten">
      {#each g.zichtbaar as s (s)}
        {@const k = kaartVan(s)!}
        <Templatekaart sleutel={s} naam={naamVan(s)} model={() => modelVanKaart(s)} gekozen={gekozen === s}
          data-template={k.template} data-preset={k.preset ?? ""} onkies={() => (gekozen = s)} onopen={() => onopen(s)} />
      {/each}
    </div>
  </section>
{:else}
  <!-- 0.9.6, stap F (vier proefgebruikers): een zoekwoord zonder kaart gaf een leeg scherm zonder tekst -->
  <!-- LG4: de lege toestand met het logo -->
  <LegeToestand kop={vul(t("hoofdmenu.nietsGevonden"), { zoek: zoek.trim() })} uitleg={t("hoofdmenu.nietsGevondenUitleg")} />
{/each}

<style>
  h3 {
    font-size: 13px;
    color: var(--inkt-70);
    margin: 16px 0 8px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .tel {
    font-weight: 400;
    font-variant-numeric: tabular-nums;
  }
  .kaarten {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(214px, 1fr));
    gap: 12px;
  }
</style>
