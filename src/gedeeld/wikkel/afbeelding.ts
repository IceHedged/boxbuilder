// Plan 0.7.1, 4.4 (WA1–WA4, M13): een eigen afbeelding op de achterkant: maat lezen, draaien, schalen. Geen DOM bij het meten.
import { paneelBreedte, type AfbeeldingsBron, type RasterPlaatsing, type WikkelFormaat } from "./formaat";

export type Rugkant = "onder" | "boven" | "links" | "rechts";
export type BeeldSoort = "png" | "jpg" | "svg";

/** Een gelezen afbeelding: de bytes van het bestand en de maat in beeldpunten (svg: eenheden). */
export interface EigenAfbeelding {
  soort: BeeldSoort;
  bytes: Uint8Array;
  w: number;
  h: number;
}

const tekstVan = (b: Uint8Array) => new TextDecoder().decode(b);

/** WA4: SVG → maat uit `viewBox`, anders uit `width` en `height`; PNG en JPG → de pixelmaat. Onleesbaar → null (WE5). */
export function leesAfbeelding(bytes: Uint8Array): EigenAfbeelding | null {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length > 24 && v.getUint32(0) === 0x89504e47 && v.getUint32(12) === 0x49484452) {
    const [w, h] = [v.getUint32(16), v.getUint32(20)];
    return w > 0 && h > 0 ? { soort: "png", bytes, w, h } : null;
  }
  if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let i = 2;
    while (i + 9 < bytes.length) {
      if (bytes[i] !== 0xff) {
        i++;
        continue;
      }
      const m = bytes[i + 1]!;
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        const [h, w] = [v.getUint16(i + 5), v.getUint16(i + 7)];
        return w > 0 && h > 0 ? { soort: "jpg", bytes, w, h } : null;
      }
      i += 2 + (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01 ? 0 : v.getUint16(i + 2));
    }
    return null;
  }
  const t = tekstVan(bytes.subarray(0, Math.min(bytes.length, 65536)));
  const root = /<svg\b[^>]*>/i.exec(t)?.[0];
  if (root) {
    const attr = (n: string) => new RegExp(`\\s${n}\\s*=\\s*["']([^"']*)["']`, "i").exec(root)?.[1];
    const vb = (attr("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
    if (vb.length === 4 && vb[2]! > 0 && vb[3]! > 0) return { soort: "svg", bytes, w: vb[2]!, h: vb[3]! };
    const [w, h] = [parseFloat(attr("width") ?? ""), parseFloat(attr("height") ?? "")];
    if (w > 0 && h > 0) return { soort: "svg", bytes, w, h };
  }
  return null;
}

export interface AfbeeldingsPlan {
  /** Draaiing in graden (kloksgewijs) zodat de rugkant naar de vouw wijst. */
  rot: number;
  /** mm per beeldpunt */
  schaal: number;
  /** Gedrukte maat (mm): langs de rug en haaks erop. */
  lengte: number;
  diepte: number;
  /** De diepte begrenst (de afbeelding is korter dan de gewenste lengte). */
  begrensd: boolean;
}

const HOEK: Record<Rugkant, number> = { boven: 0, rechts: 90, onder: 180, links: 270 };

/** WA1, WA2. `rugRechts` = de rug van het achterpaneel is rechts (= voorkant rechts). */
export function afbeeldingsPlan(w: number, h: number, rugkant: Rugkant, rugRechts: boolean, f: WikkelFormaat): AfbeeldingsPlan {
  const rot = ((rugRechts ? 90 : 270) - HOEK[rugkant] + 360) % 360;
  const gedraaid = rot % 180 !== 0;
  const lenPx = gedraaid ? w : h; // de maat langs de rug
  const depPx = gedraaid ? h : w; // de maat haaks op de rug
  const { lengte, maxDiepte } = f.eigenAfbeelding;
  const schaal = Math.min(lengte / lenPx, maxDiepte / depPx);
  return { rot, schaal, lengte: lenPx * schaal, diepte: depPx * schaal, begrensd: maxDiepte / depPx < lengte / lenPx };
}

const naarBase64 = (b: Uint8Array): string => {
  let t = "";
  for (let i = 0; i < b.length; i += 0x8000) t += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(t);
};
const MIME: Record<BeeldSoort, string> = { png: "image/png", jpg: "image/jpeg", svg: "image/svg+xml" };
const g = (n: number) => String(Math.round(n * 1000) / 1000);

/** Een SVG die in de PDF als vector komt: zonder scripts en gebeurtenissen (het is een bestand van de gebruiker). */
function schoneSvg(bytes: Uint8Array, b: number, h: number, w0: number, h0: number): string {
  const root = new DOMParser().parseFromString(tekstVan(bytes), "image/svg+xml").documentElement;
  for (const e of [...root.querySelectorAll("script,foreignObject")]) e.remove();
  for (const e of [root, ...root.querySelectorAll("*")]) for (const a of [...e.attributes]) if (/^on/i.test(a.name)) e.removeAttribute(a.name);
  const vb = root.getAttribute("viewBox")?.trim() || `0 0 ${w0} ${h0}`;
  const inhoud = new XMLSerializer().serializeToString(root).replace(/^<svg\b[^>]*>/i, "").replace(/<\/svg>\s*$/i, "");
  return `<svg x="${g(-b / 2)}" y="${g(-h / 2)}" width="${g(b)}" height="${g(h)}" viewBox="${vb}" preserveAspectRatio="none">${inhoud}</svg>`;
}

/** WB3: de bron "Eigen afbeelding" (M13: gecentreerd in het paneel, de rugkant draait naar de vouw). */
export function eigenBron(img: EigenAfbeelding, rugkant: Rugkant): AfbeeldingsBron {
  const plaats = (f: WikkelFormaat, rugRechts: boolean) => {
    const p = afbeeldingsPlan(img.w, img.h, rugkant, rugRechts, f);
    return { p, cx: paneelBreedte(f) / 2, cy: f.wikkel.hoogte / 2, b: img.w * p.schaal, h: img.h * p.schaal };
  };
  return {
    id: "eigen",
    teken(f, rugRechts, modus = "voorbeeld") {
      const { p, cx, cy, b, h } = plaats(f, rugRechts);
      const kader = `<g transform="translate(${g(cx)} ${g(cy)}) rotate(${p.rot})">`;
      if (modus === "pdf") return img.soort === "svg" ? `${kader}${schoneSvg(img.bytes, b, h, img.w, img.h)}</g>` : ""; // PNG en JPG plaatst de PDF zelf (raster)
      return `${kader}<image x="${g(-b / 2)}" y="${g(-h / 2)}" width="${g(b)}" height="${g(h)}" preserveAspectRatio="none" href="data:${MIME[img.soort]};base64,${naarBase64(img.bytes)}"/></g>`;
    },
    raster(f, rugRechts): RasterPlaatsing | null {
      if (img.soort === "svg") return null;
      const { p, cx, cy, b, h } = plaats(f, rugRechts);
      return { data: img.bytes, soort: img.soort === "png" ? "PNG" : "JPEG", cx, cy, b, h, rot: p.rot };
    },
  };
}

export const geenBron: AfbeeldingsBron = { id: "geen", teken: () => "" };
