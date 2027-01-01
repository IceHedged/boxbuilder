<script lang="ts">
  // H27, 27.35 MO6; 27.31 EG2 (0.9.12, fase G): in het venster Opbouw een romp uit "Eigen modules" op een vrije plaats zetten: de
  // plaatsen per romp (een plaats waar zij niet past, is grijs met de reden van het gereedschap); de vrije plaatsen lichten
  // op in 3D (BD1). Een klik zet haar: één stap Ongedaan maken. Zonder gekozen romp-module: niets.
  import { vul } from "../../../i18n";
  import { t } from "../../../i18n/taal.svelte";
  import { isWeigering, pasToe } from "../../kern/modulair/gereedschap";
  import { rompModuleReden } from "../../kern/modulair/eigen-romp";
  import type { Ontwerp } from "../../kern/ontwerp";
  import { eigen } from "../../ui/eigenmodules.svelte";
  import { weigerTekst } from "../../ui/namen";
  import type { OpbouwpaneelProps } from "../../ui/studio/vormpanelen";
  import type { Zone } from "./opbouw";
  import { plaatsVlakken } from "./opbouw-lagen";
  import { metRompModule, rompDoelen, type RompDoel } from "./romp-module";

  let { ontwerp, kies, doe, wijs, naamVan, zoneTekst }: Pick<OpbouwpaneelProps, "ontwerp" | "kies" | "doe" | "wijs"> & { naamVan: (romp: string) => string; zoneTekst: (z: Zone) => string } = $props();

  const module = $derived.by(() => {
    const m = eigen.plaats === null ? undefined : eigen.bibliotheek.modules.find((x) => x.id === eigen.plaats);
    return m?.romp && !rompModuleReden(ontwerp, m) ? m : undefined;
  });
  const doelen = $derived.by(() => {
    if (!module) return [];
    const [o, m] = [$state.snapshot(ontwerp) as Ontwerp, $state.snapshot(module) as typeof module];
    return rompDoelen(o, m, (w) => {
      const uit = pasToe(o, { soort: "zwenk", rompModule: w }, "");
      return isWeigering(uit) ? weigerTekst(uit) : undefined;
    });
  });
  const ouders = $derived([...new Set(doelen.map((d) => d.ouder))]);
  const vlakken = $derived(ouders.flatMap((n) => plaatsVlakken(ontwerp, n, doelen.filter((d) => d.ouder === n && d.tekst === undefined).map((d) => d.zone))));
  $effect(() => {
    if (!vlakken.length) return;
    wijs?.({ nieuw: vlakken, weg: [] });
    return () => wijs?.(null);
  });

  function zet({ ouder, zone, tekst }: RompDoel) {
    if (!module || tekst !== undefined) return;
    const plek = { module: $state.snapshot(module) as typeof module, ouder, zone };
    const { naam } = metRompModule($state.snapshot(ontwerp), plek);
    if (!doe({ soort: "zwenk", rompModule: plek }, "", t("box.module.plaatsen"))) return;
    // MB3, BD2: na één keer plaatsen klaar; de nieuwe romp is de gekozen romp
    eigen.plaats = null;
    kies(`${naam}~`);
  }
  const inBeeld = (el: HTMLElement) => el.scrollIntoView({ block: "nearest" });
</script>

{#if module}
  <div class="vraag" role="group" aria-label={vul(t("box.rompModule.zet"), { naam: module.naam })} data-ob-module use:inBeeld>
    <span>{vul(t("box.rompModule.zet"), { naam: module.naam })}</span>
    {#if !doelen.length}<span class="zacht" data-ob-module-geen>{t("box.rompModule.geen")}</span>{/if}
    {#each ouders as n (n)}
      <span class="rij">
        <span class="zacht">{naamVan(n)}:</span>
        {#each doelen.filter((d) => d.ouder === n) as d (d.zone)}
          <button type="button" class="chip" class:grijs={d.tekst !== undefined} data-ob-module-zone={d.zone} data-ob-module-ouder={n} aria-disabled={d.tekst !== undefined ? "true" : undefined} data-tip={d.tekst} onclick={() => zet(d)}>{zoneTekst(d.zone)}</button>
        {/each}
      </span>
    {/each}
    <span class="rij"><button type="button" class="chip" data-ob-module-nee onclick={() => (eigen.plaats = null)}>{t("box.opbouwb.annuleren")}</button></span>
  </div>
{/if}

<style>
  .vraag {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 6px;
    border: 1px solid var(--rand);
  }
  .rij {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
  }
  .zacht {
    color: var(--inkt-55);
  }
  .chip {
    padding: 2px 8px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
    cursor: pointer;
  }
  .chip.grijs {
    opacity: 0.45;
    cursor: default;
  }
</style>
