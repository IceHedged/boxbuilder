<script lang="ts">
  // KaftCraft: de eigenschappen van de doos (KC:KD4, KC:KD5): het model, de dikte van het grijsbord en het papier per vlak.
  // De andere maten volgen het boek en tonen een slotje (KC:KB17).
  import { getal } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import Icoon from "../../gedeeld/ui/raam/Icoon.svelte";
  import { DOOSMODELLEN, GRENZEN, type Doosmodel } from "../kern/ontwerp";
  import Groep from "./Groep.svelte";
  import Maatveld from "./Maatveld.svelte";
  import Staal from "./Staal.svelte";
  import type { Kaftstaat } from "./staat.svelte";

  let { k }: { k: Kaftstaat } = $props();
  const D = $derived(k.doos);
  const B = $derived(k.maat);
  const f = (v: number) => getal(taal.huidig, Math.round(v * 10) / 10);
  /** De plattegrond van elk model, plat op de tafel: x, y, b, h en of het een dunne plaat is. */
  type Vak = [number, number, number, number, boolean?];
  const RIJ: Vak[] = [[6, 18, 26, 24], [34, 18, 4, 24, true], [40, 18, 26, 24], [68, 18, 4, 24, true], [74, 18, 26, 24]];
  const kolom = (a: number, c: number): Vak[] => [...RIJ, [40, 12, 26, 4, true], [40, 44, 26, 4, true], [40, 10 - a, 26, a], [40, 50, 26, c]];
  const PLAT: Record<Doosmodel, Vak[]> = { clamshell: [[4, 8, 44, 44], [9, 13, 34, 34], [50, 8, 4, 44, true], [56, 8, 44, 44], [60, 11, 36, 38]], chitsuA: RIJ, chitsuB: kolom(8, 8), chitsuC: kolom(5, 9) };

  function zetModel(soort: Doosmodel) {
    if (k.sel.startsWith("d:")) k.sel = "d:kast.buiten";
    k.zetDoos({ soort });
  }
</script>

