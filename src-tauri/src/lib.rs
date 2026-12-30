// Bouwplan H1: src-tauri doet alleen bestanden openen en opslaan.
// Plan 0.7, 3.1: een dubbelgeklikt bestand (pad in de opdrachtregel) opent direct de juiste module.
// Plan 0.7, K9 en J1: verwijderen uit de Bibliotheek gaat naar de prullenbak; "Tonen in Verkenner".

mod lade;
mod verkenner;

/// Pad en inhoud van het bestand waarmee Bound is gestart, of niets.
#[tauri::command]
fn startbestand() -> Option<(String, String)> {
    let pad = std::env::args().skip(1).find(|a| !a.starts_with('-'))?;
    let tekst = std::fs::read_to_string(&pad).ok()?;
    Some((pad, tekst))
}

/// Een bestand of map naar de prullenbak (terug te halen).
#[tauri::command]
fn naar_prullenbak(pad: String) -> Result<(), String> {
    trash::delete(&pad).map_err(|e| e.to_string())
}

/// Een map of bestand tonen in Verkenner.
#[tauri::command]
fn toon_in_verkenner(pad: String) -> Result<(), String> {
    verkenner::toon(&pad)
}

/// PL16: staat papierlade.js in deze map?
#[tauri::command]
fn lade_bestaat(map: String) -> bool {
    std::path::Path::new(&map).join(lade::BESTAND).is_file()
}

/// PL9: laatst gewijzigd (ms) en grootte van een bestand uit de lade.
#[tauri::command]
fn lade_staat(map: String, pad: String) -> Result<(u64, u64), String> {
    lade::staat(&lade::vind(&map, &pad)?)
}

/// PL1, PL4, PL5: de inhoud van een bestand uit de lade.
#[tauri::command(async)]
fn lade_lees(map: String, pad: String) -> Result<tauri::ipc::Response, String> {
    let data = std::fs::read(lade::vind(&map, &pad)?).map_err(|e| e.to_string())?;
    Ok(tauri::ipc::Response::new(data))
}

/// PL8: de pagina van de papierlade openen in de browser.
#[tauri::command]
fn lade_open(map: String) -> Result<(), String> {
    verkenner::open(&std::path::Path::new(&map).join(lade::PAGINA))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![startbestand, naar_prullenbak, toon_in_verkenner, lade_bestaat, lade_staat, lade_lees, lade_open])
        .run(tauri::generate_context!())
        .expect("fout bij starten van Bound");
}
