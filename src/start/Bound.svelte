<script lang="ts">
  // Plan 0.7, 3.1: Bound start met het startvenster, of direct met de onthouden module,
  // of met de module van een dubbelgeklikt bestand.
  import Startvenster from "./Startvenster.svelte";
  import Boxbuilder from "../boxbuilder/ui/BoxApp.svelte";
  import StabApp from "../stab/ui/StabApp.svelte";
  import KaftApp, { type Kaftstart } from "../kaft/ui/KaftApp.svelte";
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
  // Plan 0.7, N6 (BD3), KC:KS12: een doos uit KaftCraft opent Boxbuilder met een nieuw ontwerp
  let doosTekst = $state<string | null>(null);
  function naarDoos(tekst: string) {
    doosTekst = tekst;
    vanStab = null;
    module = "boxbuilder";
  }
  // KC:KS8: van StabApp naar KaftCraft, met het patroon zoals het op het scherm staat. KC:KS10: de keuze "Onthoud mijn
  // keuze" verandert niet. KC:KS9: StabApp blijft geladen maar verborgen, zodat werk in de Studio niet verloren gaat.
  let vanStab = $state.raw<Kaftstart | null>(null);
  function naarKaft(start: Kaftstart) {
    vanStab = start;
    module = "kaft";
  }
  function naarStab() {
    module = "stab";
    vanStab = null;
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
  const kaftbestand = $derived([gekozen, startbestand].find((b) => b?.module === "kaft") ?? undefined);
  function naarStart() {
    bewaarKeuze(opslag, module ?? "stab", false);
    gekozen = null;
    vanStab = null;
    module = null;
  }
</script>

{#if module === "boxbuilder"}
  {#key doosTekst}
    <Boxbuilder {naarStart} startTekst={gekozen?.module === "boxbuilder" ? gekozen.tekst : (doosTekst ?? startTekst("boxbuilder"))} />
  {/key}
{/if}
{#if module === "stab" || vanStab}
  <!-- KC:KS9 -->
  <StabApp {naarStart} {naarKaft} startTekst={startTekst("stab")} actief={module === "stab"} />
{/if}
{#if module === "kaft"}
  <KaftApp start={vanStab ?? undefined} bestand={vanStab ? undefined : kaftbestand} {naarStart} naarStab={vanStab ? naarStab : undefined} {naarDoos} />
{:else if module === null}
  <Startvenster {kies} {open} />
  <!-- de suites zetten elk hun eigen tooltip neer; het hoofdmenu heeft er een nodig voor data-tip in de menubalk -->
  <Tooltip />
{/if}
<!-- LG6: het venster "Over Bound", één keer voor het hoofdmenu en de suites -->
<OverBound />
