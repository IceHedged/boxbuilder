// Plan 0.7, B5: de kern moet exact de uitvoer van de Python-versie geven (reeks letter voor letter,
// maten tot op 0,01 mm). Python rondt af naar het dichtstbijzijnde getal en bij een exacte gelijkstand
// naar even (round, "%.1f"); JavaScript (toFixed) naar boven. Deze functies doen het zoals Python.

/** De exacte decimale cijfers van x met `n` decimalen (afgerond zoals Python: gelijkstand → even). */
export function pyFixed(x: number, n: number): string {
  if (!Number.isFinite(x)) return String(x);
  const lang = x.toFixed(Math.min(100, n + 60)); // exact: een double heeft een eindige decimale ontwikkeling
  const punt = lang.indexOf(".");
  const staart = lang.slice(punt + 1 + n);
  if (/^50*$/.test(staart)) {
    // exacte gelijkstand: naar even
    const kort = lang.slice(0, n > 0 ? punt + 1 + n : punt);
    const laatste = Number(kort.replace("-", "").replace(".", "").slice(-1));
    if (laatste % 2 === 0) return kort === "-0" ? "-0" : kort;
    return x.toFixed(n); // toFixed gaat bij een gelijkstand van nul af, dus naar de oneven buur + 1 = even
  }
  return x.toFixed(n);
}

/** Python round(x, n) voor floats. */
export function pyRound(x: number, n = 0): number {
  const r = Number(pyFixed(x, n));
  return Object.is(r, -0) ? 0 : r;
}

/** Python "%g" (6 significante cijfers, geen nullen aan het eind). */
export function pyG(x: number): string {
  if (x === 0) return "0";
  if (!Number.isFinite(x)) return String(x);
  let exp = Math.floor(Math.log10(Math.abs(x)));
  // na afronden op 6 cijfers kan de exponent één hoger worden (bijv. 9.999999)
  const afgerond = Number(pyFixed(x / 10 ** exp, 5));
  if (Math.abs(afgerond) >= 10) exp += 1;
  if (exp < -4 || exp >= 6) {
    const m = pyFixed(x / 10 ** exp, 5).replace(/\.?0+$/, "");
    return `${m}e${exp < 0 ? "-" : "+"}${String(Math.abs(exp)).padStart(2, "0")}`;
  }
  const s = pyFixed(x, Math.max(0, 5 - exp));
  return s.includes(".") ? s.replace(/\.?0+$/, "") : s;
}

/** Python "%d" van een getal (afkappen naar nul). */
export const pyD = (x: number): string => String(Math.trunc(x));

/** Eenvoudige printf zoals Python "%": %s %d %g %.Nf %%. */
export function pyFmt(sjabloon: string, ...waarden: unknown[]): string {
  let i = 0;
  return sjabloon.replace(/%(%|s|d|g|\.(\d+)f)/g, (heel, soort: string, dec?: string) => {
    if (soort === "%") return "%";
    const w = waarden[i++];
    if (soort === "s") return pyStr(w);
    if (soort === "d") return pyD(Number(w));
    if (soort === "g") return pyG(Number(w));
    return pyFixed(Number(w), Number(dec));
  });
}

/** str() zoals Python voor de waarden die in teksten komen. */
export function pyStr(w: unknown): string {
  if (w === null || w === undefined) return "None";
  if (w === true) return "True";
  if (w === false) return "False";
  if (Array.isArray(w)) return `[${w.map(pyRepr).join(", ")}]`;
  return String(w);
}

/** repr() voor lijsten, tupels en strings in meldingen. */
export function pyRepr(w: unknown): string {
  if (typeof w === "string") return `'${w}'`;
  if (Array.isArray(w)) return `[${w.map(pyRepr).join(", ")}]`;
  return pyStr(w);
}
