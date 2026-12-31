<script lang="ts">
  // H25.15 (plan 0.9.11, 6.3): de keuzes onder de regel Cricut van het exportscherm. Voor de hele export: de twee
  // schakelaars van CI11, grijsbord en de code met de pen (CR7a). Per materiaal: de vellen van het ontwerp (alleen lezen),
  // de mat (CM6), de rand (CR1), delen tegen elkaar of een afstand (CR2) en "Materiaal in Design Space" (CR11).
  // Alleen wat afwijkt van de standaard staat in `keuzes.materialen`; het exportscherm onthoudt alles (EX2).
  import { taal, t } from "../../../i18n/taal.svelte";
  import { BIJNA, materiaalKeuze, RAND_MINIMUM, STANDAARD_MATERIAAL, type CricutKeuzes, type MateriaalKeuze, type Matkeuze } from "../../kern/cricut/soorten";
  import { cricutMatten, cricutStuk, type CricutUitkomst } from "./cricut";

  let { keuzes = $bindable(), uitkomst }: { keuzes: CricutKeuzes; uitkomst: CricutUitkomst | null } = $props();

  const SCHAKELAARS = [
    { id: "overmaten", naam: "cricut.overmaten" }, // CI11a
    { id: "bogen", naam: "cricut.bogen" }, // CI11b
    { id: "grijsbord", naam: "box.e.cricutGrijsbord" },
    { id: "pen", naam: "box.e.cricutPen" }, // CR7a
  ] as const;
  /** 27.35, BO10: "boorgaten met de pen": alleen bij een ontwerp met boorgaten op het grijsbord. Ontbreekt de keuze, dan staat zij aan. */
  const metBoorgaten = $derived((uitkomst?.materialen ?? []).some((m) => m.groep.boorgaten));
  const MATTEN: { id: Matkeuze; naam: "box.e.cricutAuto" | "box.e.cricutKlein" | "box.e.cricutGroot" }[] = [
    { id: "auto", naam: "box.e.cricutAuto" },
    { id: "klein", naam: "box.e.cricutKlein" },
    { id: "groot", naam: "box.e.cricutGroot" },
  ];

  /** Tussen twee delen van één regel; in de opmaak zelf valt de spatie vóór de punt weg aan het begin van een {#if}. */
  const PUNT = " · ";

  /** Eén veld van één materiaal; de standaard staat niet in de keuzes. */
  function zet<K extends keyof MateriaalKeuze>(sleutel: string, veld: K, waarde: MateriaalKeuze[K]) {
    const eigen: Partial<MateriaalKeuze> = { ...keuzes.materialen[sleutel], [veld]: waarde };
    if (waarde === STANDAARD_MATERIAAL[veld]) delete eigen[veld];
    const alle = { ...keuzes.materialen };
    if (Object.keys(eigen).length) alle[sleutel] = eigen;
    else delete alle[sleutel];
    keuzes.materialen = alle;
  }
  /** Een getal uit een veld, niet kleiner dan `min` (CR1: 6,35; CR2: 3); het veld toont wat geldt. */
  function getalUit(e: Event, min: number): number {
    const veld = e.currentTarget as HTMLInputElement;
    const n = Number(veld.value.replace(",", "."));
    const w = Number.isFinite(n) ? Math.max(min, n) : min;
    veld.value = String(w);
    return w;
  }
</script>

