{
// ============================================================ hulp
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ic = (n, k = "ic") => (IC[n] ?? IC["meer"]).replace("<svg ", `<svg class="${k}" aria-hidden="true" `);
IC["b-afgeleid"] = IC.slot; // besluit 4 dec: het slot van StabApp
const getal = (v) => (Math.round(v * 10) / 10).toString().replace(".", ",");

// ============================================================ schermen en schaal
const SCHERMEN = [
  { id: "templates", nr: 1, naam: "Hoofdmenu · Templates", app: true },
  { id: "ontwerpen", nr: 2, naam: "Hoofdmenu · Ontwerpen", app: true },
  { id: "papier", nr: 3, naam: "Hoofdmenu · Papier", app: true },
  { id: "studio", nr: 4, naam: "Studio · D2 open", app: true },
  { id: "export", nr: 5, naam: "Export · D2", app: true },
  { id: "begrippen", nr: 6, naam: "Begrippen en labels" },
  { id: "animaties", nr: 7, naam: "Animaties: oud en nieuw" },
  { id: "iconen", nr: 8, naam: "Iconen" },
];
let scherm = (location.hash || "").slice(1);
if (!SCHERMEN.some((s) => s.id === scherm)) scherm = "templates";

const kiezer = $("#kiezer");
kiezer.innerHTML = SCHERMEN.map((s) => `<button data-s="${s.id}"><b>${s.nr}</b><span>${esc(s.naam)}</span></button>`).join("");
kiezer.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) toon(b.dataset.s); });
window.addEventListener("hashchange", () => { const h = location.hash.slice(1); if (h && h !== scherm && SCHERMEN.some((s) => s.id === h)) toon(h); });

const podium = $("#podium");
const schaalEl = $("#schaal");
const app = $("#app");
function pasSchaal() {
  const b = Math.min(1440, podium.clientWidth);
  const s = b / 1440;
  window.__schaal = s;
  app.style.transform = `scale(${s})`;
  schaalEl.style.height = `${900 * s}px`;
}
new ResizeObserver(() => { pasSchaal(); STUDIO.maat?.(); }).observe(podium);

// ============================================================ venster van Bound (rij 1, rij 2, statusbalk)
const MENUS = {
  bib: {
    Bestand: [["new-document", "Nieuw ontwerp…", "Ctrl+N"], ["map", "Openen…", "Ctrl+O"], ["import", "Importeren…"], "-", ["terug", "Terug naar het startvenster"]],
    Bewerken: [["studio", "Openen in de Studio", "Enter"], ["copy", "Dupliceren", "Ctrl+D"], ["rename", "Hernoemen", "F2"], ["delete", "Verwijderen", "Del"], "-", ["find_in_folder", "Tonen in map"]],
    Beeld: [["templates", "Templates", "1", true], ["ontwerpen", "Ontwerpen", "2"], ["papier", "Papier", "3"], "-", ["sorteren", "Sorteren", "▸"], ["filter", "Filter", "▸"], "-", ["taal", "Taal", "▸"]],
    Help: [["help", "Sneltoetsen…", "F1"], ["meer", "Over Bound"]],
  },
  export: {
    Bestand: [["export", "Exporteren", "Ctrl+E"], ["zip", "Alles in één map (PDF en SVG)", "Ctrl+Shift+E"], ["afdrukken", "Afdrukken…", "Ctrl+P"], "-", ["find_in_folder", "Map openen", "Ctrl+Shift+O"], ["map", "Map kiezen…"], "-", ["library", "Naar het hoofdmenu", "Ctrl+H"], ["terug", "Terug naar het startvenster"]],
    Instellingen: [["grijsbord", "Grijsbord en voorraad…"], ["taal", "Taal van de PDF", "▸"], ["afdrukken", "Papier voor de print 1:1", "▸"], "-", ["profiel", "Materiaalprofielen…"]],
    Beeld: [["vellen", "Eén pagina", "", true], ["templates", "Alle pagina's als raster"], "-", ["fit_to_frame", "Passend", "Ctrl+0"], ["ware-grootte", "Ware grootte", "Ctrl+1"]],
    Help: [["help", "Sneltoetsen…", "F1"], ["meer", "Over Bound"]],
  },
  studio: {
    Bestand: [["new-document", "Nieuw ontwerp…", "Ctrl+N"], ["map", "Openen…", "Ctrl+O"], ["save", "Opslaan", "Ctrl+S"], ["save", "Opslaan als…", "Ctrl+Shift+S"], ["versies", "Versies…"], "-", ["export", "Exporteren", "▸"], ["check-export", "PDF…", "Ctrl+E"], "-", ["library", "Naar het hoofdmenu", "Ctrl+H"], ["terug", "Terug naar het startvenster"]],
    Bewerken: [["undo", "Ongedaan maken: breedte 160", "Ctrl+Z"], ["redo", "Opnieuw", "Ctrl+Y"], "-", ["vrij", "Vrij boetseren", "F"], ["goed", "Doorvoeren", "", "grijs"], ["delete", "Deel verwijderen", "Del", "grijs"]],
    Beeld: [["drie-d", "3D", "F5", true], ["uitslag", "Uitslagen", "F6"], ["vellen", "Vellen", "F7"], "-", ["fit_to_frame", "Passend", "Ctrl+0"], ["bovenaanzicht", "Bovenaanzicht", "T"], "-", ["maten-tonen", "Maten tonen", "M"], ["scharnier", "Scharnieren tonen", "S"], ["open-dicht", "Open en dicht", "▸"], "-", ["taal", "Taal", "▸"]],
    Ontwerp: "info",
    Bekleden: [["penseel", "Penseel", "B"], ["pipet", "Pipet", "I"], ["eraser", "Gum", "E"], ["papier-draaien", "Papier draaien", "R"], "-", ["palet", "Palet", "", true], ["bekleding", "Bekleding (venster)"], "-", ["papier", "Papierbibliotheek…"], ["papier", "Papier toevoegen…"], ["penseel", "Alles bekleden met", "▸"], "-", ["profiel", "Materiaalprofielen…"], ["waarschuwing", "Niet beklede vlakken tonen"]],
    Venster: [["gereedschap", "Gereedschap", "", true], ["materiaal", "Eigenschappen", "F4", true], ["palet", "Palet", "", true], ["stuklijst", "Stuklijst"], ["bekleding", "Bekleding"], ["controles", "Meldingen"], "-", ["meer", "Doorzichtige vensters", "", true], ["meer", "Indeling herstellen"]],
    Help: [["help", "Sneltoetsen…", "F1"], ["meer", "Over Bound"]],
  },
};
IC.palet = IC.papier;

function regel(r) {
  if (r === "-") return "<hr>";
  const [i, naam, toets = "", extra] = r;
  const grijs = extra === "grijs";
  const vink = extra === true;
  return `<div class="regel${grijs ? " grijs" : ""}" role="menuitem">${vink ? ic("goed", "ic k") : ic(i, "ic k")}<span>${esc(naam)}</span><span class="toets">${esc(toets === "▸" ? "" : toets)}</span><span>${toets === "▸" ? "▸" : ""}</span></div>`;
}
function ontwerpMenu() {
  return `<dl class="info"><dt>template</dt><dd>D2</dd><dt>delen</dt><dd>32</dd><dt>buiten</dt><dd>168 × 129 × 138</dd><dt>karton</dt><dd>3,9 dm²</dd><dt>lades</dt><dd>3</dd><dt>berekend</dt><dd>12 maten</dd></dl><hr>`
    + [["templates", "Template wisselen…"], "-", ["materiaal", "Eigenschappen (venster)", "F4", true], ["profiel", "Eenvoudig / Alles", "Ctrl+Shift+E"], "-", ["sluiting", "Sluiting", "▸"], ["deellijn", "Deellijn", "▸"], ["lade", "Lades", "▸"], ["vakken", "Vakindeling", "▸", "grijs"], "-", ["ruler", "Nagemeten maten wissen"], ["stuklijst", "Stuklijst (venster)"]].map(regel).join("");
}
function menubalk(soort, titel) {
  const m = MENUS[soort];
  return `<div class="menubalk">
    <button class="terug" title="Terug naar het startvenster">${ic("terug", "ic k")}Bound</button><span class="streep"></span>
    <div class="menus">${Object.keys(m).map((k) => `<div class="menu"><button aria-expanded="false" data-menu="${k}">${k}</button></div>`).join("")}</div>
    <div class="titel">${titel}</div>
    <div class="schermen" role="tablist">
      <button role="tab" aria-selected="${soort === "bib"}" data-naar="templates">${ic("library", "ic k")}Hoofdmenu</button>
      <button role="tab" aria-selected="${soort === "studio"}" data-naar="studio">${ic("studio", "ic k")}Studio</button>
      <button role="tab" aria-selected="${soort === "export"}" data-naar="export">${ic("check-export", "ic k")}Export</button>
    </div>
    ${soort === "studio" ? `<span class="streep"></span><div class="schakelaars">
      <button class="knop aan" data-venster="gereedschap" title="Gereedschap">${ic("gereedschap")}</button>
      <button class="knop aan" data-venster="eig" title="Eigenschappen (F4)">${ic("materiaal")}</button>
      <button class="knop aan" data-venster="palet" title="Palet">${ic("papier")}</button>
      <button class="knop" data-venster="stuklijst" title="Stuklijst">${ic("stuklijst")}</button></div>` : ""}
  </div>`;
}
let openMenu = null;
app.addEventListener("click", (e) => {
  const mb = e.target.closest("[data-menu]");
  if (mb) {
    sluitMenu();
    const soort = app.dataset.soort;
    const inh = MENUS[soort][mb.dataset.menu];
    const d = document.createElement("div");
    d.className = "dropdown";
    d.setAttribute("role", "menu");
    d.innerHTML = inh === "info" ? ontwerpMenu() : inh.map(regel).join("");
    mb.parentElement.appendChild(d);
    mb.setAttribute("aria-expanded", "true");
    openMenu = { d, mb };
    e.stopPropagation();
    return;
  }
  if (openMenu && !e.target.closest(".dropdown")) sluitMenu();
  else if (e.target.closest(".dropdown .regel")) sluitMenu();
  const n = e.target.closest("[data-naar]");
  if (n) toon(n.dataset.naar);
});
app.addEventListener("mouseover", (e) => {
  const mb = e.target.closest("[data-menu]");
  if (openMenu && mb && mb !== openMenu.mb) mb.click();
});
function sluitMenu() { if (openMenu) { openMenu.d.remove(); openMenu.mb.setAttribute("aria-expanded", "false"); openMenu = null; } }
document.addEventListener("keydown", (e) => { if (e.key === "Escape") sluitMenu(); });

