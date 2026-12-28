// Plan 0.9.8, DM2 (TK1–TK5, IN4): de keuze van het thema. Dit is de enige plaats die het thema op <html> zet
// (TH4: het attribuut data-thema) en de enige die naar het systeem kijkt (TH5). Gewone TypeScript, geen runes:
// ook code buiten Svelte (three.js, een 2D-canvas, WebGL) leest hier de kleuren van de UI.

/** TK1: de sleutel in localStorage, zoals de taal. */
export const THEMASLEUTEL = "bound.thema";
/** TK1 (VK4 a, voorlopig): Systeem is de standaard. */
export const themakeuzes = ["systeem", "licht", "donker"] as const;
export type Themakeuze = (typeof themakeuzes)[number];
export type Thema = "licht" | "donker";

type Opslag = Pick<Storage, "getItem" | "setItem">;

const ATTRIBUUT = "data-thema";
const SYSTEEM_DONKER = "(prefers-color-scheme: dark)";

function opslagVanBrowser(): Opslag | undefined {
  try {
    return globalThis.localStorage ?? undefined;
  } catch {
    return undefined; // een browser die de opslag weigert
  }
}

/** TK1: de bewaarde keuze; zonder keuze of met een onbekende waarde: "systeem" (VK4 a). */
export function leesThema(opslag: Pick<Storage, "getItem"> | undefined = opslagVanBrowser()): Themakeuze {
  let bewaard: string | null = null;
  try {
    bewaard = opslag?.getItem(THEMASLEUTEL) ?? null;
  } catch {
    bewaard = null;
  }
  return (themakeuzes as readonly string[]).includes(bewaard ?? "") ? (bewaard as Themakeuze) : "systeem";
}

/** TK2: het zichtbare thema bij een keuze. Zuiver. */
export function themaVan(keuze: Themakeuze, systeemDonker: boolean): Thema {
  if (keuze === "systeem") return systeemDonker ? "donker" : "licht";
  return keuze;
}

// ---------- de staat (één per venster) ----------

let keuze: Themakeuze = "systeem";
/** het thema dat nu op <html> staat; null = nog niet gezet */
let zichtbaar: Thema | null = null;
let gestart = false;
const luisteraars = new Set<() => void>();
const bewaardeKleuren = new Map<string, string>();

function systeemDonker(): boolean {
  return typeof globalThis.matchMedia === "function" && globalThis.matchMedia(SYSTEEM_DONKER).matches;
}

/** Zet het thema op <html>. Is het zichtbare thema echt anders dan ervoor: de bewaarde kleuren vervallen, daarna de luisteraars (IN4). */
function pasToe(meld: boolean): void {
  const nieuw = themaVan(keuze, systeemDonker());
  if (typeof document !== "undefined") document.documentElement.setAttribute(ATTRIBUUT, nieuw); // TH4; TK5: geen animatie
  const gewisseld = zichtbaar !== nieuw;
  zichtbaar = nieuw;
  if (!gewisseld) return;
  bewaardeKleuren.clear();
  if (!meld) return;
  for (const l of [...luisteraars]) {
    try {
      l();
    } catch (fout) {
      console.error(fout); // één luisteraar die faalt (geen WebGL) breekt de wissel voor de anderen niet af
    }
  }
}

/** TK4: de titelbalk van het venster volgt het thema (Tauri 2, setTheme). In de browser gebeurt er niets. */
function zetTitelbalk(): void {
  if (typeof window === "undefined" || !("__TAURI_INTERNALS__" in window)) return;
  const thema = keuze === "systeem" ? null : keuze === "donker" ? "dark" : "light";
  void import("@tauri-apps/api/window")
    .then(({ getCurrentWindow }) => getCurrentWindow().setTheme(thema))
    .catch(() => {}); // kan het niet: de titelbalk volgt Windows
}

/** TK3: main.ts roept dit aan vóór mount. Het thema staat dan op <html> vóór de eerste tekening (geen lichte flits). */
export function startThema(): void {
  keuze = leesThema();
  pasToe(false);
  zetTitelbalk();
  if (gestart) return;
  gestart = true;
  // TK2: bij "Systeem" volgt Bound het systeem, ook als Windows wisselt terwijl de app open is
  if (typeof globalThis.matchMedia === "function") {
    globalThis.matchMedia(SYSTEEM_DONKER).addEventListener("change", () => {
      if (keuze === "systeem") pasToe(true);
    });
  }
}

