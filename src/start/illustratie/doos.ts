// Plan 0.9.8, DS1–DS3: de doos van Boxbuilder 3D Suite in het hoofdmenu: een kast (bodemplaat, rug, deksel,
// voorklep) om een bak. DS3: alleen karton, linnen en een etiket; de sluiting is niet in beeld.
// Bron: docs/0.9.8/mockup/bound-anim.js. Maten in mm: x = breedte, y = diepte (de voorkant is y = 0), z = hoogte.
import { blok, camera, punt, schaalVan, tint, WERELD, zacht, type Stelsel, type Tekenaar, type V3 } from "./tekenaar";
import type { DoosCameras, DoosStaat } from "./tijdlijn";

// ---------- maten ----------
const LANG = 170;
const DIEP = 115;
const HOOG = 55;
const PLAAT = 3.6; // de dikte van een plaat van de kast
const WAND = 3.2; // de dikte van een wand van de bak
const GLEUF = 5; // de ruimte van een scharnier tussen twee platen
const OVERSTEEK = 3; // de kast steekt links en rechts zo ver buiten de bak
const RUG_Y = DIEP + 0.5; // hier scharniert de rug
const SPELING = 0.5;
const RUG_LANG = HOOG - GLEUF;
const DEKSEL_LANG = RUG_Y + SPELING - GLEUF;
const KLEP_LANG = HOOG + PLAAT - GLEUF / 2;
const VAL = 58; // van zo hoog komt een deel naar zijn plaats

// ---------- kleuren (IL2): het aandeel inkt in papier ----------
const LINNEN = 0.86; // DS1: de kast
const VOERING = 0.17; // de binnenkant van de kast
const BAK = 0.36; // DS1: de bak, een middentint
const BAK_BINNEN = 0.04;
const SCHARNIER_BUITEN = 0.93;
const SCHARNIER_BINNEN = 0.34;
const ETIKET_TEKST = 0.3;

const X: V3 = [1, 0, 0];

/** Een stelsel dat om de x-as gedraaid is, met de oorsprong op o. */
function gedraaid(o: V3, hoek: number): Stelsel {
  const c = Math.cos(hoek);
  const s = Math.sin(hoek);
  return { o, ex: X, ey: [0, c, s], ez: [0, -s, c] };
}
const omhoog = (F: Stelsel, dz: number): Stelsel => ({ ...F, o: [F.o[0], F.o[1], F.o[2] + dz] });

