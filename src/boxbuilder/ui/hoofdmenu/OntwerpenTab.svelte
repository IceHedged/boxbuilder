<script lang="ts">
  // Bouwplan 0.8.4, HM3: de eigen ontwerpen. Kaart: miniatuur met het eigen papier (zelfde kaartrenderer, TK7), naam,
  // één regel "template · buitenmaat · bewerkt". O-097-42 (V901): bij een modulaire doos staat haar basis erbij
  // ("Modulaire doos · Toren"); alleen in deze lijst
  import type { Sleutel } from "../../../i18n";
  import { taal, t } from "../../../i18n/taal.svelte";
  import { vul } from "../../../i18n";
  import { berekenTemplate, kaartNaam } from "../../kern/templates";
  import Templatekaart from "./Templatekaart.svelte";
  import LegeToestand from "../../../gedeeld/ui/raam/LegeToestand.svelte";
  import { modelVanOntwerp } from "./modellen";
  import { ontwerpVan, type OntwerpRegel } from "./ontwerpen.svelte";

  let {
    regels,
    zoek = "",
    gekozen = $bindable(),
    onopen,
    onnieuw,
  }: {
    regels: OntwerpRegel[];
    /** 0.9.6: het zoekwoord, als er ontwerpen zijn maar geen past */ zoek?: string;
    gekozen: string | null;
    onopen: (r: OntwerpRegel) => void;
    /** LG4: de knop "Nieuw ontwerp" van de lege lijst (naar de tab Templates) */ onnieuw?: () => void;
  } = $props();

  const g = (x: number) => (Math.round(x * 10) / 10).toLocaleString(taal.huidig);
  const kaarten = $derived(
    regels.flatMap((r) => {
      const o = ontwerpVan(r);
      if (!o) return [];
      const m = berekenTemplate(o).buitenmaat;
      const datum = new Date(r.bewerkt).toLocaleDateString(taal.huidig, { day: "numeric", month: "short" });
      const basis = o.modulair ? ` · ${t(`box.cel.basis.${o.modulair.basis}`)}` : "";
      const sub = `${t(kaartNaam(o) as Sleutel)}${basis} · ${g(m.lengte)} × ${g(m.breedte)} × ${g(m.hoogte)} · ${vul(t("hoofdmenu.bewerkt"), { datum })}`;
      // TK7: het model pas bij het tekenen van de kaart (lui), één keer
      let mo: ReturnType<typeof modelVanOntwerp> | null = null;
      const lui = () => (mo ??= modelVanOntwerp(o));
      return [{ r, sub, lui }];
    }),
  );
</script>

{#if !kaarten.length}
  <!-- LG4: een leeg zoekresultaat (0.9.6) en een lege lijst zijn twee toestanden -->
  {#if zoek}
    <LegeToestand kop={vul(t("hoofdmenu.nietsGevonden"), { zoek })} uitleg={t("hoofdmenu.nietsGevondenUitleg")} />
  {:else}
    <LegeToestand kop={t("hoofdmenu.leegKop")} uitleg={t("hoofdmenu.leeg")} knop={onnieuw ? { naam: t("hoofdmenu.leegKnop"), icoon: "new-document", doe: onnieuw } : undefined} />
  {/if}
{:else}
  <div class="kaarten">
    {#each kaarten as k (k.r.id + k.r.tekst.length + k.r.bewerkt)}
      <Templatekaart sleutel={k.r.id} naam={k.r.naam} sub={k.sub} model={() => k.lui().model} kleurVan={(b, m) => k.lui().kleurVan(b, m)} gekozen={gekozen === k.r.id}
        data-ontwerpkaart={k.r.id} onkies={() => (gekozen = k.r.id)} onopen={() => onopen(k.r)} />
    {/each}
  </div>
{/if}

<style>
  .kaarten {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(214px, 1fr));
    gap: 12px;
    padding-top: 16px;
  }
</style>
