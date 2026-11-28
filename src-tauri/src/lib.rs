// Bouwplan H1: src-tauri doet alleen bestanden openen en opslaan.
// Plan 0.7, 3.1: een dubbelgeklikt bestand (pad in de opdrachtregel) opent direct de juiste module.
// Plan 0.7, K9 en J1: verwijderen uit de Bibliotheek gaat naar de prullenbak; "Tonen in Verkenner".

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
    let pad = pad.replace('/', "\\");
    let p = std::path::Path::new(&pad);
    let mut c = std::process::Command::new("explorer");
    if p.is_file() {
        c.arg(format!("/select,{}", pad));
    } else {
        c.arg(&pad);
    }
    c.spawn().map(|_| ()).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![startbestand, naar_prullenbak, toon_in_verkenner])
        .run(tauri::generate_context!())
        .expect("fout bij starten van Bound");
}
