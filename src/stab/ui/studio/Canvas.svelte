<script lang="ts">
  // Plan 0.7, S4: het canvas van de Studio (lijst B, C, D, E, F). SVG in schermpixels; het ontwerp in mm via een
  // matrix (achterkant spiegelt x, rechtop draait: rug links, kop boven). Bediening per gereedschap.
  import { onMount } from "svelte";
  import { t } from "../../../i18n/taal.svelte";
  import { lineKey, POINT_TOL, type DraadSleutel, type Snap } from "../../kern/ontwerp";
  import { expand, itemKeyStr } from "../../kern/patroon";
  import type { Analyse, Studio } from "./toestand.svelte";
  import { MotiefOntwerp } from "../../kern/motiefontwerp";
  import { fotoNaarOntwerp, ontwerpNaarFoto, svgMatrix, verschuif, type Onderlaag } from "../../kern/onderlaag";
  import { bovenstukken, simulatie } from "../../kern/simulatie";
  import Linialen from "./Linialen.svelte";
  import { bereik, strepen } from "./liniaal";

  let { studio, analyse }: { studio: Studio; analyse: Analyse } = $props();

  let doek = $state<SVGSVGElement | null>(null);
  let breedte = $state(0); // 0 tot de eerste meting: dan maakt de ResizeObserver het ontwerp passend
  let hoogte = $state(0);
  /** px per mm en verschuiving (px). */
  let k = $state(4);
  let panX = $state(40);
  let panY = $state(400);
  let muis = $state<[number, number] | null>(null); // ontwerp-mm onder de cursor
  let muisPx = $state<[number, number]>([0, 0]);
  let spatie = $state(false);
  let pannen: { x: number; y: number; px: number; py: number } | null = null;
  let kader = $state<{ x0: number; y0: number; x1: number; y1: number; extra: boolean } | null>(null);
  let sleepGat: { anker: [number, number] } | null = null;
  let sleepPunt = $state<{ x: number; naar: number } | null>(null);
  let spookAnker: [number, number] | null = null;
  let shift = $state(false);
  /** FO3: de foto slepen (het ankerpunt in ontwerp-mm en de stand bij het begin). */
  let sleepFoto: { anker: [number, number]; o: Onderlaag } | null = null;

  const d = $derived((void studio.rev, studio.ontwerp));
  const spine = $derived(d?.spine ?? 210);
  const depth = $derived(d?.depth ?? 40);

  // ------------------------------------------------------------------ weergave (F)
  /** Ontwerp-mm → weergave (lineair deel), zonder schaal. */
  function lin(x: number, y: number): [number, number] {
    const xa = studio.achterkant ? spine - x : x;
    return studio.rechtop ? [y, xa] : [xa, -y];
  }
  function naarScherm(x: number, y: number): [number, number] {
    const [X, Y] = lin(x, y);
    return [X * k + panX, Y * k + panY];
  }
  function naarOntwerp(sx: number, sy: number): [number, number] {
    const X = (sx - panX) / k;
    const Y = (sy - panY) / k;
    let xa: number;
    let y: number;
    if (studio.rechtop) [y, xa] = [X, Y];
    else [xa, y] = [X, -Y];
    return [studio.achterkant ? spine - xa : xa, y];
  }
  /** De matrix voor <g transform>: mm → px. */
  const matrix = $derived.by(() => {
    void studio.achterkant;
    void studio.rechtop;
    const [ox, oy] = naarScherm(0, 0);
    const [ax, ay] = naarScherm(1, 0);
    const [bx, by] = naarScherm(0, 1);
    return `matrix(${ax - ox} ${ay - oy} ${bx - ox} ${by - oy} ${ox} ${oy})`;
  });

  /** F1: Passend. */
  export function passend() {
    const hoeken = [lin(0, 0), lin(spine, 0), lin(0, depth), lin(spine, depth)].map(([X, Y]) => [X, Y]);
    const xs = hoeken.map((h) => h[0]!);
    const ys = hoeken.map((h) => h[1]!);
    const marge = 36;
    // plan UI-vernieuwing (GV6): links ruimte voor het gereedschapsvenster, zodat het de tekening niet bedekt
    const links = 100;
    k = Math.min((breedte - links - marge) / (Math.max(...xs) - Math.min(...xs) + 8), (hoogte - 2 * marge) / (Math.max(...ys) - Math.min(...ys) + 8));
    k = Math.min(80, Math.max(0.3, k));
    panX = links - (Math.min(...xs) - 4) * k;
    panY = marge - (Math.min(...ys) - 4) * k;
  }
  /** F1: Ware grootte. pxPerMm komt uit de kalibratie, anders 96 dpi × apparaatpixels. */
  export function wareGrootte(pxPerMm: number | null) {
    zoomRond(pxPerMm ?? 96 / 25.4, breedte / 2, hoogte / 2);
  }
  function zoomRond(nieuw: number, sx: number, sy: number) {
    nieuw = Math.min(80, Math.max(0.3, nieuw));
    const [x, y] = naarOntwerp(sx, sy);
    k = nieuw;
    const [nx, ny] = naarScherm(x, y);
    panX += sx - nx;
    panY += sy - ny;
  }
  export const zoom = () => k;
  /** Plan UI-vernieuwing, SB7: zoomen vanuit de statusbalk en het menu Beeld, rond het midden. */
  export function zoomNaar(nieuw: number) {
    zoomRond(nieuw, breedte / 2, hoogte / 2);
  }
  $effect(() => {
    studio.pxPerMm = k;
  });

  onMount(() => {
    const ro = new ResizeObserver(() => {
      if (!doek) return;
      const wasVerborgen = breedte * hoogte === 0;
      breedte = doek.clientWidth;
      hoogte = doek.clientHeight;
      // een ontwerp dat geopend werd terwijl de Studio verborgen was (maat 0): passend maken zodra hij zichtbaar is
      if (wasVerborgen && breedte * hoogte > 0) passend();
    });
    if (doek) ro.observe(doek);
    queueMicrotask(passend);
    return () => ro.disconnect();
  });
  // een ander ontwerp, of een andere weergave: passend maken
  let vorige = "";
  $effect(() => {
    const sl = `${studio.item?.name ?? ""}|${studio.motiefPad ?? ""}|${studio.achterkant}|${studio.rechtop}|${spine}|${depth}`;
    if (sl !== vorige) {
      vorige = sl;
      queueMicrotask(passend);
    }
  });

  // ------------------------------------------------------------------ wat er ligt
  const selGaten = $derived(new Set(studio.selectie.gaten));
  const selLijnen = $derived(new Set(studio.selectie.lijnen.map(([a, b]) => (a < b ? `${a}|${b}` : `${b}|${a}`))));
  const selOmslagen = $derived(new Set(studio.selectie.omslagen));
  const selPunten = $derived(new Set(studio.selectie.punten));
  const tieKey = $derived(d?.tie ? [...d.tie].sort((a, b) => a - b).join("|") : "");
  const punten = $derived((void studio.rev, d ? [...d.punten()] : []));
  const kruisingen = $derived((void studio.rev, d ? d.kruisingen() : []));
  const vergrendeldeGaten = $derived((void studio.rev, d ? d.vergrendeldeGaten() : new Set<number>()));

  function omslagEind(w: { hole: number; kind: string; point?: number }): [number, number] | null {
    if (!d) return null;
    const p = d.holes.get(Math.trunc(w.hole));
    if (!p) return null;
    if (w.kind === "spine") return [p[0], -2];
    if (w.kind === "head") return [-2, p[1]];
    if (w.kind === "tail") return [spine + 2, p[1]];
    return [Number(w.point), 0];
  }

  // ------------------------------------------------------------------ kiezen (C1)
  type Keuze = { soort: "hole"; id: number } | { soort: "point"; x: number } | { soort: "crossing"; ka: DraadSleutel; kb: DraadSleutel } | { soort: "line"; a: number; b: number } | { soort: "wrap"; i: number } | null;
  function afstandTotStuk(px: number, py: number, a: [number, number], b: [number, number]) {
    const [ax, ay] = a;
    const [bx, by] = b;
    const l2 = (bx - ax) ** 2 + (by - ay) ** 2;
    const t0 = l2 ? Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / l2)) : 0;
    return Math.hypot(px - (ax + t0 * (bx - ax)), py - (ay + t0 * (by - ay)));
  }
  function kies(sx: number, sy: number): Keuze {
    if (!d) return null;
    const f = studio.filter;
    // het dichtstbijzijnde gat wint, op elke zoom en draaiing
    let beste: [number, number] | null = null;
    if (f !== "lines")
      for (const [h, [x, y]] of d.holes) {
        const [X, Y] = naarScherm(x, y);
        const a = Math.hypot(X - sx, Y - sy);
        if (a <= 9 && (!beste || a < beste[0])) beste = [a, h];
      }
    if (beste) return { soort: "hole", id: beste[1] };
    if (f === "holes") return null;
    for (const [x] of punten) {
      const [X, Y] = naarScherm(x, 0);
      if (Math.hypot(X - sx, Y - sy) <= 8) return { soort: "point", x };
    }
    for (const [ka, kb, [x, y]] of kruisingen) {
      const [X, Y] = naarScherm(x, y);
      if (Math.hypot(X - sx, Y - sy) <= 6) return { soort: "crossing", ka, kb };
    }
    let lijn: [number, number, number] | null = null;
    for (const [a, b] of d.lines) {
      const pa = d.holes.get(a);
      const pb = d.holes.get(b);
      if (!pa || !pb) continue;
      const af = afstandTotStuk(sx, sy, naarScherm(...pa), naarScherm(...pb));
      if (af <= 5 && (!lijn || af < lijn[0])) lijn = [af, a, b];
    }
    if (lijn) return { soort: "line", a: lijn[1], b: lijn[2] };
    for (const [i, w] of d.wraps.entries()) {
      const e = omslagEind(w);
      const p = d.holes.get(Math.trunc(w.hole));
      if (e && p && afstandTotStuk(sx, sy, naarScherm(...p), naarScherm(...e)) <= 5) return { soort: "wrap", i };
    }
    return null;
  }

  function tol() {
    return Math.max((d?.grid ?? 2.5) * 0.6, 10 / k);
  }

  // ------------------------------------------------------------------ muis
  function plaats(e: PointerEvent | WheelEvent | MouseEvent): [number, number] {
    const r = doek!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  function omlaag(e: PointerEvent) {
    if (!d) return;
    doek!.setPointerCapture(e.pointerId);
    const [sx, sy] = plaats(e);
    const [x, y] = naarOntwerp(sx, sy);
    studio.log(`down ${e.button} ${x.toFixed(1)},${y.toFixed(1)} ${studio.gereedschap}`);
    if (e.button === 1 || spatie) {
      pannen = { x: sx, y: sy, px: panX, py: panY };
      return;
    }
    if (e.button !== 0) return;
    studio.hoekVraag = null;
    // N5: de foto verschuiven of twee punten erop kiezen; zolang dat aan staat, tekent het canvas niet
    if (studio.foto && studio.fotoModus === "verschuif") {
      if (studio.foto.o.vergrendeld) studio.melding = { soort: "info", code: "fotoVergrendeld" };
      else sleepFoto = { anker: [x, y], o: studio.foto.o };
      return;
    }
    if (studio.foto && studio.fotoModus === "punten") {
      const p = ontwerpNaarFoto(studio.foto.o, [x, y]);
      studio.fotoPunten = [...studio.fotoPunten, p].slice(-2);
      return;
    }
    // B10: het spook neerzetten
    if (studio.spook) {
      studio.zetSpookNeer();
      return;
    }
    const g = studio.gereedschap;
    if (g === "select") {
      const kz = kies(sx, sy);
      const extra = e.shiftKey || e.ctrlKey;
      if (!kz) {
        if (!extra) studio.kiesNiets();
        kader = { x0: sx, y0: sy, x1: sx, y1: sy, extra };
        return;
      }
      selecteer(kz, extra);
      if (kz.soort === "hole" && studio.bewerkbaar) {
        // C12: slepen verplaatst het gat (of de hele selectie)
        sleepGat = { anker: [x, y] };
        studio.startGroep("move");
        spookAnker = [x, y];
      } else if (kz.soort === "point" && studio.bewerkbaar && !d.puntVergrendeld(kz.x)) sleepPunt = { x: kz.x, naar: kz.x };
      else if (kz.soort === "crossing" && studio.bewerkbaar) studio.doe("flip", (o) => o.draaiWeef(kz.ka, kz.kb)); // E2
      return;
    }
    if (!studio.bewerkbaar) {
      studio.doe("", () => {});
      return;
    }
    if (g === "line") studio.lijnKlik(x, y, tol(), e.shiftKey || studio.hoek45, sx, sy);
    else if (g === "hole") {
      const s = d.snap(x, y, tol());
      if (s.kind === "grid") studio.doe("hole", (o) => o.voegGatToe(s.x, s.y));
      else if (s.kind !== "hole") studio.melding = { soort: "info", code: "fout.gatOpRand", waarden: { rand: s.kind } };
    } else if (g === "knot") {
      const kz = kies(sx, sy);
      if (kz?.soort === "hole") studio.doe("knot", (o) => o.zetKnoop(kz.id));
    } else if (g === "tie") {
      const kz = kies(sx, sy);
      if (kz?.soort === "hole") studio.doe("tie", (o) => o.zetAfhechting(o.knot ?? kz.id, kz.id));
      else if (kz?.soort === "line") studio.doe("tie", (o) => o.zetAfhechting(kz.a, kz.b));
    } else if (g === "erase") {
      const kz = kies(sx, sy);
      if (!kz) return;
      studio.selectie = { gaten: [], lijnen: [], omslagen: [], punten: [], kruising: null };
      selecteer(kz, false);
      studio.verwijderSelectie();
    }
  }

  function selecteer(kz: NonNullable<Keuze>, extra: boolean) {
    const s = extra ? { ...studio.selectie } : { gaten: [], lijnen: [] as [number, number][], omslagen: [], punten: [], kruising: null as [DraadSleutel, DraadSleutel] | null };
    const wissel = <T,>(lijst: T[], v: T, gelijk: (a: T, b: T) => boolean = (a, b) => a === b) =>
      lijst.some((x) => gelijk(x, v)) ? lijst.filter((x) => !gelijk(x, v)) : [...lijst, v];
    if (kz.soort === "hole") s.gaten = wissel(s.gaten as number[], kz.id);
    else if (kz.soort === "line") s.lijnen = wissel(s.lijnen as [number, number][], [kz.a, kz.b], (a, b) => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]));
    else if (kz.soort === "wrap") s.omslagen = wissel(s.omslagen as number[], kz.i);
    else if (kz.soort === "point") s.punten = wissel(s.punten as number[], kz.x);
    else if (kz.soort === "crossing") s.kruising = [kz.ka, kz.kb];
    studio.selectie = s as typeof studio.selectie;
  }

  function beweeg(e: PointerEvent) {
    const [sx, sy] = plaats(e);
    muisPx = [sx, sy];
    shift = e.shiftKey;
    if (pannen) {
      panX = pannen.px + sx - pannen.x;
      panY = pannen.py + sy - pannen.y;
      return;
    }
    if (!d) return;
    const [x, y] = naarOntwerp(sx, sy);
    muis = [x, y];
    studio.cursor = [x, y];
    if (kader) {
      kader = { ...kader, x1: sx, y1: sy };
      return;
    }
    if (sleepFoto) {
      studio.wijzigFoto(verschuif(sleepFoto.o, x - sleepFoto.anker[0], y - sleepFoto.anker[1]));
      return;
    }
    if (sleepPunt) {
      sleepPunt = { ...sleepPunt, naar: d.snapSpine(x, tol()).x };
      return;
    }
    if (studio.spook?.modus === "motief") {
      // MI3: de middellijn van het motief volgt de cursor langs de rug, op het raster; de rugrand blijft de rugrand (dy = 0)
      const g = d.grid;
      studio.spook = { ...studio.spook, dx: Math.round(x / g) * g + 0, dy: 0 };
      return;
    }
    if (studio.spook) {
      spookAnker ??= [x, y];
      const g = d.grid;
      let dx = Math.round((x - spookAnker[0]) / g) * g;
      let dy = Math.round((y - spookAnker[1]) / g) * g;
      // B10: Kopiëren stempelt langs de rug; Shift = vrij
      if (studio.spook.modus === "copy" && !e.shiftKey) dy = 0;
      if (Math.abs(dx) < 1e-9) dx = 0;
      if (Math.abs(dy) < 1e-9) dy = 0;
      studio.spook = { ...studio.spook, dx, dy, vrij: e.shiftKey };
    }
  }

  function omhoog(e: PointerEvent) {
    doek?.releasePointerCapture(e.pointerId);
    if (pannen) {
      pannen = null;
      return;
    }
    if (sleepFoto) {
      sleepFoto = null;
      return;
    }
    if (kader && d) {
      // C2: alles in het kader
      const [x0, y0] = naarOntwerp(Math.min(kader.x0, kader.x1), Math.min(kader.y0, kader.y1));
      const [x1, y1] = naarOntwerp(Math.max(kader.x0, kader.x1), Math.max(kader.y0, kader.y1));
      const [lx, hx, ly, hy] = [Math.min(x0, x1), Math.max(x0, x1), Math.min(y0, y1), Math.max(y0, y1)];
      const binnen = (p: [number, number]) => p[0] >= lx && p[0] <= hx && p[1] >= ly && p[1] <= hy;
      if (Math.abs(kader.x1 - kader.x0) > 3 || Math.abs(kader.y1 - kader.y0) > 3) {
        const gaten = studio.filter === "lines" ? [] : [...d.holes].filter(([, p]) => binnen(p)).map(([h]) => h);
        const lijnen = studio.filter === "holes" ? [] : d.lines.filter(([a, b]) => binnen(d.holes.get(a)!) && binnen(d.holes.get(b)!)).map((l) => [l[0], l[1]] as [number, number]);
        const s = kader.extra ? studio.selectie : { gaten: [], lijnen: [], omslagen: [], punten: [], kruising: null };
        studio.selectie = { ...s, gaten: [...new Set([...s.gaten, ...gaten])], lijnen: [...s.lijnen, ...lijnen] };
      }
      kader = null;
      return;
    }
    if (sleepPunt) {
      const sp = sleepPunt;
      sleepPunt = null;
      if (Math.abs(sp.naar - sp.x) > POINT_TOL) studio.doe("point", (o) => o.verplaatsPunt(sp.x, sp.naar));
      return;
    }
    if (sleepGat) {
      sleepGat = null;
      const sp = studio.spook;
      if (sp && (sp.dx || sp.dy)) studio.zetSpookNeer();
      studio.spook = null;
      spookAnker = null;
    }
  }

  function wiel(e: WheelEvent) {
    e.preventDefault();
    const [sx, sy] = plaats(e);
    if (e.ctrlKey) zoomRond(k * (e.deltaY < 0 ? 1.15 : 1 / 1.15), sx, sy); // F3: Ctrl + wiel
    else if (e.shiftKey) panX -= e.deltaY;
    else {
      panY -= e.deltaY;
      panX -= e.deltaX;
    }
  }

  /** Pijltoetsen bij een spook (B10): één rasterstap op het scherm, met Shift × 5. */
  export function verschuifSpook(sx: number, sy: number, groot: boolean) {
    if (!studio.spook || !d) return;
    const [ax, ay] = naarOntwerp(0, 0);
    const [bx, by] = naarOntwerp(sx, sy);
    const g = d.grid * (groot ? 5 : 1);
    // herstel (deel H): 1 px is bij gewone zoom minder dan 0,5 mm; afronden gaf 0 en de pijltoetsen deden niets. Alleen de
    // rekenruis van de andere as moet naar 0.
    const teken = (v: number) => (Math.abs(v) < 1e-9 ? 0 : Math.sign(v));
    const dx = teken(bx - ax) * g;
    const dy = studio.spook.modus === "motief" ? 0 : teken(by - ay) * g;
    studio.spook = { ...studio.spook, dx: studio.spook.dx + dx, dy: studio.spook.dy + dy };
  }
  export function zetSpatie(aan: boolean) {
    spatie = aan;
    if (!aan) pannen = null;
  }
  /** Bij focusverlies: geen vastzittende toestand (C9, I2). */
  export function schoon() {
    spatie = false;
    pannen = null;
    kader = null;
    sleepGat = null;
    sleepPunt = null;
    spookAnker = null;
  }

  // ------------------------------------------------------------------ tekenen
  const sw = (px: number) => px / k; // lijndikte in mm voor een dikte in px
  const voorbeeld = $derived((void studio.spook, void studio.rev, studio.spookVoorbeeld()));
  /** N7, RK3: het spookbeeld van de rij van kopieën. */
  const rijV = $derived(studio.rijResultaat);
  /** N2: de simulatie (stukken per stap) en de stukken die bij een kruising boven liggen (NS6). */
  const sim = $derived(studio.sim && analyse.inst ? simulatie(analyse.inst, analyse.steps) : null);
  const simBoven = $derived(sim && studio.sim && analyse.inst ? bovenstukken(analyse.inst, sim, studio.sim.k, studio.achterkant ? "back" : "front") : []);
  const lijnVoorbeeld = $derived.by((): [[number, number], Snap] | null => {
    if (!d || studio.gereedschap !== "line" || studio.lijnStart === null || !muis) return null;
    const st = d.holes.get(studio.lijnStart);
    if (!st) return null;
    return [st, d.snap(muis[0], muis[1], tol(), shift || studio.hoek45 ? st : null, studio.lijnStart)];
  });
  const rasterLijnen = $derived.by(() => {
    if (!d || !studio.raster) return { xs: [] as number[], ys: [] as number[] };
    const g = d.grid;
    if (g * k < 5) return { xs: [], ys: [] };
    const xs: number[] = [];
    const ys: number[] = [];
    for (let x = g; x < spine - 1e-9; x += g) xs.push(x);
    for (let y = g; y <= depth + 1e-9; y += g) ys.push(y);
    return { xs, ys };
  });
  const sleutelStr = (k2: DraadSleutel) => itemKeyStr(k2);

  // ------------------------------------------------------------------ linialen (deel I, MM2–MM8)
  /** MM3: mm langs de rug (0 = kop) → px langs de rug-as van het scherm; volgt zoom, slepen, Rechtop en Achterkant (MM5). */
  const rugPos = (mm: number) => naarScherm(mm, 0)[studio.rechtop ? 1 : 0];
  /** MM3: mm in de diepte (0 = rugrand) → px. */
  const diepPos = (mm: number) => naarScherm(0, mm)[studio.rechtop ? 0 : 1];
  const rugStrepen = $derived(studio.mm && d ? strepen(spine, k, rugPos, [0, studio.rechtop ? hoogte : breedte]) : []);
  const diepStrepen = $derived(studio.mm && d ? strepen(depth, k, diepPos, [0, studio.rechtop ? breedte : hoogte]) : []);
  /** MM6: de selectie als bereik in mm (gaten, lijnen, omslagen en draaipunten). */
  const selBereik = $derived.by(() => {
    if (!studio.mm || !d) return null;
    const p: [number, number][] = [];
    for (const h of studio.selectie.gaten) if (d.holes.get(h)) p.push(d.holes.get(h)!);
    for (const [a, b] of studio.selectie.lijnen) for (const h of [a, b]) if (d.holes.get(h)) p.push(d.holes.get(h)!);
    for (const i of studio.selectie.omslagen) {
      const w = d.wraps[i];
      const h = w && d.holes.get(Math.trunc(w.hole));
      if (h) p.push(h);
    }
    for (const x of studio.selectie.punten) p.push([x, 0]);
    return bereik(p);
  });
  const band = (a: [number, number], pos: (mm: number) => number): [number, number] => [pos(a[0]), pos(a[1])];
