<script lang="ts">
  // Plan 0.7: StabApp Studio, module van Bound. S4–S6 bouwen hier de Bibliotheek, de Studio en Export.
  import Taalkeuze from "../../gedeeld/Taalkeuze.svelte";
  import { t } from "../../i18n/taal.svelte";

  let { naarStart, startTekst }: { naarStart?: () => void; startTekst?: string } = $props();
  // svelte-ignore state_referenced_locally
  void startTekst;
</script>

<header>
  {#if naarStart}<button onclick={naarStart} title={t("start.terug")} aria-label={t("start.terug")}>{t("start.terugKort")}</button>{/if}
  <strong>{t("start.stab")}</strong>
  <span class="ruimte"></span>
  <Taalkeuze />
</header>
<main>
  <p>{t("stab.inOpbouw")}</p>
</main>

<style>
  header {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.6rem 1rem;
    border-bottom: 1px solid #e2ddd3;
  }
  .ruimte {
    flex: 1;
  }
  main {
    padding: 1rem;
  }
</style>