function toast(tekst) {
  app.querySelector(".toast")?.remove();
  const t = document.createElement("div");
  t.className = "toast";
  t.setAttribute("role", "status");
  t.innerHTML = `${ic("help", "ic k")}<span class="tekst">${esc(tekst)}</span><button class="knop" aria-label="Sluiten">${ic("sluiten", "ic k")}</button>`;
  t.querySelector("button").onclick = () => t.remove();
  app.querySelector(".inhoud")?.appendChild(t);
  setTimeout(() => t.remove(), 4000);
}

// ============================================================ hoofdmenu
const HMTABS = [
  { id: "templates", ic: "templates", naam: "Templates", sub: "19 modellen · kies en begin" },
  { id: "ontwerpen", ic: "ontwerpen", naam: "Ontwerpen", sub: `${ONTWERPEN.length} eigen ontwerpen` },
  { id: "papier", ic: "papier", naam: "Papier", sub: `${PAPIER.length} soorten · linnen, marmer, Japans` },
];
let kaarten = [];
function hoofdmenu(tab) {
  const werk = {
    templates: `<button class="knop" title="Nieuw ontwerp van de gekozen template (Enter)">${ic("new-document")}</button><button class="knop" title="Importeren">${ic("import")}</button><span class="streep"></span>
      <div class="opties"><div class="veld" style="width:240px">${ic("zoeken", "ic k")}<input style="width:200px;text-align:left" placeholder="Zoeken" aria-label="Zoeken"></div>
      <div class="chips"><button aria-pressed="true">Alle</button><button>Dozen</button><button>Kasten en lades</button></div></div>
      <button class="primair" data-naar="studio">${ic("studio", "ic k")}Openen</button>`,
    ontwerpen: `<button class="knop" title="Nieuw ontwerp (Ctrl+N)">${ic("new-document")}</button><button class="knop" title="Importeren">${ic("import")}</button><span class="streep"></span>
      <button class="knop" title="Openen in de Studio (Enter)">${ic("studio")}</button><button class="knop" title="Dupliceren (Ctrl+D)">${ic("copy")}</button><button class="knop" title="Hernoemen (F2)">${ic("rename")}</button><button class="knop" title="Verwijderen (Del)">${ic("delete")}</button><button class="knop" title="Tonen in map">${ic("find_in_folder")}</button><span class="streep"></span>
      <div class="opties"><div class="veld" style="width:240px">${ic("zoeken", "ic k")}<input style="width:200px;text-align:left" placeholder="Zoeken" aria-label="Zoeken"></div><button class="knop" title="Sorteren: laatst bewerkt">${ic("sorteren")}</button></div>
      <button class="primair" data-naar="studio">${ic("studio", "ic k")}Openen</button>`,
    papier: `<button class="knop" title="Papier toevoegen">${ic("papier")}</button><button class="knop" title="Bewerken">${ic("rename")}</button><button class="knop" title="Dupliceren">${ic("copy")}</button><button class="knop" title="Verwijderen">${ic("delete")}</button><span class="streep"></span><button class="knop" title="Ware grootte">${ic("ware-grootte")}</button><span class="streep"></span>
      <div class="opties"><div class="veld" style="width:240px">${ic("zoeken", "ic k")}<input style="width:200px;text-align:left" placeholder="Zoeken" aria-label="Zoeken"></div></div>
      <button class="primair">${ic("penseel", "ic k")}Op het palet</button>`,
  }[tab];
  app.dataset.soort = "bib";
  app.innerHTML = menubalk("bib", `<b>Boxbuilder 3D Suite</b>`)
    + `<div class="werkbalk">${werk}</div>`
    + `<div class="inhoud"><div class="hm"><div class="hmtabs" role="tablist">${HMTABS.map((t) => `<button class="hmtab" role="tab" aria-selected="${t.id === tab}" data-hm="${t.id}">${ic(t.ic)}<div><b>${t.naam}</b><span>${t.sub}</span></div></button>`).join("")}</div><div class="hmlijf" id="hmlijf"></div></div></div>`
    + `<div class="statusbalk"><div class="hulp"><span>${tab === "templates" ? "Muis op een kaart: de beweging speelt · Dubbelklik: nieuw ontwerp" : tab === "ontwerpen" ? "Dubbelklik: openen in de Studio" : "Kies papier · Dubbelklik: bewerken"}</span></div><div>${tab === "templates" ? "19 templates" : tab === "ontwerpen" ? `${ONTWERPEN.length} ontwerpen` : `${PAPIER.length} soorten`}</div><div>Documenten\\Bound\\Boxbuilder</div></div>`;
  app.querySelectorAll("[data-hm]").forEach((b) => (b.onclick = () => toon(b.dataset.hm)));
  const lijf = $("#hmlijf");
  kaarten.forEach((k) => k?.stop());
  kaarten = [];
  if (tab === "templates") {
    lijf.innerHTML = GROEPEN.map((g) => `<h3>${esc(g.naam)} <span class="tel">${g.sleutels.length}</span></h3><div class="tkaarten">${g.sleutels.map((s) => { const m = MOTOR.modellen.get(s); return `<button class="tkaart${s === "d2" ? " gekozen" : ""}" data-k="${s}"><canvas></canvas><span class="nm"><b>${esc(m?.e.naam ?? s)}</b></span></button>`; }).join("")}</div>`).join("");
    lijf.querySelectorAll(".tkaart").forEach((b) => {
      const k = MOTOR.kaart(b.querySelector("canvas"), b.dataset.k);
      kaarten.push(k);
      requestAnimationFrame(() => k?.teken(0));
      b.addEventListener("mouseenter", () => k?.speel());
      b.addEventListener("focus", () => k?.speel());
      b.addEventListener("click", () => { lijf.querySelectorAll(".tkaart").forEach((x) => x.classList.toggle("gekozen", x === b)); });
      b.addEventListener("dblclick", () => (b.dataset.k === "d2" ? toon("studio") : toast("In deze mockup opent alleen de Ladekast met diagonale deuren.")));
    });
  } else if (tab === "ontwerpen") {
    lijf.innerHTML = `<h3>Laatst bewerkt <span class="tel">· voorbeelden</span></h3><div class="tkaarten">${ONTWERPEN.map((o, i) => `<button class="tkaart${i === 0 ? " gekozen" : ""}" data-i="${i}"><canvas></canvas><span class="nm"><b>${esc(o.naam)}</b><span>${esc(MOTOR.modellen.get(o.t)?.e.naam ?? "")} · ${esc(o.maat)} · ${esc(o.bew)}</span></span></button>`).join("")}</div>`;
    lijf.querySelectorAll(".tkaart").forEach((b) => {
      const o = ONTWERPEN[+b.dataset.i];
      const m = MOTOR.modellen.get(o.t);
      const k = MOTOR.kaart(b.querySelector("canvas"), o.t, (bl) => o.kleuren[m.e.groep[bl]] ?? o.kleuren._ ?? MOTOR.KLEUR._);
      kaarten.push(k);
      requestAnimationFrame(() => k?.teken(0));
      b.addEventListener("mouseenter", () => k?.speel());
      b.addEventListener("dblclick", () => (o.t === "d2" ? toon("studio") : toast("In deze mockup opent alleen de Ladekast.")));
    });
  } else {
    const cats = ["Alle", ...new Set(PAPIER.map((p) => p.cat))];
    lijf.innerHTML = `<div class="filterrij"><div class="chips">${cats.map((c, i) => `<button aria-pressed="${i === 0}" data-cat="${c}">${c}</button>`).join("")}</div><span class="zacht" style="margin-left:auto">voorbeelden</span></div>
      <div class="pkaarten">${PAPIER.map((p) => `<button class="pkaart" data-cat="${p.cat}"><div class="staal" style="background:${p.staal}"></div><span class="nm"><b>${esc(p.naam)}</b><span title="Looprichting: ${p.lr}">${ic(p.lr === "geen" ? "meer" : "looprichting", "ic").replace('class="ic"', `class="ic" style="transform:rotate(${p.lr === "kort" ? 90 : 0}deg)"`)}</span><span>${esc(p.cat)} · ${esc(p.fmt)}</span><span></span></span></button>`).join("")}</div>`;
    lijf.querySelectorAll("[data-cat]").forEach((c) => c.tagName === "BUTTON" && c.closest(".chips") && (c.onclick = () => {
      lijf.querySelectorAll(".chips button").forEach((x) => x.setAttribute("aria-pressed", x === c));
      lijf.querySelectorAll(".pkaart").forEach((k) => (k.style.display = c.dataset.cat === "Alle" || k.dataset.cat === c.dataset.cat ? "" : "none"));
    }));
  }
}

