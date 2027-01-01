<script lang="ts">
  // H27, 27.35 FA10, FA37 (0.9.12, besluit van de gebruiker): het scherm Sjablonen: een rooster met de zes sjablonen als 3D-beeld, met
  // dezelfde kaart en hetzelfde gedrag als het hoofdmenu (Templatekaart): muis of focus speelt open en dicht, klik kiest,
  // dubbelklik, Enter of de knop Openen opent. Geen namen in beeld; een schermlezer leest de naam.
  import { t } from "../../../i18n/taal.svelte";
  import Dialoog from "../../../gedeeld/ui/raam/Dialoog.svelte";
  import Templatekaart from "../../ui/hoofdmenu/Templatekaart.svelte";
  import { sjabloonModel } from "./sjabloonmodel";
  import { SJABLONEN_OPBOUW } from "./voorbeeld-opbouw";

  let { sluit, open }: { sluit: () => void; open: (id: string) => void } = $props();

  let gekozen = $state<string | null>(null);
  const openGekozen = () => gekozen !== null && open(gekozen);
  // het venster Opbouw heeft een eigen laag (z-index 20) onder de andere vensters: het scherm hangt daarom in <body>
  // (het verplaatsen haalt de focus weg die de dialoog net kreeg: daarom nog een keer)
  function naarBody(el: HTMLElement) {
    document.body.append(el);
    el.querySelector<HTMLElement>('[role="dialog"]')?.focus();
  }
  /** Een toets in dit scherm is niet voor de Studio eronder (S, Delete); Ctrl+Z ook niet voor een maatveld (de browser zelf). */
  function toets(e: KeyboardEvent) {
    e.stopPropagation();
    if (e.ctrlKey || e.metaKey) e.preventDefault();
  }
</script>

<div use:naarBody role="presentation" data-sjablonen onkeydown={toets}>
  <Dialoog titel={t("box.opbouwb.sjablonen")} primair={t("hoofdmenu.openen")} doe={openGekozen} kan={gekozen !== null} {sluit} breedte={760}>
    <div class="rooster">
      {#each SJABLONEN_OPBOUW as v (v.id)}
        <Templatekaart kaal sleutel={v.id} naam={t(v.naam)} model={() => sjabloonModel(v)} gekozen={gekozen === v.id} onkies={() => (gekozen = v.id)} onopen={() => open(v.id)} />
      {/each}
    </div>
  </Dialoog>
</div>

<style>
  .rooster {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(214px, 1fr));
    gap: 12px;
    /* de rand van een gekozen kaart (1 px erbuiten) valt niet weg */
    padding: 2px;
  }
</style>
