<script lang="ts">
  // Plan 0.7, S7, N6 (BD1–BD3): "Maak een doos voor dit boek". Het venster vraagt wat het patroon niet weet: de breedte
  // van het boek en de soort doos. De rugmaat (de hoogte) en de genaaide dikte komen uit de Studio of Export.
  import { t, taal } from "../../i18n/taal.svelte";
  import { getal, vul, type Sleutel } from "../../i18n";
  import { schrijfOntwerp } from "../../boxbuilder/kern/bestand";
  import { DOOSSOORTEN, doosVoorBoek, type Boek, type Doossoort } from "../../koppeling/boekdoos";

  let { boek, maak, sluit }: { boek: Omit<Boek, "breedte">; maak: (tekst: string) => void; sluit: () => void } = $props();

  const BREEDTE = "bound.doos.breedte";
  // svelte-ignore state_referenced_locally
  let breedte = $state<number>(Number(globalThis.localStorage?.getItem(`${BREEDTE}.${boek.patroon}`)) || 0);
  let soort = $state<Doossoort>("chitsu");
  const g = (v: number) => getal(taal.huidig, v);

  function doe() {
    globalThis.localStorage?.setItem(`${BREEDTE}.${boek.patroon}`, String(breedte));
    maak(schrijfOntwerp(doosVoorBoek({ ...boek, breedte }, soort, taal.huidig)));
  }
</script>

<div class="dialoog" role="dialog" aria-label={t("koppeling.titel")}>
  <form class="bound-venster" onsubmit={(e) => { e.preventDefault(); if (breedte > 0) doe(); }}>
    <h3>{t("koppeling.titel")}</h3>
    <p class="klein">{vul(t("koppeling.boek"), { titel: boek.titel, maat: g(boek.maat), dikte: g(boek.dikte) })}</p>
    <label>{t("koppeling.breedte")} <input type="number" min="10" max="1000" step="0.5" bind:value={breedte} required /> mm</label>
    <p class="klein">{t("koppeling.breedteUitleg")}</p>
    <fieldset>
      <legend>{t("koppeling.soort")}</legend>
      {#each DOOSSOORTEN as s (s)}<label><input type="radio" name="soort" value={s} bind:group={soort} /> {t(`koppeling.soort.${s}` as Sleutel)}</label>{/each}
    </fieldset>
    <div class="knoppen">
      <button type="button" onclick={sluit}>{t("stab.annuleren")}</button>
      <button class="primair" type="submit" disabled={!(breedte > 0)}>{t("koppeling.maak")}</button>
    </div>
  </form>
</div>

<style>
  .dialoog {
    position: fixed;
    inset: 0;
    /* TH7: de sluier is in donker zwart, niet een mengsel van inkt */
    background: var(--sluier-zwaar);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 20;
  }
  form {
    background: var(--papier);
    color: var(--inkt);
    /* TH7, TH9: haarlijn om het zwevende vlak; in licht doorzichtig (de vorm van het venster valt buiten besluit K1) */
    box-shadow: 0 0 0 1px var(--tip-rand);
    border-radius: 6px;
    padding: 1rem 1.2rem;
    width: min(28rem, 92vw);
  }
  h3 {
    margin: 0 0 0.3rem;
  }
  label {
    display: block;
    margin: 0.25rem 0;
  }
  input[type="number"] {
    width: 6rem;
  }
  fieldset {
    border: 1px solid var(--rand);
    border-radius: 4px;
    margin: 0.5rem 0;
  }
  .klein {
    color: var(--inkt-70);
    font-size: 0.85rem;
  }
  .knoppen {
    display: flex;
    justify-content: flex-end;
    gap: 0.4rem;
  }
</style>
