<script lang="ts">
  // Plan 0.7, S5 (J3): Motief knippen uit een patroon: module of motief kiezen, x0, pitch, naam, titel, tags;
  // "Knippen" toont het resultaat en de meldingen, "Bewaren als concept" schrijft het motiefbestand.
  import { onMount } from "svelte";
  import { t } from "../../../i18n/taal.svelte";
  import { vul } from "../../../i18n";
  import { choices, cutModule, cutMotifEntry, defaultPitch, defaultX0, type Knipuitkomst } from "../../kern/knippen";
  import { expand, isInstance, leesPatroon, type Instance, type Patroon } from "../../kern/patroon";
  import { tinyPattern } from "../../kern/motief";
  import { schetsSvg } from "../../teken/schets";
  import type { Bibliotheek, Item, Motieven } from "../../bibliotheek/bibliotheek";

  let { bib, mot, item, sluit }: { bib: Bibliotheek; mot: Motieven; item: Item; sluit: () => void } = $props();

  let patroon = $state.raw<Patroon | null>(null);
  let inst = $state.raw<Instance | null>(null);
  let keuze = $state("");
  let x0 = $state("");
  let pitch = $state("");
  let naam = $state("");
  let titel = $state("");
  let tags = $state("");
  let uit = $state.raw<Knipuitkomst | null>(null);
  let fout = $state<string | null>(null);
  let bewaard = $state<string | null>(null);

  onMount(async () => {
    const r = leesPatroon(await bib.fs.lees(item.path));
    if (!r.ok) {
      fout = r.fouten.join("; ");
      return;
    }
    patroon = r.patroon;
    inst = isInstance(r.patroon) ? expand(r.patroon) : null;
  });
  const lijst = $derived.by((): string[] => {
    if (!patroon) return [];
    const c = choices(inst ? (inst as unknown as Patroon) : patroon);
    return c[0] === "motif" ? c[1] : c[1].flatMap(([, namen]) => namen);
  });
  $effect(() => {
    if (!keuze && lijst.length) keuze = lijst[0]!;
  });
  $effect(() => {
    if (inst && keuze) {
      try {
        x0 = String(defaultX0(inst, keuze));
        pitch = String(defaultPitch(inst, keuze) ?? "");
      } catch {
        /* geen module */
      }
    }
  });

  const datum = () => new Date().toISOString().slice(0, 10);
  function knipNu() {
    fout = null;
    bewaard = null;
    try {
      const o = { date: datum(), motifName: naam || null, title: titel || null, tags: tags.split(/,\s*/).filter(Boolean) };
      uit = inst
        ? cutModule(inst, keuze, { ...o, x0: x0 ? Number(x0) : null, pitch: pitch ? Number(pitch) : null })
        : cutMotifEntry(patroon!, keuze, o);
      naam ||= uit.motif_file.name as string;
    } catch (e) {
      fout = String((e as Error).message);
    }
  }
  async function bewaar() {
    if (!uit) return;
    try {
      bewaard = await mot.bewaarGeknipt({ ...uit.motif_file, name: naam || uit.motif_file.name });
    } catch (e) {
      fout = String((e as Error).message);
    }
  }
</script>

<div class="dialoog" role="dialog" aria-label={t("stab.k.titel")}>
  <div class="bound-venster">
    <h3>{t("stab.k.titel")}: {item.title}</h3>
    <div class="raster">
      <label for="k-keuze">{inst ? t("stab.k.module") : t("stab.k.motief")}</label>
      <select id="k-keuze" bind:value={keuze}>{#each lijst as k (k)}<option value={k}>{k}</option>{/each}</select>
      {#if inst}
        <label for="k-x0">{t("stab.k.x0")}</label><input id="k-x0" bind:value={x0} />
        <label for="k-pitch">{t("stab.k.pitch")}</label><input id="k-pitch" bind:value={pitch} />
      {/if}
      <label for="k-naam">{t("stab.k.bestandsnaam")}</label><input id="k-naam" bind:value={naam} />
      <label for="k-titel">{t("stab.k.titel2")}</label><input id="k-titel" bind:value={titel} />
      <label for="k-tags">{t("stab.k.tags")}</label><input id="k-tags" bind:value={tags} placeholder="geometric, twist …" />
    </div>
    <p class="hint">{vul(t("stab.k.uitleg"), { status: t("status.draft") })}</p>
    {#if fout}<p class="fout">{fout}</p>{/if}
    {#if uit}
      <div class="resultaat">
        {#each [...uit.problems, ...uit.messages, ...uit.notes] as r (r)}<p>{r}</p>{/each}
        {#if !uit.problems.length}<p class="goed">{t("stab.k.geldig")}</p>{/if}
        {#if !fout}
          {#await Promise.resolve(schetsSvg(expand(tinyPattern(uit.motif_file, 3), 210), [0, 210], 3, true, false)) then svg}
            <div class="voorbeeld">{@html svg}</div>
          {:catch}
            <span></span>
          {/await}
        {/if}
      </div>
    {/if}
    {#if bewaard}<p class="goed">{t("stab.k.bewaard")} {bewaard}</p>{/if}
    <div class="knoppen">
      <button onclick={knipNu}>{t("stab.k.knip")}</button>
      <button class="primair" disabled={!uit || !!bewaard} onclick={bewaar}>{vul(t("stab.k.bewaar"), { status: t("status.draft") })}</button>
      <button onclick={sluit}>{t("knop.sluiten")}</button>
    </div>
  </div>
</div>

<style>
  .dialoog {
    position: fixed;
    inset: 0;
    /* TH7: de sluier is in donker zwart, niet een mengsel van inkt */
    background: var(--sluier);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 20;
  }
  .dialoog > div {
    background: var(--papier);
    color: var(--inkt);
    /* TH7, TH9: haarlijn om het zwevende vlak; in licht doorzichtig (de vorm van het venster valt buiten besluit K1) */
    box-shadow: 0 0 0 1px var(--tip-rand);
    padding: 1rem 1.3rem;
    max-width: 50rem;
    max-height: 90vh;
    overflow: auto;
  }
  .raster {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.3rem 0.6rem;
  }
  .hint {
    color: var(--inkt-70);
  }
  .fout {
    color: var(--inkt);
    border-left: 2px solid var(--vermiljoen);
    padding-left: 6px;
  }
  .goed {
    color: var(--inkt);
  }
  .voorbeeld :global(svg) {
    width: 100%;
    height: auto;
  }
  .knoppen {
    display: flex;
    gap: 0.5rem;
    justify-content: flex-end;
  }
</style>
