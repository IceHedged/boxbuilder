# Bound – S4: lijst van handelingen van StabApp Studio (ter controle)

28 nov 2026. Plan 0.7, stap S4 (eerste helft) en 5.4: vóór de bouw van het canvas een volledige lijst van alle handelingen van de Studio, uit de code van StabApp 0.4.0 (`stabapp/ui/studio/*.py`, `stabapp/app/design.py`, `stabapp/app/motif_design.py`, `stabapp/ui/dialogs.py`) en uit de tests (`tests/studio_driver.py`, `tests/test_app.py`, `test_design.py`, `test_linetool.py`, `test_motif_studio.py`, `test_motif_design.py`, `test_cut.py`). Bibliotheek en Export staan erbij (S5, S6), kort.

**Wat ik van je vraag (V9):** loop de lijst na. Mis ik iets, of staat er iets in dat niet mee moet? Na jouw akkoord bouw ik het canvas (S4, tweede helft). Elke handeling krijgt een test in Bound (`tests/stab/s4-*.test.ts` en een Playwright-rooktest).

Legenda: **bron** = waar het in StabApp zit; **test** = waar het in StabApp getest wordt. Nieuw in 0.7 (hoofdstuk 4 van het plan) staat apart onderaan; die bouw ik in S7.

## A. Ontwerp openen, nieuw, bewaren

| # | Handeling | Bron | Test (StabApp) |
| --- | --- | --- | --- |
| A1 | **Nieuw ontwerp (New…)**: titel; rugmaat 210 / 297 / eigen maat (50–1000 mm, 0,1 mm); bindingsdiepte 5–200 mm (standaard 40); raster 1 / 1,25 / 2,5 / 5 mm / eigen (0,25–25 mm, standaard 2,5); dikte van het boekblok 0,5–100 mm (standaard 5). Het ontwerp komt direct in de Bibliotheek. | `dialogs.py` NewDesignDialog, `studio_view.new_design` | `driver.new_design` |
| A2 | Openen vanuit de Bibliotheek ("Open in Studio"); eerst de vraag **Opslaan / Niet opslaan / Annuleren** als er niet-bewaarde wijzigingen zijn. | `open_item`, `confirm_discard` | `qt_library_page_lists_cards_and_sends_to_export` |
| A3 | **Opslaan** (knop en Ctrl+S): naar de Bibliotheek; gaten hernummerd naar de naaivolgorde als het ontwerp naaibaar is (knoop en afhechtlijn gezet, alles bereikbaar). | `save`, `Design.save_pattern` | `drawn_design_passes_jsb_checks_and_exports` |
| A4 | **Automatisch bewaren** elke 2 minuten naar een reservekopie (niet het bestand zelf). | `autosave`, `AUTOSAVE_MS` | `library_unique_names_and_autosave_path` |
| A5 | **Herstel na een crash**: bij openen, als de reservekopie nieuwer is dan het bestand, een melding met de knop "Restore backup". | `open_item`, `restore_backup` | `qt_studio_backup_restore_and_not_ready_message` |
| A6 | **Sluiten zonder opslaan**: de eerste keer een waarschuwing en het venster blijft open; nog een keer sluiten = wijzigingen weg. | `about_to_close` | (handmatig) |
| A7 | Een bestaand patroon openen en ongewijzigd opslaan geeft hetzelfde bestand (alle velden blijven, ook die de Studio niet kent). | `Design.from_pattern/to_pattern` | `round_trip_keeps_every_pattern` |
| A8 | **Vergrendelde kenmerken**: wat de Studio niet kan bewerken (bruggen, een vaste route, motiefdelen) wordt getekend met een slot, geteld in het paneel "Locked features", en de gaten ervan zijn beschermd. | `locked_features`, `locked_holes` | `locked_features_are_listed_and_their_holes_protected` |
| A9 | **Export diagram**: lijntekening `<naam>_diagram_<rug>.png` (2400 px) in de exportmap van het ontwerp, met niet-bewaarde wijzigingen. | `export_diagram` | `qt_line_diagram_renders_and_exports` |
| A10 | **Controleren en exporteren**: volledige controle; slaagt de reeks, dan opslaan en het ontwerp openen in Export. Anders de melding wat nog ontbreekt ("not ready"). | `check_and_send` | `qt_studio_sends_an_a6_design_to_the_exporter` |

## B. Gereedschap (werkbalk en toetsen)

