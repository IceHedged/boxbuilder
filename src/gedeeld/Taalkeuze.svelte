<script lang="ts">
  // Controle 0.8.4 (gebruiker): de taalkeuze van het startvenster is een Keuzelijst van de app, geen <select> van het systeem.
  import { talen, isTaal } from "../i18n";
  import { taal, zetTaal, t } from "../i18n/taal.svelte";
  import Keuzelijst from "../gedeeld/ui/raam/Keuzelijst.svelte";
</script>

<div class="taalkeuze">
  <span aria-hidden="true">{t("taal.kies")}</span>
  <Keuzelijst
    label={t("taal.kies")}
    waarde={taal.huidig}
    opties={talen.map((code) => ({ waarde: code, tekst: t(`taal.${code}`) }))}
    kies={(w) => {
      if (isTaal(w)) zetTaal(w);
    }}
  />
</div>

<style>
  .taalkeuze {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    font-size: 0.9rem;
  }
</style>
