<script lang="ts">
  // KaftCraft: het reliëf (hoofdstuk 8): het vlak, een vorm of SVG toevoegen, de lijst met vormen en groepen (KC:RL15),
  // en de velden van de gekozen vorm.
  import { groepMaat } from "../../boxbuilder/kern/bouwstenen/relief";
  import { getal, type Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import Icoon from "../../gedeeld/ui/raam/Icoon.svelte";
  import Keuzelijst from "../../gedeeld/ui/raam/Keuzelijst.svelte";
  import { GRENZEN, type Kaftvorm } from "../kern/ontwerp";
  import { eenheidVan, maatVan, ruimteVan } from "../kern/reliefbewerken";
  import { vormenOp } from "../kern/reliefvlakken";
  import type { Kaftbeeld } from "./beeld.svelte";
  import { kiesBestanden } from "./bestanden";
  import Groep from "./Groep.svelte";
  import Maatveld from "./Maatveld.svelte";
  import { bewaarVormen, leesVormen } from "./opslag";
  import { doelVan, zetVormen } from "./pijlen";
  import { groepeer, hefOp, isGroep, kiesErbij, kiesVormen, kwart, laadSvg, naamVorm, verwijder, voegToe, VORMEN } from "./reliefacties";
  import type { Kaftstaat } from "./staat.svelte";
  import Vormbeeld from "./Vormbeeld.svelte";

  let { k, beeld }: { k: Kaftstaat; beeld: Kaftbeeld } = $props();
  const f = (v: number) => getal(taal.huidig, Math.round(v * 10) / 10);
  const vlak = $derived(k.vlak);
  const op = $derived(vlak ? vormenOp(k.S, vlak.id) : []);
  const aantal = $derived(k.vlakken.reduce((n, q) => n + vormenOp(k.S, q.id).length, 0));
  const doel = $derived(doelVan(k));
  const een = $derived(k.vormen.length === 1 ? k.vormen[0]! : null);
  const ruim = $derived(vlak ? ruimteVan(vlak) : { l: 0, b: 0 });
  /** KC:RL18: de lijst begint leeg en onthoudt de geladen vormen. */
  let svgs = $state.raw(leesVormen());

  const zet = (nieuw: Partial<Kaftvorm>, veld: string) => zetVormen(k, nieuw, k.vormen, `relief.${veld}`);
  function zetSoort(hoog: boolean) {
    k.reliefHoog = hoog;
    zetVormen(k, { hoog });
  }
  async function laad() {
    svgs = await laadSvg(k, beeld, svgs, await kiesBestanden(".svg,image/svg+xml", true));
  }
  function wegSvg(i: number) {
    svgs = svgs.filter((_, j) => j !== i);
    bewaarVormen(svgs);
  }
  /** De lijst: losse vormen en groepen, in de volgorde waarin zij erbij kwamen. */
  const rijen = $derived.by(() => {
    const uit: { groep: Kaftvorm[] | null; vorm: Kaftvorm; in_: boolean }[] = [];
    const gehad = new Set<number>();
    for (const r of op) {
      if (gehad.has(r.id)) continue;
      const ids = eenheidVan(k.S.relief, r);
      for (const x of ids) gehad.add(x);
      const l = op.filter((x) => ids.includes(x.id));
      if (l.length > 1) uit.push({ groep: l, vorm: l[0]!, in_: false }, ...l.map((vorm) => ({ groep: null, vorm, in_: true })));
      else uit.push({ groep: null, vorm: r, in_: false });
    }
    return uit;
  });
  const isNu = (ids: number[]) => ids.length === k.vormen.length && ids.every((x) => k.rs.includes(x));
  const maatTekst = (l: number, b: number, hoog?: boolean) => `${f(l)} × ${f(b)} mm${hoog ? ` · ${t("kaft.relief.verhoogd").toLowerCase()}` : ""}`;
</script>

<Groep {k} id="relief" kop={t("kaft.relief.kop")} sam={aantal ? String(aantal) : ""}>
  {#if !vlak}
    <p class="hint">{t("kaft.relief.klein")}</p>
  {:else}
    <div class="keus">
      <span>{t("kaft.relief.vlak")}</span>
      <Keuzelijst label={t("kaft.relief.vlak")} testid="reliefvlak" waarde={vlak.id}
        opties={k.vlakken.map((q) => ({ waarde: q.id, tekst: q.naam + (vormenOp(k.S, q.id).length ? ` (${vormenOp(k.S, q.id).length})` : "") }))}
        kies={(id) => kiesVormen(k, eenheidVan(k.S.relief, vormenOp(k.S, id).at(-1)), id, beeld)} />
    </div>
    <h3>{t("kaft.relief.vorm")}</h3>
    <div class="vormen">
      {#each VORMEN as [naam, v] (naam)}
        {@const tip = t(`kaft.relief.${naam}` as Sleutel)}
        <button type="button" class="vorm" aria-label={tip} data-tip={tip} onclick={() => voegToe(k, beeld, v)}><Vormbeeld vormen={[{ x: 0, y: 0, ...v, ...(v.vorm === "rechthoek" || v.vorm === "afgerond" ? { l: 30, b: 20 } : maatVan(v, 24)) }]} /></button>
      {/each}
    </div>
    <h3>{t("kaft.relief.eigen")}</h3>
    {#if svgs.length}
      <div class="vormen">
        {#each svgs as v, i (v.naam)}
          <span class="svg">
            <button type="button" class="vorm" aria-label={v.naam} data-tip={v.naam} onclick={() => voegToe(k, beeld, { vorm: "svg", ...v })}><Vormbeeld vormen={[{ vorm: "svg", paden: v.paden, x: 0, y: 0, l: v.l, b: v.b }]} /></button>
            <button type="button" class="kruisje" aria-label={`${t("kaft.relief.wegSvg")}: ${v.naam}`} data-tip={t("kaft.relief.wegSvg")} onclick={() => wegSvg(i)}><Icoon naam="sluiten" maat={10} /></button>
          </span>
        {/each}
      </div>
    {/if}
    <button type="button" class="gewoon" onclick={() => void laad()}><Icoon naam="import" maat={18} />{t("kaft.relief.laad")}</button>

    {#if op.length}
      <ul>
        {#each rijen as r (`${r.groep ? "g" : "v"}${r.vorm.id}`)}
          {@const ids = r.groep ? r.groep.map((x) => x.id) : [r.vorm.id]}
          {@const naam = r.groep ? `${t("kaft.relief.groep")} (${ids.length})` : naamVorm(r.vorm)}
          {@const maat = r.groep ? groepMaat(r.groep) : r.vorm}
          {@const weg = t(r.groep ? "kaft.relief.wegGroep" : "kaft.relief.weg")}
          <li class:nu={isNu(ids)} class:in={r.in_}>
            {#if op.length > 1 && !r.in_}<input type="checkbox" checked={ids.every((x) => k.rs.includes(x))} aria-label={`${t("kaft.relief.kiesErbij")}: ${naam}`} data-tip={t("kaft.relief.kiesErbij")} onchange={() => kiesErbij(k, ids)} />{:else}<span></span>{/if}
            <button type="button" class="regel" onclick={() => kiesVormen(k, ids, vlak.id, beeld)}>
              <span class="beeld"><Vormbeeld vormen={r.groep ?? [r.vorm]} /></span><span>{naam}<small>{maatTekst(maat.l, maat.b, !r.groep && r.vorm.hoog)}</small></span>
            </button>
            <button type="button" class="weg" aria-label={`${weg}: ${naam}`} data-tip={weg} onclick={() => verwijder(k, ids)}><Icoon naam="delete" maat={18} /></button>
          </li>
        {/each}
      </ul>
    {/if}

    {#if doel}
      {#if k.vormen.length > 1}
        {@const heel = isGroep(k)}
        <div class="rij">
          <span>{t("kaft.relief.gekozen", { n: String(k.vormen.length) })}</span>
          <button type="button" class="gewoon" data-tip={heel ? "Ctrl+Shift+G" : "Ctrl+G"} onclick={() => (heel ? hefOp(k) : groepeer(k))}><Icoon naam={heel ? "modules" : "selection"} maat={18} />{t(heel ? "kaft.menu.opheffen" : "kaft.menu.groeperen")}</button>
        </div>
      {/if}
      <div class="rij">
        <span>{t("kaft.relief.soort")}</span>
        <div class="soort" role="group" aria-label={t("kaft.relief.soort")}>
          <button type="button" aria-pressed={k.vormen.every((r) => !r.hoog)} onclick={() => zetSoort(false)}>{t("kaft.relief.verdiept")}</button>
          <button type="button" aria-pressed={k.vormen.every((r) => r.hoog)} disabled={!vlak.hoog} onclick={() => zetSoort(true)}>{t("kaft.relief.verhoogd")}</button>
        </div>
      </div>
      {#if !vlak.hoog}<p class="hint">{t("kaft.relief.geenHoog")}</p>{/if}
      <Maatveld id="kaft-relief-l" label={t("kaft.boek.breedte")} waarde={Math.round(doel.l * 100) / 100} grens={[2, Math.floor(ruim.l)]} zet={(l) => zet({ l }, "l")} />
      <Maatveld id="kaft-relief-b" label={t("kaft.boek.hoogte")} waarde={Math.round(doel.b * 100) / 100} grens={[2, Math.floor(ruim.b)]} zet={(b) => zet({ b }, "b")} />
      {#if een}
        <label class="rij"><span>{t("kaft.relief.vast")}</span><input type="checkbox" checked={!!een.vast} onchange={(e) => zetVormen(k, { vast: e.currentTarget.checked })} /></label>
        <Maatveld id="kaft-relief-draai" eenheid="°" label={t("kaft.veld.draaien")} waarde={een.draai ?? 0} grens={[-180, 180]} zet={(draai) => zet({ draai }, "draai")} />
      {/if}
      <Maatveld id="kaft-relief-x" label={t("kaft.relief.x")} waarde={Math.round(doel.x * 100) / 100} grens={[-400, 400]} zet={(x) => zet({ x }, "x")} />
      <Maatveld id="kaft-relief-y" label={t("kaft.relief.y")} waarde={Math.round(doel.y * 100) / 100} grens={[-400, 400]} zet={(y) => zet({ y }, "y")} />
      {#if een && (een.vorm === "veelhoek" || een.vorm === "ster")}<Maatveld id="kaft-relief-hoeken" eenheid="" label={t(een.vorm === "ster" ? "kaft.relief.punten" : "kaft.relief.hoeken")} waarde={een.hoeken ?? 5} grens={[3, 24]} zet={(hoeken) => zet({ hoeken }, "hoeken")} />{/if}
      {#if een?.vorm === "ster"}<Maatveld id="kaft-relief-diep" eenheid="%" label={t("kaft.relief.diepte")} waarde={een.diep ?? 50} grens={[10, 80]} zet={(diep) => zet({ diep }, "diep")} />{/if}
      {#if een && ["veelhoek", "ster", "afgerond"].includes(een.vorm)}<Maatveld id="kaft-relief-straal" label={t("kaft.relief.straal")} waarde={een.straal ?? 0} grens={[0, 50]} zet={(straal) => zet({ straal }, "straal")} />{/if}
      <div class="paar">
        <button type="button" class="gewoon" onclick={() => zetVormen(k, { x: 0, y: 0 })}><Icoon naam="fit_to_frame" maat={18} />{t("kaft.relief.midden")}</button>
        <button type="button" class="gewoon" aria-label={`${t("kaft.veld.draaien")} 90°`} onclick={() => kwart(k)}><Icoon naam="papier-draaien" maat={18} />90°</button>
      </div>
    {/if}
    {#if op.length}
      {#if op.length > 1 || (een?.paden?.length ?? 0) > 1}<p class="hint">{t("kaft.relief.hint")}</p>{/if}
      <Maatveld id="kaft-reliefLaag" stap={0.5} label={t("kaft.relief.laag")} waarde={k.S.reliefLaag} grens={GRENZEN.reliefLaag} zet={(reliefLaag) => k.zet({ reliefLaag }, "reliefLaag")} />
      {#if op.some((r) => !r.hoog)}<div class="rij"><span>{t("kaft.relief.onderlaag")}</span><output>{f(Math.max(0, vlak.dikte - k.S.reliefLaag))} mm</output></div>{/if}
    {/if}
  {/if}
</Groep>

<style>
  .keus {
    display: grid;
    grid-template-columns: 1fr 150px;
    align-items: center;
    gap: 8px;
  }
  h3 {
    margin: 6px 0 0;
    font-size: 12px;
    font-weight: 400;
    color: var(--inkt-70);
  }
  .vormen {
    display: grid;
    grid-template-columns: repeat(8, minmax(0, 1fr));
    gap: 4px;
  }
  .vorm {
    width: 100%;
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    padding: 4px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: none;
  }
  .vorm:hover {
    border-color: var(--inkt);
    background: var(--hover);
  }
  .svg {
    position: relative;
  }
  .kruisje {
    position: absolute;
    right: -5px;
    top: -5px;
    width: 18px;
    height: 18px;
    display: grid;
    place-items: center;
    padding: 0;
    border: 1px solid var(--rand);
    border-radius: 9px;
    background: var(--papier);
    color: inherit;
  }
  .kruisje:hover {
    border-color: var(--inkt);
  }
  .gewoon {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 28px;
    padding: 0 10px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: none;
    color: inherit;
    font: inherit;
    white-space: nowrap;
  }
  .gewoon:hover {
    border-color: var(--inkt);
    background: var(--hover);
  }
  button:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 1px;
  }
  ul {
    list-style: none;
    margin: 6px 0 2px;
    padding: 0;
    border-top: 1px solid var(--rand);
  }
  li {
    display: grid;
    grid-template-columns: 22px 1fr 32px;
    align-items: center;
    border-bottom: 1px solid var(--rand);
  }
  .nu {
    background: var(--verm-zacht);
    box-shadow: inset 2px 0 var(--vermiljoen);
  }
  .in {
    padding-left: 22px;
  }
  li input {
    width: 16px;
    height: 16px;
    margin: 0 0 0 4px;
    accent-color: var(--inkt);
  }
  .regel {
    display: grid;
    grid-template-columns: 30px 1fr;
    gap: 10px;
    align-items: center;
    padding: 5px 6px;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
  }
  .regel:hover,
  .weg:hover {
    background: var(--hover);
  }
  .beeld {
    width: 30px;
    height: 30px;
  }
  .in .beeld {
    width: 22px;
    height: 22px;
  }
  .weg {
    width: 28px;
    height: 28px;
    display: grid;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 3px;
    background: none;
    color: inherit;
  }
  small {
    display: block;
    font-size: 12px;
    color: var(--inkt-70);
    font-variant-numeric: tabular-nums;
  }
  .rij {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 8px;
    min-height: 28px;
  }
  .rij input {
    width: 18px;
    height: 18px;
    margin: 0;
    accent-color: var(--inkt);
  }
  .soort {
    display: flex;
    padding: 1px;
    border: 1px solid var(--rand);
    border-radius: 3px;
  }
  .soort button {
    height: 24px;
    padding: 0 9px;
    border: 0;
    border-radius: 2px;
    background: none;
    color: inherit;
    font: inherit;
  }
  .soort button[aria-pressed="true"] {
    background: var(--inkt);
    color: var(--papier);
  }
  .soort button:disabled {
    color: var(--inkt-30);
  }
  .paar {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  }
  .hint {
    margin: 2px 0;
    font-size: 12px;
    color: var(--inkt-70);
  }
  .keus :global(.keuzelijst),
  .keus :global(.keuzelijst > .knop) {
    width: 100%;
    min-width: 0;
  }
</style>