| # | Handeling | Bron | Test |
| --- | --- | --- | --- |
| B1 | **Selecteren (V)**, met filter **all / holes / lines** (alles, alleen gaten, alleen lijnen en omslagen). | `TOOLS`, `filter_box` | `qt_multi_select_filter_and_delete_is_one_undo_step` |
| B2 | **Lijn (L)**: klik op een gat of rasterpunt, dan op een gat, rasterpunt of rand. Een nieuw rasterpunt wordt een gat. De lijn gaat door (ketting) tot Esc of een bestaande lijn. | `tool_click` (line), `finish_line` | `finish_line_makes_lines_wraps_and_new_holes`, `fuzz_line_tool_invariant` |
| B3 | Lijn naar een **rand** = omslag, nooit een gat: naar de rugkant = rechte omslag (recht eronder) of schuine omslag naar een punt; naar kop/staart = omslag om de kop/staart. Ook omgekeerd: beginnen op de rand en eindigen in een gat. | `classify`, `wrap_from_edge`, `snap_spine` | `edge_endings_make_wraps_never_holes`, `qt_line_tool_edge_endings_both_ways_and_fix_notice` |
| B4 | **Shift** bij de lijn: hoeken van 45°. | `snap` | `snap_shift_keeps_45_degrees` |
| B5 | Vangen: eerst een bestaand gat, dan een rand, dan het raster. Gaten niet dichter dan één rasterstap. | `snap`, `can_place` | `snap_prefers_holes_then_edges_then_grid`, `holes_respect_the_grid_spacing` |
| B6 | **Gat (H)**: klik = gat (op het raster; niet op een rand; niet te dicht bij een ander gat). | `tool_click` (hole) | `corner_asks_and_edge_hole_cannot_be_added` |
| B7 | **Knoop (K)**: klik op een gat = knoopgat. | `set_knot` | `tie_needs_the_knot_and_creates_the_line` |
| B8 | **Bindlijn / afhechtlijn (T)**: een lijn vanaf het knoopgat; bestaat de lijn niet, dan komt hij erbij. Zonder knoop: melding. | `set_tie` | `tie_needs_the_knot_and_creates_the_line` |
| B9 | **Gum (E)**: klik op een gat (met zijn lijnen en omslagen), een lijn, een omslag of een punt. | `tool_click` (erase), `delete_selection` | `delete_hole_cascades_…`, `delete_line_alone_…` |
| B10 | **Verplaatsen (M)** en **Kopiëren (C)**, alleen met een selectie: een "spook" volgt de cursor in rasterstappen; pijltoetsen verschuiven (Shift + pijl × 5), Enter of klik zet neer, Esc stopt. Bij Kopiëren: elke klik stempelt een kopie langs de rug, Shift = vrij bewegen. Gaten die precies op een ander gat landen, smelten samen; een rand wordt een omslag; buiten de rug kan niet (melding met de reden in de statusregel). | `start_group_tool`, `preview_move`, `move_group`, `paste_group`, `ghost_changed` | `qt_move_and_copy_tools`, `move_group_limits_merges_and_edge_endings`, `copy_group_stamps_merges_and_skips_locked` |
| B11 | Verplaatsen neemt lijnen, omslagen, punten, knoop, afhechtlijn en weefregels mee. | `move_group` | `move_group_follows_lines_wraps_knot_and_tie`, `move_group_shifts_twist_points_and_merge_remaps_weave_refs` |

## C. Selecteren en bewerken

