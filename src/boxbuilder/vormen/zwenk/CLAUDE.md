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
| `zones.ts` | de maten en de plaats van elke romp, uit haar ouder en haar zone; `onthoud` en `zoekdoos`: dezelfde maten één keer rekenen |
| `afleiding.ts` | per romp: dichte wanden, naad, etiket, iets op de rand, soort |
| `koppeling/ketting.ts` | de armen van één romp aan een armstel ketting |
| `koppeling/armplaats.ts` | meer lagen: de verschuiving van een armstel in de wand van een bak, en de armen verder naar buiten (AK3, AK4) |
| `eronder.ts` | "Zet eronder": een ladevak of een ladekast onder de doos, weer weg, en haar grondplaat voor de voetjes (licht) |
| `koppeling/onder.ts` | die romp bouwen, op negatieve y (de doos blijft op y = 0) |
| `koppeling/trap.ts` | de maten, de strips en de stopnokken van een armstel trap (zonder ontwerp) |
| `trap-regels.ts`, `trap-bouw.ts` | de trappen van een ontwerp en hun weigeringen; de trappen in het geheel (plan, karton, bekleding) |
| `schaal.ts` | de kap: de maten, de weigeringen, het karton, 3D, de bekleding, de sluiting en het handvat (SA1–SA6); onder een kap staat op de doos alleen een trap (FA32) |
| `onder-kap.ts` | FA25: wat in de doos in de baan van de strips van een trap onder een kap staat |
| `koppeling/scharnier.ts` | het linnen scharnier van een schaal en de open hoek tot op de tafel (KL4, SA3) |
| `namen.ts` | de letters achter de codes en de naam van elke romp (licht) |
| `boorgaten.ts` | de boorgaten per kartondeel, uit de draaipunten (licht) |
| `modules.ts` | het handvatschot en de klep met klepstop in een romp van de opbouw |
| `controles.ts` | pas, baan, volgorde, kantelen, de kaders van het armstel en het been |
| `kantel-remedie.ts` | welke remedie het kantelen echt oplost: een langere doos of minder lagen (KA1) |
| `voorbeeld-opbouw.ts` | de voorbeelden met een eigen opbouw (doos 6, doos 2, …); de zes sjablonen zijn die zonder het proefstuk (FA37) |
| `splitpennen.ts` | de splitpennen en het gereedschap per armstel |
| `stapnotities.ts` | "Let op" bij een stap: de code op elk deel, het paar gaten, de vulringen, de omslag, het kantelen |
| `bouwhulp.ts` | na het bouwen: de knijpers in de stuklijst, de voetjes vóór de doos op haar onderstel |
| `handvatnotities.ts` | "Let op" bij een romp met een handvatschot: het vel, het gewicht, het tillen (FA33, KL1) |
| `hoeklinnen.ts`, `hoekstap.ts`, `handleiding-hoek.ts` | FA36: de stroken linnen onder een vaste bak met een handvat: de maten, of de hoek vrij is en waarvan de stroken zijn (alleen linnen draagt mee); de stap (licht); haar beelden |
| `rompnotities.ts` | de notitie bij een romp na haar montage |
| `aansluiting.ts` | de aansluitingen op bouwen, gereedschap en invoer |
| `beeld.ts` | wat er in 3D onder een open zwenkbak stopt |
| `handleiding.ts` | de beelden: gaten aftekenen, armen, bakken |
| `boorstap.ts`, `handleiding-boren.ts` | de werkwijze boren: de volgorde, de stap "Gaten boren" en haar beelden |
| `handleiding-gereedschap.ts` | de beelden van splitpen, boor en priem |
| `handleiding-pennen.ts` | de splitpennen in de beelden: de benen, de doorsnede, de draaipunten |
| `handleiding-trap.ts` | de beelden van de trap: de stopnokken, de strips en elk bakje |
| `kapstappen.ts` | de stappen van de kap en van een trap onder een kap: volgorde, uitleg, notities (licht) |
| `handleiding-kap.ts` | de beelden van de kap: het linnen, de sluiting, de kap op de doos, het handvat |
| `handleiding-trap-binnen.ts` | de beelden van een trap onder een kap: de nokken en de strips binnen in de doos |
| `handleiding-rand.ts` | het lijmbeeld van een vaste romp op de rand, met de maten (KL1) |
| `handleiding-gaten.ts` | gaten aftekenen en prikken bij een trap en bij een wand met twee paar gaten |
| `handleiding-bij.ts` | wat de losse doos van een romp niet weet: de boorgaten bij het bouwen, een klep in een bak die al hangt |
| `handleiding-beweging.ts` | de laatste stap: de beweging controleren |
| `opbouw-bediening.ts`, `opbouw-romp.ts` | de zuivere bewerkingen van het venster Opbouw |
| `opbouw-handvat.ts` | FA22: het handvat langs de lange of de korte zijde: de indeling draait mee |
| `handvat-vraag.ts` | wat vervalt bij dat draaien: de app vraagt dat eerst |
| `vakregels.ts` | FA23: de verhouding van een vak in een romp op de rand: 1 : 10 (licht) |
| `opbouw-lagen.ts` | de bediening van meer lagen, de romp onder de doos en de trap; de vrije plaatsen voor 3D |
| `opbouw-kap.ts`, `KapBediening.svelte` | de bediening van de kap: erop en eraf, de hoogte, de hoek, de sluiting, het handvat |
| `KantelBediening.svelte` | KA4: de marge, het gewicht van het karton en de lading van het kantelen, ingeklapt |
| `OpbouwBediening.svelte`, `RompBediening.svelte` | het venster Opbouw: de rompen, en de eigenschappen van één romp |
| `SjablonenScherm.svelte`, `sjabloonmodel.ts` | FA37: het scherm Sjablonen: zes beelden in 3D met de kaart van het hoofdmenu; hun modellen, één keer gerekend |
| `romp-module.ts`, `RompModule.svelte` | MO6: een romp als eigen module bewaren en weer plaatsen; een plaats kiezen in het venster Opbouw |
| `voorbeelden.ts` | de kaart Zwenkdoos en het kale voorbeeld |
| `paneel.svelte` | de velden in Eigenschappen › Basisdoos |

Het contract staat in `kern/contract/vorm.ts`. Buiten deze map staat de naam van de vorm niet in de code (ST3).

## Controle

```bash
npm run controle -- zwenk
```
