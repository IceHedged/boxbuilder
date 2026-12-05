<script lang="ts">
  // Plan 0.7, 3.1: Bound start met het startvenster, of direct met de onthouden module,
  // of met de module van een dubbelgeklikt bestand.
  import Startvenster from "./Startvenster.svelte";
  import Boxbuilder from "../boxbuilder/ui/BoxApp.svelte";
  import StabApp from "../stab/ui/StabApp.svelte";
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
  function naarStart() {
    bewaarKeuze(opslag, module ?? "stab", false);
    module = null;
  }
</script>

{#if module === "boxbuilder"}
  {#key doosTekst}
    <Boxbuilder {naarStart} startTekst={doosTekst ?? (startbestand?.module === "boxbuilder" ? tekst : undefined)} />
  {/key}
{:else if module === "stab"}
  <StabApp {naarStart} {naarDoos} startTekst={startbestand?.module === "stab" ? tekst : undefined} />
{:else}
  <Startvenster {kies} />
{/if}