| # | Handeling | Bron | Test |
| --- | --- | --- | --- |
| C1 | Klikken selecteert wat onder de cursor ligt, in deze volgorde: gat, punt op de rug, kruising, lijn, omslag (het dichtstbijzijnde gat wint op elke zoom en draaiing). | `pick`, `nearest_hole` | `hit_test_prefers_the_nearest_hole_at_any_zoom` |
| C2 | **Shift/Ctrl + klik** voegt toe of haalt weg; een **kader slepen** selecteert (met Shift/Ctrl erbij of eraf). | canvas | `driver.rubber_band` |
| C3 | **Ctrl+A** alles. | `select_all` | |
| C4 | **Delete / Backspace** (en de knop Delete): de hele selectie in één stap; gaten met hun lijnen en omslagen, lijnen alleen; weefregels, modules en koppelingen die ernaar verwijzen gaan mee. Vergrendelde delen blijven, met de telling. Kan het niet, dan zegt de melding waarom. | `delete_selection`, `deletable` | `delete_keeps_locked_items_and_counts_them` |
| C5 | **Ctrl+C / Ctrl+V**: kopiëren naar het klembord en plakken als spook aan de cursor (zoals Kopiëren). | `copy_selection`, `paste` | `mirror_and_paste` |
| C6 | **Ctrl+D**: een kopie van de selectie één rasterstap verder langs de rug. | `duplicate_in_place` | |
| C7 | **Spiegelen** (knop): de selectie om het midden van de selectie; lijnen en omslagen gaan mee. | `mirror_selection`, `Design.mirror` | `mirror_and_paste` |
| C8 | **Ongedaan maken / Opnieuw**: Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z en de knoppen (met de naam van de handeling). Elke handeling is één stap; een geweigerde bewerking laat geen stap achter en zegt waarom. Ongedaan maken terwijl een spook open staat laat het canvas niet vastlopen. | `undo`, `_push`, `_undo_texts` | `qt_studio_tools_edit_with_undo`, `refused_edits_leave_no_undo_step_and_say_why`, `undo_while_a_move_ghost_is_up_does_not_strand_the_canvas` |
| C9 | **Esc**: eerst het spook weg, dan de halve handeling van het gereedschap, en elke vastgehouden toestand (slepen, spatie). | `cancel`, `reset_interaction` | `space_held_through_focus_loss_does_not_stick` |
| C10 | **Inspecteur, gat**: x en y in mm (getalvelden; in motiefmodus lokale x), doorsteken, lijnen, omslagen, "sewn as" (het nummer van de schrijver), knoop. | `_inspector_moved`, inspector | `line_and_wrap_edits_round_trip` |
| C11 | **Inspecteur, lijn**: lengte, of het de afhechtlijn is; **omslag**: soort, punt. **Meerdere gaten**: bereik en spiegelas. **Niets**: totale lijnlengte. | inspector | |
| C12 | Een gat slepen met Selecteren verplaatst het (op het raster). | canvas, `move_hole` | `remove_and_restore_hole_keeps_lines_wraps_knot_and_tie` |

## D. Hoeken, randen, schuine omslagen en haken

| # | Handeling | Bron | Test |
| --- | --- | --- | --- |
| D1 | **Hoek**: waar kop- of staartkant en rugkant samenkomen, vraagt de Studio welke omslag (menu van twee bij de cursor). | `ask_corner` | `corner_asks_and_edge_hole_cannot_be_added` |
| D2 | **Gat op een rand met één lijn**: een melding (niet blokkerend) met "Fix": alle zulke gaten worden omslagen, in één stap ongedaan te maken. | `offer_edge_hole_fixes`, `edge_hole_to_wrap` | `existing_edge_hole_is_offered_as_a_fix_and_undone` |
| D3 | Doelen op de rugkant voor een schuine omslag: bestaande punten, onder een gat, helften/derden/kwarten tussen gaten, rasterpunten; een punt recht onder het gat = rechte omslag. Omslagen naar hetzelfde punt vormen een twist. | `spine_targets`, `add_wrap` | `spine_targets_points_columns_fractions_grid`, `angled_wraps_add_merge_and_straight_below_is_a_spine_wrap` |
| D4 | **Punt slepen langs de rugkant**: elke omslag naar dat punt gaat mee (samensmelten met een punt dat er al is); weefregels volgen. Een punt met een brug is vergrendeld. | `point_drop`, `move_point` | `move_point_carries_wraps_and_weave_refs_delete_point_removes_them`, `qt_angled_wraps_twist_points_drag_and_delete` |
| D5 | **Inspecteur, punt**: de naam van de schrijver ("below hole 4", "halfway between holes 1 and 5"), de omslagen in naaivolgorde, **haakstijl** van het punt (twist / loop, of "mixed"), per omslag een eigen stijl of **no hook**; elke wijziging is één stap en het paneel volgt live. | `PointPanel`, `set_point_hook_style`, `set_wrap_hook_style`, `set_wrap_hook` | `hook_styles_per_point_and_per_wrap_and_the_sewing_order_lines`, `qt_point_panel_hook_styles_update_live` |
| D6 | Motiefmodus: een kop- of staartomslag alleen bij de **eerste / laatste kopie** ("only"), in de inspecteur. | `only_box`, `set_wrap_only` | `qt_edge_wrap_only_toggle_in_the_inspector` |

