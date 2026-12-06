// Mockup 0.8.5 – modulaire dozen: de Studio van Boxbuilder 0.8.4 met de nieuwe gereedschappen (plan, hoofdstuk 6 en 11).
{
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const svg = (d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="butt" stroke-linejoin="round">${d}</svg>`;
// MK2: iconen (raster 24, lijn 2,5, detail 1,6). Bestaand: iconen.js (deur, lade). Van de gebruiker: iconen-085.js (IC085).
// Voorstel van de mockup: bak, greep, uit-elkaar, doorsnede. De andere iconen hier zijn alleen reserve tot IC085 geladen is.
const NIEUW_IC = {
  bak: svg('<path d="M3.5 10.5V19.5H20.5V10.5"/><path d="M12 10.5V19.5"/><path d="M7.5 7.5a2.2 2.2 0 0 1 0-4.4M16.5 7.5a2.2 2.2 0 0 0 0-4.4" stroke-width="1.6"/>'),
  greep: svg('<path d="M3.5 18.5H20.5"/><path d="M8 18.5V11.5a4 4 0 0 1 8 0v7"/>'),
  "uit-elkaar": svg('<path d="M3.5 20.5h17M3.5 14.5h17"/><path d="M12 10V3.5M9 6.5l3-3 3 3" stroke-width="1.6"/>'),
  doorsnede: svg('<rect x="3.5" y="6.5" width="17" height="11"/><path d="M12 2.5V21.5" stroke-width="1.6" stroke-dasharray="3 2"/>'),
  niveau: svg('<rect x="3.5" y="4.5" width="17" height="15"/><path d="M3.5 12H20.5"/>'),
  klep: svg('<path d="M3.5 12.5V19.5H20.5V12.5"/><path d="M3.5 12.5L17.5 5"/><path d="M17.5 5l2.2 2.6" stroke-width="1.6"/>'),
  inzet: svg('<path d="M3.5 9.5H20.5V19.5H3.5Z"/><rect x="8" y="12" width="8" height="5" rx="2.5"/><path d="M3.5 9.5L6.5 5.5H17.5L20.5 9.5" stroke-width="1.6" stroke-dasharray="2.2 1.6"/>'),
  magneet: svg('<path d="M4.5 3.5V12a7.5 7.5 0 0 0 15 0V3.5H15V12a3 3 0 0 1-6 0V3.5Z"/><path d="M4.5 8H9M15 8h4.5" stroke-width="1.6"/>'),
  opbouw: svg('<path d="M5.5 3.5V17.5H11M5.5 9.5H11"/><rect x="12" y="7" width="8.5" height="5"/><rect x="12" y="15" width="8.5" height="5"/>'),
  volgorde: svg('<path d="M9.5 6h11M9.5 12h11M9.5 18h11"/><path fill="currentColor" stroke="none" d="M3.5 4.5h3v3h-3zM3.5 10.5h3v3h-3zM3.5 16.5h3v3h-3z"/>'),
};
const IC_VOORSTEL = ["bak", "greep", "uit-elkaar", "doorsnede"], IC_BESTAAND = ["deur", "lade"];
const IC_VAN_U = typeof IC085 !== "undefined" ? Object.keys(IC085) : [];
Object.assign(IC, NIEUW_IC);
if (typeof IC085 !== "undefined") Object.assign(IC, IC085);
IC["b-afgeleid"] = IC.slot;
const ic = (n, k = "ic") => (IC[n] ?? IC.meer).replace("<svg ", `<svg class="${k}" aria-hidden="true" `);
const g1 = (v) => (Math.round(v * 10) / 10).toString().replace(".", ",");

// ============================================================ schermen
const SCHERMEN = [
  { id: "niveau", nr: 1, naam: "Studio · Niveau", vb: "twee", tool: "niveau", open: 0.85, uitleg: "Gereedschap Niveau (N). Klik op een vak: het vak krijgt een tweede niveau met steunen aan de 2 korte zijden. Sleep in het vak omhoog of omlaag: de hoogte verandert. Kies het bovenste niveau: de optiebalk toont de drager (2 korte zijden, 2 lange zijden of rondom). De maat staat op het model. Dubbelklik op een gereedschap houdt het vast." },
  { id: "bak", nr: 2, naam: "Bak, schotten, bak in bak", vb: "nest", tool: "bak", vast: true, open: 0.85, uit: 0.3, vensters: ["opbouw"], uitleg: "Een losse bak heeft dezelfde indeling als de doos. Links: een bak met 2 rijen; in de achterste rij ligt een kleinere bak met 2 vakken. Het gereedschap Bak (K) staat vast. Klik in het rechter vak: een bak. Klik in die bak: een bak in de bak. De grens is 3 lagen; daarna zegt de app waarom het niet kan. Gereedschap Vakken (W) op een vak van een bak: een schot in de bak. Klik = de binnenste cel onder de muis; Alt + klik = de cel eromheen. Schuif Uit elkaar: een bak in een bak stijgt mee met zijn ouder." },
  { id: "lade", nr: 3, naam: "Lade door elke wand", vb: "negen", tool: "lade", open: 0.7, uitleg: "Gereedschap Lade (L). Een cel aan een buitenwand kan een lade krijgen: voor, achter, links of rechts. De app maakt de opening in die wand en legt een dekplaat boven de lade. Dit voorbeeld heeft een lade door de achterwand en een lade door de rechter wand. Klik op een hoekcel: lade. Nog een klik op die cel: de lade gaat door de andere wand. Alleen de middelste cel raakt geen buitenwand: de app zegt waarom en wat u kunt doen. Bij een scharnierdoos ligt de rug tegen de achterwand: daar gaat geen lade door." },
  { id: "klep", nr: 4, naam: "Klep, deurtje, dicht", vb: "luiken", tool: "klep", open: 0.5, uitleg: "Gereedschap Klep (C): een scharnierklep op een vak, met een lipje van linnen. Nog een klik op dezelfde cel: een andere scharnierkant. Gereedschap Deurtje (U): een luik in een buitenwand; nog een klik: een andere wand of het andere scharnier. Het rechter vak heeft een deurtje en een dichte bovenkant. Kies een bovenste cel: de knop 'bovenkant dicht' staat in de optiebalk. Een dichte cel zonder deurtje of lade is niet bereikbaar: de app meldt dat. De knop 'deksel' geeft een open bak een los deksel. Gereedschap Greep (G): lipje of knop." },
  { id: "opbouw", nr: 5, naam: "Opbouw en volgorde", vb: "sieraden", tool: "kiezen", open: 0.6, uit: 0.45, vensters: ["opbouw", "volgorde"], uitleg: "De Sieradendoos: lade met halve maan, bak met 3 vakken, steunen, klep met knop. Venster Opbouw: de boom van vakken, niveaus en modules; de vakken van een bak staan ingesprongen. Venster Bouwvolgorde: de onderdelen en samenvoegingen zoals de handleiding ze krijgt. Schuiven: Open en dicht, Uit elkaar, Doorsnede." },
  { id: "magneet", nr: 6, naam: "Magneetdoos met lade", vb: "maglade", tool: "magneet", vast: true, open: 0.8, uitleg: "Template Magneetdoos met lade. De voorklep gaat eerst open; daarna schuift de lade door de voorwand. Magneten: blok 10 × 10 × 1,5, in een inkeping in het grijsbord. De app zet ze automatisch boven de opening van de lade. Gereedschap Magneet (A): u ziet de magneten door het karton. Sleep een magneet over de voorwand: de maten 'van links' en 'hoogte' staan op het model. Exacte maten, 'symmetrisch' en 'automatisch': Eigenschappen › Magneetsluiting. Een magneet in of bij een opening geeft een melding. Klik op de doos: 1, 2 of 3 paren." },
  { id: "inzet", nr: 7, naam: "Gevouwen inzet", vb: "parfum", tool: "kiezen", sel: "0.0.0", open: 1, vensters: ["editor"], uitleg: "Gereedschap Inzet (X): een gevouwen inzet van vouwkarton (350 g), los in de cel. Dit is een ander materiaal en een andere functie dan de steunen van grijsbord. De uitsnede-editor toont het plateau, het voorwerp en de uitslag met rillijnen. Verander de vorm of de maat van het voorwerp." },
  { id: "toren", nr: 8, naam: "Toren (later)", toren: true, tool: "kiezen", open: 0.75, uitleg: "Toekomstbeeld (0.9): dezelfde modules op een bakkentoren. Een lade onderin en een klep op de bovenste bak. Dit scherm is alleen om te kijken; slepen draait." },
  { id: "export", nr: 9, naam: "Export · 4 pagina's", blad: true, uitleg: "" },
  { id: "hoofdmenu", nr: 10, naam: "Hoofdmenu", menu: true, uitleg: "Hoofdmenu › Templates met de nieuwe groep Modulair. De kaart Magneetdoos staat bij Dozen. Klik op een kaart: de Studio opent met dat voorbeeld." },
  { id: "controle", nr: 11, naam: "Functies en iconen", blad: true, uitleg: "" },
];
const TOOLS = [
  ["kiezen", "selection", "Kiezen", "V", "Klik kiest een cel · nog een klik: de cel eromheen of eronder · slepen draait · wiel zoomt"],
  ["penseel", "penseel", "Penseel", "B", "Klik op een vlak: papier erop"],
  ["pipet", "pipet", "Pipet", "I", "Klik op een vlak: papier oppakken"],
  ["gum", "eraser", "Gum", "E", "Klik op een cel: de module gaat weg · leeg vak in een bak: het schot gaat weg"],
  ["draaien", "papier-draaien", "Papier draaien", "R", "Klik op een vlak: 90° draaien"],
  ["sluiting", "sluiting", "Sluiting", "P", "Sleep een sluiting langs de rand"],
  ["vakken", "vakken", "Vakken", "W", "Klik op een vak van de doos of van een bak: het vak wordt 2 vakken · optiebalk: vak of rij erbij of weg"],
  ["meten", "meten", "Meten", "Q", "Klik twee punten"],
  null,
  ["niveau", "niveau", "Niveau", "N", "Klik op een vak: nieuw niveau met steunen · sleep omhoog of omlaag: hoogte · drager: optiebalk"],
  ["bak", "bak", "Bak", "K", "Klik op een cel: losse bak · klik in de bak: een bak in de bak · Alt + klik: de cel eromheen"],
  ["lade", "lade", "Lade", "L", "Klik op een cel aan een buitenwand: lade · nog een klik: andere wand"],
  ["klep", "klep", "Klep", "C", "Klik op het bovenste niveau: scharnierklep · nog een klik: andere kant"],
  ["deur", "deur", "Deurtje", "U", "Klik op een cel aan een buitenwand: luik · nog een klik: andere wand of ander scharnier"],
  ["inzet", "inzet", "Inzet", "X", "Klik op een cel: gevouwen inzet van vouwkarton"],
  ["magneet", "magneet", "Magneet", "A", "Sleep een magneet: plaats op maat · klik op een klep of op de doos: magneetpaar"],
  ["greep", "greep", "Greep", "G", "Klik op een bak, lade of klep: andere greep"],
];
const MODTOOLS = new Set(["niveau", "bak", "lade", "klep", "deur", "inzet", "magneet", "greep", "gum", "vakken"]);
const BASIS = { bak: "Bak", scharnier: "Scharnierdoos", magneet: "Magneetdoos" };
const DRAGER = [["steun", "2 korte zijden"], ["steunL", "2 lange zijden"], ["richel", "rondom"]];
const MAT = { grijsbord: ["grijsbord", "#a8a49a"], vouw: ["vouwkarton 350 g", "#f6f1e4"], linnen: ["linnen", "#d9b98c"] };

const S = { scherm: "niveau", o: null, tool: "kiezen", vast: false, sel: null, hover: null, magSel: null, open: 0, uit: 0, snede: 0, vensters: {}, az: 0.62, el: 0.5, zoom: 1, historie: [], opn: [] };
let scherm = (location.hash || "").slice(1);
if (!SCHERMEN.some((s) => s.id === scherm)) scherm = "niveau";

const kiezer = $("#kiezer");
kiezer.innerHTML = SCHERMEN.map((s) => `<button data-s="${s.id}"><b>${s.nr}</b><span>${esc(s.naam)}</span></button>`).join("");
kiezer.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) toon(b.dataset.s); });
window.addEventListener("hashchange", () => { const h = location.hash.slice(1); if (h && h !== S.scherm && SCHERMEN.some((s) => s.id === h)) toon(h); });
const podium = $("#podium"), schaalEl = $("#schaal"), app = $("#app");
function pasSchaal() {
  const s = Math.min(1440, podium.clientWidth) / 1440;
  window.__schaal = s;
  app.style.transform = `scale(${s})`;
  schaalEl.style.height = `${900 * s}px`;
}
new ResizeObserver(() => { pasSchaal(); teken(); }).observe(podium);

// ============================================================ model en hulpfuncties
let model = null; // CEL.bouw(S.o) of de toren
const cel = (ref) => model?.cellen?.find((c) => c.ref === ref);
const data = (ref) => (ref && S.o ? CEL.celVan(S.o, ref) : null);
function wijzig(fn) {
  S.historie.push(JSON.stringify(S.o)); if (S.historie.length > 100) S.historie.shift(); S.opn.length = 0;
  fn(); herbouw();
}
function ongedaan() { if (!S.historie.length) return; S.opn.push(JSON.stringify(S.o)); S.o = JSON.parse(S.historie.pop()); if (!data(S.sel)?.niv) S.sel = null; herbouw(); }
function opnieuw() { if (!S.opn.length) return; S.historie.push(JSON.stringify(S.o)); S.o = JSON.parse(S.opn.pop()); herbouw(); }

/** Toekomstbeeld: bakkentoren met een lade onderin en een klep op de bovenste bak (vaste blokken). */
function toren() {
  const B = [], bw = {}, t = 2, X = 62, H = 156, hb = 50;
  const blok = (id, g, min, max, x = {}) => B.push({ id, g, min, max, ...x });
  bw.helftB = { soort: "draai", punt: [-X, 0, -X], as: [0, -1, 0], hoek: (115 * Math.PI) / 180, bron: "open", fase: [0, 0.55] };
  blok("WA1", "kast", [-X, 0, -X], [X, H, -X + t]); blok("WA2", "kast", [X - t, 0, -X + t], [X, H, X - t]);
  blok("WB1", "kast", [-X, 0, X - t], [X, H, X], { bw: "helftB" }); blok("WB2", "kast", [-X, 0, -X + t], [-X + t, H, X - t], { bw: "helftB" });
  const bak = (id, y0, x0, z0, x1, z1, g, x = {}) => {
    blok(id + "A", g, [x0 + t, y0, z0 + t], [x1 - t, y0 + t, z1 - t], x); blok(id + "B1", g, [x0, y0, z0], [x1, y0 + hb - 2, z0 + t], x); blok(id + "B2", g, [x0, y0, z1 - t], [x1, y0 + hb - 2, z1], x);
    blok(id + "C1", g, [x0, y0, z0 + t], [x0 + t, y0 + hb - 2, z1 - t], x); blok(id + "C2", g, [x1 - t, y0, z0 + t], [x1, y0 + hb - 2, z1 - t], x);
  };
  // laag 1 (helft A): lade onder een dekplaat; laag 2 (helft B): bak; laag 3 (helft A): bak met klep
  bw.lade = { soort: "schuif", as: [0, 0, 1], afstand: 70, bron: "open", fase: [0.55, 1] };
  blok("T1", "plaat", [-X + 6, hb, -X + t], [X - t, hb + t, X - 8]);
  bak("L1", 1, -X + 8, -X + t + 1, X - t - 1, X - 10, "lade", { bw: "lade" });
  blok("L1G", "knop", [-3, 20, X - 10], [7, 30, X - 4], { bw: "lade" });
  bak("L2", hb + 4, -X + t, -X + 10, X - 8, X - t, "losbak", { bw: "helftB" });
  bak("L3", 2 * hb + 6, -X + 6, -X + t, X - t, X - 8, "losbak");
  const yk = 3 * hb + 5;
  bw.klep = { soort: "draai", punt: [0, yk + t, -X + t], as: [1, 0, 0], hoek: (-100 * Math.PI) / 180, bron: "open", fase: [0.55, 1] };
  blok("KL", "klep", [-X + 7, yk, -X + t + 1], [X - t - 1, yk + t, X - 9], { bw: "klep", as: 1, gaten: [{ t: "r", u0: -22, u1: 22, v0: -30, v1: 14, r: 2 }] });
  blok("KS", "voorwerp", [-24, yk - 0.6, -32], [24, yk, 16], { bw: "klep" });
  blok("KG", "lint", [-5, yk + t, X - 22], [5, yk + t + 0.8, X - 2], { bw: "klep" });
  return { blokken: B, bw, cellen: [], vakken: [], ruimten: [], magneten: [], voorwand: null, meldingen: [], buiten: { L: 124, W: 124, H }, delen: 21, opp: 14.2 };
}

// ============================================================ 3D in de Studio
let r3 = null, taf = null, cam = null, el3 = null, laag = null, celVol = [], magVol = [], kaders = [];
const straal = new THREE.Raycaster();
const zacht = (f) => { f = Math.max(0, Math.min(1, f)); return f * f * (3 - 2 * f); };
function herbouw() {
  if (!$("#s3d")) return;
  model = S.toren ? toren() : CEL.bouw(S.o);
  if (S.magSel != null && !model.magneten?.[S.magSel]) S.magSel = null;
  maakTafereel();
  ververs();
}
function geestBlokken() {
  if (!S.hover || !MODTOOLS.has(S.tool) || S.tool === "gum" || S.toren) return { blokken: [], res: null };
  const k = CEL.kopie(S.o);
  const res = CEL.pasToe(k, S.tool, S.hover);
  if (!res.ok) return { blokken: [], res };
  const nu = new Map(model.blokken.map((b) => [b.id, JSON.stringify([b.min, b.max])]));
  const na = CEL.bouw(k);
  // de geest staat waar het nieuwe deel komt: ook omhoog met de bakken die uit elkaar staan
  const op = (b) => { const dy = stijging(na, b.bw); return dy ? { ...b, min: [b.min[0], b.min[1] + dy, b.min[2]], max: [b.max[0], b.max[1] + dy, b.max[2]] } : b; };
  return { blokken: na.blokken.filter((b) => nu.get(b.id) !== JSON.stringify([b.min, b.max]) && b.g !== "voorwerp").map(op), res };
}
/** Uit elkaar: hoe ver een beweging en haar ouders omhoog staan. */
function stijging(m, id) {
  let dy = 0;
  for (let def = m.bw[id]; def; def = m.bw[def.ouder]) if (def.bron === "uit" && def.soort === "schuif") dy += def.afstand * zacht(S.uit);
  return dy;
}
/** Uit elkaar: een cel in een bak stijgt mee met elke bak waarin hij ligt. */
function lift(c) { const pad = c?.bwPad ?? []; return pad.length ? stijging(model, pad[pad.length - 1]) : 0; }
function maakTafereel() {
  taf?.wis();
  const geest = geestBlokken();
  S.geestRes = geest.res;
  const magTool = S.tool === "magneet" && !S.toren;
  taf = DRIE.tafereel(model, { sel: S.sel, magneten: magTool || S.snede > 0, magneetSel: magTool ? S.magSel : null, geest: geest.blokken });
  // de cellen als onzichtbare volumes om te kiezen (ook de cellen in een bak); de gekozen cel en de cel onder de muis als kader
  celVol = (model.cellen ?? []).map((c) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(c.x1 - c.x0, c.y1 - c.y0, c.z1 - c.z0), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set((c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, (c.z0 + c.z1) / 2);
    m.userData = { ref: c.ref, c, y: m.position.y };
    return m;
  });
  // de magneten in de voorwand als volumes om te slepen (iets groter dan de magneet)
  magVol = magTool && model.voorwand ? model.magneten.map((p, i) => {
    const v = model.voorwand;
    const m = new THREE.Mesh(new THREE.BoxGeometry(v.l + 5, v.b + 5, 4), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set(p.wx, p.wy, v.zv);
    m.userData.paar = i;
    m.updateMatrixWorld();
    return m;
  }) : [];
  kaders = [];
  for (const [ref, sterk] of [[S.hover, false], [S.sel, true]]) {
    const c = cel(ref);
    if (!c || (!sterk && ref === S.sel)) continue;
    const g = new THREE.BoxGeometry(c.x1 - c.x0, c.y1 - c.y0, c.z1 - c.z0);
    g.translate((c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, (c.z0 + c.z1) / 2);
    const lijn = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: sterk ? 0xe34234 : 0x2a2620, depthTest: false, transparent: true, opacity: sterk ? 1 : 0.5 }));
    lijn.renderOrder = 8;
    lijn.userData.c = c;
    kaders.push(lijn);
    taf.scene.add(lijn);
  }
  teken();
}
function teken() {
  if (!r3 || !taf || !el3?.isConnected) return;
  const W = el3.clientWidth, H = el3.clientHeight;
  if (!W || !H) return;
  r3.setPixelRatio(Math.min(3, (window.devicePixelRatio || 1) * (window.__schaal || 1)));
  r3.setSize(W, H, false);
  taf.zet({ open: S.open, uit: S.uit });
  for (const k of kaders) k.position.y = lift(k.userData.c);
  // de camera kijkt naar de dichte doos; het venster Eigenschappen dekt rechts 304 px
  cam = DRIE.camera(taf.doos, W, H, S.az, S.el, S.zoom);
  const s = (cam.right - cam.left) / W;
  const dx = (S.vensters.eig !== false ? 152 : 0) * s;
  cam.left += dx; cam.right += dx; cam.updateProjectionMatrix();
  const d = taf.doos;
  r3.clippingPlanes = S.snede > 0 ? [new THREE.Plane(new THREE.Vector3(0, 0, -1), d.max.z + 1 - S.snede * (d.max.z - d.min.z + 2) * 0.92)] : [];
  r3.render(taf.scene, cam);
  tekenMaten(W, H);
}
const proj = (p, W, H) => { const v = new THREE.Vector3(p[0], p[1], p[2]).project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]; };
function tekenMaten(W, H) {
  if (!laag) return;
  const lijn = (a, b, t) => {
    const [x1, y1] = proj(a, W, H), [x2, y2] = proj(b, W, H);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, w = t.length * 7 + 10;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e34234" stroke-width="1.6"/><circle cx="${x1}" cy="${y1}" r="2.6" fill="#e34234"/><circle cx="${x2}" cy="${y2}" r="2.6" fill="#e34234"/><rect x="${mx - w / 2}" y="${my - 9}" width="${w}" height="18" rx="2" fill="#e34234"/><text x="${mx}" y="${my + 4}" text-anchor="middle" fill="#faf5ea">${t}</text>`;
  };
  laag.setAttribute("viewBox", `0 0 ${W} ${H}`);
  // de plaats van de gekozen magneet: van links en hoogte, op de voorwand
  const mg = S.tool === "magneet" && S.magSel != null ? model.magneten?.[S.magSel] : null;
  if (mg) {
    const v = model.voorwand, z = v.zv + 0.1;
    laag.innerHTML = lijn([-v.rand / 2, mg.wy, z], [mg.wx, mg.wy, z], `van links ${g1(mg.x)}`) + lijn([mg.wx, 0, z], [mg.wx, mg.wy, z], `hoogte ${g1(mg.y)}`);
    return;
  }
  // MB5: de netto maat van de gekozen cel op het model, in vermiljoen
  const c = cel(S.sel);
  if (!c) { laag.innerHTML = ""; return; }
  const dy = lift(c), y0 = c.y0 + dy, y1 = c.y1 + dy;
  laag.innerHTML = lijn([c.x0, y1, c.z1], [c.x1, y1, c.z1], g1(c.x1 - c.x0)) + lijn([c.x1, y1, c.z0], [c.x1, y1, c.z1], g1(c.z1 - c.z0)) + lijn([c.x0, y0, c.z1], [c.x0, y1, c.z1], g1(c.y1 - c.y0));
}
function richt(e) {
  const r = el3.getBoundingClientRect();
  straal.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam);
}
/** De cellen onder de muis, van voor naar achter. Een cel in een bak komt vóór de cel waarin de bak ligt. */
function raak(e) {
  richt(e);
  for (const m of celVol) { m.position.y = m.userData.y + lift(m.userData.c); m.updateMatrixWorld(); }
  const geraakt = [];
  for (const h of straal.intersectObjects(celVol)) if (!geraakt.includes(h.object.userData.ref)) geraakt.push(h.object.userData.ref);
  const uit = [];
  const voeg = (ref) => {
    if (uit.includes(ref)) return;
    const diep = ref.split("/").length + 1;
    geraakt.filter((q) => q.startsWith(`${ref}/`) && q.split("/").length === diep).forEach(voeg);
    uit.push(ref);
  };
  geraakt.forEach(voeg);
  return uit;
}
/** De cel voor een gereedschap: de binnenste cel onder de muis; met Alt de cel eromheen. */
function doel(lijst, e) {
  const ref = lijst[0] ?? null;
  return ref && e.altKey ? cel(ref)?.ouder ?? ref : ref;
}
/** De magneet onder de muis (alleen met het gereedschap Magneet) en het punt op de voorwand. */
function raakMagneet(e) {
  if (!magVol.length) return null;
  richt(e);
  const h = straal.intersectObjects(magVol)[0];
  return h ? h.object.userData.paar : null;
}
function opVoorwand(e) {
  richt(e);
  return straal.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -model.voorwand.zv), new THREE.Vector3());
}
function koppel3d() {
  const c = r3.domElement;
  let begin = null;
  c.addEventListener("pointerdown", (e) => {
    c.setPointerCapture(e.pointerId);
    begin = { x: e.clientX, y: e.clientY, az: S.az, el: S.el, sleep: false, raak: raak(e), h: null, mag: S.toren ? null : raakMagneet(e) };
    if (begin.mag != null) {
      // een magneet pakken: het punt onder de muis blijft onder de muis
      const p = opVoorwand(e), m = model.magneten[begin.mag];
      begin.dx = p ? m.wx - p.x : 0; begin.dy = p ? m.wy - p.y : 0;
      S.hover = null; // geen geest van het gereedschap tijdens het pakken en slepen
      S.magSel = begin.mag; maakTafereel(); ververs();
    }
  });
  c.addEventListener("pointermove", (e) => {
    if (begin) {
      const dx = e.clientX - begin.x, dy = e.clientY - begin.y, sch = window.__schaal || 1;
      if (!begin.sleep && Math.hypot(dx, dy) < (begin.mag != null ? 2 : 5)) return;
      if (!begin.sleep) {
        begin.sleep = true;
        if (begin.mag != null) { S.historie.push(JSON.stringify(S.o)); S.opn.length = 0; }
        else if (S.tool === "niveau" && begin.raak[0] && !S.toren) {
          const x = data(begin.raak[0]);
          const k = Math.max(0, x.n - (x.n === x.vak.niveaus.length - 1 ? 1 : 0));
          if (x.vak.niveaus.length > 1) { const ref = `${x.pre}${x.r}.${x.v}.${k}`, q = cel(ref); begin.niv = x.vak.niveaus[k]; begin.h = q.y1 - q.y0; begin.max = q.ry1 - q.ry0 - 18; S.historie.push(JSON.stringify(S.o)); S.opn.length = 0; S.sel = ref; }
        }
      }
      if (begin.mag != null) {
        // MG: de magneet beweegt in het vlak van de voorwand, in stappen van 0,5; het symmetrische paar volgt
        const p = opVoorwand(e), v = model.voorwand;
        if (p && CEL.magneetZet(S.o, begin.mag, p.x + begin.dx + v.rand / 2, p.y + begin.dy)) herbouw();
      } else if (begin.niv) {
        // ME1: de niveaulijn heeft één eigenaar: de hoogte van het niveau eronder
        const mmPerPx = (cam.top - cam.bottom) / el3.clientHeight / sch / Math.cos(S.el);
        begin.niv.h = Math.round(Math.max(18, Math.min(begin.max, begin.h - dy * mmPerPx)));
        herbouw();
      } else { S.az = begin.az - (dx / sch) * 0.008; S.el = Math.max(0.08, Math.min(1.45, begin.el + (dy / sch) * 0.006)); teken(); }
      return;
    }
    if (S.toren) return;
    const opMagneet = raakMagneet(e) != null;
    c.style.cursor = opMagneet ? "grab" : "";
    const h = opMagneet ? null : doel(raak(e), e);
    if (h !== S.hover) { S.hover = h; maakTafereel(); tip(e); statusHulp(); }
    else if (S.geestRes && !S.geestRes.ok) tip(e);
  });
  c.addEventListener("pointerup", (e) => {
    const b = begin; begin = null;
    if (!b || S.toren) return;
    if (b.mag != null) { maakTafereel(); ververs(); return; } // gekozen of versleept: geen klik op de cel
    if (b.sleep) return;
    const lijst = raak(e);
    if (!lijst.length) { if (S.tool === "kiezen") { S.sel = null; maakTafereel(); ververs(); } return; }
    if (S.tool === "kiezen" || !MODTOOLS.has(S.tool)) {
      // MB4: nog een klik op dezelfde plek kiest de cel eromheen of eronder
      const i = lijst.indexOf(S.sel);
      S.sel = lijst[(i + 1) % lijst.length];
      maakTafereel(); ververs();
      return;
    }
    doe(S.tool, doel(lijst, e));
  });
  c.addEventListener("pointerleave", () => { if (S.hover) { S.hover = null; maakTafereel(); } tip(null); });
  c.addEventListener("wheel", (e) => { e.preventDefault(); S.zoom = Math.max(0.5, Math.min(3, S.zoom * (e.deltaY < 0 ? 1.1 : 0.9))); teken(); statusZoom(); }, { passive: false });
}
function doe(tool, ref, opt) {
  const k = CEL.kopie(S.o);
  const res = CEL.pasToe(k, tool, ref, opt);
  if (!res.ok) { toast(res.reden, res.remedie); return false; }
  wijzig(() => { S.o = k; S.sel = res.sel ?? ref; if (!data(S.sel)?.niv) S.sel = null; if (!S.vast && MODTOOLS.has(tool)) S.tool = "kiezen"; S.hover = null; S.magSel = null; if (tool === "inzet") S.vensters.editor = true; });
  return true;
}
function tip(e) {
  let t = $("#mtip");
  const r = S.geestRes;
  if (!e || !r || r.ok || !S.hover) { t?.remove(); return; }
  if (!t) { t = document.createElement("div"); t.id = "mtip"; t.className = "mtip"; $(".canvas").appendChild(t); }
  t.innerHTML = `<b>${esc(r.reden)}</b>${r.remedie ? `<span>${esc(r.remedie)}</span>` : ""}`;
  const k = $(".canvas").getBoundingClientRect(), s = window.__schaal || 1;
  t.style.left = `${(e.clientX - k.left) / s + 16}px`; t.style.top = `${(e.clientY - k.top) / s + 14}px`;
}
let toastT = 0;
function toast(reden, remedie) {
  $("#mtoast")?.remove();
  const d = document.createElement("div");
  d.id = "mtoast"; d.className = "mtoast"; d.setAttribute("role", "status");
  d.innerHTML = `${ic("waarschuwing")}<div><b>${esc(reden)}</b>${remedie ? `<span>${esc(remedie)}</span>` : ""}</div>`;
  $(".canvas").appendChild(d);
  clearTimeout(toastT); toastT = setTimeout(() => d.remove(), 5200);
}