<section class="doos">
  <h2><Icoon naam="box" maat={18} />{t("kaft.doos.kop")}</h2>
  <div class="types" role="group" aria-label={t("kaft.doos.model")}>
    {#each DOOSMODELLEN as s (s)}
      <button type="button" aria-pressed={k.S.doos.soort === s} data-model={s} onclick={() => zetModel(s)}>
        <svg viewBox="0 0 104 60" aria-hidden="true">{#each PLAT[s] as [x, y, b, h, dun], i (i)}<rect {x} {y} width={b} height={h} class:dun />{/each}</svg>{t(`kaft.doos.${s}`)}
      </button>
    {/each}
  </div>
  <p class="hint">{t("kaft.doos.volgt")}</p>
  {#each [["b-y", "kaft.boek.hoogte", B.hoogte], ["b-x", "kaft.boek.breedte", B.breedte], ["b-dikte", "kaft.doos.dikte", B.dikte]] as const as [icoon, naam, v] (naam)}
    <div class="hoofd" data-tip={t("kaft.doos.volgt")}><Icoon naam={icoon} maat={22} /><span>{t(naam)}</span><span class="vast"><Icoon naam="slot" maat={14} />{f(v)}<em>mm</em></span></div>
  {/each}
  <Maatveld id="kaft-doos-t" stap={0.5} label={t("kaft.omslag.bord")} waarde={k.S.doos.t} grens={GRENZEN.doosT} zet={(v) => k.zetDoos({ t: v }, "doos.t")} />
  {#if k.S.doos.soort !== "clamshell"}
    <label class="rij"><span>{t("kaft.doos.dunne")}</span><input type="checkbox" checked={k.S.doos.dunne} onchange={(e) => k.zetDoos({ dunne: e.currentTarget.checked })} /></label>
  {/if}
  {#if !D}<p class="hint">{t("kaft.doos.fout")}</p>{/if}
</section>

{#if D}
  {#each D.vlakken as v (v.id)}
    {@const id = `d:${v.id}`}
    {@const regel = k.regel(v.papier)}
    {@const naam = regel?.naam ?? t(v.kleur ? "kaft.effen" : "kaft.onbekleed")}
    {@const tip = t(k.penseel ? "kaft.penseel.leg" : "kaft.penseel.neem")}
    <Groep {k} {id} verf kop={v.naam} sam={naam}>
      <div class="stof">
        <button type="button" class="vak" data-staal={id} aria-label={`${tip}: ${v.naam}`} data-tip={tip} onclick={() => (k.penseel ? k.verf(id) : regel && k.pak(k.opDeel(id)))}><Staal {regel} kleur={v.kleur ?? undefined} /></button>
        <span class="naam">{naam}<small>{regel?.lade?.nummer ?? ""}</small></span>
        {#if v.eigen}<button type="button" class="gewoon" onclick={() => k.zetLaag(v.id, undefined)}>{t("kaft.doos.volg")}</button>{/if}
      </div>
      {#if regel}
        <div class="rij"><span>{t("kaft.veld.draaien")}</span><button type="button" class="gewoon" onclick={() => k.zetLaag(v.id, { id: regel.id, draai: ((v.draai + 90) % 360) as 0 | 90 | 180 | 270 })}><Icoon naam="papier-draaien" maat={18} />{v.draai}°</button></div>
      {/if}
    </Groep>
  {/each}
  <Groep {k} id="doosmaten" kop={t("kaft.deel.berekend")}>
    {@const u = D.r.buitenmaat}
    <table>
      <tbody>
        <tr><td>{t("kaft.doos.boekBuiten")}</td><td>{f(B.hoogte)} × {f(B.breedte)} × {f(B.dikte)} mm</td></tr>
        <tr><td>{t("kaft.doos.buiten")}</td><td>{f(u.lengte)} × {f(u.breedte)} × {f(u.hoogte)} mm</td></tr>
        {#each D.r.karton as q (q.code)}<tr><td>{q.code}{q.aantal > 1 ? ` (${q.aantal}×)` : ""}</td><td>{f(q.lengte)} × {f(q.breedte)} mm</td></tr>{/each}
      </tbody>
    </table>
  </Groep>
{/if}

<style>
  .doos {
    display: grid;
    gap: 6px;
    padding: 12px 14px;
    border-bottom: 1px solid var(--rand);
  }
  h2 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-size: 15px;
  }
  .types {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 4px;
  }
  .types button {
    display: grid;
    gap: 4px;
    justify-items: center;
    padding: 7px 0;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 12px;
    white-space: nowrap;
  }
  .types button:hover {
    border-color: var(--inkt);
  }
  .types button[aria-pressed="true"] {
    border-color: var(--inkt);
    box-shadow: inset 0 0 0 1px var(--inkt);
    font-weight: 700;
  }
  button:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 1px;
  }
  svg {
    width: 88%;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
  }
  .dun {
    stroke: var(--vermiljoen);
  }
  .hint {
    margin: 2px 0 4px;
    font-size: 12px;
    color: var(--inkt-70);
  }
  .hoofd {
    display: grid;
    grid-template-columns: 24px 1fr auto;
    align-items: center;
    gap: 8px;
    font-size: 14px;
  }
  .vast {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding-right: 9px;
    font-size: 18px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  em {
    font-style: normal;
    font-weight: 400;
    font-size: 12px;
    color: var(--inkt-70);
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
  .stof {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) auto;
    gap: 10px;
    align-items: center;
  }
  .vak {
    width: 44px;
    height: 44px;
    padding: 0;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: none;
    overflow: hidden;
  }
  .vak:hover {
    border-color: var(--inkt);
  }
  .naam {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  small {
    display: block;
    font-size: 12px;
    color: var(--inkt-70);
  }
  .gewoon {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 76px;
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
  table {
    width: 100%;
    border-collapse: collapse;
    font-variant-numeric: tabular-nums;
  }
  td {
    padding: 3px 0;
    border-top: 1px solid var(--rand);
  }
  tr:first-child td {
    border: 0;
  }
  td:last-child {
    text-align: right;
    white-space: nowrap;
  }
</style>
