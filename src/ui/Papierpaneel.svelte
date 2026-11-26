<script lang="ts">
  // Papierpaneel (H9.3): papiersoorten met vellen, papier per bekledingslaag, status en vel-indeling.
  import Getalveld from "./Getalveld.svelte";
  import { staat } from "./staat.svelte";
  import { getal, vul, type Sleutel } from "../i18n";
  import { taal, t } from "../i18n/taal.svelte";
  import type { Bekledingslaag, Papiersoort, Vel } from "../kern/ontwerp";
  import { LAGEN, lagenVan, type Alternatief, type LaagId, type PapierResultaat, type Reden } from "../kern/papier";
  import { aftekeningen, type Aftekening } from "../kern/aftekenen";
  import { tekenAftekening } from "../teken/aftekentekening";
  import { kiesEnSchrijf } from "./bestanden";

  // H6: aftekentekening per vel (of per deel zonder velmaat).
  let open = $state<string | null>(null);

  function aftekenTitel(r: PapierResultaat, a: Aftekening, i: number, totaal: number): string {
    const w = { soort: r.papier.naam, breedte: g(a.vel.breedte), hoogte: g(a.vel.hoogte) };
    if (r.status === "geen-maat") {
      const d = a.delen[0];
      return vul(t("afteken.deel"), { ...w, deel: d ? `${d.label} ${laagNaam(d.deel.laag)} – ${d.deel.naam}` : "" });
    }
    return vul(t("afteken.vel"), { ...w, nr: String(i + 1), totaal: String(totaal) });
  }

  function aftekenSvg(r: PapierResultaat, a: Aftekening, i: number, totaal: number): string {
    const namen = new Map(a.delen.map((d) => [d.label, `${laagNaam(d.deel.laag)} – ${d.deel.naam}`]));
    return tekenAftekening(
      a,
      {
        titel: aftekenTitel(r, a, i, totaal),
        vanafLinks: t("afteken.vanafLinks"),
        vanafBoven: t("afteken.vanafBoven"),
        controleblok: t("afteken.controleblok"),
        details: t("afteken.details"),
        recht: t("afteken.recht"),
        schuin: t("afteken.schuin"),
        inzetPunt: (x, y) => vul(t("afteken.inzetPunt"), { x, y }),
        gedeeldeSnee: (as, waarde, delen) => vul(t("afteken.gedeeldeSnee"), { as, waarde, delen }),
        inzetAantal: (n, gespiegeld) => vul(t(gespiegeld ? "afteken.inzetGespiegeld" : "afteken.inzetAantal"), { n: String(n) }),
        legenda: [
          [t("afteken.snij"), "snij"],
          [t("afteken.vouw"), "vouw"],
          [t("afteken.naDrogen"), "naDrogen"],
          [r.papier.naam, "papier"],
        ],
        getal: g,
        deelnaam: (label) => namen.get(label) ?? label,
      },
      r.papier.kleur,
    );
  }

  async function bewaarAftekening(r: PapierResultaat, a: Aftekening, i: number, totaal: number) {
    try {
      await kiesEnSchrijf(aftekenSvg(r, a, i, totaal), aftekenTitel(r, a, i, totaal), "SVG", "svg", "image/svg+xml");
    } catch (e) {
      staat.fout = { kop: t("bestand.foutSchrijven"), regels: [String(e)] };
    }
  }

  let { resultaten }: { resultaten: PapierResultaat[] } = $props();

  const o = $derived(staat.ontwerp);
  const g = (n: number) => getal(taal.huidig, n);
  const laagNaam = (l: string) => t(`laag.${l}` as Sleutel);
  const methodeNaam = (m: string) => t(`methode.${m}` as Sleutel);

  // --- papiersoorten ---
  function soortToevoegen() {
    o.papiersoorten ??= [];
    const nummers = o.papiersoorten.map((p) => Number(p.id.replace(/^p/, "")) || 0);
    const id = `p${Math.max(0, ...nummers) + 1}`;
    o.papiersoorten.push({ id, naam: `${t("papier.soort")} ${o.papiersoorten.length + 1}`, kleur: "#c8b49a", vellen: [] });
  }

  function soortVerwijderen(p: Papiersoort) {
    o.papiersoorten = (o.papiersoorten ?? []).filter((x) => x.id !== p.id);
    o.bekleding = (o.bekleding ?? []).filter((b) => b.papier !== p.id);
  }

  function velToevoegen(p: Papiersoort) {
    p.vellen.push({ breedte: 500, hoogte: 350, aantal: 1 });
  }

  function zetLooprichting(v: Vel, waarde: string) {
    if (waarde === "breedte" || waarde === "hoogte") v.looprichting = waarde;
    else delete v.looprichting;
  }

  // --- bekleding per laag ---
  /** Schrijft gecombineerde lagen ("buitenkant", H9.4) uit naar één regel per laag. */
  function perLaag(): Bekledingslaag[] {
    return (o.bekleding ?? []).flatMap((b) => lagenVan(b.vlakken).map((laag) => ({ ...b, vlakken: laag })));
  }

  function instellingVan(laag: LaagId): Bekledingslaag | undefined {
    return (o.bekleding ?? []).find((b) => lagenVan(b.vlakken).includes(laag));
  }

  function zetLaag(laag: LaagId, wijziging: { papier?: string | null; methode?: Bekledingslaag["methode"] }) {
    const lijst = perLaag();
    const huidig = lijst.find((b) => b.vlakken === laag);
    const rest = lijst.filter((b) => b.vlakken !== laag);
    const papier = wijziging.papier === undefined ? huidig?.papier : wijziging.papier;
    if (papier) {
      rest.push({
        ...(huidig ?? { vlakken: laag, methode: "automatisch" }),
        papier,
        ...(wijziging.methode ? { methode: wijziging.methode } : {}),
      } as Bekledingslaag);
    }
    o.bekleding = LAGEN.flatMap((l) => rest.filter((b) => b.vlakken === l));
  }

  // --- teksten ---
  function redenTekst(r: Reden): string {
    const w: Record<string, string> = {};
    for (const [k, v] of Object.entries(r)) {
      if (typeof v === "number") w[k] = g(v);
      else if (k === "laag") w[k] = laagNaam(String(v));
      else if (k === "methode" || k === "van" || k === "naar") w[k] = methodeNaam(String(v));
      else if (k === "verlaagd") w[k] = v ? t("papier.verlaagdKort") : "";
      else if (Array.isArray(v)) w[k] = v.join(", ");
      else w[k] = String(v);
    }
    return vul(t(`reden.${r.code}` as Sleutel), w);
  }

  function alternatiefTekst(a: Alternatief): string {
    const w: Record<string, string> = {};
    for (const [k, v] of Object.entries(a)) {
      w[k] = typeof v === "number" ? g(v) : k === "laag" ? laagNaam(String(v)) : String(v);
    }
    return vul(t(`alternatief.${a.code}` as Sleutel), w);
  }

  function statusTekst(r: PapierResultaat): string {
    const tekst = t(`status.${r.status}` as Sleutel);
    return r.speling !== undefined ? `${tekst} · ${vul(t("papier.speling"), { speling: g(r.speling) })}` : tekst;
  }