// ============================================================ vensters: eigenschappen, opbouw, volgorde, editor
const velden = [];
function veld(icoon, woord, waarde, eenheid, zet, opt = {}) {
  const i = zet ? velden.push(zet) - 1 : -1;
  let invoer;
  if (opt.keuze) invoer = `<select data-v="${i}" aria-label="${esc(woord)}">${opt.keuze.map(([k, n]) => `<option value="${k}"${k === waarde ? " selected" : ""}>${esc(n)}</option>`).join("")}</select>`;
  else if (opt.stap) invoer = `<div class="stapper"><button data-s="${i}" data-d="-1" aria-label="minder">−</button><b>${waarde}</b><button data-s="${i}" data-d="1" aria-label="meer">+</button></div>`;
  else if (opt.wissel) invoer = `<div class="veld" style="border:0;background:transparent;justify-content:flex-end"><button class="wissel" ${opt.doe ? `data-doe="${opt.doe}"` : `data-w="${i}"`} aria-pressed="${!!waarde}" aria-label="${esc(woord)}"></button></div>`;
  else invoer = `<div class="veld${zet ? "" : " vast"}"><input data-v="${i}" value="${waarde}" ${zet ? "" : "readonly"} aria-label="${esc(woord)}"><span class="eenheid">${eenheid}</span></div>`;
  const na = zet || opt.keuze || opt.wissel ? "<span></span>" : `<button class="meet" title="Berekend door de app. Klik: vastzetten (slot)">${ic("b-afgeleid")}</button>`;
  return `<div class="vr"${opt.tip ? ` title="${esc(opt.tip)}"` : ""}>${ic(icoon)}<span class="wrd">${woord}</span>${invoer}${na}</div>`;
}
const egOpen = { basis: true, cel: true, module: true, magneet: true, extra: true };
function groep(id, icoon, naam, sam, inhoud, mat) {
  return `<section class="eg${egOpen[id] ? " open" : ""}" data-g="${id}"><button aria-expanded="${!!egOpen[id]}"><svg class="ic pijltje" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5L7.5 6L4 9.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>${ic(icoon)}<span>${naam}</span>${mat ? `<span class="mat" style="--k:${MAT[mat][1]}">${MAT[mat][0]}</span>` : ""}<span class="sam">${sam}</span></button><div class="rijen">${inhoud}</div></section>`;
}
const num = (s, min, max) => { const v = parseFloat(String(s).replace(",", ".")); return isFinite(v) ? Math.max(min, Math.min(max, v)) : null; };
function eigenschappen() {
  velden.length = 0;
  const o = S.o;
  if (S.toren) return `<div class="niveau"><span class="zacht">Toekomstbeeld (0.9). Geen velden.</span></div>`;
  let h = `<div class="niveau"><div class="groep" role="group" aria-label="Niveau"><button aria-pressed="true">Eenvoudig</button><button aria-pressed="false">Alles</button></div><span class="zacht" style="margin-left:auto">modulair</span></div>`;
  h += groep("basis", "box", "Basisdoos", `${g1(o.L)} × ${g1(o.W)} × ${g1(o.H)}`,
    veld("box", "soort", o.basis, "", (v) => { o.basis = v; if (v === "magneet" && !o.magneet) o.magneet = { n: 2, ...CEL.MAGNEET, paar: "magneet" }; }, { keuze: Object.entries(BASIS) })
    + (o.basis === "bak" ? veld("box", "deksel", !!o.deksel, "", () => { o.deksel = !o.deksel; }, { wissel: true, tip: "Een los deksel zonder kraag, alleen op een open bak" }) : "")
    + (CEL.heeftDeksel(o) ? veld("b-y", "rand deksel", g1(CEL.dekselRand(o)), "mm", null, { tip: "0,35 × de hoogte van de doos, ten minste 15 en ten hoogste 40" }) : "")
    + veld("b-x", "lengte", g1(o.L), "mm", (v) => { const n = num(v, 60, 400); if (n) o.L = n; }, { tip: "Binnenmaat, langs de voorkant" })
    + veld("b-z", "breedte", g1(o.W), "mm", (v) => { const n = num(v, 40, 300); if (n) o.W = n; }, { tip: "Binnenmaat, van voor naar achter" })
    + veld("b-y", "hoogte", g1(o.H), "mm", (v) => { const n = num(v, 30, 200); if (n) o.H = n; }, { tip: "Binnenmaat" })
    + veld("b-dikte", "dikte grijsbord", String(o.t), "", (v) => { o.t = parseFloat(v); }, { keuze: [["1.5", "1,5 mm"], ["2", "2 mm"], ["2.5", "2,5 mm"], ["3", "3 mm"]] }));
  const c = cel(S.sel), x = data(S.sel);
  if (c && x) {
    const niv = x.niv, m = niv.module;
    const wanden = c.vrij.map((k) => [k, CEL.WANDNAAM[k]]);
    h += groep("cel", "niveau", "Cel", `${g1(c.x1 - c.x0)} × ${g1(c.z1 - c.z0)} × ${g1(c.y1 - c.y0)}`,
      `<div class="subkop">${esc(c.naam)}</div>`
      + veld("b-x", "lengte", g1(c.x1 - c.x0), "mm", null) + veld("b-z", "breedte", g1(c.z1 - c.z0), "mm", null)
      + (c.top ? veld("b-y", "hoogte", g1(c.y1 - c.y0), "mm", null, { tip: "Het bovenste niveau krijgt de rest van de hoogte" }) : veld("b-y", "hoogte", g1(c.y1 - c.y0), "mm", (v) => { const n = num(v, 18, c.ry1 - c.ry0 - 18); if (n) niv.h = n; }))
      + (c.n > 0 ? (c.drager === "tussenbodem" ? veld("niveau", "drager", "dekplaat van de lade", "", null) : veld("niveau", "drager", c.drager, "", (v) => { niv.drager = v; }, { keuze: DRAGER, tip: "Steunen van grijsbord onder dit niveau" })) : veld("niveau", "drager", c.diep ? "bodem van de bak" : "bodem", "", null))
      + (c.top ? veld("slot", "bovenkant dicht", !!niv.dicht, "", null, { wissel: true, doe: "dicht", tip: "Een vaste plaat op 2 richels sluit het vak aan de bovenkant" }) : ""));
    if (m?.soort === "bak") {
      const vakken = m.rijen.reduce((s, r) => s + r.vakken.length, 0), b = c.bak, t = o.t;
      h += groep("module", "bak", m.schuif ? "Schuifbak" : "Losse bak", `${vakken} ${vakken === 1 ? "vak" : "vakken"}`,
        veld("b-aantal", "vakken", `${m.rijen.length} × ${Math.max(...m.rijen.map((r) => r.vakken.length))}`, "", null, { tip: "Rijen × vakken. Kies een vak in de bak; het gereedschap Vakken (W) maakt een schot." })
        + veld("b-binnen", "binnenmaat", `${g1(b.x1 - b.x0 - 2 * t)}×${g1(b.z1 - b.z0 - 2 * t)}×${g1(b.y1 - b.y0 - t)}`, "", null, { tip: `Lengte × breedte × hoogte binnen de bak: ${g1(b.x1 - b.x0 - 2 * t)} × ${g1(b.z1 - b.z0 - 2 * t)} × ${g1(b.y1 - b.y0 - t)} mm` })
        + veld("bak", "laag", `${c.diep + 1} van ${CEL.GRENS.diep}`, "", null, { tip: "Doos › bak › bak › bak: ten hoogste 3 bakken in elkaar" })
        + veld("greep", "lussen van lint", m.lus !== false, "", () => { m.lus = m.lus === false; }, { wissel: true })
        + veld("bak", "schuifbak", !!m.schuif, "", () => { m.schuif = !m.schuif; }, { wissel: true, tip: "Half zo lang als het vak; hij schuift over een richel" })
        + veld("b-speling", "speling per zijde", g1(CEL.PAS.bak), "mm", null, { tip: "Pasregel 'losse bak' uit het materiaalprofiel" }), "grijsbord");
    }
    if (m?.soort === "lade") {
      const kant = c.vrij.includes(m.kant) ? m.kant : c.vrij[0];
      h += groep("module", "lade", "Lade", kant ? `door de ${CEL.WANDNAAM[kant]}` : "geen vrije wand",
        (kant ? veld("b-buiten", "wand", kant, "", (v) => { m.kant = v; }, { keuze: wanden, tip: "De wanden die deze cel raakt" }) : "")
        + veld("greep", "greep", m.greep ?? "lus", "", (v) => { m.greep = v; }, { keuze: [["lus", "lusje van lint"], ["maan", "halve maan"], ["knop", "knop"]] })
        + veld("b-speling", "speling per zijde", g1(CEL.PAS.lade), "mm", null) + veld("b-dikte", "dekplaat", niv.dicht && c.top ? "bovenkant" : g1(o.t), niv.dicht && c.top ? "" : "mm", null, { tip: "De app legt een dekplaat boven de lade" }), "grijsbord");
    }
    if (m?.soort === "inzet") h += groep("module", "inzet", "Gevouwen inzet", `plateau ${g1(m._hp ?? 0)}`,
      `<div class="subkop">voorwerp</div>`
      + veld("b-x", "lengte", g1(m.voorwerp.l), "mm", (v) => { const n = num(v, 10, c.x1 - c.x0 - 16); if (n) m.voorwerp.l = n; })
      + veld("b-z", "breedte", g1(m.voorwerp.b), "mm", (v) => { const n = num(v, 10, c.z1 - c.z0 - 16); if (n) m.voorwerp.b = n; })
      + veld("b-y", "hoogte", g1(m.voorwerp.h), "mm", (v) => { const n = num(v, 10, 200); if (n) m.voorwerp.h = n; })
      + `<div class="subkop">inzet</div>`
      + veld("b-speling", "speling uitsnede", g1(m.speling ?? 1), "mm", (v) => { const n = num(v, 0, 4); if (n !== null) m.speling = n; })
      + veld("b-uitsteek", "boven het plateau", g1(m.boven ?? 12), "mm", (v) => { const n = num(v, 0, 80); if (n !== null) m.boven = n; }, { tip: "Hoe ver het voorwerp boven het plateau uitkomt" })
      + veld("b-y", "hoogte plateau", g1(m._hp ?? 0), "mm", null)
      + veld("box", "voorwerp tonen", m.toon !== false, "", () => { m.toon = m.toon === false; }, { wissel: true }), "vouw");
    if (niv.klep) h += groep("extra", "klep", "Klep", niv.klep.kant ?? "achter",
      veld("scharnier", "scharnierkant", niv.klep.kant ?? "achter", "", (v) => { niv.klep.kant = v; }, { keuze: [["achter", "achter"], ["links", "links"], ["voor", "voor"], ["rechts", "rechts"]] })
      + veld("greep", "greep", niv.klep.greep ?? "lipje", "", (v) => { niv.klep.greep = v; }, { keuze: [["lipje", "lipje van linnen"], ["knop", "knop"]] })
      + veld("magneet", "magneet", !!niv.klep.magneet, "", () => { niv.klep.magneet = !niv.klep.magneet; }, { wissel: true })
      + veld("b-speling", "speling per zijde", g1(CEL.PAS.klep), "mm", null) + veld("b-overlap", "richel", g1(CEL.PAS.richel), "mm", null), "grijsbord");
    if (niv.deur) {
      const kant = c.vrij.includes(niv.deur.kant) ? niv.deur.kant : c.vrij[0];
      h += groep("extra", "deur", "Deurtje", kant ? CEL.WANDNAAM[kant] : "geen vrije wand",
        (kant ? veld("b-buiten", "wand", kant, "", (v) => { niv.deur.kant = v; }, { keuze: wanden, tip: "De wanden die deze cel raakt" }) : "")
        + veld("scharnier", "scharnierkant", niv.deur.scharnier ?? "links", "", (v) => { niv.deur.scharnier = v; }, { keuze: [["links", "links"], ["rechts", "rechts"]], tip: "Van buiten gezien" }), "grijsbord");
    }
  } else h += `<div class="niveau"><span class="zacht">Kies een cel: klik in een vak.</span></div>`;
  if (o.basis === "magneet") {
    const mg = o.magneet ?? {}, vw = model.voorwand, lijst = model.magneten;
    const vormen = { "10x10x1.5": "blok 10 × 10 × 1,5", "10x5x1": "blok 10 × 5 × 1", "10x10x1": "schijf Ø 10 × 1" };
    const nu = `${mg.l ?? 10}x${mg.b ?? 10}x${mg.d ?? 1.5}`;
    const n = lijst.length;
    const los = () => { delete o.magneet.pos; S.magSel = null; };
    h += groep("magneet", "magneet", "Magneetsluiting", `${n} ${n === 1 ? "paar" : "paren"}${vw.auto ? "" : " · op maat"}`,
      veld("magneet", "magneet", nu, "", (v) => { const [l, b, d] = v.split("x").map(Number); Object.assign(o.magneet, { l, b, d }); }, { keuze: Object.entries(vormen) })
      + veld("b-aantal", "paren", n, "", (d) => { o.magneet.n = Math.max(1, Math.min(3, n + d)); los(); }, { stap: true })
      + veld("sluiting", "paar", mg.paar ?? "magneet", "", (v) => { o.magneet.paar = v; }, { keuze: [["magneet", "magneet + magneet"], ["staal", "magneet + staalplaatje"]] })
      // de plaats per paar: van links (buitenmaat van de voorwand) en hoogte (van de onderkant van de voorwand)
      + lijst.map((p, i) => `<div class="subkop${S.magSel === i ? " nu" : ""}" data-mag="${i}">paar ${i + 1}${S.magSel === i ? " · gekozen" : ""}</div>`
        + veld("b-x", "van links", g1(p.x), "mm", (v) => { const q = num(v, 0, vw.rand); if (q !== null) CEL.magneetZet(o, i, q, null); }, { tip: "Van het linker einde van de voorwand (buitenmaat) tot het midden van de magneet" })
        + veld("b-y", "hoogte", g1(p.y), "mm", (v) => { const q = num(v, 0, vw.top); if (q !== null) CEL.magneetZet(o, i, null, q); }, { tip: "Van de onderkant van de voorwand tot het midden van de magneet" })).join("")
      + veld("flip", "symmetrisch", mg.sym !== false, "", () => { o.magneet.sym = mg.sym === false; if (o.magneet.sym && o.magneet.pos) CEL.magneetZet(o, 0, null, null); }, { wissel: true, tip: "Paar 1 en het laatste paar spiegelen: dezelfde hoogte, dezelfde afstand tot het einde" })
      + `<div class="vr"${vw.auto ? ' title="De app plaatst de magneten. Zij staan vrij van openingen in de voorwand."' : ' title="Wis de maten: de app plaatst de magneten weer zelf"'}>${ic("slot")}<span class="wrd">${vw.auto ? (vw.boven ? "boven de opening" : "door de app") : "op maat"}</span><button class="tknop mauto" data-a="mag-auto"${vw.auto ? " disabled" : ""}>automatisch</button><span></span></div>`
      + veld("b-dikte", "inkeping, diep", g1(mg.d ?? 1.5), "mm", null, { tip: "Diepte = dikte van de magneet. De magneet ligt vlak met het bord." })
      + veld("b-spleet", "tussenlaag", "0,6", "mm", null, { tip: "2 × papier (0,4) + speling (0,2). Melding boven 1,0." })
      + veld("bekleding", "verstopt", "onder de bekleding", "", null));
  }
  const b = model.buiten;
  h += groep("buiten", "maten-tonen", "Buitenmaat", `${g1(b.L)} × ${g1(b.W)} × ${g1(b.H)}`, veld("b-x", "lengte", g1(b.L), "mm", null) + veld("b-z", "breedte", g1(b.W), "mm", null) + veld("b-y", "hoogte", g1(b.H), "mm", null));
  return h;
}
const modNaam = (niv) => [niv.module ? ({ bak: niv.module.schuif ? "schuifbak" : "losse bak", lade: "lade", inzet: "gevouwen inzet" })[niv.module.soort] : null, niv.klep ? "klep" : null, niv.dicht ? "dicht" : null, niv.deur ? "deurtje" : null].filter(Boolean);
function opbouw() {
  if (S.toren) return `<li class="kop">Toekomstbeeld</li>`;
  const o = S.o;
  let h = `<li class="kop">${ic("box")}${esc(BASIS[o.basis])}${CEL.heeftDeksel(o) ? " met deksel" : ""}</li>`;
  // de boom: de vakken van een bak staan ingesprongen onder de bak
  const tak = (ruimte, pre, diep) => ruimte.rijen.forEach((rij, r) => rij.vakken.forEach((vak, v) => {
    const in0 = 18 + diep * 22;
    h += `<li style="padding-left:${in0}px"${diep ? ' class="inbak"' : ""}>${ic("vakken")}${ruimte.rijen.length > 1 ? `rij ${r + 1} · ` : ""}vak ${v + 1}</li>`;
    vak.niveaus.forEach((niv, n) => {
      const ref = `${pre}${r}.${v}.${n}`, m = modNaam(niv);
      const icn = niv.module ? ({ bak: "bak", lade: "lade", inzet: "inzet" })[niv.module.soort] : niv.klep ? "klep" : niv.deur ? "deur" : niv.dicht ? "slot" : "niveau";
      h += `<li style="padding-left:${in0 + 16}px" class="${ref === S.sel ? "nu" : ""}" data-sel="${ref}">${ic(icn)}niveau ${n + 1}${m.length ? `: ${m.join(", ")}` : ""}<span class="r">${n > 0 ? ({ steun: "steun", steunL: "steun (lang)", richel: "rondom", tussenbodem: "dekplaat" })[CEL.dragerVan(vak, n)] : ""}</span></li>`;
      if (niv.module?.soort === "bak" && niv.module.rijen) tak(niv.module, `${ref}/`, diep + 1);
    });
  }));
  tak(o, "", 0);
  return h;
}
/** Waar een cel ligt, kort: "vak 1 › bak › vak 2". */
function plek(c) {
  const eigen = `vak ${c.v + 1}${c.ruimte.rijen.length > 1 ? `, rij ${c.r + 1}` : ""}`;
  return c.ouder ? `${plek(cel(c.ouder))} › bak › ${eigen}` : eigen;
}
/** De onderdelen en samenvoegingen in de volgorde van de handleiding (plan 10.4): afgeleid uit de boom. */
function volgorde() {
  if (S.toren) return [];
  const o = S.o, uit = [];
  const s = (icoon, tekst, hoe) => uit.push([icoon, tekst, hoe]);
  s("grijsbord", "Karton snijden", "");
  s("box", "Bak: skelet bouwen", "lijm");
  if (o.basis === "magneet") s("magneet", "Magneten in de inkepingen", "vóór bekleden");
  s("bekleding", "Bak: buiten en binnen bekleden", "");
  if (model.blokken.some((b) => b.g === "schot" && /^S[LK]/.test(b.id))) s("vakken", "Schotten plaatsen", "inzet");
  for (const c of model.cellen) {
    const pl = plek(c);
    const m = c.niv.module;
    if (c.n > 0 && ["steun", "steunL", "richel"].includes(c.drager)) s("niveau", `Steunen plaatsen · ${pl}`, "lijm");
    if (m?.soort === "lade") { if (!(c.niv.dicht && c.top)) s("lade", `Dekplaat boven de lade · ${pl}`, "inzet"); s("lade", `Lade bouwen en bekleden · ${pl}`, ""); s("lade", `Lade passen · ${pl}`, "schuif"); }
    if (m?.soort === "bak") {
      s("bak", `Bak bouwen en bekleden · ${pl}`, "");
      if (m.rijen.length > 1 || m.rijen.some((r) => r.vakken.length > 1)) s("vakken", `Schotten in de bak · ${pl}`, "inzet");
      s("bak", `Bak passen · ${pl}`, "schuif");
    }
    if (m?.soort === "inzet") { s("inzet", `Inzet snijden, rillen, vouwen · ${pl}`, "vouwkarton"); s("inzet", `Inzet in de cel · ${pl}`, "inzet"); }
    if (c.niv.klep) s("klep", `Klep: scharnier van linnen · ${pl}`, "linnen");
    else if (c.niv.dicht && c.top) s("slot", `Bovenkant dicht: plaat op 2 richels · ${pl}`, "lijm");
    if (c.niv.deur) s("deur", `Deurtje: scharnier van linnen · ${pl}`, "linnen");
  }
  if (CEL.isKast(o)) { s("kast", "Kast bouwen en bekleden", ""); s("kast", "Bak op de kast", "lijm"); }
  if (CEL.heeftDeksel(o)) { s("box", "Deksel bouwen en bekleden", ""); s("box", "Deksel passen", "schuif"); }
  s("goed", "Klaar: 24 uur drogen", "");
  return uit;
}
/** Uitsnede-editor (plan 8.2): bovenaanzicht van het plateau en de uitslag van het vouwkarton. */
function gatPad(g, sx, sy, f) {
  const X = (u) => sx + u * f, Y = (v) => sy + v * f;
  if (g.t === "o") return `<ellipse cx="${X(0)}" cy="${Y(0)}" rx="${g.ru * f}" ry="${g.rv * f}"/>`;
  const w = (g.u1 - g.u0), h = (g.v1 - g.v0);
  return `<rect x="${X(-w / 2)}" y="${Y(-h / 2)}" width="${w * f}" height="${h * f}" rx="${Math.min(g.r ?? 0, w / 2, h / 2) * f}"/>`;
}
function editorSvg(m, soort) {
  const g = m._gat; if (!g) return "";
  const [pl, pb] = g.plateau, hp = g.hp, vw = m.voorwerp;
  if (soort === "boven") {
    const f = Math.min(180 / pl, 120 / pb), ox = 100, oy = 75;
    return `<svg viewBox="0 0 200 150"><rect x="${ox - (pl * f) / 2}" y="${oy - (pb * f) / 2}" width="${pl * f}" height="${pb * f}" fill="#f6f1e4" stroke="#2a2620" stroke-width="1"/><g fill="#fff" stroke="#2a2620" stroke-width="1.2">${gatPad(g, ox, oy, f)}</g><rect x="${ox - (vw.l * f) / 2}" y="${oy - ((m.vorm === "cirkel" ? vw.l : vw.b) * f) / 2}" width="${vw.l * f}" height="${(m.vorm === "cirkel" ? vw.l : vw.b) * f}" rx="${m.vorm === "cirkel" || m.vorm === "ovaal" ? 999 : 2}" fill="none" stroke="#3a7ca5" stroke-width="1" stroke-dasharray="3 2"/><text x="${ox}" y="${oy + (pb * f) / 2 + 12}" text-anchor="middle" font-size="9" fill="#2a2620">${g1(pl)} × ${g1(pb)}</text></svg>`;
  }
  // uitslag: plateau + 4 zijden (hoogte hp) + 4 lijmlippen; snijlijn vol, rillijn gestreept
  const Lu = pl + 2 * hp, Bu = pb + 2 * hp, f = Math.min(186 / (Lu + 26), 118 / Bu), ox = 100, oy = 68;
  const x0 = ox - (pl * f) / 2, x1 = ox + (pl * f) / 2, y0 = oy - (pb * f) / 2, y1 = oy + (pb * f) / 2, k = hp * f, lp = 12 * f;
  const lip = (x, y, dx, dy) => `<path d="M${x} ${y}l${dx * lp} ${dy * 3 * f}v${dy * (k - 6 * f)}l${-dx * lp} ${dy * 3 * f}" />`;
  return `<svg viewBox="0 0 200 150"><g fill="#f6f1e4" stroke="#2a2620" stroke-width="1"><rect x="${x0}" y="${y0 - k}" width="${pl * f}" height="${pb * f + 2 * k}"/><rect x="${x0 - k}" y="${y0}" width="${pl * f + 2 * k}" height="${pb * f}"/>${lip(x1, y0 - k, 1, 1)}${lip(x0, y0 - k, -1, 1)}${lip(x1, y1 + k, 1, -1)}${lip(x0, y1 + k, -1, -1)}</g><g fill="#fff" stroke="#2a2620" stroke-width="1.2">${gatPad(g, ox, oy, f)}</g><g stroke="#e34234" stroke-width="1" stroke-dasharray="4 2.5" fill="none"><rect x="${x0}" y="${y0}" width="${pl * f}" height="${pb * f}"/><path d="M${x0} ${y0 - k}V${y0}M${x1} ${y0 - k}V${y0}M${x0} ${y1}V${y1 + k}M${x1} ${y1}V${y1 + k}"/></g><text x="${ox}" y="146" text-anchor="middle" font-size="9" fill="#2a2620">${g1(Lu)} × ${g1(Bu)} + lippen</text></svg>`;
}
function editor() {
  const x = data(S.sel), m = x?.niv?.module;
  if (m?.soort !== "inzet") return `<div class="rij zacht">Kies een cel met een gevouwen inzet, of plaats er een met het gereedschap Inzet (X).</div>`;
  const vormen = [["afgerond", "afgerond"], ["rechthoek", "rechthoek"], ["ovaal", "ovaal"], ["cirkel", "cirkel"]];
  return `<div class="rij"><span class="mat" style="--k:${MAT.vouw[1]}">vouwkarton 350 g · 0,5 mm</span><span class="zacht">niet bekleed · los in de cel</span></div>
    <div class="rij"><span class="zacht">vorm</span><div class="chips">${vormen.map(([k, n]) => `<button data-vorm="${k}" aria-pressed="${(m.vorm ?? "afgerond") === k}">${n}</button>`).join("")}<button disabled title="Punten tekenen of een SVG-pad inlezen (in de app)">vrije vorm…</button></div></div>
    <div class="tw"><figure>${editorSvg(m, "boven")}<figcaption>Bovenaanzicht: plateau, uitsnede, voorwerp (blauw)</figcaption></figure><figure>${editorSvg(m, "uitslag")}<figcaption>Uitslag: snijlijn zwart, rillijn rood. Ook in de print 1:1.</figcaption></figure></div>
    <div class="rij zacht">Uitsnede = voorwerp + 2 × ${g1(m.speling ?? 1)} · plateau op ${g1(m._hp ?? 0)} mm · de maten van het voorwerp staan in Eigenschappen.</div>`;
}

