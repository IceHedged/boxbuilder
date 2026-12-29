<script lang="ts">
  // ZN1, ZN3 (V525, V529): de velden van de basis zwenk in Eigenschappen › Basisdoos (H9; ui/studio/vormpanelen.ts).
  import Getalveld from "../../ui/Getalveld.svelte";
  import { t } from "../../../i18n/taal.svelte";
  import { ZWENK_HB } from "../../kern/modulair/romp-bediening";
  import type { VormpaneelProps } from "../../ui/studio/vormpanelen";
  import type { ZwenkInvoer } from "./aansluiting";

  let { invoer, probeer, foutVan, foutOnder }: VormpaneelProps<ZwenkInvoer> = $props();
</script>

<!-- ZN1, ZN3 (V525, V529): de hoogte van de zwenkbakken en de doorsnee van de splitpen; door pasToe (één stap) -->
<Getalveld id="zwenk-hb" heel label={t("box.zwenk.hb")} icoon="b-y" begrip="hoogte" tip={t("box.zwenk.hb.tip")} waarde={invoer.hb.waarde} weigering={foutVan("zwenk-hb")}
  slot={invoer.hb.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "zwenk", hb: invoer.hb.vrij ? null : invoer.hb.waarde }, "", t("box.zwenk.hb"), "zwenk-hb")}
  onwijzig={(w) => w !== undefined && probeer({ soort: "zwenk", hb: w === ZWENK_HB && !invoer.hb.vrij ? null : w }, "", t("box.zwenk.hb"), "zwenk-hb")} />
{@render foutOnder("zwenk-hb")}
<Getalveld id="zwenk-splitpen" heel label={t("box.zwenk.splitpen")} icoon="b-straal" tip={t("box.zwenk.splitpen.tip")} waarde={invoer.splitpen.waarde} groter={false} weigering={foutVan("zwenk-splitpen")}
  slot={invoer.splitpen.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "zwenk", splitpen: invoer.splitpen.vrij ? null : invoer.splitpen.waarde }, "", t("box.zwenk.splitpen"), "zwenk-splitpen")}
  onwijzig={(w) => w !== undefined && probeer({ soort: "zwenk", splitpen: w }, "", t("box.zwenk.splitpen"), "zwenk-splitpen")} />
{@render foutOnder("zwenk-splitpen")}