## E. Kruisingen en weven

| # | Handeling | Bron | Test |
| --- | --- | --- | --- |
| E1 | Een **nieuwe draad weeft automatisch "plain"**: om en om over/onder langs de draad (een evenwijdige buur telt mee). | `auto_weave` | `crossings_threads_and_auto_plain_weave_with_parallel_neighbour`, `qt_weave_auto_on_draw_click_flips_and_panels` |
| E2 | **Kruising selecteren**: het paneel toont A over B of B over A; **een klik op de kruising draait om** (Flip). Voorkant en achterkant apart: "same" of "swap" op de achterkant. | `CrossingPanel`, `set_crossing`, `flip_weave`, `set_weave_back` | `qt_weave_auto_on_draw_click_flips_and_panels` |
| E3 | **Per draad**: "plain" (om en om, herschreven) of "top" (geen weefregels; de latere draad ligt erop); toont "mixed" of "none". | `ThreadPanel`, `set_thread_weave`, `clear_weave` | idem |
| E4 | Ook omslagen (schuin en recht) weven; de labels noemen ze ("loop from 4", "spine wrap of 2"). | `thread_label` | `wraps_weave_too_and_the_labels_name_them` |
| E5 | Het canvas tekent een kruising met een opening in de draad eronder. | `_draw_crossings` | |

## F. Weergave

| # | Handeling | Bron | Test |
| --- | --- | --- | --- |
| F1 | **Passend** (knop Fit, Ctrl+0); **Ware grootte** (knop, Ctrl+1): 1 mm op het scherm = 1 mm op papier (gekalibreerd, anders de DPI van het scherm). | `fit`, `actual_size` | |
| F2 | **Kalibreren…**: een meetlat van 100 mm op het scherm, met een schuif tot hij precies 100 mm is; bewaard in de instellingen. | `CalibrateDialog`, `calibrate` | |
| F3 | **Zoomen met Ctrl + wiel** (0,3–80 px/mm); het wiel alleen schuift. **Slepen met spatie** of de middelste muisknop. Zoom in px/mm naast de knoppen. | `wheelEvent`, pan | `driver.zoom`, `pan_space`, `pan_middle` |
| F4 | **Raster** aan/uit (vinkje). | `grid_box` | |
| F5 | **Nummers** (vinkje en N): de nummers van de schrijver bij de gaten; de keuze wordt onthouden. | `numbers_box`, `apply_numbers` | |
| F6 | **Achterkant** (vinkje en B): gespiegeld en gearceerd, alleen kijken (bewerken kan niet). | `back_box` | `qt_upright_and_back_views_are_view_only_and_keep_the_data` |
| F7 | **Rechtop** (vinkje en R): rug links, kop boven; bewaard met het ontwerp. | `upright_box` | idem |
| F8 | **Linialen** boven en links (mm, volgen zoom en draaiing); de statusregel toont de cursor in mm en een hint van het gereedschap. | `Rulers`, `_mouse_mm`, `tool_hint` | |
| F9 | Controles als ringen op het canvas: rood (fout), oker (waarschuwing). | `apply_checks` | `studio_checks_on_the_drawn_design_and_on_an_unfinished_one` |

## G. Panelen

| # | Handeling | Bron | Test |
| --- | --- | --- | --- |
| G1 | **Ontwerp**: feiten (rug, gaten, lijnen, omslagen, raster, diepte, blok). | `facts` | |
| G2 | **Controles**: live, 0,3 s na elke bewerking (in Bound: één controle-motor, K2, en < 50 ms); elke regel is klikbaar en selecteert wat hij noemt. | `run_checks` | `run_checks_*` |
| G3 | **Reeks**: "Show the generated sequence" (de tekst van de schrijver), en de naaivolgorde zodra het ontwerp naaibaar is. | `seq_card` | |
| G4 | **Modules**: "Make module…" van de geselecteerde gaten, hernoemen, verwijderen, slepen om de volgorde te wijzigen (de schrijver naait in die volgorde), oplichten op het canvas. | `ModulesPanel`, `add_module`, `move_module` | `modules_create_rename_reorder_remove_and_holes_move_between_them`, `qt_modules_notes_links_cards` |
| G5 | **Notities en koppelingen**: notitie toevoegen, hernoemen, verwijderen; koppelingen als "8-9, 16-17" (elke koppeling moet een lijn zijn, anders melding). | `NotesPanel`, `set_note`, `set_links`, `parse_links` | `notes_and_links_edit_and_validate` |
| G6 | **Voorbeeld van één stap**: bij een geselecteerd punt of een kruising het vakje uit het stappenblad van de stap waarin het gemaakt wordt. | `StepPreviewPanel`, `preview_step` | `step_preview_finds_the_step_and_renders_jsb_frames`, `qt_step_preview_follows_point_and_crossing_selection` |
| G7 | **Locked features** (zie A8). | `locked_card` | |
| G8 | Meldingen boven het canvas (met een knop als er iets te doen is: Fix, Restore backup). | `MessagePanel` | |

