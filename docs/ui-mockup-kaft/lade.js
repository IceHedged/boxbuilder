/* Koppeling met de Papierlade en de Garenlade.
   1. Lokaal (file://): de echte Papierlade via een relatief pad (Documents/Atelier Zadoks/Papierlade).
   2. Online of als dat pad niet bestaat: de momentopname in papier/.
   3. "Papierlade koppelen": de gebruiker wijst de map aan; nieuwe papieren en de scans zelf komen dan direct uit de map.
   Het beeld van een papier is de hele scan op ware grootte (PL4), zoals in Boxbuilder 3D Suite: nooit een tegel als er een scan is. */
const LADE = (() => {
  "use strict";
  const ECHT = "../../../../Documents/Atelier%20Zadoks/Papierlade/";
  const script = (src) => new Promise((ja, nee) => { const s = document.createElement("script"); s.src = src; s.onload = ja; s.onerror = nee; document.head.append(s); });
  let lijst = [], klein = {}, bron = "momentopname", datum = "", tegels = new Map(), scans = new Map(); const wacht = new Map(), heeftBeeld = {};
  async function laad() {
    await script("papier/papierlade.js"); const mom = window.PAPIERLADE; for (const m of mom.materialen) if (m.beeld) heeftBeeld[m.id] = [...m.beeld, m.blok];
    if (location.protocol === "file:") try { await script(ECHT + "papierlade.js"); await script(ECHT + "papierlade-klein.js"); bron = "map"; } catch { window.PAPIERLADE = mom; }
    if (bron !== "map") await script("papier/papierlade-klein.js");
    zet(window.PAPIERLADE, window.PAPIERLADE_KLEIN);
  }
  function zet(l, k) { lijst = l.materialen.filter((m) => m.uitsnede); klein = k; datum = l.bijgewerkt; }
  const leesJs = (t, naam) => { const i = t.indexOf(naam + " = "); if (i < 0) throw new Error(naam); return JSON.parse(t.slice(i + naam.length + 3).trim().replace(/;\s*$/, "")); };
  async function koppel(bestanden) {
    const op = (n) => [...bestanden].find((b) => b.name === n && !/reservekopie/i.test(b.webkitRelativePath)); const a = op("papierlade.js"), b = op("papierlade-klein.js"); if (!a || !b) throw new Error("geen papierlade");
    const l = leesJs(await a.text(), "window.PAPIERLADE"), k = leesJs(await b.text(), "window.PAPIERLADE_KLEIN"); tegels.clear(); scans.clear();
    for (const f of bestanden) { if (/\/(beelden|Origami)\/[^/]+\.(jpe?g|png|webp)$/i.test(f.webkitRelativePath)) scans.set(f.name, f); const m = /\/tegels\/([A-Z]\d+)\.jpg$/.exec(f.webkitRelativePath); if (m) tegels.set(m[1], f); }
    zet(l, k); bron = "map"; wacht.clear(); return lijst.length;
  }
  const vind = (id) => lijst.find((m) => m.id === id);
  const beeld = (src) => new Promise((ja, nee) => { const i = new Image(); i.onload = () => ja(i); i.onerror = nee; i.src = src; });
  /* de scan uit de map als beeld op ware grootte, in de stand van de lade; de grafische kaart bepaalt de grootste maat */
  async function scan(m) {
    const b = m.beelden?.[0], f = b && scans.get(b.bestand.split("/").pop()); if (!f || !(b.breedte > 0)) return null;
    const i = await createImageBitmap(f), k = Math.min(1, Math.min(8192, max) / Math.max(i.width, i.height)), w = Math.round(i.width * k), h = Math.round(i.height * k), dr = m.draai || 0, dwars = dr % 180 !== 0, d = document.createElement("canvas"); d.width = dwars ? h : w; d.height = dwars ? w : h;
    const c = d.getContext("2d"); c.imageSmoothingQuality = "high"; c.translate(d.width / 2, d.height / 2); c.rotate(dr * Math.PI / 180); c.drawImage(i, -w / 2, -h / 2, w, h); i.close(); return { img: d, w: dwars ? b.hoogte : b.breedte, h: dwars ? b.breedte : b.hoogte };
  }
  let max = 4096;
  /* geeft { img, w, h } in mm: de scan uit de gekoppelde map, dan de scan uit papier/, dan de tegel, dan de miniatuur */
  function stof(id) {
    if (!wacht.has(id)) wacht.set(id, (async () => {
      const m = vind(id); if (!m) return null; const z = m.uitsnede.zijde; try { const s = await scan(m); if (s) return s; } catch {}
      if (heeftBeeld[id]) try { if (!window.PAPIERBEELD?.[id]) await script(`papier/${heeftBeeld[id][2]}.js`); return { img: await beeld(window.PAPIERBEELD[id]), w: heeftBeeld[id][0], h: heeftBeeld[id][1] }; } catch {}
      if (tegels.has(id)) try { return { img: await beeld(URL.createObjectURL(tegels.get(id))), w: z, h: z }; } catch {}
      return { img: await beeld(klein[id]), w: z, h: z };
    })());
    return wacht.get(id);
  }
  /* mm die het beeld laat zien; en het papier zoals Boxbuilder het uit de Papierlade leest (PL2, PL3, PL6) */
  const maat = (id) => { const m = vind(id), b = m?.beelden?.[0], d = (m?.draai || 0) % 180; if (heeftBeeld[id]) return { breedte: heeftBeeld[id][0], hoogte: heeftBeeld[id][1] }; if (b && scans.size) return d ? { breedte: b.hoogte, hoogte: b.breedte } : { breedte: b.breedte, hoogte: b.hoogte }; const z = m?.uitsnede.zijde || 100; return { breedte: z, hoogte: z }; };
  function regel(id) { const m = vind(id); if (!m) return null; const b = maat(id), v = m.vel || b; return { id: m.bound?.id || m.id, naam: m.naam || m.id, breedte: v.breedte, hoogte: v.hoogte, beeldmaat: b, soort: m.soort === "linnen" ? "linnen" : "papier", kleur: m.kleur || "#cccccc", ...(m.looprichting ? { looprichting: m.looprichting } : {}), lade: { nummer: m.id, ook: [m.id], draai: 0, tegel: "", tegelVersie: 0, voorraad: m.voorraad || null, velOnbekend: !m.vel, scanmaten: [] } }; }
  const garens = () => window.GARENLADE.garens;
  async function garenErbij(b) { const l = leesJs(await b.text(), "window.GARENLADE"); for (const g of l.garens) { if (!/^data:image\/(jpeg|png);base64,/.test(g.beeld) || !(g.dikte > 0)) continue; const i = garens().findIndex((q) => q.id === g.id); i < 0 ? garens().push(g) : (garens()[i] = g); } return l.garens.length; }
  return { laad, koppel, stof, maat, regel, vind, beeld, garens, garenErbij, klein: (id) => klein[id], set max(v) { max = v; }, get lijst() { return lijst; }, get bron() { return bron; }, get datum() { return datum; } };
})();
