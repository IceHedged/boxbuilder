// KaftCraft: bestanden kiezen en schrijven. In de app via het systeemvenster, in de browser (ontwikkelen, testen) via een
// invoerveld en een download. Het ontwerp zelf gaat via `kiesEnLeesMetPad` en `kiesEnSchrijf` van Boxbuilder.
import { inTauri, TauriBestanden } from "../../stab/bibliotheek/tauri-bestanden";

const naamVan = (pad: string) => pad.split(/[\\/]/).pop() ?? pad;

/** Bestanden kiezen en als tekst lezen; leeg bij annuleren. `accept` zoals bij een invoerveld (".svg,image/svg+xml"). */
export async function kiesBestanden(accept: string, meer = false): Promise<{ naam: string; tekst: string }[]> {
  if (inTauri()) {
    const { open } = await import("@tauri-apps/plugin-dialog");
    const extensions = accept.split(",").filter((a) => a.startsWith(".")).map((a) => a.slice(1));
    const pad = await open({ multiple: meer, filters: [{ name: extensions.join(", "), extensions }] });
    const paden = pad === null ? [] : Array.isArray(pad) ? pad : [pad];
    const fs = new TauriBestanden();
    return Promise.all(paden.map(async (p) => ({ naam: naamVan(p), tekst: await fs.lees(p) })));
  }
  return new Promise((klaar) => {
    const i = document.createElement("input");
    i.type = "file";
    i.accept = accept;
    i.multiple = meer;
    i.onchange = () => void Promise.all([...(i.files ?? [])].map(async (b) => ({ naam: b.name, tekst: await b.text() }))).then(klaar);
    i.oncancel = () => klaar([]);
    i.click();
  });
}

export interface Uitbestand {
  /** Met de submap ("Cricut/…"). */
  naam: string;
  data: string | Uint8Array;
  mime: string;
}
/** KC:KE10: losse bestanden in een map, zoals het exportscherm van Boxbuilder; zonder app één download per bestand. */
export async function schrijfNaarMap(map: string, bestanden: readonly Uitbestand[]): Promise<string | null> {
  if (inTauri() && map) {
    const fs = new TauriBestanden();
    for (const b of bestanden) {
      if (typeof b.data === "string") await fs.schrijf(`${map}/${b.naam}`, b.data);
      else await fs.schrijfBinair(`${map}/${b.naam}`, b.data);
    }
    return bestanden[0] ? `${map}/${bestanden[0].naam}` : null;
  }
  for (const b of bestanden) download(naamVan(b.naam), new Blob([b.data as BlobPart], { type: b.mime }));
  return null;
}
export function download(naam: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = naam;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