// ============================================================ studio
const STUDIO = (() => {
  const D2 = () => MOTOR.modellen.get("d2");
  const st = { gereedschap: "selection", t: 0.45, gekozen: -1, paper: "marmer", niveau: "eenvoudig", toon: { gereedschap: true, eig: true, palet: true }, maten: false, aanw: null, toew: {}, open: { kast: true, lades: true, deuren: false, buiten: false, materiaal: false } };
  let r3 = null, ts = null, cam = null, el = null, laag = null;
  let draai = { th: 0.66, ph: 0.62, zoom: 1 };
  const PKLEUR = Object.fromEntries([...PAPIER, GRIJSBORD].map((p) => [p.id, p.kleur]));

  // standaard bekleding (voorbeeld): deuren marmer, middendriehoek linnen, kast zand, lades oker
  function standaardToewijzing() {
    const m = D2();
    m.e.ids.forEach((id, b) => {
      const g = m.e.groep[b];
      st.toew[b] = g === "deur" ? "marmer" : g === "middendriehoek" ? "linnen-ant" : g === "lade" ? (id.startsWith("LV") ? "linnen-oker" : "japans") : "zand";
    });
  }
  const kleurVan = (b) => {
    const k = new THREE.Color(PKLEUR[st.toew[b]] ?? GRIJSBORD.kleur);
    if (b === st.gekozen) k.lerp(new THREE.Color("#e34234"), 0.55);
    else if (st.gekozen >= 0 && D2().e.groep[b] === D2().e.groep[st.gekozen] && groepVan(st.gekozen) === "lades" && laadeNr(b) === laadeNr(st.gekozen)) k.lerp(new THREE.Color("#e34234"), 0.3);
    return k;
  };
  const laadeNr = (b) => (D2().e.ids[b].match(/(\d)/) ?? [])[1];
  const groepVan = (b) => { const g = D2().e.groep[b]; return g === "lade" ? "lades" : g === "deur" || g === "middendriehoek" ? "deuren" : "kast"; };
  const naamVan = (b) => {
    const id = D2().e.ids[b];
    const NM = { Z: "Zijwand kast", R: "Achterwand kast", P: "Plaat kast", LB: "Bodem lade", LV: "Voorkant lade", LZ: "Zijkant lade", DZ: "Zijwand deur", DV: "Voorwand deur", DD: "Driehoek deur", MD: "Middendriehoek" };
    const code = id.replace(/[0-9]+[ab]?$/, "").replace(/[LR]$/, (x) => (id.startsWith("D") ? x : "")).replace(/[LR]$/, "");
    const basis = NM[code] ?? NM[code.slice(0, 2)] ?? id;
    return `${basis} · ${id}`;
  };

  // ---- maten op het model (wereldpunten van de D2, uit de kern)
  const MATEN = {
    breedte: [[-80, 70, 62.5], [80, 70, 62.5], "160"],
    diepte: [[80, 4, -62.5], [80, 4, 62.5], "125"],
    "lade-hoogte": [[-80, 4, 62.5], [-80, 46, 62.5], "42"],
    aantal: null,
    terug: [[-60, 25, 60.9], [-60, 25, 62.5], "1,6"],
    punt: [[0, 138, 64.5], [0, 138, 64.5], "84"],
    "punt-l": [[-84, 138, -64.5], [-84, 138, -64.5], "0"],
    "punt-r": [[84, 138, -64.5], [84, 138, -64.5], "168"],
    "m-breedte": [[-84, 0, 64.5], [84, 0, 64.5], "168"],
    "m-diepte": [[84, 0, -64.5], [84, 0, 64.5], "129"],
    "m-hoogte": [[84, 0, 64.5], [84, 138, 64.5], "138"],
    "k-breedte": [[-82, 2, 62.5], [82, 2, 62.5], "164"],
    "k-diepte": [[82, 2, -64.5], [82, 2, 62.5], "127"],
    "k-hoogte": [[82, 2, 62.5], [82, 136, 62.5], "134"],
    dikte: [[-84, 120, 64.5], [-82, 120, 64.5], "2"],
    omslag: null, flap: null,
  };

  function veldrij(m) {
    const [id, icoon, woord, waarde, eenheid, opt = {}] = m;
    const tip = opt.tip ? ` title="${esc(opt.tip)}"` : "";
    let invoer;
    if (opt.stapper) invoer = `<div class="stapper"><button aria-label="minder">−</button><b>${waarde}</b><button aria-label="meer">+</button></div>`;
    else if (opt.wissel !== undefined) invoer = `<div class="veld" style="border:0;background:transparent;justify-content:flex-end"><button class="wissel" aria-pressed="${opt.wissel}" aria-label="${esc(woord)}"></button></div>`;
    else invoer = `<div class="veld${opt.vast ? " vast" : ""}"><input value="${waarde}" ${opt.vast ? "readonly" : ""} aria-label="${esc(woord)}"><span class="eenheid">${eenheid}</span></div>`;
    const na = opt.vast ? `<button class="meet" title="Vrijgeven: zelf invullen">${ic("b-afgeleid")}</button>` : opt.meet ? `<button class="meet" title="Nameten: gemeten maat invullen">${ic("ruler")}</button>` : "<span></span>";
    return `<div class="vr" data-maat="${id}"${tip}>${ic(icoon)}<span class="wrd">${woord}</span>${invoer}${na}</div>`;
  }
  function groep(id, icoon, naam, sam, inhoud, plaats) {
    return `<section class="eg${st.open[id] ? " open" : ""}" data-g="${id}"><button aria-expanded="${!!st.open[id]}"><svg class="ic pijltje" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5L7.5 6L4 9.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>${ic(icoon)}<span>${naam}</span>${plaats ? `<span class="plaats">${ic("b-" + plaats)}${plaats}</span>` : ""}<span class="sam">${sam}</span></button><div class="rijen">${inhoud}</div></section>`;
  }
  function eigenschappen() {
    const alles = st.niveau === "alles";
    const sub = (t) => `<div class="subkop">${t}</div>`;
    return `<div class="niveau"><div class="groep" role="group" aria-label="Niveau"><button aria-pressed="${!alles}" data-niveau="eenvoudig">Eenvoudig</button><button aria-pressed="${alles}" data-niveau="alles">Alles</button></div><span class="zacht" style="margin-left:auto">${alles ? "22 velden" : "9 velden"}</span></div>`
      + groep("kast", "kast", "Kast", "160 × 125", [
        ["breedte", "b-x", "breedte", "160", "mm", { meet: true, tip: "Breedte binnen de kast (Bi): langs de voorkant" }],
        ["diepte", "b-z", "diepte", "125", "mm", { meet: true, tip: "Diepte binnen de kast (D): van voor naar achter" }],
      ].map(veldrij).join("") + (alles ? sub("buitenmaat kast") + [["k-breedte", "b-x", "breedte", "164", "mm", { vast: true }], ["k-diepte", "b-z", "diepte", "127", "mm", { vast: true }], ["k-hoogte", "b-y", "hoogte", "134", "mm", { vast: true }]].map(veldrij).join("") : ""), "binnen")
      + groep("lades", "lade", "Lades", "3 × 42", [
        ["aantal", "b-aantal", "aantal", "3", "", { stapper: true, tip: "Aantal lades (n)" }],
        ["lade-hoogte", "b-y", "hoogte", "42", "mm", { meet: true, tip: "Hoogte van één ladevak (Hk)" }],
        ...(alles ? [["front", "lade", "frontplaat", "", "", { wissel: false, tip: "Een losse frontplaat op elke lade" }], ["terug", "b-terug", "terugligging", "1,6", "mm", { vast: true, tip: "Hoe ver de voorkant van de lade achter de kast ligt (r)" }]] : []),
        ["lusje", "sluiting", "lusje", "midden", "", { tip: "Lusje om de lade te openen" }],
      ].map(veldrij).join("").replace('value="midden" aria-label="lusje"><span class="eenheid"></span>', 'value="midden ▾" aria-label="lusje" style="text-align:left"><span class="eenheid"></span>'))
      + groep("deuren", "deur", "Deuren", "deellijn 84", [
        ["punt", "b-punt", "punt voor", "84", "mm", { tip: "Waar de deuren elkaar raken, op de voorkant (S)" }],
        ...(alles ? [["punt-l", "b-punt", "punt achter links", "0", "mm", { tip: "PL" }], ["punt-r", "b-punt", "punt achter rechts", "168", "mm", { tip: "PR" }]] : []),
        ["hoek", "b-hoek", "opening", "110", "°", { vast: true, tip: "De deuren gaan 110° open" }],
      ].map(veldrij).join(""))
      + groep("buiten", "maten-tonen", "Buitenmaat", "168 × 129 × 138", [
        ["m-breedte", "b-x", "breedte", "168", "mm", { vast: true }],
        ["m-diepte", "b-z", "diepte", "129", "mm", { vast: true }],
        ["m-hoogte", "b-y", "hoogte", "138", "mm", { vast: true }],
      ].map(veldrij).join(""), "buiten")
      + groep("materiaal", "materiaal", "Materiaal", "grijsbord 2", `<div class="profielkeuze">${ic("profiel", "ic k")}<select aria-label="Materiaalprofiel"><option>Grijsbord 2 · linnen 0,3</option><option>Grijsbord 1,5 · papier</option><option>Grijsbord 2,5 · linnen 0,4</option></select></div>`
        + (alles ? [["dikte", "b-dikte", "dikte grijsbord", "2", "mm"], ["dikte-l", "b-dikte", "dikte linnen", "0,3", "mm"], ["omslag", "b-omslag", "omslag", "15", "mm"], ["flap", "b-flap", "flap", "12", "mm"], ["speling-k", "b-speling", "speling kraag", "0,2", "mm"]].map(veldrij).join("") : ""));
  }

  function opties() {
    if (st.gekozen >= 0) {
      const b = st.gekozen;
      const p = PAPIER.find((x) => x.id === st.toew[b]) ?? GRIJSBORD;
      return `${ic(D2().e.groep[b] === "lade" ? "lade" : D2().e.groep[b] === "deur" ? "deur" : "kast", "ic k")}<b>${esc(naamVan(b))}</b><span class="streep"></span><span class="zacht">papier</span><span class="staal" style="width:22px;height:18px;border:1px solid var(--rand);background:${p.staal ?? p.kleur}"></span><select class="keuze" aria-label="Papier">${PAPIER.map((x) => `<option${x.id === p.id ? " selected" : ""}>${esc(x.naam)}</option>`).join("")}</select><span class="zacht">methode</span><select class="keuze"><option>kruis</option><option>in één vel</option></select><span class="streep"></span><button class="knop" title="Papier draaien 90° links">${ic("undo")}</button><button class="knop" title="Papier draaien 90° rechts">${ic("redo")}</button><span class="tekst">0°</span>`;
    }
    const g = st.gereedschap;
    if (g === "penseel") { const p = PAPIER.find((x) => x.id === st.paper); return `${ic("penseel", "ic k")}<span class="staal" style="width:28px;height:18px;border:1px solid var(--rand);background:${p.staal}"></span><b>${esc(p.naam)}</b><span class="zacht">klik op een vlak</span><span class="streep"></span><div class="chips"><button aria-pressed="true">alle lades</button><button>per lade</button></div>`; }
    if (g === "eraser") return `${ic("eraser", "ic k")}<span class="zacht">klik op een vlak: niet bekleden</span>`;
    if (g === "pipet") return `${ic("pipet", "ic k")}<span class="zacht">klik op een vlak: dat papier wordt actief</span>`;
    if (g === "deellijn") return `${ic("deellijn", "ic k")}<span class="tekst">punt voor 84 mm · hoek 45°</span><span class="streep"></span><button class="tknop">standaard</button><button class="tknop">hoek tot hoek</button>`;
    if (g === "sluiting") return `${ic("sluiting", "ic k")}<div class="chips"><button>pen en lus</button><button aria-pressed="true">lusje</button><button>geen</button></div><span class="streep"></span><span class="zacht">symmetrie</span><button class="wissel" aria-pressed="true" aria-label="symmetrie"></button>`;
    return `<span class="zacht">Kiezen:</span><div class="chips"><button aria-pressed="true">delen</button><button>vlakken</button><button disabled>vakken</button></div>`;
  }
  const GER = [["selection", "Kiezen (V)"], ["penseel", "Penseel (B)"], ["pipet", "Pipet (I)"], ["eraser", "Gum (E)"], ["papier-draaien", "Papier draaien (R)"], ["sluiting", "Sluiting (P)"], ["deellijn", "Deellijn (D)"], ["vakken", "Vakken (W) – niet bij deze template", true], ["meten", "Meten (Q)"], ["vrij", "Vrij boetseren (F)"]];

  function hulptekst() {
    return { selection: "Klik kiest een deel · slepen draait · wiel zoomt", penseel: "Klik op een vlak: papier erop", pipet: "Klik op een vlak: papier oppakken", eraser: "Klik op een vlak: niet bekleden", "papier-draaien": "Klik op een vlak: 90° draaien", sluiting: "Sleep een lusje langs de rand", deellijn: "Sleep de punten van de deellijn", meten: "Klik twee punten", vrij: "Vrij boetseren" }[st.gereedschap] ?? "";
  }

  function bouw() {
    app.dataset.soort = "studio";
    const m = D2();
    if (!Object.keys(st.toew).length) standaardToewijzing();
    app.innerHTML = menubalk("studio", `<b>Ladekast blauw marmer</b><span class="nietbewaard" title="Niet bewaard"></span>`)
      + `<div class="werkbalk">
        <button class="knop" title="Nieuw (Ctrl+N)">${ic("new-document")}</button><button class="knop" title="Openen (Ctrl+O)">${ic("map")}</button><button class="knop" title="Opslaan (Ctrl+S)">${ic("save")}</button><span class="streep"></span>
        <button class="knop" title="Ongedaan maken: breedte 160 (Ctrl+Z)">${ic("undo")}</button><button class="knop" title="Opnieuw (Ctrl+Y)">${ic("redo")}</button><span class="streep"></span>
        <div class="groep" role="group" aria-label="Weergave"><button class="knop aan" data-w="3d" title="3D (F5)">${ic("drie-d")}</button><button class="knop" data-w="uitslag" title="Uitslagen (F6)">${ic("uitslag")}</button><button class="knop" data-w="vellen" title="Vellen (F7)">${ic("vellen")}</button></div><span class="streep"></span>
        <button class="knop" data-a="passend" title="Passend (Ctrl+0)">${ic("fit_to_frame")}</button><button class="knop" data-a="boven" title="Bovenaanzicht (T)">${ic("bovenaanzicht")}</button><button class="knop${st.maten ? " aan" : ""}" data-a="maten" title="Maten tonen (M)">${ic("maten-tonen")}</button><button class="knop" data-a="scharnier" title="Scharnieren tonen (S)">${ic("scharnier")}</button><button class="knop" data-a="open" title="Open en dicht">${ic("open-dicht")}</button><span class="streep"></span>
        <div class="opties" id="opties">${opties()}</div>
        <button class="primair" data-naar="export" title="Naar Export (Ctrl+E)">${ic("check-export", "ic k")}PDF</button>
      </div>
      <div class="inhoud canvas"><div class="studio3d" id="s3d"><canvas></canvas><svg class="maatlaag" id="maatlaag"></svg></div>
        <div class="venster gereedschap doorzichtig" id="v-gereedschap" style="left:12px;top:12px${st.toon.gereedschap ? "" : ";display:none"}"><div class="greep" title="Slepen">${ic("meer", "ic m")}<span class="naam"></span><button class="knop" data-sluit="gereedschap" aria-label="Sluiten">${ic("sluiten")}</button></div><div class="rooster">${GER.map(([g, n, grijs]) => `<button class="knop${st.gereedschap === g ? " aan" : ""}" data-g2="${g}" title="${n}" ${grijs ? "disabled" : ""}>${ic(g)}</button>`).join("")}</div></div>
        <div class="venster palet doorzichtig" id="v-palet" style="left:12px;bottom:12px${st.toon.palet ? "" : ";display:none"}"><div class="greep">${ic("meer", "ic m")}<span class="naam">Palet</span><button class="knop" data-sluit="palet" aria-label="Sluiten">${ic("sluiten")}</button></div>
          <div class="stalen">${PAPIER.slice(0, 6).map((p) => `<button class="staalknop" style="background:${p.staal}" data-p="${p.id}" aria-pressed="${p.id === st.paper}" title="${esc(p.naam)}"></button>`).join("")}<button class="staalknop extra" title="Papier toevoegen uit de bibliotheek">${ic("papier")}</button><button class="staalknop extra" data-gum title="Gum: niet bekleden (E)">${ic("eraser")}</button></div><div class="naam" id="paletnaam">${esc(PAPIER.find((p) => p.id === st.paper).naam)}</div></div>
        <div class="venster eig" id="v-eig"${st.toon.eig ? "" : ' style="display:none"'}><div class="greep">${ic("meer", "ic m")}<span class="naam">Eigenschappen</span><button class="knop" data-sluit="eig" aria-label="Sluiten">${ic("sluiten")}</button></div><div class="lijf" id="eiglijf">${eigenschappen()}</div></div>
      </div>
      <div class="statusbalk"><div class="hulp"><span id="hulp">${hulptekst()}</span></div><div id="sbsel">${st.gekozen >= 0 ? esc(naamVan(st.gekozen)) : "niets gekozen"}</div><button class="chip">${ic("goed")}geen meldingen</button><div>${ic("maten-tonen")}168 × 129 × 138 mm</div><div>32 delen</div><div>${ic("grijsbord")}3,9 dm²</div><div>${ic("vellen")}4 vellen</div><div class="zoom"><button aria-label="Uitzoomen">−</button><input type="range" min="50" max="300" value="100" aria-label="Zoom" id="zoom"><button aria-label="Inzoomen">+</button><span id="zoomtxt">100 %</span></div></div>`;
    el = $("#s3d");
    laag = $("#maatlaag");
    if (r3) r3.dispose();
    r3 = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r3.setClearColor(0x000000, 0);
    r3.outputColorSpace = THREE.SRGBColorSpace;
    el.replaceChild(r3.domElement, el.querySelector("canvas"));
    ts = MOTOR.tafereel(m, kleurVan);
    ts.zet(st.t);
    koppel();
    maat();
  }

  function camZet() {
    const W = el.clientWidth, H = el.clientHeight;
    const vrij = W - (st.toon.eig ? 304 : 0);
    const dir = new THREE.Vector3(Math.sin(draai.th) * Math.cos(draai.ph), Math.sin(draai.ph), Math.cos(draai.th) * Math.cos(draai.ph));
    cam = MOTOR.camera(D2(), vrij, H, 0.1, dir);
    // het model midden in de vrije ruimte (links van Eigenschappen), met zoom
    const cx = (cam.left + cam.right) / 2, cy = (cam.top + cam.bottom) / 2;
    const hb = (cam.right - cam.left) / 2 / draai.zoom, hh = (cam.top - cam.bottom) / 2 / draai.zoom;
    const extra = ((W - vrij) / vrij) * hb * 2;
    cam.left = cx - hb; cam.right = cx + hb + extra; cam.top = cy + hh; cam.bottom = cy - hh;
    cam.updateProjectionMatrix();
  }
  function maat() {
    if (!el || !r3) return;
    const d = Math.min(3, (window.devicePixelRatio || 1) * (window.__schaal || 1));
    r3.setPixelRatio(d);
    r3.setSize(el.clientWidth, el.clientHeight, false);
    camZet();
    teken();
  }
  function teken() {
    if (!r3 || !cam) return;
    ts.zet(st.t);
    r3.render(ts.sc, cam);
    tekenMaten();
  }
  function proj(p) {
    const v = new THREE.Vector3(...p).project(cam);
    return [(v.x + 1) / 2 * el.clientWidth, (1 - v.y) / 2 * el.clientHeight];
  }
  function maatlijn(id, sterk) {
    const mm = MATEN[id];
    if (!mm) return "";
    const [a, b, tekst] = mm;
    const kleur = sterk ? "#e34234" : "#2a2620";
    const A = proj(a), B = proj(b);
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    if (L < 2) {
      return `<circle cx="${A[0]}" cy="${A[1]}" r="6" fill="${kleur}" stroke="#faf5ea" stroke-width="2"/>${chip(A[0] + 10, A[1] - 12, tekst, kleur)}`;
    }
    const ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, nx = -uy, ny = ux;
    const kop = (P, s) => `<path d="M${P[0]} ${P[1]}L${P[0] - s * ux * 9 + nx * 3.6} ${P[1] - s * uy * 9 + ny * 3.6}L${P[0] - s * ux * 9 - nx * 3.6} ${P[1] - s * uy * 9 - ny * 3.6}Z" fill="${kleur}"/>`;
    const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    return `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#faf5ea" stroke-width="5" opacity=".8"/><line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${kleur}" stroke-width="${sterk ? 2.2 : 1.4}"/>${kop(B, 1)}${kop(A, -1)}${chip(M[0], M[1], tekst, kleur)}`;
  }
  function chip(x, y, t, kleur) {
    const w = t.length * 7.5 + 12;
    return `<rect x="${x - w / 2}" y="${y - 10}" width="${w}" height="20" rx="3" fill="${kleur}"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" class="maatlabel" fill="#faf5ea">${t}</text>`;
  }
  function tekenMaten() {
    if (!laag) return;
    let s = "";
    if (st.maten) s += ["breedte", "diepte", "lade-hoogte", "m-hoogte"].filter((k) => k !== st.aanw).map((k) => maatlijn(k, false)).join("");
    if (st.aanw) s += maatlijn(st.aanw, true);
    laag.innerHTML = s;
  }
  function vernieuwKleur() { ts.kleuren(kleurVan); teken(); }

  function kies(b) {
    st.gekozen = b;
    vernieuwKleur();
    $("#opties").innerHTML = opties();
    $("#sbsel").textContent = b >= 0 ? naamVan(b) : "niets gekozen";
    if (b >= 0 && st.toon.eig) {
      const g = groepVan(b);
      st.open[g] = true;
      $("#eiglijf").innerHTML = eigenschappen();
      const sec = $(`[data-g="${g}"]`);
      sec.classList.add("flits");
      sec.scrollIntoView({ block: "nearest" });
      setTimeout(() => sec.classList.remove("flits"), 700);
    }
  }
  function pak(e) {
    const r = el.getBoundingClientRect();
    const s = window.__schaal || 1;
    const x = ((e.clientX - r.left) / s / el.clientWidth) * 2 - 1, y = -((e.clientY - r.top) / s / el.clientHeight) * 2 + 1;
    const rc = new THREE.Raycaster();
    rc.setFromCamera(new THREE.Vector2(x, y), cam);
    const h = rc.intersectObject(ts.mesh)[0];
    return h ? D2().triBlok[h.faceIndex] : -1;
  }

  function koppel() {
    // orbit en kiezen
    let neer = null;
    el.addEventListener("pointerdown", (e) => { neer = { x: e.clientX, y: e.clientY, th: draai.th, ph: draai.ph, bewogen: false }; el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", (e) => {
      if (!neer) return;
      const dx = e.clientX - neer.x, dy = e.clientY - neer.y;
      if (Math.hypot(dx, dy) > 3) neer.bewogen = true;
      if (neer.bewogen) { draai.th = neer.th - dx * 0.008; draai.ph = Math.max(0.05, Math.min(1.45, neer.ph + dy * 0.006)); camZet(); teken(); }
    });
    el.addEventListener("pointerup", (e) => {
      if (neer && !neer.bewogen) {
        const b = pak(e);
        const g = st.gereedschap;
        if (g === "penseel" && b >= 0) { st.toew[b] = st.paper; for (const [i, id] of D2().e.ids.entries()) if (D2().e.groep[i] === D2().e.groep[b] && id.slice(0, 2) === D2().e.ids[b].slice(0, 2)) st.toew[i] = st.paper; vernieuwKleur(); }
        else if (g === "eraser" && b >= 0) { st.toew[b] = "grijsbord"; vernieuwKleur(); }
        else if (g === "pipet" && b >= 0 && st.toew[b] !== "grijsbord") { st.paper = st.toew[b]; bouw(); toast(`Actief papier: ${PAPIER.find((p) => p.id === st.paper).naam}`); }
        else kies(b);
      }
      neer = null;
    });
    el.addEventListener("wheel", (e) => { e.preventDefault(); draai.zoom = Math.max(0.5, Math.min(3, draai.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1))); $("#zoom").value = Math.round(draai.zoom * 100); $("#zoomtxt").textContent = `${Math.round(draai.zoom * 100)} %`; camZet(); teken(); }, { passive: false });
    $("#zoom").oninput = (e) => { draai.zoom = e.target.value / 100; $("#zoomtxt").textContent = `${e.target.value} %`; camZet(); teken(); };

    // gereedschap
    app.querySelectorAll("[data-g2]").forEach((b) => (b.onclick = () => {
      st.gereedschap = b.dataset.g2;
      if (st.gereedschap === "vrij") { toast("Vrij boetseren is een modus: het gereedschap wisselt. Valt buiten deze mockup."); st.gereedschap = "selection"; }
      app.querySelectorAll("[data-g2]").forEach((x) => x.classList.toggle("aan", x.dataset.g2 === st.gereedschap));
      st.gekozen = -1; vernieuwKleur();
      $("#opties").innerHTML = opties();
      $("#hulp").textContent = hulptekst();
    }));
    // palet
    app.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => {
      st.paper = b.dataset.p;
      app.querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      $("#paletnaam").textContent = PAPIER.find((p) => p.id === st.paper).naam;
      st.gereedschap = "penseel";
      app.querySelectorAll("[data-g2]").forEach((x) => x.classList.toggle("aan", x.dataset.g2 === "penseel"));
      $("#opties").innerHTML = opties();
      $("#hulp").textContent = hulptekst();
    }));
    app.querySelector("[data-gum]").onclick = () => app.querySelector('[data-g2="eraser"]').click();
    // vensters
    const zetVenster = (n, aan) => {
      st.toon[n] = aan;
      $(`#v-${n}`).style.display = aan ? "" : "none";
      app.querySelector(`[data-venster="${n}"]`)?.classList.toggle("aan", aan);
      if (n === "eig") { camZet(); teken(); }
    };
    app.querySelectorAll("[data-sluit]").forEach((b) => (b.onclick = () => zetVenster(b.dataset.sluit, false)));
    app.querySelectorAll("[data-venster]").forEach((b) => (b.onclick = () => (b.dataset.venster === "stuklijst" ? toast("Het venster Stuklijst valt buiten deze mockup.") : zetVenster(b.dataset.venster, !st.toon[b.dataset.venster]))));
    // slepen van vensters (behalve Eigenschappen: vast rechts)
    ["#v-gereedschap", "#v-palet"].forEach((s) => {
      const v = $(s), gr = v.querySelector(".greep");
      gr.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) return;
        const sc = window.__schaal || 1;
        const st0 = { x: e.clientX, y: e.clientY, l: v.offsetLeft, t: v.offsetTop };
        v.style.bottom = "auto"; v.style.top = `${st0.t}px`;
        const mv = (f) => { v.style.left = `${Math.max(0, st0.l + (f.clientX - st0.x) / sc)}px`; v.style.top = `${Math.max(0, st0.t + (f.clientY - st0.y) / sc)}px`; };
        const op = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", op); };
        addEventListener("pointermove", mv); addEventListener("pointerup", op);
      });
    });
    // eigenschappen
    const lijf = $("#eiglijf");
    lijf.addEventListener("click", (e) => {
      const n = e.target.closest("[data-niveau]");
      if (n) { st.niveau = n.dataset.niveau; lijf.innerHTML = eigenschappen(); return; }
      const g = e.target.closest(".eg > button");
      if (g) { const id = g.parentElement.dataset.g; st.open[id] = !st.open[id]; lijf.innerHTML = eigenschappen(); return; }
      const w = e.target.closest(".wissel");
      if (w) w.setAttribute("aria-pressed", w.getAttribute("aria-pressed") !== "true");
      if (e.target.closest(".meet")) toast(e.target.closest(".meet").title.startsWith("Vrij") ? "Het slot gaat open: deze maat volgt niet meer de berekening." : "Nameten: een tweede regel 'gemeten' opent onder het veld.");
    });
    const aanw = (id) => { st.aanw = id && MATEN[id] ? id : null; lijf.querySelectorAll(".vr").forEach((r) => r.classList.toggle("aanw", r.dataset.maat === st.aanw)); tekenMaten(); };
    lijf.addEventListener("pointerover", (e) => { const r = e.target.closest(".vr"); aanw(r?.dataset.maat); });
    lijf.addEventListener("pointerleave", () => aanw(document.activeElement?.closest?.(".vr")?.dataset.maat));
    lijf.addEventListener("focusin", (e) => aanw(e.target.closest(".vr")?.dataset.maat));
    // werkbalk
    app.querySelector(".werkbalk").addEventListener("click", (e) => {
      const a = e.target.closest("[data-a]")?.dataset.a;
      const w = e.target.closest("[data-w]");
      if (w) {
        app.querySelectorAll("[data-w]").forEach((x) => x.classList.toggle("aan", x === w));
        el.querySelector(".melding3d")?.remove();
        if (w.dataset.w !== "3d") { const m = document.createElement("div"); m.className = "melding3d"; m.innerHTML = `${ic(w.dataset.w)}<span>Weergave ${w.dataset.w === "uitslag" ? "Uitslagen" : "Vellen"}: zelfde vorm als nu, buiten deze mockup.</span>`; el.appendChild(m); }
      }
      if (a === "passend") { draai = { th: 0.66, ph: 0.62, zoom: 1 }; $("#zoom").value = 100; $("#zoomtxt").textContent = "100 %"; camZet(); teken(); }
      if (a === "boven") { draai.ph = 1.45; draai.th = 0; camZet(); teken(); }
      if (a === "maten") { st.maten = !st.maten; e.target.closest(".knop").classList.toggle("aan", st.maten); tekenMaten(); }
      if (a === "scharnier") toast("Scharnieren tonen: de linnen stroken in vermiljoen, met de draaias. Buiten deze mockup.");
      if (a === "open") {
        app.querySelector(".pop")?.remove();
        const b = e.target.closest(".knop");
        const p = document.createElement("div");
        p.className = "pop";
        p.style.left = `${b.offsetLeft}px`; p.style.top = "34px";
        p.innerHTML = `<label>deuren<input type="range" min="0" max="100" value="${Math.round(st.t * 100)}" data-sch><span>${Math.round(st.t * 110)}°</span></label><label>lades<input type="range" min="0" max="100" value="${Math.round(st.t * 100)}" data-sch><span>${Math.round(st.t * 60)} %</span></label><button class="tknop" data-speel>${ic("afspelen", "ic k")} dicht → open → dicht</button>`;
        app.querySelector(".werkbalk").appendChild(p);
        p.addEventListener("input", (f) => { st.t = f.target.value / 100; p.querySelectorAll("[data-sch]").forEach((x) => (x.value = f.target.value)); const sp = p.querySelectorAll("span"); sp[0].textContent = `${Math.round(st.t * 110)}°`; sp[1].textContent = `${Math.round(st.t * 60)} %`; teken(); });
        p.querySelector("[data-speel]").onclick = () => { const s0 = performance.now(); const f = (nu) => { const d = (nu - s0) / 1000; const z = (x) => x * x * (3 - 2 * x); st.t = d < 1.2 ? z(d / 1.2) : d < 1.8 ? 1 : d < 3 ? 1 - z((d - 1.8) / 1.2) : 0; teken(); if (d < 3) requestAnimationFrame(f); }; requestAnimationFrame(f); };
        setTimeout(() => document.addEventListener("pointerdown", function weg(f) { if (!f.target.closest(".pop") && !f.target.closest('[data-a="open"]')) { p.remove(); document.removeEventListener("pointerdown", weg); } }), 0);
      }
    });
  }
  return { bouw, maat: () => (app.dataset.soort === "studio" ? maat() : null) };
})();

