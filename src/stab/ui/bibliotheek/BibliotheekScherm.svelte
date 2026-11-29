<script lang="ts">
  import { regel } from "../studio/regeltaal";
  // Plan 0.7, S5 (lijst J1, J2, J3, K9): de Bibliotheek: patronen en motieven.
  import { onMount, untrack } from "svelte";
  import { SvelteMap } from "svelte/reactivity";
  import { t } from "../../../i18n/taal.svelte";
  import { vul } from "../../../i18n";
  import { Bibliotheek, Motieven, neemOver, type Item, type Motief, type Sortering, KENMERKEN, ROLLEN, MOTIEF_STATUSSEN } from "../../bibliotheek/bibliotheek";
  import { inTauri } from "../../bibliotheek/tauri-bestanden";
  import { expand, leesPatroon, type Patroon } from "../../kern/patroon";
  import { tinyPattern } from "../../kern/motief";
  import { lijndiagramSvg, schetsSvg } from "../../teken/schets";
  import type { Studio } from "../studio/toestand.svelte";
  import KnipVenster from "./KnipVenster.svelte";
  import FormaatVenster from "../studio/FormaatVenster.svelte";
  import { bewaarFormaat } from "../../bibliotheek/formaat";
  import type { FormaatResultaat } from "../../kern/formaat";

  let {
    bib,
    motiefMap,
    stabapp,
    studio,
    open,
    naarExport,
    openMotief,
    actief = true,
  }: { actief?: boolean; bib: Bibliotheek; motiefMap: string; stabapp: string | null; studio: Studio; open: (it: Item) => void; naarExport: (it: Item) => void; openMotief: () => void } = $props();

  let deel = $state<"patronen" | "motieven">("patronen");
  let zoek = $state("");
  let sort = $state<Sortering>("modified");
  let items = $state.raw<Item[]>([]);
  let gekozen = $state<string | null>(null);
  let melding = $state<string | null>(null);
  let knip = $state<Item | null>(null);
  // Plan 0.7.2, FW1: Formaat wijzigen bij een patroon
  let formaat = $state.raw<{ item: Item; patroon: Patroon } | null>(null);
  async function openFormaat(it: Item) {
    try {
      formaat = { item: it, patroon: (await bib.open(it)).naarPatroon() as Patroon };
    } catch (e) {
      melding = String((e as Error).message ?? e);
    }
  }
  async function pasFormaat(r: FormaatResultaat, kopie: boolean) {
    const f = formaat;
    if (!f) return;
    formaat = null;
    await doe(async () => {
      const nieuw = await bewaarFormaat(bib, f.item, f.patroon, r, kopie);
      gekozen = nieuw.name;
      melding = kopie ? vul(t("stab.melding.formaatKopie"), { titel: nieuw.title }) : vul(t("stab.melding.formaatToegepast"), { rug: String(r.rug), diepte: String(r.diepte) });
    });
  }
  // svelte-ignore state_referenced_locally
  const mot = new Motieven(bib.fs, motiefMap);
  let motieven = $state.raw<Motief[]>([]);
  let filter = $state<{ tag?: string; kenmerk?: string; rol?: string; status?: string; alleenGeldig?: boolean }>({});
  let voorbeeld = $state<Motief | null>(null);

  /** H2: na elke handeling de lijst opnieuw. */
  async function ververs() {
    items = await bib.items(zoek, sort);
    motieven = await mot.alle();
  }
  $effect(() => {
    void zoek;
    void sort;
    // H2: terug in de Bibliotheek (na opslaan in de Studio) staat de lijst weer goed
    if (actief) void ververs();
  });

  onMount(async () => {
    // K9: bij de eerste start de mappen van StabApp overnemen (het origineel blijft)
    const VLAG = "bound.stab.overgenomen";
    if (stabapp && !globalThis.localStorage?.getItem(VLAG)) {
      try {
        const [np, nm] = await neemOver(bib.fs, stabapp, bib.root, motiefMap);
        if (np || nm) melding = vul(t("stab.b.overgenomen"), { p: String(np), m: String(nm) });
      } catch {
        /* geen StabApp-map */
      }
      globalThis.localStorage?.setItem(VLAG, "1");
    }
    await ververs();
  });

  const item = $derived(items.find((i) => i.name === gekozen) ?? null);
  const datum = (ms: number) => {
    const d = new Date(ms > 1e14 ? ms / 1000 : ms);
    const vandaag = new Date();
    return d.toDateString() === vandaag.toDateString() ? `${t("stab.b.vandaag")} ${d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}` : d.toLocaleDateString();
  };

  async function doe(f: () => Promise<unknown>) {
    try {
      melding = null;
      await f();
    } catch (e) {
      melding = String((e as Error).message ?? e);
    }
    await ververs();
  }

  /** Bestanden kiezen: in de app via het systeemvenster, in de browser via een invoerveld. */
  async function kiesBestanden(soort: "json" | "motief"): Promise<{ naam: string; tekst: string }[]> {
    if (inTauri()) {
      const { open: kies } = await import("@tauri-apps/plugin-dialog");
      const { readTextFile } = await import("@tauri-apps/plugin-fs");
      const paden = await kies({ multiple: true, filters: [{ name: soort === "json" ? "Pattern" : "Motif", extensions: ["json"] }] });
      const lijst = Array.isArray(paden) ? paden : paden ? [paden] : [];
      return Promise.all(lijst.map(async (p) => ({ naam: p.split(/[\\/]/).pop()!, tekst: await readTextFile(p) })));
    }
    return new Promise((ok) => {
      const inv = document.createElement("input");
      inv.type = "file";
      inv.multiple = true;
      inv.accept = ".json,application/json";
      inv.onchange = async () => ok(await Promise.all([...(inv.files ?? [])].map(async (f) => ({ naam: f.name, tekst: await f.text() }))));
      inv.click();
    });
  }

  function miniatuur(it: Item): string {
    // een kleine lijntekening (gemaakt bij het tonen; geen bestand nodig)
    try {
      return cache.get(`${it.name}|${it.modified}`) ?? "";
    } catch {
      return "";
    }
  }
  // reactief: een klaar gekomen tekening ververst de {@html miniatuur(it)} van zijn kaart zonder nieuwe items
  const cache = new SvelteMap<string, string>();
  /** Bestanden die al gelezen worden of zijn (niet reactief: het effect start er niet door opnieuw). */
  const bezig = new Set<string>();
  $effect(() => {
    for (const it of items) {
      const k = `${it.name}|${it.modified}`;
      if (untrack(() => cache.has(k)) || bezig.has(k)) continue;
      bezig.add(k);
      void bib.fs.lees(it.path).then((tekst) => {
        const r = leesPatroon(tekst);
        if (!r.ok) return;
        try {
          cache.set(k, lijndiagramSvg(expand(r.patroon as Patroon), 600).svg);
        } catch {
          /* geen tekening */
        }
      });
    }
  });
  function motiefVoorbeeld(m: Motief): string {
    try {
      return m.data ? schetsSvg(expand(tinyPattern(m.data, 3), 210), [0, 210], 3, false, false) : "";
    } catch {
      return "";
    }
  }
  const opties = $derived({
    tag: [...new Set(motieven.flatMap((m) => m.tags))].sort(),
    kenmerk: [...new Set([...KENMERKEN, ...motieven.flatMap((m) => m.kenmerken)])],
    rol: [...new Set([...ROLLEN, ...motieven.map((m) => m.rol).filter(Boolean)])] as string[],
    status: [...new Set([...MOTIEF_STATUSSEN, ...motieven.map((m) => m.status).filter(Boolean)])] as string[],
  });