<div class="cricut" role="group" aria-label={t("box.e.cricutKeuzes")}>
  <div class="chips">
    {#each SCHAKELAARS as s (s.id)}
      <!-- de pen schrijft alleen op grijsbord -->
      {#if s.id !== "pen" || keuzes.grijsbord}
        <button type="button" aria-pressed={keuzes[s.id]} data-cricut={s.id} onclick={() => (keuzes[s.id] = !keuzes[s.id])}>{t(s.naam)}</button>
      {/if}
    {/each}
    {#if keuzes.grijsbord && metBoorgaten}
      <button type="button" aria-pressed={keuzes.boorgaten !== false} data-cricut="boorgaten" onclick={() => (keuzes.boorgaten = keuzes.boorgaten === false)}>{t("cricut.boorgaten")}</button>
    {/if}
  </div>
  {#each uitkomst?.materialen ?? [] as m (m.groep.sleutel)}
    {@const sleutel = m.groep.sleutel}
    {@const k = materiaalKeuze(keuzes, sleutel)}
    {@const nietPast = m.pastNiet.length + (m.tekort?.codes.length ?? 0)}
    <div class="materiaal" role="group" aria-label={m.naam} data-materiaal={sleutel}>
      <div class="kop"><b>{m.naam}</b><span class="zacht" data-cricut="matten">{[cricutMatten(taal.huidig, m.matten.reduce((n, x) => n + (x.controle.goed ? x.keer : 0), 0)), ...(nietPast ? [nietPast === 1 ? t("box.e.cricutPastNiet1") : t("box.e.cricutPastNiet", { n: String(nietPast) })] : [])].join(PUNT)}</span></div>
      <!-- de vellen van het ontwerp: alleen lezen (wijzigen in het papierpaneel of het paneel Grijsbord) -->
      <div class="zacht" data-cricut="vellen">
        {t("box.e.cricutVellen")}:
        {#if m.groep.geenBestand === "geen-maat"}{t("box.e.cricutGeenMaat")}{:else}{[m.groep.stukken.map((s) => cricutStuk(taal.huidig, s)).join(", "), ...(m.groep.geenBestand ? [t("box.e.cricutPastOpGeenVel")] : [])].join(PUNT)}{/if}
      </div>
      {#if !m.groep.geenBestand}
        <!-- CM6 -->
        <div class="chips" role="group" aria-label={t("box.e.cricutMat")}>
          {#each MATTEN as x (x.id)}
            <button type="button" aria-pressed={k.mat === x.id} data-mat={x.id} onclick={() => zet(sleutel, "mat", x.id)}>{t(x.naam)}</button>
          {/each}
        </div>
        <!-- CR1 -->
        <label>{t("box.e.cricutRand")}<input type="number" step="any" min={RAND_MINIMUM} value={k.rand} data-cricut="rand" onchange={(e) => zet(sleutel, "rand", getalUit(e, RAND_MINIMUM))} /></label>
        <!-- CR2: tegen elkaar, of een afstand van ten minste 3 mm -->
        <div class="chips">
          <button type="button" aria-pressed={k.tussen === 0} data-cricut="tegen" onclick={() => zet(sleutel, "tussen", k.tussen === 0 ? BIJNA : 0)}>{t("box.e.cricutTegen")}</button>
        </div>
        {#if k.tussen > 0}
          <label>{t("box.e.cricutTussen")}<input type="number" step="any" min={BIJNA} value={k.tussen} data-cricut="tussen" onchange={(e) => zet(sleutel, "tussen", getalUit(e, BIJNA))} /></label>
        {/if}
        <!-- CR11: leeg = de legkaart noemt geen materiaal -->
        <label class="breed">{t("box.e.cricutMateriaal")}<input type="text" value={k.materiaal} data-cricut="materiaal" onchange={(e) => zet(sleutel, "materiaal", e.currentTarget.value.trim())} /></label>
      {/if}
    </div>
  {/each}
  <!-- CI6: welk aantal vellen geldt -->
  <p class="zacht" data-cricut="ci6">{t("cricut.ci6")}</p>
</div>

<style>
  .cricut {
    padding: 0 10px 8px 34px;
    display: grid;
    gap: 6px;
    font-size: 12px;
  }
  .chips {
    display: flex;
    gap: 2px;
    flex-wrap: wrap;
  }
  .chips button {
    min-height: 24px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    border-radius: 2px;
    padding: 0 6px;
    font: inherit;
  }
  .chips button[aria-pressed="true"] {
    background: var(--inkt);
    color: var(--papier);
    border-color: var(--inkt);
  }
  .materiaal {
    display: grid;
    gap: 4px;
    border-top: 1px solid var(--rand);
    padding-top: 6px;
  }
  .kop {
    display: flex;
    gap: 8px;
    justify-content: space-between;
    align-items: baseline;
  }
  .zacht {
    color: var(--inkt-55);
    margin: 0;
  }
  label {
    display: flex;
    gap: 6px;
    align-items: center;
    justify-content: space-between;
  }
  label.breed {
    display: grid;
    gap: 2px;
    justify-content: stretch;
  }
  input {
    width: 64px;
    min-height: 24px;
    padding: 0 6px;
    border: 1px solid var(--veld-rand);
    border-radius: 2px;
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
  }
  label.breed input {
    width: auto;
  }
  button:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--vermiljoen);
  }
</style>
