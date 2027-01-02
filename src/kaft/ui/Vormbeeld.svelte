<script lang="ts">
  // KaftCraft: een vorm of groep van het reliëf als tekening (KC:RL7: even-oneven).
  import { contouren, omtrek, type ReliefVorm } from "../../boxbuilder/kern/bouwstenen/relief";
  let { vormen }: { vormen: readonly ReliefVorm[] } = $props();
  const r2 = (v: number) => Math.round(v * 100) / 100;
  const kader = $derived.by(() => {
    const o = vormen.map(omtrek);
    const [x0, y0, x1, y1] = [Math.min(...o.map((q) => q.x0)), Math.min(...o.map((q) => q.y0)), Math.max(...o.map((q) => q.x1)), Math.max(...o.map((q) => q.y1))];
    const p = Math.max(x1 - x0, y1 - y0) * 0.06;
    return [x0 - p, -y1 - p, x1 - x0 + 2 * p, y1 - y0 + 2 * p].map(r2).join(" ");
  });
  const pad = $derived(vormen.flatMap(contouren).map((c) => `M${c.map(([x, y]) => `${r2(x)} ${r2(-y)}`).join("L")}Z`).join(""));
</script>

<svg viewBox={kader} aria-hidden="true"><path fill-rule="evenodd" d={pad} /></svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  path {
    fill: var(--inkt);
  }
</style>