</script>

<div class="bib">
  <div class="balk">
    <div role="tablist">
      <button role="tab" aria-selected={deel === "patronen"} class:aan={deel === "patronen"} onclick={() => (deel = "patronen")}>{t("stab.b.patronen")}</button>
      <button role="tab" aria-selected={deel === "motieven"} class:aan={deel === "motieven"} onclick={() => (deel = "motieven")}>{t("stab.b.motieven")}</button>
    </div>
    {#if deel === "patronen"}
      <input type="search" bind:value={zoek} placeholder={t("stab.b.zoek")} aria-label={t("stab.b.zoek")} />
      <label>{t("stab.b.sorteer")}
        <select bind:value={sort}>
          {#each ["modified", "title", "status", "spine", "holes"] as s (s)}<option value={s}>{t(`stab.b.sort.${s}` as never)}</option>{/each}
        </select></label>
      <span class="ruimte"></span>
      <button onclick={() => { studio.vraagNieuw = true; openMotief(); }}>{t("stab.studio.nieuw")}</button>
      <button onclick={() => doe(async () => { for (const b of await kiesBestanden("json")) await bib.importeer(b.tekst); })}>{t("stab.b.importeer")}</button>
    {:else}
      <label>{t("stab.b.tag")} <select bind:value={filter.tag}><option value={undefined}>–</option>{#each opties.tag as x (x)}<option value={x}>{x}</option>{/each}</select></label>
      <label>{t("stab.b.kenmerk")} <select bind:value={filter.kenmerk}><option value={undefined}>–</option>{#each opties.kenmerk as x (x)}<option value={x}>{x}</option>{/each}</select></label>
      <label>{t("stab.b.rol")} <select bind:value={filter.rol}><option value={undefined}>–</option>{#each opties.rol as x (x)}<option value={x}>{x}</option>{/each}</select></label>
      <label>{t("stab.b.status")} <select bind:value={filter.status}><option value={undefined}>–</option>{#each opties.status as x (x)}<option value={x}>{x}</option>{/each}</select></label>
      <label><input type="checkbox" bind:checked={filter.alleenGeldig} /> {t("stab.b.alleenGeldig")}</label>
      <span class="ruimte"></span>
      <button onclick={() => doe(async () => { const r = await mot.importeer(await kiesBestanden("motief")); if (r.geweigerd.length) melding = r.geweigerd.map(([n, w]) => `${n}: ${t(`stab.b.geweigerd.${w}` as never)}`).join("; "); })}>{t("stab.b.importeerMotieven")}</button>
    {/if}
  </div>
  {#if melding}<div class="melding" role="status">{melding} <button onclick={() => (melding = null)}>×</button></div>{/if}

  {#if deel === "patronen"}
    {#if item}
      <div class="acties" aria-label={t("stab.b.acties")}>
        <strong>{item.title}</strong>
        <button class="primair" onclick={() => open(item)}>{t("stab.b.open")}</button>
        <button onclick={() => naarExport(item)}>{t("stab.b.naarExport")}</button>
        <button onclick={() => doe(() => bib.dupliceer(item))}>{t("stab.b.dupliceer")}</button>
        <button onclick={() => { const n = prompt(t("stab.b.nieuweTitel"), item.title); if (n) void doe(async () => (gekozen = (await bib.hernoem(item, n)).name)); }}>{t("stab.b.hernoem")}</button>
        <button onclick={() => { if (confirm(vul(t("stab.b.verwijderVraag"), { titel: item.title }))) void doe(async () => { await bib.verwijder(item); gekozen = null; }); }}>{t("stab.b.verwijder")}</button>
        {#if bib.fs.toon}<button onclick={() => bib.fs.toon?.(item.folder)}>{t("stab.b.toon")}</button>{/if}
        <button onclick={() => (knip = item)}>{t("stab.b.knip")}</button>
        <button data-formaat-bib onclick={() => void openFormaat(item)} title={t("stab.studio.formaat.uitleg")}>{t("stab.studio.formaat.knop")}</button>
      </div>
    {/if}
    {#if !items.length}
      <p class="leeg">{t("stab.b.leeg")}</p>
    {/if}
    <ul class="kaarten" aria-label={t("stab.b.patronen")}>
      {#each items as it (it.name)}
        <li>
          <button class="kaart" class:gekozen={gekozen === it.name} onclick={() => (gekozen = it.name)} ondblclick={() => open(it)} data-ontwerp={it.name}>
            <span class="mini">{@html miniatuur(it)}</span>
            <strong>{it.title}</strong>
            <span>{vul(t("stab.b.regel"), { rug: String(it.spine), gaten: String(it.holes), status: it.status })}</span>
            <span class="stil">{t("stab.b.bewerkt")} {datum(it.modified)}</span>
          </button>
        </li>
      {/each}
    </ul>
  {:else}
    <ul class="kaarten" aria-label={t("stab.b.motieven")}>
      {#each motieven.filter((m) => Motieven.past(m, filter)) as m (m.pad)}
        <li>
          <div class="kaart motief" data-motief={m.stam}>
            <span class="mini">{@html motiefVoorbeeld(m)}</span>
            <strong>{m.titel}</strong>
            <span>{m.status ?? "?"} · {m.geldig === null ? t("stab.b.onleesbaar") : m.geldig ? t("stab.b.geldig") : t("stab.b.ongeldig")}</span>
            <span class="sterren" role="radiogroup" aria-label={t("stab.m.beoordeling")}>
              {#each [1, 2, 3, 4, 5] as n (n)}<button role="radio" aria-checked={m.beoordeling === n} aria-label={vul(t("stab.b.beoordeel"), { n: String(n) })} onclick={() => doe(() => mot.beoordeel(m, n))}>{(m.beoordeling ?? 0) >= n ? "★" : "☆"}</button>{/each}
            </span>
            <span class="knoppen">
              <button disabled={!m.data} onclick={() => { if (m.data) { studio.openMotief(m.pad, m.data); openMotief(); } }}>{t("stab.b.open")}</button>
              <!-- MI1: in het open ontwerp; grijs met de reden als er geen bewerkbaar ontwerp open is -->
              <button disabled={!m.data || m.geldig !== true || !!studio.motiefInvoegenReden} data-motief-invoegen={m.stam} title={studio.motiefInvoegenReden ? t(`stab.melding.motiefInvoegenReden.${studio.motiefInvoegenReden}` as never) : ""} onclick={() => { if (m.data) { studio.startMotiefInvoegen(m.data); openMotief(); } }}>{t("stab.studio.motiefInvoegen.inOntwerp")}</button>
              <button disabled={!m.data} onclick={() => (voorbeeld = m)}>{t("stab.b.voorbeeld3")}</button>
              <button disabled={!m.data} onclick={() => doe(() => mot.dupliceerAlsConcept(m))}>{t("stab.b.dupliceerConcept")}</button>
            </span>
            {#if m.problemen.length}<span class="fout">{regel(m.problemen[0]!)}</span>{/if}
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</div>

{#if voorbeeld && voorbeeld.data}
  <div class="dialoog" role="dialog" aria-label={t("stab.b.voorbeeld3")}>
    <div>
      <h3>{voorbeeld.titel} – {t("stab.b.drieKopieen")}</h3>
      <div class="groot">{@html schetsSvg(expand(tinyPattern(voorbeeld.data, 3), 210), [0, 210], 4, true, false)}</div>
      <button onclick={() => (voorbeeld = null)}>{t("knop.sluiten")}</button>
    </div>
  </div>
{/if}

{#if formaat}<FormaatVenster patroon={formaat.patroon} toepassen={pasFormaat} sluit={() => (formaat = null)} />{/if}

{#if knip}
  <KnipVenster {bib} {mot} item={knip} sluit={async () => { knip = null; await ververs(); }} />
{/if}

<style>
  .bib {
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: auto;
    font-size: 0.85rem;
  }
  .balk,
  .acties {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    padding: 0.4rem 1rem;
    border-bottom: 1px solid #e2ddd3;
    flex-wrap: wrap;
  }
  .acties {
    background: #f6f2ea;
  }
  [role="tab"].aan {
    background: #3a3328;
    color: white;
  }
  .ruimte {
    flex: 1;
  }
  .melding {
    padding: 0.4rem 1rem;
    background: #fbf3dc;
  }
  .leeg {
    color: #777;
    padding: 1rem;
  }
  .kaarten {
    list-style: none;
    padding: 1rem;
    margin: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
    gap: 0.8rem;
  }
  .kaart {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    align-items: flex-start;
    width: 100%;
    text-align: left;
    background: white;
    border: 1px solid #ddd5c6;
    border-radius: 4px;
    padding: 0.6rem;
  }
  .kaart.gekozen {
    border-color: #6b5a45;
    box-shadow: 0 0 0 2px #e3d7c2;
  }
  .mini {
    width: 100%;
    min-height: 3rem;
  }
  .mini :global(svg) {
    width: 100%;
    height: auto;
  }
  .stil {
    color: #888;
  }
  .primair {
    background: #6b5a45;
    color: white;
  }
  .sterren button {
    border: none;
    background: none;
    padding: 0;
    color: #b8860b;
    font-size: 1.05rem;
  }
  .knoppen {
    display: flex;
    gap: 0.3rem;
    flex-wrap: wrap;
  }
  .fout {
    color: #b03a2e;
    font-size: 0.78rem;
  }
  .dialoog {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.25);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 20;
  }
  .dialoog > div {
    background: white;
    padding: 1rem;
    max-width: 90vw;
  }
  .groot :global(svg) {
    max-width: 85vw;
    height: auto;
  }
</style>
