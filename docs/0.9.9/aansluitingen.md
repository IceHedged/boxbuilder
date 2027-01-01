# De aansluitingen van een vorm (stap F1)

Een vorm is een basis met een eigen opbouw: de zwenkdoos, de ladetoren, de toren. De gedeelde code kent de vormen niet bij naam. Zij vraagt het register.

## Het register heeft drie lagen

Eén register dat elke vorm helemaal inleest, geeft een kring: `rompen.ts` → register → de regels van een vorm → `rompen.ts`. ST6 verbiedt dat. Daarom leest elke laag alleen het bestand van de vorm dat bij die laag hoort.

| Laag | Register | Leest per vorm | Wie roept haar aan |
| --- | --- | --- | --- |
| licht | `kern/contract/vormen.ts` | `index.ts` | alles, ook `rompen.ts` en `ui/namen.ts` |
| regels | `kern/contract/vormen-regels.ts` | `regels.ts`, `beeld.ts` | `bouw.ts`, `gereedschap.ts`, `plaats.ts`, `romp-bediening.ts` |
| handleiding | `kern/contract/vormen-handleiding.ts` | `handleiding.ts` | `samenvoegen.ts`, `greep.ts`, `stappen.ts` |
| paneel | `ui/studio/vormpanelen.ts` | `paneel.svelte` | `Modulairpaneel.svelte` |

Elke aansluiting is optioneel. Ontbreekt zij, dan doet de gedeelde code wat zij voor een doos zonder vorm doet.

## Per aansluiting

De regels van de zwenkdoos, de ladetoren en de toren zijn geteld op `bea8ebdd` met `tests/structuur.json` (code zonder commentaar).

| # | Plaatsen | Wat de vertakking doet | Functies |
| --- | --- | --- | --- |
| H1 `rompen` | `rompen.ts`, `romp-los.ts`, `romp-bediening.ts`, `sier.ts` | de namen van de rompen; de eigen maat van een zwenkbak of torenbak; de matrix van een romp; vanaf 0.9.12 (27.35, eisen en aanbod) per romp: de dichte wanden, de wanden aan een naad, waar geen etiketvak kan, of er iets op de rand staat, en de soort | `rompNamen`, `eigenMaat`, `rompPlaatsen`, `dichteWanden`, `naadWanden`, `etiketBedekt`, `ietsOpRand`, `soortSleutel`, `grondplaat` (waar de voetjes staan), `gelijkeInhoud` (rompen met altijd dezelfde inhoud); `eigenMaat` geeft ook `wandenDoor` (licht) |
| H2 `bouw` | `bouw.ts`, `plaats.ts`, `toren.ts` (`basisWissel`) | de vorm bouwen; het bouwplan; hoe hoog iets mag stijgen; wisselen naar deze basis | `bouw`, `bouwplan`, `plafond`, `wissel` (regels) |
| H3 `gereedschap` | `gereedschap.ts` | het eigen gereedschap; een nieuwe fout weigert; een andere remedie | `gereedschap`, `fouten` (regels) |
| H4 `beweging` | `botsing-baan.ts`, `schuiven.ts` | de bakken die ook dicht gebruikt worden; de grootste hoek; de naam van een schuif | `zwenkendeBakken`, `maxHoek`, `rompVanScharnier`, `schuifNaam` (licht) |
| H5 `stappen` | `handleiding.ts`, `stappen.ts` | eigen bouwstap, eigen hulpmiddelen; vanaf 0.9.12 ook: stappen toevoegen, verplaatsen of weglaten, de splitpennen per samenvoeging, de notities bij een romp, de losse doos van een romp | `lagenUitleg`, `gaten`, `stappen`, `stapNodig`, `splitpen(r, samenvoeging)`, `rompNotities`, `groepNaam`, `rompVanBlok`, `werkBij`, `opKop`, `schaalVlak`, `codesMeten` (licht); `losseDoos` (regels); de velden `opRand`, `vormstap`, `Hulpmiddel.regel` |
| H5b `boorgaten` | `cricut/verzamelen.ts`, `pdf/handleiding.ts` (aftekentekening, print 1:1) | vanaf 0.9.12 (27.35, BO8): per code van een kartondeel de boorgaten van één exemplaar | `boorgaten` (licht) |
| H6 `recepten` | `samenvoegen.ts`, `greep.ts`, `overig.ts`, `sier.ts`, `recept.ts`, `bekleden/index.ts` | de beelden van een samenvoeging; de koppen van de splitpennen; elk deel één keer op tafel | `samen` (geeft zij niets terug, dan gelden de gedeelde beelden), `greep` (handleiding); `koppen` (regels); `eenKeerOpTafel` (licht) |
| H7 `namen` | `rompnamen.ts`, `ui/namen.ts`, `romp-bediening.ts` | de naam van een romp, van gelijke rompen, en van de letters achter een code | `rompNaam`, `gelijkeRompen`, `letters` (licht) |
| H8 `openStand` | `pdf/handleiding.ts`, `overig.ts` | de open stand op het voorblad en in "Klaar" | `openStand` (licht) |
| H9 `paneel` | `Modulairpaneel.svelte`, `romp-bediening.ts` (`basisInvoer`) | de velden van de basis | `paneel.svelte`, `invoer` (regels); vanaf 0.9.12 het venster Opbouw: `OPBOUWPANELEN` in `ui/studio/vormpanelen.ts` |
| H11 `opbouw` (0.9.12) | `Vakkenpaneel.svelte`, `plaats.ts`, `botsing-baan.ts`, `schuiven.ts`, `BoxApp.svelte`, `eigen-romp.ts` | de grenzen van een vak per romp; wat eerst open moet; de romp van een schuif; een nieuw ontwerp van de kaart; een romp bewaren als eigen module | `vakregels`, `eerstOpen`, `schuifRomp`, `nieuweKaart`, `bewaarRomp` |
| H10 `voorbeelden` | `voorbeeld-vormen.ts`, `voorbeeld-rompen.ts` | de gegevens van de voorbeeldkaart | gewone import uit `vormen/<naam>/voorbeelden.ts` |

Eén veld is geen functie van een vorm, maar een optie in de gedeelde gegevens:

- `LinnenScharnier.vast` (0.9.12, FA36): een strook linnen die niet draait. Zij staat in dezelfde lijst als de scharnieren (3D, stuklijst, handleiding); alleen haar tekst in 3D is anders, en "Nodig" noemt haar platen niet. Ontbreekt: een scharnier, zoals altijd. Haar vlak (`scharnier.hoek`, `scharnier.hoek2` …) is linnen tot de gebruiker iets anders kiest, ook zonder eigen laag (`kern/bekleding/vaste-stroken.ts`, gebruikt door `laagVoor`).

Eén functie dekt niet altijd alle drie de vormen. Dan staan er twee: `eigenMaat` geldt voor de zwenkbak en de torenbak, `maxHoek` alleen voor de ladetoren.

Wat niet verhuist: de toren deelt `templates/bakkentoren.ts`, `inHelften` en `torenOpen` met de oude kaart Bakkentoren. Die code is van een oude kaart en blijft op haar plaats (hoofdstuk 3 van het plan).