// ============================================================ export
const EXPORT = (() => {
  const SOORTEN = [
    { id: "hand", ic: "diagram", naam: "Handleiding", tel: "29 p.", pag: [0, 1, 2, 3, 4, 6, 9, 14, 23, 25, 28], aan: true,
      onder: `<div class="chips"><button aria-pressed="true">voorblad</button><button aria-pressed="true">snijoverzicht</button><button aria-pressed="true">uitleg tekeningen</button></div>` },
    { id: "karton", ic: "grijsbord", naam: "Grijsbord", tel: "18 vellen", pag: [29, 30, 31], aan: true,
      onder: `<div class="chips"><button aria-pressed="true">A5 (A4 als nodig)</button><button>A4</button></div>` },
    { id: "papier", ic: "papier", naam: "Papier en linnen", tel: "31 vellen", pag: [47, 52, 55, 63, 77], aan: true,
      onder: `<div class="chips"><button aria-pressed="true">sierpapier</button><button aria-pressed="true">binnenpapier</button><button aria-pressed="true">linnen</button></div>` },
    { id: "print", ic: "ware-grootte", naam: "Print 1:1", tel: "106 p.", pag: [79, 81], aan: false,
      onder: `<div class="chips"><button aria-pressed="true">grijsbord</button><button aria-pressed="true">papier</button></div>` },
    { id: "uitslag", ic: "uitslag", naam: "Uitslagen", tel: "31 SVG", pag: [47, 63], aan: false, onder: "" },
  ];
  const st = { gekozen: "hand", p: 0, aan: Object.fromEntries(SOORTEN.map((s) => [s.id, s.aan])) };
  const titel = (i) => PAGINAS.find((x) => x.i === i)?.t ?? "";
  function lijst() {
    return SOORTEN.map((s) => `<div class="r${st.gekozen === s.id ? " gekozen" : ""}" data-sr="${s.id}">${ic(s.ic)}<span class="naam"><b>${s.naam}</b></span><span class="zacht" style="font-size:12px;white-space:nowrap">${s.tel}</span><button class="wissel" aria-pressed="${st.aan[s.id]}" aria-label="${esc(s.naam)} meenemen" data-w="${s.id}"></button></div>${st.aan[s.id] && s.onder ? `<div class="onder">${s.onder}</div>` : ""}`).join("");
  }
  function voorbeeld() {
    const s = SOORTEN.find((x) => x.id === st.gekozen);
    const i = s.pag[st.p];
    const nr = i + 1;
    return `<div class="voorbeeld" style="min-height:0;height:100%"><div style="min-height:0;display:grid;place-items:center;overflow:hidden"><img class="vel" src="pag/p${i}.jpg" alt="${esc(titel(i))}" style="max-width:100%;max-height:100%;background:#fff;display:block"></div>
      <div class="bladeren"><button class="knop" data-blad="-1" aria-label="Vorige">${ic("vorige")}</button><span class="tekst"><b>${nr}</b> / 184 · ${esc(titel(i).slice(0, 70))}</span><button class="knop" data-blad="1" aria-label="Volgende">${ic("volgende")}</button></div></div>`;
  }
  function bouw() {
    app.dataset.soort = "export";
    app.innerHTML = menubalk("export", `<b>Ladekast blauw marmer</b>`)
      + `<div class="werkbalk">
        <button class="knop" title="Map kiezen">${ic("map")}</button><button class="knop" title="Map openen (Ctrl+Shift+O)">${ic("find_in_folder")}</button><span class="streep"></span>
        <div class="opties"><span class="zacht">taal</span><div class="chips"><button>EN</button><button aria-pressed="true">NL</button></div><span class="streep"></span>
        <button class="tknop" data-gb style="display:flex;align-items:center;gap:6px">${ic("grijsbord", "ic k")}grijsbord A5 · 2 mm ▾</button>
        <button class="tknop" style="display:flex;align-items:center;gap:6px">${ic("afdrukken", "ic k")}print op A4 ▾</button></div>
        <button class="chip tknop" style="display:flex;align-items:center;gap:5px">${ic("goed", "ic k")}geen meldingen</button>
        <div class="split"><button class="primair" title="Exporteren (Ctrl+E)">${ic("export", "ic k")}Exporteren</button><button class="primair pijl" data-split aria-label="Meer manieren">▾</button></div>
      </div>
      <div class="inhoud"><div class="exp" style="grid-template-columns:300px 1fr"><div class="bestanden" id="exlijst">${lijst()}</div><div id="exvb" style="min-height:0;height:100%;display:grid">${voorbeeld()}</div></div></div>
      <div class="statusbalk"><div class="hulp"><span>Klik op een regel: het voorbeeld springt erheen · de schakelaar neemt het mee of niet</span></div><div>${ic("vellen")}${SOORTEN.filter((s) => st.aan[s.id] && s.id !== "uitslag").length} delen · 1 PDF</div><div>${ic("map")}Documenten\\Bound\\Boxbuilder\\Ladekast blauw marmer</div><div>laatste export: –</div></div>`;
    const ls = $("#exlijst"), vb = $("#exvb");
    ls.addEventListener("click", (e) => {
      const w = e.target.closest("[data-w]");
      if (w) { st.aan[w.dataset.w] = !st.aan[w.dataset.w]; ls.innerHTML = lijst(); return; }
      if (e.target.closest(".onder")) { const b = e.target.closest(".chips button"); if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); return; }
      const r = e.target.closest("[data-sr]");
      if (r) { st.gekozen = r.dataset.sr; st.p = 0; ls.innerHTML = lijst(); vb.innerHTML = voorbeeld(); }
    });
    vb.addEventListener("click", (e) => {
      const b = e.target.closest("[data-blad]");
      if (!b) return;
      const s = SOORTEN.find((x) => x.id === st.gekozen);
      st.p = (st.p + Number(b.dataset.blad) + s.pag.length) % s.pag.length;
      vb.innerHTML = voorbeeld();
    });
    app.querySelector("[data-split]").onclick = (e) => {
      sluitMenu();
      const d = document.createElement("div");
      d.className = "dropdown rechts"; d.style.top = "34px"; d.style.right = "6px";
      d.innerHTML = [["export", "PDF", "Ctrl+E"], ["zip", "Alles in één map (PDF en SVG)"], ["afdrukken", "Afdrukken…", "Ctrl+P"]].map(regel).join("");
      app.querySelector(".werkbalk").appendChild(d);
      openMenu = { d, mb: e.currentTarget };
      e.stopPropagation();
    };
    app.querySelector("[data-gb]").onclick = (e) => {
      app.querySelector(".paneel")?.remove();
      const p = document.createElement("div");
      p.className = "paneel"; p.style.left = `${e.currentTarget.offsetLeft}px`; p.style.top = "34px";
      p.innerHTML = `<label>formaat</label><div class="chips"><button aria-pressed="true">A5 (A4 als nodig)</button><button>A4</button></div>
        <label>dikte</label><div class="veld"><input value="2" aria-label="dikte"><span class="eenheid">mm</span></div>
        <label>looprichting</label><div class="chips"><button aria-pressed="true">lange zijde</button><button>korte zijde</button></div>
        <label>velrand</label><div style="display:flex;justify-content:flex-start"><button class="wissel" aria-pressed="true" aria-label="Velrand bijsnijden"></button></div>
        <label>voorraad</label><div class="zacht">A5 · 20 vellen &nbsp; A4 · 6 vellen &nbsp;<button class="tknop">${ic("instellingen", "ic k")} beheren</button></div>`;
      app.querySelector(".werkbalk").appendChild(p);
      setTimeout(() => document.addEventListener("pointerdown", function weg(f) { if (!f.target.closest(".paneel") && !f.target.closest("[data-gb]")) { p.remove(); document.removeEventListener("pointerdown", weg); } }), 0);
    };
  }
  return { bouw };
})();

