<script lang="ts" module>
  import type { Doosmodel } from "../kern/ontwerp";
  import type { Patroon } from "../../stab/kern/patroon";
  /** KC:KS3, KC:KS8: wat StabApp meegeeft: het patroon zoals het op het scherm staat, de rugmaat, de dikte en het model. */
  export interface Kaftstart {
    patroon: Patroon;
    maat: number;
    dikte: number;
    doos: Doosmodel;
  }
</script>

<script lang="ts">
  // KaftCraft, de derde module van Bound: kaft, reliëf en doos bij een steekbinding. Dit bestand laadt de garens en de
  // papieren en toont dan het scherm.
  import { onMount } from "svelte";
  import { laadBibliotheek, volgLade } from "../../boxbuilder/ui/bibliotheekopslag.svelte";
  import Tooltip from "../../gedeeld/ui/raam/Tooltip.svelte";
  import { Kaftbeeld } from "./beeld.svelte";
  import { laadGarens } from "./opslag";
  import { beginpatroon } from "./patronen";
  import { Kaftstaat } from "./staat.svelte";
  import Studio from "./Studio.svelte";

  let { start, bestand, naarStart, naarStab, naarDoos }: { start?: Kaftstart | undefined; bestand?: { tekst: string; pad: string } | undefined; naarStart?: () => void; naarStab?: (() => void) | undefined; naarDoos?: (tekst: string) => void } = $props();

  let klaar = $state.raw<{ k: Kaftstaat; beeld: Kaftbeeld } | null>(null);
  onMount(() => {
    void Promise.all([laadGarens(), laadBibliotheek().catch((e: unknown) => console.error(e))]).then(([garens]) => {
      const k = new Kaftstaat(beginpatroon(), garens);
      if (start) {
        // KC:KS8: een nieuw ontwerp, in de weergave Boek in doos
        k.nieuw(start.patroon, start.maat, start.dikte, start.doos);
        k.zetBlik("samen");
      } else k.nieuw(beginpatroon());
      klaar = { k, beeld: new Kaftbeeld(k) };
    });
    return volgLade(); // KC:GA1
  });
</script>

{#if klaar}<Studio k={klaar.k} beeld={klaar.beeld} {bestand} {naarStart} {naarStab} {naarDoos} />{/if}
<Tooltip />
