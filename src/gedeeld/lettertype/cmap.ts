// B9, K8: welke tekens een TrueType-lettertype heeft (tabel cmap, formaat 4 en 12).
// Nodig om tekens die Libron niet heeft (pijlen) met de reserveletter te zetten.

/** Alle codepunten met een glief in het lettertype. */
export function tekensVan(ttf: Uint8Array): Set<number> {
  const d = new DataView(ttf.buffer, ttf.byteOffset, ttf.byteLength);
  const aantal = d.getUint16(4);
  let cmap = -1;
  for (let i = 0; i < aantal; i++) {
    const r = 12 + i * 16;
    if (String.fromCharCode(d.getUint8(r), d.getUint8(r + 1), d.getUint8(r + 2), d.getUint8(r + 3)) === "cmap") cmap = d.getUint32(r + 8);
  }
  const uit = new Set<number>();
  if (cmap < 0) return uit;
  const tabellen = d.getUint16(cmap + 2);
  // kies formaat 12 (volledig Unicode) als het er is, anders formaat 4
  let beste = -1;
  let besteFormaat = 0;
  for (let i = 0; i < tabellen; i++) {
    const r = cmap + 4 + i * 8;
    const platform = d.getUint16(r);
    const off = cmap + d.getUint32(r + 4);
    const formaat = d.getUint16(off);
    if ((platform === 3 || platform === 0) && (formaat === 12 || (formaat === 4 && besteFormaat !== 12))) {
      beste = off;
      besteFormaat = formaat;
    }
  }
  if (beste < 0) return uit;
  if (besteFormaat === 12) {
    const groepen = d.getUint32(beste + 12);
    for (let g = 0; g < groepen; g++) {
      const r = beste + 16 + g * 12;
      const van = d.getUint32(r);
      const tot = d.getUint32(r + 4);
      if (d.getUint32(r + 8) === 0 && van === tot) continue;
      for (let c = van; c <= tot; c++) uit.add(c);
    }
    return uit;
  }
  const segX2 = d.getUint16(beste + 6);
  const eind = beste + 14;
  const begin = eind + segX2 + 2;
  const delta = begin + segX2;
  const bereik = delta + segX2;
  for (let s = 0; s < segX2 / 2; s++) {
    const e = d.getUint16(eind + s * 2);
    const b = d.getUint16(begin + s * 2);
    const dl = d.getInt16(delta + s * 2);
    const ro = d.getUint16(bereik + s * 2);
    for (let c = b; c <= e && c !== 0xffff; c++) {
      let glief: number;
      if (ro === 0) glief = (c + dl) & 0xffff;
      else {
        const p = bereik + s * 2 + ro + (c - b) * 2;
        glief = d.getUint16(p);
        if (glief !== 0) glief = (glief + dl) & 0xffff;
      }
      if (glief !== 0) uit.add(c);
    }
  }
  return uit;
}
