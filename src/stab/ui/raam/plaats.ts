// Plan 0.7.4, A2/A3/C6: een popup ligt vast (position: fixed) direct onder zijn anker (de ouder), buiten de
// overflow van de werkbalk, en schuift naar binnen als hij buiten het scherm valt.
export function plaats(el: HTMLElement, opties: { rechts?: boolean; punt?: { x: number; y: number } } = {}) {
  const anker = el.parentElement;
  if (!anker) return;
  const a = opties.punt ? ({ left: opties.punt.x, right: opties.punt.x, bottom: opties.punt.y } as DOMRect) : anker.getBoundingClientRect();
  const b = el.offsetWidth;
  const h = el.offsetHeight;
  let x = opties.rechts ? a.right - b : a.left;
  x = Math.max(4, Math.min(x, innerWidth - b - 4));
  let y = a.bottom;
  if (y + h > innerHeight - 4) y = Math.max(4, innerHeight - h - 4);
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.right = "auto";
}
