<script lang="ts">
  // H13, SG4–SG6 (plan 0.5, Y4): paneel "Sluiting": de plaats van elke sluiting en elk lusje, met een slotje als
  // de plaats versleept (vastgezet) is; "Automatisch" = terug naar S3 (of het midden van het front).
  import { staat } from "./staat.svelte";
  import { getal } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import { templateInfo, type TemplateResultaat } from "../kern/templates";
  import { PEN } from "../kern/bouwstenen/sluiting";
  import Keuzelijst from "../../gedeeld/ui/raam/Keuzelijst.svelte";
  import { MAGNEET_LIJST, magneetVan, sleepMagneet } from "../kern/bouwstenen/magneet";
  import type { Magneet, Sluiting } from "../kern/ontwerp";

  let { resultaat, symmetrie = $bindable(true) }: { resultaat: TemplateResultaat; symmetrie?: boolean } = $props();

  const o = $derived(staat.ontwerp);
  const g = (w: number) => getal(taal.huidig, Math.round(w * 10) / 10);
  const s = $derived(resultaat.sluiting);
  const lades = $derived((resultaat.lades ?? []).filter((l) => l.id !== "deksel"));

  // SP3, SP4 (plan 0.8.2, C): keuze "Pen en lus" / "Geen sluitpennen" als de template dat aangeeft (O4)
  const keuze = $derived(!!templateInfo(o.template).sluitingKeuze);
  const geen = $derived(o.sluiting?.aantal === 0);
  function zetGeen(aan: boolean) {
    if (aan) {
      // SP4: aantal 0, geen versleepte plaatsen
      o.sluiting = { ...(o.sluiting ?? { penLengte: PEN.lengte }), aantal: 0 };
      delete o.sluiting.posities;
    } else {
      o.sluiting = { ...(o.sluiting ?? { penLengte: PEN.lengte }), aantal: "auto" };
    }
  }

  function automatisch() {
    if (o.sluiting) delete o.sluiting.posities;
  }

  // H28 (bouwplan 0.8.5, MM10): de magneetsluiting van de Magneetdoos. Pen en lus op de Magneetdoos hoort niet bij 0.8.5.
  // MG17, MU40 (bouwplan 0.8.7): ook de modulaire doos met de basis Magneetdoos (de sluiting gaat mee naar de basis)
  const magneetdoos = $derived(o.template === "magneetdoos" || (o.template === "modulair" && o.modulair?.basis === "magneet"));
  const m = $derived(resultaat.magneet);
  const soort = $derived(o.sluiting?.soort ?? "magneet");
  const basis = (): Sluiting => ({ ...(o.sluiting ?? { aantal: "auto", penLengte: PEN.lengte }) });
  // MG1: de soort; "geen" bewaart de magneet en de plaatsen niet weg
  function zetSoort(x: "magneet" | "geen") {
    o.sluiting = { ...basis(), soort: x };
  }
  function zetMagneet(deel: Partial<Magneet>, losVanPlaats = false) {
    const nieuw: Magneet = { ...magneetVan(o.sluiting), ...deel };
    // MG13: een andere magneet of een ander aantal paren: terug naar automatisch
    if (losVanPlaats) delete nieuw.plaatsen;
    o.sluiting = { ...basis(), soort: "magneet", magneet: nieuw };
  }
  // MG4: de keuzelijst
  const lijstNaam = (x: Pick<Magneet, "vorm" | "l" | "b" | "d">) => `${t(`magneet.vorm.${x.vorm}`)} ${x.vorm === "schijf" ? `Ø ${g(x.l)} × ${g(x.d)}` : `${g(x.l)} × ${g(x.b)} × ${g(x.d)}`}`;
  const gekozen = $derived(m ? MAGNEET_LIJST.findIndex((x) => x.vorm === m.vorm && x.l === m.l && x.b === m.b && x.d === m.d) : -1);
  function zetAantal(waarde: string) {
    const s2: Sluiting = { ...basis(), soort: "magneet", aantal: waarde === "auto" ? "auto" : Number(waarde) };
    if (s2.magneet) {
      s2.magneet = { ...s2.magneet };
      delete s2.magneet.plaatsen;
    }
    o.sluiting = s2;
  }
  // MG12: een getypte plaats is vastgezet; de kern bewaakt de grenzen (MG6) en de symmetrie
  function zetPlaats(i: number, as: "x" | "y", waarde: number) {
    if (!m || !Number.isFinite(waarde)) return;
    const doel = { ...m.plaatsen[i]!, [as]: waarde };
    zetMagneet({ plaatsen: sleepMagneet(m.plaatsen, i, doel, m.grenzen, { symmetrie: m.symmetrisch, fijn: true }) });
  }
  function lusjeAutomatisch(id: string) {
    if (!o.lusjes) return;
    delete o.lusjes[id];
    if (Object.keys(o.lusjes).length === 0) delete o.lusjes;
  }
</script>

