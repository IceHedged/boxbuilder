// Bouwplan 0.8.4, EV6: in een getalveld mag een som (120+2*3); de pijltjes zetten een stap (1, Shift 10, Alt 0,1).
// Een kleine rekenaar zonder eval: getallen (komma of punt), + − * / en haakjes.

/** De waarde van een som, of null als het geen geldige som is. Afgerond op 1e-9 (0,1 + 0,2 = 0,3). */
export function rekenSom(tekst: string): number | null {
  const s = tekst.replace(/\s+/g, "").replace(/,/g, ".");
  if (s === "") return null;
  let i = 0;
  const fout = (): never => {
    throw new Error("som");
  };
  function getal(): number {
    const m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i));
    if (!m) return fout();
    i += m[0].length;
    return Number(m[0]);
  }
  function factor(): number {
    const c = s[i];
    if (c === "-" || c === "+") {
      i++;
      const w = factor();
      return c === "-" ? -w : w;
    }
    if (c === "(") {
      i++;
      const w = som();
      if (s[i] !== ")") fout();
      i++;
      return w;
    }
    return getal();
  }
  function term(): number {
    let w = factor();
    while (s[i] === "*" || s[i] === "/") {
      const op = s[i++];
      const b = factor();
      if (op === "/" && b === 0) fout();
      w = op === "*" ? w * b : w / b;
    }
    return w;
  }
  function som(): number {
    let w = term();
    while (s[i] === "+" || s[i] === "-") {
      const op = s[i++];
      const b = term();
      w = op === "+" ? w + b : w - b;
    }
    return w;
  }
  try {
    const w = som();
    if (i !== s.length || !Number.isFinite(w)) return null;
    return Math.round(w * 1e9) / 1e9;
  } catch {
    return null;
  }
}

/** EV6: de stap van een pijltje of het muiswiel: 1 mm, Shift 10, Alt 0,1. Een aantal: altijd 1. */
export function stapVan(e: { shiftKey: boolean; altKey: boolean }, soort: string): number {
  if (soort === "aantal") return 1;
  if (e.shiftKey) return 10;
  if (e.altKey) return 0.1;
  return 1;
}
