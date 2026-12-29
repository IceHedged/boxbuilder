<script lang="ts">
  // Plan 0.9.8, LG3: het logo als schaduw in het werkvlak van een Studio. Inkt met dekking 7 %, rechtsonder, een
  // vaste maat (± 40 % van de hoogte van het werkvlak). Het ligt buiten de laag die zoomt en schuift.
  // Beeld › Logo in de achtergrond zet het uit (beeld.logoAchter, VK8 a).
  // Plaats: het EERSTE kind van het werkvlak (position: relative). Alles wat erna komt en een eigen plaats heeft
  // (position), ligt erboven: het ontwerp, de bladen en de zwevende vensters.
  import { beeld } from "./beeld.svelte";
  import { logoSvg } from "./logo";

  /** px vanaf de rechterrand: de breedte van een venster dat rechts in het werkvlak open staat (anders ligt het logo erachter) */
  let { rechts = 0 }: { rechts?: number } = $props();
</script>

{#if beeld.logoAchter}
  <!-- LG8: sier. Geen naam voor een schermlezer, geen invloed op klikken. -->
  <div class="logoschaduw" data-logoschaduw aria-hidden="true" style={rechts > 0 ? `right:${rechts}px` : undefined}>{@html logoSvg("vol")}</div>
{/if}

<style>
  .logoschaduw {
    position: absolute;
    right: 0;
    bottom: 0;
    height: 40%;
    aspect-ratio: 1;
    /* zoals de mockup: het logo steekt iets over de rand van het werkvlak */
    transform: translate(10%, 12%);
    /* IN6: het logo volgt het thema (currentColor) */
    color: var(--inkt);
    opacity: 0.07;
    /* LG8 */
    pointer-events: none;
    user-select: none;
    line-height: 0;
  }
  .logoschaduw :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
