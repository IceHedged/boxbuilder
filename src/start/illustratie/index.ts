// Plan 0.9.8, hoofdstuk 5: de illustraties van het hoofdmenu (het boek, de kaft en de doos) en hun animatie.
// Het hoofdmenu koppelt de muis en de focus van een kaart zelf aan start() en stop() (AN1, AN2); een klik
// wacht nergens op (AN5). TH5: deze code kent het thema niet; zij tekent opnieuw bij themaGewijzigd (IN4, IN7).
import { themaGewijzigd } from "../../gedeeld/thema";
import { boekCams, tekenBoek } from "./boek";
import { doosCams, tekenDoos } from "./doos";
import { kaftCams, kaftDuur, kaftStaat, kaftTerug, tekenKaft } from "./kaft";
import { alsSvg, BREEDTE, Doek, HOOGTE, Tekenaar } from "./tekenaar";
import { boekDuur, boekStaat, boekTerug, doosDuur, doosStaat, doosTerug, TERUG_S } from "./tijdlijn";

export type Soort = "boek" | "doos" | "kaft";

export interface Illustratie {
  /** AN1: speelt de animatie één keer. Doet niets bij prefers-reduced-motion (AN3) of in een venster dat niet te zien is (AN4). */
  start(): void;
  /** AN2: in 0,55 s terug naar de ruststand. */
  stop(): void;
  /** Tekent het beeld op tijd t (seconden), zonder klok. */
  toon(t: number): void;
  /** Ruimt alles op: de lus, de luisteraars en het canvas. */
  vernietig(): void;
  /** Of er nu een animatie loopt. */
  bezig(): boolean;
}

interface Scene {
  /** de duur van de animatie in seconden */
  duur: number;
  /** Tekent het beeld op tijd t in een vlak van b × h px. Met `terug`: zoveel seconden na het stoppen op tijd t (AN2). */
  teken(R: Tekenaar, b: number, h: number, t: number, terug: number | null): void;
}

const scenes: Record<Soort, Scene> = {
  boek: {
    duur: boekDuur(),
    teken(R, b, h, t, terug) {
      const C = boekCams(b, h);
      const st = terug === null ? boekStaat(t, C) : boekTerug(boekStaat(t, C), C, terug);
      R.begin(st.cam);
      tekenBoek(R, st);
    },
  },
  // KC:UI7: het boek met een kaft die open- en omslaat
  kaft: {
    duur: kaftDuur,
    teken(R, b, h, t, terug) {
      const C = kaftCams(b, h);
      const st = terug === null ? kaftStaat(t, C) : kaftTerug(kaftStaat(t, C), C, terug);
      R.begin(st.cam);
      tekenKaft(R, st);
    },
  },
  doos: {
    duur: doosDuur(),
    teken(R, b, h, t, terug) {
      const C = doosCams(b, h);
      const st = terug === null ? doosStaat(t, C) : doosTerug(doosStaat(t, C), C, terug);
      R.begin(st.cam);
      tekenDoos(R, st);
    },
  },
};

/** IL5: het stilstaande beeld van de ruststand als SVG (600 × 340), in de kleuren van het thema van nu. */
export function rustSvg(soort: Soort): string {
  const R = new Tekenaar();
  scenes[soort].teken(R, BREEDTE, HOOGTE, 0, null);
  return alsSvg(R, BREEDTE, HOOGTE);
}

const MINDER_BEWEGING = "(prefers-reduced-motion: reduce)";

/** De haak voor de tests in de browser: canvas.__illustratie (zoals __kaart op een templatekaart). */
export type Haak = Pick<Illustratie, "toon" | "bezig" | "start" | "stop">;

/**
 * Zet een illustratie op een canvas en tekent de ruststand (IL4: één beeld, geen lus).
 * null = geen WebGL: de kaart toont dan rustSvg(soort) (IL5).
 * `bijVerlies`: de WebGL-context is weggevallen; de illustratie heeft zichzelf opgeruimd en de kaart toont rustSvg(soort).
 */
