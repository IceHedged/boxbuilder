<script lang="ts">
  // Plan UI-vernieuwing, 3.2: Ontwerp › Notities en koppelingen… als dialoog (plan 0.7, G5).
  import { t } from "../../../i18n/taal.svelte";
  import { Ontwerp } from "../../kern/ontwerp";
  import type { Studio } from "./toestand.svelte";
  import Dialoog from "../../../gedeeld/ui/raam/Dialoog.svelte";
  import Knop from "../../../gedeeld/ui/raam/Knop.svelte";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";

  let { studio, sluit, vraag }: { studio: Studio; sluit: () => void; vraag: (tekst: string, standaard: string) => Promise<string | null> } = $props();
  const d = $derived((void studio.rev, studio.ontwerp));
  let nieuw = $state("");
  // svelte-ignore state_referenced_locally
  let koppelTekst = $state(d ? d.koppelingen().map(([a, b]) => `${a}-${b}`).join(", ") : "");
  function bewaar() {
    studio.doe("links", (o) => o.zetKoppelingen(Ontwerp.leesKoppelingen(koppelTekst)));
    sluit();
  }
</script>

<Dialoog titel={t("stab.p.notities")} {sluit} primair={t("stab.kal.bewaar")} doe={bewaar} breedte={520}>
  <div class="velden">
    {#each Object.entries(d?.notities() ?? {}) as [k, v] (k)}
      <button type="button" class="label naam" data-tip={t("stab.p.hernoem")} onclick={async () => { const n = await vraag(t("stab.p.notitieNaam"), k); if (n && n !== k) studio.doe("note", (o) => o.hernoemNotitie(k, n)); }}>{k}</button>
      <span class="rij">
        <textarea rows="2" value={v} aria-label={k} onchange={(e) => studio.doe("note", (o) => o.zetNotitie(k, e.currentTarget.value))}></textarea>
        <Knop icoon="delete" tip={t("stab.p.verwijder")} maat={24} icoonMaat={14} onclick={() => studio.doe("note", (o) => o.verwijderNotitie(k))} />
      </span>
    {/each}
    <span></span>
    <span class="rij">
      <input bind:value={nieuw} placeholder={t("stab.p.notitieNaam")} aria-label={t("stab.p.notitieNaam")} />
      <button type="button" class="tknop" onclick={() => { if (studio.doe("note", (o) => o.zetNotitie(nieuw, ""))) nieuw = ""; }}><Icoon naam="notities" maat={16} />{t("stab.p.notitieErbij")}</button>
    </span>
    <label for="koppelingen">{t("stab.p.koppelingen")}</label>
    <input id="koppelingen" bind:value={koppelTekst} placeholder="8-9, 16-17" />
  </div>
</Dialoog>

<style>
  .rij {
    display: flex;
    gap: 6px;
    align-items: flex-start;
  }
  .rij textarea,
  .rij input {
    flex: 1;
  }
  .naam {
    border: 0;
    background: none;
    font: inherit;
    color: var(--inkt-70);
    text-align: right;
    padding: 0;
  }
  .tknop {
    height: 24px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
    padding: 0 7px;
  }
</style>
