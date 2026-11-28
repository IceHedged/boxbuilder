// Plan 0.7, S7, N10 (DA2): het afdrukvenster openen voor een HTML-document met de pagina's op werkelijke grootte.
// Een verborgen iframe, zodat de app zelf niet mee afgedrukt wordt; print() wacht tot het venster dicht is.
export async function drukAf(html: string): Promise<void> {
  const f = document.createElement("iframe");
  f.setAttribute("aria-hidden", "true");
  f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
  document.body.appendChild(f);
  try {
    await new Promise<void>((ok) => {
      f.onload = () => ok();
      f.srcdoc = html;
    });
    const doc = f.contentDocument;
    const win = f.contentWindow;
    if (!doc || !win) return;
    await doc.fonts.ready;
    win.focus();
    win.print();
  } finally {
    f.remove();
  }
}
