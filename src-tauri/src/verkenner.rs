//! "Tonen in Verkenner" en "Map openen" (plan 0.7, J1; plan 0.8.2, EM4), voor StabApp en Boxbuilder.
use std::path::Path;

/// Het argument voor explorer.exe, precies zoals het op de opdrachtregel staat.
///
/// De aanhalingstekens staan alleen om het pad: `/select,"C:\map\Mijn doos.pdf"`. Rust zet ze bij een spatie om het hele
/// argument (`"/select,C:\…"`); Verkenner begrijpt dat niet en opent dan de map Documenten. Bestaat het bestand niet (meer),
/// dan de dichtstbijzijnde map die er wel is. `None` = er is niets te tonen.
pub fn argument(pad: &str, is_bestand: impl Fn(&Path) -> bool, is_map: impl Fn(&Path) -> bool) -> Option<String> {
    // een aanhalingsteken kan niet in een Windows-pad staan; het zou het argument afbreken
    if pad.is_empty() || pad.contains('"') {
        return None;
    }
    if is_bestand(Path::new(pad)) {
        return Some(format!("/select,\"{}\"", pad.replace('/', "\\")));
    }
    Path::new(pad)
        .ancestors()
        .find(|p| !p.as_os_str().is_empty() && is_map(p))
        .map(|p| format!("\"{}\"", p.to_string_lossy().replace('/', "\\")))
}

/// Start explorer.exe met dit argument, zonder dat Rust er zelf aanhalingstekens omheen zet.
fn start(argument: String) -> Result<(), String> {
    let mut opdracht = std::process::Command::new("explorer");
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        opdracht.raw_arg(argument);
    }
    #[cfg(not(windows))]
    opdracht.arg(argument);
    opdracht.spawn().map(|_| ()).map_err(|e| e.to_string())
}

pub fn toon(pad: &str) -> Result<(), String> {
    start(argument(pad, Path::is_file, Path::is_dir).ok_or_else(|| format!("niet gevonden: {pad}"))?)
}

/// Een bestand openen in het programma dat Windows ervoor gebruikt (een .html: de browser).
pub fn open(pad: &Path) -> Result<(), String> {
    let tekst = pad.to_string_lossy();
    if !pad.is_file() || tekst.contains('"') {
        return Err(format!("niet gevonden: {tekst}"));
    }
    start(format!("\"{}\"", tekst.replace('/', "\\")))
}

#[cfg(test)]
mod tests {
    use super::*;

    const MAP: &str = "C:/D/Bound/Boxbuilder/Mijn doos";
    fn arg(pad: &str) -> Option<String> {
        argument(pad, |p| p == Path::new("C:/D/Bound/Boxbuilder/Mijn doos/Mijn doos – Kobo staand.cbz"), |p| p == Path::new(MAP))
    }

    #[test]
    fn een_bestand_met_spaties_is_gekozen_in_zijn_map() {
        assert_eq!(arg("C:/D/Bound/Boxbuilder/Mijn doos/Mijn doos – Kobo staand.cbz").unwrap(), "/select,\"C:\\D\\Bound\\Boxbuilder\\Mijn doos\\Mijn doos – Kobo staand.cbz\"");
    }
    #[test]
    fn een_map_opent_zelf_en_een_bestand_dat_weg_is_opent_zijn_map() {
        let map = "\"C:\\D\\Bound\\Boxbuilder\\Mijn doos\"";
        assert_eq!(arg(MAP).unwrap(), map);
        assert_eq!(arg("C:/D/Bound/Boxbuilder/Mijn doos/weg.pdf").unwrap(), map);
    }
    #[test]
    fn niets_te_tonen() {
        for pad in ["", "X:/nergens/a.pdf", "C:/a\" /root"] {
            assert_eq!(arg(pad), None);
        }
    }
}
