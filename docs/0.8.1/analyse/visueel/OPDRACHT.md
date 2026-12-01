# Visuele controle van de handleidingen (analyse 0.8.1) – opdracht voor een lezer

Je controleert tekeningen uit een bouwhandleiding voor kartonnage (dozen van grijsbord, bekleed met papier en linnen).
De handleiding is voor een beginner. Elk **beeld** toont één handeling en heeft één zin. Jij zoekt elke fout in elk beeld.
Dit is alleen kijken en opschrijven. Verander geen code en geen andere bestanden dan jouw eigen uitvoerbestand.

Werkmap: `C:\Users\Gebruiker\boxbuilder.dev\boxbuilder`. Alle paden hieronder zijn relatief aan `docs/0.8.1/analyse/`.

## Bestanden

| Pad | Inhoud |
| --- | --- |
| `kijklijst.json` | Per geval: `groep` (1, 2 of 3), `png` (de beelden die je op volle grootte moet beoordelen), `basis` (het standaardgeval), `anders` (de stappen die anders zijn dan in het standaardgeval). |
| `index/<geval>.json` | Per beeld: `id` (bijv. "7b"), `stap`, `kop`, `soort` (de handeling), `zin`. Bovenaan: opties, maten, `exportFout`. |
| `stap/<geval>/<nn>.png` | Eén blad per stap: alle beelden van die stap naast elkaar, met de zin onder elk beeld. **Begin hier.** |
| `png/<geval>/<beeld>.png` | Eén beeld, 1600 px breed, met de zin. Open dit bij elke twijfel en bij elke fout die je meldt. |
| `contact/<geval>.png` | Alle beelden van een geval klein op één blad. |
| `beeldmodel/<geval>/<beeld>.json` | De gegevens van het beeld (delen met rol actie/gastheer/rest, papier, pijlen, maten, lijm, loep, camera). Lees dit alleen als je wilt weten wat de tekening had moeten tonen. |
| `controle/<geval>.csv` | Wat de automatische controle al vond (geval, stap, beeld, test, waarde, grens). Gebruik dit als aanwijzing; controleer het met je ogen. |

## Werkwijze per geval

- **Groep 1** (standaardkaart of fixture): bekijk elk stapblad. Beoordeel elk beeld. Open het PNG van elk beeld waar je een fout ziet of twijfelt.
- **Groep 2** (een optie): bekijk de stapbladen van de stappen in `anders` zoals bij groep 1. Bekijk daarna het contactblad voor de rest. Meld daar alleen een fout die het standaardgeval niet heeft.
- **Groep 3** (klein, groot, export van de gebruiker): bekijk het contactblad. Open een stapblad of een PNG bij twijfel. Meld alleen een fout die door de maat komt (bijv. te klein, delen over elkaar, loep fout, tekst over tekst) of die het standaardgeval niet heeft.

Meld een fout die in het standaardgeval én in een optiegeval gelijk is, alleen bij het standaardgeval.

## Vragen per beeld

1. Welk deel moet ik pakken of bewerken? Is dat deel te zien, met een oranje contour (de actiekleur; soms blauw of roze als het papier oranje is)?
2. Welke handeling? Past de pijl of het symbool bij de handeling in de zin?
3. Welke plaats? Is te zien waar het deel komt (richtlijnen, maat, doelvak)?
4. Welke kant is boven? Klopt de oriëntatiekubus linksonder (B = boven, V = voor)?
5. Waar komt de lijm? Lijm is een groene arcering. Staat zij op het juiste vlak? Ontbreekt zij bij een zin met "lijm" of "smeer"?
6. Klopt de zin met het beeld? Noemt de zin een deel, een maat of een richting die het beeld niet toont, of andersom?
7. Ontbreekt een deel dat er moet zijn? Verdwijnt papier of linnen dat in een eerdere stap geplakt is?
8. Zweeft een deel of een vel in de lucht? Snijdt een deel of een vel door een ander deel?
9. Klopt de tekenvolgorde? Ligt iets vóór wat erachter hoort, of andersom?
10. Is het beeld groot genoeg? Is de tekening klein in een groot leeg kader? Is tekst leesbaar? Staat tekst over tekst?
11. Klopt de loep (de ronde vergroting)? Toont zij het detail waar de handeling over gaat, met de maat op de juiste plaats?
12. Is de volgorde van de beelden in de stap logisch? Verandert elk beeld iets ten opzichte van het vorige? Ontbreekt een handeling tussen twee beelden?
13. Is de handeling zo uit te voeren? Kan het deel fysiek op die plaats komen langs die weg?