// ============================================================ bladen
function blad(html) { app.dataset.soort = ""; return html; }

function begrippen() {
  const veel = LABELS.filter((l) => l.lab.length > 1);
  const nieuwVan = (l) => {
    const per = l.t.map((t) => NIEUW[`${l.s}@${t}`] ?? NIEUW[l.s]).filter(Boolean);
    if (per.length) return [...new Set(per)].join(" / ");
    return NIEUW[l.s] ?? (l.lab.length ? "" : "blijft intern (infoblok of stuklijst)");
  };
  const rij = (l) => {
    const conflict = l.lab.length > 1 || (["S", "Mx", "Mz", "Mh", "n", "a", "g", "s"].includes(l.s) && l.t.length > 1);
    return `<tr><td><code>${esc(l.s)}</code></td><td>${l.lab.length ? l.lab.map(esc).join("<br>") : '<span class="zacht">geen label (afgeleid)</span>'}</td><td>${esc(l.t.join(", "))}</td><td>${conflict ? `<span class="conflict">${ic("waarschuwing", "ic")}meer betekenissen</span>` : ""}</td><td>${esc(nieuwVan(l))}</td></tr>`;
  };
  return `<div class="blad">
    <h2>Begrippen: van letters naar woorden met een beeld</h2>
    <p class="zacht">Het overzicht hieronder komt rechtstreeks uit de 19 templates en <code>nl.json</code> (4 dec). Er zijn ${LABELS.length} korte labels. ${LABELS.filter((l) => !l.lab.length).length} daarvan hebben geen naam op het scherm. Een aantal letters betekent iets anders per template: <code>H</code>, <code>W</code>, <code>L</code>, <code>S</code>, <code>n</code>, <code>Hb</code>, <code>Mx</code>. Dat maakt ze moeilijk te onthouden.</p>
    <h3>Vijf regels voor de nieuwe labels</h3>
    <ul class="regels">
      <li><b>1 · Een woord, geen letter.</b>Het veld zegt "breedte", niet "Li". De letter blijft alleen intern (in het bestand) en in de tooltip.</li>
      <li><b>2 · Het deel staat in de groep.</b>De kop zegt Kast, Lade, Deksel, Kap. Het veld zegt alleen het begrip: in groep Lade is "hoogte" de hoogte van het ladevak.</li>
      <li><b>3 · Binnen, buiten of inhoud staat één keer.</b>Als label in de kop van de groep, met een icoon. Niet in elk veld.</li>
      <li><b>4 · Eén richting, één icoon.</b>Dozen: lengte × breedte × hoogte. Kasten en lades: breedte × diepte × hoogte. Het icoon toont altijd de richting (x, z, y), dus het beeld is in beide families gelijk. Besluit 4 dec.</li>
      <li><b>5 · Elk begrip heeft één icoon.</b>De doos licht, wat je meet vol, met dezelfde lijn van 2,5 en ronde uiteinden: het begrip ligt precies op de doos. Het icoon staat voor het woord.</li>
    </ul>
    <h3>Nieuwe begrippenlijst</h3>
    <div class="scroll" style="max-height:none"><table><thead><tr><th style="width:56px">Icoon</th><th style="width:120px">Begrip</th><th>Betekenis</th><th>Vervangt</th></tr></thead><tbody>
      ${BEGRIPPEN.map((b) => `<tr><td>${ic(b.ic, "bic")}</td><td><b>${b.id}</b></td><td>${esc(b.wat)}</td><td>${b.vervangt.split(", ").map((x) => `<code>${esc(x)}</code>`).join(" ")}</td></tr>`).join("")}
    </tbody></table></div>
    <h3>Plaats van de maat (label in de kop van de groep)</h3>
    <div class="scroll" style="max-height:none"><table><tbody>${PLAATSEN.map((p) => `<tr><td style="width:56px">${ic(p.ic, "bic")}</td><td style="width:120px"><b>${p.id}</b></td><td>${esc(p.wat)}</td></tr>`).join("")}</tbody></table></div>
    <h3>Zo leest het: Doosje met kraag</h3>
    <div class="vgl">
      <div><b>Nu</b><div class="oudveld" style="margin-top:8px"><span>Lengte Li</span><span>112</span><span>Breedte Wi</span><span>72</span><span>Hoogte Hi</span><span>66</span><span>Uitsteek kraag u</span><span>2</span><span>Speling deksel s</span><span>0,5</span><span>Wandhoogte deksel hd</span><span>18</span><span>Dikte grijsbord t</span><span>2</span><span>Speling kraag sk</span><span>0,2</span><span>Omslag o</span><span>15</span><span>Zijflap f</span><span>12</span></div></div>
      <div><b>Nieuw</b>
        <div class="subkop">${ic("templates", "kic")} Bak <span class="plaats">${ic("b-binnen")}binnen</span></div>
        <div class="oudveld"><span>${ic("b-x", "kic")} lengte</span><span>112</span><span>${ic("b-z", "kic")} breedte</span><span>72</span><span>${ic("b-y", "kic")} hoogte</span><span>66</span></div>
        <div class="subkop">Kraag</div><div class="oudveld"><span>${ic("b-uitsteek", "kic")} uitsteek</span><span>2</span></div>
        <div class="subkop">Deksel</div><div class="oudveld"><span>${ic("b-y", "kic")} hoogte</span><span>18</span><span>${ic("b-speling", "kic")} speling</span><span>0,5</span></div>
        <div class="subkop">Materiaal · profiel "Grijsbord 2 · linnen 0,3"</div><p class="zacht" style="margin:4px 0 0">Dikte, speling kraag, omslag en flap: onder Alles.</p></div>
    </div>
    <h3>Alle korte labels nu (${LABELS.length}) en het nieuwe label</h3>
    <p class="zacht">Rij met "meer betekenissen": dezelfde letter heeft in een andere template een andere betekenis. Bij de D2 heten <code>Mx</code>, <code>Mz</code>, <code>Mh</code> op het scherm nu "Middenbak …" (de tekst van de Vleugelkubus), maar het is de mantel. Nieuw: "Mantel · buiten · breedte".</p>
    <div class="scroll"><table class="stack"><thead><tr><th>Symbool</th><th>Label nu</th><th>Templates</th><th>Let op</th><th>Nieuw: groep · plaats · begrip</th></tr></thead><tbody>${LABELS.map(rij).join("")}</tbody></table></div>
    
  </div>`;
}

