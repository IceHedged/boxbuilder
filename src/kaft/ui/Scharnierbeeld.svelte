<script lang="ts">
  // KaftCraft: de doorsnede van een scharnier, als tekening op de knop (KC:KB1).
  import type { Scharniersoort } from "../kern/ontwerp";
  let { soort, om = false }: { soort: Scharniersoort; om?: boolean } = $props();
</script>

<svg viewBox="0 0 104 36" class:om aria-hidden="true">
  {#if soort === "notebook"}
    <path class="dik" d="M18 12h20M18 26h78M20 5h16M9 12v13M20 32h72" /><path class="rood" d="M38 12q7-3-2-7M20 5Q9 5 9 12M9 25q0 7 11 7" />
    <path class="rood dun" d="M22 15v8M30 15v8" /><path class="blad" d="M18 17h76M18 21h76" />
  {:else}
    {#if soort === "enkel"}
      <path class="dik" d="M8 13h20M38 13h58M8 27h88" /><path class="rood" d="M28 13q5 5 10 0" /><path class="streep" d="M38 12Q58 10 74 2" />
    {:else}
      <path class="dik" d="M8 13h88" /><path class="dik licht" d="M8 27h88" />
    {/if}
    <path class="rood dun" d="M12 17v6M20 17v6" /><path class="blad" d="M8 18h86M8 22h86" />
  {/if}
</svg>

<style>
  svg {
    width: 100%;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
  }
  .om {
    transform: scaleY(-1);
  }
  .dik {
    stroke-width: 3;
  }
  .licht {
    opacity: 0.35;
  }
  .rood {
    stroke: var(--vermiljoen);
  }
  .dun {
    stroke-width: 1.5;
  }
  .streep {
    stroke-dasharray: 3 3;
  }
  .blad {
    stroke-width: 1;
    opacity: 0.4;
  }
</style>
