<script lang="ts">
  // Plan 0.7, S4 (H4, H5): het motiefpaneel: entry, exit, tie, het generatorblok, status, beoordeling (B10), hernummeren.
  import { t } from "../../../i18n/taal.svelte";
  import { MotiefOntwerp } from "../../kern/motiefontwerp";
  import type { Studio } from "./toestand.svelte";

  let { studio }: { studio: Studio } = $props();
  const d = $derived((void studio.rev, studio.ontwerp instanceof MotiefOntwerp ? studio.ontwerp : null));
  const gen = $derived((void studio.rev, (d?.header.generator ?? {}) as Record<string, unknown>));
  const kopje = $derived((void studio.rev, d ? { ...d.header } : {}) as Record<string, unknown>);
  const getalOfNiets = (s: string) => (s.trim() === "" ? undefined : Number(s.replace(",", ".")));
  function kop(pad: string[], w: unknown) {
    studio.doe("motif", (o) => (o as MotiefOntwerp).zetKop(pad, w));
  }
  const gaten = $derived((void studio.rev, d ? [...d.holes.keys()].sort((a, b) => a - b) : []));
  const sub = (k: string) => (gen[k] ?? {}) as Record<string, number>;
  function hernummer() {
    let m: string[] = [];
    if (studio.doe("renumber", (o) => (m = (o as MotiefOntwerp).hernummer())))
      studio.melding = m.length ? { soort: "info", code: "hernummerd", waarden: { tekst: m.join("; ") } } : null;
  }
  function tieKeuze(v: string) {
    studio.doe("motif", (o) => (o as MotiefOntwerp).zetTieLocal(v === "stem" ? "stem" : v ? (v.split("-").map(Number) as [number, number]) : null));
  }
</script>