let oudData = null;
const animKaarten = [];
function animaties() {
  return `<div class="blad">
    <h2>Animaties van de templatekaarten: wat er mis gaat en de oplossing</h2>
    <p class="zacht">Gemeten met de echte kern (<code>templatekaartFrames</code>, <code>tafereelSvg</code>) op 4 dec. Links de kaart zoals nu, op ware grootte 160 × 110, vergroot naar 240 × 165. Rechts de nieuwe kaart: WebGL, vaste kader over de hele beweging, 60 beelden per seconde, scherp op elke schermresolutie.</p>
    <div class="feiten">
      <div><b>4 oorzaken</b>van verschuiven, schokken, pixels en een gat in D7</div>
      <div><b>10,7 px</b>grootste sprong bij het begin en het einde van de animatie (Chitsu)</div>
      <div><b>20–65 px</b>per 100 mm op een kaart: veel modellen tekenen klein</div>
      <div><b>24 beelden</b>per beweging, afgerond met <code>Math.round</code>, zonder vertraging aan het begin en eind</div>
    </div>
    <h3>De oorzaken</h3>
    <ul class="regels">
      <li><b>1 · Verschuiven: twee kaders.</b>De stilstaande kaart rekent zijn kader met 2 standen (<code>templatekaartFrames(r, 1)</code>). De animatie rekent met 25 standen. Een deur of klep die 110–180° draait, komt halverwege verder uit dan dicht of open. Dus heeft de animatie een groter kader: het model springt bij het begin, en springt terug bij het laatste beeld (<code>tekening()</code> toont dan weer <code>k.svg</code>).</li>
      <li><b>2 · Schokkerig: 24 losse SVG's.</b>Elk beeld is een nieuwe SVG-tekst via <code>{@html}</code>. De browser bouwt bij elk beeld de hele SVG opnieuw op. Het beeld springt per 1/24 van de beweging, lineair, zonder vertraging.</li>
      <li><b>3 · Klein en pixelig: vaste 160 × 110.</b>Lijnen van 0,2 eenheid worden bij verkleinen halve pixels. Het kader omvat de hele beweging, dus het model zelf is klein.</li>
      <li><b>4 · D7: een gat in de bovenplaat.</b>Geen fout in de vorm: de schilder-volgorde van <code>tafereelSvg</code> tekent de bak (A, B, C) na de kap KU1 (een prisma met uitsparing), zodra de kap 59 mm naar buiten schuift. Vanaf beeld 22 van 24 ligt de bak daardoor over de bovenplaat. Een z-buffer (WebGL) heeft dit probleem niet.</li>
    </ul>
    <h3>Oplossing (voor het bouwplan)</h3>
    <ul class="regels">
      <li><b>A · Groot stil, dan krimpen.</b>Stil: het kader van de dichte stand, het model vult de kaart. Bij hover eerst 0,35 s krimpen en verschuiven naar het kader van de hele beweging, dan openen, stil, dichten, en 0,35 s terug groeien. Elk beeld is een tussenstand van twee vaste kaders: geen sprong.</li>
      <li><b>B · WebGL in plaats van SVG.</b>Eén gedeelde renderer voor alle kaarten (een browser geeft maar ±16 WebGL-contexten). Teken bij hover elk beeld opnieuw met de stand t uit <code>standVan</code>, op devicePixelRatio. Geen tekstopbouw, geen sortering van vlakken.</li>
      <li><b>C · Zachte beweging.</b>Doorlopende t met smoothstep: 0,35 s krimpen, 0,9 s open, 0,5 s stil, 0,9 s dicht, 0,35 s groeien. Met prefers-reduced-motion: meteen open.</li><li><b>E · Niet door de tafel.</b>Elk scharnier gaat in de kaart maar zo ver open als de tafel toelaat (<code>tafelHoeken</code>). Vleugelkubus: de vleugels draaien 90°, tot de twee buitenste vierkante vlakken plat op de tafel liggen (nu 180°, door de tafel heen). Kubus – diagonale klep: 96° in plaats van 120°.</li><li><b>F · Deksel van het Doosje met kraag.</b>Nu draait en schuift het deksel meteen, terwijl de wanden nog om de kraag zitten: het deksel gaat door de kraag. Nieuw: eerst recht omhoog tot het vrij is van kraag en bak, dan opzij met een halve slag, dan omlaag naast de bak.</li>
      <li><b>D · Grotere kaarten.</b>Minstens 214 × 150 in het hoofdmenu, randen 1 px op het scherm (niet in mm), lichte schaduw per vlak zoals de Studio.</li>
    </ul>
    <h3>Vergelijking (muis op een kaart, of de knop). Rechts de nieuwe kaart met A, C, E en F.</h3>
    <div id="animrijen">${["d4", "d3", "bakkentoren-d5", "d7"].map((k) => `<div class="anim" data-k="${k}"><div class="kol"><b>${esc(MOTOR.modellen.get(k)?.e.naam ?? k)}</b><span>${{ d4: "sprong 3,8 px, schaal 0,93", d3: "sprong 5,4 px, schaal 0,84", "bakkentoren-d5": "sprong 4,3 px", d7: "gat in de bovenplaat vanaf beeld 22" }[k]}</span><button class="tknop" data-speel>${ic("afspelen", "ic k")} beide afspelen</button></div><div class="kol"><span>nu (SVG, 24 beelden)</span><div class="oud"></div></div><div class="kol nieuw"><span>nieuw (WebGL, vaste kader)</span><canvas></canvas></div></div>`).join("")}</div>
    <h3>Sprong per template (px op de kaart van 160 × 110)</h3>
    <div class="scroll" style="max-height:none"><table><thead><tr><th>Template</th><th>Sprong</th><th>Schaal</th><th>px per 100 mm</th></tr></thead><tbody>${METING.map((r) => `<tr><td>${r[0]}</td><td class="num">${getal(r[1])} px</td><td class="num">${r[2].toFixed(2).replace(".", ",")}</td><td class="num">${getal(r[3])}</td></tr>`).join("")}</tbody></table></div>
    <p class="zacht" style="margin-top:8px">Zonder sprong: Vakkenbak, Pennenbak, Scharnierdoos, Clamshell met lade, Ladekast, Molenwiek, Middenklep, Veelhoekbak.</p>
  </div>`;
}
async function vulAnimaties() {
  if (!oudData) oudData = await (await fetch("oud.json")).json();
  document.querySelectorAll(".anim").forEach((rij) => {
    const k = rij.dataset.k;
    const o = oudData[k];
    const oud = rij.querySelector(".oud");
    oud.innerHTML = o.statisch;
    let loopt = 0;
    const speelOud = () => {
      cancelAnimationFrame(loopt);
      const N = 24, B = 800, S = 400, start = performance.now();
      const stap = (nu) => {
        const t = nu - start;
        let i;
        if (t < B) i = Math.round((t / B) * N); else if (t < B + S) i = N; else if (t < 2 * B + S) i = Math.round((1 - (t - B - S) / B) * N); else i = 0;
        oud.innerHTML = i === 0 ? o.statisch : o.frames[i];
        if (t < 2 * B + S) loopt = requestAnimationFrame(stap);
      };
      loopt = requestAnimationFrame(stap);
    };
    const kaart = MOTOR.kaart(rij.querySelector("canvas"), k);
    animKaarten.push(kaart);
    requestAnimationFrame(() => kaart.teken(0));
    oud.addEventListener("mouseenter", speelOud);
    rij.querySelector("canvas").addEventListener("mouseenter", () => kaart.speel());
    rij.querySelector("[data-speel]").onclick = () => { speelOud(); kaart.speel(); };
  });
}