</script>

<svg
  bind:this={doek}
  class="doek"
  class:pannen={spatie}
  role="application"
  aria-label={t("stab.studio.canvas")}
  onpointerdown={omlaag}
  onpointermove={beweeg}
  onpointerup={omhoog}
  onpointerleave={() => ((muis = null), (studio.cursor = null))}
  onwheel={wiel}
  oncontextmenu={(e) => e.preventDefault()}
>
  <defs>
    <pattern id="arcering" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="6" stroke="var(--inkt-55)" stroke-width="1" />
    </pattern>
  </defs>
  {#if d}
    {#key studio.rev}
    <g transform={matrix}>
      <!-- kaft -->
      <rect x="0" y="0" width={spine} height={depth} fill="var(--papier)" stroke="none" />
      <!-- N5, FO5: de foto onder het raster -->
      {#if studio.foto && studio.foto.o.zichtbaar}
        {@const fo = studio.foto.o}
        <image href={studio.foto.url} x="0" y="0" width={fo.breedtePx} height={fo.hoogtePx} preserveAspectRatio="none" transform={`matrix(${svgMatrix(fo).join(" ")})`} opacity={fo.dekking} data-foto />
        {#each studio.fotoPunten as p, i (i)}
          {@const q = fotoNaarOntwerp(fo, p)}
          <circle cx={q[0]} cy={q[1]} r={sw(5)} fill="none" stroke="var(--vermiljoen)" stroke-width={sw(2)} data-fotopunt />
        {/each}
      {/if}
      {#if studio.achterkant}<rect x="0" y="0" width={spine} height={depth} fill="url(#arcering)" opacity="0.35" />{/if}
      {#each rasterLijnen.xs as x (x)}<line x1={x} y1="0" x2={x} y2={depth} stroke="var(--balk)" stroke-width={sw(1)} data-raster-x={x} />{/each}
      {#each rasterLijnen.ys as y (y)}<line x1="0" y1={y} x2={spine} y2={y} stroke="var(--balk)" stroke-width={sw(1)} data-raster-y={y} />{/each}
      <!-- randen -->
      <line x1="0" y1="0" x2={spine} y2="0" stroke="var(--inkt)" stroke-width={sw(2.2)} />
      <line x1="0" y1="0" x2="0" y2={depth} stroke="var(--inkt-55)" stroke-width={sw(1.2)} />
      <line x1={spine} y1="0" x2={spine} y2={depth} stroke="var(--inkt-55)" stroke-width={sw(1.2)} />
      <!-- H1: motiefmodus: buurkopieën, rails, prev-lijnen en lead-gaten in grijs -->
      {#if d instanceof MotiefOntwerp}
        {@const ov = d.overlay()}
        {#each ov.lijnen as [p, q], i (i)}<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="var(--inkt-30)" stroke-width={sw(1.6)} />{/each}
        {#each ov.gestreept as [p, q], i (i)}<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="var(--inkt-30)" stroke-width={sw(1.6)} stroke-dasharray={`${sw(5)} ${sw(3)}`} />{/each}
        {#each ov.gaten as [x, y], i (i)}<circle cx={x} cy={y} r={Math.max(0.6, 3 / k)} fill="var(--balk)" stroke="var(--inkt-30)" stroke-width={sw(1)} />{/each}
        <line x1={d.xOrigin} y1="0" x2={d.xOrigin} y2={depth} stroke="var(--rand)" stroke-width={sw(1)} stroke-dasharray={`${sw(3)} ${sw(3)}`} />
      {/if}
      {#if !studio.sim}
      <!-- omslagen -->
      {#each d.wraps as w, i (i)}
        {@const p = d.holes.get(Math.trunc(w.hole))}
        {@const e = omslagEind(w)}
        {#if p && e}
          <line x1={p[0]} y1={p[1]} x2={e[0]} y2={e[1]} stroke={selOmslagen.has(i) ? "var(--vermiljoen)" : w.kind === "bridge" ? "var(--inkt-55)" : "var(--inkt-70)"} stroke-width={sw(selOmslagen.has(i) ? 3 : 2)} stroke-dasharray={w.kind === "bridge" ? `${sw(4)} ${sw(3)}` : undefined} data-omslag={i} />
        {/if}
      {/each}
      <!-- lijnen -->
      {#each d.lines as [a, b] (`${a}-${b}`)}
        {@const pa = d.holes.get(a)}
        {@const pb = d.holes.get(b)}
        {@const kl = a < b ? `${a}|${b}` : `${b}|${a}`}
        {#if pa && pb}
          <line x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={selLijnen.has(kl) ? "var(--vermiljoen)" : "var(--inkt)"} stroke-width={sw(selLijnen.has(kl) ? 3.2 : 2.2)} stroke-dasharray={kl === tieKey ? `${sw(6)} ${sw(4)}` : undefined} stroke-linecap="round" data-lijn={kl} />
        {/if}
      {/each}
      <!-- E5: kruisingen: de bovenste draad met een opening in de onderste -->
      {#each kruisingen as [ka, kb, [x, y]] (`${sleutelStr(ka)}#${sleutelStr(kb)}`)}
        {@const rel = d.weefRelatie(ka, kb)}
        {#if rel}
          {@const boven = rel === "over" ? ka : kb}
          {@const st = d.draden().get(sleutelStr(boven))}
          {#if st}
            {@const L = Math.hypot(st.q[0] - st.p[0], st.q[1] - st.p[1]) || 1}
            {@const ux = (st.q[0] - st.p[0]) / L}
            {@const uy = (st.q[1] - st.p[1]) / L}
            {@const r = 7 / k}
            <line x1={x - ux * r} y1={y - uy * r} x2={x + ux * r} y2={y + uy * r} stroke="var(--papier)" stroke-width={sw(7)} />
            <line x1={x - ux * r} y1={y - uy * r} x2={x + ux * r} y2={y + uy * r} stroke="var(--inkt)" stroke-width={sw(2.2)} />
          {/if}
        {/if}
        {@const gekozen = studio.selectie.kruising && sleutelStr(studio.selectie.kruising[0]) === sleutelStr(ka) && sleutelStr(studio.selectie.kruising[1]) === sleutelStr(kb)}
        <circle cx={x} cy={y} r={sw(gekozen ? 6 : 3.5)} fill={gekozen ? "none" : rel ? "var(--inkt)" : "var(--vermiljoen)"} stroke={gekozen ? "var(--vermiljoen)" : "none"} stroke-width={sw(2)} opacity={gekozen ? 1 : 0.55} data-kruising />
      {/each}
      {:else if sim}
        <!-- N2, NS3: stap 1 … k-1 normaal, stap k in de accentkleur, de rest niet; de andere kant gestippeld -->
        {@const k0 = studio.sim.k}
        {@const zicht = studio.achterkant ? "back" : "front"}
        {#each sim.delen.filter((x) => x.stap <= k0) as dl, i (i)}
          {@const nu = dl.stap === k0}
          {@const anderKant = dl.kant !== "beide" && dl.kant !== zicht}
          <line x1={dl.van[0]} y1={dl.van[1]} x2={dl.naar[0]} y2={dl.naar[1]} stroke={nu ? "var(--vermiljoen)" : anderKant ? "var(--inkt-55)" : dl.soort === "omslag" ? "var(--inkt-70)" : "var(--inkt)"} stroke-width={sw(nu ? 3.4 : anderKant ? 1.6 : 2.2)} stroke-dasharray={anderKant ? `${sw(3)} ${sw(4)}` : undefined} stroke-linecap="round" data-sim-stap={dl.stap} data-sim-kant={dl.kant} data-sim-nu={nu ? 1 : 0} />
        {/each}
        {#each simBoven as b, i (i)}
          {@const L = Math.hypot(b.naar[0] - b.van[0], b.naar[1] - b.van[1]) || 1}
          {@const ux = (b.naar[0] - b.van[0]) / L}
          {@const uy = (b.naar[1] - b.van[1]) / L}
          {@const r = 7 / k}
          <line x1={b.punt[0] - ux * r} y1={b.punt[1] - uy * r} x2={b.punt[0] + ux * r} y2={b.punt[1] + uy * r} stroke="var(--papier)" stroke-width={sw(7)} />
          <line x1={b.punt[0] - ux * r} y1={b.punt[1] - uy * r} x2={b.punt[0] + ux * r} y2={b.punt[1] + uy * r} stroke="var(--inkt)" stroke-width={sw(2.2)} />
        {/each}
        <!-- NS4: de naald in het gat van stap k -->
        {@const st = sim.stappen[k0 - 1]}
        {#if st}
          {@const L = 14 / k}
          <line x1={st.naald[0]} y1={st.naald[1]} x2={st.naald[0] + L * 0.6} y2={st.naald[1] + L} stroke="var(--inkt-70)" stroke-width={sw(2.4)} stroke-linecap="round" data-naald={st.gat} />
          <circle cx={st.naald[0]} cy={st.naald[1]} r={sw(6)} fill="none" stroke="var(--vermiljoen)" stroke-width={sw(2)} />
        {/if}
      {/if}
      <!-- punten op de rug -->
      {#each punten as [x, idx] (x)}
        {@const xs = sleepPunt && sleepPunt.x === x ? sleepPunt.naar : x}
        {@const s = 6 / k}
        <path d={`M${xs - s} ${-s * 0.4} L${xs + s} ${-s * 0.4} L${xs} ${s * 1.5} Z`} fill={selPunten.has(x) ? "var(--vermiljoen)" : d.puntVergrendeld(x) ? "var(--inkt-55)" : "var(--inkt-70)"} data-punt={x} data-aantal={idx.length} />
      {/each}
      <!-- lijnvoorbeeld -->
      {#if lijnVoorbeeld}
        {@const [st, sn] = lijnVoorbeeld}
        <line x1={st[0]} y1={st[1]} x2={sn.kind === "head" ? 0 : sn.kind === "tail" ? spine : sn.x} y2={sn.y} stroke="var(--vermiljoen)" stroke-width={sw(1.6)} stroke-dasharray={`${sw(5)} ${sw(4)}`} />
      {/if}
      <!-- gaten -->
      {#each [...d.holes] as [h, [x, y]] (h)}
        {@const r = Math.max(0.75, 4 / k)}
        {@const gekozen = selGaten.has(h)}
        <circle cx={x} cy={y} r={r} fill={gekozen ? "var(--vermiljoen)" : "var(--papier)"} stroke="var(--inkt)" stroke-width={sw(1.4)} data-gat={h} />
        {#if h === d.knot}<circle cx={x} cy={y} r={r * 1.9} fill="none" stroke="var(--inkt)" stroke-width={sw(1.4)} data-knoop />{/if}
        {#if analyse.rood.has(h)}<circle cx={x} cy={y} r={r * 2.6} fill="none" stroke="var(--vermiljoen)" stroke-width={sw(2)} data-ring="bad" />{:else if analyse.oker.has(h)}<circle cx={x} cy={y} r={r * 2.6} fill="none" stroke="var(--vermiljoen)" stroke-width={sw(2)} data-ring="warn" />{/if}
        {#if vergrendeldeGaten.has(h)}<rect x={x + r} y={y + r} width={r * 1.4} height={r * 1.4} fill="var(--inkt-55)" />{/if}
      {/each}
      {#if studio.lijnStart !== null && d.holes.has(studio.lijnStart)}
        {@const p = d.holes.get(studio.lijnStart)!}
        <circle cx={p[0]} cy={p[1]} r={sw(9)} fill="none" stroke="var(--vermiljoen)" stroke-width={sw(1.5)} />
      {/if}
      <!-- N7, RK3: de rij als spook; rood waar een plek niet past -->
      {#if rijV?.ok}
        {#each rijV.v.plekken as p, i (i)}
          {#if i > 0 || p.dx !== 0 || p.spiegel}
            {@const clip = p.spiegel ? rijV.v.spiegelClip : rijV.v.clip}
            {@const kleur = p.fout ? "var(--vermiljoen)" : "var(--inkt-70)"}
            {#each clip.lines as [a, b] (`${a}~${b}`)}
              {@const pa = clip.holes.get(a)}
              {@const pb = clip.holes.get(b)}
              {#if pa && pb}<line x1={pa[0] + p.dx} y1={pa[1]} x2={pb[0] + p.dx} y2={pb[1]} stroke={kleur} stroke-width={sw(1.4)} stroke-dasharray={`${sw(4)} ${sw(3)}`} />{/if}
            {/each}
            {#each [...clip.holes] as [h, [x, y]] (h)}
              <circle cx={x + p.dx} cy={y} r={Math.max(0.75, 4 / k)} fill="none" stroke={kleur} stroke-width={sw(1.4)} stroke-dasharray={`${sw(2)} ${sw(2)}`} data-rij-spook={i + 1} data-rood={p.fout ? 1 : 0} />
            {/each}
          {/if}
        {/each}
      {/if}
      <!-- FW6: het voorbeeld van Formaat wijzigen: grijs spook; rood buiten de rug of de bindingsdiepte -->
      {#if studio.formaatVoorbeeld}
        {@const fv = studio.formaatVoorbeeld}
        {@const fi = expand(fv.patroon, fv.rug)}
        <rect x={0} y={0} width={fv.rug} height={fv.diepte} fill="none" stroke="var(--inkt-70)" stroke-width={sw(1)} stroke-dasharray={`${sw(4)} ${sw(3)}`} data-formaat-kader />
        {#each Object.entries(fi.holes) as [h, [x, y]] (h)}
          <circle cx={x} cy={y} r={Math.max(0.75, 4 / k)} fill="none" stroke={fv.rood.has(Number(h)) ? "var(--vermiljoen)" : "var(--inkt-70)"} stroke-width={sw(1.4)} stroke-dasharray={`${sw(2)} ${sw(2)}`} data-formaat-spook data-rood={fv.rood.has(Number(h)) ? 1 : 0} />
        {/each}
      {/if}
      <!-- spook (B10) -->
      {#if voorbeeld && studio.spook}
        {@const sp = studio.spook}
        {@const geblokt = voorbeeld.blocked.length > 0}
        <!-- MI6: bij Motief invoegen kleurt elk gat dat niet kan zelf rood; anders alles rood bij een blokkade -->
        {@const rood = (voorbeeld as { rood?: Set<number> }).rood ?? null}
        {#each [...voorbeeld.pos] as [h, [x, y]] (h)}
          {@const gat_rood = rood ? rood.has(h) : geblokt}
          <circle cx={x} cy={y} r={Math.max(0.75, 4 / k)} fill="none" stroke={gat_rood ? "var(--vermiljoen)" : "var(--inkt-70)"} stroke-width={sw(1.4)} stroke-dasharray={`${sw(2)} ${sw(2)}`} data-spook data-rood={gat_rood ? 1 : 0} />
        {/each}
        {#each sp.clip ? sp.clip.lines : d.lines.filter(([a, b]) => sp.ids.includes(a) || sp.ids.includes(b)) as [a, b] (`${a}~${b}`)}
          {@const pa = voorbeeld.pos.get(a) ?? d.holes.get(a)}
          {@const pb = voorbeeld.pos.get(b) ?? d.holes.get(b)}
          {#if pa && pb}<line x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={(rood ? rood.has(a) || rood.has(b) : geblokt) ? "var(--vermiljoen)" : "var(--inkt-70)"} stroke-width={sw(1.4)} stroke-dasharray={`${sw(4)} ${sw(3)}`} />{/if}
        {/each}
      {/if}
    </g>
    <!-- F5: nummers van de schrijver, rechtop leesbaar -->
    {#if studio.nummers}
      {#each [...analyse.nummers] as [h, n] (h)}
        {@const p = d.holes.get(h)}
        {#if p}
          {@const [X, Y] = naarScherm(p[0], p[1])}
          <text x={X + 6} y={Y - 6} class="nummer" data-nummer={h}>{n}</text>
        {/if}
      {/each}
    {/if}
    {/key}
    <!-- randlabels -->
    {#if true}
      {@const [hx, hy] = naarScherm(0, depth / 2)}
      {@const [tx, ty] = naarScherm(spine, depth / 2)}
      {@const [rx, ry] = naarScherm(spine / 2, 0)}
      <text x={hx} y={hy} class="randlabel" text-anchor="middle">{t("stab.studio.kop")}</text>
      <text x={tx} y={ty} class="randlabel" text-anchor="middle">{t("stab.studio.staart")}</text>
      <text x={rx} y={ry + 16} class="randlabel" text-anchor="middle">{t("stab.studio.rug")}</text>
      {#if studio.achterkant}<text x="12" y="20" class="achterlabel">{t("stab.studio.achterkantLabel")}</text>{/if}
    {/if}
    {#if kader}
      <rect x={Math.min(kader.x0, kader.x1)} y={Math.min(kader.y0, kader.y1)} width={Math.abs(kader.x1 - kader.x0)} height={Math.abs(kader.y1 - kader.y0)} fill="var(--verm-zacht)" fill-opacity="0.6" stroke="var(--vermiljoen)" stroke-dasharray="4 3" />
    {/if}
  {/if}
</svg>
{#if studio.mm && d}
  <Linialen
    rug={rugStrepen}
    diepte={diepStrepen}
    rugHorizontaal={!studio.rechtop}
    {breedte}
    {hoogte}
    rugCursor={muis ? rugPos(muis[0]) : null}
    diepteCursor={muis ? diepPos(muis[1]) : null}
    rugBand={selBereik ? band(selBereik.x, rugPos) : null}
    diepteBand={selBereik ? band(selBereik.y, diepPos) : null}
  />
{/if}
<div class="status" aria-live="polite">
  {#if muis}{muis[0].toFixed(1)} × {muis[1].toFixed(1)} mm · {/if}{(k).toFixed(2)} px/mm
  {#if voorbeeld && studio.spook}
    · Δ {studio.spook.dx.toFixed(2)}, {studio.spook.dy.toFixed(2)} mm
    {#if studio.spook.motief && studio.spook.motief.afwijking > 0}· <span data-afwijking>{t("stab.studio.motiefInvoegen.afwijking")} {studio.spook.motief.afwijking.toFixed(2)} mm</span>{/if}
    {#if voorbeeld.merge.size}· {t("stab.studio.samensmelten")} {voorbeeld.merge.size}{/if}
    {#if voorbeeld.edge.size}· {t("stab.studio.randOmslag")} {voorbeeld.edge.size}{/if}
    {#if voorbeeld.blocked.length}· <span class="rood">{t(`stab.melding.fout.${voorbeeld.blocked[0]![0]}` as never, Object.fromEntries(Object.entries(voorbeeld.blocked[0]![1]).map(([a, b]) => [a, String(b)])))}</span>{/if}
  {/if}
</div>
{#if studio.hoekVraag}
  {@const hv = studio.hoekVraag}
  <div class="hoekmenu" style={`left:${hv.px}px;top:${hv.py}px`} role="menu">
    <button role="menuitem" onclick={() => studio.maakLijnAf(hv.start, hv.snap, hv.snap.corner![0])}>{t(`stab.studio.omslag.${hv.snap.corner![0]}` as never)}</button>
    <button role="menuitem" onclick={() => studio.maakLijnAf(hv.start, hv.snap, "spine")}>{t("stab.studio.omslag.spine")}</button>
  </div>
{/if}

<style>
  .doek {
    width: 100%;
    height: 100%;
    display: block;
    /* LG3: het doek is doorzichtig en ligt boven het logo in het werkvlak (LogoSchaduw). Het werkvlak eronder
       (.werk in Studio.svelte) heeft de kleur --werkvlak: zonder logo is het beeld gelijk aan vóór 0.9.8 (TH9). */
    position: relative;
    background: transparent;
    touch-action: none;
    user-select: none;
    cursor: crosshair;
  }
  .doek.pannen {
    cursor: grab;
  }
  .nummer {
    font-size: 11px;
    fill: var(--inkt-70);
    pointer-events: none;
  }
  .randlabel {
    font-size: 11px;
    fill: var(--inkt-55);
    pointer-events: none;
  }
  .achterlabel {
    font-size: 13px;
    font-style: italic;
    fill: var(--vermiljoen);
  }
  .status {
    position: absolute;
    z-index: 4;
    left: calc(0.5rem + 18px); /* naast de liniaal (deel I) */
    bottom: 0.3rem;
    font-size: 0.78rem;
    color: var(--inkt-70);
    background: color-mix(in oklab, var(--papier) 85%, transparent);
    padding: 0 0.3rem;
  }
  .rood {
    color: var(--inkt);
    border-left: 2px solid var(--vermiljoen);
    padding-left: 6px;
  }
  .hoekmenu {
    position: absolute;
    display: flex;
    flex-direction: column;
    background: var(--papier);
    border: 1px solid var(--rand);
    box-shadow: 0 2px 6px var(--schaduw);
    z-index: 5;
  }
  .hoekmenu button {
    border: none;
    text-align: left;
  }
</style>
