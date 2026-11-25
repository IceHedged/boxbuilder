// Bouwplan H1: src-tauri doet alleen bestanden openen en opslaan.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .run(tauri::generate_context!())
        .expect("fout bij starten van Boxbuilder");
}
