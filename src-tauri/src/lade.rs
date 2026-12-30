//! De papierlade lezen (plan 0.9.10; regelboek 26.9, PL8, PL16). De gebruiker wijst één keer papierlade.js aan; die map kan overal
//! staan. Deze opdrachten kunnen alleen lezen: Bound heeft geen schrijfrecht in de lade.
use std::path::{Path, PathBuf};

pub const BESTAND: &str = "papierlade.js";
pub const PAGINA: &str = "papierlade.html";

/// Het bestand dat Bound mag lezen: papierlade.js zelf, of een beeld in de map van de lade of in de map daarboven (een beeld
/// kan met `../` beginnen). Beide paden zijn al uitgeschreven, zonder `..`.
fn mag(map: &Path, pad: &Path) -> bool {
    if pad == map.join(BESTAND) {
        return true;
    }
    let beeld = pad.extension().is_some_and(|e| ["jpg", "jpeg", "png", "webp"].iter().any(|x| e.eq_ignore_ascii_case(x)));
    beeld && pad.starts_with(map.parent().unwrap_or(map))
}

/// Het echte pad van een bestand uit de lade; een fout als het er niet is, of als Bound het niet mag lezen.
pub fn vind(map: &str, pad: &str) -> Result<PathBuf, String> {
    let map = Path::new(map).canonicalize().map_err(|e| e.to_string())?;
    let echt = Path::new(pad).canonicalize().map_err(|e| e.to_string())?;
    if map.join(BESTAND).is_file() && mag(&map, &echt) {
        Ok(echt)
    } else {
        Err(format!("niet uit de papierlade: {pad}"))
    }
}

/// Laatst gewijzigd (ms) en grootte (bytes).
pub fn staat(pad: &Path) -> Result<(u64, u64), String> {
    let m = std::fs::metadata(pad).map_err(|e| e.to_string())?;
    let tijd = m.modified().ok().and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map_or(0, |d| d.as_millis() as u64);
    Ok((tijd, m.len()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn alleen_de_lade_en_haar_beelden() {
        let basis = std::env::temp_dir().join(format!("bound-lade-{}", std::process::id()));
        let lade = basis.join("Atelier/Papierlade");
        std::fs::create_dir_all(lade.join("beelden")).unwrap();
        std::fs::create_dir_all(basis.join("Atelier/Foto's")).unwrap();
        for f in ["Atelier/Papierlade/papierlade.js", "Atelier/Papierlade/geheim.txt", "Atelier/Papierlade/beelden/a.jpg", "Atelier/Foto's/b (2).JPG", "elders.jpg"] {
            std::fs::write(basis.join(f), "x").unwrap();
        }
        let kan = |p: &str| vind(lade.to_str().unwrap(), lade.join(p).to_str().unwrap()).is_ok();
        assert!(kan("papierlade.js"));
        assert!(kan("beelden/a.jpg"));
        assert!(kan("../Foto's/b (2).JPG"));
        assert!(!kan("geheim.txt"));
        assert!(!kan("../../elders.jpg"));
        assert!(!kan("beelden/weg.jpg"));
        assert_eq!(staat(&lade.join("beelden/a.jpg")).unwrap().1, 1);
        // een map zonder papierlade.js is geen lade
        assert!(vind(basis.join("Atelier/Foto's").to_str().unwrap(), basis.join("Atelier/Foto's/b (2).JPG").to_str().unwrap()).is_err());
        std::fs::remove_dir_all(&basis).unwrap();
    }
}
