<script lang="ts">
  // H27, bouwplan 0.8.5 MU8: het venster Opbouw: de boom van een modulaire doos (doos → vak → niveau → bak → vak …).
  // Een klik op een niveau of een bak kiest de cel (MU5). Alleen lezen: de boom volgt het ontwerp.
  import type { OpbouwKnoop } from "../../kern/modulair/plaats";
  import { t } from "../../../i18n/taal.svelte";
  import { vul } from "../../../i18n";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";

  let { boom, gekozen, kies }: { boom: OpbouwKnoop; gekozen: string | null; kies: (pad: string | null) => void } = $props();

  const naam = (k: OpbouwKnoop): string =>
    k.soort === "doos"
      ? t("box.opbouw.doos")
      : k.soort === "bak"
        ? t(k.schuif ? "box.opbouw.schuifbak" : "box.opbouw.bak")
        : vul(t(k.soort === "vak" ? "box.opbouw.vak" : "box.opbouw.niveau"), { n: String(k.nummer ?? 1) });
  const ICOON = { doos: "box", vak: "vakken", niveau: "niveau", bak: "bak" } as const;
</script>

{#snippet tak(k: OpbouwKnoop)}
  <li>
    {#if k.soort === "niveau" || k.soort === "bak" || k.soort === "doos"}
      <button type="button" class="knoop" class:gekozen={k.soort !== "doos" && k.pad === gekozen} data-opbouw={k.soort} data-opbouw-pad={k.pad ?? ""}
        aria-pressed={k.soort !== "doos" && k.pad === gekozen} onclick={() => kies(k.pad ?? null)}><Icoon naam={ICOON[k.soort]} maat={14} />{naam(k)}</button>
    {:else}
      <span class="knoop vak"><Icoon naam={ICOON[k.soort]} maat={14} />{naam(k)}</span>
    {/if}
    {#if k.kinderen.length}
      <ul>{#each k.kinderen as kind, i (i)}{@render tak(kind)}{/each}</ul>
    {/if}
  </li>
{/snippet}

<ul class="boom" data-opbouw-boom>{@render tak(boom)}</ul>

<style>
  ul {
    list-style: none;
    margin: 0;
    padding: 0 0 0 14px;
  }
  .boom {
    padding: 0;
  }
  .knoop {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 6px;
    border: 0;
    background: none;
    color: var(--inkt);
    font: inherit;
    text-align: left;
  }
  button.knoop {
    cursor: pointer;
  }
  button.knoop:hover {
    background: var(--hover);
  }
  .knoop.vak {
    color: var(--inkt-55);
  }
  .knoop.gekozen {
    background: var(--inkt);
    color: var(--papier);
  }
</style>
