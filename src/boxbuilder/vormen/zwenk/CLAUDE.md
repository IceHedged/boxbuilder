# De vorm zwenkdoos

Een doos (invoer Li, Wi, Hi) met twee bakken erop, links en rechts. Elke bak hangt aan 4 armen met splitpennen en zwenkt over een boog naar buiten. In de code heet de basis `zwenk`.

## Regelboek

Hoofdstuk 27.31, regels ZN1 tot en met ZN4, met RP1, RP3, RP5 en RP6 voor dozen met meer rompen. De opbouw (een boom van rompen met koppelingen): 27.35. Zoek de regelnummers van het bestand op in `docs/regels-index.md` en lees alleen dat stuk.

## Bestanden

| Bestand | Inhoud |
| --- | --- |
| `index.ts` | de lichte aansluitingen: rompen, namen, open stand, meldingen |
| `regels.ts` | het bouwen van de zwenkdoos en haar standen; voert de drie bestanden hieronder door |
| `armstel.ts` | de maten van de bakken en de armen, de splitpen, de koppen in 3D |
| `fouten.ts` | de weigeringen en de melding van de losse bak |
| `bouwplan.ts` | de onderdelen en de samenvoegingen |
| `opbouw.ts` | de boom van rompen: de typen, de standaard, lezen en wijzigen (27.35) |
| `zones.ts` | de maten en de plaats van elke romp, uit haar ouder en haar zone |
| `afleiding.ts` | per romp: dichte wanden, naad, etiket, iets op de rand, soort |
| `koppeling/ketting.ts` | de armen van één romp aan een armstel ketting |
| `aansluiting.ts` | de aansluitingen op bouwen, gereedschap en invoer |
| `beeld.ts` | wat er in 3D onder een open zwenkbak stopt |
| `handleiding.ts` | de beelden: gaten aftekenen, armen, bakken |
| `voorbeelden.ts` | de kaart Zwenkdoos en het kale voorbeeld |
| `paneel.svelte` | de velden in Eigenschappen › Basisdoos |

Het contract staat in `kern/contract/vorm.ts`. Buiten deze map staat de naam van de vorm niet in de code (ST3).

## Controle

```bash
npm run controle -- zwenk
```
