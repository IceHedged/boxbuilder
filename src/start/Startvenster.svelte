<script lang="ts">
  // Plan 0.9.8, hoofdstuk 4 (HM1–HM9): het hoofdmenu van Bound. Rij 1 is de gedeelde menubalk; daaronder de kop,
  // de kaarten (drie vanaf 0.9.17, KC:UI7) met een illustratie en het vinkje "Onthoud mijn keuze". Alleen tokens (TH6); het scherm kent het
  // thema niet (TH5).
  import { onDestroy } from "svelte";
  import { version } from "../../package.json";
  import { t } from "../i18n/taal.svelte";
  import Icoon from "../gedeeld/ui/raam/Icoon.svelte";
  import Logo from "../gedeeld/ui/raam/Logo.svelte";
  import Menubalk from "../gedeeld/ui/raam/Menubalk.svelte";
  import Toast from "../gedeeld/ui/raam/Toast.svelte";
  import { beeldRegels, helpRegels } from "../gedeeld/ui/raam/beeldmenu";
  import { beeld } from "../gedeeld/ui/raam/beeld.svelte";
  import { logoSvg } from "../gedeeld/ui/raam/logo";
  import type { Menu } from "../gedeeld/ui/raam/menu";
  import { monteerIllustratie, rustSvg, type Illustratie, type Soort } from "./illustratie";
  import type { Module } from "./keuze";
  import { kiesStartbestand, type Startbestand } from "./startbestand";
  import { themaGewijzigd } from "../gedeeld/thema";
  import { leesPatroon } from "../stab/kern/patroon";

  let { kies, open }: { kies: (m: Module, onthoud: boolean) => void; open?: (b: Startbestand) => void } = $props();
  let onthoud = $state(false);
  let melding = $state<string | null>(null);

  // HM4: de kaarten; de volgorde is die van het artboard, met KaftCraft ertussen (KC:UI7)
  const KAARTEN = [
    { module: "stab", soort: "boek", titel: "start.stab", uitleg: "start.stabUitleg" },
    { module: "kaft", soort: "kaft", titel: "kaft.naam", uitleg: "kaft.uitleg" },
    { module: "boxbuilder", soort: "doos", titel: "start.boxbuilder", uitleg: "start.boxbuilderUitleg" },
  ] as const satisfies readonly { module: Module; soort: Soort; titel: string; uitleg: string }[];

  // HM2: Bestand › Openen… kiest de module van het bestand, zoals een dubbelgeklikt bestand (startbestand.ts)
  async function openBestand() {
    try {
      const b = await kiesStartbestand();
      if (!b) return;
      if ("onbekend" in b) melding = t("start.bestandOnbekend", { naam: b.onbekend });
      // HM2: een .json met holes of motifs dat de kern niet kan lezen, opent StabApp Studio niet: dezelfde melding
      else if (b.module === "stab" && !leesPatroon(b.tekst).ok) melding = t("start.bestandOnbekend", { naam: bestandsnaam(b.pad) });
      else open?.(b);
    } catch (e) {
      // het venster om te kiezen is mislukt: er is geen bestand; de ruwe fout hoort niet in het scherm
      console.error(e);
    }
  }
  const bestandsnaam = (pad: string) => pad.split(/[\\/]/).pop() ?? pad;

  // HM2: Afsluiten sluit het venster (het recht core:window:allow-close staat in src-tauri/tauri.conf.json).
  // In de browser (ontwikkelen, testen) is er geen venster van Bound om te sluiten: daar gebeurt niets.
  async function sluitAf() {
    if (!("__TAURI_INTERNALS__" in window)) return;
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    await getCurrentWindow().close();
  }
  const afsluiten = () => void sluitAf().catch((e: unknown) => console.error(e));

  const menus = $derived<Menu[]>([
    {
      naam: t("menu.bestand"),
      regels: [{ icoon: "map", naam: t("menu.openen"), toets: "Ctrl+O", doe: () => void openBestand() }, "-", { naam: t("menu.afsluiten"), doe: afsluiten }],
    },
    { naam: t("menu.beeld"), regels: beeldRegels() },
    { naam: t("menu.help"), regels: helpRegels() },
  ]);

  // IL5: zonder WebGL toont de kaart het stilstaande beeld van de ruststand
  let zonderWebgl = $state<Record<Soort, boolean>>({ boek: false, kaft: false, doos: false });
  const illustraties = new Map<Soort, Illustratie>();

  function monteer(canvas: HTMLCanvasElement, soort: Soort) {
    // IL4, IL5: valt de WebGL-context weg, dan toont de kaart het stilstaande beeld
    const il = monteerIllustratie(canvas, soort, () => {
      illustraties.delete(soort);
      zonderWebgl[soort] = true;
    });
    if (!il) {
      zonderWebgl[soort] = true;
      return;
    }
    illustraties.set(soort, il); // TT8: de illustratie zet zelf de haak canvas.__illustratie voor de test
  }

  // AN3: bij prefers-reduced-motion geen animatie; de kaart toont de ruststand
  const rustig = () => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  // AN1: start bij pointerenter of focus; AN2: stop als de muis weggaat of de kaart de focus verliest
  const start = (soort: Soort) => {
    if (!rustig()) illustraties.get(soort)?.start();
  };
  const stop = (soort: Soort) => illustraties.get(soort)?.stop();

  // IN4, IN7: het stilstaande beeld heeft de kleuren van het ogenblik waarop het getekend is; na een wissel van
  // thema opnieuw. TH5: het scherm kent het thema niet, alleen het signaal.
  let themaTeller = $state(0);
  const meldAf = themaGewijzigd(() => themaTeller++);

  onDestroy(() => {
    meldAf();
    for (const il of illustraties.values()) il.vernietig();
    illustraties.clear();
  });
