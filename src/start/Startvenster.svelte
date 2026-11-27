<script lang="ts">
  // Plan 0.7, 3.1: "Wat ga je maken?" Twee grote kaarten, een vinkje "Onthoud mijn keuze",
  // en plaats voor later: andere bindingen, grijs "binnenkort".
  import Taalkeuze from "../gedeeld/Taalkeuze.svelte";
  import { t } from "../i18n/taal.svelte";
  import type { Module } from "./keuze";

  let { kies }: { kies: (m: Module, onthoud: boolean) => void } = $props();
  let onthoud = $state(false);
</script>

<main class="start">
  <header>
    <div>
      <h1>{t("app.naam")}</h1>
      <p>{t("app.ondertitelBound")}</p>
    </div>
    <Taalkeuze />
  </header>
  <h2>{t("start.vraag")}</h2>
  <div class="kaarten">
    <button class="kaart" onclick={() => kies("stab", onthoud)}>
      <svg viewBox="0 0 120 80" aria-hidden="true">
        <rect x="10" y="10" width="100" height="60" rx="2" fill="#f3efe7" stroke="#6b5a45" />
        <line x1="24" y1="10" x2="24" y2="70" stroke="#6b5a45" stroke-dasharray="3 2" />
        {#each [18, 30, 40, 50, 62] as y (y)}<circle cx="18" cy={y} r="1.8" fill="#6b5a45" />{/each}
        <path d="M18 18 L10 18 M18 30 L10 30 M18 40 L10 40 M18 50 L10 50 M18 62 L10 62 M18 18 V62" stroke="#a0522d" stroke-width="1.4" fill="none" />
      </svg>
      <strong>{t("start.stab")}</strong>
      <span>{t("start.stabUitleg")}</span>
    </button>
    <button class="kaart" onclick={() => kies("boxbuilder", onthoud)}>
      <svg viewBox="0 0 120 80" aria-hidden="true">
        <path d="M30 30 L60 18 L90 30 L60 42 Z" fill="#f3efe7" stroke="#6b5a45" />
        <path d="M30 30 V58 L60 70 V42 Z" fill="#e7dfd1" stroke="#6b5a45" />
        <path d="M90 30 V58 L60 70 V42 Z" fill="#dcd2c0" stroke="#6b5a45" />
      </svg>
      <strong>{t("start.boxbuilder")}</strong>
      <span>{t("start.boxbuilderUitleg")}</span>
    </button>
    <div class="kaart later" aria-disabled="true">
      <strong>{t("start.andereBinding")}</strong>
      <span>{t("start.binnenkort")}</span>
    </div>
  </div>
  <label class="onthoud"><input type="checkbox" bind:checked={onthoud} /> {t("start.onthoud")}</label>
</main>

<style>
  .start {
    max-width: 60rem;
    margin: 0 auto;
    padding: 2rem 1.5rem;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  h1 {
    margin: 0;
    font-size: 2.4rem;
    letter-spacing: 0.02em;
  }
  header p {
    margin: 0.2rem 0 0;
    color: #6b5a45;
  }
  h2 {
    font-weight: 400;
    margin: 2.5rem 0 1rem;
  }
  .kaarten {
    display: grid;
    grid-template-columns: 1fr 1fr 0.6fr;
    gap: 1rem;
  }
  .kaart {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    align-items: flex-start;
    text-align: left;
    padding: 1.2rem;
    border: 1px solid #d8d0c2;
    border-radius: 6px;
    background: #fff;
    font-size: 1rem;
    cursor: pointer;
  }
  .kaart:hover {
    border-color: #6b5a45;
  }
  .kaart svg {
    width: 100%;
    max-height: 9rem;
  }
  .kaart strong {
    font-size: 1.3rem;
  }
  .kaart span {
    color: #555;
  }
  .later {
    background: #f1eee8;
    color: #999;
    cursor: default;
    justify-content: center;
  }
  .later strong,
  .later span {
    color: #999;
  }
  .onthoud {
    display: inline-flex;
    gap: 0.4rem;
    margin-top: 1.2rem;
  }
</style>