export function monteerIllustratie(canvas: HTMLCanvasElement, soort: Soort, bijVerlies?: () => void): Illustratie | null {
  const doek = Doek.maak(canvas);
  if (!doek) return null;
  const scene = scenes[soort];
  const R = new Tekenaar();
  let stand: "rust" | "speel" | "terug" = "rust";
  let t0 = 0; // het begin van het spelen of van het teruggaan (ms)
  let gestoptOp = 0; // de tijd in de animatie waarop stop() kwam (s)
  let lus = 0;
  let weg = false;

  const teken = (t: number, terug: number | null): void => {
    const [b, h] = doek.maat();
    scene.teken(R, b, h, t, terug);
    doek.teken(R);
  };
  /** IL4: in rust één beeld en geen lus. */
  const rust = (): void => {
    stand = "rust";
    if (lus) cancelAnimationFrame(lus);
    lus = 0;
    teken(0, null);
  };
  const beeld = (nu: number): void => {
    lus = 0;
    if (weg || stand === "rust") return;
    const s = (nu - t0) / 1000;
    if (stand === "speel") {
      if (s >= scene.duur) return rust(); // AN1: één keer
      teken(s, null);
    } else {
      if (s >= TERUG_S) return rust(); // AN2
      teken(gestoptOp, Math.max(0, s));
    }
    lus = requestAnimationFrame(beeld);
  };
  const start = (): void => {
    if (weg || stand === "speel") return;
    if (typeof matchMedia === "function" && matchMedia(MINDER_BEWEGING).matches) return; // AN3
    if (document.hidden) return; // AN4
    stand = "speel";
    t0 = performance.now();
    if (!lus) lus = requestAnimationFrame(beeld);
  };
  const stop = (): void => {
    if (weg || stand !== "speel") return;
    gestoptOp = Math.max(0, (performance.now() - t0) / 1000);
    stand = "terug";
    t0 = performance.now();
    if (!lus) lus = requestAnimationFrame(beeld);
  };
  const toon = (t: number): void => {
    if (weg) return;
    stand = "rust";
    if (lus) cancelAnimationFrame(lus);
    lus = 0;
    teken(t, null);
  };
  const bezig = (): boolean => stand !== "rust";

  // AN4: is het venster niet te zien, dan stopt de animatie (de ruststand staat klaar als het terugkomt)
  const zichtbaarheid = (): void => {
    if (document.hidden && stand !== "rust") rust();
  };
  document.addEventListener("visibilitychange", zichtbaarheid);
  // de maat van de kaart verandert: de ruststand opnieuw (tijdens een animatie doet het volgende beeld dat)
  const maatkijker = typeof ResizeObserver === "function" ? new ResizeObserver(() => stand === "rust" && !weg && teken(0, null)) : null;
  // IL4: de maat in beeldpunten telt, niet alleen die in CSS-px: op een scherm met een andere schaal is de ruststand
  // anders onscherp tot de eerste hover. Een browser zonder deze box kijkt naar de gewone maat.
  try {
    maatkijker?.observe(canvas, { box: "device-pixel-content-box" });
  } catch {
    maatkijker?.observe(canvas);
  }
  // IN4, IN7: na een wissel van thema zijn de kleuren nieuw
  const meldAf = themaGewijzigd(() => {
    if (stand === "rust" && !weg) teken(0, null);
  });

  const haak: Haak = { toon, bezig, start, stop };
  Object.defineProperty(canvas, "__illustratie", { value: haak, configurable: true });

  const il: Illustratie = {
    start,
    stop,
    toon,
    bezig,
    vernietig() {
      if (weg) return;
      weg = true;
      stand = "rust";
      if (lus) cancelAnimationFrame(lus);
      lus = 0;
      document.removeEventListener("visibilitychange", zichtbaarheid);
      canvas.removeEventListener("webglcontextlost", verlies);
      maatkijker?.disconnect();
      meldAf();
      delete (canvas as { __illustratie?: Haak }).__illustratie;
      doek.vernietig();
    },
  };
  // IL4, IL5: de WebGL-context valt weg (slaapstand, nieuw stuurprogramma): elke latere tekening gaat in een dode
  // context en het canvas blijft leeg. De illustratie ruimt zich op; de kaart toont het stilstaande beeld.
  function verlies(): void {
    if (weg) return;
    il.vernietig();
    bijVerlies?.();
  }
  canvas.addEventListener("webglcontextlost", verlies);
  teken(0, null);

  return il;
}