// ============================================================ de Studio bouwen en verversen
const VENSTERS = { opbouw: ["opbouw", "Opbouw"], volgorde: ["volgorde", "Bouwvolgorde"], beeld: ["open-dicht", "Beeld"], editor: ["inzet", "Uitsnede-editor"] };
function opties() {
  const t = TOOLS.find((x) => x && x[0] === S.tool);
  const c = cel(S.sel), x = data(S.sel), o = S.o;
  let h = `${ic(t[1], "ic k")}<b>${t[2]}</b>`;
  if (S.vast && S.tool !== "kiezen") h += `<span class="mat" style="--k:#e34234">vast</span>`;
  h += `<span class="streep"></span>`;
  if (S.toren) return h;
  if (c && x) {
    // het pad: Doos › vak · niveau › bak › vak · niveau. Een klik op een stap kiest die cel.
    const delen = c.ref.split("/");
    const stap = delen.map((_, i) => { const q = cel(delen.slice(0, i + 1).join("/")); const tekst = `${q.ruimte.rijen.length > 1 ? `rij ${q.r + 1} · ` : ""}vak ${q.v + 1} · niveau ${q.n + 1}`, kort = `${q.ruimte.rijen.length > 1 ? `r${q.r + 1}·` : ""}v${q.v + 1}·n${q.n + 1}`; return i < delen.length - 1 ? `<button data-sel="${q.ref}" title="Kies deze cel: ${tekst}">${delen.length > 2 ? kort : tekst}</button>›<i>bak</i>` : `<b>${tekst}</b>`; });
    h += `<div class="pad"><i>Doos</i>›${stap.join("›")}${modNaam(x.niv).map((n) => `›<b>${n}</b>`).join("")}</div><span class="streep"></span>`;
  }
  const ruimte = c?.diep ? "de bak" : "de doos";
  // vak of rij erbij of weg: met het gereedschap Vakken, of met Kiezen als er geen cel gekozen is (dan: de doos)
  if (S.tool === "vakken" || (S.tool === "kiezen" && !c)) h += `<button class="tknop" data-a="vak+" title="Vak erbij in ${c ? "deze rij van " : ""}${ruimte}">vak +</button><button class="tknop" data-a="vak-" title="Vak weg">vak −</button><button class="tknop" data-a="rij+" title="Rij erbij in ${ruimte}">rij +</button><button class="tknop" data-a="rij-" title="Rij weg">rij −</button>`;
  if (c && S.tool === "kiezen") h += `<button class="tknop" data-a="wis" title="De module, de klep of het deurtje van deze cel gaat weg">wis</button>`;
  // N Niveau: de drager van het gekozen niveau (steunen van grijsbord)
  if (c && c.n > 0 && c.drager !== "tussenbodem") h += `<span class="streep"></span><span class="zacht">drager</span><div class="chips" role="group" aria-label="Drager">${DRAGER.map(([k, n]) => `<button data-doe="drager" data-drager="${k}" aria-pressed="${c.drager === k}">${n}</button>`).join("")}</div>`;
  if (c?.top) h += `<span class="streep"></span><button class="tknop wis2" data-doe="dicht" aria-pressed="${!!x.niv.dicht}" title="Een vaste plaat sluit dit vak aan de bovenkant">bovenkant dicht</button>`;
  if (o.basis === "bak") h += `<span class="streep"></span><button class="tknop wis2" data-a="deksel" aria-pressed="${!!o.deksel}" title="Een los deksel zonder kraag op de open bak">deksel</button>`;
  if (S.tool === "magneet" && o.basis === "magneet") h += `<span class="streep"></span><span class="zacht">${model.voorwand.auto ? "automatisch geplaatst" : "op maat"}</span><button class="tknop" data-a="mag-auto"${model.voorwand.auto ? " disabled" : ""}>automatisch</button>`;
  return h;
}
function statusHulp() { const t = TOOLS.find((x) => x && x[0] === S.tool); const h = $("#hulp"); if (h) h.textContent = S.toren ? "Toekomstbeeld · slepen draait · wiel zoomt" : S.geestRes && !S.geestRes.ok && S.hover ? S.geestRes.reden : t[4]; }
function statusZoom() { const z = $("#zoomtxt"); if (z) z.textContent = `${Math.round(S.zoom * 100)} %`; }
function ververs() {
  if (!$("#s3d")) return;
  $("#opties").innerHTML = opties();
  $("#eiglijf").innerHTML = eigenschappen();
  $("#v-opbouw .lijst").innerHTML = opbouw();
  $("#v-volgorde .lijst").innerHTML = volgorde().map(([i, t, hoe], n) => `<li><span class="nr">${n + 1}</span>${ic(i)}${esc(t)}<span class="r">${esc(hoe)}</span></li>`).join("");
  $("#v-editor .lijf").innerHTML = editor();
  for (const id of Object.keys(VENSTERS)) $(`#v-${id}`).style.display = S.vensters[id] ? "" : "none";
  $("#v-eig").style.display = S.vensters.eig === false ? "none" : "";
  app.querySelectorAll("[data-venster]").forEach((b) => b.classList.toggle("aan", b.dataset.venster === "eig" ? S.vensters.eig !== false : !!S.vensters[b.dataset.venster]));
  app.querySelectorAll("[data-g2]").forEach((b) => { b.classList.toggle("aan", b.dataset.g2 === S.tool); b.classList.toggle("vast", S.vast && b.dataset.g2 === S.tool && S.tool !== "kiezen"); });
  const c = cel(S.sel), n = model.meldingen.length;
  $("#sbsel").textContent = c ? CEL.naam(c) : "niets gekozen";
  $("#sbmeld").innerHTML = n ? `${ic("waarschuwing")}${n} ${n === 1 ? "melding" : "meldingen"}` : `${ic("goed")}geen meldingen`;
  $("#sbmeld").style.color = n ? "var(--vermiljoen)" : "";
  $("#sbhand").innerHTML = n ? `${ic("waarschuwing")}Handleiding: ${n} ${n === 1 ? "fout" : "fouten"}` : `${ic("goed")}Handleiding: goed`;
  const b = model.buiten;
  $("#sbmaat").innerHTML = `${ic("maten-tonen")}${g1(b.L)} × ${g1(b.W)} × ${g1(b.H)} mm`;
  $("#sbdelen").textContent = `${model.delen} delen`;
  $("#sbopp").innerHTML = `${ic("grijsbord")}${g1(model.opp)} dm²`;
  statusHulp(); statusZoom();
}
function venster(id, stijl, lijf, extra = "") {
  const [icoon, naam] = VENSTERS[id];
  return `<div class="venster ${extra}" id="v-${id}" style="${stijl}"><div class="greep">${ic(icoon, "ic m")}<span class="naam">${naam}</span><button class="knop" data-sluit="${id}" aria-label="Sluiten">${ic("sluiten")}</button></div><div class="lijf">${lijf}</div></div>`;
}
function bouwStudio() {
  app.dataset.soort = "studio";
  const menu = ["Bestand", "Bewerken", "Beeld", "Ontwerp", "Bekleden", "Venster", "Help"];
  app.innerHTML = `<div class="menubalk">
    <button class="terug" title="Terug naar het startvenster">${ic("terug", "ic k")}Bound</button><span class="streep"></span>
    <div class="menus">${menu.map((k) => `<div class="menu"><button aria-expanded="false">${k}</button></div>`).join("")}</div>
    <div class="titel"><b>${esc(S.toren ? "Bakkentoren met klep en lade" : S.o.naam)}</b><span class="nietbewaard" title="Niet bewaard"></span><span class="label">modulair</span></div>
    <div class="schermen" role="tablist"><button role="tab" aria-selected="false" data-naar="hoofdmenu">${ic("library", "ic k")}Hoofdmenu</button><button role="tab" aria-selected="true">${ic("studio", "ic k")}Studio</button><button role="tab" aria-selected="false" data-naar="export">${ic("check-export", "ic k")}Export</button></div>
    <span class="streep"></span><div class="schakelaars">
      <button class="knop aan" data-venster="gereedschap" title="Gereedschap">${ic("gereedschap")}</button><button class="knop aan" data-venster="eig" title="Eigenschappen (F4)">${ic("materiaal")}</button>
      <button class="knop" data-venster="opbouw" title="Opbouw: de boom van vakken, niveaus en modules">${ic("opbouw")}</button><button class="knop" data-venster="volgorde" title="Bouwvolgorde: zo bouwt de handleiding de doos">${ic("volgorde")}</button><button class="knop" data-venster="editor" title="Uitsnede-editor (gevouwen inzet)">${ic("inzet")}</button></div>
  </div>
  <div class="werkbalk">
    <button class="knop" title="Nieuw (Ctrl+N)">${ic("new-document")}</button><button class="knop" title="Openen (Ctrl+O)">${ic("map")}</button><button class="knop" title="Opslaan (Ctrl+S)">${ic("save")}</button><span class="streep"></span>
    <button class="knop" data-a="ongedaan" title="Ongedaan maken (Ctrl+Z)">${ic("undo")}</button><button class="knop" data-a="opnieuw" title="Opnieuw (Ctrl+Y)">${ic("redo")}</button><span class="streep"></span>
    <div class="groep" role="group" aria-label="Weergave"><button class="knop aan" title="3D (F5)">${ic("drie-d")}</button><button class="knop" title="Uitslagen (F6)">${ic("uitslag")}</button><button class="knop" title="Vellen (F7)">${ic("vellen")}</button></div><span class="streep"></span>
    <button class="knop" data-a="passend" title="Passend (Ctrl+0)">${ic("fit_to_frame")}</button><button class="knop" data-a="boven" title="Bovenaanzicht (T)">${ic("bovenaanzicht")}</button><button class="knop" title="Maten tonen (M)">${ic("maten-tonen")}</button>
    <button class="knop" data-venster="beeld" title="Open en dicht · Uit elkaar · Doorsnede">${ic("open-dicht")}</button><button class="knop" data-a="uit" title="Uit elkaar: elke losse module schuift omhoog">${ic("uit-elkaar")}</button><button class="knop" data-a="snede" title="Doorsnede">${ic("doorsnede")}</button><span class="streep"></span>
    <div class="opties" id="opties"></div>
    <button class="primair" data-naar="export" title="Naar Export (Ctrl+E)">${ic("check-export", "ic k")}PDF</button>
  </div>
  <div class="inhoud canvas"><div class="studio3d" id="s3d"><canvas></canvas><svg class="maatlaag" id="maatlaag"></svg></div>
    ${S.toren ? `<div class="later">Toekomstbeeld 0.9 · alleen kijken</div>` : ""}
    <div class="venster gereedschap doorzichtig" id="v-gereedschap" style="left:12px;top:12px"><div class="greep" title="Slepen">${ic("meer", "ic m")}<span class="naam"></span></div><div class="rooster">${TOOLS.map((t) => (t ? `<button class="knop" data-g2="${t[0]}" title="${t[2]} (${t[3]}) – ${esc(t[4])}"${["penseel", "pipet", "draaien", "sluiting", "meten"].includes(t[0]) ? " data-bestaand" : ""}>${ic(t[1])}</button>` : "<hr>")).join("")}</div></div>
    ${venster("beeld", "left:92px;top:12px", `<label>Open en dicht<input type="range" min="0" max="100" data-schuif="open"></label><label>Uit elkaar<input type="range" min="0" max="100" data-schuif="uit"></label><label>Doorsnede<input type="range" min="0" max="100" data-schuif="snede"></label>`, "beeldv doorzichtig")}
    ${venster("opbouw", "left:92px;top:132px", `<ul class="lijst"></ul>`, "zij")}
    ${venster("volgorde", "left:92px;bottom:12px", `<ul class="lijst"></ul>`, "zij")}
    ${venster("editor", "left:340px;bottom:12px", "", "editor")}
    <div class="venster eig" id="v-eig"><div class="greep">${ic("meer", "ic m")}<span class="naam">Eigenschappen</span><button class="knop" data-sluit="eig" aria-label="Sluiten">${ic("sluiten")}</button></div><div class="lijf" id="eiglijf"></div></div>
  </div>
  <div class="statusbalk"><div class="hulp"><span id="hulp"></span></div><div id="sbsel"></div><button class="chip" id="sbmeld"></button><button class="chip" id="sbhand" title="De controle van de handleiding draait na elke wijziging (plan AR9)"></button><div id="sbmaat"></div><div id="sbdelen"></div><div id="sbopp"></div><div class="zoom"><span id="zoomtxt">100 %</span></div></div>`;
  el3 = $("#s3d"); laag = $("#maatlaag");
  r3?.dispose();
  r3 = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r3.setClearColor(0x000000, 0);
  r3.outputColorSpace = THREE.SRGBColorSpace;
  el3.replaceChild(r3.domElement, el3.querySelector("canvas"));
  koppel3d();
  for (const k of ["open", "uit", "snede"]) app.querySelector(`[data-schuif="${k}"]`).value = S[k] * 100;
  herbouw();
}
app.addEventListener("click", (e) => {
  const q = (s) => e.target.closest(s);
  let b;
  if ((b = q("[data-naar]"))) return toon(b.dataset.naar);
  if ((b = q("[data-kaart]"))) return toon("vrij", b.dataset.kaart);
  if (!$("#s3d")) return;
  if ((b = q("[data-g2]"))) { if (S.toren || b.hasAttribute("data-bestaand")) return; S.vast = S.tool === b.dataset.g2 && e.detail >= 2; S.tool = b.dataset.g2; S.hover = null; if (S.tool !== "magneet") S.magSel = null; maakTafereel(); ververs(); return; }
  if ((b = q("[data-venster]"))) { const v = b.dataset.venster; if (v === "gereedschap") { const g = $("#v-gereedschap"); g.style.display = g.style.display === "none" ? "" : "none"; b.classList.toggle("aan"); return; } S.vensters[v] = v === "eig" ? S.vensters.eig === false : !S.vensters[v]; ververs(); teken(); return; }
  if ((b = q("[data-sluit]"))) { S.vensters[b.dataset.sluit] = false; ververs(); teken(); return; }
  if ((b = q("[data-sel]"))) { S.sel = b.dataset.sel; maakTafereel(); ververs(); return; }
  if ((b = q("[data-mag]"))) { if (S.tool === "magneet") { S.magSel = +b.dataset.mag; maakTafereel(); ververs(); } return; }
  // een gereedschap op de gekozen cel (bovenkant dicht, drager): de app weigert met een reden als het niet kan
  if ((b = q("[data-doe]"))) { if (!S.toren && S.sel) doe(b.dataset.doe, S.sel, b.dataset.drager ? { drager: b.dataset.drager } : undefined); return; }
  if ((b = q("[data-s]")) && b.dataset.d) { wijzig(() => velden[+b.dataset.s](+b.dataset.d)); return; }
  if ((b = q("[data-w]"))) { wijzig(() => velden[+b.dataset.w]()); return; }
  if ((b = q("[data-vorm]"))) { wijzig(() => { data(S.sel).niv.module.vorm = b.dataset.vorm; }); return; }
  if ((b = q(".eg > button"))) { const g = b.parentElement.dataset.g; egOpen[g] = !egOpen[g]; b.parentElement.classList.toggle("open", egOpen[g]); return; }
  if ((b = q("#sbmeld, #sbhand"))) { const m = model.meldingen[0]; if (m) { toast(m.tekst, m.remedie); if (m.cel) { S.sel = m.cel; maakTafereel(); ververs(); } } return; }
  if ((b = q("[data-a]"))) {
    const a = b.dataset.a, x = data(S.sel), o = S.o;
    if (a === "ongedaan") return ongedaan();
    if (a === "opnieuw") return opnieuw();
    if (a === "passend") { S.az = 0.62; S.el = 0.5; S.zoom = 1; return teken(); }
    if (a === "boven") { S.el = S.el > 1.4 ? 0.5 : 1.45; return teken(); }
    if (a === "uit" || a === "snede") { S[a] = S[a] > 0 ? 0 : a === "uit" ? 0.6 : 0.5; app.querySelector(`[data-schuif="${a}"]`).value = S[a] * 100; if (a === "snede") maakTafereel(); return teken(); }
    if (S.toren) return;
    if (a === "wis" && x) return doe("gum", S.sel);
    if (a === "deksel") return wijzig(() => { o.deksel = !o.deksel; });
    if (a === "mag-auto") return wijzig(() => { delete o.magneet.pos; S.magSel = null; });
    if (["vak+", "vak-", "rij+", "rij-"].includes(a)) {
      // vak of rij erbij of weg in de ruimte van de gekozen cel: de doos, of de bak waarin de cel ligt
      const k = CEL.kopie(o), res = CEL.ruimteDoe(k, a, x ? S.sel : null);
      if (!res.ok) return toast(res.reden, res.remedie);
      return wijzig(() => { S.o = k; if (a !== "vak+" || !data(S.sel)?.niv) S.sel = null; });
    }
  }
});
app.addEventListener("change", (e) => { const v = e.target.closest("[data-v]"); if (v && +v.dataset.v >= 0) wijzig(() => velden[+v.dataset.v](v.value)); });
app.addEventListener("input", (e) => { const s = e.target.closest("[data-schuif]"); if (!s) return; const k = s.dataset.schuif, was = S.snede > 0; S[k] = s.value / 100; if (k === "snede" && was !== S.snede > 0) maakTafereel(); else teken(); });
window.addEventListener("keydown", (e) => {
  if (!$("#s3d") || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.ctrlKey || e.metaKey) { if (e.key === "z") { e.preventDefault(); ongedaan(); } if (e.key === "y") { e.preventDefault(); opnieuw(); } return; }
  if (e.key === "Escape") { S.tool = "kiezen"; S.vast = false; S.magSel = null; maakTafereel(); ververs(); return; }
  if (e.key === "Delete" && S.sel && !S.toren) return doe("gum", S.sel);
  if (e.altKey || e.key.length !== 1) return;
  const t = TOOLS.find((x) => x && x[3].toLowerCase() === e.key.toLowerCase());
  if (t && !S.toren && !["penseel", "pipet", "draaien", "sluiting", "meten"].includes(t[0])) { S.tool = t[0]; S.vast = false; if (S.tool !== "magneet") S.magSel = null; maakTafereel(); ververs(); }
});
// voor de kliktests: de staat van de Studio en de plaats van een punt van het model op het scherm
window.__bb = {
  staat: () => ({ sel: S.sel, hover: S.hover, tool: S.tool, vast: S.vast, open: S.open, uit: S.uit, magSel: S.magSel, o: S.o, meldingen: model?.meldingen ?? [], magneten: model?.magneten ?? [], voorwand: model?.voorwand ?? null, cellen: (model?.cellen ?? []).map((c) => ({ ref: c.ref, naam: c.naam, diep: c.diep, ouder: c.ouder, mid: [(c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2 + lift(c), (c.z0 + c.z1) / 2], top: [(c.x0 + c.x1) / 2, c.y1 + lift(c) - 0.5, (c.z0 + c.z1) / 2] })) }),
  blok: (id) => model.blokken.find((b) => b.id === id) ?? null,
  ids: () => model.blokken.map((b) => b.id),
  punt: (p) => { const r = el3.getBoundingClientRect(), [x, y] = proj(p, r.width, r.height); return [r.left + x, r.top + y]; },
  zet: (k, v) => { S[k] = v; const s = app.querySelector(`[data-schuif="${k}"]`); if (s) s.value = v * 100; maakTafereel(); ververs(); },
};

// ============================================================ hoofdmenu (scherm 10)
function hoofdmenu() {
  app.dataset.soort = "bib";
  const kaart = (k, naam, st) => `<button class="tkaart" data-kaart="${k}"><img alt="" src="${DRIE.foto(CEL.bouw(CEL.VOORBEELD[k]), 214, 150, st ?? { open: 0.5, uit: 0.35 })}"><span class="nm"><b>${esc(naam)}</b></span></button>`;
  app.innerHTML = `<div class="menubalk"><button class="terug">${ic("terug", "ic k")}Bound</button><span class="streep"></span><div class="menus">${["Bestand", "Bewerken", "Beeld", "Help"].map((k) => `<div class="menu"><button>${k}</button></div>`).join("")}</div><div class="titel"><b>Boxbuilder 3D Suite</b></div>
    <div class="schermen" role="tablist"><button role="tab" aria-selected="true">${ic("library", "ic k")}Hoofdmenu</button><button role="tab" aria-selected="false" data-naar="niveau">${ic("studio", "ic k")}Studio</button><button role="tab" aria-selected="false" data-naar="export">${ic("check-export", "ic k")}Export</button></div></div>
  <div class="werkbalk"><button class="knop" title="Nieuw">${ic("new-document")}</button><button class="knop" title="Importeren">${ic("import")}</button><span class="streep"></span><div class="opties"><span class="zacht">Dubbelklik of Enter: nieuw ontwerp in de Studio</span></div><button class="primair">${ic("studio", "ic k")}Openen</button></div>
  <div class="inhoud hm"><div class="hmtabs" role="tablist">
      <button class="hmtab" role="tab" aria-selected="true">${ic("templates")}<b>Templates</b><span>20 templates · 5 modulaire voorbeelden</span></button>
      <button class="hmtab" role="tab" aria-selected="false">${ic("ontwerpen")}<b>Ontwerpen</b><span>eigen ontwerpen</span></button>
      <button class="hmtab" role="tab" aria-selected="false">${ic("papier")}<b>Papier</b><span>papier, linnen en vouwkarton</span></button></div>
    <div class="hmlijf" style="overflow:auto">
      <h3>Modulair <span class="tel">5</span><span class="mat" style="--k:#e34234;margin-left:10px">nieuw in 0.8.5</span></h3>
      <div class="tkaarten">${kaart("leeg", "Lege basisdoos", { open: 0 })}${kaart("naaidoos", "Naaidoos")}${kaart("sieraden", "Sieradendoos")}${kaart("thee", "Theedoos", { open: 0.7 })}${kaart("schrijf", "Schrijfdoos")}</div>
      <h3>Dozen <span class="tel">13</span></h3>
      <div class="tkaarten">${kaart("parfum", "Magneetdoos", { open: 0.9 })}<div class="tkaart" style="display:grid;place-items:center;color:var(--inkt-55);min-height:186px">… de 12 bestaande dozen</div></div>
      <h3>Kasten en lades <span class="tel">7</span></h3>
      <div class="tkaarten"><div class="tkaart" style="display:grid;place-items:center;color:var(--inkt-55);min-height:60px">… de 7 bestaande kasten</div></div>
    </div></div>
  <div class="statusbalk"><div class="hulp"><span>Kies een template of een voorbeeld</span></div><div>25 kaarten</div><div></div></div>`;
}

// ============================================================ bladen: export (scherm 9) en controle (scherm 11)
/** De omtrek van de uitslag in de tekening van editorSvg (viewBox 200 × 150): voor de beeldcontrole van 9a. */
function uitslagKader(m) {
  const g = m._gat, [pl, pb] = g.plateau, hp = g.hp;
  const f = Math.min(186 / (pl + 2 * hp + 26), 118 / (pb + 2 * hp)), k = hp * f, lp = 12 * f;
  return { x0: 100 - (pl * f) / 2 - Math.max(k, lp), x1: 100 + (pl * f) / 2 + Math.max(k, lp), y0: 68 - (pb * f) / 2 - k, y1: 68 + (pb * f) / 2 + k, b: 200, h: 150 };
}
const BEELD = { b: 520, h: 400 };
const GEEN_KARTON = ["lint", "knop", "voorwerp"];
const kistVan = (blokken) => ({ min: [0, 1, 2].map((i) => Math.min(...blokken.map((b) => b.min[i]))), max: [0, 1, 2].map((i) => Math.max(...blokken.map((b) => b.max[i]))) });
/**
 * Beeldcontrole van één beeld van de handleiding. zicht komt uit de ID-doorgang van DRIE.beeld.
 * BC2: zichtbaar deel van het actiedeel ≥ 60 %. BC3: geen twee delen van karton door elkaar (kistproef, > 0,05 mm in drie assen;
 * een deel dat door het gat van een plaat gaat, telt niet). Eindplaats: het actiedeel ligt aan het eind binnen de omtrek van de doos
 * en het getekende deel is langs ten hoogste één as verplaatst (recht erboven of recht ervoor).
 */
function keurBeeld(sc, zicht) {
  const k = sc.blokken.filter((b) => !GEEN_KARTON.includes(b.g));
  const door = [];
  for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) {
    const a = k[i], c = k[j];
    if (![0, 1, 2].every((q) => Math.min(a.max[q], c.max[q]) - Math.max(a.min[q], c.min[q]) > 0.05)) continue;
    if ((a.gaten && (c.door === a.id || c.inGat === a.id)) || (c.gaten && (a.door === c.id || a.inGat === c.id))) continue;
    door.push(`${a.id} × ${c.id}`);
  }
  const doos = kistVan(sc.blokken.filter((b) => b.g === "bak")), eind = kistVan(sc.eind.filter((b) => !GEEN_KARTON.includes(b.g)));
  const marge = Math.min(eind.min[0] - doos.min[0], doos.max[0] - eind.max[0], eind.min[2] - doos.min[2], doos.max[2] - eind.max[2], eind.min[1] - doos.min[1], doos.max[1] - eind.max[1]);
  const assen = (sc.verplaats ?? [0, 0, 0]).filter((v) => Math.abs(v) > 0.001).length;
  const r = { beeld: sc.id, soort: "3D", bc2: zicht.aandeel, pixelsVol: zicht.vol, pixelsLos: zicht.los, bc3: door.length, bc3delen: k.length, bc3paren: door, marge: Math.round(marge * 100) / 100, recht: assen <= 1, verplaats: sc.verplaats ?? [0, 0, 0] };
  r.bc2ok = r.bc2 >= 0.6; r.bc3ok = r.bc3 === 0; r.eindok = marge >= -0.01 && r.recht;
  r.goed = r.bc2ok && r.bc3ok && r.eindok;
  return r;
}
/** De lagen boven op een beeld: lijmvlak, omtrek van de eindplaats, richtlijnen, pijlen, maatlijnen en labels. Zelfde projectie als het beeld. */
function beeldLagen(sc, proj) {
  const P = (p) => proj(p), pt = (v) => v.map((p) => P(p).map((n) => n.toFixed(1)).join(",")).join(" ");
  let s = `<defs><pattern id="arc-${sc.id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="1" y1="0" x2="1" y2="6" stroke="#e34234" stroke-width="1.5" opacity=".6"/></pattern></defs>`;
  for (const v of sc.lijm ?? []) s += `<polygon points="${pt(v)}" fill="url(#arc-${sc.id})"/>`;
  for (const v of sc.omtrek ?? []) s += `<polygon points="${pt(v)}" fill="none" stroke="#e34234" stroke-width="1.7" stroke-dasharray="6 3.5" stroke-linejoin="round"/>`;
  for (const [a, b] of sc.richt ?? []) { const p = P(a), q = P(b); s += `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="#2a2620" stroke-width="1" stroke-dasharray="1.5 3.5" stroke-linecap="round"/><circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="1.8" fill="#2a2620"/>`; }
  for (const [a, b] of sc.pijlen ?? []) { const p = P(a), q = P(b), hk = Math.atan2(q[1] - p[1], q[0] - p[0]); s += `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${(q[0] - 7 * Math.cos(hk)).toFixed(1)}" y2="${(q[1] - 7 * Math.sin(hk)).toFixed(1)}" stroke="#e34234" stroke-width="3"/><polygon points="${q[0].toFixed(1)},${q[1].toFixed(1)} ${(q[0] - 12 * Math.cos(hk - 0.42)).toFixed(1)},${(q[1] - 12 * Math.sin(hk - 0.42)).toFixed(1)} ${(q[0] - 12 * Math.cos(hk + 0.42)).toFixed(1)},${(q[1] - 12 * Math.sin(hk + 0.42)).toFixed(1)}" fill="#e34234"/>`; }
  for (const [a, b, t, dx = 0, dy = 0] of sc.maten ?? []) { const p = P(a), q = P(b), mx = (p[0] + q[0]) / 2 + dx, my = (p[1] + q[1]) / 2 + dy, w = t.length * 6.4 + 10; s += `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="#e34234" stroke-width="1.5"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.4" fill="#e34234"/><circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.4" fill="#e34234"/><rect x="${(mx - w / 2).toFixed(1)}" y="${(my - 8.5).toFixed(1)}" width="${w.toFixed(1)}" height="17" rx="2" fill="#e34234"/><text x="${mx.toFixed(1)}" y="${(my + 4).toFixed(1)}" text-anchor="middle" fill="#faf5ea">${t}</text>`; }
  for (const [p0, t, dx = 0, dy = 0] of sc.labels ?? []) { const p = P(p0), w = t.length * 6.4 + 12, x = Math.max(w / 2 + 2, Math.min(BEELD.b - w / 2 - 2, p[0] + dx)), y = p[1] + dy; if (dx || dy) s += `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#2a2620" stroke-width="1"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2" fill="#2a2620"/>`; s += `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - 9).toFixed(1)}" width="${w.toFixed(1)}" height="18" rx="2" fill="#2a2620"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" fill="#faf5ea">${t}</text>`; }
  return `<svg class="ov" viewBox="0 0 ${BEELD.b} ${BEELD.h}" aria-hidden="true">${s}</svg>`;
}
/** De 7 beelden in 3D van de vier voorbeeldpagina's: blokken met actie of geest, de eindplaats en de lagen erboven. */
function exportBeelden() {
  const alsBak = (vb) => { const o = { ...CEL.kopie(CEL.VOORBEELD[vb]), basis: "bak", deksel: false }; return { o, m: CEL.bouw(o) }; };
  const schuif = (b, d) => ({ ...b, min: b.min.map((v, i) => v + d[i]), max: b.max.map((v, i) => v + d[i]) });
  const actie = (b) => ({ ...b, actie: true });
  // de wanden tussen de camera (boven-voor-rechts) en de handeling zijn een geest
  const doos = (m, geest) => m.blokken.filter((b) => b.g === "bak" || b.g === "schot").map((b) => (geest.includes(b.id) ? { ...b, geest: true } : b));
  const grond = (k, y) => [[k.min[0], y, k.min[2]], [k.max[0], y, k.min[2]], [k.max[0], y, k.max[2]], [k.min[0], y, k.max[2]]];
  const mid = (k) => [0, 1, 2].map((i) => (k.min[i] + k.max[i]) / 2);
  const zakken = (k, dy) => grond(k, k.min[1]).map((p) => [[p[0], p[1] + dy, p[2]], p]); // richtlijnen: elke hoek recht omlaag naar zijn eindplaats
  const uit = [];

  // ---- 7 steunen plaatsen (voorbeeld: doos met 2 vakken, steunen aan de korte zijden van vak 1 = achter en voor)
  {
    const { m } = alsBak("steun"), st = m.blokken.filter((b) => b.g === "steun"), d = doos(m, ["B2", "C2", "SK1.1"]);
    const a = st[0], h = a.max[1] - a.min[1], dy = h + 14; // til de steun net zo ver dat hij los van zijn eindplaats is
    const vlak = [[a.min[0], a.min[1], a.max[2]], [a.max[0], a.min[1], a.max[2]], [a.max[0], a.max[1], a.max[2]], [a.min[0], a.max[1], a.max[2]]]; // de eindplaats op de achterwand
    const c = mid(a);
    uit.push({ id: "7a", blokken: [...d, actie(schuif(a, [0, dy, 0]))], eind: [a], verplaats: [0, dy, 0], lijm: [vlak], omtrek: [vlak], richt: zakken(a, dy),
      pijlen: [[[c[0], c[1] + dy - 6, a.max[2]], [c[0], c[1] + 8, a.max[2]]]], labels: [[[a.min[0] + 16, a.min[1] + 9, a.max[2]], "lijm"]],
      zin: "Schuif de eerste steun in vak 1 omlaag, tegen de achterwand. De steun staat op de bodem. Lijm hem vast." });
    const b = st[1];
    uit.push({ id: "7b", blokken: [...d, a, actie(b)], eind: [b], maten: [[[b.max[0] - 14, b.min[1], b.max[2]], [b.max[0] - 14, b.max[1], b.max[2]], g1(b.max[1] - b.min[1])]],
      zin: `Lijm de tweede steun tegen de voorwand van vak 1. Controleer de hoogte: ${g1(b.max[1] - b.min[1])} mm.` });
  }
  // ---- 12 bak passen (Naaidoos)
  {
    const { m } = alsBak("naaidoos"), bk = m.blokken.filter((b) => b.g === "losbak" || b.g === "lint"), d = [...doos(m, ["B2", "C2", "SK1.1"]), ...m.blokken.filter((b) => b.g === "steun")];
    const k = kistVan(bk.filter((b) => b.g === "losbak")), top = m.blokken.find((b) => b.id === "B1").max[1], dy = top + 10 - k.min[1], c = mid(k);
    uit.push({ id: "12a", blokken: [...d, ...bk.map((b) => actie(schuif(b, [0, dy, 0])))], eind: bk, verplaats: [0, dy, 0], omtrek: [grond(k, k.min[1])], richt: zakken(k, dy),
      pijlen: [[[c[0], k.min[1] + dy - 4, k.max[2]], [c[0], k.min[1] + 12, k.max[2]]]],
      zin: "Houd de bak aan de twee lussen recht boven vak 1. De steunen dragen de bak." });
    uit.push({ id: "12b", blokken: [...d, ...bk.map(actie)], eind: bk, labels: [[[k.max[0], k.max[1], c[2]], "1 per zijde", 46, -26]],
      zin: "Laat de bak zakken tot hij op de steunen rust. De speling is 1 mm per zijde." });
  }
  // ---- 4 magneten in de voorwand (Magneetdoos met lade: de magneten staan boven de opening van de lade)
  {
    const m = CEL.bouw(CEL.kopie(CEL.VOORBEELD.maglade)), v = m.voorwand, mg = m.blokken.filter((b) => /^M\d+a$/.test(b.id));
    const B2 = m.blokken.find((b) => b.id === "B2"), zi = v.zv - v.d, s = 0.25;
    // de voorwand in twee lagen: de inkeping is echt 1,5 diep en houdt 0,5 bord over
    const nis = mg.map((b) => ({ t: "r", u0: b.min[0] - s, u1: b.max[0] + s, v0: b.min[1] - s, v1: b.max[1] + s }));
    const d = [...m.blokken.filter((b) => b.g === "bak" && b.id !== "B2"), { ...B2, max: [B2.max[0], B2.max[1], zi] }, { ...B2, id: "B2o", min: [B2.min[0], B2.min[1], zi], gaten: [...B2.gaten, ...nis] }];
    const kader = [[B2.min[0], 0, v.zv - 60], [B2.max[0], v.top, v.zv + 34]];
    const p = m.magneten[0], q = mg[mg.length - 1];
    const vloer = mg.map((b, i) => ({ id: `IK${i + 1}`, g: "bak", min: [b.min[0] - s, b.min[1] - s, zi], max: [b.max[0] + s, b.max[1] + s, zi + 0.2], actie: true, inGat: "B2o" }));
    uit.push({ id: "4a", blokken: [...d, ...vloer], eind: vloer, kader,
      maten: [[[-v.rand / 2, p.wy, v.zv], [p.wx, p.wy, v.zv], `van links ${g1(p.x)}`, -8, -20], [[p.wx, 0, v.zv], [p.wx, p.wy, v.zv], `hoogte ${g1(p.y)}`, 0, 8]],
      labels: [[[q.max[0], q.max[1], v.zv], `${g1(v.l + 2 * s)} × ${g1(v.b + 2 * s)} · ${g1(v.d)} diep`, 10, -34]],
      zin: `Snijd de ${mg.length === 2 ? "twee" : mg.length} inkepingen in de voorwand, boven de opening van de lade. Pel de lagen weg tot ${g1(v.d)} mm diep.` });
    const dz = 30, los = mg.map((b) => actie(schuif(b, [0, 0, dz])));
    uit.push({ id: "4b", blokken: [...d, ...los], eind: mg.map((b) => ({ ...b, inGat: "B2o" })), verplaats: [0, 0, dz], kader,
      richt: mg.flatMap((b) => [[b.min[0], b.min[1]], [b.max[0], b.min[1]], [b.max[0], b.max[1]], [b.min[0], b.max[1]]].map(([x, y]) => [[x, y, zi + dz], [x, y, zi]])),
      pijlen: mg.map((b) => { const c = mid(b); return [[c[0], c[1], v.zv + dz - 3], [c[0], c[1], v.zv + 5]]; }),
      zin: "Zet een stip op de pool die naar buiten wijst. Lijm elke magneet vlak in zijn inkeping." });
  }
  // ---- 9 gevouwen inzet (Magneetdoos met inzet)
  let inzet;
  {
    const { o, m } = alsBak("parfum"), iz = m.blokken.filter((b) => b.g === "vouw"), d = doos(m, ["B2", "C2"]);
    const k = kistVan(iz), top = m.blokken.find((b) => b.id === "B1").max[1], dy = top + 10 - k.min[1], c = mid(k);
    inzet = { module: o.rijen[0].vakken[0].niveaus[0].module, cel: m.cellen[0] };
    uit.push({ id: "9b", blokken: [...d, ...iz.map((b) => actie(schuif(b, [0, dy, 0])))], eind: iz, verplaats: [0, dy, 0], omtrek: [grond(k, k.min[1])], richt: zakken(k, dy),
      pijlen: [[[c[0], k.min[1] + dy - 4, k.max[2]], [c[0], k.min[1] + 12, k.max[2]]]],
      zin: "Vouw de zijden omlaag en lijm de vier lippen. Zet de inzet recht omlaag in de doos." });
  }
  return { beelden: uit, inzet };
}
function exportBlad() {
  const { beelden, inzet } = exportBeelden();
  const controle = [], fig = {};
  for (const sc of beelden) {
    const punten = [...(sc.richt ?? []).flat(), ...(sc.pijlen ?? []).flat(), ...(sc.maten ?? []).flatMap((x) => [x[0], x[1]])];
    const r = DRIE.beeld(sc.blokken, BEELD.b, BEELD.h, { punten, kader: sc.kader });
    controle.push(keurBeeld(sc, r.zicht));
    fig[sc.id] = [`<div class="beeld"><img src="${r.url}" width="${BEELD.b}" height="${BEELD.h}" alt="${esc(sc.zin)}">${beeldLagen(sc, r.proj)}</div>`, sc.zin];
  }
  // 9a: de platte uitslag (2D). Controle: de uitslag ligt heel in het kader; één deel; het plateau past in de cel.
  {
    const k = uitslagKader(inzet.module), [pl, pb] = inzet.module._gat.plateau, c = inzet.cel;
    const binnen = k.x0 >= 0 && k.y0 >= 0 && k.x1 <= k.b && k.y1 <= k.h;
    const marge = Math.round(Math.min(c.x1 - c.x0 - pl, c.z1 - c.z0 - pb) * 50) / 100;
    const r = { beeld: "9a", soort: "2D", bc2: binnen ? 1 : 0, bc2ok: binnen, bc3: 0, bc3delen: 1, bc3paren: [], bc3ok: true, marge, recht: true, eindok: marge >= 0, verplaats: [0, 0, 0] };
    r.goed = r.bc2ok && r.bc3ok && r.eindok;
    controle.splice(controle.findIndex((x) => x.beeld === "9b"), 0, r);
    fig["9a"] = [`<div class="beeld plat">${editorSvg(inzet.module, "uitslag")}</div>`, "Snijd de omtrek en de uitsnede. Ril de vier rode vouwlijnen."];
  }
  window.__beeldcontrole = controle;
  const vel = (nr, kop, fase, nodig) => `<article class="vel"><header><b>${nr}</b><h3>${kop}</h3><span>${fase}</span></header><div class="beelden">${["a", "b"].map((l) => `<figure>${fig[nr + l][0]}<figcaption><b>${nr}${l}</b>${fig[nr + l][1]}</figcaption></figure>`).join("")}</div><div class="nodig"><b>Nodig:</b> ${nodig}</div></article>`;
  const pct = (v) => `${g1(v * 100)} %`, oordeel = (ok) => `<span class="oordeel${ok ? "" : " fout"}">${ok ? "goed" : "fout"}</span>`;
  const rijen = controle.map((r) => `<tr><td><b>${r.beeld}</b></td>
    <td>${r.soort === "2D" ? `${pct(r.bc2)} · de uitslag ligt heel in het kader` : `${pct(r.bc2)} <span class="zacht">(${r.pixelsVol} van ${r.pixelsLos} pixels)</span>`} ${oordeel(r.bc2ok)}</td>
    <td>${r.bc3} paren <span class="zacht">(${r.bc3delen} ${r.bc3delen === 1 ? "deel" : "delen"})</span> ${oordeel(r.bc3ok)}</td>
    <td>${r.soort === "2D" ? `het plateau past in de cel: ${g1(r.marge)} mm speling per zijde` : `${g1(r.marge)} mm binnen de omtrek · ${r.verplaats.some((v) => v) ? (r.recht ? (r.verplaats[1] ? "getekend recht erboven" : "getekend recht ervoor") : "getekend scheef") : "getekend op de eindplaats"}`} ${oordeel(r.eindok)}</td>
    <td>${oordeel(r.goed)}</td></tr>`).join("");
  const alles = controle.every((r) => r.goed);
  return `<div class="blad"><h2>Export: vier voorbeeldpagina's</h2><p class="zacht">Elke nieuwe module krijgt een eigen recept: één handeling per beeld, één zin per beeld, altijd van boven-voor-rechts. De beelden komen uit het rekenmodel van de 3D-weergave. De 3D-motor tekent ze met een dieptebuffer: een deel dat achter een ander deel ligt, is niet zichtbaar. Geel is het deel van de handeling. Een doorzichtige wand staat tussen u en de handeling. Stippellijnen tonen de weg naar de eindplaats; de rode streeplijn is de eindplaats. In de app tekent de bestaande stapblad-motor de beelden.</p>
    <div class="vellen">${vel(7, "Steunen plaatsen · vak 1", "samenvoeging · lijm", "2 steunen (beklede stroken grijsbord), lijm, vouwbeen")}${vel(12, "Bak passen · vak 1", "samenvoeging · schuif", "de beklede bak, de beklede doos met steunen")}${vel(4, "Magneten in de voorwand", "fase 2 · vóór het bekleden", "2 magneten blok 10 × 10 × 1,5, mes, liniaal, lijm, stift")}${vel(9, "Gevouwen inzet", "onderdeel · vouwkarton 350 g", "1 vel vouwkarton, mes, rilpen, lijm")}</div>
    <h2 style="margin-top:26px">Beeldcontrole van deze pagina's</h2>
    <p class="zacht">De app controleert elk beeld na het tekenen. BC2: het zichtbare deel van het gele deel is ten minste 60 % (pixels in het hele beeld ÷ pixels van het deel alleen; een doorzichtige wand dekt niet). BC3: geen twee delen van karton liggen door elkaar (meer dan 0,05 mm in drie assen). Eindplaats: het gele deel ligt aan het eind binnen de omtrek van de doos, en het beeld toont het deel op die plaats, recht erboven of recht ervoor.</p>
    <table class="bc"><thead><tr><th>Beeld</th><th>BC2 · zichtbaar deel</th><th>BC3 · delen door elkaar</th><th>Eindplaats in de doos</th><th>Oordeel</th></tr></thead><tbody>${rijen}</tbody></table>
    <p class="zacht" style="margin-top:10px" id="bcsom">${alles ? `Alle ${controle.length} beelden zijn goed.` : "Ten minste één beeld is fout. De export stopt tot het beeld goed is."}</p></div>`;
}
function controleBlad() {
  const rij = (f, s) => `<tr><td>${f}</td><td>${s}</td></tr>`;
  const iconen = [["niveau", "Niveau", "N"], ["bak", "Bak", "K"], ["lade", "Lade", "L"], ["klep", "Klep", "C"], ["deur", "Deurtje", "U"], ["inzet", "Inzet", "X"], ["magneet", "Magneet", "A"], ["greep", "Greep", "G"], ["opbouw", "Opbouw", "venster"], ["volgorde", "Bouwvolgorde", "venster"], ["bekleding", "Bekleding", "bouwvolgorde"], ["uit-elkaar", "Uit elkaar", "werkbalk"], ["doorsnede", "Doorsnede", "werkbalk"]];
  const herkomst = (i) => (IC_VAN_U.includes(i) ? ["van u", "u"] : IC_BESTAAND.includes(i) ? ["bestaand", "b"] : IC_VOORSTEL.includes(i) ? ["voorstel", "v"] : ["reserve: uw icoon is niet geladen", "v"]);
  return `<div class="blad"><div class="tw2"><section><h2>Elke functie uit uw bericht</h2><table><thead><tr><th>Functie</th><th>Scherm</th></tr></thead><tbody>
    ${rij("Niveaus in een vak; meer verdiepingen", "1, 2, 5")}${rij("Steunen aan de korte zijden die een bak dragen; de drager kiest u bij Niveau (2 korte zijden, 2 lange zijden, rondom)", "1, 2")}${rij("Trays met of zonder vakken; de onderste ruimte heeft ook vakken", "2, 3, 5")}
    ${rij("Schotten in een losse bak en een bak in een bak (recursie, ten hoogste 3 lagen; elk vak ten minste 20 breed)", "2")}
    ${rij("Lade", "3, 5, 6")}${rij("Lade en deurtje door elke buitenwand: voor, achter, links, rechts", "3, 4")}${rij("Scharnierklep met lipje van linnen", "4, 5")}${rij("Deurtjes en luikjes per vak", "4")}
    ${rij("Bovenkant dicht per vak; melding als de cel niet bereikbaar is", "4")}${rij("Deksel-knop op een open bak (rand = 0,35 × hoogte, 15 tot 40)", "3, 4 (optiebalk en Eigenschappen)")}
    ${rij("Een basisdoos bewerken; met één klik een gereedschap op een vak", "1 t/m 7")}
    ${rij("De app rekent alle maten uit; maat op het model", "1 t/m 7 (Eigenschappen, slot)")}${rij("Magneetsluiting: blok 10 × 10 × 1,5, verstopt onder de bekleding, inkeping in het grijsbord", "6, 9")}
    ${rij("Magneten op maat plaatsen: slepen, velden 'van links' en 'hoogte', symmetrisch, automatisch boven een opening", "6, 9 (pagina 4)")}${rij("Template Magneetdoos", "6, 7, 10")}
    ${rij("Gevouwen inzet (support box) met een vrije uitsnede; eigen functie, los van de steunen", "7, 9")}${rij("Bakkentoren met klep en lade", "8")}${rij("De handleiding blijft kloppen: bouwvolgorde en controle tijdens het ontwerpen; beeldcontrole van de export", "5 (Bouwvolgorde), statusbalk, 9")}
    </tbody></table>
    <h2 style="margin-top:22px">Steun en gevouwen inzet: twee functies</h2><table><thead><tr><th></th><th>Steun (bij Niveau)</th><th>Gevouwen inzet (X)</th></tr></thead><tbody>
    <tr><td>Doel</td><td>draagt een bak</td><td>houdt één voorwerp vast</td></tr><tr><td>Materiaal</td><td><span class="mat" style="--k:${DRIE.KLEUR.steun}">grijsbord, bekleed</span></td><td><span class="mat" style="--k:${DRIE.KLEUR.vouw}">vouwkarton 350 g</span></td></tr>
    <tr><td>Maken</td><td>snijden, bekleden, lijmen</td><td>snijden, rillen, vouwen</td></tr><tr><td>In de doos</td><td>vast tegen de wand</td><td>los in de cel</td></tr></tbody></table></section>
    <section><h2>Iconen</h2><p class="zacht">Van u: de iconen uit <code>iconen-085.js</code> (${IC_VAN_U.length ? IC_VAN_U.length : "nog niet geladen"}). Bestaand: de iconen van 0.8.4; het gereedschap Deurtje gebruikt het bestaande icoon <code>deur</code>. Voorstel: vier iconen van de mockup (raster 24, lijn 2,5, detail 1,6); deze wachten op uw akkoord.</p>
    <div class="nwic">${iconen.map(([i, n, t]) => { const [h, k] = herkomst(i); return `<div data-ic="${i}" data-herkomst="${h}">${ic(i)}${n}<small>${t}</small><span class="hk ${k}">${h}</span></div>`; }).join("")}</div>
    <h2 style="margin-top:22px">Kaders van de mockup</h2><ul class="regels"><li><b>Bak in bak</b>Doos › bak › bak › bak: ten hoogste 3 lagen. Een vak is ten minste 20 breed. Een bak is binnen ten minste 15 hoog. Een rij heeft ten hoogste 4 vakken; een ruimte heeft ten hoogste 3 rijen.</li><li><b>Kiezen in een bak</b>Klik = de binnenste cel onder de muis. Alt + klik = de cel eromheen. Het pad in de optiebalk kiest ook een cel.</li><li><b>Lade en deurtje</b>Alleen in een cel van de doos die een buitenwand raakt. Niet in een losse bak. Niet door de achterwand van een kast.</li></ul>
    <h2 style="margin-top:22px">Wat deze mockup niet doet</h2><ul class="regels"><li>Geen bekleding en geen papier: alleen karton, linnen grepen en vouwkarton.</li><li>Het rekenmodel is een proef (<code>cellen.js</code>), niet de kern. De pasregels zijn die van het plan (5.4).</li><li>Penseel, Pipet, Sluiting en Meten zijn alleen getekend.</li><li>De vrije vorm van de uitsnede is alleen een knop.</li></ul></section></div></div>`;
}

