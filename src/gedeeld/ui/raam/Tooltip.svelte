<script lang="ts">
  // Plan UI-vernieuwing, U4/U8: één tooltip voor alle elementen met data-tip (naam en sneltoets, of de reden van grijs).
  let tekst = $state("");
  let x = $state(0);
  let y = $state(0);
  let el = $state<HTMLDivElement | null>(null);
  let wacht: ReturnType<typeof setTimeout> | null = null;

  function over(e: MouseEvent) {
    const doel = (e.target as HTMLElement).closest?.("[data-tip]") as HTMLElement | null;
    if (wacht) clearTimeout(wacht);
    if (!doel || !doel.dataset.tip) {
      tekst = "";
      return;
    }
    wacht = setTimeout(() => {
      tekst = doel.dataset.tip ?? "";
      const r = doel.getBoundingClientRect();
      requestAnimationFrame(() => {
        const b = el?.offsetWidth ?? 0;
        const h = el?.offsetHeight ?? 0;
        x = Math.min(innerWidth - b - 4, Math.max(4, r.left + r.width / 2 - b / 2));
        y = r.bottom + 6 + h > innerHeight ? r.top - h - 6 : r.bottom + 6;
      });
    }, 350);
  }
</script>

<svelte:window onmouseover={over} onpointerdown={() => (tekst = "")} />

{#if tekst}<div class="tip" role="tooltip" bind:this={el} style={`left:${x}px;top:${y}px`}>{tekst}</div>{/if}

<style>
  .tip {
    position: fixed;
    z-index: 1000;
    pointer-events: none;
    background: var(--inkt);
    color: var(--papier);
    font: 12px/1.3 var(--letter);
    padding: 3px 7px;
    border-radius: 2px;
    max-width: 480px;
    /* TH7: een haarlijn zonder dat de maat verandert; in licht doorzichtig (TH9) */
    box-shadow: 0 0 0 1px var(--tip-rand);
  }
</style>