function iconen() {
  const nieuw = Object.keys(IC).filter((k) => /^(penseel|pipet|papier-draaien|sluiting|deellijn|vakken|meten|drie-d|uitslag|vellen|bovenaanzicht|scharnier|open-dicht|maten-tonen|templates|ontwerpen|papier|kast|lade|deur|materiaal|profiel|stuklijst|bekleding|vrij|grijsbord|linnen|looprichting|b-)/.test(k) && k !== "palet" && k !== "b-afgeleid");
  const over = ["b-afgeleid → slot", "new-document", "map", "save", "undo", "redo", "delete", "copy", "rename", "find_in_folder", "import", "export", "check-export", "library", "studio", "selection", "move", "eraser", "ruler", "fit_to_frame", "slot", "filter", "zoeken", "sorteren", "instellingen", "afdrukken", "zip", "help", "taal", "terug", "sluiten", "meer", "goed", "fout", "waarschuwing", "controles", "gereedschap", "versies", "box", "diagram", "repeat", "afspelen", "ware-grootte"];
  const SUITE = ["bekleding", "deur", "kast", "lade", "linnen", "open-dicht", "penseel", "pipet", "scharnier", "sluiting"];
  const tegel = (k, nw) => { const n = k.split(" → ").pop(); return `<div class="${nw ? "nieuw" : ""}"><div class="paar">${ic(n, "groot")}${ic(n, "klein")}</div>${esc(k)}</div>`; };
  return `<div class="blad"><h2>Iconen</h2><p class="zacht">Dezelfde regels als StabApp: raster 24, lijn 2,5, detaillijn 1,6, pijlpunt 6,5 × 4,5 zoals <code>repeat</code>, ronde hoeken. Nieuw voor Boxbuilder: ${nieuw.length} iconen (grijze tegels). De begrip-iconen (<code>b-…</code>) zijn tweetonig: de doos licht, wat je meet vol, met dezelfde lijn. Overgenomen uit StabApp met dezelfde betekenis: ${over.length}.</p>
    <h3>Uit img/icons/suite (${SUITE.length}), omgezet naar het raster van 24</h3><p class="zacht">Vorm gelijk aan het origineel (potrace). Lade: wanden dikker gemaakt tot de lijn van 2,5. Open: sleutelgat gevuld. Deur en Bekleden opnieuw getekend: kozijn en doos 2,5, envelop als detaillijn 1,6, zachte hoeken. Kast: nieuw, drie ladefronten met de uitsparing van Lade.</p><div class="icoonraster">${SUITE.map((k) => tegel(k, true)).join("")}</div><h3>Nieuw getekend (${nieuw.filter((k) => !SUITE.includes(k)).length})</h3><div class="icoonraster">${nieuw.filter((k) => !SUITE.includes(k)).map((k) => tegel(k, true)).join("")}</div>
    <h3>Overgenomen uit StabApp (${over.length})</h3><div class="icoonraster">${over.map((k) => tegel(k, false)).join("")}</div></div>`;
}

