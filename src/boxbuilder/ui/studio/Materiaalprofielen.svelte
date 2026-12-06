<script lang="ts">
  // Bouwplan 0.8.4, MP6: Bekleden › Materiaalprofielen…: lijst, nieuw, hernoemen, dupliceren, verwijderen,
  // standaard voor nieuwe ontwerpen. De waarden zelf zet je in Eigenschappen › Materiaal (Profiel bijwerken).
  import Dialoog from "../../../gedeeld/ui/raam/Dialoog.svelte";
  import Knop from "../../../gedeeld/ui/raam/Knop.svelte";
  import { staat } from "../staat.svelte";
  import { profielen, voegToe, hernoem, verwijder, zetStandaard } from "../materiaalprofielen.svelte";
  import { standaardProfiel } from "../../kern/materiaalprofiel";
  import { getal } from "../../../i18n";
  import { taal, t } from "../../../i18n/taal.svelte";

  let { sluit }: { sluit: () => void } = $props();
  const g = (w: number) => getal(taal.huidig, w);

  function nieuwProfiel() {
    voegToe({ ...standaardProfiel(taal.huidig), naam: t("bb.profiel.nieuwNaam") });
  }
  function hernoemProfiel(oud: string, nieuw: string) {
    const naam = hernoem(oud, nieuw);
    // het ontwerp dat dit profiel gebruikt, volgt de nieuwe naam
    if (naam && staat.ontwerp.materiaalprofiel === oud) staat.ontwerp.materiaalprofiel = naam;
  }
</script>

<Dialoog titel={t("bb.profiel.beheer")} {sluit} breedte={560}>
  <ul class="lijst">
    {#each profielen.lijst as p (p)}
      <li data-profiel={p.naam}>
        <input type="radio" name="standaardprofiel" aria-label={t("bb.profiel.standaard")} data-tip={t("bb.profiel.standaard")}
          checked={profielen.standaard === p.naam} onchange={() => zetStandaard(p.naam)} />
        <input class="naam" type="text" aria-label={t("bb.profiel.naam")} value={p.naam} onchange={(e) => hernoemProfiel(p.naam, e.currentTarget.value)} />
        <span class="waarden">{g(p.t)} · {g(p.l)} · {g(p.sk)} · {g(p.o)} · {g(p.f)} · {t(`inst.binnenbodem.${p.binnenbodem}`)}{#if p.pas} · {t("bb.profiel.pas")} {g(p.pas.losseBak)} / {g(p.pas.schuifbak)} / {g(p.pas.bovenrand)}{/if}</span>
        <Knop icoon="copy" tip={t("bb.profiel.dupliceren")} maat={24} icoonMaat={16} onclick={() => voegToe({ ...p })} />
        <Knop icoon="delete" tip={t("bb.profiel.verwijderen")} maat={24} icoonMaat={16} grijs={profielen.lijst.length < 2 ? t("bb.profiel.laatste") : null} onclick={() => verwijder(p.naam)} />
      </li>
    {/each}
  </ul>
  <p class="uitleg">{t("bb.profiel.uitleg")}</p>
  <button type="button" class="nieuw" onclick={nieuwProfiel}>{t("bb.profiel.nieuw")}</button>
</Dialoog>

<style>
  .lijst {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  li {
    display: grid;
    grid-template-columns: 20px 160px 1fr 24px 24px;
    align-items: center;
    gap: 6px;
  }
  .naam {
    font: inherit;
    height: 24px;
    border: 1px solid var(--rand);
    border-radius: 2px;
    padding: 0 4px;
    background: var(--papier);
    color: inherit;
  }
  .waarden {
    color: var(--inkt-70);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .uitleg {
    color: var(--inkt-70);
    font-size: 12px;
  }
  .nieuw {
    font: inherit;
    height: 28px;
    padding: 0 12px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: var(--papier);
    color: inherit;
  }
</style>
