// Bouwplan H1: src-tauri doet alleen bestanden openen en opslaan.
// Plan 0.7, 3.1: een dubbelgeklikt bestand (pad in de opdrachtregel) opent direct de juiste module.

/// Pad en inhoud van het bestand waarmee Bound is gestart, of niets.
#[tauri::command]
fn startbestand() -> Option<(String, String)> {
    let pad = std::env::args().skip(1).find(|a| !a.starts_with('-'))?;
    let tekst = std::fs::read_to_string(&pad).ok()?;
    Some((pad, tekst))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![startbestand])
        .run(tauri::generate_context!())
        .expect("fout bij starten van Bound");
}