{#if s || keuze || magneetdoos || Object.keys(o.lusjes ?? {}).length > 0}
  <section class="sluiting" data-testid="sluitingpaneel">
    <h2>{t("sluitingpaneel.titel")}</h2>
    {#if keuze}
      <div class="keuze" role="radiogroup" aria-label={t("sluitingpaneel.titel")}>
        <label class="vink"><input type="radio" name="sluiting-keuze" checked={!geen} onchange={() => zetGeen(false)} data-testid="sluiting-pen-en-lus" /> {t("sluitingpaneel.penEnLus")}</label>
        <label class="vink"><input type="radio" name="sluiting-keuze" checked={geen} onchange={() => zetGeen(true)} data-testid="sluiting-geen" /> {t("sluitingpaneel.geen")}</label>
      </div>
    {/if}
    {#if s}
      <p class="plaatsen" data-testid="sluiting-plaatsen">
        {#if s.vastgezet}<span data-tip={t("sluitingpaneel.vast")} data-testid="sluiting-slot">🔒</span>{/if}
        {t("sluitingpaneel.plaatsen")}: {s.posities.map(g).join(", ")} mm
      </p>
      <label class="vink"><input type="checkbox" bind:checked={symmetrie} /> {t("sluitingpaneel.symmetrie")}</label>
      {#if s.vastgezet}<button class="klein" onclick={automatisch}>{t("sluitingpaneel.automatisch")}</button>{/if}
      <p class="uitleg">{t("sluitingpaneel.uitleg")}</p>
    {/if}
    {#if magneetdoos}
      <!-- H28, MG1: soort; MG4: magneet; MG3: paar; MG12, MG13: plaats per paar; MG7: tussenlaag -->
      <div class="keuze" role="radiogroup" aria-label={t("sluitingpaneel.soort")}>
        <label class="vink"><input type="radio" name="sluiting-soort" checked={soort === "magneet"} onchange={() => zetSoort("magneet")} /> {t("sluitingpaneel.soortMagneet")}</label>
        <label class="vink"><input type="radio" name="sluiting-soort" checked={soort === "geen"} onchange={() => zetSoort("geen")} /> {t("sluitingpaneel.soortGeen")}</label>
      </div>
      {#if m}
        <div class="rij"><span>{t("sluitingpaneel.magneet")}</span>
          <Keuzelijst waarde={String(gekozen)} label={t("sluitingpaneel.magneet")} kies={(w) => { const x = MAGNEET_LIJST[Number(w)]; if (x) zetMagneet({ ...x }, true); }}
            opties={[...(gekozen < 0 ? [{ waarde: "-1", tekst: lijstNaam(m) }] : []), ...MAGNEET_LIJST.map((x, i) => ({ waarde: String(i), tekst: lijstNaam(x) }))]} />
        </div>
        <div class="rij"><span>{t("sluitingpaneel.paar")}</span>
          <Keuzelijst waarde={m.paar} label={t("sluitingpaneel.paar")} kies={(w) => zetMagneet({ paar: w as Magneet["paar"] })}
            opties={[{ waarde: "magneet", tekst: t("sluitingpaneel.paarMagneet") }, { waarde: "staal", tekst: t("sluitingpaneel.paarStaal") }]} />
        </div>
        <div class="rij"><span>{t("sluitingpaneel.aantalParen")}</span>
          <Keuzelijst waarde={String(o.sluiting?.aantal ?? "auto")} label={t("sluitingpaneel.aantalParen")} kies={zetAantal}
            opties={[{ waarde: "auto", tekst: t("sluitingpaneel.automatisch") }, ...[1, 2, 3].map((n) => ({ waarde: String(n), tekst: String(n) }))]} />
        </div>
        {#each m.plaatsen as p, i (i)}
          <div class="rij">
            <span>{#if m.vastgezet}<span data-tip={t("sluitingpaneel.vast")}>🔒</span>{/if} {t("sluitingpaneel.paarNr").replace("{n}", String(i + 1))}</span>
            <label>{t("sluitingpaneel.vanLinks")} <input type="number" step="1" value={p.x} onchange={(e) => zetPlaats(i, "x", e.currentTarget.valueAsNumber)} /></label>
            <label>{t("sluitingpaneel.hoogte")} <input type="number" step="1" value={p.y} onchange={(e) => zetPlaats(i, "y", e.currentTarget.valueAsNumber)} /></label>
          </div>
        {/each}
        <label class="vink"><input type="checkbox" checked={m.symmetrisch} onchange={(e) => zetMagneet({ symmetrisch: e.currentTarget.checked })} /> {t("sluitingpaneel.symmetrisch")}</label>
        {#if m.vastgezet}<button class="klein" onclick={() => zetMagneet({}, true)}>{t("sluitingpaneel.automatisch")}</button>{/if}
        <p class="plaatsen">{t("sluitingpaneel.tussenlaag")}: {g(m.tussenlaag)} mm</p>
        <p class="uitleg">{t("sluitingpaneel.uitlegMagneet")}</p>
      {/if}
    {/if}
    {#each lades.filter((l) => o.lusjes?.[l.id] !== undefined) as l (l.id)}
      <p class="plaatsen">🔒 {t("sluitingpaneel.lusje")} {l.id}: {g(o.lusjes![l.id]!)} mm
        <button class="klein" onclick={() => lusjeAutomatisch(l.id)}>{t("sluitingpaneel.automatisch")}</button></p>
    {/each}
  </section>
{/if}

<style>
  .sluiting {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    font-size: 0.85rem;
  }
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--inkt-55);
    margin: 0 0 0.2rem;
  }
  .plaatsen {
    margin: 0;
  }
  .uitleg {
    margin: 0;
    font-size: 0.75rem;
    color: var(--inkt-55);
  }
  .vink {
    font-size: 0.8rem;
    color: var(--inkt-70);
  }
  .keuze {
    display: flex;
    gap: 0.8rem;
  }
  .rij {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.8rem;
  }
  .rij input[type="number"] {
    width: 4.2rem;
  }
  .klein {
    font-size: 0.75rem;
    align-self: flex-start;
  }
</style>