## H. Motiefmodus

| # | Handeling | Bron | Test |
| --- | --- | --- | --- |
| H1 | Een motief (`_motif.json`) openen in de Studio vanuit de Motieven-bibliotheek: lokale x (0 = middellijn), raster van het motief, **kopieën in grijs** op pitch-afstand (rails en prev-lijnen gestreept, lead-gaten). | `open_motif`, `overlay` | `qt_motifs_tab_opens_a_motif_in_the_studio`, `overlay_draws_…` |
| H2 | Ongewijzigd openen en opslaan geeft hetzelfde bestand. | `MotifDesign.to_motif` | `fixture_open_and_save_without_edits_gives_the_same_json` |
| H3 | Gaten en lijnen toevoegen zoals in een patroon; prev-lijnen, lead-gaten en hun weefregels zijn vergrendeld. | | `add_a_hole_and_a_line_to_lotus_flower_keeps_every_other_field`, `stars_keeps_prev_lines_lead_and_their_weave_locked` |
| H4 | **Motiefpaneel**: entry, exit, tie (lijn of "stem"), kop/staart-omslag only; generatorvelden: rol, symmetrie, transformaties, stengeldiepte, schaal, pitch min en voorkeur, tags, complexiteit; status; beoordeling (sterren, B10). Elk één stap in Ongedaan maken. | `MotifPanel`, `motif_edit`, `set_header` | `qt_motif_card_edits_and_renumber_are_one_undo_step_each`, `entry_exit_tie_and_edge_wrap_limits`, `generator_fields_and_pitch_relayout_survive_undo` |
| H5 | **Renumber (first use)**: gaten genummerd in de volgorde waarin de schrijver ze bereikt (middelste van drie kopieën); prev en lead gaan mee. | `renumber_first_use` | `renumber_follows_first_use_and_carries_prev_and_lead` |
| H6 | Controle met de motiefregels (1–9) na elke bewerking (0,4 s); elke regel als rij. | `_motif_checks_done` | |
| H7 | Vaste motiefpatronen (bijv. uit de voorbeelden) zijn alleen-lezen. | `editable` | |
| H8 | ~~Een gegenereerd motief opnieuw uitleggen in de Bibliotheek~~ (generator, **vervalt**, B3). | `_relayout_generated` | |

## I. Foutzoeken (ontwikkelhulp)

| # | Handeling | Bron |
| --- | --- | --- |
| I1 | **Ctrl+Shift+D**: logboek van de gebeurtenissen en de toestand op het canvas. Blijft als ontwikkelhulp (2.4). | `toggle_debug`, `debuglog.py` |
| I2 | Het canvas laat geen fout ontsnappen uit een muis- of toetsgebeurtenis (logboek, toestand terug naar schoon). | `_wrap_event` |

## J. Bibliotheek (S5) en Export (S6), kort