// ============================================================ een scherm tonen
function toon(id, voorbeeld) {
  let s = SCHERMEN.find((x) => x.id === id);
  if (id === "vrij") s = { id: "niveau", vb: voorbeeld, tool: "kiezen", open: CEL.isKast(CEL.VOORBEELD[voorbeeld]) ? 0.85 : 0.4, uit: 0, uitleg: `Het voorbeeld "${CEL.VOORBEELD[voorbeeld].naam}" in de Studio. Alle gereedschappen werken.` };
  S.scherm = s.id;
  if (location.hash.slice(1) !== s.id) history.replaceState(null, "", `#${s.id}`);
  kiezer.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.s === s.id));
  $("#uitleg").textContent = s.uitleg;
  schaalEl.hidden = !!s.blad;
  $("#blad").hidden = !s.blad;
  $("#mtoast")?.remove();
  if (s.blad) { $("#blad").innerHTML = s.id === "export" ? exportBlad() : controleBlad(); return; }
  pasSchaal();
  if (s.menu) return hoofdmenu();
  Object.assign(S, { o: s.toren ? CEL.kopie(CEL.VOORBEELD.leeg) : CEL.kopie(CEL.VOORBEELD[s.vb]), toren: !!s.toren, tool: s.tool, vast: !!s.vast, sel: s.sel ?? null, hover: null, magSel: null, open: s.open ?? 0, uit: s.uit ?? 0, snede: 0, az: 0.62, el: 0.5, zoom: 1, historie: [], opn: [] });
  S.vensters = { beeld: true };
  (s.vensters ?? []).forEach((v) => (S.vensters[v] = true));
  bouwStudio();
}
$("#laden")?.remove();
toon(scherm);
}