</script>

<svelte:head><title>{t("app.naam")}</title></svelte:head>
<svelte:window
  onkeydown={(e) => {
    // HM2: Ctrl+O opent een bestand; niet achter het venster Over Bound (LG6)
    if (!beeld.overOpen && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "o") {
      e.preventDefault();
      void openBestand();
    }
  }}
/>

<div class="start">
  <!-- HM1: de gedeelde menubalk, zonder schermkeuze; rechts de versie -->
  <Menubalk {menus} versie={version} />

  <!-- HM7, LG8: het logo als schaduw: sier, geen invloed op klikken -->
  <div class="schaduw" aria-hidden="true">{@html logoSvg("vol")}</div>

  <main class="inhoud">
    <!-- HM3 -->
    <header class="kop">
      <span class="beeldmerk"><Logo maat={96} soort="vol" /></span>
      <div class="titels">
        <h1>{t("app.naam")}</h1>
        <p>{t("app.ondertitelBound")}</p>
      </div>
    </header>

    <!-- HM4, HM5 -->
    <div class="kaarten">
      {#each KAARTEN as k (k.module)}
        <button
          type="button"
          class="kaart"
          data-kaart={k.module}
          onclick={() => kies(k.module, onthoud)}
          onpointerenter={() => start(k.soort)}
          onpointerleave={() => stop(k.soort)}
          onfocus={() => start(k.soort)}
          onblur={() => stop(k.soort)}
        >
          <span class="illustratie">
            {#if zonderWebgl[k.soort]}
              {#key themaTeller}<span class="rust" aria-hidden="true">{@html rustSvg(k.soort)}</span>{/key}
            {:else}
              <canvas aria-hidden="true" {@attach (c) => monteer(c, k.soort)}></canvas>
            {/if}
          </span>
          <span class="voet">
            <span class="namen">
              <span class="titel">{t(k.titel)}</span>
              <span class="uitleg">{t(k.uitleg)}</span>
            </span>
            <Icoon naam="volgende" maat={24} />
          </span>
        </button>
      {/each}
    </div>

    <!-- HM6 -->
    <label class="onthoud"><input type="checkbox" bind:checked={onthoud} />{t("start.onthoud")}</label>
  </main>

  {#if melding}<Toast soort="waarschuwing" tekst={melding} sluit={() => (melding = null)} />{/if}
</div>

<style>
  .start {
    position: fixed;
    inset: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--papier);
    color: var(--inkt);
    font-size: 13px;
  }
  /* HM7: groot, rechts, deels buiten beeld; inkt met dekking 4,5 %. Besluit K3: de maten van het artboard (1020 px
     breed en hoog, 70 px van boven en 170 px buiten beeld, op 900 hoog), niet de "ongeveer 70 %" van het plan. */
  .schaduw {
    position: absolute;
    right: -19vh;
    top: 8vh;
    width: 113vh;
    height: 113vh;
    color: var(--inkt);
    opacity: 0.045;
    pointer-events: none;
    line-height: 0;
  }
  .inhoud {
    flex: 1;
    min-height: 0;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 36px;
    padding: 0 96px 12px;
  }
  .kop {
    display: flex;
    align-items: center;
    gap: 22px;
  }
  .beeldmerk {
    display: inline-flex;
    margin: 0 -8px;
  }
  .titels {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  h1 {
    margin: 0;
    font-size: 60px;
    line-height: 1;
    font-weight: 700;
    letter-spacing: 0.01em;
  }
  .titels p {
    margin: 0;
    font-size: 18px;
    color: var(--inkt-70);
  }
  .kaarten {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }
  .kaart {
    display: flex;
    flex-direction: column;
    padding: 0;
    border: 1px solid var(--rand);
    border-radius: 6px;
    background: var(--papier);
    color: var(--inkt);
    font-size: inherit;
    text-align: left;
    overflow: hidden;
    cursor: pointer;
    transition: border-color 0.15s;
  }
  /* HM5: hover en focus: de rand wordt inkt; focus heeft ook de ring in vermiljoen */
  .kaart:hover,
  .kaart:focus-visible {
    border-color: var(--inkt);
  }
  .kaart:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 2px;
  }
  /* HM4: de illustratie op een vlak --balk. HM9: bij 1024 × 640 past alles zonder schuiven. */
  .illustratie {
    display: block;
    width: 100%;
    height: clamp(160px, calc(100vh - 420px), 348px);
    background: var(--balk);
  }
  .illustratie canvas,
  .illustratie .rust {
    display: block;
    width: 100%;
    height: 100%;
  }
  .rust :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }
  .voet {
    display: flex;
    align-items: center;
    gap: 16px;
    box-sizing: border-box;
    width: 100%;
    padding: 18px 24px 20px;
    border-top: 1px solid var(--rand);
  }
  .namen {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .titel {
    font-size: 24px;
    font-weight: 700;
  }
  .uitleg {
    font-size: 15px;
    color: var(--inkt-70);
  }
  .onthoud {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    align-self: flex-start;
    font-size: 13px;
  }
  /* HM6, TH6: een eigen vakje in het palet (de browser tekent het in donker koud grijs). TH8: aangevinkt een
     inktvlak met het vinkje in papier. */
  .onthoud input {
    appearance: none;
    box-sizing: border-box;
    width: 15px;
    height: 15px;
    margin: 0;
    display: inline-grid;
    place-content: center;
    border: 1px solid var(--inkt-55);
    border-radius: 2px;
    background: var(--papier);
  }
  .onthoud input:checked {
    background: var(--inkt);
    border-color: var(--inkt);
  }
  .onthoud input:checked::before {
    content: "";
    width: 4px;
    height: 8px;
    border: solid var(--papier);
    border-width: 0 2px 2px 0;
    transform: translateY(-1px) rotate(45deg);
  }
  .onthoud input:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 2px;
  }
  /* HM9, KC:UI7: onder 1000 px breed staan de kaarten onder elkaar (het scherm mag dan schuiven) */
  @media (max-width: 999px) {
    .inhoud {
      justify-content: flex-start;
      overflow-y: auto;
      padding: 24px 32px;
      gap: 24px;
    }
    .kaarten {
      grid-template-columns: minmax(0, 1fr);
      gap: 16px;
    }
    .illustratie {
      height: 200px;
    }
  }
</style>
