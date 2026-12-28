<script lang="ts">
  // Plan 0.9.8, IN6: het logo in currentColor. Maat in px (vierkant): menubalk 22 (LG2), kop 96 (HM3).
  import { logoSvg, type LogoSoort } from "./logo";
  let { maat = 22, soort = "vol" }: { maat?: number; soort?: LogoSoort } = $props();
</script>

<span class="logo" data-logo={soort} style={`width:${maat}px;height:${maat}px`}>{@html logoSvg(soort)}</span>

<style>
  .logo {
    display: inline-flex;
    flex: none;
    line-height: 0;
  }
  .logo :global(svg) {
    width: 100%;
    height: 100%;
  }
</style>
