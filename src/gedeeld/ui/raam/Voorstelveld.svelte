<script lang="ts">
  // Controle 0.8.4: een tekstveld met voorstellen in de stijl van de app, in plaats van <datalist> (de lijst van het
  // systeem). Vrije tekst blijft mogelijk; de lijst toont de voorstellen die de tekst bevatten. Pijlen kiezen een
  // voorstel, Enter neemt het over (zonder voorstel gaat Enter naar het formulier), Esc sluit eerst de lijst.
  import { plaats } from "../plaats";

  let {
    waarde,
    zet,
    voorstellen,
    label,
    placeholder,
    maxlength,
    testid,
    focus = false,
  }: {
    waarde: string;
    zet: (w: string) => void;
    voorstellen: string[];
    label?: string;
    placeholder?: string;
    maxlength?: number;
    testid?: string;
    focus?: boolean;
  } = $props();

  let open = $state(false);
  let actief = $state(-1);
  let veld = $state<HTMLInputElement | null>(null);
  const id = `voorstel-${Math.random().toString(36).slice(2, 9)}`;

  const lijst = $derived.by(() => {
    const w = waarde.trim().toLowerCase();
    return voorstellen.filter((v) => v.toLowerCase() !== w && (!w || v.toLowerCase().includes(w)));
  });
  const zichtbaar = $derived(open && lijst.length > 0);

  function neem(v: string) {
    zet(v);
    open = false;
    actief = -1;
    veld?.focus();
  }

  function toets(e: KeyboardEvent) {
    const n = lijst.length;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) open = true;
      if (!n) return;
      actief = e.key === "ArrowDown" ? (actief + 1) % n : (actief - 1 + n) % n;
    } else if (e.key === "Enter" && zichtbaar && actief >= 0) {
      e.preventDefault();
      neem(lijst[actief]!);
    } else if (e.key === "Escape" && zichtbaar) {
      e.preventDefault();
      e.stopPropagation();
      open = false;
      actief = -1;
    }
  }

  const begin = (el: HTMLInputElement) => {
    if (focus) el.focus();
  };
</script>

<span class="voorstelveld">
  <input
    bind:this={veld}
    use:begin
    type="text"
    role="combobox"
    aria-autocomplete="list"
    aria-expanded={zichtbaar}
    aria-controls={id}
    aria-label={label}
    {placeholder}
    {maxlength}
    value={waarde}
    data-testid={testid}
    autocomplete="off"
    oninput={(e) => {
      zet(e.currentTarget.value);
      open = true;
      actief = -1;
    }}
    onfocus={() => (open = true)}
    onblur={() => (open = false)}
    onkeydown={toets}
  />
  {#if zichtbaar}
    <div class="lijst" role="listbox" {id} use:plaats>
      {#each lijst as v, i (v)}
        <!-- mousedown: kiezen voordat het veld de focus verliest -->
        <div class="optie" class:actief={i === actief} role="option" tabindex="-1" aria-selected={i === actief}
          onmouseenter={() => (actief = i)} onmousedown={(e) => (e.preventDefault(), neem(v))} onclick={(e) => (e.preventDefault(), e.stopPropagation())} onkeydown={() => {}}>
          {v}
        </div>
      {/each}
    </div>
  {/if}
</span>

<style>
  .voorstelveld {
    display: inline-flex;
    min-width: 0;
  }
  input {
    font: inherit;
    min-width: 0;
  }
  .lijst {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 1000;
    min-width: 160px;
    max-height: 240px;
    overflow-y: auto;
    background: var(--papier);
    border: 1px solid var(--rand);
    box-shadow: 0 6px 18px var(--schaduw);
    padding: 4px 0;
    color: var(--inkt);
    font-size: 13px;
  }
  .optie {
    height: 26px;
    line-height: 26px;
    padding: 0 12px;
    white-space: nowrap;
    cursor: pointer;
  }
  .optie.actief {
    background: var(--hover);
  }
</style>
