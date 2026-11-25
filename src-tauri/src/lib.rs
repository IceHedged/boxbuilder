// Bouwplan H1: src-tauri doet alleen bestanden openen en opslaan (vanaf M3).
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("fout bij starten van Boxbuilder");
}
