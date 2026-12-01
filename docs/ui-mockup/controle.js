// K6: controles MC1, MC2, MC4, MC5 en MC6 op de gebouwde mockup
const { chromium } = require("playwright");
(async () => {
  const file = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
  await p.goto("file://" + file);
  const codes = await p.$$eval("#kiezer button", (bs) => bs.map((x) => x.dataset.code));
  const uit = { mc4: [], mc5kleur: [], mc5tekst: [], knoppen: 0 };
  for (const c of codes) {
    await p.evaluate((c) => document.querySelector(`[data-code="${c}"]`).click(), c);
    await p.waitForTimeout(150);
    const r = await p.evaluate((code) => {
      // toegestane kleuren: de tokens, zoals de browser ze uitrekent
      const tokens = ["--papier", "--inkt", "--vermiljoen", "--inkt-70", "--inkt-55", "--inkt-30", "--rand", "--raster", "--hover", "--balk", "--werkvlak", "--verm-zacht", "--schaduw"];
      const probe = document.createElement("div"); document.body.append(probe);
      const naarKleur = (v) => { probe.style.color = ""; probe.style.color = v; return getComputedStyle(probe).color; };
      const mag = new Set(tokens.map((t) => naarKleur(`var(${t})`)));
      const verm = naarKleur("var(--vermiljoen)");
      mag.add("rgba(0, 0, 0, 0)"); mag.add("transparent");
      probe.remove();
      const fout = [], tekstVerm = [], zonderTip = [];
      let knoppen = 0;
      const zichtbaar = (el) => { const s = getComputedStyle(el); if (s.display === "none" || s.visibility === "hidden") return false; return !el.closest("[hidden]"); };
      for (const el of document.querySelectorAll("#podium *")) {
        if (!zichtbaar(el)) continue;
        const s = getComputedStyle(el);
        const svgEl = el instanceof SVGElement;
        const props = svgEl ? ["fill", "stroke"] : ["color", "background-color", ...(parseFloat(s.borderTopWidth) ? ["border-top-color"] : []), ...(parseFloat(s.borderLeftWidth) ? ["border-left-color"] : [])];
        for (const pr of props) {
          let v = s.getPropertyValue(pr);
          if (!v || v === "none" || v.startsWith("url")) continue;
          if (svgEl && v === "currentcolor") continue;
          if (!mag.has(naarKleurBuiten(v))) fout.push(`${el.tagName.toLowerCase()}.${el.getAttribute("class") || ""} ${pr}=${v}`);
        }
        // KL2: tekst in vermiljoen
        const eigenTekst = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (eigenTekst && (s.color === verm || (el.tagName === "text" && s.fill === verm))) tekstVerm.push(`${el.tagName} "${el.textContent.trim().slice(0, 30)}"`);
        // MC4: knop met alleen een icoon heeft een tooltip
        if (el.tagName === "BUTTON" && !el.textContent.trim()) {
          knoppen++;
          if (!el.dataset.tip) zonderTip.push(el.getAttribute("aria-label") || el.outerHTML.slice(0, 60));
        }
      }
      function naarKleurBuiten(v) { const d = document.createElement("div"); document.body.append(d); d.style.color = v; const c = getComputedStyle(d).color; d.remove(); return c; }
      // MC1, MC2, MC6 voor een venster
      const app = document.querySelector(".app");
      let woorden = null, aandeel = null, werkbalk = null;
      if (app) {
        const A = app.getBoundingClientRect(), C = app.querySelector(".canvas").getBoundingClientRect();
        aandeel = (C.width * C.height) / (A.width * A.height);
        const wb = app.querySelector(".werkbalk");
        werkbalk = { hoogte: wb.getBoundingClientRect().height, overloop: wb.scrollWidth > wb.clientWidth + 1, kinderenOpEenRegel: [...wb.children].filter((k) => !k.classList.contains("voortgang")).every((k) => Math.abs(k.getBoundingClientRect().top + k.getBoundingClientRect().height / 2 - (wb.getBoundingClientRect().top + 18)) < 8) };
        const lijst = [], canvasLabels = [];
        const w = document.createTreeWalker(app, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) {
          const n = w.currentNode, el = n.parentElement;
          if (!n.textContent.trim() || el.closest(".menubalk") || el.closest("[hidden]") || el.closest("option") || !zichtbaar(el)) continue;
          const ws = n.textContent.split(/[\s·]+/).filter((x) => /\p{L}/u.test(x));
          (el.closest("svg.ontwerp") ? canvasLabels : lijst).push(...ws);
        }
        woorden = { lijst, canvasLabels };
      }
      return { fout, tekstVerm, zonderTip, knoppen, woorden, aandeel, werkbalk };
    }, c);
    uit[c] = { aandeel: r.aandeel && +r.aandeel.toFixed(3), werkbalk: r.werkbalk, woorden: r.woorden };
    uit.knoppen += r.knoppen;
    uit.mc4.push(...r.zonderTip.map((x) => `${c}: ${x}`));
    uit.mc5kleur.push(...r.fout.map((x) => `${c}: ${x}`));
    uit.mc5tekst.push(...r.tekstVerm.map((x) => `${c}: ${x}`));
  }
  console.log(JSON.stringify({ M1: uit.M1, "M1·1280": uit["M1·1280"], knoppenZonderTekst: uit.knoppen, mc4: uit.mc4, mc5kleur: [...new Set(uit.mc5kleur)].slice(0, 40), mc5kleurAantal: uit.mc5kleur.length, mc5tekst: uit.mc5tekst,
    aandelen: Object.fromEntries(codes.map((c) => [c, uit[c].aandeel])), werkbalken: Object.fromEntries(codes.filter((c) => uit[c].werkbalk).map((c) => [c, uit[c].werkbalk])) }, null, 1));
  await b.close();
})();
