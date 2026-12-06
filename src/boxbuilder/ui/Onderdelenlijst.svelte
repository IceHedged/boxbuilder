<script lang="ts">
  // H12.3 punt 1: lijst "Onderdelen": een segment kiezen opent het paneel "Vakken".
  import { staat } from "./staat.svelte";
  import { t } from "../../i18n/taal.svelte";
  import { segmentNaam } from "./namen";
  import { vul } from "../../i18n";
  import type { TemplateResultaat } from "../kern/templates";

  let { resultaat }: { resultaat: TemplateResultaat } = $props();
  const segmenten = $derived(Object.keys(resultaat.segmenten));
  // H27, MA7: het segment van een losse bak heet naar zijn cel ("Losse bak · vak 1 · niveau 2")
  const naam = (id: string): string => {
    const cellen = resultaat.modulair?.cellen ?? [];
    if (!cellen.some((c) => c.pad === id)) return segmentNaam(id);
    const delen = id.split("/");
    const kruimels = delen.map((_, i) => {
      const c = cellen.find((x) => x.pad === delen.slice(0, i + 1).join("/"));
      return vul(t("box.cel.kruimel"), { vak: String(c?.vak ?? 1), niveau: String((c?.niveau ?? 0) + 1) });
    });
    return `${t("box.opbouw.bak")} · ${kruimels.join(" › ")}`;
  };
</script>

{#if segmenten.length > 0}
  <section>
    <h2>{t("onderdelen.titel")}</h2>
    <ul>
      {#each segmenten as id (id)}
        <li>
          <button class:actief={staat.segment === id} data-segment={id} onclick={() => (staat.segment = staat.segment === id ? null : id)}>
            {naam(id)} · {t("vakken.titel").toLowerCase()}
          </button>
        </li>
      {/each}
    </ul>
    {#if !staat.segment}<p class="uitleg">{t("vakken.kiesSegment")}</p>{/if}
  </section>
{/if}

<style>
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--inkt-55);
    margin: 0 0 0.3rem;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  button.actief {
    background: var(--hover);
    font-weight: 600;
  }
  .uitleg {
    font-size: 0.75rem;
    color: var(--inkt-55);
    margin: 0.3rem 0 0;
  }
</style>