| # | Handeling | Bron |
| --- | --- | --- |
| J1 | **Patronen**: zoeken, sorteren (laatst gewijzigd), New, Import .json (meer bestanden), Duplicate, Rename…, Delete (naar de prullenbak), Show in Explorer, Open in Studio, Send to Export, **Cut motif…**; kaartjes met rug · gaten · status en "edited <datum>". Hernoemen werkt ook als een ander programma de map vasthoudt. | `library_view.py`, `library.py` |
| J2 | **Motieven**: lijst met miniatuur, filters (tag, kenmerk, rol, status, "Valid only"), voorbeeld met 3 kopieën, Open in Studio, sterren (Rate 1–5), Duplicate as draft, Import motif files. ~~Use in generator~~, ~~Use as shape~~ (B3). | `motif_library.py`, `motifs.py` |
| J3 | **Motief knippen**: module of motief kiezen, middelpunt x0, pitch, bestandsnaam, titel, tags; "Cut" toont het resultaat en de meldingen, "Save as draft" bewaart (weigert een bestaande naam). | `cut_dialog.py`, `cut.py` (de kern zit al in Bound: `src/stab/kern/knippen.ts`) |
| J4 | **Export**: patroon laden (slepen of Ctrl+O), feiten, controles (F5 opnieuw), draad met opbouw; maten (alle maten van het patroon), taal EN/NL, genaaide dikte, verborgen knoop; bestanden: template, reeks, handleiding (met of zonder voorblad), stappenblad (2/3 kolommen, eenvoudige kop), lijndiagram (.png, 1200/2400/4800 px), patroonbestand; map kiezen (Change…, onthouden), voorbeeld van de PDF's, voortgang, Annuleren tussen bestanden; Export (Ctrl+E), map openen (Ctrl+Shift+O); problemen gemeld maar de bestanden wel geschreven; leesbare foutmelding. Draadmarges in de instellingen (in Bound met een paneel, H6). | `export_view.py`, `export.py` |
| J5 | Patroon uit een template-PDF lezen (Import uit PDF). | `jsb extract` (in Bound: `src/stab/pdf/bijlage.ts`) |

## K. Nieuw in 0.7 (S7), ter herinnering

| # | Handeling | Plan |
| --- | --- | --- |
| K1 | **Naaisimulatie** (toets S): schuif onder het canvas, stap k in de accentkleur, naald met "in/uit", vorige/volgende (pijlen), Home/End, spatie = afspelen (1, 2, 4 stappen/s), klik in het paneel Reeks springt; bewerken uit tot Esc. | 4.3, NS1–NS7 |
| K2 | **Rij van kopieën** (knop en Ctrl+R; Ctrl+Shift+D blijft Foutzoeken). | 4.7, RK1–RK6 |
| K3 | **Foto als onderlaag** (knop, toets P). | 4.6, FO1–FO7 |
| K4 | **Versies** (paneel). | 4.8, VS1–VS6 |
| K5 | **Maak een doos voor dit boek** (paneel Ontwerp en Export). | 4.4, BD1–BD5 |

## Gevonden en niet in 2.4 van het plan

Deze handelingen staan in de code of de tests maar ontbraken in de functielijst 2.4. Ze gaan mee, tenzij jij anders beslist:

1. Getalvelden x/y in de inspecteur om een gat exact te plaatsen (C10).
2. Shift + pijl verschuift 5 rasterstappen; Shift bij Kopiëren = vrij bewegen (B10).
3. Linialen, cursorpositie in mm en de gereedschapshint (F8).
4. Zoomen alleen met Ctrl + wiel; het wiel zonder Ctrl schuift (F3).
5. De vraag Opslaan / Niet opslaan / Annuleren bij openen van een ander ontwerp (A2), en sluiten: eerst een waarschuwing (A6).
6. Een geweigerde bewerking laat geen stap achter en zegt waarom (C8).
7. Een kruising omdraaien met één klik op de kruising zelf (E2); een nieuwe draad weeft automatisch "plain" (E1).
8. Gat slepen met Selecteren (C12); punt slepen langs de rugkant (D4).
9. "Only first/last copy" voor kop- en staartomslagen in motiefmodus (D6).
10. Controleregels zijn klikbaar en selecteren wat ze noemen (G2).
11. Hernoemen in de Bibliotheek werkt ook als een ander programma de map vasthoudt (J1).

## Vragen

| # | Vraag | Mijn voorstel |
| --- | --- | --- |
| Q1 | Toets **S** wordt in 0.7 de naaisimulatie (NS1). In StabApp is S niet in gebruik; in Boxbuilder is S "scharnieren tonen", maar dat is een andere module. Goed zo? | ja |
| Q2 | Automatisch bewaren elke 2 minuten (A4): zo laten? | ja |
| Q3 | Foutzoeken (I1) alleen in de ontwikkelversie (`npm run tauri dev`), niet in de .msi? Het plan zegt "blijft als ontwikkelhulp". | alleen in de ontwikkelversie |
| Q4 | De Engelse woorden in de Studio (Hook style, Front/Back, Weave plain/top …) worden Nederlands en Engels (B14). Ik vertaal ze met de termen van de handleiding (template-spec.md, "Terminology"). Goed? | ja |
