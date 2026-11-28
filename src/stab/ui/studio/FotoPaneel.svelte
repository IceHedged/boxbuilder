<script lang="ts">
  // Plan 0.7, S7, N5 (FO1–FO4): het paneel Foto als onderlaag.
  import { t } from "../../../i18n/taal.svelte";
  import { vul } from "../../../i18n";
  import { inTauri } from "../../bibliotheek/tauri-bestanden";
  import { draai } from "../../kern/onderlaag";
  import type { Studio } from "./toestand.svelte";

  let { studio }: { studio: Studio } = $props();
  let mm = $state<number | null>(null);
  let alsRug = $state(true);

  /** FO1: in de app via het systeemvenster, in de browser via een invoerveld. */
  async function kies() {
    let gekozen: { naam: string; data: Uint8Array } | null = null;
    if (inTauri()) {
      const { open } = await import("@tauri-apps/plugin-dialog");
      const { readFile } = await import("@tauri-apps/plugin-fs");
      const p = await open({ multiple: false, filters: [{ name: "Foto", extensions: ["jpg", "jpeg", "png", "heic", "heif"] }] });
      if (typeof p === "string") gekozen = { naam: p.split(/[\\/]/).pop()!, data: await readFile(p) };
    } else
      gekozen = await new Promise((ok) => {
        const inv = document.createElement("input");
        inv.type = "file";
        inv.accept = ".jpg,.jpeg,.png,.heic,.heif,image/*";
        inv.onchange = async () => {
          const f = inv.files?.[0];
          ok(f ? { naam: f.name, data: new Uint8Array(await f.arrayBuffer()) } : null);
        };
        inv.click();
      });
    if (gekozen) await studio.kiesFoto(gekozen.data, gekozen.naam);
  }
  const fo = $derived(studio.foto?.o ?? null);
</script>

{#if studio.item && !studio.motiefPad}
  <section class="kaart" aria-label={t("stab.f.titel")}>
    <h3>{t("stab.f.titel")}</h3>
    {#if !fo}
      <p class="hint">{t("stab.f.uitleg")}</p>
      <button onclick={() => void kies()}>{t("stab.f.kies")}</button>
    {:else}
      <label><input type="checkbox" checked={fo.zichtbaar} onchange={(e) => studio.wijzigFoto({ ...fo, zichtbaar: e.currentTarget.checked })} /> {t("stab.f.tonen")}</label>
      <label class="schuif">{t("stab.f.dekking")}
        <input type="range" min="0" max="100" step="1" value={Math.round(fo.dekking * 100)} oninput={(e) => studio.wijzigFoto({ ...fo, dekking: Number(e.currentTarget.value) / 100 })} />
        <span>{Math.round(fo.dekking * 100)} %</span></label>
      <label class="schuif">{t("stab.f.hoek")}
        <input type="range" min="-180" max="180" step="0.1" value={fo.hoek} disabled={fo.vergrendeld} oninput={(e) => studio.wijzigFoto(draai(fo, Number(e.currentTarget.value)))} />
        <span>{fo.hoek.toFixed(1)}°</span></label>
      <label><input type="checkbox" checked={fo.vergrendeld} onchange={(e) => studio.wijzigFoto({ ...fo, vergrendeld: e.currentTarget.checked })} /> {t("stab.f.vergrendel")}</label>
      <div class="rij">
        <button class:aan={studio.fotoModus === "verschuif"} aria-pressed={studio.fotoModus === "verschuif"} disabled={fo.vergrendeld} onclick={() => (studio.fotoModus = studio.fotoModus === "verschuif" ? null : "verschuif")}>{t("stab.f.verschuif")}</button>
        <button class:aan={studio.fotoModus === "punten"} aria-pressed={studio.fotoModus === "punten"} disabled={fo.vergrendeld} onclick={() => { studio.fotoModus = studio.fotoModus === "punten" ? null : "punten"; studio.fotoPunten = []; }}>{t("stab.f.punten")}</button>
      </div>
      {#if studio.fotoModus === "punten"}
        <p class="hint">{t("stab.f.puntenUitleg")}</p>
        <p class="hint">{vul(t("stab.f.puntenNog"), { n: String(studio.fotoPunten.length) })}</p>
        {#if studio.fotoPunten.length === 2}
          <label>{t("stab.f.afstand")} <input type="number" min="1" step="0.1" value={mm ?? studio.ontwerp?.spine ?? 210} oninput={(e) => (mm = Number(e.currentTarget.value))} aria-label={t("stab.f.afstand")} /> mm</label>
          <label><input type="checkbox" bind:checked={alsRug} /> {t("stab.f.alsRug")}</label>
          <button class="primair" onclick={() => studio.pasPuntenToe(mm ?? studio.ontwerp?.spine ?? 210, alsRug)}>{t("stab.f.toepassen")}</button>
        {/if}
      {/if}
      <div class="rij">
        <button onclick={() => void kies()}>{t("stab.f.ander")}</button>
        <button onclick={() => void studio.verwijderFoto()}>{t("stab.f.weg")}</button>
      </div>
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
    margin: 0.2rem 0;
  }
  label {
    display: block;
    margin: 0.2rem 0;
  }
  .schuif input {
    width: 8rem;
    vertical-align: middle;
  }
  .rij {
    display: flex;
    gap: 0.3rem;
    flex-wrap: wrap;
    margin: 0.3rem 0;
  }
  button.aan {
    background: #3a3328;
    color: white;
  }
  input[type="number"] {
    width: 5rem;
  }
</style>
