<script lang="ts">
  // Plan 0.7, 3.1: Bound start met het startvenster, of direct met de onthouden module,
  // of met de module van een dubbelgeklikt bestand.
  import Startvenster from "./Startvenster.svelte";
  import Boxbuilder from "../boxbuilder/ui/BoxApp.svelte";
  import StabApp from "../stab/ui/StabApp.svelte";
  import OverBound from "../gedeeld/ui/raam/OverBound.svelte";
  import Tooltip from "../gedeeld/ui/raam/Tooltip.svelte";
  import { beeld } from "../gedeeld/ui/raam/beeld.svelte";
  import { bewaarKeuze, leesKeuze, type Module } from "./keuze";
  import type { Startbestand } from "./startbestand";

  let { startbestand }: { startbestand: Startbestand | null } = $props();

  const opslag = globalThis.localStorage;
  // svelte-ignore state_referenced_locally
  let module = $state<Module | null>(startbestand?.module ?? leesKeuze(opslag));
  // svelte-ignore state_referenced_locally
  const tekst = startbestand?.tekst;

  function kies(m: Module, onthoud: boolean) {
    bewaarKeuze(opslag, m, onthoud);
    module = m;
  }
  // Plan 0.7, N6 (BD3): "Maak een doos voor dit boek" opent Boxbuilder met een nieuw ontwerp
  let doosTekst = $state<string | null>(null);
  function naarDoos(tekst: string) {
    doosTekst = tekst;
    module = "boxbuilder";
  }
  // Plan 0.9.8, HM2: Bestand › Openen… in het hoofdmenu volgt het pad van een dubbelgeklikt bestand
  let gekozen = $state<Startbestand | null>(null);
  function open(b: Startbestand) {
    beeld.overOpen = false; // LG6: een module start nooit met het venster Over Bound erboven
    gekozen = b;
    module = b.module;
  }
  /** de tekst waarmee een module start: het bestand uit het hoofdmenu, anders het dubbelgeklikte bestand */
  const startTekst = (m: Module) => (gekozen ? (gekozen.module === m ? gekozen.tekst : undefined) : startbestand?.module === m ? tekst : undefined);
  function naarStart() {
    bewaarKeuze(opslag, module ?? "stab", false);
    gekozen = null;
    module = null;
  }
</script>

{#if module === "boxbuilder"}
  {#key doosTekst}
    <Boxbuilder {naarStart} startTekst={gekozen?.module === "boxbuilder" ? gekozen.tekst : (doosTekst ?? startTekst("boxbuilder"))} />
  {/key}
{:else if module === "stab"}
  <StabApp {naarStart} {naarDoos} startTekst={startTekst("stab")} />
{:else}
  <Startvenster {kies} {open} />
  <!-- de suites zetten elk hun eigen tooltip neer; het hoofdmenu heeft er een nodig voor data-tip in de menubalk -->
  <Tooltip />
{/if}
<!-- LG6: het venster "Over Bound", één keer voor het hoofdmenu en de twee suites -->
<OverBound />
