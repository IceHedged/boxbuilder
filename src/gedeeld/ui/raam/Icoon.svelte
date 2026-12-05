<script lang="ts">
  // Plan UI-vernieuwing, 6.3: een icoon in currentColor. Grootte in px (werkbalk 20, menu 16).
  import { icoonSvg } from "./iconen";
  let { naam, maat = 20, accent = false }: { naam: string; maat?: number; accent?: boolean } = $props();
</script>

<span class="icoon" class:accent data-icoon={naam} style={`width:${maat}px;height:${maat}px`}>{@html icoonSvg(naam)}</span>

<style>
  .icoon {
    display: inline-block;
    flex: none;
    line-height: 0;
  }
  .icoon :global(svg) {
    width: 100%;
    height: 100%;
  }
  /* KL4: fout en waarschuwing in vermiljoen (alleen vormen, nooit tekst) */
  .accent {
    color: var(--vermiljoen);
  }
</style>