## Beeldtaal (wat goed is)

- Vulkleur = materiaal. Karton is grijs. Papier en linnen hebben hun eigen kleur, in elke stap na het plakken. Linnen heeft een weefselpatroon. Papier dat op karton lijkt, heeft stippen.
- Contour in de actiekleur = het deel dat nu beweegt of bewerkt wordt. Pijlen hebben dezelfde kleur.
- Groene arcering = lijm, alleen op het vlak waar de lezer lijm aanbrengt.
- Een geest (doorzichtig deel met een dunne grijze lijn) staat voor iets wat anders de handeling verbergt. Het actiedeel is nooit een geest. Rechtsboven staat dan een oog.
- De camera kijkt altijd van boven. Moet de lezer aan de onderkant werken, dan is er een beeld "Draai om".
- Pijlen: recht = verplaatsen; boog = vouwen of klappen; zigzag = aandrukken; ronde pijl = omdraaien. Een pijl begint aan het actiedeel en eindigt op het doel.
- Richtlijnen: dunne streeplijnen van de hoeken van het actiedeel naar zijn plaats.
- Eerste beeld van een bekleedstap: het vel plat op de tafel, met lijm. Daarna het werkstuk op het vel, daarna vouwen per paneel.
- Binnen bekleden: het vel losjes in de bak, dan bodem, lange wanden, korte wanden aandrukken.
- Scharnierstrook: een strook linnen over de spleet tussen twee platen, met de maat (meestal 10 · spleet · 10).
- Eén zin per beeld: gebiedende wijs, ten hoogste 15 woorden, geen interne namen (zoals `bak2`, `helftA.buiten`, `{rol}`).

## Kartonnage (voor de vraag "klopt de constructie?")

Je hoeft de bouwvolgorde niet te keuren. Meld wel wat je opvalt, als soort `constructie`:
- een deel dat later moet draaien (klep, deksel, deur) maar in een bouwstap vast gelijmd wordt;
- een strook linnen die over papier gelijmd wordt terwijl het papier eroverheen hoort (of andersom), als de tekening dat laat zien;
- een vel dat niet de vorm heeft van het deel waar het op komt;
- een handeling op een plaats waar je niet meer bij kunt.

## Uitvoer

Schrijf één CSV-bestand: `docs/0.8.1/analyse/visueel/<naam>.csv` (de naam staat in jouw opdracht). UTF-8, met deze kop:

```
geval,stap,beeld,soort,ernst,wat_is_fout,wat_is_juist,zeker
```

- `beeld`: het id ("7b"). Is dezelfde fout in dezelfde vorm in meer beelden van één stap te zien: de ids met een puntkomma ("7b;7c;7d").
- `soort`: één van `plaatsing`, `kijkhoek`, `kleur`, `vouwreeks`, `scharnier`, `sluiting`, `tekenvolgorde`, `tekst`, `opmaak`, `constructie`.
  (`vouwreeks` = alles van bekleden: vel, panelen, vouwen, zweven, snijden door karton. `plaatsing` = een deel staat fout, beweegt fout of ontbreekt. `opmaak` = grootte, loep, schaal, labels over elkaar, symbolen.)
- `ernst`: 3 = de lezer kan de handeling niet uitvoeren of doet het fout; 2 = verwarrend, kost tijd; 1 = klein, slordig.
- `wat_is_fout`: wat je ziet, in één of twee korte zinnen. Noem de delen bij hun code op de tekening.
- `wat_is_juist`: wat het beeld had moeten tonen.
- `zeker`: `ja` als je het PNG op volle grootte hebt bekeken en zeker bent; `nee` als je twijfelt.
- Zet tekst met een komma tussen dubbele aanhalingstekens. Schrijf in het Nederlands, korte zinnen.

Eén regel per fout. Wees streng en precies: een beeld dat een beginner zonder twijfel begrijpt, krijgt geen regel. Verzin geen fout. Meld alleen wat je ziet.

Geef als antwoord aan mij: het pad van je bestand, het aantal bekeken stapbladen, contactbladen en PNG's, het aantal regels per soort, en de 5 ergste fouten in één zin elk.
