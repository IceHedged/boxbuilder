<script lang="ts">
  // Een kleine dialoog met één tekstveld (in plaats van prompt(), dat de webview niet altijd toont). DL1–DL4.
  import { t } from "../../../i18n/taal.svelte";
  import Dialoog from "../../../gedeeld/ui/raam/Dialoog.svelte";

  let { vraag, antwoord }: { vraag: { tekst: string; waarde: string }; antwoord: (w: string | null) => void } = $props();
  // svelte-ignore state_referenced_locally
  let waarde = $state(vraag.waarde);
  let veld = $state<HTMLInputElement | null>(null);
  $effect(() => {
    veld?.focus();
    veld?.select();
  });
</script>

<Dialoog titel={vraag.tekst} sluit={() => antwoord(null)} primair={t("knop.ok")} doe={() => antwoord(waarde)} breedte={380}>
  <input bind:this={veld} bind:value={waarde} aria-label={vraag.tekst} style="width:100%" />
</Dialoog>
