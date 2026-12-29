# Bound – werkafspraken

Bound is een Windows-app (Tauri 2, Svelte 5, TypeScript strict) voor boekbinders, met twee modules:

- **Boxbuilder 3D Suite** (`src/boxbuilder/`): van een doosontwerp naar karton, papier, tekeningen en een bouwhandleiding (PDF).
- **StabApp Studio** (`src/stab/`): Japanse steekbinding: patronen, sjablonen, reeksen en handleidingen.

## Taal

- Antwoord in eenvoudig Nederlands. Een rapport heeft ten hoogste 15 regels.
- Namen in de code zijn Nederlands (`kern`, `teken`, `vertaal`).
- Elke tekst in de app en de PDF komt uit `src/i18n/nl.json` en `src/i18n/en.json`, met dezelfde sleutels.

## Kaart van de mappen

```
src/boxbuilder/kern/            maten, regels, uitslagen, stappen (geen DOM)
src/boxbuilder/kern/contract/   het contract en het register van de vormen
src/boxbuilder/vormen/<naam>/   zwenk, ladetoren, toren: elk met een eigen CLAUDE.md
src/boxbuilder/teken/ pdf/ drie-d/ ui/   SVG, PDF, Three.js, schermen
src/stab/kern|teken|pdf|ui/     steekbinding
src/start/ gedeeld/ koppeling/ i18n/     startvenster, thema en letters, boek naar doos, teksten
tests/vormen/<naam>/            de tests van één vorm; tests/stab/: steekbinding
tests/gouden/                   de basislijn van de meetlat
```

Zoek eerst in `docs/kaart.md` (per vorm en module: bron, tests, regels) en `docs/regels-index.md` (het regelboek per paragraaf, met regelnummers). Lees nooit het hele regelboek.

## Bronnen

- `docs/Boxbuilder – bekleedregels kartonnage.md` (het regelboek) is de bron voor elke regel, maat en formule. Wijkt de code af, dan is het regelboek juist. Onduidelijk of tegenstrijdig: melden en een voorstel doen.
- Open punten: `docs/open.md`. Oude beelden en proeven: bij de tag `v0.9.8` (`docs/archief.md`).

## Vaste regels

1. **De meetlat beslist.** Na elke commit die `src/boxbuilder/` raakt, is `npm run meetlat:klein` gelijk, behalve waar de opdracht een andere uitvoer vraagt.
2. **De basislijn (`tests/gouden/`) verandert alleen** in een eigen commit, na akkoord van de gebruiker op het verschil (procedure `meetlat`).
3. **Verplaatsen en veranderen zijn aparte commits.** Een commit die code verplaatst, verandert geen getal, formule, tekst of volgorde.
4. **Geen test weg, overgeslagen of zachter.** Een verwachte waarde verandert alleen als de opdracht dat vraagt; noem haar dan in het rapport.
5. De naam van een vorm staat alleen in haar eigen map (`tests/structuur.test.ts`).

## Regels voor de code

- De rekenkern krijgt een ontwerp (JSON) en geeft gegevens terug. Geen bijwerkingen, geen DOM. Alle maten in mm.
- Intern exact rekenen; afronden op één plaats, aan het eind (H1.1).
- Elke regel uit het regelboek krijgt een verwijzing in de code (`// H3: flap stopt 1 mm onder de omslagvouw`) en een test.

## Opdrachten

```
npm run controle -- zwenk     één vorm: haar tests, de structuur en meetlat:klein
npm run controle:snel         typecontrole, npm test, meetlat:klein (zoals GitHub bij een pull request)
npm run controle:volledig     alles, ook de zware tests, de matrix en de hele meetlat
npm run tauri dev             de app starten
```

De knop "Run workflow" in GitHub draait alles op Linux en Windows en maakt de .msi.

## Drie maten van werk (`docs/werkwijze.md`)

- **Klein** (één onderdeel, geen nieuwe regel): meteen doen. Controle: `controle -- <onderdeel>` en `controle:snel`.
- **Middel** (een nieuwe module of regel): kort plan van één bladzijde, één stop voor vragen. Controle: `controle:volledig`.
- **Groot** (een nieuwe vorm of een andere opbouw): plan met fasen, ten hoogste vijf vragen per stop.

## Afspraken uit de oude plannen (CW)

- **CW1** `npm test` duurt lokaal ten hoogste 45 s; een test van meer dan 1 s heet `….zwaar.test.ts`.
- **CW2** Steekbinding: elke regel uit `SKILL.md` heeft een verwijzing in de code en een test. `src/stab/kern` is de enige bron; de referentie staat in `tests/stab/referentie/`.
- **CW3** Geen byte-gelijke PDF's: vergelijk inhoud (gaten, lijnen, teksten, maten) en beeld.
- **CW4** Een andere tekst of tekening werkt de snapshot bij; noem hem in `CHANGELOG.md`.
- **CW5** Stop alleen voor een onduidelijke regel, een referentie die niet klopt, of een keuze van de gebruiker.
- **CW6** De .msi komt uit GitHub, niet lokaal.
- **CW7** Geen nieuwe bibliotheek zonder reden in `CHANGELOG.md`. Neem niets over van de generator van StabApp (latticegen, Training).
