<script lang="ts">
  // Plan 0.9.8, LG6: het venster "Over Bound" (Help › Over Bound in elke menubalk): het logo op 64 px, de naam met
  // het versienummer en de ondertitel. Een gewone Dialoog; de knop Sluiten is daar het inktvlak (TH8).
  // Eén keer neergezet in src/start/Bound.svelte; `beeld.overOpen` is de gedeelde staat (beeldmenu.ts zet haar).
  import { t } from "../../../i18n/taal.svelte";
  import { version } from "../../../../package.json";
  import Dialoog from "./Dialoog.svelte";
  import Logo from "./Logo.svelte";
  import { beeld } from "./beeld.svelte";
</script>

{#if beeld.overOpen}
  <Dialoog titel={t("over.titel")} sluit={() => (beeld.overOpen = false)} breedte={340}>
    <div class="over" data-over>
      <Logo maat={64} soort="vol" />
      <div class="tekst">
        <b class="naam">{t("app.naam")} <span data-versie>{version}</span></b>
        <span class="ondertitel">{t("app.ondertitelBound")}</span>
      </div>
    </div>
  </Dialoog>
{/if}

<style>
  .over {
    display: flex;
    align-items: center;
    gap: 14px;
    color: var(--inkt);
  }
  .tekst {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }
  .naam {
    font-size: 17px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .ondertitel {
    color: var(--inkt-70);
    line-height: 1.35;
  }
</style>
