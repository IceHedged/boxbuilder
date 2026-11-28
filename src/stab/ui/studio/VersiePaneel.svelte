<script module lang="ts">
  /** Miniaturen per patroon en versie: een versie verandert nooit, dus één keer tekenen per sessie. */
  const miniaturen = new Map<string, string>();
</script>

<script lang="ts">
  // Plan 0.7, S7, N8 (VS3–VS5): het paneel Versies van de Studio.
  import { t, taal } from "../../../i18n/taal.svelte";
  import { vul } from "../../../i18n";
  import { expand, isInstance, leesPatroon, type Patroon } from "../../kern/patroon";
  import { lijndiagramSvg } from "../../teken/schets";
  import type { Telling, Versie } from "../../bibliotheek/versies";
  import type { Studio } from "./toestand.svelte";

  let { studio }: { studio: Studio } = $props();
  let minis = $state<Record<string, string>>({});

  const sleutel = (v: Versie) => `${studio.item?.name}/${v.bestand}`;
  $effect(() => {
    const lijst = studio.versieLijst;
    const v = studio.versies;
    const naam = studio.item?.name;
    if (!v || !naam) return;
    void (async () => {
      for (const x of lijst) {
        const k = `${naam}/${x.bestand}`;
        if (!miniaturen.has(k)) {
          const r = leesPatroon(await v.lees(naam, x.bestand));
          let svg = "";
          try {
            if (r.ok) svg = lijndiagramSvg((isInstance(r.patroon) ? r.patroon : expand(r.patroon as Patroon)) as Parameters<typeof lijndiagramSvg>[0], 360).svg;
          } catch {
            svg = "";
          }
          miniaturen.set(k, svg);
        }
        minis[k] = miniaturen.get(k)!;
      }
    })();
  });

  const tijd = (ms: number) => new Intl.DateTimeFormat(taal.huidig === "nl" ? "nl-NL" : "en-GB", { dateStyle: "medium", timeStyle: "short" }).format(ms);
  const samenvatting = (v: Telling) => vul(t("stab.v.samenvatting"), { g: String(v.gaten), l: String(v.lijnen), o: String(v.omslagen) });
  function verschil(v: Versie): string {
    if (!v.verschil) return t("stab.v.eerste");
    const delen = (["gaten", "lijnen", "omslagen"] as const)
      .filter((k) => v.verschil![k] !== 0)
      .map((k) => `${t(`stab.v.${k}`)} ${v.verschil![k] > 0 ? "+" : "−"}${Math.abs(v.verschil![k])}`);
    return delen.length ? delen.join(", ") : t("stab.v.geenVerschil");
  }
  function naam(v: Versie) {
    const n = globalThis.prompt?.(t("stab.v.naamVraag"), v.naam ?? "");
    if (n !== null && n !== undefined) void studio.geefVersieNaam(v, n);
  }
</script>

{#if studio.item && !studio.motiefPad}
  <section class="kaart" aria-label={t("stab.v.titel")}>
    <h3>{t("stab.v.titel")}</h3>
    {#if !studio.versieLijst.length}
      <p class="hint">{t("stab.v.leeg")}</p>
    {:else}
      <ul class="versies">
        {#each studio.versieLijst as v (v.bestand)}
          {@const bekeken = studio.bekeken?.versie.bestand === v.bestand}
          <li class:bekeken>
            <span class="mini">{@html minis[sleutel(v)] ?? ""}</span>
            <span class="tekst">
              <strong>{tijd(v.tijd)}</strong>{#if v.naam}<span class="naam"> · {v.naam}</span>{/if}<br />
              <span class="klein">{samenvatting(v)} · {verschil(v)}</span>
            </span>
            <span class="knoppen">
              {#if bekeken}<button onclick={() => studio.stopBekijken()}>{t("stab.melding.actie.terug")}</button>
              {:else}<button onclick={() => void studio.bekijkVersie(v)}>{t("stab.v.bekijk")}</button>{/if}
              <button onclick={() => void studio.zetVersieTerug(v)}>{t("stab.v.terugzetten")}</button>
              <button onclick={() => naam(v)}>{t("stab.v.naam")}</button>
            </span>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
{/if}

<style>
  .kaart {
    background: white;
    border: 1px solid #e2ddd3;
    border-radius: 4px;
    padding: 0.5rem 0.7rem;
  }
  h3 {
    margin: 0 0 0.4rem;
    font-size: 0.9rem;
  }
  .hint {
    color: #7a7266;
    margin: 0;
  }
  .versies {
    list-style: none;
    margin: 0;
    padding: 0;
    max-height: 22rem;
    overflow-y: auto;
  }
  li {
    display: grid;
    grid-template-columns: 4.5rem 1fr;
    gap: 0.2rem 0.5rem;
    padding: 0.3rem 0;
    border-top: 1px solid #efebe3;
  }
  li.bekeken {
    background: #fbf6ea;
  }
  .mini :global(svg) {
    width: 4.5rem;
    height: auto;
    display: block;
  }
  .klein {
    color: #6f685e;
    font-size: 0.78rem;
  }
  .naam {
    color: #8a5a1c;
  }
  .knoppen {
    grid-column: 2;
    display: flex;
    gap: 0.25rem;
    flex-wrap: wrap;
  }
  .knoppen button {
    font-size: 0.75rem;
    padding: 0.1rem 0.35rem;
  }
</style>