{#if d}
  {#key studio.rev}
    <section class="kaart" aria-label={t("stab.m.titel")}>
      <h3>{t("stab.m.titel")}</h3>
      <div class="raster">
        <label for="m-entry">{t("stab.m.entry")}</label>
        <select id="m-entry" value={d.knot ?? ""} onchange={(e) => studio.doe("motif", (o) => (o as MotiefOntwerp).zetEntry(e.currentTarget.value ? Number(e.currentTarget.value) : null))}>
          <option value="">–</option>{#each gaten as h (h)}<option value={h}>{h}</option>{/each}
        </select>
        <label for="m-exit">{t("stab.m.exit")}</label>
        <select id="m-exit" value={d.meta.exit ?? ""} onchange={(e) => studio.doe("motif", (o) => (o as MotiefOntwerp).zetExit(e.currentTarget.value ? Number(e.currentTarget.value) : null))}>
          <option value="">–</option>{#each gaten as h (h)}<option value={h}>{h}</option>{/each}
        </select>
        <label for="m-tie">{t("stab.m.tie")}</label>
        <select id="m-tie" value={d.tieLocal() === "stem" ? "stem" : d.tie ? d.tie.join("-") : ""} onchange={(e) => tieKeuze(e.currentTarget.value)}>
          <option value="">–</option><option value="stem">stem</option>
          {#each d.lines as [a, b] (`${a}-${b}`)}<option value={`${a}-${b}`}>{a}–{b}</option>{/each}
        </select>
        <label for="m-rol">{t("stab.m.rol")}</label>
        <select id="m-rol" value={(gen.role as string) ?? ""} onchange={(e) => kop(["generator", "role"], e.currentTarget.value || undefined)}>
          {#each ["main", "between", "end", "figure"] as r (r)}<option value={r}>{r}</option>{/each}
        </select>
        <label for="m-sym">{t("stab.m.symmetrie")}</label>
        <select id="m-sym" value={(gen.symmetry as string) ?? "none"} onchange={(e) => kop(["generator", "symmetry"], e.currentTarget.value)}>
          {#each ["none", "mirror_x", "mirror_y", "both"] as r (r)}<option value={r}>{r}</option>{/each}
        </select>
        <label for="m-tr">{t("stab.m.transformaties")}</label>
        <input id="m-tr" value={((gen.transforms as string[]) ?? []).join(", ")} onchange={(e) => kop(["generator", "transforms"], e.currentTarget.value.split(/[,\s]+/).filter(Boolean))} />
        <label for="m-stem">{t("stab.m.stengeldiepte")}</label>
        <input id="m-stem" value={sub("stem").depth ?? ""} onchange={(e) => kop(["generator", "stem", "depth"], getalOfNiets(e.currentTarget.value))} />
        <label for="m-smin">{t("stab.m.schaal")}</label>
        <span class="paar">
          <input id="m-smin" value={sub("scale").min ?? ""} onchange={(e) => kop(["generator", "scale", "min"], getalOfNiets(e.currentTarget.value))} aria-label="scale min" />
          <input value={sub("scale").max ?? ""} onchange={(e) => kop(["generator", "scale", "max"], getalOfNiets(e.currentTarget.value))} aria-label="scale max" />
        </span>
        <label for="m-pmin">{t("stab.m.pitch")}</label>
        <span class="paar">
          <input id="m-pmin" value={sub("pitch").min ?? ""} onchange={(e) => kop(["generator", "pitch", "min"], getalOfNiets(e.currentTarget.value))} aria-label="pitch min" />
          <input value={sub("pitch").preferred ?? ""} onchange={(e) => kop(["generator", "pitch", "preferred"], getalOfNiets(e.currentTarget.value))} aria-label={t("stab.m.voorkeur")} />
        </span>
        <label for="m-tags">{t("stab.m.tags")}</label>
        <input id="m-tags" value={((gen.tags as string[]) ?? []).join(", ")} placeholder="geometric, twist …" onchange={(e) => kop(["generator", "tags"], e.currentTarget.value.split(/,\s*/).filter(Boolean))} />
        <label for="m-comp">{t("stab.m.complexiteit")}</label>
        <input id="m-comp" type="number" min="1" max="5" value={(gen.complexity as number) ?? ""} onchange={(e) => kop(["generator", "complexity"], getalOfNiets(e.currentTarget.value))} />
        <label for="m-status">{t("stab.m.status")}</label>
        <select id="m-status" value={(kopje.status as string) ?? "draft"} onchange={(e) => kop(["status"], e.currentTarget.value)}>
          {#each ["draft", "approved", "sewn"] as r (r)}<option value={r}>{r}</option>{/each}
        </select>
        <span>{t("stab.m.beoordeling")}</span>
        <span class="sterren" role="radiogroup" aria-label={t("stab.m.beoordeling")}>
          {#each [1, 2, 3, 4, 5] as n (n)}
            <button role="radio" aria-checked={kopje.rating === n} aria-label={`${n}`} onclick={() => kop(["rating"], n)}>{((kopje.rating as number) ?? 0) >= n ? "★" : "☆"}</button>
          {/each}
        </span>
      </div>
      <button onclick={hernummer} title={t("stab.m.hernummerUitleg")}>{t("stab.m.hernummer")}</button>
    </section>
  {/key}
{/if}

<style>
  .kaart {
    background: white;
    border: 1px solid #e2ddd3;
    border-radius: 4px;
    padding: 0.5rem 0.7rem;
    margin: 0 0.6rem 0.6rem;
    font-size: 0.85rem;
  }
  h3 {
    margin: 0 0 0.4rem;
    font-size: 0.9rem;
  }
  .raster {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.25rem 0.5rem;
    align-items: center;
    margin-bottom: 0.5rem;
  }
  .paar {
    display: flex;
    gap: 0.3rem;
  }
  .paar input {
    width: 4rem;
  }
  .sterren button {
    border: none;
    background: none;
    padding: 0 0.1rem;
    font-size: 1.1rem;
    color: #b8860b;
  }
</style>
