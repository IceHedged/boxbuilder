<script lang="ts">
  // H12.3: paneel "Vakken": aantal intypen → varianten; kiezen; bewerken met knoppen en door schotten te slepen (H12.5).
  import { staat } from "./staat.svelte";
  import { getal, vul, type Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import { segmentNaam, weigerTekst } from "./namen";
  import { isWeigering } from "../kern/modulair/gereedschap";
  import { pastMetHandvat, vakregelsVan, zetVakindeling } from "../kern/modulair/plaats";
  import type { Ontwerp } from "../kern/ontwerp";
  import {
    bewerk,
    controleer,
    herstelSchot,
    kanKruis,
    sleepSchot,
    vakMaten,
    vakRechthoeken,
    varianten,
    type Bewerking,
    type Schotgreep,
    type Variant,
  } from "../kern/bouwstenen/vakindeling";
  import type { Vakindeling } from "../kern/ontwerp";
  import type { SegmentResultaat } from "../kern/templates";
  import { schotRechthoeken, vakdiagramSvg, vakmaatOp05 } from "../teken/vakdiagram";
  import Keuzelijst from "../../gedeeld/ui/raam/Keuzelijst.svelte";

  // MA7, MU30: `naam` = de naam van het segment (een cel heet naar haar plaats: segmentNaamIn)
  let { id, segment, naam }: { id: string; segment: SegmentResultaat; naam?: string } = $props();

  const o = $derived(staat.ontwerp);
  // V4; 27.35, FA23: een romp van een vorm kan een eigen verhouding hebben
  const regels = $derived(vakregelsVan(o, id));
  const g = (w: number) => getal(taal.huidig, w);
  const netto = $derived(segment.netto);
  const ts = $derived(segment.maten.ts);
  const vi = $derived(segment.vakindeling);
  const aantalNu = $derived(vi.rijen.reduce((s, r) => s + r.vakken.length, 0));

  let fout = $state<string | null>(null);

  /** H12.3 punt 4: één klik zet de indeling in het ontwerp; 3D, stuklijst en uitslagen volgen. */
  function zet(nieuw: Vakindeling) {
    // H27, MU1, MA7: de vakindeling van een modulaire ruimte staat in de boom; de kaders gelden (MR22)
    if (o.template === "modulair") {
      const na = zetVakindeling($state.snapshot(o) as Ontwerp, id, nieuw);
      if (isWeigering(na)) fout = weigerTekst(na);
      else staat.ontwerp = na;
      return;
    }
    o.segmenten ??= {};
    o.segmenten[id] = { ...(o.segmenten[id] ?? {}), vakindeling: nieuw };
  }

  /** H12.3 punt 7: een bewerking die V4 breekt, gaat niet door; de melding noemt het vak. */
  function probeer(nieuw: Vakindeling): boolean {
    const p = controleer(nieuw, netto, ts, regels)[0];
    if (p) {
      fout = vul(t(`vakken.fout.${p.reden}` as Sleutel), {
        rij: String(p.rij + 1),
        vak: String(p.vak + 1),
        vmin: g(regels.vmin),
        vmax: g(regels.vmax),
      });
      return false;
    }
    fout = null;
    zet(nieuw);
    return true;
  }

  const doe = (op: Bewerking) => probeer(bewerk($state.snapshot(vi) as Vakindeling, op));

  // ---- varianten (H12.3 punt 2, 3, 8)
  let aantalTekst = $state("");
  let aantal = $state(0);
  let gekozen = $state<Vakindeling | null>(null);
  $effect(() => {
    // bij een ander segment of ontwerp: het huidige aantal
    aantalTekst = String(aantalNu);
    aantal = aantalNu;
  });
  let wachter: ReturnType<typeof setTimeout> | undefined;
  function typ(tekst: string) {
    aantalTekst = tekst;
    clearTimeout(wachter);
    // H12.3 punt 2: na 150 ms verschijnen de varianten, zonder knop
    wachter = setTimeout(() => {
      const n = Number(tekst.trim());
      if (Number.isInteger(n) && n >= 1 && n <= 24) aantal = n;
    }, 150);
  }
  const lijst = $derived<Variant[]>(varianten(aantal, netto, ts, regels).filter((v) => pastMetHandvat(o, id, v.vakindeling, netto, ts)));
  const huidigSleutel = $derived(JSON.stringify(vi));
  function onderschrift(v: Variant): string {
    const tekst = vul(t(`vakken.${v.label.soort}` as Sleutel), { a: v.label.aantallen.join(" + ") });
    // 27.35, FA23: in een romp met een eigen verhouding zegt het onderschrift ook hoe ongelijke rijen verdeeld zijn (anders twee keer "rijen 1 + 1")
    const delen = v.vakindeling.rijen.map((r) => r.aandeel);
    const verdeeld = regels.eigen && delen.some((d) => d !== delen[0]) ? `, ${vul(t("vakken.verdeeld"), { a: delen.map((d) => g(Math.round(d * 10) / 10)).join(" : ") })}` : "";
    return `${v.label.dubbel ? `${tekst}, ${t("vakken.dubbel")}` : tekst}${verdeeld}`;
  }
  function kiesVariant(v: Variant) {
    gekozen = structuredClone(v.vakindeling);
    fout = null;
    zet(structuredClone(v.vakindeling));
  }
  const kaart = (v: Vakindeling) => vakdiagramSvg(vakMaten(v, netto, ts), netto, { breedte: 120, hoogte: 80 });

  // ---- groot diagram met slepen (H12.5)
  const B = 260;
  const schaal = $derived(Math.min((B - 8) / netto.lengte, 200 / netto.breedte));
  const H = $derived(netto.breedte * schaal + 8);
  const m = $derived(vakMaten(vi, netto, ts));
  const vakken = $derived(vakRechthoeken(m));
  const schotten = $derived(schotRechthoeken(m));
  const kruisMogelijk = $derived(kanKruis(vi, netto, ts));

  let sleep = $state<{ greep: Schotgreep; as: "x" | "y"; start: Vakindeling; x: number; y: number; px: number } | null>(null);
  /** SL4: de twee vakken (of rijen) naast het gesleepte schot. */
  const naast = $derived.by(() => {
    if (!sleep) return new Set<string>();
    const gr = sleep.greep;
    return new Set(
      vakken
        .filter((v) => (gr.soort === "vak" ? (v.rij === gr.rij || vi.methode === "kruis") && (v.vak === gr.na || v.vak === gr.na + 1) : v.rij === gr.na || v.rij === gr.na + 1))
        .map((v) => `${v.rij}-${v.vak}`),
    );
  });

  function neer(e: PointerEvent, greep: Schotgreep, as: "x" | "y") {
    const svg = (e.currentTarget as SVGElement).ownerSVGElement!;
    // SL3: de maat volgt de muis; mm per schermpixel uit de getekende breedte
    const px = svg.getBoundingClientRect().width / B;
    sleep = { greep, as, start: $state.snapshot(vi) as Vakindeling, x: e.clientX, y: e.clientY, px };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  }
  function beweeg(e: PointerEvent) {
    if (!sleep) return;
    const d = (sleep.as === "x" ? e.clientX - sleep.x : e.clientY - sleep.y) / sleep.px / schaal;
    const r = sleepSchot(sleep.start, netto, ts, regels, sleep.greep, d, e.altKey);
    fout = null;
    zet(r.vakindeling);
  }
  function op(e: PointerEvent) {
    // SL6: beide vakken zijn nu vastgezet (sleepSchot zet vastMm)
    beweeg(e);
    sleep = null;
  }
  function dubbel(greep: Schotgreep) {
    // SL7: dubbelklik: weer gelijk en afgeleid
    probeer(herstelSchot($state.snapshot(vi) as Vakindeling, greep));
  }

  // ---- rijmaat − / + (stap 1 mm, Shift = 5 mm)
  function rijmaat(rij: number, richting: 1 | -1, e: MouseEvent) {
    const stap = e.shiftKey ? 5 : 1;
    doe({ soort: "zet-rij", rij, mm: m.rijen[rij]!.maat + richting * stap });
  }
</script>

<section class="vakken" data-testid="vakkenpaneel">
  <h2>{t("vakken.titel")} · {naam ?? segmentNaam(id)}</h2>
  <label class="aantal">
    <span>{t("vakken.aantal")}</span>
    <input id="aantal-vakken" type="number" min="1" max="24" value={aantalTekst} oninput={(e) => typ(e.currentTarget.value)} />
  </label>

  <div class="varianten">
    <button class="variant" class:actief={true} data-variant="huidig" onclick={() => (gekozen = structuredClone($state.snapshot(vi) as Vakindeling))}>
      <!-- eslint-disable-next-line svelte/no-at-html-tags -- eigen SVG -->
      {@html kaart(vi)}
      <span>{t("vakken.huidig")}</span>
    </button>
    {#each lijst.filter((v) => JSON.stringify(v.vakindeling) !== huidigSleutel) as v (v.sleutel)}
      <button class="variant" data-variant={onderschrift(v)} onclick={() => kiesVariant(v)}>
        <!-- eslint-disable-next-line svelte/no-at-html-tags -- eigen SVG -->
        {@html kaart(v.vakindeling)}
        <span>{onderschrift(v)}</span>
      </button>
    {/each}
  </div>
  {#if lijst.length === 0}
    <p class="fout" role="alert">{vul(t("vakken.geen"), { vmin: g(regels.vmin) })}</p>
  {/if}

  <h3>{t("vakken.bewerken")}</h3>
  <svg class="diagram" viewBox="0 0 {B} {H}" width={B} height={H} role="img" aria-label={t("vakken.titel")}>
    <g transform="translate({(B - netto.lengte * schaal) / 2} 4)">
      <rect x="0" y="0" width={netto.lengte * schaal} height={netto.breedte * schaal} style:fill="var(--papier)" style:stroke="var(--inkt)" stroke-width="1.5" />
      {#each vakken as v (`${v.rij}-${v.vak}`)}
        <rect x={v.x * schaal} y={v.y * schaal} width={v.b * schaal} height={v.h * schaal}
          style:fill={naast.has(`${v.rij}-${v.vak}`) ? "var(--hover)" : "none"} />
      {/each}
      {#each schotten as s, i (i)}
        <rect class="schotlijn" x={s.x * schaal} y={s.y * schaal} width={Math.max(s.b * schaal, 1.5)} height={Math.max(s.h * schaal, 1.5)} />
        <rect class="schot" class:x={s.as === "x"} class:y={s.as === "y"}
          x={s.x * schaal - (s.as === "x" ? 3 : 0)} y={s.y * schaal - (s.as === "y" ? 3 : 0)}
          width={Math.max(s.b * schaal, 1) + (s.as === "x" ? 6 : 0)} height={Math.max(s.h * schaal, 1) + (s.as === "y" ? 6 : 0)}
          data-greep={JSON.stringify(s.greep)} role="slider" aria-valuenow={0} tabindex="-1"
          onpointerdown={(e) => neer(e, s.greep, s.as)} onpointermove={beweeg} onpointerup={op} ondblclick={() => dubbel(s.greep)} />
      {/each}
      {#each vakken as v (`t${v.rij}-${v.vak}`)}
        {@const vast = vi.rijen[v.rij]?.vakken[v.vak]?.vastMm !== undefined || vi.rijen[v.rij]?.vastMm !== undefined}
        <text x={(v.x + v.b / 2) * schaal} y={(v.y + v.h / 2) * schaal + 4} text-anchor="middle" font-size="10"
          class:sleepmaat={naast.has(`${v.rij}-${v.vak}`)} data-vak="{v.rij}-{v.vak}">
          {g(vakmaatOp05(v.b))} × {g(vakmaatOp05(v.h))}{vast ? " 🔒" : ""}
        </text>
      {/each}
    </g>
  </svg>
  <p class="uitleg">{t("vakken.sleep")}</p>

  <div class="rijen">
    {#each m.rijen as rij, ri (ri)}
      <div class="rij">
        <span>{vul(t("vakken.rij"), { n: String(ri + 1) })}</span>
        <button data-tip={vul(t("vakken.vakkenMin"), { n: String(ri + 1) })} data-actie="vak-weg-{ri}" onclick={() => doe({ soort: "vak-weg", rij: ri })}>−</button>
        <span class="getal">{rij.vakken.length}</span>
        <button data-tip={vul(t("vakken.vakkenPlus"), { n: String(ri + 1) })} data-actie="vak-erbij-{ri}" onclick={() => doe({ soort: "vak-erbij", rij: ri })}>+</button>
        <button data-tip={vul(t("vakken.maatMin"), { n: String(ri + 1) })} onclick={(e) => rijmaat(ri, -1, e)}>−</button>
        <span class="getal">{g(vakmaatOp05(rij.maat))}</span>
        <button data-tip={vul(t("vakken.maatPlus"), { n: String(ri + 1) })} onclick={(e) => rijmaat(ri, 1, e)}>+</button>
        {#if vi.rijen[ri]?.vastMm !== undefined}
          <button class="slot" data-tip={t("vakken.vast")} onclick={() => doe({ soort: "ontgrendel", rij: ri })}>🔒</button>
        {/if}
        {#each vi.rijen[ri]?.vakken ?? [] as v, vk (vk)}
          {#if v.vastMm !== undefined}
            <button class="slot" data-tip={t("vakken.vast")} data-slot="{ri}-{vk}" onclick={() => doe({ soort: "ontgrendel", rij: ri, vak: vk })}>🔒 {vul(t("vakken.vakVast"), { n: String(vk + 1) })}</button>
          {/if}
        {/each}
      </div>
    {/each}
  </div>

  <div class="knoppen">
    <button onclick={() => doe({ soort: "rij-erbij" })}>{t("vakken.rijErbij")}</button>
    <button onclick={() => doe({ soort: "rij-weg", rij: vi.rijen.length - 1 })} disabled={vi.rijen.length < 2}>{t("vakken.rijWeg")}</button>
    <button onclick={() => doe({ soort: "draai" })}>{t("vakken.draai")}</button>
    <button onclick={() => doe({ soort: "gelijk" })}>{t("vakken.gelijk")}</button>
    <button onclick={() => gekozen && probeer($state.snapshot(gekozen) as Vakindeling)} disabled={!gekozen}>{t("vakken.terug")}</button>
  </div>

  {#if kruisMogelijk || vi.methode === "kruis"}
    <label class="aantal">
      <span>{t("vakken.methode")}</span>
      <Keuzelijst label={t("vakken.methode")} waarde={vi.methode} kies={(w) => doe({ soort: "methode", methode: w === "kruis" ? "kruis" : "doorlopend" })}
        opties={[{ waarde: "doorlopend", tekst: t("vakken.methode.doorlopend") }, { waarde: "kruis", tekst: t("vakken.methode.kruis") }]} />
    </label>
  {/if}

  {#if fout}<p class="fout" role="alert">{fout}</p>{/if}
</section>

<style>
  .vakken {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--inkt-55);
    margin: 0;
  }
  h3 {
    font-size: 0.75rem;
    color: var(--inkt-55);
    margin: 0.3rem 0 0;
  }
  .aantal {
    display: grid;
    grid-template-columns: 1fr 7rem;
    align-items: center;
    font-size: 0.85rem;
  }
  input {
    font: inherit;
  }
  .varianten {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.35rem;
  }
  .variant {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0.25rem;
    font-size: 0.72rem;
    /* U1 (TH6): een knop met een onderschrift is een UI-vlak; het diagram heeft een eigen licht vlak (inhoud, IN1) */
    background: var(--papier);
  }
  .variant.actief {
    border-color: var(--inkt-30);
  }
  .variant :global(svg) {
    width: 100%;
    height: auto;
  }
  .diagram {
    width: 100%;
    height: auto;
    touch-action: none;
  }
  .diagram text {
    fill: var(--inkt);
    pointer-events: none;
  }
  .diagram text.sleepmaat {
    font-weight: bold;
    fill: var(--vermiljoen);
  }
  .schotlijn {
    fill: var(--inkt-55);
    pointer-events: none;
  }
  .schot {
    fill: var(--vermiljoen);
    fill-opacity: 0;
  }
  .schot.x {
    cursor: ew-resize;
  }
  .schot.y {
    cursor: ns-resize;
  }
  .schot:hover {
    fill-opacity: 0.45;
  }
  .uitleg {
    margin: 0;
    font-size: 0.72rem;
    color: var(--inkt-55);
  }
  .rijen {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    font-size: 0.8rem;
  }
  .rij {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.2rem;
  }
  .rij > span:first-child {
    min-width: 2.8rem;
  }
  .rij button {
    padding: 0 0.4rem;
  }
  .getal {
    min-width: 2.2rem;
    text-align: center;
  }
  .slot {
    font-size: 0.72rem;
  }
  .knoppen {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }
  .knoppen button {
    font-size: 0.75rem;
    padding: 0.2rem 0.45rem;
  }
  .fout {
    color: var(--vermiljoen);
    font-size: 0.8rem;
    margin: 0;
  }
</style>
