# Mockup 0.9.8: hoofdmenu, illustraties, logo en donkere modus

Bron voor het plan `docs/Bound – plan 0.9.8 visuele vernieuwing (kleurregels, donkere modus, hoofdmenu, logo).md` (bijlage 1).
Deze map is alleen om te lezen. Verander de bestanden niet. De code van de app komt in `src/start/` en `img/logo/`.

| Bestand | Inhoud | Hoort bij |
| --- | --- | --- |
| `bound-anim.js` | De tekenaar (WebGL, geen bibliotheek) en de twee illustraties: het boek (yotsume-toji) en de magneetdoos. Met de tijdlijnen, de camera's en het thema (`donker`). | Hoofdstuk 5 |
| `yotsume-toji_pattern.json` | Het patroon van het boek: 4 gaten, gat 1 bij de kop. Formaat van de stab-binding-toolkit. | BK4 |
| `yotsume-toji_sequence_210.txt` | De reeks van de toolkit: 6 stappen, 6 omslagen. | BK5 |
| `bound-logo.svg` | Het logo van de gebruiker, in inkt (`#2a2620`). Eén pad. | Hoofdstuk 6 |
| `bound-logo-papier.svg` | Hetzelfde pad in papier (`#faf5ea`). In de app is één bestand met `currentColor` genoeg (IN6). | Hoofdstuk 6 |
| `bound-logo-klein.svg` | Het silhouet zonder binnenlijnen, voor 16 en 24 px. Afgeleid van het logo. | LG1, VK5 |
| `hoofdmenu-licht.png`, `hoofdmenu-donker.png` | Het nieuwe hoofdmenu in beide thema's (916 × 572, verkleind). | Hoofdstuk 4 |
| `logo-in-de-app.png` | De zes plaatsen van het logo. | LG1–LG6 |
| `donker-stab-studio.png`, `donker-box-hoofdmenu.png`, `donker-box-studio.png` | Drie schermen van een oude build (begin december) met alleen de wissel van `--papier` en `--inkt`. De 3D-achtergrond is met de hand donker gemaakt. | TH2, DM7 |
| `canvas/` | De bron van de artboards van de mockup (`Main`, `MainDonker`, `Logo` en drie beelden). Gebruik ze voor maten, kleuren en teksten. De verwijzingen `/_blob/…` werken alleen in de mockup. | Hoofdstuk 4 en 6 |

## De illustraties proberen

Maak een pagina met een `<canvas>` van 600 × 340 px en laad `bound-anim.js`:

```html
<canvas id="c" style="width:600px;height:340px;background:#f1ece1"></canvas>
<script src="bound-anim.js"></script>
<script>
  // soort: 'boek' of 'doos'. Het derde argument is het element dat de hover geeft.
  const a = BoundAnim.mount(document.getElementById('c'), 'boek', document.getElementById('c'), { donker: false });
  // a.toon(t) tekent het beeld op tijd t (in seconden). Zo test je een beeld zonder klok.
</script>
```

## Let op

- `bound-anim.js` heeft de naaivolgorde als vaste lijst (`REEKS`). In de app komt de reeks uit `src/stab/kern` (BK5).
- De kleuren in `bound-anim.js` zijn vaste waarden voor licht en donker. In de app leest de tekenaar ze met `themaKleur` (IN4, IL2).
- Het scherm "StabApp Studio, donker" toont een asanoha-patroon in de editor. Dat is alleen voorbeeldinhoud. Het boek in het hoofdmenu heeft yotsume-toji.
