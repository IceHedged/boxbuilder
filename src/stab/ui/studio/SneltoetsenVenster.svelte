<script lang="ts">
  // Plan UI-vernieuwing, 4.2 (Help): Sneltoetsen… – één overzicht van alle toetsen van de Studio.
  import { t } from "../../../i18n/taal.svelte";
  import type { Sleutel } from "../../../i18n";
  import Dialoog from "../../../gedeeld/ui/raam/Dialoog.svelte";

  let { sluit }: { sluit: () => void } = $props();
  const GROEPEN: [Sleutel, [Sleutel, string][]][] = [
    ["stab.ui.m.gereedschap", [
      ["stab.studio.gereedschap.select", "V"], ["stab.studio.verplaatsen", "M"], ["stab.ui.kopiePlaatsen", "C"], ["stab.studio.gereedschap.line", "L · Shift = 45°"],
      ["stab.studio.gereedschap.hole", "H"], ["stab.studio.gereedschap.knot", "K"], ["stab.studio.gereedschap.tie", "T"], ["stab.studio.gereedschap.erase", "E"], ["stab.ui.slepen", "spatie"],
    ]],
    ["stab.ui.m.bewerken", [
      ["stab.studio.ongedaan", "Ctrl+Z"], ["stab.studio.opnieuw", "Ctrl+Y · Ctrl+Shift+Z"], ["stab.ui.kopieren", "Ctrl+C"], ["stab.ui.plakken", "Ctrl+V"],
      ["stab.ui.dupliceren", "Ctrl+D"], ["stab.ui.allesSelecteren", "Ctrl+A"], ["stab.studio.verwijderen", "Del"], ["stab.rij.titel", "Ctrl+R"], ["stab.studio.motiefInvoegen.titel", "I"],
    ]],
    ["stab.ui.m.beeld", [
      ["stab.studio.passend", "Ctrl+0"], ["stab.studio.wareGrootte", "Ctrl+1"], ["stab.ui.inzoomen", "Ctrl+wiel"], ["stab.studio.nummers", "N"], ["stab.studio.mm.label", "U"],
      ["stab.studio.achterkant", "B"], ["stab.studio.rechtop", "R"], ["stab.ui.fotoTonen", "P"],
    ]],
    ["stab.ui.m.bestand", [
      ["stab.ui.nieuw", "Ctrl+N"], ["stab.ui.openen", "Ctrl+O"], ["stab.studio.opslaan", "Ctrl+S"], ["stab.studio.controleerExporteer", "Ctrl+E"], ["stab.sim.knop", "S"], ["stab.ui.sneltoetsen", "F1"],
    ]],
  ];
</script>

<Dialoog titel={t("stab.ui.sneltoetsen")} {sluit} breedte={560}>
  <div class="kolommen">
    {#each GROEPEN as [kop, regels] (kop)}
      <div>
        <h4>{t(kop)}</h4>
        <dl>
          {#each regels as [naam, toets] (naam)}<dt>{t(naam)}</dt><dd>{toets}</dd>{/each}
        </dl>
      </div>
    {/each}
  </div>
</Dialoog>

<style>
  .kolommen {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 4px 24px;
  }
  h4 {
    margin: 6px 0 4px;
    font-size: 13px;
  }
  dl {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 2px 12px;
    margin: 0;
    font-size: 12px;
  }
  dd {
    margin: 0;
    color: var(--inkt-55);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
</style>