</script>

<div class="papier">
  <section>
    <h2>{t("papier.soorten")}</h2>
    <div class="soorten">
      {#each o.papiersoorten ?? [] as p (p.id)}
        <div class="soort">
          <div class="kop">
            <input class="kleur" type="color" bind:value={p.kleur} aria-label={t("papier.kleur")} />
            <input class="naam" type="text" bind:value={p.naam} aria-label={t("papier.naam")} />
            <button class="klein" onclick={() => soortVerwijderen(p)}>{t("papier.verwijderen")}</button>
          </div>
          {#if p.vellen.length === 0}
            <p class="geen">{t("papier.vel")}: {t("papier.geenMaat")}</p>
          {/if}
          {#each p.vellen as v, i (i)}
            <div class="vel">
              <span class="label">{t("papier.vel")}</span>
              <Getalveld id={`${p.id}-v${i}-b`} label="" waarde={v.breedte} onwijzig={(w) => w !== undefined && (v.breedte = w)} />
              <span>×</span>
              <Getalveld id={`${p.id}-v${i}-h`} label="" waarde={v.hoogte} onwijzig={(w) => w !== undefined && (v.hoogte = w)} />
              <label class="aantal">
                <input type="number" min="1" step="1" value={v.aantal}
                  oninput={(e) => { const n = Math.floor(Number(e.currentTarget.value)); if (n >= 1) v.aantal = n; }} />
                ×
              </label>
              <select value={v.looprichting ?? ""} onchange={(e) => zetLooprichting(v, e.currentTarget.value)}
                aria-label={t("papier.looprichting")} title={t("papier.looprichting")}>
                <option value="">{t("papier.lr.geen")}</option>
                <option value="breedte">{t("papier.lr.breedte")}</option>
                <option value="hoogte">{t("papier.lr.hoogte")}</option>
              </select>
              <button class="klein" onclick={() => p.vellen.splice(i, 1)} aria-label={t("papier.verwijderen")}>×</button>
            </div>
          {/each}
          <button class="klein" onclick={() => velToevoegen(p)}>{t("papier.velToevoegen")}</button>
        </div>
      {/each}
    </div>
    <button onclick={soortToevoegen}>{t("papier.soortToevoegen")}</button>
  </section>

  <section>
    <h2>{t("papier.lagen")}</h2>
    <table class="lagen">
      <thead>
        <tr><th>{t("papier.laag")}</th><th>{t("papier.soort")}</th><th>{t("papier.methode")}</th></tr>
      </thead>
      <tbody>
        {#each LAGEN as laag (laag)}
          {@const inst = instellingVan(laag)}
          <tr>
            <td>{laagNaam(laag)}</td>
            <td>
              <select value={inst?.papier ?? ""} onchange={(e) => zetLaag(laag, { papier: e.currentTarget.value || null })}>
                <option value="">{t("papier.geen")}</option>
                {#each o.papiersoorten ?? [] as p (p.id)}<option value={p.id}>{p.naam}</option>{/each}
              </select>
            </td>
            <td>
              {#if laag === "buiten-bak" || laag === "buiten-deksel"}
                <select value={inst?.methode ?? "automatisch"} disabled={!inst}
                  onchange={(e) => zetLaag(laag, { methode: e.currentTarget.value as Bekledingslaag["methode"] })}>
                  <option value="automatisch">{methodeNaam("automatisch")}</option>
                  <option value="kruis">{methodeNaam("kruis")}</option>
                  <option value="band">{methodeNaam("band")}</option>
                  <option value="strook">{methodeNaam("strook")}</option>
                  <option value="stuk">{methodeNaam("stuk")}</option>
                </select>
              {:else}
                <span class="vast">{methodeNaam(laag === "binnen-deksel" ? "kruis" : "rechthoek")}</span>
              {/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </section>

  <section>
    <h2>{t("papier.status")}</h2>
    {#each resultaten as r (r.papier.id)}
      <div class="resultaat">
        <h3>
          <span class="stip" style:background={r.papier.kleur}></span>
          {r.papier.naam}
          <span class={`status ${r.status}`}>{statusTekst(r)}</span>
        </h3>
        {#if r.keuzes.length === 0}
          <p class="geen">{t("papier.geenLagen")}</p>
        {/if}
        <ul class="keuzes">
          {#each r.keuzes as k (k.laag)}
            <li>
              {laagNaam(k.laag)}: {methodeNaam(k.optie.methode)}
              {#if k.optie.o !== undefined}<span class="maat">o {g(k.optie.o)} · f {g(k.optie.f ?? 0)}</span>{/if}
            </li>
          {/each}
        </ul>
        {#each r.redenen as reden, i (i)}<p class="reden">{redenTekst(reden)}</p>{/each}
        {#each r.alternatieven as a, i (i)}<p class="alternatief">→ {alternatiefTekst(a)}</p>{/each}

        {#if r.status === "geen-maat" && r.kleinsteVellen.length > 0}
          <p class="sub">{t("papier.kleinsteVel")}</p>
          <ul class="keuzes">
            {#each r.kleinsteVellen as k (k.deel.id)}
              <li>{laagNaam(k.deel.laag)} – {k.deel.naam}: {g(k.breedte)} × {g(k.hoogte)} mm</li>
            {/each}
          </ul>
          {#if r.minimaleVelmaat}
            <p class="sub">{vul(t("papier.minimaleVelmaat"), { breedte: g(r.minimaleVelmaat.breedte), hoogte: g(r.minimaleVelmaat.hoogte) })}</p>
          {/if}
        {/if}

        <div class="vellen">
          {#each r.vellen as v, vi (vi)}
            <figure>
              <svg viewBox={`-2 -2 ${v.vel.breedte + 4} ${v.vel.hoogte + 4}`} style:width={`${(v.vel.breedte + 4) * 0.6}px`}>
                <rect x="0" y="0" width={v.vel.breedte} height={v.vel.hoogte} fill="white" stroke="#333" stroke-width="1" />
                {#each v.plaatsingen as p (p.id)}
                  {@const uit = p.deel.uitslag}
                  <g transform={p.gedraaid ? `translate(${p.x + p.deel.h} ${p.y}) rotate(90)` : `translate(${p.x} ${p.y})`}>
                    {#if uit}
                      <path d={uit.contour.map((q, i) => `${i ? "L" : "M"}${q.x} ${q.y}`).join(" ") + " Z"}
                        fill={r.papier.kleur} fill-opacity="0.55" stroke="#1d4e89" stroke-width="0.6" />
                    {:else}
                      <rect width={p.deel.b} height={p.deel.h} fill={r.papier.kleur} fill-opacity="0.55" stroke="#1d4e89" stroke-width="0.6" />
                    {/if}
                  </g>
                  <text x={p.x + p.b / 2} y={p.y + p.h / 2} font-size="9" text-anchor="middle" dominant-baseline="middle" fill="#333">{p.deel.naam}</text>
                {/each}
              </svg>
              <figcaption>{g(v.vel.breedte)} × {g(v.vel.hoogte)} · {vul(t("papier.speling"), { speling: g(v.speling) })}</figcaption>
            </figure>
          {/each}
        </div>

        {#if r.status !== "past-niet"}
          {@const lijst = aftekeningen(r)}
          {#if lijst.length > 0}
            <p class="sub">{t("afteken.titel")}</p>
            <ul class="afteken">
              {#each lijst as a, i (i)}
                {@const sleutel = `${r.papier.id}-${i}`}
                <li>
                  <span>{aftekenTitel(r, a, i, lijst.length)}</span>
                  <button class="klein" onclick={() => (open = open === sleutel ? null : sleutel)}>
                    {open === sleutel ? t("afteken.verberg") : t("afteken.bekijk")}
                  </button>
                  <button class="klein" onclick={() => bewaarAftekening(r, a, i, lijst.length)}>{t("afteken.opslaan")}</button>
                  {#if open === sleutel}
                    <div class="aftekening">{@html aftekenSvg(r, a, i, lijst.length)}</div>
                  {/if}
                </li>
              {/each}
            </ul>
          {/if}
        {/if}
      </div>
    {/each}
  </section>
</div>

<style>
  .papier {
    height: 100%;
    overflow-y: auto;
    padding: 1rem 1.25rem;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    font-size: 0.85rem;
  }
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #6b6358;
    margin: 0 0 0.5rem;
  }
  h3 {
    font-size: 0.9rem;
    margin: 0 0 0.3rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .soorten {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    margin-bottom: 0.5rem;
  }
  .soort,
  .resultaat {
    background: white;
    border: 1px solid #e2ddd3;
    padding: 0.6rem;
  }
  .resultaat + .resultaat {
    margin-top: 0.6rem;
  }
  .kop {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    margin-bottom: 0.4rem;
  }
  .kleur {
    width: 2rem;
    height: 1.6rem;
    padding: 0;
    border: 1px solid #cfc8ba;
  }
  .naam {
    flex: 1;
    font: inherit;
    padding: 0.2rem 0.35rem;
    border: 1px solid #cfc8ba;
    border-radius: 3px;
  }
  .vel {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    margin-bottom: 0.3rem;
    flex-wrap: wrap;
  }
  .vel :global(.veld) {
    grid-template-columns: 0 5rem 1.8rem;
    gap: 0.2rem;
  }
  .label {
    color: #666;
  }
  .aantal input {
    width: 3rem;
    font: inherit;
  }
  button.klein {
    font-size: 0.75rem;
    padding: 0.15rem 0.45rem;
  }
  .geen,
  .noot,
  .sub {
    color: #888;
    margin: 0.2rem 0;
    font-size: 0.8rem;
  }
  table.lagen {
    border-collapse: collapse;
  }
  .lagen th {
    text-align: left;
    font-weight: normal;
    color: #888;
    padding-right: 1rem;
  }
  .lagen td {
    padding: 0.15rem 1rem 0.15rem 0;
  }
  .vast {
    color: #888;
  }
  .stip {
    width: 0.8rem;
    height: 0.8rem;
    border-radius: 50%;
    border: 1px solid #aaa;
    display: inline-block;
  }
  .status {
    font-size: 0.75rem;
    font-weight: normal;
    padding: 0.1rem 0.45rem;
    border-radius: 999px;
    background: #eee;
  }
  .status.past {
    background: #e2f2e2;
    color: #245c24;
  }
  .status.krap {
    background: #fff1d6;
    color: #8a5a00;
  }
  .status.past-niet {
    background: #fbe3e0;
    color: #8a2218;
  }
  .keuzes {
    margin: 0.2rem 0;
    padding-left: 1.1rem;
  }
  .maat {
    color: #888;
    margin-left: 0.4rem;
  }
  .reden,
  .alternatief {
    margin: 0.15rem 0;
  }
  .alternatief {
    color: #555;
  }
  .vellen {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 0.5rem;
  }
  figure {
    margin: 0;
  }
  figure svg {
    display: block;
    max-width: 100%;
    height: auto;
  }
  .afteken {
    list-style: none;
    padding: 0;
    margin: 0.2rem 0;
  }
  .afteken li {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
    margin-bottom: 0.3rem;
  }
  .aftekening {
    flex-basis: 100%;
    border: 1px solid #e2ddd3;
  }
  .aftekening :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  figcaption {
    font-size: 0.75rem;
    color: #666;
    margin-top: 0.2rem;
  }
</style>