/** TK1: de gebruiker kiest (Beeld › Thema). Bewaart de keuze, zet het thema en de titelbalk, en meldt de wissel. */
export function kiesThema(nieuw: Themakeuze): void {
  keuze = nieuw;
  try {
    opslagVanBrowser()?.setItem(THEMASLEUTEL, nieuw);
  } catch {
    // de opslag is vol of geweigerd: de keuze geldt tot het venster sluit
  }
  pasToe(true);
  zetTitelbalk();
}

/**
 * IN4: aanmelden voor het signaal "het thema is gewisseld". De luisteraar wordt geroepen ná de wissel: de kleuren
 * van themaKleur zijn dan nieuw. Geeft de functie terug die afmeldt.
 */
export function themaGewijzigd(luisteraar: () => void): () => void {
  luisteraars.add(luisteraar);
  return () => void luisteraars.delete(luisteraar);
}

// ---------- IN4: een kleur van de UI voor code die op een canvas tekent ----------

/**
 * De lichte waarden van de tokens met een vaste waarde, voor een omgeving zonder DOM (tests in Node).
 * Een test vergelijkt deze tabel met thema.css (tests/gedeeld/thema-keuze.test.ts).
 */
export const RESERVE: Readonly<Record<string, string>> = {
  "--papier": "#faf5ea",
  "--inkt": "#2a2620",
  "--vermiljoen": "#e34234",
  "--vel": "#faf5ea",
  "--vel-inkt": "#2a2620",
  // IN3 (K2): --ruimte is var(--werkvlak) en --ruimte-as is var(--inkt); hier de lichte uitkomst (TT3 rekent haar na)
  "--ruimte": "#ece7dc",
  "--ruimte-as": "#2a2620",
  "--ruimte-lijn": "#3a3a3a",
  "--ruimte-greep": "#1f6feb",
  "--ruimte-pijl": "#d9822b",
  "--ruimte-botsing": "#d03030",
};

const reserve = (naam: string) => RESERVE[naam] ?? RESERVE["--inkt"]!;

let proefdoek: CanvasRenderingContext2D | null | undefined;

/** De kleur die de browser voor een token berekent, als "#rrggbb" (lost color-mix en light-dark op). */
function berekend(naam: string): string | null {
  const html = document.documentElement;
  const proef = document.createElement("span");
  proef.style.display = "none";
  proef.style.color = `var(${naam})`;
  html.appendChild(proef);
  const kleur = getComputedStyle(proef).color;
  proef.remove();
  if (!kleur) return null;
  // de browser geeft een mengsel terug als oklab(…): één punt op een 2D-canvas maakt er sRGB van
  if (proefdoek === undefined) {
    const doek = document.createElement("canvas");
    doek.width = doek.height = 1;
    proefdoek = doek.getContext("2d", { willReadFrequently: true });
  }
  if (!proefdoek) return null;
  proefdoek.clearRect(0, 0, 1, 1);
  proefdoek.fillStyle = kleur;
  proefdoek.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = proefdoek.getImageData(0, 0, 1, 1).data;
  if (!a) return null; // geen kleur (het token bestaat niet)
  return `#${[r!, g!, b!].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * IN4: de waarde van een kleurtoken in het thema van nu, als "#rrggbb". Bijvoorbeeld themaKleur("--werkvlak").
 * Bewaard per token tot de volgende wissel. Zonder DOM: de lichte waarde (RESERVE).
 */
export function themaKleur(naam: string): string {
  if (typeof document === "undefined") return reserve(naam);
  const bewaard = bewaardeKleuren.get(naam);
  if (bewaard) return bewaard;
  let kleur: string | null = null;
  try {
    kleur = berekend(naam);
  } catch {
    kleur = null;
  }
  if (!kleur) return reserve(naam); // niet bewaren: een volgende keer lukt het misschien wel
  bewaardeKleuren.set(naam, kleur);
  return kleur;
}
