// Geen extra consolevenster in een release-build op Windows.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    boxbuilder_lib::run()
}