// ============================================================ wisselen
function toon(id) {
  scherm = id;
  if (location.hash.slice(1) !== id) history.replaceState(null, "", `#${id}`);
  kiezer.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.s === id));
  animKaarten.forEach((k) => k.stop()); animKaarten.length = 0;
  const s = SCHERMEN.find((x) => x.id === id);
  schaalEl.hidden = !s.app;
  $("#blad").hidden = !!s.app;
  $("#uitleg").textContent = {
    templates: "Het hoofdmenu van Boxbuilder 3D Suite: drie grote tabs. Stil vult elk model zijn kaart. Muis op een kaart: het model krimpt naar zijn plek, gaat open en dicht, en groeit terug. Dubbelklik op de Ladekast met diagonale deuren opent de Studio.",
    ontwerpen: "Eigen ontwerpen, met hun eigen papier op de miniatuur. De namen en datums zijn voorbeelden.",
    papier: "De papierbibliotheek als derde tab. Stalen, naam, soort, formaat en looprichting (icoon). Voorbeelden.",
    studio: "Probeer: muis op een veld in Eigenschappen (de maat licht op in 3D) · klik op een deel · slepen draait · Penseel of Pipet in het gereedschap · Open en dicht in de werkbalk · Eenvoudig / Alles · menu's openen.",
    export: "Export van de Ladekast met diagonale deuren. Links wat je maakt, midden het voorbeeld. De pagina's zijn echte pagina's uit de kern (een keuze van 21 van de 184). Klik op een regel links of blader onder het voorbeeld.",
    begrippen: "", animaties: "", iconen: "",
  }[id];
  if (s.app) {
    pasSchaal();
    if (id === "studio") STUDIO.bouw(); else if (id === "export") EXPORT.bouw(); else hoofdmenu(id);
  } else {
    kaarten.forEach((k) => k?.stop());
    $("#blad").innerHTML = blad({ begrippen, animaties, iconen }[id]());
    if (id === "animaties") vulAnimaties();
  }
}

// ============================================================ start
(async () => {
  const r = await fetch("modellen.json");
  const lijst = await r.json();
  MOTOR.laad(lijst);
  $("#laden").remove();
  toon(scherm);
})().catch((e) => { $("#laden").textContent = "De modellen konden niet laden: " + e.message; });
}
