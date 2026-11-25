<script lang="ts">
  import Taalkeuze from "./Taalkeuze.svelte";
  import { taal, t } from "../i18n/taal.svelte";

  $effect(() => {
    document.documentElement.lang = taal.huidig;
    document.title = t("app.titel");
  });
</script>

<header>
  <div>
    <strong>{t("app.titel")}</strong>
    <span class="ondertitel">{t("app.ondertitel")}</span>
  </div>
  <Taalkeuze />
</header>

<main>
  <p class="leeg">{t("leeg.melding")}</p>
</main>

<style>
  :global(html, body) {
    margin: 0;
    height: 100%;
    font-family: system-ui, sans-serif;
    background: #faf8f4;
    color: #222;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 1rem;
    border-bottom: 1px solid #e2ddd3;
  }
  .ondertitel {
    margin-left: 0.75rem;
    color: #777;
    font-size: 0.9rem;
  }
  main {
    display: grid;
    place-items: center;
    height: calc(100vh - 3.5rem);
  }
  .leeg {
    color: #999;
  }
</style>