export function tekenDoos(R: Tekenaar, st: DoosStaat): void {
  const P = R.palet;
  const k = (i: number): number => st.k[i] ?? 1;
  const val = (i: number): number => (1 - zacht(k(i))) * VAL;
  const graden = Math.PI / 180;
  const kast = { alle: tint(P, LINNEN), pz: tint(P, VOERING) };
  // de vier platen van de kast: bodemplaat, rug, deksel, voorklep; elke plaat scharniert aan de vorige
  const F1 = gedraaid([0, RUG_Y, 0], st.a[0] * graden);
  const F2 = gedraaid(punt(F1, 0, RUG_LANG + GLEUF, 0), (st.a[0] + st.a[1]) * graden);
  const F3 = gedraaid(punt(F2, 0, DEKSEL_LANG + GLEUF, 0), (st.a[0] + st.a[1] + st.a[2]) * graden);
  const platen: Stelsel[] = [WERELD, F1, F2, F3];
  const lang = [RUG_Y - GLEUF / 2, RUG_LANG, DEKSEL_LANG, KLEP_LANG];
  const x0 = -OVERSTEEK;
  const x1 = LANG + OVERSTEEK;
  const buiten = tint(P, SCHARNIER_BUITEN);
  for (let i = 0; i < platen.length; i++) {
    if (k(i) <= 0.01) continue;
    R.fade = 1 - k(i);
    const F = omhoog(platen[i]!, val(i));
    if (i === 0) blok(R, F, x0, x1, 0, RUG_Y - GLEUF / 2, -PLAAT, 0, kast);
    else blok(R, F, x0, x1, GLEUF / 2, GLEUF / 2 + lang[i]!, -PLAAT, 0, kast);
    if (i > 0) {
      // het scharnier (linnen) tussen plaat i − 1 en plaat i
      R.fade = 1 - Math.min(k(i), k(i - 1));
      const A = omhoog(platen[i - 1]!, val(i - 1));
      const ye = i === 1 ? RUG_Y - GLEUF / 2 : GLEUF / 2 + lang[i - 1]!;
      const a0 = punt(A, x0, ye, -PLAAT);
      const a1 = punt(A, x1, ye, -PLAAT);
      const b0 = punt(F, x0, GLEUF / 2, -PLAAT);
      const b1 = punt(F, x1, GLEUF / 2, -PLAAT);
      const c0 = punt(A, x0, ye, 0);
      const c1 = punt(A, x1, ye, 0);
      const d0 = punt(F, x0, GLEUF / 2, 0);
      const d1 = punt(F, x1, GLEUF / 2, 0);
      R.quad(a0, a1, b1, b0, buiten);
      R.quad(c0, c1, d1, d0, tint(P, SCHARNIER_BINNEN));
      R.quad(a0, b0, d0, c0, buiten);
      R.quad(a1, b1, d1, c1, buiten);
    }
  }
  if (k(2) > 0.01) {
    // DS1: het etiket op het deksel
    R.fade = 1 - k(2);
    const FL = omhoog(F2, val(2));
    const zl = -PLAAT - 0.15;
    const zt = zl - 0.1;
    R.quad(punt(FL, 16, 62, zl), punt(FL, 74, 62, zl), punt(FL, 74, 96, zl), punt(FL, 16, 96, zl), P.papier);
    R.quad(punt(FL, 22, 86, zt), punt(FL, 56, 86, zt), punt(FL, 56, 90, zt), punt(FL, 22, 90, zt), tint(P, ETIKET_TEKST));
    R.quad(punt(FL, 22, 70, zt), punt(FL, 28, 70, zt), punt(FL, 28, 76, zt), punt(FL, 22, 76, zt), P.vermiljoen, true);
  }
  // de bak: bodem en vier wanden (DS2: achterwand, linkerwand, rechterwand, voorwand)
  const bak = tint(P, BAK);
  const binnen = tint(P, BAK_BINNEN);
  const deel = (i: number, teken: (F: Stelsel) => void): void => {
    if (k(i) <= 0.01) return;
    R.fade = 1 - k(i);
    teken(omhoog(WERELD, val(i)));
  };
  deel(4, (F) => blok(R, F, 0, LANG, 0, DIEP, 0, WAND, { alle: bak, pz: binnen }));
  deel(5, (F) => blok(R, F, 0, LANG, DIEP - WAND, DIEP, WAND, HOOG, { alle: bak, ny: binnen }));
  deel(6, (F) => blok(R, F, 0, WAND, WAND, DIEP - WAND, WAND, HOOG, { alle: bak, px: binnen }));
  deel(7, (F) => blok(R, F, LANG - WAND, LANG, WAND, DIEP - WAND, WAND, HOOG, { alle: bak, nx: binnen }));
  deel(8, (F) => blok(R, F, 0, LANG, 0, WAND, WAND, HOOG, { alle: bak, py: binnen }));
  R.fade = 0;
}

/** DS1 en DS2: de twee camera's van de doos voor een vlak van b × h px. */
export function doosCams(b: number, h: number): DoosCameras {
  const k = schaalVan(b, h);
  return {
    rust: camera([0.4, -0.7, 0.59], [0, 0, 1], 1.62 * k, [LANG / 2, DIEP / 2, HOOG / 2 - 3]),
    bouw: camera([0.5, -0.56, 0.66], [0, 0, 1], 0.98 * k, [LANG / 2, 168, 14]),
  };
}
