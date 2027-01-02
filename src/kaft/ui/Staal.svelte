<script lang="ts">
  // KaftCraft: een staal van een papier of garen. Een tegel uit de Papierlade laadt pas als het staal er staat (PL5).
  import { bib, vraagTegel } from "../../boxbuilder/ui/bibliotheekopslag.svelte";
  import type { PapierRegel } from "../../boxbuilder/kern/papierbibliotheek";

  let { regel, kleur }: { regel?: PapierRegel | undefined; /** zonder papier: een effen kleur (inhoud, IN1) */ kleur?: string } = $props();
  const url = $derived(regel && bib.urls[regel.id]);
  function inBeeld(el: HTMLElement, id: string | undefined) {
    let nu = id;
    const kijker = new IntersectionObserver((l) => {
      if (l.some((x) => x.isIntersecting)) vraagTegel(nu);
    });
    kijker.observe(el);
    return {
      update(ander: string | undefined) {
        nu = ander;
        kijker.unobserve(el);
        kijker.observe(el);
      },
      destroy: () => kijker.disconnect(),
    };
  }
</script>

<span class="staal" use:inBeeld={regel?.id} style:background-color={regel?.kleur ?? kleur} style:background-image={url ? `url("${url}")` : undefined}></span>

<style>
  .staal {
    display: block;
    width: 100%;
    height: 100%;
    background-position: center;
    background-size: cover;
  }
</style>
